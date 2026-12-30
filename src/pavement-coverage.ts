import {MathUtils,type Object3D} from 'three';

// Road geometry uses a dithered fade. Start revealing traffic only when
// most of the asphalt is opaque, including during mobile overview swaps.
export function pavementCoverage(tile?:Object3D|null):number{
  if(!tile?.visible||!tile.parent?.visible)return 0;
  const style=tile.userData.style;
  if(!style?.streets.visible&&!style?.streetOverview?.visible)return 0;
  return MathUtils.smoothstep(style.roads.streets.value,.7,.98);
}

// Include the threshold in the static-prop cache key, so parked vehicles
// are built once when asphalt settles, not on every frame of the fade.
export function streetPropsReady(tile:Object3D){
  return tile.visible&&(tile.userData.style?.roads?.streets.value??1)>=.98;
}
