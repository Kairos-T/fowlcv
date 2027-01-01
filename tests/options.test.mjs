import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeResume, skillItems, safeUrl, inferredIcon, templates, filterTemplates, featuredTemplateIds, getTemplatePreset, templateStyleSettings, normalizePhotoSettings } from '../src/options.js';

const defaults = {
  name:'Alex', role:'Designer', links:'', skills:'', font:'Inter', color:'#333333',
  template:'minimal', paper:'A4', columns:1, size:10, margin:38, spacing:1.55,
  showIcons:false, profiles:[], skillFormat:'tags', skillBullet:'disc', customSections:[],
  experience:[], education:[], visible:{summary:true, experience:true, education:true, skills:true, links:false},
};
test('older documents receive new defaults without losing content', () => {
  const old = {name:'Taylor', skills:'Research, Design', experience:[{title:'Designer',detail:'Built a product'}],education:[],visible:{skills:false},template:'editorial'};
  const result = normalizeResume(old, defaults);
  assert.equal(result.name,'Taylor');
  assert.equal(result.experience[0].detail,'Built a product');
  assert.equal(result.template,'editorial');
  assert.equal(result.visible.skills,false);
  assert.equal(result.visible.summary,true);
  assert.deepEqual(result.customSections,[]);
  assert.equal(result.showIcons,false);
  assert.equal(result.skillFormat,'tags');
  assert.equal(result.skillBullet,'disc');
  assert.deepEqual(defaults.experience,[]);
});
test('new customization survives saving and importing JSON', () => {
  const data={...defaults, template:'studio', showIcons:true, skillFormat:'bullets', skillBullet:'dash',
    profiles:[{platform:'x',label:'@taylor',url:'https://x.com/taylor',showIcon:false}],
    customSections:[{id:'old-id',title:'Projects',visible:false,format:'paragraph',bullet:'square',entries:[{title:'FowlCV',company:'Open source',date:'2026',url:'https://example.com',detail:'Resume editor'}]}]};
  const result=normalizeResume(JSON.parse(JSON.stringify(data)),defaults);
  assert.equal(result.template,'studio');
  assert.equal(result.showIcons,false);
  assert.equal(result.sectionIcons.personal,true);
  assert.equal(result.skillBullet,'dash');
  assert.equal(result.skillFormat,'bullets');
  assert.deepEqual(result.profiles,data.profiles.map(profile=>({...profile,iconUrl:''})));
  assert.equal(result.customSections[0].type,'projects');
  assert.equal(result.customSections[0].title,'Projects');
  assert.equal(result.customSections[0].visible,false);
  assert.equal(result.customSections[0].format,'paragraph');
  assert.equal(result.customSections[0].bullet,'square');
  for(const [key,value] of Object.entries(data.customSections[0].entries[0]))assert.equal(result.customSections[0].entries[0][key],value);
  assert.equal(result.customSections[0].entries[0].startDate,'2026');
});
test('imported data cannot inject URLs, template classes, CSS, or duplicate section IDs', () => {
  const result=normalizeResume({...defaults,template:'evil injected',font:'Arial; color:red',color:'red; color:green',margin:2000,skillBullet:'bad',profiles:[{platform:'invalid'}],customSections:[{id:'same',entries:[null]},{id:'same'}]},defaults);
  assert.equal(result.template,'minimal');
  assert.equal(result.font,'Inter');
  assert.equal(result.color,'#333333');
  assert.equal(result.margin,65);
  assert.equal(result.skillBullet,'disc');
  assert.equal(result.profiles[0].platform,'link');
  assert.notEqual(result.customSections[0].id,result.customSections[1].id);
  assert.equal(result.customSections[0].entries[0].detail,'');
  for(const url of ['javascript:alert(1)','data:text/html,test','file:///tmp/private','']) assert.equal(safeUrl(url),'');
  assert.equal(safeUrl('github.com/taylor'),'https://github.com/taylor');
  assert.equal(safeUrl('mailto:hello@example.com'),'mailto:hello@example.com');
});
test('skills accept comma and newline lists and omit empty items', () => {
  assert.deepEqual(skillItems('Design, Research\nHTML & CSS,\n  '),['Design','Research','HTML & CSS']);
});
test('link icons recognize platforms and unknown labels have a website fallback', () => {
  assert.equal(inferredIcon('GitHub: github.com/taylor'),'github');
  assert.equal(inferredIcon('X: https://x.com/taylor'),'x');
  assert.equal(inferredIcon('LinkedIn: linkedin.com/in/taylor'),'linkedin');
  assert.equal(inferredIcon('Portfolio: example.com'),'globe');

});
test('invalid files fail before replacing a document', () => {
  for (const data of [null, [], {}, {name:'Taylor',experience:[]}]) assert.throws(()=>normalizeResume(data,defaults));
});

test('template search combines category and query with no duplicate template IDs', () => {
  assert.equal(new Set(templates.map(([id])=>id)).size,templates.length);
  assert.ok(templates.length>=24);
  assert.deepEqual(filterTemplates('  atlas '),templates.filter(([id])=>id==='atlas'));
  assert.ok(filterTemplates('', 'Creative').every(([, , , category])=>category==='Creative'));
  assert.equal(filterTemplates('atlas','Photo').length,0);
  assert.equal(filterTemplates('no such template').length,0);
});
test('typed section data survives rename and a save/import round trip', () => {
  const data={...defaults,customSections:[
    {type:'languages',title:'Spoken languages',entries:[{title:'Korean',proficiency:'professional',detail:'Client presentations'}]},
    {type:'certifications',title:'Credentials',entries:[{title:'Cloud certification',company:'Issuer',credentialId:'ABC-123',startDate:'2025-06',endDate:'2028-06'}]},
    {type:'publications',title:'Publications',entries:[{title:'A paper',authors:'Alex, Sam'}]},
  ]};
  const result=normalizeResume(JSON.parse(JSON.stringify(data)),defaults);
  assert.equal(result.customSections[0].type,'languages');
  assert.equal(result.customSections[0].entries[0].proficiency,'professional');
  assert.equal(result.customSections[1].entries[0].credentialId,'ABC-123');
  assert.equal(result.customSections[1].entries[0].endDate,'2028-06');
  assert.equal(result.customSections[2].entries[0].authors,'Alex, Sam');
});
test('legacy section types are inferred while arbitrary custom sections stay custom', () => {
  const result=normalizeResume({...defaults,customSections:[{title:'Languages',entries:[{title:'English',company:'Fluent'}]},{title:'Creative work',entries:[]}]},defaults);
  assert.equal(result.customSections[0].type,'languages');
  assert.equal(result.customSections[0].entries[0].company,'Fluent');
  assert.equal(result.customSections[1].type,'custom');
});

test('featured templates are six unique options and all templates have complete valid presets', () => {
  assert.equal(featuredTemplateIds.length,6);
  assert.equal(new Set(featuredTemplateIds).size,6);
  for(const [id] of templates){
    const preset=getTemplatePreset(id);
    assert.ok(preset.margin>=20&&preset.margin<=65);
    assert.ok(preset.spacing>=1.1&&preset.spacing<=2);
    assert.ok([1,2].includes(preset.columns));
    const {layoutSettings,sectionSpacingOverrides,...style}=templateStyleSettings(id,defaults,false);
    assert.deepEqual(style,preset);
    assert.ok(Object.values(layoutSettings).every(value=>value===null));
    assert.deepEqual(sectionSpacingOverrides,{});
    assert.deepEqual(templateStyleSettings(id,defaults,true),{});
  }
  assert.notDeepEqual(getTemplatePreset('compact'),getTemplatePreset('editorial'));
  assert.ok(filterTemplates('', 'Photo').length>=4);
});
test('section headings, date format, photo visibility, and crop settings survive importing', () => {
  const result=normalizeResume({...defaults,sectionTitles:{experience:'Work history',summary:'About me'},dateFormat:'numeric',showPhoto:false,photoSettings:{zoom:2,x:30,y:70,rotation:90}},defaults);
  assert.equal(result.sectionTitles.experience,'Work history');
  assert.equal(result.sectionTitles.summary,'About me');
  assert.equal(result.sectionTitles.skills,'Skills');
  assert.equal(result.dateFormat,'numeric');
  assert.equal(result.showPhoto,false);
  assert.deepEqual(result.photoSettings,{zoom:2,x:30,y:70,rotation:90});
  assert.deepEqual(normalizePhotoSettings({zoom:20,x:-10,y:200,rotation:'bad'}),{zoom:3,x:0,y:100,rotation:0});
});
test('only local raster photos are accepted in imported documents', () => {
  for(const photo of ['https://example.com/picture.jpg','data:image/svg+xml;base64,PHN2Zz4=','data:text/html;base64,aGVsbG8='])assert.equal(normalizeResume({...defaults,photo},defaults).photo,'');
});

test('legacy text links migrate once into structured links with recognizable types', () => {
  const result=normalizeResume({...defaults,links:'GitHub: github.com/alex\nInstagram: instagram.com/alex\nhttps://example.com',showIcons:true},defaults);
  assert.equal(result.links,'');
  assert.equal(result.profiles.length,3);
  assert.equal(result.profiles[0].platform,'github');
  assert.equal(result.profiles[1].platform,'instagram');
  assert.equal(result.profiles[0].url,'github.com/alex');
  assert.equal(normalizeResume(result,defaults).profiles.length,3);
});
test('mixed section or individual link icon settings untick the global preference', () => {
  const result=normalizeResume({...defaults,showIcons:true,sectionIcons:{personal:true,summary:true,experience:true,education:true,skills:false,links:true},profiles:[{platform:'instagram',url:'https://instagram.com/alex',showIcon:true,iconUrl:'https://example.com/icon.png'}]},defaults);
  assert.equal(result.showIcons,false);
  assert.equal(result.sectionIcons.skills,false);
  assert.equal(result.sectionIcons.experience,true);
  assert.equal(result.profiles[0].iconUrl,'https://example.com/icon.png');
});
test('text field list indents survive imports and remain within bounds',()=>{
 const result=normalizeResume({name:'Alex',summaryIndent:5,experience:[{title:'Designer',detail:'- Built',detailIndent:0}],education:[{detailIndent:12}],customSections:[{type:'projects',entries:[{detailIndent:99}]}]},defaults);
 assert.equal(result.summaryIndent,5);assert.equal(result.experience[0].detailIndent,0);assert.equal(result.education[0].detailIndent,12);assert.equal(result.customSections[0].entries[0].detailIndent,40);
 const old=normalizeResume({name:'Alex',experience:[{}],education:[]},defaults);assert.equal(old.experience[0].detailIndent,13);
});
test('career search recognizes ordinary job titles and purpose filters',()=>{
 for(const [query,id] of [['teacher','classroom'],['nurse','care'],['lawyer','counsel'],['student','launch'],['designer','atelier'],['software developer','framework']])assert.ok(filterTemplates(query).some(([key])=>key===id),query);
 assert.ok(filterTemplates('','All','Education').every(([id])=>id==='classroom'));
 assert.deepEqual(templateStyleSettings('modern',{layoutSettings:{nameSize:44}},true),{});
 assert.equal(templateStyleSettings('modern',{},false).layoutSettings.nameSize,null);
});
test('individual section spacing survives imports without stale section IDs',()=>{
 const data=normalizeResume({...defaults,customSections:[{id:'projects-specific',type:'projects',entries:[]}],sectionSpacingOverrides:{experience:22,'projects-specific':70,missing:20,skills:'invalid'}},defaults);
 assert.deepEqual(data.sectionSpacingOverrides,{experience:22,'projects-specific':60});
});
