import type {CitySite} from './city-site-places';
import type {MapPoint} from './transit-data';
import west from './west-metro-index.json';

export type WestMetroKey=`west-metro:${string}`;
type Entry=[id:string,name:string,district:string,kind:string,fact:string,ref:string,center:MapPoint,angle:number,height:number,span:number];

export const westMetroSites:CitySite[]=(west as Entry[]).map(([id,name,district,kind,fact,ref,center,angle,height,span])=>({
  key:`west-metro:${id}`,id,name,category:district+' · '+kind,fact,
  center,angle,span,lift:height+.135,radius:Math.max(3,span*.57),
  footprintIds:[ref],footprintHeights:[height],detailSpan:[55,95],labelSpan:55,importance:2,
  aliases:id==='agarwals-datla-pride'?['Datla Pride','Dr Agarwal Panjagutta']:
    id==='croma-prestige-towers'?['Croma Panjagutta','Prestige Towers']:
    id==='himalaya-book-world-panjagutta'?['Stellar Sphinx']:
    id==='shadan-womens-engineering'?['SWCET','Shadan Engineering']:
    id==='sridhar-function-hall'?['Sreedhar Function Hall']:
    id==='lucky-lakdi-ka-pul'?['Lucky Hotel Lakdikapul']:
    id==='mugdha-road-36'?['BabuKhan Rasheed Building']:
    id==='apollo-dental-hitec-city'?['Maxivision Madhapur','Maxi Vision Eye Hospital Hitech City']:
    id==='ganesh-watch-madhapur'?['Hot Chips Madhapur','Esskay Medicals']:
    id==='burger-king-raidurg'?['Karachi Bakery Raidurg','Karachi Cafe Mindspace']:
    id==='bhanu-enclave'?['Bhanu Automobiles Hero','MG Bajaj Erragadda','Maruti Suzuki Sai Service Erragadda']:
    id==='zudio-erragadda'?['Croma Erragadda','Max Fashion Erragadda']:
    id==='asian-lakshmikala-cinepride'?['Lakshmikala Theatre','Chandrakala Theatre']:
    id==='sree-ramulu-70mm'?['Sri Ramulu Theatre']:
    id==='udipi-park-ameerpet'?['Udupi Park']:
    id==='pnb-erragadda'?['PNB Erragadda']:
    id==='apollo-pharmacy-kukatpally-metro'?['Bata Kukatpally Metro']:
    id==='cygnus-gastro-jntu'?['Cygnus Gastro','Cygnus JNTU']:
    id==='dominos-jntu'?['Dominos Pizza Nizampet']:undefined,
}));

// Additional station links for the western Blue Line and central Red Line.
export const westMetroLinks:Record<string,string[]>={
  "panjagutta":["meridian-panjagutta","agarwals-datla-pride","kalyan-jewellers-panjagutta","himalaya-book-world-panjagutta"],
  "irrum-manzil":["sonovision-somajiguda","nova-ent-somajiguda","croma-prestige-towers"],
  "khairatabad":["shadan-womens-engineering","sridhar-function-hall"],
  "lakdi-ka-pul":["lucky-lakdi-ka-pul"],
  "madhura-nagar":["sbi-madhura-nagar","indo-american-dental","chaitanya-techno-madhura-nagar"],
  "yusufguda":["fehmi-care-yusufguda","sairam-high-school-yusufguda"],
  "road-no-5-jubilee-hills":["pizza-hut-jubilee-hills"],
  "jubilee-hills-checkpost":["sachdev-sports-jubilee-hills","10tv-jubilee-hills","kotak-jubilee-checkpost"],
  "peddamma-gudi":["apollo-peddamma-gudi"],
  "madhapur":["mugdha-road-36","croma-road-36","cult-fit-kavuri-hills"],
  "durgam-cheruvu":["ganesh-watch-madhapur"],
  "hitec-city":["apollo-dental-hitec-city","dominos-cyber-towers","hdfc-hitec-metro"],
  "raidurg":["burger-king-raidurg","paradise-raidurg"],
};
