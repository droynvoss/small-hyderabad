import { pointInPolygon } from './geo.mjs';
import type { CitySite } from './city-site-places';
import type { Road } from './region';
import type { MapPoint } from './transit-data';

export type HotelSiteKey='kakatiya'|'vivanta'|'leela'|'krishna'|'thepark'|'marriott'|'taj-deccan';

const tajDeccanFootprintId='cdb80c08-b3fc-4316-b4de-4175c3f42d35';
export const tajDeccanRoof:MapPoint[]=[
  [-155.72,-147.45],[-154.64,-146.78],[-154.15,-146.92],[-152.61,-146.02],[-151.82,-146.34],
  [-151.51,-146.15],[-150.12,-146.71],[-148.31,-147.56],[-147.31,-145.75],[-147.77,-145.25],
  [-147.59,-144.10],[-147.31,-143.39],[-147.26,-139.76],[-149.46,-139.76],[-151.09,-139.56],
  [-150.88,-138.81],[-153.01,-138.79],[-152.91,-141.94],[-152.65,-143.72],[-156.32,-146.00],
  [-155.72,-147.45],
];
export const hotelFootprintRefinements={[tajDeccanFootprintId]:tajDeccanRoof};

// References used to trace the parcel and façades include Google Maps satellite views,
// Esri World Imagery, the six hotel galleries, and SOM's published plan of The Park.
export const hotelSites:CitySite[]=[
  {
    key:'kakatiya',id:'itc-kakatiya',name:'ITC Kakatiya',category:'Greenlands · Hotel',
    center:[-82.0,-306.4],pin:[-81.3,-306.5],span:26,angle:-1.28,lift:3.64,radius:12,
    labelSpan:125,detailSpan:[81,132],importance:3,aliases:['ITC Kakatiya Hyderabad','Kakatiya Sheraton','ITC Hotel Begumpet'],
    fact:'The hotel takes its name from the Kakatiyas, the dynasty that ruled from nearby Warangal.',
    footprintIds:['dc0c5602-280f-4d83-ae85-7cdfd71d12e4'],footprintHeights:[3.72],
  },
  {
    key:'vivanta',id:'vivanta-begumpet',name:'Vivanta Begumpet',category:'Begumpet · Hotel',
    center:[-46.5,-427],pin:[-46.5,-426.6],span:18,angle:-2.40,lift:3.45,radius:7,
    labelSpan:108,detailSpan:[73,115],importance:3,aliases:['Vivanta Hyderabad','Vivanta by Taj Begumpet','Taj Vivanta'],
    fact:'Ask for Thai Pavilion in Begumpet and you’ll find yourself inside the Vivanta on Mayuri Marg.',
    footprintIds:['abbd0e0b-4e1f-469c-8dbb-0d09d5413e2f'],footprintHeights:[3.45],
  },
  {
    key:'leela',id:'the-leela-hyderabad',name:'The Leela, Hyderabad',category:'Banjara Hills · Hotel',
    center:[-278.9,-249.5],pin:[-277.9,-248.1],span:25,angle:.60,lift:3.86,radius:11,
    labelSpan:125,detailSpan:[80,130],importance:3,aliases:['The Leela Hyderabad','Leela Banjara Hills'],
    fact:'The Indo-Persian design includes a tall central entrance, dark roofs over the wings and a pool on the wellness terrace.',
    footprintIds:['d6477d3b-353b-499d-bcaf-acb0a9ac73aa'],footprintHeights:[3.85],
  },
  {
    key:'krishna',id:'taj-krishna-hyderabad',name:'Taj Krishna, Hyderabad',category:'Banjara Hills · Hotel',
    center:[-158.4,-125.7],pin:[-163.5,-128.0],span:35,angle:-1.25,lift:3.12,radius:17,
    labelSpan:142,detailSpan:[98,150],importance:4,aliases:['Taj Krishna Hyderabad','Taj Krishna'],
    fact:'Arched windows line the hotel’s stepped wings. The Gardenia lawn and pool terrace sit behind the hotel and ballroom.',
    footprintIds:['30bcdfad-460b-4559-8f93-9b458cb10846'],footprintHeights:[3.32],
  },
  {
    key:'thepark',id:'verandah-the-park',artworkSiteId:'the-park-hyderabad',name:'Verandah at THE Park',
    category:'Somajiguda · Restaurant',center:[-30.61,-208.12],pin:[-31.88,-208.79],span:9,angle:1.26,lift:1.79,radius:3,
    labelSpan:46,importance:2,aliases:['Verandah Restaurant','The Park Verandah','Aqua at The Park'],footprintIds:[],
    fact:'Verandah takes its colours from Anglo-Indian gardens. For a view across the infinity pool to Hussain Sagar, head to Aqua.',
  },
  {
    key:'thepark',id:'the-park-hyderabad',name:'The Park, Hyderabad',category:'Somajiguda · Hotel',
    center:[-29.65,-207.8],pin:[-29.8,-210.22],span:24,angle:1.43,lift:3.22,radius:11,
    labelSpan:124,detailSpan:[84,133],importance:3,
    aliases:['The Park Hyderabad','Park Hotel Somajiguda','The Park Somajiguda'],
    fact:'The architects took a cue from the Nizams’ jewellery. Even the metal screens that shade the rooms are part of the design.',
    footprintIds:['fc4babb5-55ad-41d3-b8c1-df5142fd4105'],footprintHeights:[3.16],
  },
  {
    key:'marriott',id:'courtyard-hyderabad',artworkSiteId:'hyderabad-marriott-convention-centre',
    name:'Courtyard by Marriott Hyderabad',category:'Lower Tank Bund · Hotel',
    aliases:['Courtyard by Marriott Lower Tank Bund'],labelText:'Courtyard by Marriott',
    labelRoof:[[242.85,-209.5],[244.13,-208.3],[243.51,-204.43],[242.32,-203.13],[240.22,-204.04],[238.46,-204.96]],
    center:[241.58,-206.13],span:13,angle:-2.19,lift:3.12,radius:5,importance:3,
    footprintIds:[],detailSpan:[92,143],labelSpan:76,
    fact:'A glazed footbridge joins this hotel to the Marriott across Lower Tank Bund Road.',
  },
  {
    key:'marriott',id:'hyderabad-marriott-convention-centre',name:'Hyderabad Marriott Hotel & Convention Centre',category:'Tank Bund · Hotel and convention centre',
    center:[237.1,-214.0],pin:[236.1,-214.0],span:30,angle:1.15,lift:3.02,radius:15,
    labelSpan:145,labelText:'Hyderabad Marriott',detailSpan:[92,143],importance:4,
    aliases:['Hyderabad Marriott','Tank Bund Marriott','Marriott Convention Centre'],
    fact:'Guests can walk from the Marriott to the Courtyard across Lower Tank Bund Road without ever stepping into traffic.',
    footprintIds:['e701a753-8eca-442c-b5a2-5e75c82cdc2c','8332777a-d14e-4732-b228-ecc05de8dd09',
      '7c81a9d1-85a0-450b-91a8-b91ac1c60d25','99888292-b916-403d-b866-e47576096b87'],
    footprintHeights:[3.05,.64,3.1,1.2],
  },
  {
    key:'taj-deccan',id:'taj-deccan-hyderabad',name:'Taj Deccan',category:'Banjara Hills · Hotel',
    center:[-152.8,-147.55],pin:[-151.9,-144.8],span:31,angle:.52,lift:2.69,radius:17,
    importance:3,labelSpan:135,detailSpan:[98,146],aliases:['Taj Deccan Hyderabad','Taj Deccan Banjara Hills'],
    fact:'Look up in the atrium for a herd of galloping horses, a sculpted scene inside this six-acre garden hotel.',
    footprintIds:[tajDeccanFootprintId],footprintHeights:[2.71],
  },
];

export const replacedHotelArtefacts=[
  // Gate, pool, terrace and rooftop polygons previously interpreted as ordinary buildings.
  'c420a6e4-92a3-4bfc-ad48-e34a16f0396b',
  'ad4e52ab-2b0c-4810-878a-62c7e5a9e159','c3a4930d-8cbe-48e8-a38c-41d2ea7f3ec1',
  '5ec9d952-9459-414b-9177-fcf12f20c087',
  '4095bd9c-0d58-49fa-9d01-67669209399b','709c8f0a-63d8-46ce-96f7-f76854933576','167c4530-e8c9-4dff-ab90-b839acf8d773',
  'bcf51b0a-2366-485b-80b3-2d368ef39d53','ff18ae0e-a639-436a-84bf-fef81da91256','0f539929-16a4-4f7f-95c5-7de2922a1add',
  '594b54d2-08f9-45fe-b827-2821ded4b403','67a09b91-7231-46c8-aab7-564531c0dec1','58b5b735-1e07-46de-826f-47e6cb5c25be',
  '81fc784d-d160-4ac0-852c-707c11393e60','9be280c1-bf52-442a-b855-d55ee420868f','82d2190e-13c9-4261-b084-0dba67305d4a',
  '214c37fa-7f12-4d31-974c-03ff01bbf032','390733d7-73dc-482a-afe0-efd012d50b56','679ecbc3-4505-4aea-9a06-fba6f1c98f60',
  '8ff2ffca-97f8-4d04-882d-f4d9450c4224','96f0a96b-bbbb-4d74-8f23-cf37c722fb1b','d3300be2-e727-4330-a866-3cf70094b615',
  '5708d7ae-657b-4483-b4ef-2accd8815cd0','7b3008fc-cb09-4bb0-91f7-4a84aba309b5','35481b59-58a4-4580-a133-8f823d2c4478','5252c442-07cd-4b6c-8cbb-4b9dfb413268',
];

type HotelParcel=MapPoint[];
// Service lanes form a loop around The Park. Preserve the four openings,
// including the short east connector between the two parallel roads.
export const parkFrontages:HotelParcel[]=[
  [[-32.84,-213.43],[-26.43,-210.68],[-25.93,-210.29],[-25.68,-209.13]],
  [[-25.46,-207.87],[-24.6,-203.43]],
  [[-26.02,-202.31],[-27.36,-202.89],[-27.61,-202.25],[-29.73,-203.16],[-29.5,-203.8],[-34.43,-205.92]],
  [[-34.98,-207.27],[-34.45,-210.1],[-33.95,-212.7]],
];
export const hotelParcels:Record<HotelSiteKey,HotelParcel>={
  kakatiya:[[-90.9,-307.1],[-85.8,-307.9],[-84.9,-310.1],[-81.6,-311.3],[-75,-310.6],[-71.0,-309.9],
    [-70.6,-305.0],[-73.3,-302.1],[-78.7,-302.0],[-84.0,-302.3],[-86.4,-303.0],[-86.6,-305.6],[-90.8,-305.6]],
  vivanta:[[-49.45,-424.96],[-48.21,-427.71],[-45.72,-430.19],[-43.05,-429.96],[-42.29,-428.10],
    [-43.32,-425.69],[-44.82,-424.18],[-47.56,-422.6]],
  leela:[[-283.94,-246.09],[-284.44,-249.18],[-283.76,-253.34],[-281.75,-254.38],[-277.25,-254.07],
    [-275.45,-251.94],[-274.54,-250.75],[-274.56,-246.5],[-277.07,-245.01],[-280.67,-244.63],[-282.54,-245.25]],
  krishna:[[-168.64,-123.21],[-168.74,-127.36],[-168.26,-131.2],[-166.52,-132.79],[-161.89,-133.62],
    [-147.1,-134.11],[-145.3,-133.08],[-145.25,-128.21],[-146.08,-124.31],[-147.4,-121.72],
    [-149.5,-119.46],[-152.2,-117.71],[-155.62,-116.92],[-156.92,-119.6],[-160.45,-120.43],
    [-164.01,-120.29],[-167.0,-120.42]],
  thepark:parkFrontages.flat(),
  marriott:[[227.05,-218.18],[228.47,-220.60],[231.72,-219.61],[231.45,-217.53],[237.10,-216.95],[238.97,-218.04],
    [241.59,-217.81],[244.51,-219.44],[245.77,-218.37],[245.15,-215.98],[241.03,-211.57],
    [239.51,-210.18],[232.03,-210.02],[228.77,-211.27],[225.77,-212.54]],
  'taj-deccan':[[-160.1,-136.1],[-158.76,-139.47],[-159.44,-143.71],[-159.0,-148.0],[-158.81,-152.4],
    [-158.34,-155.94],[-156.16,-157.14],[-152.12,-157.98],[-150.98,-155.98],[-149.37,-152.88],
    [-147.95,-149.79],[-147.11,-146.92],[-146.79,-144.03],[-146.82,-140.36],[-146.70,-136.55],
    [-147.26,-135.68],[-152.82,-135.25],[-156.22,-135.72]],
};

const boundedParcels=Object.values(hotelParcels).map(ring=>({
  ring,west:Math.min(...ring.map(p=>p[0])),east:Math.max(...ring.map(p=>p[0])),
  north:Math.min(...ring.map(p=>p[1])),south:Math.max(...ring.map(p=>p[1])),
}));

// Select the parcels once per tile before testing individual trees.
export function hotelTreeClearance(west:number,north:number,east:number,south:number) {
  const parcels=boundedParcels.filter(parcel=>parcel.west<east&&parcel.east>west&&parcel.north<south&&parcel.south>north);
  if(!parcels.length)return;
  return (x:number,z:number)=>parcels.some(({ring,west,east,north,south})=>
    x>west&&x<east&&z>north&&z<south&&pointInPolygon(x,z,ring));
}

const supersededServiceStarts:Record<string,readonly string[]>={
  '-1_-3':['-45.16,-431.66','-49.71,-425.97'],
  '-1_-2':['-93.52,-306.07','-34.75,-206.53','-26.12,-208.38','-25.03,-202.36'],
  '-1_-1':['-185.29,-156.36','-184.96,-167.1','-185.61,-165.6','-185.3,-165.51',
    '-180.2,-165.12','-178.37,-164.23','-174.66,-164.05','-175.66,-166.58','-177.22,-155.12',
    '-146.62,-191.12','-109.64,-197.59','-128.52,-188.02',
    '-167.62,-129.79','-167.46,-118.86','-163.76,-123.21','-168.77,-125.19',
    '-150.19,-133.73','-150.31,-134.29','-168.72,-130.08','-168.12,-118.22',
    '-147.22,-138.64','-146.32,-138.65','-151.65,-136.56','-149.79,-136.61','-149.8,-138.59',
    '-151.56,-135.53','-151.59,-135.85'],
};

export function hotelServiceRoad(tile:string,road:Road):Road|undefined {
  const starts=supersededServiceStarts[tile];
  if(road.k!=='service'||road.y||(!starts&&tile!=='1_-2'))return road;
  const points=road.p;
  const start=points[0]?.join(',');
  if(tile==='1_-2'&&start==='243.94,-224'&&points[1]?.join(',')==='243.17,-219.73'){
    return {...road,p:points.slice(0,2)};
  }
  return starts?.includes(start)?undefined:road;
}
