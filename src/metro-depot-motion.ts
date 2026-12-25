import { applyIllustratedMaterial } from './illustrated-material.ts';
import * as T from 'three';
import { metroCar, metroPitch, metroPivot } from './metro-car';
import type { CitySite } from './city-site-places';
import { depotRun, prepareDepotRun, type DepotLine } from './metro-depot-routes';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { SiteArt } from './site-model-kit';

export function metroDepotDispatch(site:CitySite,art:SiteArt,coverage:SiteCoverage,metroLine:DepotLine) {
  const group=new T.Group();
  group.name='site-activity';
  const fade={value:0};
  const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.18});
  applyIllustratedMaterial(paint,.62,'model');
  applySiteCoverage(paint,fade,true);
  const cars=([1,0,-1] as const).map(face=>{
    const car=new T.Mesh(metroCar(face),paint);
    car.scale.setScalar(1.96/metroPitch);
    group.add(car);
    return car;
  });
  const runs=depotRun(metroLine).map(run=>prepareDepotRun(art,run));
  const position=new T.Vector3(),heading=new T.Vector3(),front=new T.Vector3(),rear=new T.Vector3();
  let stage=0,distance=3.3,wait=0,velocity=0,previous:number|undefined;
  const draw=(run:typeof runs[number],center:number,paint:number)=>{
    fade.value=coverage.value*paint;
    for(const [i,car] of cars.entries()){
      const offset=(1-i)*1.96*(run.reverse?-1:1);
      const where=center+offset;
      for(const axle of [front,rear]){
        const distance=where+(axle===front?1:-1)*metroPivot*car.scale.z;
        const along=T.MathUtils.clamp(distance,0,run.length);
        run.pose(along,axle,heading);
        axle.addScaledVector(heading,distance-along);
      }
      position.addVectors(front,rear).multiplyScalar(.5);
      heading.subVectors(front,rear).multiplyScalar(run.reverse?-1:1);
      car.position.set(position.x-site.center[0],position.y,position.z-site.center[1]);
      car.rotation.set(-Math.atan2(heading.y,Math.hypot(heading.x,heading.z)),Math.atan2(heading.x,heading.z),0,'YXZ');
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
