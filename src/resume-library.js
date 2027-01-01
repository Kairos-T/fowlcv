import { normalizeResume } from './options.js';
import { defaultSectionOrder, normalizeSectionColumns } from './layout.js';
import { defaultSectionTitles } from './sections.js';

export const libraryKey='fowlcv-library';
export const documentKeyPrefix='fowlcv-resume:';
const baselineKey=Symbol('resume-library-baseline');
const newId=()=>`resume-${crypto.randomUUID()}`;
const encode=value=>JSON.stringify(value);
function storedRecords(storage){
  let saved={};try{saved=JSON.parse(storage.getItem(libraryKey))||{}}catch{}
  const records=new Map((Array.isArray(saved.documents)?saved.documents:[]).filter(record=>record?.id).map(record=>[record.id,record]));
  const ids=new Set(records.keys());
  if(typeof storage.key==='function')for(let index=0;index<storage.length;index++){const key=storage.key(index);if(key?.startsWith(documentKeyPrefix))ids.add(key.slice(documentKeyPrefix.length))}
  for(const id of ids){try{const record=JSON.parse(storage.getItem(documentKeyPrefix+id));if(record?.id===id)records.set(id,record)}catch{}}
  return {saved,records};
}
function remember(library){library[baselineKey]=new Map(library.documents.map(record=>[record.id,structuredClone(record)]));return library}
function mergeValue(base,local,remote,conflict){
  if(encode(local)===encode(base))return structuredClone(remote);
  if(encode(remote)===encode(base)||encode(local)===encode(remote))return structuredClone(local);
  if(base&&local&&remote&&!Array.isArray(base)&&!Array.isArray(local)&&!Array.isArray(remote)&&typeof base==='object'&&typeof local==='object'&&typeof remote==='object'){
    const result={};for(const key of new Set([...Object.keys(base),...Object.keys(local),...Object.keys(remote)])){const value=mergeValue(base[key],local[key],remote[key],conflict);if(value!==undefined)result[key]=value}return result;
  }
  conflict.value=true;return structuredClone(local);
}
function reconcile(library,records){
  const oldActive=library.activeId;
  library.documents=[...records.values()].filter(record=>!record.deleted&&record.data).map(record=>structuredClone(record));
  const ids=new Set(library.documents.map(record=>record.id));
  library.openIds=[...new Set((library.openIds||[]).filter(id=>ids.has(id)))];
  if(!ids.has(library.activeId)){library.activeId=library.openIds[0]||library.documents[0]?.id||null;if(library.activeId&&!library.openIds.includes(library.activeId))library.openIds.push(library.activeId)}
  remember(library);return oldActive!==library.activeId;
}
export function loadResumeLibrary(storage, defaults) {
  try {
    const {saved,records}=storedRecords(storage);
    if(Array.isArray(saved?.documents)||records.size){
      const seen=new Set(),documents=[];
      for(const record of records.values()){
        if(record.deleted)continue;
        try{
          const id=typeof record.id==='string'&&/^[a-z0-9_-]{1,100}$/i.test(record.id)&&!seen.has(record.id)?record.id:newId();
          const data=normalizeResume(record.data,defaults);documents.push({...record,id,data});seen.add(id);
        }catch{}
      }
      if(documents.length){
        const ids=new Set(documents.map(record=>record.id));
        const openIds=Array.isArray(saved.openIds)?[...new Set(saved.openIds.filter(id=>ids.has(id)))]:documents.map(record=>record.id);
        return remember({version:2,documents,activeId:ids.has(saved.activeId)?saved.activeId:documents[0].id,openIds});
      }
    }
  }catch{}
  let data;
  try{data=normalizeResume(JSON.parse(storage.getItem('fowlcv-document'))||defaults,defaults)}catch{data=normalizeResume(defaults,defaults)}
  const id=newId();return remember({version:2,activeId:id,documents:[{id,data}],openIds:[id]});
}
export function persistResumeLibrary(storage, library) {
  const {records}=storedRecords(storage),baseline=library[baselineKey]||new Map(),localIds=new Set(library.documents.map(record=>record.id)),conflicts=[];
  for(const [id,old] of baseline)if(!localIds.has(id)){
    const tombstone={id,deleted:true,revision:Math.max(old.revision||0,records.get(id)?.revision||0)+1,changeId:crypto.randomUUID(),updatedAt:Date.now()};
    storage.setItem(documentKeyPrefix+id,encode(tombstone));records.set(id,tombstone);
  }
  for(const record of library.documents){
    const old=baseline.get(record.id),remote=records.get(record.id);
    if(remote?.deleted)continue;
    const changed=!old||encode(old.data)!==encode(record.data);
    const remoteChanged=Boolean(old&&remote&&(remote.changeId!==old.changeId||remote.revision!==old.revision));
    if(!changed&&remote&&(remoteChanged||encode(remote.data)===encode(record.data)))continue;
    let data=record.data;
    if(old&&remote&&remoteChanged&&encode(remote.data)!==encode(old.data)){
      const conflict={value:false};data=mergeValue(old.data,record.data,remote.data,conflict);
      if(conflict.value){const copy={id:newId(),data:{...structuredClone(remote.data),title:`${remote.data.title||'Untitled resume'} (other window copy)`},revision:1,changeId:crypto.randomUUID(),updatedAt:Date.now()};storage.setItem(documentKeyPrefix+copy.id,encode(copy));records.set(copy.id,copy);conflicts.push(copy.id)}
    }
    const next={...record,data:structuredClone(data),revision:Math.max(record.revision||0,remote?.revision||0)+1,changeId:crypto.randomUUID(),updatedAt:Date.now()};
    storage.setItem(documentKeyPrefix+record.id,encode(next));records.set(record.id,next);
  }
  // Per-document keys are authoritative, so concurrent writes to the compatibility index cannot hide another document.
  const latest=storedRecords(storage).records;for(const [id,record] of latest)records.set(id,record);
  const activeChanged=reconcile(library,records);library.version=2;
  storage.setItem(libraryKey,JSON.stringify({version:2,activeId:library.activeId,openIds:library.openIds,documents:library.documents.map(({id,revision,changeId,updatedAt})=>({id,revision,changeId,updatedAt}))}));
  // Retain compatibility with earlier versions where storage permits it.
  try{const active=library.documents.find(record=>record.id===library.activeId);if(active)storage.setItem('fowlcv-document',JSON.stringify(active.data));else storage.removeItem('fowlcv-document')}catch{}
  return {conflicts,activeChanged};
}
export function synchronizeResumeLibrary(storage,library,{preserveActive=false}={}){
  const {records}=storedRecords(storage);
  const id=library.activeId,active=library.documents.find(record=>record.id===id),oldBaseline=library[baselineKey]?.get(id),remote=records.get(id);
  const pendingActive=Boolean(preserveActive&&active&&remote&&!remote.deleted&&encode(active.data)!==encode(remote.data));
  if(pendingActive)records.set(id,active);
  const activeChanged=reconcile(library,records);
  if(pendingActive&&oldBaseline)library[baselineKey].set(id,oldBaseline);
  return {activeChanged,pendingActive};
}
export function starterResume(defaults,current,title='Untitled resume') {
  const result=normalizeResume(defaults,defaults);
  for(const key of ['template','font','size','margin','spacing','columns','color','paper','dateFormat'])result[key]=current[key];
  if(current.layoutSettings)result.layoutSettings=structuredClone(current.layoutSettings);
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
