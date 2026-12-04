import * as T from 'three';
import type { CitySite } from './city-site-places';
import { addDistrictTree } from './district-tree-art';
import { pointInPolygon } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { poleLight } from './hitec-facade';
import survey from './miyapur-depot-survey.json';
import type { SiteCoverage } from './site-detail-fade';
import { metroDepotDispatch } from './metro-depot-motion';
import { depotRails,depotShed,parkedTrain,solarRows } from './metro-depot-kit';
import { depotRun, redGrade, redSiding } from './metro-depot-routes';
import { frame, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { block, roof } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';

const steel='#666c69',slab='#bbb8aa',light='#efdbb5';
const forecourt=survey.apron as Ring;
const main=frame(survey.workshop as Ring);
const covered=frame(survey.stabling as Ring);
const turn=-main.angle;
const railSide=(f:ReturnType<typeof frame>,d:number,inset:number)=>f.at(f.w*.5+d,inset);

function curve(path:Ring,floor:SiteArt['floor'],ramp=0) {
  const origin=path[0];
  return new T.CatmullRomCurve3(path.map(([x,z])=>{
    const t=Math.max(0,1-Math.hypot(x-origin[0],z-origin[1])/27);
    return new T.Vector3(x,floor(x,z)+.125+ramp*t*t*(3-2*t),z);
  }),false,'centripetal');
}

function* tracks(art:SiteArt,path:Ring,ramp=0,elevated=false){
  const floor=elevated?(x:number,z:number)=>art.floor(x,z)+1.39:art.floor;
  yield* depotRails(art,curve(path,floor,ramp),()=>elevated);
}
 
function shedBranch(f:ReturnType<typeof frame>,bay:number,count:number):Ring{
  const v=((bay+.5)/count-.5)*f.d;
  const first=railSide(f,-f.w*.87,v),a=railSide(f,.12,v),b=railSide(f,4.8,v);
  const south=f===main;
  const trail:MapPoint[]=south?[[-975.6,-1072.2],[-969.1,-1066.6],[-966.4,-1058.5]]:
    [[-974.9,-1080.2],[-968.9,-1073.8],[-965.7,-1066.7]];
  const offset=(bay-(count-1)/2)*.20;
  return [first,a,b,...trail.map(([x,z],i):MapPoint=>[x,z+offset*((4-i)/3)]),[south?-966.74:-965.87,south?-1054.7:-1054.3]];
}

function catenary(art:SiteArt,path:Ring) {
  let previous:Point3|undefined;
  for(const [i,[x,z]] of path.entries()){
    if(i===0||i===path.length-1||i%2===0)continue;
    const [px,pz]=path[i-1],[nx,nz]=path[i+1];
    const turn=Math.atan2(nz-pz,nx-px),q=yard(art,x,z,turn),h=art.floor(x,z)+.95;
    const contact=q.point(0,0,h-.12);
    if(previous)art.beam(previous,contact,.011,'#697873');
    previous=contact;
    for(const v of [-.94,.94]){
      const ground=q.grade(0,v);
      q.box(0,v,.13,.12,.091,ground,'#bcb3a0');
      art.beam(q.point(0,v,ground+.075),q.point(0,v,h),.053,'#8c9995');
      art.beam(q.point(.17,v,ground+.27),q.point(0,v,h-.02),.026,'#778684');
    }
    art.beam(q.point(0,-.97,h),q.point(0,.97,h),.045,'#7f8d88');
    art.beam(q.point(0,-.92,h+.12),q.point(0,.92,h+.12),.024,'#8f9b94');
    for(const v of [-.6,-.2,.2,.6])art.beam(q.point(0,v,h),q.point(0,v+.19,h+.117),.018,'#7b8986');
  }
}

function* depotGrounds(art:SiteArt) {
  const stacks=yard(art,-986.4,-1030.73,-.04);
  art.grade(stacks.rectangle(0,0,15.5,6.64),.032,'#b5a88c');
  art.path([[-980.3,-1028.66],[-978.53,-1030.58],[-982.05,-1034.03],[-992.12,-1034.27]],.74,.052,'#a19a85');
  for(let row=0;row<7;row++){
    for(let i=0;i<10;i++){
      if((row*7+i*3)%8>4)continue;
      const u=-6.6+i*1.3,v=-2.82+row*.77;
      const y=stacks.grade(u,v);
      for(const tier of [0,.057,.115]){
        stacks.box(u,v,1.10,.24,.043,y+.054+tier,'#ccc4ad');
        for(const end of [-.38,.38])stacks.box(u+end,v,.032,.29,.019,y+.086+tier,'#8b8776');
      }
    }
    yield;
  }
  const entry=yard(art,-996.89,-1072.37,turn),y=entry.grade(0,0);
  art.grade(entry.rectangle(0,-.45,5.5,1.38),.049,'#a8a295');
  for(let i=0;i<10;i++){
    const u=(i-4.5)*.47,h=entry.grade(u,.83);
    entry.box(u,.85,.018,.71,.012,h+.070,'#d7c9a7');
    if(i%3!==1){
      const color=['#aabbad','#a7acad','#e0d8c3','#8a9799'][i%4];
      entry.box(u+.22,.84,.188,.42,.116,h+.078,color);
      entry.box(u+.22,.854,.158,.237,.067,h+.174,'#687c7b','glass');
      entry.box(u+.22,.854,.151,.123,.028,h+.211,color);
    }
  }
  entry.box(-2.02,-.45,.55,.53,.37,y+.08,'#c8c0ad');
  entry.box(-2.02,-.45,.62,.60,.041,y+.447,'#7f9791','metal');
  entry.box(-2.02,-.72,.35,.015,.145,y+.247,'#748b86','glass');
  entry.box(-.87,-.48,.06,.10,.32,y+.079,'#aa8e64');
  entry.box(-.42,-.48,.88,.036,.033,y+.344,'#d2c4a5');
  for(const u of [-.73,-.49,-.25,-.01])entry.box(u,-.48,.079,.037,.035,y+.344,'#af7058');
  for(const u of [-.87,.38])poleLight(art,...entry.at(u,-1.07),.76);
  const strips:Ring[]=[
    [[-1029.84,-1108.88],[-1020.21,-1109.54],[-1027.58,-1089.79],[-1031.35,-1081.10],[-1038.43,-1079.81],[-1037.77,-1096.32]],
    [[-1025.59,-1075.72],[-1013.29,-1072.76],[-1003.40,-1068.40],[-995.92,-1067.64],[-992.18,-1068.93],
      [-983.9,-1067.35],[-975.18,-1062.16],[-974.31,-1053.83],[-975.65,-1041.62],[-987.27,-1037.27],
      [-991.09,-1040.26],[-1000.32,-1037.34],[-1008.38,-1041.33],[-1007.74,-1048.72],[-1012.37,-1058.65],[-1025.15,-1065.91]],
  ];
  for(const [j,ring] of strips.entries()){
    art.grade(ring,.008,j===0?'#879273':'#8d9472');
    const west=Math.min(...ring.map(p=>p[0])),north=Math.min(...ring.map(p=>p[1]));
    const width=Math.max(...ring.map(p=>p[0]))-west,depth=Math.max(...ring.map(p=>p[1]))-north;
    for(let i=0;i<138;i++){
      const f=(salt:number)=>{const value=Math.sin((13+i*7)*salt)*43208.50;return value-Math.floor(value);};
      const x=west+width*f(36.137),z=north+depth*f(78.233);
      if(!pointInPolygon(x,z,ring))continue;
      if(i%5===0)art.rock(x,z,.14+f(17.3)*.26,.10+f(13.3)*.11,art.floor(x,z),'#a6a085',f(18));
      else addDistrictTree(art,x,z,.46+f(4.19)*1.11,i%4,i+10,'raidurg');
      if(i%14===13)yield;
    }
  }
}

export function* miyapurDepot(art:SiteArt) {
  art.grade(survey.yard as Ring,.024,'#aba598');
  art.grade(forecourt,.048,'#a6a398');
  art.path(survey.westLoop as Ring,.63,.071,'#807f76');
  yield* depotShed(art,main,6,1.12,'MIYAPUR METRO DEPOT','#ced0c6');
  yield* depotShed(art,covered,3,.91,'STABLING','#b4c3c1');
  for(const key of ['annex','office','services'] as const){
    const shell=block(art,{p:survey[key] as Ring,h:key==='office'?.62:.40},'#c4bfb0','#b5b7ad',[.4,1]);
    roof(art,shell,'#c8c5b7',key==='office');
    for(const face of shell.faces)for(let i=0;i<Math.floor(face.length/.32);i++){
      const t=(i+.5)/Math.floor(face.length/.32),h=shell.grade;
      face.panel(t-.018,t+.018,h+.16,h+.33,'#607a7f','glass');
      if(i%3===0)face.panel(t-.013,t+.013,h+.18,h+.302,light,'window-light',.017);
    }
    yield;
  }
  const wash=frame(survey.wash as Ring);
  const w=yard(art,wash.x,wash.z,-wash.angle),wy=art.floor(wash.x,wash.z);
  art.prism(survey.wash as Ring,wy-.10,.22,slab,slab);
  for(const v of [-wash.d*.44,wash.d*.44])w.box(0,v,wash.w,.058,.59,wy+.117,'#63898b','metal');
  w.box(0,0,wash.w+.08,wash.d+.12,.08,wy+.71,'#7b9a9a','metal');
  for(const u of [-wash.w*.37,-wash.w*.15,.13,wash.w*.34]){
    w.box(u,0,.062,wash.d*.93,.04,wy+.706,light,'lamp');
    for(const v of [-.12,.12])w.box(u,v,.074,.068,.47,wy+.14,'#527b85','metal');
  }
  yield* tracks(art,[wash.at(-wash.w*.65,0),wash.at(wash.w*.54,0),main.at(-main.w*.47,2.7),main.at(main.w*.36,3.1)]);
  for(const [bays,f] of [[6,main],[3,covered]] as const){
    for(let i=0;i<bays;i++){
      if(f!==main||i!==3)yield* tracks(art,shedBranch(f,i,bays));
      if((f===main&&[0,2,5].includes(i))||(f===covered&&i===0))parkedTrain(art,f,i,bays,f.w*.5-.07);
    }
  }
  yield* depotRails(art,new T.CatmullRomCurve3(redSiding.map(([x,z])=>new T.Vector3(x,art.floor(x,z)+redGrade([x,z]),z)),false,'centripetal'));
  yield* tracks(art,survey.leadB as Ring,1.39);
  yield* tracks(art,[[-1017.71,-1020.25],[-1013.34,-1019.31],[-1003,-1019.25],[-993.2,-1019.24],[-981.2,-1019.17]],0,true);
  yield* tracks(art,depotRun('metro-red')[1].points.slice(0,6),0,true);
  for(const track of survey.crossovers)yield* tracks(art,track as Ring);
  catenary(art,survey.leadA as Ring);
  catenary(art,survey.leadB as Ring);
  for(const solar of survey.solar){solarRows(art,solar as Ring);yield;}
  const power=frame(survey.substation as Ring), powerY=art.floor(power.x,power.z);
  const s=yard(art,power.x,power.z,-power.angle);
  art.grade(survey.substation as Ring,.084,'#bbb9a5');
  for(let i=0;i<7;i++){
    const u=-power.w*.40+i*power.w*.12,v=i%2===0?.31:-.30;
    s.box(u,v,.36,.28,.25,powerY+.08,'#798780','metal');
    for(const d of [-.091,0,.091]){
      s.box(u+d,v,.021,.283,.075,powerY+.332,'#6c6d5e','metal');
      s.box(u+d,v,.028,.09,.04,powerY+.395,'#c3b294');
    }
  }
  const fence=(survey.yard as Ring).slice(0,9);
  for(const [i,[x,z]] of fence.entries()){
    if(i===0)continue;
    const [a,b]=fence[i-1],l=Math.hypot(a-x,b-z),count=Math.ceil(l/.63);
    let last:Point3|undefined;
    for(let j=0;j<=count;j++){
      const u=a+(x-a)*j/count,v=b+(z-b)*j/count,y=art.floor(u,v);
      art.box(u,v,.049,.050,.43,y+.031,'#8b9487',0,'metal');
      const top:Point3=[u,y+.40,v];
      if(last)art.beam(last,top,.018,'#869188');
      last=top;
    }
  }
  for(const [i,p] of (survey.westLoop as Ring).entries())if(i%3===0)poleLight(art,...p,.82);
  for(const p of [main.at(11,-3.4),main.at(12,3.15),covered.at(12,-1.63),main.at(22,4.6)])
    poleLight(art,...p,1.03);
  for(const [x,z] of [[-971.92,-1067.32],[-969.69,-1063.94],[-973.1,-1075.34]]){
    const h=art.floor(x,z);
    art.box(x,z,.051,.053,.52,h+.05,'#666f67',0,'metal');
    art.box(x,z,.098,.063,.121,h+.443,'#585e58');
    art.box(x-.053,z,.013,.037,.034,h+.51,'#c3cc95',0,'lamp');
  }
  yield* depotGrounds(art);
}

export function miyapurActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  return metroDepotDispatch(site,art,coverage,'metro-red');
}
