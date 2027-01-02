import { Vector3, type Camera } from 'three';
import { chooseService, markGroup } from './service-chooser';
import type { CityMotion } from './motion';

import { railPinPlacement, pickRailSegment } from './rail-pin-layout.mjs';

export type RailPinBounds={x:number;y:number;w:number;h:number;landmark?:boolean};
type TrainPin={index:number;number:string;name:string;line?:string;x:number;y:number};

export class RailPins {
  private readonly root=document.createElement('div');
  private readonly buttons=new Map<number,HTMLButtonElement>();
  private readonly segments:{index:number;x:number;y:number;dx:number;dy:number}[]=[];
  private segmentCount=0;
  private readonly a=new Vector3();
  private readonly b=new Vector3();
  private readonly occupied:RailPinBounds[]=[];
  private readonly shown=new Set<number>();
  private readonly labels:TrainPin[]=[];
  private readonly placements=new Map<number,RailPinBounds & {anchorX:number;anchorY:number;number:string;freeSince?:number;order:number}>();
  private readonly groups=new Map<number,TrainPin[]>();
  private selected?:number;
  private order=0;

  constructor(container:HTMLElement,private readonly select:(index:number)=>void){
    this.root.className='map-labels';
    container.append(this.root);
  }

  setSelected(index?:number) {
    if(this.selected!==undefined)this.buttons.get(this.selected)?.setAttribute('aria-pressed','false');
    if(index!==undefined&&index!==this.selected)this.placements.delete(index);
    this.selected=index;
    if(index!==undefined)this.buttons.get(index)?.setAttribute('aria-pressed','true');
  }

  position(motion:CityMotion,camera:Camera,width:number,height:number,showPins:boolean,
           obstacles:readonly RailPinBounds[],pinHeight=24,wide=false,metro=false){
    const compact=metro&&wide&&(width<380||height<540);
    const touch=pinHeight===44;
    if(compact)pinHeight=30;
    this.segmentCount=0;
    this.occupied.length=0;
    this.labels.length=0;
    this.groups.clear();
    this.occupied.push(...obstacles);
    const shown=this.shown;
    shown.clear();
    motion.visitRailTargets((index,number,name,world,line)=>{
      const first=this.segmentCount;
      let total=0,mx=0,my=0,top=Infinity;
      const following=index===this.selected&&!wide;
      for(let i=0;i<world.count;i++){
        const {a,b}=world.segments[i];
        const p=this.a.copy(a).project(camera),q=this.b.copy(b).project(camera);
        if(Math.min(p.x,q.x)>1||Math.max(p.x,q.x)<-1||Math.min(p.y,q.y)>1||Math.max(p.y,q.y)<-1||
           Math.min(p.z,q.z)>1||Math.max(p.z,q.z)<-1)continue;
        const lead=following&&!line;
        if(following&&(!lead||!total))top=Math.min(top,(1-Math.max(p.y,q.y))*height*.5);
        const segment=this.segments[this.segmentCount++]??={index,x:0,y:0,dx:0,dy:0};
        segment.index=index;
        segment.x=(p.x*.5+.5)*width;
        segment.y=(.5-p.y*.5)*height;
        segment.dx=(q.x-p.x)*width*.5;
        segment.dy=(p.y-q.y)*height*.5;
        // Weight each coach by the visible portion of its centreline. Using
        // the middle array index jumps by a full coach at the screen edge.
        if(lead&&total)continue;
        const {x,y,dx,dy}=segment;
        let a0=0,a1=1;
        if(dx){a0=Math.max(a0,((dx>0?0:width)-x)/dx);a1=Math.min(a1,((dx>0?width:0)-x)/dx);}
        if(dy){a0=Math.max(a0,((dy>0?0:height)-y)/dy);a1=Math.min(a1,((dy>0?height:0)-y)/dy);}
        const weight=Math.max(0,a1-a0),t=(a0+a1)*.5;
        total+=weight;mx+=weight*(x+dx*t);my+=weight*(y+dy*t);
      }
      if((!showPins&&index!==this.selected)||this.segmentCount===first)return;
      if(total){
        const y=following?top-.34*camera.projectionMatrix.elements[5]*height*.5:my/total;
        this.labels.push({index,number,name,line,x:mx/total,y});
      }
    });
    // New trains entering the viewport cannot displace established numbers.
    // Preserve admission order even after a lower-index service appears.
    const time=performance.now();
    const rank=(index:number)=>index===this.selected?-1:this.placements.get(index)?.order??Infinity;
    this.labels.sort((a,b)=>rank(a.index)-rank(b.index));
    const leaders:TrainPin[]=[];
    for(const label of this.labels){
      if(wide&&label.index!==this.selected){
        const leader=leaders.find(p=>p.index!==this.selected&&p.line===label.line&&
          Math.abs(label.x-p.x)<(touch?90:54)&&Math.abs(label.y-p.y)<(touch?76:41));
        if(leader){
          let group=this.groups.get(leader.index);
          if(!group)this.groups.set(leader.index,group=[leader]);
          group.push(label);
          continue;
        }
      }
      leaders.push(label);
    }
    for(const label of leaders){
      const {index,number,name}=label;
      const previous=this.placements.get(index);
      const badge=wide&&index!==this.selected?7:0;
      const w=Math.max(compact?38:pinHeight,Math.ceil(number.length*7.5)+16)+2*badge;
      const pin=railPinPlacement(label,width,height,pinHeight+badge,this.occupied,[],
        previous?.number===number?previous:undefined,time,w,index===this.selected?66:48);
      if(!pin)continue;
      this.occupied.push(pin);
      if(previous?.number!==number)this.placements.set(index,{...pin,anchorX:label.x,anchorY:label.y,number,order:this.order++});
      else if(pin!==previous){
        previous.x=pin.x;
        previous.y=pin.y;
        previous.h=pin.h;
        previous.w=pin.w;
        previous.anchorX=label.x;
        previous.anchorY=label.y;
        previous.number=number;
      }
      shown.add(index);
      let button=this.buttons.get(index);
      if(!button){
        button=document.createElement('button');
        button.type='button';
        button.className='flight-pin rail-pin';
        button.setAttribute('aria-controls','map-detail');
        button.setAttribute('aria-pressed',String(index===this.selected));
        button.addEventListener('click',()=>{
          const group=this.groups.get(index);
          if(!group)return this.select(index);
          chooseService('Nearby trains',group.map(train=>({
            text:train.name,select:()=>this.select(train.index),
          })));
        });
        this.buttons.set(index,button);
        this.root.append(button);
      }
      if(button.textContent!==number)button.textContent=number;
      if(button.dataset.tip!==name){
        button.dataset.tip=name;
        if(label.line)button.dataset.line=label.line;
      }
      button.classList.toggle('compact-train',compact);

      const x=Math.round(pin.x),y=Math.round(pin.y);
      const transform=`translate(${x}px, ${y}px)`;
      const above=Math.round(label.y)>=y;
      const dx=Math.round(label.x)-x,dy=Math.round(label.y)-y+(above?0:pinHeight);
      const length=Math.round(Math.hypot(dx,dy));
      const heading=Math.round(Math.atan2(-dx,dy)*100)*.01;
      const leader=`--rail-pin-origin:${above?'100%':'0%'};--rail-pin-tail:${length}px;--rail-pin-heading:${heading}rad`;
      if(button.dataset.leader!==leader){
        button.dataset.leader=leader;
        button.style.cssText=`transform:${transform};${leader}`;
      }else if(button.style.transform!==transform)button.style.transform=transform;
    }
    if(wide){
      // A hub may occupy every short slot at a junction. Offer the
      // displaced services through the nearest surviving route badge.
      for(const label of leaders){
        if(shown.has(label.index)||label.index===this.selected)continue;
        let owner:TrainPin|undefined,best=Infinity;
        for(const candidate of leaders){
          if(!shown.has(candidate.index)||candidate.index===this.selected||candidate.line!==label.line)continue;
          const d=(candidate.x-label.x)**2+(candidate.y-label.y)**2;
          if(d<best){best=d;owner=candidate;}
        }
        if(!owner)continue;
        let group=this.groups.get(owner.index);
        if(!group)this.groups.set(owner.index,group=[owner]);
        group.push(...this.groups.get(label.index)??[label]);
      }
    }
    for(const [index,button] of this.buttons){
      if(shown.has(index))markGroup(button,this.groups.get(index)?.length??1,'trains');
      const hidden=!shown.has(index);
      if(hidden)this.placements.delete(index);
      if(button.hidden!==hidden)button.hidden=hidden;
    }
  }

  pick(x:number,y:number,radius:number) {
    return pickRailSegment(this.segments,this.segmentCount,x,y,radius);
  }

  clear() {
    this.placements.clear();
    this.segmentCount=0;
    for(const button of this.buttons.values())button.hidden=true;
  }

  dispose(){this.root.remove();}
}
