import {pointInPolygon,seededRandom} from './geo.mjs';
import {doorOn,yard} from './heritage-district-kit';
import {edgeFacing,poleLight,roofEdge,walls} from './hitec-facade';
import {healthwayFrames} from './infrastructure-paths';
import {solidCourt} from './qutb-relief';
import {middle,type Point3,type Ring,type SiteArt} from './site-model-kit';
import type {MapPoint} from './transit-data';
import survey from './pahadi-summit.json';
import terraces from './pahadi-hill-terraces.json';
import { distanceToRoute,hillShelves } from './hill-granite-model';

const buildings=survey.buildings as Record<keyof typeof survey.buildings,Ring>;
const routes=survey.routes as Record<keyof typeof survey.routes,Ring>;
const plaster='#e4dfc9',trim='#eee8d2',green='#65934e',deepGreen='#456b46',stone='#a4947e';
const at=([x,z]:MapPoint,y:number):Point3=>[x,y,z];
const approachWidth=.35;

function platform(art:SiteArt,ring:Ring,height=.045) {
  const top=Math.max(...ring.map(p=>art.floor(...p)))+height;
  solidCourt(art,ring,top,false);
  return top;
}

function* stairs(art:SiteArt,path:Ring,width:number,endHeight?:number,startHeight?:number) {
  const frames=healthwayFrames(path,.069);
  const start=frames[0].center,end=frames[frames.length-1].center;
  const startsAt=startHeight??art.floor(...start)+.044;
  const endsAt=endHeight??art.floor(...end)+.052;
  const lower=(p:MapPoint)=>art.floor(...p)-.41;
  const extent=width*.5;
  const rails:[Point3[],Point3[]]=[[],[]];
  let previous=startsAt;
  for(let i=1;i<frames.length;i++){
    const a=frames[i-1],b=frames[i];
    const u=(i-.5)/(frames.length-1);
    const left=a.offset(-extent),right=a.offset(extent),bl=b.offset(-extent),br=b.offset(extent);
    const grade=art.floor(...b.center)+.047;
    const fitted=grade+(startsAt-art.floor(...start)-.047)*(1-u)**10+(endsAt-art.floor(...end)-.047)*u**10;
    const next=i===frames.length-1?endsAt:Math.max(fitted,art.floor(...bl)-.023,art.floor(...br)-.023);
    art.surface([at(left,next),at(bl,next),at(br,next),at(right,next)],i%3===0?'#bc9b80':'#b49178','granite');
    if(Math.abs(next-previous)>.002){
      art.surface([at(left,previous),at(right,previous),at(right,next),at(left,next)],'#a7836e','granite');
    }
    const skirts=[[left,bl],[br,right]];
    for(const [a,b] of skirts)art.surface([at(a,lower(a)),at(b,lower(b)),at(b,next),at(a,next)],stone,'granite');
    if(i%5===0||i===frames.length-1){
      for(const [j,p] of [bl,br].entries()){
        const height=.195;
        art.box(...p,.022,.024,height,next,'#727c67');
        rails[j].push(at(p,next+height));
      }
    }
    if(i%42===0)yield;
    previous=next;
  }
  for(const line of rails)for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i];
    art.beam(a,b,.019,'#6c7e62');
    art.beam([a[0],a[1]-.101,a[2]],[b[0],b[1]-.101,b[2]],.011,'#849277');
  }
}

function building(art:SiteArt,ring:Ring,height:number,color=plaster,roof=trim,minFloor=-Infinity) {
  const base=Math.max(minFloor,Math.max(...ring.map(p=>art.floor(...p)))+.045);
  solidCourt(art,ring,base,false);
  art.prism(ring,base-.015,height+.015,color,roof);
  roofEdge(art,ring,base+height,trim,.044);
  return base;
}

function porch(art:SiteArt,ring:Ring) {
  const base=Math.max(...ring.map(p=>art.floor(...p)))+.055;
  for(const p of ring){
    const low=art.floor(...p)-.015;
    art.box(...p,.042,.044,base+.43-low,low,'#82846b');
  }
  art.prism(ring,base+.43,.072,'#9f735e','#ad806b');
  return base;
}

const easternTerraces=terraces as unknown as ['court'|'kiosk'|'shelter'|'stone',Ring][];

function* sideTerraces(art:SiteArt) {
  for(const [index,[kind,ring]] of easternTerraces.entries()){
    const [x,z]=middle(ring);
    if(kind==='shelter'||kind==='kiosk'){
      const base=platform(art,ring,.008);
      const paint=kind==='shelter'?'#939f97':'#ddd7bf';
      for(const [px,pz] of ring){
        if(Math.hypot(px-x,pz-z)<.22)continue;
        art.box(px,pz,.042,.044,.275,base, '#a29c84');
      }
      art.prism(ring,base+.275,.064,'#b1a894',paint);
      if(kind==='kiosk')art.box(x,z,.17,.24,.076,base,'#b8ab90');
    }else{
      const court=kind==='court';
      const offset=court?-.211:-.316;
      art.grade(ring,offset,court?'#b2a58f':'#a39884');
      art.path([...ring,ring[0]],court?.045:.074,offset+.02,court?'#bfae94':'#a99c84');
      if(court&&index%3!==0)art.box(x,z,.16,.25,.051,art.floor(x,z)+offset,'#b8aa94');
    }
    if(index%4===3)yield;
  }
}

function* rockySlope(art:SiteArt) {
  const reserve=Object.values(buildings).concat(easternTerraces.map(([,ring])=>ring));
  const roads:Ring[]=[
    [[66.7,1557.7],[70.1,1543.1],[71.4,1539.25],[71.56,1537.0],[70.94,1534.8],[70.24,1533.42],[69.73,1532.32]],
    [[82.5,1545.3],[83.7,1546.13],[85.8,1546.46],[88.02,1546.65]],
  ];
  const access=Object.values(routes).concat(roads);
  const clear=(point:MapPoint,radius:number)=>
    access.every(route=>distanceToRoute(point,route)>radius+.38)&&
    reserve.every(ring=>!pointInPolygon(...point,ring)&&distanceToRoute(point,[...ring,ring[0]])>radius+.12);
  yield* hillShelves(art,'pahadi',clear);
  const faultLines:Ring[]=[
    [[62.7,1529.8],[64.6,1531.25],[65.85,1532.4],[67.71,1533.26]],
    [[66.5,1534.45],[68.05,1534.96],[69.37,1535.43]],
    [[72.6,1534.22],[73.38,1534.8],[74.65,1535.02],[75.88,1535.86],[76.69,1536.25]],
    [[76.48,1537.18],[77.75,1537.52],[79.34,1538.27],[81.44,1538.39]],
    [[81.2,1532.92],[82.23,1533.55],[83.78,1533.63],[85.44,1534.59]],
    [[66.07,1523.55],[67.86,1524.45],[68.89,1524.65]],
    [[67.2,1527.08],[66.98,1527.76],[67.92,1528.26],[69.02,1528.69]],
  ];
  for(const path of faultLines){
    if(path.every(point=>clear(point,.045)))art.path(path,.073,-.285,'#908572');
  }
  const seed=seededRandom(151498);
  for(const group of [[67.8,1523.9],[70,1527.01],[72.63,1521.2],[76.3,1525.71],[78.87,1528.52],[74.63,1533.32],[80.71,1538.47]]){
    for(let i=0;i<12;i++){
      const point:MapPoint=[group[0]+(seed()-.5)*1.75,group[1]+(seed()-.5)*1.65];
      if(!clear(point,.25))continue;
      const y=art.floor(...point)-.33,size=.086+seed()*.17;
      if(i%4===0)art.ellipsoid(...point,y+.135,size,.074,size*.78,'#7d8166');
      else art.rock(...point,size,.066+seed()*.16,y,i%3?'#a59a85':'#998d7a',seed()*6.28,'granite');
    }
    yield;
  }
}

export function* pahadiShareef(art:SiteArt) {
  const {main,entranceHall,lowerHall,eastHall,terraceWing,annex,summitCourt}=buildings;
  const courtLevel=platform(art,summitCourt,.025);
  const mainFloor=building(art,main,.86,plaster,trim,courtLevel+.095);
  const east=edgeFacing(walls(art,main),1,0);
  east.ledge(.015,.985,mainFloor,mainFloor+.186,.035,green);
  for(const t of [.13,.37,.63,.87]){
    doorOn(art,east,t,mainFloor+.24,.145,.30,green,'#516347','round');
    east.ledge(t-.058,t+.058,mainFloor+.178,mainFloor+.204,.064,trim);
  }
  // The eastern entrance remains on the court side of the shrine.
  doorOn(art,east,.50,mainFloor+.023,.215,.41,deepGreen,'#33453b','scallop',true);
  const domeCenter:MapPoint=[71.66,1531.36],cap=mainFloor+.86;
  art.cylinder(...domeCenter,.333,.124,cap,plaster,22);
  art.cylinder(...domeCenter,.31,.06,cap+.114,green,22);
  art.dome(...domeCenter,.31,.338,cap+.169,'#658e52');
  art.cylinder(...domeCenter,.013,.113,cap+.504,'#b79b5e',8,.008);
  const flat=yard(art,71.71,1531.37,.03);
  flat.box(.30,0,.18,.12,.15,cap,trim);
  const flag=flat.at(-.47,-.12);
  art.cylinder(...flag,.007,.38,cap,'#7c7667',6);
  art.surface([at(flag,cap+.38),at([flag[0]-.22,flag[1]-.027],cap+.343),
    at([flag[0]-.17,flag[1]-.017],cap+.25),at(flag,cap+.273)],'#587f4e');

  const entry=building(art,entranceHall,.57);
  const front=edgeFacing(walls(art,entranceHall),0,-1);
  for(const t of [.17,.37,.62,.83])doorOn(art,front,t,entry+.077,.211,.36,green,'#50634e','scallop',t===.37||t===.62);
  const approach=front.point(.42,entry,.245),threshold=front.point(.42,entry,0);
  const entryRoute:Ring=[[approach[0],approach[2]],[threshold[0],threshold[2]]];
  yield* stairs(art,entryRoute,.41,entry);
  for(const [ring,h,color] of [[lowerHall,.47,'#d9d9bc'],[eastHall,.49,'#d2ceae'],[terraceWing,.29,'#d9d8c0'],[annex,.36,'#d7d1b8']] as [Ring,number,string][]){
    const base=building(art,ring,h,color);
    const face=edgeFacing(walls(art,ring),1,-.5);
    if(face.length>.4)doorOn(art,face,.52,base+.047,Math.min(.33,face.length*.49),h*.71,green,'#5a6753','round');
    yield;
  }

  // A flat pedestrian court with separate steps up to the shrine threshold.
  const rim:Ring=[[72.81,1529.92],[73.27,1530.52],[73.29,1531.02],[74.45,1531.13],[74.49,1531.68],[72.56,1531.76]];
  for(let i=1;i<rim.length;i++){
    const a=rim[i-1],b=rim[i];
    art.beam(at(a,courtLevel+.17),at(b,courtLevel+.17),.024,'#6c7e62');
    art.beam(at(a,courtLevel+.075),at(b,courtLevel+.075),.013,'#849277');
    art.box(...a,.029,.03,.18,courtLevel,'#6e8468');
  }
  yield* stairs(art,routes.summitSteps,.40,mainFloor,courtLevel);
  porch(art,buildings.porch);
  yield* stairs(art,routes.mainApproach,approachWidth);
  const landing=routes.mainApproach.at(-1)!;
  const junction=art.floor(...landing)+.052;
  yield* stairs(art,[...routes.prayerCourt.slice(0,-1),entryRoute[0]],.38,art.floor(...entryRoute[0])+.044,junction);
  yield* stairs(art,routes.eastTerrace,.36,undefined,junction);
  for(const [x,z] of [[71.17,1528.7],[72.7,1529.85],[74.36,1531.52],[73.25,1527.95],[76.48,1529.36]])poleLight(art,x,z,.41);
  for(const [x,z] of [[71.42,1529.01],[72.77,1530.70],[74.43,1529.83]])art.uplight(x,z,2.6,5.5);
  yield* sideTerraces(art);
  yield* rockySlope(art);
}
