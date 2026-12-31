import { mkdir, readFile, writeFile, cp, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { siteConfig, renderSiteHTML, renderManifest, renderRobots, renderSitemap } from '../site.config.mjs';

const projectRoot=fileURLToPath(new URL('../',import.meta.url));
export async function loadEnvironment(){
  try{process.loadEnvFile(resolve(projectRoot,'.env'))}catch(error){if(error.code!=='ENOENT')throw error}
}
export async function buildSite({destination=resolve(projectRoot,'dist'),site=siteConfig(process.env)}={}){
  await rm(destination,{recursive:true,force:true});await mkdir(destination,{recursive:true});
  await cp(resolve(projectRoot,'public'),destination,{recursive:true});
  await cp(resolve(projectRoot,'src'),resolve(destination,'src'),{recursive:true});
  const html=renderSiteHTML(await readFile(resolve(projectRoot,'index.html'),'utf8'),site);
  await Promise.all([
    writeFile(resolve(destination,'index.html'),html),
    writeFile(resolve(destination,'site.webmanifest'),JSON.stringify(renderManifest(site),null,2)+'\n'),
    writeFile(resolve(destination,'robots.txt'),renderRobots(site)),
    writeFile(resolve(destination,'sitemap.xml'),renderSitemap(site)),
  ]);
  return {destination,site};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{await loadEnvironment();const {destination,site}=await buildSite();console.log(`Built FowlCV to ${destination}\nPublic URL: ${site.url}`)}
  catch(error){console.error(`Build failed: ${error.message}`);process.exitCode=1}
}
