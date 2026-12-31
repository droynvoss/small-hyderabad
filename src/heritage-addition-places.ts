import { raceStables, racecourseRoadCut } from './heritage-ground-layout';
import type { MapPolygon, Road } from './region';
import type { CitySite } from './city-site-places';
import footprints from './heritage-addition-footprints.json';

export type HeritageAddition=keyof typeof footprints;
export type HeritageAdditionKey=`heritage-addition:${HeritageAddition}`;

const additions:Record<HeritageAddition,Omit<CitySite,'key'|'footprintIds'|'footprintHeights'>>={
  naya:{
    id:'naya-qila',name:'Naya Qila',category:'Golconda · Fort annex',center:[-557.7,149.5],pin:[-575.31,134.84],
    span:63,angle:-.54,polar:.83,lift:.8,radius:43,detailSpan:[69,142],labelSpan:172,importance:7,
    fact:'Golconda’s later fort annex contains Majnu Burj, the Mustafa Khan and Mulla Khayali mosques, and a baobab with an exceptionally wide trunk.',
    aliases:['Naya Quila','New Fort','Majnu Burj','Majnu Bastion','Mulla Khayali Mosque','Mustafa Khan Mosque','Hathiyan ka Jhad'],
  },
  mir:{
    id:'mir-alam-mandi',name:'Mir Alam Mandi',category:'Old City · Produce market',center:[145,442],pin:[147.6,443.12],
    span:20,angle:2.75,polar:.87,lift:.35,radius:13,detailSpan:[24,76],labelSpan:106,importance:6,
    fact:'The restored historic kaman leads into the Old City produce market, where narrow lanes run between rows of covered stalls.',
    aliases:['Mir Alam Market','Mir Alam Mandi Kaman','Mir Chowk Market'],
  },
  sarathi:{
    id:'sarathi-studios',name:'Sarathi Studios',category:'Ameerpet · Cinema history',center:[-246,-355],pin:[-242.4,-353.1],
    span:29,angle:.67,polar:.86,lift:.6,radius:16,detailSpan:[34,92],labelSpan:117,importance:6,
    fact:'Sarathi Studios opened in Ameerpet in 1956 and was Hyderabad’s first film studio. Its earlier Art Deco building was designed by Fayazuddin.',
    aliases:['Sri Sarathi Studios','Sarathy Studios','Sarathi Film Studios'],
  },
  thalli:{
    id:'telangana-thalli-statue',name:'Telangana Thalli statue',category:'Secretariat · Monument',center:[54.58,-53.62],
    clearTrees:[50.8,-60.9,64.2,-47.4],
    span:5.6,angle:1.72,polar:1.01,lift:1.24,radius:7,detailSpan:[138,185],labelSpan:155,importance:7,
    fact:'Unveiled on 9 December 2024, the bronze figure wears a green sari and holds crops associated with Telangana.',
    aliases:['Telangana Talli','Telangana Mother','Telangana Thalli at the Secretariat'],
  },
  saidani:{
    id:'saidani-ma-tomb',name:'Saidani Ma’s Tomb and Stepwell',category:'Tank Bund · Heritage',center:[235.16,-241.56],pin:[234.65,-241.68],
    span:8,angle:-2.25,polar:.99,lift:.99,radius:7,clearTrees:[233.75,-242.7,237.6,-239.81],detailSpan:[21,69],labelSpan:108,importance:6,
    fact:'The restored lakeside tomb has a bulbous dome, carved lattice screens and an adjoining historic stepwell.',
    aliases:['Saidani Maa Tomb','Saidaani Maa Tomb','Saidani Ma Baoli','Saidani Ma Stepwell'],
  },
  race:{
    id:'hyderabad-race-club',name:'Hyderabad Race Club',category:'Malakpet · Racecourse',center:[444.6,276.9],pin:[426.6,287.4],
    span:81,angle:.57,polar:.92,lift:.5,radius:65,detailSpan:[128,210],labelSpan:220,importance:7,
    fact:'The Malakpet racecourse has a turf oval, a dirt training circuit and tiered grandstands along the home straight.',
    aliases:['Malakpet Racecourse','Hyderabad Race Course','HRC','Race Course'],
  },
  sita:{
    id:'sita-ram-bagh-temple',name:'Sita Ram Bagh Temple',category:'Mangalhat · Heritage temple',center:[-86,226.9],pin:[-88.1,227.5],
    span:27,angle:2.55,polar:.87,lift:.5,radius:13,detailSpan:[34,94],labelSpan:122,importance:6,
    fact:'The nineteenth-century temple is arranged around courtyards and a pavilion. Its main gateway combines a South Indian gopuram with European-style balconies.',
    aliases:['Sitaram Bagh Temple','Seetharambagh Temple','Sri Sita Rama Bagh Temple','Ganeriwala Temple'],
  },
  hill:{
    id:'hill-fort-palace',name:'Hill Fort Palace',category:'Naubat Pahad · Former Ritz Hotel',center:[90.5,17.9],pin:[96.7,21],
    span:24,angle:-1.12,polar:.89,lift:.55,radius:16,detailSpan:[30,90],labelSpan:116,importance:6,
    fact:'The palace on Naubat Pahad was once a residence of Prince Moazzam Jah and later housed Hyderabad’s Ritz Hotel.',
    aliases:['Hillfort Palace','Ritz Hotel','Ritz Palace'],
  },
  fox:{
    id:'fox-sagar-waterworks',name:'Fox Sagar Pump House and Sluice',category:'Jeedimetla · Lake heritage',center:[60.9,-1294],pin:[61.7,-1294.4],
    span:38,angle:2.47,polar:.85,lift:.35,radius:24,detailSpan:[45,104],labelSpan:124,importance:6,
    fact:'An old masonry pump house stands beside the Fox Sagar embankment. Historic sluice stonework was uncovered during work at the lake.',
    aliases:['Fox Sagar Pump House','Fox Sagar Alugu','Fox Sagar Sluice','Jeedimetla Cheruvu'],
  },
};

const raceBoundaryFootprints=[
  '9fc2c58f-8fc5-44a1-96bd-5104e6e4a592','93e3444a-1cd0-4623-bb48-b5b313b1eaac',
  '57fdcf3d-35b6-41d2-ab1f-d417485e5261','b95b9477-567c-4090-89af-47deca148da5',
];

export const heritageAdditionSites=Object.entries(additions).map(([name,site]):CitySite=>{
  const original=footprints[name as HeritageAddition] as [id:string,height:number][];
  const parts=name==='race'?[
    ...original,...raceStables.map(({id}):[string,number]=>[id,.46]),
    ...raceBoundaryFootprints.map((id):[string,number]=>[id,.23]),
  ]:original;
  return {...site,key:`heritage-addition:${name as HeritageAddition}`,
    footprintIds:parts.map(([id])=>id),footprintHeights:parts.map(([,height])=>height)};
});

export const saidaniStepwellOpening={
  // Keep the terrain cut and the rim on the same side of the access lane.
  center:[236.212,-241.025] as [number,number],angle:.465,length:1.40,width:.65,
};

// Aerial trace of the southeast bank. Keep the surveyed contour ends joined to the source lake.
const foxSagarShoreline={
  from:[13.83,-1312.2] as [number,number],
  via:[62.15,-1291.93] as [number,number],
  to:[100.26,-1273.71] as [number,number],
  bank:[[33,-1304.6],[40,-1301.8],[46,-1299.0],[53,-1296.2],[58,-1294.0],
    [62,-1293.0],[67,-1290.4],[74,-1287.4],[79,-1285.4],[85,-1283.0]] as [number,number][],
};

export function replacesRacegroundPavement(road:Road) {
  const cuts=racecourseRoadCut(road);
  if(!cuts||road.k!=='service')return false;
  const [x,z]=road.p[Math.floor(road.p.length/2)]??[];
  return x!==undefined&&z!==undefined&&cuts(x,z);
}

export function correctFoxSagarShoreline(body:MapPolygon):MapPolygon {
  if(body.n!=='Fox Sagar')return body;
  const {from,via,to,bank}=foxSagarShoreline;
  const match=(point:number[]|undefined,[x,z]:[number,number])=>point?.[0]===x&&point[1]===z;
  const index=body.p.findIndex((point,i)=>match(point,from)&&match(body.p[i+1],via)&&match(body.p[i+2],to));
  return index<0?body:{...body,p:[...body.p.slice(0,index+1),...bank,...body.p.slice(index+2)]};
}
