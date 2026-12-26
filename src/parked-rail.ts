import * as T from 'three';
import { commuterParts, loadExpressModel } from './motion';
import { EXPRESS_CAR_SCALE, MMTS_CAR_SCALE } from './rail-electrification';
import { applyIllustratedMaterial } from './illustrated-material';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';

type Kind='army'|'icf-sleeper'|'lhb'|'lhb-wdp4d'|'demu-cab'|'demu-trailer'|'mmts-cab'|'mmts-trailer'|'mmts-motor';
export type YardCar={kind:Kind;x:number;y:number;z:number;turn:number;pitch:number};

async function yardModel(kind:Kind) {
  if(kind==='mmts-cab'||kind==='mmts-trailer'||kind==='mmts-motor'){
    const geometry=commuterParts(kind==='mmts-cab'?1:0,kind==='mmts-motor');
    const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.98});
    applyIllustratedMaterial(material,.62,'model');
    return {geometry,material};
  }
  if(kind==='army'){
    const model=await loadExpressModel('icf-sleeper');
    const colors=model.geometry.getAttribute('color');
    const olive=new T.Color('#304b37'),band=new T.Color('#aeaa70');
    for(let i=0;i<colors.count;i++){
      const blue=Math.round(colors.getZ(i)*255);
      const tint=blue===56?olive:blue===170?band:undefined;
      if(tint)colors.setXYZ(i,tint.r,tint.g,tint.b);
    }
    return model;
  }
  return loadExpressModel(kind);
}

// A static rake needs one draw per vehicle type, independent of its length.
export async function parkedRail(cars:YardCar[],origin:T.Vector3,coverage:SiteCoverage) {
  const group=new T.Group();
  group.name='Stabled rolling stock';
  const loads=await Promise.allSettled([...new Set(cars.map(c=>c.kind))].map(async kind=>{
    const row=cars.filter(c=>c.kind===kind);
    const {geometry,material}=await yardModel(kind);
    applySiteCoverage(material,coverage,true);
    const batch=new T.InstancedMesh(geometry,material,row.length);
    batch.name=kind;
    const pose=new T.Object3D();
    if(kind.startsWith('mmts-'))pose.scale.set(MMTS_CAR_SCALE.width,MMTS_CAR_SCALE.height,MMTS_CAR_SCALE.length);
    else pose.scale.setScalar(EXPRESS_CAR_SCALE);
    for(const [i,car] of row.entries()){
      pose.position.set(car.x,car.y,car.z).sub(origin);
      pose.rotation.set(car.pitch,car.turn,0,'YXZ');
      pose.updateMatrix();
      batch.setMatrixAt(i,pose.matrix);
    }
    group.add(batch);
  }));
  for(const result of loads)if(result.status==='rejected')console.warn('Stabled train unavailable',result.reason);
  return group;
}
