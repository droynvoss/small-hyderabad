import { edgeFacing, walls, word } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import { uppalBusShelters, uppalLandings } from './uppal-layout';

const pavers='#b7ad9a',kerb='#d6cabe',steel='#6c8183',blue='#597879';
const lamp='#e7c68f',glass='#78969a';

const walks:Ring[]=[
  [[1014.76,43.87],[1014.7,44.82],[1014.54,45.78],[1014.51,47.21],[1014.46,49.07],[1014.29,51.10],
    [1014.25,53.95],[1014.17,55.60],[1014.08,56.8],[1013.95,58.45],[1013.77,60.5]],
  [[1008.49,45.03],[1008.46,48.14],[1008.42,51.72],[1008.55,55.15],[1008.48,58.25],[1008.25,60.7]],
  [[1004.22,34.23],[1004.53,35.12],[1004.73,36.01]],
  [[1004.32,27.58],[1004.83,28.08],[1005.79,28.93],[1006.78,29.17],[1007.28,28.27]],
  [[1011.20,32.24],[1011.57,32.07],[1012.01,31.79],[1012.29,31.43],[1013.83,31.61]],
  [[1026.72,41.73],[1027.35,41.55],[1028.8,41.69],[1030.24,41.48],[1030.75,41.37],[1033.4,41.55]],
];
// The divided carriageways leave breaks in the four painted crossings.
const crosswalks:[MapPoint,MapPoint][]=[
  [[1018.7,37.82],[1018.7,38.69]],[[1018.7,39.25],[1018.7,40.14]],
  [[1006.20,38.79],[1006.20,39.74]],[[1006.20,40.04],[1006.20,40.87]],
  [[1009.70,44.0],[1010.55,44.0]],[[1012.28,44.0],[1013.16,44.0]],
  [[1005.97,34.14],[1006.53,33.57]],[[1007.60,32.5],[1008.19,31.91]],
];

const compassSigns=['RAMANTHAPUR','GHMC OFFICE','NH 163','MRO OFFICE','NAGOLE BUS STOPS','UPPAL METRO'];

function sign(art:SiteArt,at:MapPoint,turn:number,caption:string,width:number,height=.50) {
  const q=yard(art,...at,turn),y=q.grade(0,0);
  for(const u of [-width*.37,width*.37])q.box(u,0,.028,.028,height,y,steel);
  q.box(0,0,width,.033,.128,y+height-.04,blue);
  const face=walls(art,q.rectangle(0,0,width,.033))[0];
  word(face,caption,.5,y+height+.025,Math.min(.018,width/(caption.length*5)),'#f3e8c9',false,.008);
}

function lampPost(art:SiteArt,at:MapPoint,height=.55) {
  const q=yard(art,...at),y=q.grade(0,0)+.035;
  q.box(0,0,.030,.033,height,y,'#657571');
  q.box(.033,0,.101,.066,.027,y+height-.011,steel);
  q.box(.043,0,.061,.036,.013,y+height-.020,lamp,'lamp');
  art.glow(at[0],at[1],y+height-.041,1.85,3.35);
}

function bench(art:SiteArt,at:MapPoint,turn:number) {
  const q=yard(art,...at,turn),y=q.grade(0,0)+.035;
  for(const u of [-.101,.101])q.box(u,0,.027,.059,.065,y,steel);
  q.box(0,0,.30,.088,.020,y+.060,'#a99578');
  q.box(0,.046,.30,.019,.048,y+.095,'#a99578');
}

function shelter(art:SiteArt,at:MapPoint,turn:number,length:number,name:string) {
  const q=yard(art,...at,turn-Math.PI/2),y=q.grade(0,0)+.105,depth=.49;
  art.grade(q.rectangle(0,0,length+.055,depth+.065),.105,pavers);
  for(const t of [-.44,.44])for(const side of [-1,1])
    q.box(t*length,side*depth*.42,.027,.031,.31,y,steel);
  q.box(0,depth*.41,length*.88,.018,.198,y+.025,glass,'glass');
  q.box(0,-depth*.02,length+.074,depth+.071,.043,y+.31,'#638d99','metal');
  q.box(0,-depth*.282,length*.92,.023,.012,y+.299,lamp,'lamp');
  q.box(0,-depth*.54,length*.90,.027,.079,y+.273,blue);
  const board=walls(art,q.rectangle(0,-depth*.54,length*.90,.027))[0];
  word(board,name,.5,y+.315,Math.min(.014,length/(5*name.length)),'#f1e7ce',false,.011);
  const [x,z]=q.at(0,.119);
  bench(art,[x,z],turn+Math.PI/2);
  art.glow(at[0],at[1],y+.28,1.36,2.6);
}

function* sidewalks(art:SiteArt) {
  for(const path of walks){
    art.path(path,.38,.109,'#9f9c8d');
    art.path(path,.314,.121,pavers);
    art.path(path,.080,.135,'#c7b88c');
    yield;
  }
  for(const [a,b] of crosswalks){
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    const bands=Math.round(length/.15);
    for(let i=0;i<bands;i++){
      const t=(i+.49)/bands,x=a[0]+dx*t,z=a[1]+dz*t;
      art.path([[x+dz*.13/length,z-dx*.13/length],[x-dz*.13/length,z+dx*.13/length]],.051,.154,'#d9d7c8');
    }
    yield;
  }
}

function* approachFurniture(art:SiteArt) {
  for(const params of uppalBusShelters){
    shelter(art,...params);
    yield;
  }
  for(const [i,land] of uppalLandings.entries()){
    const end=land.street,[x,z]=end,[a,b]=land.top;
    const turn=-Math.atan2(x-a,z-b),s=yard(art,x,z,turn);
    art.grade(s.rectangle(0,.13,i===4?.62:.51,.41),.112,pavers);
    art.grade(s.rectangle(0,.28,.39,.098),.123,'#c5a472');
    const [u,v]=s.at(i===4?.42:-.32,.17);
    if(i!==4)sign(art,[u,v],turn,compassSigns[i],i===1?.56:.51);
    art.glow(x,z,s.grade(0,0)+.26,1.7,2.9);
    yield;
  }
  for(const p of [[1014.50,48.28],[1014.35,53.95],[1013.98,59.22],[1008.38,54.75],
    [1006.78,28.82],[1013.4,31.73],[1027.94,41.66],[1031.71,41.59],[1019.35,41.63]] as MapPoint[])
    lampPost(art,p);
}

function motorbike(art:SiteArt,at:MapPoint,turn:number,body:string) {
  const q=yard(art,...at,turn),y=q.grade(0,0)+.106;
  for(const d of [-.076,.079]){
    const [x,z]=q.at(0,d);
    art.ellipsoid(x,z,y+.026,.017,.025,.027,'#414946',q.angle);
  }
  q.box(0,0,.054,.12,.037,y+.031,body);
  q.box(0,-.027,.051,.065,.015,y+.063,'#3f4440');
  q.box(0,.061,.074,.018,.016,y+.081,'#84908a');
}

function* busForecourt(art:SiteArt) {
  const route:Ring=[[1015.28,43.84],[1015.76,43.0],[1016.53,42.27],[1017.31,41.8],[1018.51,41.65]];
  art.path(route,.333,.105,pavers);
  art.path(route,.083,.115,'#caba9a');
  const rows=yard(art,1018.61,43.69,.45);
  art.grade(rows.rectangle(0,0,1.78,1.72),.10,'#9d9f91');
  for(const side of [-1,1])for(let i=0;i<5;i++){
    const t=-.62+i*.28,way=rows.at(t,side*.54);
    art.path([rows.at(t-.12,side*.32),rows.at(t-.12,side*.77)],.022,.115,'#d3c9b6');
    if(i%4!==side+1)motorbike(art,way,.45+side*.82,['#b5956e','#52797b','#aaa8a0','#9b5045'][i%4]);
  }
  bench(art,[1015.45,44.51],.16);
  bench(art,[1015.26,46.33],-.14);
  yield;
  for(const [i,[x,z]] of ([[1017.21,42.51],[1017.49,42.26],[1017.75,42.03],[1018.02,41.87]] as Ring).entries()){
    art.grade(yard(art,x,z,.58).rectangle(0,0,.19,.17),.111,'#878e70');
    art.ellipsoid(x,z,art.floor(x,z)+.177,.10,.08,.09,i%2?'#6c865b':'#7d915c');
  }
}

const frontages:{outline:Ring;normal:MapPoint;height:number;name:string;color:string}[]=[
  {outline:[[1008,23.37],[1006.03,23.45],[1006.23,28.26],[1008.21,28.17]],normal:[0,1],height:.75,
    name:'GHMC UPPAL',color:'#726f60'},
  {outline:[[1013.06,30.28],[1011.11,30.26],[1011.10,31.40],[1013.05,31.41]],normal:[0,1],height:.55,
    name:'UPPAL POLICE',color:'#754e4f'},
  {outline:[[1024.08,33.16],[1024,36.53],[1028.14,36.64],[1028.23,33.26]],normal:[0,1],height:.55,
    name:'UPPAL SUBSTATION',color:'#637475'},
];

function* civicFrontages(art:SiteArt) {
  for(const {outline,normal,height,name,color} of frontages){
    const f=frame(outline),face=edgeFacing(walls(art,outline),...normal),y=art.floor(f.x,f.z);
    const bays=Math.max(2,Math.min(6,Math.floor(face.length/.38)));
    for(let i=0;i<bays;i++){
      face.panel((i+.14)/bays,(i+.85)/bays,y+.17,y+height*.66,i%3===2?'#8f8b79':'#718486','glass',.032);
      face.ledge((i+.11)/bays,(i+.88)/bays,y+.13,y+.155,.047,kerb);
    }
    face.ledge(.07,.93,y+height*.72,y+height*.87,.089,color);
    word(face,name,.5,y+height*.80,Math.min(.020,face.length/(5*name.length)),'#f0e4c8',false,.098);
    yield;
  }
}

export function* drawUppalApproaches(art:SiteArt) {
  yield* sidewalks(art);
  yield* approachFurniture(art);
  yield* busForecourt(art);
  yield* civicFrontages(art);
}
