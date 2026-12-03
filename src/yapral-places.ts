import type { CitySite } from './city-site-places';
import footprints from './yapral-footprints.json';

export type YapralGround='kv'|'mallanna'|'ganapathi'|'park'|'jupally';
export type YapralStreet='west'|'yapral'|'tension'|'avenues';
export type YapralKey=`yapral-corridor:${YapralGround|YapralStreet}`;

export const yapralLandmarks:CitySite[]=[
  {key:'yapral-corridor:kv',id:'kendriya-vidyalaya-bolarum',name:'Kendriya Vidyalaya Bolarum',category:'Allenby Lines · School',
    center:[694.5,-1137],pin:[696.5,-1137.2],span:20,angle:.86,lift:1.05,radius:9,importance:3,detailSpan:[80,157],labelSpan:140,
    clearTrees:[689.2,-1140.7,698.2,-1133.1],footprintIds:footprints.kv,aliases:['KV Bolarum','KV Bolaram','Kendriya Vidyalaya Allenby Lines'],
    fact:'The Kendriya Vidyalaya at Allenby Lines sits on the northern side of Secunderabad Cantonment. Its blue entrance sign opens onto the school grounds.'},
  {key:'yapral-corridor:mallanna',id:'mallanna-temple-yapral',name:'Mallanna Temple',category:'Yapral · Hindu temple',
    center:[837.8,-1102.4],pin:[836.35,-1101.9],span:23,angle:.94,lift:1.14,radius:12,importance:3,detailSpan:[94,176],labelSpan:160,
    clearTrees:[833.5,-1107.2,842.4,-1098.6],footprintIds:footprints.mallanna,aliases:['Yapral Mallanna Temple','Yapral Mallikarjuna Swamy Temple'],
    fact:'Yapral’s Mallanna Temple has a cluster of small shrine buildings and halls around an open court. Local festival processions start from the village temple.'},
  {key:'yapral-corridor:ganapathi',id:'vijaya-ganapathi-devalayam-yapral',name:'Vijaya Ganapathi Devalayam',category:'Yapral · Hindu temple and math',
    center:[822.03,-1027.47],span:14,angle:1.73,lift:.91,radius:6,importance:3,detailSpan:[62,136],labelSpan:125,
    footprintIds:footprints.ganapathi,aliases:['Vijaya Ganapati Temple','Sringeri Shankara Math','Sri Sringeri Shankara Mutt Yapral','High Tension Line Road temple'],
    fact:'The Sringeri Sharada Peetham’s Secunderabad branch consecrated the Vijaya Ganapathi temple in 2004. The complex also has shrines to Sharada and Adi Shankaracharya.'},
  {key:'yapral-corridor:park',id:'sainikpuri-childrens-park',name:'Sainikpuri Children’s Park',category:'Sainikpuri · Park',
    center:[864.9,-919.9],span:17,angle:.82,lift:1.2,radius:9,importance:3,detailSpan:[87,161],labelSpan:148,
    clearTrees:[861.4,-921.55,868.25,-917.7],footprintIds:footprints.park,aliases:["Sainikpuri Children's Park",'Second Avenue Children’s Park','2nd Avenue Park'],
    fact:'A small park on Sainikpuri’s Second Avenue, with a shaded perimeter and an open clearing in the middle.'},
  {key:'yapral-corridor:jupally',id:'jupally-ghmc-park',name:'Jupally GHMC Park',category:'Yapral · Park',
    center:[886,-1114.1],span:14,angle:.55,lift:.88,radius:6,importance:2,detailSpan:[60,129],labelSpan:110,
    footprintIds:footprints.jupally,aliases:['Jupally Park','Jupally GHMC Park Yapral'],
    fact:'This small GHMC park occupies a narrow plot among the residential lanes east of Yapral’s village centre.'},
];

const streetSections:{key:YapralStreet;center:CitySite['center'];radius:number;detailSpan:[number,number]}[]=[
  {key:'west',center:[712,-1200],radius:89,detailSpan:[108,196]},
  {key:'yapral',center:[824,-1127],radius:86,detailSpan:[96,189]},
  {key:'tension',center:[818,-1046],radius:73,detailSpan:[96,177]},
  {key:'avenues',center:[835,-946],radius:71,detailSpan:[96,178]},
];

export const yapralContext:CitySite[]=streetSections.map(({key,center,radius,detailSpan})=>({
  key:`yapral-corridor:${key}`,id:`yapral-corridor-${key}`,name:'',category:'',center,radius,detailSpan,
  span:detailSpan[0],angle:.84,lift:0,fact:'',footprintIds:footprints[key],
}));

export const retiredYapralFootprints=footprints.mallanna.slice(-1);
