import type { CitySite } from './city-site-places';
import data from './ecil-area-footprint-index.json';

type Location=keyof typeof data;
export type EcilAreaKey=`ecil-area:${Location}`;
export const ecilAreaFootprintIndex=data as unknown as Record<Location,[id:string,height:number][]>;

const sites={
  lake:{
    id:'kapra-lake',name:'Kapra Lake',category:'Kapra · Lake and bund',center:[938,-987],pin:[950.8,-973.9],
    span:145,angle:.43,lift:1.2,radius:71,importance:4,detailSpan:[145,254],labelSpan:370,
    aliases:['Oora Cheruvu','Kapra Pedda Cheruvu','Kapra Lake Bund','Kapra Lake Sainikpuri'],
    fact:'Also called Oora Cheruvu, this lake lies between Sainikpuri and Kapra. Restoration announced in 2026 includes walking paths and work on the inlets and outlets.',
  },
  cinema:{
    id:'asian-radhika-multiplex',name:'Asian Radhika Multiplex',category:'A. S. Rao Nagar · Cinema',center:[1042.42,-798.94],
    pin:[1044.5,-802.1],span:27,angle:.59,lift:1.92,radius:11,importance:3,detailSpan:[55,123],
    clearTrees:[1038.9,-804.09,1045.35,-794.75],
    aliases:['Radhika Theatre','Radhika Movieplex','Radhika Junction','Asian Cinemas Radhika'],
    fact:'The cinema anchors Radhika Junction on the Sainikpuri–ECIL road. Its dark wraparound façade has orange trim and a street-facing poster grid.',
  },
  junction:{
    id:'ecil-cross-roads',name:'ECIL Cross Roads',category:'Kamala Nagar · Junction and bus terminal',center:[1119.7,-754.75],
    pin:[1124.62,-762.05],span:37,angle:-.72,lift:1.05,radius:21,importance:4,detailSpan:[67,147],labelSpan:250,
    clearTrees:[1107.3,-757.2,1119.2,-747.7],
    aliases:['ECIL X Roads','ECIL X Road Bus Terminal','ECIL Bus Station','ECIL Bus Stop','ECIL Junction'],
    fact:'The junction connects Kushaiguda Road with the Sainikpuri and Moula Ali approaches. The passenger bus terminal has two platforms and stands southwest of the junction.',
  },
  depot:{
    id:'kushaiguda-bus-depot',name:'Kushaiguda Bus Depot',category:'Moula Ali · City bus depot',center:[1072.0,-702.78],
    pin:[1071.4,-705.7],span:33,angle:-.61,lift:1.01,radius:16,importance:4,detailSpan:[59,143],labelSpan:205,
    clearTrees:[1067.8,-709.7,1077.8,-695.9],
    aliases:['Kusaiguda Bus Depot','Kushaiguda Depot','TGSRTC Kushaiguda','TSRTC Kushaiguda Depot'],
    fact:'The city-bus depot is off ECIL Main Road near the DAE quarters. Watch simulated buses pull away from the parking bays and merge onto ECIL Main Road.',
  },
  auditorium:{
    id:'as-rao-auditorium-ecil',name:'A. S. Rao Auditorium',category:'Nalanda Complex · Auditorium',center:[1233.55,-740.21],
    span:26,angle:-.79,lift:.97,radius:11,importance:2,detailSpan:[52,110],
    clearTrees:[1226.6,-746.9,1237.5,-733.0],
    aliases:['Dr A S Rao Auditorium','AS Rao Auditorium','Nalanda Complex ECIL','ECIL Auditorium'],
    fact:'ECIL holds events and vendor programmes at the A. S. Rao Auditorium in its Nalanda Complex. The outside model follows the mapped complex footprint.',
  },
  hospital:{
    id:'lifeline-tulasi-hospital-ecil',name:'Lifeline Tulasi Hospital',category:'Kushaiguda · Hospital',center:[1124.94,-777.03],
    pin:[1122.49,-778.32],span:25,angle:-1.48,lift:2.9,radius:9,importance:3,detailSpan:[62,130],
    clearTrees:[1121.6,-780.4,1130.0,-774.8],
    aliases:['Tulasi Hospitals ECIL','Life Line Tulasi Hospital','Lifeline Tulasi Multispeciality Hospital','Tulasi Hospital Kushaiguda'],
    fact:'The multispeciality hospital stands in the Electronic Complex near ECIL Cross Roads. Its white and blue façade carries a pink Lifeline Tulasi sign.',
  },
} satisfies Record<Exclude<Location,'corridor'>,Omit<CitySite,'key'|'footprintIds'|'footprintHeights'>>;

export const ecilAreaSites:CitySite[]=Object.entries(sites).map(([name,site])=>{
  const location=name as Location;
  const parts=ecilAreaFootprintIndex[location];
  return {...site,key:`ecil-area:${location}`,footprintIds:parts.map(([id])=>id),footprintHeights:parts.map(([,height])=>height)};
});

export const ecilStreets:CitySite={
  key:'ecil-area:corridor',id:'sainikpuri-ecil-street-context',name:'Sainikpuri–ECIL Road',category:'Street',
  center:[1067,-792],span:145,angle:.58,lift:.7,radius:73,importance:1,detailSpan:[52,135],fact:'',
  footprintIds:ecilAreaFootprintIndex.corridor.map(([id])=>id),footprintHeights:ecilAreaFootprintIndex.corridor.map(([,h])=>h),
};
