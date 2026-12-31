import type { CitySite } from './city-site-places';
import index from './outer-district-index.json';

type Location = keyof typeof index;
export type DistrictKey = `outlying:${Location}`;

const sites = {
  singapore:{
    id:'singapore-township-pocharam',name:'Singapore Township',category:'Pocharam · Residential township',
    center:[1957,-406],span:77,angle:0.14,lift:1.92,radius:54,importance:4,
    aliases:['Sanskruti Township','Singapore Class Integrated Township'],
    fact:'Ask for Sanskruti Township or Singapore Township in Pocharam and you’ll end up at the same address.',
  },
  nmrec:{
    id:'nalla-malla-reddy-engineering-college',name:'Nalla Malla Reddy Engineering College',category:'Divyanagar · College',
    center:[1657.7,-8.1],span:20,angle:1.13,lift:1.83,radius:13,importance:3,
    aliases:['NMREC','Nalla Malla Reddy College'],
    fact:'Two open courtyards let daylight into the middle of the main block. See if you can spot both from the road.',
  },
  kuntloor:{
    id:'kuntloor-cheruvu',name:'Kuntloor Cheruvu',category:'Kuntloor · Lake',
    center:[1633,635],span:78,angle:0.12,lift:0.32,radius:56,importance:4,
    aliases:['Kuntlur Cheruvu','Kuntloor Lake'],
    fact:'Look for the long bund on the eastern shore. Across the water, the lake narrows into a series of little inlets.',
  },
  bandlaguda:{
    id:'bandlaguda-bus-depot',name:'Bandlaguda TGSRTC Depot',category:'Bandlaguda · Bus depot',
    center:[1317,441],span:18,angle:0.11,lift:0.93,radius:12,importance:3,
    aliases:['Bandlaguda Bus Depot','Bandlaguda TSRTC'],
    fact:'Before the neighbourhood wakes up, buses are already leaving here for the run towards Uppal.',
  },
  nird:{
    id:'nirdpr-rajendranagar',name:'NIRDPR',category:'Rajendranagar · Research campus',
    center:[-680,1011],span:84,angle:0.17,lift:1.04,radius:68,importance:4,
    aliases:['National Institute of Rural Development and Panchayati Raj','Rural Technology Park','NIRD','RTP','NIRDPR Library','Vikas Auditorium','NIRDPR Mahatma Gandhi Block'],
    fact:'Some of the exhibits at the Rural Technology Park are houses you can walk into. They show how different building techniques work at full scale.',
  },
  palle:{
    id:'palle-cheruvu',name:'Palle Cheruvu',category:'Katedan · Lake',
    center:[-107,1027],span:51,angle:-0.31,lift:0.28,radius:36,importance:4,
    aliases:['Palle Lake','Palle Cheru'],
    fact:'The name ends in cheruvu, the Telugu word for a tank or lake. Trace the curved eastern bank to find the bund.',
  },
  mist:{
    id:'mahaveer-institute-of-science-and-technology',name:'Mahaveer Institute of Science and Technology',category:'Vyasapuri · College',
    center:[-100,1085],span:28,angle:1.05,lift:1.97,radius:22,importance:3,
    aliases:['MIST','Mahaveer Engineering College'],
    fact:'At MIST, the teaching wings wrap around a courtyard. The playing field is tucked behind the southern blocks.',
  },
  shamshabad:{
    id:'shamshabad-bus-stand',name:'Shamshabad Bus Stand',category:'Shamshabad · Bus station',
    center:[-819.6,1585],span:15,angle:-0.53,lift:0.84,radius:10,importance:3,
    aliases:['Shamshabad RTC','Shamshabad Bus Station'],
    fact:'The highway skirts this little wedge of town. The buses pull off into the shade on the old road.',
  },
  incois:{
    id:'incois-hyderabad',name:'INCOIS',category:'Ocean Valley · Research campus',
    center:[-687,-1377],span:38,angle:2.43,lift:1.97,radius:50,importance:4,
    aliases:['Indian National Centre for Ocean Information Services','Ocean Valley'],
    fact:'India’s tsunami early warning centre is hundreds of kilometres inland, right here in Hyderabad.',
  },
  drk:{
    id:'drk-college-of-engineering-and-technology',name:'DRK College of Engineering and Technology',category:'Bowrampet · College',
    center:[-686,-1612],span:30,angle:-0.18,lift:1.86,radius:20,importance:3,
    aliases:['DRKCET','DRK College'],
    fact:'Look beyond the roadside blocks and you’ll find playing fields stretching between the two wings of the campus.',
  },
  nrcm:{
    id:'narsimha-reddy-engineering-college',name:'Narsimha Reddy Engineering College',category:'Maisammaguda · College',
    center:[-95,-1761],span:26,angle:0.21,lift:1.9,radius:18,importance:3,
    aliases:['NRCM','Narsimhareddy Engineering College','Narsimha Reddy College'],
    fact:'From Maisammaguda’s main road, the long front block hides a tree-lined campus and a broad sports ground.',
  },
  hakimpet:{
    id:'hakimpet-bus-depot',name:'Hakimpet TGSRTC Depot',category:'Hakimpet · Bus depot',
    center:[749,-1568],span:19,angle:-0.25,lift:0.85,radius:14,importance:3,
    aliases:['Hakeempeta Bus Depot','Hakimpet Bus Depot','Hakeempet','Hakimpet TSRTC'],
    fact:'Passengers aren’t the only travellers here. Hakimpet is also a collection point for parcels carried by bus.',
  },
} satisfies Record<Location,Omit<CitySite,'key'|'footprintIds'>>;

export const districtSites:CitySite[]=Object.entries(sites).map(([name,site])=>{
  const key=name as Location;
  const near=Math.max(44,site.span*1.35);
  return {...site,key:`outlying:${key}`,detailSpan:[near,near+72],footprintIds:index[key]};
});
