import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeEditorLayout,editorLayoutStyle,moveEntry,advancedLayoutControls} from '../src/editor-layout.js';
import {normalizeResume,getTemplatePreset} from '../src/options.js';
test('advanced controls preserve template defaults until explicitly overridden',()=>{
 assert.equal(editorLayoutStyle({}),'');
 const settings=normalizeEditorLayout({nameSize:200,headingSize:12,bodyLineHeight:1.7,columnRatio:2,columnGap:26,headingCase:'none',headingDivider:'double'});
 assert.equal(settings.nameSize,52);assert.equal(settings.entrySpacing,null);
 const css=editorLayoutStyle({layoutSettings:settings});assert.match(css,/--custom-column-ratio:2fr/);assert.match(css,/--custom-heading-divider:3px double/);
 assert.ok(advancedLayoutControls({},'typography').includes('Template default'));
});
test('entry moves preserve item identity and validate boundaries',()=>{
 const entries=[{id:'a'},{id:'b'},{id:'c'}];assert.deepEqual(moveEntry(entries,1,-1).map(x=>x.id),['b','a','c']);assert.equal(moveEntry(entries,1,-1)[0],entries[1]);assert.deepEqual(moveEntry(entries,0,-1),entries);assert.deepEqual(entries.map(x=>x.id),['a','b','c']);
});
test('entry, section and pagination identities survive portable round trips',()=>{
 const defaults={name:'John',experience:[],education:[],visible:{},...getTemplatePreset('minimal')};
 const input={...defaults,layoutSettings:{columnGap:29},summaryFormat:'explicit',experience:[{id:'job-stable',title:'Engineer',detail:'Paragraph',detailFormat:'explicit',keepTogether:false}],customSections:[{id:'projects-stable',type:'projects',entries:[{id:'project-stable',detailFormat:'explicit'}]}],pageBreakBefore:['projects-stable']};
 const result=normalizeResume(input,defaults);assert.equal(result.experience[0].id,'job-stable');assert.equal(result.experience[0].detailFormat,'explicit');assert.equal(result.experience[0].keepTogether,false);assert.equal(result.customSections[0].id,'projects-stable');assert.equal(result.customSections[0].entries[0].id,'project-stable');assert.deepEqual(result.pageBreakBefore,['projects-stable']);assert.equal(result.layoutSettings.columnGap,29);
 assert.deepEqual(normalizeResume(JSON.parse(JSON.stringify(result)),defaults),result);
});
test('successive advanced changes retain prior edits when saving replaces app state',async()=>{
 const {bindEditorLayoutControls}=await import('../src/editor-layout.js');
 const inputs=[{dataset:{advancedLayout:'columnRatio'},value:'2.3'},{dataset:{advancedLayout:'columnGap'},value:'28'},{dataset:{advancedLayout:'entrySpacing'},value:'11'}];
 const root={querySelectorAll:selector=>selector==='[data-advanced-layout]'?inputs:[]};let saved={layoutSettings:{}};
 bindEditorLayoutControls(root,saved,next=>{saved={layoutSettings:structuredClone(next)}});
 inputs.forEach(input=>input.onchange());assert.equal(saved.layoutSettings.columnRatio,2.3);assert.equal(saved.layoutSettings.columnGap,28);assert.equal(saved.layoutSettings.entrySpacing,11);
});
