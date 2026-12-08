import pairs from './rail-pairs.json' with {type:'json'};

const corridors=pairs.map(([a,b,reach,maxSeparation=1.05,minSeparation=.28,route])=>{
  const p=[...a,...b],x=p.map(v=>v[0]),z=p.map(v=>v[1]);
  const routes=Array.isArray(route)?new Set(route):route&&new Set([route]);
  const padding=reach+maxSeparation+1e-6;
  return {a:segments(a,padding),b:segments(b,padding),reach,maxSeparation,minSeparation,routes,
    west:Math.min(...x)-1,east:Math.max(...x)+1,north:Math.min(...z)-1,south:Math.max(...z)+1};
});

function segments(points,padding){
  return points.slice(1).map(([c,d],i)=>{
    const [a,b]=points[i],vx=c-a,vz=d-b;
    return {a,b,vx,vz,length:Math.hypot(vx,vz),west:Math.min(a,c)-padding,east:Math.max(a,c)+padding,
      north:Math.min(b,d)-padding,south:Math.max(b,d)+padding};
  });
}

function crossing(segments,x,z,dx,dz,alignmentLimit){
  let offset,nearest=Infinity;
  // If one rail is within reach, its partner must be within reach plus the separation limit.
  for(const {a,b,vx,vz,length,west,east,north,south} of segments){
    if(x<west||x>east||z<north||z>south)continue;
    const alignment=dx*vx+dz*vz;
    if(Math.abs(alignment)<alignmentLimit*length)continue;
    const t=((x-a)*dx+(z-b)*dz)/alignment;
    if(t<0||t>1)continue;
    const u=(a+vx*t-x)*dz-(b+vz*t-z)*dx;
    if(Math.abs(u)<nearest){nearest=Math.abs(u);offset=u;}
  }
  return offset;
}

// Each pair connects to the same through corridor, with adjacent siding
// tracks excluded. Use it where the base timetable already follows that pair.
// A route restriction keeps the Ghatkesar MMTS service on its own mapped pair at Charlapalli.
export function surveyedRunningPair(x,z,dx,dz,routeId){
  for(const {a,b,reach,maxSeparation,minSeparation,routes,west,east,north,south} of corridors){
    if(routes&&!routes.has(routeId))continue;
    if(x<west||x>east||z<north||z>south)continue;
    const fixed=routes?.size>1?routes:undefined;
    const alignmentLimit=fixed ? .75 : .94;
    const u=crossing(a,x,z,dx,dz,alignmentLimit),v=crossing(b,x,z,dx,dz,alignmentLimit);
    if(u===undefined||v===undefined||Math.min(Math.abs(u),Math.abs(v))>reach)continue;
    const separation=Math.abs(u-v);
    if(separation<minSeparation||separation>maxSeparation)continue;
    // Give curved or coarsely surveyed rails a little clearance beyond the
    // two 0.40-unit MMTS envelopes and the dispatcher margin.
    const middle=(u+v)*.5,half=Math.max(separation,.45)*.5;
    return {left:middle+half,right:middle-half,cost:0,fixed};
  }
}
