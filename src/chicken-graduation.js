const svgNamespace='http://www.w3.org/2000/svg';
const celebrations=new WeakMap();

// Draw the mortarboard in the chicken's own coordinate system. Its comb tucks
// under the cap, and the whole bird moves together rather than wearing a badge.
export function graduateChicken(bird,{duration=3200}={}){
  if(!bird)return ()=>{};
  celebrations.get(bird)?.();
  const comb=bird.querySelector('path');
  const previousVisibility=comb?.style.visibility||'';
  if(comb)comb.style.visibility='hidden';
  const cap=document.createElementNS(svgNamespace,'g');
  cap.dataset.graduationCap='';
  cap.setAttribute('aria-hidden','true');
  for(const [d,fill] of [
    ['M11.5 4.5v2.8c2 1.2 5 1.2 7 0V4.5','#fff'],
    ['m9.5 3.4 5.5-2.6 5.5 2.6L15 6Z','#fff'],
    ['M20.5 3.5v4.7m-.6 0h1.2','none'],
  ]){
    const path=document.createElementNS(svgNamespace,'path');
    path.setAttribute('d',d);path.setAttribute('fill',fill);
    path.setAttribute('stroke-width','1.35');cap.append(path);
  }
  bird.append(cap);
  let animation;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    animation=bird.animate([
      {transform:'translateY(0) rotate(-9deg)'},
      {transform:'translateY(-3px) rotate(-3deg)',offset:.45},
      {transform:'translateY(0) rotate(-9deg)'},
    ],{duration:480,easing:'cubic-bezier(.2,.7,.3,1)'});
  }
  const restore=()=>{
    clearTimeout(timer);animation?.cancel();cap.remove();
    if(comb)comb.style.visibility=previousVisibility;
    celebrations.delete(bird);
  };
  const timer=setTimeout(restore,duration);
  celebrations.set(bird,restore);
  return restore;
}
