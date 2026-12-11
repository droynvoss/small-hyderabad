import type { CitySite } from './city-site-places';
import type { Road } from './region';
import type { Ring } from './site-model-kit';
import type { MapPoint } from './transit-data';
import survey from './showroom-survey.json';

const entries={
  volkswagen:['volkswagen-hitech-city-kondapur','Volkswagen Hi-Tech City','Kondapur','PPS Motors’ Kondapur dealership opened in 2019 with a five-car display.', ['PPS Volkswagen Kondapur','Volkswagen Hitec City','Volkswagen Showroom Kondapur']],
  bmw:['bmw-kun-exclusive-jubilee-hills','BMW KUN Exclusive','Jubilee Hills','BMW opened its first Urban Retail Store in India at this Road No. 1 showroom in 2020.', ['BMW Jubilee Hills','KUN Exclusive Jubilee Hills','BMW Urban Retail Store']],
  porsche:['porsche-centre-hyderabad','Porsche Centre Hyderabad','Gopanapally','Porsche’s Gopanapally showroom and workshop opened in June 2026.', ['Porsche Gopanpally']],
  enfield:['royal-enfield-erragadda','Royal Enfield Company Store','Erragadda','Royal Enfield’s company store stands beside Gokul Theatre on the Erragadda main road.', ['Royal Enfield Erragadda']],
  thar:['mahindra-ramachandrapuram','Automotive Mahindra','Ramachandrapuram','The Ramachandrapuram showroom sits on NH 65 near Beeramguda.', ['Mahindra RC Puram','Mahindra Beeramguda']],
  mercedes:['mercedes-benz-silver-star','Mercedes-Benz Silver Star','Somajiguda','Silver Star’s showroom sits on the Errum Manzil side of Somajiguda.', ['Mercedes Silver Star Somajiguda']],
  ducati:['ducati-hyderabad','Ducati Hyderabad','Banjara Hills','Ducati occupies the road-facing showroom at Amiso Plaza on Road No. 12.', ['Ducati Amiso Plaza','Ducati Banjara Hills']],
  baleno:['adarsha-nexa-attapur','Adarsha NEXA','Attapur','The NEXA showroom opens onto the service road by PV Narasimha Rao Expressway pillar 96.', ['NEXA Attapur','Maruti Suzuki NEXA Attapur']],
  triumph:['triumph-uppal','Triumph Uppal','Uppal','The Triumph showroom stands beside CMR Mall on the road from Uppal toward Nagole.', ['Triumph Nagole','Sri Vinayaka Triumph Uppal']],
  honda:['honda-bigwing-rp-road','Honda BigWing','Secunderabad','The motorcycle showroom occupies the ground floor of New Modi Mansion on R.P. Road.', ['Honda BigWing RP Road','New Modi Mansion']],
  toyota:['fortune-toyota-tolichowki','Fortune Toyota','Tolichowki','The showroom fronts the ground-level service road near Moghal Residency.', ['Toyota Tolichowki','Toyota Toli Chowki']],
  audi:['audi-hyderabad-central','Audi Hyderabad Central','Jubilee Hills','The Audi showroom occupies the street frontage at VVC Park View on Road No. 1.', ['Audi Jubilee Hills','Audi VVC Park View']],
} as const;

export type Showroom = keyof typeof entries;
export type ShowroomKey = `showroom:${Showroom}`;
export type ShowroomSurvey = {
  front:[MapPoint,MapPoint]; depth:number; footprints:string[];
  host?:Ring; hostHeight?:number; walls?:Ring[]; approach?:Ring;
};
export const showroomSurveys=survey as unknown as Record<Showroom,ShowroomSurvey>;
export const showroomKinds=Object.keys(entries) as Showroom[];
export const showroomBikes=new Set<Showroom>(['enfield','ducati','triumph','honda']);
// The mapped parking aisle stops at the forecourt lane, clear of the glass showroom.
export function alignBmwShowroomAccess(road:Road):Road {
  const [inner,street]=road.p;
  if(road.k!=='service'||road.p.length!==2||inner[0]!==-576.82||inner[1]!==-190.51
    ||street[0]!==-573.89||street[1]!==-189.54)return road;
  return {...road,p:[[-575.10,-189.94],street]};
}

const viewAboveViaduct:Partial<Record<Showroom,[turn:number,polar:number]>>={
  volkswagen:[-.10,.92],bmw:[.33,.92],enfield:[.54,.77],triumph:[-.61,.74],baleno:[.41,.89],
};

export const showroomSites=showroomKinds.map((kind):CitySite=>{
  const [id,name,area,fact,aliases]=entries[kind];
  const {front:[a,b],depth,footprints}=showroomSurveys[kind];
  const width=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const outward:MapPoint=[(a[1]-b[1])/width,(b[0]-a[0])/width];
  const pin:MapPoint=[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
  const angle=Math.atan2(outward[0],outward[1]);
  const span=Math.max(showroomBikes.has(kind)?5.6:7.2,width*2.55,depth*1.4);
  const [turn,polar]=viewAboveViaduct[kind]??[.21,1.17];
  const flagship=kind==='porsche';
  const bike=showroomBikes.has(kind);
  return {
    key:`showroom:${kind}`,id,name,category:`${area} · ${showroomBikes.has(kind)?'Motorcycle':'Car'} showroom`,
    pin,center:[pin[0]-outward[0]*Math.min(depth*.14,.34),pin[1]-outward[1]*Math.min(depth*.14,.34)],
    span,angle:angle+turn,polar,lift:.28,
    radius:Math.max(6,width+depth),importance:flagship?5:4,
    detailSpan:flagship?[82,130]:bike?[26,52]:[46,82],
    labelSpan:flagship?210:bike?80:120,
    fact,aliases:[...aliases],footprintIds:footprints,
  };
});
