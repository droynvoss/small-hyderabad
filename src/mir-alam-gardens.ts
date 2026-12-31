import { pointInPolygon, seededRandom } from './geo.mjs';
import { islandBank } from './mir-alam-shore';
import { type SiteArt } from './site-model-kit';
import banks from './mir-alam-verges.json';

// Four dry islands and the unobstructed stretches of outer bank, clipped
// against the surveyed street, building, canal and zoo buffers.
export function* reservoirGardens(art:SiteArt){
  const random=seededRandom(180621);
  const pick=(colors:string[])=>colors[Math.floor(random()*colors.length)];
  const greens=['#4d8144','#36765a','#6c963c','#63884b','#508953'];
  const stone=['#a28e74','#c0ad8e','#968a80','#b6a087'];
  let budget=0;
  function verge(x:number,z:number,island:boolean){
    const y=art.floor(x,z);
    if(random()<.39){
      const size=.11+random()*.21;
      art.rock(x,z,size,size*.68,y+.071,pick(stone),random()*6);
    }else{
      art.ellipsoid(x,z,y+.151,.218,.18,.243,pick(greens));
      if(random()<.42)art.tree(x,z,.61+random()*(island?.93:.41),pick(greens),false,'solid',.055);
    }
  }
  for(const patch of banks.patches)art.grade(islandBank(patch),.121,'#82a055');
  for(const raw of banks.islands){
    const ring=islandBank(raw);
    art.grade(ring,.094,'#b7a67b');
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    const maxX=Math.max(...xs),maxZ=Math.max(...zs);
    for(let z=Math.min(...zs);z<maxZ;z+=.91){
      for(let x=Math.min(...xs);x<maxX;x+=.91){
        const a=x+random()*.88,b=z+random()*.88;
        if(!pointInPolygon(a,b,ring))continue;
        const inside=[[-.51,0],[.51,0],[0,-.51],[0,.51]].every(([dx,dz])=>pointInPolygon(a+dx,b+dz,ring));
        if(!inside){verge(a,b,true);continue;}
        if(random()<.68)art.tree(a,b,.92+random()*1.19,pick(greens),false,'solid',.069);
        else if(random()<.71)art.ellipsoid(a,b,art.floor(a,b)+.19,.31,.23,.33,pick(greens));
      }
      yield;
    }
  }
  for(const segment of banks.runs){
    let offset=.24;
    for(let k=1;k<segment.length;k++){
      const [x,z]=segment[k-1],dx=segment[k][0]-x,dz=segment[k][1]-z,length=Math.hypot(dx,dz);
      for(;offset<length;offset+=.48+random()*.56){
        if(random()<.23)continue;
        verge(x+dx*offset/length,z+dz*offset/length,false);
        if(++budget%26===0)yield;
      }
      offset-=length;
    }
  }
}
