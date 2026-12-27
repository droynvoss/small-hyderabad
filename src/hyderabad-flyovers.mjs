import { addSaidabadRoads } from './saidabad-roads.mjs';
import { alignLbNagarSection } from './lb-nagar-roads.mjs';
import { pavementWidth } from './road-layout.mjs';
import { alignGachibowliJunction } from './gachibowli-junction.mjs';
import { alignMindspaceUnderpass } from './mindspace-underpass.mjs';

const pointKey=point=>point.join(',');
const sectionKey=(start,end)=>[pointKey(start),pointKey(end)].sort().join(':');
const keyOf=({p})=>sectionKey(p[0],p.at(-1));

// Each pair is in the direction of travel recorded in the source geometry.
const directionalSections=[
  // HITEC City flyover and the four carriageways that meet its two ends.
  [[-864.63,-555.08],[-867.34,-547.15],.68],
  [[-867.8,-547.85],[-865.37,-555.24],.68],
  [[-867.34,-547.15],[-888.57,-519.48],.68],
  [[-889.14,-520.01],[-867.8,-547.85],.68],
  [[-905.77,-507.78],[-889.14,-520.01],.68],
  [[-888.57,-519.48],[-904.59,-507.61],.68],
  [[-860.99,-566.32],[-864.63,-555.08],.66],
  [[-865.37,-555.24],[-862.02,-566.31],.66],
  [[-908.54,-504.07],[-905.77,-507.78],.67],
  [[-904.59,-507.61],[-907.5,-503.57],.67],
  // Greenlands flyover and its one-lane entry from the west.
  [[-95,-307.24],[-76,-407.14],.78],
  [[-74.57,-407.76],[-93.56,-349.87],.78],
  [[-98.72,-340.33],[-84.34,-373.49],.50],
  [[-101.28,-338.78],[-98.72,-340.33],.50],
  [[-93.56,-349.87],[-99.24,-336.88],.72],
  // Panjagutta flyover approaches to Ameerpet.
  [[-153.75,-236.91],[-117.07,-263.49],.68],
  [[-93.21,-292.36],[-165.71,-232.22],.78],
  [[-133.1,-245.4],[-109.94,-265.47],.48],
  // Balanagar's two three-lane decks and their at-grade continuations.
  [[-238.29,-706.39],[-132.36,-655.84],1.08],
  [[-132.24,-654.16],[-239.28,-705.38],1.08],
  [[-241.35,-707.56],[-238.29,-706.39],1.08],
  [[-132.36,-655.84],[-130.37,-654.91],1.08],
  [[-131.07,-653.57],[-132.24,-654.16],1.08],
  [[-239.28,-705.38],[-241.89,-706.39],1.08],
  // Kothaguda's eastbound ramp crosses the existing service lanes.
  [[-1051.72,-595.77],[-1013.5,-593.35],.80],
  [[-1013.5,-593.35],[-1010.29,-593.67],.80],
];
const surveyed=new Map(directionalSections.map(([start,end,width])=>[sectionKey(start,end),{start,width}]));
const chandrayanguttaDecks=new Set([
  sectionKey([99.03,879.13],[203.89,839.93]),
  sectionKey([204.24,841],[99.28,879.85]),
]);
const greenlandsMain=sectionKey([-95,-307.24],[-76,-407.14]);
const panjaguttaSlipLane=sectionKey([-137.29,-240.02],[-170.3,-230.59]);
const greenlandsGore=[-84.34,-373.49];
const rkPuramDeck=sectionKey([653.22,-796.13],[715.95,-827.76]);
const alwalDeck=sectionKey([530.19,-1096.84],[533.94,-1101.86]);
const alwalApproaches=new Set([
  sectionKey([522.82,-1086.19],[530.19,-1096.84]),
  sectionKey([533.94,-1101.86],[538.83,-1123.28]),
]);

export function alwalFlyoverLift(x,z) {
  const along=Math.abs((x-532.07)*.60-(z+1099.36)*.80);
  const t=Math.max(0,Math.min(1,(along-1.55)/13.6));
  return .87*(1-t*t*(3-2*t));
}

export function rkPuramFlyoverLift(x) {
  const smooth=t=>t*t*(3-2*t);
  const west=Math.max(0,Math.min(1,(x-653.22)/(671.5-653.22)));
  const east=Math.max(0,Math.min(1,(715.95-x)/(715.95-684.7)));
  return .88*smooth(Math.min(west,east));
}

// Completed alignment of the Malkajagiri Road works at Neredmet.
// The source excludes highway=construction from the drivable network.
export const neredmetLink={k:'secondary',p:[
  [777.58,-774.53],[775.77,-778.11],[774.67,-780.13],[773.24,-782.94],[772.24,-785.35],
  [772.06,-785.73],[771.44,-787.76],[771.21,-790.08],[771.09,-792.3],[771.07,-792.81],
  [771.12,-794.68],[771.25,-796.01],[771.45,-797.99],[771.76,-800.52],[771.84,-801.5],
  [771.88,-801.79],[771.44,-803.82],[771.05,-805.39],
]};

export function alignHyderabadFlyovers(roads) {
  if(roads.some(r=>r.k==='secondary'&&pointKey(r.p.at(-1))==='777.58,-774.53')&&
    !roads.some(r=>r.k==='secondary'&&keyOf(r)===keyOf(neredmetLink)))roads=[...roads,neredmetLink];
  return addSaidabadRoads(alignGachibowliJunction(roads).flatMap(road=>{
    if(road.p.length<2)return [road];
    const underpass=alignMindspaceUnderpass(road);
    if(underpass)return [underpass];
    if(road.k==='secondary'&&road.y===1&&keyOf(road)===rkPuramDeck)
      return [{...road,profile:'rk-puram-flyover',pavement:1.03}];
    if(road.k==='trunk'){
      if(road.y===1&&chandrayanguttaDecks.has(keyOf(road)))return [{...road,pavement:.62,oneway:1}];
      return [alignLbNagarSection(road)??road];
    }
    if(!/^primary(?:_link)?$/.test(road.k))return [road];
    const id=keyOf(road);
    if(!road.y&&id===panjaguttaSlipLane){
      // Trace the ground-level lane beside the flyover clear of the masonry corner.
      const p=[...road.p];
      const index=p.findIndex(([x,z],i)=>x===-138.84&&z===-239.74&&p[i+1]?.[0]===-143.34);
      if(index!==-1)p.splice(index+1,0,[-139.90,-240.02],[-141.45,-239.91]);
      else{
        const reverse=p.findIndex(([x,z],i)=>x===-143.34&&z===-239.3&&p[i+1]?.[0]===-138.84);
        if(reverse!==-1)p.splice(reverse+1,0,[-141.45,-239.91],[-139.90,-240.02]);
      }
      return [{...road,p}];
    }
    const section=surveyed.get(id);
    if(id===alwalDeck||alwalApproaches.has(id)){
      return [{...road,profile:'alwal-flyover',pavement:pavementWidth(road)}];
    }
    if(!section)return [road];
    const forward=pointKey(road.p[0])===pointKey(section.start);
    const directed={...road,oneway:forward?1:-1,pavement:section.width};
    if(id===sectionKey([-98.72,-340.33],greenlandsGore))return [{...directed,mergeAt:greenlandsGore}];
    if(id!==greenlandsMain||!forward)return [directed];

    // The ramp meets the middle of the flyover. Share its exact endpoint with
    // both pieces so pavement and drivers have one continuous merge.
    const after=road.p.findIndex(([x,z])=>x===-83.12&&z===-376.85);
    if(after<1)return [directed];
    return [
      {...directed,p:[...road.p.slice(0,after),greenlandsGore]},
      {...directed,p:[greenlandsGore,...road.p.slice(after)]},
    ];
  }));
}

/** Draw a continuous wedge only on the final approach to the shared lane. */
export function flyoverWidthAt(road,x,z) {
  if(!road.mergeAt)return 1;
  const t=Math.min(1,Math.hypot(x-road.mergeAt[0],z-road.mergeAt[1])/4.5);
  return .20+.80*t*t*(3-2*t);
}

/** Use pieces of the exact rendered road centerlines for close-up paint. */
export function indexRoadMarkings(roads,tileSize) {
  const byTile=new Map();
  for(const road of roads){
    if(!/^(motorway|trunk|primary|secondary)(?:_link)?$/.test(road.k))continue;
    let key,points;
    for(let i=1;i<road.p.length;i++){
      const a=road.p[i-1],b=road.p[i];
      if(a[0]===b[0]&&a[1]===b[1])continue;
      const next=Math.floor((a[0]+b[0])/(2*tileSize))+'_'+Math.floor((a[1]+b[1])/(2*tileSize));
      if(key!==next){
        key=next;points=[a];
        if(!byTile.has(key))byTile.set(key,[]);
        byTile.get(key).push({...road,p:points,centerline:road});
      }
      points.push(b);
    }
  }
  return byTile;
}

export function laneOffset(road,width=pavementWidth(road)) {
  return directionOf(road)!==0?0:Math.min(.25,width*.22);
}

export function directionOf(road) {
  if(road.oneway===-1||road.oneway==='-1')return -1;
  if(road.oneway===true||road.oneway===1||road.oneway==='1'||road.oneway==='yes'||road.k==='motorway')return 1;
  return 0;
}

/** @param {readonly number[]} point */
export const roadKey=([x,z])=>x.toFixed(2)+','+z.toFixed(2);

export function roadContinuation(section,prior,end,candidates,used=new Set()) {
  const [x,z]=end,ax=x-prior[0],az=z-prior[1],inbound=Math.hypot(ax,az);
  const category=road=>road.k?.replace(/_link$/,'');
  const key=roadKey(end);
  let best,second=-Infinity;
  for(const candidate of candidates){
    if(candidate===section||used.has(candidate))continue;
    const change=Math.abs((candidate.y??0)-(section.y??0));
    const sameName=Boolean(section.n&&candidate.n===section.n);
    if(change>1||(!sameName&&category(candidate)!==category(section)))continue;
    const reverse=roadKey(candidate.p[0])!==key;
    if(reverse&&roadKey(candidate.p.at(-1))!==key)continue;
    const dir=directionOf(candidate);
    if((reverse&&dir===1)||(!reverse&&dir===-1))continue;
    const [a,b]=candidate.p[reverse?candidate.p.length-2:1],dx=a-x,dz=b-z;
    const cosine=(ax*dx+az*dz)/(inbound*Math.hypot(dx,dz));
    if(!Number.isFinite(cosine)||cosine<(change?.88:sameName?.59:.81))continue;
    const rampMerge=section.mergeAt&&dir&&candidate.y===section.y&&!candidate.k.endsWith('_link');
    const score=cosine+(sameName?.4:0)+(change?0:.11)+(candidate.k===section.k?.05:0)+(rampMerge?.09:0);
    if(!best||score>best.score){second=best?.score??second;best={road:candidate,reverse,score};}
    else second=Math.max(second,score);
  }
  return best&&best.score-second>=.018?best:undefined;
}
