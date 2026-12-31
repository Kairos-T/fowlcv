import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultSectionOrder, normalizeSectionOrder, normalizeSectionColumns, moveSection, dropSection } from '../src/layout.js';
import { settingsIndex, searchSettings } from '../src/navigation.js';
import { loadResumeLibrary, persistResumeLibrary, starterResume, nextResumeTitle, appendResume } from '../src/resume-library.js';
import { normalizeResume } from '../src/options.js';
import { fontFamilies } from '../src/fonts.js';
const defaults={title:'Example resume',name:'Alex',role:'Designer',email:'alex@example.com',phone:'',location:'',website:'',photo:'',summary:'An editable example.',links:'',skills:'Design, Research',font:'Inter',size:10,margin:38,spacing:1.55,columns:1,color:'#333333',template:'minimal',paper:'A4',showIcons:false,experience:[{title:'Designer',company:'Example',date:'2020 — Present',detail:'Built useful products.'}],education:[],profiles:[],customSections:[],visible:{summary:true,experience:true,education:true,skills:true,links:false}};
const store=()=>{const data=new Map();return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)}};
test('section ordering filters stale IDs and preserves hidden/default/additional sections',()=>{
 const custom=[{id:'projects',type:'projects'},{id:'languages',type:'languages'}];
 assert.deepEqual(normalizeSectionOrder(['skills','projects','skills','removed'],custom),['skills','projects','summary','experience','education','links','languages']);
 const columns=normalizeSectionColumns({projects:'side',skills:'invalid'},custom);
 assert.equal(columns.summary,'full');assert.equal(columns.skills,'side');assert.equal(columns.projects,'side');assert.equal(columns.languages,'side');
 assert.deepEqual(moveSection(defaultSectionOrder,'education',-1),['summary','education','experience','skills','links']);
 assert.deepEqual(moveSection(defaultSectionOrder,'links',-1,['education','skills','links']),['summary','experience','education','links','skills']);
 assert.deepEqual(dropSection(defaultSectionOrder,'skills','summary'),['skills','summary','experience','education','links']);
});
test('saved orders and placements remap custom section IDs on import',()=>{
 const result=normalizeResume({...defaults,customSections:[{id:'custom-projects',title:'Projects',type:'projects',entries:[]}],sectionOrder:['custom-projects','skills','experience'],sectionColumns:{'custom-projects':'side',summary:'main'}},defaults);
 assert.equal(result.sectionOrder[0],result.customSections[0].id);assert.equal(result.sectionOrder[1],'skills');assert.equal(result.sectionColumns[result.customSections[0].id],'side');assert.equal(result.sectionColumns.summary,'main');
});
test('settings search ranks direct matches and understands navigation aliases',()=>{
 assert.equal(searchSettings('Reorder')[0].id,'reorder');assert.equal(searchSettings('font size')[0].id,'font-size');assert.equal(searchSettings('my resumes')[0].id,'library');
 assert.ok(searchSettings('drag sections').some(item=>item.id==='reorder'));assert.ok(searchSettings('proficiency', [...settingsIndex,{id:'lang',label:'Languages',keywords:'proficiency',description:'',path:'Content'}]).some(item=>item.id==='lang'));
 assert.equal(searchSettings('nothing matches this').length,0);assert.ok(searchSettings('').length>0);
});
test('legacy resume migrates into a library and multiple documents remain independent',()=>{
 const storage=store();storage.setItem('fowlcv-document',JSON.stringify(defaults));let library=loadResumeLibrary(storage,defaults);
 assert.equal(library.documents.length,1);assert.equal(library.documents[0].data.name,'Alex');
 const next=starterResume(defaults,{...defaults,font:'Lora'},'Second draft');library=appendResume(library,next,'resume-second');
 library.documents[1].data.name='Taylor';assert.equal(library.documents[0].data.name,'Alex');persistResumeLibrary(storage,library);
 const loaded=loadResumeLibrary(storage,defaults);assert.equal(loaded.documents.length,2);assert.equal(loaded.activeId,'resume-second');assert.equal(loaded.documents[1].data.name,'Taylor');assert.equal(loaded.documents[1].data.font,'Lora');
});
test('new resumes use editable sample content without copying the previous person',()=>{
 const current={...defaults,name:'Private name',experience:[{title:'Private job'}],color:'#294c79',template:'atlas',columns:2};
 const next=starterResume(defaults,current,'Untitled resume');assert.equal(next.name,'Alex');assert.equal(next.experience[0].title,'Designer');assert.equal(next.summary,defaults.summary);assert.equal(next.template,'atlas');assert.equal(next.columns,2);
 next.experience[0].title='Edited';assert.equal(defaults.experience[0].title,'Designer');
 assert.equal(nextResumeTitle([{data:{title:'Untitled resume'}},{data:{title:'Untitled resume 2'}}]),'Untitled resume 3');
});
test('the expanded font list is accepted without changing other saved choices',()=>{
 assert.ok(fontFamilies.length>=24);assert.equal(new Set(fontFamilies).size,fontFamilies.length);
 for(const font of fontFamilies)assert.equal(normalizeResume({...defaults,font},defaults).font,font);
 assert.equal(normalizeResume({...defaults,font:'invalid; color:red'},defaults).font,'Inter');
});
