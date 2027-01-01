export const settingsIndex = [
  {id:'linkedin-import',label:'Import from LinkedIn',description:'Paste your profile or upload your LinkedIn data export.',path:'Import',keywords:'linkedin import profile csv zip archive upload',action:'linkedin'},
  {id:'library',label:'My resumes',description:'See and open all your saved resumes.',path:'My resumes',keywords:'my resumes library versions other previous switch tabs',action:'library'},
  {id:'new-resume',label:'Create a new resume',description:'Start a separate resume with editable example information.',path:'New resume',keywords:'new create resume another version',action:'new-resume'},
  {id:'reorder',label:'Reorder sections',description:'Arrange sections and choose their columns.',path:'Design / Layout',keywords:'reorder rearrange order arrange move sort drag drop sections position',tab:'design',design:'layout',target:'#section-order'},
  {id:'margins',label:'Page margins',description:'Adjust the space around every page.',path:'Design / Layout',keywords:'margin padding whitespace page edges',tab:'design',design:'layout',target:'#margin'},
  {id:'spacing',label:'Section spacing',description:'Make your resume more compact or relaxed.',path:'Design / Layout',keywords:'spacing line height compact breathing room',tab:'design',design:'layout',target:'#spacing'},
  {id:'columns',label:'Columns',description:'Choose a one-column or two-column layout.',path:'Design / Layout',keywords:'column columns split layout sidebar',tab:'design',design:'layout',target:'#columns-control'},
  {id:'paper',label:'Paper size',description:'Switch between A4 and Letter.',path:'Design / Layout',keywords:'paper a4 letter page size print',tab:'design',design:'layout',target:'#page-layout'},
  {id:'font-size',label:'Font size',description:'Scale all resume text or reset to 10 pt.',path:'Design / Typography',keywords:'font size text larger smaller reset typography',tab:'design',design:'typography',target:'#size'},
  {id:'font',label:'Font family',description:'Choose the typeface for your resume.',path:'Design / Typography',keywords:'font family typeface typography inter arial georgia times verdana',tab:'design',design:'typography',target:'#font-picker-button'},
  {id:'date-format',label:'Date format',description:'Use MM-YYYY, month names, or another format.',path:'Design / Typography',keywords:'date format mm yyyy numeric slash iso month year',tab:'design',design:'typography',target:'[data-date-format]'},
  {id:'color',label:'Accent color',description:'Personalize headings and details.',path:'Design / Color',keywords:'color colour accent palette',tab:'design',design:'color',target:'#custom-color'},
  {id:'templates',label:'View all templates',description:'Find a template by style or category.',path:'Templates',keywords:'templates gallery simple modern creative photo compact design',action:'templates'},
  {id:'keep-style',label:'Keep my current style settings',description:'Switch templates without changing your styling.',path:'Templates',keywords:'keep current preserve style template preset settings',tab:'templates',target:'.editor [data-keep-style]'},
  {id:'personal',label:'Personal details',description:'Edit your name, title, and contact information.',path:'Content / Personal details',keywords:'name title email phone address location website contact personal',tab:'content',expanded:'personal',target:'[data-field="name"]'},
  {id:'photo',label:'Photo and crop',description:'Upload, crop, rotate, show, or hide your photo.',path:'Content / Personal details',keywords:'photo picture image avatar crop zoom rotate hide show upload',tab:'content',expanded:'personal',target:'.photo-controls'},
  {id:'icons',label:'Section and link icons',description:'Set icons globally or for individual sections.',path:'Content',keywords:'icon icons global checkbox show hide',tab:'content',expanded:'personal',target:'[data-global-icons]'},
  {id:'skills',label:'Skills and bullets',description:'Choose tags, inline text, or point form.',path:'Content / Skills',keywords:'skills bullets point form list tags inline disc dash square',tab:'content',expanded:'skills',target:'[data-skill-setting="format"]'},
  {id:'links',label:'Links and social profiles',description:'Add links, Instagram, or custom icons.',path:'Content / Links',keywords:'links github instagram linkedin social x twitter url custom icon',tab:'content',expanded:'links',target:'#add-profile'},
  {id:'dates',label:'Start and end dates',description:'Edit dates or mark an entry as ongoing.',path:'Content / Experience',keywords:'date dates start end present ongoing range',tab:'content',expanded:'experience',target:'.date-editor',fallback:'[data-add="experience"]'},
  {id:'add-section',label:'Add a section',description:'Add projects, languages, awards, and more.',path:'Content',keywords:'add new section projects languages awards certifications publications volunteering',tab:'content',expanded:'',target:'#new-section-type'},
  {id:'open',label:'Open a saved resume',description:'Import an editable FowlCV file.',path:'Content',keywords:'import open saved resume json file restore backup',tab:'content',expanded:'',target:'#import'},
  {id:'save',label:'Save an editable file',description:'Download a backup you can reopen later.',path:'Save file',keywords:'save backup download json file editable',target:'#save-file'},
  {id:'export',label:'Export PDF',description:'Save the finished resume with clickable links.',path:'Export PDF',keywords:'export pdf print download finished',target:'#export'},
  {id:'pages',label:'Review page breaks',description:'Check page count and print margins.',path:'Live preview',keywords:'preview pages breaks pagination count margins review',target:'#preview-page-summary'},
  {id:'help',label:'How to create a resume',description:'An interactive guide that highlights each control.',path:'Help',keywords:'help guide tutorial steps getting started create resume how',action:'help'},
];
export function searchSettings(query, items = settingsIndex) {
  const clean = value => value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const input=clean(query), words=input.split(/\s+/).filter(Boolean).map(word=>word.length>3&&word.endsWith('s')?word.slice(0,-1):word);
  if (!words.length) return ['reorder','font-size','templates','help'].map(id=>items.find(item=>item.id===id)).filter(Boolean);
  return items.map((item,index)=>{
    const label=clean(item.label), text=clean(`${item.label} ${item.description} ${item.path} ${item.keywords||''}`);
    const score=!words.every(word=>text.includes(word))?-1:label===input?100:label.startsWith(input)?80:label.includes(input)?65:words.filter(word=>label.includes(word)).length*12;
    return {item,index,score};
  }).filter(result=>result.score>=0).sort((a,b)=>b.score-a.score||a.index-b.index).slice(0,8).map(result=>result.item);
}
export const helpSteps = [
  {title:'Choose a starting point',text:'Browse the featured templates or open the full gallery. Use a template’s recommended settings, or tick “Keep my current style settings” to preserve your adjustments.',button:'Browse templates',setting:'templates'},
  {title:'Add your personal details',text:'Enter your name, role, email, phone number, and website. Add a photo if you want one, then crop it or hide it whenever you like.',button:'Edit personal details',setting:'personal'},
  {title:'Tell your story',text:'Fill in your experience, education, and skills. Use Add a section for projects, languages, certifications, or other achievements. Rename headings to fit your story.',button:'Add a section',setting:'add-section'},
  {title:'Arrange and personalize',text:'Open Design → Layout to reorder sections and choose columns. Adjust margins, spacing, fonts, and colors while watching the live preview.',button:'Reorder sections',setting:'reorder'},
  {title:'Review every page',text:'Check the numbered A4 or Letter pages, dates, and links. If the resume is longer than you want, edit the content or adjust spacing and font size.',button:'Review pages',setting:'pages'},
  {title:'Save and export',text:'Use My resumes to return to earlier versions. Changes save in this browser automatically. Save file downloads an editable backup. Export PDF opens the print dialog: choose Save as PDF and turn off browser headers and footers.',button:'Find export',setting:'export'},
];
