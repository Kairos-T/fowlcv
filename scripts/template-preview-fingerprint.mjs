import { createHash } from 'node:crypto';
import { readFile, access } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { templates } from '../src/options.js';

const defaultRoot=fileURLToPath(new URL('../',import.meta.url));
export const previewFormatVersion=1;
export const previewSourceFiles=[
  'src/main.js','src/options.js','src/examples.js','src/pagination.js',
  'src/layout.js','src/sections.js','src/dates.js','src/ratings.js',
  'src/text-formatting.js','src/editor-layout.js','src/fonts.js',
  'src/style.css','src/interface.css','src/editor-layout.css','src/workspace.css',
  'public/sample-portrait.png','scripts/generate-template-previews.mjs',
  'scripts/template-preview-fingerprint.mjs',
];
export async function templatePreviewSourceHash(projectRoot=defaultRoot){
  const hash=createHash('sha256');
  hash.update(`fowlcv-template-previews:${previewFormatVersion}\n`);
  for(const name of previewSourceFiles){hash.update(name+'\0');hash.update(await readFile(resolve(projectRoot,name)));hash.update('\0')}
  return hash.digest('hex');
}
export async function assertTemplatePreviewsFresh(projectRoot=defaultRoot){
  const regenerate='Run npm run previews:generate to rebuild the example thumbnails.';
  let manifest;
  try{manifest=JSON.parse(await readFile(resolve(projectRoot,'public/template-previews/manifest.json'),'utf8'))}
  catch{throw new Error(`Template preview assets are missing. ${regenerate}`)}
  if(manifest.version!==previewFormatVersion||manifest.sourceHash!==await templatePreviewSourceHash(projectRoot))throw new Error(`Template preview assets are out of date. ${regenerate}`);
  for(const [id] of templates)for(const paper of ['A4','Letter']){
    const asset=manifest.templates?.[id]?.[paper];
    if(!asset||!/^[a-z0-9-]+\.jpg$/.test(asset.file)||!asset.width||!asset.height||!Number.isInteger(asset.pages)||asset.pages<1)throw new Error(`Invalid ${id} ${paper} template preview. ${regenerate}`);
    try{await access(resolve(projectRoot,'public/template-previews',asset.file))}
    catch{throw new Error(`Missing ${id} ${paper} template preview image. ${regenerate}`)}
  }
  const module=await readFile(resolve(projectRoot,'src/template-preview-manifest.js'),'utf8');
  if(!module.includes(JSON.stringify(manifest)))throw new Error(`Template preview metadata is out of date. ${regenerate}`);
  return manifest;
}
