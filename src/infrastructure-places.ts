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

export const infrastructureSurvey = {
  centers: survey.centers as Record<Exclude<Location,'cycle'>,MapPoint>,
  healthway: survey.healthway as MapPoint[],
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
    aliases:['Healthway Pink Line','Nanakramguda Cycle Track','TSPA Cycle Track','ORR Solar Cycling Track','Narsingi Cycling Track'],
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

export const healthwaySections=splitTrack(infrastructureSurvey.healthway,47);
const mainSection=Math.min(3,healthwaySections.length-1);

function cycleSite(section:MapPoint[],part:number):CitySite {
  const entry=entries.cycle;
  const center=section[Math.floor(section.length/2)];
  return {...entry,key:'infra:cycle',id:part===mainSection?entry.id:`${entry.id}-${part+1}`,center,
    detailSpan:[98,158],footprintIds:[]};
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

// Public promenade edges from the shoreline survey. Keep the launches and
// wider park entrances open between runs.
export const lakefrontEdges:Record<Lakefront,{center:MapPoint;runs:MapPoint[][]}>={
  'tank-bund-south':{center:[145,-102],runs:[
    [[109.35,-49.92],[113.20,-53.20],[117.49,-57.82],[120.31,-62.63],[125.96,-71.64]],
    [[126.99,-73.38],[137.30,-88.24],[137.85,-89.11]],
    [[138.47,-90.47],[144.75,-100.82],[149.41,-109.93],[172.03,-138.94]],
  ]},
  'tank-bund-north':{center:[197,-177],runs:[
    [[172.03,-138.94],[187.16,-158.59],[188.02,-159.69]],
    [[189.00,-161.02],[201.47,-177.28],[202.09,-179.00],[201.88,-182.52],
      [202.70,-188.62],[204.11,-191.29],[208.10,-193.22],[211.11,-194.30]],
    [[213.29,-194.60],[215.99,-197.23],[219.40,-202.69],[220.93,-207.05],
      [224.08,-222.05]],
    [[223.06,-254.01],[226.76,-257.85],[228.10,-260.14],[228.62,-262.60],
      [231.23,-270.19],[231.65,-272.08],[231.88,-276.37],[230.42,-281.03]],
  ]},
  'necklace-road-south':{center:[44,-100],runs:[
    [[17.70,-110.65],[18.65,-109.83],[21.62,-107.72],[27.79,-106.16]],
    [[34.93,-105.46],[37.15,-105.06],[48.34,-103.91],[57.63,-101.93],
      [63.51,-99.13],[64.49,-98.16],[64.87,-93.57],[69.63,-68.14]],
  ]},
  'necklace-road-west':{center:[-5,-195],runs:[
    [[16.43,-119.72],[17.71,-122.01],[17.89,-124.29],[16.83,-129.74],
      [10.75,-139.11],[9.94,-141.33],[10.03,-142.64]],
    // The immersion landing now supplies the waterfront railing to the south.
    [[15.41,-162.33],[13.91,-163.78],[10.65,-165.16],
      [9.57,-167.72],[6.84,-181.09],[6.05,-193.31],[6.67,-195.81],
      [6.29,-197.50],[1.78,-205.83],[-1.75,-209.69],[-11.72,-214.10],
      [-14.04,-215.93],[-16.04,-218.48],[-17.31,-221.16],[-22.56,-237.03]],
    [[-27.64,-241.86],[-25.21,-244.31],[-25.16,-252.01],[-25.71,-256.90],
      [-25.55,-261.01],[-25.30,-262.28]],
  ]},
  'necklace-road-north':{center:[187,-314],runs:[
    [[168.28,-321.11],[181.58,-317.05],[186.25,-316.00],[200.14,-310.70],
      [208.20,-304.87],[212.34,-299.70],[224.27,-288.99],[228.62,-284.58]],
  ]},
};
for(const [key,{center}] of Object.entries(lakefrontEdges) as [Lakefront,(typeof lakefrontEdges)[Lakefront]][]){
  infrastructureSites.push({
    key:`infra:${key}`,id:`${key}-promenade`,name:'',category:'Hussain Sagar · Lakeside',
    center,span:68,angle:1.20,lift:.15,radius:88,detailSpan:[92,168],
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

