import type { CitySite } from './city-site-places';
import type { Building } from './region';
import type { MapPoint } from './transit-data';

export type GachibowliSportsKey = `gachibowli-sports:${'stadium'|'indoor'|'aquatic'|'training'|'authority'}`;

export const gachibowliStadiumCenter:MapPoint=[-1283.65,-459.2];
export const gachibowliStadiumTurn=-.022;
const stadiumBowl='gachibowli-athletics-bowl';
export const supersededGachibowliSportsFootprints=['5546a330-5ccb-4272-b30a-dda1663b50e0'];

export const stadiumEndSegments=32;
const stadiumArc=Array.from({length:stadiumEndSegments},(_,i)=>Math.PI*i/(stadiumEndSegments-1));
export function stadiumRim(radius:number):MapPoint[] {
  return [-1,1].flatMap(side=>stadiumArc.map<MapPoint>(a=>[side*radius*Math.cos(a),side*(4+radius*Math.sin(a))]));
}

const mappedRim=(r:number):MapPoint[]=> {
  const [x,z]=gachibowliStadiumCenter,c=Math.cos(gachibowliStadiumTurn),s=Math.sin(gachibowliStadiumTurn);
  return stadiumRim(r).map(([u,v])=>[x+u*c-v*s,z+u*s+v*c]);
};

export const gachibowliSportsMassing:{tilePoint:MapPoint;building:Building}[]=[{
  tilePoint:gachibowliStadiumCenter,
  building:{id:stadiumBowl,p:mappedRim(9.19),holes:[mappedRim(6.15)],h:2.22,levels:3,
    roofColor:'#c29e8d',facadeColor:'#c2b9a5'},
}];

export const gachibowliSportsSites:CitySite[]=[
  {
    key:'gachibowli-sports:stadium',id:'gachibowli-stadium',name:'Gachibowli Stadium',
    category:'Gachibowli · Athletics and football',center:gachibowliStadiumCenter,span:54,angle:1.02,lift:1.15,radius:30,
    importance:6,detailSpan:[120,235],labelSpan:290,clearTrees:[-1295,-473.6,-1274.1,-444.9],
    fact:'GMC Balayogi Athletic Stadium was built for the 2002 National Games. Its football pitch sits inside a 400-metre athletics track.',
    aliases:['GMC Balayogi Athletic Stadium','Gachibowli Sports Complex','Gachibowli Football Stadium'],
    footprintIds:[stadiumBowl,'17d52a9d-b4a4-4069-bbb3-a7aaa2375043','ea7cf9ed-1327-4eab-a848-80c3adcfe80d'],
    footprintHeights:[2.22,.24,1.08],
  },
  {
    key:'gachibowli-sports:indoor',id:'gachibowli-indoor-stadium',name:'Gachibowli Indoor Stadium',
    category:'Gachibowli · Indoor arena',center:[-1272.84,-480.34],span:31,angle:.81,lift:1.2,radius:9.5,
    importance:3,detailSpan:[88,185],labelSpan:86,clearTrees:[-1278,-485.6,-1267.4,-474.75],
    fact:'The indoor arena stands north of the athletics stadium. The circular hall is used for indoor sport and has hosted major kabaddi fixtures.',
    aliases:['GMC Balayogi SATS Indoor Stadium','Gachibowli Indoor Sports Arena'],
    footprintIds:['734bbc5c-0358-48d9-b32f-76a561da5a5c'],
    footprintHeights:[2.03],
  },
  {
    key:'gachibowli-sports:aquatic',id:'gachibowli-aquatic-complex',name:'Gachibowli Aquatic Complex',
    category:'Gachibowli · Swimming and diving',center:[-1259.03,-480.8],span:30,angle:.82,lift:.5,radius:10,
    importance:3,detailSpan:[75,165],labelSpan:78,clearTrees:[-1263.55,-487.8,-1254.65,-475.05],
    fact:'The outdoor aquatic centre has a 50-metre competition pool and a separate diving pool. Long spectator roofs flank the main deck.',
    aliases:['GMC Balayogi Aquatic Complex','Gachibowli Swimming Pool','Gachibowli Diving Pool'],
    footprintIds:['41e36f87-f739-4b44-b262-48f32b2634ed','456df8a3-5041-48e8-9483-8c7f5ab35075','eba8b763-d4a4-4573-907c-e559a86977bd'],
    footprintHeights:[1.42,1.57,.3],
  },
  {
    key:'gachibowli-sports:authority',id:'sports-authority-telangana-gachibowli',name:'Sports Authority of Telangana',
    category:'Gachibowli · Sports complex entrance',center:[-1244.3,-489.2],pin:[-1240.312,-490.897],span:26,angle:2.28,lift:.42,radius:22,
    importance:4,detailSpan:[94,190],labelSpan:105,
    fact:'The signed Gachibowli Sports Complex entrance connects the Old Mumbai Highway to the aquatic centre, indoor arena and stadium grounds.',
    aliases:['SATG Gachibowli','SATS Gachibowli','Gachibowli Stadium Main Gate'],
    footprintIds:['e0fdefb3-2fd9-4992-9c6a-4559b57ae418','ec4cf5fe-fb6b-40c8-b7e1-be939ad3b2db'],
    footprintHeights:[.65,.30],
  },
  {
    key:'gachibowli-sports:training',id:'gachibowli-hockey-grounds',name:'Gachibowli Hockey Grounds',
    category:'Gachibowli · Hockey and training',center:[-1315.76,-449.8],pin:[-1324.8,-445.95],span:70,angle:.64,lift:.25,radius:29,
    importance:3,detailSpan:[105,192],labelSpan:80,clearTrees:[-1330.7,-461.8,-1293.2,-434.8],
    fact:'Two synthetic hockey pitches sit west of the main stadium, beside a separate athletics warm-up ground.',
    aliases:['Gachibowli Hockey Stadium','Gachibowli Hockey Turf','Gachibowli Athletics Warm-up Ground'],
    footprintIds:['9f78ef9b-218a-43d3-b512-ad4bf2b06dbe','a9db4e51-112e-4c0e-aca0-3cabb83f5aa9','34f08efe-da39-4c0c-9f9c-e1d7881d6c0f','f5eefe9c-f64c-4a2d-a661-99319d515ddd'],
    footprintHeights:[.08,.48,.29,.55],
  },
];
