import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import survey from './infrastructure-survey.json';
import footprints from './infrastructure-footprints.json';
import uppalDepotFootprints from './uppal-depot-footprints.json';

type Location = keyof typeof survey.centers | 'cycle';
export type InfrastructureKey = `infra:${Location}`;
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
  angle: -.038,
  length: 3.60,
  width: 1.40,
};

export function insideStepwellOpening(x:number,z:number) {
  const {center:[cx,cz],angle,length,width}=stepwellOpening;
  const dx=x-cx,dz=z-cz,c=Math.cos(angle),s=Math.sin(angle);
  return Math.abs(c*dx+s*dz)<length/2 && Math.abs(c*dz-s*dx)<width/2;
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
    fact:'Restoration reopened six levels of stone stairs and landings beneath Bansilalpet. The historic water reservoir now hosts cultural events.',
    aliases:['Bansilalpet Baoli','Bansilalpet Step Well','Nagannah Kunta Stepwell','Bansilalpet Bawdi'],
    span:13,radius:6,angle:1.03,lift:.7,importance:5},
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
  const owned=(footprints[location] as [string,number][]);
  if(location==='depot')return {...entry,key:'infra:depot',center:[944.45,174.65],pin:[938.7,172.9],
    detailSpan:[137,237],importance:4,labelSpan:210,footprintIds:[...new Set([...owned.map(([id])=>id),...uppalDepotFootprints])],
    clearTrees:[918.1,150.09,961.47,209.22]};
  const center=location==='ntr'?infrastructureSurvey.toyRail[1]:infrastructureSurvey.centers[location];
  const clearTrees=location==='step'?[center[0]-2.25,center[1]-1.12,center[0]+2.25,center[1]+1.12] as [number,number,number,number]:location==='solar'?[-692.97,1753.25,-622.26,1781.75] as [number,number,number,number]:undefined;
  return {...entry,key:`infra:${location}`,center,importance:entry.importance??4,
    polar:location==='step'?.45:location==='ntr'?.72:undefined,clearTrees,
    pin:location==='step'?[center[0]-2.2,center[1]+.16]:undefined,
    detailSpan:location==='ntr'?[66,130]:[Math.max(24,entry.span*1.33),Math.max(48,entry.span*2.25)],
    labelSpan:Math.max(114,entry.span*2.44),
    footprintIds:owned.map(([id])=>id),footprintHeights:owned.map(([,height])=>height)};
});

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

