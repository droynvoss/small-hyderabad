// TomTom's 2025 Hyderabad city results supply the average and rush-hour anchors.
// Intermediate periods are interpolated. These are historic city averages, without live positions.
const averageCity = 600/(32+37/60);
const meanHighway = 34.1;
const hoursIST = 5.5;
// Keep a little time compression for the miniature, while letting street
// vehicles approach junctions at a similar pace to scheduled buses.
const realityTimeLapse = 2;
const weekdaySpeed = [[0,25],[2,600/21],[6,24],[9.5,17.2],[13,averageCity],
  [18,15.2],[22,20.7],[24,25]];

const clamp = (value,low,high) => Math.min(high,Math.max(low,value));
const ease = t => t*t*(3-2*t);

export function typicalRoadSpeeds(now) {
  const local = new Date(now+hoursIST*3_600_000);
  const hour = local.getUTCHours()+local.getUTCMinutes()/60;
  const before = weekdaySpeed.findIndex(([h])=>h>hour)-1;
  const [start,a]=weekdaySpeed[before], [end,b]=weekdaySpeed[before+1];
  let city=a+(b-a)*ease((hour-start)/(end-start));
  // Sunday afternoons in the published series tend to be quicker. Saturday is still busy.
  if(local.getUTCDay()===0) city+=ease(clamp((hour-6)/5,0,1))*(1-ease(clamp((hour-19)/4,0,1)))*2.1;
  const highway=meanHighway+(city-averageCity)*.30;
  return {city,highway};
}

export function trafficClockRate(now) {
  const {city,highway}=typicalRoadSpeeds(now);
  // Scene distances are expressed in units of roughly 10 m.
  return {city:city*realityTimeLapse/36,highway:highway*(averageCity/meanHighway)*realityTimeLapse/36};
}

// Selected approaches to the corridors identified by Hyderabad Traffic Police.
// Anchor lines from the map are used to match aligned arterials. The speed weights are illustrative.
const corridors=[
  [[-145.39,-261],[-215.22,-339.53],[-242.28,-366.68],[-280.72,-467.72]],
  [[-130.4,20.5],[-158.2,67.7],[-308.4,102.8],[-413.2,81.7],[-522.5,69.4],[-612,49.5],[-716.3,-62.4]],
  [[-85.4,-362.47],[121.13,-429.61],[225.62,-427.91],[280.3,-418.4],[365.4,-364.8],[429.4,-341.87]],
  [[198.2,225.6],[266.6,266.4],[306.96,309.41],[405.46,351.27],[498.66,377.52],[644.83,405.62]],
  [[54.81,142.24],[89.4,196.7],[116.3,250.2],[124.4,303.1],[122.6,371.9],[107.0,424.5],[105.7,466.6]],
];

// Broad approaches from the supplied Google traffic snapshot, snapped to
// mapped arterials. This biases the simulation, not a live speed reading.
const pressureRoutes=[
  // HITEC City, Madhapur and the Jubilee Hills approach
  [[-865,-555],[-868,-469],[-811,-364],[-698,-376],[-585,-275],[-485,-229],[-422,-205],[-382,-173]],
  // Gachibowli and the western IT corridor
  [[-1191,-445],[-1173,-429],[-1031,-430],[-990,-414],[-868,-469]],
  // Kukatpally, Moosapet and Balanagar
  [[-620,-910],[-487,-820],[-380,-681],[-281,-468]],
  [[-487,-820],[-319,-734],[-207,-690],[-175,-815]],
  // Panjagutta, Lakdikapul and Nampally
  [[-145,-261],[-176,-150],[-158,-110],[-148,-34],[-85,20],[0,66],[55,142]],
  // Secunderabad station and the Sangeet / RTC Cross Roads approaches
  [[225,-428],[333,-393],[429,-399],[417,-307],[365,-160],[337,-20]],
];

const arterial = /^(trunk|primary|secondary)$/;
const corridorWidth=7;
const corridorLegs=corridors.concat(pressureRoutes).flatMap((line,corridor)=>line.slice(1).map(([bx,bz],i)=>{
  const width=corridor<corridors.length?corridorWidth:32;
  const [ax,az]=line[i],dx=bx-ax,dz=bz-az;
  return {width,corridor,ax,az,dx,dz,distanceSquared:dx*dx+dz*dz,x0:Math.min(ax,bx)-width,
    x1:Math.max(ax,bx)+width,z0:Math.min(az,bz)-width,z1:Math.max(az,bz)+width};
}));
const byClass={motorway:1.10,trunk:1.23,primary:1.06,secondary:.91,tertiary:.83,residential:.69,unclassified:.73};
const speeds = new WeakMap();
const matches = new WeakMap();

// JICA ITS traffic survey, December 2011, Vol. 1, sites 24, 27, 36 and 37.
// Positions are the mapped surface intersections. Counts are turning movements
// across all approaches, so they set relative demand, not cars per road segment.
const countSites = [
  { at: [-145.39,-261], daily:305665, am:[10.5,22995], pm:[18.5,28643] },
  { at: [225.62,-427.91], daily:232356, am:[10.5,14839], pm:[19.5,17800] },
  { at: [1011.13,54.97], daily:326723, am:[10.5,19589], pm:[18.5,18570] },
  { at: [338.06,-22.48], daily:207204, am:[11.5,13300], pm:[19.5,16752] },
];

/** Weight the initial traffic sample by street class and published local demand. */
export function roadDensityWeight(road, now) {
  const kind=road.k?.replace(/_link$/,'');
  const weights={motorway:1.23,trunk:1.17,primary:1,secondary:.76,tertiary:.51,residential:.23,unclassified:.31};
  const base=weights[kind]??.32;
  if(!arterial.test(road.k??'')||(road.y??0)!==0)return base;
  const local=new Date(now+hoursIST*3_600_000);
  const hour=local.getUTCHours()+local.getUTCMinutes()/60;
  const middle=road.p[Math.floor(road.p.length*.5)];
  let measured=0;
  for(const {at,daily,am,pm} of countSites){
    const distance=Math.hypot(middle[0]-at[0],middle[1]-at[1]);
    if(distance>35)continue;
    const hourly=daily/24;
    const pulse=([atHour,count])=>1+Math.max(0,count/hourly-1)*Math.exp(-((hour-atHour)**2)/3.3);
    const index=Math.sqrt(hourly/9000*Math.max(pulse(am),pulse(pm)));
    measured=Math.max(measured,(index-.65)*(1-ease(distance/35)));
  }
  return base+measured+(onReportedCorridor(road)?.17:0);
}

function corridorAt(road) {
  if(matches.has(road))return matches.get(road);
  if(!arterial.test(road.k??'') || (road.y??0)<0 || road.p.length<2)return;
  const middle=Math.floor((road.p.length-1)*.5);
  const [x0,z0]=road.p[middle], [x1,z1]=road.p[middle+1];
  const dx=x1-x0,dz=z1-z0,length=Math.hypot(dx,dz);
  if(length<.02)return;
  const x=(x0+x1)*.5,z=(z0+z1)*.5;
  const leg=corridorLegs.find(leg=>{
    if(x<leg.x0||x>leg.x1||z<leg.z0||z>leg.z1)return false;
    const {ax,az,dx:ux,dz:uz,distanceSquared:d}=leg;
    if(Math.abs(dx*ux+dz*uz)<length*Math.sqrt(d)*.73)return false;
    const t=clamp(((x-ax)*ux+(z-az)*uz)/d,0,1);
    return Math.hypot(x-ax-ux*t,z-az-uz*t)<=leg.width;
  });
  const corridor=leg?.corridor;
  matches.set(road,corridor);
  return corridor;
}

// Reuse proven circuits instead of doing extra graph searches. Long routes
// get the extra traffic only if most of their length is on major roads.
export function additionalTraffic(path,count,now,peak=clamp((25-typicalRoadSpeeds(now).city)/10,0,1)) {
  if(path.length<42||!count)return 0;
  let major=0,busy=0;
  for(let i=0;i<path.roads.length;i++){
    const road=path.roads[i];
    if(!arterial.test(road.k)&&road.k!=='motorway')continue;
    const length=path.lengths[i+1]-path.lengths[i];
    major+=length;
    if(onReportedCorridor(road))busy+=length;
  }
  if(major<path.length*.58)return 0;
  const increase=(busy/major>.16 ? 2.05 : 1.04)*(.45+.55*peak);
  return Math.max(0,Math.min(Math.round(count*increase),Math.floor(path.length/6)-count,14));
}

export function onReportedCorridor(road) {
  return corridorAt(road)!==undefined;
}

// Light traffic shares from the published 2018 field counts, Figures 4, 7 and 9.
// Dilsukhnagar and Koti are pooled. Bus shares are sampled separately from these counts.
const lightMix = {0:[75319,8112,16158],3:[8755+21149,5253+11046,4983+9052]};

export function observedLightVehicle(road,roll) {
  const counts=lightMix[corridorAt(road)];
  if(!counts)return;
  const [two,three,four]=counts,sample=roll*(two+three+four);
  return sample<two ? 'two-wheel' : sample<two+three ? 'rickshaw' : 'car';
}

// Profile changes are illustrative. The peak fleet is seeded once. Its
// active share follows the same Hyderabad clock as the driving speeds.
const freightAreas=[
  [-1875,-938,170],[-143,-1125,180],[1471,-758,190],[-333,1124,140],
];
export function junctionDemand(now){
  const {city}=typicalRoadSpeeds(now);
  const pressure=clamp((25-city)/10,0,1);
  return {volume:.45+.55*pressure,deliveryInterval:pressure>.7?7:3};
}

export function localVehicle(road,index,fast){
  if(road.k==='residential'||road.k==='unclassified')return [3,0,1,4,0,3,1,4][index%8];
  if(fast||arterial.test(road.k)){
    const [x,z]=road.p[road.p.length>>1];
    for(const [u,v,r] of freightAreas)if((x-u)**2+(z-v)**2<r*r){
      return (fast?[0,5,0,0,5,0]:[0,5,1,0,3,5,0,4])[index%(fast?6:8)];
    }
  }
  return fast?(index%7===2?5:0):[1,3,0,4,0,3,1,0,4,0,3,0][index%12];
}

// Only evaluate the next corner for a visible driver. Distances are in
// map units. Approach a square turn at about half straight-line speed.
export function cornerLimit(path,index,distance){
  const remaining=path.lengths[index]-distance;
  if(remaining>1.4)return 1;
  const a=path.points[index-1],b=path.points[index],c=path.points[index+1]??path.points[1];
  const dx=b[0]-a[0],dz=b[1]-a[1],ux=c[0]-b[0],uz=c[1]-b[1];
  const norm=Math.sqrt((dx*dx+dz*dz)*(ux*ux+uz*uz));
  if(!norm)return 1;
  const turn=clamp((.96-(dx*ux+dz*uz)/norm)*1.2,0,1);
  return 1-(dx*uz-dz*ux>0?.59:.48)*turn*(1-ease(remaining/1.4));
}

function roadFactor(road) {
  const cached=speeds.get(road);
  if(cached!==undefined)return cached;
  const link=road.k?.endsWith('_link');
  const kind=road.k?.replace(/_link$/,'');
  const factor=(byClass[kind]??.73)*(link ? .75 : 1)*(onReportedCorridor(road) ? .82 : 1);
  speeds.set(road,factor);
  return factor;
}

export function createRoadPace(lengths, roads) {
  const pacing=new Float32Array(lengths.length);
  let highwayDistance=0;
  for(let i=1;i<lengths.length;i++){
    const road=roads[i-1],length=lengths[i]-lengths[i-1];
    const motorway=road.k?.startsWith('motorway');
    // Mixed routes remain continuous across ramps while preserving the faster motorway subsegment.
    pacing[i]=pacing[i-1]+length/(roadFactor(road)*(motorway?meanHighway/averageCity:1));
    if(motorway)highwayDistance+=length;
  }
  return {pacing,highwayShare:highwayDistance/lengths.at(-1)};
}

// Both distance tables share the same road segments. Reuse this lookup for
// visibility, lane choice and speed limits instead of searching each table.
export function roadPaceSegment(value,source) {
  let lo=1,hi=source.length-1;
  while(lo<hi){
    const mid=(lo+hi)>>>1;
    if(source[mid]<value)lo=mid+1;
    else hi=mid;
  }
  return lo;
}

export function roadPaceAt(value,source,target,lo=roadPaceSegment(value,source)) {
  if(value<=0)return 0;
  if(value>=source[source.length-1])return target[target.length-1];
  const t=(value-source[lo-1])/(source[lo]-source[lo-1]);
  return target[lo-1]+(target[lo]-target[lo-1])*t;
}
