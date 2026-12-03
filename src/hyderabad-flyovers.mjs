import { alignLbNagarSection } from './lb-nagar-roads.mjs';
import { pavementWidth } from './road-layout.mjs';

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
const greenlandsMain=sectionKey([-95,-307.24],[-76,-407.14]);
const greenlandsGore=[-84.34,-373.49];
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

export function refineAlwalTrack(points) {
  if(points.length<2)return points;
  const refined=[points[0]];
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1];
    if(Math.abs(dz)>.05&&Math.max(a[0],b[0])>=526&&Math.min(a[0],b[0])<=540&&
      Math.min(a[1],b[1])<-1087&&Math.max(a[1],b[1])>-1111){
      const along=(z)=>(z-a[1])/dz;
      const lo=Math.max(0,Math.min(along(-1111),along(-1087)));
      const hi=Math.min(1,Math.max(along(-1111),along(-1087)));
      const sections=Math.ceil((hi-lo)*Math.hypot(dx,dz)/1.5);
      for(let k=0;k<=sections;k++){
        const t=lo+(hi-lo)*k/sections,x=a[0]+dx*t;
        if(t>.001&&t<.999&&x>=526&&x<=540)refined.push([x,a[1]+dz*t]);
      }
    }
    refined.push(b);
  }
  return refined;
}

export function alignHyderabadFlyovers(roads) {
  return roads.flatMap(road=>{
    if(road.p.length<2)return [road];
    if(road.k==='trunk')return [alignLbNagarSection(road)??road];
    if(!/^primary(?:_link)?$/.test(road.k))return [road];
    const id=keyOf(road),section=surveyed.get(id);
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
  });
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
  return road.oneway===1||road.oneway===-1?0:Math.min(.25,width*.22);
}

export function directionOf(road) {
  if(road.oneway===-1||road.oneway==='-1')return -1;
  if(road.oneway===true||road.oneway===1||road.oneway==='yes'||road.k==='motorway')return 1;
  return 0;
}

export const roadKey=point=>point.map(value=>value.toFixed(2)).join(',');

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
