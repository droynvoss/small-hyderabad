import { ContactShades } from './contact-shades';
import { applyIllustratedMaterial } from './illustrated-material.ts';
import {sangeethShelters} from './street-margins.mjs';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { BusNetwork } from './bus-routes';

export type Kerb=(x:number,z:number,dx:number,dz:number)=>{x:number;z:number;dx:number;dz:number}|undefined;

function shelter(){
  const parts:T.BufferGeometry[]=[];
  function box(x:number,y:number,z:number,w:number,h:number,d:number,tint:string){
    const part=new T.BoxGeometry(w,h,d).translate(x,y,z);
    const color=new T.Color(tint),values=new Float32Array(3*part.attributes.position.count);
    for(let i=0;i<values.length;i+=3)color.toArray(values,i);
    part.setAttribute('color',new T.BufferAttribute(values,3));
    parts.push(part);
  }
  box(0,-.06,0,.69,.14,.25,'#b4afa2');
  box(0,.292,0,.68,.033,.242,'#477b88');
  box(0,.267,.118,.65,.028,.012,'#ebdfc4');
  for(const x of [-.27,.27])box(x,.15,-.085,.024,.29,.024,'#465965');
  box(0,.078,-.055,.50,.026,.093,'#a98051');
  box(0,.154,-.094,.52,.088,.014,'#769c9d');
  box(.245,.227,.086,.08,.083,.017,'#175785');
  box(.245,.235,.097,.047,.03,.007,'#f2f0e2');
  return mergeGeometries(parts);
}

// Only index leg origins. This avoids decoding every route polyline at startup.
export function createShelters(legs:BusNetwork['busLegs'],kerb:Kerb,ground:(x:number,z:number)=>number,
    clearance:(x:number,z:number,y:number,r:number)=>number){
  const cells=new Map<number,typeof legs>();
  const custom:typeof legs=[];
  const offsets=new Map<BusNetwork['busLegs'][number],number>();

  const cell=(v:number)=>Math.floor(v/32);
  const key=(x:number,z:number)=>x*65536+z;
  for(const leg of legs){
    const [x,z]=leg.points;
    if(x===42665&&z===-41651)custom[0]??=leg;
    if(x===43155&&z===-40262)custom[1]??=leg;
    const id=key(cell(leg.points[0]/100),cell(leg.points[1]/100));
    const list=cells.get(id);
    if(list)list.push(leg);else cells.set(id,[leg]);
  }
  const mesh=new T.InstancedMesh(shelter(),new T.MeshStandardMaterial({vertexColors:true}),64);
  applyIllustratedMaterial(mesh.material,.65,'model');
  mesh.name='Kerbside bus shelters';
  const shades=new ContactShades(mesh,64);
  mesh.frustumCulled=false;
  mesh.count=0;
  const pose=new T.Object3D(),placed:T.Vector3[]=[],origins:typeof legs=[];
  let x=Infinity,z=Infinity,radius=0,next=0;
  function update(center:T.Vector3,span:number,aspect:number){
    mesh.visible=span<56;
    if(!mesh.visible)return;
    const r=span*Math.max(1,Math.min(2,aspect))+5;
    const now=performance.now();
    if(Math.abs(center.x-x)+Math.abs(center.z-z)<3&&Math.abs(radius-r)<3&&now<next)return;
    x=center.x;z=center.z;radius=r;next=now+950;
    offsets.clear();
    shades.begin();
    mesh.count=0;
    outer:for(let i=cell(x-r);i<=cell(x+r);i++)for(let j=cell(z-r);j<=cell(z+r);j++){
      const list=cells.get(key(i,j));
      if(!list)continue;
      for(const leg of list){
        const p=leg.points;
        const u=p[0]/100,v=p[1]/100;
        if(Math.abs(x-u)>r||Math.abs(z-v)>r)continue;
        // The two Sangeeth stops have dedicated shelters in the temple scene.
        if(Math.hypot(u-426.65,v+416.51)<.8||Math.hypot(u-431.55,v+402.62)<.8)continue;
        let n=2;
        while(n+2<p.length&&Math.hypot(p[n]-p[0],p[n+1]-p[1])<35)n+=2;
        if(n>=p.length)continue;
        const a=p[n]-p[0],b=p[n+1]-p[1],len=Math.hypot(a,b);
        if(!len)continue;
        const s=kerb(u,v,a/len,b/len);
        if(!s)continue;
        // Fit the whole slab to sloping verges. Reject sites too steep for the plinth.
        let low=Infinity,high=-Infinity;
        for(const a of [-.345,.345])for(const b of [-.125,.125]){
          const level=ground(s.x+a*s.dx-b*s.dz,s.z+a*s.dz+b*s.dx);
          low=Math.min(low,level);
          high=Math.max(high,level);
        }
        if(high-low>.065)continue;
        const y=high+.054;
        pose.position.set(s.x,y,s.z);
        let occupied=false;
        for(let k=0;k<mesh.count;k++)if(placed[k].distanceToSquared(pose.position)<1.6){occupied=true;break;}
        if(occupied||clearance(s.x,s.z,y,.42)<.42)continue;
        // The surveyed kerb is .28 beyond the road edge. Keep the left
        // tyre inside the pavement and allow only shallow lateral shifts.
        const across=(s.x-u)*s.dz-(s.z-v)*s.dx;
        if((a*s.dx+b*s.dz)/len>.98&&across>.47&&across<.98){
          offsets.set(leg,Math.min(.18,across-.47));
        }
        origins[mesh.count]=leg;
        (placed[mesh.count]??=new T.Vector3()).copy(pose.position);
        pose.rotation.y=-Math.atan2(s.dz,s.dx);
        pose.updateMatrix();
        mesh.setMatrixAt(mesh.count++,pose.matrix);
        shades.add(s.x,y-.045,s.z,pose.rotation.y+Math.PI/2,.28,.71,.78);
        if(mesh.count===mesh.instanceMatrix.count)break outer;
      }
    }
    mesh.instanceMatrix.needsUpdate=true;
    shades.finish();
  }
  // Hit the rendered roof, including its kerb offset. No persistent stop pins.
  function pick(camera:T.Camera,x:number,y:number,width:number,height:number,radius:number,temple:boolean){
    if(!mesh.visible)return;
    let nearest=radius,hit;
    for(let i=0;i<mesh.count;i++){
      pose.position.copy(placed[i]);
      pose.position.y+=.25;
      const point=pose.position.project(camera);
      if(Math.abs(point.z)>1)continue;
      const d=Math.hypot((1+point.x)*width/2-x,(1-point.y)*height/2-y);
      if(d<nearest){nearest=d;hit=origins[i];}
    }
    if(temple)for(let i=0;i<sangeethShelters.length;i++){
      const [a,b]=sangeethShelters[i];
      const point=pose.position.set(a,ground(a,b)+.4,b).project(camera);
      const d=Math.hypot((1+point.x)*width/2-x,(1-point.y)*height/2-y);
      if(Math.abs(point.z)<=1&&d<nearest&&custom[i]){nearest=d;hit=custom[i];}
    }
    return hit;
  }
  function waiters(people:import('./passenger-activity').PassengerActivity){
    if(!mesh.visible)return;
    for(let i=0;i<mesh.count;i++){
      const {x,y,z}=placed[i];
      const m=mesh.instanceMatrix.array;
      people.shelter(x,y+.012,z,m[i*16],m[i*16+2]);
    }
  }
  return {mesh,update,pick,offsets,waiters};
}
