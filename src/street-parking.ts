import { ContactShades } from './contact-shades';
import { applyIllustratedMaterial } from './illustrated-material';
import * as T from 'three';
import { applySiteCoverage,type SiteCoverage } from './site-detail-fade';
import { createCarGeometry } from './road-vehicle-art';

export type ParkedVehicle={
  x:number;y:number;z:number;turn:number;length:number;
  kind:'car'|'showroom-baleno'|'showroom-vw-beetle'|'scooter'|'truck'|'cab';
  paint?:string;
};

// Align every vehicle to its bay by the tyre contact plane. The showroom
// assets face along X, the street models along Z. One draw per body style.
export function installParking(group:T.Group,spots:ParkedVehicle[],coverage:SiteCoverage,signal:AbortSignal,prelink?:(mesh:T.InstancedMesh)=>void){
  const origin=group.position.clone();
  const shades=new ContactShades(group,spots.length,false,coverage);
  shades.mesh.position.copy(origin).negate();
  // Don't leave ghosts on the pavement while a vehicle asset is loading.
  function shadeBays(bays:ParkedVehicle[]){
    for(const {kind,x,y,z,turn,length} of bays){
      const width=length*(kind==='scooter'?.34:kind==='truck'?.31:.45);
      shades.add(x,y,z,Math.PI/2-turn,width,length,.9);
    }
    shades.finish();
  }
  function batch(bays:ParkedVehicle[],geometry:T.BufferGeometry,material:T.MeshStandardMaterial,axis:'x'|'z',tint=false){
    geometry.computeBoundingBox();
    const bounds=geometry.boundingBox!,size=bounds.getSize(new T.Vector3());
    const mesh=new T.InstancedMesh(geometry,material,bays.length),pose=new T.Object3D();
    mesh.name='Parked '+bays[0].kind;
    for(const [i,spot] of bays.entries()){
      const scale=spot.length/(spot.kind==='car'?.3655:size[axis]);
      pose.rotation.y=(axis==='x'?0:Math.PI/2)-spot.turn;
      pose.scale.setScalar(scale);
      pose.position.set(spot.x,spot.y-(spot.kind==='car'?0:bounds.min.y*scale),spot.z).sub(origin);
      pose.updateMatrix();
      mesh.setMatrixAt(i,pose.matrix);
      if(tint)mesh.setColorAt(i,new T.Color(spot.paint??'#f7f1e9'));
      if(spot.kind==='scooter')mesh.setColorAt(i,new T.Color(['#ffffff','#7e8895','#c6e0ff','#9c8381'][i%4]));
    }
    applyIllustratedMaterial(material,.6,'model');
    applySiteCoverage(material,coverage,true);
    if(material.map)material.addEventListener('dispose',()=>material.map?.dispose());
    group.add(mesh);
    if(bays[0].kind!=='car')prelink?.(mesh);
  }
  for(const kind of new Set(spots.map(p=>p.kind))){
    const bays=spots.filter(p=>p.kind===kind);
    if(kind==='car'){
      // The same compact hatchback used by traffic, with instanced paint.
      const {body,trim}=createCarGeometry(1,bays.length<=20);
      shadeBays(bays);
      batch(bays,body,new T.MeshStandardMaterial({vertexColors:true}),'z',true);
      batch(bays,trim,new T.MeshStandardMaterial({vertexColors:true}),'z');
      continue;
    }
    const install=async()=>{
      const {loadPaintedAsset,disposePaintedAsset}=await import('./painted-asset');
      if(signal.aborted)return;
      const asset=await loadPaintedAsset(kind);
      if(signal.aborted){disposePaintedAsset(asset);return;}
      shadeBays(bays);
      const {geometry,material}=asset;
      const colors=geometry.getAttribute('color');
      if(kind==='truck'||kind==='cab'){
        // Repaint only the coachwork, preserving tyres, metal and glazing.
        const paint=new T.Color(kind==='truck'?'#c82b29':'#d97aa9');
        for(let i=0;i<colors.count;i++){
          const r=colors.getX(i),g=colors.getY(i),b=colors.getZ(i);
          if(kind==='truck'?r>.4&&g<.5&&b<.07:r>.29&&g>.24&&b>.2){
            colors.setXYZ(i,paint.r,paint.g,paint.b);
          }
        }
      }
      batch(bays,geometry,material,kind.startsWith('showroom-')?'x':'z');
    };
    void install().catch(()=>{if(!signal.aborted)setTimeout(()=>{if(!signal.aborted)void install().catch(()=>{});},2600);});
  }
}
