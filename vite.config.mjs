import { svelte } from '@sveltejs/vite-plugin-svelte';
import { fileURLToPath } from 'node:url';
import { siteConfig, renderSiteHTML, renderManifest, renderRobots, renderSitemap } from './site.config.mjs';

export const projectRoot=fileURLToPath(new URL('.',import.meta.url));
export function fowlcvConfig({site=siteConfig(process.env),destination='dist'}={}) {
  const crawlerFiles={
    'site.webmanifest':{type:'application/manifest+json; charset=utf-8',source:JSON.stringify(renderManifest(site),null,2)+'\n'},
    'robots.txt':{type:'text/plain; charset=utf-8',source:renderRobots(site)},
    'sitemap.xml':{type:'application/xml; charset=utf-8',source:renderSitemap(site)},
  };
  return {
    root:projectRoot,
    base:site.basePath,
    publicDir:'public',
    plugins:[svelte(),{
      name:'fowlcv-site-metadata',
      transformIndexHtml:{order:'pre',handler:html=>renderSiteHTML(html,site)},
      configureServer(server){
        server.middlewares.use((request,response,next)=>{
          const path=new URL(request.url,'http://localhost').pathname;
          const relative=path.startsWith(site.basePath)?path.slice(site.basePath.length):path.slice(1);
          const file=crawlerFiles[relative];
          if(!file)return next();
          response.setHeader('Content-Type',file.type);response.end(file.source);
        });
      },
      generateBundle(){for(const [fileName,file] of Object.entries(crawlerFiles))this.emitFile({type:'asset',fileName,source:file.source})},
    }],
    build:{outDir:destination,emptyOutDir:true},
    server:{host:'0.0.0.0',port:5173,strictPort:true,fs:{deny:['.env','.env.*','*.{crt,pem,key,p12,pfx,cer,der}','.npmrc','.yarnrc.yml','**/.git/**','**/.aws/**','**/.codex/**','**/.agents/**']}},
    preview:{host:'0.0.0.0',port:5173,strictPort:true},
  };
}
export default fowlcvConfig();
