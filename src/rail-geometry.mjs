// Distances on a timetable are measured on its original centreline. An
// offset running rail (especially a terminal berth) has a different length.
// Keep schedule anchors, but walk actual rail metres for couplers and blocks.
const measured=new WeakMap();
function interpolate(from,to,value){
  let lo=1,hi=from.length-1;
  while(lo<hi){
    const mid=(lo+hi)>>>1;
    if(from[mid]<value)lo=mid+1;else hi=mid;
  }
  const span=from[lo]-from[lo-1];
  return to[lo-1]+(to[lo]-to[lo-1])*(span?(value-from[lo-1])/span:0);
}

export function measuredRail(path){
  let rail=measured.get(path);
  if(rail)return rail;
  const {points,lengths:schedule}=path;
  const lengths=new Float64Array(points.length);
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    lengths[i]=lengths[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]);
  }
  rail={points,lengths,length:lengths.at(-1),at:d=>interpolate(schedule,lengths,d)};
  measured.set(path,rail);
  return rail;
}

export function railOffset(path,d,offset){
  if(!offset)return d;
  const rail=measuredRail(path);
  return interpolate(rail.lengths,path.lengths,rail.at(d)+offset);
}

// A change in slope contributes a quadratic arc spanning both sides of
// the vertex. Sum the arcs so consecutive bends blend even on very uneven
// survey samples. Straight rail is unchanged. Only build this on route creation.
export function easeRail(points,lengths,low=lengths[0],high=lengths.at(-1)){
  const n=points.length;
  let first=1,last=n-2;
  while(first<=last&&lengths[first]<low)first++;
  while(last>=first&&lengths[last]>high)last--;
  if(first>last)return;
  const dx=new Float64Array(last-first+1),dz=new Float64Array(dx.length);
  for(let pass=0;pass<4;pass++){
    let changed=false;
    for(let i=first;i<=last;i++){
      const a=points[i-1],b=points[i],c=points[i+1],d=lengths[i];
      const left=d-lengths[i-1],right=lengths[i+1]-d;
      if(left<=0||right<=0)continue;
      const x=(c[0]-b[0])/right-(b[0]-a[0])/left;
      const z=(c[1]-b[1])/right-(b[1]-a[1])/left;
      const limit=pass===0?.022:.072;
      if(x*x+z*z<limit*limit)continue;
      const radius=1.95;
      for(let j=i;j>=first&&d-lengths[j]<radius;j--){
        const w=(radius-(d-lengths[j]))**2/(4*radius);
        dx[j-first]+=x*w;dz[j-first]+=z*w;
      }
      for(let j=i+1;j<=last&&lengths[j]-d<radius;j++){
        const w=(radius-(lengths[j]-d))**2/(4*radius);
        dx[j-first]+=x*w;dz[j-first]+=z*w;
      }
      changed=true;
    }
    if(!changed)break;
    for(let j=first;j<=last;j++){
      const k=j-first;
      if(!dx[k]&&!dz[k])continue;
      const w=Math.min(1,(lengths[j]-low)/2,(high-lengths[j])/2);
      if(w>0)points[j]=[points[j][0]+dx[k]*w,points[j][1]+dz[k]*w];
      dx[k]=dz[k]=0;
    }
  }
}
