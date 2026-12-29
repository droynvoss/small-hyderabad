import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';

// Centre of the host parcel, bearing of its glazed face, width, depth,
// setback inside that parcel, total height and replacement footprint.
type Plot=[number,number,number,number,number,number,number,string];
export const shops={
  flower:[791.46,-933.17,1.00,1.04,1.56,.25,.86,'b3807a7c-29d5-45a9-a526-0dc6ff7c5bac'],
  jubilee:[-469.49,-300.65,-.19,1.76,1.56,.28,1.67,'cabf69a3-7165-46c7-bbe4-4e5705a756a6'],
  hitex:[-941,-654.91,-1.49,1.01,1.32,.27,1.58,'644da6e4-7102-4916-a3ec-7330d82b2fe6'],
  garage:[959.79,669.05,-1.95,1.29,1.22,.27,1.04,'b4e04aae-bfd0-4255-90f1-5c0393785431'],
  begumpet:[128.85,-424.07,1.455,2.5,2.36,.43,2.21,'566f5aaa-eec1-4a11-a9f1-a9ddb528351b'],
  pure:[879.04,-881.13,.107,1.92,2.15,.36,2.17,'cb2e1fba-477d-47cb-abe4-d997fc435b64'],
  sainikpuri:[881.55,-880.74,-.146,1.78,1.05,.23,.91,'14047daf-ad52-4c1e-a332-a3325bec3630'],
  kukatpally:[-490.96,-819.65,2.483,4.07,1.27,.27,1.29,'60c3f676-cc9a-4802-bf25-17462a7225cf'],
  kondapur:[-1077.94,-769.86,1.67,1.94,1.79,.32,1.5,'9e587a2a-1e24-499f-81c5-1ffda35ad77a'],
  uppal:[1209.70,42.84,3.03,3.02,2.8,.33,1.84,'72879b7c-d2be-442f-9f58-54a8dc689226'],
  nagole:[982.23,316.49,1.55,3.16,1.21,.31,1.17,'6b2ca421-6401-4079-ac21-b2cc3faedcf2'],
  madhapur:[-841.72,-531.46,-.087,.747,.66,.17,.59,'85d856a6-367e-4c1e-aba2-9cd96df64042'],
  kompally:[280.84,-1512.14,-1.80,1.27,1.8,.31,.93,'cd18ca26-89f0-4a1e-9f95-769b9b1dae95'],
} satisfies Record<string,Plot>;
export type Shop=keyof typeof shops;
export type RidingKey=`riding:${Shop}`;

function shop(key:Shop,name:string,area:string,fact:string,aliases:string[]=[]):CitySite{
  const [x,z,turn,w,d,setback,h,id]=shops[key];
  // Small generic infill structures occupying the retail entrances.
  const courts:Partial<Record<Shop,string[]>>={
    hitex:['4b04cc4a-7665-409d-8553-c97138ac4d6e','6dea6cdd-0a94-49f8-9844-83027b5384b2'],
    sainikpuri:['a8554332-e290-430e-91ed-d72bf0e3d2db'],
    nagole:['8216d764-3f98-4b80-bf2f-9024cae46847'],
  };
  const court=courts[key]??[];
  const gear=name.startsWith('Dynamic'),cafe=key==='flower',kamala=key==='begumpet';
  const center:MapPoint=[x,z],pin:MapPoint=[x+Math.sin(turn)*(d/2-setback),z+Math.cos(turn)*(d/2-setback)];
  return {key:`riding:${key}`,id:key==='pure'?'pure-ortho-sainikpuri':cafe?'little-flower-sainikpuri':gear?'dynamic-ryderz-'+(key==='garage'?'lb-nagar':key==='jubilee'?'jubilee-hills':key):'ktm-'+key,
    name,category:area+' · '+(key==='pure'?'Orthopaedic clinic':cafe?'Ice cream lounge':gear?'Motorcycle gear':kamala?'Showrooms':'Motorcycle showroom'),
    center,pin,angle:turn+(key==='madhapur'?-.31:.23),lift:Math.min(h*.51,.82),span:key==='sainikpuri'?2.93:key==='pure'?4.82:Math.max(3.6,w*2.15,h*2.98),radius:Math.hypot(w,d)*.56,
    labelSpan:key==='sainikpuri'?0:kamala?46:29,importance:1,detailSpan:[24,42],footprintIds:[id,...court],footprintHeights:[h,...court.map(()=>0)],
    clearTrees:key==='sainikpuri'?[880.49,-880.34,882.33,-879.19]:undefined,fact,
    aliases:[...aliases,...(gear?['Dynamic Riderz '+area,'Dynamic Riders '+area]:cafe||key==='pure'?[]:['KTM Husqvarna '+area,'KTM showroom '+area])]};
}
export const ridingSites=[
  shop('flower','Little Flower Artisanal Ice Cream','Sainikpuri','A black staircase and a painted wall frame the plant-lined entrance to this Defence Colony ice cream lounge.',
    ['Little Flower Ice Cream Lounge','Little Flower Ice-cream Lounge','Little Flower Sainikpuri']),
  shop('jubilee','Dynamic Ryderz Jubilee Hills','Jubilee Hills','Motorcycle clothing and accessories at Pavani Equinox on Road No. 10.',['Pavani Equinox']),
  shop('hitex','Dynamic Ryderz HITEX','HITEX','The riding gear store and café face Meenakshi Sky Lounge on HITEX Road.',['Dynamic Ryderz Izzathnagar']),
  shop('garage','Dynamic Ryderz LB Nagar','LB Nagar','Look for the workshop bay on Road No. 5 in Chandrapuri Colony.',['DR Garage','Dynamic Ryderz L B Nagar']),
  shop('begumpet','KTM, Triumph and VinFast Begumpet','Rasoolpura','At Kamala Towers, Triumph and KTM share the first floor above the VinFast showroom.',
    ['KTM Begumpet','Triumph Begumpet','KTM Rasoolpura','Triumph Rasoolpura','VinFast Rasoolpura','VinFast Nanesh Automotives Begumpet','Kamala Towers','KTM Husqvarna Begumpet']),
  shop('pure','PURE Hospitals Ortho','Sainikpuri','Vertical silver fins shade the clinic next to Vasudha Automotives.',['Pure Ortho','Pure Hospitals Sainikpuri']),
  shop('sainikpuri','KTM Sainikpuri','Sainikpuri','KTM occupies the upper showroom above Chetak. Vasudha Yamaha shares the building with Subway on the corner.',
    ['Vasudha Automotives','Yamaha Sainikpuri','Chetak Sainikpuri','Subway Sainikpuri']),
  shop('kukatpally','KTM Kukatpally','Kukatpally','The orange showroom faces the Mumbai Highway opposite Metro Cash & Carry.'),
  shop('kondapur','KTM Kondapur','Kondapur','KTM motorcycles are displayed above the blue Varun Bajaj fascia.',['Varun Bajaj Kondapur']),
  shop('uppal','KTM Uppal','Uppal','A two-storey glazed showroom at Anne Emporio, opposite Nalla Cheruvu.',['Anne Emporio']),
  shop('nagole','KTM LB Nagar','LB Nagar','This dealership is beside the Nagole junction in Samathapuri.',['KTM Nagole']),
  shop('madhapur','KTM HITEC City','Madhapur','The showroom is on 100 Feet Road near Meridian School.',['KTM Hi Tech City','KTM Madhapur']),
  shop('kompally','KTM Kompally','Kompally','Orange trim runs across the glazed showroom in Sri Ganesh Nagar.'),
];
