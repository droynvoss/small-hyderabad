import type {Station} from './transit-data';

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

// The detailed station has a level floor. Blend from the same sampled datum
// onto the viaduct so the vehicle, rails and pier caps agree on sloping sites.
export function metroGrade(stations:readonly Station[],ground:(x:number,z:number)=>number){
  const cells=new Map<number,{line:string;x:number;z:number;y:number}[]>();
  for(const station of stations){
    if(station.kind!=='metro')continue;
    for(const {line,p:[x,z]} of station.platforms??[]){
      const datum={line,x,z,y:ground(x,z)};
      for(let i=Math.floor((x-16)/32);i<=Math.floor((x+16)/32);i++){
        for(let j=Math.floor((z-16)/32);j<=Math.floor((z+16)/32);j++){
          const key=i*1024+j;
          if(!cells.has(key))cells.set(key,[]);
          cells.get(key)!.push(datum);
        }
      }
    }
  }
  return (line:string|undefined,x:number,z:number)=>{
    const lift=metroTrackLift(line,x,z);
    const local=cells.get(Math.floor(x/32)*1024+Math.floor(z/32));
    if(local)for(const platform of local){
      if(platform.line!==line)continue;
      const d=Math.hypot(platform.x-x,platform.z-z);
      if(d>=16)continue;
      if(d<10)return platform.y+lift;
      const t=(d-10)/6;
      return platform.y+lift+(ground(x,z)-platform.y)*t*t*(3-2*t);
    }
    return ground(x,z)+lift;
  };
}
