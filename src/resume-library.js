import { normalizeResume } from './options.js';
import { defaultSectionOrder, normalizeSectionColumns } from './layout.js';
import { defaultSectionTitles } from './sections.js';

export const libraryKey='fowlcv-library';
const newId=()=>`resume-${crypto.randomUUID()}`;
export function loadResumeLibrary(storage, defaults) {
  try {
    const saved=JSON.parse(storage.getItem(libraryKey));
    if(Array.isArray(saved?.documents)){
      const seen=new Set(),documents=[];
      for(const record of saved.documents){
        try{
          const id=typeof record.id==='string'&&/^[a-z0-9_-]{1,100}$/i.test(record.id)&&!seen.has(record.id)?record.id:newId();
          const data=normalizeResume(record.data,defaults);documents.push({id,data});seen.add(id);
        }catch{}
      }
      if(documents.length){
        const ids=new Set(documents.map(record=>record.id));
        const openIds=Array.isArray(saved.openIds)?[...new Set(saved.openIds.filter(id=>ids.has(id)))]:documents.map(record=>record.id);
        return {version:1,documents,activeId:ids.has(saved.activeId)?saved.activeId:documents[0].id,openIds};
      }
    }
  }catch{}
  let data;
  try{data=normalizeResume(JSON.parse(storage.getItem('fowlcv-document'))||defaults,defaults)}catch{data=normalizeResume(defaults,defaults)}
  const id=newId();return {version:1,activeId:id,documents:[{id,data}],openIds:[id]};
}
export function persistResumeLibrary(storage, library) {
  const openIds=Array.isArray(library.openIds)?library.openIds:library.documents.map(record=>record.id);
  storage.setItem(libraryKey,JSON.stringify({...library,openIds}));
  // Retain compatibility with earlier versions where storage permits it.
  try{storage.setItem('fowlcv-document',JSON.stringify(library.documents.find(record=>record.id===library.activeId).data))}catch{}
}
export function blankResume(defaults,current,title='Untitled resume') {
  const result=normalizeResume(defaults,defaults);
  for(const key of ['name','role','email','phone','location','website','photo','summary','skills','links'])result[key]='';
  for(const key of ['experience','education','profiles','customSections'])result[key]=[];
  for(const key of ['template','font','size','margin','spacing','columns','color','paper','dateFormat'])result[key]=current[key];
  result.title=title;result.sectionOrder=[...defaultSectionOrder];result.sectionColumns=normalizeSectionColumns({},[]);result.sectionTitles={...defaultSectionTitles};
  return result;
}
export function nextResumeTitle(documents) {
  const names=new Set(documents.map(record=>record.data.title));let index=1;
  while(names.has(index===1?'Untitled resume':`Untitled resume ${index}`))index++;
  return index===1?'Untitled resume':`Untitled resume ${index}`;
}
export function appendResume(library,data,id=newId()) {
  const openIds=Array.isArray(library.openIds)?library.openIds:library.documents.map(record=>record.id);
  return {...library,activeId:id,documents:[...library.documents,{id,data:structuredClone(data)}],openIds:[...openIds,id]};
}
