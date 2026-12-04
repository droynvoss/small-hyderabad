import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { CitySite } from './city-site-places';
import { depotRun, prepareDepotRun, type DepotLine } from './metro-depot-routes';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { SiteArt } from './site-model-kit';

export function metroDepotDispatch(site:CitySite,art:SiteArt,coverage:SiteCoverage,metroLine:DepotLine) {
  const group=new T.Group();
  group.name='site-activity';
  const fade={value:0};
  const shell=new T.MeshStandardMaterial({color:'#c6d0ce',roughness:.48,metalness:.23});
  const trim=new T.MeshStandardMaterial({color:metroLine==='metro-blue'?'#6386a0':metroLine==='metro-green'?'#6a8878':'#ad6359'});
  const glass=new T.MeshStandardMaterial({color:'#405860',roughness:.41});
  const lamp=new T.MeshStandardMaterial({color:'#ffeed0',emissive:'#f4c487',emissiveIntensity:.48});
  for(const paint of [shell,trim,glass,lamp])applySiteCoverage(paint,fade,true);
  const cars=Array.from({length:3},(_,i)=>{
    const car=new T.Group();
    const parts=new Map<T.Material,T.BufferGeometry[]>();
    function piece(w:number,h:number,d:number,x:number,y:number,z:number,paint:T.Material){
      let geometry=parts.get(paint);
      if(!geometry)parts.set(paint,geometry=[]);
      geometry.push(new T.BoxGeometry(w,h,d).translate(x,y,z));
    }
    piece(.265,.215,1.80,0,.147,0,shell);
    piece(.213,.042,1.72,0,.266,0,shell);
    piece(.173,.039,.348,0,.298,-.19,shell);
    piece(.276,.046,1.79,0,.089,0,trim);
    for(const side of [-1,1]){
      for(let j=0;j<6;j++){
        const z=(j-2.5)*.253;
        piece(.011,.067,.18,side*.136,.174,z,glass);
        if(j===1||j===4){
          piece(.011,.123,.012,side*.141,.139,z-.091,trim);
          piece(.011,.123,.012,side*.141,.139,z+.091,trim);
        }
      }
      for(const z of [-.55,.55])piece(.073,.053,.25,side*.084,.039,z,glass);
    }
    if(i!==1){
      const end=i===0?1:-1;
      piece(.245,.148,.097,0,.128,end*.892,trim);
      piece(.209,.081,.023,0,.188,end*.944,glass);
      for(const side of [-1,1])piece(.031,.025,.016,side*.083,.102,end*.951,lamp);
    }
    for(const [paint,geometry] of parts){
      const combined=mergeGeometries(geometry);
      if(combined)car.add(new T.Mesh(combined,paint));
      for(const part of geometry)part.dispose();
    }
    group.add(car);
    return car;
  });
  const runs=depotRun(metroLine).map(run=>prepareDepotRun(art,run));
  const position=new T.Vector3(),heading=new T.Vector3();
  let stage=0,distance=3.3,wait=0,velocity=0,previous:number|undefined;
  const draw=(run:typeof runs[number],center:number,paint:number)=>{
    fade.value=coverage.value*paint;
    for(const [i,car] of cars.entries()){
      const offset=(1-i)*1.96*(run.reverse?-1:1);
      const where=center+offset;
      const along=T.MathUtils.clamp(where,0,run.length);
      run.pose(along,position,heading);
      position.addScaledVector(heading,where-along);
      car.position.set(position.x-site.center[0],position.y,position.z-site.center[1]);
      car.rotation.y=Math.atan2(heading.x,heading.z)+(run.reverse?Math.PI:0);
      car.visible=fade.value>.008;
    }
  };
  function update(time:number,joinClear:()=>boolean=()=>true) {
    const dt=previous===undefined?0:T.MathUtils.clamp(time-previous,0,.12);
    previous=time;
    if(wait>0){wait=Math.max(0,wait-dt);return;}
    if(stage===1&&!joinClear()){
      draw(runs[0],runs[0].length,1);
      wait=.8;
      return;
    }
    if(stage===1){stage=2;distance=0;}
    const run=runs[stage===0?0:1];
    const target=stage===0?.56+.85*T.MathUtils.smoothstep(distance,4,12):1.85;
    const braking=stage===0?T.MathUtils.smoothstep(run.length-distance,0,6):1;
    velocity=T.MathUtils.damp(velocity,Math.max(.26,target*braking),3.1,dt);
    distance=Math.min(run.length,distance+velocity*dt);
    const paint=stage===0?1:1-T.MathUtils.smoothstep(distance,run.length-9,run.length-.05);
    draw(run,distance,paint);
    if(distance<run.length)return;
    wait=stage===0?2.4:28;
    velocity=0;
    if(stage===0)stage=1;
    else{stage=0;distance=3.3;}
  }
  update(0);
  return {group,update,metroLine,maxSpan:156};
}
