import { graduateChicken } from './chicken-graduation.js';
import { renderAppShell, patchAppShell } from './app-shell.svelte.ts';
import { getTemplatePreviewAsset } from './template-previews.js';
import { bindFontPicker, disposeFontPicker } from './font-picker.js';
import { bindInformationCompanion, disposeInformationCompanion } from './chick-companion.js';
import { linkedinDialog, bindLinkedInImport, openLinkedInImport } from './linkedin-ui.js';
import { duplicateResumeData, resumeCollectionBackup, readResumeBackup } from './workspace-actions.js';
import { editorLayoutStyle, advancedLayoutControls, bindEditorLayoutControls, entryMoveControls, entryTextOptions, sectionPageBreakControl, moveEntry } from './editor-layout.js';
import { formatInline, formattedText, bindTextFormatting, listIndent } from './text-formatting.js';
import { informationPanel } from './information.js';
import { createGalleryPreviewQueue, isCompactInterface } from './gallery-ui.js';
import { ratingStyles, ratingSteps, ratingValue, isRatingStyle, ratingMarkup } from './ratings.js';
import { appBasePath } from './site.js';
import { sampleResumeVariants, exampleExtraPoints, templateExamplePack } from './examples.js';
import { fontGroups } from './fonts.js';
import { loadResumeLibrary, persistResumeLibrary, synchronizeResumeLibrary, documentKeyPrefix, libraryKey, starterResume, nextResumeTitle, appendResume } from './resume-library.js';
import { defaultSectionOrder, columnOptions, normalizeSectionOrder, normalizeSectionColumns, orderedSections, moveSection as moveLayoutSection, dropSection } from './layout.js';
import { settingsIndex, searchSettings, helpSteps } from './navigation.js';
import { paginateResume } from './pagination.js';
import { sectionTypes, proficiencyOptions, proficiencyLabel, blankEntry, defaultSectionTitles } from './sections.js';
import { normalizeEntryDates, formatDateRange as formatEntryDates, dateRangeError, convertDatePrecision, dateInputValue, dateFormats } from './dates.js';
import { templates, templateCategories, filterTemplates, featuredTemplateIds, templateStyleSettings, defaultPhotoSettings, normalizePhotoSettings, bulletStyles, platforms, normalizeResume, skillItems, safeUrl, safeIconUrl, inferredIcon } from './options.js';
const icons={feather:'<path d="M20 3c-5-2-13 2-13 9v5h5c7 0 11-9 8-14Z"/><path d="m4 21 12-12M7 14h5"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',sliders:'<path d="M4 7h6m4 0h6M4 17h10m4 0h2"/><circle cx="12" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',file:'<path d="M14 2H5v20h14V7Z M14 2v6h5M8 12h8m-8 4h8"/>',download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>',check:'<path d="m5 12 4 4L19 6"/>',chevron:'<path d="m9 5 7 7-7 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',github:'<path d="M9 19c-5 1-5-3-7-3m14 6v-4a4 4 0 0 0-1-3c4 0 7-2 7-6a5 5 0 0 0-1-4 5 5 0 0 0 0-4s-2 0-4 2a14 14 0 0 0-8 0C7 1 5 1 5 1a5 5 0 0 0 0 4 5 5 0 0 0-1 4c0 4 3 6 7 6a4 4 0 0 0-1 3v4"/>',undo:'<path d="M3 10h12a6 6 0 0 1 0 12M3 10l5-5M3 10l5 5"/>',mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 5 10 8L22 5"/>',spark:'<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 3h.01"/>'};
Object.assign(icons, {
  dice:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="16" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="16" r="1" fill="currentColor" stroke="none"/>',
  chicken: '<path d="M13 7c-2-2-1-5 1-4 0-3 4-2 4 0 3-1 4 3 1 5"/><path d="M13 7c-2 1-3 3-3 6-3 1-5-1-7-3 0 6 3 10 8 10s8-3 8-7V8c-2-2-4-2-6-1Z"/><path d="m19 9 3 2-3 1M10 20v3m5-3v3"/><path data-chicken-wing d="M7 15c1 2 3 3 5 1"/><circle cx="16" cy="10" r=".7" fill="currentColor" stroke="none"/>',
  grip: '<circle cx="8" cy="5" r="1"/><circle cx="16" cy="5" r="1"/><circle cx="8" cy="12" r="1"/><circle cx="16" cy="12" r="1"/><circle cx="8" cy="19" r="1"/><circle cx="16" cy="19" r="1"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
  folder: '<path d="M3 7V4h6l2 3h10v13H3Z"/>',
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
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
  folder: '<path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  link: '<path d="m10 13 4-4m-5 7-1 1a4.24 4.24 0 0 1-6-6l4-4a4.24 4.24 0 0 1 6 0m0 2 1-1a4.24 4.24 0 0 1 6 6l-4 4a4.24 4.24 0 0 1-6 0"/>',
  phone: '<path d="m4 3 4-1 3 6-3 2c1 3 3 5 6 6l2-3 6 3-1 4c-1 4-8 1-12-3S0 5 4 3Z"/>',
  location: '<path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
});
const icon=(name,size=20)=>`<svg ${name==='chicken'?'data-chicken-icon':''} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.link||icons.file}</svg>`;
const initial={title:'Product Designer Resume',name:'John Doe',role:'Product Designer',email:'john.doe@example.com',phone:'+1 (415) 555-0128',location:'San Francisco, CA',website:'johndoe.example',photo:'',showPhoto:true,photoSettings:{...defaultPhotoSettings},dateFormat:'short',summaryIndent:13,summary:'Thoughtful product designer with 6+ years of experience turning complex problems into simple, intuitive digital experiences. I bring a balance of systems thinking, visual craft, and a deep curiosity about people.',experience:[{title:'Senior Product Designer',company:'Linear',date:'2022 — Present',detail:'Led end-to-end design for core collaboration features, helping teams plan and build better products.\nPartnered with engineering and product to ship a redesigned workspace, increasing activation by 24%.\nBuilt and maintained a design system used across 3 product teams.'},{title:'Product Designer',company:'Notion',date:'2019 — 2022',detail:'Designed intuitive tools that helped people organize their work and bring ideas to life.\nConducted user research and translated insights into thoughtful product improvements.\nCollaborated with a cross-functional team from early concept to launch.'}],education:[{title:'BFA, Interaction Design',company:'California College of the Arts',date:'2015 — 2019',detail:'Graduated with distinction'}],skills:'Product strategy, User research, Interaction design, Visual design, Prototyping, Design systems, Figma, FigJam, HTML & CSS',links:'LinkedIn: linkedin.com/in/johndoe\nPortfolio: johndoe.example',font:'Inter',size:10,margin:38,spacing:1.55,columns:1,color:'#333333',template:'minimal',paper:'A4',showIcons:false,sectionIcons:{personal:false,summary:false,experience:false,education:false,skills:false,links:false},profiles:[],skillFormat:'tags',skillSteps:6,skillRatings:{},skillShowLevelLabel:true,skillBullet:'disc',customSections:[],sectionOrder:[...defaultSectionOrder],sectionColumns:{},sectionTitles:{...defaultSectionTitles},visible:{summary:true,experience:true,education:true,skills:true,links:false}};
const firstVisit=!localStorage.getItem(libraryKey)&&!localStorage.getItem('fowlcv-document')&&!Object.keys(localStorage).some(key=>key.startsWith(documentKeyPrefix));
let library=loadResumeLibrary(localStorage,initial);
let state=structuredClone(library.documents.find(record=>record.id===library.activeId).data);
let librarySaveError=false;const resumeViews=new Map();
let pendingTemplate, pendingPhotoSettings, galleryQuery='', galleryCategory='All';
let keepCurrentStyle=localStorage.getItem('fowlcv-keep-style')==='true';
const snapshotCache=new Map(),exampleFitCache=new Map(),gallerySnapshotCache=new Map();let documentRevision=0;
let templatePreviewMode='example',importExampleContent=false;
const exampleResume=normalizeResume({...initial,visible:{...initial.visible,links:true}},initial);
const exampleVariants=sampleResumeVariants(exampleResume);
const careerExampleCache=new Map();
let searchMatches=[], searchSelection=-1, draggedSection='';
let tourStep=-1, tourPositionFrame=0, mobilePreviewExpanded=false;
let zoomMode='fit-width';
let tab=library.openIds.includes(library.activeId)?'design':'resumes', design='layout', expanded='personal', zoom=100, history=[], future=[];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){const record=library.documents.find(record=>record.id===library.activeId);if(!record)return;record.data=structuredClone(state);persistLibraryStatus();refreshResumeTabTitles()}
function change(key,value){history.push(JSON.stringify(state));future=[];if(typeof key==='object')Object.assign(state,key);else state[key]=value;documentRevision++;snapshotCache.clear();state.sectionOrder=normalizeSectionOrder(state.sectionOrder,state.customSections);state.sectionColumns=normalizeSectionColumns(state.sectionColumns,state.customSections);state.showIcons=iconFlags().every(Boolean);save();patchAppShell({title:state.title,canUndo:Boolean(history.length),canRedo:Boolean(future.length)});renderPreview();syncIconControls();}
function field(label,key,multi=false){return `<label class="field">${label}${multi?`<textarea data-field="${key}" data-format-mode="${esc(state[`${key}Format`]||'legacy')}" data-list-indent="${listIndent(state.summaryIndent)}" rows="4">${esc(state[key])}</textarea>`:`<input data-field="${key}" value="${esc(state[key])}">`}</label>`}
function capturePreviewScroll(){
  const stage=document.querySelector('.paper-stage'),root=document.getElementById('resume');
  return stage&&root?{top:stage.scrollTop,left:stage.scrollLeft,zoom:parseFloat(getComputedStyle(root).zoom)||1,resume:document.getElementById('resume-workspace')?.getAttribute('aria-labelledby')}:null;
}
function restorePreviewScroll(previous){
  if(!previous||previous.resume!==`tab-${library.activeId}`)return;
  const stage=document.querySelector('.paper-stage'),root=document.getElementById('resume');if(!stage||!root)return;
  const restore=()=>{if(!stage.isConnected)return;const ratio=(parseFloat(getComputedStyle(root).zoom)||1)/previous.zoom;stage.scrollTop=previous.top*ratio;stage.scrollLeft=previous.left*ratio};
  restore();requestAnimationFrame(restore);
}
function editorViewKey(){return `${library.activeId}:${tab}:${tab==='design'?design:''}`}
function render(){
  disposeFontPicker();disposeInformationCompanion();
  const previousPreview=capturePreviewScroll();
  const oldEditor=document.querySelector('.editor'),oldScroll=oldEditor?.scrollTop||0,oldKey=oldEditor?.dataset.viewKey;
  const editing=!['information','resumes'].includes(tab),typography=tab==='design'&&design==='typography';
  renderAppShell({
    basePath:appBasePath,title:state.title,saveStatus:resumeSaveStatus(),activeResumeId:library.activeId,tab,mobilePreviewExpanded,
    editorViewKey:editorViewKey(),
    editorHeading:{title:tab==='design'?'Make it yours.':tab==='content'?'Tell your story.':'A strong start.',description:tab==='design'?'Small details. A big first impression.':tab==='content'?'Your experience, in your own words.':'Find a layout that feels like you.'},
    searchHtml:editing?settingsSearchMarkup():'',
    editorHtml:editing&&!typography?(tab==='design'?designPanel():tab==='content'?contentPanel():templatePanel()):'',
    informationHtml:tab==='information'?informationPanel(icon):'',resumesHtml:tab==='resumes'?resumesPanel():'',
    resumeTabsHtml:resumeTabsMarkup(),dialogsHtml:galleryDialog()+photoDialog()+linkedinDialog(icon),
    paper:state.paper,zoom,zoomMode,canUndo:Boolean(history.length),canRedo:Boolean(future.length),icon,
    typography:typography?{fontGroups,font:state.font,size:state.size,dateFormat:state.dateFormat,dateFormats,rangeHtml:range('Font size','size',8,14,0.5,'pt'),advancedHtml:advancedLayoutControls(state,'typography')}:undefined,
  });
  bind();renderPreview();
  if(oldKey===editorViewKey()&&document.querySelector('.editor'))document.querySelector('.editor').scrollTop=oldScroll;
  restorePreviewScroll(previousPreview);
  if(tourStep>=0)requestAnimationFrame(positionTour);
  if(librarySaveError)persistLibraryStatus();
}

function designPanel(){return `<div class="segmented design-tabs">${['layout','typography','color'].map(t=>`<button class="${design===t?'selected':''}" data-design="${t}">${t[0].toUpperCase()+t.slice(1)}</button>`).join('')}</div><div class="panel-body">${design==='layout'?`<section class="control-section"><div class="section-label"><h2>Template</h2><button class="text-button" id="browse">Browse all ${icon('chevron',12)}</button></div>${currentTemplateCard()}</section><section class="control-section" id="page-layout"><h2>Page layout</h2><label class="control-label">Paper size</label><div class="segmented">${['A4','Letter'].map(p=>`<button data-paper="${p}" class="${state.paper===p?'selected':''}">${p}<small>${p==='A4'?'210 × 297 mm':'8.5 × 11 in'}</small></button>`).join('')}</div><label class="control-label">Columns</label><div class="segmented columns" id="columns-control">${[1,2].map(n=>`<button data-columns="${n}" class="${state.columns===n?'selected':''}"><span class="column-icon ${n===2?'two':''}"></span>${n===1?'One column':'Two columns'}</button>`).join('')}</div></section>${reorderPanel()}<section class="control-section"><div class="section-label"><h2>Spacing</h2><button class="text-button muted" id="reset-spacing">Reset</button></div>${range('Page margins','margin',20,65,1,'pt')}${range('Overall spacing','spacing',1.1,2,0.05,'×')}${advancedLayoutControls(state,'layout')}<div class="tip">${icon('spark',17)}<p>A little breathing room goes a long way.<br>Keep margins balanced for an easy read.</p></div></section>`:design==='typography'?`<section class="control-section"><h2>Typography</h2><label class="field">Font family<select id="font-select">${fontGroups.map(([group,families])=>`<optgroup label="${group}">${families.map(font=>`<option value="${font}" ${state.font===font?'selected':''}>${font}</option>`).join('')}</optgroup>`).join('')}</select></label>${range('Font size','size',8,14,0.5,'pt')}${advancedLayoutControls(state,'typography')}<p class="field-hint">Sets the base size. Advanced typography can override names and headings.</p><label class="field">Date format<select data-date-format>${selectOptions(dateFormats,state.dateFormat)}</select></label><p class="field-hint">Applies across the resume. Dates with no month stay year-only.</p><p class="font-sample" style="font-family:'${state.font}';font-size:${state.size*2.8}px">Good design tells<br>a clear story.</p></section>`:`<section class="control-section"><h2>Accent color</h2><p class="section-description">A small touch of personality for headings and details.</p><div class="swatches">${['#333333','#7354cc','#2b6571','#294c79','#8b4c48','#467350'].map(c=>`<button class="swatch ${state.color===c?'chosen':''}" style="--swatch:${c}" data-color="${c}" aria-label="Use ${c}">${state.color===c?icon('check',16):''}</button>`).join('')}</div><label class="field">Custom color<input type="color" id="custom-color" value="${state.color}"></label></section>`}</div>`}
function range(label,key,min,max,step,unit){return `<div class="range-control"><div class="range-heading"><label for="${key}">${label}</label>${key==='size'?`<button class="text-button" id="reset-size">Reset to ${initial.size} pt</button>`:''}</div><output id="${key}-value">${state[key]} <span>${unit}</span></output><input type="range" id="${key}" min="${min}" max="${max}" step="${step}" value="${state[key]}" data-range="${key}" data-unit="${unit}"><div class="range-labels"><span>${key==='margin'?'Narrow':key==='size'?'Small':'Compact'}</span><span>${key==='margin'?'Wide':key==='size'?'Large':'Relaxed'}</span></div></div>`}
function selectOptions(options, selected) {
  return options.map(([id, label]) => `<option value="${id}" ${String(selected) === String(id) ? 'selected' : ''}>${esc(label)}</option>`).join('');
}
function formatControls(format, bullet, attrs, formats = [['bullets','Point form'],['paragraph','Paragraphs']]) {
  return `<div class="format-controls"><label class="field">Display as<select ${attrs('format')}>${selectOptions(formats, format)}</select></label>${format === 'bullets' ? `<label class="field">Bullet style<select ${attrs('bullet')}>${selectOptions(bulletStyles, bullet)}</select></label>` : ''}</div>`;
}
function photoImage(photo=state.photo, settings=state.photoSettings, alt='Profile photo') {
  const value=normalizePhotoSettings(settings);
  const transform=`translate(${(50-value.x)*(value.zoom-1)}%,${(50-value.y)*(value.zoom-1)}%) scale(${value.zoom}) rotate(${value.rotation}deg)`;
  return `<img src="${esc(photo)}" alt="${esc(alt)}" style="object-position:${value.x}% ${value.y}%;transform:${transform}">`;
}
function photoEditor() {
  return `<div class="photo-controls"><label class="visibility"><input type="checkbox" id="show-photo" ${state.showPhoto?'checked':''}> Show photo on resume</label><div class="photo-editor"><div class="photo-editor-preview">${state.photo?photoImage():photoImage(`${appBasePath}sample-portrait.png`,defaultPhotoSettings,'Sample portrait')}</div><div><button class="text-button" id="choose-photo">${state.photo?'Change photo':'Add a photo'}</button>${state.photo?'<button class="text-button" id="edit-photo">Edit photo</button><button class="text-button remove-entry" id="remove-photo">Remove</button>':''}<p>${state.photo?'':'Sample portrait shown. Upload your own photo to replace it. '}JPG, PNG, or WebP, up to 1 MB. Crop, reposition, or hide it anytime.</p></div><input type="file" id="profile-photo" accept="image/jpeg,image/png,image/webp" hidden></div></div>`;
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
  pendingPhotoSettings={...state.photoSettings};document.getElementById('photo-crop-frame').classList.toggle('portrait-crop',['photofolio','profile'].includes(state.template));updatePhotoEditor();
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
function sectionHeading(id,data=state){
  const name={summary:'file',experience:'briefcase',education:'education',skills:'grid',links:'link'}[id]||'grid';
  return `<h3>${data.sectionIcons[id]?icon(name,11):''}${esc(sectionTitle(id,data))}</h3>`;
}
function profilesEditor() {
  return `${state.profiles.map((profile,i)=>`<div class="entry profile-entry"><div class="entry-heading"><strong>${esc(profile.label||'New link')}</strong>${entryMoveControls('profiles',i,state.profiles.length)}</div><label class="field">Link type<select data-profile="${i}" data-key="platform">${selectOptions(platforms,profile.platform)}</select></label><label class="field">Display label<input data-profile="${i}" data-key="label" value="${esc(profile.label)}" placeholder="e.g. @johndoe"></label><label class="field">URL or email<input data-profile="${i}" data-key="url" value="${esc(profile.url)}" placeholder="https://instagram.com/johndoe"></label><label class="visibility"><input type="checkbox" data-profile="${i}" data-key="showIcon" ${profile.showIcon?'checked':''}> Show icon</label><details class="entry-options" ${profile.iconUrl||profile.platform==='custom'?'open':''}><summary>Custom icon <span class="optional-label">(optional)</span></summary><label class="field">Icon image URL<input type="url" data-profile="${i}" data-key="iconUrl" value="${esc(profile.iconUrl)}" placeholder="https://example.com/icon.png"></label><p class="field-hint">Use a direct image URL. Leave blank to use the link type’s icon.</p></details><button class="text-button remove-entry" data-remove-profile="${i}">Remove link</button></div>`).join('')}<button class="button add-entry" id="add-profile">${icon('plus',16)} Add link</button>`;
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
const dateDrafts=new Map();
let externalResumeChangePending=false;
function dateDraftKey(owner,index,sectionIndex,resumeId=library.activeId,data=state){
  const section=owner==='custom'?data.customSections[sectionIndex]:null,entry=owner==='custom'?section?.entries[index]:data[owner]?.[index];
  return `${resumeId}|${owner}|${section?.id||'core'}|${entry?.id||index}`;
}
function activeDateDrafts(){
  const valid=new Set();
  for(const owner of ['experience','education'])state[owner].forEach((entry,index)=>valid.add(dateDraftKey(owner,index)));
  state.customSections.forEach((section,sectionIndex)=>section.entries.forEach((entry,index)=>valid.add(dateDraftKey('custom',index,sectionIndex))));
  for(const key of dateDrafts.keys())if(key.startsWith(`${library.activeId}|`)&&!valid.has(key))dateDrafts.delete(key);
  return [...dateDrafts.keys()].filter(key=>valid.has(key)).length;
}
function resumeSaveStatus(){
  const invalid=activeDateDrafts()>0;
  const message=librarySaveError?'Changes not saved. Download a file backup.':invalid?(librarySaveScheduled?'Dates need attention. Other changes saving…':'Dates need attention. Other changes saved.'):librarySaveScheduled?'Saving…':externalResumeChangePending?'Updated elsewhere. Finish editing to sync.':'All changes saved';
  return {message,saved:!librarySaveError&&!invalid&&!librarySaveScheduled&&!externalResumeChangePending,error:librarySaveError||invalid};
}
function updateResumeSaveStatus(){patchAppShell({saveStatus:resumeSaveStatus()})}

function dateEditor(entry, owner, index, sectionIndex) {
  const dates={...normalizeEntryDates(entry),...dateDrafts.get(dateDraftKey(owner,index,sectionIndex))?.entry};
  const suffix=`${owner}-${sectionIndex??'core'}-${index}`;
  const isYear=dates.datePrecision==='year';
  const start=isYear?dates.startDate.slice(0,4):dates.startDate;
  const end=isYear?dates.endDate.slice(0,4):dates.endDate;
  return `<fieldset class="date-editor" data-date-owner="${owner}" data-date-index="${index}" ${sectionIndex!==undefined?`data-date-section="${sectionIndex}"`:''}><legend>Dates <span class="optional-label">(optional)</span></legend><label class="date-precision">Show dates as<select data-date-key="datePrecision" aria-label="Date precision">${selectOptions([['month','Month & year'],['year','Year only']],dates.datePrecision)}</select></label><label class="date-display-format">Date format <span>(whole resume)</span><select data-date-format>${selectOptions(dateFormats,state.dateFormat)}</select></label><div class="date-inputs"><label class="field">Start date<input type="${isYear?'number':'month'}" data-date-key="startDate" value="${esc(start)}" ${isYear?'min="1000" max="9999" placeholder="2023"':'min="1000-01" max="9999-12"'} aria-describedby="date-error-${suffix}"></label><label class="field">End date<input type="${isYear?'number':'month'}" data-date-key="endDate" value="${esc(end)}" ${dates.current?'disabled':''} ${isYear?'min="1000" max="9999" placeholder="2025"':'min="1000-01" max="9999-12"'} aria-describedby="date-error-${suffix}"></label></div><label class="visibility"><input type="checkbox" data-date-key="current" ${dates.current?'checked':''}> Present / ongoing</label><p class="date-error" id="date-error-${suffix}" role="status" hidden></p>${entry.date&&!dates.startDate&&!dates.endDate&&!dates.current?`<p class="field-hint">Previous date: ${esc(entry.date)}. Choose dates above to update it.</p>`:''}</fieldset>`;
}
function formatDateRange(entry,data=state){return formatEntryDates(entry,data.dateFormat)}
function sectionTitle(id,data=state){return data.sectionTitles[id]?.trim()||defaultSectionTitles[id]}
function sectionHeadingEditor(id){
  return `<label class="field">Section heading<input data-builtin-title="${id}" value="${esc(state.sectionTitles[id])}" placeholder="${esc(defaultSectionTitles[id])}"></label><button class="text-button reset-heading" data-reset-heading="${id}">Reset heading</button>`;
}
function builtInContent(id) {
  if (id === 'personal') return ['name','role','email','phone','location','website'].map(k=>field(({name:'Full name',role:'Job title'})[k]||k[0].toUpperCase()+k.slice(1),k)).join('')+`<details class="section-settings"><summary>Photo & display settings</summary>${photoEditor()}${iconsToggle()}${globalIconsControl()}</details>`;
  if (id === 'links') return profilesEditor();
  if (id === 'skills') return formatControls(state.skillFormat, state.skillBullet, key=>`data-skill-setting="${key}"`, [['tags','Tags'],['bullets','Point form'],['inline','Inline text'],...ratingStyles.filter(([key])=>key!=='text')]) + field('Skills (separate with commas or new lines)', 'skills', true) + skillRatingEditor();
  if (id !== 'experience' && id !== 'education') return field('A short introduction', id, true);
  return state[id].map((entry,i)=>`<div class="entry"><div class="entry-heading"><strong>${esc(entry.title || (id==='education'?'New education':'New experience'))}</strong>${entryMoveControls(id,i,state[id].length)}<button class="text-button remove-entry" data-remove="${id}" data-index="${i}">Remove</button></div>${['title','company'].map(key=>`<label class="field">${({title:id==='education'?'Degree or qualification':'Job title',company:id==='education'?'School or university':'Company'})[key]}<input data-entry="${id}" data-index="${i}" data-key="${key}" value="${esc(entry[key])}" placeholder="${key==='title'?(id==='education'?'e.g. BSc, Computer Science':'e.g. Product Designer'):(id==='education'?'e.g. University of California':'e.g. Notion')}"></label>`).join('')}${dateEditor(entry,id,i)}<label class="field">${id==='education'?'Additional details (optional)':'Achievements'}<textarea data-default-bullets="${id==='experience'}" data-format-mode="${esc(entry.detailFormat||'legacy')}" data-list-indent="${listIndent(entry.detailIndent)}" data-entry="${id}" data-index="${i}" data-key="detail" rows="4" placeholder="${id==='education'?'Honors, relevant coursework, or other highlights':'Describe what you did and the impact of your work'}">${esc(entry.detail)}</textarea></label><details class="entry-options"><summary>Entry layout</summary>${entryTextOptions(entry,id,i)}</details></div>`).join('')+`<button class="button add-entry" data-add="${id}">${icon('plus',16)} Add ${id==='education'?'education':'experience'}</button>`;
}
function sectionEntryField(definition, entry, sectionIndex, index) {
  const [key,label,placeholder='',kind='text']=definition;
  if(key==='date') return dateEditor(entry,'custom',index,sectionIndex);
  const attrs=`data-custom-entry="${sectionIndex}" data-index="${index}" data-key="${key}"`;
  return `<label class="field">${esc(label)}${kind==='textarea'?`<textarea data-default-bullets="${state.customSections[sectionIndex]?.format==='bullets'&&state.customSections[sectionIndex]?.type!=='languages'}" data-format-mode="${esc(entry.detailFormat||'legacy')}" data-bullet-style="${esc(state.customSections[sectionIndex]?.bullet||'disc')}" data-list-indent="${listIndent(entry.detailIndent)}" rows="3" ${attrs} placeholder="${esc(placeholder)}">${esc(entry[key])}</textarea>`:kind==='select'?`<select ${attrs}>${selectOptions(proficiencyOptions,entry[key])}</select>`:`<input type="${kind}" ${attrs} value="${esc(entry[key])}" placeholder="${esc(placeholder)}">`}</label>`;
}
function ratingControls(steps,showLabel,attribute) {
  return `<label class="field">Number of markers<select ${attribute('steps')}>${selectOptions([[5,'5'],[6,'6'],[10,'10']],ratingSteps(steps))}</select></label><label class="visibility"><input type="checkbox" ${attribute('label')} ${showLabel!==false?'checked':''}> Show level label</label>`;
}
function skillRatingEditor() {
  if(!isRatingStyle(state.skillFormat))return '';
  const steps=ratingSteps(state.skillSteps);
  return `${ratingControls(steps,state.skillShowLevelLabel,key=>`data-skill-visual="${key}"`)}<div id="skill-rating-fields">${skillItems(state.skills).map(item=>`<label class="field">${esc(item)}<select data-skill-rating="${esc(item)}">${selectOptions([['','Not rated'],...Array.from({length:steps+1},(_,i)=>[String(i),`${i} / ${steps}`])],ratingValue(state.skillRatings?.[item])===null?'':String(Math.round(state.skillRatings[item]*steps)))}</select></label>`).join('')}</div>`;
}
function languageStyleEditor(section,index) {
  return `<div class="language-display-settings"><label class="field">Proficiency display<select data-section="${index}" data-section-key="visualStyle">${selectOptions(ratingStyles,section.visualStyle||'text')}</select></label>${isRatingStyle(section.visualStyle)?ratingControls(section.visualSteps,section.showLevelLabel,key=>`data-section="${index}" data-section-key="${key==='steps'?'visualSteps':'showLevelLabel'}"`):''}</div>`;
}
function languageRating(entry,section) {
  const label=proficiencyLabel(entry.proficiency);if(!label)return '';
  if(!isRatingStyle(section.visualStyle))return `<span class="proficiency">${esc(label)}</span>`;
  const level=proficiencyOptions.findIndex(([key])=>key===entry.proficiency)/6;
  return `<div class="proficiency-visual">${ratingMarkup(level,section.visualStyle,section.visualSteps)}${section.showLevelLabel!==false?`<span class="proficiency">${esc(label)}</span>`:''}</div>`;
}
function customSectionEditor(section,index) {
  const definition=sectionTypes[section.type]||sectionTypes.custom;
  const optionalKeys=definition.optional.map(([key])=>key),fieldKeys=[...definition.fields,...definition.optional].map(([key])=>key);
  const legacyFields=[['company','Previous subtitle',''],['date','Previous dates',''],['url','Previous link','','url']].filter(([key])=>!fieldKeys.includes(key)&&section.entries.some(entry=>entry[key]));
  const optional=[...definition.optional,...legacyFields];
  const formatting=section.type==='languages'?languageStyleEditor(section,index):`<label class="field">List bullet style<select data-section="${index}" data-section-key="bullet">${selectOptions(bulletStyles,section.bullet)}</select></label>`;
  return `<section class="content-section"><button class="accordion ${expanded===section.id?'open':''}" data-expand="${section.id}" aria-expanded="${expanded===section.id}"><span>${icon('grid',17)}<span data-section-heading="${index}">${esc(section.title)}</span></span>${icon('chevron',15)}</button>${expanded===section.id?`<div class="accordion-body"><p class="field-hint">${esc(definition.hint)}</p>${section.entries.map((entry,i)=>`<div class="entry custom-entry"><div class="entry-heading"><strong data-custom-heading="${index}-${i}">${esc(entry.title||`New ${definition.item}`)}</strong>${entryMoveControls('custom',i,section.entries.length,{sectionIndex:index})}<button class="text-button remove-entry" data-remove-custom="${index}" data-index="${i}" aria-label="Remove ${esc(entry.title||definition.item)}">Remove</button></div>${definition.fields.map(field=>sectionEntryField(field,entry,index,i)).join('')}${optional.length?`<details class="entry-options" ${[...optionalKeys,...legacyFields.map(([key])=>key)].some(key=>entry[key])?'open':''}><summary>${section.type==='languages'?'Add notes':'More details & links'} <span class="optional-label">(optional)</span></summary>${optional.map(field=>sectionEntryField(field,entry,index,i)).join('')}</details>`:''}${section.type!=='languages'?`<details class="entry-options"><summary>Entry layout</summary>${entryTextOptions(entry,'custom',i,index)}</details>`:''}</div>`).join('')}<button class="button add-entry" data-add-custom="${index}">${icon('plus',16)} Add ${esc(definition.item)}</button><details class="section-settings"><summary>Section settings</summary><label class="field">Section heading<input data-section="${index}" data-section-key="title" value="${esc(section.title)}"></label><label class="visibility"><input type="checkbox" data-section="${index}" data-section-key="visible" ${section.visible?'checked':''}> Show on resume</label><label class="visibility"><input type="checkbox" data-custom-section-icon="${index}" ${section.showIcon?'checked':''}> Show icons in this section</label>${formatting}${sectionPageBreakControl(section.id,state)}</details><div class="section-actions"><button class="text-button" data-go-setting="reorder">Reorder in Layout</button><button class="text-button remove-entry" data-delete-section="${index}">Remove section</button></div></div>`:''}</section>`;
}
function builtinContentSection(id,label) {
  const title=label||(id==='links'&&sectionTitle(id)===defaultSectionTitles[id]?'Links & social':sectionTitle(id));
  const settings=id==='personal'?'':`<details class="section-settings"><summary>Section settings</summary>${sectionHeadingEditor(id)}<label class="visibility"><input type="checkbox" data-visible="${id}" ${state.visible[id]?'checked':''}> Show on resume</label>${iconsToggle(id)}${sectionPageBreakControl(id,state)}</details>`;
  return `<section class="content-section"><button class="accordion ${expanded===id?'open':''}" data-expand="${id}" aria-expanded="${expanded===id}"><span>${icon(id==='personal'?'file':'grid',17)} <span data-built-in-label="${id}">${esc(title)}</span></span>${icon('chevron',15)}</button>${expanded===id?`<div class="accordion-body">${builtInContent(id)}${settings}</div>`:''}</section>`;
}
function contentPanel() {
  return `<div class="content-sections"><button class="button import-linkedin-button" type="button" data-open-linkedin>${icon('linkedin',16)} Import from LinkedIn</button>${builtinContentSection('personal','Personal details')}${orderedSections(state).map(section=>section.builtin?builtinContentSection(section.id):customSectionEditor(state.customSections[section.index],section.index)).join('')}<div class="add-section-panel"><label class="field">Add a section<select id="new-section-type">${Object.entries(sectionTypes).map(([type,definition])=>`<option value="${type}">${definition.title}</option>`).join('')}</select></label><p class="field-hint" id="section-type-help">${sectionTypes.projects.hint}</p><button class="button add-entry" id="add-section">${icon('plus',16)} Add section</button></div><button class="button import-button" id="import">${icon('file',16)} Open a saved resume</button></div>`;
}
function arrangeResumeMarkup(html,data=state) {
  const holder=document.createElement('div');holder.innerHTML=html;
  const sections=holder.querySelector('.resume-sections');if(!sections)return html;
  for(const section of sections.children){const space=data.sectionSpacingOverrides?.[section.dataset.sectionId];if(typeof space==='number'&&Number.isFinite(space))section.style.setProperty('--section-space-before',`${space}px`)}
  const positions=new Map(data.sectionOrder.map((id,index)=>[id,index]));
  [...sections.children].sort((a,b)=>(positions.get(a.dataset.sectionId)??999)-(positions.get(b.dataset.sectionId)??999)).forEach(section=>sections.append(section));
  return holder.innerHTML;
}
function reorderPanel() {
  const sections=orderedSections(state);
  const groups=state.columns===2?columnOptions:[['all','Section order']];
  return `<section class="control-section reorder-panel" id="section-order" tabindex="-1" aria-labelledby="reorder-heading"><div class="section-label"><h2 id="reorder-heading">Reorder sections</h2><button class="text-button muted" id="reset-section-order">Reset order</button></div><p class="field-hint">Drag the grip to move a section, or use the arrows. Your name and contact details stay at the top.</p>${state.columns===2?'<p class="field-hint">Sections across the top come first. Each column follows its own order.</p>':''}${groups.map(([column,label])=>{
    const items=sections.filter(section=>column==='all'||section.column===column);
    return `<div class="reorder-group" data-order-group="${column}">${state.columns===2?`<h3>${label}</h3>`:''}<ol class="reorder-list" data-order-list="${column}" aria-label="${label}">${items.map((section,index)=>`<li class="reorder-row ${section.visible?'':'section-hidden'}" data-order-row="${esc(section.id)}"><div class="reorder-row-main"><button class="drag-handle" data-drag-section="${esc(section.id)}" aria-label="Drag ${esc(section.title)} to reorder" title="Drag to reorder, or use the move buttons">${icon('grip',16)}</button><span class="reorder-title">${esc(section.title)}${section.visible?'':'<small>Hidden</small>'}</span><div class="reorder-buttons"><button data-reorder="${esc(section.id)}" data-direction="-1" aria-label="Move ${esc(section.title)} up" ${index===0?'disabled':''}>↑</button><button data-reorder="${esc(section.id)}" data-direction="1" aria-label="Move ${esc(section.title)} down" ${index===items.length-1?'disabled':''}>↓</button></div></div>${state.columns===2?`<label class="reorder-column">Placement<select data-section-column="${esc(section.id)}" aria-label="Column for ${esc(section.title)}">${selectOptions(columnOptions,section.column)}</select></label>`:''}</li>`).join('')}${items.length?'':'<li class="reorder-empty">Drop a section here, or change its placement.</li>'}</ol></div>`;
  }).join('')}<p class="reorder-announcement" id="reorder-announcement" role="status"></p></section>`;
}
function focusReorderRow(id,message) {
  const row=[...document.querySelectorAll('[data-order-row]')].find(row=>row.dataset.orderRow===id);
  row?.querySelector('[data-drag-section]')?.focus({preventScroll:true});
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
  bindSmoothReorder();
}
function resumeStyle(settings=state) {
  return `--paper-width:${settings.paper==='A4'?595:612}px;--resume-color:${settings.color};--resume-font:'${settings.font}';--resume-size:${settings.size}px;--resume-margin:${settings.margin}px;--resume-spacing:${settings.spacing};${editorLayoutStyle(settings)}--zoom:${zoom/100};width:${settings.paper==='A4'?595:612}px;min-height:${settings.paper==='A4'?842:792}px`;
}
function resumeHeader(templateId=state.template,data=state) {
  return `<div class="resume-header"><h1>${esc(data.name)}</h1><h2>${esc(data.role)}</h2><div class="contact">${[['email','mail'],['phone','phone'],['location','location'],['website','globe']].filter(([key])=>data[key].trim()).map(([key,name])=>{
    const value=data[key];
    const url=key==='email'?`mailto:${value.replace(/^mailto:/i,'')}`:key==='phone'?`tel:${value.replace(/[^+\d]/g,'')}`:key==='website'?value:'';
    return `<span class="contact-item">${linkedText(value,url,name,true,data.sectionIcons.personal)}</span>`;
  }).join('')}</div>${data.showPhoto&&(data.photo||templates.find(([id])=>id===templateId)?.[3]==='Photo')?`<div class="resume-photo">${data.photo?photoImage(data.photo,data.photoSettings):photoImage(`${appBasePath}sample-portrait.png`,defaultPhotoSettings,'Sample portrait')}</div>`:''}</div>`;
}
function exampleStyle(id,keep=keepCurrentStyle,base=state){return {...Object.fromEntries(['font','size','margin','spacing','columns','color','paper','layoutSettings','sectionSpacingOverrides'].map(key=>[key,base[key]])),...templateStyleSettings(id,base,keep),template:id}}
function fittedExample(id,keep=keepCurrentStyle,baseState=state) {
  const style=exampleStyle(id,keep,baseState);
  const key=`example-fit:${id}:${JSON.stringify(style)}:${galleryFontState(style.font)}`;
  if(exampleFitCache.has(key))return exampleFitCache.get(key);
  if(!careerExampleCache.has(id))careerExampleCache.set(id,templateExamplePack(id,exampleResume)||{variants:exampleVariants,extraPoints:exampleExtraPoints});
  const {variants,extraPoints}=careerExampleCache.get(id);
  let low=0,high=variants.length-1,best=0;
  while(low<=high){const middle=Math.floor((low+high)/2),candidate={...structuredClone(variants[middle]),...style};if(snapshotOfResume(candidate,true).pages===1){best=middle;low=middle+1}else high=middle-1}
  const base={...structuredClone(variants[best]),...style};
  function withPoints(count){const next=structuredClone(base);for(let index=0;index<count;index++){const job=next.experience[index%next.experience.length];job.detail+='\n'+extraPoints[index]}return next}
  low=0;high=extraPoints.length;let points=0;
  while(low<=high){const middle=Math.floor((low+high)/2);if(snapshotOfResume(withPoints(middle),true).pages===1){points=middle;low=middle+1}else high=middle-1}
  const result=normalizeResume(withPoints(points),initial);if(exampleFitCache.size>=128)exampleFitCache.delete(exampleFitCache.keys().next().value);exampleFitCache.set(key,result);return result;
}
function staticTemplateThumbnail(id,mode=templatePreviewMode){
  if(mode!=='example'||keepCurrentStyle)return '';
  const asset=getTemplatePreviewAsset(id,state.paper,appBasePath);
  if(!asset)return '';
  return `<div class="template-snapshot template-image-snapshot" data-snapshot-pages="${asset.pages}" data-paper-width="${state.paper==='A4'?595:612}" style="aspect-ratio:${asset.width} / ${asset.height}" aria-hidden="true"><img src="${esc(asset.src)}" width="${asset.width}" height="${asset.height}" alt="" loading="lazy" decoding="async" data-template-thumbnail="${esc(id)}"></div>`;
}
// Used by the optional asset generator. The explicit base contains no saved
// resume information or user styling, so generated assets are reproducible.
export async function renderTemplatePreviewAsset(id,paper='A4'){
  if(!templates.some(([key])=>key===id)||!['A4','Letter'].includes(paper))throw new Error('Unknown template or paper size.');
  const base={...initial,paper};
  const font=exampleStyle(id,false,base).font;
  await Promise.all([400,700].map(weight=>document.fonts.load(`${weight} 12px "${font}"`)));
  galleryFontPhases.delete(font);
  const data=fittedExample(id,false,base);
  const root=document.createElement('div');
  const pages=paginateResume({root,html:arrangeResumeMarkup(buildResumeMarkup(data),data),pageStyle:resumeStyle(data),template:id,columns:data.columns,paper,margin:data.margin,sectionColumns:data.sectionColumns,pageBreakBefore:data.pageBreakBefore});
  return {html:root.querySelector('.resume-page').outerHTML,pages,font,width:paper==='A4'?595:612,height:paper==='A4'?842:792};
}
function templateThumbnail(id,gallery=false) {
  const mode=gallery?templatePreviewMode:'example';
  return staticTemplateThumbnail(id,mode)||renderGalleryPreview(id,false,mode);
}
function freshResumeData(){return {...structuredClone(fittedExample(state.template,true)),title:nextResumeTitle(library.documents)}}
function previewContentControl(){
  return `<div class="gallery-preview-control"><span>Preview content</span><div class="segmented" role="group" aria-label="Template preview content"><button data-template-preview="example" class="${templatePreviewMode==='example'?'selected':''}" aria-pressed="${templatePreviewMode==='example'}">Example resume</button><button data-template-preview="mine" class="${templatePreviewMode==='mine'?'selected':''}" aria-pressed="${templatePreviewMode==='mine'}">Your information</button></div><label class="import-example-content"><input type="checkbox" id="import-template-content" ${importExampleContent?'checked':''}> Import this example’s content</label><small class="import-content-hint">Replaces this resume’s information when you apply. You can undo it.</small></div>`;
}
function templateCard(template, gallery=false, deferred=false) {
  const [id,name,description,category]=template;
  const selected=(gallery?pendingTemplate:state.template)===id;
  const preview=deferred?lazyTemplatePreview(id):templateThumbnail(id,gallery);
  return `<button class="template-card ${selected?'active':''}" ${gallery?'data-gallery-template':'data-template'}="${id}" aria-pressed="${selected}" aria-label="${esc(name)}: ${esc(description)}">${preview}<div class="template-info"><strong>${name}</strong><span class="template-selected-check" aria-hidden="true">${icon('check',17)}</span><small>${description}</small><span class="template-category">${category}</span></div></button>`;
}
function lazyTemplatePreview(id,inspection=false){
  const cached=cachedGalleryPreview(id,inspection);
  if(!inspection)return staticTemplateThumbnail(id)||cached||previewPlaceholder(id);
  if(cached)return cached;
  const thumbnail=staticTemplateThumbnail(id);
  // Keep an accurate image visible while the selected full-resolution preview
  // loads its font and is measured. Personalized previews never use sample data.
  return thumbnail?thumbnail.replace('<div ',`<div data-lazy-template="${esc(id)}" data-inspection="true" `):previewPlaceholder(id,true);
}
function previewPlaceholder(id,inspection=false){
  return `<div class="template-snapshot snapshot-placeholder" data-lazy-template="${esc(id)}" ${inspection?'data-inspection="true"':''} aria-hidden="true"><span>Preview loading…</span></div>`;
}

function currentTemplateCard(){
  const [id,name,description,category]=templates.find(([key])=>key===state.template);
  const key=`current-template:${library.activeId}:${documentRevision}:${state.paper}:${galleryFontState(state.font)}`;
  if(!snapshotCache.has(key))snapshotCache.set(key,snapshotOfResume(state));
  return `<button class="current-template" id="template-select"><div class="current-template-preview">${snapshotCache.get(key).html}</div><span><strong>${esc(name)}</strong><small>${esc(description)}</small><span class="template-tag">${esc(category)}</span></span>${icon('chevron',16)}</button>`;
}
function keepStyleControl() {
  return `<label class="keep-style"><input type="checkbox" data-keep-style ${keepCurrentStyle?'checked':''}><span>Keep my current style settings<small>Fonts, size, color, margins, spacing & columns</small></span></label>`;
}
function templatePanel() {
  return `<div class="template-browser-tools"><div class="section-label"><h2>Featured templates</h2><button class="text-button" data-open-gallery>View all</button></div><p class="current-template-name">Current: ${templates.find(([id])=>id===state.template)[1]}</p>${keepStyleControl()}</div><div class="template-list">${featuredTemplateIds.map(id=>templateCard(templates.find(([key])=>key===id))).join('')}</div><div class="template-browser-tools"><button class="button expand-gallery" id="expand-gallery">${icon('grid',17)} View all ${templates.length} templates</button><p>Browse Simple, Modern, Creative, Photo & Compact.</p></div>`;
}
function applyTemplate(id,includeContent=false) {
  const patch=includeContent?{...structuredClone(fittedExample(id)),title:state.title}:{template:id,...templateStyleSettings(id,state,keepCurrentStyle)};change(patch);render();
}
function galleryDialog() {
  return `<dialog id="template-gallery" aria-labelledby="gallery-title"><div class="gallery-header"><div><h2 id="gallery-title" tabindex="-1">Find your next look.</h2></div><button class="icon-button" id="close-gallery" aria-label="Close template gallery">${icon('close',22)}</button></div><div class="gallery-controls"><label class="gallery-search">${icon('search',18)}<input id="template-search" type="search" placeholder="Search templates or jobs" aria-label="Search templates"></label><button class="button subtle gallery-shuffle" id="random-resume">${icon('dice',16)} Random resume</button><div class="gallery-filters" aria-label="Template categories">${templateCategories.map(category=>`<button data-template-category="${category}" aria-pressed="${category==='All'}">${category}</button>`).join('')}</div></div><details class="gallery-options"><summary>Preview & style options <span id="gallery-options-status"></span></summary><div class="gallery-style-choice">${keepStyleControl()}<div class="gallery-preview-settings">${previewContentControl()}</div></div></details><p id="template-results" class="template-results" aria-live="polite"></p><div class="gallery-workspace"><div class="gallery-grid" id="gallery-grid"></div><aside class="gallery-inspector" aria-label="Selected template preview"><div class="gallery-inspector-heading"><button class="text-button inspection-back" id="gallery-back-to-templates">${icon('chevron',14)} Templates</button><h3 id="gallery-inspector-title"></h3></div><div class="gallery-inspection-scroll"><div id="gallery-inspector-preview"></div></div></aside></div><div class="gallery-footer"><p id="gallery-selection"></p><div><button class="button subtle" id="cancel-gallery">Cancel</button><button class="button primary" id="apply-gallery">Use layout</button></div></div></dialog>`;
}
const galleryFontReadiness=new Map();
const galleryFontPhases=new Map();
function galleryFontState(font){if(!galleryFontPhases.has(font))galleryFontPhases.set(font,[400,700].map(weight=>document.fonts.check(`${weight} 12px "${font}"`)?1:0).join(''));return galleryFontPhases.get(font)}
function invalidateFontMeasurements(font){
  galleryFontPhases.delete(font);
  for(const key of exampleFitCache.keys())if(key.includes(`"font":${JSON.stringify(font)}`))exampleFitCache.delete(key);
  for(const [key,value] of gallerySnapshotCache)if(value.font===font)gallerySnapshotCache.delete(key);
  for(const [key,value] of snapshotCache)if(value?.font===font||value?.html?.includes(`--resume-font: '${font}'`)||value?.html?.includes(`--resume-font:'${font}'`))snapshotCache.delete(key);
}
function prepareGalleryPreview(id){
  const font=({...state,...templateStyleSettings(id,state,keepCurrentStyle)}).font;
  if(!galleryFontReadiness.has(font)){
    const status={ready:false,loaded:false,fallbackUsed:false,promise:null};galleryFontReadiness.set(font,status);
    const loading=Promise.all([400,700].map(weight=>document.fonts.load(`${weight} 12px "${font}"`).catch(()=>[]))).then(()=>{galleryFontPhases.delete(font);status.loaded=galleryFontState(font)==='11'});
    status.promise=Promise.race([loading,new Promise(resolve=>setTimeout(resolve,600))]).then(()=>{if(!status.loaded)invalidateFontMeasurements(font);status.ready=true;status.fallbackUsed=!status.loaded});
  }
  return galleryFontReadiness.get(font).promise;
}
function galleryRenderKey(id,mode=templatePreviewMode){
  const style=exampleStyle(id);
  return `gallery-render:${id}:${mode}:${mode==='example'?JSON.stringify(style):`${documentRevision}:${library.activeId}:${keepCurrentStyle}`}:${galleryFontState(style.font)}`;
}
function cachedGalleryPreview(id,inspection=false,mode=templatePreviewMode){
  const value=gallerySnapshotCache.get(galleryRenderKey(id,mode));
  return value?(inspection?value.inspectionHtml:value.html):'';
}
function renderGalleryPreview(id,inspection=false,mode=templatePreviewMode){
  const key=galleryRenderKey(id,mode);
  if(!gallerySnapshotCache.has(key)){
    const data=mode==='example'?fittedExample(id):{...state,...templateStyleSettings(id,state,keepCurrentStyle),template:id};
    const source=document.createElement('div');
    const pages=paginateResume({root:source,html:arrangeResumeMarkup(buildResumeMarkup(data),data),pageStyle:resumeStyle(data),template:id,columns:data.columns,paper:data.paper,margin:data.margin,sectionColumns:data.sectionColumns,pageBreakBefore:data.pageBreakBefore});
    const sheets=[...source.querySelectorAll('.resume-page')].map(page=>`<div class="template-snapshot" data-snapshot-pages="${pages}" data-paper-width="${data.paper==='A4'?595:612}" style="aspect-ratio:${data.paper==='A4'?'595 / 842':'612 / 792'}" aria-hidden="true" inert>${page.outerHTML}</div>`);
    if(gallerySnapshotCache.size>=128)gallerySnapshotCache.delete(gallerySnapshotCache.keys().next().value);
    gallerySnapshotCache.set(key,{html:sheets[0],inspectionHtml:sheets.join(''),pages,font:data.font});
  }
  return cachedGalleryPreview(id,inspection,mode);
}
const galleryPreviews=createGalleryPreviewQueue({prepare:prepareGalleryPreview,render:renderGalleryPreview,cached:cachedGalleryPreview,onReady:observeSnapshots});
function updateGallery(selectionOnly=false) {
  const dialog=document.getElementById('template-gallery'),grid=document.getElementById('gallery-grid');
  if(!dialog||!grid)return;
  const scrollTop=grid.scrollTop;
  const matches=filterTemplates(galleryQuery,galleryCategory);
  if(!selectionOnly){
    grid.innerHTML=matches.length?matches.map(template=>templateCard(template,true,true)).join(''):'<div class="gallery-empty"><h3>No templates found</h3><p>Try another job, template name, or category.</p><button class="button subtle" id="clear-template-filters">Clear filters</button></div>';
    grid.scrollTop=scrollTop;
  }
  grid.querySelectorAll('[data-gallery-template]').forEach(card=>{const selected=card.dataset.galleryTemplate===pendingTemplate;card.classList.toggle('active',selected);card.setAttribute('aria-pressed',selected)});
  document.getElementById('template-results').textContent=`${matches.length} of ${templates.length} templates`;
  const selected=templates.find(([id])=>id===pendingTemplate);
  const selectedStyle={...state,...templateStyleSettings(pendingTemplate,state,keepCurrentStyle)};
  document.getElementById('gallery-selection').innerHTML=`<strong>${esc(selected[1])}</strong><span>${esc(selectedStyle.font)}, ${selectedStyle.size} pt, ${selectedStyle.columns===1?'one column':'two columns'}.</span>`;
  const inspectionHeading=document.getElementById('gallery-inspector-title');inspectionHeading.textContent=selected[1];inspectionHeading.tabIndex=-1;
  document.getElementById('gallery-inspector-preview').innerHTML=lazyTemplatePreview(pendingTemplate,true);
  document.getElementById('gallery-options-status').textContent=importExampleContent?'Imports sample content':keepCurrentStyle?'Keeps your styling':'';
  document.getElementById('apply-gallery').textContent=importExampleContent?'Use layout & sample':'Use layout';
  document.querySelectorAll('[data-template-category]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.templateCategory===galleryCategory));
  document.getElementById('random-resume').disabled=!matches.length;
  observeSnapshots();
  if(dialog.open)galleryPreviews.mount(dialog,grid,document.querySelector('.gallery-inspector'));
}
function openGallery() {
  pendingTemplate=state.template;galleryQuery='';galleryCategory='All';importExampleContent=false;
  const dialog=document.getElementById('template-gallery');
  document.getElementById('import-template-content').checked=false;document.getElementById('template-search').value='';
  dialog.classList.remove('show-template-inspection');
  dialog.showModal();updateGallery();
  if(isCompactInterface())document.getElementById('gallery-title').focus({preventScroll:true});else document.getElementById('template-search').focus();scheduleTourPosition();
}
const snapshotObserver=new ResizeObserver(entries=>{
  for(const entry of entries)entry.target.style.setProperty('--snapshot-scale',entry.contentRect.width/(Number(entry.target.dataset.paperWidth)||(state.paper==='A4'?595:612)));
});
function observeSnapshots(root=document) {
  if(root===document)snapshotObserver.disconnect();
  root.querySelectorAll('.template-snapshot').forEach(snapshot=>snapshotObserver.observe(snapshot));
}
function bindGallery() {
  galleryPreviews.cancel();
  observeSnapshots();
  const warmFonts=()=>{
    for(const [id] of templates.slice(0,8)){
      const asset=templatePreviewMode==='example'&&!keepCurrentStyle&&getTemplatePreviewAsset(id,state.paper,appBasePath);
      if(asset){const image=new Image();image.decoding='async';image.src=asset.src}else prepareGalleryPreview(id);
    }
    prepareGalleryPreview(state.template);
  };
  document.querySelectorAll('[data-open-gallery],#expand-gallery,#browse,#template-select,[data-tab="templates"]').forEach(button=>{
    button.addEventListener('pointerenter',warmFonts,{once:true});
    button.addEventListener('focus',warmFonts,{once:true});
  });
  document.querySelectorAll('[data-template-preview]').forEach(button=>button.onclick=()=>{templatePreviewMode=button.dataset.templatePreview;if(templatePreviewMode==='mine'){importExampleContent=false;document.getElementById('import-template-content').checked=false}document.querySelectorAll('[data-template-preview]').forEach(choice=>{choice.classList.toggle('selected',choice.dataset.templatePreview===templatePreviewMode);choice.setAttribute('aria-pressed',choice.dataset.templatePreview===templatePreviewMode)});updateGallery()});
  document.getElementById('import-template-content').onchange=event=>{importExampleContent=event.target.checked;if(importExampleContent){templatePreviewMode='example';document.querySelectorAll('[data-template-preview]').forEach(button=>{button.classList.toggle('selected',button.dataset.templatePreview==='example');button.setAttribute('aria-pressed',button.dataset.templatePreview==='example')})}updateGallery()};
  document.querySelectorAll('[data-open-gallery]').forEach(button=>button.onclick=openGallery);
  document.querySelectorAll('[data-keep-style]').forEach(checkbox=>checkbox.onchange=()=>{
    keepCurrentStyle=checkbox.checked;localStorage.setItem('fowlcv-keep-style',String(keepCurrentStyle));
    document.querySelectorAll('[data-keep-style]').forEach(input=>input.checked=keepCurrentStyle);
    if(document.getElementById('template-gallery').open)updateGallery();
    document.querySelectorAll('[data-template]').forEach(card=>{
      card.querySelector('.template-snapshot').outerHTML=templateThumbnail(card.dataset.template);
      observeSnapshots();
    });
  });
  const dialog=document.getElementById('template-gallery');
  document.getElementById('expand-gallery')?.addEventListener('click',openGallery);
  document.getElementById('close-gallery').onclick=()=>dialog.close();
  document.getElementById('cancel-gallery').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{galleryPreviews.cancel();if(tourStep===0)showTourStep(1);else scheduleTourPosition()});
  dialog.addEventListener('toggle',scheduleTourPosition);
  const resetGalleryView=()=>{dialog.classList.remove('show-template-inspection');document.getElementById('gallery-grid').scrollTop=0;updateGallery()};
  document.getElementById('template-search').oninput=event=>{galleryQuery=event.target.value;resetGalleryView()};
  document.querySelectorAll('[data-template-category]').forEach(button=>button.onclick=()=>{galleryCategory=button.dataset.templateCategory;resetGalleryView()});
  document.getElementById('gallery-grid').onclick=event=>{
    const card=event.target.closest('[data-gallery-template]');
    if(card){pendingTemplate=card.dataset.galleryTemplate;if(isCompactInterface())dialog.classList.add('show-template-inspection');updateGallery(true);if(isCompactInterface())document.getElementById('gallery-inspector-title').focus({preventScroll:true});else card.focus({preventScroll:true})}
    if(event.target.closest('#clear-template-filters')){galleryQuery='';galleryCategory='All';document.getElementById('template-search').value='';resetGalleryView();if(!isCompactInterface())document.getElementById('template-search').focus()}
  };
  document.getElementById('random-resume').onclick=()=>{
    const matches=filterTemplates(galleryQuery,galleryCategory);if(!matches.length)return;
    const choices=matches.filter(([id])=>id!==pendingTemplate),pool=choices.length?choices:matches;
    pendingTemplate=pool[Math.floor(Math.random()*pool.length)][0];
    if(isCompactInterface())dialog.classList.add('show-template-inspection');
    updateGallery(true);if(isCompactInterface())document.getElementById('gallery-inspector-title').focus({preventScroll:true});else document.querySelector(`[data-gallery-template="${pendingTemplate}"]`)?.scrollIntoView({block:'nearest'});toast('A new look to consider. Apply it when you’re ready.');
  };
  document.getElementById('gallery-back-to-templates').onclick=()=>{dialog.classList.remove('show-template-inspection');galleryPreviews.mount(dialog,document.getElementById('gallery-grid'),document.querySelector('.gallery-inspector'));const card=document.querySelector(`[data-gallery-template="${pendingTemplate}"]`);card?.scrollIntoView({block:'nearest'});card?.focus({preventScroll:true})};
  document.getElementById('apply-gallery').onclick=()=>{const id=pendingTemplate;dialog.close();applyTemplate(id,importExampleContent);document.querySelector(`[data-template="${id}"]`)?.focus({preventScroll:true});toast(`${templates.find(([key])=>key===id)[1]} applied.`)};
}
function linkedText(label,url,iconName,showIcon=true,enabled=state.sectionIcons.links,iconUrl='') {
  const href=safeUrl(url),imageUrl=safeIconUrl(iconUrl);
  const graphic=showIcon&&enabled?(imageUrl?`<img class="social-custom-icon" src="${esc(imageUrl)}" alt="" referrerpolicy="no-referrer" data-icon-fallback="${esc(iconName)}">`:icon(iconName,11)):'';
  const content=`${graphic}<span>${esc(label)}</span>`;
  return href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${content}</a>`:`<span class="plain-link">${content}</span>`;
}
function renderSkills(data=state) {
  const items = skillItems(data.skills);
  if (isRatingStyle(data.skillFormat)) return `<div class="rated-skills">${items.map(item=>{const value=ratingValue(data.skillRatings?.[item]);return `<div class="rated-skill"><span>${formatInline(item)}</span>${value===null?'':`<div class="proficiency-visual">${ratingMarkup(value,data.skillFormat,data.skillSteps)}${data.skillShowLevelLabel!==false?`<span class="proficiency">${Math.round(value*ratingSteps(data.skillSteps))} / ${ratingSteps(data.skillSteps)}</span>`:''}</div>`}</div>`}).join('')}</div>`;
  if (data.skillFormat === 'bullets') return `<ul class="skills-points bullet-${data.skillBullet}">${items.map(item=>`<li>${formatInline(item)}</li>`).join('')}</ul>`;
  if (data.skillFormat === 'inline') return `<p class="skills-inline">${items.map(item=>formatInline(item)).join(', ')}</p>`;
  return `<div class="skill-list">${items.map(item=>`<span>${formatInline(item)}</span>`).join('')}</div>`;
}
function renderLinks(data=state) {
  return `<div class="social-links">${data.profiles.filter(profile=>profile.label.trim()||profile.url.trim()).map(profile=>linkedText(profile.label||profile.url,profile.platform==='mail'&&!/^[a-z]+:/i.test(profile.url)?`mailto:${profile.url}`:profile.url,profile.platform,profile.showIcon,true,profile.iconUrl)).join('')}</div>`;
}
function renderCustomSections(data=state) {
  return data.customSections.filter(section=>section.visible).map(section=>`<section data-section-id="${esc(section.id)}" class="resume-section custom-section ${section.type==='languages'?'languages-section':''}"><h3>${section.showIcon?icon(({languages:'globe',projects:'grid',certifications:'badge',volunteering:'briefcase',publications:'file',awards:'badge'})[section.type]||'file',11):''}${esc(section.title)}</h3>${section.entries.map(entry=>`<div class="resume-entry ${section.type==='languages'?'language-entry':''}" data-keep-together="${entry.keepTogether!==false}"><div class="entry-top"><h4>${esc(entry.title)}</h4>${section.type==='languages'?languageRating(entry,section):`<span>${esc(formatDateRange(entry,data))}</span>`}</div>${entry.company?`<div class="company">${esc(entry.company)}</div>`:''}${entry.authors?`<p class="entry-metadata">${esc(entry.authors)}</p>`:''}${entry.credentialId?`<p class="entry-metadata">Credential ID: ${esc(entry.credentialId)}</p>`:''}${entry.url?`<div class="project-link">${linkedText(entry.url,entry.url,'link',true,section.showIcon)}</div>`:''}<div class="entry-paragraphs formatted-copy" style="--text-list-indent:${listIndent(entry.detailIndent)}px">${formattedText(entry.detail,{bullets:section.format==='bullets'&&section.type!=='languages',bullet:section.bullet,format:entry.detailFormat})}</div></div>`).join('')}</section>`).join('');
}
function buildResumeMarkup(data=state) {
  return `${resumeHeader(data.template,data)}<div class="resume-sections">${data.visible.summary?`<section data-section-id="summary" class="resume-section summary">${sectionHeading('summary',data)}<div class="formatted-copy" style="--text-list-indent:${listIndent(data.summaryIndent)}px">${formattedText(data.summary,{format:data.summaryFormat})}</div></section>`:''}${['experience','education'].map(type=>data.visible[type]?`<section data-section-id="${type}" class="resume-section ${type}">${sectionHeading(type,data)}${data[type].map(e=>`<div class="resume-entry" data-keep-together="${e.keepTogether!==false}"><div class="entry-top"><h4>${esc(e.title)}</h4><span>${esc(formatDateRange(e,data))}</span></div><div class="company">${esc(e.company)}</div><div class="formatted-copy" style="--text-list-indent:${listIndent(e.detailIndent)}px">${formattedText(e.detail,{bullets:type==='experience',format:e.detailFormat})}</div></div>`).join('')}</section>`:'').join('')}${data.visible.skills?`<section data-section-id="skills" class="resume-section skills">${sectionHeading('skills',data)}${renderSkills(data)}</section>`:''}${data.visible.links?`<section data-section-id="links" class="resume-section links">${sectionHeading('links',data)}${renderLinks(data)}</section>`:''}${renderCustomSections(data)}</div>`;
}
function renderPreview() {
  const root=document.querySelector('#resume');
  if(!root)return;
  root.className=`resume-document ${state.template} ${state.columns===2?'two-columns':''} ${state.showIcons?'with-icons':''}`;
  root.style.cssText=resumeStyle();
  const markup=buildResumeMarkup(state);
  const pages=paginateResume({root,html:arrangeResumeMarkup(markup),sectionColumns:state.sectionColumns,pageBreakBefore:state.pageBreakBefore,pageStyle:resumeStyle(),template:state.template,columns:state.columns,paper:state.paper,margin:state.margin});
  patchAppShell({pageCount:pages,paper:state.paper,zoom,zoomMode,canUndo:Boolean(history.length),canRedo:Boolean(future.length)});
  root.querySelectorAll('[data-icon-fallback]').forEach(image=>image.onerror=()=>{const holder=document.createElement('span');holder.innerHTML=icon(image.dataset.iconFallback,11);image.replaceWith(holder.firstChild)});
  bindPreviewSectionEditing(root);
  updatePrintStyle();
  requestAnimationFrame(updateFitZoom);
}
function openPreviewContent(id){
  if(id!=='personal'&&!defaultSectionOrder.includes(id)&&!state.customSections.some(section=>section.id===id))return;
  tab='content';expanded=id;mobilePreviewExpanded=false;
  render();
  const heading=[...document.querySelectorAll('[data-expand]')].find(button=>button.dataset.expand===id);
  const editor=heading?.closest('.editor');
  if(editor){const inset=editor.querySelector('.settings-search-wrap')?.getBoundingClientRect().height||0;editor.scrollTop+=heading.getBoundingClientRect().top-editor.getBoundingClientRect().top-inset-8;heading.focus({preventScroll:true})}
}
function bindPreviewSectionEditing(root){
  root.querySelectorAll('[data-section-id],.resume-header').forEach(section=>{
    section.classList.add('preview-editable-section');section.tabIndex=0;
    section.setAttribute('aria-label',`Open ${section.querySelector('h3')?.textContent||'personal details'} in the content editor`);
    section.onkeydown=event=>{if(event.target===section&&['Enter',' '].includes(event.key)){event.preventDefault();openPreviewContent(section.dataset.sectionId||'personal')}};
  });
  root.onclick=event=>{
    if(event.target.closest('a,button,input,select,textarea')||window.getSelection()?.toString())return;
    const section=event.target.closest('[data-section-id],.resume-header');
    if(section)openPreviewContent(section.dataset.sectionId||'personal');
  };
}
async function exportCurrentResume(){
  if(tab==='resumes')openResume(library.activeId);
  await document.fonts.ready;renderPreview();document.title=state.title;updatePrintStyle();window.print();
}
function updatePrintStyle(){
  let sheet=document.getElementById('print-page');if(!sheet){sheet=document.createElement('style');sheet.id='print-page';document.head.append(sheet)}
  sheet.textContent=`@page {size:${state.paper==='A4'?'A4':'letter'};margin:${state.margin}pt}`;
}
function toast(message){const t=document.querySelector('#toast');t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3500)}
function bind(){bindFontPicker();bindLinkedInImport({onImport:createLinkedInResume});bindTextFormatting(document,changeTextIndent);bindEntryControls();bindEditorLayoutControls(document,state,next=>change('layoutSettings',next),render);bindChickenInteractions();bindResumeTabs();bindNavigation();bindReorder();bindPreviewZoom();bindIconControls();document.querySelectorAll('[data-date-format]').forEach(select=>select.onchange=()=>{change('dateFormat',select.value);render()});bindExtendedControls();bindGallery();bindDateEditors();bindPhoto();bindSectionTitles();document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{if(['resumes','information'].includes(b.dataset.tab))saveCurrentView();tab=b.dataset.tab;mobilePreviewExpanded=false;if(!['resumes','information'].includes(tab)&&!library.openIds.includes(library.activeId)){library.openIds.push(library.activeId);persistLibraryStatus()}render()});document.querySelectorAll('[data-design]').forEach(b=>b.onclick=()=>{design=b.dataset.design;render()});document.querySelectorAll('[data-paper]').forEach(b=>b.onclick=()=>{change('paper',b.dataset.paper);render()});document.querySelectorAll('[data-columns]').forEach(b=>b.onclick=()=>{change('columns',+b.dataset.columns);render()});document.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{change('color',b.dataset.color);render()});document.querySelectorAll('[data-template]').forEach(b=>b.onclick=()=>applyTemplate(b.dataset.template));document.querySelectorAll('[data-range]').forEach(el=>el.oninput=()=>{change(el.dataset.range,+el.value);document.querySelector(`#${el.id}-value`).innerHTML=`${el.value} <span>${el.dataset.unit}</span>`;if(el.id==='size')document.querySelector('.font-sample').style.fontSize=`${Number(el.value)*2.8}px`});document.querySelectorAll('[data-field]').forEach(el=>el.oninput=()=>{change({[el.dataset.field]:el.value,...(['summary','skills'].includes(el.dataset.field)?{[`${el.dataset.field}Format`]:el.dataset.formatMode||'legacy'}:{})});if(el.dataset.field==='skills'&&isRatingStyle(state.skillFormat)){const holder=document.createElement('div');holder.innerHTML=skillRatingEditor();document.getElementById('skill-rating-fields').innerHTML=holder.querySelector('#skill-rating-fields').innerHTML;bindSkillRatingInputs()}});document.querySelectorAll('[data-expand]').forEach(b=>b.onclick=()=>toggleContentSection(b));document.querySelectorAll('[data-visible]').forEach(el=>el.onchange=()=>change('visible',{...state.visible,[el.dataset.visible]:el.checked}));document.querySelectorAll('[data-entry]').forEach(el=>el.oninput=()=>{const entries=structuredClone(state[el.dataset.entry]);entries[+el.dataset.index][el.dataset.key]=el.value;if(el.dataset.key==='detail')entries[+el.dataset.index].detailFormat=el.dataset.formatMode||'legacy';change(el.dataset.entry,entries)});document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{change(b.dataset.add,[...state[b.dataset.add],blankEntry()]);render()});document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{change(b.dataset.remove,state[b.dataset.remove].filter((_,i)=>i!==+b.dataset.index));render()});const on=(id,event,fn)=>{const el=document.getElementById(id);if(el)el[event]=fn};on('browse','onclick',openGallery);on('template-select','onclick',openGallery);on('reset-size','onclick',()=>{change('size',initial.size);render()});on('reset-spacing','onclick',()=>{change('margin',38);change('spacing',1.55);render()});on('font-select','onchange',e=>{change('font',e.target.value);render()});on('custom-color','oninput',e=>change('color',e.target.value));on('document-title','oninput',e=>change('title',e.target.value));on('zoom-in','onclick',()=>adjustResumeZoom(5));on('zoom-out','onclick',()=>adjustResumeZoom(-5));on('paper-toggle','onclick',()=>{change('paper',state.paper==='A4'?'Letter':'A4');render()});on('undo','onclick',()=>{if(history.length){future.push(JSON.stringify(state));state=JSON.parse(history.pop());save();render()}});on('redo','onclick',()=>{if(future.length){history.push(JSON.stringify(state));state=JSON.parse(future.pop());save();render()}});on('export','onclick',exportCurrentResume);on('save-file','onclick',downloadEditableResume);on('import','onclick',()=>document.getElementById('import-input').click());on('import-input','onchange',event=>restoreResumeFile(event.target.files?.[0]));on('help','onclick',openHelp)}
function toggleContentSection(button){
  const id=button.dataset.expand,top=button.getBoundingClientRect().top;
  expanded=expanded===id?'':id;
  render();
  const replacement=[...document.querySelectorAll('[data-expand]')].find(item=>item.dataset.expand===id);
  const editor=replacement?.closest('.editor');
  if(editor)editor.scrollTop+=replacement.getBoundingClientRect().top-top;
  replacement?.focus({preventScroll:true});
}
function bindEntryControls(){
  document.querySelectorAll('[data-move-entry]').forEach(button=>button.onclick=()=>{
    const owner=button.dataset.moveEntry,index=Number(button.dataset.entryIndex),direction=Number(button.dataset.direction);
    if(owner==='custom')updateSection(Number(button.dataset.entrySection),section=>{section.entries=moveEntry(section.entries,index,direction)});
    else change(owner,moveEntry(state[owner],index,direction));
    render();
  });
  document.querySelectorAll('[data-keep-entry]').forEach(input=>input.onchange=()=>{
    const owner=input.dataset.keepEntry,index=Number(input.dataset.entryIndex);
    if(owner==='custom')updateSection(Number(input.dataset.entrySection),section=>{section.entries[index].keepTogether=input.checked});
    else{const entries=structuredClone(state[owner]);entries[index].keepTogether=input.checked;change(owner,entries)}
  });
  document.querySelectorAll('[data-section-spacing]').forEach(input=>input.onchange=()=>{const spaces={...state.sectionSpacingOverrides};if(input.value==='')delete spaces[input.dataset.sectionSpacing];else spaces[input.dataset.sectionSpacing]=Math.min(60,Math.max(0,Number(input.value)));change('sectionSpacingOverrides',spaces)});
  document.querySelectorAll('[data-section-page-break]').forEach(input=>input.onchange=()=>{const breaks=new Set(state.pageBreakBefore||[]);if(input.checked)breaks.add(input.dataset.sectionPageBreak);else breaks.delete(input.dataset.sectionPageBreak);change('pageBreakBefore',[...breaks])});
}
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
function bindChickenInteractions() {
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const hop=svg=>{
    if(reduced.matches)return;
    svg.getAnimations().forEach(animation=>animation.cancel());
    svg.animate([{transform:'translateY(0) rotate(0)'},{transform:'translateY(1px) rotate(-9deg)',offset:.18},{transform:'translateY(-8px) rotate(8deg)',offset:.46},{transform:'translateY(0) rotate(-4deg)',offset:.76},{transform:'translateY(0) rotate(0)'}],{duration:620,easing:'ease-in-out'});
    const wing=svg.querySelector('[data-chicken-wing]');
    wing?.animate([{transform:'rotate(0)'},{transform:'rotate(-7deg)'},{transform:'rotate(5deg)'},{transform:'rotate(0)'}],{duration:310,iterations:2,easing:'ease-in-out'});
  };
  bindInformationCompanion();
  document.querySelectorAll('[data-chicken-button]').forEach(button=>button.onclick=()=>hop(button.querySelector('[data-chicken-icon]')));
  const brand=document.querySelector('.brand');if(brand)brand.onclick=event=>{if(event.target.closest('[data-chicken-icon]')||event.detail===0){event.preventDefault();hop(brand.querySelector('[data-chicken-icon]'))}};
  document.querySelectorAll('#save-file,#export-library').forEach(button=>{if(button.dataset.hopBound)return;button.dataset.hopBound='true';button.addEventListener('click',()=>{
    const bird=document.querySelector('.brand [data-chicken-icon]');if(bird)hop(bird);
  })});
}
let tourCelebrated=false;
function celebrateTourCompletion(){
  if(tourCelebrated)return;tourCelebrated=true;
  const brand=document.querySelector('.brand');if(!brand)return;
  graduateChicken(brand.querySelector('[data-chicken-icon]'));
  toast('Ready for your next chapter.');
}
function changeTextIndent(input,value){
  if(input.dataset.field==='summary')change('summaryIndent',value);
  else if(input.dataset.entry){const entries=structuredClone(state[input.dataset.entry]);entries[Number(input.dataset.index)].detailIndent=value;change(input.dataset.entry,entries)}
  else if(input.dataset.customEntry!==undefined)updateSection(Number(input.dataset.customEntry),section=>{section.entries[Number(input.dataset.index)].detailIndent=value});
}
function bindSkillRatingInputs() {
  document.querySelectorAll('[data-skill-rating]').forEach(el=>el.onchange=()=>{const ratings={...state.skillRatings};if(el.value==='')delete ratings[el.dataset.skillRating];else ratings[el.dataset.skillRating]=Number(el.value)/ratingSteps(state.skillSteps);change('skillRatings',ratings)});
}
function bindExtendedControls() {
  bindSkillRatingInputs();
  document.querySelectorAll('[data-skill-visual]').forEach(el=>el.onchange=()=>{change(el.dataset.skillVisual==='steps'?'skillSteps':'skillShowLevelLabel',el.type==='checkbox'?el.checked:Number(el.value));render()});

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
      if(['format','visualStyle','visualSteps','showLevelLabel'].includes(el.dataset.sectionKey)) render();
      if(el.dataset.sectionKey==='title') document.querySelector(`[data-section-heading="${el.dataset.section}"]`).textContent=el.value;
    };
    if(el.tagName==='SELECT'||el.type==='checkbox') el.onchange=update; else el.oninput=update;
  });
  document.querySelectorAll('[data-custom-entry]').forEach(el=>{
    const update=()=>{
      updateSection(el.dataset.customEntry,section=>{section.entries[Number(el.dataset.index)][el.dataset.key]=el.value;if(el.dataset.key==='detail')section.entries[Number(el.dataset.index)].detailFormat=el.dataset.formatMode||'legacy'});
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
    const draftKey=dateDraftKey(owner,index,sectionIndex);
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
          const next=convertDatePrecision(dateDrafts.get(draftKey)?.entry||getEntry(),input.value),error=dateRangeError(next);
          if(error){dateDrafts.set(draftKey,{entry:next,error});render();return}
          dateDrafts.delete(draftKey);commit(next);render();return;
        }
        const previous=dateDrafts.get(draftKey)?.entry||getEntry(),precision=editor.querySelector('[data-date-key="datePrecision"]').value;
        const entry={...previous,date:'',datePrecision:precision,startDate:dateInputValue(editor.querySelector('[data-date-key="startDate"]').value,previous.startDate,precision),endDate:dateInputValue(editor.querySelector('[data-date-key="endDate"]').value,previous.endDate,precision),current:editor.querySelector('[data-date-key="current"]').checked};
        editor.querySelector('[data-date-key="endDate"]').disabled=entry.current;
        const invalidDate=[entry.startDate,entry.endDate].some(value=>value&&!/^\d{4}(-(0[1-9]|1[0-2]))?$/.test(value))||[...editor.querySelectorAll('input[data-date-key]')].some(field=>!field.disabled&&(field.validity.badInput||field.validity.rangeUnderflow||field.validity.rangeOverflow));
        const error=invalidDate?'Enter a complete year or month and year.':dateRangeError(entry);
        showError(error);if(error)dateDrafts.set(draftKey,{entry,error});else{dateDrafts.delete(draftKey);commit(entry)}
        updateResumeSaveStatus();
      };
      if(input.type==='checkbox'||input.tagName==='SELECT')input.onchange=update;else input.oninput=update;
    });
    showError(dateDrafts.get(draftKey)?.error||dateRangeError(getEntry()));
  });
  updateResumeSaveStatus();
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
  const box=document.querySelector('.settings-search-box').getBoundingClientRect(),popup=document.getElementById('settings-results');popup.style.left=`${Math.min(box.left,window.innerWidth-320)}px`;popup.style.top=`${box.bottom+7}px`;popup.style.width=`${Math.min(Math.max(box.width,300),window.innerWidth-24)}px`;
  document.getElementById('settings-options').innerHTML=searchMatches.map((item,index)=>`<li role="presentation"><button id="settings-option-${index}" role="option" tabindex="-1" aria-selected="${index===searchSelection}" data-setting-result="${esc(item.id)}"><span>${esc(item.label)}</span><small>${esc(item.path)}</small><p>${esc(item.description)}</p></button></li>`).join('');
  if(searchSelection>=0&&searchMatches[searchSelection]){input.setAttribute('aria-activedescendant',`settings-option-${searchSelection}`);document.getElementById(`settings-option-${searchSelection}`).scrollIntoView({block:'nearest'})}else input.removeAttribute('aria-activedescendant');
}
function goToSetting(id,options={}) {
  const found=settingDestinations().find(item=>item.id===id);if(!found)return;const destination={...found,...(options.target?{target:options.target}:{})};
  document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());closeSettingsSearch();
  if(destination.action==='help'){openHelp();return}
  if(destination.action==='linkedin'){openLinkedInImport();return}
  if(destination.action==='templates'){openGallery();return}
  if(destination.action==='library'){openResumeLibrary();return}
  if(destination.action==='new-resume'){createResumeTab(freshResumeData());return}
  if(destination.tab)tab=destination.tab;if(!['resumes','information'].includes(tab)&&!library.openIds.includes(library.activeId))library.openIds.push(library.activeId);if(destination.design)design=destination.design;
  if(destination.expanded!==undefined)expanded=destination.expanded;
  mobilePreviewExpanded=isCompactInterface()&&destination.id==='pages';
  render();
  requestAnimationFrame(()=>{
    if(destination.sectionType){const select=document.getElementById('new-section-type');select.value=destination.sectionType;select.dispatchEvent(new Event('change'))}
    let target=document.querySelector(destination.target)||document.querySelector(destination.fallback||'.editor-heading');if(target?.matches('textarea[hidden]'))target=target.closest('.formatted-input')?.querySelector('.rich-text-input')||target;
    if(!target)return;
    for(let ancestor=target.parentElement;ancestor;ancestor=ancestor.parentElement)if(ancestor.tagName==='DETAILS')ancestor.open=true;
    const focusable=target.matches('input,button,select,textarea,[tabindex],[contenteditable]')?target:target.querySelector('input,button,select,textarea');
    if(options.focus!==false){if(focusable)focusable.focus({preventScroll:true});else{target.tabIndex=-1;target.focus({preventScroll:true})}}
    target.scrollIntoView({block:'nearest',behavior:options.smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'auto'});
    const highlight=target.closest('.range-control,.control-section,.photo-controls,.field,.global-icon-controls')||target;
    if(options.highlight!==false){highlight.classList.add('setting-highlight');setTimeout(()=>highlight.classList.remove('setting-highlight'),1600)}
  });
}
function openHelp(){startTour()}
function bindNavigation() {
  const input=document.getElementById('settings-search');if(!input)return;searchSelection=-1;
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

}
function applyPreviewZoom() {
  document.getElementById('resume')?.style.setProperty('--zoom',zoom/100);
  patchAppShell({zoom,zoomMode});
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
function setMobilePreview(show){
  const previous=capturePreviewScroll();mobilePreviewExpanded=Boolean(show);
  const workspace=document.getElementById('resume-workspace');if(!workspace)return;
  patchAppShell({mobilePreviewExpanded});
  requestAnimationFrame(()=>{updateFitZoom();restorePreviewScroll(previous)});
}
function bindPreviewZoom() {
  previewResizeObserver.disconnect();const stage=document.querySelector('.paper-stage');if(!stage)return;previewResizeObserver.observe(stage);
  document.getElementById('toggle-mobile-preview').onclick=()=>setMobilePreview(!mobilePreviewExpanded);
  document.getElementById('mobile-preview-action')?.addEventListener('click',()=>setMobilePreview(true));
  const preview=document.querySelector('.preview-area');
  preview.onpointerdown=event=>{if(!event.target.closest('a,button,input,select,textarea'))preview.focus({preventScroll:true})};
  preview.onkeydown=event=>{
    if(!(event.ctrlKey||event.metaKey))return;
    if(['+','=','-','_','0'].includes(event.key)){event.preventDefault();event.stopPropagation();if(event.key==='0'){zoomMode='fit-width';updateFitZoom()}else adjustResumeZoom(['+','='].includes(event.key)?5:-5)}
  };
  if(!preview.dataset.zoomBound){preview.dataset.zoomBound='true';preview.addEventListener('wheel',event=>{if((event.ctrlKey||event.metaKey)&&preview.matches(':focus-within')){event.preventDefault();if(event.deltaY)adjustResumeZoom(event.deltaY<0?5:-5)}},{passive:false})}
  document.getElementById('zoom-fit-mode').onchange=event=>{zoomMode=event.target.value;updateFitZoom()};
}
function resumeTabsMarkup() {
  const open=library.documents.filter(record=>library.openIds.includes(record.id));
  return `<div class="resume-tabs-bar"><button class="my-resumes-button" id="my-resumes">${icon('grid',15)}<span>My resumes</span></button><button class="new-resume-button" id="new-resume">${icon('plus',15)}<span>New resume</span></button><div class="resume-tabs" role="tablist" aria-label="Open resumes">${open.length?open.map(record=>{const title=record.data.title||'Untitled resume';const selected=record.id===library.activeId&&!['resumes','information'].includes(tab);return `<div class="resume-tab ${selected?'active':''}" data-tab-wrap="${record.id}"><button role="tab" id="tab-${record.id}" class="resume-tab-main" aria-controls="resume-workspace" aria-selected="${selected}" tabindex="${selected||(['resumes','information'].includes(tab)&&record.id===library.activeId)?'0':'-1'}" data-resume-tab="${record.id}" title="${esc(title)}">${icon('file',13)}<span>${esc(title)}</span></button><button type="button" class="resume-tab-close" data-close-tab="${record.id}" aria-label="Close ${esc(title)}" title="Close tab">${icon('close',12)}</button></div>`}).join(''):'<span class="no-open-resumes">No open tabs — open a resume from My Resumes.</span>'}</div></div>`;
}
function snapshotForRecord(record){
  const key=`library:${record.id}:${record.revision||0}`;
  if(!snapshotCache.has(key))snapshotCache.set(key,snapshotOfResume(record.data));
  return snapshotCache.get(key);
}
function resumeSnapshotMarkup(record){return snapshotForRecord(record).html}
function resumesPanel() {
  return `<main class="resumes-view"><div class="resumes-view-head"><div><h1>My Resumes</h1><p>${library.documents.length} saved resume${library.documents.length===1?'':'s'} in this browser.</p></div><div class="resume-library-actions"><button class="button subtle" type="button" data-open-linkedin>${icon('linkedin',16)} Import LinkedIn</button><button class="button subtle" id="restore-library">${icon('folder',16)} Restore backup</button><button class="button subtle" id="export-library">${icon('download',16)} Export all</button><button class="button primary" id="new-resume-view">${icon('plus',16)} New resume</button></div></div><div class="resumes-grid">${library.documents.map(record=>{const title=record.data.title||'Untitled resume',templateName=templates.find(([id])=>id===record.data.template)?.[1]||'Resume';return `<article class="resume-card"><button class="resume-card-open" data-open-resume="${record.id}" aria-label="Open ${esc(title)}">${resumeSnapshotMarkup(record)}<span class="resume-card-info"><strong>${esc(title)}</strong><small>${esc(record.data.name||'No name yet')} · ${esc(templateName)}</small><small>${snapshotForRecord(record).pages} ${snapshotForRecord(record).pages===1?'page':'pages'} · ${record.data.paper}</small></span></button><div class="resume-card-actions"><button class="button subtle" data-open-resume="${record.id}">Open</button><div class="resume-card-secondary"><button class="text-button" data-duplicate-resume="${record.id}">Duplicate</button><details class="resume-card-menu"><summary aria-label="More actions for ${esc(title)}">•••</summary><div><button class="text-button remove-entry" data-delete-resume="${record.id}">Delete resume</button></div></details></div></div></article>`}).join('')}</div></main>`;
}
function createLinkedInResume(data){
  const style=Object.fromEntries(['template','font','size','margin','spacing','columns','color','paper','dateFormat','layoutSettings'].map(key=>[key,structuredClone(state[key])]));
  const cleared={name:'',role:'',email:'',phone:'',location:'',website:'',summary:'',skills:'',links:'',profiles:[],experience:[],education:[],customSections:[]};
  const imported=normalizeResume({...initial,...cleared,...style,...data,title:`${data.name?.trim()||'LinkedIn'} Resume`,photo:'',showPhoto:false,photoSettings:{...defaultPhotoSettings},summaryFormat:'explicit',skillsFormat:'explicit',skillRatings:{},sectionTitles:{...defaultSectionTitles},sectionOrder:[...defaultSectionOrder],sectionColumns:{},sectionSpacingOverrides:{},pageBreakBefore:[],visible:{summary:Boolean(data.summary),experience:Boolean(data.experience?.length),education:Boolean(data.education?.length),skills:Boolean(data.skills),links:Boolean(data.profiles?.length)}},initial);
  createResumeTab(imported);toast('LinkedIn content imported into a new resume.');
}
function downloadResumeJSON(data,filename){
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),link=document.createElement('a');
  link.href=url;link.download=filename.replace(/[\\/]/g,'-');link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function downloadEditableResume(){save();downloadResumeJSON(state,`${state.title||'resume'}.json`);toast('Editable backup download started.')}
function exportResumeLibrary(){save();downloadResumeJSON(resumeCollectionBackup(library.documents),'fowlcv-resumes.json');toast('Resume collection download started.')}
function duplicateResume(id){const record=library.documents.find(item=>item.id===id);if(!record)return;createResumeTab(duplicateResumeData(record.data,library.documents));toast('Resume duplicated. You can edit this copy independently.')}
async function restoreResumeFile(file){
  if(!file)return;
  try{
    const resumes=readResumeBackup(await file.text(),initial);
    if(resumes.length===1){createResumeTab(resumes[0]);toast('Your resume opened in a new tab.');return}
    save();saveCurrentView();const previousOpen=[...library.openIds];let firstId;
    for(const data of resumes){library=appendResume(library,data);firstId ||= library.activeId}
    library.activeId=firstId;library.openIds=[...previousOpen,firstId];state=structuredClone(library.documents.find(record=>record.id===firstId).data);history=[];future=[];tab='resumes';mobilePreviewExpanded=false;documentRevision++;snapshotCache.clear();persistLibraryStatus();render();toast(`${resumes.length} resumes restored as new copies.`);
  }catch{toast('Could not restore this file. Choose a FowlCV resume or collection backup.')}
}
function refreshResumeTabTitles() {
  document.querySelectorAll('[data-resume-tab]').forEach(button=>{const title=library.documents.find(record=>record.id===button.dataset.resumeTab)?.data.title||'Untitled resume';button.querySelector('span').textContent=title;button.title=title;const close=button.parentElement?.querySelector('[data-close-tab]');if(close){close.setAttribute('aria-label',`Close ${title}`)}});
}
let librarySaveScheduled=false;
function persistLibraryStatus(immediate=false) {
  if(!immediate&&navigator.locks?.request){
    if(!librarySaveScheduled){
      librarySaveScheduled=true;
      navigator.locks.request('fowlcv-library-write',()=>{librarySaveScheduled=false;persistLibraryStatus(true)}).catch(()=>{librarySaveScheduled=false;librarySaveError=true;updateResumeSaveStatus()});
    }
    updateResumeSaveStatus();return;
  }
  try{
    const previousData=JSON.stringify(state);
    const result=persistResumeLibrary(localStorage,library);librarySaveError=false;externalResumeChangePending=false;
    const active=library.documents.find(record=>record.id===library.activeId);if(active)state=structuredClone(active.data);
    if(previousData!==JSON.stringify(state)){documentRevision++;snapshotCache.clear();renderPreview();refreshResumeTabTitles()}
    if(result.conflicts.length)toast('Concurrent changes were preserved in an additional resume copy.');
    if(result.activeChanged){if(document.querySelector('dialog[open]'))externalUIRefreshPending=true;else requestAnimationFrame(()=>render())}
  }catch{librarySaveError=true}
  updateResumeSaveStatus();
}
let resumeSyncTimer=0,externalUIRefreshPending=false;
function synchronizeExternalResumes(){
  if(librarySaveScheduled){resumeSyncTimer=setTimeout(synchronizeExternalResumes,50);return}
  const focused=document.activeElement,modal=document.querySelector('dialog[open]'),editing=Boolean(modal||focused?.matches('input,textarea,select,[contenteditable="true"]'));
  const oldId=library.activeId,oldRecords=JSON.stringify(library.documents.map(record=>[record.id,record.revision,record.changeId])),result=synchronizeResumeLibrary(localStorage,library,{preserveActive:editing});
  externalResumeChangePending=result.pendingActive;
  if(!library.documents.length){library=appendResume(library,normalizeResume(structuredClone(initial),initial));persistLibraryStatus()}
  const changed=oldId!==library.activeId||oldRecords!==JSON.stringify(library.documents.map(record=>[record.id,record.revision,record.changeId]));
  if(result.activeChanged){
    state=structuredClone(library.documents.find(record=>record.id===library.activeId).data);documentRevision++;snapshotCache.clear();
    if(oldId!==library.activeId){history=[];future=[];expanded='personal';tab='content'}
    if(modal&&modal.id!=='linkedin-dialog'){
      modal.querySelectorAll('#apply-gallery,#apply-photo').forEach(button=>{button.disabled=true;button.title='This resume was deleted in another window.'});
      const note=modal.querySelector('#gallery-selection,.gallery-header p');if(note)note.textContent='This resume was deleted in another window. Close this dialog to continue.';
    }
  }
  if(modal||(editing&&!result.activeChanged)){
    externalUIRefreshPending ||= changed||result.pendingActive;snapshotCache.clear();updateResumeSaveStatus();return;
  }
  if(changed||externalUIRefreshPending||result.activeChanged){
    externalUIRefreshPending=false;state=structuredClone(library.documents.find(record=>record.id===library.activeId).data);documentRevision++;snapshotCache.clear();
    render();
    if(!result.activeChanged&&focused&&!focused.isConnected){
      const replacement=focused.id?document.getElementById(focused.id):focused.hasAttribute('data-open-linkedin')?document.querySelector('[data-open-linkedin]'):focused.dataset.tab?[...document.querySelectorAll('[data-tab]')].find(button=>button.dataset.tab===focused.dataset.tab):null;
      replacement?.focus({preventScroll:true});
    }
    if(result.activeChanged)toast('This resume was deleted in another window. Another resume is open.');
  }else updateResumeSaveStatus();
}
window.addEventListener('storage',event=>{
  if(event.storageArea!==localStorage||!(event.key===libraryKey||event.key?.startsWith(documentKeyPrefix)))return;
  clearTimeout(resumeSyncTimer);resumeSyncTimer=setTimeout(synchronizeExternalResumes,30);
});
document.addEventListener('focusout',()=>{
  if(externalResumeChangePending||externalUIRefreshPending){clearTimeout(resumeSyncTimer);resumeSyncTimer=setTimeout(synchronizeExternalResumes,30)}
});
document.addEventListener('close',()=>{
  if(externalResumeChangePending||externalUIRefreshPending){clearTimeout(resumeSyncTimer);resumeSyncTimer=setTimeout(synchronizeExternalResumes,30)}
},true);
window.addEventListener('pagehide',()=>{
  // A tab may close before an asynchronous lock is granted; retain its last edits synchronously.
  if(librarySaveScheduled){librarySaveScheduled=false;persistLibraryStatus(true)}
});
function saveCurrentView(){if(!['content','design','templates'].includes(tab))return;resumeViews.set(library.activeId,{history,future,tab,design,expanded})}
function switchResume(id) {
  if(!library.documents.some(record=>record.id===id))return;
  if(!library.openIds.includes(id))library.openIds.push(id);
  const returnToEditor=['resumes','information'].includes(tab)||mobilePreviewExpanded;mobilePreviewExpanded=false;
  if(id===library.activeId){
    if(returnToEditor){const view=resumeViews.get(id)||{};tab=view.tab&&!['resumes','information'].includes(view.tab)?view.tab:'content';if(view.design)design=view.design;if(view.expanded!==undefined)expanded=view.expanded;persistLibraryStatus();render()}
    return;
  }
  save();saveCurrentView();library.activeId=id;
  state=structuredClone(library.documents.find(record=>record.id===id).data);documentRevision++;snapshotCache.clear();
  const view=resumeViews.get(id)||{history:[],future:[],tab:'content',design:'layout',expanded:'personal'};
  ({history,future,tab,design,expanded}=view);if(['resumes','information'].includes(tab))tab='content';zoomMode='fit-width';persistLibraryStatus();render();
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
function deleteResume(id) {
  const record=library.documents.find(item=>item.id===id);if(!record)return;
  const title=record.data.title||'Untitled resume';
  if(typeof confirm==='function'&&!confirm(`Delete “${title}”? This cannot be undone.`))return;
  save();
  const index=library.documents.findIndex(item=>item.id===id),wasActive=id===library.activeId;
  library.documents=library.documents.filter(item=>item.id!==id);
  library.openIds=library.openIds.filter(openId=>openId!==id);
  resumeViews.delete(id);
  if(library.documents.length){
    if(wasActive){
      const next=library.documents[Math.min(index,library.documents.length-1)];
      library.activeId=next.id;state=structuredClone(next.data);
      const view=resumeViews.get(next.id)||{history:[],future:[],tab:'content',design:'layout',expanded:'personal'};
      ({history,future,tab,design,expanded}=view);if(['resumes','information'].includes(tab))tab='content';zoomMode='fit-width';
    }
  }else{
    const data=normalizeResume(structuredClone(initial),initial);data.title=nextResumeTitle([]);
    library=appendResume({...library,documents:[],openIds:[]},data);
    state=structuredClone(data);history=[];future=[];tab='content';design='layout';expanded='personal';zoomMode='fit-width';
  }
  if(!library.documents.length||!library.openIds.includes(library.activeId))tab=library.documents.length&&tab!=='resumes'?'content':tab;
  if(library.documents.length&&wasActive&&library.openIds.length===0)tab='resumes';
  persistLibraryStatus();render();toast('Resume deleted.');
}
function createResumeTab(data) {
  save();saveCurrentView();library=appendResume(library,data);state=structuredClone(data);documentRevision++;snapshotCache.clear();history=[];future=[];tab='content';expanded='personal';zoomMode='fit-width';persistLibraryStatus();render();
  document.querySelector(`[data-resume-tab="${library.activeId}"]`).scrollIntoView({block:'nearest',inline:'nearest'});
  document.querySelector('[data-field="name"]')?.focus({preventScroll:true});
}
function bindResumeTabs() {
  document.getElementById('my-resumes')?.addEventListener('click',openResumeLibrary);
  document.getElementById('restore-library')?.addEventListener('click',()=>document.getElementById('import-input').click());
  document.getElementById('export-library')?.addEventListener('click',exportResumeLibrary);
  document.querySelectorAll('[data-duplicate-resume]').forEach(button=>button.onclick=()=>duplicateResume(button.dataset.duplicateResume));
  const create=()=>createResumeTab(freshResumeData());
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
  document.querySelectorAll('[data-delete-resume]').forEach(button=>button.onclick=()=>deleteResume(button.dataset.deleteResume));
}
document.addEventListener('error',event=>{
  const image=event.target;if(!(image instanceof HTMLImageElement)||!image.dataset.templateThumbnail)return;
  const wrapper=image.closest('.template-snapshot');
  if(wrapper?.isConnected){wrapper.outerHTML=renderGalleryPreview(image.dataset.templateThumbnail,false,'example');observeSnapshots()}
},true);
document.addEventListener('pointerdown',event=>{if(!event.target.closest('.settings-search-wrap'))closeSettingsSearch()});
document.addEventListener('keydown',event=>{
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]')){event.preventDefault();if(tourStep>=0)endTour();document.getElementById('settings-search')?.focus()}
});

function snapshotOfResume(data,fitOnly=false) {
  const root=document.createElement('div');
  const pages=paginateResume({root,html:arrangeResumeMarkup(buildResumeMarkup(data),data),pageStyle:resumeStyle(data),template:data.template,columns:data.columns,paper:data.paper,margin:data.margin,sectionColumns:data.sectionColumns,pageBreakBefore:data.pageBreakBefore,fitOnly});
  if(fitOnly)return {pages};
  const firstPage=root.querySelector('.resume-page');
  return {pages,html:`<div class="template-snapshot" data-snapshot-pages="${pages}" data-paper-width="${data.paper==='A4'?595:612}" style="aspect-ratio:${data.paper==='A4'?'595 / 842':'612 / 792'}" aria-hidden="true" inert>${firstPage.outerHTML}</div>`};
}
function openResumeLibrary(){
  save();if(tab!=='resumes')saveCurrentView();tab='resumes';render();
}
const tourTargets=[
  {setting:'reorder',target:'#browse'},
  {setting:'personal',target:'[data-field="name"]'},
  {setting:'add-section',target:'#new-section-type'},
  {setting:'reorder',target:'.reorder-row'},
  {setting:'pages',target:'#preview-page-summary'},
  {setting:'export',target:'#export'},
];
function endTour() {tourStep=-1;document.getElementById('resume-tour')?.remove()}
function startTour() {document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());showTourStep(0)}
function showTourStep(index) {
  if(index<0||index>=helpSteps.length){if(index===helpSteps.length&&tourStep===helpSteps.length-1)celebrateTourCompletion();endTour();return}
  tourStep=index;
  goToSetting(tourTargets[index].setting,{target:tourTargets[index].target,smooth:true,focus:false,highlight:false});
  let overlay=document.getElementById('resume-tour');
  if(!overlay){overlay=document.createElement('div');overlay.id='resume-tour';overlay.innerHTML='<div class="tour-shade tour-shade-top"></div><div class="tour-shade tour-shade-bottom"></div><div class="tour-shade tour-shade-left"></div><div class="tour-shade tour-shade-right"></div><div class="tour-highlight"></div><section class="tour-card" role="dialog" aria-label="Resume creation guide" aria-describedby="tour-description" tabindex="-1"><div class="tour-step-label"><span id="tour-progress"></span><button class="text-button" id="skip-tour">Skip guide</button></div><h2 id="tour-heading"></h2><p id="tour-description"></p><div class="tour-actions"><button class="button subtle" id="previous-tour">Back</button><button class="button primary" id="next-tour">Next step</button></div></section>';document.body.append(overlay)}
  document.getElementById('tour-progress').textContent=`Step ${index+1} of ${helpSteps.length}`;document.getElementById('tour-heading').textContent=helpSteps[index].title;document.getElementById('tour-description').textContent=helpSteps[index].text;
  document.getElementById('previous-tour').disabled=index===0;document.getElementById('next-tour').textContent=index===helpSteps.length-1?'Finish':'Next step';
  document.getElementById('skip-tour').onclick=endTour;document.getElementById('previous-tour').onclick=()=>showTourStep(tourStep-1);document.getElementById('next-tour').onclick=()=>showTourStep(tourStep+1);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)overlay.querySelector('#tour-description').animate([{opacity:.3,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'});
  requestAnimationFrame(()=>{if(tourStep!==index)return;positionTour();overlay.querySelector('.tour-card').focus({preventScroll:true})});
}
function positionTour() {
  if(tourStep<0)return;const overlay=document.getElementById('resume-tour');if(!overlay)return;
  const paused=Boolean(document.querySelector('dialog[open]'));overlay.hidden=paused;if(paused)return;
  const target=document.querySelector(tourTargets[tourStep].target);if(!target){endTour();return}
  const raw=target.getBoundingClientRect(),gap=5,w=innerWidth,h=innerHeight;
  const rect={left:Math.max(0,raw.left-gap),top:Math.min(h,Math.max(0,raw.top-gap)),right:Math.max(0,Math.min(w,raw.right+gap)),bottom:Math.max(0,Math.min(h,raw.bottom+gap))};
  function box(selector,left,top,width,height){Object.assign(overlay.querySelector(selector).style,{left:`${left}px`,top:`${top}px`,width:`${Math.max(0,width)}px`,height:`${Math.max(0,height)}px`})}
  box('.tour-highlight',rect.left,rect.top,rect.right-rect.left,rect.bottom-rect.top);box('.tour-shade-top',0,0,w,rect.top);box('.tour-shade-bottom',0,rect.bottom,w,h-rect.bottom);box('.tour-shade-left',0,rect.top,rect.left,rect.bottom-rect.top);box('.tour-shade-right',rect.right,rect.top,w-rect.right,rect.bottom-rect.top);
  const card=overlay.querySelector('.tour-card'),cw=card.offsetWidth,ch=card.offsetHeight;
  let left=rect.right+16,top=rect.top;if(left+cw>w-12){left=rect.left-cw-16;if(left<12){left=Math.max(12,(w-cw)/2);top=rect.bottom+14;if(top+ch>h-12)top=rect.top-ch-14}}
  card.style.left=`${Math.max(12,Math.min(left,w-cw-12))}px`;card.style.top=`${Math.max(12,Math.min(top,h-ch-12))}px`;
}
function scheduleTourPosition(){if(tourStep<0||tourPositionFrame)return;tourPositionFrame=requestAnimationFrame(()=>{tourPositionFrame=0;positionTour()})}
window.addEventListener('resize',scheduleTourPosition);document.addEventListener('scroll',scheduleTourPosition,true);
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&tourStep>=0&&!document.querySelector('dialog[open]')){event.preventDefault();endTour()}});

function bindSmoothReorder() {
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-drag-section]').forEach(handle=>{
    handle.draggable=false;handle.style.touchAction='none';
    handle.onkeydown=event=>{
      if(!event.altKey||!['ArrowUp','ArrowDown'].includes(event.key))return;
      event.preventDefault();const id=handle.dataset.dragSection,section=orderedSections(state).find(item=>item.id===id);
      const scope=orderedSections(state).filter(item=>state.columns!==2||item.column===section.column).map(item=>item.id);
      change('sectionOrder',moveLayoutSection(state.sectionOrder,id,event.key==='ArrowUp'?-1:1,scope));render();focusReorderRow(id,'Section order updated.');
    };
    handle.onpointerdown=event=>{
      if(event.button!==0)return;event.preventDefault();handle.focus({preventScroll:true});handle.setPointerCapture(event.pointerId);
      const row=handle.closest('[data-order-row]'),editor=document.querySelector('.editor'),start=row.getBoundingClientRect();
      let pointerY=event.clientY,pointerX=event.clientX,active=false,ghost,animation=0,targetList=row.parentElement;
      const originY=event.clientY,offset=event.clientY-start.top;
      function animateRows(before){if(reduced())return;document.querySelectorAll('[data-order-row]').forEach(item=>{if(item===row)return;const old=before.get(item),next=item.getBoundingClientRect();if(old&&Math.abs(old.top-next.top)>.5){item.getAnimations().forEach(animation=>animation.cancel());item.animate([{transform:`translateY(${old.top-next.top}px)`},{transform:'translateY(0)'}],{duration:170,easing:'cubic-bezier(.2,.8,.2,1)'})}})}
      function place(){
        if(!active)return;
        ghost.style.transform=`translate3d(${start.left}px,${pointerY-offset}px,0)`;
        const lists=[...document.querySelectorAll('[data-order-list]')];
        const list=lists.find(item=>{const rect=item.getBoundingClientRect();return pointerX>=rect.left-25&&pointerX<=rect.right+25&&pointerY>=rect.top-12&&pointerY<=rect.bottom+12});
        if(!list)return;
        targetList=list;document.querySelectorAll('.is-sort-target').forEach(item=>{if(item!==list)item.classList.remove('is-sort-target')});list.classList.add('is-sort-target');
        const siblings=[...list.querySelectorAll('[data-order-row]')].filter(item=>item!==row);
        const before=siblings.find(item=>{const rect=item.getBoundingClientRect();return pointerY<rect.top+rect.height/2});
        if(row.parentElement===list&&row.nextElementSibling===before||row.parentElement===list&&!before&&row===list.lastElementChild)return;
        const positions=new Map([...document.querySelectorAll('[data-order-row]')].map(item=>[item,item.getBoundingClientRect()]));list.insertBefore(row,before||null);try{handle.setPointerCapture(event.pointerId)}catch{}animateRows(positions);
      }
      function tick(){
        if(!active)return;const rect=editor.getBoundingClientRect();
        const down=pointerY>rect.bottom-65?Math.min(16,(pointerY-rect.bottom+65)/4):0;
        const up=pointerY<rect.top+65?Math.min(16,(rect.top+65-pointerY)/4):0;
        if(down||up){editor.scrollTop+=down-up;place()}
        animation=requestAnimationFrame(tick);
      }
      function begin(){
        active=true;ghost=row.cloneNode(true);ghost.classList.add('reorder-drag-ghost');Object.assign(ghost.style,{width:`${start.width}px`,height:`${start.height}px`,left:'0',top:'0'});ghost.setAttribute('aria-hidden','true');
        document.body.append(ghost);row.classList.add('is-drag-placeholder');document.body.classList.add('is-reordering');place();tick();
      }
      function move(event){pointerY=event.clientY;pointerX=event.clientX;if(!active&&Math.abs(pointerY-originY)>5)begin();if(active){event.preventDefault();place()}}
      function finish(cancel=false){
        document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',cancelDrag);document.removeEventListener('keydown',escapeDrag);cancelAnimationFrame(animation);
        document.body.classList.remove('is-reordering');ghost?.remove();document.querySelectorAll('.is-sort-target').forEach(item=>item.classList.remove('is-sort-target'));
        if(!active)return;
        if(cancel){render();focusReorderRow(handle.dataset.dragSection,'Reordering cancelled.');return}
        const id=handle.dataset.dragSection,rows=[...targetList.querySelectorAll('[data-order-row]')].map(item=>item.dataset.orderRow),index=rows.indexOf(id),before=rows[index+1];
        const order=dropSection(state.sectionOrder,id,before),column=targetList.dataset.orderList;
        const columns=column==='all'?state.sectionColumns:{...state.sectionColumns,[id]:column};
        if(JSON.stringify(order)!==JSON.stringify(state.sectionOrder)||JSON.stringify(columns)!==JSON.stringify(state.sectionColumns))change({sectionOrder:order,sectionColumns:columns});
        render();focusReorderRow(id,'Section order updated.');
      }
      function up(){finish(false)}function cancelDrag(){finish(true)}function escapeDrag(event){if(event.key==='Escape'){event.preventDefault();finish(true)}}
      document.addEventListener('pointermove',move,{passive:false});document.addEventListener('pointerup',up);document.addEventListener('pointercancel',cancelDrag);document.addEventListener('keydown',escapeDrag);
    };
  });
}

render();
let fontRefreshPending=false,initialFontFitPending=firstVisit;
function refreshFontDependentPreviews(event){
  const families=[...new Set((event?.fontfaces||[]).map(face=>face.family.replace(/^['"]|['"]$/g,'')))];
  const modal=document.querySelector('dialog[open],.font-picker-popup:not([hidden])');
  if(modal){
    let lateGalleryFont=false;
    for(const font of families){const status=galleryFontReadiness.get(font);if(status?.fallbackUsed){status.fallbackUsed=false;invalidateFontMeasurements(font);lateGalleryFont=true}else if(!status?.ready)invalidateFontMeasurements(font)}
    fontRefreshPending=true;
    if(lateGalleryFont&&modal.id==='template-gallery')updateGallery();
    return;
  }
  if(families.length)for(const font of families){invalidateFontMeasurements(font);const status=galleryFontReadiness.get(font);if(status)status.fallbackUsed=false}
  else if(initialFontFitPending){snapshotCache.clear();gallerySnapshotCache.clear();exampleFitCache.clear();galleryFontPhases.clear()}
  fontRefreshPending=false;
  if(initialFontFitPending&&documentRevision===0){initialFontFitPending=false;state=structuredClone(fittedExample(state.template,true));state.title=initial.title;save();render();return}
  initialFontFitPending=false;
  if(tab==='resumes')render();else renderPreview();
}
document.fonts.ready.then(refreshFontDependentPreviews);
document.fonts.addEventListener('loadingdone',refreshFontDependentPreviews);
document.addEventListener('close',()=>{if(fontRefreshPending&&!document.querySelector('dialog[open],.font-picker-popup:not([hidden])'))setTimeout(refreshFontDependentPreviews,0)},true);
