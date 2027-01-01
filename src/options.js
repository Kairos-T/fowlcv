import { templatePurposes, purposeForTemplate, templateSearchTerms, searchTokens } from './template-purposes.js';
export { templatePurposes, purposeForTemplate };
import { listIndent } from './text-formatting.js';
import { normalizeEditorLayout } from './editor-layout.js';
import { ratingStyles, ratingSteps, ratingValue } from './ratings.js';
import { fontFamilies } from './fonts.js';
import { defaultSectionOrder, normalizeSectionOrder, normalizeSectionColumns } from './layout.js';
import { normalizeEntryDates, dateFormats } from './dates.js';
import { sectionTypes, inferSectionType, blankEntry, proficiencyOptions, defaultSectionTitles } from './sections.js';
export const templates = [
  ['minimal', 'The Minimalist', 'Clean, clear, and confident.', 'Simple'],
  ['modern', 'The Modernist', 'A fresh perspective.', 'Modern'],
  ['editorial', 'The Editorial', 'A classic with character.', 'Simple'],
  ['executive', 'The Executive', 'A polished double-rule header.', 'Modern'],
  ['compact', 'The Compact', 'More experience, less space.', 'Compact'],
  ['studio', 'The Studio', 'A bold header with a personal touch.', 'Creative'],
  ['timeline', 'The Timeline', 'Give your career a clear throughline.', 'Modern'],
  ['atlas', 'The Atlas', 'A crisp header with contacts alongside.', 'Modern'],
  ['banner', 'The Banner', 'A soft color panel to frame your name.', 'Creative'],
  ['outline', 'The Outline', 'A framed introduction, open sections.', 'Simple'],
  ['heritage', 'The Heritage', 'Traditional details with a lighter touch.', 'Simple'],
  ['monochrome', 'The Monochrome', 'Structured headings, understated style.', 'Compact'],
  ['accent', 'The Accent', 'A confident name and a short color rule.', 'Creative'],
  ['swiss', 'The Swiss', 'Bold type with a clear hierarchy.', 'Simple'],
  ['ledger', 'The Ledger', 'Section titles in a dedicated left margin.', 'Modern'],
  ['folio', 'The Folio', 'A portfolio feel with generous headings.', 'Creative'],
  ['technical', 'The Technical', 'Precise section labels, practical layout.', 'Compact'],
  ['academic', 'The Academic', 'A centered introduction for scholarly work.', 'Simple'],
  ['rounded', 'The Rounded', 'Softer corners with a welcoming feel.', 'Creative'],
  ['split-header', 'The Divide', 'A divided header that organizes the details.', 'Modern'],
  ['underline', 'The Underline', 'A simple signature beneath your name.', 'Simple'],
  ['serene', 'The Serene', 'Light typography and quiet rules.', 'Simple'],
  ['corner', 'The Corner', 'An architectural frame for your introduction.', 'Creative'],
  ['classic', 'The Classic', 'Familiar proportions and double rules.', 'Simple'],
  ['portrait', 'The Portrait', 'A personal introduction with a round photo.', 'Photo'],
  ['photofolio', 'The Photofolio', 'A framed photo and a balanced two-column layout.', 'Photo'],
  ['meridian', 'The Meridian', 'An offset header, generous columns, and clear hierarchy.', 'Modern'],
  ['horizon', 'The Horizon', 'A quiet teal header with a clear career timeline.', 'Creative'],
  ['scholar', 'The Scholar', 'Serif typography and restrained rules for detailed careers.', 'Simple'],
  ['brief', 'The Brief', 'A compact two-column layout for broad experience.', 'Compact'],
  ['signal', 'The Signal', 'A bold introduction paired with disciplined section labels.', 'Creative'],
  ['profile', 'The Profile', 'A portrait-led header balanced with clean text.', 'Photo'],
  ['focus', 'The Focus', 'A square portrait and a calm, editorial rhythm.', 'Photo'],
  ['contour', 'The Contour', 'A narrow accent frame and practical, readable sections.', 'Modern'],
  ['muse', 'The Muse', 'An expressive serif name with an unexpected, balanced header.', 'Creative'],
  ['ribbon', 'The Ribbon', 'A confident role band with clear, open sections.', 'Creative'],
  ['fieldnotes', 'The Fieldnotes', 'Monospaced type and drafting details for technical work.', 'Compact'],
  ['facet', 'The Facet', 'An angled introduction with a disciplined portfolio layout.', 'Creative'],
  ['columnist', 'The Columnist', 'Editorial serif type and a dedicated supporting-information column.', 'Modern'],
  ['nest', 'The Nest', 'A centered portrait and a warm, approachable rhythm.', 'Photo'],
  ['terrace', 'The Terrace', 'Quiet headings and stepped dividers that guide the reader.', 'Simple'],
  ['mosaic', 'The Mosaic', 'Geometric heading tabs and a compact two-column composition.', 'Creative'],
  ['framework', 'The Framework', 'Software engineering: clear technical scope and project evidence.', 'Modern'],
  ['vector', 'The Vector', 'Data and analytics: precise hierarchy for measurable results.', 'Compact'],
  ['labbook', 'The Labbook', 'Scientific research: methods, findings, and publications in focus.', 'Simple'],
  ['tenure', 'The Tenure', 'Academic applications: generous serif type and a scholarly rhythm.', 'Simple'],
  ['care', 'The Care', 'Nursing and healthcare: credentials and clinical experience, clearly arranged.', 'Modern'],
  ['classroom', 'The Classroom', 'Teaching and education: approachable type and room for classroom impact.', 'Modern'],
  ['counsel', 'The Counsel', 'Legal careers: a restrained brief with traditional proportions.', 'Simple'],
  ['capital', 'The Capital', 'Finance and accounting: dense, orderly, and easy to scan.', 'Compact'],
  ['strategy', 'The Strategy', 'Consulting: a structured case for leadership and business impact.', 'Modern'],
  ['director', 'The Director', 'Senior leadership: an assured introduction and open executive summary.', 'Modern'],
  ['civic', 'The Civic', 'Public service: accessible typography and clear service history.', 'Simple'],
  ['impact', 'The Impact', 'Nonprofit and community work: outcomes, programs, and people.', 'Modern'],
  ['launch', 'The Launch', 'Graduates and internships: education and projects take the lead.', 'Creative'],
  ['apprentice', 'The Apprentice', 'Skilled trades: a practical record of training and site experience.', 'Compact'],
  ['logistics', 'The Logistics', 'Operations and supply chains: disciplined columns and practical detail.', 'Compact'],
  ['welcome', 'The Welcome', 'Hospitality and customer service: a personal, welcoming introduction.', 'Photo'],
  ['campaign', 'The Campaign', 'Marketing and communications: confident type and campaign highlights.', 'Creative'],
  ['roadmap', 'The Roadmap', 'Product management: a clear narrative from decisions to delivery.', 'Modern'],
  ['byline', 'The Byline', 'Writing and journalism: a distinctive masthead and readable portfolio.', 'Creative'],
  ['atelier', 'The Atelier', 'Creative applications: expressive identity and space for selected work.', 'Creative'],
];
export const templateCategories = ['All', 'Simple', 'Modern', 'Creative', 'Photo', 'Compact'];
export const featuredTemplateIds = ['minimal','modern','studio','editorial','compact','portrait'];
export const defaultPhotoSettings={zoom:1,x:50,y:50,rotation:0};
export function normalizePhotoSettings(value={}){
  const clamp=(key,min,max)=>Number.isFinite(value?.[key])?Math.max(min,Math.min(max,value[key])):defaultPhotoSettings[key];
  return {zoom:clamp('zoom',1,3),x:clamp('x',0,100),y:clamp('y',0,100),rotation:[0,90,180,270].includes(value?.rotation)?value.rotation:0};
}
const baseStyle = {font:'Inter',size:10,margin:38,spacing:1.55,columns:1,color:'#333333'};
const presets = {
  minimal:{},
  modern:{color:'#294c79',spacing:1.6},
  editorial:{font:'Georgia',size:10.5,margin:42,spacing:1.6,color:'#494049'},
  executive:{font:'Georgia',margin:42,spacing:1.5,color:'#294c79'},
  compact:{size:9.5,margin:30,spacing:1.25},
  studio:{color:'#7354cc',margin:34,spacing:1.5},
  timeline:{color:'#2b6571',spacing:1.6,margin:40},
  atlas:{color:'#294c79',columns:2,margin:34,spacing:1.5},
  banner:{color:'#2b6571',margin:34,spacing:1.5},
  outline:{margin:42,spacing:1.6,color:'#494049'},
  heritage:{font:'Georgia',size:10.5,margin:42,spacing:1.65,color:'#56423b'},
  monochrome:{size:9.5,margin:30,spacing:1.3},
  accent:{color:'#8b4c48',spacing:1.6},
  swiss:{font:'Arial',color:'#294c79',spacing:1.45,margin:34},
  ledger:{margin:34,spacing:1.5,color:'#2b6571'},
  folio:{color:'#7354cc',size:10.5,spacing:1.65,margin:40},
  technical:{font:'Arial',size:9.5,spacing:1.3,margin:32,color:'#294c79'},
  academic:{font:'Times New Roman',size:10.5,spacing:1.65,margin:44},
  rounded:{color:'#467350',spacing:1.6,margin:36},
  'split-header':{color:'#2b6571',columns:2,margin:34,spacing:1.5},
  underline:{color:'#7354cc',margin:40,spacing:1.6},
  serene:{font:'Georgia',color:'#5c5668',margin:44,spacing:1.7},
  corner:{color:'#8b4c48',margin:36,spacing:1.5},
  classic:{font:'Times New Roman',size:10.5,margin:40,spacing:1.55},
  portrait:{color:'#294c79',spacing:1.55,margin:38},
  photofolio:{color:'#2b6571',columns:2,margin:34,spacing:1.5},
  meridian:{font:'Work Sans',color:'#294c79',columns:2,margin:38,spacing:1.5},
  horizon:{font:'Lato',color:'#246566',columns:1,margin:38,spacing:1.55},
  scholar:{font:'Merriweather',color:'#46404b',size:9.5,margin:40,spacing:1.65},
  brief:{font:'Source Sans 3',columns:2,size:9.5,margin:30,spacing:1.3,color:'#34445e'},
  signal:{font:'Manrope',color:'#6a447c',margin:34,spacing:1.5},
  profile:{font:'Open Sans',color:'#365c61',margin:38,spacing:1.55},
  focus:{font:'Lora',color:'#6b515b',columns:1,size:10,margin:40,spacing:1.6},
  contour:{font:'IBM Plex Sans',color:'#354b6e',columns:1,margin:36,spacing:1.5},
  muse:{font:'Playfair Display',color:'#593e64',size:10,columns:1,margin:42,spacing:1.6},
  ribbon:{font:'Outfit',color:'#215e75',size:10,columns:1,margin:36,spacing:1.5},
  fieldnotes:{font:'IBM Plex Mono',color:'#344a50',size:9,columns:1,margin:34,spacing:1.35},
  facet:{font:'Montserrat',color:'#304f83',size:9.5,columns:2,margin:34,spacing:1.5},
  columnist:{font:'Source Serif 4',color:'#3e4e58',size:10,columns:2,margin:38,spacing:1.55},
  nest:{font:'Nunito Sans',color:'#39664e',size:10,columns:2,margin:38,spacing:1.5},
  terrace:{font:'Libre Baskerville',color:'#4a4d58',size:9.5,columns:1,margin:42,spacing:1.65},
  mosaic:{font:'Work Sans',color:'#6b3f66',size:9.5,columns:2,margin:34,spacing:1.45},
  framework:{font:'IBM Plex Sans',size:10,margin:36,spacing:1.5,columns:2,color:'#264c65'},
  vector:{font:'Source Sans 3',size:9.5,margin:32,spacing:1.35,columns:2,color:'#244c55'},
  labbook:{font:'Source Serif 4',size:10,margin:40,spacing:1.55,columns:1,color:'#364d42'},
  tenure:{font:'Georgia',size:10,margin:44,spacing:1.65,columns:1,color:'#433e4b'},
  care:{font:'Lato',size:10,margin:38,spacing:1.55,columns:2,color:'#275e68'},
  classroom:{font:'Nunito Sans',size:10,margin:40,spacing:1.6,columns:1,color:'#3f5e48'},
  counsel:{font:'Times New Roman',size:10.5,margin:44,spacing:1.6,columns:1,color:'#343c4b'},
  capital:{font:'Arial',size:9.5,margin:34,spacing:1.35,columns:1,color:'#273e56'},
  strategy:{font:'Work Sans',size:10,margin:38,spacing:1.45,columns:2,color:'#2b405d'},
  director:{font:'Lora',size:10,margin:42,spacing:1.6,columns:1,color:'#394851'},
  civic:{font:'Open Sans',size:10,margin:40,spacing:1.55,columns:1,color:'#315c61'},
  impact:{font:'DM Sans',size:10,margin:38,spacing:1.55,columns:2,color:'#3b6253'},
  launch:{font:'Outfit',size:10,margin:38,spacing:1.5,columns:2,color:'#4c4a87'},
  apprentice:{font:'Roboto',size:10,margin:34,spacing:1.35,columns:1,color:'#465c68'},
  logistics:{font:'IBM Plex Sans',size:9.5,margin:34,spacing:1.4,columns:2,color:'#344e61'},
  welcome:{font:'Lato',size:10,margin:38,spacing:1.55,columns:1,color:'#68504a'},
  campaign:{font:'Manrope',size:10,margin:36,spacing:1.5,columns:2,color:'#764559'},
  roadmap:{font:'Inter',size:10,margin:38,spacing:1.5,columns:2,color:'#275969'},
  byline:{font:'Libre Baskerville',size:9.5,margin:42,spacing:1.65,columns:1,color:'#4b414e'},
  atelier:{font:'Montserrat',size:9.5,margin:40,spacing:1.55,columns:1,color:'#68516b'},
};
export function getTemplatePreset(id) { return {...baseStyle,...presets[id]}; }
export function templateStyleSettings(id, currentStyle, keepCurrent) {
  return keepCurrent ? {} : {...getTemplatePreset(id),layoutSettings:normalizeEditorLayout({}),sectionSpacingOverrides:{}};
}
export function filterTemplates(query='',category='All',purpose='All') {
  const words=searchTokens(query);
  return templates.filter(([id,name,description,group])=>{
    const text=searchTokens(`${name} ${description} ${group} ${templateSearchTerms(id)}`).join(' ');
    return (category==='All'||category===group)&&(purpose==='All'||purposeForTemplate(id)===purpose)&&words.every(word=>text.includes(word));
  });
}
export const bulletStyles = [
  ['disc', '• Dot'], ['circle', '◦ Circle'], ['square', '▪ Square'],
  ['dash', '– Dash'], ['arrow', '› Arrow'], ['check', '✓ Check'], ['none', 'No bullet'],
];
export const platforms = [
  ['github', 'GitHub'], ['x', 'X'], ['linkedin', 'LinkedIn'],
  ['instagram','Instagram'], ['globe', 'Website'], ['mail', 'Email'], ['link', 'Other link'], ['custom','Custom icon'],
];
const oneOf = (value, options, fallback) => options.includes(value) ? value : fallback;
const text = value => typeof value === 'string' ? value : '';
const entry = (value,index=0) => ({...Object.fromEntries(Object.keys(blankEntry()).map(key => [key, text(value?.[key])])),id:/^[\w-]{1,128}$/.test(value?.id||'')?value.id:`entry-${index}`,detailIndent:listIndent(value?.detailIndent),detailFormat:value?.detailFormat==='explicit'?'explicit':'legacy',keepTogether:value?.keepTogether!==false,...normalizeEntryDates(value)});

// Merge older local saves and portable files into the current document shape.
export function normalizeResume(data, defaults) {
  if (!data || typeof data !== 'object' || Array.isArray(data)
    || typeof data.name !== 'string' || !Array.isArray(data.experience) || !Array.isArray(data.education)) {
    throw new Error('Invalid resume');
  }
  const result = structuredClone(defaults);
  for (const key of Object.keys(defaults)) {
    if (typeof defaults[key] === 'string' && typeof data[key] === 'string') result[key] = data[key];
  }
  for (const [key, min, max] of [['size',8,14], ['margin',20,65], ['spacing',1.1,2]]) {
    if (Number.isFinite(data[key])) result[key] = Math.min(max, Math.max(min, data[key]));
  }
  result.summaryIndent=listIndent(data.summaryIndent);
  result.summaryFormat=data.summaryFormat==='explicit'?'explicit':'legacy';
  result.layoutSettings=normalizeEditorLayout(data.layoutSettings);
  result.showPhoto=typeof data.showPhoto==='boolean'?data.showPhoto:true;
  result.photoSettings=normalizePhotoSettings(data.photoSettings);
  result.dateFormat=oneOf(data.dateFormat,dateFormats.map(([key])=>key),'short');
  result.photo = typeof data.photo==='string' && data.photo.length<=1400000 && /^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(data.photo) ? data.photo : '';
  result.font = oneOf(data.font, fontFamilies, defaults.font);
  result.color = /^#[0-9a-f]{6}$/i.test(data.color) ? data.color : defaults.color;
  result.template = oneOf(data.template, templates.map(([id]) => id), defaults.template);
  result.paper = oneOf(data.paper, ['A4','Letter'], defaults.paper);
  result.columns = data.columns === 2 ? 2 : 1;
  result.visible = Object.fromEntries(Object.entries(defaults.visible).map(([key, value]) => [key, typeof data.visible?.[key] === 'boolean' ? data.visible[key] : value]));
  result.sectionTitles=Object.fromEntries(Object.entries(defaultSectionTitles).map(([key,title])=>[key,text(data.sectionTitles?.[key]).trim()||title]));
  result.experience = data.experience.map(entry);
  result.education = data.education.map(entry);
  result.showIcons = typeof data.showIcons === 'boolean' ? data.showIcons : Boolean(defaults.showIcons);
  result.sectionIcons=Object.fromEntries(['personal',...Object.keys(defaultSectionTitles)].map(key=>[key,typeof data.sectionIcons?.[key]==='boolean'?data.sectionIcons[key]:result.showIcons]));
  result.skillFormat = oneOf(data.skillFormat, ['tags','bullets','inline','circles','squares','stars','bar'], 'tags');
  result.skillSteps = ratingSteps(data.skillSteps);
  result.skillShowLevelLabel = data.skillShowLevelLabel !== false;
  result.skillRatings = Object.fromEntries(Object.entries(data.skillRatings && typeof data.skillRatings === 'object' ? data.skillRatings : {}).filter(([,value])=>ratingValue(value)!==null));
  result.skillBullet = oneOf(data.skillBullet, bulletStyles.map(([id]) => id), 'disc');
  result.profiles = (Array.isArray(data.profiles) ? data.profiles : []).map(profile => ({
    platform: oneOf(profile?.platform, platforms.map(([id]) => id), 'link'),
    label: text(profile?.label), url: text(profile?.url), showIcon: data.sectionIcons?profile?.showIcon!==false:result.showIcons&&profile?.showIcon!==false, iconUrl:safeIconUrl(text(profile?.iconUrl)),
  }));
  const sectionIdMap=new Map(),usedSectionIds=new Set();
  result.customSections = (Array.isArray(data.customSections) ? data.customSections : []).map((section, i) => {
    let stableId=typeof section?.id==='string'&&/^[\w-]{1,128}$/.test(section.id)&&!defaultSectionOrder.includes(section.id)&&!usedSectionIds.has(section.id)?section.id:`section-${i}`;
    while(usedSectionIds.has(stableId))stableId+='-copy';usedSectionIds.add(stableId);
    if(typeof section?.id==='string'&&!sectionIdMap.has(section.id))sectionIdMap.set(section.id,stableId);
    const type = oneOf(section?.type, Object.keys(sectionTypes), inferSectionType(section?.title));
    return {
      id: stableId, type, showIcon:typeof section?.showIcon==='boolean'?section.showIcon:result.showIcons, title: text(section?.title) || 'Untitled section',
      visible: section?.visible !== false,
      visualStyle: oneOf(section?.visualStyle, ratingStyles.map(([key])=>key), 'text'),
      visualSteps: ratingSteps(section?.visualSteps),
      showLevelLabel: section?.showLevelLabel !== false,
      format: oneOf(section?.format, ['bullets','paragraph'], 'bullets'),
      bullet: oneOf(section?.bullet, bulletStyles.map(([id]) => id), 'disc'),
      entries: (Array.isArray(section?.entries) ? section.entries : []).map((value,index) => {
        const item = entry(value,index);
        item.proficiency = oneOf(item.proficiency, proficiencyOptions.map(([key]) => key), '');
        return item;
      }),
    };
  });
  const remap=id=>sectionIdMap.get(id)||id;
  result.sectionOrder=normalizeSectionOrder(Array.isArray(data.sectionOrder)?data.sectionOrder.map(remap):[],result.customSections);
  const mappedColumns=Object.fromEntries(Object.entries(data.sectionColumns&&typeof data.sectionColumns==='object'?data.sectionColumns:{}).map(([id,column])=>[remap(id),column]));
  result.sectionColumns=normalizeSectionColumns(mappedColumns,result.customSections);
  result.sectionSpacingOverrides=Object.fromEntries(Object.entries(data.sectionSpacingOverrides&&typeof data.sectionSpacingOverrides==='object'?data.sectionSpacingOverrides:{}).map(([id,value])=>[remap(id),value]).filter(([id,value])=>result.sectionOrder.includes(id)&&typeof value==='number'&&Number.isFinite(value)).map(([id,value])=>[id,Math.min(60,Math.max(0,value))]));
  result.pageBreakBefore=[...new Set((Array.isArray(data.pageBreakBefore)?data.pageBreakBefore:[]).map(remap))].filter(id=>result.sectionOrder.includes(id));
  for(const line of text(data.links).split('\n').map(line=>line.trim()).filter(Boolean)){
    const match=line.match(/^([^:]+):\s+(.*)$/),url=match?match[2].trim():line,label=match?match[1].trim():line;
    if(!result.profiles.some(profile=>profile.url===url&&profile.label===label))result.profiles.push({platform:inferredIcon(line),label,url,showIcon:result.sectionIcons.links,iconUrl:''});
  }
  result.links='';
  const flags=[...Object.values(result.sectionIcons),...result.customSections.map(section=>section.showIcon),...result.profiles.map(profile=>profile.showIcon)];
  result.showIcons=flags.every(Boolean);
  return result;
}
export function safeIconUrl(value){
  const url=safeUrl(value);return /^https?:\/\//i.test(url)?url:'';
}
export const skillItems = value => value.split(/[,\n]/).map(s => s.trim()).filter(Boolean);
export function safeUrl(value) {
  const input = value.trim();
  if (!input || /\s/.test(input)) return '';
  const candidate = /^[a-z][a-z\d+.-]*:/i.test(input) ? input : `https://${input}`;
  try {
    const url = new URL(candidate);
    return ['http:','https:','mailto:','tel:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}
export function inferredIcon(value) {
  if (/github/i.test(value)) return 'github';
  if (/linkedin/i.test(value)) return 'linkedin';
  if (/instagram/i.test(value)) return 'instagram';
  if (/(^x:|twitter|\bx\.com)/i.test(value)) return 'x';
  if (/@|mailto:/i.test(value)) return 'mail';
  return 'globe';
}
