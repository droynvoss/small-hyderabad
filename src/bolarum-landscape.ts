import { pointInPolygon, seededRandom } from './geo.mjs';
import type { MapPoint } from './transit-data';
import { middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { gardenTree, shrub } from './alwal-scenery';
import rawSurvey from './bolarum-survey.json';

export type Roof='tile'|'light'|'blue'|'green';
export type BolarumPart={p:Ring;at:MapPoint;roof:Roof;height:number};
type Tree=[x:number,z:number,seed:number,maxHeight?:number];
type FairwayPoint=[x:number,z:number,width:number];
export const bolarumSurvey=rawSurvey as {
  golf:Ring;golfRows:FairwayPoint[][];
  greens:[x:number,z:number,rx:number,rz:number][];bunkers:Ring[];
  estateWalls:Ring[];golfWalls:Ring[];
  context:BolarumPart[];aps:BolarumPart[];police:BolarumPart[];
  trees:[Tree[],Tree[],Tree[]];
};

export function rectangle(x:number,z:number,width:number,depth:number,angle=0):Ring {
  const c=Math.cos(angle),s=Math.sin(angle);
  return [[-width/2,-depth/2],[width/2,-depth/2],[width/2,depth/2],[-width/2,depth/2]]
    .map(([u,v])=>[x+u*c+v*s,z-u*s+v*c]);
}

export function* woodedGround(art:SiteArt,trees:Tree[],variation='woodland'){
  const tones=variation==='golf'?['#5a7750','#718957','#6b8351','#799261']:['#527452','#5e7f52','#698455','#79935d'];
  for(const [i,[x,z,seed,maxHeight]] of trees.entries()){
    const random=seededRandom(seed), height=Math.min(maxHeight??Infinity,.63+random()*1.40);
    if(i%5===0){
      gardenTree(art,x,z,height,seed,i%25===0?'palm':i%20===0?'flower':'shade');
      if(i%10===0)shrub(art,x+.26,z+.21,.17,seed+17);
    }else{
      const y=art.floor(x,z);
      art.cylinder(x,z,height*.045,height*.55,y,'#776747',5,height*.027);
      art.rock(x-.13*height,z,height*.43,height*.54,y+height*.52,tones[seed%tones.length],seed*.38);
      art.rock(x+.18*height,z+.08*height,height*.32,height*.43,y+height*.56,tones[(seed+1)%tones.length],seed*.61);
    }
    if(i%16===0)yield;
  }
}

export function* masonryBoundary(art:SiteArt,sections:Ring[],kind:'estate'|'grounds'|'school'){
  const h=kind==='estate'?.32:kind==='school'?.22:.19;
  const base=kind==='estate'?'#9b987a':kind==='school'?'#b8aa8f':'#9ca185';
  const cap=kind==='estate'?'#cac5a6':'#c7c0a6';
  for(const path of sections){
    let distance=2.4;
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[a,b]=path[i],length=Math.hypot(a-x,b-z);
      if(length<.04)continue;
      const pieces=Math.ceil(length/1.2),angle=-Math.atan2(b-z,a-x);
      for(let j=0;j<pieces;j++){
        const from=j/pieces,to=(j+1)/pieces;
        const slope=(t:number,lift:number):Point3=>{
          const u=x+(a-x)*t,v=z+(b-z)*t;
          return [u,art.floor(u,v)+lift,v];
        };
        art.beam(slope(from,h*.32),slope(to,h*.32),h*.68,base,.115);
        art.beam(slope(from,h*.75),slope(to,h*.75),h*.24,kind==='school'?'#ded1b0':'#b0ad91',.095);
        art.beam(slope(from,h),slope(to,h),.047,cap,.142);
        if(distance>1.72){
          const [u,y,v]=slope(from,-.02);
          art.box(u,v,.18,.18,h+.082,y,cap,angle);
          art.box(u,v,.206,.202,.042,y+h+.047,kind==='estate'?'#b2b091':base,angle);
          distance=0;
        }
        distance+=length/pieces;
      }
      if(i%12===0)yield;
    }
  }
}

function smoothFairway(row:FairwayPoint[]):FairwayPoint[]{
  const smooth=[row[0]];
  for(let i=1;i<row.length;i++){
    const a=row[i-1],b=row[i];
    smooth.push(a.map((v,k)=>v*.74+b[k]*.26) as FairwayPoint,b.map((v,k)=>a[k]*.26+v*.74) as FairwayPoint);
  }
  smooth.push(row[row.length-1]);
  return smooth;
}

function stripSide(row:FairwayPoint[],side:number,scale:number):Ring {
  return row.map(([x,z,w],i)=>{
    const a=row[Math.max(0,i-1)],b=row[Math.min(row.length-1,i+1)];
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),shift=w*.5*side*scale;
    return [x-Math.sin(angle)*shift,z+Math.cos(angle)*shift];
  });
}

export function* drawBisonCourse(art:SiteArt){
  const {golf,golfRows,greens,bunkers,trees,golfWalls}=bolarumSurvey;
  const fair=['#88a56c','#91ac71','#87a16c','#879c6a'];
  for(const [i,course] of golfRows.entries()){
    const row=smoothFairway(course);
    const left=stripSide(row,1,1),right=stripSide(row,-1,1);
    art.grade([...left,...right.reverse()],.025,i%3===0?'#909d6c':'#8b9f6a');
    art.grade([...stripSide(row,1,.80),...stripSide(row,-1,.80).reverse()],.031,fair[i%fair.length]);
    for(const side of [-1,1]){
      const band=stripSide(row,side,.40);
      art.path(band,course[2][2]*.14,.035,i%2?'#98b07a':'#91aa75');
    }
    if(i%2===0){
      const [x,z,w]=row[1],next=row[2];
      art.grade(rectangle(x,z,w*.65,.34,-Math.atan2(next[0]-x,next[1]-z)),.04,'#a0b67d');
      for(const offset of [-.13,.13]){
        const a=x+offset,y=art.floor(a,z);
        art.cylinder(a,z,.025,.049,y+.04,i%4?'#e0dbbf':'#b87a58',6,.020);
      }
    }
    yield;
  }
  for(const [i,[x,z,rx,rz]] of greens.entries()){
    if(!pointInPolygon(x,z,golf))continue;
    const a=i*.64;
    art.grade(oval(x,z,rx*1.11,rz*1.095,26,a),.041,i%3?'#96ad73':'#9bb179');
    art.grade(oval(x,z,rx*.82,rz*.80,24,a),.047,i%3?'#a3b981':'#aec18b');
    const y=art.floor(x,z)+.05;
    art.cylinder(x,z,.046,.007,y,'#546d47',10);
    art.cylinder(x,z,.010,.274,y,'#ebe1c6',6);
    art.surface([[x,y+.262,z],[x+.14,y+.216,z+.027],[x,y+.174,z]],i%2?'#bd783f':'#b96353');
    if(i%4===0)yield;
  }
  for(const p of bunkers){
    const [x,z]=middle(p);
    if(!pointInPolygon(x,z,golf))continue;
    art.grade(p,.051,'#cabc99');
    art.grade(p.map(([u,v])=>[x+(u-x)*.83,z+(v-z)*.83]),.055,'#decfaa');
  }
  yield* woodedGround(art,trees[0],'golf');
  yield* masonryBoundary(art,golfWalls,'grounds');
}
