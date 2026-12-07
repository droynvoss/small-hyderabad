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
    span:13,angle:1.8,polar:1.01,lift:.3,radius:7,detailSpan:[28,68],labelSpan:75,importance:5,
    fact:'Unveiled on 9 December 2024, the bronze figure wears a green sari and holds crops associated with Telangana.',
    aliases:['Telangana Talli','Telangana Mother','Telangana Thalli at the Secretariat'],
  },
  saidani:{
    id:'saidani-ma-tomb',name:'Saidani Ma’s Tomb and Stepwell',category:'Tank Bund · Heritage',center:[234.8,-242.7],pin:[234.35,-241.85],
    span:13,angle:-1.01,polar:.99,lift:.38,radius:7,detailSpan:[21,69],labelSpan:108,importance:6,
    fact:'The restored lakeside tomb has a bulbous dome, carved lattice screens and an adjoining historic stepwell.',
    aliases:['Saidani Maa Tomb','Saidaani Maa Tomb','Saidani Ma Baoli','Saidani Ma Stepwell'],
  },
  race:{
    id:'hyderabad-race-club',name:'Hyderabad Race Club',category:'Malakpet · Racecourse',center:[427,286],pin:[427.8,288.8],
    span:58,angle:.56,polar:.87,lift:.6,radius:76,detailSpan:[108,190],labelSpan:195,importance:7,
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

export const heritageAdditionSites=Object.entries(additions).map(([name,site]):CitySite=>{
  const parts=footprints[name as HeritageAddition] as [id:string,height:number][];
  return {...site,key:`heritage-addition:${name as HeritageAddition}`,
    footprintIds:parts.map(([id])=>id),footprintHeights:parts.map(([,height])=>height)};
});

export const saidaniStepwellOpening={
  center:[235.78,-242.54] as [number,number],angle:.465,length:1.40,width:.65,
};

// Aerial trace of the southeast bank. Keep the surveyed contour ends joined to the source lake.
const foxSagarShoreline={
  from:[13.83,-1312.2] as [number,number],
  via:[62.15,-1291.93] as [number,number],
  to:[100.26,-1273.71] as [number,number],
  bank:[[33,-1304.6],[40,-1301.8],[46,-1299.0],[53,-1296.2],[58,-1294.0],
    [62,-1293.0],[67,-1290.4],[74,-1287.4],[79,-1285.4],[85,-1283.0]] as [number,number][],
};

const racegroundServiceJoins=[[431.54,265.4],[439.27,273.24],[435.79,269.72],[442.32,276.23],
  [440.6,256.77],[449.66,277.04],[463.52,245.47]];

export function replacesRacegroundPavement(road:Road) {
  if(road.y||road.k!=='service')return false;
  return road.p.some(([x,z])=>x>425&&x<487&&z>243&&z<307&&
    racegroundServiceJoins.some(([u,v])=>Math.abs(x-u)<.012&&Math.abs(z-v)<.012));
}

export function correctFoxSagarShoreline(body:MapPolygon):MapPolygon {
  if(body.n!=='Fox Sagar')return body;
  const {from,via,to,bank}=foxSagarShoreline;
  const match=(point:number[]|undefined,[x,z]:[number,number])=>point?.[0]===x&&point[1]===z;
  const index=body.p.findIndex((point,i)=>match(point,from)&&match(body.p[i+1],via)&&match(body.p[i+2],to));
  return index<0?body:{...body,p:[...body.p.slice(0,index+1),...bank,...body.p.slice(index+2)]};
}
