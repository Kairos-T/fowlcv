import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createServer, preview as previewSite } from 'vite';
import { fowlcvConfig, projectRoot } from '../vite.config.mjs';
import { loadEnvironment } from './build.mjs';
import { siteConfig } from '../site.config.mjs';

await loadEnvironment();
const isPreview=process.argv.includes('--preview');
const option=(name,fallback)=>{const index=process.argv.indexOf(name);return index>=0?process.argv[index+1]:fallback};
const port=Number(option('--port',process.env.PORT||5173));
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Choose a valid port between 1 and 65535.');
const host=option('--host','0.0.0.0');
let site=siteConfig(process.env);
if(isPreview){
  try{const manifest=JSON.parse(await readFile(resolve(projectRoot,'dist/site.webmanifest'),'utf8'));site={...site,basePath:manifest.start_url}}
  catch{console.error('Build the site first with npm run build.');process.exit(1)}
}
try{
  const config={...fowlcvConfig({site}),configFile:false};
  const server=isPreview?await previewSite({...config,preview:{...config.preview,host,port}}):await createServer({...config,server:{...config.server,host,port}});
  if(!isPreview)await server.listen();
  server.printUrls();
  server.bindCLIShortcuts?.({print:true});
}catch(error){console.error(`Could not start FowlCV: ${error.message}`);process.exitCode=1}
