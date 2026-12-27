import * as T from 'three';
import {applyIllustratedMaterial} from './illustrated-material';
import {applySiteCoverage,type SiteCoverage} from './site-detail-fade';

export type BusBay={
  x:number;y:number;z:number;turn:number;
  variant:number|'coach'|'school'|'tour';
  livery?:number;scale?:number;
};

const coachPaint=['#d63838','#275999','#853973','#158679','#edad36','#673ca1'];

// Repaint the Express atlas in one batch, keeping its windows, tyres, panels
// and lights. Campus shuttles and tour buses should not carry RTC markings.
function fleetPaint(material:T.MeshStandardMaterial,coach:boolean){
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      vec3 paint=diffuseColor.rgb;
      float blue=smoothstep(.065,.18,paint.b-max(paint.r,paint.g));
      ${coach?`
      diffuseColor.rgb=mix(paint,vColor.rgb*(.80+.50*paint.b),blue);`:`
      float body=max(blue,smoothstep(.35,.78,paint.r));
      vec2 uv=vMapUv*vec2(1.,4.)-vec2(0.,1.);
      if(uv.x<.795 && uv.y>.49 && uv.y<.70 && paint.r>paint.g)body=1.;
      if(uv.y<.135 && paint.r>paint.g)body=1.;
      diffuseColor.rgb=mix(paint,vColor.rgb*(.72+.28*paint.r),body);`}
    `);
  };
  material.customProgramCacheKey=()=>coach?'bus-coach':'bus-shuttle';
}

// All bays use the scheduled fleet's GLB and shared texture. Capture each
// transform before asynchronous loading, since departures move immediately.
export function installParkedFleet(model:T.Group,bays:BusBay[],coverage?:SiteCoverage,signal?:AbortSignal,
  prelink?:(mesh:T.InstancedMesh)=>void){
  const origin=model.position.clone();
  for(const variant of new Set(bays.map(b=>b.variant))){
    const row=bays.filter(b=>b.variant===variant);
    const request=async()=>{
      const {loadBusPaint,disposePaintedAsset}=await import('./painted-asset');
      if(signal?.aborted)return;
      const asset=await loadBusPaint(typeof variant==='number'?variant:1);
      if(signal?.aborted){disposePaintedAsset(asset);return;}
      const mesh=new T.InstancedMesh(asset.geometry,asset.material,row.length);
      mesh.name='parked-city-buses';
      const pose=new T.Object3D();
      for(const [i,{x,y,z,turn,livery=0,scale=1}] of row.entries()){
        pose.position.set(x,y,z).sub(origin);
        pose.rotation.y=Math.PI/2-turn;
        pose.scale.setScalar(scale);
        pose.updateMatrix();
        mesh.setMatrixAt(i,pose.matrix);
        if(typeof variant!=='number'){
          const color=variant==='coach'?coachPaint[livery%coachPaint.length]:variant==='school'?'#ffbd32':'#c84732';
          mesh.setColorAt(i,new T.Color(color));
        }
      }
      if(typeof variant!=='number')fleetPaint(asset.material,variant==='coach');
      applyIllustratedMaterial(asset.material,.68,'model');
      if(coverage)applySiteCoverage(asset.material,coverage,true);
      // Site eviction disposes materials but their local samplers are ours.
      asset.material.addEventListener('dispose',()=>asset.material.map?.dispose());
      // The atlas may arrive after the containing site was compiled.
      prelink?.(mesh);
      model.add(mesh);
    };
    void request().catch(()=>{
      if(!signal?.aborted)setTimeout(()=>void request().catch(()=>{}),3000);
    });
  }
}
