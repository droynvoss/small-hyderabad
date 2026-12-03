import type { CitySite } from './city-site-places';
import footprints from './bolarum-footprints.json';

type BolarumGround='golf'|'cantonment'|'police'|'aps';
export type BolarumGroundKey=`bolarum-grounds:${BolarumGround}`;

export const bolarumGroundSites:CitySite[]=[
  {key:'bolarum-grounds:golf',id:'bison-golf-course-bolarum',name:'Bison Golf Course',category:'Bolarum · Golf course',
    center:[649,-1197],pin:[650.2,-1188.4],span:135,angle:.94,lift:1.2,radius:77,importance:4,detailSpan:[265,480],labelSpan:512,
    footprintIds:[],aliases:['Army BEPTA Bison Golf Course','Bolaram Golf Club','Bison Golf Club','Bison Environmental Park Golf Course'],
    fact:'The 18-hole Army BEPTA Bison course follows wooded ground immediately northeast of Rashtrapati Nilayam. Its long narrow playing corridors alternate with mature tree belts.'},
  {key:'bolarum-grounds:cantonment',id:'bolarum-cantonment-grounds',name:'Bolarum Cantonment',category:'Bolarum · Historic neighbourhood',
    center:[632.5,-1108],span:127,angle:.67,lift:1.2,radius:130,importance:3,detailSpan:[222,405],labelSpan:440,
    footprintIds:footprints.context,aliases:['Bolarum Cantonment Grounds','Bolaram Cantonment','Hislop Road Bolarum'],
    fact:'Low tiled-roof buildings, verandas and wooded compounds still shape the streets around the former Residency House and the old cantonment churches.'},
  {key:'bolarum-grounds:police',id:'bollarum-police-station',name:'Bollarum Police Station',category:'Bolarum · Historic police station',
    center:[577.15,-1260.77],span:16.5,angle:1.32,lift:1.38,radius:10,importance:2,detailSpan:[68,151],labelSpan:170,
    clearTrees:[574.1,-1263.15,578.1,-1258.3],footprintIds:footprints.police,
    aliases:['Bolarum Police Station','Bollaram Police Station Bolarum'],
    fact:'The Bollarum station dates to the British period. Its public frontage has cream walls, red trim and a brick base under a shallow green entrance awning.'},
  {key:'bolarum-grounds:aps',id:'army-public-school-bolarum',name:'Army Public School, Bolarum',category:'Bolarum · School',
    center:[652.7,-1057],pin:[653.4,-1053.1],span:47,angle:.35,lift:1.42,radius:24,importance:3,detailSpan:[96,211],labelSpan:220,
    clearTrees:[650.9,-1059.9,655.7,-1049],footprintIds:footprints.aps,
    aliases:['APS Bolarum','Army School Bolaram','Army Public School near Eagle Chowk'],
    fact:'The campus near Eagle Chowk occupies the former College of Defence Management complex and is affiliated with CBSE.'},
];
