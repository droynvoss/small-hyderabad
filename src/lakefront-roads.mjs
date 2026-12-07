import { roadKey } from './hyderabad-flyovers.mjs';

// Public junctions whose connecting carriageways were imported without a shared vertex.
const joins=[
  [[12.79,-110.54],[13.16,-109.43],[[12.95,-110.06]]],
  [[10.78,-112.31],[12.10,-111.48],[[11.91,-111.65]]],
  [[68.03,-32.78],[81.32,-34.82],[[71.74,-33.33]]],
  [[110.60,-44.10],[111.96,-43.84],[[111.80,-43.88]]],
  [[228.18,-234.60],[241.92,-261.18],[[230.16,-238.53],[233.32,-244.70]]],
];
const segmentJoins=new Map(joins.flatMap(([a,b,nodes])=>[[a+':'+b,nodes],[b+':'+a,[...nodes].reverse()]]));

export function alignLakefrontRoads(roads) {
  return roads.map(road=>{
    if((road.k!=='trunk'&&road.k!=='primary')||(road.y??0)!==0)return road;
    const [x,z]=road.p[0], [u,v]=road.p.at(-1);
    if(Math.max(x,u)<0||Math.min(x,u)>250||Math.max(z,v)<-266||Math.min(z,v)>-30)return road;
    const p=[road.p[0]];
    for(let i=1;i<road.p.length;i++){
      const a=road.p[i-1],b=road.p[i],nodes=segmentJoins.get(a+':'+b);
      if(nodes)p.push(...nodes);
      p.push(b);
    }
    return p.length===road.p.length?road:{...road,p};
  });
}

// The lake-side carriageways form one continuous trip. Each checkpoint must
// resolve to a drivable, directed edge from the normal road network.
const lakefrontCircuit=[
  [108.34,-44.08],[206.24,-182.81],[207.14,-183.98],[226.85,-230.54],[230.16,-238.53],
  [230.48,-245.82],[230.41,-251.99],[231.12,-266.05],[207.17,-307.32],[197.09,-313.64],
  [159.92,-325.03],[156.34,-326.09],[152.59,-327.17],[140.18,-330.38],[118.21,-331.06],
  [105.84,-335.05],[65.45,-362.54],[54.25,-361.48],[44.29,-359.41],[-19.32,-286.27],
  [-21.10,-283.47],[-29.20,-242.13],[-28.02,-238.32],[12.57,-119.42],[11.81,-116.24],
  [11.91,-111.65],[12.95,-110.06],[71.74,-33.33],[81.32,-34.82],[86.69,-35.70],
].map(roadKey);
const following=new Map(lakefrontCircuit.map((key,i)=>[key,lakefrontCircuit[(i+1)%lakefrontCircuit.length]]));

export function lakefrontTrip(roadEntries) {
  const matched=new Map();
  for(const [road,edges] of roadEntries){
    if(!/^(trunk|primary|secondary)(?:_link)?$/.test(road.k))continue;
    for(const edge of edges)if(following.get(edge.start)===edge.end)matched.set(edge.start,edge);
  }
  if(matched.size!==lakefrontCircuit.length)return;
  return {closed:true,edges:lakefrontCircuit.map(key=>matched.get(key))};
}
