const interchangeLift:Record<string,{x:number;z:number;lift:number}> = {
  'metro-red':{x:-215.19,z:-339.54,lift:.85},
  'metro-green':{x:221.51,z:282.63,lift:.74},
};

/** Rise into the upper platform at Ameerpet and MGBS, with a flat station throat. */
export function metroTrackLift(line:string|undefined,x:number,z:number) {
  const interchange=line?interchangeLift[line]:undefined;
  if(!interchange)return 0;
  const distance=Math.hypot(x-interchange.x,z-interchange.z);
  if(distance>=54)return 0;
  const t=Math.max(0,(distance-12)/42);
  return interchange.lift*(1-t*t*(3-2*t));
}
