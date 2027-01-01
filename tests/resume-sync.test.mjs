import test from 'node:test';
import assert from 'node:assert/strict';
import {loadResumeLibrary,persistResumeLibrary,synchronizeResumeLibrary,appendResume,libraryKey,documentKeyPrefix} from '../src/resume-library.js';
const defaults={title:'Resume',name:'John Doe',phone:'',email:'john@example.com',experience:[],education:[],customSections:[],profiles:[],visible:{},template:'minimal',font:'Arial',color:'#333333',paper:'A4',size:10,margin:38,spacing:1.5};
function storage(){const data=new Map();return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key),key:index=>[...data.keys()][index]??null,get length(){return data.size}}}
function setup(){const store=storage();const a=loadResumeLibrary(store,defaults);persistResumeLibrary(store,a);return {store,a,b:loadResumeLibrary(store,defaults)}}
const active=library=>library.documents.find(record=>record.id===library.activeId);
test('stale edits preserve resumes created by another browser tab',()=>{
 const {store,a,b}=setup();const second=appendResume(b,{...defaults,title:'Second'},'resume-second');persistResumeLibrary(store,second);
 active(a).data.phone='555';persistResumeLibrary(store,a);
 const loaded=loadResumeLibrary(store,defaults);assert.equal(loaded.documents.length,2);assert.equal(loaded.documents.find(record=>record.id===a.activeId).data.phone,'555');
});
test('no-op saves adopt remote edits while independent fields merge',()=>{
 const {store,a,b}=setup();active(b).data.phone='remote';persistResumeLibrary(store,b);persistResumeLibrary(store,a);assert.equal(active(a).data.phone,'remote');
 const c=loadResumeLibrary(store,defaults),d=loadResumeLibrary(store,defaults);active(c).data.name='Local name';active(d).data.email='remote@example.com';persistResumeLibrary(store,d);persistResumeLibrary(store,c);
 assert.equal(active(c).data.name,'Local name');assert.equal(active(c).data.email,'remote@example.com');assert.equal(c.documents.length,1);
});
test('same-field conflicts preserve the other version as a separate resume',()=>{
 const {store,a,b}=setup();active(a).data.name='A version';active(b).data.name='B version';persistResumeLibrary(store,b);const result=persistResumeLibrary(store,a);
 assert.equal(result.conflicts.length,1);assert.equal(a.documents.length,2);assert.deepEqual(new Set(a.documents.map(record=>record.data.name)),new Set(['A version','B version']));
});
test('deleted documents cannot be resurrected by stale saves or stale indexes',()=>{
 const {store,a,b}=setup();const deleted=a.activeId;const next=appendResume(a,{...defaults,title:'Replacement'},'resume-replacement');next.documents=next.documents.filter(record=>record.id!==deleted);next.openIds=['resume-replacement'];persistResumeLibrary(store,next);
 active(b).data.phone='stale change';persistResumeLibrary(store,b);assert.ok(!b.documents.some(record=>record.id===deleted));
 const tombstone=JSON.parse(store.getItem(documentKeyPrefix+deleted));assert.equal(tombstone.deleted,true);
 store.setItem(libraryKey,JSON.stringify({documents:[{id:deleted,data:defaults}],openIds:[deleted],activeId:deleted}));const loaded=loadResumeLibrary(store,defaults);assert.ok(!loaded.documents.some(record=>record.id===deleted));assert.ok(loaded.documents.some(record=>record.id==='resume-replacement'));
});
test('per-document records remain discoverable if a compatibility index is stale',()=>{
 const {store,a,b}=setup();const index=store.getItem(libraryKey);persistResumeLibrary(store,appendResume(b,{...defaults,title:'New document'},'resume-new'));store.setItem(libraryKey,index);
 const loaded=loadResumeLibrary(store,defaults);assert.equal(loaded.documents.length,2);
 assert.equal(JSON.parse(index).documents[0].data,undefined);
});
test('focused active records can defer external replacement without forgetting merge ancestry',()=>{
 const {store,a,b}=setup();active(b).data.name='Remote';persistResumeLibrary(store,b);const result=synchronizeResumeLibrary(store,a,{preserveActive:true});assert.equal(result.pendingActive,true);assert.equal(active(a).data.name,'John Doe');
 active(a).data.name='Local';persistResumeLibrary(store,a);assert.equal(a.documents.length,2);assert.deepEqual(new Set(a.documents.map(record=>record.data.name)),new Set(['Local','Remote']));
});
test('legacy records receive current normalized defaults before becoming authoritative',()=>{
 const store=storage();store.setItem(libraryKey,JSON.stringify({activeId:'legacy',documents:[{id:'legacy',data:defaults}]}));const loaded=loadResumeLibrary(store,defaults);persistResumeLibrary(store,loaded);assert.equal(active(loaded).data.showPhoto,true);assert.equal(loadResumeLibrary(store,defaults).documents[0].data.showPhoto,true);
});
