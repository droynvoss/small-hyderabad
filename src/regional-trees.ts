import * as T from 'three';
import { buildCanopyBatches } from './kbr-canopy';

type Tree={x:number;z:number;s:number;kind:string;h?:number};

export function* regionalTrees(points:Tree[],floor:(x:number,z:number)=>number,detail=false) {
  const group=new T.Group();
  group.name='Regional tree canopies';
  const trees=points.map(point=>{
    if(point.kind==='understory')return {...point,h:point.s*1.10};
    const wood=point.kind==='wood'||point.kind==='forest'||point.kind==='orchard';
    const dry=point.kind==='scrub'||point.kind==='cemetery';
    return {...point,h:point.h??point.s*(wood?2.98:dry?1.82:2.48),kind:dry?'scrub':point.kind};
  });
  const distance=new T.Group();
  yield* buildCanopyBatches(distance,trees,floor,undefined,false);
  group.add(distance);
  if(detail&&trees.length){
    const near=new T.Group();
    near.visible=false;
    yield* buildCanopyBatches(near,trees,floor,undefined,true);
    group.add(near);
    group.userData.setTreeDetail=(close:boolean)=>{near.visible=close;distance.visible=!close;};
  }
  return group;
}
