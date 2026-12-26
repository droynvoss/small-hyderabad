import { eastParadeSites, type EastParadeKey } from './east-parade-places';
import { panjaguttaSites, type Shop } from './panjagutta-row-places';
import type { CitySite } from './city-site-places';
import data from './ecil-area-footprint-index.json';

type Location=keyof typeof data;
export type EcilAreaKey=`ecil-area:${Location|`ep-${EastParadeKey}`|`pj-${Shop}`}`;
export const ecilAreaFootprintIndex=data as unknown as Record<Location,[id:string,height:number][]>;

const sites={
  ramaCroma:{
    id:'croma-ramanthapur',name:'Croma, Ramanthapur',category:'Pragathi Nagar · Electronics',
    center:[824.575,53.255],span:6.1,angle:2.84,lift:1.17,radius:5,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[823.609,49.52,825.53,56.43],aliases:["chroma","Croma Ramanthpur","Croma Pragathi Nagar Ramanthapur"],
    fact:'The Pragathi Nagar electronics store fronts the service road through Ramanthapur.',
  },
  uppalEnfield:{
    id:'royal-enfield-service-uppal',name:'Royal Enfield Service, Uppal',category:'Uppal · Motorcycle workshop',
    center:[1019.795,137.6],span:7.2,angle:-1.25,lift:0.88,radius:6,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[1017.48,134.97,1021.88,140.257],aliases:["Royal Enfield Service Shop","Royal Enfield Workshop Uppal","Royal Enfield Service Centre Uppal"],
    fact:'The motorcycle workshop sits on a wedge of land between two streets east of the Uppal–Nagole road.',
  },
  uppalTvs:{
    id:'tvs-uppal',name:'TVS, Uppal',category:'Uppal · Motorcycle showroom',
    center:[1003.625,113.66],span:4.4,angle:-2.39,lift:0.95,radius:4,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[1002.141,112.637,1004.87,114.66],aliases:["TVS Motor cycle Dealer","TVS Motors Uppal","TVS Showroom Uppal","Yuvaan TVS Uppal"],
    fact:'The TVS showroom is on the east side of the road heading south from Uppal Metro toward Nagole.',
  },
  uppalHp:{
    id:'hp-petrol-pump-uppal',name:'HP Petrol Pump, Uppal',category:'Uppal Bhagayath · Fuel station',
    center:[998.713,202.26],span:5,angle:-1.72,lift:0.69,radius:4,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[997.02,201.42,1000.49,203.46],aliases:["HP Petrol Pump","Hindustan Petroleum Uppal","HP Nagole Road"],
    fact:'Two drive-through lanes pass beneath the canopy of this Hindustan Petroleum station off the Uppal–Nagole road.',
  },
  ramaDmart:{
    id:'dmart-ramanthapur',name:'DMart, Ramanthapur',category:'Ramanthapur · Supermarket',
    center:[785.535,60.68],span:6.8,angle:-2.37,lift:1.6,radius:6,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[782.93,57.497,787.37,62.76],aliases:["D Mart supar market","D Mart Ramanthapur","Dmart Ramanthpur"],
    fact:'The Ramanthapur store stands between the main road and the residential lanes near Ramanthapur Cheruvu.',
  },
  yapral:{
    id:'ratnadeep-yapral',name:'Ratnadeep, Yapral',category:'Shaili Gardens · Supermarket',
    center:[839.513,-1086.217],span:6.6,angle:2.79,lift:0.91,radius:5,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[838.5,-1090.27,840.538,-1083.64],aliases:["Ratnadeep Super Market","Ratnadeep Supermarket Yapral","Ratnadeep Shaili Gardens"],
    fact:'The supermarket occupies a long corner plot near Shaili Gardens in Yapral.',
  },
  dammaiguda:{
    id:'ushodaya-dammaiguda',name:'Ushodaya Supermarket, Dammaiguda',category:'Dammaiguda · Supermarket',
    center:[1346.565,-1056.54],span:4.9,angle:-2.92,lift:0.91,radius:4,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[1345.78,-1058.969,1347.385,-1054.8],aliases:["Ushodaya Super Market","Ushodaya Dammaiguda","Ushodaya PS Rao Nagar"],
    fact:'The narrow entrance faces the road through Dammaiguda, with a residential lane along the eastern wall.',
  },
  bachpan:{
    id:'bachpan-play-school-balkampet',name:'Bachpan Play School, Balkampet',category:'S. R. Nagar · Preschool',
    center:[-186.11,-418.005],span:4,angle:-2.67,lift:1.39,radius:3,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[-186.8,-419.347,-185.366,-417.22],aliases:["Bachpan","Bachpan Play School SR Nagar","Bachpan Balkampet","Bachpan Sri Ram Nagar"],
    fact:'The S. R. Nagar preschool occupies three upper floors of Darsil Enclave in Sri Ram Nagar.',
  },
  pragathiNexa:{
    id:'nexa-service-pragathi-nagar',name:'NEXA Service, Pragathi Nagar',category:'Kukatpally · Car workshop',
    center:[-730.1,-1119.854],span:6.3,angle:-0.49,lift:0.97,radius:5,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[-731.89,-1121.66,-727.8,-1117.491],aliases:["Nexa Service center","Nexa Service Pragathi Nagar","Adarsha Autoworld Pragathinagar","Maruti Suzuki Service Pragathi Nagar"],
    fact:'The Adarsha Autoworld workshop stands on the corner at Tulasi Nagar Circle in Pragathi Nagar.',
  },
  boduppal:{
    id:'sri-chaitanya-junior-college-boduppal',name:'Sri Chaitanya Junior College, Boduppal',category:'Boduppal · Junior college',
    center:[1300.515,-111.93],span:5.6,angle:1.53,lift:1.79,radius:5,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[1298.66,-113.5,1302.772,-110.207],aliases:["Sri Chaitanya Boy's Residential junior college","Sri Chaitanya Boys Residential College Boduppal","Sri Chaitanya Boduppal"],
    fact:'The boys’ residential junior college stands along a short access lane in West Hanuman Nagar, Boduppal.',
  },
  kothapetTrends:{
    id:'trends-kothapet',name:'Trends, Kothapet',category:'Chaitanyapuri · Fashion',
    center:[792.875,411.01],span:5.4,angle:-0.746,lift:1.82,radius:4,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[790.78,409.18,794.96,413.076],aliases:["Reliance Trends Kothapet","Reliance Trends","Trends Chaitanyapuri"],
    fact:'The clothing store stands on the north side of the Vijayawada highway near Chaitanyapuri Metro.',
  },
  kothapetKfc:{
    id:'kfc-kothapet',name:'KFC, Kothapet',category:'Kothapet · Restaurant',
    center:[803.055,415.505],span:4.7,angle:-0.358,lift:1.31,radius:4,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[801.491,413.66,804.61,417.728],aliases:["Kentucky Fried Chicken Kothapet","KFC Saroornagar","KFC Chaitanyapuri"],
    fact:'This narrow KFC branch faces the service lane on the way from Chaitanyapuri to Kothapet Cross Roads.',
  },
  kothapetSilks:{
    id:'south-india-shopping-mall-kothapet',name:'South India Shopping Mall, Kothapet',category:'Kothapet · Fashion',
    center:[835.723,449.462],span:8.45,angle:-1.405,lift:2.32,radius:6,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[831.817,446.57,839.36,452.35],aliases:["South India Kothapet","South India Shopping Mall","South India Jewellers Kothapet"],
    fact:'The Margadarsi Colony store has a jewellery counter below its large silk and family wear sign.',
  },
  supraja:{
    id:'supraja-hospitals-nagole',name:'Supraja Hospitals',category:'Nagole · Hospital',
    center:[991.165,313.377],span:6,angle:-1.372,lift:1.91,radius:4,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[988.554,312.11,992.97,314.65],aliases:["Supraja Hospital","Supraja Nagole X Roads","Vaishnavi Laxmi Sudha Complex"],
    fact:'The glass-fronted hospital stands in Vaishnavi Laxmi Sudha Complex at Nagole Cross Roads.',
  },
  nakshatra:{
    id:'nakshatra-hospitals-nagole',name:'Nakshatra Hospitals',category:'Alkapuri · Hospital',
    center:[977.81,473.643],span:6.4,angle:1.419,lift:2.33,radius:5,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[976.39,472.17,979.934,475.11],aliases:["Nakshatra Hospital","CH Reddy Complex","Nakshatra Alkapuri X Road"],
    fact:'The blue-glass hospital is on Nagole Main Road opposite Swagath Grand, near Alkapuri Cross Roads.',
  },
  nissan:{
    id:'lakshmi-nissan-nagole',name:'Lakshmi Nissan, Nagole',category:'Nagole · Showroom',
    center:[988.825,345.123],span:8.5,angle:-1.38,lift:1.31,radius:6,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[985.656,342.62,991.28,347.57],aliases:["Nissan Nagole","Nissan Car Showroom","Lakshmi Nissan Workshop"],
    fact:'The Nagole Main Road dealership combines a Nissan showroom and workshop beside the Bharat Petroleum station.',
  },
  klm:{
    id:'klm-fashion-mall-vanasthalipuram',name:'KLM Fashion Mall, Vanasthalipuram',category:'Chintalkunta · Fashion',
    center:[1047.52,712.837],span:6.45,angle:0.16,lift:1.83,radius:5,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[1045.75,711.39,1049.38,714.925],aliases:["KLM LB Nagar","KLM Shopping Mall","Keep Loving More","KLM Chintalkunta"],
    fact:'KLM and Pralavi Gardens are landmarks for intercity bus pickups on the Vijayawada highway.',
  },
  hastinapuram:{
    id:'reliance-digital-hasthinapuram',name:'Reliance Digital, Hasthinapuram',category:'Teachers Colony · Electronics',
    center:[944.93,847.827],span:6.2,angle:2.372,lift:1.51,radius:5,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[943.28,845.908,946.58,849.51],aliases:["Reliance Digital Hastinapuram","Reliance Digital Karmanghat"],
    fact:'The red-fronted electronics showroom is in Teachers Colony along the road from Karmanghat to Hasthinapuram.',
  },
  santosh:{
    id:'dominos-pizza-santosh-nagar',name:'Domino’s Pizza, Santosh Nagar',category:'Santosh Nagar · Restaurant',
    center:[460.76,630.077],span:5.05,angle:2.07,lift:1.23,radius:4,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[459.79,628.99,462.557,631.17],aliases:["Domino's Santosh Nagar","Dominos Pizza Santoshnagar","Dominos MIGH","Dominos"],
    fact:'The MIGH Colony pizza outlet opens onto Santosh Nagar Main Road.',
  },
  moula:{
    id:'dmart-moula-ali',name:'DMart, Moula Ali',category:'Green Hills Colony · Supermarket',
    center:[864.083,-705.487],span:11.9,angle:2.35,lift:1.72,radius:8,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[860.05,-708.85,868.16,-702.99],aliases:["DMart Moula Ali","D Mart Green Hills Colony","DMart Moulali"],
    fact:'The long supermarket building in Green Hills Colony has a recessed entrance beside Moula Ali Road.',
  },
  ouPost:{
    id:'ou-post-office',name:'Osmania University Post Office',category:'OU campus · Post office',
    center:[642.408,-174.059],span:7,angle:0.616,lift:0.83,radius:6,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[639.24,-176.44,645.29,-172.34],aliases:["OU Post Office","Osmania University S.O."],
    fact:'The campus post office sits just north of the Arts College at Osmania University.',
  },
  chennai:{
    id:'chennai-shopping-mall-as-rao-nagar',name:'The Chennai Shopping Mall, A. S. Rao Nagar',category:'Kapra · Fashion',
    center:[976.74,-830.665],span:5.5,angle:2.853,lift:2.05,radius:5,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[975.52,-832.37,977.93,-829.39],aliases:["Chennai Shopping Mall AS Rao Nagar","Anurag Commercial Complex"],
    fact:'The Chennai Shopping Mall sells sarees and family wear in Anurag Commercial Complex on A. S. Rao Nagar Road.',
  },
  mcd:{
    id:'mcdonalds-as-rao-nagar',name:'McDonald’s, A. S. Rao Nagar',category:'Kapra · Restaurant',
    center:[1060.517,-803.798],span:5,angle:-0.322,lift:0.94,radius:4,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[1059.77,-804.88,1061.23,-801.884],aliases:["McDonald's AS Rao Nagar","McDonalds ECIL","McDonald's"],
    fact:'The golden arches face the main road between Sainikpuri and ECIL, beside the filling station.',
  },
  dmart:{
    id:'dmart-kushaiguda',name:'DMart, Kushaiguda',category:'Kushaiguda · Supermarket',
    center:[1189.972,-868.517],span:11,angle:-0.048,lift:1.63,radius:8,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[1186.63,-872.52,1193.46,-864.515],aliases:["D Mart ECIL","DMart Kushaiguda"],
    fact:'This large Avenue Supermarts store stands at the bend in Kushaiguda Road, with service lanes along the sides.',
  },
  bantia:{
    id:'bantia-furnitures-sikh-road',name:'Bantia Furnitures',category:'Secunderabad · Furniture',
    center:[247.77,-525.015],span:8.7,angle:0.161,lift:1.52,radius:7,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[245.22,-527.31,250.12,-522.167],aliases:["Bantia Furniture","Bantia Estates","Bantia Sikh Road","Bantia Furniture Showroom"],
    fact:'The showroom at 207 Sikh Road is part of Bantia Estates in Secunderabad.',
  },
  maruti:{
    id:'maruti-suzuki-arena-uppal',name:'Maruti Suzuki ARENA, Uppal',category:'Uppal · Car showroom',
    center:[1099.915,45.105],span:6.5,angle:2.885,lift:1.36,radius:6,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[1098.87,41.462,1100.95,47.88],aliases:["Jayabheri Automotives","Maruti Suzuki Uppal"],
    fact:'The Uppal ARENA showroom displays Maruti Suzuki cars along the Warangal highway.',
  },
  southIndia:{
    id:'south-india-shopping-mall-uppal',name:'South India Shopping Mall, Uppal',category:'Uppal · Fashion',
    center:[1097.473,43.567],span:6.5,angle:3.267,lift:2.17,radius:5,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[1096.03,41.655,1098.85,44.75],aliases:["South India Uppal","Hanumasai Nagar"],
    fact:'The Uppal branch of South India Shopping Mall sits in Hanumasai Nagar along the Warangal highway.',
  },
  cmr:{
    id:'cmr-shopping-mall-uppal',name:'CMR Shopping Mall, Uppal',category:'Uppal · Fashion',
    center:[1088.105,46.64],span:9.7,angle:2.693,lift:2.21,radius:8,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[1086.05,40.881,1090.26,51.58],aliases:["CMR Uppal","CMR Bus Stand","CMR Jewellers & Shopping Mall"],
    fact:'This branch near the Uppal bus stop opened in 2023 and sells silks and family wear.',
  },
  ratnadeep:{
    id:'ratnadeep-diamond-point',name:'Ratnadeep, Diamond Point',category:'Secunderabad · Supermarket',
    center:[268.16,-639.105],span:5.5,angle:0.256,lift:1.07,radius:4,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[267.42,-640.65,268.9,-636.681],aliases:["Ratnadeep Supermarket Diamond Point","Ratnadeep Sikh Road"],
    fact:'The Diamond Point supermarket occupies a narrow plot with its storefront facing the junction.',
  },
  saiVani:{
    id:'sai-vani-hospital',name:'Sai Vani Hospital',category:'Lower Tank Bund · Hospital',
    center:[196.1,-65.82],span:6.5,angle:2.25,lift:2.05,radius:5,importance:3,detailSpan:[38,84],labelSpan:56,
    clearTrees:[194.45,-68.343,197.75,-63.83],aliases:["Saivani Hospital","Sai Vani Hospitals","Sai Vani Indira Park","Sai Vani Super Specialty Hospital"],
    fact:'The hospital on Ramakrishna Math Road is close to Indira Park and Lower Tank Bund.',
  },
  croma:{
    id:'croma-as-rao-nagar',name:'Croma, A. S. Rao Nagar',category:'Kapra · Electronics',
    center:[945.26,-850.16],span:8,angle:2.48,lift:1.36,radius:4,importance:3,detailSpan:[38,84],labelSpan:55,
    clearTrees:[944.06,-852.34,946.96,-848.88],
    aliases:['Croma AS Rao Nagar','Croma Sainikpuri','Tirupathi Reddy Plaza','Croma Kapra'],
    fact:'The glass-fronted Croma showroom occupies Tirupathi Reddy Plaza on the south side of A. S. Rao Nagar Road.',
  },
  pantaloons:{
    id:'pantaloons-as-rao-nagar',name:'Pantaloons, A. S. Rao Nagar',category:'Kapra · Clothing',
    center:[950.78,-854],span:8,angle:-.63,lift:1.61,radius:4,importance:3,detailSpan:[38,84],labelSpan:55,
    clearTrees:[949.43,-855.11,951.88,-852.44],
    aliases:['Pantaloons AS Rao Nagar','Pantaloons Sainikpuri','Pantaloons ECIL'],
    fact:'The teal Pantaloons storefront stands opposite Trends on the road from Sainikpuri to ECIL Cross Roads.',
  },
  trends:{
    id:'reliance-trends-as-rao-nagar',name:'Reliance Trends, A. S. Rao Nagar',category:'Kapra · Clothing',
    center:[950.04,-848.26],span:8,angle:2.95,lift:1.69,radius:4,importance:3,detailSpan:[38,84],labelSpan:55,
    clearTrees:[948.91,-850.51,951.71,-847.28],
    aliases:['Trends AS Rao Nagar','Reliance Trends ECIL','Trends Sainikpuri','Maruthi Arcade'],
    fact:'The Trends shop in Maruthi Arcade faces the divided main road at Swamik Nagar.',
  },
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
    fact:'Even if you’re skipping the film, the cinema is a handy landmark. Locals know this turn on the road to ECIL as Radhika Junction.',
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
    fact:'The auditorium honours A. S. Rao, ECIL’s founding managing director. The nearby neighbourhood of A. S. Rao Nagar bears his name too.',
  },
  hospital:{
    id:'lifeline-tulasi-hospital-ecil',name:'Lifeline Tulasi Hospital',category:'Kushaiguda · Hospital',center:[1124.94,-777.03],
    pin:[1122.49,-778.32],span:25,angle:-1.48,lift:2.9,radius:9,importance:3,detailSpan:[62,130],
    clearTrees:[1121.6,-780.4,1130.0,-774.8],
    aliases:['Tulasi Hospitals ECIL','Life Line Tulasi Hospital','Lifeline Tulasi Multispeciality Hospital','Tulasi Hospital Kushaiguda'],
    fact:'The multispeciality hospital stands in the Electronic Complex near ECIL Cross Roads. Its white and blue façade carries a pink Lifeline Tulasi sign.',
  },
} satisfies Record<Exclude<Location,'corridor'>,Omit<CitySite,'key'|'footprintIds'|'footprintHeights'>>;

export const ecilAreaSites:CitySite[]=[...eastParadeSites,...panjaguttaSites,...Object.entries(sites).map(([name,site]):CitySite=>{
  const location=name as Location;
  const parts=ecilAreaFootprintIndex[location];
  return {...site,key:`ecil-area:${location}`,footprintIds:parts.map(([id])=>id),footprintHeights:parts.map(([,height])=>height)};
})];

export const ecilStreets:CitySite={
  key:'ecil-area:corridor',id:'sainikpuri-ecil-street-context',name:'Sainikpuri–ECIL Road',category:'Street',
  center:[1067,-792],span:145,angle:.58,lift:.7,radius:73,importance:1,detailSpan:[52,135],fact:'',
  footprintIds:ecilAreaFootprintIndex.corridor.map(([id])=>id),footprintHeights:ecilAreaFootprintIndex.corridor.map(([,h])=>h),
};
