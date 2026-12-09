import { Vector3, type Camera } from 'three';
import type { CityMotion } from './motion';

const trainPinLifts=[0,28,56];

export type RailPinBounds={x:number;y:number;w:number;h:number};

export class RailPins {
  private readonly root=document.createElement('div');
  private readonly buttons=new Map<number,HTMLButtonElement>();
  private readonly points:{index:number;x:number;y:number}[]=[];
  private readonly projected=new Vector3();
  private readonly occupied:RailPinBounds[]=[];
  private readonly shown=new Set<number>();
  private selected?:number;

  constructor(container:HTMLElement,private readonly select:(index:number)=>void){
    this.root.className='map-labels';
    container.append(this.root);
  }

  setSelected(index?:number) {
    if(this.selected!==undefined)this.buttons.get(this.selected)?.setAttribute('aria-pressed','false');
    this.selected=index;
    if(index!==undefined)this.buttons.get(index)?.setAttribute('aria-pressed','true');
  }

  position(motion:CityMotion,camera:Camera,width:number,height:number,showPins:boolean,
           stationBounds?:readonly RailPinBounds[],pinHeight=24){
    this.points.length=0;
    this.occupied.length=0;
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
      if(center.x<32||center.x>width-32||center.y<79||center.y>height-72)return;
      let lift=0;
      if(stationBounds){
        const pin={x:center.x,y:center.y-12,w:52,h:pinHeight};
        const overlaps=(other:RailPinBounds)=>Math.abs(pin.x-other.x)<(pin.w+other.w)/2+3
          &&pin.y>other.y-other.h-3&&pin.y-pin.h<other.y+3;
        if(index!==this.selected){
          const available=trainPinLifts.find(candidate=>{
            pin.y=center.y-12-candidate;
            return pin.y-pin.h>=40&&!stationBounds.some(overlaps)&&!this.occupied.some(overlaps);
          });
          if(available===undefined)return;
          lift=available;
        }
        this.occupied.push(pin);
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
      const transform=`translate(${Math.round(center.x)}px, ${Math.round(center.y-lift)}px)`;
      if(button.style.transform!==transform)button.style.transform=transform;
      const leader=`${lift}px`;
      if(button.style.getPropertyValue('--rail-pin-lift')!==leader)button.style.setProperty('--rail-pin-lift',leader);
    });
    for(const [index,button] of this.buttons){
      const hidden=!shown.has(index);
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
    this.points.length=0;
    for(const button of this.buttons.values())button.hidden=true;
  }

  dispose(){this.root.remove();}
}
