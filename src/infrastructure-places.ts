import type { Road } from './region';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import survey from './infrastructure-survey.json';
import footprints from './infrastructure-footprints.json';
import precinctFootprints from './precinct-footprints.json';
import uppalDepotFootprints from './uppal-depot-footprints.json';

type Location = keyof typeof survey.centers | 'cycle';
type Lakefront = 'tank-bund-south'|'tank-bund-north'|'necklace-road-south'|'necklace-road-west'|'necklace-road-north';
export type InfrastructureKey = `infra:${Location|'secretariat'|'brkr-bhavan'|'sailing-annexe'|Lakefront}`;

export const ntrPavilionIsland:MapPoint[]=[[17.68,-77.45],[21.99,-77.01],[22.20,-76.71],
  [22.14,-76.23],[21.88,-76.03],[17.62,-76.43],[17.42,-76.68],[17.45,-77.16]];
// The imported pedestrian outline overlaps the authored bridges and pavilion.
export function replacesNtrPondPavement(road:{k?:string;y?:number;p:readonly (readonly number[])[]}) {
  const [x,z]=road.p[0]??[];
  return road.k==='pedestrian'&&road.y===1&&x===19.64&&z===-79.44;
}

// Keep the garden walk in the gap between the miniature line and memorial.
export function alignGardenWalk(road:Road):Road {
  if(road.k!=='pedestrian'||road.p[0]?.[0]!==42.66||road.p[0][1]!==-89.06)return road;
  const start=road.p.findIndex(([x,z])=>x===21.69&&z===-85.75);
  const end=road.p.findIndex(([x,z])=>x===31.15&&z===-89.97);
  if(start<0||end<=start)return road;
  return {...road,p:[...road.p.slice(0,start+1),[23.72,-87.31],[25.21,-88.06],[26.71,-88.41],
    [28.12,-88.82],[29.32,-89.59],...road.p.slice(end)]};
}

export const infrastructureSurvey = {
  centers: survey.centers as Record<Exclude<Location,'cycle'>,MapPoint>,
  healthway: survey.healthway as MapPoint[][],
  toyRail: survey.toyRail as MapPoint[],
  pier: survey.pier as MapPoint[],
  amberBoundary: survey.amberBoundary as MapPoint[],
  marketBoundary: survey.marketBoundary as MapPoint[],
  solarFields: survey.solarFields as MapPoint[][],
  washOutline: survey.washOutline as MapPoint[],
};

export const stepwellOpening = {
  center: infrastructureSurvey.centers.step,
  angle: .065,
  length: 3.60,
  width: 1.40,
};

// The old map link crosses the restored shaft. Keep the lane on the
// south side and connect both approaches around the western landing.
export function alignStepwellLane(road:Road):Road{
  if(road.k!=='residential')return road;
  const [x,z]=road.p[0];
  if(x===302.1&&z===-285.48&&road.p[1]?.[0]===297.92)
    return {...road,k:'footway',pavement:.16,p:[[302.1,-285.48],[301.84,-285.61],[301.25,-285.92],[297.64,-286.035],[297.33,-285.94],[297.28,-284.61]]};
  if(x===295.55&&z===-284.74&&road.p[1]?.[0]===297.74)
    return {...road,pavement:.39,p:[[295.55,-284.74],[297.28,-284.61],[297.5,-284.33],[297.63,-283.99],
      [298.89,-283.58],[300.30,-283.36],[301.94,-282.65],[307.29,-282.54]]};
  return road;
}

type Entry = {
  id:string; name:string; category:string; fact:string; aliases:string[];
  span:number; radius:number; angle:number; lift:number; importance?:number;
};

const entries:Record<Location,Entry>={
  wind:{id:'ni-msme-hybrid-energy-demo',name:'ni-msme Wind and Solar Demo',category:'Yousufguda · Renewable energy',
    fact:'The National Institute for Micro, Small and Medium Enterprises installed a hybrid wind and solar demonstration on its Yousufguda campus.',
    aliases:['NIMSME Yousufguda','Wind Turbine Yousufguda','ni-msme SolarMill','National Institute for MSME'],
    span:21,radius:11,angle:.65,lift:1},
  filter:{id:'asif-nagar-filter-beds',name:'Asif Nagar Filter Beds',category:'Mehdipatnam · Drinking water',
    fact:'The filter beds receive raw water from Osman Sagar by gravity. The water board’s testing laboratory is at the same campus.',
    aliases:['Asifnagar Filter Beds','Asif Nagar Waterworks','HMWSSB Central Laboratory','Asif Nagar Filtration Plant'],
    span:38,radius:29,angle:.24,lift:.6},
  amber:{id:'amberpet-sewage-treatment-plant',name:'Amberpet Sewage Treatment Works',category:'Amberpet · Water treatment',
    fact:'The Musi-side wastewater complex includes the older 339-million-litre-per-day works. Telangana inaugurated a 212.5-million-litre-per-day addition in 2025.',
    aliases:['Amberpet STP','Amberpet 212.5 MLD STP','Musi Water Plant','Amberpet Wastewater Plant'],
    span:74,radius:51,angle:.40,lift:.55},
  market:{id:'bowenpally-market-biogas',name:'Bowenpally Market and Biogas Plant',category:'Bowenpally · Wholesale market',
    fact:'CSIR–IICT helped develop the plant that turns discarded vegetables into biogas. The market uses the gas and the electricity it generates on site.',
    aliases:['Bowenpally Vegetable Market','Ambedkar Vegetable Market Yard','Bowenpally Waste to Energy Plant','Bowenpally Biogas Plant'],
    span:49,radius:30,angle:.6,lift:.65},
  solar:{id:'rgia-solar-farm',name:'RGIA Solar Farm',category:'Shamshabad · Renewable energy',
    fact:'Hyderabad Airport’s 10 MW solar installation uses more than 30,000 panels across roughly 45 acres to provide electricity for airport operations.',
    aliases:['GMR Solar Power Plant Hyderabad','Hyderabad Airport Solar Farm','RGIA 10 MW Solar Park','Rajiv Gandhi International Airport Solar Plant'],
    span:61,radius:31,angle:.28,lift:.55},
  cycle:{id:'healthway-solar-cycle-track',name:'Healthway Solar Cycle Track',category:'Outer Ring Road · Cycling',
    fact:'The Pink Line runs 8.5 km between Nanakramguda and the Telangana State Police Academy. Solar panels double as a roof over the cycling lanes.',
    aliases:['Healthway Pink Line','Nanakramguda Cycle Track','TSPA Cycle Track','ORR Solar Cycling Track','Narsingi Cycling Track','Narsingi Hub','SmartBike Narsingi','Rajapushpa Provincia Cycle Track','Healthway Bike Rental'],
    span:31,radius:25,angle:.58,lift:.35},
  depot:{id:'uppal-metro-depot-train-wash',name:'Uppal Metro Depot',category:'Nagole · Blue Line workshop',
    fact:'Uppal is the main workshop for Hyderabad Metro. The yard includes a test track, inspection bays, stabling lines and an automatic train wash.',
    aliases:['Uppal Metro Depot Train Wash','Nagole Metro Train Depot','Hyderabad Metro Automatic Train Wash','Blue Line Depot','Uppal Workshop'],
    span:86,radius:89,angle:1.18,lift:1.02},
  yacht:{id:'yacht-club-of-hyderabad',name:'Yacht Club of Hyderabad',category:'Sanjeevaiah Park · Sailing',
    fact:'The club trains young sailors on Hussain Sagar. Its pier reaches into the lake from the southern shore of Sanjeevaiah Park.',
    aliases:['Hyderabad Yacht Club','YCH Sailing School','Sanjeevaiah Park Sailing','Yacht Club Hussain Sagar'],
    span:34,radius:28,angle:.5,lift:.5},
  ntr:{id:'ntr-gardens',name:'NTR Gardens',category:'Hussain Sagar · Park and miniature railway',
    fact:'A miniature railway loops through these lakeside gardens. The park takes its name from N. T. Rama Rao, whose memorial is nearby at NTR Ghat.',
    aliases:['NTR Gardens Toy Train','NTR Park Toy Train','Pearl City Express','NTR Miniature Railway'],
    span:25,radius:53,angle:.88,lift:.55,importance:5},
  step:{id:'bansilalpet-stepwell',name:'Bansilalpet Stepwell',category:'Secunderabad · Heritage waterworks',
    fact:'The restored six-level stepwell adjoins a three-gallery interpretation centre. A walking loop leads to stepped seating behind the gallery.',
    aliases:['Bansilalpet Baoli','Bansilalpet Step Well','Nagannah Kunta Stepwell','Bansilalpet Bawdi'],
    span:14,radius:10,angle:-.21,lift:.35,importance:5},
};

function splitTrack(path:MapPoint[],maximum:number) {
  const pieces:MapPoint[][]=[];
  let piece=[path[0]],length=0;
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,b]=path[i],steps=Math.ceil(Math.hypot(a-x,b-z)/6);
    for(let j=1;j<=steps;j++){
      const last=piece.at(-1)!;
      const next:MapPoint=[x+(a-x)*j/steps,z+(b-z)*j/steps];
      length+=Math.hypot(next[0]-last[0],next[1]-last[1]);
      piece.push(next);
      if(length>=maximum){pieces.push(piece);piece=[next];length=0;}
    }
  }
  if(piece.length>1)pieces.push(piece);
  return pieces;
}

// Leave the road crossings clear. Adjacent runs share a centreline with
// the animated riders, including the uncovered entry opposite Muppas Road.
export const healthwaySections=infrastructureSurvey.healthway.flatMap(run=>splitTrack(run,47));
export const narsingiEntry:MapPoint=[-1194.98,111.26];
// Distances stay continuous across streamed tiles. A cyclist leaving one
// section enters the next on the same frame, even on a short end section.
let chainage=0;
export const cycleDistances=new Map(healthwaySections.map((section,index)=>{
  // Account for time spent out of sight at the five road crossings.
  const previous=healthwaySections[index-1]?.at(-1);
  if(previous)chainage+=Math.hypot(section[0][0]-previous[0],section[0][1]-previous[1]);
  const start=chainage;
  for(let i=1;i<section.length;i++){
    const [x,z]=section[i-1],[u,v]=section[i];
    chainage+=Math.hypot(u-x,v-z);
  }
  return [section,{start,length:chainage-start}] as const;
}));
const mainSection=healthwaySections.findIndex(run=>run[0][1]<narsingiEntry[1]&&run.at(-1)![1]>narsingiEntry[1]);

const replacedCycleways=new Set([
  '-1200,186.27,-1197.68,172.49',
  '-1191.76,51.66,-1188.91,46.18',
  '-1194.83,112.39,-1194.72,110.14',
  '-1197.68,172.49,-1194.83,112.39',
  '-1194.72,110.14,-1190.89,56.85',
  '-1188.91,46.18,-1180,0',
  '-1190.89,56.85,-1191.76,51.66',
  '-1202.94,200,-1200,186.27',
  '-1174.49,-32.79,-1156.33,-123.62',
  '-1176.42,-22.66,-1174.49,-32.79',
  '-1180,0,-1176.42,-22.66',
  '-1208.15,232.33,-1202.94,200',
  '-1211.05,244.76,-1208.15,232.33',
  '-1209.76,400,-1225.24,360.66',
  '-1225.24,360.66,-1226.62,356.19',
  '-1226.62,356.19,-1211.63,247.24',
  '-1211.63,247.24,-1211.05,244.76',
  '-1116.61,600,-1135.31,564.81',
  '-1135.31,564.81,-1137.76,560.18',
  '-1137.76,560.18,-1200,424.48',
  '-1095.91,604.26,-1115.73,601.37',
  '-1095.56,605.69,-1095.91,604.26',
  '-1115.73,601.37,-1116.61,600',
]);
export function replacesHealthway(road:Road){
  return road.k==='cycleway'&&replacedCycleways.has(road.p[0]+','+road.p.at(-1));
}

// The western spur shares its last point with the new southern approach.
export function joinHealthwaySpur(road:Road):Road {
  if(road.k!=='cycleway'||road.p[0]?.[0]!==-1200||road.p[0][1]!==54.29)return road;
  const join=infrastructureSurvey.healthway[2][0];
  return {...road,p:[...road.p.slice(0,-2),[-1196.83,50.93],join]};
}

function cycleSite(section:MapPoint[],part:number):CitySite {
  const entry=entries.cycle;
  const center=part===mainSection?[-1197.21,111.65] as MapPoint:section[Math.floor(section.length/2)];
  return {...entry,key:'infra:cycle',id:part===mainSection?entry.id:`${entry.id}-${part+1}`,center,
    ...(part===mainSection?{span:14,radius:43,angle:2.64,pin:[-1194.97,111.26],lift:.76}:{}),detailSpan:[98,158],footprintIds:[]};
}

export const healthwayContext=healthwaySections
  .map(cycleSite).filter((_,i)=>i!==mainSection);

export const infrastructureSites:CitySite[]=Object.entries(entries).map(([key,entry])=>{
  const location=key as Location;
  if(location==='cycle')return cycleSite(healthwaySections[mainSection],mainSection);
  const owned=footprints[location] as [string,number][];
  const modelFootprints=location==='market'
    ? new Map([...owned,...precinctFootprints.market.filter(id=>!owned.some(([base])=>base===id)).map(id=>[id,.70] as const)])
    : new Map(owned);
  if(location==='depot')return {...entry,key:'infra:depot',center:[944.45,174.65],pin:[938.7,172.9],
    detailSpan:[137,237],importance:4,labelSpan:210,footprintIds:[...new Set([...owned.map(([id])=>id),...uppalDepotFootprints])],
    clearTrees:[918.1,150.09,961.47,209.22]};
  const center=location==='ntr'?infrastructureSurvey.toyRail[1]:location==='step'?[301.1,-284.9] as MapPoint:infrastructureSurvey.centers[location];
  const clearTrees=location==='ntr'?[16.55,-79.80,23.45,-74.54] as [number,number,number,number]:
    location==='step'?[296.75,-286.02,305.74,-282.34] as [number,number,number,number]:location==='solar'?[-692.97,1753.25,-622.26,1781.75] as [number,number,number,number]:undefined;
  return {...entry,key:`infra:${location}`,center,importance:entry.importance??4,
    polar:location==='step'?.74:location==='ntr'?.72:undefined,clearTrees,
    pin:location==='step'?[297.70,-285.72]:undefined,
    detailSpan:location==='ntr'?[66,130]:[Math.max(24,entry.span*1.33),Math.max(48,entry.span*2.25)],
    labelSpan:Math.max(114,entry.span*2.44),
    footprintIds:[...modelFootprints.keys()],footprintHeights:[...modelFootprints.values()]};
});

infrastructureSites.push({
  key:'infra:secretariat',id:'secretariat-grounds',name:'',category:'Hussain Sagar · Civic grounds',
  center:[52.1,-54.1],span:48,angle:1.49,polar:.94,lift:.25,radius:26,importance:4,detailSpan:[105,197],
  clearTrees:[37.89,-68.15,66.21,-39.47],fact:'',
  footprintIds:[],
});

infrastructureSites.push({
  key:'infra:brkr-bhavan',id:'brkr-bhavan',name:'Burgula Rama Krishna Rao Bhavan',
  category:'Adarsh Nagar · Government offices',center:[95.0,-30.15],pin:[94.89,-31.55],
  span:23,angle:2.83,polar:.90,lift:1.54,radius:10,importance:5,detailSpan:[107,174],labelSpan:171,
  aliases:['BRKR Bhavan','BRK Bhavan','Burgula Ramakrishna Rao Bhavan','Burugula Ramakrishna Bhavan','Old Temporary Secretariat'],
  fact:'This government office block housed the temporary Telangana Secretariat while the current complex was built.',
  clearTrees:[88.33,-31.63,101.75,-28.40],
  footprintIds:['b7a69960-56e7-41a9-9800-7002d50a0955','0de59b1c-4d7d-41c9-a29f-214c08617f56'],footprintHeights:[3.45,.33],
});

// Rail centres follow the dry side of the water polygon, inset 1.8 m. Keep the launches and
// wider park entrances open between runs.
export const lakefrontEdges:Record<Lakefront,{center:MapPoint;runs:MapPoint[][]}>={
  'tank-bund-south':{center:[145,-102],runs:[
    [[108.95,-50.41],[112.88,-53.62],[117.09,-58.19],[119.78,-63.11],[125.66,-71.77]],
    [[127.13,-74.31],[127.22,-74.29],[136.74,-88.55],[136.71,-89.01]],
    [[138.4,-91.22],[144.1,-100.99],[148.76,-110.23],[171.44,-139.4]],
  ]},
  'tank-bund-north':{center:[197,-177],runs:[
    [[171.44,-139.4],[186.85,-159.21],[186.8,-159.48],[186.68,-160.03],[186.65,-160.45]],
    [[188.96,-161.72],[201.08,-177.64],[201.37,-178.88],[200.91,-180.4],[200.91,-182.93],[201.77,-188.66],[202.46,-190.45],[203.56,-191.55],[207.91,-193.85],[210.43,-194.58],
      [211.13,-194.51],[211.61,-194.45],[212.33,-194.42],[212.86,-194.56],[213.19,-194.76]],
    [[213.19,-194.76],[213.45,-194.92],[215.59,-197.49],[218.87,-202.89],[220.49,-207.16],[223.66,-222.14]],
    [[222.75,-254.39],[223.08,-254.66],[226.49,-258.28],[227.69,-260.3],[228.05,-262.62],[230.79,-270.23],[231.23,-272.16],[231.29,-276.48],[229.91,-280.87]],
  ]},
  'necklace-road-south':{center:[44,-100],runs:[
    [[17.64,-110.6],[18.01,-110.12],[21.32,-107.99],[27.88,-106.57]],
    [[35.02,-105.85],[37.0,-105.38],[48.09,-104.27],[57.64,-102.28],[63.68,-99.53],[64.82,-98.35],[65.18,-93.46],[70.0,-68.21]],
  ]},
  'necklace-road-west':{center:[-5,-195],runs:[
    [[16.3,-119.77],[17.16,-122.02],[17.23,-124.27],[16.07,-129.5],[10.03,-138.9],[9.2,-141.18],[9.31,-142.69]],
    [[11.8,-163.82],[10.17,-164.41],[8.68,-167.25],[6.25,-181.6]],
    [[5.72,-186.4],[5.22,-193.25],[5.88,-195.77],[5.79,-196.32]],
    [[5.65,-197.26],[1.12,-205.49],[-2.2,-209.06],[-12.15,-213.43],[-14.62,-215.44],[-16.7,-218.11],[-18.05,-220.92],[-23.29,-236.79]],
    [[-27.88,-242.13],[-26.62,-243.26],[-26.22,-244.38],[-25.94,-251.88],[-26.46,-256.85],[-26.33,-261.23],[-26.09,-262.24],[-22.02,-269.9],[-19.18,-276.93],[-18.25,-281.03],[-18.25,-282.22],[-18.76,-283.49]],
  ]},
  'necklace-road-north':{center:[115,-327],runs:[
    [[168.11,-320.53],[181.43,-316.55],[181.99,-315.96],[186.07,-315.4],[199.92,-310.16],[207.83,-304.34],[211.95,-299.28],[223.86,-288.67],[228.27,-284.23]],
  ]},
};
for(const [key,{center}] of Object.entries(lakefrontEdges) as [Lakefront,(typeof lakefrontEdges)[Lakefront]][]){
  infrastructureSites.push({
    key:`infra:${key}`,id:`${key}-promenade`,name:'',category:'Hussain Sagar · Lakeside',
    center,span:68,angle:1.20,lift:.15,radius:key==='necklace-road-north'?128:key==='necklace-road-west'?98:88,
    detailSpan:key.startsWith('necklace-road')?[155,275]:[92,168],
    fact:'',footprintIds:[],
  });
}

export function clearsToyRail(x:number,z:number,treeRadius:number) {
  if(x<-3||x>66||z<-105||z>-57)return true;
  const route=infrastructureSurvey.toyRail;
  const clearance=.3+treeRadius;
  for(let i=0;i<route.length;i++){
    const [a,b]=route[i],[c,d]=route[(i+1)%route.length];
    const dx=c-a,dz=d-b;
    const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
    if((x-a-t*dx)**2+(z-b-t*dz)**2<clearance**2)return false;
  }
  return true;
}

export function healthwaySectionFor(site:CitySite) {
  const index=site.id===entries.cycle.id?mainSection:Number(site.id.split('-').at(-1))-1;
  return healthwaySections[index];
}

