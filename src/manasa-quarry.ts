import { pointInPolygon, project, seededRandom } from './geo.mjs';
import { middle, type Ring, type SiteArt } from './site-model-kit';
import { along } from './southeast-art';
import type { MapPoint } from './transit-data';
import survey from './manasa-landforms.json';
import outcrops from './manasa-outcrops.json';

export const manasaQuarry=project(78.3932464,17.3005653) as MapPoint;
const [main,...puddles]=survey.pools as Ring[];
const ledge=survey.ledge as Ring;
const shale=['#908981','#a59a88','#817b70','#b0a18e','#968c7d'];

function cliff(art:SiteArt,bank:Ring){
  const face=(x:number,z:number,level:number)=>[x,art.floor(x,z)+level,z] as [number,number,number];
  for(let i=0;i<bank.length;i++){
    if(i<4||(i>22&&i<31)||(i>38&&i<44)||i>52)continue;
    const [x,z]=bank[i],[u,v]=bank[(i+1)%bank.length],length=Math.hypot(u-x,v-z);
    const nx=(v-z)*.46/length,nz=(x-u)*.46/length;
    const inside=pointInPolygon((x+u)/2+nx,(z+v)/2+nz,bank),side=inside?-1:1;
    const a:MapPoint=[x+nx*side,z+nz*side],b:MapPoint=[u+nx*side,v+nz*side];
    const high=.66+.37*(.5+.5*Math.sin(i*.68)),lift=high*.35;
    art.surface([face(x,z,.04),face(u,v,.04),face(...b,lift),face(...a,lift)],shale[i%shale.length]);
    art.surface([face(...a,lift),face(...b,lift),face(...b,high),face(...a,high+.08)],shale[(i+1)%shale.length]);
    art.beam(face(...a,lift+.06),face(...b,lift+.08),.027,'#b0a28b');
  }
}

function *quarry(art:SiteArt){
  const rand=seededRandom(17265);
  cliff(art,main);
  for(const [index,pool] of [main,...puddles].entries()){
    const center=middle(pool);
    const path=[...pool,pool[0]];
    along(path,index===0?.60:.47,([x,z],heading,i)=>{
      const side=Math.sign((x-center[0])*-Math.sin(heading)+(z-center[1])*Math.cos(heading));
      const amount=.29+rand()*.54,scale=index===0?1:.63;
      let q:MapPoint=[x-Math.sin(heading)*side*amount,z+Math.cos(heading)*side*amount];
      if(pointInPolygon(...q,pool))q=[x+Math.sin(heading)*side*amount,z-Math.cos(heading)*side*amount];
      if(!pointInPolygon(...q,ledge)||[main,...puddles].some(other=>pointInPolygon(...q,other)))return;
      const ground=art.floor(...q),height=(.38+rand()*.85)*scale;
      const width=(.28+rand()*.47)*scale,angle=heading+rand()*.5;
      if(i%7===4)return;
      art.rock(...q,width,i%4===1?height*.44:height,ground-.11,shale[i%shale.length],angle);
      if(i%3!==0&&i%4!==1){
        const tint=shale[(i+2)%shale.length],cap=ground+height*.39;
        art.beam([q[0]-.19,cap,q[1]-.04],[q[0]+.18,cap+.026,q[1]+.04],.028,tint);
      }
    });
    yield;
  }
  for(let i=0;i<92;i++){
    const p:MapPoint=[manasaQuarry[0]+(rand()-.55)*43,manasaQuarry[1]+(rand()-.81)*31];
    if(!pointInPolygon(...p,ledge)||[main,...puddles].some(pool=>pointInPolygon(...p,pool)))continue;
    const size=.10+rand()*.42;
    if(i%4===2)art.tree(...p,.29+rand()*.45,'#768251');
    else art.rock(...p,size,size*.39,art.floor(...p),shale[i%shale.length],rand()*Math.PI);
  }
}

export const manasaQuarryModel={id:'manasa-hills-quarry',center:manasaQuarry,near:96,far:274,radius:46,build:quarry,
  masks:[main,...puddles]};


export const manasaHillModels=outcrops.map((section,i)=>{
  const center=middle(section.map(([x,z])=>[x,z]));
  const radius=Math.max(...section.map(([x,z,size])=>Math.hypot(x-center[0],z-center[1])+size))+1;
  function *build(art:SiteArt){
    for(const [j,[x,z,size,height,angle,tone]] of section.entries()){
      const y=art.floor(x,z);
      art.rock(x,z,size,height,y-.10,shale[tone],angle);
      if(size>.76){
        const u=x+Math.cos(angle)*size*.62,v=z-Math.sin(angle)*size*.62;
        art.rock(u,v,size*.63,height*.64,art.floor(u,v)-.09,shale[(tone+1)%shale.length],angle+.14);
      }
      if(j%12===11)yield;
    }
  }
  return {id:'manasa-outcrops-'+i,center,radius,near:235,far:775,build};
});
