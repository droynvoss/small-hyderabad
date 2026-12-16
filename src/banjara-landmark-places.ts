import type { CitySite } from './city-site-places';
import footprintIndex from './banjara-landmark-footprint-index.json';

type Landmark = keyof typeof footprintIndex;
export type BanjaraLandmarkKey = `banjara-landmark:${Landmark}`;
export type BanjaraLandmarkSite = Omit<CitySite,'key'> & { key: BanjaraLandmarkKey };

export const banjaraFootprintIndex = footprintIndex as unknown as Record<Landmark,[id:string,height:number][]>;

const sites = {
  market:{
    id:'gudimalkapur-flower-market',name:'Gudimalkapur Flower Market',category:'Gudimalkapur · Wholesale flower market',
    center:[-326.5,220.05],pin:[-326.3,219.55],span:20,angle:.14,lift:.50,radius:10,importance:3,
    clearTrees:[-333.70,213.5,-317.2,225.48],
    fact:'Flower traders unload before dawn at Gudimalkapur. Marigolds, jasmine and roses are sold loose and as garlands for Hyderabad’s temples, weddings and festivals.',
    aliases:['Gudi Malkapur Flower Market','Gudimalkapur Phool Mandi','Mehdipatnam Flower Market'],
  },
  hotel:{
    id:'the-golkonda-hotel-masab-tank',name:'The Golkonda Hotel',category:'Masab Tank · Hotel',
    center:[-120.3,6.35],span:15,angle:.66,lift:2.27,radius:8,importance:4,
    fact:'You can try dishes from Hyderabad’s royal kitchens at Jewel of Nizam, tucked inside this Masab Tank hotel.',
    aliases:['Golconda Hotel','Golkonda Hotel Hyderabad','Jewel of Nizam','Jewel of Nizam Masab Tank'],
  },
  jvr:{
    id:'jalagam-vengal-rao-park',name:'Jalagam Vengal Rao Park',category:'Banjara Hills · Public park',
    center:[-179.18,-200.54],pin:[-174.35,-191.71],span:33,angle:.70,lift:.65,radius:17,importance:4,
    fact:'A natural dip in the rocks became the heart of this park. The lake sits below the bustle of Road No. 1.',
    aliases:['JVR Park','Vengal Rao Park','Jalagam Vengala Rao Park'],
  },
  temple:{
    id:'shri-jagannath-temple-banjara-hills',name:'Shri Jagannath Temple',category:'Banjara Hills · Hindu temple',
    center:[-412.55,-112.35],pin:[-414.74,-110.94],span:14,angle:-.82,lift:2.9,radius:7,importance:4,
    fact:'The Kalinga Cultural Trust brought a piece of Odisha to Banjara Hills, modelling this temple on Jagannath Temple in Puri.',
    aliases:['Jagannath Temple Hyderabad','Kalinga Cultural Trust Temple','Puri Jagannath Temple Banjara Hills'],
  },
  lotus:{
    id:'lotus-pond',name:'Lotus Pond',category:'MLA Colony · Lake and park',
    center:[-476.06,-99.23],pin:[-465.84,-100.13],span:30,angle:-.68,lift:.55,radius:16,importance:3,
    fact:'Look between the lotus beds for waterbirds as you circle this little lake in MLA Colony.',
    aliases:['Lotus Pond Park','Lotus Pond MLA Colony','Lotus Pond Banjara Hills'],
  },
  basava:{
    id:'basavatarakam-cancer-hospital',name:'Basavatarakam Indo American Cancer Hospital',category:'Banjara Hills · Cancer hospital',
    center:[-370.19,-136.42],pin:[-365.8,-132.99],span:23,angle:.77,lift:2.95,radius:12,importance:4,
    fact:'The nonprofit cancer centre opened in 2000. It is named for Nandamuri Basavatarakam and provides oncology care, research and specialist training.',
    aliases:['Basavatarakam Hospital','Indo American Cancer Hospital','BIACH','Basavatarakam Banjara Hills'],
  },
  muffakham:{
    id:'muffakham-jah-college',name:'Muffakham Jah College of Engineering and Technology',category:'Banjara Hills · Engineering college',
    center:[-232,-259.35],pin:[-234.76,-258.69],span:24,angle:-.67,lift:2.23,radius:12,importance:3,
    fact:'Founded in 1980, the engineering college shares the Road No. 3 campus operated by the Sultan-ul-Uloom Education Society.',
    aliases:['MJCET','Muffakham Jah College','Sultan-ul-Uloom Campus','Sultan Ul Uloom'],
  },
  gallery:{
    id:'kalakriti-art-gallery',name:'Kalakriti Art Gallery',category:'Banjara Hills · Art gallery',
    center:[-193.77,-170.49],span:11,angle:.67,lift:1.17,radius:3.4,importance:2,labelSpan:66,
    fact:'Rekha and Prshant Lahoti started Kalakriti in 2002. You can stop for coffee at the gallery’s own ArtCafe.',
    aliases:['Kalakriti Art Complex','Kalakriti India','Kalakriti ArtCafe','The Gallery Cafe'],
  },
  studios:{
    id:'annapurna-studios',name:'Annapurna Studios',category:'Banjara Hills · Film studio',
    center:[-438.71,-261.72],pin:[-431.3,-256.5],span:28,angle:.62,lift:1.65,radius:15,importance:4,
    fact:'Actor Akkineni Nageswara Rao started the studio in 1976. Today film students learn on the same lot where movies are made.',
    aliases:['Annapoorna Studios','ANR Sound and Vision','Annapurna College of Film and Media'],
  },
  care:{
    id:'care-hospitals-banjara-hills',name:'CARE Hospitals, Banjara Hills',category:'Banjara Hills · Hospital',
    center:[-155.02,-83.35],span:15,angle:-.76,lift:3.87,radius:5.5,importance:3,
    fact:'CARE began in Hyderabad in 1997 with 20 cardiologists and 100 beds.',
    aliases:['CARE Banjara Hills','Care Hospital Road No 1','CARE Hospitals Banjara'],
  },
  virinchi:{
    id:'virinchi-hospitals-banjara-hills',name:'Virinchi Hospitals',category:'Banjara Hills · Hospital',
    center:[-144.6,-33.79],span:16,angle:-.80,lift:4.33,radius:6,importance:3,
    fact:'The multispecialty hospital stands on Virinchi Circle on Road No. 1. Its sandstone-coloured front is marked by classical columns and a triangular pediment.',
    aliases:['Virinchi Hospital','Virinchi Circle','Virinchi Banjara Hills'],
  },
  police:{
    id:'banjara-hills-police-station',name:'Banjara Hills Police Station',category:'Banjara Hills · Police station',
    center:[-302.67,-191.44],pin:[-303.20,-190.72],span:12,angle:-.53,lift:1.24,radius:4.4,importance:2,labelSpan:92,
    fact:'The local station on Green Mosque Lane serves Banjara Hills and surrounding neighbourhoods under Hyderabad Police’s Jubilee Hills Zone.',
    aliases:['Banjara Hills PS','Green Mosque Lane Police Station'],
  },
} satisfies Record<Landmark,Omit<CitySite,'key'|'footprintIds'>>;

export const banjaraLandmarks:BanjaraLandmarkSite[] = (Object.keys(sites) as Landmark[]).map(name => ({
  ...sites[name],
  key:`banjara-landmark:${name}`,
  footprintIds:banjaraFootprintIndex[name].map(([id])=>id),
  footprintHeights:banjaraFootprintIndex[name].map(([,height])=>height),
}));
