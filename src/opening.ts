type Arrival={duration:number;play:(ready:()=>void,done:()=>void)=>void;skip:()=>void};

export function mapOpening(screen:HTMLElement) {
  const root=document.documentElement;
  const loadingStatus=screen.querySelector<HTMLElement>('.loading-status');
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  const active=()=>Boolean(root.dataset.opening)&&motion.matches;
  const covered=active()
    ? Array.from(screen.parentElement?.children??[]).filter((child):child is HTMLElement=>
      child instanceof HTMLElement&&child!==screen&&!child.inert)
    : [];
  for(const element of covered)element.inert=true;
  let cancel:(()=>void)|undefined;
  const reset=()=>{
    delete root.dataset.opening;
    for(const element of covered)element.inert=false;
  };
  const finish=()=>{
    cancel=undefined;
    screen.hidden=true;
    reset();
  };
  const skip=()=>{
    if(cancel){
      cancel();
      finish();
    }else reset();
  };
  const remember=()=>{
    const key=root.dataset.opening;
    if(key&&!import.meta.env.DEV){
      try{localStorage.setItem(key,'seen');}catch{}
    }
  };
  screen.querySelector('.opening-skip')?.addEventListener('click',()=>{
    remember();
    skip();
  },{once:true});
  motion.addEventListener('change',()=>{if(!motion.matches)skip();});

  return {
    get active(){return active();},
    skip,
    async reveal(arrival?:Arrival){
      if(loadingStatus)loadingStatus.hidden=true;
      if(active()&&arrival){
        cancel=arrival.skip;
        screen.style.setProperty('--arrival-duration',arrival.duration+'ms');
        arrival.play(()=>screen.classList.add('revealing'),()=>{remember();finish();});
        return;
      }
      reset();
      screen.classList.add('loaded');
      screen.inert=true;
      await Promise.allSettled(screen.getAnimations().map(animation=>animation.finished));
      finish();
    },
  };
}
