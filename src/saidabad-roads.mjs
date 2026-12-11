const bridgeName='APJ Abdul Kalam Steel Bridge';
const axis=[
  [389.90,412.90],[389.93,421.58],[389.69,426.25],[389.24,429.52],[387.62,437.68],
  [385.95,450.64],[386.05,451.76],[387.16,453.20],[391.12,455.92],[399.27,460.43],
  [405.22,463.34],[410.65,466.28],[412.17,467.86],[413.42,471.76],[415.27,479.99],
  [418.55,492.28],[421.48,503.12],[424.68,514.89],[427.79,526.79],[428.05,530.02],
  [429.82,540.15],[431.58,546.89],[434.30,554.79],[438.10,565.35],[438.72,567.74],
  [440.45,577.90],[441.53,582.48],[442.24,585.54],[443.09,588.54],[445.64,593.47],
  [449.94,600.02],[454.07,607.22],[458.90,615.59],[460.43,619.26],[461.73,623.42],
  [462.34,628.14],[462.08,632.68],[461.14,638.67],[460.27,643.1],[458.86,650.38],
];

const atSide=(line,i,offset)=>{
  const [x,z]=line[i],a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)];
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  return [+(x+(b[1]-a[1])*offset/length).toFixed(2),+(z-(b[0]-a[0])*offset/length).toFixed(2)];
};
const south=axis.map((_,i)=>atSide(axis,i,.34));
const north=axis.map((_,i)=>atSide(axis,i,-.34));
south[0]=[390.36,413.06]; south[south.length-1]=[459.45,650.38];
north[0]=[389.58,412.73]; north[north.length-1]=[459.84,643.58];

const startRising=[415.34,475.67],mergeIn=south[16];
const mergeOut=south[25],endFalling=[474.09,601.17];
const up=[startRising,[416.39,480.16],[417.98,486.6],[420.17,494.08],mergeIn];
const down=[mergeOut,[441.86,582.3],[443.26,585.05],[445.28,587.26],[449.18,590.14],
  [454.10,592.62],[460.69,596.08],[467.30,599.11],endFalling];
/** @param {number[][]} p @param {string} [profile] @param {number} [pavement] @param {{mergeAt?:number[]}} [extra] */
const segment=(p,profile='saidabad-deck',pavement=.635,extra={})=>({
  p,k:profile==='saidabad-deck'?'primary':'primary_link',n:bridgeName,y:1,oneway:1,profile,pavement,...extra,
});
export const saidabadElevatedRoads=[
  segment(south.slice(0,17)),segment(south.slice(16,26)),segment(south.slice(25)),
  segment([...north].reverse()),
  segment(up,'saidabad-up',.39,{mergeAt:mergeIn}),
  segment(down,'saidabad-down',.41,{mergeAt:mergeOut}),
];
export const saidabadBridgeAxis=axis;
export const saidabadRamps={up,down};
const ease=t=>{const a=Math.max(0,Math.min(1,t));return a*a*(3-2*a);};
const deckLift=.83;
export function saidabadRoadLift(x,z,road){
  if(road.profile==='saidabad-deck'){
    // Both directions share the same deck. The staggered transitions into the
    // ground network are routing anchors beyond the common abutments.
    return deckLift*ease((z-south[0][1])/18.7)*ease((north.at(-1)[1]-z)/22.6);
  }
  if(road.profile==='saidabad-up')return deckLift*ease((z-startRising[1])/(mergeIn[1]-startRising[1]));
  if(road.profile==='saidabad-down')return deckLift*ease((endFalling[0]-x)/(endFalling[0]-459.4));
}

const key=p=>p.join(',');
const match=new Set([key(south[0]),key(north[0]),key(north.at(-1)),key(startRising),key(endFalling)]);
const outgoing=new Set([key(south.at(-1)),key(north[0]),key(endFalling)]);
const incoming=new Set([key(south[0]),key(north.at(-1)),key(startRising)]);
const narrow=(road)=>({...road,pavement:.66,oneway:1});
export function addSaidabadRoads(roads){
  const ground=roads.flatMap(road=>{
    const {p}=road;
    if(road.k!=='primary'||road.y||!p.some(point=>match.has(key(point))||outgoing.has(key(point))))return [road];
    const direction=Math.sign(p.at(-1)[1]-p[0][1]);
    if(!direction)return [road];
    const cuts=[0,...p.slice(1,-1).flatMap((point,i)=>match.has(key(point))?[i+1]:[]),p.length-1];
    return cuts.slice(1).map((end,i)=>{
      const part=p.slice(cuts[i],end+1);
      const startKey=key(part[0]),endKey=key(part.at(-1));
      return incoming.has(endKey)||outgoing.has(startKey)
        ?narrow({...road,p:part})
        :{...road,p:part};
    });
  });
  return [...ground,...saidabadElevatedRoads];
}

export function saidabadFasciaGap(x,z,road){
  if(road.profile==='saidabad-up'||road.profile==='saidabad-down'){
    const join=road.mergeAt;
    return Boolean(join&&Math.hypot(x-join[0],z-join[1])<(road.profile==='saidabad-up'?4.4:2.8));
  }
  return road.profile==='saidabad-deck'&&
    (Math.hypot(x-mergeIn[0],z-mergeIn[1])<3.6||Math.hypot(x-mergeOut[0],z-mergeOut[1])<2.4);
}
