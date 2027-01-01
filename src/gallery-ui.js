// Prepare at most three font families concurrently, then measure one preview per
// frame. Closing or filtering the gallery discards obsolete queued jobs.
export function createGalleryPreviewQueue({prepare,render,cached,onReady}){
  let current=null,preparing=0;
  function cancel(){
    if(!current)return;
    current.cancelled=true;current.observer?.disconnect();
    cancelAnimationFrame(current.frame);clearTimeout(current.timer);current=null;
  }
  const active=context=>current===context&&!context.cancelled&&context.dialog.open;
  function insert(context,job,html){
    if(!active(context)||!job.box.isConnected||!html)return;
    const parent=job.box.parentElement;
    job.box.outerHTML=html;onReady(parent);
  }
  function scheduleRender(context){
    if(!active(context)||context.frame||context.timer||!context.ready.length)return;
    context.frame=requestAnimationFrame(()=>{
      context.frame=0;
      context.timer=setTimeout(()=>{
        context.timer=0;if(!active(context))return;
        context.ready.sort((a,b)=>priority(context,a)-priority(context,b));
        const job=context.ready.shift();
        if(job.box.isConnected&&job.box.getBoundingClientRect().width)insert(context,job,cached(job.id,job.inspection)||render(job.id,job.inspection));
        context.ready=context.ready.filter(next=>{const html=cached(next.id,next.inspection);if(html){insert(context,next,html);return false}return next.box.isConnected});
        scheduleRender(context);pump();
      },0);
    });
  }
  function pump(){
    const context=current;if(!context||!active(context))return;
    context.waiting.sort((a,b)=>priority(context,a)-priority(context,b));
    while(preparing<3&&context.waiting.length){
      const job=context.waiting.shift();if(!job.box.isConnected)continue;
      const html=cached(job.id,job.inspection);
      if(html){insert(context,job,html);continue}
      preparing++;
      Promise.resolve(prepare(job.id)).then(()=>{
        if(active(context)&&job.box.isConnected){context.ready.push(job);scheduleRender(context)}
      }).catch(()=>{
        if(active(context)&&job.box.isConnected)job.box.textContent='Preview unavailable';
      }).finally(()=>{preparing--;pump()});
    }
  }
  function mount(dialog,grid,inspector){
    cancel();
    const context={dialog,grid,cancelled:false,waiting:[],ready:[],queued:new Set(),frame:0,timer:0};current=context;
    const enqueue=(box,priority=1)=>{
      if(!box||context.queued.has(box)||!box.isConnected||!box.getBoundingClientRect().width)return;
      context.queued.add(box);
      const job={box,id:box.dataset.lazyTemplate,inspection:box.dataset.inspection==='true',priority};
      const html=cached(job.id,job.inspection);
      if(html)insert(context,job,html);else context.waiting.push(job);
    };
    context.observer=new IntersectionObserver(entries=>{
      if(!active(context))return;
      const bounds=grid.getBoundingClientRect();
      for(const entry of entries)if(entry.isIntersecting){context.observer.unobserve(entry.target);const box=entry.boundingClientRect;enqueue(entry.target,box.bottom>bounds.top&&box.top<bounds.bottom?1:2)}
      pump();
    },{root:grid,rootMargin:'1200px 0px'});
    grid.querySelectorAll('[data-lazy-template]').forEach(box=>context.observer.observe(box));
    inspector?.querySelectorAll('[data-lazy-template]').forEach(box=>enqueue(box,0));
    pump();
  }
  return{mount,cancel};
}

// Re-evaluate queued work against the current viewport. Fast scrolling should
// prepare the templates the user reaches, ahead of rows they already passed.
function priority(context,job){
  if(job.inspection)return -1;
  const bounds=context.grid.getBoundingClientRect(),box=job.box.getBoundingClientRect();
  if(box.bottom>=bounds.top&&box.top<=bounds.bottom)return 0;
  return 1+Math.max(bounds.top-box.bottom,box.top-bounds.bottom)/Math.max(1,bounds.height);
}

export const isCompactInterface=()=>matchMedia('(max-width:640px), (pointer:coarse) and (max-width:950px) and (max-height:500px)').matches;
