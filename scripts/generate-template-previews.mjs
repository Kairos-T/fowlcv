import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, writeFile, readdir, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { templates } from '../src/options.js';
import { previewFormatVersion, templatePreviewSourceHash } from './template-preview-fingerprint.mjs';

const projectRoot=fileURLToPath(new URL('../',import.meta.url));
const imageWidth=480;
const quality=76;
const argument=name=>{const index=process.argv.indexOf(name);return index<0?null:process.argv[index+1]};
async function freePort(){
  const server=createServer();
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
  const port=server.address().port;
  await new Promise(resolve=>server.close(resolve));return port;
}
async function startServer(){
  const supplied=argument('--url');if(supplied)return {url:supplied,stop:()=>{}};
  const port=await freePort();
  const server=spawn(process.execPath,[resolve(projectRoot,'node_modules/vite/bin/vite.js'),'--host','127.0.0.1','--port',String(port)],{cwd:projectRoot,stdio:['ignore','pipe','pipe'],env:{...process.env,SITE_URL:`http://127.0.0.1:${port}/`}});
  let output='';server.stdout.on('data',data=>{output+=data});server.stderr.on('data',data=>{output+=data});
  const url=`http://127.0.0.1:${port}/`;
  for(let attempt=0;attempt<150;attempt++){
    if(server.exitCode!==null)throw new Error(`Preview development server stopped.\n${output}`);
    try{const response=await fetch(url);if(response.ok)return {url,stop:()=>server.kill('SIGTERM')}}catch{}
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  server.kill('SIGTERM');throw new Error(`Preview development server did not start.\n${output}`);
}
async function loadPlaywright(){
  const custom=process.env.PREVIEW_PLAYWRIGHT_MODULE;
  try{return custom?await import(pathToFileURL(resolve(custom)).href):await import('playwright')}
  catch{throw new Error('Install development dependencies with npm install, then install Chromium with npx playwright install chromium.')}
}
export async function generateTemplatePreviews(){
  const sourceHash=await templatePreviewSourceHash(projectRoot);
  const {chromium}=await loadPlaywright();
  const server=await startServer();
  let browser,staging;
  try{
    browser=await chromium.launch({headless:true,...(process.env.PREVIEW_BROWSER_EXECUTABLE?{executablePath:process.env.PREVIEW_BROWSER_EXECUTABLE}:{})});
    const context=await browser.newContext({viewport:{width:1440,height:1100},deviceScaleFactor:1,locale:'en-US',timezoneId:'UTC',...(process.env.PREVIEW_IGNORE_HTTPS_ERRORS==='1'?{ignoreHTTPSErrors:true}:{})});
    const page=await context.newPage();
    await page.goto(server.url,{waitUntil:'networkidle'});
    await page.evaluate(async()=>{await document.fonts.ready});
    await page.addStyleTag({content:`
      #template-asset-capture {position:fixed;left:0;top:0;z-index:2147483647;background:#fff;overflow:hidden;pointer-events:none;}
      #template-asset-capture > .resume {position:absolute;left:0;top:0;zoom:1!important;transform-origin:top left;box-shadow:none!important;margin:0!important;max-width:none!important;}
      #template-asset-capture * {animation:none!important;transition:none!important;caret-color:transparent!important;}
    `});
    staging=await mkdtemp(join(tmpdir(),'fowlcv-template-assets-'));
    const manifest={version:previewFormatVersion,sourceHash,templates:{}};
    for(const [id] of templates){
      manifest.templates[id]={};
      for(const paper of ['A4','Letter']){
        const result=await page.evaluate(async({id,paper})=>{
          const {renderTemplatePreviewAsset}=await import('./src/main.js');
          if(typeof renderTemplatePreviewAsset!=='function')throw new Error('Missing renderTemplatePreviewAsset export.');
          const result=await renderTemplatePreviewAsset(id,paper);
          const systemFonts=new Set(['Arial','Verdana','Georgia','Times New Roman','Courier New']);
          if(!systemFonts.has(result.font)){
            for(const weight of [400,700]){
              const faces=await document.fonts.load(`${weight} 12px "${result.font}"`,'John Doe');
              if(!faces.length)throw new Error(`The ${result.font} ${weight} web font is unavailable. Check access to Google Fonts before generating accurate thumbnails.`);
            }
          }
          return result;
        },{id,paper});
        if(!Number.isInteger(result.pages)||result.pages<1)throw new Error(`${id} ${paper} example returned an invalid page count.`);
        const imageHeight=Math.round(imageWidth*result.height/result.width);
        await page.evaluate(async({html,width,imageWidth,imageHeight})=>{
          let capture=document.getElementById('template-asset-capture');
          if(!capture){capture=document.createElement('div');capture.id='template-asset-capture';document.body.append(capture)}
          capture.style.width=`${imageWidth}px`;capture.style.height=`${imageHeight}px`;
          capture.innerHTML=html;
          capture.firstElementChild.style.transform=`scale(${imageWidth/width})`;
          await Promise.all([...capture.querySelectorAll('img')].map(image=>image.decode()));
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        },{html:result.html,width:result.width,imageWidth,imageHeight});
        const image=await page.locator('#template-asset-capture').screenshot({type:'jpeg',quality,animations:'disabled'});
        const digest=createHash('sha256').update(image).digest('hex').slice(0,12);
        const file=`${id}-${paper.toLowerCase()}-${digest}.jpg`;
        await writeFile(join(staging,file),image);
        manifest.templates[id][paper]={file,width:imageWidth,height:imageHeight,pages:result.pages,font:result.font};
      }
      process.stdout.write(`Generated ${id}\n`);
    }
    if(sourceHash!==await templatePreviewSourceHash(projectRoot))throw new Error('Renderer files changed during generation. Run npm run previews:generate again.');
    const directory=resolve(projectRoot,'public/template-previews');
    await mkdir(directory,{recursive:true});
    const generated=new Set();
    for(const entry of await readdir(staging)){generated.add(entry);await writeFile(join(directory,entry),await readFile(join(staging,entry)))}
    await writeFile(join(directory,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
    await writeFile(resolve(projectRoot,'src/template-preview-manifest.js'),`// Generated by npm run previews:generate. Do not edit by hand.\nexport const templatePreviewManifest = ${JSON.stringify(manifest)};\n`);
    for(const entry of await readdir(directory))if(entry.endsWith('.jpg')&&!generated.has(entry))await rm(join(directory,entry));
    const bytes=(await Promise.all([...generated].map(file=>readFile(join(directory,file))))).reduce((sum,data)=>sum+data.byteLength,0);
    console.log(`Generated ${generated.size} example thumbnails (${(bytes/1024/1024).toFixed(2)} MiB).`);
    return manifest;
  }finally{await browser?.close();server.stop();if(staging)await rm(staging,{recursive:true,force:true})}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{await generateTemplatePreviews()}catch(error){console.error(`Could not generate template previews: ${error.message}`);process.exitCode=1}
}
