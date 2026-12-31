import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {templates,getTemplatePreset,normalizeResume} from '../src/options.js';
import {fontFamilies} from '../src/fonts.js';
const additions=['muse','ribbon','fieldnotes','facet','columnist','nest','terrace','mosaic'];
test('new designs have distinct complete presets, styles, and portable identities',async()=>{
 const css=await readFile(new URL('../src/style.css',import.meta.url),'utf8');
 const presets=[];
 for(const id of additions){
  const definition=templates.find(([key])=>key===id);assert.ok(definition,id);
  const preset=getTemplatePreset(id);presets.push(preset);
  assert.ok(fontFamilies.includes(preset.font),id);
  assert.ok(css.includes(`.resume.${id} .resume-header`),id);
  const normalized=normalizeResume({name:'Example',experience:[],education:[],template:id,...preset},{name:'Example',experience:[],education:[],visible:{},template:'minimal',...getTemplatePreset('minimal')});
  assert.equal(normalized.template,id);assert.equal(normalized.font,preset.font);
 }
 assert.equal(new Set(presets.map(preset=>JSON.stringify(preset))).size,additions.length);
 assert.ok(presets.some(preset=>preset.columns===1));assert.ok(presets.some(preset=>preset.columns===2));
});
