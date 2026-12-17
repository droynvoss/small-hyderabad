type Point = {x:number;y:number};
export type TouchFrame = Point & {distance:number;angle:number;fingers:number};

function frame(points:Map<number,Point>):TouchFrame {
  const [a,b]=points.values();
  if(!b)return {...a,distance:0,angle:0,fingers:1};
  const dx=b.x-a.x,dy=b.y-a.y;
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(dx,dy),angle:Math.atan2(dy,dx),fingers:2};
}

export function bindMapTouch(element:HTMLElement, tap:(event:PointerEvent)=>void,
  start:()=>void, move:(previous:TouchFrame,next:TouchFrame)=>void, signal:AbortSignal) {
  const points=new Map<number,Point>();
  let origin:TouchFrame|undefined, dragging=false, onControl=false, suppressClickUntil=0;
  const options={capture:true,signal};

  const reset=()=>{
    points.clear();
    origin=undefined;
    dragging=onControl=false;
  };
  // A pin may leave the DOM mid-touch. Its release then misses the map.
  // Keep taps on the original button, but capture drags on the stable map.
  const captureDrags=()=>{
    for(const id of points.keys()){
      if(element.ownerDocument.contains(element)&&!element.hasPointerCapture(id)){
        try{element.setPointerCapture(id);}catch{/* Pointer already ended. */}
      }
    }
  };
  const doc=element.ownerDocument;
  doc.defaultView?.addEventListener('blur',reset,{signal});
  doc.addEventListener('visibilitychange',reset,{signal});
  element.addEventListener('pointerdown',event=>{
    if(event.pointerType!=='touch')return;
    event.stopPropagation();
    if(event.isPrimary)reset();
    points.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(points.size===1){
      origin=frame(points);
      dragging=false;
      suppressClickUntil=0;
      onControl=event.target instanceof Element&&Boolean(event.target.closest('button, a'));
    }else{
      captureDrags();
      if(!dragging){dragging=true;start();}
    }
  },options);

  // A fast pan can still arm Chrome's fling tap suppression despite
  // touch-action: none. Consume only map motion, leaving native taps and
  // scrolling in the surrounding cards and dialogs alone.
  element.addEventListener('touchmove',event=>{
    if(event.cancelable)event.preventDefault();
  },{passive:false,signal});

  element.addEventListener('pointermove',event=>{
    if(!points.has(event.pointerId))return;
    event.stopPropagation();
    const previous=frame(points);
    points.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(points.size>2)return;
    const next=frame(points);
    if(!dragging&&origin){
      if(Math.hypot(next.x-origin.x,next.y-origin.y)<6)return;
      dragging=true;
      captureDrags();
      start();
      move(origin,next);
      return;
    }
    move(previous,next);
  },options);

  const release=(event:PointerEvent)=>{
    if(!points.delete(event.pointerId))return;
    event.stopPropagation();
    if(points.size)return;
    if(dragging||event.type==='pointercancel')suppressClickUntil=performance.now()+400;
    else if(!onControl&&origin&&Math.hypot(event.clientX-origin.x,event.clientY-origin.y)<6)tap(event);
    origin=undefined;
  };
  const outside=(event:PointerEvent)=>{
    if(!points.has(event.pointerId)||event.composedPath().includes(element))return;
    points.delete(event.pointerId);
    if(!points.size)reset();
  };
  doc.addEventListener('pointerup',outside,options);
  doc.addEventListener('pointercancel',outside,options);
  element.addEventListener('pointerup',release,options);
  element.addEventListener('pointercancel',release,options);
  element.addEventListener('click',event=>{
    const pointer=event as PointerEvent;
    if(!event.detail||(pointer.pointerType&&pointer.pointerType!=='touch')||performance.now()>suppressClickUntil)return;
    event.preventDefault();
    event.stopImmediatePropagation();
  },options);
}
