import type { CitySite } from './city-site-places';
import index from './estate-footprints.json';

export type EstateKey='estate:nac'|'estate:niper'|'estate:manage'|'estate:gopan'|'estate:hatim';

// Each shared approach belongs to one model, including at intermediate zooms.
export const estateAdditions={
  nslOne:'nsl',pocharam:'infosys',jntuh:'jntu','requested-landmark:waverock':'wave',
  'nanakramguda:bsrOne':'bsr1','nanakramguda:bsrTwo':'bsr2',
} as const;

export function estateParts(key:keyof typeof index){
  const rows=index[key] as [string,number][];
  return {footprintIds:rows.map(([id])=>id),footprintHeights:rows.map(([,h])=>h)};
}

export const estateSites:CitySite[]=[
  {
    key:'estate:nac',id:'national-academy-of-construction',name:'National Academy of Construction',
    category:'Madhapur · Training campus',center:[-925.9,-725.1],pin:[-930.4,-724.15],
    clearTrees:[-935.5,-737.8,-916.1,-716],span:40,angle:-.87,lift:1.96,radius:21,detailSpan:[66,128],importance:4,labelSpan:132,
    aliases:['NAC Hyderabad','NAC Grounds','NAC HITEX'],
    fact:'The academy trains people in construction trades at its campus beside the HITEX exhibition grounds.',
    ...estateParts('nac'),
  },
  {
    key:'estate:niper',id:'niper-hyderabad',name:'NIPER Hyderabad',category:'Balanagar · Research institute',
    center:[-270.4,-734.1],pin:[-270.2,-738.25],clearTrees:[-278,-743.2,-263.2,-725],span:35,angle:-.23,lift:1.62,radius:20,
    detailSpan:[66,128],importance:4,labelSpan:154,aliases:['National Institute of Pharmaceutical Education and Research','NIPER Balanagar'],
    fact:'The National Institute of Pharmaceutical Education and Research occupies a courtyard building off Balanagar Main Road.',
    ...estateParts('niper'),
  },
  {
    key:'estate:manage',id:'manage-rajendranagar',name:'MANAGE, Rajendranagar',category:'Rajendranagar · Training campus',
    center:[-559.9,1066.9],pin:[-561.9,1076.05],clearTrees:[-570,1051,-548,1078],span:52,angle:2.89,lift:1.58,radius:26,
    detailSpan:[80,150],importance:4,labelSpan:160,aliases:['National Institute of Agricultural Extension Management','MANAGE Hyderabad'],
    fact:'The National Institute of Agricultural Extension Management shares the agricultural university grounds. Its hostel blocks stand north of the teaching courtyards and the open-air amphitheatre.',
    ...estateParts('manage'),
  },
  {
    key:'estate:gopan',id:'gopanpally-lake',name:'Gopanpally Lake',category:'Gopanpally · Lake',
    center:[-1710.1,-507.8],pin:[-1711.36,-510.84],span:65,angle:.28,polar:.78,lift:.22,radius:33,
    detailSpan:[98,174],importance:4,labelSpan:155,footprintIds:[],
    fact:'The lake sits below Honer Aquantis and Bricks Skywoods.',aliases:['Gopanapally Lake','Chinna Pedda Cheruvu'],
  },
  {
    key:'estate:hatim',id:'shah-hatim-talab',name:'Shah Hatim Talab',category:'Shaikpet · Lake',
    center:[-549.7,126.8],pin:[-550.14,124.59],span:88,angle:.33,polar:.78,lift:.21,radius:47,
    detailSpan:[116,182],importance:4,labelSpan:170,footprintIds:[],aliases:['Shah Hatim Lake','Shah Hatim Talaab'],
    fact:'The lake narrows between the residential streets of Shaikpet and the golf course near Naya Qila.',
  },
];
