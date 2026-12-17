import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createAirportBusGeometry,createBusGeometry} from './road-vehicle-art';
import {applySiteCoverage,type SiteCoverage} from './site-detail-fade';
import type {SiteArt} from './site-model-kit';

// Keep the bays in one static batch per livery. Use the same atlas as the
// moving fleet when the site actually draws, without delaying the whole site.
export function installParkedFleet(model:T.Group,bays:NonNullable<SiteArt['parkedBuses']>,coverage:SiteCoverage,signal:AbortSignal){
  const pose=new T.Object3D();
  for(const variant of new Set(bays.map(b=>b.variant))){
    const row=bays.filter(b=>b.variant===variant);
    const {body,trim}=variant===3?createAirportBusGeometry(true):createBusGeometry(variant,true);
    const proxy=mergeGeometries([body,trim])!;
    body.dispose();
    trim.dispose();
    const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.73});
    applySiteCoverage(paint,coverage,true);
    const mesh=new T.InstancedMesh(proxy,paint,row.length);
    mesh.name='parked-city-buses';
    for(const [i,{x,y,z,turn}] of row.entries()){
      pose.position.set(x,y,z).sub(model.position);
      pose.rotation.y=Math.PI/2-turn;
      pose.updateMatrix();
      mesh.setMatrixAt(i,pose.matrix);
    }
    mesh.computeBoundingSphere();
    model.add(mesh);
    let disposed=false;
    const release=()=>{disposed=true;};
    proxy.addEventListener('dispose',release);
    mesh.onBeforeRender=()=>{
      mesh.onBeforeRender=()=>{};
      void import('./painted-asset').then(async({loadBusPaint,disposePaintedAsset})=>{
        const asset=await loadBusPaint(variant);
        if(disposed||signal.aborted){disposePaintedAsset(asset);return;}
        applySiteCoverage(asset.material,coverage,true);
        mesh.geometry=asset.geometry;
        mesh.material=asset.material;
        mesh.computeBoundingSphere();
        proxy.dispose();
        paint.dispose();
      }).catch(()=>{}); // Keep the fitted proxy if the atlas is unavailable.
    };
  }
}
