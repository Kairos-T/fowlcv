import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { fowlcvConfig, projectRoot } from '../vite.config.mjs';
import { siteConfig } from '../site.config.mjs';
import { assertTemplatePreviewsFresh } from './template-preview-fingerprint.mjs';

export async function loadEnvironment(){
  try{process.loadEnvFile(resolve(projectRoot,'.env'))}catch(error){if(error.code!=='ENOENT')throw error}
}
export async function buildSite({destination=resolve(projectRoot,'dist'),site=siteConfig(process.env),verifyPreviews=true}={}){
  if(verifyPreviews)await assertTemplatePreviewsFresh(projectRoot);
  await build({...fowlcvConfig({site,destination}),configFile:false});
  return {destination,site};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{await loadEnvironment();const {destination,site}=await buildSite();console.log(`Built FowlCV to ${destination}\nPublic URL: ${site.url}`)}
  catch(error){console.error(`Build failed: ${error.message}`);process.exitCode=1}
}
