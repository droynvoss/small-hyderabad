import { retiredNewLandmarkFootprints } from './new-landmark-places';
import type { CitySite } from './city-site-places';
import footprints from './city-life-footprints.json';

export type CityLifeKey=`city-life:${string}`;
export const cityLifeFootprints:Record<string,(string|number)[][]>=footprints;

// Street infill and its ownership index must cede the same footprints to detailed models.
export const commissionAnnex='d959ff1d-6612-4115-b70a-87595d4253f4';
export const replacedStreetFootprints=new Set([
  commissionAnnex,
  '4c6cc564-b680-4d6c-8ad1-f9dfc912d8e1','c41464f0-5e7c-440f-92be-5690316fe5e0', // Pista House, Shah Ali Banda and Nizampet
  ...retiredNewLandmarkFootprints,
  ...Object.values(footprints).flatMap(rows=>rows.map(([id])=>String(id))),
  // Dedicated landmarks that also replace buildings in earlier street surveys.
  'aa209a5b-4595-4bc4-a76c-711a9984ab14', // st-anns-high-school-secunderabad
  '65121a3c-ffe3-4f6e-87ac-c0c3fe528b6a', // keyes-high-school
  '75cbbde7-0b8c-4d9e-97f9-4c7bb8354591', // ranjit-residency
  'a0d2546e-1fff-44cb-8fc1-157e91e58b83', // ncl-pearl
  'f746a1b6-e903-491b-8935-412e0954e3c1', // railway-officers-rest-house
  'c4a2b914-8df6-42ca-9df5-632fe024d0a3', // sardar-mahal
  'ea5b3351-2633-4c8a-b42b-280297d8c9fb', // sardar-mahal
  '6f9c350c-1d05-4ed3-b6a6-7b6ce41ab738', // sardar-mahal
  '45ddb5da-bf76-43d4-b954-c6f8301fdcbf', // mir-alam-mandi
  'b1a6594b-c722-4b71-b057-1d9a400f0434', // sultan-bazaar-market
  '19ac37f1-ecbf-4a96-99a9-68fe17c85621', // sultan-bazaar-market
  '2ca09b37-1655-45be-acba-eb6bdc11ccec', // sultan-bazaar-market
  '2ae4b66b-86c6-4b28-98e2-dfd8fa8e98c2', // ramkote-bike-market
  '402f332f-7173-439a-9532-5e5cf5bb51cc', // sultan-bazaar-market
  '68acb467-a76b-4cc9-9200-578627436e2c', // ramkote-bike-market
  '30a18986-f2ba-42c6-b5dd-1c132ce40100', // jagdish-market
  '5e6f4263-c72e-432e-a52f-1b99cef8a27c', // jagdish-market
  '8618c462-cac8-4c0b-bee9-68d1c24fecff', // ISKCON Secunderabad
]);

type Listing=Omit<CitySite,'key'|'footprintIds'|'detailSpan'|'importance'>;
const places:Listing[]=[
  {id:'amrutha-castle',name:'Amrutha Castle',category:'Saifabad · Hotel',
    center:[40.67,-26.6],radius:6,span:14,angle:3.01,lift:2.83,labelSpan:110,
    fact:'The castle below Birla Mandir is actually a hotel. There’s even a swimming pool up on the roof.',
    aliases:['Hotel Amrutha Castle','Amruta Castle']},
  {id:'taramandal-complex',name:'Taramandal Complex',category:'Saifabad · Offices',
    center:[32.97,-20.94],radius:8,span:16,angle:-1.98,lift:3.24,labelSpan:94,
    fact:'The long office block follows the bend in the road at the western foot of Kala Pahad.',aliases:['Tara Mandal Complex']},
  {id:'vidyaranya-high-school',name:'Vidyaranya High School',category:'Saifabad · School',
    center:[53.48,-20.38],radius:8,span:16,angle:-2.59,lift:1.42,labelSpan:105,
    fact:'At Vidyaranya, students go to school without uniforms and spend their early years without formal exams.',aliases:['Vidyaranya School']},
  {id:'aranya-bhavan',name:'Aranya Bhavan',category:'Saifabad · Forest offices',
    center:[30.09,-4.15],radius:6,span:14,angle:-1.18,lift:2.41,labelSpan:89,
    fact:'Two wings of the forest office building enclose a pair of open courts along the road below Kala Pahad.',aliases:['Aranya Bhawan']},
  {id:'pattabhi-bhavan',name:'Pattabhi Bhavan',category:'Saifabad · Bank offices',
    center:[30.7,-10.39],radius:6,span:15,angle:-1.12,lift:2.52,labelSpan:89,
    fact:'Ask a longtime resident for the old Andhra Bank headquarters and they may point you to what’s now a Union Bank office.',aliases:['Andhra Bank Headquarters','Union Bank Pattabhi Bhavan']},
  {id:'anmol-continental',name:'Anmol Continental',category:'Saifabad · Hotel',
    center:[55.94,-27.67],radius:5,span:13,angle:2.91,lift:2.19,labelSpan:80,
    fact:'The hotel faces Secretariat Road at the foot of the hill, near the turn for Vidyaranya High School.',aliases:['Hotel Anmol Continental']},
  {id:'pathergatti',name:'Pathergatti',category:'Old City · Shopping street',
    center:[112.46,429.3],pin:[111.69,426],radius:18,span:18,angle:.52,lift:.64,labelSpan:142,
    fact:'Stone arcades shade the shopfronts on the approach to the Char Kaman. Look down the street towards Machli Kaman.',
    aliases:['Pathar Gatti','Pathergatti Stone Arcades','Pathergatti Road']},
  {id:'nampally-smart-parking',name:'Nampally Smart Parking Complex',category:'Nampally · Automated parking',
    center:[52.16,170.23],radius:6,span:13,angle:2.28,lift:2.1,labelSpan:116,
    fact:'Drivers can leave the parking to a machine here. A turntable lines up the car and a lift takes it to its bay.',
    aliases:['Multi Level Parking Nampally','Novum Parking','HMRL Automated Parking']},
  {id:'abids-sunday-book-bazaar',name:'Abids Sunday Book Bazaar',category:'Abids · Street market',
    center:[119.97,134.51],pin:[119.95,137.65],radius:19,span:3.4,angle:-1.23,lift:.26,labelSpan:135,
    fact:'Booksellers spread secondhand books on tarpaulins and folding tables along Abids Road. More stalls appear on Sundays.',
    aliases:['Abids Book Market','Sunday Books']},
  {id:'cafe-555-masab-tank',name:'Café 555 – Aqeeq Restaurant',category:'Masab Tank · Restaurant',
    center:[-136.5,14.37],pin:[-136.22,12.95],radius:7,span:13,angle:2.55,lift:.68,labelSpan:96,
    fact:'At Café 555, you can order a bowl of haleem topped with Chicken 65 and a boiled egg.',
    aliases:['Cafe 555 Masab Tank','Aqeeq Restaurant Masab Tank','Maheshwari Complex']},
  {id:'hotel-br-classic',name:'Hotel BR Classic',category:'Masab Tank · Hotel',
    center:[-124.15,11.28],radius:5,span:13,angle:.65,lift:1.1,labelSpan:89,
    fact:'Blue glass wraps around the corner of the hotel on Masab Tank Road, just south of The Golkonda Hotel.',
    aliases:['BR Classic Masab Tank','B R Classic']},
  {id:'government-polytechnic-masab-tank',name:'Government Polytechnic, Masab Tank',category:'Masab Tank · College',
    center:[-112.87,19.15],pin:[-115.84,16.18],radius:19,span:31,angle:-2.53,lift:.82,labelSpan:164,
    fact:'A diagonal academic block encloses two open courtyards. Workshop sheds line the far edge of the campus.',
    aliases:['Government Polytechnic College Masab Tank','GPT Masab Tank','Govt Polytechnic Hyderabad']},
  {id:'saifabad-mint-museum',name:'Saifabad Mint Museum',category:'Mint Compound · Museum',
    center:[20.64,-53.26],pin:[23.34,-51.42],radius:27,span:21,angle:1.07,lift:.75,labelSpan:146,
    fact:'This mint once made stamps and banknotes as well as coins. The museum also has a photo album of old Hyderabad.',
    aliases:['Coin Museum','Hyderabad Mint','Saifabad Mint and Coin Museum']},
  {id:'gymkhana-grounds',name:'Gymkhana Grounds',category:'Secunderabad · Cricket ground',
    center:[264.81,-444.75],pin:[264.9,-451.95],clearTrees:[241,-451,274,-435],radius:30,span:32,angle:.31,lift:.4,labelSpan:183,
    fact:'The cricket ground, practice wickets and nets sit west of General Choudhuri Road, across from Parade Grounds.',
    aliases:['Gymkhana Cricket Stadium','HCA Gymkhana']},
  {id:'karachi-bakery-mj-market',name:'Karachi Bakery',category:'Moazzam Jahi Market · Bakery',
    center:[104.8,240.23],radius:7,span:13,angle:1.9,lift:.52,labelSpan:90,
    fact:'The colourful fruit biscuits are a Hyderabad favourite. The bakery’s story goes back to 1953.',
    aliases:['Karachi Bakery Jam Bagh','Karachi Bakery MJ Market']},
  {id:'chacha-nehru-park',name:'Chacha Nehru Park',category:'Masab Tank · Park',
    center:[-157.5,40.22],radius:20,span:35,angle:.53,lift:.23,labelSpan:171,
    fact:'Shaded paths weave through the gardens at Masab Tank and follow the curve of the pond.',
    aliases:['Chacha Nehru Park Masab Tank']},
  {id:'nacharam-pedda-cheruvu',name:'Nacharam Pedda Cheruvu',category:'Nacharam · Lake',
    center:[888.58,-317.16],pin:[890,-316],radius:27,span:48,angle:-.51,lift:0,labelSpan:240,
    fact:'The embankment follows the irregular shoreline between Nacharam’s homes and industrial neighbourhood. The map shows the lake during restoration.',
    aliases:['Nacharam Cheruvu','Pedda Cheruvu Nacharam']},
];

export const cityLifeSites:CitySite[]=places.map(p=>({
  ...p,key:`city-life:${p.id}`,footprintIds:[],importance:4,
  detailSpan:p.id==='abids-sunday-book-bazaar'?[105,181]:p.radius>18?[83,157]:[49,105],
}));

// One owner per physical block. Shops sharing a structure only add pins.
const southBlocks:CitySite[]=[
  {id:'karimabad-housing-society',key:'city-life:karimabad',name:'Karimabad Co-operative Housing Society',
   center:[94.78,156.31],pin:[97.56,156.33],category:'Abids · Residential complex',angle:1.31,span:17,lift:1.14,
   importance:3,labelSpan:86,detailSpan:[79,154],radius:12,clearTrees:[90,151,100,167.7],
   fact:'A lettered gateway on Chirag Ali Lane leads to a shared parking court between rows of balconied apartments.',
   aliases:['Karimabad Cooperative Society','Karimabad Colony','Chirag Ali Lane'],
   footprintIds:[
    '98f1b2b2-df7a-4585-98ff-1532ccd86f7c',
    'a94ce335-88d9-40a5-9026-e1498fce3648',
    '71437796-1b73-4b4d-8524-4ac2d3f9a0cf',
    '1e380c67-180e-4322-b8e8-0cbe3d4531e8',
    '38bb9801-8d5d-4ed2-aa76-aa0e6d689ccb',
    '8fe51c18-b677-498f-8eff-06561d911e1d',
    '8954b7e3-c605-461a-a80a-28229d4ed66b',
    'e65d1a83-a4fc-4636-b672-e0c7724c826f',
    'b596327c-392f-4242-a082-73476e4370c8',
    '498f725b-3a5d-438f-a556-44d335f5641f',
    'cb4062f2-c6d0-4d7f-bea9-935f52dae279',
    'b790cb07-d35d-48cb-8994-50c264f9b0ac',
    'b7b28556-213c-4f5d-89ca-35d90860d96c'
   ]},
  {id:'hollywood-footwear-abids',key:'city-life:hollywood',name:'Hollywood Footwear',
   center:[121.65,165.22],category:'Abids · Footwear',angle:-1.46,span:6.5,lift:1.29,importance:3,labelSpan:46,
   detailSpan:[68,132],radius:6,clearTrees:[121,163.6,126.9,168.38],
   fact:'The long underlined Hollywood sign faces Abids Road, beside the passage to the shops at Tilak Road.',
   aliases:['Hollywood Shoes','Hollywood Footwear Abids'],footprintIds:['7a176b85-ed48-4b0d-a072-3339b5f15219']},
  {id:'orient-estate-abids',key:'city-life:orient-estate',name:'Orient Estate Shopping Plaza',
   center:[118.67,167.28],category:'Abids · Shopping arcade',angle:1.63,span:6.6,lift:.94,importance:3,labelSpan:54,
   detailSpan:[68,132],radius:8,clearTrees:[112.14,164.59,119,170],
   fact:'Luggage shops flank a covered drive into the plaza opposite Kamal Watch on Abids Road.',
   aliases:['Orient Estate Abids','Orient Shopping Plaza'],footprintIds:[
    '63118e40-e3de-4a12-975c-95858b40150a',
    '0b933e06-efed-47a8-a3c2-1a0770bbdcdf',
    'a6c0dc2b-5242-49ec-8e6b-206c83538ff9'
   ]},
];
cityLifeSites.push(...southBlocks);

const abidsShops:[string,string,string,number,number,number,string,string[]][]=[
  ['chermas','Cherma’s','Department store',119.89,127.22,1.1,
    'The ivory and gold screens face Abids Road, with the name in English, Telugu and Urdu.',['Chermas Abids','Cherma’s Abids']],
  ['vineeth-jewellers','Vineeth Jewellers','Jewellery',120.34,124.47,1.35,
    'Look for the gold lettering below the tall cream piers north of Cherma’s.',[]],
  ['sanali-mall','Sanali Mall','Shopping arcade',117.78,132.51,1.36,
    'A curved glass bay marks the entrance to the shopping arcade opposite St. George’s.', ['Sanali Shopping Mall','Kusum Abids','Heritage Collection Abids']],
  ['nazakat','Nazakat','Clothing',117.86,133.45,.91,
    'The gold screen beside Nisa marks the shop just south of the Sanali Mall entrance.',[]],
  ['swiss-castle','Swiss Castle','Bakery',117.91,135.57,.86,
    'This small bakery faces the book stalls, just off the corner of the Bata block.', ['Swiss Castle Bakery Abids']],
  ['bata','Bata, Abids Road','Footwear',117.03,137.04,1.26,
    'The red script on the ribbed fascia faces St. George’s Grammar School.', ['Bata Abids','Bata Chirag Ali Lane']],
  ['allen-solly','Allen Solly, Abids','Clothing',117.03,138.03,.86,
    'The shop shares a frontage with Van Heusen and Bata below the bank.',[]],
  ['van-heusen','Van Heusen, Abids','Clothing',117.03,138.71,.85,
    'Look for the dark display window at the southern end of the Bata block.',[]],
  ['barbeque-nation','Barbeque Nation, Abids','Restaurant',117.29,140.79,1.62,
    'The restaurant occupies the third floor of City Plaza, above the split stair on Abids Road.', ['City Plaza Abids','Barbecue Nation Abids','BBQ Nation Abids']],
  ['kakaji-wedding-mall','Kakaji Wedding Mall','Wedding wear',117.38,141.96,1.09,
    'A deep red portal with gold letters frames the entrance beside City Plaza.', ['Kakaji Abids']],
];

// The signs and doors belong to the bazaar mesh. A shop selection requests
// that same mesh, including the adjoining shops, even after a long flight.
const tenants:[number,string,string,string,number,number,number,number,string,string[]][]=[
  [0,'karimabad-jamatkhana','Ismaili Jamatkhana','Prayer hall',94.11,164.52,1.69,1.19,
   'The white prayer hall sits behind an iron gate and a planted forecourt on Chirag Ali Lane.',['Shia Imami Ismaili Jamat Khana','Ismaili Prayer Hall']],
  [0,'alfa-bakery-abids','Alfa Bakery & General Store','Bakery',99.49,155.57,.74,1.4,
   'A neighbourhood bakery beside the entrance to Karimabad, across from the market lanes.',['Alpha Bakery Abids']],
  [0,'shahnawaz-fruits-abids','Shahnawaz Fruits','Fruit shop',98.48,161.65,.72,1.25,
   'A green awning shades the fruit crates beside Gujarat House on Chirag Ali Lane.',['Shahnawaz Fruit Shop']],
  [1,'kamal-watch-abids','Kamal Watch Co., Abids','Watches',121.61,167.29,1.28,-1.73,
   'The large clock monogram above the sales and service counter looks out across Abids Road.',['KWC Abids','Kamal Watch Company Abids']],
  [2,'uco-bank-abids','UCO Bank, Abids Circle','Bank',113.94,165.04,1.06,3.01,
   'The branch is upstairs on the Mubarak Bazaar Lane side of the block.',['UCO Bank Mubarak Bazaar']],
  [2,'ocean-luggage-abids','Ocean Luggage Mall','Luggage',118.75,168.2,.85,1.35,
   'Suitcases line the south side of the drive into Orient Estate.',['VIP luggage Abids']],
  [2,'samsonite-abids','Samsonite, Abids','Luggage',118.78,166.67,.73,1.87,
   'The black shopfront stands on the north side of the entrance to Orient Estate.',['Samsonite Orient Estate']],
];
export const southTenants:CitySite[]=tenants.map(([block,id,name,kind,x,z,lift,angle,fact,aliases])=>{
  const host=southBlocks[block];
  return {id,key:host.key,artworkSiteId:host.id,name,category:'Abids · '+kind,center:[x,z],angle,
    span:block===0&&lift>1?10:5.4,radius:1.2,lift,importance:2,labelSpan:lift>1.5?49:18,footprintIds:[],fact,aliases};
});

export const abidsShopSites:CitySite[]=[];
for(const [slug,name,kind,x,z,lift,fact,aliases] of abidsShops){
  abidsShopSites.push({
    id:slug+'-abids',key:'city-life:abids-sunday-book-bazaar',artworkSiteId:'abids-sunday-book-bazaar',
    name,category:'Abids · '+kind,center:[x,z],angle:x>119?-1.38:slug==='van-heusen'?2.02:1.45,span:5.3,radius:1.2,
    lift,importance:2,labelSpan:slug==='sanali-mall'||slug==='chermas'?35:17,
    footprintIds:[],fact,aliases,
  });
}
