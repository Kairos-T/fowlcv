import { parseLinkedInText, parseLinkedInFiles } from './linkedin-import.js';

const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const helpURL='https://www.linkedin.com/help/linkedin/answer/a1339364/downloading-your-account-data?lang=en';
let currentImport=null;

export function linkedinDialog(icon){
  return `<dialog id="linkedin-dialog" aria-labelledby="linkedin-title" aria-describedby="linkedin-description"><header class="linkedin-header"><div><p class="linkedin-eyebrow">A useful starting point</p><h2 id="linkedin-title" tabindex="-1">Import from LinkedIn</h2><p id="linkedin-description">Bring your profile into a new resume, then make it yours.</p></div><button type="button" class="icon-button linkedin-close" data-linkedin-close aria-label="Close LinkedIn import">${icon('close',21)}</button></header><div class="linkedin-progress" aria-label="Import progress"><span data-linkedin-step="input" aria-current="step">1. Add your profile</span><span aria-hidden="true">→</span><span data-linkedin-step="review">2. Review & create</span></div><div class="linkedin-body"><section id="linkedin-input-stage" aria-label="Add your LinkedIn profile"><div class="linkedin-source-tabs" role="tablist" aria-label="Import source"><button type="button" id="linkedin-paste-tab" role="tab" aria-controls="linkedin-paste-panel" aria-selected="true" data-linkedin-source="paste">Paste profile text</button><button type="button" id="linkedin-files-tab" role="tab" aria-controls="linkedin-files-panel" aria-selected="false" tabindex="-1" data-linkedin-source="files">Upload data export</button></div><div id="linkedin-paste-panel" role="tabpanel" aria-labelledby="linkedin-paste-tab"><label class="linkedin-field" for="linkedin-profile-text">Profile text<textarea id="linkedin-profile-text" data-plain-text rows="10" placeholder="Copy your profile’s text, including headings such as About, Experience, Education, and Skills, then paste it here." aria-describedby="linkedin-paste-help"></textarea></label><p id="linkedin-paste-help" class="linkedin-help">You can also copy text from a LinkedIn profile PDF. A profile URL alone cannot be imported.</p></div><div id="linkedin-files-panel" role="tabpanel" aria-labelledby="linkedin-files-tab" hidden><label class="linkedin-field" for="linkedin-export-files">LinkedIn export files<input type="file" id="linkedin-export-files" multiple accept=".csv,.zip,.txt,text/csv,text/plain,application/zip,application/x-zip-compressed" aria-describedby="linkedin-file-help"></label><p id="linkedin-selected-files" class="linkedin-selected-files" aria-live="polite">No files selected.</p><p id="linkedin-file-help" class="linkedin-help">Choose a ZIP archive, CSV files, or a plain-text profile. For a PDF, copy its text into the paste tab instead.</p><details class="linkedin-export-help"><summary>How to get your LinkedIn data</summary><p>On a computer, open LinkedIn <strong>Settings & Privacy → Data privacy → Download your data</strong>. Request a copy, then upload the downloaded ZIP or the relevant CSV files here.</p><a href="${helpURL}" target="_blank" rel="noopener noreferrer">LinkedIn’s download instructions ↗</a></details></div><p class="linkedin-local-note">${icon('check',16)} Files and pasted text are processed in this browser. No LinkedIn login or profile fetching is needed.</p></section><section id="linkedin-review-stage" aria-labelledby="linkedin-review-title" hidden><div class="linkedin-review-heading"><h3 id="linkedin-review-title" tabindex="-1">Check what came through.</h3><p id="linkedin-recognized"></p></div><div id="linkedin-warnings" class="linkedin-warnings" hidden><h4>Please review</h4><ul></ul></div><section aria-labelledby="linkedin-personal-title"><h4 id="linkedin-personal-title">Personal details</h4><p class="linkedin-help">Correct anything missing or out of place. Empty fields stay empty.</p><div class="linkedin-personal-grid">${[['name','Full name','text'],['role','Headline or job title','text'],['email','Email','email'],['phone','Phone','tel'],['location','Location','text'],['website','Website','text'],['profileURL','LinkedIn profile URL (optional)','text']].map(([key,label,type])=>`<label class="linkedin-field" for="linkedin-review-${key}">${label}<input id="linkedin-review-${key}" data-linkedin-field="${key}" type="${type}" ${['website','profileURL'].includes(key)?'inputmode="url"':''} ${key==='profileURL'?'placeholder="https://www.linkedin.com/in/your-name"':''}></label>`).join('')}</div></section><fieldset class="linkedin-section-choices"><legend>Choose sections to import</legend><p class="linkedin-help">Expand a section to review its entries. You can edit everything in the resume afterward.</p><div id="linkedin-section-list"></div></fieldset><p class="linkedin-help linkedin-photo-note">A profile photo is not imported. You can add one in Personal details later.</p><p class="linkedin-new-resume-note">This creates a separate resume. Your existing resumes stay as they are.</p></section><p id="linkedin-status" class="linkedin-status" role="status" aria-live="polite"></p><p id="linkedin-error" class="linkedin-error" role="alert" hidden></p></div><footer class="linkedin-footer"><button type="button" class="button subtle" data-linkedin-close>Cancel</button><div><button type="button" class="text-button" id="linkedin-back" hidden>Back</button><button type="button" class="button primary" id="linkedin-continue" disabled>Review profile</button><button type="button" class="button primary" id="linkedin-create" hidden>Create resume</button></div></footer></dialog>`;
}

function profileURL(value){
  if(!value.trim())return '';
  let url;try{url=new URL(/^https?:\/\//i.test(value)?value:`https://${value}`)}catch{throw new Error('Enter a LinkedIn profile URL or leave that field empty.')}
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password||!(url.hostname==='linkedin.com'||url.hostname.endsWith('.linkedin.com')))throw new Error('Use a linkedin.com profile URL, or clear the optional profile URL field.');
  url.protocol='https:';url.hash='';url.search='';return url.href;
}

function entryPreview(entries){
  return `<ol class="linkedin-entry-preview">${entries.map(entry=>`<li>${entry.title?`<strong>${escapeHTML(entry.title)}</strong>`:''}${entry.company?`<span>${escapeHTML(entry.company)}</span>`:''}${entry.date||entry.startDate||entry.endDate?`<small>${escapeHTML(entry.date||[entry.startDate,entry.current?'Present':entry.endDate].filter(Boolean).join(' — '))}</small>`:''}${entry.proficiency?`<small>${escapeHTML(entry.proficiency)}</small>`:''}${entry.detail?`<p>${escapeHTML(entry.detail)}</p>`:''}</li>`).join('')}</ol>`;
}

function reviewChoices(data){
  const sections=[];
  if(data.summary?.trim())sections.push({key:'summary',label:'Profile / About',count:'Text',preview:`<p class="linkedin-text-preview">${escapeHTML(data.summary)}</p>`});
  for(const [key,label,item] of [['experience','Experience','role'],['education','Education','entry']])if(data[key]?.length)sections.push({key,label,count:`${data[key].length} ${item}${data[key].length===1?'':'s'}`,preview:entryPreview(data[key])});
  if(data.skills?.trim()){const count=data.skills.split(/[,\n]/).filter(value=>value.trim()).length;sections.push({key:'skills',label:'Skills',count:`${count} skill${count===1?'':'s'}`,preview:`<p class="linkedin-text-preview">${escapeHTML(data.skills)}</p>`})}
  (data.customSections||[]).forEach((section,index)=>sections.push({key:`custom-${index}`,label:section.title||'Additional section',count:`${section.entries?.length||0} entr${section.entries?.length===1?'y':'ies'}`,preview:entryPreview(section.entries||[])}));
  return sections;
}

export function openLinkedInImport(){currentImport?.open(document.activeElement)}

export function bindLinkedInImport({onImport}){
  const dialog=document.getElementById('linkedin-dialog');if(!dialog)return;
  if(currentImport?.dialog===dialog)return;
  currentImport?.dispose();
  let generation=0,parsed=null,source='paste',busy=false,trigger=null;
  const query=selector=>dialog.querySelector(selector);
  const inputStage=query('#linkedin-input-stage'),reviewStage=query('#linkedin-review-stage'),paste=query('#linkedin-profile-text'),files=query('#linkedin-export-files'),next=query('#linkedin-continue'),create=query('#linkedin-create'),back=query('#linkedin-back'),error=query('#linkedin-error'),status=query('#linkedin-status');
  const setError=message=>{error.textContent=message;error.hidden=!message};
  const setBusy=value=>{busy=value;dialog.setAttribute('aria-busy',String(value));next.disabled=value||(source==='paste'?!paste.value.trim():!files.files.length);create.disabled=value;paste.disabled=value;files.disabled=value;back.disabled=value;dialog.querySelectorAll('[data-linkedin-source]').forEach(button=>button.disabled=value)};
  const showStage=stage=>{const reviewing=stage==='review';inputStage.hidden=reviewing;reviewStage.hidden=!reviewing;next.hidden=reviewing;create.hidden=!reviewing;back.hidden=!reviewing;dialog.querySelectorAll('[data-linkedin-step]').forEach(item=>{if(item.dataset.linkedinStep===stage)item.setAttribute('aria-current','step');else item.removeAttribute('aria-current')});query('.linkedin-body').scrollTop=0};
  const chooseSource=value=>{source=value;query('#linkedin-paste-panel').hidden=value!=='paste';query('#linkedin-files-panel').hidden=value!=='files';dialog.querySelectorAll('[data-linkedin-source]').forEach(button=>{const selected=button.dataset.linkedinSource===value;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1});setError('');setBusy(false)};
  const reset=()=>{generation++;parsed=null;paste.value='';files.value='';dialog.querySelectorAll('[data-linkedin-field]').forEach(field=>field.value='');query('#linkedin-selected-files').textContent='No files selected.';query('#linkedin-section-list').textContent='';query('#linkedin-recognized').textContent='';query('#linkedin-warnings').hidden=true;query('#linkedin-warnings ul').textContent='';status.textContent='';setError('');showStage('input');chooseSource('paste');next.textContent='Review profile';create.textContent='Create resume'};
  const controller={dialog,dispose(){generation++},open(element){reset();trigger=element;dialog.showModal();requestAnimationFrame(()=>{if(dialog.open)query('#linkedin-title').focus({preventScroll:true})})}};
  currentImport=controller;
  document.querySelectorAll('[data-open-linkedin]').forEach(button=>button.onclick=()=>controller.open(button));
  dialog.querySelectorAll('[data-linkedin-close]').forEach(button=>button.onclick=()=>dialog.close());
  dialog.addEventListener('cancel',()=>{generation++});
  dialog.addEventListener('close',()=>{
    const previous=trigger;reset();
    const restoreFocus=()=>{
      if(document.querySelector('dialog[open]'))return;
      const target=previous?.isConnected&&previous.getClientRects().length?previous:previous?.hasAttribute('data-open-linkedin')?document.querySelector('[data-open-linkedin]'):previous?.closest('.settings-results')?document.getElementById('settings-search'):previous?.id?document.getElementById(previous.id):null;
      if(target&&(document.activeElement===document.body||document.activeElement===previous))target.focus({preventScroll:true});
    };
    restoreFocus();setTimeout(restoreFocus,0);
  });
  dialog.querySelectorAll('[data-linkedin-source]').forEach(button=>{
    button.onclick=()=>chooseSource(button.dataset.linkedinSource);
    button.onkeydown=event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const value=event.key==='Home'?'paste':event.key==='End'?'files':source==='paste'?'files':'paste';chooseSource(value);query(`[data-linkedin-source="${value}"]`).focus()};
  });
  paste.oninput=()=>{setError('');setBusy(false)};
  files.onchange=()=>{query('#linkedin-selected-files').textContent=files.files.length?[...files.files].map(file=>file.name).join(', '):'No files selected.';setError('');setBusy(false)};
  next.onclick=async()=>{
    if(busy)return;setError('');const job=++generation;setBusy(true);status.textContent='Reading your profile…';
    try{
      const text=paste.value.trim();if(source==='paste'&&/^(?:https?:\/\/|www\.|(?:[\w-]+\.)?linkedin\.com\/)\S+$/i.test(text))throw new Error('A URL alone does not contain your profile information. Paste the profile text or upload your LinkedIn data export.');
      const result=source==='paste'?parseLinkedInText(text):await parseLinkedInFiles([...files.files]);
      if(job!==generation||!dialog.isConnected||!dialog.open)return;
      parsed=result;const data=result.data||{};
      dialog.querySelectorAll('[data-linkedin-field]').forEach(field=>{field.value=field.dataset.linkedinField==='profileURL'?(data.profiles||[]).find(profile=>profile.platform==='linkedin')?.url||'':data[field.dataset.linkedinField]||''});
      const choices=reviewChoices(data);query('#linkedin-section-list').innerHTML=choices.length?choices.map((section,index)=>`<article class="linkedin-review-section"><label class="linkedin-section-label"><input type="checkbox" data-linkedin-section="${escapeHTML(section.key)}" checked><span><strong>${escapeHTML(section.label)}</strong><small>${escapeHTML(section.count)}</small></span></label><details><summary>Review ${escapeHTML(section.label.toLowerCase())}</summary>${section.preview}</details></article>`).join(''):'<p class="linkedin-help">No additional sections were recognized. You can still import the personal details above.</p>';
      const warnings=Array.isArray(result.warnings)?result.warnings:[];query('#linkedin-warnings').hidden=!warnings.length;query('#linkedin-warnings ul').innerHTML=warnings.map(warning=>`<li>${escapeHTML(warning)}</li>`).join('');
      query('#linkedin-recognized').textContent=result.recognizedSections?.length?`Found: ${result.recognizedSections.join(', ')}.`:'Review the available information below.';
      setBusy(false);status.textContent='';showStage('review');query('#linkedin-review-title').focus({preventScroll:true});
    }catch(problem){if(job!==generation||!dialog.isConnected||!dialog.open)return;setBusy(false);status.textContent='';setError(problem.message||'Could not read that profile. Try pasting its text or choosing export files.')}
  };
  back.onclick=()=>{generation++;setError('');status.textContent='';showStage('input');setBusy(false);query(`[data-linkedin-source="${source}"]`).focus()};
  create.onclick=async()=>{
    if(busy||!parsed)return;setError('');
    try{
      const data=structuredClone(parsed.data),fields=Object.fromEntries([...dialog.querySelectorAll('[data-linkedin-field]')].map(field=>[field.dataset.linkedinField,field.value.trim()]));
      if(fields.email&&!query('#linkedin-review-email').checkValidity()){query('#linkedin-review-email').focus();throw new Error('Enter a valid email address, or leave the email field empty.')}
      let linkedin;try{linkedin=profileURL(fields.profileURL)}catch(problem){query('#linkedin-review-profileURL').focus();throw problem}for(const key of ['name','role','email','phone','location','website'])data[key]=fields[key];
      data.profiles=(data.profiles||[]).filter(profile=>profile.platform!=='linkedin');if(linkedin)data.profiles.push({platform:'linkedin',label:'LinkedIn',url:linkedin,showIcon:false,iconUrl:''});
      const chosen=new Set([...dialog.querySelectorAll('[data-linkedin-section]:checked')].map(input=>input.dataset.linkedinSection));
      for(const key of ['summary','skills'])if(!chosen.has(key))data[key]='';
      for(const key of ['experience','education'])if(!chosen.has(key))data[key]=[];
      data.customSections=(data.customSections||[]).filter((section,index)=>chosen.has(`custom-${index}`));
      if(!['name','role','email','phone','location','website'].some(key=>data[key])&&!data.profiles.length&&!chosen.size)throw new Error('Keep a section or add personal details before creating the resume.');
      data.visible={...data.visible,summary:Boolean(data.summary),experience:Boolean(data.experience.length),education:Boolean(data.education.length),skills:Boolean(data.skills),links:Boolean(data.profiles.length)};
      setBusy(true);status.textContent='Creating your resume…';const job=++generation;
      await Promise.resolve(onImport(data));
      if(job===generation&&dialog.isConnected&&dialog.open)dialog.close();
    }catch(problem){if(!dialog.isConnected)return;setBusy(false);status.textContent='';setError(problem.message||'Could not create the resume. Your existing resumes have not been changed.')}
  };
  reset();return controller;
}
