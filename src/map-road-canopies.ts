import { smoothRoad } from './road-layout.mjs';
import type { Road } from './region';
import { inKbrPilot } from './kbr-pilot-area';

// Sample local residential shoulders, more frequently in the garden suburbs.
// Keep the whole crown inside the tile whose building and road indices are
// about to vet it. Stagger candidates without changing the park RNG sequence.
export function gardenVerges(roads:Road[],west:number,north:number,size:number) {
  const plots:{x:number;z:number;s:number;kind:string;angle:number}[]=[];
  const limit=west<1190&&west+size>810&&north<-704&&north+size>-1090?2180:1880;
  // Spread the budget across the whole tile, independent of road density.
  let seen=0;
  for(const road of roads){
    if(road.y||!['residential','tertiary','secondary','living_street'].includes(road.k))continue;
    const arterial=road.k==='tertiary'||road.k==='secondary';
    for(let i=1;i<road.p.length;i++){
      const [a,b]=road.p[i-1],dx=road.p[i][0]-a,dz=road.p[i][1]-b;
      const length=Math.sqrt(dx*dx+dz*dz);
      if(length<2.4)continue;
      const suburb=a>=810&&a<=1190&&b>=-1090&&b<=-704;
      let seed=Math.imul(Math.round(a*100),73856093)^Math.imul(Math.round(b*100),19349663);
      for(let d=1.1+(seed&7)*.21;d<length-.85;d+=suburb?1.35:1.82){
        seed=Math.imul(seed,1664525)+1013904223;
        // Alternate planted kerbs and deeper courtyard groups. Both are
        // fitted against the actual road width, buildings and open ground.
        const yard=(seed&768)!==0;
        const offset=(seed&32?1:-1)*((arterial?1.46:1.04)+(seed&15)*(yard?.19:.027));
        const x=a+(dx*d+dz*offset)/length,z=b+(dz*d-dx*offset)/length;
        if(x<west+1||z<north+1||x>west+size-1||z>north+size-1)continue;
        const slot=seen<limit?seen:((Math.imul(seed,2654435761)>>>0)%(seen+1));
        seen++;
        if(slot>=limit)continue;
        plots[slot]={x,z,s:Math.min(Math.abs(offset)-.37,.56+((seed>>10)&15)*.032),kind:yard?'courtyard':'verge',
          angle:Math.atan2(-dz,dx)+(offset<0?Math.PI:0)};
      }
    }
  }
  return plots;
}

// Dense tree-lined side streets north of the ECIL Road shops and the
// Vayupuri gardens spill behind the first row of buildings. Sample in
// world space, independently of the road reservoir and tile load order.
// The same footprint, planting, slope and road tests apply downstream.
export function* sainikpuriGardens(west:number,north:number,size:number){
  const left=Math.max(west+1,762),right=Math.min(west+size-1,932);
  const top=Math.max(north+1,-999),bottom=Math.min(north+size-1,-850);
  if(left>=right||top>=bottom)return;
  const spacing=1.13;
  for(let i=Math.floor(left/spacing);i<=right/spacing;i++){
    for(let j=Math.floor(top/spacing);j<=bottom/spacing;j++){
      let seed=Math.imul(i,73856093)^Math.imul(j,19349663);
      seed=Math.imul(seed^(seed>>>16),0x45d9f3b);
      const x=(i+.16+(seed&63)*.0107)*spacing,z=(j+.16+((seed>>>6)&63)*.0107)*spacing;
      if(x<left||x>=right||z<top||z>=bottom)continue;
      const street=z+925-(x-820)*.597;
      // The restaurant strip has its own surveyed walks and street trees.
      if(x<875&&Math.abs(street)<4.25)continue;
      // Keep the parking bays, entrance stairs and signs unobstructed.
      const u=(x-896.62)*.836+(z+883.37)*.548,v=(z+883.37)*.836-(x-896.62)*.548;
      if(Math.abs(u)<3.14&&v> -2.5&&v<3.65)continue;
      if(x>874&&x<885&&street> -1.35&&street<3.1)continue;
      const crossroads=((x-891)/20)**2+((z+883)/16)**2;
      const district=((x-849)/91)**2+((z+932)/74)**2;
      const density=Math.max(.99-Math.max(0,crossroads-.60)*.72,.72-Math.max(0,district-.56)*.75);
      if((seed>>>16)/65536>=density)continue;
      const s=Math.min(.64+((seed>>>12)&15)*.044,x-west,z-north,west+size-x,north+size-z);
      yield {x,z,s,kind:'shade'};
    }
  }
}

export function fitCanopiesNearRoads(roads:Road[],widthOf:(road:Road)=>number) {
  const cellSize=8;
  type Edge={a:number;b:number;dx:number;dz:number;squared:number;buffer:number};
  const cells=new Map<number,Edge[]>();
  for(const road of roads){
    if(road.k==='construction'||road.k==='proposed'||road.y)continue;
    const width=widthOf(road),buffer=width*.5+.09;
    const path=smoothRoad(road.p,width);
    for(let i=0;i+1<path.length;i++){
      const [x,z]=path[i+1];
      const [a,b]=path[i],dx=x-a,dz=z-b,squared=dx*dx+dz*dz;
      if(!squared)continue;
      const margin=buffer+1.5;
      const edge={a,b,dx,dz,squared,buffer};
      const west=Math.floor((Math.min(a,x)-margin)/cellSize),east=Math.floor((Math.max(a,x)+margin)/cellSize);
      const north=Math.floor((Math.min(b,z)-margin)/cellSize),south=Math.floor((Math.max(b,z)+margin)/cellSize);
      for(let col=west;col<=east;col++)for(let row=north;row<=south;row++){
        const id=col*65536+row;
        const edges=cells.get(id);
        if(edges)edges.push(edge);
        else cells.set(id,[edge]);
      }
    }
  }
  return (x:number,z:number,radius:number)=>{
    for(const edge of cells.get(Math.floor(x/cellSize)*65536+Math.floor(z/cellSize))??[]){
      const t=Math.max(0,Math.min(1,((x-edge.a)*edge.dx+(z-edge.b)*edge.dz)/edge.squared));
      const dx=x-edge.a-edge.dx*t,dz=z-edge.b-edge.dz*t;
      const distanceSq=dx*dx+dz*dz,reach=radius+edge.buffer;
      if(distanceSq<reach*reach)radius=Math.sqrt(distanceSq)-edge.buffer;
      if(radius<=0)return 0;
    }
    return radius;
  };
}

// Plant the gardens behind the high street in the gaps left by surveyed
// canopies. Keep the frontage itself free and let the road and lot indices
// reject candidates against actual surfaces before a tree is instantiated.
function* banjaraGardens(west:number,north:number,size:number){
  if(west>=-173||west+size<=-402||north>=-186||north+size<=-270)return;
  const route=[[-402,-211],[-370,-210],[-348,-221],[-330,-224],[-316,-230],[-302,-232],
    [-289,-237],[-272,-245],[-258,-249],[-242,-250],[-225,-247],[-201,-245],[-176,-225]];
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],dx=route[i][0]-x,dz=route[i][1]-z,len=Math.hypot(dx,dz);
    for(let u=.4;u<len;u+=1.17)for(let j=-8;j<=8;j++){
      if(!j)continue;
      let seed=Math.imul(Math.floor((x+u)*100),73856093)^Math.imul(j,19349663);
      seed=Math.imul(seed^(seed>>>16),0x45d9f3b);
      if((seed&7)<3)continue;
      const v=j*1.56+Math.sign(j)*1.48+((seed>>6)&31)*.03;
      const d=u+((seed>>13)&31)*.025;
      const a=x+(dx*d+dz*v)/len,b=z+(dz*d-dx*v)/len;
      if(a<west+1||a>=west+size-1||b<north+1||b>=north+size-1)continue;
      yield {x:a,z:b,s:.49+((seed>>2)&15)*.025,kind:'courtyard'};
    }
  }
}

// Small groups in the spaces behind the street frontage. Shorter, sparser
// groups in the old commercial blocks, spreading crowns up on the ridge.
// All suggestions pass through the shared road, building and tree clearances.
export function* neighbourhoodGardens(west:number,north:number,size:number){
  yield* banjaraGardens(west,north,size);
  for(const [cx,cz,rx,rz,pitch] of [
    [256,-175,31,72,3.26], // Kavadiguda courtyards, inland of the bund
    [224,-288,37,26,4.18], // compact Ranigunj work yards
    [-59,-226,30,75,3.74], // shaded Somajiguda compounds
    [47,-29,33,24,2.94], // Saifabad side streets
    [89,-374,49,14,3.11], // lanes behind the park and railway
    [271,42,48,42,2.25], // Himayatnagar lanes and canal-side courtyards
    [127,143,38,39,3.49], // Abids and Gunfoundry
    [138,525,55,42,3.12], // Small shade trees in the southern courtyards
    [-802,-414,51,35,3.22], // Madhapur lanes behind the office frontage
    [-893,-451,40,31,3.13], // HITEC City setback gardens
    [329,-388,51,32,2.96], // Patny and the station approaches
    [932,-873,39,28,1.89], // Garden plots east of the Sainikpuri shopping strip
    [685,-250,43,34,1.84], // Tarnaka, college and residential roads
    [-591,-280,95,70,3.68], // Jubilee Hills, outside the canopy survey
  ]){
    const left=Math.max(cx-rx,west+1),right=Math.min(cx+rx,west+size-1);
    const top=Math.max(cz-rz,north+1),bottom=Math.min(cz+rz,north+size-1);
    if(left>=right||top>=bottom)continue;
    const ridge=cx<0,wooded=ridge||cx===685||cx===932;
    for(let i=Math.floor(left/pitch)-1;i<=right/pitch+1;i++){
      for(let j=Math.floor(top/pitch)-1;j<=bottom/pitch+1;j++){
        let seed=Math.imul(i,73856093)^Math.imul(j,19349663);
        seed=Math.imul(seed^(seed>>>16),0x45d9f3b);
        const a=(i+(seed&255)/256)*pitch,b=(j+((seed>>>8)&255)/256)*pitch;
        if(((a-cx)/rx)**2+((b-cz)/rz)**2>=1)continue;
        const angle=(seed>>>24)*Math.PI/128;
        const dx=Math.cos(angle),dz=Math.sin(angle);
        for(let k=0;k<(ridge?3:2);k++){
          const distance=k===0?0:k===1?1.65:-1.96;
          const x=a+dx*distance,z=b+dz*distance;
          if(x<left||x>=right||z<top||z>=bottom||inKbrPilot(x,z))continue;
          if(!ridge&&x>117&&x<124&&z>127&&z<142)continue; // book stalls and school walks
          const s=(wooded?.69:.46)+((seed>>>(16+k*3))&7)*.042;
          yield {x,z,s,kind:wooded?'shade':'courtyard'};
        }
      }
    }
  }
}
