const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
// Text stays portable in saved files; only this small, escaped markup vocabulary renders.
export function formatInline(value){
  const text=String(value??''),stack=[{html:'',mark:''}];
  const append=value=>{stack[stack.length-1].html+=value};
  const close=()=>{const node=stack.pop();append(`<${node.tag}>${node.html}</${node.tag}>`)};
  for(let index=0;index<text.length;){
    const match=text.slice(index).match(/^(\*+|\+\+|~~)/);
    if(!match){append(escapeHTML(text[index++]));continue}
    const marker=match[0],star=marker[0]==='*',unit=star?'*':marker;
    const before=text[index-1]||' ',after=text[index+marker.length]||' ';
    const canClose=!/\s/.test(before)||(marker.length>=2&&stack.length>1&&stack[stack.length-1].width>=2),canOpen=!/\s/.test(after)||marker.length>=2;
    let remaining=marker.length;
    if(canClose)while(stack.length>1&&stack[stack.length-1].mark===unit&&remaining>=stack[stack.length-1].width){remaining-=stack[stack.length-1].width;close()}
    if(canOpen)while(remaining>0&&stack.length<64){const width=star?(remaining>=2?2:1):2;if(remaining<width)break;stack.push({html:'',mark:unit,width,tag:star?(width===2?'strong':'em'):(unit==='++'?'u':'s')});remaining-=width}
    if(remaining)append(escapeHTML(unit[0].repeat(remaining)));
    index+=marker.length;
  }
  while(stack.length>1){const node=stack.pop();append(escapeHTML(node.mark[0].repeat(node.width))+node.html)}
  return stack[0].html;
}
export const listIndent=value=>Number.isFinite(Number(value))?Math.min(40,Math.max(0,Number(value))):13;
export function formattedText(value,{bullets=false,bullet='disc'}={}){
  const safeBullet=['disc','circle','square','dash','arrow','check','none'].includes(bullet)?bullet:'disc';
  const lines=String(value??'').split('\n');let html='',list='';
  const close=()=>{if(list){html+=`</${list}>`;list=''}};
  for(const line of lines){
    if(!line.trim()){close();continue}
    const marked=line.match(/^\s*(?:([-*•◦▪–])\s+|(\d+)[.)]\s+)(.*)$/);
    const type=marked?(marked[2]?'ol':'ul'):(bullets?'ul':'');
    if(type){if(list!==type){close();list=type;html+=`<${type}${type==='ul'?` class="bullet-${safeBullet}"`:marked?` start="${Math.min(Number(marked[2]),9999)}"`:''}>`}html+=`<li>${formatInline(marked?marked[3]:line)}</li>`}
    else{close();html+=`<p>${formatInline(line)}</p>`}
  }
  close();return html;
}
export function markedText(value,formats={}){
  return String(value).split('\n').map(line=>{
    const parts=line.match(/^(\s*)(.*?)(\s*)$/);if(!parts[2])return line;
    let text=parts[2];
    for(const [key,mark] of [['italic','*'],['bold','**'],['underline','++'],['strike','~~']])if(formats[key])text=mark+text+mark;
    return parts[1]+text+parts[3];
  }).join('\n');
}
export function editableText(editor){
  function inline(node){
    if(node.nodeType===3){
      const style=getComputedStyle(node.parentElement),formats={bold:Number(style.fontWeight)>=600||style.fontWeight==='bold',italic:/italic|oblique/.test(style.fontStyle),underline:false,strike:false};
      for(let parent=node.parentElement;parent&&editor.contains(parent);parent=parent.parentElement){const decoration=getComputedStyle(parent).textDecorationLine;formats.underline ||= decoration.includes('underline');formats.strike ||= decoration.includes('line-through')}
      return markedText(node.textContent.replace(/\u00a0/g,' '),formats);
    }
    if(node.nodeType!==1)return '';
    if(node.tagName==='BR')return '\n';
    return [...node.childNodes].filter(child=>!['UL','OL'].includes(child.nodeName)).map(inline).join('');
  }
  function blocks(parent){
    const lines=[];let pending='';
    const flush=()=>{if(pending){lines.push(pending.replace(/\n$/,''));pending=''}};
    for(const node of parent.childNodes){
      if(node.nodeType===1&&['UL','OL'].includes(node.tagName)){
        flush();let number=Number(node.getAttribute('start'))||1;
        for(const item of node.children){if(item.tagName!=='LI')continue;lines.push(`${node.tagName==='OL'?`${number++}. `:'- '}${inline(item).replace(/\n+$/,'')}`);for(const nested of [...item.children].filter(child=>['UL','OL'].includes(child.tagName)))lines.push(blocks({childNodes:[nested]}))}
      }else if(node.nodeType===1&&['DIV','P','H1','H2','H3','H4','BLOCKQUOTE'].includes(node.tagName)){flush();lines.push(blocks(node))}
      else pending+=inline(node);
    }
    flush();return lines.join('\n');
  }
  return blocks(editor).replace(/\n+$/,'');
}
export function bindTextFormatting(root=document,onIndent=()=>{}){
  root.querySelectorAll('textarea').forEach(input=>{
    if(input.closest('.formatted-input'))return;
    const label=input.closest('label');
    const name=[...(label?.childNodes||[])].filter(node=>node.nodeType===3).map(node=>node.textContent.trim()).filter(Boolean).join(' ')||'Resume text';
    const wrapper=document.createElement('div');wrapper.className='formatted-input';input.before(wrapper);wrapper.append(input);input.hidden=true;input.tabIndex=-1;
    const editor=document.createElement('div');editor.className='rich-text-input';editor.contentEditable='true';editor.setAttribute('role','textbox');editor.setAttribute('aria-multiline','true');editor.setAttribute('aria-label',name);editor.dataset.richEditor=input.dataset.field||input.dataset.key||'detail';editor.dataset.placeholder=input.placeholder||'Write here…';editor.spellcheck=true;
    editor.innerHTML=formattedText(input.value,{bullets:input.dataset.defaultBullets==='true'});editor.style.setProperty('--text-list-indent',`${listIndent(input.dataset.listIndent)}px`);wrapper.append(editor);
    const toolbar=document.createElement('div');toolbar.className='text-format-toolbar';toolbar.setAttribute('role','group');toolbar.setAttribute('aria-label',`${name} formatting`);
    toolbar.innerHTML=[['bold','Bold','<b>B</b>'],['italic','Italic','<i>I</i>'],['underline','Underline','<u>U</u>'],['strike','Strikethrough','<s>S</s>'],['clear','Clear formatting','Tₓ'],['bullets','Bullet list','• List'],['numbered','Numbered list','1. List'],['outdent','Reduce list indent','←'],['indent','Increase list indent','→']].filter(([action])=>input.dataset.field!=='skills'||!['bullets','numbered','outdent','indent'].includes(action)).map(([action,label,text])=>`<button type="button" data-text-format="${action}" aria-label="${label}" title="${label}">${text}</button>`).join('');wrapper.prepend(toolbar);
    const commands={clear:'removeFormat',bold:'bold',italic:'italic',underline:'underline',strike:'strikeThrough',bullets:'insertUnorderedList',numbered:'insertOrderedList'};
    let savedRange=null;
    const capture=()=>{const selection=window.getSelection();if(selection?.rangeCount&&editor.contains(selection.anchorNode)&&editor.contains(selection.focusNode))savedRange=selection.getRangeAt(0).cloneRange()};
    const updateToolbar=()=>{for(const button of toolbar.querySelectorAll('button'))if(commands[button.dataset.textFormat]&&button.dataset.textFormat!=='clear')button.setAttribute('aria-pressed',String(editor.contains(window.getSelection()?.anchorNode)&&document.queryCommandState(commands[button.dataset.textFormat])))};
    const sync=()=>{const value=editableText(editor);if(value!==input.value){input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}))}capture();updateToolbar()};
    const restore=()=>{editor.focus({preventScroll:true});const selection=window.getSelection();selection.removeAllRanges();if(savedRange&&editor.contains(savedRange.commonAncestorContainer))selection.addRange(savedRange);else{const range=document.createRange();range.selectNodeContents(editor);range.collapse(false);selection.addRange(range)}};
    const apply=action=>{
      if(['indent','outdent'].includes(action)){const value=listIndent(listIndent(input.dataset.listIndent)+(action==='indent'?4:-4));input.dataset.listIndent=value;editor.style.setProperty('--text-list-indent',`${value}px`);onIndent(input,value);return}
      restore();document.execCommand('styleWithCSS',false,false);document.execCommand(commands[action],false,null);sync();
    };
    toolbar.querySelectorAll('button').forEach(button=>{button.onpointerdown=event=>{capture();event.preventDefault()};button.onclick=event=>{event.preventDefault();apply(button.dataset.textFormat)}});
    editor.oninput=sync;editor.onkeyup=()=>{capture();updateToolbar()};editor.onpointerup=capture;editor.onblur=capture;
    editor.onpaste=event=>{event.preventDefault();document.execCommand('insertText',false,event.clipboardData.getData('text/plain'));sync()};
    editor.ondrop=event=>{event.preventDefault();const text=event.dataTransfer.getData('text/plain');if(text){restore();document.execCommand('insertText',false,text);sync()}};
    editor.onkeydown=event=>{if(!(event.ctrlKey||event.metaKey)||event.altKey)return;const action=({b:'bold',i:'italic',u:'underline'})[event.key.toLowerCase()];if(action){event.preventDefault();event.stopPropagation();capture();apply(action)}};
  });
}
