import {isMainRoad,pavementWidth,smoothRoad} from './road-layout.mjs';

// A tile-local index of the paved strips. Both traffic clearance and the
// building renderer consume the trimmed outline, including the close-up tier.
const cell=v=>Math.floor(v/5);
const key=(i,j)=>i*65536+j;
function area(p){
  let a=0;
  for(let i=0,j=p.length-1;i<p.length;j=i++)a+=p[j][0]*p[i][1]-p[i][0]*p[j][1];
  return Math.abs(a)*.5;
}

function outside(p,x,z,nx,nz,limit){
  const result=[];
  let a=p.at(-1),u=(a[0]-x)*nx+(a[1]-z)*nz-limit;
  for(const b of p){
    const v=(b[0]-x)*nx+(b[1]-z)*nz-limit;
    if((u<0)!==(v<0)){
      const t=u/(u-v);
      result.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
    }
    if(v>=0)result.push(b);
    a=b;u=v;
  }
  return result;
}

function trim(p,{x,z,dx,dz,len,r},tolerance){
  let min=Infinity,max=-Infinity,low=Infinity,high=-Infinity;
  for(const [u,v] of p){
    const across=(u-x)*dz-(v-z)*dx,along=(u-x)*dx+(v-z)*dz;
    min=Math.min(min,across);max=Math.max(max,across);
    low=Math.min(low,along);high=Math.max(high,along);
  }
  if(min>=r-tolerance||max<=-r+tolerance||low>=len||high<=0)return p;
  // Oblique corners can overlap both bounding intervals without touching
  // the actual rectangle. Clip the test polygon before changing the parcel.
  let hit=outside(p,x,z,dz,-dx,-r);
  if(hit.length)hit=outside(hit,x,z,-dz,dx,-r);
  if(hit.length)hit=outside(hit,x,z,dx,dz,0);
  if(hit.length)hit=outside(hit,x,z,-dx,-dz,-len);
  if(area(hit)<.00001)return p;
  const side=max+min>=0?1:-1;
  let keep=outside(p,x,z,side*dz,-side*dx,r);
  for(const start of [true,false]){
    if(start?low>=0:high<=len)continue;
    const piece=start?outside(p,x,z,-dx,-dz,0):outside(p,x,z,dx,dz,len);
    if(area(piece)>area(keep))keep=piece;
  }
  return keep;
}

// Markings are owned by one tile per segment. Clearance must also cover
// the tile on the far side of a seam, and use the entire smoothed bend.
export function indexStreetEdges(roads,size){
  const tiles=new Map();
  for(const road of roads){
    if(road.k!=='rail'&&road.k!=='bus-path'&&!isMainRoad(road)&&road.k!=='residential'&&road.k!=='unclassified')continue;
    let w=Infinity,e=-Infinity,n=Infinity,s=-Infinity;
    for(const [x,z] of road.p){
      w=Math.min(w,x);e=Math.max(e,x);n=Math.min(n,z);s=Math.max(s,z);
    }
    for(let i=Math.floor((w-2)/size);i<=Math.floor((e+2)/size);i++)
      for(let j=Math.floor((n-2)/size);j<=Math.floor((s+2)/size);j++){
        const id=i+'_'+j,list=tiles.get(id);
        if(list)list.push(road);else tiles.set(id,[road]);
      }
  }
  return tiles;
}

// The two custom shelters face the boarding lanes, outside the curved slip road.
export const sangeethShelters=[[426.69,-415.51,-.27],[432.59,-402.64,-1.78]];

// Separating axes of the shelter slab and a padded pavement segment.
// Include the shoulder, end caps and a margin for mitred bends.
export function shelterOverlaps(s,edge,halfLength=.345,halfDepth=.125){
  const {dx,dz}=edge,along=edge.len*.5+.12,across=edge.r+.09;
  const x=s.x-edge.x-dx*edge.len*.5,z=s.z-edge.z-dz*edge.len*.5;
  const c=Math.abs(s.dx*dx+s.dz*dz),t=Math.abs(s.dx*dz-s.dz*dx);
  return Math.abs(x*dx+z*dz)<along+c*halfLength+t*halfDepth&&
    Math.abs(x*dz-z*dx)<across+t*halfLength+c*halfDepth&&
    Math.abs(x*s.dx+z*s.dz)<halfLength+along*c+across*t&&
    Math.abs(x*s.dz-z*s.dx)<halfDepth+along*t+across*c;
}

/** @param {Array|(() => Array)} [sideRoads] Local roads after landmark approach corrections. */
export function streetMargins(roads,width=pavementWidth,sideRoads=[],padding=.045,tolerance=.0001){
  const cells=new Map();
  let sideCells;
  function index(road,cells,side){
    const precise=road.k==='rail'||road.k==='bus-path';
    const local=precise||road.k==='residential'||road.k==='unclassified';
    if(side?isMainRoad(road):road.y<0||(!local&&!isMainRoad(road)))return;
    const r=width(road.centerline??road)/2+padding;
    const path=precise?road.p:smoothRoad(road.p,pavementWidth(road));
    for(let n=1;n<path.length;n++){
      const [x,z]=path[n-1],[u,v]=path[n],len=Math.hypot(u-x,v-z);
      if(len<.002)continue;
      const west=Math.min(x,u)-r,east=Math.max(x,u)+r,north=Math.min(z,v)-r,south=Math.max(z,v)+r;
      const edge={x,z,west,east,north,south,dx:(u-x)/len,dz:(v-z)/len,len,r,major:isMainRoad(road),join:!side&&!precise&&!road.y&&!road.profile&&!road.k.endsWith('_link'),stop:!precise&&!side&&!road.y&&!road.k.endsWith("_link")&&road.k!=="motorway"};
      for(let i=cell(west);i<=cell(east);i++)
        for(let j=cell(north);j<=cell(south);j++){
          const id=key(i,j),list=cells.get(id);
          if(list)list.push(edge);else cells.set(id,[edge]);
        }
    }
  }
  for(const road of roads)index(road,cells,false);
  function clip(building){
    if(building.holes?.length||building.p.length<3)return building;
    let w=Infinity,e=-Infinity,n=Infinity,s=-Infinity;
    for(const [x,z] of building.p){
      w=Math.min(w,x);e=Math.max(e,x);n=Math.min(n,z);s=Math.max(s,z);
    }
    let p=building.p;
    for(let i=cell(w);i<=cell(e);i++)for(let j=cell(n);j<=cell(s);j++){
      const edges=cells.get(key(i,j));
      if(!edges)continue;
      for(const edge of edges){
        if(e<=edge.west||w>=edge.east||s<=edge.north||n>=edge.south)continue;
        const clipped=trim(p,edge,tolerance);
        if(clipped===p)continue;
        if(clipped.length<3||area(clipped)<.043)return;
        p=clipped;
      }
    }
    if(p===building.p)return building;
    if(p[0][0]!==p.at(-1)[0]||p[0][1]!==p.at(-1)[1])p.push(p[0]);
    return {...building,p};
  }
  // Use the left kerb in the direction of service. Reject junctions,
  // opposite carriageways and the corners of sharp bends.
  function kerb(x,z,dx,dz){
    let best=.87,match;
    const near=new Set();
    for(let i=cell(x-3);i<=cell(x+3);i++)for(let j=cell(z-3);j<=cell(z+3);j++){
      const edges=cells.get(key(i,j));
      if(!edges)continue;
      for(const edge of edges){
        if(near.has(edge))continue;
        near.add(edge);
        const dot=edge.dx*dx+edge.dz*dz;
        if(Math.abs(dot)<.82||!edge.stop)continue;
        const t=Math.max(0,Math.min(edge.len,(x-edge.x)*edge.dx+(z-edge.z)*edge.dz));
        const u=edge.x+t*edge.dx,v=edge.z+t*edge.dz;
        const d=Math.hypot(x-u,z-v);
        if(d>=best||d>edge.r+.18)continue;
        const tx=edge.dx*Math.sign(dot),tz=edge.dz*Math.sign(dot);
        best=d;
        match={x:u+tz*(edge.r+.28),z:v-tx*(edge.r+.28),dx:tx,dz:tz};
      }
    }
    if(!match)return;
    // Local streets and footpaths aren't in the through-road network.
    // Build their veto index only for tiles that actually have stops.
    if(!sideCells){
      sideCells=new Map();
      for(const road of typeof sideRoads==='function'?sideRoads():sideRoads)index(road,sideCells,true);
    }
    for(let i=cell(match.x-2);i<=cell(match.x+2);i++)for(let j=cell(match.z-2);j<=cell(match.z+2);j++){
      const extra=sideCells.get(key(i,j));
      if(extra)for(const edge of extra)near.add(edge);
    }
    placement:for(const shift of [0,.42,-.42,.84,-.84]){
      const candidate={...match,x:match.x+shift*match.dx,z:match.z+shift*match.dz};
      for(const edge of near)if(shelterOverlaps(candidate,edge))continue placement;
      return candidate;
    }
  }
  // Reuse the footprint index to fit both corners of a side street to the
  // adjoining asphalt. Leave the graph nodes untouched for routing. Only
  // accept a real transverse junction with room to cut both edges.
  function mouth(point,next,radius,local){
    const [x,z]=point,dx=next[0]-x,dz=next[1]-z;
    const length=Math.hypot(dx,dz);
    if(length<.25)return;
    let best,score=0;
    for(const e of cells.get(key(cell(x),cell(z)))??[]){
      if(!e.join||(!local&&!e.major))continue;
      const r=e.r-padding;
      const cross=dx*e.dz-dz*e.dx;
      if(Math.abs(cross)<length*.64)continue;
      const across=(x-e.x)*e.dz-(z-e.z)*e.dx;
      const along=(x-e.x)*e.dx+(z-e.z)*e.dz;
      if(Math.abs(across)>r-.005||along<-.012||along>e.len+.012)continue;
      const t=(Math.sign(cross)*(r-.004)-across)/cross;
      const skew=radius*(dx*e.dx+dz*e.dz)/(length*cross);
      // Short segments, kinks, or a second cut on the other end must
      // never produce a folded quad or reverse the line.
      if(t-Math.abs(skew)<-.02||t+Math.abs(skew)>.48)continue;
      const rank=(e.major?2:0)+t;
      if(rank<=score)continue;
      score=rank;
      best=[e.x,e.z,e.x+e.dx*e.len,e.z+e.dz*e.len,r-.004];
    }
    return best;
  }
  return Object.assign(clip,{kerb,mouth});
}
