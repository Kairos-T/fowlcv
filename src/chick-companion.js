let binding=null;

export function keepChickInBounds(point,width,height){
  const left=Math.min(28,width/2),top=Math.min(30,height/2);
  return {x:Math.max(left,Math.min(Math.max(left,width-left),point.x)),y:Math.max(top,Math.min(Math.max(top,height-88),point.y))};
}
export function stepChick(position,target,seconds){
  const dx=target.x-position.x,dy=target.y-position.y,distance=Math.hypot(dx,dy);
  if(distance<.5)return {...target};
  const step=Math.min(distance,190*Math.max(0,Math.min(.05,seconds)));
  return {x:position.x+dx/distance*step,y:position.y+dy/distance*step};
}
const birdSVG=`<svg class="chick-character" width="52" height="56" viewBox="0 0 64 68" fill="none" aria-hidden="true"><ellipse class="chick-shadow" cx="31" cy="62" rx="17" ry="3" fill="#72589b" opacity=".13"/><g stroke="#715194" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path class="chick-leg chick-leg-back" d="M25 51v9h-5"/><path class="chick-leg chick-leg-front" d="M36 51v9h5"/><path d="M15 36 7 29c-1 12 8 24 23 24 14 0 22-8 22-21 0-10-6-16-15-16-8 0-14 6-16 14" fill="#ffe6a0"/><path d="M30 17c-5-5-2-9 1-7 1-6 7-4 6 1 5-3 8 2 4 6" fill="#ffdc8a"/><path d="m51 28 8 4-8 3" fill="#eeb66b"/><path class="chick-wing" d="M20 37c2 7 9 10 15 5"/><circle cx="42" cy="27" r="2.1" fill="#59406d" stroke="none"/><circle cx="44" cy="34" r="3.2" fill="#e7b89f" opacity=".65" stroke="none"/></g></svg>`;
const eggSVG=`<svg width="52" height="56" viewBox="0 0 64 68" fill="none" aria-hidden="true"><path class="chick-shell-left" d="M32 8C19 8 10 29 10 42c0 13 10 19 22 19V37l-7-4 7-8Z" fill="#fffdf7" stroke="#b7a2cc" stroke-width="2"/><path class="chick-shell-right" d="M32 8c13 0 22 21 22 34 0 13-10 19-22 19V37l7-4-7-8Z" fill="#fffdf7" stroke="#b7a2cc" stroke-width="2"/></svg>`;

export function disposeInformationCompanion(){binding?.dispose();binding=null}
export function bindInformationCompanion(){
  disposeInformationCompanion();
  const view=document.querySelector('.information-view'),mother=view?.querySelector('.information-chicken');
  if(!view||!mother)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),coarse=matchMedia('(pointer: coarse)');
  let active=false,overlay,bird,facing,status,egg,frame=0,lastFrame=0,pecking=false,hatching=false,food=[],fed=0,position={x:0,y:0},target={x:0,y:0},bounds={left:0,top:0,width:0,height:0},direction=1,pecks=0,lastPeck=0;
  const timers=new Set();
  const later=(fn,delay)=>{const id=setTimeout(()=>{timers.delete(id);if(active)fn()},delay);timers.add(id);return id};
  const clearTimers=()=>{for(const timer of timers)clearTimeout(timer);timers.clear()};
  const stopFrame=()=>{cancelAnimationFrame(frame);frame=0;lastFrame=0};
  const paint=()=>{if(!bird)return;bird.style.transform=`translate3d(${position.x-26}px,${position.y-28}px,0)`;facing.style.transform=`scaleX(${direction})`};
  const bound=point=>keepChickInBounds(point,bounds.width,bounds.height);
  const updateBounds=()=>{
    if(!active)return;
    bounds=view.getBoundingClientRect();Object.assign(overlay.style,{left:`${bounds.left}px`,top:`${bounds.top}px`,width:`${bounds.width}px`,height:`${bounds.height}px`});
    position=bound(position);target=bound(target);
    for(const crumb of food){const point=bound(crumb);crumb.x=point.x;crumb.y=point.y;crumb.node.style.left=`${point.x}px`;crumb.node.style.top=`${point.y}px`}
    paint();
  };
  const announceMeal=()=>{fed++;status.textContent=`${fed} ${fed===1?'crumb':'crumbs'} enjoyed. ${coarse.matches?'Tap':'Click'} to feed again.`};
  const removeFood=crumb=>{crumb.node.remove();food=food.filter(item=>item!==crumb)};
  const schedule=()=>{if(active&&!reduced.matches&&!document.hidden&&!frame&&!pecking&&!hatching)frame=requestAnimationFrame(tick)};
  function tick(time){
    frame=0;if(!active||document.hidden||reduced.matches||pecking||hatching)return;
    const seconds=lastFrame?Math.min((time-lastFrame)/1000,.05):1/60;lastFrame=time;
    const crumb=food[0];
    if(crumb){direction=crumb.x<position.x?-1:1;target=bound({x:crumb.x-direction*16,y:crumb.y+4})}
    const distance=Math.hypot(target.x-position.x,target.y-position.y);
    if(distance>.5){if(!crumb&&Math.abs(target.x-position.x)>1)direction=target.x>position.x?1:-1;position=stepChick(position,target,seconds);bird.classList.add('is-walking');paint()}
    else{
      bird.classList.remove('is-walking');lastFrame=0;
      if(crumb){pecking=true;bird.classList.add('is-pecking');later(()=>{removeFood(crumb);announceMeal();pecking=false;bird.classList.remove('is-pecking');schedule()},420)}
      return;
    }
    schedule();
  }
  function dropCrumb(clientX,clientY){
    if(!active)return;
    if(reduced.matches){announceMeal();return}
    const point=bound({x:Math.max(48,Math.min(bounds.width-48,clientX-bounds.left)),y:clientY-bounds.top});
    const node=document.createElement('span');node.className='chick-crumb';node.setAttribute('aria-hidden','true');node.style.left=`${point.x}px`;node.style.top=`${point.y}px`;overlay.append(node);
    if(food.length>=6)removeFood(food[food.length-1]);
    const crumb={...point,node};food.push(crumb);
    later(()=>{if(food.includes(crumb))removeFood(crumb)},20000);
    schedule();
  }
  const onMove=event=>{if(!active||reduced.matches||event.pointerType==='touch'||food.length||event.target.closest('button,a,input,select,textarea,summary'))return;target=bound({x:event.clientX-bounds.left-26,y:event.clientY-bounds.top+10});schedule()};
  const onPageClick=event=>{if(event.target.closest('button,a,input,select,textarea,summary,[contenteditable]')||window.getSelection()?.toString())return;dropCrumb(event.clientX,event.clientY)};
  const onEscape=event=>{if(active&&event.key==='Escape'&&!document.querySelector('dialog[open]')){event.preventDefault();deactivate(true)}};
  const onVisibility=()=>{if(document.hidden){stopFrame();overlay?.classList.add('is-paused')}else{overlay?.classList.remove('is-paused');schedule()}};
  const onMotion=()=>{
    if(!active)return;
    stopFrame();clearTimers();food.forEach(crumb=>crumb.node.remove());food=[];pecking=false;hatching=false;egg?.remove();egg=null;bird.classList.remove('is-pecking','is-walking','is-hatching');
    status.textContent=reduced.matches?'Your chick is taking it easy. Use Feed for a crumb.':`${coarse.matches?'Tap':'Click'} this page to drop crumbs.`;
    schedule();
  };
  const observer=new ResizeObserver(updateBounds);
  function deactivate(restoreFocus){
    active=false;stopFrame();clearTimers();observer.disconnect();overlay?.remove();overlay=null;bird=null;food=[];pecks=0;pecking=false;hatching=false;
    view.removeEventListener('pointermove',onMove);view.removeEventListener('click',onPageClick);document.removeEventListener('keydown',onEscape);document.removeEventListener('visibilitychange',onVisibility);window.removeEventListener('resize',updateBounds);reduced.removeEventListener('change',onMotion);
    if(restoreFocus&&mother.isConnected)mother.focus({preventScroll:true});
  }
  function activate(keyboard){
    active=true;fed=0;food=[];lastFrame=0;direction=1;
    overlay=document.createElement('div');overlay.className='chick-playground';overlay.innerHTML=`<div class="chick-pet" aria-hidden="true"><div class="chick-facing">${birdSVG}</div></div><aside class="chick-controls" aria-label="Your little chick"><div><strong>A little company.</strong><span class="chick-status" role="status" aria-live="polite"></span></div><button type="button" class="chick-feed">Feed</button><button type="button" class="chick-dismiss" aria-label="Send the chick home" title="Send the chick home">×</button></aside>`;
    view.append(overlay);bird=overlay.querySelector('.chick-pet');facing=overlay.querySelector('.chick-facing');status=overlay.querySelector('.chick-status');
    updateBounds();const parent=mother.getBoundingClientRect();position=bound({x:parent.left+parent.width/2-bounds.left,y:parent.bottom-bounds.top-28});target={...position};paint();
    status.textContent=reduced.matches?'Your chick is taking it easy. Use Feed for a crumb.':`${coarse.matches?'Tap':'Click'} this page to drop crumbs.`;
    overlay.querySelector('.chick-dismiss').onclick=()=>deactivate(true);
    overlay.querySelector('.chick-feed').onclick=()=>dropCrumb(bounds.left+position.x+(direction*65),bounds.top+position.y+8);
    view.addEventListener('pointermove',onMove,{passive:true});view.addEventListener('click',onPageClick);document.addEventListener('keydown',onEscape);document.addEventListener('visibilitychange',onVisibility);window.addEventListener('resize',updateBounds);reduced.addEventListener('change',onMotion);observer.observe(view);
    if(!reduced.matches){
      hatching=true;bird.classList.add('is-hatching');egg=document.createElement('div');egg.className='chick-hatching-egg';egg.setAttribute('aria-hidden','true');egg.innerHTML=eggSVG;egg.style.transform=`translate3d(${position.x-26}px,${position.y-28}px,0)`;overlay.append(egg);
      later(()=>{egg?.remove();egg=null;hatching=false;bird.classList.remove('is-hatching');schedule()},700);
    }
    if(keyboard)overlay.querySelector('.chick-feed').focus({preventScroll:true});
  }
  const onPeck=event=>{
    if(active){dropCrumb(bounds.left+position.x+60,bounds.top+position.y+8);return}
    const now=performance.now();pecks=now-lastPeck<1600?pecks+1:1;lastPeck=now;
    if(pecks===3){pecks=0;activate(event.detail===0)}
  };
  mother.addEventListener('click',onPeck);
  binding={dispose(){deactivate(false);mother.removeEventListener('click',onPeck)}};
}
