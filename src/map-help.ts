type Renderer=typeof import('./map-tooltip').renderTip;
let render:Renderer|undefined;
let current:HTMLElement|undefined;
let timer:number|undefined;

function dismiss(){
  clearTimeout(timer);
  if(current?.getAttribute('aria-describedby')==='map-tooltip')current.removeAttribute('aria-describedby');
  current=undefined;
  render?.();
}

function show(anchor:HTMLElement,delay:number,duration?:number){
  dismiss();
  current=anchor;
  timer=window.setTimeout(async()=>{
    // A delayed import keeps React and positioning off the WebGL startup path.
    try{render??=(await import('./map-tooltip')).renderTip;}catch{return;}
    if(current!==anchor)return;
    if(!anchor.dataset.tip||!anchor.offsetWidth||document.querySelector('dialog:modal')){dismiss();return;}
    if(!anchor.hasAttribute('aria-describedby'))anchor.setAttribute('aria-describedby','map-tooltip');
    render(anchor);
    if(duration)timer=window.setTimeout(dismiss,duration);
  },delay);
}

function trigger(target:EventTarget|null){
  if(!(target instanceof Element))return;
  if(target instanceof HTMLInputElement&&target.name==='transport-focus')return target.labels?.[0];
  return target.closest<HTMLElement>('[data-tip]');
}

const seen=new Set<string>();
function firstTime(key:string){
  if(seen.has(key))return false;
  seen.add(key);
  try{
    if(localStorage.getItem(key))return false;
    localStorage.setItem(key,'1');
  }catch{/* The in-memory set still works in private browsing. */}
  return true;
}

export function explainNorth(){
  if(firstTime('map-help-north'))show(document.getElementById('compass')!,360,3000);
}

export function initMapHelp(){
  document.getElementById('map-detail')?.addEventListener('toggle',()=>{
    if(current?.id==='shuffle')dismiss();
  });
  document.addEventListener('pointerover',event=>{
    if(event.pointerType==='touch'||event.buttons)return;
    const el=trigger(event.target);
    if(el&&el!==current)show(el,350);
  });
  document.addEventListener('pointerout',event=>{
    if(current&&event.pointerType!=='touch'&&trigger(event.target)===current&&trigger(event.relatedTarget)!==current)dismiss();
  });
  document.addEventListener('focusin',event=>{
    const el=trigger(event.target);
    if(el&&event.target instanceof Element&&event.target.matches(':focus-visible'))show(el,80);
  });
  document.addEventListener('focusout',e=>{if(current&&trigger(e.target)===current)dismiss();});
  document.addEventListener('pointerdown',()=>{if(current)dismiss();},true);
  document.addEventListener('click',event=>{
    const mode=trigger(event.target);
    if(mode?.matches('.transport-picker label')&&firstTime('map-help-'+mode.getAttribute('for')))show(mode,200,2600);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&current){dismiss();event.preventDefault();}
  });
  window.addEventListener('blur',dismiss);
  window.addEventListener('resize',dismiss);
  document.addEventListener('wheel',()=>{if(current)dismiss();},{passive:true});
}
