import * as T from 'three';
import {sitePart} from './site-props';
import type { SiteCoverage } from './site-detail-fade';
import type { SiteArt } from './site-model-kit';
import { assembly, hoist, warningLights, type Member } from './crane-rig';

export function deckLight(art:SiteArt,x:number,z:number,y:number,angle=0){
  art.box(x,z,.042,.045,.41,y,'#697372');
  art.box(x,z,.35,.082,.058,y+.387,'#757971',angle);
  art.box(x,z,.32,.099,.035,y+.351,'#fff1ce',angle,'floodlight');
  art.glow(x,z,y+.30,3.74,4.73);
}

export function workFloodlights(art:SiteArt,x:number,z:number,y:number,freeStanding=true){
  if(freeStanding)art.cylinder(x,z,.028,1.31,y,'#626d71',7);
  art.box(x,z,.47,.095,.094,y+1.25,'#606967');
  for(const side of [-1,1]){
    art.box(x+side*.177,z,.161,.15,.045,y+1.209,'#fff5d8',0,'floodlight');
  }
  art.glow(x,z,y+.98,4.48,7.2);
}

export function towerCrane(art:SiteArt,x:number,z:number,h:number,angle:number,color='#d7a456',reach=3.75,rise=0) {
  const y=art.floor(x,z);
  art.box(x,z,.54,.54,.1,y,'#ac9e88');
  for(const k of [-.069,.069])for(const l of [-.069,.069])art.box(x+k,z+l,.032,.032,h,y,color);
  for(let i=0;i<h-.21;i+=.28){
    art.beam([x-.08,y+i,z-.087],[x+.08,y+i+.27,z-.087],.022,color);
    art.beam([x+.08,y+i,z+.087],[x-.08,y+i+.27,z+.087],.022,color);
  }
  movingJib(art,x,z,y+h,angle,reach,color,rise);
}

export function movingJib(art:SiteArt,x:number,z:number,y:number,angle:number,reach:number,color:string,rise=0){
  workFloodlights(art,x,z,art.floor(x,z),false);
  art.addMachine((model,coverage)=>{
    const pivot=new T.Group(),tail=-reach*.30,phase=x*.31+z*.17;
    pivot.name='tower-jib';
    pivot.position.set(x,y,z).sub(model.position);
    const steel='#626e71',members:Member[]=[
      [[tail,0,0],[reach,rise,0],.074,color],
      [[0,.02,0],[0,.65,0],.064,color],
      [[0,.63,0],[tail,.115,0],.021,steel],[[0,.63,0],[reach,rise+.115,0],.021,steel],
      [[tail,-.053,0],[tail+.30,-.053,0],.18,'#998b7b'],
      [[.09,.046,.105],[.29,.046,.105],.168,'#527887'],
    ];
    const count=Math.ceil((reach-tail)/.245);
    for(let i=0;i<count;i++){
      const a=tail+(reach-tail)*i/count,b=tail+(reach-tail)*(i+1)/count;
      const low=rise*i/count,high=rise*(i+1)/count;
      members.push([[a,low+.122,0],[b,high+.122,0],.038,color],
        [[a,low+(i%2?.122:0),0],[b,high+(i%2?0:.122),0],.026,color]);
    }
    pivot.add(assembly(members,coverage));
    const markers=warningLights(pivot,[[tail,.16,0],[0,.69,0],[reach,rise+.16,0]],coverage);
    const lift=hoist(pivot,false,coverage);
    model.add(pivot);
    return (seconds,night)=>{
      const t=seconds*.126+phase;
      pivot.rotation.y=angle+.41*Math.sin(t);
      const at=reach*(.685+.20*Math.cos(t*1.51));
      lift(at,rise*(at-tail)/(reach-tail)-.033,.61+.275*Math.sin(t*2.28));
      markers.visible=night;
    };
  });
}

// Keep tracks fixed on the graded pad. The upper carriage swings between
// the cut and spoil pile while the arm rises and the bucket curls in.
export function siteExcavator(art:SiteArt,x:number,z:number,angle:number,lift=.065){
  const y=art.floor(x,z)+lift;
  for(const side of [-1,1]){
    art.box(x+Math.sin(angle)*side*.148,z+Math.cos(angle)*side*.148,.622,.116,.135,y,'#514f49',angle);
  }
  art.box(x,z,.42,.31,.072,y+.115,'#69685e',angle);
  art.addMachine((model,coverage)=>{
    const {cab,update}=excavatorCab(x,y,z,angle,coverage);
    cab.position.sub(model.position);
    model.add(cab);
    return update;
  });
}

export function excavatorCab(x:number,y:number,z:number,angle:number,coverage?:SiteCoverage){
  const cab=new T.Group(),boom=new T.Group(),stick=new T.Group(),bucket=new T.Group();
  const yellow='#e6a139',steel='#565e60';
  cab.name='excavator';
  cab.position.set(x,y+.185,z);
  cab.add(assembly([
    [[-.26,.085,0],[.195,.085,0],.20,yellow],
    [[-.128,.223,.113],[.069,.223,.113],.157,'#445e63'],
    [[-.124,.295,.113],[.067,.295,.113],.048,yellow],
  ],coverage));
  boom.position.set(.11,.119,-.045);
  boom.add(assembly([[[0,0,0],[.485,0,0],.078,yellow],[[.04,-.055,0],[.402,-.055,0],.028,steel]],coverage));
  stick.position.x=.485;
  stick.add(assembly([[[0,0,0],[.421,0,0],.067,yellow]],coverage));
  bucket.position.x=.421;
  bucket.add(assembly([[[0,0,0],[.136,0,0],.121,steel],[[.115,0,0],[.13,.11,0],.059,steel]],coverage));
  cab.add(boom);boom.add(stick);stick.add(bucket);
  const house=new T.Group(),arm=new T.Group();
  arm.position.set(.15,.158,0);
  house.add(arm);
  const coarse=cab.children.slice();
  let requested=false;
  const update=(seconds:number)=>{
    if(!requested&&cab.parent){
      requested=true;
      void Promise.all([
        sitePart(house,'House',.65,[0,0,0],Math.PI/2,coverage),
        sitePart(arm,'Boom',.65,[0,0,0],Math.PI/2,coverage),
      ]).then(()=>{
        for(const part of coarse)part.visible=false;
        cab.add(house);
      }).catch(()=>{ /* retain the lightweight working rig offline */ });
    }
    const t=seconds*.59+x*.16+z;
    cab.rotation.y=angle+.65*Math.cos(t);
    arm.rotation.z=.175-.145*Math.cos(2*t);
    boom.rotation.z=.766-.226*Math.cos(2*t);
    stick.rotation.z=-1.57+.23*Math.sin(t*2);
    bucket.rotation.z=-.10+.75*Math.sin(t+.5);
  };
  update(0);
  return {cab,update};
}
