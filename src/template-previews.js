import { templatePreviewManifest } from './template-preview-manifest.js';
export { templatePreviewManifest };

// Only application-supplied examples belong in these assets. Personalized
// resumes and custom style choices continue through the live renderer.
export function getTemplatePreviewAsset(id,paper='A4',basePath='/'){
  const entry=Object.hasOwn(templatePreviewManifest.templates,id)?templatePreviewManifest.templates[id]:null;
  const asset=entry&&Object.hasOwn(entry,paper)?entry[paper]:null;
  if(!asset)return null;
  return {...asset,src:`${basePath.replace(/\/$/,'')}/template-previews/${asset.file}`};
}
