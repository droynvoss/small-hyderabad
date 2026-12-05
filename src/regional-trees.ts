import * as T from 'three';
import { buildCanopyBatches } from './kbr-canopy';

type Tree={x:number;z:number;s:number;kind:string};

export function* regionalTrees(points:Tree[],floor:(x:number,z:number)=>number) {
  const group=new T.Group();
  group.name='Regional tree canopies';
  const trees=points.map(point=>{
    const wood=point.kind==='wood'||point.kind==='forest'||point.kind==='orchard';
    const dry=point.kind==='scrub'||point.kind==='cemetery';
    return {...point,h:point.s*(wood?2.98:dry?1.82:2.48),kind:dry?'scrub':point.kind};
  });
  yield* buildCanopyBatches(group,trees,floor,undefined,false);
  return group;
}
