import {alignJubileeVenueRoad,banjaraRoadsideAccess} from '../src/banjara-access.mjs';
import {pointInPolygon} from '../src/geo.mjs';
import {laneOffset} from '../src/hyderabad-flyovers.mjs';
import {continuousRailways} from '../src/rail-centrelines.mjs';
import {indexStreetEdges,streetMargins} from '../src/street-margins.mjs';
import {pavementWidth} from '../src/road-layout.mjs';

export function districtRailways(region) {
  return indexStreetEdges(continuousRailways(region.rail).filter(track=>!track.y),region.meta.tileSize);
}

// Timetable paths already contain the lane offset and rounded junctions.
// Index them once at tile packing time. Never cut houses for elevated or
// underground services, or interpolate a chord between unrelated stops.
export function districtBusPaths(legs,classes,tileSize){
  const paths=[],seen=new Set();
  for(const [,,delta,runs] of legs){
    let x=delta[0],z=delta[1],run=0;
    for(let i=2;i<delta.length;i+=2){
      if(runs[run+2]===i/2-1)run+=2;
      const u=x,v=z;
      x+=delta[i]; z+=delta[i+1];
      const [,level,profile]=classes[runs[run+1]];
      if(level||profile||x===u&&z===v)continue;
      // The bus faces the chord between axles, so at a turn its nose
      // and tail swing past the nearest lane segment. Only widen the
      // join, never the full block leading to the junction.
      if(i>2){
        const a=delta[i-2],b=delta[i-1],c=x-u,d=z-v;
        const dot=(a*c+b*d)/(Math.hypot(a,b)*Math.hypot(c,d)||1);
        const turn=Math.sqrt(Math.max(0,(1-dot)/2));
        const key='corner:'+u+','+v+','+a+','+b+','+c+','+d;
        if(turn>.075&&!seen.has(key)){
          seen.add(key);
          const before=Math.hypot(a,b)||1,after=Math.hypot(c,d);
          const heading=Math.atan2(b/before+d/after,a/before+c/after);
          const dx=Math.cos(heading)*.78,dz=Math.sin(heading)*.78;
          paths.push({k:'bus-path',width:.39+1.22*turn,p:[[u/100-dx,v/100-dz],[u/100+dx,v/100+dz]]});
        }
      }
      const key=u+','+v+','+x+','+z;
      if(seen.has(key))continue;
      seen.add(key);
      // Extend through joins to cover the front/rear overhang on turns.
      const scale=.61/Math.hypot(x-u,z-v),dx=(x-u)*scale,dz=(z-v)*scale;
      paths.push({k:'bus-path',p:[[u/100-dx,v/100-dz],[x/100+dx,z/100+dz]]});
    }
  }
  return indexStreetEdges(paths,tileSize);
}

function signedArea(ring) {
  let a=0;
  for(let i=1;i<ring.length;i++)a+=ring[i-1][0]*ring[i][1]-ring[i-1][1]*ring[i][0];
  return a*.5;
}

const area=ring=>Math.abs(signedArea(ring));

// Only accept a deeper cut if it leaves a single, usable building. A half-
// plane can split a U-shaped ring and silently bridge the void in between.
function crosses(a,b,c,d){
  if(Math.max(a[0],b[0])<Math.min(c[0],d[0])||Math.max(c[0],d[0])<Math.min(a[0],b[0])||
     Math.max(a[1],b[1])<Math.min(c[1],d[1])||Math.max(c[1],d[1])<Math.min(a[1],b[1]))return false;
  const side=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
  return side(a,b,c)*side(a,b,d)<=0&&side(c,d,a)*side(c,d,b)<=0;
}

function withinSurvey([x,z],ring){
  if(pointInPolygon(x,z,ring))return true;
  // Allow at most the diagonal of a half grid cell after rounding.
  for(let i=1;i<ring.length;i++){
    const [u,v]=ring[i-1],dx=ring[i][0]-u,dz=ring[i][1]-v;
    const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)));
    if((x-u-t*dx)**2+(z-v-t*dz)**2<.000051)return true;
  }
  return false;
}

function usableCut(p,outline){
  const n=outline.length-1;
  const signed=signedArea(outline);
  if(n<3||signed*signedArea(p)<=0)return false;
  let perimeter=0;
  for(let i=0;i<n;i++){
    const a=outline[i],b=outline[i+1],c=outline[(i+2)%n];
    const length=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(length<.025||!withinSurvey(a,p))return false;
    perimeter+=length;
    // Reject spikes and any touch between non-adjacent edges.
    const dot=(a[0]-b[0])*(c[0]-b[0])+(a[1]-b[1])*(c[1]-b[1]);
    if(dot>.98*length*Math.hypot(c[0]-b[0],c[1]-b[1]))return false;
    for(let j=i+2;j<n;j++){
      if(i===0&&j===n-1)continue;
      if(crosses(a,b,outline[j],outline[j+1]))return false;
    }
    if(!withinSurvey([(a[0]+b[0])/2,(a[1]+b[1])/2],p))return false;
  }
  return 2*Math.abs(signed)>.09*perimeter;
}

function convex(ring) {
  let sign=0;
  for(let i=0,j=ring.length-2;i<ring.length-1;j=i++){
    const a=ring[j],b=ring[i],c=ring[i+1];
    const cross=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);
    if(cross*sign<0)return false;
    if(cross)sign=cross;
  }
  return sign!==0;
}

// District packing uses 10 cm coordinates. Snap cuts once, and discard
// adjacent duplicates so walls can't collapse to a single point.
function snap(points) {
  const p=[];
  for(const [x,z] of points){
    const u=Math.round(x*100)/100,v=Math.round(z*100)/100;
    if(!p.length||u!==p.at(-1)[0]||v!==p.at(-1)[1])p.push([u,v]);
  }
  return p;
}

function sameRing(a,b) {
  if(a.length!==b.length)return false;
  const n=a.length-1;
  let j=b.findIndex(([x,z])=>x===a[0][0]&&z===a[0][1]);
  if(j<0)return false;
  const next=b[(j+1)%n],step=next[0]===a[1][0]&&next[1]===a[1][1]?1:n-1;
  for(let i=1;i<n;i++){
    j=(j+step)%n;
    if(b[j][0]!==a[i][0]||b[j][1]!==a[i][1])return false;
  }
  return true;
}

// Main roads are handled at runtime after survey adjustments and parallel
// road fitting. Only use at-grade, through local streets here. Service roads
// and paths often lead into buildings, covered drives or a private courtyard.
export function repairDistrict(buildings,roads,tracks,references,stats,unusable) {
  // A service drive has a narrower swept area than the street feeding it.
  // Include its actual width in the packing-time clearance pass without
  // adding it to the through-road network or clearing footpaths.
  const local=[];
  for(const road of roads){
    if(road.y||road.profile)continue;
    if(road.k==='residential'||road.k==='unclassified')local.push(road);
    else if(road.k==='service')local.push({...road,k:'unclassified',pavement:pavementWidth(road)});
  }
  const clip=streetMargins(local,pavementWidth,[],.012,.037); // Ignore <25 cm intrusions.
  const rail=tracks?.length?streetMargins(tracks,()=>.32):undefined;
  // Include the left/right offset used by moving traffic and a buffered
  // car half-width. A narrower explicit carriageway always takes priority.
  const laneWidth=road=>Math.min(pavementWidth(road),2*(laneOffset(road)+.126));
  let lanes;
  const unique=new Map(),result=[];
  for(const building of buildings){
    const {p}=building;
    const protectedSite=!!building.n||building.k!=='yes'||references.has(building.id)||!!building.holes?.length;
    const closed=p.length>=4&&p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1];
    if(!closed||p.length>65||building.holes?.length){
      result.push(building);
      continue;
    }
    // Only identical outlines count. Avoid collapsing neighbouring roofs
    // with overlapping bounds, and always prefer authored records.
    let west=Infinity,north=Infinity;
    for(const [x,z] of p){west=Math.min(west,x);north=Math.min(north,z);}
    const key=Math.round(west*100)*1000000+Math.round(north*100);
    const previous=unique.get(key);
    if(previous&&sameRing(previous.p,p)){
      if(!protectedSite){
        if(stats)stats.duplicates++;
        continue;
      }
      if(!previous.protectedSite){
        result[previous.index]=building;
        previous.protectedSite=true;
        if(stats)stats.duplicates++;
        continue;
      }
    }
    unique.set(key,{p,index:result.length,protectedSite});
    if(protectedSite){
      result.push(building);
      continue;
    }
    const track=rail?rail(building):building;
    let fixed=track&&clip(track);
    if(fixed===building){
      result.push(building);
      continue;
    }
    const original=area(p);
    let outline=fixed&&snap(fixed.p);
    if(outline&&track===building&&original-area(outline)<.01){
      result.push(building);
      continue;
    }
    // For deep or non-convex cuts, distinguish kerb contacts from actual
    // travel-lane conflicts. Preserve orphan fragments and ambiguous sheds.
    if(!outline||outline.length<4||!convex(p)||!convex(outline)||area(outline)<Math.max(.08,original*.65)){
      lanes??=streetMargins(local,laneWidth,[],.012,.012);
      fixed=track&&lanes(track);
      if(fixed===building){
        if(stats)stats.shoulder++;
        result.push(building);
        continue;
      }
      outline=fixed&&snap(fixed.p);
      if(!outline||area(outline)<Math.max(.09,original*.40)||!usableCut(p,outline)){
        if(stats){
          if(!outline)stats.buried++;
          else if(area(outline)<Math.max(.09,original*.40))stats.deep++;
          else stats.complex++;
        }
        unusable?.add(building);
        result.push(building);
        continue;
      }
      if(stats)stats.recovered++;
    }
    if(stats){
      if(track!==building)stats.rail++;
      if(fixed!==track)stats.local++;
      stats.areaLost+=original-area(outline);
      if(p.length===5)stats.quads++;
    }
    result.push({...building,p:outline});
  }
  return result;
}

// Unnamed infill covering a travel lane cannot be drawn intact. Keep the
// original survey available for editing but omit that proxy from BOTH
// rendering and the vehicle obstacle index. Never substitute a split ring,
// an invented replacement house or a fragment too small to be usable.
export function visibleDistrict(buildings,roads,tracks,references,stats,busPaths,key){
  if(key&&['-3_-2','-3_-1','-2_-1','-2_-2','-2_1','-1_-2','0_0'].includes(key)){
    roads=roads.map(road=>banjaraRoadsideAccess(key,alignJubileeVenueRoad(road))).filter(Boolean);
  }
  const unusable=new Set();
  const survey=repairDistrict(buildings,roads,tracks,references,stats,unusable);
  const drawn=unusable.size?survey.filter(b=>!unusable.has(b)):survey;
  if(stats)stats.suppressed+=survey.length-drawn.length;
  if(!busPaths?.length)return drawn;
  // Keep 3.6 m clear on straight sections, allowing for grid rounding. Only
  // adjust unnamed infill. Use the same outline for rendering and collision.
  const trim=streetMargins(busPaths,road=>road.width??.36,[],0);
  const result=[];
  for(const b of drawn){
    if(b.n||b.k!=='yes'||references.has(b.id)||b.holes?.length){result.push(b);continue;}
    const cut=trim(b);
    if(cut===b){result.push(b);continue;}
    const p=cut&&snap(cut.p);
    if(p&&area(p)>=Math.max(.09,area(b.p)*.40)&&usableCut(b.p,p)){
      result.push({...b,p});
      if(stats)stats.busTrimmed=(stats.busTrimmed??0)+1;
    }else if(stats){
      stats.suppressed++;
      stats.busBuried=(stats.busBuried??0)+1;
    }
  }
  return result;
}
