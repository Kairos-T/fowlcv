import { loadResumeLibrary, persistResumeLibrary, blankResume, nextResumeTitle, appendResume } from './resume-library.js';
import { defaultSectionOrder, columnOptions, normalizeSectionOrder, normalizeSectionColumns, orderedSections, moveSection as moveLayoutSection, dropSection } from './layout.js';
import { settingsIndex, searchSettings, helpSteps } from './navigation.js';
import { paginateResume } from './pagination.js';
import { sectionTypes, proficiencyOptions, proficiencyLabel, blankEntry, defaultSectionTitles } from './sections.js';
import { normalizeEntryDates, formatDateRange as formatEntryDates, dateRangeError, convertDatePrecision, dateFormats } from './dates.js';
import { templates, templateCategories, filterTemplates, featuredTemplateIds, templateStyleSettings, defaultPhotoSettings, normalizePhotoSettings, bulletStyles, platforms, normalizeResume, skillItems, safeUrl, safeIconUrl, inferredIcon } from './options.js';
const icons={feather:'<path d="M20 3c-5-2-13 2-13 9v5h5c7 0 11-9 8-14Z"/><path d="m4 21 12-12M7 14h5"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',sliders:'<path d="M4 7h6m4 0h6M4 17h10m4 0h2"/><circle cx="12" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',file:'<path d="M14 2H5v20h14V7Z M14 2v6h5M8 12h8m-8 4h8"/>',download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>',check:'<path d="m5 12 4 4L19 6"/>',chevron:'<path d="m9 5 7 7-7 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',github:'<path d="M9 19c-5 1-5-3-7-3m14 6v-4a4 4 0 0 0-1-3c4 0 7-2 7-6a5 5 0 0 0-1-4 5 5 0 0 0 0-4s-2 0-4 2a14 14 0 0 0-8 0C7 1 5 1 5 1a5 5 0 0 0 0 4 5 5 0 0 0-1 4c0 4 3 6 7 6a4 4 0 0 0-1 3v4"/>',undo:'<path d="M3 10h12a6 6 0 0 1 0 12M3 10l5-5M3 10l5 5"/>',mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 5 10 8L22 5"/>',spark:'<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 3h.01"/>'};
Object.assign(icons, {
  expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M3 3l6 6m12-6-6 6M3 21l6-6m12 6-6-6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  briefcase: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M3 12a18 18 0 0 0 18 0m-9 0v3"/>',
  education: '<path d="m2 9 10-5 10 5-10 5Zm4 2v6c4 3 8 3 12 0v-6m4-2v7"/>',
  badge: '<circle cx="12" cy="9" r="6"/><path d="m8 14-2 8 6-3 6 3-2-8"/>',
  x: '<path d="M4 3h5l11 18h-5ZM20 3 4 21"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 10v7m0-10v.01M11 17v-7m0 3c0-4 6-4 6 0v4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  folder: '<path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  link: '<path d="m10 13 4-4m-5 7-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m0 2 2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0"/>',
  phone: '<path d="m4 3 4-1 3 6-3 2c1 3 3 5 6 6l2-3 6 3-1 4c-1 4-8 1-12-3S0 5 4 3Z"/>',
  location: '<path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
});
const icon=(name,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.link||icons.file}</svg>`;
const initial={title:'Product Designer Resume',name:'Alex Morgan',role:'Product Designer',email:'alex.morgan@email.com',phone:'+1 (415) 555-0128',location:'San Francisco, CA',website:'alexmorgan.design',photo:'',showPhoto:true,photoSettings:{...defaultPhotoSettings},dateFormat:'short',summary:'Thoughtful product designer with 6+ years of experience turning complex problems into simple, intuitive digital experiences. I bring a balance of systems thinking, visual craft, and a deep curiosity about people.',experience:[{title:'Senior Product Designer',company:'Linear',date:'2022 — Present',detail:'Led end-to-end design for core collaboration features, helping teams plan and build better products.\nPartnered with engineering and product to ship a redesigned workspace, increasing activation by 24%.\nBuilt and maintained a design system used across 3 product teams.'},{title:'Product Designer',company:'Notion',date:'2019 — 2022',detail:'Designed intuitive tools that helped people organize their work and bring ideas to life.\nConducted user research and translated insights into thoughtful product improvements.\nCollaborated with a cross-functional team from early concept to launch.'}],education:[{title:'BFA, Interaction Design',company:'California College of the Arts',date:'2015 — 2019',detail:'Graduated with distinction'}],skills:'Product strategy, User research, Interaction design, Visual design, Prototyping, Design systems, Figma, FigJam, HTML & CSS',links:'LinkedIn: linkedin.com/in/alexmorgan\nPortfolio: alexmorgan.design',font:'Inter',size:10,margin:38,spacing:1.55,columns:1,color:'#333333',template:'minimal',paper:'A4',showIcons:false,sectionIcons:{personal:false,summary:false,experience:false,education:false,skills:false,links:false},profiles:[],skillFormat:'tags',skillBullet:'disc',customSections:[],sectionOrder:[...defaultSectionOrder],sectionColumns:{},sectionTitles:{...defaultSectionTitles},visible:{summary:true,experience:true,education:true,skills:true,links:false}};
let library=loadResumeLibrary(localStorage,initial);
let state=structuredClone(library.documents.find(record=>record.id===library.activeId).data);
let librarySaveError=false;const resumeViews=new Map();
let pendingTemplate, pendingPhotoSettings, galleryQuery='', galleryCategory='All';
let keepCurrentStyle=localStorage.getItem('fowlcv-keep-style')==='true';
let searchMatches=[], searchSelection=-1, draggedSection='';
let zoomMode='fit-width';
let tab=library.openIds.includes(library.activeId)?'design':'resumes', design='layout', expanded='personal', zoom=100, history=[], future=[];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){library.documents.find(record=>record.id===library.activeId).data=structuredClone(state);persistLibraryStatus();refreshResumeTabTitles()}
function change(key,value){history.push(JSON.stringify(state));future=[];if(typeof key==='object')Object.assign(state,key);else state[key]=value;state.sectionOrder=normalizeSectionOrder(state.sectionOrder,state.customSections);state.sectionColumns=normalizeSectionColumns(state.sectionColumns,state.customSections);state.showIcons=iconFlags().every(Boolean);save();renderPreview();syncIconControls();}
function field(label,key,multi=false){return `<label class="field">${label}${multi?`<textarea data-field="${key}" rows="4">${esc(state[key])}</textarea>`:`<input data-field="${key}" value="${esc(state[key])}">`}</label>`}
function render(){document.querySelector('#app').innerHTML=`<header class="topbar"><a class="brand" href="/">${icon('feather',28)}<span>fowl<span class="brand-light">cv</span></span><span class="beta">beta</span></a><div class="document-title"><input aria-label="Resume name" id="document-title" value="${esc(state.title)}"><span class="save-state">${icon('check',14)} All changes saved</span></div><div class="header-actions"><button class="button subtle" id="save-file">${icon('download',17)}<span>Save file</span></button><button class="button primary" id="export">${icon('download',17)} Export PDF</button></div></header>${resumeTabsMarkup()}<div class="workspace" id="resume-workspace" role="tabpanel" aria-labelledby="tab-${library.activeId}"><aside class="rail"><div class="rail-main">${[['content','file','Content'],['design','sliders','Design'],['templates','grid','Templates'],['resumes','folder','My Resumes']].map(([id,i,l])=>`<button class="rail-button ${tab===id?'active':''}" data-tab="${id}">${icon(i,22)}<span>${l}</span></button>`).join('')}</div><button class="rail-button" id="help">${icon('help',21)}<span>Help</span></button><div class="avatar">AM</div></aside>${tab==='resumes'?resumesPanel():`<aside class="editor">${settingsSearchMarkup()}<div class="editor-heading"><h1>${tab==='design'?'Make it yours.':tab==='content'?'Tell your story.':'A strong start.'}</h1><p>${tab==='design'?'Small details. A big first impression.':tab==='content'?'Your experience, in your own words.':'Find a layout that feels like you.'}</p></div>${tab==='design'?designPanel():tab==='content'?contentPanel():templatePanel()}<div class="editor-footer">${icon('feather',17)}<span>Your story. Your way. Always free.</span></div></aside><main class="preview-area" tabindex="0" aria-label="Resume preview. Use Control or Command plus or minus to zoom the resume."><div class="preview-toolbar"><div class="preview-label">${icon('eye',17)}<span>Live preview</span><span class="live-dot"></span></div><div class="preview-tools"><button class="icon-button" id="undo" aria-label="Undo" ${!history.length?'disabled':''}>${icon('undo',16)}</button><button class="icon-button redo" id="redo" aria-label="Redo" ${!future.length?'disabled':''}>${icon('undo',16)}</button><span class="tool-divider"></span><button class="icon-button" id="zoom-out" aria-label="Zoom out">−</button><span id="zoom-label">${zoom}%</span><button class="icon-button" id="zoom-in" aria-label="Zoom in">+</button><select id="zoom-fit-mode" aria-label="Preview zoom mode"><option value="fit-width" ${zoomMode==='fit-width'?'selected':''}>Fit width</option><option value="fit-page" ${zoomMode==='fit-page'?'selected':''}>Fit page</option><option value="manual" ${zoomMode==='manual'?'selected':''}>Custom</option></select><span class="tool-divider"></span><button class="paper-button" id="paper-toggle">${state.paper} ${icon('chevron',12)}</button></div></div><div class="preview-page-status"><strong id="preview-page-summary">1 A4 page</strong></div><div class="paper-stage"><div id="resume"></div></div><div class="preview-bottom"><span><span class="live-dot"></span> Looking good. Let your experience do the talking.</span><span id="page-count">1 page</span></div></main>`}</div><footer class="app-footer"><span>Made for your next chapter.</span><span>${icon('github',14)} Open source & free forever <span class="footer-divider">|</span> ${icon('check',14)} Your data stays in your browser</span></footer><div id="toast" role="status"></div><input type="file" id="import-input" accept="application/json" hidden>${galleryDialog()}${photoDialog()}${helpDialog()}`;bind();renderPreview();if(librarySaveError)persistLibraryStatus()}
function designPanel(){return `<div class="segmented design-tabs">${['layout','typography','color'].map(t=>`<button class="${design===t?'selected':''}" data-design="${t}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div><div class="panel-body">${design==='layout'?`<section class="control-section"><div class="section-label"><h2>Template</h2><button class="text-button" id="browse">Browse all ${icon('chevron',12)}</button></div><button class="current-template" id="template-select"><div class="mini-paper"><b></b><i></i><hr><i></i><i></i><hr><i></i><i></i></div><span><strong>${templates.find(([id])=>id===state.template)[1]}</strong><small>${templates.find(([id])=>id===state.template)[2]}</small><span class="template-tag">${state.template==='modern'?'Modern':'Professional'}</span></span>${icon('chevron',16)}</button></section><section class="control-section" id="page-layout"><h2>Page layout</h2><label class="control-label">Paper size</label><div class="segmented">${['A4','Letter'].map(p=>`<button data-paper="${p}" class="${state.paper===p?'selected':''}">${p}<small>${p==='A4'?'210 × 297 mm':'8.5 × 11 in'}</small></button>`).join('')}</div><label class="control-label">Columns</label><div class="segmented columns" id="columns-control">${[1,2].map(n=>`<button data-columns="${n}" class="${state.columns===n?'selected':''}"><span class="column-icon ${n===2?'two':''}"></span>${n===1?'One column':'Two columns'}</button>`).join('')}</div></section>${reorderPanel()}<section class="control-section"><div class="section-label"><h2>Spacing</h2><button class="text-button muted" id="reset-spacing">Reset</button></div>${range('Page margins','margin',20,65,1,'pt')}${range('Section spacing','spacing',1.1,2,0.05,'×')}<div class="tip">${icon('spark',17)}<p>A little breathing room goes a long way.<br>Keep margins balanced for an easy read.</p></div></section>`:design==='typography'?`<section class="control-section"><h2>Typography</h2><label class="field">Font family<select id="font-select">${['Inter','Georgia','Arial','Times New Roman','Verdana'].map(f=>`<option ${state.font===f?'selected':''}>${f}</option>`).join('')}</select></label>${range('Font size','size',8,14,0.5,'pt')}<p class="field-hint">Scales your whole resume, keeping names, headings, and details in proportion.</p><label class="field">Date format<select data-date-format>${selectOptions(dateFormats,state.dateFormat)}</select></label><p class="field-hint">Applies across the resume. Dates with no month stay year-only.</p><p class="font-sample" style="font-family:${state.font};font-size:${state.size*2.8}px">Good design tells<br>a clear story.</p></section>`:`<section class="control-section"><h2>Accent color</h2><p class="section-description">A small touch of personality for headings and details.</p><div class="swatches">${['#333333','#7354cc','#2b6571','#294c79','#8b4c48','#467350'].map(c=>`<button class="swatch ${state.color===c?'chosen':''}" style="--swatch:${c}" data-color="${c}" aria-label="Use ${c}">${state.color===c?icon('check',16):''}</button>`).join('')}</div><label class="field">Custom color<input type="color" id="custom-color" value="${state.color}"></label></section>`}</div>`}
function range(label,key,min,max,step,unit){return `<div class="range-control"><div class="range-heading"><label for="${key}">${label}</label>${key==='size'?`<button class="text-button" id="reset-size">Reset to ${initial.size} pt</button>`:''}</div><output id="${key}-value">${state[key]} <span>${unit}</span></output><input type="range" id="${key}" min="${min}" max="${max}" step="${step}" value="${state[key]}" data-range="${key}" data-unit="${unit}"><div class="range-labels"><span>${key==='margin'?'Narrow':key==='size'?'Small':'Compact'}</span><span>${key==='margin'?'Wide':key==='size'?'Large':'Relaxed'}</span></div></div>`}
function selectOptions(options, selected) {
  return options.map(([id, label]) => `<option value="${id}" ${selected === id ? 'selected' : ''}>${esc(label)}</option>`).join('');
}
function formatControls(format, bullet, attrs, formats = [['bullets','Point form'],['paragraph','Paragraphs']]) {
  return `<div class="format-controls"><label class="field">Display as<select ${attrs('format')}>${selectOptions(formats, format)}</select></label>${format === 'bullets' ? `<label class="field">Bullet style<select ${attrs('bullet')}>${selectOptions(bulletStyles, bullet)}</select></label>` : ''}</div>`;
}
function initials() {
  return state.name.trim().split(/\s+/).filter(Boolean).map(word=>word[0]).slice(0,2).join('').toUpperCase()||'You';
}
function photoImage(photo=state.photo, settings=state.photoSettings, alt='Profile photo') {
  const value=normalizePhotoSettings(settings);
  const transform=`translate(${(50-value.x)*(value.zoom-1)}%,${(50-value.y)*(value.zoom-1)}%) scale(${value.zoom}) rotate(${value.rotation}deg)`;
  return `<img src="${esc(photo)}" alt="${esc(alt)}" style="object-position:${value.x}% ${value.y}%;transform:${transform}">`;
}
function photoEditor() {
  return `<div class="photo-controls"><label class="visibility"><input type="checkbox" id="show-photo" ${state.showPhoto?'checked':''}> Show photo on resume</label><div class="photo-editor"><div class="photo-editor-preview">${state.photo?photoImage():`<span>${esc(initials())}</span>`}</div><div><button class="text-button" id="choose-photo">${state.photo?'Change photo':'Add a photo'}</button>${state.photo?'<button class="text-button" id="edit-photo">Edit photo</button><button class="text-button remove-entry" id="remove-photo">Remove</button>':''}<p>JPG, PNG, or WebP, up to 1 MB. Crop, reposition, or hide it anytime.</p></div><input type="file" id="profile-photo" accept="image/jpeg,image/png,image/webp" hidden></div></div>`;
}
function photoDialog() {
  return `<dialog id="photo-dialog" aria-labelledby="photo-dialog-title"><div class="gallery-header"><div><h2 id="photo-dialog-title">Make the photo yours.</h2><p>Zoom in, then drag the photo to position it.</p></div><button class="icon-button" id="close-photo-editor" aria-label="Close photo editor">${icon('close',20)}</button></div><div class="photo-dialog-body"><div id="photo-crop-frame" class="photo-crop-frame" aria-label="Photo crop preview"></div><div class="photo-adjustments">${[['zoom','Zoom',1,3,.05],['x','Horizontal position',0,100,1],['y','Vertical position',0,100,1]].map(([key,label,min,max,step])=>`<label class="photo-adjustment">${label}<output id="photo-${key}-value"></output><input type="range" data-photo-adjustment="${key}" min="${min}" max="${max}" step="${step}"></label>`).join('')}<div class="photo-rotation"><button class="button subtle" id="rotate-photo">${icon('undo',15)} Rotate 90°</button><button class="text-button" id="reset-photo">Reset crop</button></div></div></div><div class="gallery-footer"><button class="button subtle" id="cancel-photo">Cancel</button><button class="button primary" id="apply-photo">Save photo edits</button></div></dialog>`;
}
function updatePhotoEditor() {
  const frame=document.getElementById('photo-crop-frame');
  const image=frame.querySelector('img');
  if(image){const holder=document.createElement('div');holder.innerHTML=photoImage(state.photo,pendingPhotoSettings);image.style.cssText=holder.firstChild.style.cssText}else frame.innerHTML=photoImage(state.photo,pendingPhotoSettings);
  for(const key of ['zoom','x','y']){
    document.querySelector(`[data-photo-adjustment="${key}"]`).value=pendingPhotoSettings[key];
    document.getElementById(`photo-${key}-value`).textContent=key==='zoom'?`${pendingPhotoSettings[key].toFixed(2)}×`:`${Math.round(pendingPhotoSettings[key])}%`;
  }
}
function openPhotoEditor() {
  pendingPhotoSettings={...state.photoSettings};document.getElementById('photo-crop-frame').classList.toggle('portrait-crop',state.template==='photofolio');updatePhotoEditor();
  document.getElementById('photo-dialog').showModal();
}
function bindPhoto() {
  const input=document.getElementById('profile-photo');
  if(!input)return;
  document.getElementById('show-photo').onchange=event=>change('showPhoto',event.target.checked);
  document.getElementById('choose-photo').onclick=()=>input.click();
  document.getElementById('edit-photo')?.addEventListener('click',openPhotoEditor);
  document.getElementById('remove-photo')?.addEventListener('click',()=>{change({photo:'',photoSettings:{...defaultPhotoSettings}});render()});
  input.onchange=()=>{
    const file=input.files[0];if(!file)return;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>1024*1024){toast('Choose a JPG, PNG, or WebP image smaller than 1 MB.');input.value='';return}
    const reader=new FileReader();
    reader.onerror=()=>toast('Could not read this image. Try another file.');
    reader.onload=async()=>{
      try{const image=new Image();image.src=reader.result;await image.decode();change({photo:reader.result,showPhoto:true,photoSettings:{...defaultPhotoSettings}});render();openPhotoEditor()}catch{toast('Could not open this image. Try another file.')}
    };
    reader.readAsDataURL(file);
  };
  const dialog=document.getElementById('photo-dialog');
  document.getElementById('close-photo-editor').onclick=()=>dialog.close();
  document.getElementById('cancel-photo').onclick=()=>dialog.close();
  document.getElementById('apply-photo').onclick=()=>{dialog.close();change('photoSettings',{...pendingPhotoSettings});render()};
  document.querySelectorAll('[data-photo-adjustment]').forEach(slider=>slider.oninput=()=>{pendingPhotoSettings[slider.dataset.photoAdjustment]=Number(slider.value);updatePhotoEditor()});
  document.getElementById('rotate-photo').onclick=()=>{pendingPhotoSettings.rotation=(pendingPhotoSettings.rotation+90)%360;updatePhotoEditor()};
  document.getElementById('reset-photo').onclick=()=>{pendingPhotoSettings={...defaultPhotoSettings};updatePhotoEditor()};
  const frame=document.getElementById('photo-crop-frame');let drag;
  frame.onpointerdown=event=>{event.preventDefault();frame.setPointerCapture(event.pointerId);drag={x:event.clientX,y:event.clientY,photoX:pendingPhotoSettings.x,photoY:pendingPhotoSettings.y}};
  frame.onpointermove=event=>{if(!drag)return;const bounds=frame.getBoundingClientRect(),scale=Math.max(.25,pendingPhotoSettings.zoom-1);pendingPhotoSettings.x=Math.max(0,Math.min(100,drag.photoX-(event.clientX-drag.x)/bounds.width/scale*100));pendingPhotoSettings.y=Math.max(0,Math.min(100,drag.photoY-(event.clientY-drag.y)/bounds.height/scale*100));updatePhotoEditor()};
  frame.onpointerup=frame.onpointercancel=()=>{drag=null};
}
function iconFlags(){return [...Object.values(state.sectionIcons),...state.customSections.map(section=>Boolean(section.showIcon)),...state.profiles.map(profile=>profile.showIcon)]}
function iconsToggle(section='personal') {
  return `<label class="visibility section-icon-toggle"><input type="checkbox" data-section-icons="${section}" ${state.sectionIcons[section]?'checked':''}> Show icons in this section</label>`;
}
function globalIconsControl(){
  return `<div class="global-icon-controls"><label class="visibility"><input type="checkbox" data-global-icons> Show all icons</label><p class="field-hint">Set icons for every section, or adjust each one below.</p></div>`;
}
function sectionHeading(id){
  const name={summary:'file',experience:'briefcase',education:'education',skills:'grid',links:'link'}[id]||'grid';
  return `<h3>${state.sectionIcons[id]?icon(name,11):''}${esc(sectionTitle(id))}</h3>`;
}
function profilesEditor() {
  return `${state.profiles.map((profile,i)=>`<div class="entry profile-entry"><label class="field">Link type<select data-profile="${i}" data-key="platform">${selectOptions(platforms,profile.platform)}</select></label><label class="field">Display label<input data-profile="${i}" data-key="label" value="${esc(profile.label)}" placeholder="e.g. @alexmorgan"></label><label class="field">URL or email<input data-profile="${i}" data-key="url" value="${esc(profile.url)}" placeholder="https://instagram.com/alexmorgan"></label><label class="visibility"><input type="checkbox" data-profile="${i}" data-key="showIcon" ${profile.showIcon?'checked':''}> Show icon</label><details class="entry-options" ${profile.iconUrl||profile.platform==='custom'?'open':''}><summary>Custom icon <span class="optional-label">(optional)</span></summary><label class="field">Icon image URL<input type="url" data-profile="${i}" data-key="iconUrl" value="${esc(profile.iconUrl)}" placeholder="https://example.com/icon.png"></label><p class="field-hint">Use a direct image URL. Leave blank to use the link type’s icon.</p></details><button class="text-button remove-entry" data-remove-profile="${i}">Remove link</button></div>`).join('')}<button class="button add-entry" id="add-profile">${icon('plus',16)} Add link</button>`;
}
function syncIconControls(){
  const flags=iconFlags(), all=flags.every(Boolean), any=flags.some(Boolean);
  document.querySelectorAll('[data-global-icons]').forEach(input=>{input.checked=all;input.indeterminate=any&&!all});
  document.querySelectorAll('[data-section-icons]').forEach(input=>{
    const values=[state.sectionIcons[input.dataset.sectionIcons],...(input.dataset.sectionIcons==='links'?state.profiles.map(profile=>profile.showIcon):[])];
    input.checked=values.every(Boolean);input.indeterminate=values.some(Boolean)&&!input.checked;
  });
}
function bindIconControls(){
  document.querySelectorAll('[data-global-icons]').forEach(input=>input.onchange=()=>{
    const value=input.checked;change({sectionIcons:Object.fromEntries(Object.keys(state.sectionIcons).map(key=>[key,value])),profiles:state.profiles.map(profile=>({...profile,showIcon:value})),customSections:state.customSections.map(section=>({...section,showIcon:value}))});render();
  });
  document.querySelectorAll('[data-section-icons]').forEach(input=>input.onchange=()=>{
    const key=input.dataset.sectionIcons,value=input.checked;
    change({sectionIcons:{...state.sectionIcons,[key]:value},...(key==='links'?{profiles:state.profiles.map(profile=>({...profile,showIcon:value}))}:{})});syncIconControls();
  });
  document.querySelectorAll('[data-custom-section-icon]').forEach(input=>input.onchange=()=>updateSection(Number(input.dataset.customSectionIcon),section=>{section.showIcon=input.checked}));
  syncIconControls();
}
function dateEditor(entry, owner, index, sectionIndex) {
  const dates=normalizeEntryDates(entry);
  const suffix=`${owner}-${sectionIndex??'core'}-${index}`;
  const isYear=dates.datePrecision==='year';
  const start=isYear?dates.startDate.slice(0,4):dates.startDate;
  const end=isYear?dates.endDate.slice(0,4):dates.endDate;
  return `<fieldset class="date-editor" data-date-owner="${owner}" data-date-index="${index}" ${sectionIndex!==undefined?`data-date-section="${sectionIndex}"`:''}><legend>Dates <span class="optional-label">(optional)</span></legend><label class="date-precision">Show dates as<select data-date-key="datePrecision" aria-label="Date precision">${selectOptions([['month','Month & year'],['year','Year only']],dates.datePrecision)}</select></label><label class="date-display-format">Date format <span>(whole resume)</span><select data-date-format>${selectOptions(dateFormats,state.dateFormat)}</select></label><div class="date-inputs"><label class="field">Start date<input type="${isYear?'number':'month'}" data-date-key="startDate" value="${esc(start)}" ${isYear?'min="1000" max="9999" placeholder="2023"':'min="1000-01" max="9999-12"'} aria-describedby="date-error-${suffix}"></label><label class="field">End date<input type="${isYear?'number':'month'}" data-date-key="endDate" value="${esc(end)}" ${dates.current?'disabled':''} ${isYear?'min="1000" max="9999" placeholder="2025"':'min="1000-01" max="9999-12"'} aria-describedby="date-error-${suffix}"></label></div><label class="visibility"><input type="checkbox" data-date-key="current" ${dates.current?'checked':''}> Present / ongoing</label><p class="date-error" id="date-error-${suffix}" role="status" hidden></p>${entry.date&&!dates.startDate&&!dates.endDate&&!dates.current?`<p class="field-hint">Previous date: ${esc(entry.date)}. Choose dates above to update it.</p>`:''}</fieldset>`;
}
function formatDateRange(entry){return formatEntryDates(entry,state.dateFormat)}
function sectionTitle(id){return state.sectionTitles[id]?.trim()||defaultSectionTitles[id]}
function sectionHeadingEditor(id){
  return `<label class="field">Section heading<input data-builtin-title="${id}" value="${esc(state.sectionTitles[id])}" placeholder="${esc(defaultSectionTitles[id])}"></label><button class="text-button reset-heading" data-reset-heading="${id}">Reset heading</button>`;
}
function builtInContent(id) {
  if (id === 'personal') return iconsToggle() + photoEditor() + ['name','role','email','phone','location','website'].map(k=>field(({name:'Full name',role:'Job title'})[k]||k[0].toUpperCase()+k.slice(1),k)).join('');
  if (id === 'links') return profilesEditor();
  if (id === 'skills') return formatControls(state.skillFormat, state.skillBullet, key=>`data-skill-setting="${key}"`, [['tags','Tags'],['bullets','Point form'],['inline','Inline text']]) + field('Skills (separate with commas or new lines)', 'skills', true);
  if (id !== 'experience' && id !== 'education') return field('A short introduction', id, true);
  return state[id].map((entry,i)=>`<div class="entry"><div class="entry-heading"><strong>${esc(entry.title || (id==='education'?'New education':'New experience'))}</strong><button class="text-button remove-entry" data-remove="${id}" data-index="${i}">Remove</button></div>${['title','company'].map(key=>`<label class="field">${({title:id==='education'?'Degree or qualification':'Job title',company:id==='education'?'School or university':'Company'})[key]}<input data-entry="${id}" data-index="${i}" data-key="${key}" value="${esc(entry[key])}" placeholder="${key==='title'?(id==='education'?'e.g. BSc, Computer Science':'e.g. Product Designer'):(id==='education'?'e.g. University of California':'e.g. Notion')}"></label>`).join('')}${dateEditor(entry,id,i)}<label class="field">${id==='education'?'Additional details (optional)':'Achievements (one point per line)'}<textarea data-entry="${id}" data-index="${i}" data-key="detail" rows="4" placeholder="${id==='education'?'Honors, relevant coursework, or other highlights':'Describe what you did and the impact of your work'}">${esc(entry.detail)}</textarea></label></div>`).join('')+`<button class="button add-entry" data-add="${id}">${icon('plus',16)} Add ${id==='education'?'education':'experience'}</button>`;
}
function sectionEntryField(definition, entry, sectionIndex, index) {
  const [key,label,placeholder='',kind='text']=definition;
  if(key==='date') return dateEditor(entry,'custom',index,sectionIndex);
  const attrs=`data-custom-entry="${sectionIndex}" data-index="${index}" data-key="${key}"`;
  return `<label class="field">${esc(label)}${kind==='textarea'?`<textarea rows="3" ${attrs} placeholder="${esc(placeholder)}">${esc(entry[key])}</textarea>`:kind==='select'?`<select ${attrs}>${selectOptions(proficiencyOptions,entry[key])}</select>`:`<input type="${kind}" ${attrs} value="${esc(entry[key])}" placeholder="${esc(placeholder)}">`}</label>`;
}
function customSectionEditor(section,index) {
  const definition=sectionTypes[section.type]||sectionTypes.custom;
  const optionalKeys=definition.optional.map(([key])=>key);
  // Keep information entered with the older, generic forms accessible after migration.
  const fieldKeys=[...definition.fields,...definition.optional].map(([key])=>key);
  const legacyFields=[['company','Previous subtitle',''],['date','Previous dates',''],['url','Previous link','','url']].filter(([key])=>!fieldKeys.includes(key)&&section.entries.some(entry=>entry[key]));
  const optional=[...definition.optional,...legacyFields];
  return `<section class="content-section"><button class="accordion ${expanded===section.id?'open':''}" data-expand="${section.id}" aria-expanded="${expanded===section.id}"><span>${icon('grid',17)}<span data-section-heading="${index}">${esc(section.title)}</span></span>${icon('chevron',15)}</button>${expanded===section.id?`<div class="accordion-body"><label class="visibility"><input type="checkbox" data-section="${index}" data-section-key="visible" ${section.visible?'checked':''}> Show on resume</label><label class="visibility section-icon-toggle"><input type="checkbox" data-custom-section-icon="${index}" ${section.showIcon?'checked':''}> Show icons in this section</label><p class="field-hint">${esc(definition.hint)}</p><details class="section-settings"><summary>Section heading${definition.listFormatting!==false?' & formatting':''}</summary><label class="field">Section heading<input data-section="${index}" data-section-key="title" value="${esc(section.title)}"></label>${definition.listFormatting!==false?formatControls(section.format,section.bullet,key=>`data-section="${index}" data-section-key="${key}"`):''}</details>${section.entries.map((entry,i)=>`<div class="entry custom-entry"><div class="entry-heading"><strong data-custom-heading="${index}-${i}">${esc(entry.title||`New ${definition.item}`)}</strong><button class="text-button remove-entry" data-remove-custom="${index}" data-index="${i}" aria-label="Remove ${esc(entry.title||definition.item)}">Remove</button></div>${definition.fields.map(field=>sectionEntryField(field,entry,index,i)).join('')}${optional.length?`<details class="entry-options" ${[...optionalKeys,...legacyFields.map(([key])=>key)].some(key=>entry[key])?'open':''}><summary>${section.type==='languages'?'Add notes':'More details & links'} <span class="optional-label">(optional)</span></summary>${optional.map(field=>sectionEntryField(field,entry,index,i)).join('')}</details>`:''}</div>`).join('')}<button class="button add-entry" data-add-custom="${index}">${icon('plus',16)} Add ${esc(definition.item)}</button><div class="section-actions"><button class="text-button" data-go-setting="reorder">Reorder in Layout</button><button class="text-button remove-entry" data-delete-section="${index}">Remove section</button></div></div>`:''}</section>`;
}
function builtinContentSection(id,label) {
  const title=label||(id==='links'&&sectionTitle(id)===defaultSectionTitles[id]?'Links & social':sectionTitle(id));
  return `<section class="content-section"><button class="accordion ${expanded===id?'open':''}" data-expand="${id}" aria-expanded="${expanded===id}"><span>${icon(id==='personal'?'file':'grid',17)} <span data-built-in-label="${id}">${esc(title)}</span></span>${icon('chevron',15)}</button>${expanded===id?`<div class="accordion-body">${id!=='personal'?`<label class="visibility"><input type="checkbox" data-visible="${id}" ${state.visible[id]?'checked':''}> Show on resume</label>${iconsToggle(id)}${sectionHeadingEditor(id)}`:''}${builtInContent(id)}</div>`:''}</section>`;
}
function contentPanel() {
  return `<div class="content-sections">${globalIconsControl()}${builtinContentSection('personal','Personal details')}${orderedSections(state).map(section=>section.builtin?builtinContentSection(section.id):customSectionEditor(state.customSections[section.index],section.index)).join('')}<div class="add-section-panel"><label class="field">Add a section<select id="new-section-type">${Object.entries(sectionTypes).map(([type,definition])=>`<option value="${type}">${definition.title}</option>`).join('')}</select></label><p class="field-hint" id="section-type-help">${sectionTypes.projects.hint}</p><button class="button add-entry" id="add-section">${icon('plus',16)} Add section</button></div><button class="button import-button" id="import">${icon('file',16)} Open a saved resume</button></div>`;
}
function arrangeResumeMarkup(html) {
  const holder=document.createElement('div');holder.innerHTML=html;
  const sections=holder.querySelector('.resume-sections');if(!sections)return html;
  const positions=new Map(state.sectionOrder.map((id,index)=>[id,index]));
  [...sections.children].sort((a,b)=>(positions.get(a.dataset.sectionId)??999)-(positions.get(b.dataset.sectionId)??999)).forEach(section=>sections.append(section));
  return holder.innerHTML;
}
function reorderPanel() {
  const sections=orderedSections(state);
  const groups=state.columns===2?columnOptions:[['all','Section order']];
  return `<section class="control-section reorder-panel" id="section-order" tabindex="-1" aria-labelledby="reorder-heading"><div class="section-label"><h2 id="reorder-heading">Reorder sections</h2><button class="text-button muted" id="reset-section-order">Reset order</button></div><p class="field-hint">Drag a section or use the move buttons. Your name and contact details stay at the top.</p>${state.columns===2?'<p class="field-hint">Sections across the top come first. Each column follows its own order.</p>':''}${groups.map(([column,label])=>{
    const items=sections.filter(section=>column==='all'||section.column===column);
    return `<div class="reorder-group" data-order-group="${column}">${state.columns===2?`<h3>${label}</h3>`:''}<ol class="reorder-list" data-order-list="${column}" aria-label="${label}">${items.map((section,index)=>`<li class="reorder-row ${section.visible?'':'section-hidden'}" data-order-row="${esc(section.id)}"><div class="reorder-row-main"><button class="drag-handle" draggable="true" data-drag-section="${esc(section.id)}" aria-label="Drag ${esc(section.title)} to reorder" title="Drag to reorder, or use the move buttons">⋮⋮</button><span class="reorder-title">${esc(section.title)}${section.visible?'':'<small>Hidden</small>'}</span><div class="reorder-buttons"><button data-reorder="${esc(section.id)}" data-direction="-1" aria-label="Move ${esc(section.title)} up" ${index===0?'disabled':''}>↑</button><button data-reorder="${esc(section.id)}" data-direction="1" aria-label="Move ${esc(section.title)} down" ${index===items.length-1?'disabled':''}>↓</button></div></div>${state.columns===2?`<label class="reorder-column">Placement<select data-section-column="${esc(section.id)}" aria-label="Column for ${esc(section.title)}">${selectOptions(columnOptions,section.column)}</select></label>`:''}</li>`).join('')}${items.length?'':'<li class="reorder-empty">Drop a section here, or change its placement.</li>'}</ol></div>`;
  }).join('')}<p class="reorder-announcement" id="reorder-announcement" role="status"></p></section>`;
}
function focusReorderRow(id,message) {
  const row=[...document.querySelectorAll('[data-order-row]')].find(row=>row.dataset.orderRow===id);
  row?.querySelector('[data-drag-section]')?.focus({preventScroll:true});row?.scrollIntoView({block:'nearest'});
  if(message)document.getElementById('reorder-announcement').textContent=message;
}
function bindReorder() {
  document.getElementById('reset-section-order')?.addEventListener('click',()=>{change('sectionOrder',normalizeSectionOrder([],state.customSections));render();document.getElementById('section-order').focus({preventScroll:true})});
  document.querySelectorAll('[data-reorder]').forEach(button=>button.onclick=()=>{
    const id=button.dataset.reorder,section=orderedSections(state).find(section=>section.id===id);
    const scope=orderedSections(state).filter(item=>state.columns!==2||item.column===section.column).map(item=>item.id);
    change('sectionOrder',moveLayoutSection(state.sectionOrder,id,Number(button.dataset.direction),scope));render();focusReorderRow(id,`${section.title} moved ${button.dataset.direction==='-1'?'up':'down'}.`);
  });
  document.querySelectorAll('[data-section-column]').forEach(select=>select.onchange=()=>{const id=select.dataset.sectionColumn;change('sectionColumns',{...state.sectionColumns,[id]:select.value});render();focusReorderRow(id,'Section placement updated.')});
  document.querySelectorAll('[data-drag-section]').forEach(handle=>{
    handle.ondragstart=event=>{draggedSection=handle.dataset.dragSection;event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',draggedSection)};
    handle.ondragend=()=>{draggedSection='';document.querySelectorAll('.drop-target').forEach(node=>node.classList.remove('drop-target'))};
  });
  document.querySelectorAll('[data-order-list]').forEach(list=>{
    list.ondragover=event=>{if(!draggedSection)return;event.preventDefault();event.dataTransfer.dropEffect='move';list.classList.add('drop-target')};
    list.ondragleave=event=>{if(!list.contains(event.relatedTarget))list.classList.remove('drop-target')};
    list.ondrop=event=>{
      event.preventDefault();const id=draggedSection;if(!state.sectionOrder.includes(id))return;
      const before=event.target.closest('[data-order-row]')?.dataset.orderRow;
      const sectionColumns=list.dataset.orderList==='all'?state.sectionColumns:{...state.sectionColumns,[id]:list.dataset.orderList};
      change({sectionOrder:dropSection(state.sectionOrder,id,before),sectionColumns});draggedSection='';render();focusReorderRow(id,'Section order updated.');
    };
  });
}
function resumeStyle(settings=state) {
  return `--paper-width:${settings.paper==='A4'?595:612}px;--resume-color:${settings.color};--resume-font:${settings.font};--resume-size:${settings.size}px;--resume-margin:${settings.margin}px;--resume-spacing:${settings.spacing};--zoom:${zoom/100};width:${settings.paper==='A4'?595:612}px;min-height:${settings.paper==='A4'?842:792}px`;
}
function resumeHeader(templateId=state.template) {
  return `<div class="resume-header"><h1>${esc(state.name)}</h1><h2>${esc(state.role)}</h2><div class="contact">${[['email','mail'],['phone','phone'],['location','location'],['website','globe']].filter(([key])=>state[key].trim()).map(([key,name])=>{
    const value=state[key];
    const url=key==='email'?`mailto:${value.replace(/^mailto:/i,'')}`:key==='phone'?`tel:${value.replace(/[^+\d]/g,'')}`:key==='website'?value:'';
    return `<span class="contact-item">${linkedText(value,url,name,true,state.sectionIcons.personal)}</span>`;
  }).join('')}</div>${state.showPhoto&&(state.photo||['portrait','photofolio'].includes(templateId))?`<div class="resume-photo">${state.photo?photoImage():`<span>${esc(initials())}</span>`}</div>`:''}</div>`;
}
function templateThumbnail(id) {
  const style={...state,...templateStyleSettings(id,state,keepCurrentStyle)};
  const first=state.experience[0]||{title:'Your job title',company:'Company',detail:'Show the impact of your work.',date:''};
  const education=state.education[0];
  return `<div class="template-snapshot" style="aspect-ratio:${state.paper==='A4'?'595 / 842':'612 / 792'}" aria-hidden="true" inert><div class="resume ${id} ${style.columns===2?'two-columns':''}" style="${resumeStyle(style)}">${resumeHeader(id)}<div class="resume-sections"><section data-section-id="summary" class="resume-section summary">${sectionHeading('summary')}<p>${esc(state.summary.slice(0,190))}</p></section><section data-section-id="experience" class="resume-section experience">${sectionHeading('experience')}${[first,...state.experience.slice(1,2)].map(entry=>`<div class="resume-entry"><div class="entry-top"><h4>${esc(entry.title)}</h4><span>${esc(formatDateRange(entry))}</span></div><div class="company">${esc(entry.company)}</div><ul>${entry.detail.split('\n').slice(0,3).map(line=>`<li>${esc(line)}</li>`).join('')}</ul></div>`).join('')}</section>${education?`<section data-section-id="education" class="resume-section education">${sectionHeading('education')}<div class="resume-entry"><div class="entry-top"><h4>${esc(education.title)}</h4><span>${esc(formatDateRange(education))}</span></div><div class="company">${esc(education.company)}</div></div></section>`:''}<section data-section-id="skills" class="resume-section skills">${sectionHeading('skills')}${renderSkills()}</section></div></div></div>`;
}
function templateCard(template, gallery=false) {
  const [id,name,description,category]=template;
  const selected=(gallery?pendingTemplate:state.template)===id;
  return `<button class="template-card ${selected?'active':''}" ${gallery?'data-gallery-template':'data-template'}="${id}" aria-pressed="${selected}" aria-label="${esc(name)}: ${esc(description)}">${templateThumbnail(id)}<div class="template-info"><strong>${name}</strong>${selected?icon('check',17):''}<small>${description}</small><span class="template-category">${category}</span></div></button>`;
}
function keepStyleControl() {
  return `<label class="keep-style"><input type="checkbox" data-keep-style ${keepCurrentStyle?'checked':''}><span>Keep my current style settings<small>Fonts, size, color, margins, spacing & columns</small></span></label>`;
}
function templatePanel() {
  return `<div class="template-browser-tools"><div class="section-label"><h2>Featured templates</h2><button class="text-button" data-open-gallery>View all</button></div><p class="current-template-name">Current: ${templates.find(([id])=>id===state.template)[1]}</p>${keepStyleControl()}</div><div class="template-list">${featuredTemplateIds.map(id=>templateCard(templates.find(([key])=>key===id))).join('')}</div><div class="template-browser-tools"><button class="button expand-gallery" id="expand-gallery">${icon('grid',17)} View all ${templates.length} templates</button><p>Browse Simple, Modern, Creative, Photo & Compact.</p></div>`;
}
function applyTemplate(id) {
  change({template:id,...templateStyleSettings(id,state,keepCurrentStyle)});render();
}
function galleryDialog() {
  return `<dialog id="template-gallery" aria-labelledby="gallery-title"><div class="gallery-header"><div><h2 id="gallery-title">Find your next look.</h2><p>Explore ${templates.length} templates. Try their preset styles or keep your own settings.</p></div><button class="icon-button" id="close-gallery" aria-label="Close template gallery">${icon('close',22)}</button></div><div class="gallery-controls"><label class="gallery-search">${icon('search',18)}<input id="template-search" type="search" placeholder="Search templates" aria-label="Search templates"></label><div class="gallery-filters" aria-label="Template categories">${templateCategories.map(category=>`<button data-template-category="${category}" aria-pressed="${category==='All'}">${category}</button>`).join('')}</div></div><div class="gallery-style-choice">${keepStyleControl()}<p id="gallery-style-hint">${keepCurrentStyle?'Previews use your current style settings.':'Previews use each template’s recommended settings.'}</p></div><p id="template-results" class="template-results" aria-live="polite"></p><div class="gallery-grid" id="gallery-grid"></div><div class="gallery-footer"><p id="gallery-selection"></p><div><button class="button subtle" id="cancel-gallery">Cancel</button><button class="button primary" id="apply-gallery">Use template</button></div></div></dialog>`;
}
function updateGallery() {
  const scrollTop=document.getElementById('gallery-grid').scrollTop;
  const matches=filterTemplates(galleryQuery,galleryCategory);
  document.getElementById('gallery-grid').innerHTML=matches.length?matches.map(template=>templateCard(template,true)).join(''):'<div class="gallery-empty"><h3>No templates found</h3><p>Try another name or choose a different category.</p><button class="button subtle" id="clear-template-filters">Clear filters</button></div>';
  document.getElementById('gallery-grid').scrollTop=scrollTop;observeSnapshots();
  document.getElementById('template-results').textContent=`${matches.length} of ${templates.length} templates`;
  const selectedStyle={...state,...templateStyleSettings(pendingTemplate,state,keepCurrentStyle)};
  document.getElementById('gallery-selection').innerHTML=`<strong>${templates.find(([id])=>id===pendingTemplate)[1]}</strong><span>${esc(selectedStyle.font)}, ${selectedStyle.size} pt, ${selectedStyle.margin} pt margins, ${selectedStyle.spacing} line spacing, ${selectedStyle.columns===1?'one column':'two columns'}.</span>`;
  document.getElementById('apply-gallery').textContent=`Use ${templates.find(([id])=>id===pendingTemplate)[1]}`;
  document.querySelectorAll('[data-template-category]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.templateCategory===galleryCategory));
}
function openGallery() {
  pendingTemplate=state.template;galleryQuery='';galleryCategory='All';
  document.getElementById('template-search').value='';updateGallery();
  document.getElementById('template-gallery').showModal();document.getElementById('template-search').focus();
}
const snapshotObserver=new ResizeObserver(entries=>{
  for(const entry of entries)entry.target.style.setProperty('--snapshot-scale',entry.contentRect.width/(Number(entry.target.dataset.paperWidth)||(state.paper==='A4'?595:612)));
});
function observeSnapshots() {
  snapshotObserver.disconnect();
  document.querySelectorAll('.template-snapshot').forEach(snapshot=>snapshotObserver.observe(snapshot));
}
function bindGallery() {
  observeSnapshots();
  document.querySelectorAll('[data-open-gallery]').forEach(button=>button.onclick=openGallery);
  document.querySelectorAll('[data-keep-style]').forEach(checkbox=>checkbox.onchange=()=>{
    keepCurrentStyle=checkbox.checked;localStorage.setItem('fowlcv-keep-style',String(keepCurrentStyle));
    document.querySelectorAll('[data-keep-style]').forEach(input=>input.checked=keepCurrentStyle);
    document.getElementById('gallery-style-hint').textContent=keepCurrentStyle?'Previews use your current style settings.':'Previews use each template’s recommended settings.';
    if(document.getElementById('template-gallery').open)updateGallery();
    document.querySelectorAll('[data-template]').forEach(card=>{
      const style={...state,...templateStyleSettings(card.dataset.template,state,keepCurrentStyle)};
      const preview=card.querySelector('.template-snapshot>.resume');preview.style.cssText=resumeStyle(style);preview.classList.toggle('two-columns',style.columns===2);
    });
  });
  const dialog=document.getElementById('template-gallery');
  document.getElementById('expand-gallery')?.addEventListener('click',openGallery);
  document.getElementById('close-gallery').onclick=()=>dialog.close();
  document.getElementById('cancel-gallery').onclick=()=>dialog.close();
  document.getElementById('template-search').oninput=event=>{galleryQuery=event.target.value;updateGallery()};
  document.querySelectorAll('[data-template-category]').forEach(button=>button.onclick=()=>{galleryCategory=button.dataset.templateCategory;updateGallery()});
  document.getElementById('gallery-grid').onclick=event=>{
    const card=event.target.closest('[data-gallery-template]');
    if(card){pendingTemplate=card.dataset.galleryTemplate;updateGallery();document.querySelector(`[data-gallery-template="${pendingTemplate}"]`)?.focus({preventScroll:true})}
    if(event.target.closest('#clear-template-filters')){galleryQuery='';galleryCategory='All';document.getElementById('template-search').value='';updateGallery();document.getElementById('template-search').focus()}
  };
  document.getElementById('apply-gallery').onclick=()=>{const id=pendingTemplate;dialog.close();applyTemplate(id);document.querySelector(`[data-template="${id}"]`)?.focus({preventScroll:true});toast(`${templates.find(([key])=>key===id)[1]} applied.`)};
}
function linkedText(label,url,iconName,showIcon=true,enabled=state.sectionIcons.links,iconUrl='') {
  const href=safeUrl(url),imageUrl=safeIconUrl(iconUrl);
  const graphic=showIcon&&enabled?(imageUrl?`<img class="social-custom-icon" src="${esc(imageUrl)}" alt="" referrerpolicy="no-referrer" data-icon-fallback="${esc(iconName)}">`:icon(iconName,11)):'';
  const content=`${graphic}<span>${esc(label)}</span>`;
  return href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${content}</a>`:`<span class="plain-link">${content}</span>`;
}
function renderSkills() {
  const items = skillItems(state.skills);
  if (state.skillFormat === 'bullets') return `<ul class="skills-points bullet-${state.skillBullet}">${items.map(item=>`<li>${esc(item)}</li>`).join('')}</ul>`;
  if (state.skillFormat === 'inline') return `<p class="skills-inline">${items.map(esc).join(', ')}</p>`;
  return `<div class="skill-list">${items.map(item=>`<span>${esc(item)}</span>`).join('')}</div>`;
}
function renderLinks() {
  return `<div class="social-links">${state.profiles.filter(profile=>profile.label.trim()||profile.url.trim()).map(profile=>linkedText(profile.label||profile.url,profile.platform==='mail'&&!/^[a-z]+:/i.test(profile.url)?`mailto:${profile.url}`:profile.url,profile.platform,profile.showIcon,true,profile.iconUrl)).join('')}</div>`;
}
function renderCustomSections() {
  return state.customSections.filter(section=>section.visible).map(section=>`<section data-section-id="${esc(section.id)}" class="resume-section custom-section ${section.type==='languages'?'languages-section':''}"><h3>${section.showIcon?icon(({languages:'globe',projects:'grid',certifications:'badge',volunteering:'briefcase',publications:'file',awards:'badge'})[section.type]||'file',11):''}${esc(section.title)}</h3>${section.entries.map(entry=>`<div class="resume-entry ${section.type==='languages'?'language-entry':''}"><div class="entry-top"><h4>${esc(entry.title)}</h4>${section.type==='languages'?`${entry.proficiency?`<span class="proficiency">${esc(proficiencyLabel(entry.proficiency))}</span>`:''}`:`<span>${esc(formatDateRange(entry))}</span>`}</div>${entry.company?`<div class="company">${esc(entry.company)}</div>`:''}${entry.authors?`<p class="entry-metadata">${esc(entry.authors)}</p>`:''}${entry.credentialId?`<p class="entry-metadata">Credential ID: ${esc(entry.credentialId)}</p>`:''}${entry.url?`<div class="project-link">${linkedText(entry.url,entry.url,'link',true,section.showIcon)}</div>`:''}${section.format==='bullets'&&section.type!=='languages'?`<ul class="bullet-${section.bullet}">${entry.detail.split('\n').filter(l=>l.trim()).map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`:`<div class="entry-paragraphs">${entry.detail.split('\n').filter(l=>l.trim()).map(l=>`<p>${esc(l)}</p>`).join('')}</div>`}</div>`).join('')}</section>`).join('');
}
function renderPreview() {
  const root=document.querySelector('#resume');
  if(!root)return;
  root.className=`resume-document ${state.template} ${state.columns===2?'two-columns':''} ${state.showIcons?'with-icons':''}`;
  root.style.cssText=resumeStyle();
  const markup=`${resumeHeader()}<div class="resume-sections">${state.visible.summary?`<section data-section-id="summary" class="resume-section summary">${sectionHeading('summary')}<p>${esc(state.summary)}</p></section>`:''}${['experience','education'].map(type=>state.visible[type]?`<section data-section-id="${type}" class="resume-section ${type}">${sectionHeading(type)}${state[type].map(e=>`<div class="resume-entry"><div class="entry-top"><h4>${esc(e.title)}</h4><span>${esc(formatDateRange(e))}</span></div><div class="company">${esc(e.company)}</div>${type==='experience'?`<ul>${e.detail.split('\n').filter(Boolean).map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`:`<p>${esc(e.detail)}</p>`}</div>`).join('')}</section>`:'').join('')}${state.visible.skills?`<section data-section-id="skills" class="resume-section skills">${sectionHeading('skills')}${renderSkills()}</section>`:''}${state.visible.links?`<section data-section-id="links" class="resume-section links">${sectionHeading('links')}${renderLinks()}</section>`:''}${renderCustomSections()}</div>`;
  const pages=paginateResume({root,html:arrangeResumeMarkup(markup),sectionColumns:state.sectionColumns,pageStyle:resumeStyle(),template:state.template,columns:state.columns,paper:state.paper,margin:state.margin});
  document.querySelector('#preview-page-summary').textContent=`${pages} ${state.paper} page${pages===1?'':'s'}`;
  root.querySelectorAll('[data-icon-fallback]').forEach(image=>image.onerror=()=>{const holder=document.createElement('span');holder.innerHTML=icon(image.dataset.iconFallback,11);image.replaceWith(holder.firstChild)});
  updatePrintStyle();
  document.querySelector('#page-count').textContent=`${pages} page${pages===1?'':'s'}`;
  document.querySelector('#zoom-label').textContent=`${zoom}%`;
  document.querySelector('#undo').disabled=!history.length;
  document.querySelector('#redo').disabled=!future.length;
  requestAnimationFrame(updateFitZoom);
}
function updatePrintStyle(){
  let sheet=document.getElementById('print-page');if(!sheet){sheet=document.createElement('style');sheet.id='print-page';document.head.append(sheet)}
  sheet.textContent=`@page {size:${state.paper==='A4'?'A4':'letter'};margin:${state.margin}pt}`;
}
function toast(message){const t=document.querySelector('#toast');t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3500)}
function bind(){bindResumeTabs();bindNavigation();bindReorder();bindPreviewZoom();bindIconControls();document.querySelectorAll('[data-date-format]').forEach(select=>select.onchange=()=>{change('dateFormat',select.value);render()});bindExtendedControls();bindGallery();bindDateEditors();bindPhoto();bindSectionTitles();document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{if(b.dataset.tab==='resumes'&&tab!=='resumes')saveCurrentView();tab=b.dataset.tab;if(tab!=='resumes'&&!library.openIds.includes(library.activeId)){library.openIds.push(library.activeId);persistLibraryStatus()}render()});document.querySelectorAll('[data-design]').forEach(b=>b.onclick=()=>{design=b.dataset.design;render()});document.querySelectorAll('[data-paper]').forEach(b=>b.onclick=()=>{change('paper',b.dataset.paper);render()});document.querySelectorAll('[data-columns]').forEach(b=>b.onclick=()=>{change('columns',+b.dataset.columns);render()});document.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{change('color',b.dataset.color);render()});document.querySelectorAll('[data-template]').forEach(b=>b.onclick=()=>applyTemplate(b.dataset.template));document.querySelectorAll('[data-range]').forEach(el=>el.oninput=()=>{change(el.dataset.range,+el.value);document.querySelector(`#${el.id}-value`).innerHTML=`${el.value} <span>${el.dataset.unit}</span>`;if(el.id==='size')document.querySelector('.font-sample').style.fontSize=`${Number(el.value)*2.8}px`});document.querySelectorAll('[data-field]').forEach(el=>el.oninput=()=>change(el.dataset.field,el.value));document.querySelectorAll('[data-expand]').forEach(b=>b.onclick=()=>{expanded=expanded===b.dataset.expand?'':b.dataset.expand;render()});document.querySelectorAll('[data-visible]').forEach(el=>el.onchange=()=>change('visible',{...state.visible,[el.dataset.visible]:el.checked}));document.querySelectorAll('[data-entry]').forEach(el=>el.oninput=()=>{const entries=structuredClone(state[el.dataset.entry]);entries[+el.dataset.index][el.dataset.key]=el.value;change(el.dataset.entry,entries)});document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{change(b.dataset.add,[...state[b.dataset.add],blankEntry()]);render()});document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{change(b.dataset.remove,state[b.dataset.remove].filter((_,i)=>i!==+b.dataset.index));render()});const on=(id,event,fn)=>{const el=document.getElementById(id);if(el)el[event]=fn};on('browse','onclick',openGallery);on('template-select','onclick',openGallery);on('reset-size','onclick',()=>{change('size',initial.size);render()});on('reset-spacing','onclick',()=>{change('margin',38);change('spacing',1.55);render()});on('font-select','onchange',e=>{change('font',e.target.value);render()});on('custom-color','oninput',e=>change('color',e.target.value));on('document-title','oninput',e=>change('title',e.target.value));on('zoom-in','onclick',()=>adjustResumeZoom(5));on('zoom-out','onclick',()=>adjustResumeZoom(-5));on('paper-toggle','onclick',()=>{change('paper',state.paper==='A4'?'Letter':'A4');render()});on('undo','onclick',()=>{if(history.length){future.push(JSON.stringify(state));state=JSON.parse(history.pop());save();render()}});on('redo','onclick',()=>{if(future.length){history.push(JSON.stringify(state));state=JSON.parse(future.pop());save();render()}});on('export','onclick',()=>{document.title=state.title;let sheet=document.getElementById('print-page');if(!sheet){sheet=document.createElement('style');sheet.id='print-page';document.head.append(sheet)}sheet.textContent=`@page {size:${state.paper==='A4'?'A4':'letter'};margin:${state.margin}pt}`;window.print()});on('save-file','onclick',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`${state.title||'resume'}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Resume saved. Open it here anytime to keep editing.')});on('import','onclick',()=>document.getElementById('import-input').click());on('import-input','onchange',async e=>{try{const data=JSON.parse(await e.target.files[0].text());if(typeof data.name!=='string'||!Array.isArray(data.experience)||!Array.isArray(data.education))throw Error();createResumeTab(normalizeResume(data,initial));toast('Your resume opened in a new tab.')}catch{toast('Could not open this file. Choose a FowlCV JSON resume.')}});on('help','onclick',openHelp)}
function bindSectionTitles(){
  document.querySelectorAll('[data-builtin-title]').forEach(input=>input.oninput=()=>{
    change('sectionTitles',{...state.sectionTitles,[input.dataset.builtinTitle]:input.value});
    document.querySelector(`[data-built-in-label="${input.dataset.builtinTitle}"]`).textContent=sectionTitle(input.dataset.builtinTitle);
  });
  document.querySelectorAll('[data-reset-heading]').forEach(button=>button.onclick=()=>{change('sectionTitles',{...state.sectionTitles,[button.dataset.resetHeading]:defaultSectionTitles[button.dataset.resetHeading]});render()});
}
function updateSection(index, update) {
  const sections = structuredClone(state.customSections);
  update(sections[Number(index)]);
  change('customSections', sections);
}
function bindExtendedControls() {
  document.querySelectorAll('[data-skill-setting]').forEach(el => el.onchange = () => {
    change(el.dataset.skillSetting==='format'?'skillFormat':'skillBullet', el.value);
    render();
  });
  document.querySelectorAll('[data-profile]').forEach(el => {
    const update = () => {
      const profiles = structuredClone(state.profiles);
      profiles[Number(el.dataset.profile)][el.dataset.key] = el.type==='checkbox' ? el.checked : el.value;
      change('profiles', profiles);
      if (el.tagName==='SELECT') render();
    };
    if (el.tagName==='SELECT' || el.type==='checkbox') el.onchange=update; else el.oninput=update;
  });
  document.querySelectorAll('[data-remove-profile]').forEach(el=>el.onclick=()=>{
    change('profiles',state.profiles.filter((_,i)=>i!==Number(el.dataset.removeProfile)));render();
  });
  const addProfile=document.getElementById('add-profile');
  if(addProfile) addProfile.onclick=()=>{
    change({profiles:[...state.profiles,{platform:'globe',label:'',url:'',showIcon:state.sectionIcons.links,iconUrl:''}],visible:{...state.visible,links:true}});render();
  };
  document.querySelectorAll('[data-section-key]').forEach(el=>{
    const update=()=>{
      updateSection(el.dataset.section,section=>{section[el.dataset.sectionKey]=el.type==='checkbox'?el.checked:el.value});
      if(el.dataset.sectionKey==='format') render();
      if(el.dataset.sectionKey==='title') document.querySelector(`[data-section-heading="${el.dataset.section}"]`).textContent=el.value;
    };
    if(el.tagName==='SELECT'||el.type==='checkbox') el.onchange=update; else el.oninput=update;
  });
  document.querySelectorAll('[data-custom-entry]').forEach(el=>{
    const update=()=>{
      updateSection(el.dataset.customEntry,section=>{section.entries[Number(el.dataset.index)][el.dataset.key]=el.value});
      if(el.dataset.key==='title')document.querySelector(`[data-custom-heading="${el.dataset.customEntry}-${el.dataset.index}"]`).textContent=el.value||'New entry';
    };
    if(el.tagName==='SELECT')el.onchange=update;else el.oninput=update;
  });
  document.querySelectorAll('[data-add-custom]').forEach(el=>el.onclick=()=>{
    updateSection(el.dataset.addCustom,section=>section.entries.push(blankEntry()));render();focusCustomEntry(Number(el.dataset.addCustom),state.customSections[Number(el.dataset.addCustom)].entries.length-1);
  });
  document.querySelectorAll('[data-remove-custom]').forEach(el=>el.onclick=()=>{
    updateSection(el.dataset.removeCustom,section=>{section.entries.splice(Number(el.dataset.index),1)});render();
  });
  document.querySelectorAll('[data-delete-section]').forEach(el=>el.onclick=()=>{
    change('customSections',state.customSections.filter((_,i)=>i!==Number(el.dataset.deleteSection)));expanded='';render();toast('Section removed. Use Undo to restore it.');
  });
  document.querySelectorAll('[data-move-section]').forEach(el=>el.onclick=()=>{
    const sections=[...state.customSections], from=Number(el.dataset.moveSection), to=from+Number(el.dataset.direction);
    if(to<0||to>=sections.length)return;
    [sections[from],sections[to]]=[sections[to],sections[from]];change('customSections',sections);render();
  });
  const sectionType=document.getElementById('new-section-type');
  if(sectionType)sectionType.onchange=()=>{document.getElementById('section-type-help').textContent=sectionTypes[sectionType.value].hint};
  const addSection=document.getElementById('add-section');
  if(addSection) addSection.onclick=()=>{
    const type=sectionType.value, definition=sectionTypes[type];
    const section={id:crypto.randomUUID(),type,title:definition.title,visible:true,showIcon:state.showIcons,format:'bullets',bullet:'disc',entries:[blankEntry()]};
    expanded=section.id;change('customSections',[...state.customSections,section]);render();
    focusCustomEntry(state.customSections.length-1,0);
  };
}
function focusCustomEntry(sectionIndex,index) {
  const input=document.querySelector(`[data-custom-entry="${sectionIndex}"][data-index="${index}"][data-key="title"]`);
  input?.focus({preventScroll:true});input?.scrollIntoView({block:'nearest'});
}
function bindDateEditors() {
  document.querySelectorAll('.date-editor').forEach(editor=>{
    const owner=editor.dataset.dateOwner, index=Number(editor.dataset.dateIndex), sectionIndex=Number(editor.dataset.dateSection);
    const getEntry=()=>owner==='custom'?state.customSections[sectionIndex].entries[index]:state[owner][index];
    const commit=entry=>{
      if(owner==='custom')updateSection(sectionIndex,section=>{section.entries[index]=entry});
      else {const entries=structuredClone(state[owner]);entries[index]=entry;change(owner,entries)}
    };
    const showError=message=>{
      const error=editor.querySelector('.date-error');error.textContent=message;error.hidden=!message;
      editor.querySelectorAll('input[data-date-key="startDate"],input[data-date-key="endDate"]').forEach(input=>{input.setAttribute('aria-invalid',Boolean(message));input.setCustomValidity(message)});
    };
    editor.querySelectorAll('[data-date-key]').forEach(input=>{
      const update=()=>{
        if(input.dataset.dateKey==='datePrecision'){
          const next=convertDatePrecision(getEntry(),input.value), error=dateRangeError(next);
          if(error){showError('These dates fall in the same year. Use month & year to keep the date range valid.');input.value=getEntry().datePrecision;return}
          commit(next);render();return;
        }
        const entry={...getEntry(),date:'',startDate:editor.querySelector('[data-date-key="startDate"]').value,endDate:editor.querySelector('[data-date-key="endDate"]').value,current:editor.querySelector('[data-date-key="current"]').checked};
        editor.querySelector('[data-date-key="endDate"]').disabled=entry.current;
        const invalidDate=[entry.startDate,entry.endDate].some(value=>value&&!/^\d{4}(-(0[1-9]|1[0-2]))?$/.test(value));
        const error=invalidDate?'Enter a complete year or month and year.':dateRangeError(entry);
        showError(error);if(!error)commit(entry);
      };
      if(input.type==='checkbox'||input.tagName==='SELECT')input.onchange=update;else input.oninput=update;
    });
    showError(dateRangeError(getEntry()));
  });

}

function settingsSearchMarkup() {
  return `<div class="settings-search-wrap"><div class="settings-search-box">${icon('search',17)}<input id="settings-search" type="search" placeholder="Search settings…" aria-label="Search resume settings" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="settings-options" autocomplete="off"><kbd>⌘ / Ctrl K</kbd></div><button class="editor-help-button" id="editor-help" aria-label="Open resume guide">${icon('help',19)}</button><div id="settings-results" class="settings-results" hidden><p id="settings-results-status" role="status"></p><ul id="settings-options" role="listbox" aria-label="Matching settings"></ul></div></div>`;
}
function settingDestinations() {
  const entries=[...settingsIndex];
  for(const id of defaultSectionOrder){
    const title=sectionTitle(id);
    entries.push({id:`edit-${id}`,label:`Edit ${title}`,description:`Edit the ${defaultSectionTitles[id].toLowerCase()} section.`,path:`Content / ${title}`,keywords:`${id} ${defaultSectionTitles[id]} ${title} information edit`,tab:'content',expanded:id,target:`[data-builtin-title="${id}"]`});
    entries.push({id:`heading-${id}`,label:`Rename ${title}`,description:'Change this section’s heading.',path:`Content / ${title}`,keywords:`rename heading section title ${id} ${defaultSectionTitles[id]}`,tab:'content',expanded:id,target:`[data-builtin-title="${id}"]`});
  }
  for(const [type,definition] of Object.entries(sectionTypes)){
    const index=state.customSections.findIndex(section=>section.type===type),existing=state.customSections[index];
    entries.push({id:`type-${type}`,label:existing?`Edit ${existing.title}`:`Add ${definition.title}`,description:definition.hint,path:`Content / ${definition.title}`,keywords:`${type} ${definition.title} section ${type==='languages'?'proficiency fluent language':''} ${type==='certifications'?'credential issuer certification':''}`,tab:'content',expanded:existing?.id||'',sectionType:existing?undefined:type,target:existing?`[data-custom-entry="${index}"][data-key="title"]`:'#new-section-type',fallback:existing?`[data-add-custom="${index}"]`:undefined});
  }
  state.customSections.forEach((section,index)=>entries.push({id:`custom-${section.id}`,label:`Edit ${section.title}`,description:'Edit entries, heading, and formatting.',path:`Content / ${section.title}`,keywords:`${section.title} custom section heading`,tab:'content',expanded:section.id,target:`[data-custom-entry="${index}"][data-key="title"]`,fallback:`[data-add-custom="${index}"]`}));
  return entries;
}
function closeSettingsSearch(){const input=document.getElementById('settings-search');if(input){input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant')}const results=document.getElementById('settings-results');if(results)results.hidden=true}
function renderSettingsSearch() {
  const input=document.getElementById('settings-search');searchMatches=searchSettings(input.value,settingDestinations());
  document.getElementById('settings-results').hidden=false;input.setAttribute('aria-expanded','true');
  document.getElementById('settings-results-status').textContent=input.value.trim()?(searchMatches.length?'Matching settings':'No settings found. Try “Reorder”, “Fonts”, or “Photo”.'):'Quick settings';
  document.getElementById('settings-options').innerHTML=searchMatches.map((item,index)=>`<li role="presentation"><button id="settings-option-${index}" role="option" tabindex="-1" aria-selected="${index===searchSelection}" data-setting-result="${esc(item.id)}"><span>${esc(item.label)}</span><small>${esc(item.path)}</small><p>${esc(item.description)}</p></button></li>`).join('');
  if(searchSelection>=0&&searchMatches[searchSelection]){input.setAttribute('aria-activedescendant',`settings-option-${searchSelection}`);document.getElementById(`settings-option-${searchSelection}`).scrollIntoView({block:'nearest'})}else input.removeAttribute('aria-activedescendant');
}
function goToSetting(id) {
  const destination=settingDestinations().find(item=>item.id===id);if(!destination)return;
  document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());closeSettingsSearch();
  if(destination.action==='help'){openHelp();return}
  if(destination.action==='templates'){openGallery();return}
  if(destination.tab)tab=destination.tab;if(destination.design)design=destination.design;
  if(destination.expanded!==undefined)expanded=destination.expanded;
  render();
  requestAnimationFrame(()=>{
    if(destination.sectionType){const select=document.getElementById('new-section-type');select.value=destination.sectionType;select.dispatchEvent(new Event('change'))}
    const target=document.querySelector(destination.target)||document.querySelector(destination.fallback||'.editor-heading');
    if(!target)return;
    for(let ancestor=target.parentElement;ancestor;ancestor=ancestor.parentElement)if(ancestor.tagName==='DETAILS')ancestor.open=true;
    const focusable=target.matches('input,button,select,textarea,[tabindex]')?target:target.querySelector('input,button,select,textarea');
    if(focusable)focusable.focus({preventScroll:true});else{target.tabIndex=-1;target.focus({preventScroll:true})}
    target.scrollIntoView({block:'nearest',behavior:'auto'});
    const highlight=target.closest('.range-control,.control-section,.photo-controls,.field,.global-icon-controls')||target;
    highlight.classList.add('setting-highlight');setTimeout(()=>highlight.classList.remove('setting-highlight'),1600);
  });
}
function helpDialog() {
  return `<dialog id="help-dialog" aria-labelledby="help-title"><div class="gallery-header"><div><h2 id="help-title">Your next chapter, step by step.</h2><p>From a blank page to a resume you can share.</p></div><button class="icon-button" id="close-help" aria-label="Close resume guide">${icon('close',21)}</button></div><ol class="help-steps">${helpSteps.map((step,index)=>`<li><span class="help-step-number">${index+1}</span><div><h3>${step.title}</h3><p>${step.text}</p><button class="text-button" data-go-setting="${step.setting}">${step.button}</button></div></li>`).join('')}</ol><div class="gallery-footer"><span class="help-shortcut">Tip: search settings with Ctrl / ⌘ K.</span><button class="button primary" id="done-help">Got it</button></div></dialog>`;
}
function openHelp(){document.getElementById('help-dialog').showModal()}
function bindNavigation() {
  const input=document.getElementById('settings-search');searchSelection=-1;
  input.onfocus=()=>{searchSelection=-1;renderSettingsSearch()};
  input.oninput=()=>{searchSelection=-1;renderSettingsSearch()};
  input.onkeydown=event=>{
    if(event.key==='Escape'){closeSettingsSearch();event.stopPropagation();return}
    if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();if(document.getElementById('settings-results').hidden)renderSettingsSearch();searchSelection=searchMatches.length?(searchSelection+(event.key==='ArrowDown'?1:-1)+searchMatches.length)%searchMatches.length:-1;renderSettingsSearch()}
    if(event.key==='Enter'&&searchMatches.length&&!document.getElementById('settings-results').hidden){event.preventDefault();goToSetting(searchMatches[Math.max(0,searchSelection)].id)}
    if(event.key==='Tab')closeSettingsSearch();
  };
  document.getElementById('settings-options').onclick=event=>{const button=event.target.closest('[data-setting-result]');if(button)goToSetting(button.dataset.settingResult)};
  document.querySelectorAll('[data-go-setting]').forEach(button=>button.onclick=()=>goToSetting(button.dataset.goSetting));
  document.getElementById('editor-help').onclick=openHelp;
  document.getElementById('close-help').onclick=()=>document.getElementById('help-dialog').close();
  document.getElementById('done-help').onclick=()=>document.getElementById('help-dialog').close();
}
function applyPreviewZoom() {
  document.getElementById('resume')?.style.setProperty('--zoom',zoom/100);
  const label=document.getElementById('zoom-label');if(label)label.textContent=`${zoom}%`;
  const select=document.getElementById('zoom-fit-mode');if(select)select.value=zoomMode;
}
function updateFitZoom() {
  if(zoomMode==='manual'){applyPreviewZoom();return}
  const stage=document.querySelector('.paper-stage');if(!stage?.clientWidth)return;
  const styles=getComputedStyle(stage),width=state.paper==='A4'?595:612,height=state.paper==='A4'?842:792;
  const availableWidth=stage.clientWidth-parseFloat(styles.paddingLeft)-parseFloat(styles.paddingRight)-16;
  const availableHeight=stage.clientHeight-parseFloat(styles.paddingTop)-parseFloat(styles.paddingBottom)-12;
  const fitWidth=availableWidth/width,fitPage=Math.min(fitWidth,availableHeight/(height+28));
  zoom=Math.max(25,Math.min(300,Math.floor((zoomMode==='fit-page'?fitPage:fitWidth)*100)));applyPreviewZoom();
}
function adjustResumeZoom(delta) {zoomMode='manual';zoom=Math.max(25,Math.min(300,zoom+delta));applyPreviewZoom()}
const previewResizeObserver=new ResizeObserver(updateFitZoom);
function bindPreviewZoom() {
  previewResizeObserver.disconnect();const stage=document.querySelector('.paper-stage');previewResizeObserver.observe(stage);
  const preview=document.querySelector('.preview-area');
  preview.onpointerdown=event=>{if(!event.target.closest('a,button,input,select,textarea'))preview.focus({preventScroll:true})};
  preview.onkeydown=event=>{
    if(!(event.ctrlKey||event.metaKey))return;
    if(['+','=','-','_','0'].includes(event.key)){event.preventDefault();event.stopPropagation();if(event.key==='0'){zoomMode='fit-width';updateFitZoom()}else adjustResumeZoom(['+','='].includes(event.key)?5:-5)}
  };
  preview.addEventListener('wheel',event=>{if((event.ctrlKey||event.metaKey)&&preview.matches(':focus-within')){event.preventDefault();if(event.deltaY)adjustResumeZoom(event.deltaY<0?5:-5)}},{passive:false});
  document.getElementById('zoom-fit-mode').onchange=event=>{zoomMode=event.target.value;updateFitZoom()};
}
function resumeTabsMarkup() {
  const open=library.documents.filter(record=>library.openIds.includes(record.id));
  return `<div class="resume-tabs-bar"><button class="new-resume-button" id="new-resume">${icon('plus',15)}<span>New resume</span></button><div class="resume-tabs" role="tablist" aria-label="Open resumes">${open.length?open.map(record=>{const title=record.data.title||'Untitled resume';const selected=record.id===library.activeId&&tab!=='resumes';return `<div class="resume-tab ${selected?'active':''}" data-tab-wrap="${record.id}"><button role="tab" id="tab-${record.id}" class="resume-tab-main" aria-controls="resume-workspace" aria-selected="${selected}" tabindex="${selected?'0':'-1'}" data-resume-tab="${record.id}" title="${esc(title)}">${icon('file',13)}<span>${esc(title)}</span></button><button type="button" class="resume-tab-close" data-close-tab="${record.id}" aria-label="Close ${esc(title)}" title="Close tab">${icon('close',12)}</button></div>`}).join(''):'<span class="no-open-resumes">No open tabs — open a resume from My Resumes.</span>'}</div></div>`;
}
function resumeSnapshotMarkup(record) {
  const previous=state;
  state=record.data;
  try{
    const markup=`${resumeHeader()}<div class="resume-sections">${state.visible.summary?`<section data-section-id="summary" class="resume-section summary">${sectionHeading('summary')}<p>${esc(state.summary)}</p></section>`:''}${['experience','education'].map(type=>state.visible[type]?`<section data-section-id="${type}" class="resume-section ${type}">${sectionHeading(type)}${state[type].map(e=>`<div class="resume-entry"><div class="entry-top"><h4>${esc(e.title)}</h4><span>${esc(formatDateRange(e))}</span></div><div class="company">${esc(e.company)}</div>${type==='experience'?`<ul>${e.detail.split('\n').filter(Boolean).slice(0,3).map(l=>`<li>${esc(l)}</li>`).join('')}</ul>`:`<p>${esc(e.detail)}</p>`}</div>`).join('')}</section>`:'').join('')}${state.visible.skills?`<section data-section-id="skills" class="resume-section skills">${sectionHeading('skills')}${renderSkills()}</section>`:''}${state.visible.links?`<section data-section-id="links" class="resume-section links">${sectionHeading('links')}${renderLinks()}</section>`:''}${renderCustomSections()}</div>`;
    const template=state.template||'minimal',width=state.paper==='A4'?595:612;
    return `<div class="template-snapshot" data-paper-width="${width}" style="aspect-ratio:${state.paper==='A4'?'595 / 842':'612 / 792'}" aria-hidden="true" inert><div class="resume ${template} ${state.columns===2?'two-columns':''}" style="${resumeStyle()}">${markup}</div></div>`;
  }finally{state=previous}
}
function resumesPanel() {
  return `<main class="resumes-view"><div class="resumes-view-head"><div><h1>My Resumes</h1><p>${library.documents.length} saved resume${library.documents.length===1?'':'s'} in this browser. Open one to keep editing.</p></div><button class="button primary" id="new-resume-view">${icon('plus',16)} New resume</button></div><div class="resumes-grid">${library.documents.map(record=>{const title=record.data.title||'Untitled resume',isOpen=library.openIds.includes(record.id),isActive=record.id===library.activeId&&tab!=='resumes';const templateName=templates.find(([id])=>id===record.data.template)?.[1]||'Resume';return `<article class="resume-card ${isActive?'active':''}"><button class="resume-card-open" data-open-resume="${record.id}" aria-label="Open ${esc(title)}">${resumeSnapshotMarkup(record)}<span class="resume-card-info"><strong>${esc(title)}</strong><small>${esc(record.data.name||'No name yet')} · ${esc(templateName)}</small></span></button><div class="resume-card-actions"><button class="button subtle" data-open-resume="${record.id}">Open</button><button class="text-button" data-close-tab="${record.id}" ${isOpen?'':'disabled'}>${isOpen?'Close tab':'Closed'}</button></div></article>`}).join('')}</div></main>`;
}
function refreshResumeTabTitles() {
  document.querySelectorAll('[data-resume-tab]').forEach(button=>{const title=library.documents.find(record=>record.id===button.dataset.resumeTab)?.data.title||'Untitled resume';button.querySelector('span').textContent=title;button.title=title;const close=button.parentElement?.querySelector('[data-close-tab]');if(close){close.setAttribute('aria-label',`Close ${title}`)}});
}
function persistLibraryStatus() {
  try{persistResumeLibrary(localStorage,library);librarySaveError=false}catch{librarySaveError=true}
  const status=document.querySelector('.save-state');if(status){status.textContent='';if(!librarySaveError)status.innerHTML=icon('check',14)+' All changes saved';else status.textContent='Changes not saved. Download a file backup.';status.classList.toggle('save-error',librarySaveError)}
}
function saveCurrentView(){resumeViews.set(library.activeId,{history,future,tab,design,expanded})}
function switchResume(id) {
  if(!library.documents.some(record=>record.id===id))return;
  if(!library.openIds.includes(id))library.openIds.push(id);
  if(id===library.activeId){
    if(tab==='resumes'){const view=resumeViews.get(id)||{};tab=view.tab&&view.tab!=='resumes'?view.tab:'content';if(view.design)design=view.design;if(view.expanded!==undefined)expanded=view.expanded;persistLibraryStatus();render()}
    return;
  }
  save();saveCurrentView();library.activeId=id;
  state=structuredClone(library.documents.find(record=>record.id===id).data);
  const view=resumeViews.get(id)||{history:[],future:[],tab:'content',design:'layout',expanded:'personal'};
  ({history,future,tab,design,expanded}=view);if(tab==='resumes')tab='content';zoomMode='fit-width';persistLibraryStatus();render();
  document.querySelector(`[data-resume-tab="${id}"]`)?.focus({preventScroll:true});
}
function closeResumeTab(id) {
  if(!library.documents.some(record=>record.id===id))return;
  save();
  const pos=library.openIds.indexOf(id);if(pos<0)return;
  library.openIds=library.openIds.filter(openId=>openId!==id);
  if(id!==library.activeId){persistLibraryStatus();render();return}
  const nextId=library.openIds[pos]??library.openIds[pos-1]??null;
  if(nextId){switchResume(nextId);return}
  tab='resumes';persistLibraryStatus();render();
}
function openResume(id) {
  if(!library.documents.some(record=>record.id===id))return;
  if(!library.openIds.includes(id))library.openIds.push(id);
  if(id===library.activeId){persistLibraryStatus();switchResume(id);return}
  switchResume(id);
}
function createResumeTab(data) {
  save();saveCurrentView();library=appendResume(library,data);state=structuredClone(data);history=[];future=[];tab='content';expanded='personal';zoomMode='fit-width';persistLibraryStatus();render();
  document.querySelector(`[data-resume-tab="${library.activeId}"]`).scrollIntoView({block:'nearest',inline:'nearest'});
  document.querySelector('[data-field="name"]')?.focus({preventScroll:true});
}
function bindResumeTabs() {
  const create=()=>createResumeTab(blankResume(initial,state,nextResumeTitle(library.documents)));
  document.getElementById('new-resume').onclick=create;
  document.getElementById('new-resume-view')?.addEventListener('click',create);
  document.querySelectorAll('[data-resume-tab]').forEach(button=>{
    button.onclick=()=>switchResume(button.dataset.resumeTab);
    button.onkeydown=event=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();
      const open=library.documents.filter(record=>library.openIds.includes(record.id));
      const index=open.findIndex(record=>record.id===button.dataset.resumeTab),count=open.length;
      if(!count)return;
      const next=event.key==='Home'?0:event.key==='End'?count-1:(index+(event.key==='ArrowRight'?1:-1)+count)%count;
      switchResume(open[next].id);
    };
  });
  document.querySelectorAll('[data-close-tab]').forEach(button=>button.onclick=event=>{event.stopPropagation();closeResumeTab(button.dataset.closeTab)});
  document.querySelectorAll('[data-open-resume]').forEach(button=>button.onclick=()=>openResume(button.dataset.openResume));
}
document.addEventListener('pointerdown',event=>{if(!event.target.closest('.settings-search-wrap'))closeSettingsSearch()});
document.addEventListener('keydown',event=>{
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){event.preventDefault();document.getElementById('settings-search')?.focus()}
});

render();
document.fonts.ready.then(renderPreview);
