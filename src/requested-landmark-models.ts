import { fatehClockTower, tennisComplex } from './fateh-maidan';
import { iciciCourt } from './office-courts';
import { addDistrictTree } from './district-tree-art';
import { buildFrontage } from './landmark-boundaries';
import { parkedCar } from './saidabad-art';
import { amityAerocity, novotelAirport, safranAircraftEngines, safranElectrical, safranMro } from './aerocity-campus-models';
import { edgeFacing, facadeMark, equipment, poleLight, roofEdge, walls, word } from './hitec-facade';
import { requestedFootprintIndex, type RequestedLandmarkKey } from './requested-landmark-places';
import { rectangularPad, exterior, frame, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { deckLight, towerCrane } from './tower-crane';
import { stadiumMast } from './stadium-lighting';
import { kmitPlayground } from './kmit-grounds';
import type { MapPoint } from './transit-data';
import geometry from './requested-landmark-footprints.json';
import { academyCampus, imaratEntrance, infinityCampus, maxQCampus } from './southern-campus-models';
import { createWaterParkActivity, wonderlaRecoilCurve } from './wonderla-activity';
import { wonderlaMidway } from './wonderla-midway';
import { banquetGrounds, parkFence, pendulumSlide, playIsland, shade, waterZone, wonderlaSupports } from './water-park-art';
import { jalaviharCenter, jalaviharFences, jalaviharPark, recoilOrigin, skyWheel, wonderlaCenter, wonderlaPark, wonderlaParking, wonderlaParkingAisles } from './wonderla-layout';

export { createWaterParkActivity };

type Part={p:Ring;h:number;holes?:Ring[]};
type Landmark=keyof typeof geometry;
const surveyed=geometry as unknown as Record<Landmark,{grounds?:Ring;parts:Omit<Part,'h'>[]}>;
function landmarkFootprints(key:Landmark) {
  const {grounds,parts}=surveyed[key];
  return {grounds,parts:parts.map((part,i)=>({...part,h:requestedFootprintIndex[key][i][1]}))};
}
const concrete='#bdb8a5',navy='#405964',garden='#85956c',water='#6eacb6';


function court(art:SiteArt,x:number,z:number,w:number,d:number,angle:number,color=garden){
  art.grade(rectangularPad(x,z,w,d,angle),.077,color);
  const outline=rectangularPad(x,z,w*.89,d*.87,angle);
  art.path([...outline,outline[0]],.043,.096,'#e0dec3');
}

function pool(art:SiteArt,ring:Ring,color=water) {
  const f=frame(ring);
  const inset=ring.map(([x,z]):MapPoint=>[f.x+(x-f.x)*.93,f.z+(z-f.z)*.91]);
  art.grade(ring,.128,'#d7c9ad');
  art.grade(inset,.163,color);
  for(let i=1;i<5;i++){
    const [a,b]=f.at(0,f.d*(i/5-.5)*.58);
    art.box(a,b,f.w*(.29+i*.08),.029,.02,art.floor(a,b)+.166,'#9ac4c5',f.angle);
  }
}

function shelter(art:SiteArt,part:Part,roof:string){
  const f=frame(part.p),y=art.floor(f.x,f.z);
  art.prism(part.p,y-.10,part.h+.12,concrete,roof,part.holes);
  for(const side of walls(art,part.p)){
    if(side.length<.85)continue;
    side.panel(.16,.84,y+.15,y+part.h*.69,navy,'glass',.023);
    if(side.length>1.5)side.panel(.49,.60,y+.185,y+part.h*.55,'#cfa874','lamp',.03);
  }
}

type OfficeStyle={base:string;glass:string;trim:string;floors:number;name?:string;wave?:boolean;voids?:boolean};

function *office(art:SiteArt,part:Part,style:OfficeStyle) {
  const f=frame(part.p),y=art.floor(f.x,f.z),top=y+part.h,floorHeight=part.h/style.floors;
  if(style.wave){
    for(let k=0;k<style.floors;k++){
      const offset=Math.sin(k*.46)*.155;
      const ring=part.p.map(([x,z]):MapPoint=>[x+offset,z+.38*offset]);
      const level=y+k*floorHeight;
      art.prism(ring,level-.02,floorHeight+.02,style.glass,style.trim);
      for(const side of walls(art,ring)){
        if(side.length<.43)continue;
        side.ledge(0,1,level+.019,level+.044,.046,style.trim);
        const bays=Math.max(2,Math.ceil(side.length/.57));
        for(let n=0;n<bays;n++){
          const a=n/bays,b=(n+.86)/bays;
          const lit=(n*7+k*3)%23===1,kick=n%4===1?.022:.012;
          side.panel(a,b,level+.07,level+floorHeight*.89,lit?'#d7bd85':n%3===0?'#456575':'#64818c',lit?'lamp':'glass',kick);
        }
      }
      if(k%3===0)yield;
    }
  }else{
    art.prism(part.p,y-.11,part.h+.11,style.base,style.trim,part.holes);
    for(const side of walls(art,part.p)){
      if(side.length<.44)continue;
      const bays=Math.max(2,Math.min(28,Math.round(side.length/.43)));
      for(let k=0;k<style.floors;k++){
        const level=y+k*floorHeight;
        const strip=style.voids&&side.length>4&&(k>=Math.round(style.floors*.25)&&k<=Math.round(style.floors*.45)||
          k>=Math.round(style.floors*.71)&&k<=Math.round(style.floors*.84));
        for(let n=0;n<bays;n++){
          const voidPanel=strip&&n>=Math.floor(bays*.51)&&n<Math.ceil(bays*.76);
          const lit=!voidPanel&&(n*17+k*13)%39===8;
          side.panel((n+.08)/bays,(n+.95)/bays,level+floorHeight*.20,level+floorHeight*.92,
            voidPanel?'#273e49':lit?'#d9bd86':n%6===3?'#78979c':style.glass,lit?'lamp':'glass',.026);
        }
        if(k%2===0)side.ledge(0,1,level+.014,level+.047,.047,style.trim);
      }
      yield;
    }
  }
  const front=edgeFacing(walls(art,part.p),.57,.81);
  const [x,,z]=front.point(.5,y,.26);
  front.ledge(.14,.86,y+.24,y+.32,.25,style.trim);
  art.uplight(x,z,4.65,10);
  roofEdge(art,part.p,top+.065,style.trim);
  equipment(art,f,0,0,Math.min(1.65,f.w*.32),Math.min(1.25,f.d*.31),top+.012,.205);
  if(style.name==='ICICI BANK'){
    // The illuminated letters sit on the upper glass spandrel above the first
    // recessed opening at the street corner, below the parapet.
    const street=walls(art,part.p)[1];
    facadeMark(street,style.name,.46,top-.62,3.69,.69,.078,'#fff9e4');
  }else if(style.name){
    const size=Math.min(.073,front.length*.7/(style.name.length*4));
    word(front,style.name,.54,top+.115,size,'#eee1b9',false,.074,'lamp');
  }
}

function* microsoftFacade(art:SiteArt,part:Part,index:number) {
  const f=frame(part.p),y=art.floor(f.x,f.z),top=y+part.h;
  const newWing=index===3,levels=newWing?5:6,step=part.h/levels;
  const base=newWing?'#687779':'#c6bda7',trim=newWing?'#b5bdb8':'#d0c7b5';
  const apron=Math.min(y-.10,...exterior(part.p).map(([x,z])=>art.floor(x,z)-.08));
  art.prism(part.p,apron,top-apron,base,newWing?'#9a9b8e':'#aeb0a1',part.holes);
  const faces=walls(art,part.p);
  const front=edgeFacing(faces,.84,.54);
  const [doorX,,doorZ]=front.point(.53,0,.46),ground=art.floor(doorX,doorZ);
  const landing=Math.max(y,ground+.025);
  for(const [i,face] of faces.entries()){
    if(face.length<.46)continue;
    const bays=Math.max(1,Math.round(face.length/.53));
    const atrium=(!newWing&&face===front)?[.40,.66]:[];
    for(let k=0;k<levels;k++){
      const low=y+k*step;
      for(let n=0;n<bays;n++){
        const a=n/bays,b=(n+1)/bays;
        const lit=(n*7+k*13+i*9+index)%23<2;
        const glass=newWing?['#6c8e8d','#576f74','#78979a'][n%3]:['#52777a','#658c87','#729c95'][n%3];
        const pier=!newWing&&(n===0||n===bays-1)&&face.length>2.5;
        if(!pier)face.panel(a+.048/bays,b-.03/bays,low+step*(newWing?.14:.36),low+step*.88,lit?'#d4b985':glass,lit?'lamp':'glass',.022);
      }
      if(newWing||k%2===0)face.ledge(0,1,low+step*.91,low+step*1.015,newWing?.065:.037,trim);
    }
    if(atrium.length){
      const [a,b]=atrium;
      face.ledge(a-.029,a,y,top+.16,.12,trim);
      face.panel(a,b,y+.022,top+.047,'#395c62','glass',.11);
      for(let n=1;n<=4;n++)face.panel(a+(b-a)*n/5,a+(b-a)*n/5+.004,y+.03,top+.04,'#a6b3aa','metal',.123);
      for(let l=1;l<levels;l++)face.panel(a,b,y+step*l,y+step*l+.024,'#a9b5ac','metal',.124);
      face.panel(a+.067,b-.067,landing+.02,landing+.42,'#d7bd85','lamp',.136);
    }
    if(i%5===0)yield;
  }
  roofEdge(art,part.p,top+.061,trim);
  if(newWing){
    for(const [x,z] of [[-1287.14,-319.5],[-1287.09,-312.63],[-1277.97,-320.25]]){
      art.box(x,z,.88,.75,.061,top,'#85906e',f.angle);
      art.box(x,z,.61,.09,.11,top+.055,'#b5b2a4',f.angle);
    }
  }else equipment(art,f,0,0,Math.min(1.2,f.w*.22),Math.min(.73,f.d*.17),top+.02,.13);
  if(index!==1){
    const t=.28,nameHeight=top-(newWing?.32:.20);
    const cell=Math.min(.052,front.length*.41/(newWing?48:36));
    const half=18.5*cell/front.length;
    front.panel(t-half,t+half,nameHeight-cell*3,nameHeight+cell*3,'#21414b','solid',.134);
    word(front,'MICROSOFT',t,nameHeight,cell,'#f7fbfd',false,.142,'lamp');
    if(newWing)word(front,'B4',t+front.textDirection*23*cell/front.length,nameHeight,cell*.78,'#ebeee4',false,.142);
  }
  front.ledge(.35,.73,landing+.46,landing+.53,.40,newWing?'#8daaaa':trim);
  if(newWing)front.panel(.44,.63,landing+.015,landing+.38,'#d4bd90','lamp',.088);
  const steps=Math.ceil((landing-ground)/.067);
  for(let i=0;i<steps;i++){
    const tread=ground+.019+(landing-ground)*(steps-i)/steps;
    front.ledge(.38,.70,tread-.076,tread,.12+.43*(i+1)/steps,'#bdb4a3');
  }
  for(const t of [.37,.72]){
    const [x,,z]=front.point(t,y,.45);
    art.uplight(x,z,3.4,9.8);
  }
}

function microsoftFacilities(art:SiteArt,parts:Part[]) {
  const [catering,kitchen,horticulture,parking,visitor,amphitheatre]=parts;
  for(const [i,part] of [catering,kitchen,horticulture,visitor].entries()){
    const f=frame(part.p),y=art.floor(f.x,f.z);
    const fronts=walls(art,part.p),front=edgeFacing(fronts,i===3?-.93:.48,i===3?.37:.87);
    const apron=Math.min(y-.13,...exterior(part.p).map(([x,z])=>art.floor(x,z)-.08));
    art.prism(part.p,apron,y+part.h-apron,i===3?'#b0b9af':'#bab19b',i===3?'#87a29e':'#a2a494');
    for(const face of fronts){
      if(face.length<.49)continue;
      const bays=Math.min(12,Math.ceil(face.length/.48));
      for(let n=0;n<bays;n++){
        const lit=(n+1)%3===0;
        face.panel((n+.15)/bays,(n+.87)/bays,y+.085,y+part.h*.81,lit?'#ccb283':'#536e70',lit?'lamp':'glass',.018);
      }
    }
    if(i!==3)equipment(art,f,0,0,Math.min(.65,f.w*.24),Math.min(.42,f.d*.34),y+part.h,.095);
    front.ledge(.23,.77,y+part.h*.71,y+part.h*.88,.22,i===3?'#89aba8':'#b7ad97');
    if(i===3)word(front,'VISITOR CENTER',.51,y+part.h*.80,Math.min(.027,front.length*.76/56),'#ecdfbd',false,.235,'lamp');
    for(const t of [.20,.82]){
      const [x,,z]=front.point(t,0,.22);
      art.uplight(x,z,1.9,5.8);
    }
  }
  const carPark=frame(parking.p),y=art.floor(carPark.x,carPark.z);
  const apron=Math.min(y-.17,...exterior(parking.p).map(([x,z])=>art.floor(x,z)-.08));
  art.prism(parking.p,apron,y+parking.h-apron,'#a2a398','#a9a99e');
  for(const face of walls(art,parking.p)){
    const bays=Math.max(2,Math.round(face.length/.49));
    for(let k=0;k<5;k++){
      const floor=y+(k+.09)*parking.h/5;
      for(let n=0;n<bays;n++){
        const lit=k===0&&n%4===1;
        face.panel((n+.105)/bays,(n+.90)/bays,floor+.045,floor+.32,lit?'#bdab85':'#465657',lit?'lamp':'solid',.028);
      }
    }
  }
  roofEdge(art,parking.p,y+parking.h+.07,'#c5c0ae');
  for(const t of [-.30,0,.30])art.box(...carPark.at(t*carPark.w,0),.12,carPark.d*.55,.011,y+parking.h+.014,'#cec5ac',carPark.angle);
  const stage=frame(amphitheatre.p),floor=art.floor(stage.x,stage.z);
  const outline=exterior(amphitheatre.p);
  art.grade(outline,.064,'#c0b294');
  for(let n=0;n<6;n++){
    const row=outline.map(([x,z]):MapPoint=>[stage.x+(x-stage.x)*(1-n*.081),stage.z+(z-stage.z)*(1-n*.081)]);
    art.path([...row,row[0]],.115,.136+n*.009,n%2===0?'#aa9b84':'#bbae96');
  }
  art.box(...stage.at(0,0),stage.w*.41,stage.d*.27,.12,floor+.13,'#9c9181',stage.angle);
  for(const u of [-.38,.38])poleLight(art,...stage.at(stage.w*u,stage.d*.28),.38);
}

// Surveyed campus roads run along the inside of this wall. The short
// returns leave entrances and existing utility structures unobstructed.
export const microsoftBoundary:Ring[]=[
  [[-1270.11,-321.6],[-1284.6,-323.05]],
  [[-1285.67,-323.16],[-1286.38,-323.23]],
  [[-1287.05,-323.3],[-1288.35,-323.43],[-1289.99,-322.94],[-1308.87,-290.65],[-1316.04,-287.82],[-1329.51,-286.74],[-1330.4,-286.23]],
  [[-1331.18,-286.54],[-1335.14,-287.15],[-1338.29,-287.43]],
  [[-1338.29,-285.22],[-1338.34,-279.47],[-1337.48,-277.28],[-1336.73,-273.96]],
  [[-1336.75,-273.19],[-1336.86,-269.12],[-1330.74,-264.27]],
  [[-1330.08,-263.74],[-1329.72,-263.46]],
  [[-1328.84,-262.76],[-1325.54,-260.14],[-1323.82,-256.86],[-1323.72,-253.93],[-1325.5,-250.24],[-1325.17,-248.65],[-1318.08,-248.52],[-1318.05,-248.6]],
  [[-1317.8,-249.32],[-1316.91,-251.85],[-1313.97,-252.69]],
  [[-1313.5,-252.83],[-1311.9,-253.29],[-1311.27,-253.1]],
  [[-1310.49,-254.58],[-1307.1,-260.33]],
  [[-1305.99,-261.35],[-1298.55,-273.33]],
  [[-1297.43,-274.97],[-1280.79,-302.42]],
  [[-1280.67,-302.61],[-1280.18,-303.42]],
  [[-1278.9,-304.85],[-1278.75,-306.57],[-1278.06,-307.72]],
  [[-1277.82,-308.11],[-1271.95,-317.88]],
  [[-1271.61,-318.65],[-1271.15,-319.86]],
];
const microsoftPlanting:Ring=[
  [-1317.65,-287.1],[-1318.85,-287],[-1320.06,-286.9],[-1321.27,-286.81],[-1322.48,-286.71],
  [-1323.69,-286.61],[-1324.9,-286.52],[-1326.1,-286.42],[-1327.31,-286.32],[-1328.52,-286.23],
  [-1337.7,-284.62],[-1337.72,-283.33],[-1337.74,-282.03],[-1337.8,-280.7],[-1337.73,-279.38],
  [-1334.69,-277.67],[-1335.72,-276.7],[-1327.6,-262.52],[-1318.65,-249.12],[-1318.09,-250.28],
  [-1316.64,-252.54],[-1315.47,-252.88],[-1314.31,-253.21],[-1308.66,-258.85],[-1308.04,-259.9],
  [-1297.7,-275.66],[-1297.07,-276.7],[-1296.44,-277.74],[-1295.81,-278.78],[-1295.18,-279.82],
  [-1294.55,-280.85],[-1293.92,-281.89],[-1293.29,-282.93],[-1292.66,-283.97],[-1292.03,-285.01],
  [-1291.4,-286.04],[-1290.77,-287.08],[-1290.14,-288.12],[-1289.51,-289.16],[-1288.89,-290.2],
  [-1288.26,-291.24],[-1287.63,-292.27],[-1287,-293.31],[-1286.37,-294.35],[-1285.74,-295.39],
  [-1285.11,-296.43],[-1284.48,-297.46],[-1283.85,-298.5],[-1283.22,-299.54],[-1282.59,-300.58],
  [-1281.96,-301.62],[-1280.7,-303.69],
  [-1301.58,-295.64],[-1300.35,-297.98],[-1297.89,-295.64],[-1290.51,-293.3],
  [-1289.28,-295.64],[-1289.28,-294.47],[-1288.05,-296.81],[-1288.05,-295.64],
  [-1284.36,-307.34],[-1283.13,-307.34],[-1283.13,-305],
];

function* microsoft(art:SiteArt) {
  yield* buildFrontage(art,microsoftBoundary,{
    masonry:'#98947e',cap:'#d2c8af',iron:'#384f54',base:.138,rail:.129,pitch:1.59,picketSpacing:.16,
  });
  for(const [i,[x,z]] of microsoftPlanting.entries()){
    const palm=i%5===2;
    art.tree(x,z,palm?1.07:.69+.07*(i%4),['#557855','#6d8956','#447358'][i%3],palm,'canopy');
    if(i%8===7)yield;
  }
  for(const run of microsoftBoundary){
    for(const [x,z] of [run[0],run[run.length-1]]){
      const y=art.floor(x,z);
      art.box(x,z,.122,.122,.325,y,'#bdbba8');
      art.box(x,z,.102,.102,.035,y+.325,'#f4dcab',0,'lamp');
      art.box(x,z,.139,.139,.022,y+.36,'#516267');
    }
  }
  // A low planted island keeps sight lines open on the entry roundabout.
  const island=oval(-1283.03,-304.9,.89,.88,24);
  art.grade(island,.066,'#78915e');
  art.path([...island,island[0]],.058,.081,'#d0c8b5');
  art.grade(oval(-1283.03,-304.9,.59,.58,20),.083,'#598252');
  const {parts}=landmarkFootprints('microsoft');
  for(let i=0;i<4;i++)yield* microsoftFacade(art,parts[i],i);
  microsoftFacilities(art,parts.slice(4));
  yield;
  const links:Ring[]=[
    [[-1316.11,-281.44],[-1316.11,-282.59],[-1315.24,-284.12],[-1313.69,-285.23],[-1310.61,-285.93],[-1308.15,-284.73],[-1306.84,-284.12],[-1304.16,-284.40],[-1303.06,-286.13],[-1299.53,-287.11]],
    [[-1299.53,-287.11],[-1297.65,-286],[-1297.21,-285.37],[-1296.87,-283.27],[-1297.69,-281.63],[-1301.18,-280.02]],
    [[-1337.22,-284.84],[-1337.55,-279.64],[-1336.84,-278.76],[-1328.4,-274.59],[-1326.73,-276.35],[-1325.68,-278.48]],
  ];
  for(const path of links)art.path(path,.18,.085,'#c4b69d');
  const courts:Ring[]=[
    [[-1295.87,-309.64],[-1293.65,-308.39],[-1292.93,-309.67],[-1295.14,-310.92]],
    [[-1299.28,-304.12],[-1297.65,-303.21],[-1295.72,-306.67],[-1297.36,-307.58]],
    [[-1294.81,-311.37],[-1292.6,-310.14],[-1291.82,-311.55],[-1294.02,-312.78]],
  ];
  for(const [i,outline] of courts.entries()){
    const f=frame(outline);
    art.grade(outline,.084,i===2?'#d6be96':i===1?'#709d91':'#a77966');
    court(art,f.x,f.z,f.w*.84,f.d*.82,f.angle,i===2?'#cab18b':i===1?'#759f96':'#b8826a');
    art.path([f.at(0,-f.d*.40),f.at(0,f.d*.40)],.022,.101,'#e2d4b5');
    for(const u of [-.52,.52])poleLight(art,...f.at(f.w*u,f.d*.49),.60);
  }
  for(let a=0;a<8;a++)for(let b=0;b<8;b++){
    art.grade(rectangularPad(-1295.20+(a-3.5)*.09,-284.94+(b-3.5)*.09,.089,.089),.09,(a+b)%2===0?'#e0d7bc':'#586668');
  }
  for(const [i,[x,z]] of [[-1336.9,-277.47],[-1330.7,-275.1],[-1326.7,-284.99],[-1325.22,-278.48],
    [-1315.68,-282.52],[-1311.05,-284.72],[-1309.1,-283.3],[-1305.74,-284.96],[-1301.88,-285.7],
    [-1298.1,-283.72],[-1293.34,-284.9],[-1281.7,-306.62],[-1289.04,-303.46]].entries()){
    art.tree(x,z,i%3===0?1.19:.92,i%2===0?'#718e63':'#74875e',i%3===0);
    if(i%2===0)poleLight(art,x+.34,z+.19,.47);
  }
  const bridgeA:Point3=[-1287.08,art.floor(-1287.08,-312.66)+.96,-312.66];
  const bridgeB:Point3=[-1286.69,art.floor(-1286.69,-309.38)+1.03,-309.38];
  art.beam(bridgeA,bridgeB,.128,'#a9b6af',.31);
  for(const dx of [-.15,.15]){
    art.beam([bridgeA[0]+dx,bridgeA[1]+.29,bridgeA[2]],[bridgeB[0]+dx,bridgeB[1]+.29,bridgeB[2]],.032,'#839697');
    for(let i=0;i<=8;i++){
      const t=i/8;
      const [x,h,z]=bridgeA.map((v,n)=>v+(bridgeB[n]-v)*t);
      art.beam([x+dx,h,z],[x+dx,h+.29,z],.026,'#829591');
    }
  }
}

function *waverock(art:SiteArt) {
  const {parts}=landmarkFootprints('waverock');
  for(const [i,part] of parts.entries()){
    yield* office(art,part,{base:'#687f84',glass:'#648591',trim:'#a1afb0',
      floors:i===0?10:19,wave:true,name:i===0?'WAVEROCK':undefined});
  }
}

function *icici(art:SiteArt) {
  const {parts,grounds}=landmarkFootprints('icici');
  art.grade(grounds!,.073,'#a8ae8d');
  yield* office(art,parts[0],{base:'#567482',glass:'#4f7689',trim:'#8195a0',floors:25,name:'ICICI BANK',voids:true});
  // The service lane passes through the narrow connector between the
  // annex wings. Keep its roof continuous and open the ground storey.
  const annex=parts[1],p=annex.p;
  const cut=(f:number):MapPoint=>[p[1][0]+f*(p[2][0]-p[1][0]),p[1][1]+f*(p[2][1]-p[1][1])];
  const left=cut(.755),right=cut(.98);
  shelter(art,{...annex,p:[p[0],p[1],left,...p.slice(18)]},'#a8a99e');
  shelter(art,{...annex,p:[right,...p.slice(2,16)]},'#a8a99e');
  const bridge=[left,right,...p.slice(15,19)];
  const level=Math.max(...bridge.map(([x,z])=>art.floor(x,z)))+.73;
  art.prism(bridge,level,annex.h-.71,concrete,'#a8a99e');
  art.glow(...right,level-.05,1.7,3);
  const f=frame(parts[0].p),y=art.floor(f.x,f.z);
  for(const v of [-.42,.42])for(const u of [-.37,-.12,.14,.37]){
    const [x,z]=f.at(u*f.w,v*f.d);
    art.box(x,z,.18,.22,.84,y-.02,'#d4d0bc',f.angle);
  }
  yield* iciciCourt(art);
}

function* googleHoarding(art:SiteArt,line:Ring){
  // Both ends of the run meet the access drive. Sheet bottoms follow the terrain.
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],length=Math.hypot(u-x,v-z);
    const sections=Math.ceil(length/.38),angle=Math.atan2(v-z,u-x);
    const point=(t:number,h:number):Point3=>{
      const a=x+t*(u-x),b=z+t*(v-z);
      return [a,art.floor(a,b)+h,b];
    };
    for(let j=0;j<sections;j++){
      const a=j/sections,b=(j+1)/sections;
      const face=[point(a,-.018),point(b,-.018),point(b,.321),point(a,.321)];
      const color=(i+j)%2?'#e1e4de':'#336ba2';
      art.surface(face,color);
      art.surface(face.reverse(),color);
      for(let rib=0;rib<4;rib++){
        const [px,y,pz]=point(a+rib/(4*sections),.012);
        art.box(px,pz,.014,.023,.31,y,rib?color:'#637787',-angle);
      }
    }
    art.beam(point(0,.323),point(1,.323),.026,'#b9c2c1');
    if(i%3===0)yield;
  }
  for(const [x,z] of [line[0],line[line.length-1]]){
    const y=art.floor(x,z);
    art.box(x,z,.095,.095,.43,y,navy);
    art.box(x,z,.106,.106,.05,y+.43,'#ffe3ab',0,'lamp');
    art.glow(x,z,y+.46,1.8,3.2);
  }
}

function *google(art:SiteArt) {
  const {parts,grounds}=landmarkFootprints('google');
  const main=parts[0],f=frame(main.p),y=art.floor(f.x,f.z);
  if(grounds){
    art.grade(grounds,.098,'#ba9e7e');
    art.path([[-1298.48,-130.91],[-1297.92,-131.75],[-1297.22,-133.09]],.8,.113,'#8b8377');
    yield* googleHoarding(art,grounds);
  }
  const heart=oval(f.x-.14,f.z+.22,3.05,3.25,22,.21);
  const edges=exterior(main.p),faces=walls(art,main.p);
  art.prism(main.p,y-.15,.33,'#a49b89','#b4a891');
  for(let level=0;level<10;level++){
    const floor=y+.18+level*.426;
    art.prism(main.p,floor,.092,'#bdb6a6','#c5bca8',[heart]);
    for(const [i,[x,z]] of edges.entries()){
      art.box(x,z,.15,.17,.426,floor,'#bab09e');
      const [a,b]=edges[(i+1)%edges.length];
      art.box((x+a)/2,(z+b)/2,.132,.14,.426,floor,'#b7ad98');
      if(level===9&&i%5===0)deckLight(art,x,z,floor+.426);
      if(level<4&&i%4===1){
        faces[i]?.panel(.05,.86,floor+.09,floor+.38,'#6d8d92','glass',.012);
      }
    }
    for(const [x,z] of heart.filter((_,i)=>i%3===0))art.box(x,z,.14,.12,.418,floor,'#aca895');
    if(level%2===0)yield;
  }
  const [cx,cz]=[f.x,f.z];
  // The two laydown strips sit inside the hoarding, outside the floor plates.
  towerCrane(art,-1298.15,-135.5,y+6.37-art.floor(-1298.15,-135.5),.18,'#d7a456',5.23);
  towerCrane(art,-1280.11,-141.16,y+6.13-art.floor(-1280.11,-141.16),-2.72,'#d7a456',4.98);
  for(const part of parts.slice(1))shelter(art,part,'#8c9b90');
  for(const [x,z] of [[cx-9,cz],[cx-5.4,cz+8],[cx+3,cz+8.5]])art.uplight(x,z,5,11);
}

function hardRockSign(art:SiteArt,x:number,z:number,y:number,angle:number,guitar=false) {
  const dx=Math.cos(angle),dz=-Math.sin(angle);
  const pos=(u:number,h:number,n=0):Point3=>[x+u*dx-n*dz,y+h,z+u*dz+n*dx];
  if(guitar){
    const body:[number,number][]=[[-.18,.04],[-.34,.19],[-.34,.49],[-.22,.64],[-.12,.55],[.04,.68],[.25,.56],[.26,.32],[.14,.17],[.02,.08]];
    art.box(x,z,.33,.27,.07,y-.045,'#555b58',angle);
    art.surface(body.map(([u,h])=>pos(u,h)),'#963e40');
    for(let n=0;n<body.length;n++)art.beam(pos(...body[n],.015),pos(...body[(n+1)%body.length],.015),.035,'#c07b62');
    art.beam(pos(-.043,.48),pos(.31,1.18),.094,'#ac8063');
    art.beam(pos(-.034,.49,.049),pos(.30,1.16,.048),.028,'#493d3b');
    for(let i=0;i<7;i++){
      const t=i/8;
      art.beam(pos(.09+.21*t,.71+.41*t,.064),pos(.16+.21*t,.67+.41*t,.064),.009,'#d6b78e');
    }
    art.glow(x,z,y+.46,3.4,8);
  }
  const center=guitar?.35:.10,r=guitar?.15:.22;
  const disc=(radius:number,depth:number)=>Array.from({length:20},(_,i)=>pos(Math.cos(i*Math.PI/10)*radius,center+Math.sin(i*Math.PI/10)*radius,depth));
  if(guitar){
    // The roadside face of the freestanding guitar carries a second badge.
    art.surface(disc(r*1.14,.07),'#422631');
    (art.signs??=[]).push({caption:'HARD ROCK CAFE',lit:true,color:'#ffce75',
      a:pos(-.222,center-.146,.082),b:pos(.222,center-.146,.082),c:pos(-.222,center+.146,.082)});
    return;
  }
  art.surface(disc(r,.047),'#704044');
  art.surface(disc(r*.84,.051),'#e7b168','lamp');
  art.surface([pos(-r*.89,center-.034,.056),pos(r*.89,center-.034,.056),
    pos(r*.89,center+.034,.056),pos(-r*.89,center+.034,.056)],'#713e43');
}


function* hardrock(art:SiteArt) {
  // Magma owns the office tower. This place owns the entrance and the Rock Shop.
  const {p}=surveyed.hardrock.parts[0];
  const front=edgeFacing(walls(art,p),.77,.64);
  const center=.365, start=.244, end=.484;
  const [entryX,,entryZ]=front.point(center,0,.42);
  const y=art.floor(entryX,entryZ)+.04;
  const turn=Math.atan2(front.nx,front.nz);
  front.panel(start,end,y+.018,y+.651,'#494948','solid',.15);
  for(let bay=0;bay<8;bay++){
    const a=start+(end-start)*bay/8,b=start+(end-start)*(bay+1)/8;
    const panels=bay===3||bay===4;
    front.panel(a+.002,b-.004,y+.055,y+.499,panels?'#435a62':'#6c8589','glass',.174);
    if(!panels)front.panel(a+.006,b-.008,y+.14,y+.32,['#a1704b','#927660','#c4a375'][bay%3],'window-light',.179);
    front.panel(a+.003,b-.005,y+.512,y+.537,'#41494a','metal',.205);
  }
  for(const focus of [.345,.369]){
    front.panel(focus,focus+.004,y+.13,y+.317,'#bcc4b9','metal',.194);
  }
  front.ledge(start-.003,end+.002,y+.548,y+.673,.34,'#53483c');
  // Raised enamel medallion spans the canopy fascia. Keep a separate
  // typeset line to either side so the round mark can use its full height.
  front.panel(center-.039,center+.039,y+.43,y+1.08,'#36232a','solid',.361);
  facadeMark(front,'HARD ROCK CAFE',center,y+.752,.97,.62,.379,'#ffce75');
  facadeMark(front,'HARD ROCK',.284,y+.61,.87,.113,.357,'#f5cc84',true,null);
  facadeMark(front,'CAFE',.448,y+.61,.54,.113,.357,'#f5cc84',true,null);
  word(front,'ROCK SHOP',.294,y+.456,.021,'#db6954',false,.186,'lamp');
  word(front,'COLLECTIBLES',.436,y+.456,.016,'#db6954',false,.186,'lamp');
  const [x,,z]=front.point(.454,y,.72);
  hardRockSign(art,x,z,art.floor(x,z)+.06,turn-.56,true);

  const apron=[front.point(start,y,.15),front.point(end,y,.15),front.point(end,y,1.01),front.point(start,y,1.01)]
    .map(([x,,z]):MapPoint=>[x,z]);
  art.grade(apron,.052,'#a79e91');
  const [ax,,az]=front.point(center,0,.26),[bx,,bz]=front.point(center,0,1.02);
  art.path([[ax,az],[bx,bz]],.61,.060,'#c3bbb0');
  for(const t of [.26,.475]){
    const [x,,z]=front.point(t,0,.64);
    const base=art.floor(x,z)+.054;
    art.cylinder(x,z,.098,.088,base,'#8d8d83',8);
    art.cylinder(x,z,.085,.043,base+.072,'#64794e',8);
  }
  for(const t of [.279,center,.450]){
    const [x,,z]=front.point(t,0,.29);
    art.box(x,z,.08,.064,.013,y+.548,'#ecd3a1',turn,'lamp');
    art.glow(x,z,y+.32,1.65,2.7);
  }
  yield;
}

function* gvk(art:SiteArt) {
  const part=landmarkFootprints('gvk').parts[0],f=frame(part.p),y=art.floor(f.x,f.z),top=y+part.h;
  const faces=walls(art,part.p),front=edgeFacing(faces,-.86,.51);
  art.prism(part.p,y-.34,part.h+.34,'#b7b0a1','#bbb4a7');
  const streetFaces=faces.filter(face=>face.nx<-.43||face.nz>.63);
  const mullion='#798b83',tone=['#577674','#608983','#72968e','#8fa39a'];
  for(const [n,side] of faces.entries()){
    if(side.length<.27)continue;
    const street=streetFaces.includes(side),cols=Math.max(1,Math.round(side.length/(street?.31:.52)));
    if(street){
      side.panel(0,1,y+.19,top-.13,'#547470','glass',.016);
      for(let level=0;level<6;level++){
        const low=y+.25+level*(part.h-.46)/6;
        for(let bay=0;bay<cols;bay++){
          const a=(bay+.031)/cols,b=(bay+.968)/cols;
          side.panel(a,b,low,low+(part.h-.67)/6,tone[(bay*13+n+level*7)%4],'glass',.033);
          if((bay*7+n+level*3)%13<3){
            side.panel(a+.015/cols,b-.015/cols,low+.039,low+.205,'#dfc494','window-light',.036);
          }
          side.panel(b,b+.022/cols,low-.025,low+(part.h-.48)/6,mullion,'metal',.044);
        }
        side.ledge(0,1,low-.048,low-.012,.060,'#95a69b');
      }
      side.ledge(0,1,top-.157,top-.069,.069,'#b7b4a4');
      side.panel(.008,.992,top-.094,top-.076,'#d6d8d0','metal',.074);
    }else{
      for(let level=0;level<4;level++){
        const low=y+.44+level*.315;
        for(let bay=0;bay<cols;bay++){
          const a=(bay+.16)/cols,b=(bay+.85)/cols;
          side.panel(a,b,low,low+.148,'#707978','glass',.031);
          side.ledge(a-.022,b+.022,low-.032,low+.002,.056,'#c2b9a8');
          if((bay+level*5+n)%11===0)side.panel(a+.014/cols,b-.014/cols,low+.018,low+.133,'#c7ad87','window-light',.038);
        }
      }
    }
    if(n%3===1)yield;
  }

  const signY=top-.32;
  front.ledge(.22,.77,signY-.208,signY+.21,.116,'#ebeae0');
  facadeMark(front,'GVK ONE',.495,signY,front.length*.51,.37,.128,'#b42428');
  const turn=Math.atan2(front.nx,front.nz);
  const [entryX,,entryZ]=front.point(.45,0,.63),ey=art.floor(entryX,entryZ)+.085;
  art.grade([[-178.95,-158.94],[-178.31,-159.28],[-175.87,-155.41],[-176.31,-155.01]],.122,'#bcb4a6');
  front.ledge(.10,.76,ey+.50,ey+.656,.525,'#9f9c90');
  front.ledge(.10,.76,ey+.643,ey+.681,.536,'#c8c5b3');
  front.panel(.118,.742,ey+.505,ey+.520,'#e3c891','lamp',.531);
  for(let bay=0;bay<9;bay++){
    const a=.125+bay*.068,b=a+.062;
    front.panel(a,b,ey+.021,ey+.477,'#547676','glass',.093);
    if(bay%3!==1)front.panel(a+.007,b-.007,ey+.131,ey+.354,'#b7b895','window-light',.108);
    front.panel(a-.002,a+.002,ey+.013,ey+.475,'#b9b6a9','metal',.115);
  }
  for(const t of [.125,.716]){
    const [x,,z]=front.point(t,ey,.456),g=art.floor(x,z);
    art.cylinder(x,z,.064,ey+.51-g,g,'#b8b0a1',10);
    art.glow(x,z,ey+.47,2.2,5.8);
  }
  for(const n of [0,1,2]){
    const [x,,z]=front.point(.45,ey,.407+n*.090);
    art.grade(rectangularPad(x,z,front.length*.66,.092,turn),.159-n*.019,'#c7bfb0');
  }
  const [ax,,az]=front.point(.46,0,.76);
  art.path([[ax,az],[-177.82,-156.48]],.36,.149,'#c9c0ad');

  const cafe=streetFaces.filter(side=>side.nz>.47).reduce((best,side)=>{
    const distance=(face:typeof front)=>{
      const [x,,z]=face.point(.5,y);
      return Math.hypot(x+172.65,z+152.16);
    };
    return distance(side)<distance(best)?side:best;
  },front);
  const [x,,z]=cafe.point(.50,0,.079),cy=art.floor(x,z);
  cafe.ledge(.04,.96,cy+.42,cy+.538,.17,'#725e4d');
  cafe.panel(.10,.90,cy+.037,cy+.43,'#675955','glass',.103);
  hardRockSign(art,x,z,cy+.68,Math.atan2(cafe.nx,cafe.nz));
  word(cafe,'HARD ROCK',.50,cy+.793,.010,'#efd097',false,.147);
  word(cafe,'CAFE',.50,cy+.706,.009,'#6a433b',false,.147);
  art.glow(x,z,cy+.55,2.4,6);
  yield;

  // Keep the street-edge forecourt open and fence the service side only.
  const southApron:Ring=[[-177.30,-155.12],[-173.59,-150.24],[-172.34,-150.24],[-171.47,-150.80],[-170.83,-153.31],
    [-171.15,-157.51],[-173.0,-159.33],[-173.20,-163.20],[-175.08,-164.14]];
  art.path(southApron,.58,.116,'#888780');
  art.path([[-179.99,-165.06],[-178.42,-164.26],[-179.07,-161.11],[-179.11,-159.36],
    [-178.88,-158.15],[-177.30,-155.12],[-178.06,-154.54]],.43,.110,'#918d82');
  art.path([[-178.43,-164.30],[-177.24,-165.96],[-175.66,-166.58],[-174.63,-166.39],[-175.08,-164.14]],.45,.111,'#8b8b82');
  art.path([[-175.66,-166.58],[-175.51,-167.41]],.43,.110,'#8b8b82');
  yield* buildFrontage(art,[
    [[-174.99,-166.77],[-173.98,-165.99],[-173.47,-164.85],[-172.94,-162.51],[-172.64,-159.52],
      [-170.61,-157.15],[-170.35,-154.26],[-170.69,-151.39],[-171.35,-150.24],[-172.55,-149.92],[-173.89,-150.09],[-175.95,-152.51]],
  ],{masonry:'#a79f90',cap:'#c3bcac',iron:'#585f59',base:.128,rail:.058,pitch:.81});
  for(const [tx,tz,seed] of [[-179.29,-162.88,4],[-179.58,-161.71,7],[-179.54,-160.43,5],
    [-178.21,-155.71,1],[-177.45,-154.40,2],[-173.1,-150.44,3],[-170.39,-153.20,9],[-173.80,-164.89,11]]){
    const g=art.floor(tx,tz);
    art.prism(oval(tx,tz,.192,.113,14),g,.112,'#b2a892','#777757');
    if(seed%2===0)addDistrictTree(art,tx,tz,.55,2,seed);
    else art.ellipsoid(tx,tz,g+.187,.14,.113,.10,'#69805b');
    art.uplight(tx,tz,2.1,6);
  }
  const ramp:Ring=[[-171.63,-152.28],[-171.28,-152.52],[-171.11,-153.68],[-171.43,-153.61]];
  const ry=art.floor(-171.43,-152.71);
  art.grade(ramp,.145,'#626764');
  art.path([[-171.47,-152.45],[-171.25,-153.64]],.019,.157,'#dabe77');
  art.box(-171.39,-152.86,.55,.20,.13,ry+.40,'#bbb2a4',1.23);
  art.glow(-171.38,-152.91,ry+.38,1.8,5);
  for(const [tx,tz,heading] of [[-172.19,-150.53,1.93],[-171.14,-154.79,1.59],[-175.91,-166.18,.48]]){
    parkedCar(art,tx,tz,heading,tx<-174?'#ad824d':'#bfc4c4');
  }

  roofEdge(art,part.p,top+.043,'#c5bdad');
  const skylight:Ring=[[-175.43,-162.55],[-174.31,-162.58],[-174.09,-157.77],[-175.41,-157.69]];
  art.prism(skylight,top,.145,'#7d817a','#6c8688');
  const lightFaces=walls(art,skylight),long=edgeFacing(lightFaces,-1,0);
  long.panel(.04,.96,top+.019,top+.134,'#8faaa5','glass',.031);
  for(let n=0;n<18;n++){
    const z=-162.34+n*.258;
    art.box(-174.78,z,1.23,.019,.019,top+.149,'#bac2b6',0,'metal');
  }
  for(const tx of [-175.27,-174.80,-174.34])art.box(tx,-160.15,.022,4.58,.024,top+.148,'#9ea69b',0,'metal');
  for(const [tx,tz,w,d] of [[-176.09,-162.05,.57,1.16],[-175.93,-159.94,.66,1.11],
    [-174.06,-156.70,.88,.56],[-172.97,-155.61,.83,1.09],[-172.34,-153.95,.67,.86],[-176.29,-164.14,.62,.80]]){
    art.box(tx,tz,w,d,.106,top,'#a7a08f');
    for(let i=0;i<3;i++){
      const dz=tz+(i-1)*d*.27;
      art.box(tx,dz,w*.76,d*.217,.078,top+.105,'#8f9186');
      art.cylinder(tx,dz,d*.065,.015,top+.184,'#606c69',8);
    }
  }
}

function *kmit(art:SiteArt) {
  const {parts,grounds}=landmarkFootprints('kmit');
  const northCourt:Ring=[[272.53,72.29],[276.96,73.61],[275.29,77.97],[271.57,76.86]];
  art.grade(northCourt,.126,'#cdb894');
  art.grade(grounds!,.109,'#c7b291');
  const playground=kmitPlayground;
  art.grade(playground,.118,'#bfa97d');
  art.path([...playground,playground[0]],.13,.127,'#d5c19c');
  art.path([[266.03,86.16],[266.57,85.21],[267.74,84.76],[269.05,85.09]],.27,.131,'#d1c2a6');
  court(art,264.95,86.43,1.88,2.75,-.19,'#638b76');
  art.grade(rectangularPad(264.95,86.43,1.05,1.62,-.19),.090,'#68858b');
  for(const z of [85.91,86.95])art.grade(oval(264.95,z,.26,.208,16,-.19),.094,'#b69a62');
  const middleLine=rectangularPad(264.95,86.43,1.60,.021,-.19);
  art.grade(middleLine,.101,'#e3d8bd');
  for(const side of [-1,1]){
    const z=86.43+side*1.23,x=264.95-side*.235,g=art.floor(x,z)+.085;
    art.cylinder(x,z,.018,.36,g,'#777c70',7);
    art.box(x,z,.15,.025,.079,g+.31,'#dfd7c2',-.19);
  }
  court(art,264.15,89.88,2.11,2.79,-.19,'#aa8269');
  art.path([[272.1,75.66],[275.8,76.78]],.30,.135,'#d7c3a7');
  art.path([[269.05,85.09],[271.1,85.38],[273.95,85.9],[275.55,86.1]],.34,.126,'#c9bca4');
  art.path([[272.6,76.92],[274.08,77.42],[276.18,78.13],[277.14,78.28]],.33,.124,'#cbbaa0');
  for(const [index,part] of parts.entries()){
    const f=frame(part.p),y=art.floor(f.x,f.z),top=y+part.h;
    const apron=Math.min(y-.09,...exterior(part.p).map(p=>art.floor(...p)-.07));
    const redRoof=index===2||index===4;
    art.prism(part.p,apron,top-apron,index>5?'#c8bcad':'#d8c9ae',redRoof?'#a27662':'#b6ae9a',part.holes);
    const faces=walls(art,part.p),facade=edgeFacing(faces,index===1?-.25:-.15,index===1?1:-1);
    for(const side of faces){
      const bays=Math.max(1,Math.round(side.length/.42)),levels=part.h>.8?Math.round(part.h/.41):1;
      for(let i=0;i<bays;i++)for(let k=0;k<levels;k++){
        const step=(part.h-.13)/levels,h=y+.12+k*step,lit=(i+2*k+index)%7===1;
        side.panel((i+.17)/bays,(i+.80)/bays,h,h+step*.54,'#677979','glass');
        if(lit)side.panel((i+.20)/bays,(i+.77)/bays,h+.015,h+step*.49,'#d7b481','window-light',.022);
        side.ledge(i/bays,(i+.95)/bays,h-.045,h-.018,.046,'#ad8974');
      }
      side.ledge(0,1,top-.10,top-.045,.065,redRoof?'#a9876c':'#c2b299');
    }
    if(index===1){
      facade.ledge(.18,.86,y+.61,y+.76,.52,'#d9d0b9');
      facade.ledge(.16,.88,y+.045,y+.13,.63,'#a7977f');
      facade.panel(.25,.74,y+.15,y+.58,'#5c5c50','glass',.046);
      for(const t of [.24,.41,.63,.80]){
        const [x,,z]=facade.point(t,y,.43);art.cylinder(x,z,.049,.57,y+.105,'#e2d5b9',9);
        art.cylinder(x,z,.071,.048,y+.105,'#d3bfa1',9);
      }
      const [x,,z]=facade.point(.50,y,1.1),at=art.floor(x,z)+.12;
      art.box(x,z,.24,.25,.18,at,'#a79d87');
      art.cylinder(x,z,.046,.21,at+.18,'#66594e',8,.051);
      art.ellipsoid(x,z,at+.413,.046,.060,.042,'#715e50');
      word(facade,'SARDAR PATEL AUDITORIUM',.52,y+.69,Math.min(.023,facade.length/142),'#6f5547',false,.536);
    }else if(index===0){
      facade.ledge(.24,.69,y+.55,y+.64,.33,'#b6a091');
      word(facade,'KMIT',.47,y+.76,.040,'#774b42',false,.045);
    }
    if(index===0||index===1||index===2){
      const [x,,z]=facade.point(.61,y,.69);art.uplight(x,z,3.7,9);
    }
    roofEdge(art,part.p,top+.03,redRoof?'#ad806c':'#c6b99f');
    if(f.w>2.4&&f.d>1.7&&index>5)equipment(art,f,0,0,.62,.51,top+.03,.09);
    yield;
  }
  for(const [x,z] of [[269.25,84.88],[272.52,86.56],[275.13,87.44],[274.09,76.95],[272.01,75.99]] as MapPoint[])poleLight(art,x,z,.41);
  for(const [x,z] of [[271.4,86.67],[275.62,87.29],[275.86,74.21],[272.45,76.34]] as MapPoint[]){
    art.box(x,z,.50,.26,.065,art.floor(x,z)+.12,'#a49982',-.28);
    art.box(x,z,.42,.20,.018,art.floor(x,z)+.187,'#71845e',-.28);
  }
}

function *stadium(art:SiteArt) {
  const {parts,grounds}=landmarkFootprints('stadium');
  art.grade(grounds!,.069,'#b2a88d');
  const perimeter=exterior(parts[0].p),x=88.64,z=62.85;
  const inside=perimeter.slice(11,38),outside=[...perimeter.slice(38),...perimeter.slice(0,11)];
  const outline=(ring:Ring,dx:number,dz:number)=>{
    let closest=Infinity;
    for(let j=0;j<ring.length;j++){
      const [ax,az]=ring[j],[bx,bz]=ring[(j+1)%ring.length];
      const ux=bx-ax,uz=bz-az,a=ax-x,b=az-z,det=dx*uz-dz*ux;
      const r=(a*uz-b*ux)/det,t=(a*dz-b*dx)/det;
      if(r>0&&t>=0&&t<=1)closest=Math.min(r,closest);
    }
    return closest;
  };
  const interval=72;
  const rays=Array.from({length:interval},(_,i)=>{
    const angle=i/interval*Math.PI*2,dx=Math.cos(angle),dz=Math.sin(angle);
    const start=outline(inside,dx,dz),end=outline(outside,dx,dz);
    return {dx,dz,start,width:Math.max(.48,end-start)};
  });
  const at=(i:number,t:number):MapPoint=>{
    const {dx,dz,start,width}=rays[i];
    const radius=start+width*t;
    return [x+dx*radius,z+dz*radius];
  };
  const row=(t:number):Ring=>Array.from({length:interval},(_,i)=>at(i,t));
  const inner=row(0),outer=row(1);
  const field=art.floor(x,z)+.09;
  const apron=Math.min(...outer.map(p=>art.floor(...p)))-.11;
  const rim=Math.max(field,...outer.map(p=>art.floor(...p)))+.27;
  art.grade(inner,.088,'#9ca16e',[],'floodlit');
  art.grade(row(-.10),.103,'#8d9a66',[],'floodlit');
  for(let i=0;i<7;i++){
    art.grade(rectangularPad(x+(i-3)*1.67,z,1.65,7.5,-.12),.114,i%2===0?'#909b66':'#879561',[],'floodlit');
  }
  art.grade(rectangularPad(x,z,.32,2.15,-.15),.129,'#bdab84',[],'floodlit');
  art.grade(rectangularPad(x-.39,z,.27,2.07,-.15),.128,'#af9f78',[],'floodlit');
  const fieldPath=row(-.023);art.path([...fieldPath,fieldPath[0]],.056,.123,'#c7b99b');

  art.prism(outer,apron,rim-apron,'#958674','#b6a691',[inner]);
  for(let i=0;i<9;i++){
    const start=i/9,end=(i+1)/9;
    const level=rim+i*.121;
    art.prism(row(end),level-.05,.176,'#9e9685',i%2?'#b3a991':'#a89b86',[row(start)]);
  }
  for(let i=0;i<interval;i++){
    const next=(i+1)%interval,deck=rim+1.18;
    const [ax,az]=at(i,1),[bx,bz]=at(next,1),mx=(ax+bx)*.5,mz=(az+bz)*.5;
    const c=Math.atan2(az-bz,bx-ax),height=art.floor(mx,mz);
    const column=at(i,1.006);
    art.box(...column,.10,.11,Math.max(.17,deck-art.floor(...column)),art.floor(...column),'#b4a48e',c);
    art.box(mx,mz,Math.hypot(bx-ax,bz-az)*.83,.096,.18,rim+.79,'#847a6d',c);
    if(i%3===0){
      const doorway=Math.max(.22,rim+.50-height);
      art.box(mx,mz,.26,.113,doorway,height+.025,'#625b50',c);
      art.box(mx,mz,.16,.126,.083,height+doorway-.025,'#d1ba8f',c,'lamp');
    }
    const roofed=i>=4&&i<13||i>=32&&i<37||i>=42&&i<65;
    if(roofed){
      const [cx,cz]=at(i,.36),[dx,dz]=at(next,.36);
      const top=deck+.51,lip=top-.20;
      art.surface([[ax,top,az],[bx,top,bz],[dx,lip,dz],[cx,lip,cz]],i%2?'#687370':'#767f7a','metal');
      art.beam([cx,lip,cz],[dx,lip,dz],.041,'#b3b0a1');
      art.beam([ax,top,az],[cx,lip,cz],.041,'#9da097');
      if(i%2===0){
        art.beam([ax,deck-.06,az],[ax,top,az],.072,'#8d8f83');
        art.beam([ax,deck+.09,az],[cx,lip-.026,cz],.040,'#a19b8b');
        art.box((cx+dx)/2,(cz+dz)/2,.105,.058,.041,lip-.082,'#d1b486',c,'lamp');
      }
    }else if(i%2===0){
      const curb=at(i,.94);
      art.cylinder(...curb,.022,.23,deck-.02,'#6e786c',8);
    }
    if(i%6===0){
      for(let step=0;step<10;step++){
        const [vx,vz]=at(i,(step+.42)/10),[wx,wz]=at(i,(step+1.25)/10);
        art.box(vx,vz,Math.hypot(wx-vx,wz-vz)+.025,.24,.115,rim+(step-1)*.109,'#c1b4a1',Math.atan2(vz-wz,wx-vx));
      }
    }
    if(i%12===0)yield;
  }

  const pavilion=rectangularPad(87.4,71.81,4.88,.78,-.19);
  shelter(art,{p:pavilion,h:.81},'#b0a88f');
  const gate=edgeFacing(walls(art,pavilion),.18,1),y=art.floor(87.4,71.81);
  gate.ledge(.16,.84,y+.43,y+.50,.35,'#bab09a');
  word(gate,'L B STADIUM',.5,y+.604,.044,'#796251',false,.031);
  for(const at of [[82.2,55],[97.7,55.1],[97.25,69.95],[80.18,67.5]] as MapPoint[])
    stadiumMast(art,at,[x,z],3.30,.63);
  for(const t of [.22,.46,.71]){
    const [a,,b]=gate.point(t,0,.33);
    art.box(a,b,.23,.054,.022,y+.416,'#e8d0a0',-.19,'lamp');
    art.glow(a,b,y+.49,4.5,8);
  }
  shelter(art,parts[1],'#a4a698');
  for(const pos of [[74.1,66.8],[86.3,73.0],[90.1,72.92]] as MapPoint[])poleLight(art,...pos,.58);
}

function *jalavihar(art:SiteArt) {
  const [x,z]=jalaviharCenter;
  art.grade(jalaviharPark,.075,'#94a773');
  for(const line of jalaviharFences)parkFence(art,line,false);
  art.path([[-6.85,-308.35],[-5.6,-307.6],[-4.44,-307.04]],1.014,.119,'#d3c6ab');
  parkSign(art,-5.60,-307.60,1.66,1.01,'JALAVIHAR','#326477');
  yield;
  yield* banquetGrounds(art);
  waterZone(art,false);
  pool(art,oval(x+.35,z-.56,1.52,1.26,32,.09),'#6db9c0');
  playIsland(art,x+.35,z-.56);
  pendulumSlide(art,x+2.02,z+2.43);
  parkSign(art,x+2.55,z-3.6,1.03,-.59,'WAVE POOL','#478792');
  for(const [u,v] of [[7.68,1.69],[7.06,3.16],[6.21,5.18],[5.44,6.47],[3.89,7.41],[2.78,7.02],[-6.23,4.99],
    [-6.68,4.42],[-7.59,3.96],[-1.06,-10.98],[.07,-10.93],[3.12,-9.29],[8.98,-6.18],[9.56,-5.33]]){
    art.tree(x+u,z+v,.81+.28*Math.sin(v),'#598256',false,'canopy');
  }
  // Shaded ticketing arcade, changing rooms and food court.
  for(const [u,v,w,d,a,roof] of [[-5.18,-4.27,2.07,1.14,1.03,'#53939b'],[-6.73,.28,2.88,1.62,-.53,'#c68d64'],
    [-4.33,2.18,1.93,1.08,-.51,'#69938f'],
    [2.95,5.17,2.21,1.46,.44,'#91a4a5']] as const){
    const ring=rectangularPad(x+u,z+v,w,d,a);
    shelter(art,{p:ring,h:.56},roof);
    art.path([...ring,ring[0]],.036,.105,'#ebe1cd');
    const g=art.floor(x+u,z+v);
    for(const side of [-1,1]){
      art.box(x+u+side*w*.25*Math.cos(a),z+v-side*w*.25*Math.sin(a),w*.31,d*.58,.039,g+.585,'#527080',a);
    }
  }
  for(let i=0;i<5;i++)shade(art,x-6.28+i*.64,z+3.59+i*.36,-.53,i);
  yield;
  for(const [u,v] of [[-4.03,-4.6],[-3.93,-6.34],[-1.50,-9.7],[2.78,-9.77],[8.33,-6.95],[9.47,-3.42],
    [8.83,-1.23],[7.66,.06],[6.5,2.45],[4.51,5.83],[1.68,7.18],[-2.44,7.11],[-4.04,5.21],[-5.07,.46],
    [-8.61,.21],[-8.29,2.96],[-2.73,-.23],[-2.84,1.22]]){
    art.tree(x+u,z+v,.78+Math.abs(Math.sin(u))*.48,'#5b8861',true,'canopy');
  }
  for(const [u,v] of [[-4,-3.06],[-.83,-6.14],[8.79,-2.85],[1.11,4.5],[-2.84,2.21]])art.uplight(x+u,z+v,3.08,7.5);
  yield;
}

function wheel(art:SiteArt,x:number,z:number,r:number,angle:number) {
  const ground=art.floor(x,z)+skyWheel.deck,height=ground+r+.34;
  const endpoint=(a:number):Point3=>[x+r*Math.cos(a)*Math.cos(angle),height+r*Math.sin(a),z-r*Math.cos(a)*Math.sin(angle)];
  for(let i=0;i<24;i++){
    const a=endpoint(i*Math.PI/12),b=endpoint((i+1)*Math.PI/12);
    art.beam(a,b,.048,'#be9b5e');
    if(i%2===0)art.box(a[0],a[2],.068,.060,.053,a[1]-.022,'#e9c89a',angle,'lamp');
  }
  for(const s of [-1,1])art.beam([x+s*.68,ground,z+s*.48],[x,height,z],.10,'#8a948d');
  art.box(x,z,.68,.59,.12,ground,'#b8a787');
  art.glow(x,z,height,4.1,8);
}

function parkSign(art:SiteArt,x:number,z:number,width:number,angle:number,name:string,color:string) {
  const base=art.floor(x,z)+.12,height=width>.9?.74:.45;
  for(const offset of [-.39,.39]){
    const distance=offset*width;
    art.cylinder(x+Math.cos(angle)*distance,z-Math.sin(angle)*distance,.034,height+.14,base,'#849089',8);
  }
  const panel=rectangularPad(x,z,width,.115,angle);
  art.prism(panel,base+height,.28,color,color);
  const fronts=walls(art,panel).sort((a,b)=>b.length-a.length).slice(0,2);
  for(const face of fronts)word(face,name,.5,base+height+.12,Math.min(.044,face.length/(name.length*4.7)),'#f5dfb4',false,.009,'lamp');
}

function wonderlaCarPark(art:SiteArt) {
  const [x,z]=wonderlaCenter;
  const parking=wonderlaParking.map(([a,b]):MapPoint=>[x+a,z+b]);
  art.grade(parking,.085,'#999a90');
  // Keep the vehicle access open at the west end as well as the pedestrian crossing.
  parkFence(art,parking.slice(0,3),false);
  parkFence(art,[[x-18.64,z+16.66],...parking.slice(3,5)],false);
  parkFence(art,[[x-26.32,z-1.2],...parking.slice(5)],false);
  const carColors=['#d0ccbd','#708393','#a66e61','#737a78','#c5a986'];
  for(const [row,[[a,b],[u,v]]] of wonderlaParkingAisles.entries()){
    const length=Math.hypot(u-a,v-b),tx=(u-a)/length,tz=(v-b)/length;
    const angle=-Math.atan2(tx,-tz);
    const at=(along:number,side:number):MapPoint=>[x+a+tx*along-tz*side,z+b+tz*along+tx*side];
    for(const side of [-1,1])for(let i=0,d=.94;d<length-.98;i++,d+=.53){
      art.path([at(d,side*.33),at(d,side*.86)],.018,.115,'#ddd5bd');
      if((i*13+row*7+side*3+21)%10>2||d>length-1.5)continue;
      const [c,e]=at(d+.26,side*.60),y=art.floor(c,e)+.105;
      const paint=carColors[(i+row*3)%carColors.length];
      art.box(c,e,.44,.183,.094,y+.016,paint,angle);
      art.box(c,e,.248,.158,.066,y+.11,'#5c7276',angle,'glass');
      art.box(c,e,.139,.161,.022,y+.174,paint,angle);
      for(const flank of [-1,1])for(const axle of [-1,1]){
        const [wx,wz]=at(d+.26+flank*.094,side*.60+axle*.148);
        art.box(wx,wz,.063,.024,.060,y,'#4c5352',angle);
      }
    }
  }
  for(const [a,b] of [[-24.3,-2],[-19.65,-2.45],[-25.75,5.84],[-23.04,13.5],[-28.5,21.94],[-20.05,22.8]]){
    const c=x+a,e=z+b,base=art.floor(c,e);
    art.cylinder(c,e,.037,.74,base,'#737a72',8,.024);
    art.box(c,e,.19,.088,.053,base+.72,'#f1d4a0',-.15,'lamp');
    art.glow(c,e,base+.72,4.2,b<0||b>19?28:16);
  }
  art.path([[x-19.12,z-3.35],[x-16.15,z-3.5]],.88,.128,'#c7b99d');
  for(let i=0;i<7;i++){
    const a=x-18.46+i*.165;
    art.path([[a,z-3.69],[a+.02,z-3.10]],.052,.143,'#eee3c9');
  }
  parkSign(art,x-18.67,z-3.33,1.23,1.57,'PARKING','#697b75');
}

function *wonderla(art:SiteArt) {
  const [x,z]=wonderlaCenter;
  const ring=wonderlaPark.map(([a,b]):MapPoint=>[x+a,z+b]);
  art.grade(ring,.08,'#94a875');
  parkFence(art,ring);
  yield;
  wonderlaCarPark(art);
  yield;
  for(const [i,part] of landmarkFootprints('wonderla').parts.entries()){
    const roof=['#dab878','#b66041','#e1ca89','#efd5a2','#e9cd90','#388191'][i];
    shelter(art,part,roof);
    const f=frame(part.p),h=art.floor(f.x,f.z)+part.h+.02;
    for(const side of walls(art,part.p)){
      if(side.length<1)continue;
      side.ledge(0,1,h-.08,h+.064,.064,'#fff1ce');
      const bays=Math.ceil(side.length/.54);
      for(let k=1;k<bays;k++)side.ledge((k-.053)/bays,(k+.053)/bays,h-part.h+.083,h-.08,.067,'#eac187');
    }
    if(i!==0)for(let k=-1;k<=1;k++){
      art.box(...f.at(k*f.w*.23,0),f.w*.195,f.d*.42,.078,h,'#f3e5c7',f.angle);
      art.box(...f.at(k*f.w*.23,0),f.w*.163,f.d*.37,.035,h+.077,'#6b969c',f.angle,'glass');
    }
    yield;
  }
  waterZone(art,true);
  pool(art,oval(x-7.5,z-5.25,1.88,1.55,28,.19));
  playIsland(art,x-7.5,z-5.25);
  pool(art,oval(x-10.82,z-6.05,1.52,1.19,24,.09),'#79b4bc');
  const shipX=x-10.82,shipZ=z-6.05,deck=art.floor(shipX,shipZ);
  art.box(shipX,shipZ,1.43,.56,.26,deck+.145,'#af4834');
  art.box(shipX,shipZ,1.47,.59,.06,deck+.4,'#efb532');
  for(const side of [-1,1]){
    const mast=shipX+side*.38;
    art.cylinder(mast,shipZ,.032,1.17,deck,'#583827',7);
    art.surface([[mast,deck+1.17,shipZ],[mast,deck+.54,shipZ],[mast-.57,deck+.56,shipZ-.15]],side===1?'#efc445':'#e86a38');
    art.beam([mast,deck+.46,shipZ+.3],[mast,deck+.194,shipZ+.85],.17,'#3079b3',.06);
  }
  for(let i=0;i<4;i++)shade(art,x-10.37+i*.85,z-7.73-i*.25,.23,i);
  yield;
  wonderlaSupports(art);
  wheel(art,x+skyWheel.offset[0],z+skyWheel.offset[1],skyWheel.radius,skyWheel.angle);
  const ax=x+recoilOrigin[0],az=z+recoilOrigin[1],g=art.floor(ax,az);
  const recoil=wonderlaRecoilCurve().getSpacedPoints(65);
  for(const offset of [-.081,.081]){
    for(let i=1;i<recoil.length;i++){
      const a=recoil[i-1],b=recoil[i];
      art.beam([ax+a.x,g+a.y,az+a.z+offset],[ax+b.x,g+b.y,az+b.z+offset],.052,'#b9715e',.043);
    }
  }
  for(let i=3;i<recoil.length;i+=8){
    const p=recoil[i],a=ax+p.x,b=az+p.z,base=art.floor(a,b);
    art.cylinder(a,b,.034,Math.max(.07,g+p.y-base-.05),base,'#8b9894',8);
    art.box(a,b,.095,.22,.043,g+p.y-.054,'#9e9c8e');
    if(i%16===3)art.uplight(a,b,2.8,6.8);
  }
  pool(art,oval(x+4.58,z+11.29,1.46,1.08,20,.11));
  yield;
  yield* wonderlaMidway(art);
  for(const [u,v] of [[-14.72,-3.04],[-13.30,-4.08],[7.85,-4.84],[9.31,2.43],[8.56,10.25],[-6.27,14.31]]){
    art.uplight(x+u,z+v,3.22,6);
  }
  parkSign(art,x-1.04,z-9.97,1.32,0,'FOOD COURT','#a65133');
  parkSign(art,x-3.36,z+11.96,1.08,.10,'EQUINOX','#886755');
  parkSign(art,x-15.69,z-3.5,1.60,1.57,'WONDERLA','#936855');
  parkSign(art,x-4.26,z+5.04,1.06,-.32,'SKY WHEEL','#6e8788');
  parkSign(art,x+6.82,z+5.02,.83,-.45,'RECOIL','#a5715c');
  parkSign(art,x+1.92,z-6.44,1.04,.06,'WAVE POOL','#6f8e99');
  yield;
}

export const requestedLandmarkBuilders:Record<RequestedLandmarkKey,(art:SiteArt)=>Generator>={
  'requested-landmark:jalavihar':jalavihar,
  'requested-landmark:tennis':art=>tennisComplex(art,landmarkFootprints('tennis').parts[0]),
  'requested-landmark:clock':art=>fatehClockTower(art,landmarkFootprints('clock').parts[0].p),
  'requested-landmark:stadium':stadium,
  'requested-landmark:kmit':kmit,
  'requested-landmark:academy':art=>academyCampus(art,landmarkFootprints('academy').parts),
  'requested-landmark:skyroot':art=>infinityCampus(art,landmarkFootprints('skyroot').parts),
  'requested-landmark:skyroot-max-q':maxQCampus,
  'requested-landmark:amity-aerocity':amityAerocity,
  'requested-landmark:novotel-airport':novotelAirport,
  'requested-landmark:safran-aircraft-engines':safranAircraftEngines,
  'requested-landmark:safran-electrical':safranElectrical,
  'requested-landmark:safran-mro':safranMro,
  'requested-landmark:rci':imaratEntrance,
  'requested-landmark:microsoft':microsoft,
  'requested-landmark:waverock':waverock,
  'requested-landmark:google':google,
  'requested-landmark:icici':icici,
  'requested-landmark:gvk':gvk,
  'requested-landmark:hardrock':hardrock,
  'requested-landmark:wonderla':wonderla,
};
