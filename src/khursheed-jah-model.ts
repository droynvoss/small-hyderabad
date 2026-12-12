import { frame, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing, poleLight, walls, type Wall } from './hitec-facade';
import { flutedColumn, yard, type Yard } from './heritage-district-kit';
import { buildFrontage } from './landmark-boundaries';

const lime='#e4e0d4', trim='#f0ebdc', stone='#a99f8f', wood='#745341', glass='#414b47';
const paving='#bdb09a', buff='#b49b71';

function cornice(face:Wall,y:number) {
  face.ledge(0,1,y-.079,y-.047,.074,lime);
  face.ledge(0,1,y-.047,y-.021,.101,trim);
  face.ledge(0,1,y-.021,y+.017,.134,trim);
}

function windowBay(art:SiteArt,face:Wall,t:number,y:number,w:number,h:number,pediment=false) {
  const a=w/face.length/2;
  face.ledge(t-a*1.12,t+a*1.12,y-.019,y+h+.020,.030,lime);
  face.panel(t-a,t+a,y,y+h,wood,'solid',.039);
  face.panel(t-a*.84,t+a*.84,y+.024,y+h-.024,glass,'glass',.047);
  face.panel(t-a*.85,t+a*.85,y+h*.70,y+h*.73,wood,'solid',.056);
  face.panel(t-.007/face.length,t+.007/face.length,y+.019,y+h-.018,wood,'solid',.060);
  for(const side of [-.56,-.28,.28,.56]){
    face.panel(t+a*side-.004/face.length,t+a*side+.004/face.length,y+.034,y+h*.63,'#504438','solid',.065);
  }
  face.ledge(t-a*1.16,t+a*1.16,y-.024,y+.005,.083,trim);
  if(pediment){
    const a0=face.point(t-a*1.31,y+h+.045,.057);
    const z0=face.point(t+a*1.31,y+h+.045,.057);
    const top=face.point(t,y+h+.123,.057);
    art.surface([a0,z0,top],lime,'lime-plaster');
    art.beam(a0,top,.025,trim);
    art.beam(top,z0,.025,trim);
  }
}

function rails(art:SiteArt,face:Wall,from:number,to:number,y:number) {
  const width=face.length*(to-from), count=Math.max(2,Math.round(width/.065));
  face.ledge(from,to,y,y+.036,.061,lime);
  face.ledge(from,to,y+.125,y+.152,.082,trim);
  for(let i=0;i<=count;i++){
    const t=from+i/count*(to-from);
    if(i===0||i===count||i%10===0){
      face.ledge(t-.025/face.length,t+.025/face.length,y+.028,y+.148,.078,trim);
      continue;
    }
    const [x,,z]=face.point(t,y,.019);
    art.profile(x,z,y+.035,[[.012,0],[.013,.020],[.009,.036],[.013,.057],[.010,.080],[.014,.095]],trim,5);
  }
}

function barrelRoof(art:SiteArt,s:Yard,width:number,depth:number,y:number) {
  const point=(t:number,u:number)=>s.point(u,depth*.5*Math.cos(t),y+.193*Math.sin(t));
  const west:Point3[]=[],east:Point3[]=[];
  for(let i=0;i<=14;i++){
    const theta=i*Math.PI/14;
    west.push(point(theta,-width/2));
    east.push(point(theta,width/2));
  }
  art.surface(west,trim,'lime-plaster');
  art.surface(east,trim,'lime-plaster');
  art.surfaces(west.slice(1).map((p,i)=>[west[i],p,east[i+1],east[i]]),'#a99d90','architectural');
  for(let i=1;i<west.length;i++){
    art.beam(west[i-1],west[i],.026,trim);
    art.beam(east[i-1],east[i],.026,trim);
  }
}

function cricketGround(art:SiteArt,ground:Ring) {
  art.grade(ground,.087,'#b8a17c');
  // The open pitch is visible in both aerial views. Keep planting to the edges.
  const s=yard(art,15.06,516.76,.27);
  art.grade(s.rectangle(0,0,.54,2.16),.104,'#c2ae88');
  for(const end of [-1,1])art.path([s.at(-.24,end*.82),s.at(.24,end*.82)],.022,.111,'#d1c3a1');
  for(const [x,z,h] of [[12.38,513.60,.98],[11.18,517.55,1.17],[10.91,519.04,1.40],
    [20.20,514.71,1.28],[19.53,516.16,1.33],[18.75,519.25,1.39],[18.40,521.07,1.24]]){
    art.tree(x,z,h,'#5a6644');
  }
  for(const [x,z] of [[10.83,520.03],[11.21,520.66],[18.22,521.42],[18.37,521.83]]){
    art.rock(x,z,.22,.18,art.floor(x,z)+.08,'#667449',x);
  }
}

export function* buildKhursheedJah(art:SiteArt,outline:Ring,ground:Ring) {
  const f=frame(outline), faces=walls(art,outline);
  const face=edgeFacing(faces,.27,-1);
  const [x,,z]=face.point(.5,0);
  const s=yard(art,x,z,Math.atan2(-face.nx,face.nz));
  const y=art.floor(f.x,f.z)-.045,height=1.21,w=face.length,portico=w*.61;

  cricketGround(art,ground);
  // West and east entrances join the paved forecourt without crossing the cricket pitch.
  art.grade([[10.86,521.22],[17.99,523.13],[17.81,523.96],[10.64,522.01]],.115,paving);
  art.path([[9.99,521.92],[10.73,521.66],[12.70,522.03]],.33,.12,paving);
  art.path([[18.43,523.93],[17.85,523.68],[16.03,523.23]],.36,.12,paving);
  yield;

  art.prism(outline,y-.17,height+.17,lime,'#c9a99b',[],'lime-plaster');
  // Low field-side retaining runs follow the terrace and leave the central stair open.
  const [west,east]=[s.at(-portico*.55,.95),s.at(portico*.55,.95)].sort((a,b)=>a[0]-b[0]);
  yield* buildFrontage(art,[[[10.65,521.49],[11.12,521.22],west],[east,[17.22,522.78],[17.70,523.14]]],{
    masonry:'#ab9f88',cap:'#cabc9f',iron:'#61594d',base:.19,rail:0,pitch:1.05,
  });

  for(const wall of faces){
    const front=wall===face;
    cornice(wall,y+height);
    wall.ledge(0,1,y-.023,y+.178,.042,stone);
    wall.ledge(0,1,y+.614,y+.651,.064,trim);
    if(front){
      rails(art,wall,.017,.187,y+height+.011);
      rails(art,wall,.813,.983,y+height+.011);
      for(const side of [-1,1])for(const i of [0,.067,.134]){
        for(const [floor,hh] of [[.272,.225],[.728,.276]]){
          windowBay(art,wall,.5+side*(.325+i),y+floor,.154,hh,true);
        }
      }
      for(let i=0;i<5;i++){
        const t=.5+(i-2)*.109;
        windowBay(art,wall,t,y+.736,.188,.246);
        if(i===2){
          face.ledge(t-.050,t+.050,y+.276,y+.628,.029,trim);
          face.panel(t-.042,t+.042,y+.296,y+.612,'#503c31','solid',.038);
          face.panel(t-.003,t+.003,y+.313,y+.603,wood,'solid',.047);
        }else{
          windowBay(art,wall,t,y+.323,.177,.238);
        }
      }
    }else{
      rails(art,wall,.009,.991,y+height+.011);
      const count=Math.max(2,Math.round(wall.length/.58));
      for(let i=0;i<count;i++){
        const t=(i+.5)/count;
        windowBay(art,wall,t,y+.268,.139,.231);
        windowBay(art,wall,t,y+.706,.152,.263,wall.length<3);
      }
    }
    yield;
  }

  const stairWidth=portico*.97;
  const landing=y+.294;
  s.box(0,.202,portico+.060,.528,landing-y+.075,y-.075,stone,'lime-plaster');
  for(let i=0;i<9;i++){
    const v=.486+i*.061, ht=landing-(y-.08)-i*.032;
    s.box(0,v,stairWidth+i*.013,.069,ht,y-.08,i%2===0?'#b9ad98':'#c8bca8');
    s.box(0,v+.023,stairWidth+i*.013,.022,.018,y-.08+ht-.012,'#ded1ba');
  }
  for(const side of [-1,1]){
    const u=side*(stairWidth/2+.071);
    s.box(u,.63,.118,.729,.227,y+.118,lime,'lime-plaster');
    art.beam(s.point(u,.27,y+.412),s.point(u,1.016,y+.341),.122,trim,.041);
  }

  // The outer paired columns frame the four free-standing shafts in the middle.
  for(const i of [-.458,-.407,-.257,-.086,.086,.257,.407,.458]){
    const u=portico*i,[cx,cz]=s.at(u,.389);
    const h=.870;
    flutedColumn(art,cx,cz,landing,h,.046,lime,trim);
    art.cylinder(cx,cz,.052,.031,landing+h-.059,trim,10,.073);
    for(const side of [-1,1]){
      const [a,b]=s.at(u+side*.036,.405);
      art.cylinder(a,b,.016,.016,landing+h-.041,trim,7);
    }
  }
  const port=s.rectangle(0,.171,portico+.125,.621);
  art.prism(port,y+1.139,.128,lime,trim,[],'lime-plaster');
  const front=edgeFacing(walls(art,port),face.nx,face.nz);
  cornice(front,y+1.263);
  for(let i=0;i<38;i++){
    const t=(i+.5)/38;
    front.ledge(t-.005,t+.005,y+1.171,y+1.192,.160,trim);
  }

  // The five-window attic and low barrel vault form the raised middle silhouette.
  const attic=s.rectangle(0,-.297,portico*.93,1.228);
  art.prism(attic,y+1.263,.385,lime,'#b3a395',[],'lime-plaster');
  const atticFaces=walls(art,attic), atticFront=edgeFacing(atticFaces,face.nx,face.nz);
  for(const wall of atticFaces){
    cornice(wall,y+1.650);
    const count=wall.length>1.6?5:2;
    for(let i=0;i<count;i++)windowBay(art,wall,(i+.5)/count,y+1.366,.167,.208);
    if(wall===atticFront)rails(art,wall,.01,.99,y+1.665);
    yield;
  }
  barrelRoof(art,yard(art,...s.at(0,-.330),s.turn),portico*.89,1.04,y+1.630);
  for(const u of [-portico*.41,0,portico*.41])art.uplight(...s.at(u,1.18),3.3,8);
  for(const u of [-w*.48,w*.48])poleLight(art,...s.at(u,1.21),.56);
  for(const [ax,az,h] of [[10.9,524.9,1.26],[11.55,526.17,1.06],[16.88,525.38,1.47],
    [17.26,526.5,1.33],[12.17,528.05,1.51],[13.17,529.35,1.37],[15.71,529.56,1.58],[16.39,528.63,1.46]]){
    art.tree(ax,az,h,'#536b43');
  }
  art.grade([[12.23,526.24],[16.97,527.48],[16.12,529.87],[11.68,528.90]],.078,buff);
}

