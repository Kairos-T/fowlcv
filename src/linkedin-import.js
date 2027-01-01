import { blankEntry } from './sections.js';
import { parseResumeDate, dateRangeError } from './dates.js';
import { safeInlineUrl } from './text-formatting.js';

const MAX_TEXT=500_000,MAX_FILE=2_000_000,MAX_SELECTED=10_000_000,MAX_ZIP=64_000_000,MAX_ROWS=5000;
const supported=new Map(['Profile','Positions','Education','Skills','Certifications','Projects','Languages','EmailAddresses','PhoneNumbers','Publications','Volunteering'].map(name=>[name.toLowerCase(),name]));
const key=value=>String(value??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const clean=value=>String(value??'').replace(/\u0000/g,'').trim().slice(0,20_000);
const get=(row,...names)=>{for(const name of names){const value=clean(row[key(name)]);if(value)return value}return ''};
const decoder=new TextDecoder('utf-8');
const crcTable=Array.from({length:256},(_,index)=>{let value=index;for(let bit=0;bit<8;bit++)value=value&1?0xedb88320^(value>>>1):value>>>1;return value>>>0});
function crc32(bytes){let value=0xffffffff;for(const byte of bytes)value=crcTable[(value^byte)&255]^(value>>>8);return (value^0xffffffff)>>>0}
const newData=()=>({name:'',role:'',summary:'',email:'',phone:'',location:'',website:'',profiles:[],experience:[],education:[],skills:'',customSections:[]});
const result=()=>({data:newData(),warnings:[],recognizedSections:[]});
const recognize=(output,name)=>{if(!output.recognizedSections.includes(name))output.recognizedSections.push(name)};
const warn=(output,message)=>{if(!output.warnings.includes(message))output.warnings.push(message)};
function section(output,type,title,entries){if(!entries.length)return;const existing=output.data.customSections.find(item=>item.type===type);if(existing)existing.entries.push(...entries);else output.data.customSections.push({id:`linkedin-${type}`,type,title,visible:true,showIcon:false,format:'paragraph',bullet:'disc',entries});recognize(output,title)}
function importedDate(value){
  const text=clean(value);if(!text)return '';
  const direct=parseResumeDate(text);if(direct)return direct;
  if(/^\d{4}-\d{2}-\d{2}$/.test(text))return parseResumeDate(text.slice(0,7));
  const numeric=text.match(/^(0?[1-9]|1[0-2])[\/-](\d{4})$/);if(numeric)return `${numeric[2]}-${numeric[1].padStart(2,'0')}`;
  const named=text.match(/^([A-Za-z]+)\.?\s+\d{1,2},?\s+(\d{4})$/);return named?parseResumeDate(`${named[1]} ${named[2]}`):'';
}
function dates(start,end){
  const startDate=importedDate(start),current=/^(present|current|now|ongoing)$/i.test(clean(end)),endDate=current?'':importedDate(end);
  if((clean(start)&&!startDate)||(clean(end)&&!current&&!endDate))return {date:[clean(start),clean(end)].filter(Boolean).join(' — '),startDate:'',endDate:'',current:false,datePrecision:'month'};
  const values=[startDate,endDate].filter(Boolean);
  return {date:'',startDate,endDate,current,datePrecision:values.length&&values.every(value=>value.length===4)?'year':'month'};
}
function entry(values={}){return {...blankEntry(),...values,detailFormat:'explicit',keepTogether:true}}
function validateDates(output,item){if(dateRangeError(item))warn(output,'Some imported dates need review: the end date is not later than the start date.');if(item.date&&!item.startDate&&!item.endDate)warn(output,'Some dates could not be read and were kept as their original text. Review them before importing.');return item}
function website(value){const raw=clean(value).replace(/\s*\((?:LinkedIn|Personal|Company|Portfolio)\)\s*$/i,'');const url=safeInlineUrl(raw);return /^https?:/i.test(url)?url:''}
function profileLink(output,value,label='LinkedIn'){
  const url=website(value);if(url&&!output.data.profiles.some(item=>item.url===url))output.data.profiles.push({platform:/linkedin\.com\//i.test(url)?'linkedin':'globe',label,url,showIcon:false,iconUrl:''});
}
function proficiency(value){
  const text=clean(value).toLowerCase().replace(/[_-]+/g,' ');
  if(/native|bilingual/.test(text))return 'native';if(/full professional|\bfluent\b/.test(text))return 'fluent';if(/professional working|^professional$/.test(text))return 'professional';if(/elementary/.test(text))return 'elementary';if(/beginner/.test(text))return 'beginner';if(/conversational/.test(text))return 'conversational';return '';
}
function finalize(output){
  if(output.data.experience.length)recognize(output,'Experience');if(output.data.education.length)recognize(output,'Education');if(output.data.skills)recognize(output,'Skills');if(output.data.summary)recognize(output,'Profile');if(['name','role','email','phone','location','website'].some(key=>output.data[key])||output.data.profiles.length)recognize(output,'Personal details');
  if(!output.recognizedSections.length)throw new Error('No supported profile information was found. Paste your profile text or select the relevant LinkedIn account-data CSV files.');
  output.warnings=output.warnings.slice(0,10);return output;
}

// RFC-style quoted fields, including commas/newlines and doubled quotation marks.
export function parseLinkedInCSV(text){
  if(typeof text!=='string'||text.length>MAX_FILE)throw new Error('A profile CSV is too large. Select files smaller than 2 MB each.');
  const rows=[];let row=[],field='',quoted=false;
  const push=()=>{row.push(field);field='';if(row.some(value=>value.trim()))rows.push(row);row=[];if(rows.length>MAX_ROWS)throw new Error('A profile CSV contains too many rows. Import a smaller profile-data file.');};
  text=text.replace(/^\uFEFF/,'');
  for(let index=0;index<text.length;index++){
    const char=text[index];if(quoted){if(char==='"'&&text[index+1]==='"'){field+='"';index++}else if(char==='"')quoted=false;else field+=char}
    else if(char==='"'&&!field.trim())quoted=true;else if(char===','){row.push(field);field=''}else if(char==='\n'||char==='\r'){if(char==='\r'&&text[index+1]==='\n')index++;push()}else field+=char;
    if(field.length>20_000)throw new Error('A CSV field is too long. Shorten the profile text before importing.');
  }
  if(quoted)throw new Error('A CSV has an unfinished quoted field. Select the original file from your LinkedIn download.');
  if(field||row.length)push();return rows;
}
const headerKeys=new Set(['firstname','lastname','fullname','givenname','surname','headline','summary','about','companyname','company','title','position','description','schoolname','school','degreename','degree','fieldofstudy','name','skillname','skill','language','emailaddress','email','phonenumber','number','phone','authority','organization','organizationname','publisher','startedon','finishedon','startdate','enddate']);
function csvRecords(text){
  const rows=parseLinkedInCSV(text);let header=-1,score=0;
  rows.slice(0,25).forEach((row,index)=>{const matches=row.filter(value=>headerKeys.has(key(value))).length;if(matches>score){header=index;score=matches}});
  if(header<0)return [];
  const names=rows[header].map(key);return rows.slice(header+1).map(row=>Object.fromEntries(names.map((name,index)=>[name,clean(row[index])])));
}
function consumeCSV(output,name,text){
  const rows=csvRecords(text);if(!rows.length){warn(output,`${name}.csv contained no recognized profile rows.`);return}
  const dateFields=row=>dates(get(row,'Started On','Start Date','From'),get(row,'Finished On','End Date','To'));
  if(name==='Profile'){
    const row=rows[0];output.data.name=[get(row,'First Name','Given Name'),get(row,'Last Name','Surname')].filter(Boolean).join(' ')||get(row,'Full Name','Name');output.data.role=get(row,'Headline','Title');output.data.summary=get(row,'Summary','About');output.data.location=get(row,'Geo Location','Location','Address');output.data.email=get(row,'Email Address','Email');output.data.phone=get(row,'Phone Number','Phone');
    const sites=get(row,'Websites','Website','Website URL').match(/https?:\/\/[^\s,;\]"<>]+|(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s,;\]"<>]*)?/gi)||[];output.data.website=sites.map(website).find(Boolean)||'';profileLink(output,get(row,'Public Profile URL','Profile URL','LinkedIn URL'));recognize(output,'Personal details');
  }else if(name==='Positions')output.data.experience.push(...rows.filter(row=>get(row,'Title','Position','Company Name','Company')).map(row=>validateDates(output,entry({title:get(row,'Title','Position'),company:get(row,'Company Name','Company'),detail:get(row,'Description','Summary'),...dateFields(row)}))));
  else if(name==='Education')output.data.education.push(...rows.filter(row=>get(row,'School Name','School','Degree Name','Degree','Field Of Study')).map(row=>{const degree=get(row,'Degree Name','Degree'),field=get(row,'Field Of Study'),title=degree&&field&&!degree.toLowerCase().includes(field.toLowerCase())?`${degree}, ${field}`:degree||field;return validateDates(output,entry({title,company:get(row,'School Name','School'),detail:[get(row,'Notes','Description'),get(row,'Activities')].filter(Boolean).join('\n'),...dateFields(row)}))}));
  else if(name==='Skills')output.data.skills=[...new Set([output.data.skills,...rows.map(row=>get(row,'Name','Skill Name','Skill'))].flatMap(value=>value.split(',')).map(clean).filter(Boolean))].join(', ');
  else if(name==='EmailAddresses'){const row=rows.find(row=>/^(yes|true|1)$/i.test(get(row,'Primary','Is Primary')))||rows[0];output.data.email=get(row,'Email Address','Email')||output.data.email;}
  else if(name==='PhoneNumbers'){const row=rows[0];output.data.phone=get(row,'Phone Number','Number','Phone')||output.data.phone;}
  else if(name==='Languages')section(output,'languages','Languages',rows.filter(row=>get(row,'Name','Language')).map(row=>{const original=get(row,'Proficiency','Level'),level=proficiency(original);return entry({title:get(row,'Name','Language'),proficiency:level,detail:level?'':original})}));
  else if(name==='Certifications')section(output,'certifications','Certifications',rows.filter(row=>get(row,'Name','Title')).map(row=>validateDates(output,entry({title:get(row,'Name','Title'),company:get(row,'Authority','Issuing Organization','Organization'),credentialId:get(row,'License Number','Credential ID'),url:website(get(row,'Url','URL','Credential URL')),detail:get(row,'Description'),...dateFields(row)}))));
  else if(name==='Projects')section(output,'projects','Projects',rows.filter(row=>get(row,'Title','Name')).map(row=>validateDates(output,entry({title:get(row,'Title','Name'),company:get(row,'Role','Occupation'),detail:get(row,'Description'),url:website(get(row,'Url','URL')),...dateFields(row)}))));
  else if(name==='Publications')section(output,'publications','Publications',rows.filter(row=>get(row,'Name','Title')).map(row=>validateDates(output,entry({title:get(row,'Name','Title'),company:get(row,'Publisher'),authors:get(row,'Authors','Author'),detail:get(row,'Description'),url:website(get(row,'Url','URL')),...dates(get(row,'Published On','Publication Date'),'')}))));
  else if(name==='Volunteering')section(output,'volunteering','Volunteering',rows.filter(row=>get(row,'Role','Title','Company Name','Organization','Organization Name')).map(row=>validateDates(output,entry({title:get(row,'Role','Title'),company:get(row,'Company Name','Organization','Organization Name'),detail:[get(row,'Description'),get(row,'Cause')].filter(Boolean).join('\n'),...dateFields(row)}))));
}

const headingNames=new Map([['about','summary'],['summary','summary'],['experience','experience'],['education','education'],['skills','skills'],['top skills','skills'],['projects','projects'],['certifications','certifications'],['licenses & certifications','certifications'],['licenses and certifications','certifications'],['languages','languages'],['publications','publications'],['volunteering','volunteering'],['volunteer experience','volunteering'],['contact','contact']]);
const roleWords=/\b(engineer|developer|designer|manager|director|lead|analyst|scientist|consultant|specialist|student|officer|founder|teacher|lecturer|nurse|writer|editor|coordinator|architect|accountant|lawyer|counsel|technician|president|intern|researcher|supervisor|advisor|professor|associate)\b/i;
const ignoredLine=line=>!line||/^page\s+\d+\s+(?:of|\/)\s*\d+$/i.test(line)||/^\d+\s+(?:years?|yrs?|months?|mos?)(?:\s|$)/i.test(line)||/^(full-time|part-time|self-employed|contract|freelance|permanent|internship)$/i.test(line)||/^show (?:all|more|less)/i.test(line);
const datePattern='(?:(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\\.?\\s+)?\\d{4}(?:-\\d{2})?';
const rangePattern=new RegExp(`(${datePattern})\\s*(?:[–—-]|\\bto\\b)\\s*(present|current|now|ongoing|${datePattern})`,'i');
function nameCandidate(line){return line.length<75&&line.split(/\s+/).length>=2&&line.split(/\s+/).length<=6&&!/[\d@:/|•]/.test(line)&&!headingNames.has(line.toLowerCase())&&!roleWords.test(line)&&!/[.!?]$/.test(line)}
function textEntries(lines,type,output){
  const anchors=[];
  lines.forEach((line,index)=>{const match=line.match(rangePattern);if(match)anchors.push({index,match})});
  if(!anchors.length){const parts=lines.join('\n').split(/\n\s*\n/).map(block=>block.split('\n').filter(line=>!ignoredLine(line))).filter(block=>block.length);return parts.map(parts=>entry(type==='education'?{title:parts[1]||'',company:parts[0],detail:parts.slice(2).join('\n')}:{title:parts[0],company:parts[1]||'',detail:parts.slice(2).join('\n')}))}
  const plans=anchors.map(anchor=>{
    const headers=[];for(let index=anchor.index-1;index>=0&&headers.length<2;index--){const line=lines[index];if(ignoredLine(line))continue;if(line.length>130||/^[•▪-]\s/.test(line)||(/[.!?]$/.test(line)&&!/(?:Inc|Ltd|Co)\.$/i.test(line)))break;headers.unshift({line,index})}
    let title='',company='';if(type==='education'){company=headers[0]?.line||'';title=headers.length>1?headers[1].line:''}else if(headers.length===1)title=headers[0].line;else if(headers.length===2){if(roleWords.test(headers[0].line)&&!roleWords.test(headers[1].line)){title=headers[0].line;company=headers[1].line}else{company=headers[0].line;title=headers[1].line}}
    return {...anchor,title,company,start:headers[0]?.index??anchor.index};
  });
  return plans.map((plan,index)=>validateDates(output,entry({title:plan.title,company:plan.company,...dates(plan.match[1],plan.match[2]),detail:lines.slice(plan.index+1,plans[index+1]?.start??lines.length).filter(line=>!ignoredLine(line)).join('\n')})));
}
export function parseLinkedInText(text){
  if(typeof text!=='string'||!text.trim())throw new Error('Paste your LinkedIn profile text first.');if(text.length>MAX_TEXT)throw new Error('The pasted profile is too large. Paste only your own profile sections.');
  if(/^(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/\S+\s*$/i.test(text.trim()))throw new Error('A profile URL alone does not include your information. Copy and paste the profile text, or import your LinkedIn account-data files.');
  const output=result(),lines=text.replace(/\r\n?/g,'\n').replace(/\u0000/g,'').split('\n').map(line=>line.trim());
  const firstMain=lines.findIndex(line=>['summary','experience','education','projects','publications','volunteering'].includes(headingNames.get(line.toLowerCase()))),prefix=lines.slice(0,firstMain<0?Math.min(lines.length,30):firstMain);
  let identity=prefix.findIndex((line,index)=>nameCandidate(line)&&roleWords.test(prefix[index+1]||'')&&!headingNames.has((prefix[index+1]||'').toLowerCase()));if(identity<0)identity=prefix.findIndex(nameCandidate);
  if(identity>=0){output.data.name=prefix[identity];const after=prefix.slice(identity+1).filter(line=>!ignoredLine(line)&&!headingNames.has(line.toLowerCase()));if(after[0]&&!/@|https?:|linkedin\.com/.test(after[0]))output.data.role=after[0];if(after[1]&&!/@|https?:|linkedin\.com/.test(after[1]))output.data.location=after[1]}
  const contacts=prefix.join('\n'),email=contacts.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i),phone=contacts.replace(/\S*(?:https?:|linkedin\.com|@)\S*/gi,'').match(/(?:\+?\d[\d ().-]{6,}\d)/);if(email)output.data.email=email[0];if(phone)output.data.phone=phone[0];
  const urls=contacts.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,'').match(/(?:https?:\/\/)?(?:www\.)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s<>]*)?/gi)||[];for(const url of urls){if(/linkedin\.com\/in\//i.test(url))profileLink(output,url);else if(!output.data.website)output.data.website=website(url)}
  const blocks=new Map();let current='';
  lines.forEach((line,index)=>{const heading=headingNames.get(line.toLowerCase());if(heading){current=heading;if(!blocks.has(current))blocks.set(current,[]);return}if(index===identity){current='';return}if(current)blocks.get(current).push(line)});
  output.data.summary=(blocks.get('summary')||[]).join('\n').trim();output.data.experience=textEntries(blocks.get('experience')||[],'experience',output);output.data.education=textEntries(blocks.get('education')||[],'education',output);
  output.data.skills=[...new Set((blocks.get('skills')||[]).filter(line=>!ignoredLine(line)&&!/^\d+ endorsements?$|skill assessment|endorsed by/i.test(line)).flatMap(line=>line.replace(/^[•▪-]\s*/,'').split(/[,;]/)).map(clean).filter(Boolean))].join(', ');
  for(const [type,title] of [['projects','Projects'],['certifications','Certifications'],['publications','Publications'],['volunteering','Volunteering']])section(output,type,title,textEntries(blocks.get(type)||[],type,output));
  const languageLines=(blocks.get('languages')||[]).filter(line=>!ignoredLine(line)),languages=[];
  for(let index=0;index<languageLines.length;index++){const line=languageLines[index],match=line.match(/^(.*?)\s*\(([^)]+)\)\s*$/);let original=match?.[2]||'';if(!original&&languageLines[index+1]&&(/proficiency|working|native|bilingual|fluent|conversational|elementary|beginner/i.test(languageLines[index+1])||/^[ABC][12]$/.test(languageLines[index+1])))original=languageLines[++index];const level=proficiency(original);languages.push(entry({title:match?match[1]:line,proficiency:level,detail:original&&!level?original:''}))}
  section(output,'languages','Languages',languages);
  warn(output,'Pasted profile text is matched using English section headings. Review names, roles, organizations, dates, and section boundaries before importing.');return finalize(output);
}

function csvName(path){const basename=String(path).split(/[\\/]/).pop();if(!/\.csv$/i.test(basename))return '';return supported.get(key(basename.slice(0,-4)))||''}
async function inflate(bytes,expected){
  if(typeof DecompressionStream==='undefined')throw new Error('This browser cannot open compressed ZIP files. Extract the archive and select the relevant CSV files instead.');
  let stream;try{stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))}catch{throw new Error('This browser cannot decode this ZIP compression. Extract the archive and select its CSV files instead.')}
  const reader=stream.getReader(),parts=[];let total=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_FILE||total>expected){await reader.cancel();throw new Error('A ZIP profile file exceeds its declared size. Extract the archive and select smaller CSV files.')}parts.push(value)}}catch(error){if(/exceeds/.test(error.message))throw error;throw new Error('The ZIP archive could not be decompressed. Extract it and select the relevant CSV files instead.')}
  if(total!==expected)throw new Error('The ZIP archive contains an incomplete profile file. Download or extract it again.');const result=new Uint8Array(total);let offset=0;for(const part of parts){result.set(part,offset);offset+=part.length}return result;
}
async function zipCSVs(buffer){
  const bytes=new Uint8Array(buffer),view=new DataView(buffer);if(bytes.length>MAX_ZIP)throw new Error('The ZIP archive is too large. Extract it and select only your profile CSV files.');
  let end=-1;for(let offset=bytes.length-22;offset>=Math.max(0,bytes.length-65557);offset--)if(view.getUint32(offset,true)===0x06054b50&&offset+22+view.getUint16(offset+20,true)===bytes.length){end=offset;break}
  if(end<0)throw new Error('This is not a supported ZIP archive. Extract it and select the profile CSV files.');
  const count=view.getUint16(end+10,true),size=view.getUint32(end+12,true),start=view.getUint32(end+16,true);
  if(view.getUint16(end+4,true)||view.getUint16(end+6,true)||view.getUint16(end+8,true)!==count||count===65535||count>10000||start+size>end)throw new Error('Split or ZIP64 archives are not supported. Extract the archive and select its profile CSV files.');
  const selected=[];let offset=start,total=0;
  for(let index=0;index<count;index++){
    if(offset+46>start+size||view.getUint32(offset,true)!==0x02014b50)throw new Error('The ZIP file directory is incomplete. Extract the archive and select its CSV files.');
    const flags=view.getUint16(offset+8,true),method=view.getUint16(offset+10,true),checksum=view.getUint32(offset+16,true),compressed=view.getUint32(offset+20,true),uncompressed=view.getUint32(offset+24,true),nameLength=view.getUint16(offset+28,true),extraLength=view.getUint16(offset+30,true),commentLength=view.getUint16(offset+32,true),local=view.getUint32(offset+42,true),next=offset+46+nameLength+extraLength+commentLength;
    if(next>start+size||nameLength>2048)throw new Error('The ZIP file directory is invalid.');
    const filename=decoder.decode(bytes.subarray(offset+46,offset+46+nameLength)),name=csvName(filename);offset=next;if(!name)continue;
    if(flags&1)throw new Error('Encrypted profile files cannot be imported. Extract your ZIP normally and select the CSV files.');
    if(![0,8].includes(method))throw new Error('This ZIP compression is not supported. Extract it and select the profile CSV files.');
    if(uncompressed>MAX_FILE||total+uncompressed>MAX_SELECTED||compressed===0&&uncompressed>0||uncompressed>Math.max(4096,compressed*250))throw new Error('A ZIP profile file is too large or unusually compressed. Extract the archive and select smaller CSV files.');
    if(local+30>start||view.getUint32(local,true)!==0x04034b50)throw new Error('A ZIP profile file has an invalid header.');
    const localNameLength=view.getUint16(local+26,true),dataStart=local+30+localNameLength+view.getUint16(local+28,true);if(dataStart+compressed>start)throw new Error('A ZIP profile file is incomplete.');
    if(view.getUint16(local+6,true)&1||view.getUint16(local+8,true)!==method||decoder.decode(bytes.subarray(local+30,local+30+localNameLength))!==filename)throw new Error('A ZIP profile file does not match its directory. Extract it and select the CSV files.');
    const packed=bytes.subarray(dataStart,dataStart+compressed),content=method===0?packed:await inflate(packed,uncompressed);if(content.length!==uncompressed||crc32(content)!==checksum)throw new Error('A ZIP profile file is incomplete or damaged. Download or extract it again.');total+=content.length;selected.push({name,text:decoder.decode(content)});
  }
  return selected;
}
export async function parseLinkedInFiles(files){
  const selected=Array.from(files||[]);if(!selected.length)throw new Error('Choose profile text, LinkedIn CSV files, or an account-data ZIP.');if(selected.length>64)throw new Error('Choose no more than 64 profile files at once.');
  const output=result(),contents=[];let total=0;
  for(const file of selected){
    const filename=String(file.name||'');if(/\.pdf$/i.test(filename))throw new Error('PDF files are not imported directly. Copy the text from your LinkedIn PDF and use Paste profile text.');
    if(/\.zip$/i.test(filename)){if(file.size>MAX_ZIP)throw new Error('The ZIP archive is too large. Extract it and select only profile CSV files.');contents.push(...await zipCSVs(await file.arrayBuffer()))}
    else if(/\.txt$/i.test(filename)){if(file.size>MAX_TEXT)throw new Error('The profile text file is too large. Select a smaller file.');const text=parseLinkedInText(await file.text());merge(output,text)}
    else if(/\.csv$/i.test(filename)){const name=csvName(filename);if(!name){warn(output,'Unrelated CSV files were ignored. Only your own supported profile sections are imported.');continue}if(file.size>MAX_FILE)throw new Error('A profile CSV is too large. Select files smaller than 2 MB each.');contents.push({name,text:await file.text()})}
    else throw new Error('Choose .txt, LinkedIn profile .csv files, or a .zip account-data archive.');
  }
  contents.sort((a,b)=>(a.name==='Profile'?-1:b.name==='Profile'?1:0));
  for(const {name,text} of contents){total+=text.length;if(total>MAX_SELECTED)throw new Error('The selected profile data is too large. Import fewer files at once.');consumeCSV(output,name,text)}
  if(!contents.length&&!output.recognizedSections.length)throw new Error('No supported profile CSV files were found. Connections, messages, and other people’s data are not imported.');
  warn(output,'Review imported information before creating your resume. Missing fields are left empty.');return finalize(output);
}
function merge(output,parsed){
  for(const key of ['name','role','summary','email','phone','location','website','skills'])if(parsed.data[key])output.data[key]=parsed.data[key];
  for(const key of ['profiles','experience','education','customSections'])output.data[key].push(...parsed.data[key]);for(const name of parsed.recognizedSections)recognize(output,name);for(const warning of parsed.warnings)warn(output,warning);
}
