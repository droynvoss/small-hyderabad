import type { CitySite } from './city-site-places';
import type { Building } from './region';
import type { MapPoint } from './transit-data';
import index from './venue-index.json';
import { prismMall } from './venue-survey.json';

type VenueName=keyof typeof index;
export type VenueKey=`venue:${VenueName}`|'venue:hitexGrounds';
type VenueInfo={
  id:string;name:string;category:string;fact:string;aliases?:string[];
  span:number;angle:number;polar?:number;lift:number;radius:number;importance?:number;
  detailSpan?:CitySite['detailSpan'];labelSpan?:number;clearTrees?:CitySite['clearTrees'];
};
type Survey={center:MapPoint;pin:MapPoint;buildings:[string,number][]};

const venues={
  hitex:{id:'hitex-exhibition-centre',name:'HITEX Exhibition Centre',category:'Izzathnagar · Exhibition centre',
    fact:'Four exhibition halls surround the outdoor arena and entrance plaza. The Van Gogh decorations recall the show held here from 29 March to 5 May 2024.',
    aliases:['HITEX','HITEX Exhibition Center','Hyderabad International Trade Expositions','HITEX fairgrounds'],span:52,angle:.78,polar:.84,lift:1.9,radius:34,importance:4,
    detailSpan:[117,227],labelSpan:301,clearTrees:[-973.8,-746.9,-937.1,-718.0]},
  vanGogh:{id:'hitex-van-gogh-2024',name:'The Real Van Gogh Immersive Experience',category:'HITEX · 2024 recreation',
    fact:'The Silly Fellows brought large-scale projections of Van Gogh’s paintings to HITEX in 2024. This cutaway recreates the projection room, gallery and souvenir counter from the temporary exhibition.',
    aliases:['Van Gogh Experience','Van Gogh Hyderabad','Van Gogh HITEX','Starry Night HITEX'],span:12.8,angle:2.20,polar:.63,lift:1.7,radius:8,
    importance:3,detailSpan:[75,140],labelSpan:107},
  hicc:{id:'hyderabad-international-convention-centre',name:'Hyderabad International Convention Centre',category:'Kondapur · Convention centre',
    fact:'HICC’s 6,480 m² pillar-free main hall can be divided into six halls. The foyer opens onto the shared arrival court, and a covered connection leads to Novotel.',
    aliases:['HICC','Hyderabad International Convention Center','HICC Novotel'],span:31,angle:-1.64,polar:.85,lift:2.06,radius:11,
    importance:4,detailSpan:[95,195],labelSpan:222,clearTrees:[-976.65,-764.07,-959.25,-748.15]},
  novotel:{id:'novotel-hyderabad-convention-centre',name:'Novotel Hyderabad Convention Centre',category:'Kondapur · Hotel',
    fact:'The 288-room hotel is connected to HICC. Its outdoor pool sits between the Novotel Gardens and the event lawns above the lake.',
    aliases:['Novotel HICC','Novotel HITEC City','Novotel Kondapur','Novotel Hyderabad Convention Center'],span:23,angle:-.82,polar:.81,lift:2.75,radius:10,
    importance:3,detailSpan:[95,195],labelSpan:190,clearTrees:[-992.6,-758.18,-974.8,-746.35]},
  sisterHitex:{id:'7-sisters-hitex',name:'7 Sisters, HITEX Road',category:'HITEC City · Northeast Indian and Asian restaurant',
    fact:'The 6A HITEX Road branch serves dishes such as jhol momos and thukpa. A blue lattice veranda and mountain-shaped sign mark the entrance on the service road.',
    aliases:['7 Sisters HITEC City','7 Sisters Hitech City','7 Sisters Hitex','Seven Sisters Madhapur','7 Sisters Kondapur'],span:14,angle:1.02,polar:.77,lift:1.53,radius:6,importance:2,labelSpan:104},
  sisterRoad4:{id:'7-sisters-banjara-road-4',name:'7 Sisters, Banjara Hills Road No. 4',category:'Resham Bagh · Asian restaurant',
    fact:'The Road No. 4 outlet in Resham Bagh sits close to Mazuri. It is the Banjara Hills branch near the Road No. 7 bend.',
    aliases:['7 Sisters Road 4','Seven Sisters Banjara Hills Road 4','7 Sisters Resham Bagh'],span:12,angle:2.86,polar:.88,lift:2.07,radius:5,labelSpan:102},
  sisterRoad12:{id:'7-sisters-banjara-road-12',name:'7 Sisters, Banjara Hills Road No. 12',category:'Banjara Hills · Asian restaurant',
    fact:'The Road No. 12 restaurant occupies the fourth floor of BS Spaces, above two ground-floor shops and a bank.',
    aliases:['7 Sisters Road 12','Seven Sisters Road 12','BS Spaces','BS Spaces Banjara Hills'],span:15,angle:2.65,polar:.83,lift:1.78,radius:6,labelSpan:110},
  sisterJubilee:{id:'7-sisters-jubilee-hills',name:'7 Sisters, Jubilee Hills',category:'Road No. 36 · Asian restaurant',
    fact:'The fourth-floor branch is at 1259/A on Road No. 36 beside Jubilee Hills Check Post metro station.',
    aliases:['Seven Sisters Jubilee Hills','7 Sisters Road 36','7 Sisters Jubilee Check Post'],span:16,angle:1.35,polar:.72,lift:1.95,radius:5},
  sisterKompally:{id:'7-sisters-kompally',name:'7 Sisters, Kompally',category:'Suchitra · Asian restaurant',
    fact:'This branch occupies the third floor of Fortune Towers on Suchitra Road.',
    aliases:['Seven Sisters Kompally','7 Sisters Suchitra','7 Sisters Fortune Towers'],span:18,angle:1.27,polar:.82,lift:1.80,radius:7},
  cupSainikpuri:{id:'coffee-cup-sainikpuri',name:'The Coffee Cup, Sainikpuri',category:'Sainikpuri · Café',
    fact:'The original Sainikpuri café sits on the first floor at E89, behind the Bharat Petroleum station. The shaded veranda overlooks a garden, and the dining room has books and art.',
    aliases:['Coffee Cup E89','The Coffee Cup ECIL','Coffee Cup Sainikpuri','Coffee Cup A S Rao Nagar'],span:14,angle:-2.38,polar:.71,lift:1.12,radius:6,importance:2,labelSpan:107,
    clearTrees:[922.2,-871.3,925.65,-867.55]},
  // Retain the existing public URL for previously shared links to this building.
  clubEmporio:{id:'coffee-cup-secunderabad',name:'Club Emporio Mall',category:'West Marredpally · Shopping mall',
    fact:'Across from Secunderabad Club, you can watch a cake being made at Karachi Bakery or stop for coffee at The Coffee Cup.',
    aliases:['Club Emporio','Club Emporio Karkhana','The Coffee Cup Secunderabad','Coffee Cup Club Road','The Coffee Cup West Marredpally',
      'Karachi Bakery Karkhana','SNITCH Vikrampuri','Labonel Club Emporio','Kora Shoe Makers','Mend Club Emporio'],
    span:18,angle:-.54,polar:.78,lift:1.56,radius:8,importance:3,labelSpan:112},
  cupKompally:{id:'coffee-cup-kompally',name:'The Coffee Cup, Kompally',category:'Kompally · Café',
    fact:'The Kompally café sits by Cineplanet and Sim and Sam’s, with a timber entrance and a planted outdoor seating area.',
    aliases:['Coffee Cup Near Cineplanet','Coffee Cup Kompally'],span:14,angle:-2.80,polar:.73,lift:.92,radius:5},
  prismMall:{id:'prism-mall-gachibowli',name:'Prism Mall',category:'Gachibowli · Shopping centre',
    fact:'SEP Architects designed Prism Mall with a grey façade and patterned glazing on Gachibowli–Miyapur Road.',
    aliases:['Prism Mall Gachibowli','Prism Shopping Mall'],span:28,angle:1.46,polar:.81,lift:2.90,radius:9,
    importance:3,detailSpan:[76,139],labelSpan:155},
  premiaMall:{id:'premia-mall-irrum-manzil',name:'Next Premia Mall',category:'Irrum Manzil · Shopping centre',
    fact:'The L&T Next Galleria shopping centre is beside Irrum Manzil metro station.',
    aliases:['Premia Mall','Next Galleria Mall Irrum Manzil','L&T Mall Irrum Manzil'],span:31,angle:1.54,polar:.85,lift:3.2,radius:11,
    importance:3,detailSpan:[76,139],labelSpan:160},
  churrolto:{id:'churrolto-sainikpuri',name:'Churrolto, Sainikpuri',category:'Sainikpuri · Café and bakery',
    fact:'A red-framed brick arch marks the Churrolto café at C19/1 in Sainikpuri.',
    aliases:['Churrolto Sainikpuri','Churrolto C19/1','Churrolto Secunderabad'],span:5.6,angle:-1.96,polar:.99,lift:.85,radius:3.5,labelSpan:91,
    clearTrees:[898.43,-939.31,901.03,-936.95]},
  nayaab:{id:'hotel-nayaab',name:'Hotel Nayaab',category:'Nayapul · Restaurant',
    fact:'Hotel Nayaab has served Hyderabadi breakfast near the Nayapul bridge since 1986. Its Nassir Complex entrance sits a short walk from Hotel Shadab.',
    aliases:['Hotel Nayab','Nayab Hotel','Nayaab Nayapul','Nayaab Charminar','Nayab near Shadab'],
    span:9,angle:-2.02,polar:.77,lift:.53,radius:3.5,labelSpan:103},
  shahGhouse:{id:'shah-ghouse-gachibowli',name:'Shah Ghouse, Gachibowli',category:'Biodiversity Junction · Restaurant',
    fact:'The Gachibowli branch serves biryani and other Hyderabadi dishes at Villa 8 across from Biodiversity Park.',
    aliases:['Shah Ghouse Hotel & Restaurant Gachibowli','Shah Ghouse Biodiversity Junction','Shah Ghouse Villa 8'],
    span:12,angle:2.50,polar:.78,lift:.88,radius:4.8,labelSpan:104},
} satisfies Record<VenueName,VenueInfo>;

export const venueSites:CitySite[]=(Object.keys(venues) as VenueName[]).map(name=>{
  const {center,pin,buildings}=index[name] as Survey;
  return {
    key:`venue:${name}`,center,pin,detailSpan:[44,91],labelSpan:76,...venues[name],
    footprintIds:buildings.map(([id])=>id),footprintHeights:buildings.map(([,height])=>height),
  };
});

export const hitexGrounds:CitySite={
  key:'venue:hitexGrounds',id:'hitex-hicc-campus-grounds',name:'HITEX and HICC grounds',category:'',
  center:[-975.3,-752.15],span:42,angle:0,lift:0,radius:27,importance:3,
  detailSpan:[95,195],fact:'',footprintIds:['3c32e3be-ad75-4f32-ae5a-d302e97f54e5'],footprintHeights:[.44],
};

// The commercial block postdates the building layer. Use the same outline at both detail levels.
const prism=prismMall.parts[0];
export const venueMassing:{tilePoint:MapPoint;building:Building}[]=[{
  tilePoint:index.prismMall.center as MapPoint,
  building:{id:index.prismMall.buildings[0][0] as string,n:'Prism Mall',
    p:prism.p as MapPoint[],h:prism.h,levels:5,facadeMaterial:'glass',
    facadeColor:'#8c9995',roofColor:'#c5c1af'},
}];

// This source polygon describes the fairgrounds boundary, alongside the individual hall footprints.
export const supersededVenueFootprints=['5e10dd2c-83ec-4bbf-8fa4-9081cc82a88c'];
