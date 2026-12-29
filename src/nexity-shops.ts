import type { CitySite } from './city-site-places';
import { skylineTowers } from './skyline-site-places';
import type { MapPoint } from './transit-data';

// Fractions along the existing ground-floor walls, in footprint order.
// Entrance pins are on the glass, even where a directory pin is on the roof.
// https://www.chilis.in/menu/hyderabad/
// https://www.icici.bank.in/branch/telangana/hyderabad/icic0001749
// https://store.nandosindia.com/details/hyderabad
// https://www.dailyobjects.com/store-locator
export const nexityBays={
  chilis:[10,0,.571,1],
  icici:[10,0,.012,.312],
  vanlavino:[10,3,.706,.998],
  paul:[10,1,.51,.998],
  daily:[20,2,.727,.984],
  marketplace:[20,1,.21,.875],
  nandos:[30,0,.012,.45],
  radio:[30,0,.708,.986],
  pure:[30,1,.746,.991],
  koko:[30,2,.43,.986],
} as const;
export type NexityShop=keyof typeof nexityBays;
export function nexityBay(key:NexityShop){
  const [tower,side,start,end]=nexityBays[key];
  const outline=skylineTowers.find(t=>t.key==='nexity'+tower)!.parts[0].outline;
  const [x,z]=outline[side],[u,v]=outline[(side+1)%outline.length];
  const angle=Math.atan2(v-z,x-u);
  function at(t:number,distance:number):MapPoint {
    return [x+(u-x)*t+Math.sin(angle)*distance,z+(v-z)*t+Math.cos(angle)*distance];
  }
  return {tower,outline,side,start,end,angle,at};
}

function shop(key:NexityShop,id:string,name:string,type:string,fact:string,aliases:string[],bias=0):CitySite {
  const {tower,at,start,end,angle}=nexityBay(key);
  const mid=(start+end)/2;
  nexityHosts.set(id,'rmz-nexity-tower-'+tower);
  return {key:key==='marketplace'?'raidurg-venue:nexity-marketplace':`raidurg-venue:${key}`,id,name,
    category:`RMZ Nexity · Tower ${tower} · ${type}`,center:at(mid,.09),pin:at(mid,.13),
    angle:angle+bias,polar:.91,span:5,lift:.73,radius:2.55,labelSpan:65,detailSpan:[57,106],
    importance:key==='chilis'||key==='nandos'?3:2,footprintIds:[],aliases,fact};
}

export const nexityHosts=new Map<string,string>();
export const nexityStores:CitySite[]=[
  shop('chilis','chilis-rmz-nexity','Chili’s Grill & Bar','American restaurant',
    'White umbrellas shade the patio on the courtyard corner of Tower 10. Look for the pepper above the red doors.',
    ["Chili's American Grill & Bar","Chilli's",'Chillis','Chili’s RMZ Spire','Chilis Nexity','Chilis Hyderabad','Chilis HITEC City','Chilis Knowledge City','Chili’s Raidurg'],.13),
  shop('icici','icici-bank-rmz-nexity','ICICI Bank, Nexity','Bank',
    'The branch and ATM share ground-floor unit 19-A beside Van Lavino.',['ICICI Bank ATM Nexity','ICICI Bank Tower 10','ICICI Bank Raidurg'],.08),
  shop('vanlavino','van-lavino-rmz-nexity','Van Lavino Gelatos & Pizzeria','Pizzeria',
    'The gelato and pizza counter is on the ground floor near Gate 4, next to ICICI Bank.',['Van Lavino Nexity','Van Lavino Hitech City'],.14),
  shop('paul','paul-rmz-nexity','PAUL Le Café','French bakery',
    'The bakery occupies units 13 to 15, with umbrella tables along the courtyard.',['Paul Bakery','Paul Nexity'],.05),
  shop('daily','dailyobjects-rmz-nexity','DailyObjects','Accessories',
    'The design and accessories store is in unit PL-20 on the plaza level.',['Daily Objects','DailyObjects Hyderabad'],.12),
  shop('marketplace','nexity-marketplace','The Market Place at Nexity','Food hall',
    'The food hall has California Burrito at counter 1 and Domino’s Pizza at counter 4.',['Nexity Marketplace','The Market Place Tower 20'],.09),
  shop('nandos','nandos-rmz-nexity','Nando’s at RMZ Nexity','Restaurant',
    'Nando’s serves flame-grilled PERi-PERi chicken in unit PL-11B, facing the garden court.',['Nando’s HITEC City','Nandos Nexity','Nandos Tower 30','Nando’s PERi-PERi Chicken'],.06),
  shop('radio','radio-bar-rmz-nexity','Radio Bar','Bar',
    'Red marquee letters mark the glass entrance at the garden end of Tower 30.',['Radio Bar Hyderabad'],.09),
  shop('pure','pure-home-living-rmz-nexity','Pure Home + Living','Homeware',
    'The homeware and décor store occupies plaza unit PL-11A.',['Pure Home and Living','Pure Home Living Nexity'],.1),
  shop('koko','koko-rmz-nexity','KOKO','Asian restaurant',
    'KOKO’s gold lettering sits above tall curtained windows on the ground floor of Tower 30.',['Koko Hyderabad'],.07),
];

function counter(id:string,name:string,t:number,number:number):CitySite {
  const {at,angle}=nexityBay('marketplace');
  return {id,name,key:'raidurg-venue:nexity-marketplace',artworkSiteId:'nexity-marketplace',
    center:at(t,.10),pin:at(t,.15),category:'Nexity Market Place · Food counter',span:5,angle:angle+.09,polar:.91,
    radius:1,labelSpan:28,lift:.5,importance:1,footprintIds:[],aliases:[name+' Nexity',name+' Tower 20'],
    fact:`Find ${name} at counter ${number} in the ground-floor food hall of Tower 20.`};
}
export const marketTenants=[
  counter('california-burrito-rmz-nexity','California Burrito',.785,1),
  counter('dominos-rmz-nexity','Domino’s Pizza',.30,4),
];
