import test from 'node:test';
import assert from 'node:assert/strict';
import {deflateRawSync} from 'node:zlib';
import {parseLinkedInText,parseLinkedInFiles,parseLinkedInCSV} from '../src/linkedin-import.js';
const file=(name,text)=>({name,size:Buffer.byteLength(text),text:async()=>text,arrayBuffer:async()=>Uint8Array.from(Buffer.from(text)).buffer});
const profile='First Name,Last Name,Headline,Summary,Geo Location,Websites\r\nJohn,Doe,"Software Engineer, Platform","Builds accessible tools.\nMentors teammates.",Seoul,https://john.example';
function crc(bytes){let value=0xffffffff;for(const byte of bytes){value^=byte;for(let bit=0;bit<8;bit++)value=value&1?0xedb88320^(value>>>1):value>>>1}return (value^0xffffffff)>>>0}
function zip(entries){const local=[],central=[];let offset=0;for(const item of entries){const name=Buffer.from(item.name),plain=Buffer.from(item.text),body=item.method===8?deflateRawSync(plain):plain,flags=item.flags||0,checksum=crc(plain),header=Buffer.alloc(30),directory=Buffer.alloc(46);header.writeUInt32LE(0x04034b50);header.writeUInt16LE(20,4);header.writeUInt16LE(flags,6);header.writeUInt16LE(item.method||0,8);header.writeUInt32LE(checksum,14);header.writeUInt32LE(body.length,18);header.writeUInt32LE(item.declaredSize??plain.length,22);header.writeUInt16LE(name.length,26);directory.writeUInt32LE(0x02014b50);directory.writeUInt16LE(20,4);directory.writeUInt16LE(20,6);directory.writeUInt16LE(flags,8);directory.writeUInt16LE(item.method||0,10);directory.writeUInt32LE(checksum,16);directory.writeUInt32LE(body.length,20);directory.writeUInt32LE(item.declaredSize??plain.length,24);directory.writeUInt16LE(name.length,28);directory.writeUInt32LE(offset,42);local.push(header,name,body);central.push(directory,name);offset+=header.length+name.length+body.length}const directory=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);const bytes=Buffer.concat([...local,directory,end]);return {name:'linkedin.zip',size:bytes.length,arrayBuffer:async()=>Uint8Array.from(bytes).buffer}}
test('quoted LinkedIn CSV fields preserve commas, multiline text, BOM and preludes',async()=>{
 assert.deepEqual(parseLinkedInCSV('\uFEFFName,Description\r\n"Example, Inc.","Built ""good"" tools\nwith care"'),[['Name','Description'],['Example, Inc.','Built "good" tools\nwith care']]);
 const parsed=await parseLinkedInFiles([file('Profile.csv','Notes: your exported data\n\n'+profile),file('Positions.csv','Company Name,Title,Description,Started On,Finished On\nExample Inc.,Senior Engineer,"Led delivery.\n- Mentored peers",Jan 2022,Present'),file('Education.csv','School Name,Degree Name,Start Date,End Date,Notes\nExample University,BSc Computer Science,2016,2020,Graduated'),file('Skills.csv','Name\nJavaScript\nAccessibility')]);
 assert.equal(parsed.data.name,'John Doe');assert.equal(parsed.data.role,'Software Engineer, Platform');assert.equal(parsed.data.experience[0].startDate,'2022-01');assert.equal(parsed.data.experience[0].current,true);assert.equal(parsed.data.experience[0].detailFormat,'explicit');assert.equal(parsed.data.education[0].startDate,'2016');assert.equal(parsed.data.skills,'JavaScript, Accessibility');assert.ok(parsed.recognizedSections.includes('Experience'));
});
test('account files map credentials, projects, languages, primary contacts and publications',async()=>{
 const parsed=await parseLinkedInFiles([file('Certifications.csv','Name,Authority,License Number,Started On,Finished On,Url\nExample Certificate,Example Institute,ABC123,2023,,https://example.org/credential'),file('Projects.csv','Title,Description,Started On,Finished On,Url\nAccessible site,Built a clear interface,2023-01,2023-12,https://example.org/project'),file('Languages.csv','Name,Proficiency\nEnglish,NATIVE_OR_BILINGUAL\nKorean,Limited working proficiency'),file('Email Addresses.csv','Email Address,Primary\nother@example.org,No\njohn@example.org,Yes'),file('PhoneNumbers.csv','Phone Number,Type\n+1 202 555 0123,Mobile'),file('Publications.csv','Name,Published On,Publisher,Url\nClear Interfaces,Mar 2024,Example Press,https://example.org/article')]);
 assert.equal(parsed.data.email,'john@example.org');assert.equal(parsed.data.phone,'+1 202 555 0123');const languages=parsed.data.customSections.find(section=>section.type==='languages');assert.equal(languages.entries[0].proficiency,'native');assert.equal(languages.entries[1].proficiency,'');assert.equal(languages.entries[1].detail,'Limited working proficiency');assert.equal(parsed.data.customSections.find(section=>section.type==='certifications').entries[0].credentialId,'ABC123');assert.equal(parsed.data.customSections.find(section=>section.type==='publications').entries[0].startDate,'2024-03');
});
test('pasted English profile text maps only supplied information and retains dates',()=>{
 const parsed=parseLinkedInText('Jane Doe\nProduct Designer\nSeoul, South Korea\njane@example.org\nhttps://www.linkedin.com/in/jane-doe\nAbout\nDesigns thoughtful products.\nExperience\nExample Inc.\nSenior Product Designer\nJanuary 2022 – Present (3 years)\n- Led product discovery.\nEducation\nExample University\nBA Interaction Design\n2015 - 2019\nSkills\nResearch\nPrototyping\nLanguages\nEnglish\nNative or bilingual\nKorean (Professional working)');
 assert.equal(parsed.data.name,'Jane Doe');assert.equal(parsed.data.role,'Product Designer');assert.equal(parsed.data.email,'jane@example.org');assert.equal(parsed.data.experience[0].company,'Example Inc.');assert.equal(parsed.data.experience[0].title,'Senior Product Designer');assert.equal(parsed.data.experience[0].startDate,'2022-01');assert.equal(parsed.data.education[0].title,'BA Interaction Design');assert.equal(parsed.data.customSections.find(section=>section.type==='languages').entries.length,2);assert.equal(parsed.data.customSections[0].entries[0].proficiency,'native');assert.ok(parsed.warnings.some(warning=>warning.includes('Review')));
});
test('stored ZIP imports allowlisted profile CSVs without reading unrelated people data',async()=>{
 const parsed=await parseLinkedInFiles([zip([{name:'Export/Profile.csv',text:profile},{name:'Connections.csv',text:'First Name,Last Name,Email Address\nOther,Person,private@example.org'},{name:'Messages.csv',text:'Private messages must not be imported'}])]);assert.equal(parsed.data.name,'John Doe');assert.equal(parsed.data.email,'');assert.ok(!JSON.stringify(parsed).includes('private@example.org'));
 await assert.rejects(parseLinkedInFiles([zip([{name:'Connections.csv',text:'Name\nOther person'}])]),/No supported profile CSV/);
});
test('ZIP safety bounds reject encryption, unsupported compression and oversized declarations',async()=>{
 await assert.rejects(parseLinkedInFiles([zip([{name:'Profile.csv',text:profile,flags:1}])]),/Encrypted/);
 await assert.rejects(parseLinkedInFiles([zip([{name:'Profile.csv',text:profile,method:99}])]),/compression is not supported/);
 await assert.rejects(parseLinkedInFiles([zip([{name:'Profile.csv',text:profile,declaredSize:3_000_000}])]),/too large/);
 await assert.rejects(parseLinkedInFiles([{name:'broken.zip',size:3,arrayBuffer:async()=>new Uint8Array([1,2,3]).buffer}]),/not a supported ZIP/);
});
test('unsupported and malformed inputs produce actionable errors',async()=>{
 assert.throws(()=>parseLinkedInText(''),/Paste/);assert.throws(()=>parseLinkedInCSV('Name\n"Unfinished'),/unfinished/);assert.throws(()=>parseLinkedInText('x'.repeat(500001)),/too large/);
 await assert.rejects(parseLinkedInFiles([file('profile.pdf','PDF')]),/Copy the text/);await assert.rejects(parseLinkedInFiles([file('Connections.csv','First Name,Last Name\nOther,Person')]),/No supported/);
});
test('deflated ZIP either imports correctly or explains extract-CSV fallback',async()=>{
 try{const parsed=await parseLinkedInFiles([zip([{name:'Profile.csv',text:profile,method:8}])]);assert.equal(parsed.data.name,'John Doe')}catch(error){assert.match(error.message,/browser cannot|decompressed/)}
});
test('alternate account-export headers retain degree subjects and phone numbers',async()=>{
 const parsed=await parseLinkedInFiles([file('Profile.csv','Given Name,Surname,Headline\nJane,Doe,Researcher'),file('PhoneNumbers.csv','Extension,Number,Type\n,+12025550123,Mobile'),file('Education.csv','School,Degree,Field Of Study,Start Date,End Date\nExample University,BSc,Computer Science,2018,2022'),file('Positions.csv','Company,Position,Description,Start Date,End Date\nExample Group,Analyst,Reviewed reports,2022,2024'),file('Skills.csv','Skill\nData analysis')]);
 assert.equal(parsed.data.phone,'+12025550123');assert.equal(parsed.data.education[0].title,'BSc, Computer Science');assert.equal(parsed.data.experience[0].title,'Analyst');assert.equal(parsed.data.name,'Jane Doe');assert.equal(parsed.data.skills,'Data analysis');
});
test('unreadable dates remain as original text with a review warning',async()=>{
 const parsed=await parseLinkedInFiles([file('Positions.csv','Company Name,Title,Started On,Finished On\nExample Group,Analyst,Spring 2022,Present')]);
 assert.equal(parsed.data.experience[0].date,'Spring 2022 — Present');assert.equal(parsed.data.experience[0].startDate,'');assert.ok(parsed.warnings.some(warning=>warning.includes('original text')));
});
test('a profile URL alone asks for text rather than pretending to import a profile',()=>{
 assert.throws(()=>parseLinkedInText('https://www.linkedin.com/in/jane-doe'),/URL alone/);
});
test('damaged stored ZIP entries fail their integrity check',async()=>{
 const archive=zip([{name:'Profile.csv',text:profile}]),bytes=new Uint8Array(await archive.arrayBuffer());bytes[30+'Profile.csv'.length]^=1;
 await assert.rejects(parseLinkedInFiles([{name:'damaged.zip',size:bytes.length,arrayBuffer:async()=>bytes.buffer}]),/damaged/);
});
