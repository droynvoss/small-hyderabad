import type { CitySite } from './city-site-places';
import footprints from './osmania-expansion-footprints.json';

export type OsmaniaKey='ou:arts'|'ou:engineering'|'ou:commerce'|'ou:science'|'ou:tagore'|'ou:south-gate'|'ou:north-gate';

export const osmaniaExpansionSites:CitySite[]=[
  {
    key:'ou:engineering',id:'osmania-college-of-engineering',name:'University College of Engineering',
    category:'Osmania University · College',center:[569.6,-19.0],pin:[567.83,-21.40],span:24,angle:-2.36,lift:.85,radius:22,
    detailSpan:[53,91],labelSpan:107,importance:3,
    fact:'The granite-trimmed entrance opens into a building with two internal courtyards. The college dates to 1929.',
    aliases:['Osmania University College of Engineering','OU Engineering College','UCE Osmania'],
    footprintIds:Object.keys(footprints.engineering),footprintHeights:Object.values(footprints.engineering),
  },
  {
    key:'ou:commerce',id:'osmania-college-of-commerce',name:'College of Commerce & Business Management',
    category:'Osmania University · College',center:[630,-121.3],pin:[628.56,-120.03],span:15,angle:.01,lift:.65,radius:17,
    detailSpan:[39,68],labelSpan:91,importance:2,
    fact:'Commerce and Business Management moved here from Arts College in 1988.',
    aliases:['University College of Commerce and Business Management','UCCBM','OU MBA','Department of Commerce Osmania University'],
    footprintIds:Object.keys(footprints.commerce),footprintHeights:Object.values(footprints.commerce),
  },
  {
    key:'ou:science',id:'osmania-college-of-science',name:'University College of Science',
    category:'Osmania University · College',center:[682.2,-159.9],pin:[682.2,-160.12],span:21,angle:.02,lift:.79,radius:36,
    detailSpan:[58,97],labelSpan:132,importance:3,
    fact:'The main-campus science departments extend east of Arts College, with Physics, Chemistry and Biochemistry in separate buildings.',
    aliases:['Osmania University Science College','Science College Osmania University','OU Science College Main Campus'],
    footprintIds:Object.keys(footprints.science),footprintHeights:Object.values(footprints.science),
  },
  {
    key:'ou:tagore',id:'osmania-tagore-auditorium',name:'Tagore Auditorium',
    category:'Osmania University · Auditorium',center:[703.06,-110.64],pin:[702.14,-111.46],span:17,angle:-1.18,lift:.75,radius:19,
    detailSpan:[45,82],labelSpan:104,importance:3,
    fact:'Named after Rabindranath Tagore, the auditorium hosts university ceremonies and cultural events.',
    aliases:['OU Tagore Auditorium','Tagore Auditorium Osmania University'],
    footprintIds:Object.keys(footprints.tagore),footprintHeights:Object.values(footprints.tagore),
  },
  {
    key:'ou:arts',id:'osmania-forecourt-grounds',name:'',category:'',center:[654.8,-146.8],span:39,angle:.51,lift:0,radius:23,
    detailSpan:[60,102],fact:'',footprintIds:[],
  },
  {
    key:'ou:south-gate',id:'osmania-ncc-gate',name:'NCC Gate',category:'Osmania University · Campus entrance',
    center:[548.94,-10.62],span:15,angle:2.35,lift:.5,radius:10,detailSpan:[37,62],labelSpan:53,importance:1,
    fact:'The southern approach leads from Vidyanagar toward the Engineering College.',
    aliases:['Osmania NCC Gate','NCC Gate Osmania University'],
    footprintIds:Object.keys(footprints.gates),footprintHeights:Object.values(footprints.gates),
  },
  {
    key:'ou:north-gate',id:'osmania-tarnaka-gate',name:'Tarnaka Gate',category:'Osmania University · Campus entrance',
    center:[682.2,-222.32],span:15,angle:-2.61,lift:.4,radius:10,detailSpan:[33,59],labelSpan:53,importance:1,
    fact:'This campus approach joins the Inner Ring Road on the Tarnaka side.',aliases:['Osmania University Tarnaka Gate'],
    footprintIds:[],
  },
];

