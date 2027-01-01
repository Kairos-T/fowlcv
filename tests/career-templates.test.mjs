import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {templates,getTemplatePreset,normalizeResume} from '../src/options.js';
import {careerTemplateIds,templateExamplePack} from '../src/examples.js';
import {fontFamilies} from '../src/fonts.js';
const base={name:'Alex',role:'Designer',email:'',phone:'',location:'',website:'',skills:'',links:'',experience:[],education:[],profiles:[],customSections:[],sectionTitles:{},sectionOrder:[],sectionColumns:{},sectionIcons:{},visible:{},...getTemplatePreset('minimal')};
test('twenty career templates add unique portable identities and complete presets',async()=>{
 assert.equal(careerTemplateIds.length,20);
 assert.equal(templates.length,62);
 assert.equal(new Set(templates.map(([id])=>id)).size,62);
 const css=await readFile(new URL('../src/style.css',import.meta.url),'utf8');
 for(const id of careerTemplateIds){
  const definition=templates.find(([key])=>id===key),style=getTemplatePreset(id);assert.ok(definition,id);assert.ok(definition[2].includes(':'),id);assert.ok(fontFamilies.includes(style.font),id);assert.ok(css.includes(`.resume.${id} .resume-header`),id);
  assert.equal(normalizeResume({...base,...style,template:id},base).template,id);
 }
});
test('career examples are role-specific, grow monotonically, and never mutate the base',()=>{
 const before=JSON.stringify(base),names=new Set(),roles=new Set();
 for(const id of careerTemplateIds){
  const pack=templateExamplePack(id,base);assert.ok(pack.variants.length>=6);assert.ok(pack.extraPoints.length>=8);
  const first=pack.variants[0];names.add(first.name);roles.add(first.role);assert.notEqual(first.role,'Product Designer',id);assert.ok(first.email.endsWith('@example.org'));assert.ok(first.experience.length>=2);assert.ok(first.education.length);
  for(let i=1;i<pack.variants.length;i++){
   const previous=pack.variants[i-1],current=pack.variants[i];
   assert.ok(current.experience.every((job,index)=>job.detail.length>=previous.experience[index].detail.length),id);
   assert.ok(current.customSections.length>=previous.customSections.length,id);
  }
  assert.equal(normalizeResume({...first,template:id},base).experience[0].title,first.experience[0].title);
 }
 assert.deepEqual([...names].sort(),['Jane Doe','John Doe']);assert.equal(roles.size,20);assert.equal(JSON.stringify(base),before);assert.equal(templateExamplePack('minimal',base),null);
});
