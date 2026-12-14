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
    center:[-120.3,6.35],span:15,angle:.88,lift:3.45,radius:5,importance:3,
    fact:'The Masab Tank hotel houses Jewel of Nizam, which serves Hyderabadi royal cuisine. Its red roof sign sits above a curved glass bay overlooking the hotel entrance.',
    aliases:['Golconda Hotel','Golkonda Hotel Hyderabad','Jewel of Nizam','Jewel of Nizam Masab Tank'],
  },
  jvr:{
    id:'jalagam-vengal-rao-park',name:'Jalagam Vengal Rao Park',category:'Banjara Hills · Public park',
    center:[-179.18,-200.54],pin:[-174.35,-191.71],span:33,angle:.70,lift:.65,radius:17,importance:4,
    fact:'The park on Road No. 1 opened in 2003 on rocky ground around a natural depression. The lake and its looping paths sit below the surrounding streets.',
    aliases:['JVR Park','Vengal Rao Park','Jalagam Vengala Rao Park'],
  },
  temple:{
    id:'shri-jagannath-temple-banjara-hills',name:'Shri Jagannath Temple',category:'Banjara Hills · Hindu temple',
    center:[-412.55,-112.35],pin:[-414.74,-110.94],span:14,angle:-.82,lift:2.9,radius:7,importance:4,
    fact:'Built by the Kalinga Cultural Trust, the temple takes its cue from Puri’s Jagannath temple. Its red sandstone sanctuary rises to a roughly 21-metre shikhara.',
    aliases:['Jagannath Temple Hyderabad','Kalinga Cultural Trust Temple','Puri Jagannath Temple Banjara Hills'],
  },
  lotus:{
    id:'lotus-pond',name:'Lotus Pond',category:'MLA Colony · Lake and park',
    center:[-476.06,-99.23],pin:[-465.84,-100.13],span:30,angle:-.68,lift:.55,radius:16,importance:3,
    fact:'A walking path circles this small lake in MLA Colony near Banjara Hills Road No. 12. Lotus beds and shaded banks make it a spot for watching waterbirds.',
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
    fact:'Rekha and Prshant Lahoti founded Kalakriti in 2002. Its Road No. 4 art complex hosts exhibitions of modern and contemporary South Asian art and houses the ArtCafe.',
    aliases:['Kalakriti Art Complex','Kalakriti India','Kalakriti ArtCafe','The Gallery Cafe'],
  },
  studios:{
    id:'annapurna-studios',name:'Annapurna Studios',category:'Banjara Hills · Film studio',
    center:[-438.71,-261.72],pin:[-431.3,-256.5],span:28,angle:.62,lift:1.65,radius:15,importance:4,
    fact:'Akkineni Nageswara Rao founded Annapurna Studios in 1976. Its Road No. 2 lot houses sound stages, the ANR Sound & Vision post-production facility and Annapurna’s film school.',
    aliases:['Annapoorna Studios','ANR Sound and Vision','Annapurna College of Film and Media'],
  },
  care:{
    id:'care-hospitals-banjara-hills',name:'CARE Hospitals, Banjara Hills',category:'Banjara Hills · Hospital',
    center:[-155.02,-83.35],span:15,angle:-.76,lift:3.87,radius:5.5,importance:3,
    fact:'CARE’s Road No. 1 flagship provides cardiac care, transplants and other specialist services. The 2025 renovation added a perforated white façade with architectural lighting.',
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
