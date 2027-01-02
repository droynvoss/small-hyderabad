import type {Route, Station} from './transit-data';

function ramp(distance:number,flat:number,end:number){
  if(distance<=flat)return 1;
  if(distance>=end)return 0;
  const t=(distance-flat)/(end-flat);
  return 1-t*t*(3-2*t);
}

// Rail datum in 10 m units. Keep the upper deck high until both tracks,
// including the outside rail of the bend, have cleared the lower route.
export function metroTrackLift(line:string|undefined,x:number,z:number){
  if(line==='metro-red')return .85*ramp(Math.hypot(x+215.19,z+339.54),22,57);
  if(line!=='metro-green')return 0;
  if(z<0)return .85*ramp(Math.hypot(x-346.44,z+439.84),23,58);

  const u=x-221.51,v=z-282.63,d=Math.hypot(u,v);
  if(d>70)return 0;
  // The MGBS approach runs above Red for several hundred metres to the
  // northwest. A circle centred on the station cuts this shared span short.
  const t=Math.max(0,Math.min(1,-(u*33+v*23)/(33*33+23*23)));
  const lateral=Math.hypot(u+t*33,v+t*23);
  const deck=.74+.20*(1-ramp(d,10,19));
  return Math.max(.74*ramp(d,12,54),deck*ramp(lateral,4,25));
}

// Find the lower deck at proposed upper piers only, once at build time.
// Transverse crossings span the opening. On the long parallel section
// use the lower girder's shoulders to carry the upper deck.
export function lowerGuideway(routes:readonly Route[],line:string|undefined,x:number,z:number){
  if(metroTrackLift(line,x,z)<.4)return;
  const lower=routes.find(r=>r.id===(line==='metro-green'&&z>0?'metro-red':'metro-blue'));
  if(!lower)return;
  let best=1.62**2,hit;
  for(let i=1;i<lower.p.length;i++){
    const [a,b]=lower.p[i-1],[u,v]=lower.p[i];
    if(x<Math.min(a,u)-1.62||x>Math.max(a,u)+1.62||z<Math.min(b,v)-1.62||z>Math.max(b,v)+1.62)continue;
    const dx=u-a,dz=v-b;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    const px=a+t*dx,pz=b+t*dz,d=(x-px)**2+(z-pz)**2;
    if(d<best){
      best=d;
      hit={x:px,z:pz,line:lower.id,angle:Math.atan2(dx,dz),distance:Math.sqrt(d)};
    }
  }
  return hit;
}

// The detailed station has a level floor. Blend from the same sampled datum
// onto the viaduct so the vehicle, rails and pier caps agree on sloping sites.
export function platformGrade(ground:(x:number,z:number)=>number,x:number,z:number,px:number,pz:number,y:number){
  const d=Math.hypot(px-x,pz-z);
  if(d<=10)return y;
  if(d>=16)return ground(x,z);
  const t=(d-10)/6;
  return y+(ground(x,z)-y)*t*t*(3-2*t);
}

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
      return platformGrade(ground,x,z,platform.x,platform.z,platform.y)+lift;
    }
    return ground(x,z)+lift;
  };
}
