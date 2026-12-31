import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnvironment } from './build.mjs';
import { siteConfig, renderSiteHTML, renderManifest, renderRobots, renderSitemap } from '../site.config.mjs';

const projectRoot=fileURLToPath(new URL('../',import.meta.url));
await loadEnvironment();
const preview=process.argv.includes('--preview'),root=preview?resolve(projectRoot,'dist'):projectRoot;
const portArgument=process.argv.indexOf('--port');
const port=Number(portArgument>=0?process.argv[portArgument+1]:process.env.PORT||5173);
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Choose a valid port between 1 and 65535.');
let site=siteConfig(process.env);
if(preview){
  try{const manifest=JSON.parse(await readFile(resolve(root,'site.webmanifest'),'utf8'));site={...site,basePath:manifest.start_url}}
  catch{console.error('Build the site first with npm run build.');process.exit(1)}
}
const developmentHTML=preview?null:renderSiteHTML(await readFile(resolve(root,'index.html'),'utf8'),site);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8'};
function safePath(directory,relative){const path=resolve(directory,relative);return path===directory||path.startsWith(directory+sep)?path:null}
const server=createServer(async(request,response)=>{
  try{
    const pathname=new URL(request.url,'http://localhost').pathname;
    if(site.basePath!=='/'&&(pathname==='/'||pathname===site.basePath.slice(0,-1))){response.writeHead(302,{Location:site.basePath});response.end();return}
    if(!pathname.startsWith(site.basePath)){response.writeHead(404);response.end('Not found');return}
    const relative=decodeURIComponent(pathname.slice(site.basePath.length))||'index.html';
    let data,type=types[extname(relative)]||'application/octet-stream';
    if(!preview&&relative==='index.html')data=developmentHTML;
    else if(!preview&&relative==='site.webmanifest')data=JSON.stringify(renderManifest(site));
    else if(!preview&&relative==='robots.txt')data=renderRobots(site);
    else if(!preview&&relative==='sitemap.xml')data=renderSitemap(site);
    else{
      const directory=preview?root:relative.startsWith('src/')?resolve(projectRoot,'src'):resolve(projectRoot,'public');
      const name=!preview&&relative.startsWith('src/')?relative.slice(4):relative;
      const file=safePath(directory,name);if(!file){response.writeHead(403);response.end('Forbidden');return}
      data=await readFile(file);
    }
    response.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});response.end(request.method==='HEAD'?undefined:data);
  }catch{response.writeHead(404);response.end('Not found')}
});
server.on('error',error=>{console.error(`Could not start FowlCV: ${error.message}`);process.exitCode=1});
server.listen(port,'0.0.0.0',()=>console.log(`FowlCV is ready at http://localhost:${port}${site.basePath}`));
