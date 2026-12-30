import type {CitySite} from './city-site-places';

// Named OSM roofprints, with gates and insets checked against the map's road widths.
// The larger sites use the Esri World Imagery aerial as a reference. Colours,
// heights without survey data, balconies and street furniture are illustrative.
// https://fascinatesystems.in/contact.html
// https://www.practo.com/hyderabad/clinic/ssb-hospital-1-bowenpally
// https://housing.com/in/buy/projects/page/271333-pragathi-infinity-by-pragathi-homes-in-jeedimetla
// https://www.squareyards.com/hyderabad-residential-property/tnr-north-city-residences/129475/project
// https://www.squareyards.com/hyderabad-residential-property/sai-sri-homes/136773/project
// https://pmsbowenpally.com/contact-us
export const bowenpallyBlocks={
  north:{id:"tnr-north-city-residences",name:"TNR North City Residences",category:"Suchitra · Apartments",
    center:[122.601,-1092.657],height:3.62,angle:-0.296,span:14.86,ref:"df769649-175b-4987-9e64-234cab1dc19f",
    aliases:["TNR Northcity Apartments"],fact:"The residential wing of North City stands behind the mall. Suchitra Academy Road leads to the apartments from the highway."},
  infinity:{id:"pragathi-infinity",name:"Pragathi Infinity",category:"Suchitra · Apartments",
    center:[149.07,-1090.315],height:1.94,angle:-1.582,span:11.9,ref:"60edd7b5-7d81-490b-b192-194376f7a64a",
    aliases:["Pragathi Homes Infinity"],fact:"Pragathi Homes built this 50-home apartment block on the east side of the highway, opposite North City Mall."},
  vinayaga:{id:"sri-vinayaga-residency-suchitra",name:"Sri Vinayaga Residency",category:"Suchitra · Apartments",
    center:[160.623,-1091.51],height:1.89,angle:1.548,span:11.17,ref:"bb6b5387-dba8-45b1-9da9-44fdc13a10c8",
    aliases:[],fact:"The eastern apartment block in the row stretching from Pragathi Infinity to the lanes behind Ganesh Enclave."},
  vignesh:{id:"sri-vigneshwara-residency-suchitra",name:"Sri Vigneshwara Residency",category:"Suchitra · Apartments",
    center:[155.207,-1091.185],height:1.8,angle:-3.078,span:9.82,ref:"501d604b-922b-474d-bb74-6b73e28affc0",
    aliases:[],fact:"Sri Vigneshwara stands between Pragathi Infinity and Sri Vinayaga Residency near Suchitra Circle."},
  meadows:{id:"jaya-bharathi-meadows",name:"Jaya Bharathi Meadows",category:"Suchitra · Apartments",
    center:[113.029,-1050.897],height:1.9,angle:2.653,span:9.35,ref:"682de518-308e-4a52-8066-c0e58838f2fc",
    aliases:["Jayabharathi Meadows"],fact:"The long residential frontage follows the bend towards the highway south of Sri Ram Garden."},
  iifl:{id:"iifl-suchitra",name:"IIFL, Suchitra",category:"Suchitra · Financial services",
    center:[118.498,-1046.873],height:1.34,angle:1.212,span:4.75,ref:"1de3c36e-4975-4e96-aa73-8ef478dd89d6",
    aliases:["India Infoline Suchitra","IIFL Finance Suchitra"],fact:"The India Infoline address is near Jaya Bharathi Meadows on the approach to Suchitra Junction."},
  deeksha:{id:"deeksha-residency-bowenpally",name:"Deeksha Residency",category:"Swarnadhama Nagar · Apartments",
    center:[163.939,-911.785],height:2.3,angle:0.005,span:5.63,ref:"99117c99-87e8-4e81-b225-c46f6199ef46",
    aliases:[],fact:"The apartment building stands east of the highway in the lanes of Swarnadhama Nagar."},
  fascinate:{id:"ali-complex-bowenpally",name:"Ali Complex",category:"Old Bowenpally · Furniture",
    center:[115.887,-797.292],height:0.65,angle:-3.007,span:4.75,ref:"18f4c7fc-cd59-4e53-8691-60738cfdcbf0",
    aliases:["TechSol Ninety9","Fascinate Systems"],fact:"Fascinate Systems, the modular furniture business of TechSol Ninety9, lists its office at Ali Complex."},
  vs:{id:"vs-residency-hasmathpet",name:"V. S. Residency",category:"Hasmathpet · Apartments",
    center:[225.85,-787.787],height:1.53,angle:1.274,span:5.59,ref:"af1acb28-d999-479d-bd27-ecb99f49151b",
    aliases:[],fact:"The apartment block is on the north side of the lanes leading to Jamia Masjid Hasmatpet."},
  castle:{id:"ss-castle-bowenpally",name:"SS Castle",category:"Bowenpally · Apartments",
    center:[234.95,-709.267],height:1.69,angle:-0.606,span:5.32,ref:"15936b54-056f-4378-8d12-c2a1e3b9a765",
    aliases:[],fact:"This residential block is in Manovikas Nagar, east of the old Bowenpally junction."},
  ssb:{id:"ssb-hospital-bowenpally",name:"SSB Hospital",category:"Bowenpally · Hospital",
    center:[112.775,-674.424],height:1.15,angle:-0.254,span:4.83,ref:"4b0ec041-a67c-4589-9433-174203138159",
    aliases:["SSB Hospital Nuthan Colony"],fact:"SSB Hospital is on Nutan Colony Road, beside St Rita School."},
  darshan:{id:"sai-darshan-bowenpally",name:"Sai Darshan Apartments",category:"New Bowenpally · Apartments",
    center:[114.724,-668.691],height:1.2,angle:1.35,span:7.79,ref:"756768e2-cc70-48f8-ab76-d8649b9c710f",
    aliases:[],fact:"The long apartment block fronts a lane south of SSB Hospital."},
  saisri:{id:"sai-sri-homes-bowenpally",name:"Sai Sri Homes",category:"Bowenpally · Apartments",
    center:[167.453,-664.626],height:1.81,angle:-2.299,span:10.74,ref:"6abff669-8197-4b28-b1b8-cb3013f3de99",
    aliases:[],fact:"This residential complex is just south of Sri Sai Grammar High School in Bowenpally."},
  bhagya:{id:"bhagya-rekha-apartments",name:"Bhagya Rekha Apartments",category:"Bowenpally · Apartments",
    center:[200.695,-652.968],height:1.65,angle:-1.272,span:4.75,ref:"ada09f02-bb7b-42c3-84b3-1f12ebb96f0a",
    aliases:[],fact:"These apartments are at the southern end of the Hanumanji Colony group near Akbar Road."},
  shyam:{id:"shyam-sadan-bowenpally",name:"Shyam Sadan",category:"Bowenpally · Apartments",
    center:[201.636,-658.705],height:1.6,angle:2.694,span:5.93,ref:"75c7b3f4-a3b0-48e2-a306-4dc95592295e",
    aliases:[],fact:"Shyam Sadan shares the north side of the Hanumanji Colony block with Ideal Towers."},
  lakshmi:{id:"lakshmi-apartments-bowenpally",name:"Lakshmi Apartments, Bowenpally",category:"Bowenpally · Apartments",
    center:[199.94,-655.916],height:1.68,angle:2.76,span:4.75,ref:"8b80dad8-9a21-452e-96b5-2849495628a1",
    aliases:[],fact:"The building stands on the corner beside Shyam Sadan in Hanumanji Colony."},
  sree:{id:"ss-residency-bowenpally",name:"SS Residency, Bowenpally",category:"Bowenpally · Apartments",
    center:[201.588,-654.783],height:1.54,angle:2.762,span:4.75,ref:"4e2dcca5-9ef6-4571-b47c-65c8a4888720",
    aliases:[],fact:"SS Residency is the compact residential block in the lane between Lakshmi Apartments and Aasra Aditya."},
  ideal:{id:"ideal-towers-bowenpally",name:"Ideal Towers",category:"Bowenpally · Apartments",
    center:[204.953,-657.216],height:1.78,angle:2.714,span:6.61,ref:"4e630c42-2b98-4d54-a46f-e6ee65609bf1",
    aliases:[],fact:"Ideal Towers occupies the northeast corner of the Hanumanji Colony cluster near Sagar Enclave."},
  aasra:{id:"aasra-aditya-bowenpally",name:"Aasra Aditya",category:"Bowenpally · Apartments",
    center:[203.981,-653.982],height:1.7,angle:2.765,span:4.75,ref:"8bee7328-1e87-4819-be5e-447d110be5d1",
    aliases:[],fact:"The apartment building is across the lane from Ideal Towers on the Hanumanji Colony side of Sagar Enclave."},
  parvathi:{id:"shiva-parvathi-apartments",name:"Shiva Parvathi Apartments",category:"New Bowenpally · Apartments",
    center:[107.561,-657.796],height:1.54,angle:-1.234,span:5.67,ref:"c548d326-31ed-4934-aaa9-88675ce3e3a6",
    aliases:[],fact:"The building follows the bend near Seven Temples Road, west of St Peter High School."},
  union:{id:"union-bank-bowenpally",name:"Union Bank of India, Bowenpally",category:"New Bowenpally · Bank",
    center:[98.285,-644.131],height:1.22,angle:-0.72,span:4.75,ref:"ad08f732-f236-4bf9-a93b-aca84c3d0a49",
    aliases:["Union Bank Bowenpally"],fact:"The Bowenpally branch serves the neighbourhood near the main junction and Krishna Reddy Nagar."},
  pharmacy:{id:"bhavani-medical-bowenpally",name:"Bhavani Medical Shop",category:"New Bowenpally · Pharmacy",
    center:[114.836,-629.454],height:0.94,angle:-1.601,span:4.75,ref:"cff5e9dc-2a7e-433a-a27b-9f0298d89225",
    aliases:[],fact:"The pharmacy is on the local road south of Little Lilly School."},
  nakshatra:{id:"nakshatra-bar-bowenpally",name:"Nakshatra Restaurant and Bar",category:"New Bowenpally · Restaurant",
    center:[110.98,-611.679],height:1.08,angle:-1.989,span:5.1,ref:"c8e1dfc6-18c8-4b78-ab13-788b616c755e",
    aliases:["Nakshatra Bar"],fact:"The restaurant is near the highway on the south side of New Bowenpally."},
} as const;

export type BowenpallyBlock=keyof typeof bowenpallyBlocks;
export type BowenpallyKey=`bowenpally:${BowenpallyBlock|'tennis'}`;

export const bowenpallySites:CitySite[]=(Object.keys(bowenpallyBlocks) as BowenpallyBlock[]).map(k=>{
  const {height,center,ref,aliases,...site}=bowenpallyBlocks[k];
  // This detached strip occupies the service lane between the mall and residences.
  const laneInfill=k==='north'?['7fe142d2-dba0-4d72-abf1-78af4f109214']:[];
  return {...site,key:`bowenpally:${k}` as BowenpallyKey,center:[...center],aliases:[...aliases],
    radius:Math.max(3.7,site.span*.7),lift:height+.135,importance:3,
    labelSpan:site.span<6?38:site.span<11?60:101,detailSpan:[58,104],
    footprintIds:[ref,...laneInfill],footprintHeights:[height,...laneInfill.map(()=>0)]};
});

// The sports grounds and the main school are at separate addresses.
bowenpallySites.push({
  key:'bowenpally:tennis',id:'pallavi-tennis-academy',name:'Pallavi Tennis Academy',
  category:'Bowenpally · Sports grounds',aliases:['Pallavi Model School Playground','Pallavi Tennis Courts'],
  center:[229.16,-659.3],pin:[229.12,-661.84],angle:.3,span:26,lift:.54,radius:13,
  importance:2,labelSpan:100,detailSpan:[78,134],footprintIds:[],
  clearTrees:[224.95,-667.9,233.52,-653.39],
  fact:'The Pallavi sports grounds near Sagar Enclave have several groups of courts. School buses park by the southern entrance.',
});
