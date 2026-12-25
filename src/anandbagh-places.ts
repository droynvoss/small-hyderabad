import type { CitySite } from './city-site-places';
import survey from './anandbagh-survey.json';

export type AnandbaghKey = 'anandbagh:coke'|'anandbagh:food'|'anandbagh:ion';
// OSM way 318613178 encloses several distinct tenants. The bakery at
// 17.455033, 78.556604 fronts NFC Road opposite iON (node 11993246269).
// Overture also classifies parked lorries and crate stacks as small buildings.
export const anandbaghRetired=survey.retired;
const profiles:Omit<CitySite,'footprintIds'>[]=[
  {key:'anandbagh:coke',id:'coca-cola-anandbagh',name:'Coca-Cola, Anandbagh',
    category:'Anandbagh · Beverage distribution',center:[966,-540],pin:[965.8,-539.3],angle:2.7,
    span:30,radius:31,lift:1.4,clearTrees:[950.3,-565.8,990,-525],labelText:'Coca-Cola',
    fact:'The Coca-Cola compound lies across the main road from East Anandbagh. Rows of delivery vehicles line the yard beside the blue-roofed sheds.',
    aliases:['Anandbagh Coca Cola Factory','Coca-Cola Moula Ali','Coca Cola Moulali','Hindustan Coca-Cola Beverages Anand Bagh','HCCB Moula Ali','Coca Cola godown']},
  {key:'anandbagh:food',id:'jubilant-foodworks-moula-ali',name:'Jubilant FoodWorks (Domino’s Pizza)',
    category:'Moula Ali · Bakery',center:[972.25,-556.55],angle:1.91,span:13,radius:7,lift:1.49,
    clearTrees:[968.4,-562,977.8,-551],labelText:'Jubilant FoodWorks',
    fact:'Jubilant FoodWorks, the operator of Domino’s Pizza in India, runs a bakery in the Moula Ali industrial estate. Its loading bays face the access road off NFC Road.',
    aliases:["Domino's Pizza Anandbagh",'Dominos Pizza Factory','Jubilant Food Works Limited','Dominos Commissary','Jubilant FoodWorks Moulali']},
  {key:'anandbagh:ion',id:'ion-digital-zone-moula-ali',name:'iON Digital Zone, Moula Ali',
    category:'Moula Ali · Examination centre',center:[980.2,-568.8],pin:[977.2,-565.4],angle:-.06,
    span:18,radius:12,lift:1.32,clearTrees:[974.3,-576.5,989.5,-561],labelText:'iON Digital Zone',
    fact:'The CVK examination centre faces NFC Road opposite Jubilant FoodWorks. Candidates use the centre for computer-based tests.',
    aliases:['TCS iON Moula Ali','CVK Infrastructure','CVK Technologies','iDZ 1 Moulali','iDZ 2 Moulali']},
];
export const anandbaghSites:CitySite[]=profiles.map(profile=>{
  const {refs}=survey[profile.key.slice(10) as 'coke'|'food'|'ion'];
  return {...profile,importance:4,labelSpan:profile.span*3,detailSpan:[55,110],
    footprintIds:refs.map(([id])=>String(id)),footprintHeights:refs.map(([,h])=>Number(h))};
});
