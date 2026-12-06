import { Vector3, type Camera } from 'three';
import type { CityMotion } from './motion';

export class RailPins {
  private readonly root=document.createElement('div');
  private readonly buttons=new Map<number,HTMLButtonElement>();
  private readonly points:{index:number;x:number;y:number}[]=[];
  private readonly projected=new Vector3();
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

  position(motion:CityMotion,camera:Camera,width:number,height:number,showPins:boolean){
    this.points.length=0;
    const shown=new Set<number>();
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
      button.hidden=false;
      button.style.transform=`translate(${Math.round(center.x)}px,${Math.round(center.y)}px)`;
    });
    for(const [index,button] of this.buttons)button.hidden=!shown.has(index);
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
