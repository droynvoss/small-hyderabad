import type { CitySite } from './city-site-places';
import type { MapPolygon } from './region';

export type HeritageLaneKey='heritage-lane:shujauddin'|'heritage-lane:bibi'|'heritage-lane:armenian';

// Between the two surveyed bends the regular 25 m river strip covers the
// west bank houses and the cemetery. Each station records x, z and width scale.
const uppugudaReach=[
  [252.90,728.84,.51],[253.53,727.72,.50],[254.38,725.65,.51],[254.95,722.44,.54],
  [256.95,719.58,.71],[259.06,717.58,.62],[261.10,716.02,.49],[262.81,714.15,.67],
  [264.05,713.10,.61],[265.66,712.26,.49],[267.50,711.63,.59],[268.55,710.16,.60],
  [272.20,707.40,.57],[272.82,705.36,.53],[273.20,704.20,.49],
];

export function uppugudaChannel({p,k}:MapPolygon) {
  if(k!=='river')return;
  const start=p.findIndex(([x,z])=>x===251.94&&z===729.55);
  const end=p.findIndex(([x,z])=>x===274.67&&z===702.82);
  if(start<0||end<=start)return;
  return {
    points:[...p.slice(0,start+1),...uppugudaReach.map(([x,z])=>[x,z]),...p.slice(end)],
    widthAt:(x:number,z:number)=>uppugudaReach.find(([u,v])=>Math.abs(x-u)+Math.abs(z-v)<.001)?.[2]??1,
  };
}

export const heritageLanes:CitySite[]=[
  {
    key:'heritage-lane:shujauddin',id:'hazrath-shujauddin-dargah',
    name:'Hazrath Shujauddin Dargah and Mosque',category:'Edi Bazar · Dargah and mosque',
    center:[324.11,610.30],pin:[324.84,610.83],span:9.6,angle:1.04,polar:.92,lift:1.76,radius:5.3,
    importance:5,detailSpan:[40,79],labelSpan:90,clearTrees:[322.39,607.58,325.82,613.53],
    aliases:['Bargah e Shujaiya','Hazrat Mir Shujauddin Hussain','Khanqa e Shujaiya','Masjid e Dargah Hazrath Shujauddin','Shujauddin Dargah Edi Bazaar'],
    fact:'The white dome marks the shrine of Mir Shujauddin Hussain. His grandson Hazrat Dayam built the adjoining mosque, and a madrasa also operates here.',
    footprintIds:['168155ff-60f5-468a-b716-6dba0894c58d','db23ffec-2bd8-4d15-aa70-f3d8fd74d831'],
  },
  {
    key:'heritage-lane:bibi',id:'bibi-ka-alawa',name:'Bibi Ka Alawa',category:'Dabeerpura · Ashurkhana',
    center:[222.40,439.06],pin:[222.95,436.95],span:7.6,angle:2.4,polar:.79,lift:.37,radius:3.7,
    importance:5,detailSpan:[36,68],labelSpan:85,clearTrees:[220.82,436.40,223.98,441.76],
    aliases:['Alawa e Bibi','Bibi Ka Alam','Bibi ka Alawa Dabirpura','Ashurkhana Bibi Ka Alam','Alawa Bibi'],
    fact:'On Ashura, the tenth day of Muharram, the Bibi Ka Alam procession sets out from this ashurkhana in Dabeerpura.',
    footprintIds:['888bdc2b-ce0f-4dc5-8be3-d5f56189a099'],
  },
  {
    key:'heritage-lane:armenian',id:'armenian-cemetery',name:'Armenian Cemetery',category:'Uppuguda · Historic cemetery',
    center:[261.17,712.10],span:5.9,angle:1.98,polar:.70,lift:.18,radius:3.2,
    importance:4,detailSpan:[29,58],labelSpan:72,clearTrees:[259.84,710.55,262.34,713.87],
    aliases:['Uppuguda Armenian Cemetery','Armenian Cemetery Uppuguda','Armenian Graveyard','Lalitha Bagh Armenian Cemetery'],
    fact:'This walled burial ground near Uppuguda station dates to the seventeenth century. Armenian inscriptions survive on the flat stone slabs.',
    footprintIds:['99ec3495-7733-4711-8c0c-cb1aadd6447d','d4f4fa94-3f06-4f98-838b-d67bd3b9ea81'],
  },
];
