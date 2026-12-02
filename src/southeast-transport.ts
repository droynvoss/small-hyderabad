import { bus } from './bus-models';
import { gable, yard } from './heritage-district-kit';
import { poleLight, walls, word } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { block, curtain, roof } from './streetscape-model-kit';
import { lbNagarRoadDepth } from './lb-nagar-roads.mjs';
import { bench, litWalk, railings, signAt, visitors, walk } from './southeast-art';
import { hayatBusRoutes, hayatDepotRoutes } from './hayathnagar-bus-routes';
import survey from './southeast-survey.json';

function bay(art:SiteArt,x:number,z:number,turn:number,index:number,parked=true){
  const q=yard(art,x,z,turn);
  for(const s of [-1,1])art.path([q.at(-.65,.185*s),q.at(.66,.185*s)],.020,.116,'#cdbb91');
  art.path([q.at(-.65,-.185),q.at(-.65,.185)],.020,.116,'#cdbb91');
  if(parked)bus(art,x,z,turn,index);
}

function busShed(art:SiteArt,x:number,z:number,turn:number,w:number,d:number,caption:string,paint:string){
  const q=yard(art,x,z,turn),y=q.grade(0,0);
  art.grade(q.rectangle(0,0,w,d),.117,'#b5ac97');
  for(let i=0;i<=Math.ceil(w/1.06);i++){
    const u=(i/Math.ceil(w/1.06)-.5)*(w-.17);
    for(const v of [-d*.39,d*.39])q.box(u,v,.051,.049,.427,y+.105,'#87958a','metal');
    q.box(u,0,.069,.157,.039,y+.470,'#d8c8a5','lamp');
    if(i%2===1)art.glow(...q.at(u,.076),y+.45,2,3.9);
  }
  gable(art,q,0,0,w+.09,d+.08,y+.526,.127,paint,'#89938c');
  const face=walls(art,q.rectangle(0,d*.51,w,.055))[2];
  face.ledge(.02,.98,y+.447,y+.549,.022,'#697b74');
  word(face,caption,.50,y+.487,Math.min(.037,w/(caption.length*6)),'#e1d8b9',false,.027,'lamp');
}

function* busStation(art:SiteArt){
  art.grade([[1479.85,862.45],[1486.25,863.61],[1487.88,865.14],[1487.39,866.11],
    [1485.37,866.14],[1479.42,865.0]],.103,'#969487');
  const shell=block(art,{p:survey.bus.hall as Ring,h:.72},'#b7bdac','#acb6a8',[-.16,1]);
  roof(art,shell,'#c3c5af',false);
  yield* curtain(shell,1,{band:'ribbon',pitch:.33,frame:'#adb6a6',colors:['#64807b','#799189','#536d69']},.17,.12);
  const q=yard(art,1483.89,864.58,.188),y=q.grade(0,0);
  for(const part of survey.bus.parts){
    const box=block(art,{p:part.p as Ring,h:part.h},'#aca594','#b1a995',[0,1]);
    roof(art,box,'#bfb29c',false);
  }
  busShed(art,1483.60,864.81,.188,3.76,.62,'HAYATHNAGAR','#8da59c');
  q.box(-1.32,-.17,.49,.26,.25,y+.115,'#b2ae9c');
  q.box(-1.32,.002,.36,.082,.119,y+.169,'#5f746f','glass');
  for(const [i,route] of hayatBusRoutes.entries())bay(art,...route.bay,route.turn,i,false);
  for(let i=0;i<5;i++){
    const [x,z]=q.at((i-2)*.60,.074);
    bench(art,x,z,.19);
  }
  walk(art,[[1479.42,863.94],[1480.82,864.19],[1481.88,864.54]],.28,'#bab19a');
  for(const [x,z] of [[1480.02,864.06],[1486.31,864.89],[1487.40,866.12]] as Ring)poleLight(art,x,z,.49);
  visitors(art,[[1482.50,864.91],[1483.16,865.12],[1483.90,865.12],[1484.19,864.99],[1484.76,865.15]]);
}

function* depots(art:SiteArt){
  for(const [i,lot] of (survey.depots.lots as Ring[]).entries()){
    art.grade(lot,.088,i===0?'#93968b':'#a1a091');
    yield;
  }
  for(const [i,part] of survey.depots.parts.entries()){
    const f=frame(part.p as Ring),y=art.floor(f.x,f.z),q=yard(art,f.x,f.z,-f.angle);
    if(i===0){
      const workshop=block(art,{p:part.p as Ring,h:.49},'#b3aa95','#969f94',[-.96,.07]);
      yield* curtain(workshop,1,{band:'punched',pitch:.42,frame:'#a3a493',colors:['#627773','#788680']},.10,.14);
      for(let i=0;i<5;i++)q.box(-f.w*.34+i*f.w*.17,0,.040,f.d*.90,.031,y+.506,'#bec1b0');
    }else{
      busShed(art,f.x,f.z,-f.angle,f.w,f.d,'RTC','#98a79d');
    }
  }
  for(const [i,route] of hayatDepotRoutes.entries())bay(art,...route.bay,route.turn,i,false);
  for(let i=0;i<10;i++){
    const x=1361.27+i*.48,z=881.04+i*.029;
    if(i<2)continue;
    bay(art,x,z,-1.60,i%4);
  }
  for(let i=0;i<13;i++){
    const z=900.45+i*.54,x=1373.19+(z-896)*.254;
    if(i===7||i===8)continue;
    bay(art,x,z,.025+(i%2)*.035,i%4);
  }
  for(const line of ([[[1356.01,871.32],[1359.08,871.60],[1366.43,872.50]],
    [[1370.36,884.33],[1372.82,889.29],[1376.72,905.19]]] as Ring[])){
    litWalk(art,line,3.5,.18);
    railings(art,line,.153);
  }
  signAt(art,1355.86,871.62,.14,1.20,'TGSRTC DEPOT');
  signAt(art,1372.90,885.27,.97,1.04,'DEPOT 2');
  for(const [x,z] of [[1359.43,878.47],[1372.41,878.75],[1374.52,901.13],[1368.17,884.14]] as Ring)
    poleLight(art,x,z,.59);
}

function* lbJunction(art:SiteArt){
  for(const [i,routes] of [survey.junction.metroWalk,survey.junction.eastWalk].entries()){
    for(const line of routes as Ring[]){
      walk(art,line,i===0?.23:.28,'#b9b39f');
      litWalk(art,line,i===0?4.4:3.3,.060);
      if(i>0)railings(art,line.map(([x,z])=>[x+.13,z]),.079,'#92938a');
    }
  }
  yield;
  const underpass:Ring=[[906.56,658.95],[910.07,655.40],[914.42,650.40],[918.50,645.61]];
  for(const side of [-1,1]){
    for(let i=1;i<underpass.length;i++){
      const [x,z]=underpass[i-1],[u,v]=underpass[i];
      const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len;
      const a=[x-dz*.835*side,z+dx*.835*side] as const,b=[u-dz*.835*side,v+dx*.835*side] as const;
      const y=art.floor(...a)+.129,h=art.floor(...b)+.129;
      const points:Ring=[[...a],[...b]];
      art.surface([[a[0],y+lbNagarRoadDepth(...a),a[1]],
        [b[0],h+lbNagarRoadDepth(...b),b[1]],[b[0],h+.014,b[1]],[a[0],y+.014,a[1]]],'#a5a497');
      railings(art,points,.076,'#adab9d');
    }
  }
  const islands=survey.junction.islands as Ring[];
  for(const p of islands){
    art.grade(p,.105,'#c2b9a4');
    const line=[...p,p[0]];
    art.path(line,.054,.131,'#d4cbbb');
  }
  for(const [x,z,a] of [[895.44,642.50,.987],[921.50,642.83,2.25],[902.07,662.31,-.77]])
    signAt(art,x,z,a,.94,'LB NAGAR','#59746e');
  for(const [x,z] of [[903.91,649.52],[914.78,655.80],[919.72,649.22],[903.13,659.90]] as Ring)
    poleLight(art,x,z,.57);
}

export const southeastTransport={
  'southeast:bus':busStation,
  'southeast:depots':depots,
  'southeast:junction':lbJunction,
};
