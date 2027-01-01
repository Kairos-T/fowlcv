import {normalizeResume} from './options.js';
export function duplicateResumeData(data,documents){
  const copy=structuredClone(data),base=(data.title||'Untitled resume')+' — Copy',titles=new Set(documents.map(record=>record.data.title));let title=base,index=2;
  while(titles.has(title))title=`${base} ${index++}`;
  copy.title=title;return copy;
}
export function resumeCollectionBackup(documents){return {format:'fowlcv-backup',version:1,resumes:documents.map(record=>structuredClone(record.data))}}
export function readResumeBackup(source,defaults){
  const data=typeof source==='string'?JSON.parse(source):source;
  if(data?.format==='fowlcv-backup'){
    if(data.version!==1||!Array.isArray(data.resumes)||!data.resumes.length)throw new Error('This backup is empty or uses an unsupported format.');
    return data.resumes.map(resume=>normalizeResume(resume,defaults));
  }
  return [normalizeResume(data,defaults)];
}
