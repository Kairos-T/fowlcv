// Lay out the same page fragments for the preview and for printing. Measurements
// are made at the document's fixed paper width, independently of preview zoom.
export function paginateResume({root, html, pageStyle, template, columns, paper, margin, sectionColumns = {}, pageBreakBefore = [], fitOnly = false}) {
  const width=paper==='A4'?595:612, height=paper==='A4'?842:792;
  const source=document.createElement('div');source.innerHTML=html;
  const header=source.querySelector('.resume-header');
  const sections=[...source.querySelector('.resume-sections').children];
  const host=document.createElement('div');host.className='pagination-measure';host.setAttribute('aria-hidden','true');
  document.body.append(host);
  const frames=[], firstSeen=new WeakMap();
  function makeFrame(first=false) {
    const page=document.createElement('article');
    page.className=`resume resume-page ${template} ${columns===2?'two-columns':''} ${first?'':'continuation-page'}`;
    page.style.cssText=`${pageStyle};--page-height:${height}px;--content-width:${width-2*margin}px;height:${height}px`;
    if(first&&header)page.append(header.cloneNode(true));
    const top=document.createElement('div');top.className='resume-top';page.append(top);
    const targets={top};
    if(columns===2){
      const grid=document.createElement('div');grid.className='resume-columns';
      for(const key of ['main','side']){const column=document.createElement('div');column.className=`resume-column ${key}-column`;grid.append(column);targets[key]=column}
      page.append(grid);
    }else{const flow=document.createElement('div');flow.className='resume-flow';page.append(flow);targets.flow=flow}
    host.append(page);
    return {page,targets,sections:new Map(),wrappers:new Map()};
  }
  function frameAt(index){while(frames.length<=index)frames.push(makeFrame(frames.length===0));return frames[index]}
  function fits(frame,key){return frame.targets[key].getBoundingClientRect().bottom<=frame.page.getBoundingClientRect().top+height-margin-2}
  function prune(frame) {
    for(const node of [...frame.wrappers.values()].reverse())if(node.isConnected&&!node.childNodes.length)node.remove();
    for(const section of frame.sections.values())if(section.isConnected&&![...section.children].some(child=>child.tagName!=='H3'))section.remove();
  }
  function paginateStream(stream,key,startingPage=0) {
    let pageIndex=startingPage;
    for(const originalSection of stream) {
      if(pageBreakBefore.includes(originalSection.dataset.sectionId)){
        const frame=frameAt(pageIndex);
        if(frame.page.querySelector('.resume-header')||Object.values(frame.targets).some(target=>target.children.length))pageIndex++;
      }
      const heading=originalSection.querySelector(':scope > h3');
      let placedSection=false;
      function shell(frame) {
        let section=frame.sections.get(originalSection);
        if(!section?.isConnected){
          section=originalSection.cloneNode(false);
          if(heading){const title=heading.cloneNode(true);if(placedSection){const continued=document.createElement('small');continued.className='continued-label';continued.textContent=' (continued)';title.append(continued)}section.append(title)}
          frame.targets[key].append(section);frame.sections.set(originalSection,section);
        }
        return section;
      }
      function parentFor(path,frame=frameAt(pageIndex)) {
        let parent=shell(frame);
        for(const original of path){
          let clone=frame.wrappers.get(original);
          if(!clone?.isConnected){clone=original.cloneNode(false);if(firstSeen.has(original)&&firstSeen.get(original)<pageIndex)clone.classList.add('continued-fragment');parent.append(clone);frame.wrappers.set(original,clone)}
          parent=clone;
        }
        return parent;
      }
      function mark(path,node){placedSection=true;for(const original of [...path,node])if(original.nodeType===1&&!firstSeen.has(original))firstSeen.set(original,pageIndex)}
      function nextPage(){prune(frameAt(pageIndex));pageIndex++;frameAt(pageIndex)}
      function fitsFresh(node,path) {
        const probe=makeFrame(false), section=originalSection.cloneNode(false);
        if(heading)section.append(heading.cloneNode(true));
        probe.targets[key].append(section);let parent=section;
        for(const original of path){const clone=original.cloneNode(false);parent.append(clone);parent=clone}
        parent.append(node.cloneNode(true));const result=fits(probe,key);probe.page.remove();return result;
      }
      function placeText(node,path) {
        let remaining=node.textContent;
        while(remaining){
          const parent=parentFor(path), text=document.createTextNode('');parent.append(text);
          const tokens=remaining.match(/\S+\s*|\s+/g)||[remaining];
          let low=0, high=tokens.length;
          while(low<high){const mid=Math.ceil((low+high)/2);text.textContent=tokens.slice(0,mid).join('');if(fits(frameAt(pageIndex),key))low=mid;else high=mid-1}
          let prefix=tokens.slice(0,low).join('');
          // A single exceptionally long word may itself need to wrap over pages.
          if(!prefix&&tokens[0]?.length>100){
            let left=0,right=tokens[0].length;
            while(left<right){const mid=Math.ceil((left+right)/2);text.textContent=tokens[0].slice(0,mid);if(fits(frameAt(pageIndex),key))left=mid;else right=mid-1}
            prefix=tokens[0].slice(0,left);
          }
          if(prefix){text.textContent=prefix;mark(path,node);remaining=remaining.slice(prefix.length)}else text.remove();
          if(remaining)nextPage();
        }
      }
      function place(node,path=[]) {
        if(node.nodeType===3&&!node.textContent.trim())return;
        const parent=parentFor(path), clone=node.cloneNode(true);parent.append(clone);
        if(fits(frameAt(pageIndex),key)){mark(path,node);return}
        clone.remove();
        const inEntry=path.some(ancestor=>ancestor.classList?.contains('resume-entry'));
        const preferWholeEntry=!node.classList?.contains('resume-entry')||node.dataset.keepTogether!=='false';
        if(!inEntry&&preferWholeEntry&&fitsFresh(node,path)){
          nextPage();parentFor(path).append(node.cloneNode(true));mark(path,node);return;
        }
        if(node.nodeType===3){placeText(node,path);return}
        if(node.classList?.contains('resume-entry')){
          // Reserve enough room for the job/project heading and its first lines.
          const sample=node.cloneNode(false);
          for(const child of node.children){if(child.tagName==='UL'||child.classList.contains('entry-paragraphs')||child.classList.contains('formatted-copy'))break;sample.append(child.cloneNode(true))}
          const firstLines=document.createElement('div');firstLines.style.height='32px';sample.append(firstLines);
          parentFor(path).append(sample);const room=fits(frameAt(pageIndex),key);sample.remove();if(!room)nextPage();
        }
        if(node.childNodes.length){for(const child of node.childNodes)place(child,[...path,node])}
        else{nextPage();parentFor(path).append(node.cloneNode(true));mark(path,node)}
      }
      for(const child of originalSection.childNodes)if(child!==heading)place(child);
      prune(frameAt(pageIndex));
    }
    return pageIndex;
  }
  try {
    const columnFor=section=>sectionColumns[section.dataset.sectionId]||(['summary'].some(name=>section.classList.contains(name))?'full':['education','skills','links','languages-section'].some(name=>section.classList.contains(name))?'side':'main');
    // Most resumes and template samples fit one page. Append the complete streams
    // before reading geometry, instead of forcing layout after every entry.
    const first=frameAt(0);
    const hasBreak=sections.some(section=>pageBreakBefore.includes(section.dataset.sectionId));
    if(!hasBreak){
      for(const section of sections){
        if(![...section.children].some(child=>child.tagName!=='H3'))continue;
        const key=columns===2?(columnFor(section)==='full'?'top':columnFor(section)==='side'?'side':'main'):'flow';
        first.targets[key].append(section.cloneNode(true));
      }
    }
    const singlePage=!hasBreak&&Object.keys(first.targets).every(key=>fits(first,key));
    // Fitting examples needs only a yes/no answer, never fully split overflow.
    if(fitOnly)return singlePage?1:Infinity;
    if(!singlePage){
      first.page.remove();frames.length=0;frameAt(0);
    }
    if(!singlePage&&columns===2){
      const summaries=sections.filter(section=>columnFor(section)==='full');
      const side=sections.filter(section=>columnFor(section)==='side');
      const main=sections.filter(section=>!summaries.includes(section)&&!side.includes(section));
      const firstContentPage=paginateStream(summaries,'top');
      paginateStream(main,'main',firstContentPage);paginateStream(side,'side',firstContentPage);
    }else if(!singlePage)paginateStream(sections,'flow');
    const fragment=document.createDocumentFragment();
    frames.forEach((frame,index)=>{
      const group=document.createElement('div');group.className='resume-page-group';
      const label=document.createElement('div');label.className='page-label';
      const format=document.createElement('span');format.textContent=paper==='A4'?'A4 · 210 × 297 mm':'Letter · 8.5 × 11 in';
      const number=document.createElement('strong');number.textContent=`Page ${index+1} of ${frames.length}`;label.append(format,number);
      frame.page.setAttribute('aria-label',`Resume page ${index+1} of ${frames.length}`);
      group.append(label,frame.page);fragment.append(group);
    });
    const stage=root.closest('.paper-stage'), scrollTop=stage?.scrollTop||0;
    root.replaceChildren(fragment);if(stage)stage.scrollTop=scrollTop;
    root.dataset.pages=String(frames.length);
    return frames.length;
  } finally {host.remove()}
}
