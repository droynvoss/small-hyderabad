import hpsCampus from './hps-campus-index.json';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import civicIndex from './civic-and-school-index.json';
import savedIndex from './saved-place-index.json';
import { sarathPlot } from './tech-precinct-places';

type CivicKey=keyof typeof civicIndex;
type SavedKey=keyof typeof savedIndex;
export type SurveyedLandmarkKey=`civic:${CivicKey}`|`saved:${SavedKey}`;

type SurveyEntry={center:MapPoint;pin:MapPoint;buildings:[string,number][]};
type PlaceDetails={
  id:string;name:string;category:string;fact:string;aliases?:string[];
  span:number;angle:number;polar?:number;lift:number;radius:number;importance?:number;
  detailSpan?:CitySite['detailSpan'];labelSpan?:number;clearTrees?:CitySite['clearTrees'];
};
const civic={
  imh:{id:'state-mental-health-centre-erragadda',name:'State Mental Health Centre',category:'Erragadda · Hospital',
    fact:'The Institute of Mental Health occupies a wooded campus between the Mumbai Highway and AG Colony Road in Erragadda.',
    aliases:['Institute of Mental Health','IMH Erragadda','Government Hospital for Mental Care','Erragadda Mental Hospital'],
    span:44,angle:1.13,lift:1.56,radius:30,importance:4,detailSpan:[108,205],clearTrees:[-340,-511,-302,-491]},
  unani:{id:'nriumsd-erragadda',name:'National Research Institute of Unani Medicine for Skin Disorders',category:'Erragadda · Research hospital',
    fact:'The Unani research institute on AG Colony Road combines outpatient and inpatient care with research into skin disorders.',
    aliases:['NRIUMSD','NRIUM-SD','Central Research Institute of Unani Medicine','CRIUM','Unani Hospital Erragadda'],
    span:26,angle:2.9,lift:1.96,radius:16,importance:4,detailSpan:[92,175],clearTrees:[-325,-481,-303,-470]},
  tims:{id:'dr-mcr-tims-sanathnagar',name:'Dr MCR Telangana Institute of Medical Sciences (TIMS)',category:'Sanathnagar · Hospital',
    fact:'Opened in 2026 opposite ESIC Hospital, this public hospital has separate outpatient, emergency and inpatient blocks and accommodation for patients’ families.',
    aliases:['TIMS Sanath Nagar','TIMS Sanathnagar','Dr Marri Chenna Reddy Hospital','MCR TIMS'],span:32,angle:1.24,lift:4.85,radius:23,
    importance:4,detailSpan:[100,190],clearTrees:[-307,-464,-279,-437]},
  hps:{id:'hyderabad-public-school-begumpet',name:'The Hyderabad Public School, Begumpet',category:'Begumpet · School',
    fact:'Founded in 1923 as Jagirdars’ College, the campus includes Vincent Esch’s Shaheen building and the Jagirdars’ Block boarding house.',
    aliases:['HPS Begumpet','Jagirdars College','Shaheen Building','Hyderabad Public School'],span:46,angle:.32,lift:3.9,radius:27,importance:4,detailSpan:[107,205]},
  saints:{id:'all-saints-gunfoundry',name:'All Saints’ High School',category:'Gunfoundry · School',
    fact:'Founded in 1855, the school occupies a Gunfoundry campus beside St. Joseph’s Cathedral.',
    aliases:['All Saints High School Gunfoundry','All Saints Abids'],span:27,angle:2.85,lift:2.1,radius:16,detailSpan:[61,124]},
  anns:{id:'st-anns-high-school-secunderabad',name:'St. Ann’s High School, Secunderabad',category:'S.D. Road · School',
    fact:'The Sisters of St. Ann established the Secunderabad school in 1871. This is the S.D. Road campus near Sangeet Circle.',
    aliases:['St Anns Secunderabad','Saint Ann Sangeet','St Ann SD Road'],span:27,angle:.41,lift:1.7,radius:17,detailSpan:[60,121]},
  assembly:{id:'telangana-legislative-assembly',name:'Telangana Legislative Assembly',category:'Public Gardens · Legislature',
    fact:'Originally Hyderabad’s Town Hall, the Indo-Saracenic building now houses the Telangana Legislative Assembly.',
    aliases:['Telangana Assembly','Hyderabad Town Hall','Telangana Legislature'],span:25,angle:2.18,lift:3.66,radius:16,importance:4,
    detailSpan:[107,212],clearTrees:[27.9,31.8,37.4,40.3]},
  jubilee:{id:'jubilee-hall-hyderabad',name:'Jubilee Hall',category:'Public Gardens · Legislature',
    fact:'Mir Osman Ali Khan commissioned this ceremonial hall in 1913. It now houses the Telangana Legislative Council.',
    aliases:['Telangana Legislative Council','Jubilee Hall Public Gardens'],span:21,angle:2.82,lift:2.35,radius:8,importance:3,detailSpan:[70,139]},
  birla:{id:'birla-planetarium-science-centre',name:'B.M. Birla Planetarium and Science Centre',category:'Naubat Pahad · Science museum',
    fact:'The planetarium opened in 1985. Its hilltop campus also houses a science museum and a Dinosaurium with a mounted Kotasaurus.',
    aliases:['Birla Planetarium','Birla Science Centre','GP Birla Centre','Birla Dinosaurium'],span:28,angle:.53,lift:3.05,radius:16,importance:3,detailSpan:[81,174]},
  taramati:{id:'taramati-baradari',name:'Taramati Baradari',category:'Ibrahim Bagh · Heritage pavilion',
    fact:'Twelve open arches surround the upper pavilion of this Qutb Shahi garden monument, linked to the court musician Taramati.',
    aliases:['Taramati','Taramati Baradari Resort','Ibrahim Bagh Baradari'],span:33,angle:.37,lift:2.8,radius:20,importance:3,detailSpan:[88,165]},
  botanical:{id:'hyderabad-botanical-garden',name:'Kotla Vijayabhaskara Reddy Botanical Garden',category:'Kothaguda · Botanical garden',
    fact:'The Kothaguda garden preserves sections devoted to different plant collections. Look for the Bamboo House among the paths and ponds.',
    aliases:['Botanical Gardens','Sri Kotla Vijayabhaskara Reddy Botanical Garden','Kothaguda Botanical Garden','KVBR Botanical Garden'],span:114,angle:.54,lift:.4,radius:78,importance:3,detailSpan:[137,244],labelSpan:332},
  deer:{id:'mahavir-harina-vanasthali',name:'Mahavir Harina Vanasthali National Park',category:'Vanasthalipuram · National park',
    fact:'The former Nizam hunting grounds became a national park in 1975. A guided safari passes through dry woodland and grassland that shelter blackbuck and spotted deer.',
    aliases:['Vanasthali','Deer Park Vanasthalipuram','Mahavir Harina Vanasthali Deer Park','Vanasthali National Park'],span:103,angle:.16,lift:1,radius:91,importance:3,detailSpan:[128,230],labelSpan:322,
    clearTrees:[1258.28,765.75,1263.03,771.71]},
  ameenpur:{id:'ameenpur-lake',name:'Ameenpur Lake',category:'Ameenpur · Wetland',
    fact:'Ameenpur became India’s first urban Biodiversity Heritage Site in 2016. Its shallow edges and rocky banks draw resident and migratory waterbirds.',
    aliases:['Aminpur Lake','Ameenpur Biodiversity Heritage Site','Pedda Cheruvu Ameenpur'],span:188,angle:.42,lift:.25,radius:109,importance:3,detailSpan:[207,320],labelSpan:475},
  miralam:{id:'mir-alam-tank',name:'Mir Alam Tank and Arch Bund',category:'Bahadurpura · Historic reservoir',
    fact:'Completed in 1806, the tank once supplied Hyderabad with drinking water. The 21 granite arches curve out toward the water and meet at buttresses on the zoo bank.',
    aliases:['Mir Alam Tank','Mir Alam Lake','Mir Alam Dam','Mir Alam Bund','Mir Alam Sagar'],span:106,angle:.68,lift:1.25,radius:178,importance:3,detailSpan:[186,286],labelSpan:348},
  kvBegumpet:{id:'kv-afs-begumpet',name:'Kendriya Vidyalaya AFS Begumpet',category:'New Bowenpally · School',
    fact:'Established in 1982, the school is on Balanagar Road in New Bowenpally. Its old-airport campus has a blue entrance arch.',
    aliases:['KV Begumpet','KV AFS Begumpet','PM SHRI KV AFS Begumpet','Kendriya Vidyalaya Begumpet'],span:22,angle:-.64,lift:1.19,radius:16,importance:2,detailSpan:[64,117]},
  kvBowenpally:{id:'kv-bowenpally',name:'Kendriya Vidyalaya Bowenpally',category:'Pension Lane · School',
    fact:'This is the Kendriya Vidyalaya on Pension Lane in Bowenpally, a separate campus from KV AFS Begumpet.',
    aliases:['KV Bowenpally','PM SHRI KV Bowenpally'],span:26,angle:.23,lift:1.42,radius:15,importance:2,detailSpan:[64,117]},
  kvPicket:{id:'kv-picket',name:'Kendriya Vidyalaya Picket',category:'Secunderabad · School',
    fact:'In 1964, Kendriya Vidyalaya Sangathan took over the Air Force school in Picket. The main campus is opposite Secunderabad Club.',
    aliases:['KV Picket','Kendriya Vidyalaya Picket Secunderabad','PM SHRI KV Picket'],span:29,angle:1.12,lift:1.69,radius:16,importance:2,detailSpan:[65,121]},
} satisfies Record<CivicKey,PlaceDetails>;

type SavedDetails=[id:string,name:string,neighbourhood:string,category:string,fact:string];
const saved={
  sarath:['sarath-city-capital-mall','Sarath City Capital Mall','Kondapur','Mall','The Whitefields mall includes AMB Cinemas, a seven-screen multiplex, and food courts on multiple levels.'],
  golmorich:['golmorich-kondapur','Golmorich (Takeaway)','Kondapur','Takeaway','A biryani takeaway in Sri Ram Nagar, Block C.'],
  lastHouse:['lasthouse-by-the-lake','LastHouse: By The Lake','Madhapur','Café','This Durgam Cheruvu café serves Karnataka robusta and has shaded terraces overlooking the water.'],
  gopal:['gopal-idly-point','Gopal Idly Point','Afzal Gunj','Breakfast','The Malakunta Road breakfast stop serves idly and other tiffin near the Musi.'],
  milk:['chattu-ram-yadav-milk-shop','Chattu Ram Yadav Milk Shop','Chudi Bazaar','Milk shop','The milk and breakfast shop is in Gowsala Nagar, west of Begum Bazaar.'],
  mazuri:['mazuri-cafe-restaurant','Mazuri Cafe & Restaurant','Banjara Hills','Irani café','A retro Irani café on Road No. 4 in Resham Bagh, serving chai and bun maska, Hyderabadi breakfasts like keema poori, and Osmania biscuits.'],
  aqeeq:['cafe-555-aqeeq','Café 555 Aqeeq Restaurant','HITEC City','Restaurant','This is the Café 555 branch in Mindspace.'],
  mama:['mama-mia-italia-sainikpuri','Mama Mia Italia','Sainikpuri','Restaurant','The pizza restaurant is on Hi-Tension Road in the Saibaba Officers’ Colony area.'],
  haiku:['haiku-banjara-hills','HAIKU, The Asian Kitchen','Banjara Hills','Restaurant','This pan-Asian restaurant occupies the upper floor above Good Earth on Road No. 12.'],
  mekong:['mekong-avasa','Mekong','Madhapur','Restaurant','Mekong is the pan-Asian restaurant inside the Avasa hotel in HUDA Techno Enclave.'],
  uday:['uday-cafe-abids','Uday Café','Abids','Café','Hanumanth Rao opened Uday Café in 1963. The little blue-fronted restaurant in Abids serves North Indian and Chinese dishes.'],
  kohler:['kohler-showroom-abids','Kohler Showroom, Abids','Abids','Showroom','A glass-fronted bath fittings showroom beside Uday Café on Hanuman Tekdi Road.'],
  roys:['roys-pizzeria-karkhana','Roy’s Pizzeria','Karkhana','Pizzeria','This pizzeria is on Road No. 1 in Sri Ram Enclave, behind Navjeevan Hospital.'],
  ice:['ice-spice-yousuf-tekri','Ice & Spice','Toli Chowki','Restaurant','Look for this Middle Eastern restaurant in the Yousuf Tekri food court.'],
  sama:['sama-indian-kitchen','sa.ma – The Indian Kitchen','Film Nagar','Restaurant','The Film Nagar restaurant is in MLA Colony.'],
  alWadi:['al-wadi-yemeni-restaurant','Al Wadi Yemeni Restaurant','Toli Chowki','Restaurant','The Yemeni restaurant serves mandi in Paramount Hills.'],
  moya:['moyaaah-banjara-hills','MOYAAAH!','Banjara Hills','Restaurant','This burger restaurant occupies the first floor of Delta Seacon Block A on Road No. 11.'],
  paasa:['paasa-local-former-site','Paasa Local Restaurant (former site)','Madhapur','Former restaurant','The saved restaurant was in Silicon Valley, Madhapur. Google Maps lists it as permanently closed.'],
  southIndiaMall:['south-india-shopping-mall-gachibowli','South India Shopping Mall, Gachibowli','Lumbini Avenue','Shopping centre','The Gachibowli shopping centre stands on HITEC City Main Road by Lumbini Avenue.'],
  korea:['streets-of-korea-dlf','Streets Of Korea','Gachibowli','Restaurant','The Korean restaurant is on DLF Road by TCS Synergy Park.'],
  league:['the-league-financial-district','The League','Financial District','Sports club','The League combines sport and dining on ISB Road.'],
  haveli:['judges-colony-haveli','Haveli, Judges Colony','New Malakpet','Heritage site','A small historic building pinned in Judges Colony. The saved listing calls it Haveli.'],
  raymond:['raymonds-tomb','Raymond’s Tomb','Malakpet','Heritage site','The obelisk commemorates Michel Joachim Marie Raymond, a French officer who served the second Nizam.'],
  mehboob:['mehboob-mansion','Mehboob Mansion','Malakpet','Heritage ruin','The sixth Nizam’s former palace stands in the Sri Krupa Market area. It was built near the Malakpet racecourse.'],
} satisfies Record<SavedKey,SavedDetails>;

const savedViews:Partial<Record<SavedKey,[span:number,angle:number,lift:number,radius:number]>>={
  sarath:[45,.98,3.45,20],lastHouse:[13,-1.31,.68,6],mekong:[24,.90,4.32,7],moya:[18,.65,1.83,6],
  uday:[8,.16,.50,2],kohler:[8,.25,.88,2],
  mazuri:[13,2.29,.91,5],southIndiaMall:[23,.93,2.72,8],league:[27,.53,1.22,15],
  haveli:[13,.47,1.46,4],raymond:[19,.65,1.53,7],mehboob:[17,.52,1.57,7],
};
function landmark(key:SurveyedLandmarkKey,survey:SurveyEntry,details:PlaceDetails):CitySite {
  return {key,...details,center:survey.center,pin:survey.pin,
    footprintIds:survey.buildings.map(([id])=>id),footprintHeights:survey.buildings.map(([,height])=>height)};
}
const hpsFootprints=hpsCampus.buildings as [id:string,height:number][];
export const retiredHpsFootprints=hpsCampus.retired;
export const civicAndSchoolSites=(Object.keys(civic) as CivicKey[]).map(key=>{
  const site=landmark(`civic:${key}`,civicIndex[key] as SurveyEntry,civic[key]);
  if(key!=='hps')return site;
  return {...site,center:[-87.2,-452.9] as MapPoint,pin:[-80.0,-430.2] as MapPoint,span:102,radius:73,lift:.55,
    footprintIds:[...site.footprintIds,...hpsFootprints.map(([id])=>id)],
    footprintHeights:[...site.footprintHeights!,...hpsFootprints.map(([,height])=>height)]};
});
export const savedPlaceSites=(Object.keys(saved) as SavedKey[]).map(key=>{
  const [id,name,neighbourhood,category,fact]=saved[key];
  const [span,angle,lift,radius]=savedViews[key]??[14,.60,1.30,5];
  const major=key==='sarath'||key==='southIndiaMall';
  const heritage=key==='raymond'||key==='mehboob';
  const site=landmark(`saved:${key}`,savedIndex[key] as SurveyEntry,{
    id,name,category:`${neighbourhood} · ${category}`,fact,span,angle,lift,radius,
    importance:major?3:heritage?2:1,
    labelSpan:major?260:heritage?113:72,
    detailSpan:major?[99,185]:heritage?[56,108]:[43,81],
    ...(key==='lastHouse'&&{aliases:['Last House Coffee','Last House by the Lake']}),
    ...(key==='mazuri'&&{polar:.72,aliases:['Mazuri Cafe','Mazuri Café','Mazuri Nashta Chai Bakery']}),
    ...(key==='sarath'&&{aliases:['Sarat City Capital Mall','AMB Cinemas','Sarath City Mall']}),
    ...(key==='southIndiaMall'&&{aliases:['South India Shopping Mall Gachibowli','South India Shopping Mall Lumbini Avenue']}),
    ...(key==='mehboob'&&{aliases:['Mahbub Mansion','Mahboob Mansion']}),
    ...(key==='korea'&&{aliases:['Streets of Korea DLF']}),
  });
  if(key==='league')return {...site,center:[-1355.8,-120.5] as MapPoint,pin:[-1353.44,-120.5] as MapPoint,
    clearTrees:[-1362,-132,-1349,-110] as [number,number,number,number],
    footprintIds:['abd5d5f0-4e5a-4321-bee4-10abd572f13c'],footprintHeights:[.898]};
  if(key==='sarath')return {...site,...sarathPlot,footprintHeights:[4.45]};
  return site;
});
