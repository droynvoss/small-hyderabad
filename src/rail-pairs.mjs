import pairs from './rail-pairs.json' with {type:'json'};

const corridors=pairs.map(([a,b,reach])=>{
  const p=[...a,...b],x=p.map(v=>v[0]),z=p.map(v=>v[1]);
  return {a,b,reach,west:Math.min(...x)-1,east:Math.max(...x)+1,north:Math.min(...z)-1,south:Math.max(...z)+1};
});

function crossing(points,x,z,dx,dz){
  let offset,nearest=Infinity;
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i];
    const vx=c-a,vz=d-b,alignment=dx*vx+dz*vz;
    if(Math.abs(alignment)<.94*Math.hypot(vx,vz))continue;
    const t=((x-a)*dx+(z-b)*dz)/alignment;
    if(t<0||t>1)continue;
    const u=(a+vx*t-x)*dz-(b+vz*t-z)*dx;
    if(Math.abs(u)<nearest){nearest=Math.abs(u);offset=u;}
  }
  return offset;
}

// Each pair connects to the same through corridor, with adjacent siding
// tracks excluded. Use it where the base timetable already follows that pair.
export function surveyedPairOffset(x,z,dx,dz,direction){
  for(const {a,b,reach,west,east,north,south} of corridors){
    if(x<west||x>east||z<north||z>south)continue;
    const u=crossing(a,x,z,dx,dz),v=crossing(b,x,z,dx,dz);
    if(u===undefined||v===undefined||Math.min(Math.abs(u),Math.abs(v))>reach)continue;
    const separation=Math.abs(u-v);
    if(separation<.28||separation>1.05)continue;
    return (u+v)*.5+direction*Math.max(separation,.425)*.5;
  }
}
