const profiles=[
  {
    profile:'gachibowli-flyover',name:'Gachibowli Flyover',lift:.69,north:17,south:17,width:.82,
    portals:[[-1103.9,-394.75],[-1028.42,-332.75]],
    carriageways:[
      [[-1028.76,-332.36],[-1104.17,-394.28]],
      [[-1103.62,-395.15],[-1028.09,-333.13]],
    ],
    approaches:[
      [[-1027.39,-330.76],[-1028.76,-332.36]],
      [[-1104.17,-394.28],[-1106.43,-395.32]],
      [[-1105.21,-396.21],[-1103.62,-395.15]],
      [[-1028.09,-333.13],[-1023.26,-328.48]],
    ],
  },
  {
    profile:'gachibowli-shilpa',name:'Shilpa Layout Flyover',lift:1.26,north:23,south:22,width:.73,
    // The south ramps diverge toward their own ORR landings.
    portals:[[-1007.88,-392.27],[-1094.45,-344.7]],
    carriageways:[
      [[-1097.79,-345.48],[-1007.8,-392.65]],
      [[-1007.95,-391.89],[-1069.45,-367.01],[-1091.11,-343.99]],
    ],
    approaches:[
      [[-1109.14,-323.72],[-1097.79,-345.48]],
      [[-1007.8,-392.65],[-996.73,-390.29]],
      [[-996.9,-389.51],[-1007.95,-391.89]],
      [[-1091.11,-343.99],[-1100.69,-332.39]],
    ],
  },
  {
    profile:'gachibowli-pjr',name:'P Janardhan Reddy Flyover',lift:1.98,north:27,south:28,width:1.03,
    portals:[[-1084.21,-433.60],[-1112.69,-313.76]],
    carriageways:[
      [[-1113.02,-313.88],[-1077.75,-372.77],[-1075.73,-377.86],[-1084.36,-433.64]],
      [[-1084.05,-433.57],[-1074.56,-377.86],[-1076.82,-371.94],[-1112.36,-313.64]],
    ],
    approaches:[
      [[-1114.8,-311.56],[-1113.02,-313.88]],
      [[-1084.36,-433.64],[-1084.38,-435.38]],
      [[-1083.86,-434.41],[-1084.05,-433.57]],
      [[-1112.36,-313.64],[-1112.58,-310.95]],
    ],
  },
];
const key=(a,b)=>[a.join(','),b.join(',')].sort().join(':');
const profileById=new Map(profiles.map(spec=>[spec.profile,spec]));
const portalBySection=new Map();
const deckBySection=new Map();
for(const spec of profiles){
  for(const [start,end] of spec.approaches)portalBySection.set(key(start,end),{spec,start});
  for(const line of spec.carriageways){
    for(let i=1;i<line.length;i++)deckBySection.set(key(line[i-1],line[i]),{spec,line,start:line[i-1]});
  }
}

export const isGachibowliDeck=road=>Boolean(road.y&&profileById.has(road.profile));

/** Keep each flyover at one physical level regardless of the imported bridge layer tags. */
export function alignGachibowliJunction(roads){
  const survey=new Map();
  const edits=new Map();
  for(const road of roads){
    // The short turn-in by South India Mall meets a 4.1 m service road.
    if(road.k==='primary_link'&&road.p[0]?.[0]===-1026.17&&road.p[0][1]===-332.52)
      edits.set(road,[{...road,pavement:.41}]);
    if(!/^(primary|motorway)(?:_link)?$/.test(road.k)||road.p.length<2)continue;
    const first=road.p[0],last=road.p.at(-1);
    if(first[0]<-1116||first[0]>-995||first[1]<-436||first[1]>-310)continue;
    const id=key(first,last),deck=deckBySection.get(id),approach=portalBySection.get(id);
    if(deck&&road.y)survey.set(id,road);
    if(approach&&!road.y)survey.set(id,road);
  }
  if(!survey.size&&!edits.size)return roads;
  const direction=(road,start)=>road.p[0].join(',')===start.join(',')?road.p:[...road.p].reverse();
  const model=(road,spec,raised,p)=>({...road,p,n:spec.name,profile:spec.profile,oneway:1,y:raised?1:undefined,pavement:spec.width});
  for(const [id,{spec,start}] of portalBySection){
    const road=survey.get(id);
    if(road)edits.set(road,[model(road,spec,false,direction(road,start))]);
  }
  for(const spec of profiles)for(const line of spec.carriageways){
    const segments=line.slice(1).map((end,i)=>survey.get(key(line[i],end)));
    if(segments.every(Boolean)){
      const points=segments.flatMap((r,i)=>direction(r,line[i]).slice(i?1:0));
      edits.set(segments[0],[model(segments[0],spec,true,points)]);
      for(const segment of segments.slice(1))edits.set(segment,[]);
      continue;
    }
    // The low-resolution road data may carry only part of a carriageway.
    for(const [i,road] of segments.entries())if(road)edits.set(road,[model(road,spec,true,direction(road,line[i]))]);
  }
  return roads.flatMap(road=>edits.get(road)??road);
}

const smooth=t=>{const n=Math.min(1,Math.max(0,t));return n*n*(3-2*n);};
export function gachibowliFlyoverLift(profile,x,z){
  const spec=profileById.get(profile);
  if(!spec)return undefined;
  const [a,b]=spec.portals;
  if((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1])<0 ||
     (x-b[0])*(a[0]-b[0])+(z-b[1])*(a[1]-b[1])<0)return 0;
  // Both lanes share the same height at each crossing. Ramp lengths start
  // beyond the portal's two carriageway endpoints.
  const [north,south]=[Math.hypot(x-a[0],z-a[1]),Math.hypot(x-b[0],z-b[1])];
  const margin=profile==='gachibowli-shilpa'?3.65:.68;
  return spec.lift*Math.min(smooth((north-.68)/spec.north),smooth((south-margin)/spec.south));
}

export function gachibowliWidthAt(road,x,z){
  if(road.profile==='gachibowli-pjr'){
    // The paired motorway centerlines converge at both ground-level merges.
    const north=.25+.31*smooth((z+434)/26)+.44*smooth((z+405)/20);
    const south=.60+.40*smooth((-z-313.5)/20);
    return Math.min(north,south);
  }
  if(road.profile==='gachibowli-shilpa')return .78+.22*smooth((-x-1044)/15);
  return undefined;
}


// Columns sit in the medians and shoulders between the surveyed lower lanes.
/** @type {Record<string,[number,number,number,number][]>} */
const pierRows={
  'gachibowli-flyover':[
    [-1089.81,-385.22,.61,1.68],[-1084.96,-381.74,.65,1.68],[-1080.17,-378.13,.65,1.68],
    [-1075.37,-374.52,.65,1.58],[-1070.62,-370.87,.65,1.58],[-1065.90,-367.20,.67,1.68],
    [-1056.73,-359.47,.70,1.68],[-1052.20,-355.56,.72,1.68],[-1047.70,-351.59,.72,1.68],
  ],
  'gachibowli-shilpa':[
    [-1088.56,-359.76,-1.00,.63],[-1083.16,-356.26,-1.00,.63],[-1085.31,-364.80,-.97,.63],
    [-1079.90,-361.29,-.67,.63],[-1077.59,-364.27,-.17,.63],[-1073.72,-366.37,.11,.63],
    [-1062.69,-369.22,-.55,1.38],[-1058.24,-373.39,-.85,1.32],[-1054.26,-377.85,-.85,1.32],
    [-1050.26,-382.33,-.85,1.32],[-1046.31,-386.89,-.85,1.32],
  ],
  'gachibowli-pjr':[
    [-1101.62,-333.80,-1.04,1.76],[-1098.47,-338.91,-1.00,1.80],[-1095.26,-343.96,-1.00,1.80],
    [-1092.00,-349.01,-1.00,1.80],[-1088.72,-354.02,-.96,1.80],[-1085.38,-358.98,-1.02,1.80],
    [-1082.12,-364.08,-1.05,1.80],[-1075.35,-380.72,-1.70,1.88],
    [-1079.46,-392.09,-1.98,1.62],[-1082.35,-397.43,-2.10,1.43],
  ],
};
export function gachibowliPiers(road){
  const spec=profileById.get(road.profile);
  const route=spec?.carriageways[0];
  if(!route||!road.y||key(road.p[0],road.p.at(-1))!==key(route[0],route.at(-1)))return undefined;
  return pierRows[spec.profile];
}
