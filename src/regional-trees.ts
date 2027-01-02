import * as T from 'three';
import { applySiteCoverage } from './site-detail-fade';
import { canopyShadows, type SolarShadowUniforms } from './solar-shadow';
import { buildCanopyBatches } from './kbr-canopy';

type Tree={x:number;z:number;s:number;kind:string;h?:number};

export function* regionalTrees(points:Tree[],floor:(x:number,z:number)=>number,detail=false,sun?:SolarShadowUniforms) {
  const group=new T.Group();
  group.name='Regional tree canopies';
  const trees=points.map(point=>{
    if(point.kind==='understory')return {...point,h:point.s*1.10};
    if(point.kind==='shade'||point.kind==='courtyard'){
      // Vary between spreading garden trees and narrower upright ones
      // without increasing the road and roof clearance radius.
      const seed=Math.abs(Math.round(point.x*97+point.z*163));
      const form=1.34+(seed%13)*.078;
      return {...point,h:point.h??point.s*form};
    }
    if(point.kind==='grove'){
      const seed=Math.abs(Math.round(point.x*83+point.z*29));
      return {...point,h:point.s*(1.06+(seed%19)*.034)};
    }
    const wood=point.kind==='wood'||point.kind==='forest'||point.kind==='orchard';
    const dry=point.kind==='scrub'||point.kind==='cemetery';
    return {...point,h:point.h??point.s*(wood?1.78:dry?1.52:point.kind==='verge'?2.48:1.87),kind:dry?'scrub':point.kind};
  });
  const distance=new T.Group();
  const farMaterial=yield* buildCanopyBatches(distance,trees,floor,undefined,false);
  group.add(distance);
  if(detail&&farMaterial){
    const near=new T.Group();
    near.visible=false;
    const nearMaterial=yield* buildCanopyBatches(near,trees,floor,undefined,true);
    group.add(near);
    // Complementary screen-door masks share the depth buffer. Only submit
    // both levels inside the transition, and ease whole tiles in on arrival.
    const blend={value:0},visible={value:1};
    if(!nearMaterial)return group;
    applySiteCoverage(farMaterial,blend,false,visible);
    applySiteCoverage(nearMaterial,blend,true);
    const shade=sun?yield* canopyShadows(trees,floor,sun):undefined;
    if(shade)group.add(shade);
    group.userData.setTreeDetail=(span:number,loaded:number)=>{
      visible.value=loaded*(1-T.MathUtils.smoothstep(span,585,750));
      blend.value=visible.value*(1-T.MathUtils.smoothstep(span,48,73));
      if(shade){
        shade.material.opacity=visible.value*(1-T.MathUtils.smoothstep(span,54,94));
        shade.visible=shade.material.opacity>0&&sun!.strength.value>.002;
      }
      near.visible=blend.value>0;
      distance.visible=visible.value>blend.value;
    };
  }
  return group;
}
