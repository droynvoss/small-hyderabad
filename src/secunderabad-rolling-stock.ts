import * as T from 'three';
import { disposePaintedAsset, loadPaintedAsset, type SpecialLhbAsset, type VandeAsset } from './painted-asset';
import { EXPRESS_CAR_SCALE, railHeadLift } from './rail-electrification';
import type { MapPoint } from './transit-data';

const passengerStock=['wap4','wap7','wag9','lhb','icf-sleeper','icf-general'] as const;
export type PassengerRollingStock=typeof passengerStock[number]|VandeAsset|SpecialLhbAsset;
export type ExpressRollingStock=PassengerRollingStock|`${'memu'|'demu'}-${'cab'|'trailer'}`;
type RollingStockModel=Awaited<ReturnType<typeof loadPaintedAsset>>&{length:number};

export async function loadPassengerRollingStock(name:PassengerRollingStock):Promise<RollingStockModel> {
  // The three Co-Co variants share the detailed dual-cab shell. Each caller
  // owns its geometry, so repaint only the three authored body pigments.
  const standard=name==='wap7',freight=name==='wag9';
  const model=await loadPaintedAsset(standard||freight?'lhb-amrit-wap7':name);
  if(standard||freight){
    const colors=model.geometry.getAttribute('color');
    const body=new T.Color(freight?'#247446':'#f3f2e9');
    const belt=new T.Color(freight?'#f3cd43':'#cb2327');
    const legend=new T.Color(freight?'#fff0ae':'#26303c');
    for(let i=0;i<colors.count;i++){
      const pigment=Math.round(colors.getX(i)*255);
      const tint=pigment===85?body:pigment===192?belt:pigment===184?legend:undefined;
      if(tint)colors.setXYZ(i,tint.r,tint.g,tint.b);
    }
  }
  const {min,max}=model.geometry.boundingBox!;
  return {...model,length:max.z-min.z};
}

const formations:{track:MapPoint[];offset:number;cars:PassengerRollingStock[]}[]=[
  {track:[[407.75,-299.31],[397.58,-296.97],[390,-296.36],[370.96,-298.24]],offset:5.2,cars:['wap4','icf-general','icf-sleeper','icf-sleeper']},
  {track:[[407.8,-298.7],[399.5,-296.75],[390.57,-295.66],[371.52,-297.67]],offset:7.7,cars:['wap7','lhb','lhb','lhb','lhb']},
  {track:[[407.9,-298.1],[395.23,-295.45],[390.04,-295.23],[372.18,-297.1]],offset:8.2,cars:['wag9']},
];

function measure(path:MapPoint[],at:number):MapPoint {
  for(let i=1;i<path.length;i++){
    const [a,b]=[path[i-1],path[i]],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(at<=length)return [T.MathUtils.lerp(a[0],b[0],at/length),T.MathUtils.lerp(a[1],b[1],at/length)];
    at-=length;
  }
  return path.at(-1)!;
}

export async function secunderabadRollingStock(floor:(x:number,z:number)=>number,signal:AbortSignal) {
  const keys=[...new Set(formations.flatMap(({cars})=>cars))];
  const group=new T.Group();
  group.name='Secunderabad rolling stock';
  const requests=await Promise.allSettled(keys.map(async name=>[name,await loadPassengerRollingStock(name)] as const));
  const models=new Map(requests.flatMap(result=>result.status==='fulfilled'?[result.value]:[]));
  const failed=requests.find(result=>result.status==='rejected');
  if(signal.aborted||failed){
    for(const model of models.values())disposePaintedAsset(model);
    if(!signal.aborted&&failed)throw failed.reason;
    return;
  }
  for(const {track,offset,cars} of formations){
    let distance=offset;
    for(const kind of cars){
      const {geometry,material}=models.get(kind)!;
      const length=models.get(kind)!.length*EXPRESS_CAR_SCALE;
      distance+=length*.5;
      const [x,z]=measure(track,distance),front=measure(track,distance-length*.4),rear=measure(track,distance+length*.4);
      const mesh=new T.Mesh(geometry,material);
      mesh.scale.setScalar(EXPRESS_CAR_SCALE);
      mesh.position.set(x,floor(x,z)+railHeadLift,z);
      mesh.rotation.set(-Math.atan2(floor(...front)-floor(...rear),length*.8),
        Math.atan2(front[0]-rear[0],front[1]-rear[1]),0,'YXZ');
      group.add(mesh);
      distance+=length*.5+.048*EXPRESS_CAR_SCALE;
    }
  }
  return group;
}
