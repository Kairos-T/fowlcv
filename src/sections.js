import { blankDates } from './dates.js';
// Field definitions keep each section's form, preview, and saved document consistent.
export const proficiencyOptions = [
  ['', 'Choose proficiency'], ['beginner', 'Beginner'], ['elementary', 'Elementary'],
  ['conversational', 'Conversational'], ['professional', 'Professional working'],
  ['fluent', 'Full professional'], ['native', 'Native or bilingual'],
];
export const sectionTypes = {
  projects: {
    title:'Projects', item:'project', hint:'Show what you built, your role, and the impact of your work.',
    fields:[['title','Project name','e.g. FowlCV'],['company','Your role','e.g. Creator & developer'],['date','Dates','e.g. 2025 — Present'],['detail','Contributions','What did you build or achieve?','textarea']],
    optional:[['url','Project URL','https://example.com','url']],
  },
  certifications: {
    title:'Certifications', item:'certification', hint:'Add the credential, who issued it, and when you earned it.',
    fields:[['title','Certification name','e.g. AWS Certified Cloud Practitioner'],['company','Issuing organization','e.g. Amazon Web Services'],['date','Date earned','e.g. June 2025']],
    optional:[['credentialId','Credential ID','e.g. ABC-123'],['url','Credential URL','https://example.com/credential','url'],['detail','Additional details','Topics covered or expiration date','textarea']],
  },
  volunteering: {
    title:'Volunteering', item:'volunteer role', hint:'Highlight the causes you support and the difference you made.',
    fields:[['title','Volunteer role','e.g. Community mentor'],['company','Organization','e.g. Code for Good'],['date','Dates','e.g. 2023 — Present'],['detail','Contributions','Describe your responsibilities and impact','textarea']],
    optional:[['url','Organization URL','https://example.com','url']],
  },
  publications: {
    title:'Publications', item:'publication', hint:'Include articles, books, papers, or other published work.',
    fields:[['title','Publication title','e.g. Designing for accessibility'],['company','Journal or publisher','e.g. Design Review'],['date','Publication date','e.g. March 2025']],
    optional:[['authors','Authors','e.g. John Doe, Jane Doe'],['url','Publication URL or DOI link','https://doi.org/...','url'],['detail','Summary','A brief overview of the publication','textarea']],
  },
  awards: {
    title:'Awards', item:'award', hint:'Share recognition for your work and achievements.',
    fields:[['title','Award name','e.g. Emerging Designer Award'],['company','Awarding organization','e.g. Design Council'],['date','Date received','e.g. September 2025']],
    optional:[['detail','Description','What was the award for?','textarea'],['url','Award URL','https://example.com','url']],
  },
  languages: {
    title:'Languages', item:'language', hint:'Choose how confidently you use each language. Leave proficiency blank to show the language alone.',
    fields:[['title','Language','e.g. English'],['proficiency','Proficiency','','select']],
    optional:[['detail','Notes','e.g. JLPT N2 or experience presenting to clients','textarea']],
    listFormatting:false,
  },
  custom: {
    title:'Custom section', item:'entry', hint:'Name this section and add any other experience you want to share.',
    fields:[['title','Entry title','Give this entry a title'],['company','Subtitle or organization','Optional supporting information'],['date','Dates','e.g. 2024 — 2025'],['detail','Description','Tell the reader more','textarea']],
    optional:[['url','Reference URL','https://example.com','url']],
  },
};
export function inferSectionType(title) {
  return Object.keys(sectionTypes).find(type => sectionTypes[type].title.toLowerCase() === String(title).toLowerCase()) || 'custom';
}
export function blankEntry() {
  return {id:globalThis.crypto?.randomUUID?.()||`entry-${Date.now()}-${Math.random().toString(36).slice(2)}`,title:'',company:'',date:'',url:'',detail:'',detailFormat:'explicit',proficiency:'',credentialId:'',authors:'',...blankDates()};
}
export const proficiencyLabel = value => value ? proficiencyOptions.find(([key]) => key === value)?.[1] || '' : '';

export const defaultSectionTitles={summary:'Profile',experience:'Experience',education:'Education',skills:'Skills',links:'Links'};
