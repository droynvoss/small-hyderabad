import { Vector3, type Camera } from 'three';
import type { CityMotion } from './motion';

import { railPinPlacement } from './rail-pin-layout.mjs';

export type RailPinBounds={x:number;y:number;w:number;h:number};
type TrainPin={index:number;number:string;name:string;x:number;y:number};

export class RailPins {
  private readonly root=document.createElement('div');
  private readonly buttons=new Map<number,HTMLButtonElement>();
  private readonly points:{index:number;x:number;y:number}[]=[];
  private readonly projected=new Vector3();
  private readonly occupied:RailPinBounds[]=[];
  private readonly shown=new Set<number>();
  private readonly labels:TrainPin[]=[];
  private readonly placements=new Map<number,RailPinBounds & {anchorX:number;anchorY:number;number:string}>();
  private selected?:number;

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
           stationBounds?:readonly RailPinBounds[],pinHeight=24){
    this.points.length=0;
    this.occupied.length=0;
    this.labels.length=0;
    const shown=this.shown;
    shown.clear();
    motion.visitRailTargets((index,number,name,world)=>{
      const first=this.points.length;
      for(const point of world){
        const p=this.projected.copy(point);
        p.y+=.27;
        p.project(camera);
        if(Math.abs(p.x)>1||Math.abs(p.y)>1||Math.abs(p.z)>1)continue;
        this.points.push({index,x:(p.x*.5+.5)*width,y:(.5-p.y*.5)*height});
      }
      if((!showPins&&index!==this.selected)||this.points.length===first)return;
      const center=this.points[first+Math.floor((this.points.length-first)/2)];
      if(!stationBounds&&(center.x<32||center.x>width-32||center.y<79||center.y>height-72))return;
      this.labels.push({index,number,name,x:center.x,y:center.y});
    });
    if(!stationBounds)this.placements.clear();
    const selected=this.labels.findIndex(label=>label.index===this.selected);
    if(selected>0)this.labels.unshift(...this.labels.splice(selected,1));
    for(const label of this.labels){
      const {index,number,name}=label;
      const previous=this.placements.get(index);
      const pin=stationBounds?railPinPlacement(label,width,height,pinHeight,this.occupied,stationBounds,
        previous?.number===number?previous:undefined):
        {x:label.x,y:label.y-12,w:52,h:pinHeight};
      if(stationBounds){
        this.occupied.push(pin);
        if(!previous)this.placements.set(index,{...pin,anchorX:label.x,anchorY:label.y,number});
        else if(pin!==previous){
          previous.x=pin.x;
          previous.y=pin.y;
          previous.h=pin.h;
          previous.anchorX=label.x;
          previous.anchorY=label.y;
          previous.number=number;
        }
      }
      shown.add(index);
      let button=this.buttons.get(index);
      if(!button){
        button=document.createElement('button');
        button.type='button';
        button.className='flight-pin rail-pin';
        button.setAttribute('aria-controls','map-detail');
        button.setAttribute('aria-pressed',String(index===this.selected));
        button.addEventListener('click',()=>this.select(index));
        this.buttons.set(index,button);
        this.root.append(button);
      }
      if(button.textContent!==number){
        button.textContent=number;
        button.setAttribute('aria-label','Follow '+name);
      }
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
    for(const [index,button] of this.buttons){
      const hidden=!shown.has(index);
      if(hidden)this.placements.delete(index);
      if(button.hidden!==hidden)button.hidden=hidden;
    }
  }

  pick(x:number,y:number,radius:number) {
    let match:number|undefined,best=radius*radius;
    for(const point of this.points){
      const distance=(x-point.x)**2+(y-point.y)**2;
      if(distance>=best)continue;
      best=distance;
      match=point.index;
    }
    return match;
  }

  clear() {
    this.placements.clear();
    this.points.length=0;
    for(const button of this.buttons.values())button.hidden=true;
  }

  dispose(){this.root.remove();}
}
