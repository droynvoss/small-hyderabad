import { estateParts } from './estate-places';
import type { CitySite } from './city-site-places';
import type { Ring } from './site-model-kit';
import type { MapPoint } from './transit-data';
import { easternAndIsb } from './city-site-footprint-index.json';

export type EasternAndIsbKey='pocharam'|'nslOne'|'nslTwo'|'miniShilpa'|'ccmb'|'iict'|'indoorStadium'|'kamineni'|'temple'|'nilayam'|'isbCampus';
export type SurveyPart={id:string;p:Ring;at:MapPoint;h?:number;n?:string;kind?:string};
export const isbExecutiveFootprint='20740564-aae3-474e-bd94-b4b30267ac18';
export const isbExecutiveHeight=1.49;

// Building fragments at the gateway and the covered link to the rotunda.
export const retiredIsbFootprints=[
  '6dd3ccc8-a498-4f89-82ec-2f186932b351','00904851-b92d-445a-9410-e7927d6dd76f',
  'c21c0fc4-b6a5-47a3-ae36-bdc43c577fa6','ff9a1065-fbf9-4522-b7f0-2c1aad7d4714',
  '8bb93ae2-b65b-465e-9bed-00ea0bc2a2e0','7846fbc1-889c-4cb8-828a-45e29f6bb2e7',
  'd5f04031-4579-4099-8b46-0f3d3487c29a',
];
const footprintIndex=easternAndIsb as Record<EasternAndIsbKey,{id:string;h?:number}[]>;
type Profile=Omit<CitySite,'footprintIds'|'footprintHeights'|'key'>&{key:EasternAndIsbKey;heights?:number[]};

const profiles:Profile[]=[
  {key:'pocharam',id:'infosys-pocharam',name:'Infosys Pocharam Development Centre',category:'Pocharam · Technology campus',
    center:[1798,-468.8],pin:[1784.4,-453.5],span:92,angle:.68,lift:5.6,radius:69,detailSpan:[110,190],heights:[5.05,4.27,4.15,4.47,1.55,3.18],
    aliases:['Infosys Pocharam','Infosys Campus SEZ','Infosys Pocharam SDB 7','Software Development Block 7','Infosys Pocharam DC'],
    fact:'Infosys opened a 1.1 million square foot software development block here in October 2026. The company says the expansion adds 10,000 seats on the Pocharam campus.'},
  {key:'nslOne',id:'nsl-arena-tower-1',name:'NSL Arena Tower 1',category:'Uppal · Offices',
    center:[865.4,24.7],span:30,angle:1.08,lift:6.78,radius:21,detailSpan:[54,120],heights:[6.02,6.0],
    aliases:['NSL Arena Tower I','NSL Techzone Block 1','NSL IT Park','NSL Arena Town Centre Tower 1'],
    fact:'Tower 1 is part of the Uppal IT special economic zone near the cricket stadium. The developer lists a ground floor and twelve office floors.'},
  {key:'nslTwo',id:'nsl-arena-tower-2',name:'NSL Arena Tower 2',category:'Uppal · Offices',
    center:[862.45,32.10],span:34,angle:1.5,lift:7.21,radius:13,detailSpan:[54,120],heights:[6.55],
    aliases:['NSL Arena Tower II','NSL Arena Techzone Block 2','NSL Arena Town Centre Tower 2'],
    fact:'This companion building in Uppal has thirteen office floors. The developer lists a typical floor plate of about 66,000 square feet.'},
  {key:'miniShilpa',id:'mini-shilparamam-uppal',name:'Mini Shilparamam',category:'Uppal–Nagole · Arts village',
    center:[964.1,243.4],pin:[963.8,247.4],span:71,angle:.82,lift:.96,radius:34,
    aliases:['Shilparamam Uppal','Nagole Shilparamam','Mini Shilparamam Uppal','Uppal Arts and Crafts Village'],
    fact:'The Musi-side arts village has around 50 craft and handloom stalls, an open-air amphitheatre, and an entrance with terracotta horses.'},
  {key:'ccmb',id:'ccmb-habsiguda',name:'CSIR–CCMB',category:'Habsiguda · Research institute',
    center:[812.1,-173.8],span:33,angle:1.02,lift:2.0,radius:19,
    aliases:['CCMB','Centre for Cellular and Molecular Biology','CSIR CCMB','CCMB Habsiguda'],
    fact:'The Centre for Cellular and Molecular Biology began as a unit of the Regional Research Laboratory in 1977. Its independent Habsiguda campus opened in 1987.'},
  {key:'iict',id:'iict-tarnaka',name:'CSIR–IICT',category:'Tarnaka · Research institute',
    center:[790.3,-195.4],span:44,angle:2.50,lift:2.32,radius:24,
    aliases:['IICT','Indian Institute of Chemical Technology','CSIR IICT','Regional Research Laboratory'],
    fact:'Jawaharlal Nehru inaugurated the Regional Research Laboratory’s main building in 1954. The institute took the name Indian Institute of Chemical Technology in 1989.'},
  {key:'indoorStadium',id:'saroornagar-indoor-stadium',name:'Saroornagar Indoor Stadium',category:'Saroornagar · Sports venue',
    center:[839.78,563.95],span:31,angle:1.32,lift:2.72,radius:15,heights:[2.1,.70],
    aliases:['Saroor Nagar Indoor Stadium','Saroornagar Indoor Arena','Saroornagar Stadium','LB Nagar Indoor Stadium'],
    fact:'The indoor arena hosted gymnastics and wrestling at the 2002 National Games. It sits in the sports complex opposite the Ranga Reddy District Court.'},
  {key:'kamineni',id:'kamineni-hospital-lb-nagar',name:'Kamineni Hospital, LB Nagar',category:'LB Nagar · Hospital',
    center:[967.3,593.8],span:34,angle:-1.08,lift:2.72,radius:14,heights:[2.33,1.01,.92,.50,1.2],
    aliases:['Kamineni Hospital','Kamineni Hospitals LB Nagar','Kamineni LB Nagar','Kamineni Bahadurguda'],
    fact:'The LB Nagar hospital on the Inner Ring Road provides emergency and critical care as well as specialist services including cardiac surgery and kidney transplants.'},
  {key:'temple',id:'karmanghat-hanuman-temple',name:'Karmanghat Hanuman Temple',category:'Karmanghat · Temple',
    center:[636.9,720.1],span:23,angle:.87,lift:1.45,radius:11,
    clearTrees:[634.8,720.93,638.7,725.46],detailSpan:[93,185],labelSpan:166,importance:6,
    aliases:['Karmanghat Anjaneya Swamy Temple','Sri Karmanghat Hanuman Devasthanam','Karmanghat Temple','Karmanghat Hanuman Mandir'],
    fact:'The centuries-old Hanuman temple is also known as Karmanghat Anjaneya Swamy Temple. Its courtyard gives access to the main shrine and several smaller shrines.'},
  {key:'nilayam',id:'rashtrapati-nilayam',name:'Rashtrapati Nilayam',category:'Bolarum · Heritage residence',
    center:[597.9,-1106.5],pin:[597.8,-1109.8],span:26,angle:.28,lift:1.7,radius:47,importance:4,detailSpan:[135,244],labelSpan:390,
    aliases:['Rashtrapathi Nilayam','Rashtrapati Nilayam Bolarum','Residency House Bolarum','Presidential Retreat Hyderabad'],
    fact:'Built as Residency House in 1860, it became the President of India’s southern winter residence in 1955. The estate now has a public visitor route through the residence and gardens.'},
  {key:'isbCampus',id:'isb-hyderabad-campus',name:'Indian School of Business, Hyderabad Campus',category:'Gachibowli · University',
    center:[-1332.5,-339.7],pin:[-1332.1,-348],span:125,angle:.68,lift:.92,radius:131,detailSpan:[205,412],
    aliases:['ISB','ISB Hyderabad','Indian School of Business','ISB Hyderabad Campus','ISB Gachibowli','ISB Campus','ISB Student Village','ISB Recreation Centre','Motilal Oswal Executive Centre','Indian School of Business Hyderabad'],
    fact:'ISB’s first postgraduate cohort arrived in 2001. The 260-acre residential campus has four student villages around the Academic Centre, with faculty housing and recreation grounds along the campus loop.'},
];

export const karmanghatTankOpening={center:[636.15,723.38] as MapPoint,angle:.19,length:1.93,width:1.72};

export const easternAndIsbSites:CitySite[]=profiles.map(({heights,...profile})=>{
  const extra=profile.key==='pocharam'?estateParts('infosys'):profile.key==='nslOne'?estateParts('nsl'):undefined;
  return {
    ...profile,
    footprintIds:footprintIndex[profile.key].map(part=>part.id).concat(extra?.footprintIds??[]),
    footprintHeights:footprintIndex[profile.key].map((part,index)=>
      part.id===isbExecutiveFootprint?isbExecutiveHeight:(heights?.[index]??part.h??.7)).concat(extra?.footprintHeights??[]),
  };
});
