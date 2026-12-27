import { retiredNewLandmarkFootprints } from './new-landmark-places';
import type { CitySite } from './city-site-places';
import footprints from './city-life-footprints.json';

export type CityLifeKey=`city-life:${string}`;
export const cityLifeFootprints:Record<string,(string|number)[][]>=footprints;

// Street infill and its ownership index must cede the same footprints to detailed models.
export const replacedStreetFootprints=new Set([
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
    aliases:['Abids Book Market','Sunday Books','Cherma’s Abids']},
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
