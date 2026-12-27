import { kbrMainGate, kbrVisitorLots, type KbrVisitorLot } from './kbr-visitor-layout';
import type { CitySite } from './city-site-places';
import retiredLakeBuildings from './lakeshore-footprint-index.json';

export type WestDiscoveryKey = `west-discovery:${'mpm'|'galleria'|'lakeshore'|'observatory'|'jubilee'|'kbr-gate'|KbrVisitorLot}`;

const parkingPlaces=(Object.keys(kbrVisitorLots) as KbrVisitorLot[]).map((key):CitySite=>{
  const {center,area}=kbrVisitorLots[key];
  const x=area.map(([x])=>x),z=area.map(([,z])=>z);
  const lot=key.slice('parking'.length),rotary=key==='parking1';
  return {
    key:`west-discovery:${key}`,id:`kbr-park-parking-${lot}`,
    name:rotary?'KBR Park Parking 1 & Rotary Towers':`KBR Park Parking ${lot}`,
    category:key==='parking9'?'KBR National Park · Motorcycle parking':'KBR National Park · Visitor parking',
    center,span:14,angle:lot==='8'?2.8:.52,polar:1.16,lift:rotary?1.15:.27,radius:rotary?6:4,
    importance:2,labelSpan:lot==='1'?91:67,
    clearTrees:[Math.min(...x)+.13,Math.min(...z)+.12,Math.max(...x)-.13,Math.max(...z)-.12],
    detailSpan:[48,91],
    fact:rotary?'The automated rotary towers at Lot 1 hold 72 cars. The ground forecourt also has two-wheeler bays and EV charging.':
      key==='parking9'?'This tree-lined two-wheeler parking area sits next to the outer jogging track at Gate 9.':
      key==='parking6'?'Gate 6 has a shaded surface lot and an electric-vehicle charger off Road No. 1.':
      'A parking pullout connects to the park’s outer jogging track.',
    aliases:rotary?['KBR Park Multi Level Parking','KBR Park Multilevel Parking','KBR Rotary Parking','KBR Park Gate 1 Parking']:[],
    footprintIds:rotary?['2290105c-fdef-4417-9a24-bc409a445f82']:[],
    footprintHeights:rotary?[1.54]:[],
  };
});

export const westDiscoverySites = [
  {
    key:'west-discovery:mpm',id:'mpm-timesquare-punjagutta',name:'MPM Timesquare',category:'Punjagutta · Shopping centre',
    center:[-178.23,-226.63],span:22,angle:.98,lift:4.6,radius:7,importance:4,labelSpan:420,
    aliases:['MPM Time Square','MPM Timesquare Mall','MPM Time Square Mall','MPM Mall Punjagutta','MPM Panjagutta',
      'Zudio MPM Timesquare','The Bear House Punjagutta','Banana Club Panjagutta','Solitario Diamonds MPM Timesquare'],
    fact:'The glass-fronted shopping and office complex stands at Nagarjuna Circle, where Banjara Hills Road No. 1 meets Punjagutta.',
    footprintIds:['6b5d39a7-bfb2-4e85-9a91-b00e4f9bb453'],footprintHeights:[4.1],
  },
  {
    key:'west-discovery:galleria',id:'next-galleria-mall-punjagutta',name:'Next Galleria Mall, Punjagutta',category:'Punjagutta · Shopping centre',
    center:[-156.2,-266.45],span:28,angle:2.15,lift:3.8,radius:10,importance:4,labelSpan:500,
    aliases:['Next Galleria Mall','Next Galleria Panjagutta','PVR Panjagutta','L&T Metro Mall Punjagutta'],
    fact:'A covered skywalk links the mall directly to Punjagutta Metro station. The upper floors house a PVR multiplex.',
    footprintIds:['cc0fba9e-5e38-4bbc-8cd7-97cd45cb698b'],footprintHeights:[3.65],
  },
  {
    key:'west-discovery:lakeshore',id:'lakeshore-mall-kukatpally',name:'Lakeshore Mall',category:'Kukatpally · Shopping centre',
    center:[-444.3,-802.5],span:35,angle:.69,lift:4.5,radius:13,importance:5,labelSpan:670,detailSpan:[145,360],
    aliases:['Lake Shore Mall','Lake Shore Y Junction','Lakeshore Y Junction','Y Junction Mall Kukatpally','Lakeshore Kukatpally'],
    fact:'Lake Shore Y Junction has an outdoor park, a food court and a nine-screen PVR multiplex beside Kukatpally’s Y Junction.',
    footprintIds:retiredLakeBuildings,
    clearTrees:[-453.5,-810.55,-436,-795],
  },
  {
    key:'west-discovery:observatory',id:'nizamia-observatory',name:'Nizamia Observatory',category:'Punjagutta · Heritage observatory',
    center:[-132.64,-300.12],span:19,angle:.65,lift:1.7,radius:20,importance:3,labelSpan:235,
    aliases:['Nizamiah Observatory','Nizamia astronomical observatory','Nizam Observatory','CESS Observatory'],
    fact:'The Nizamia Observatory took part in the international Carte du Ciel project. Its old dome stands on the Centre for Economic and Social Studies grounds.',
    footprintIds:[],
  },
  {
    key:'west-discovery:jubilee',id:'jubilee-hills-international-centre',name:'Jubilee Hills International Centre',category:'Jubilee Hills · Sports and social club',
    clearTrees:[-543.5,-282.1,-521.8,-258.55],center:[-531.7,-272.2],span:43,angle:.84,lift:2.1,radius:18,importance:4,labelSpan:370,
    aliases:['JHIC','Jubilee Hills International Center','Jubilee Hills International Club'],
    fact:'The club opened in 1987. Its grounds include tennis courts, a swimming pool, gardens and a clubhouse with banquet rooms.',
    footprintIds:['515a257c-15ea-4bdb-a57b-7fc60ae1906b','c6dfcbae-ab04-4a70-957b-571d906bd5d9'],
  },
  {
    key:'west-discovery:kbr-gate',id:'kbr-park-main-gate',name:'KBR National Park Main Gate',category:'Banjara Hills · Park entrance',
    center:kbrMainGate,span:14,angle:2.94,polar:1.15,lift:.76,radius:9,importance:3,labelSpan:113,
    aliases:['KBR Park Gate','KBR main entrance','KBR Park visitor entrance'],
    clearTrees:[-413.05,-198.02,-409.99,-195.54],
    fact:'Blue-and-gold ironwork and peacock sculptures mark the Road No. 2 entrance. The forecourt connects to the outer jogging track and inner woodland paths.',
    footprintIds:['4deaed7c-89b7-48d0-bafe-9a94f4f1ac87'],footprintHeights:[.32],
  },
  ...parkingPlaces,
] satisfies CitySite[];
