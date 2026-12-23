import { indexStreetEdges, streetMargins } from './street-margins.mjs';
import { pavementWidth } from './road-layout.mjs';
import survey from './rail-halt-clearance.json';
import type { Building, Road } from './region';

// Shared by street and building passes. Platforms are indexed on both
// sides of district seams even when a search pin falls in another tile.
const decks=(Object.values(survey).flat() as [number,...number[][]][])
  .map(([pavement,...p])=>({k:'rail',pavement,p}));

// Keep traction poles clear of platform roofs and pedestrian lanes.
// The contact and messenger wires themselves still cross the station.
const poles=indexStreetEdges(decks,32);
export function overRailPlatform(x:number,z:number){
  const list:Road[]|undefined=poles.get(Math.floor(x/32)+'_'+Math.floor(z/32));
  if(!list)return false;
  for(const {p,pavement} of list){
    for(let i=1;i<p.length;i++){
      const [a,b]=p[i-1],dx=p[i][0]-a,dz=p[i][1]-b;
      const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      if((x-a-dx*t)**2+(z-b-dz*t)**2<(pavement!/2+.08)**2)return true;
    }
  }
  return false;
}

function area(p:number[][]){
  let a=0;
  for(let i=1;i<p.length;i++)a+=p[i][0]*p[i-1][1]-p[i][1]*p[i-1][0];
  return Math.abs(a)/2;
}

export function railHaltMargins(size:number){
  const index=indexStreetEdges(decks,size);
  return (key:string)=>{
    const strips:Road[]|undefined=index.get(key);
    if(!strips)return;
    const clear=streetMargins(strips,pavementWidth,[],.08);
    function building(b:Building):Building|undefined{
      const cut=clear(b);
      if(!cut||cut===b)return cut;
      // A duplicated shelter roof leaves a narrow sliver along its platform.
      // Keep only substantial pieces of buildings outside the station.
      if(area(cut.p)>=Math.max(.12,.42*area(b.p)))return cut;
    }
    const segments=strips.flatMap(({p,pavement})=>p.slice(1).map(([u,v],i)=>{
      const [x,z]=p[i],dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
      const r=pavement!/2;
      return {x,z,dx:dx/len,dz:dz/len,len,r,
        w:Math.min(x,u)-r-.4,e:Math.max(x,u)+r+.4,n:Math.min(z,v)-r-.4,s:Math.max(z,v)+r+.4};
    }));
    function pathCut(road:Road){
      if(road.k!=='footway'&&road.k!=='path'&&road.k!=='steps'&&road.k!=='service'&&road.k!=='residential')return;
      if((road.y??0)<0||road.y&&road.k!=='footway')return;
      // The west landing at Lalaguda is split at the district seam.
      // This last 4 m segment no longer touches the platform itself.
      if(road.y===1&&road.p[0][0]===634.61&&road.p[0][1]===-400.35)return ()=>true;
      let w=Infinity,e=-Infinity,n=Infinity,s=-Infinity;
      for(const [x,z] of road.p){
        w=Math.min(w,x);e=Math.max(e,x);n=Math.min(n,z);s=Math.max(s,z);
      }
      const near=segments.filter(seg=>w<seg.e&&e>seg.w&&n<seg.s&&s>seg.n);
      if(!near.length)return;
      const r=pavementWidth(road)*.5;
      const covers=(x:number,z:number)=>near.some(a=>{
        const u=x-a.x,v=z-a.z,along=u*a.dx+v*a.dz;
        return along>=-r&&along<=a.len+r&&Math.abs(u*a.dz-v*a.dx)<=a.r+r;
      });
      if(road.y===1){
        // The 3D bridge has its own stairs and deck. Retire the whole
        // elevated proxy crossing so it can't float above the train.
        for(let i=1;i<road.p.length;i++){
          const [x,z]=road.p[i-1],[u,v]=road.p[i],steps=Math.ceil(Math.hypot(u-x,v-z)/.18);
          for(let j=0;j<=steps;j++)if(covers(x+(u-x)*j/steps,z+(v-z)*j/steps))return ()=>true;
        }
        return;
      }
      return covers;
    }
    return {building,pathCut};
  };
}
