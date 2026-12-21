import { pointInPolygon } from './geo.mjs';
import { auto,motorbike } from './parked-two-and-three-wheelers';
import { yard } from './heritage-district-kit';
import type { Point3, Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import { distanceToRoute,hillShelves } from './hill-granite-model';

// The paved approach and lower parking loop are distinct from the historic stair.
const moulaDrive:Ring=[
  [997.19,-701.71],[996.95,-700.60],[995.87,-698.97],[993.19,-693.38],[992.07,-691.97],
  [990.76,-691.73],[989.53,-692.32],[988.00,-695.14],[987.23,-695.74],[986.32,-696.11],
  [984.86,-696.04],[984.15,-695.59],[983.53,-694.45],[983.39,-693.46],[983.31,-691.28],
  [983.55,-689.49],[983.54,-687.53],[983.34,-686.73],
];
const lowerMoulaLoop:Ring=[
  [984.38,-685.54],[984.02,-684.31],[983.18,-683.37],[982.03,-682.52],[980.23,-681.94],[978.71,-682.35],
  [977.46,-683.61],[975.80,-684.41],[974.30,-685.35],[972.80,-686.61],[971.65,-688.04],[971.16,-689.82],
];
// The lot is uphill of the gateway, between the stair approach and hairpin.
const moulaApron:Ring=[[980.43,-690.28],[981.04,-691.23],[981.98,-691.92],
  [983.66,-689.24],[984.61,-687.73],[983.36,-686.64],[981.46,-688.63]];
function* moulaParking(art:SiteArt){
  art.grade(moulaApron,.122,'#a29887');
  const bay=yard(art,981.63,-690.86,-.586);
  for(let i=0;i<6;i++){
    const u=-.735+i*.294;
    art.path([bay.at(u,-.215),bay.at(u,.21)],.014,.135,'#e6dcc1');
    if(i!==1&&i!==5)auto(art,bay,u+.147,0,i,.132);
  }
  const exit=yard(art,984,-687.63,2.5);
  auto(art,exit,-.2,0,0,.133);
  auto(art,exit,.085,0,1,.133);
  yield;
  const shed=yard(art,981.47,-689.24,1.02),roof=shed.grade(0,0)+.57;
  for(const u of [-.599,0,.599])for(const v of [-.17,.17]){
    const y=shed.grade(u,v);
    shed.box(u,v,.026,.026,roof-y,y,'#4d5c55');
  }
  shed.box(0,0,1.32,.46,.037,roof,'#658487');
  for(let i=-7;i<=7;i++)shed.box(i*.088,0,.013,.462,.008,roof+.037,'#809b99');
  for(let i=0;i<10;i++){
    const u=(i-4.5)*.117;
    motorbike(art,shed.at(u,0),.22+Math.PI+1.02,['#974739','#3a5b71','#cbc4af','#47413b'][i%4],.128);
  }
  const kiosk=yard(art,985.71,-686.01),base=kiosk.grade(0,0)+.126;
  kiosk.box(0,0,.87,.4,.48,base-.125,'#c99965');
  kiosk.box(0,.206,.63,.02,.168,base+.115,'#455751','glass');
  kiosk.box(0,.23,.73,.09,.03,base+.105,'#f5d8a0');
  kiosk.box(0,0,.96,.5,.044,base+.35,'#f9deb7');
  yield;
}

function clearMoulaApproach(x:number,z:number,r:number) {
  return distanceToRoute([x,z],moulaDrive)>r+.68 && distanceToRoute([x,z],lowerMoulaLoop)>r+.64;
}

function* rampMargins(art:SiteArt,line:Ring,width:number,retainSide:number) {
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    const q=yard(art,...a,Math.atan2(dz,dx));
    const count=Math.ceil(length/.38);
    for(let j=0;j<count;j++){
      const start=j*length/count,end=(j+1)*length/count;
      for(const side of [-1,1]){
        const v=side*(width/2+.025),low=q.grade(start,0)+.137,high=q.grade(end,0)+.137;
        const edgeA=q.grade(start,v),edgeB=q.grade(end,v);
        art.surface([q.point(start,v,edgeA-.082),q.point(end,v,edgeB-.082),
          q.point(end,v,high+.05),q.point(start,v,low+.05)],j%3===0?'#ada698':'#a29a8a');
        art.surface([q.point(start,v-.037,low+.050),q.point(end,v-.037,high+.050),
          q.point(end,v+.037,high+.050),q.point(start,v+.037,low+.050)],'#beb6a7');
        const drop=(low+high-edgeA-edgeB)*.5;
        if(side===retainSide&&drop>.233){
          art.beam(q.point(start,v,low+.18),q.point(end,v,high+.18),.033,'#878a81');
          if(j%2===0)q.box(start,v,.040,.044,.142,low+.055,'#94968d');
        }
      }
    }
    yield;
  }
}

export function* moulaTerrain(art:SiteArt,stairApproach:Ring[],structures:Ring[]) {
  // Keep the existing road grade so the painted pavement joins the nearby streets.
  art.path(moulaDrive,.65,.116,'#858881');
  art.path(lowerMoulaLoop,.63,.120,'#a09c8e');
  yield* moulaParking(art);
  yield* rampMargins(art,moulaDrive.slice(0,-3),.65,1);
  // Stop retaining walls short of the open gateway.
  yield* rampMargins(art,[[984.19,-684.91],...lowerMoulaLoop.slice(1)],.63,-1);
  const clear=(point:MapPoint,radius:number)=>
    !pointInPolygon(...point,moulaApron)&&clearMoulaApproach(...point,radius)&&stairApproach.every(route=>distanceToRoute(point,route)>radius+.47)&&
    structures.every(ring=>!pointInPolygon(...point,ring)&&distanceToRoute(point,[...ring,ring[0]])>radius+.16);
  yield* hillShelves(art,'moula',clear);
  const seams:Ring[]=[
    [[959.8,-712.0],[961.2,-714.4],[962.6,-717.16],[963.3,-719.81]],
    [[964.5,-712.87],[966.3,-715.01],[967.38,-717.51],[968.37,-720.87]],
    [[966.9,-707.93],[967.82,-710.59],[969.4,-713.58]],
    [[972.92,-717.03],[974.05,-719.01],[975.54,-720.41],[978.31,-721.09]],
    [[977.86,-714.74],[979.12,-715.73],[981.79,-716.38],[982.52,-717.49]],
    [[962.12,-698.64],[963.51,-700.81],[963.68,-703.32],[964.57,-705.86]],
    [[972.18,-679.67],[973.92,-680.93],[975.47,-681.06],[977.39,-683.32]],
  ];
  for(const path of seams){
    if(!path.every(point=>clear(point,.035)))continue;
    // Keep long fractures attached to the terrain as the dome curves beneath them.
    art.path(path,.061,-.293,'#948777');
  }
}

function reedStand(art:SiteArt,x:number,z:number,seed:number) {
  const ground=art.floor(x,z),y=ground+.098;
  for(let i=0;i<8;i++){
    const angle=seed+i*2.399,h=.12+i%4*.029;
    const u=Math.cos(angle)*.095,v=Math.sin(angle)*.102;
    const bend=Math.sin(seed+i)*.039;
    art.beam([x+u*.3,y,z+v*.3],[x+u+bend,y+h,z+v],.009,i%3===0?'#b0a076':'#6d7851');
    if(i%3===0)art.ellipsoid(x+u+bend,z+v,y+h+.015,.011,.024,.010,'#8e7756');
  }
}

function lakeBird(art:SiteArt,point:MapPoint,angle:number,kind:'egret'|'cormorant'|'swimming',height:number,spread=false) {
  const q=yard(art,...point,angle),y=height;
  const body=kind==='egret'?'#ddd8c8':'#454e4a',wing=kind==='egret'?'#eee7d5':'#58625b';
  art.ellipsoid(...point,y+.050,.054,.027,.031,body,q.angle);
  const tail=kind==='egret'?.071:.085;
  art.surface([q.point(-.035,-.018,y+.055),q.point(-tail,0,y+.062),q.point(-.035,.018,y+.055)],body);
  const head=kind==='egret'?.128:kind==='cormorant'?.119:.083;
  const neck:Point3[]=[q.point(.023,0,y+.058),q.point(.041,0,y+head*.73),q.point(.025,0,y+head*.95),q.point(.063,0,y+head)];
  for(let i=1;i<neck.length;i++)art.taperedRod(neck[i-1],neck[i],.0095,.007,body,6);
  art.ellipsoid(...q.at(.065,0),y+head,.016,.011,.012,body,q.angle);
  art.taperedRod(q.point(.074,0,y+head-.001),q.point(.115,0,y+head-.008),.006,.0017,'#ae8a57',6);
  for(const side of [-1,1]){
    if(kind!=='swimming')art.beam(q.point(-.007,side*.013,y+.033),q.point(.01,side*.019,y-.036),.007,'#756851');
    const tip=spread?q.point(-.074,side*.115,y+.122):q.point(-.065,side*.024,y+.049);
    art.surface([q.point(.027,side*.018,y+.069),q.point(-.008,side*(spread?.072:.032),y+(spread?.103:.065)),tip,
      q.point(-.043,side*(spread?.089:.026),y+.043),q.point(-.042,side*.010,y+.044)],wing);
    if(spread)for(let j=0;j<4;j++)art.beam(q.point(-.033-j*.008,side*.064,y+.085),
      q.point(-.048-j*.010,side*(.080+j*.009),y+.101+j*.005),.006,'#363e3a');
  }
}

export function* ameenpurShallows(art:SiteArt,shore:Ring) {
  // Short shelves follow the land-water edge from the survey. Keep the gaps and open water.
  for(const i of [2,3,6,11,28,31,41,44,48]){
    const a=shore[i],b=shore[i+1],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    if(length<1.25)continue;
    const inset=(t:number,w:number):MapPoint=>[a[0]+dx*t+dz*w/length,a[1]+dz*t-dx*w/length];
    const side=pointInPolygon(...inset(.5,.24),shore)?1:-1;
    const shelf:Ring=[inset(.11,-.17*side),inset(.52,-.12*side),inset(.72,-.06*side),inset(.84,.17*side),
      inset(.78,.33*side),inset(.67,.50*side),inset(.48,.69*side),inset(.36,.63*side),inset(.26,.49*side),inset(.20,.27*side)];
    art.grade(shelf,.140,i%2?'#a39982':'#aaa08a');
    for(let j=0;j<6;j++){
      const p=inset(.22+j*.103,side*(j%2===0?.17:.28));
      reedStand(art,...p,i+j);
    }
    const perch=inset(.70,-.25*side),y=art.floor(...perch);
    art.rock(...perch,.179,.097,y+.11,'#a89b85',i*.79);
    lakeBird(art,perch,i*.68,'cormorant',y+.194,true);
    const shallow=inset(.39,side*.41);
    lakeBird(art,shallow,i*.52,'egret',art.floor(...shallow)+.174);
    const water=inset(.58,side*1.06);
    if(pointInPolygon(...water,shore))lakeBird(art,water,i*.32,'swimming',art.floor(...water)+.117);
    yield;
  }
}
