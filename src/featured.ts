import { featuredLandmarks } from './explore-places';
import type { Place } from './places';

const transportCaptions:Record<string,string>={
  'rail-charlapalli':'Charlapalli Station',
  'metro-ameerpet':'Ameerpet Metro',
  'mahatma-gandhi-bus-station':'MG Bus Station',
  'kbr-park-parking-1':'KBR Rotary Parking',
};

export function primeOnIntent(button:HTMLButtonElement,id:string) {
  const prime=(event:Event)=>{
    if(event instanceof PointerEvent&&event.pointerType==='touch')return;
    button.removeEventListener('pointerdown',prime);
    button.removeEventListener('focus',prime);
    void import('./city').then(({City})=>City.primeArtwork(id)).catch(()=>{});
  };
  button.addEventListener('pointerdown',prime);
  button.addEventListener('focus',prime);
}

export function mountFeatured(places:Place[],select:(place:Place)=>void,refresh:()=>void,onToggle:()=>void) {
  const panel=document.getElementById('featured')!;
  const toggle=panel.querySelector<HTMLButtonElement>('#featured-toggle')!;
  const tabs=panel.querySelector<HTMLElement>('[role=tablist]')!;
  const list=panel.querySelector<HTMLElement>('#featured-places')!;
  const content=panel.querySelector<HTMLElement>('#featured-content')!;
  const prev=panel.querySelector<HTMLButtonElement>('#genres-prev')!;
  const next=panel.querySelector<HTMLButtonElement>('#genres-next')!;
  const compact=matchMedia('(max-width:1100px), (max-height:620px)');
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  let groups=new Map<string,Place[]>();
  let active='';
  let chosen=false;

  // A hidden gallery, including during map startup, should cost no image requests.
  const visible=new IntersectionObserver(entries=>{
    for(const {isIntersecting,target} of entries)if(isIntersecting){
      const image=target as HTMLImageElement;
      image.src=image.dataset.src!;
      visible.unobserve(image);
    }
  });

  function updateEdges(){
    if(!tabs.clientWidth)return;
    prev.disabled=tabs.scrollLeft<=1;
    next.disabled=tabs.scrollLeft+tabs.clientWidth>=tabs.scrollWidth-1;
  }
  tabs.onscroll=updateEdges;
  new ResizeObserver(updateEdges).observe(tabs);
  prev.onclick=()=>tabs.scrollBy({left:-tabs.clientWidth*.78});
  next.onclick=()=>tabs.scrollBy({left:tabs.clientWidth*.78});

  function show(name:string) {
    const names=[...groups.keys()];
    const direction=active&&groups.has(active)?Math.sign(names.indexOf(name)-names.indexOf(active)):0;
    active=name;
    for(const tab of tabs.querySelectorAll('button')){
      const selected=tab.textContent===name;
      tab.setAttribute('aria-selected',String(selected));
      tab.tabIndex=selected?0:-1;
      if(selected){
        list.setAttribute('aria-labelledby',tab.id);
        tab.scrollIntoView({block:'nearest',inline:'center'});
      }
    }
    visible.disconnect();
    list.replaceChildren();
    groups.get(name)!.forEach(place=>{
      const card=document.createElement('button');
      card.type='button';
      card.title=place.name;
      const image=new Image(192,132);
      image.alt='';
      image.decoding='async';
      image.fetchPriority='low';
      image.dataset.src=`${import.meta.env.BASE_URL}place-previews/${place.id}.webp`;
      visible.observe(image);
      const caption=document.createElement('span');
      caption.textContent=transportCaptions[place.id]??place.name;
      card.append(image,caption);
      primeOnIntent(card,place.id);
      card.onclick=()=>select(place);
      list.append(card);
    });
    list.scrollTop=0;
    if(direction&&motion.matches){
      list.getAnimations().forEach(animation=>animation.cancel());
      list.animate([{transform:`translateX(${direction*12}px)`,opacity:.65},{transform:'none',opacity:1}],
        {duration:180,easing:'ease-out'});
    }
    updateEdges();
  }

  function expand(open:boolean){
    content.inert=!open;
    toggle.setAttribute('aria-expanded',String(open));
    panel.toggleAttribute('data-expanded',open);
    onToggle();
  }
  function minimize(){
    chosen=true;
    if(panel.hasAttribute('data-expanded'))expand(false);
  }
  toggle.onclick=()=>{
    chosen=true;
    expand(!panel.hasAttribute('data-expanded'));
  };
  panel.addEventListener('focusin',refresh);
  panel.onpointerdown=refresh;
  panel.onkeydown=e=>{
    if(e.key==='Escape'){
      e.preventDefault();
      minimize();
      toggle.focus();
    }
  };
  tabs.onkeydown=e=>{
    const buttons=[...tabs.querySelectorAll('button')];
    const current=buttons.indexOf(e.target as HTMLButtonElement);
    const last=buttons.length-1;
    const index={Home:0,End:last,ArrowLeft:current?current-1:last,ArrowRight:current===last?0:current+1}[e.key];
    if(index===undefined)return;
    e.preventDefault();
    buttons[index].focus();
    buttons[index].click();
  };
  compact.onchange=()=>{if(!chosen)expand(!compact.matches);};
  expand(!compact.matches);
  function update(ids:ReadonlySet<string>){
    const byId=new Map(places.filter(place=>ids.has(place.id)).map(place=>[place.id,place]));
    const updated=new Map<string,Place[]>();
    for(const [name,keys] of Object.entries(featuredLandmarks)){
      const items=keys.filter(id=>ids.has(id)&&byId.has(id)).map(id=>byId.get(id)!);
      if(items.length)updated.set(name,items);
    }
    panel.hidden=!updated.size;
    const changed=updated.size!==groups.size||[...updated.keys()].some(name=>!groups.has(name));
    if(changed){
      tabs.replaceChildren();
      for(const name of updated.keys()){
        const tab=document.createElement('button');
        tab.id='genre-'+name;
        tab.type='button';
        tab.textContent=name;
        tab.setAttribute('role','tab');
        tab.setAttribute('aria-controls',list.id);
        tab.onclick=()=>{if(active!==name)show(name);};
        tabs.append(tab);
      }
    }
    const initial=updated.has(active)?active:updated.keys().next().value;
    const previous=groups.get(active);
    const items=updated.get(active);
    groups=updated;
    if(!initial){
      active='';
      visible.disconnect();
      list.replaceChildren();
      minimize();
    }
    else if(changed||items?.length!==previous?.length||items?.some((p,i)=>p!==previous?.[i]))show(initial);
  }
  return {update,minimize};
}
