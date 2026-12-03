import type { CitySite } from './city-site-places';
import { holyTrinityFootprints } from './bolarum-massing';
import footprints from './alwal-footprints.json';

type AlwalSite = 'holy'|'joseph'|'anns'|'temple'|'loyola'|'old'|'kotha';
export type AlwalKey = `alwal:${AlwalSite}`;

export const alwalSites:CitySite[]=[
  {key:'alwal:holy',id:'holy-trinity-church-bolarum',name:'Holy Trinity Church',category:'Bolarum · Heritage church',
    center:[622.84,-1243.64],span:25,angle:.43,lift:2.45,radius:13,importance:3,detailSpan:[92,182],labelSpan:220,
    clearTrees:[619.8,-1248,626.5,-1238.6],footprintIds:holyTrinityFootprints,
    aliases:['CSI Holy Trinity Church Bolarum','Holy Trinity Church Bollarum'],
    fact:'Built in 1847, the Bolarum church has a white Gothic tower and a cruciform nave beneath terracotta roofs.'},
  {key:'alwal:joseph',id:'st-josephs-church-bolarum',name:'St. Joseph’s Church',category:'Bolarum · Church',
    center:[605.85,-1252.35],span:17,angle:.20,lift:1.65,radius:8,importance:2,detailSpan:[53,124],labelSpan:142,
    clearTrees:[603.6,-1255,608,-1250.3],footprintIds:footprints.joseph,footprintHeights:[.66,.25],
    aliases:['St Joseph Church Bollarum','St Joseph Catholic Church Bolarum'],
    fact:'This Catholic parish sits off Rajendra Singhji Road near Holy Trinity Church and St. Ann’s.'},
  {key:'alwal:anns',id:'st-anns-high-school-bolarum',name:'St. Ann’s High School, Bolarum',category:'Bolarum · School',
    center:[578,-1233],pin:[575,-1230],span:41,angle:.85,lift:1.65,radius:24,importance:3,detailSpan:[79,161],labelSpan:186,
    clearTrees:[570.6,-1237.4,578.8,-1226.6],footprintIds:footprints.anns,
    aliases:['St Anns Bolarum','St Ann’s Convent Bolarum','St Anns School Bollarum'],
    fact:'The Bolarum campus includes St. Ann’s High School and Junior College, with classroom wings around open grounds.'},
  {key:'alwal:temple',id:'venkateswara-swamy-temple-old-alwal',name:'Sri Venkateswara Swamy Temple',category:'Old Alwal · Temple',
    center:[469,-1114.6],pin:[468.55,-1114.95],span:16,angle:-1.57,lift:1.63,radius:8,importance:3,detailSpan:[65,147],labelSpan:190,
    clearTrees:[467.2,-1116.9,471.5,-1112.9],footprintIds:footprints.temple,
    aliases:['Old Alwal Balaji Temple','Maharaja Chandulal Temple','Temple Alwal','Sri Balaji Venkateswara Swamy Temple'],
    fact:'Maharaja Chandulal, a diwan of Hyderabad, built this temple. Its walled court contains a carved gopuram and a shrine to Venkateswara.'},
  {key:'alwal:loyola',id:'loyola-academy-old-alwal',name:'Loyola Academy',category:'Old Alwal · College',
    center:[220,-1121],pin:[213.5,-1116],span:65,angle:.73,lift:2.1,radius:35,importance:4,detailSpan:[117,226],labelSpan:272,
    clearTrees:[207.5,-1118.4,216.6,-1110.9],footprintIds:footprints.loyola,
    aliases:['Loyola Academy Degree and PG College','Loyola Degree College Alwal','Loyola Academy Old Alwal'],
    fact:'The Jesuit college opened in 1976. Its Old Alwal campus includes a central library, academic blocks and sports grounds.'},
  {key:'alwal:old',id:'chinnarayan-cheruvu',name:'Chinnarayan Cheruvu',category:'Old Alwal · Lake',
    center:[414.8,-1079.8],span:52,angle:.62,lift:.9,radius:24,importance:3,detailSpan:[101,200],labelSpan:245,footprintIds:[],
    aliases:['Chinna Rayuni Cheruvu','Chinnarayuni Cheruvu','Chinna Ramuni Cheruvu','Old Alwal Temple Pond'],
    fact:'HMDA records this Old Alwal tank as Chinnarayan Cheruvu. A curved bund follows its western and southern banks.'},
  {key:'alwal:kotha',id:'kotha-cheruvu-alwal',name:'Kotha Cheruvu',category:'Alwal · Lake',
    center:[493.4,-1144.3],span:60,angle:.88,lift:.9,radius:28,importance:3,detailSpan:[108,212],labelSpan:264,footprintIds:[],
    aliases:['Alwal Lake','Alwal Kotha Cheruvu','Kotha Cheruvu Alwal'],
    fact:'HMDA lists Kotha Cheruvu as a separate Alwal tank. Its west-bank bund runs from the northern shore toward the small enclosure at the southern tip.'},
];
