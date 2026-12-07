const cellSize=12,searchRadius=1.25,trackSample=1.6;
const yardApproach=9,maximumSlew=.105;
const keyAt=(x,z)=>Math.floor(x/cellSize)+','+Math.floor(z/cellSize);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

export function indexRailTracks(ways) {
  const index=new Map();
  for(const {p} of ways)for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1], [a,b]=p[i];
    const length=Math.hypot(a-x,b-z);
    if(length<.001)continue;
    const segment={x,z,dx:(a-x)/length,dz:(b-z)/length,length};
    for(let u=Math.floor((Math.min(x,a)-searchRadius)/cellSize);u<=Math.floor((Math.max(x,a)+searchRadius)/cellSize);u++){
      for(let v=Math.floor((Math.min(z,b)-searchRadius)/cellSize);v<=Math.floor((Math.max(z,b)+searchRadius)/cellSize);v++){
        const key=u+','+v;
        let entries=index.get(key);
        if(!entries)index.set(key,entries=[]);
        entries.push(segment);
      }
    }
  }
  return index;
}

function trackOffset(index,x,z,dx,dz,direction){
  let nearest=Infinity,closest=0;
  const tracks=[];
  for(const segment of index.get(keyAt(x,z))??[]){
    const along=segment.dx*dx+segment.dz*dz;
    if(Math.abs(along)<.92)continue;
    const distance=((x-segment.x)*dx+(z-segment.z)*dz)/along;
    if(distance<-.025||distance>segment.length+.025)continue;
    const offset=(segment.x+segment.dx*distance-x)*dz-(segment.z+segment.dz*distance-z)*dx;
    const distanceFromRoute=Math.abs(offset);
    if(distanceFromRoute>searchRadius)continue;
    if(distanceFromRoute<nearest){nearest=distanceFromRoute;closest=offset;}
    if(!tracks.some(track=>Math.abs(offset-track)<.13))tracks.push(offset);
  }
  if(tracks.length>2)return null;
  if(tracks.length<2)return closest;
  const left=Math.max(...tracks),right=Math.min(...tracks);
  const spacing=left-right;
  if(spacing<.16)return closest;
  // Only a clearly mapped pair can be treated as opposite directions.
  const separation=spacing>=.425?spacing:.465;
  return (left+right)*.5+direction*separation*.5;
}

// These timetable routes share the same yard leg. Their source points jump
// sideways at the platform ends. Use the rail rendered through the station.
const secunderabadMmts=new Set([
  'mmts-ramachandrapuram','mmts-through-umdanagar','mmts-through-medchal',
  'mmts-through-deccan','mmts-through-deccan-north',
]);
const junctionOrigin=[403.087,-311.442],angle=1.8281;
const acrossX=Math.cos(angle),acrossZ=-Math.sin(angle),alongX=-acrossZ,alongZ=acrossX;
const localCoordinates=([x,z])=>{
  const dx=x-junctionOrigin[0],dz=z-junctionOrigin[1];
  return [dx*acrossX+dz*acrossZ,dx*alongX+dz*alongZ];
};
const platformRail=[[355.55,-303.26],[367.22,-306.97],[431.81,-324.10]].map(localCoordinates);

function followSecunderabadPlatform(point) {
  const [across,along]=localCoordinates(point);
  if(along<-54||along>49||across<1||across>7)return;
  const [start,bend,end]=platformRail;
  const [a,b]=along<bend[1]?[start,bend]:[bend,end];
  const onRail=a[0]+(b[0]-a[0])*clamp((along-a[1])/(b[1]-a[1]),0,1);
  const t=clamp(Math.min((along+54)/18,(49-along)/18),0,1);
  const shift=(onRail-across)*t*t*(3-2*t);
  point[0]+=shift*acrossX;
  point[1]+=shift*acrossZ;
}

export function alignTrainTrack(path,index,direction,routeId){
  if(!index.size)return path;
  const {points,lengths,length}=path;
  const result=[],stations=[],normals=[],offsets=[];
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[x,z]=points[i],size=lengths[i]-lengths[i-1];
    const count=Math.max(1,Math.ceil(size/trackSample));
    for(let n=0;n<count;n++){
      const t=n/count;
      result.push([a+(x-a)*t,b+(z-b)*t]);
      stations.push(lengths[i-1]+size*t);
    }
  }
  result.push([...points.at(-1)]);
  stations.push(length);
  for(let i=0;i<result.length;i++){
    const [x,z]=result[i],a=result[Math.max(0,i-1)],b=result[Math.min(result.length-1,i+1)];
    const norm=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
    const dx=(b[0]-a[0])/norm,dz=(b[1]-a[1])/norm;
    normals.push([dz,-dx]);
    offsets.push(trackOffset(index,x,z,dx,dz,direction));
  }
  if(offsets.includes(null)){
    // Yards and stations have parallel platform faces, not highway-style lanes.
    // Use the scheduled centreline there and remove the lateral bias on approach.
    const distanceToYard=new Float32Array(stations.length);
    let last=-Infinity;
    for(let i=0;i<stations.length;i++){
      if(offsets[i]===null)last=stations[i];
      distanceToYard[i]=stations[i]-last;
    }
    last=Infinity;
    for(let i=stations.length-1;i>=0;i--){
      if(offsets[i]===null)last=stations[i];
      const t=clamp(Math.min(distanceToYard[i],last-stations[i])/yardApproach,0,1);
      offsets[i]=(offsets[i]??0)*t*t*(3-2*t);
    }
  }
  // Picked rails can change at a turnout or where survey coverage ends. Limit
  // the approach in both directions, including on tightly spaced source points.
  for(const direction of [1,-1]){
    for(let i=direction===1?1:offsets.length-2;i>0&&i<offsets.length-1;i+=direction){
      const prior=i-direction;
      const limit=Math.abs(stations[i]-stations[prior])*maximumSlew;
      offsets[i]=clamp(offsets[i],offsets[prior]-limit,offsets[prior]+limit);
    }
  }
  const usePlatformTrack=secunderabadMmts.has(routeId);
  for(let i=0;i<result.length;i++){
    const offset=offsets[i];
    result[i][0]+=normals[i][0]*offset;
    result[i][1]+=normals[i][1]*offset;
    if(usePlatformTrack)followSecunderabadPlatform(result[i]);
  }
  return {...path,points:result,lengths:Float32Array.from(stations)};
}

function segmentAt(lengths,value) {
  let low=1,high=lengths.length-1;
  while(low<high){
    const middle=(low+high)>>>1;
    if(lengths[middle]<value)low=middle+1;
    else high=middle;
  }
  return low;
}

function pointAt(path,index,distance){
  const {lengths,points}=path, a=points[index-1],b=points[index];
  const t=(distance-lengths[index-1])/(lengths[index]-lengths[index-1]);
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
}

function pointToSegmentSquared(p,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],x=p[0]-a[0],z=p[1]-a[1];
  const t=clamp((x*dx+z*dz)/(dx*dx+dz*dz||1),0,1);
  return (x-t*dx)**2+(z-t*dz)**2;
}

function sectionsTouch(a,b,c,d,limit){
  const ux=b[0]-a[0],uz=b[1]-a[1],vx=d[0]-c[0],vz=d[1]-c[1],divider=ux*vz-uz*vx;
  if(Math.abs(divider)>1e-8){
    const x=c[0]-a[0],z=c[1]-a[1],u=(x*vz-z*vx)/divider,v=(x*uz-z*ux)/divider;
    if(u>=0&&u<=1&&v>=0&&v<=1)return true;
  }
  return pointToSegmentSquared(a,c,d)<limit||pointToSegmentSquared(b,c,d)<limit||
    pointToSegmentSquared(c,a,b)<limit||pointToSegmentSquared(d,a,b)<limit;
}

function conflicts(a,b){
  const gap=(a.width+b.width)/2+.025;
  if(a.maxX+gap<b.minX||b.maxX+gap<a.minX||a.maxZ+gap<b.minZ||b.maxZ+gap<a.minZ)return false;
  for(let i=1;i<a.points.length;i++)for(let j=1;j<b.points.length;j++){
    if(sectionsTouch(a.points[i-1],a.points[i],b.points[j-1],b.points[j],gap*gap))return true;
  }
  return false;
}

function reserve(move,from,to){
  const {path,halfLength,width}=move;
  const low=clamp(Math.min(from,to)-halfLength,0,path.length),high=clamp(Math.max(from,to)+halfLength,0,path.length);
  const first=segmentAt(path.lengths,low),last=segmentAt(path.lengths,high);
  const points=[pointAt(path,first,low),...path.points.slice(first,last),pointAt(path,last,high)];
  let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
  for(const [x,z] of points){minX=Math.min(x,minX);maxX=Math.max(x,maxX);minZ=Math.min(z,minZ);maxZ=Math.max(z,maxZ);}
  return {points,minX,maxX,minZ,maxZ,width,distance:to,path};
}

/** Resolve positions on shared rail for Express and MMTS together. The timetable remains the target. */
export class RailTraffic {
  positions=new Map();
  time=undefined;

  update(moves,now){
    const elapsed=this.time===undefined?Infinity:now-this.time;

    if(elapsed<0||elapsed>8000)this.positions.clear();
    this.time=now;
    const active=new Set(moves.map(move=>move.key));
    for(const key of this.positions.keys())if(!active.has(key))this.positions.delete(key);
    const ordered=[...moves.filter(move=>this.positions.has(move.key)),...moves.filter(move=>!this.positions.has(move.key))];
    for(const move of ordered){
      const {key,desired,direction,path}=move;
      const previous=this.positions.get(key);
      if(previous){
        if((desired-previous.distance)*direction<=1e-6)continue;
        const advance=Math.min(Math.abs(desired-previous.distance),elapsed*.0042);
        const distance=previous.distance+direction*advance;
        if(!this.blocked(key,reserve(move,previous.distance,distance)))this.positions.set(key,reserve(move,distance,distance));
        continue;
      }
      // A new train can start farther back on its track when its approach is occupied.
      for(let setback=0;setback<=move.halfLength*2+1;setback+=.8){
        const distance=desired-setback*direction;
        if(distance<0||distance>path.length)break;
        const candidate=reserve(move,distance,distance);
        if(this.blocked(key,candidate))continue;
        this.positions.set(key,candidate);
        break;
      }
    }
    return this.positions;
  }

  blocked(key,candidate){
    for(const [other,placed] of this.positions)if(key!==other&&conflicts(candidate,placed))return true;
    return false;
  }
}


