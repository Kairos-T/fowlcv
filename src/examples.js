import { normalizeSectionOrder, normalizeSectionColumns } from './layout.js';

export const exampleExtraPoints = [
  'Turned customer feedback into clear design priorities and practical improvements.',
  'Worked closely with engineers to resolve edge cases before each release.',
  'Created accessible interaction patterns and documented them for the wider team.',
  'Facilitated workshops that helped stakeholders agree on goals and trade-offs.',
  'Tested early concepts with users and shared the findings with the product team.',
  'Improved handoff documentation to make implementation faster and more consistent.',
  'Reviewed shipped experiences and used the findings to guide the next iteration.',
  'Mentored teammates through regular design reviews and collaborative problem-solving.',
  'Defined reusable patterns for navigation, forms, and responsive page layouts.',
  'Balanced user needs with technical constraints throughout discovery and delivery.',
  'Presented product decisions clearly to partners across design, product, and engineering.',
  'Helped establish a regular cadence for research, critique, and quality reviews.',
];
const entry=(title,company,date,detail='',url='')=>({title,company,date,detail,url,proficiency:''});
export function sampleResumeVariants(base) {
  const versions=[];
  let data=structuredClone(base);
  data.summary='Product designer with a thoughtful, practical approach to research, interaction design, and the details that make digital products easier to use.';
  data.experience=data.experience.map((item,index)=>({...item,detail:item.detail.split('\n').slice(0,index?1:2).join('\n')}));
  function push(){data.sectionOrder=normalizeSectionOrder(data.sectionOrder,data.customSections);data.sectionColumns=normalizeSectionColumns(data.sectionColumns,data.customSections);versions.push(structuredClone(data))}
  function section(id,type,title,entries,column='main'){
    data.customSections.push({id,type,title,visible:true,showIcon:false,format:'bullets',bullet:'disc',entries});data.sectionColumns[id]=column;
  }
  push();
  data=structuredClone(base);push();
  data.experience.push(entry('Design Intern','Studio North','2018 — 2019','Supported research, wireframing, and interface design for small digital products.\nPrepared prototypes and presentation materials for client reviews.'));push();
  section('example-projects','projects','Selected projects',[entry('Component library','Independent project','2024','Created accessible components and reusable patterns for common product workflows.\nDocumented design decisions with practical examples for designers and developers.','https://alexmorgan.design')]);push();
  section('example-certifications','certifications','Certifications',[entry('Accessible Product Design','Design Practice Institute','2023','Practical training in inclusive research, interaction patterns, and accessibility reviews.')],'side');push();
  section('example-languages','languages','Languages',[{...entry('English','',''),proficiency:'native'},{...entry('Korean','',''),proficiency:'professional'}],'side');push();
  data.customSections.find(item=>item.id==='example-projects').entries.push(entry('Research toolkit','Open design resource','2023','Built interview guides and lightweight research templates for early-stage teams.\nRefined the toolkit through feedback from practicing designers.'));push();
  section('example-awards','awards','Awards',[entry('Community Design Recognition','Local Design Network','2022','Recognized for contributing accessible design resources and mentoring early-career designers.')],'side');push();
  data.skills+=', Accessibility, Workshop facilitation, Information architecture, Usability testing, Responsive design';push();
  section('example-learning','custom','Professional development',[entry('Research and facilitation','Ongoing learning','2024','Regular practice in moderated usability testing, synthesis, and collaborative workshops.')],'side');push();
  section('example-volunteering','volunteering','Volunteering',[entry('Design mentor','Community Design Circle','2021 — Present','Support early-career designers with portfolio reviews, interview practice, and regular feedback.')]);push();
  return versions;
}
