import type { CitySite } from './city-site-places';
import plan from './mg-west-plan.json';

export type MgWestKey = `mg-west:${string}`;

// Public pins are separate from the rest of the street wall. An unsigned
// neighbour still owns its footprint, but never appears in the directory.
const listings:Record<string,[string,string,string,string[]?]>={
  'sri-narsing-ramgopalpet':['Sri Narsing Bhelpuri & Juice Centre','MG Road · Chaat',
    'A stop for bhel puri and juice on the Ramgopalpet side of MG Road.', ['Sri Narsing Bhel Puri']],
  'mannys-palace':['Hotel Manny’s Palace','Ramgopalpet · Hotel',
    'Behind the old police station, the hotel looks out onto a side street off MG Road.', ['Manny’s Palace Secunderabad']],
  'global-garment-machinery':['Global Garment Machinery','Ramgopalpet · Sewing machines',
    'A supplier of industrial sewing equipment in the garment trading lanes.'],
  'nice-juice-ramgopalpet':['Nice Juice Centre','MG Road · Juice bar',
    'A juice counter on the MG Road frontage near the old police station.', ['Nice Juice Center Secunderabad']],
  'azam-hotel-ranigunj':['Azam Hotel and Restaurant','Ranigunj · Restaurant',
    'The red fascia and pavement counters face the MG Road traffic between Ranigunj and the old police station.', ['Azam Hotel MG Road']],
  'noor-traders-ramgopalpet':['Noor Traders, Ramgopalpet','Ramgopalpet · Trade',
    'A trading outlet in the lanes just behind MG Road.'],
  'vipul-wire-mesh':['Vipul Wire Mesh & Screens','Ramgopalpet · Hardware',
    'A wire cloth and screening supplier in the hardware quarter west of MG Road.'],
  'sri-chaitanya-nallagutta':['Sri Chaitanya School, Nallagutta','Ramgopalpet · School',
    'The James Street branch is in the lanes off MG Road, near the old Ramgopalpet police station.', ['Sri Chaitanya School James Street']],
  'on-time-apparels':['On Time Apparels','Nallagutta · Clothing',
    'A garment business on the Nallagutta side of the shopping district.'],
  'sv-saree-house':['SV Saree House','Nallagutta · Textiles',
    'A wholesale and retail saree shop in Ramgopalpet, near the Kalika temple.', ['S V Saree House']],
  'sv-fabrics-nallagutta':['SV Fabrics','Nallagutta · Textiles',
    'A fabric supplier in the trading lanes around SV Saree House.', ['S V Fabrics Private Limited']],
  'kalika-ramgopalpet':['Kalika Temple, Ramgopalpet','Nallagutta · Temple',
    'A neighbourhood temple near the textile shops west of MG Road.'],
  'tiwaris-dc':['Tiwari’s DC','Nallagutta · Shopping',
    'A local shop a short walk south of the saree merchants.'],
  'bilal-ramgopalpet':['Masjid-e-Bilaal, Ramgopalpet','Nallagutta · Mosque',
    'A neighbourhood mosque in the lanes between the textile shops and James Street.', ['Masjid e Bilal Ramgopalpet']],
  'julamma-nallagutta':['Julamma Temple','Nallagutta · Temple',
    'A small shrine at the lane junction in Nallagutta.'],
};

// Approach obliquely along the lane where the building across the street
// would hide the entrance. These bearings don't rotate the facade itself.
const entranceViews:Record<string,number>={
  'mannys-palace':-.52,'global-garment-machinery':-.91,
  'noor-traders-ramgopalpet':-1.37,'vipul-wire-mesh':2.06,
  'sri-chaitanya-nallagutta':-2.27,'on-time-apparels':-2.77,
  'sv-saree-house':2.69,'sv-fabrics-nallagutta':-2.95,
  'kalika-ramgopalpet':.52,'julamma-nallagutta':.9,
  'bilal-ramgopalpet':2.98,'tiwaris-dc':.57,
};

export const mgWestSites:CitySite[]=plan.map(({slug,center:[x,z],p,ids,angle,h,style}):CitySite=>{
  const [name,category,fact,aliases]=listings[slug]??['','Street frontage',''];
  const crown=style==='mandir'||style==='masjid' ? .6 : style==='hotel'||style==='school' ? .36 : .1;
  const radius=Math.max(...p.map(([u,v])=>Math.hypot(u-x,v-z)))+.6;
  return {
    id:slug,key:`mg-west:${slug}`,name,category,fact,aliases,angle:entranceViews[slug]??angle,center:[x,z],radius,
    lift:h+crown,
    span:Math.max(4.9,radius*1.85),importance:name?2:0,
    labelSpan:name?38:0,detailSpan:[44,84],footprintIds:ids,footprintHeights:ids.map(()=>h),
  };
});
