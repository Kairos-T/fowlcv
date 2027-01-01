const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const fields={
  nameSize:{label:'Name size',min:18,max:52,step:.5,unit:'pt',group:'typography',variable:'name-size'},
  headingSize:{label:'Section heading size',min:8,max:20,step:.5,unit:'pt',group:'typography',variable:'heading-size'},
  bodyLineHeight:{label:'Body line height',min:1.1,max:2.4,step:.05,unit:'×',group:'typography',variable:'line-height'},
  headingLetterSpacing:{label:'Heading letter spacing',min:0,max:3,step:.1,unit:'pt',group:'typography',variable:'heading-letter-spacing'},
  sectionSpacing:{label:'Section spacing',min:4,max:40,step:1,unit:'pt',group:'layout',variable:'section-spacing'},
  entrySpacing:{label:'Entry spacing',min:0,max:30,step:1,unit:'pt',group:'layout',variable:'entry-spacing'},
  columnRatio:{label:'Main-to-side column ratio',min:.8,max:3,step:.1,unit:': 1',group:'layout',variable:'column-ratio'},
  columnGap:{label:'Column gap',min:8,max:48,step:1,unit:'pt',group:'layout',variable:'column-gap'},
};
export function normalizeEditorLayout(value={}){
  const input=value&&typeof value==='object'?value:{},result={};
  for(const [key,field] of Object.entries(fields))result[key]=input[key]!==null&&input[key]!==''&&Number.isFinite(Number(input[key]))?Math.min(field.max,Math.max(field.min,Number(input[key]))):null;
  result.headingCase=['uppercase','none'].includes(input.headingCase)?input.headingCase:null;
  result.headingDivider=['none','line','double'].includes(input.headingDivider)?input.headingDivider:null;
  return result;
}
export function editorLayoutStyle(data={}){
  const value=normalizeEditorLayout(data.layoutSettings),styles=[];
  for(const [key,field] of Object.entries(fields))if(value[key]!==null)styles.push(`--custom-${field.variable}:${value[key]}${key==='columnRatio'?'fr':key==='bodyLineHeight'?'':'px'}`);
  if(value.headingCase)styles.push(`--custom-heading-case:${value.headingCase}`);
  if(value.headingDivider)styles.push(`--custom-heading-divider:${({none:'0 solid transparent',line:'1px solid currentColor',double:'3px double currentColor'})[value.headingDivider]}`);
  return styles.length?styles.join(';')+';':'';
}
export function advancedLayoutControls(data={},group='all'){
  const value=normalizeEditorLayout(data.layoutSettings),selected=Object.entries(fields).filter(([,field])=>group==='all'||field.group===group);
  const controls=selected.map(([key,field])=>`<label class="field advanced-layout-field">${field.label} <span class="optional-label">${field.unit}</span><input type="number" min="${field.min}" max="${field.max}" step="${field.step}" value="${value[key]??''}" placeholder="Template default" data-advanced-layout="${key}"></label>`).join('');
  const choices=group==='layout'?'':[['headingCase','Heading capitalization',[['','Template default'],['uppercase','UPPERCASE'],['none','As entered']]],[ 'headingDivider','Heading divider',[['','Template default'],['none','None'],['line','Line'],['double','Double line']]]].map(([key,label,options])=>`<label class="field">${label}<select data-advanced-layout="${key}">${options.map(([id,title])=>`<option value="${id}" ${value[key]===id||(!id&&value[key]===null)?'selected':''}>${title}</option>`).join('')}</select></label>`).join('');
  return `<details class="advanced-layout-settings"><summary>Advanced ${group==='typography'?'typography':group==='layout'?'layout':'layout & typography'}</summary><p class="field-hint">Leave a value empty to use this template’s settings.</p><div class="advanced-layout-grid">${controls}${choices}</div><button class="text-button" type="button" data-reset-advanced-layout="${esc(group)}">Reset these settings to template defaults</button></details>`;
}
export function bindEditorLayoutControls(root,data,onChange,onReset=()=>{}){
  let settings=normalizeEditorLayout(data.layoutSettings);
  const commit=next=>{settings=normalizeEditorLayout(next);onChange(settings)};
  root.querySelectorAll('[data-advanced-layout]').forEach(input=>input.onchange=()=>{const key=input.dataset.advancedLayout;commit({...settings,[key]:input.value===''?null:fields[key]?Number(input.value):input.value})});
  root.querySelectorAll('[data-reset-advanced-layout]').forEach(button=>button.onclick=()=>{const next={...settings},group=button.dataset.resetAdvancedLayout;for(const [key,field] of Object.entries(fields))if(group==='all'||field.group===group)next[key]=null;if(group!=='layout'){next.headingCase=null;next.headingDivider=null}commit(next);onReset()});
}
export function moveEntry(items,index,direction){
  const source=Array.isArray(items)?items:[],from=Number(index),to=from+Number(direction);
  if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||from>=source.length||to<0||to>=source.length)return [...source];
  const result=[...source],[item]=result.splice(from,1);result.splice(to,0,item);return result;
}
export function entryMoveControls(owner,index,total,{sectionIndex}={}){
  const arrow=direction=>`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${direction==='up'?'M12 19V5m-6 6 6-6 6 6':'M12 5v14m-6-6 6 6 6-6'}"/></svg>`;
  return `<div class="entry-move-controls" role="group" aria-label="Move this entry"><button type="button" class="text-button" data-move-entry="${esc(owner)}" data-entry-index="${index}" data-direction="-1" ${sectionIndex!==undefined?`data-entry-section="${sectionIndex}"`:''} ${index===0?'disabled':''} aria-label="Move entry up">${arrow('up')}</button><button type="button" class="text-button" data-move-entry="${esc(owner)}" data-entry-index="${index}" data-direction="1" ${sectionIndex!==undefined?`data-entry-section="${sectionIndex}"`:''} ${index>=total-1?'disabled':''} aria-label="Move entry down">${arrow('down')}</button></div>`;
}
export function entryTextOptions(entry,owner,index,sectionIndex){
  return `<label class="visibility entry-keep-together"><input type="checkbox" data-keep-entry="${esc(owner)}" data-entry-index="${index}" ${sectionIndex!==undefined?`data-entry-section="${sectionIndex}"`:''} ${entry.keepTogether!==false?'checked':''}> Keep this entry together on one page</label>`;
}
export function sectionPageBreakControl(id,data={}){
  return `<label class="visibility"><input type="checkbox" data-section-page-break="${esc(id)}" ${(data.pageBreakBefore||[]).includes(id)?'checked':''}> Start this section on a new page</label><label class="field">Space before section <span class="optional-label">pt</span><input type="number" min="0" max="60" step="1" value="${data.sectionSpacingOverrides?.[id]??''}" placeholder="Use global spacing" data-section-spacing="${esc(id)}"></label>`;
}
