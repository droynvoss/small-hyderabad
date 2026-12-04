import { poleLight, roofEdge, walls, word } from './hitec-facade';
import { addDistrictTree } from './district-tree-art';
import { yard } from './heritage-district-kit';
import { auditoriumCourt, auditoriumWalk } from './lakdikapul-layout';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { block, curtain, lettering, porchStrip, roof, footpath, bollard } from './streetscape-model-kit';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import survey from './waterfront-survey.json';

const stone='#c2b8a7';

function siteFrame(art:SiteArt,[x,z]:MapPoint,turn:number){
  const c=Math.cos(turn),s=Math.sin(turn),y=art.floor(x,z);
  const at=(u:number,v:number):MapPoint=>[x+c*u-s*v,z+s*u+c*v];
  const point=(u:number,v:number,h:number):Point3=>{
    const [x,z]=at(u,v);
    return [x,y+h,z];
  };
  const box=(u:number,v:number,w:number,d:number,h:number,low:number,color:string)=>{
    const [x,z]=at(u,v);
    art.box(x,z,w,d,h,y+low,color,-turn);
  };
  return {y,turn,at,point,box,ring:(points:Ring)=>points.map(([u,v])=>at(u,v))};
}

function* prasads(art:SiteArt,_survey:unknown,site:CitySite) {
  const f=siteFrame(art,site.center,.274),p=survey.prasads[0].ring as Ring;
  const base=Math.min(f.y,...p.map(([x,z])=>art.floor(x,z)))-.11;
  art.prism(p,base,f.y+.63-base,'#a6ada7','#aab0a9');
  roofEdge(art,p,f.y+.61,'#c9c8b9',.062);

  const width=4.67,first=-4.67,last=first+width;
  const glass=(a:number,v:number,lift=0):Point3=>f.point(-.60-(2.22+lift)*Math.cos(a),v,.47+(3.13+lift)*Math.sin(a));
  const colors=['#65858e','#5b7b8a','#809c9e','#718e98','#4d6574','#96b0aa'];
  const bands=15,bays=22;
  for(let row=0;row<bands;row++){
    const a=row/bands*Math.PI/2,b=(row+1)/bands*Math.PI/2;
    for(let bay=0;bay<bays;bay++){
      const v=first+width*bay/bays,end=first+width*(bay+1)/bays;
      art.surface([glass(a+.003,v+.008),glass(b-.003,v+.008),glass(b-.003,end-.008),glass(a+.003,end-.008)],
        colors[(bay*11+row*7)%colors.length],'glass');
      if(row<11&&(bay+row*2)%6<2)art.surface([
        glass(a+.016,end-.025,.012),glass(b-.013,end-.025,.012),glass(b-.013,v+.027,.012),glass(a+.016,v+.027,.012),
      ],(row+bay)%4===0?'#e6c18a':'#a7afb4','window-light');
      if(row===0)art.beam(glass(0,v),glass(Math.PI/2,v),.014,'#82989d');
      art.beam(glass(a,v,.018),glass(a,end,.018),.022,row%4===0?'#b8bfb9':'#78858a');
      art.beam(glass(a,v,.018),glass(b,v,.018),bay%5===0?.046:.017,bay%5===0?'#c5c9c3':'#8a9c9f');
    }
    for(const v of [first,last]){
      art.beam(glass(a,v,.03),glass(b,v,.03),.13,'#d6d6cb',.16);
    }
    if(row%3===0)yield;
  }

  const lobbyWall=(v:number)=>{
    const curve:Array<[number,number]>=Array.from({length:15},(_,i)=>{
      const a=i/14*Math.PI/2;
      return [-.60-2.22*Math.cos(a),.47+3.13*Math.sin(a)];
    });
    return [...curve,[2.81,3.58],[2.81,.51]].map(([u,y])=>f.point(u,v,y));
  };
  art.surface(lobbyWall(first),'#dedcd1'); art.surface(lobbyWall(last).reverse(),'#c8c9bd');
  const gable=walls(art,f.ring([[-2.76,first],[2.80,first],[2.80,first+.06],[-2.76,first+.06]]))[0];
  gable.ledge(.29,.68,f.y+2.70,f.y+3.31,.033,'#47717f');
  lettering(gable,'PRASADS',f.y+3.011,'#e8e0cf',.073,.486,.045);
  for(const t of [.41,.59]){
    gable.ledge(t-.079,t+.079,f.y+.97,f.y+2.41,.032,'#a1a79b');
    gable.panel(t-.071,t+.071,f.y+1.008,f.y+2.365,t<.5?'#5e7b81':'#ad8368','solid',.041);
    gable.panel(t-.063,t+.065,f.y+1.08,f.y+1.24,'#ceba80','solid',.044);
    gable.panel(t-.031,t+.031,f.y+1.37,f.y+2.05,'#d5c09b','solid',.045);
  }
  f.box(1.12,-2.36,3.43,4.68,3.00,.61,'#c4c6ba');
  f.box(1.18,-2.30,3.48,4.44,.08,3.59,'#d9d7c8');
  f.box(-.56,-2.34,.12,4.63,.13,3.45,'#a3b0a9');

  const hall=block(art,{p:f.ring([[-2.92,-.01],[3.01,-.01],[3.01,4.58],[-2.92,4.58]]),h:3.37},
    '#dcdbce','#aab0a6',[-.96,-.27]);
  roof(art,hall,'#e2dfcf',false);
  const blank=hall.front;
  for(let i=0;i<22;i++){
    const a=.075+i*.0385,b=a+.0387;
    const top=(t:number)=>.66+2.36*Math.exp(-((t-.48)**2)*38);
    art.surface([blank.point(a,f.y+.44,.042),blank.point(a,f.y+top(a),.042),
      blank.point(b,f.y+top(b),.042),blank.point(b,f.y+.44,.042)],['#4a5d68','#425561','#485961'][i%3],'glass');
  }
  for(const t of [.23,.78]){
    blank.ledge(t-.105,t+.105,f.y+2.28,f.y+3.02,.057,'#b9ad98');
    blank.panel(t-.095,t+.095,f.y+2.32,f.y+2.984,t<.5?'#547883':'#ae775c','solid',.064);
    blank.panel(t-.079,t+.079,f.y+2.345,f.y+2.450,'#e7ca91','solid',.068);
    blank.panel(t-.037,t+.029,f.y+2.510,f.y+2.846,'#c3b493','solid',.068);
  }
  for(const face of hall.faces){
    for(const t of [.12,.87])for(let row=0;row<5;row++){
      const radius=.042+row*.006;
      art.surface(Array.from({length:10},(_,i)=>{
        const a=i*Math.PI/5;
        return face.point(t+Math.cos(a)*radius/face.length,f.y+.58+row*.48+Math.sin(a)*radius,.036);
      }),'#576568','glass');
    }
  }
  for(const [u,v,w,d] of [[1.2,1.92,1.97,2.95],[1.73,-3.04,1.4,1.4],[.11,3.37,1.33,.77]]){
    f.box(u,v,w,d,.073,3.393,'#858f90');
    for(let j=0;j<7;j++)f.box(u,v-d*.45+j*d*.15,w,.027,.041,3.456,'#c3c7b9');
  }
  yield;

  const porch=f.ring([[-3.19,-4.62],[-2.55,-4.62],[-2.55,4.30],[-3.19,4.30]]);
  art.grade(porch,.123,'#b6b6aa');
  const gateWall=walls(art,f.ring([[-2.915,-3.72],[-2.915,-.86],[-2.80,-.86],[-2.80,-3.72]]))[0];
  const at=f.y+.58;
  for(let i=0;i<8;i++){
    const a=.052+i*.115,b=a+.098;
    gateWall.panel(a,b,at-.23,at+.15,'#435d62','glass',.045);
    if(i%2===0)gateWall.panel(a+.005,b-.005,at-.188,at+.133,'#d1ab7f','window-light',.05);
  }
  gateWall.ledge(-.02,1.02,at+.135,at+.215,.38,'#c2c4b8');
  gateWall.ledge(-.01,1.01,at+.215,at+.255,.33,'#8f9a96');
  const chars='PRASADS',paint=['#7b647e','#c77458','#78a487','#6588a4','#cfaa63','#9d6f83','#81a1a5'];
  for(const [i,ch] of [...chars].entries()){
    const t=.5+(i-3)*.216*gateWall.textDirection/gateWall.length;
    word(gateWall,ch,t,at+.398,.052,paint[i],false,.176,'lamp');
  }
  for(let step=0;step<5;step++){
    const [x,z]=f.at(-3.19+step*.075,-2.23);
    art.box(x,z,.080,2.72,.033,art.floor(x,z)+.095+step*.05,'#a4aba4',-f.turn);
  }
  for(const v of [-3.43,-.99,1.52,3.55]){
    const [x,z]=f.at(-3.04,v);
    art.glow(x,art.floor(x,z)+.62,z,3.1,8);
  }
  // The small radial-roof restaurant and the cinema steps share the frontage.
  const restaurant=block(art,{p:survey.prasads[1].ring as Ring,h:.83},'#b6a28a','#aa8569',[.34,.91]);
  yield* curtain(restaurant,1,{band:'ribbon',pitch:.25,frame:'#987b62',colors:['#6f8582','#536a6b','#788983']},.17,.14);
  const [rx,rz]=[5.55,-80.02],ry=restaurant.top;
  art.profile(rx,rz,ry,[[1.51,0],[1.40,.053],[1.20,.122],[.19,.38],[0,.39]],'#b89274',24);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;
    art.beam([rx+Math.cos(a)*1.43,ry+.064,rz+Math.sin(a)*1.43],[rx,ry+.391,rz],.013,'#98816d');
  }
  for(const t of [.10,.52,.88]){
    const [x,,z]=restaurant.front.point(t,0,.095);
    art.glow(x,art.floor(x,z)+.40,z,1.85,3.4);
  }
}

function* ravindra(art:SiteArt) {
  const building=block(art,{p:survey.ravindra[0].ring as Ring,h:1.88},'#d8d0bd','#bcb7a8',[.65,.76]);
  const {front,grade:y,top}=building;
  roof(art,building,'#d6cfc1',false);
  const core=yard(art,20.45,16.58,.738);
  core.box(.03,-.54,4.08,2.28,.113,top+.045,'#c4c1b2');
  core.box(-.22,-.29,3.33,1.62,.09,top+.15,'#a9a59a');
  for(const u of [-1.34,.98]){
    core.box(u,-.36,.24,.80,.158,top+.237,'#b5b4a8');
    for(let i=0;i<5;i++)core.box(u,-.66+.135*i,.20,.032,.016,top+.397,'#8d9087','metal');
  }
  for(let i=0;i<7;i++){
    const a=.214+i*.083,b=a+.060;
    front.ledge(a-.010,b+.010,y+.865,y+1.711,.047,'#b9b5a6');
    front.panel(a,b,y+.891,y+1.685,['#535f63','#647479','#5c6869'][i%3],'glass',.056);
    for(let q=0;q<4;q++){
      const s=.03+(q+.45)*.20;
      front.panel(a+.025*(b-a),b-.025*(b-a),y+.897+s*.78,y+.906+s*.78,'#827b67','solid',.060);
    }
    if(i%2===1)front.panel(a+.005,b-.005,y+.92,y+1.21,'#d4a773','window-light',.063);
  }
  for(const t of [.124,.879]){
    front.ledge(t-.054,t+.054,y+.86,y+1.59,.06,'#b38768');
    const color='#dbc7a1';
    const artLine=(nodes:[number,number][])=>{
      for(let j=1;j<nodes.length;j++){
        const [a,h]=nodes[j-1],[b,l]=nodes[j];
        art.beam(front.point(t+a,y+h,.073),front.point(t+b,y+l,.073),.025,color);
      }
    };
    artLine([[0,1.48],[-.019,1.42],[-.019,1.34],[.014,1.29],[.024,1.19],[.035,.97]]);
    artLine([[-.022,1.32],[-.034,1.24],[-.010,1.20],[.010,1.25],[.032,1.33]]);
    artLine([[-.006,1.18],[-.027,1.07],[.024,1.05]]);
  }
  front.ledge(.069,.937,y+.709,y+.824,.15,'#d9cdb9');
  lettering(front,'RAVINDRA BHARATHI',y+.767,'#435056',.039,.50,.157);
  for(let i=0;i<3;i++){
    const a=.277+i*.15,b=a+.149-.031;
    front.ledge(a,b,y+.187,y+.631,.085,'#6a4e39');
    for(let col=0;col<3;col++)for(let row=0;row<6;row++){
      const t=a+(b-a)*(.06+col*.32);
      front.panel(t,t+(b-a)*.19,y+.220+row*.062,y+.251+row*.062,'#ab8c62','solid',.092);
    }
    front.panel(a+.009,b-.008,y+.605,y+.626,'#d8ae72','window-light',.094);
  }
  for(const t of [.155,.752]){
    front.ledge(t,t+.094,y+.184,y+.605,.087,'#695240');
    for(let row=0;row<9;row++)for(let col=0;col<6;col++){
      const a=t+col*.015;
      front.panel(a,a+.009,y+.195+row*.044,y+.215+row*.044,'#b8a383','solid',.093);
    }
  }
  for(let i=0;i<6;i++){
    const depth=.142+i*.075;
    front.ledge(.16-i*.014,.844+i*.014,y+.168-i*.029,y+.195-i*.029,depth,i<2?'#9b7e69':stone);
  }
  porchStrip(art,front,.02,.96,.02,1.31,'#b4ac9a');
  front.ledge(.062,.941,y+.613,y+.702,.31,'#d0c4ae');
  for(const t of [.179,.83]){
    const [x,,z]=front.point(t,0,.24);
    art.glow(x,z,y+.595,2.45,4.1);
  }
  for(const t of [.21,.37,.55,.73,.86]){
    const [x,,z]=front.point(t,0,.265);
    art.box(x,z,.049,.11,.015,y+.613,'#f0d3a0',0,'lamp');
  }
  for(const t of [.095,.912]){
    const [a,,b]=front.point(t,0,.51),p=yard(art,a,b,Math.atan2(-front.nx,front.nz));
    const floor=art.floor(a,b);
    p.box(0,0,.59,.25,.15,floor+.09,'#b59d83');
    p.box(0,0,.56,.228,.026,floor+.24,'#7c8768');
    for(const u of [-.16,0,.16])art.ellipsoid(...p.at(u,0),floor+.278,.10,.075,.09,'#6c8059');
  }
  yield;
  for(const face of building.faces.filter(face=>face!==front)){
    for(let i=1;i<=9;i++){
      const t=i/10;
      face.panel(t-.031,t+.026,y+.55,y+.74,'#78827c','glass');
      face.ledge(t-.032,t-.027,y+.43,top-.10,.039,'#b3ad9c');
    }
  }
  art.grade(auditoriumCourt,.063,'#92948a');
  footpath(art,auditoriumWalk,'#b7b3a4');
  const [x,z]=[24.16,19.54],ground=art.floor(x,z);
  art.prism(oval(x,z,.67,.53,24,.50),ground+.054,.084,'#b9a994','#c7b7a1');
  art.prism(oval(x,z,.57,.43,24,.50),ground+.138,.014,'#648289','#72999b');
  for(const [radius,base,h] of [[.43,.15,.065],[.29,.215,.074],[.16,.289,.068]]){
    art.cylinder(x,z,radius,h,ground+base,'#77979d',20,radius*.70);
  }
  art.cylinder(x,z,.036,.092,ground+.36,'#b8b4a4');
  for(const u of [-.37,0,.37])art.glow(x+u,z,ground+.22,1.0,.65);
  const lawn:Ring=[[20.69,21.51],[21.38,20.47],[22.91,19.87],[22.76,20.30],[21.49,21.56],[21.27,22.30]];
  art.grade(lawn,.085,'#7f8b67');
  art.path(lawn.concat([lawn[0]]),.065,.124,'#a8a58d');
  for(const [i,[a,b]] of ([[21.22,21.72],[26.48,19.17],[25.90,17.93]] as Ring).entries())
    addDistrictTree(art,a,b,.64+i*.12,i===2?2:0,i+25,'oldCity');
  for(const [a,b] of [[22.08,22.38],[25.85,20.06],[26.72,22.36]] as Ring)poleLight(art,a,b,.55);
  for(const [px,pz] of [[22.34,22.75],[23.3,23.12],[25.14,23.29],[26.27,23.24]])bollard(art,px,pz);
  const kiosk=yard(art,25.77,22.4,-.19),ky=kiosk.grade(0,0);
  kiosk.box(0,0,.43,.27,.34,ky+.06,'#aa9e87');
  kiosk.box(0,0,.52,.35,.041,ky+.397,'#777f79');
  kiosk.box(0,-.139,.28,.013,.163,ky+.17,'#566d72','glass');
  kiosk.box(0,-.146,.25,.009,.016,ky+.325,'#e3bc87','lamp');
  for(const [a,b] of [[22.72,22.97],[26.52,20.91]] as Ring){
    const q=yard(art,a,b,.28),low=q.grade(0,0);
    q.box(0,0,.44,.115,.042,low+.148,'#a08567');
    for(const u of [-.163,.163])q.box(u,0,.038,.085,.083,low+.066,'#787d74','metal');
    q.box(0,.058,.44,.027,.062,low+.195,'#a08567');
  }
  yield;
}
function* ntrGhat(art:SiteArt,_survey:unknown,site:CitySite) {
  const [x,z]=site.center,y=art.floor(x,z),tau=2*Math.PI;
  const ground=oval(x,z,4.18,3.77,42,.18);
  art.grade(ground,.048,'#80916d');
  const walk=oval(x,z,3.79,3.40,42,.18);
  art.path([...walk,walk[0]],.47,.080,'#a78c76');
  const black='#505554',dark='#3f4645';
  const base=Math.min(y,...oval(x,z,2.52,2.28,12).map(([x,z])=>art.floor(x,z)))-.09;
  for(let i=0;i<8;i++){
    art.prism(oval(x,z,2.81-i*.115,2.59-i*.112,46,.12),base+i*.043,.09,black,i%2?'#77756a':'#888373');
  }
  for(const a of [Math.PI/4,Math.PI*.75,Math.PI*1.25,Math.PI*1.75]){
    const u=x+Math.cos(a)*1.54,v=z+Math.sin(a)*1.40;
    art.cylinder(u,v,.14,.28,base+.35,'#414b4a',12,.115);
    art.cylinder(u,v,.112,1.22,base+.61,black,12,.115);
    for(let fluting=0;fluting<12;fluting++){
      const phase=fluting/12*tau;
      art.cylinder(u+.108*Math.cos(phase),v+.108*Math.sin(phase),.013,1.14,base+.65,'#77766b',5);
    }
    art.ellipsoid(u,v,base+1.90,.113,.145,.111,'#585d58');
    for(const d of [-.024,.024])art.ellipsoid(u+d,v+.093,base+1.919,.017,.025,.015,'#838079');
  }
  const crownPoint=(a:number,level:number):Point3=>{
    const crest=.415*Math.max(0,Math.cos(a*2+.65))**1.2+.098*Math.sin(a*3+.2);
    const edge=.028*Math.cos(a*26);
    const radius=[1.80,1.89,1.87,1.73,1.46,1.38,1.65][level];
    const h=[1.79,1.87,1.98,2.05+edge,2.08+crest,2.05+crest,1.905][level];
    return [x+Math.cos(a)*radius,base+h,z+Math.sin(a)*radius*.89];
  };
  const metal=['#565b57','#6b6d65','#8a8576','#c7c4b5','#ddd7c6','#a19f90'];
  for(let i=0;i<72;i++){
    const a=i*tau/72,b=(i+1)*tau/72;
    for(let j=0;j<6;j++){
      art.surface([crownPoint(a,j),crownPoint(a,j+1),crownPoint(b,j+1),crownPoint(b,j)],metal[j],'metal');
    }
    if(i%24===0)yield;
  }
  art.box(x,z,1.65,1.21,.20,base+.39,'#a49375',.15);
  art.box(x,z,1.48,1.07,.054,base+.585,'#6e7166',.15);
  art.box(x,z,.89,.57,.119,base+.623,dark,.15);
  for(let i=0;i<7;i++){
    const dx=(i-3)*.115,dz=-.29-Math.abs(i-3)*.055;
    art.beam([x+dx,base+.55,z+dz],[x+dx*.32+.045,base+.90+(3-Math.abs(i-3))*.097,z+dz+.15],
      .042,'#4c5553',.062);
  }

  const approach:Ring=[[57.13,-80.12],[58.52,-81.67],[59.95,-83.26],[61.89,-84.48],[64.18,-85.12]];
  const direction=[.794,-.608] as const,cross=[-.608,-.794] as const;
  art.path(approach,.86,.115,'#ab8770');
  for(const [u,v] of approach.slice(1,4)){
    const h=art.floor(u,v)+.07;
    for(const side of [-1,1]){
      for(let k=0;k<6;k++){
        const a=k/6,b=(k+1)/6;
        const arc=(t:number):Point3=>[u+cross[0]*side*.77*(1-t**1.4),h+.79*t,v+cross[1]*side*.77*(1-t**1.4)];
        art.beam(arc(a),arc(b),.038,'#4b5150',.048);
      }
      const px=u+cross[0]*side*.56+direction[0]*.23,pz=v+cross[1]*side*.56+direction[1]*.23,py=art.floor(px,pz);
      art.cylinder(px,pz,.074,.12,py,'#ad8c66',10,.086);
      art.rock(px,pz,.103,.135,py+.113,'#627b57');
    }
  }
  for(const a of [.24,1.16,2.03,3.1,4.06]){
    const [u,v]=[x+3.0*Math.cos(a),z+2.75*Math.sin(a)];
    const h=art.floor(u,v);
    art.uplight(u,v,3.4,6.8);
    for(let i=0;i<4;i++){
      art.ellipsoid(u+i*.102,v-.20,h+.107,.069,.039,.071,['#c98d65','#b98785','#d1af75'][i%3]);
    }
  }
  for(const [u,v] of [[56.04,-83.28],[52.7,-78.72],[57.41,-77.22],[61.72,-83.0]] as Ring)
    art.tree(u,v,.75,'#6c855b',true);
}

function* pvStatue(art:SiteArt,_survey:unknown,site:CitySite) {
  const [x,z]=site.center,y=art.floor(x,z);
  const base=oval(x,z,.92,.86,28,.05);
  art.grade(base,.056,'#bfb7a5');
  art.cylinder(x,z,.553,.092,y+.044,'#87908a',6,.536);
  art.cylinder(x,z,.476,.278,y+.134,'#738080',6,.347);
  art.cylinder(x,z,.369,.05,y+.412,'#a39a86',6,.345);
  const f=siteFrame(art,site.center,-2.69),brown='#806549',lit='#9e7b52',dark='#67573f';
  f.box(0,-.456,.167,.014,.112,.180,'#c1a577');
  for(const u of [-.056,.058])f.box(u,.012,.081,.111,.038,.459,dark);
  for(const [u,top] of [[-.061,-.039],[.063,.032]]){
    art.taperedRod(f.point(u,0,.484),f.point(top,0,.676),.032,.039,brown,8);
  }
  const contour=(u:number,v:number,h:number,w:number,d:number,a:number,color:string)=>{
    const [x,z]=f.at(u,v);
    art.ellipsoid(x,z,y+h,w,d,a,color,-f.turn);
  };
  contour(0,0,.695,.106,.100,.056,brown);
  contour(0,0,.751,.111,.084,.060,lit);
  contour(-.006,-.005,.874,.054,.072,.049,lit);
  contour(-.009,-.010,.919,.049,.023,.046,dark);
  contour(-.046,0,.874,.017,.021,.016,lit);
  contour(.042,0,.873,.014,.019,.014,lit);
  contour(0,-.047,.868,.019,.025,.011,lit);
  art.taperedRod(f.point(-.080,0,.795),f.point(-.121,.011,.677),.030,.024,brown,7);
  art.taperedRod(f.point(-.121,.011,.677),f.point(-.114,-.025,.617),.023,.019,lit,7);
  art.taperedRod(f.point(.081,0,.793),f.point(.122,.008,.699),.029,.023,brown,7);
  art.taperedRod(f.point(.122,.008,.699),f.point(.078,-.044,.68),.022,.017,lit,7);
  for(const s of [-1,1]){
    art.beam(f.point(s*.029,-.047,.824),f.point(s*.043,-.057,.738),.018,'#b09063');
    art.beam(f.point(s*.043,-.057,.738),f.point(s*.033,-.043,.664),.015,'#b09063');
  }
  const rail=oval(x,z,.83,.77,32);
  for(let i=0;i<rail.length-4;i++){
    const [u,v]=rail[i],[a,b]=rail[(i+1)%rail.length],p=art.floor(u,v),q=art.floor(a,b);
    art.beam([u,p+.235,v],[a,q+.235,b],.021,'#657b68');
    art.cylinder(u,v,.014,.18,p+.053,'#657b68',7);
  }
  art.uplight(x-.65,z-.38,2.8,5.5);art.uplight(x+.37,z+.62,2.6,5.1);
  yield;
}

function boardwalk(art:SiteArt,walk:Ring) {
  art.path(walk,.69,.092,'#b1ac9c');
  art.path(walk,.61,.105,'#c6bdab');
  for(let i=1;i<walk.length;i++){
    const a=walk[i-1],b=walk[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const at=(t:number):Point3=>{
      const x=a[0]+(b[0]-a[0])*t+.30,z=a[1]+(b[1]-a[1])*t;
      return [x,art.floor(x,z)+.28,z];
    };
    const count=Math.ceil(length/.46);
    for(let k=0;k<count;k++){
      const p=at(k/count),q=at((k+1)/count);
      art.beam(p,q,.018,'#6d7c71');
      art.cylinder(p[0],p[2],.014,.175,p[1]-.175,'#66776d',6);
    }
  }
}

function loveHyd(art:SiteArt) {
  const f=siteFrame(art,[10.86,-148.18],Math.PI*.49);
  f.box(0,0,1.26,.35,.086,.068,'#b4aea0');
  const heart='#b85450';
  const segments:Ring=[[-.57,.282],[-.49,.384],[-.43,.34],[-.37,.409],[-.285,.333],[-.32,.256],[-.46,.171],[-.57,.282]];
  art.surface(segments.map(([u,y])=>f.point(u,-.12,y)),heart,'lamp');
  for(let i=1;i<segments.length;i++){
    const [a,h]=segments[i-1],[b,l]=segments[i];
    art.beam(f.point(a,-.088,h),f.point(b,-.088,l),.025,'#ad5048',.07);
  }
  const face=walls(art,f.ring([[-.24,-.12],[.59,-.12],[.59,-.04],[-.24,-.04]]))[0];
  word(face,'HYD',.49,f.y+.288,.049,'#e5dece',false,.015,'lamp');
  const [x,z]=f.at(0,-.32);
  art.glow(x,art.floor(x,z)+.36,z,2.1,4.5);
}

function* peoplesPlaza(art:SiteArt) {
  const plaza:Ring=[[4.71,-162.64],[8.48,-164.10],[11.05,-163.23],[12.65,-160.12],[12.47,-154.62],
    [11.71,-149.51],[9.40,-148.3],[5.80,-148.9],[4.92,-152.6],[4.62,-157.0]];
  art.grade(plaza,.053,'#ada88f');
  const eventGround:Ring=[[5.57,-161.9],[9.21,-162.14],[10.72,-160.4],[10.5,-151.53],[6.01,-151.48],[5.55,-157.5]];
  art.grade(eventGround,.068,'#8b9c84');
  art.path([...eventGround,eventGround[0]],.26,.086,'#c5c1ae');
  const shore:Ring=[[7.95,-163.43],[12.67,-162.68],[13.23,-162.24],[13.33,-161.68],[13.22,-157.67],
    [12.28,-151.1],[11.54,-148.77],[10.34,-148.41]];
  boardwalk(art,shore);
  for(const [side,x] of [[-1,5.19],[1,10.94]]){
    for(let i=0;i<7;i++){
      const z=-160.17+i*1.46,y=art.floor(x,z);
      if(i%2!==0)art.tree(x+side*.13,z,.74,'#738961',true);
      art.box(x,z,.17,.45,.052,y+.105,'#a38466');
      for(const offset of [-.14,.14])art.box(x,z+offset,.115,.043,.067,y+.062,'#77796a');
      poleLight(art,x-side*.13,z+.36,.58);
    }
  }
  for(const [i,part] of survey.peoplesPlaza.entries()){
    const pad=block(art,{p:part.ring as Ring,h:[.54,.34,.36][i]},'#b8ad92','#a7a08e',[-.91,.19]);
    const {front,grade,top}=pad;
    front.ledge(.04,.96,grade+.073,top-.08,.035,'#394d4c');
    front.ledge(.02,.98,top-.074,top+.046,.13,'#b2aaa0');
    for(const t of [.13,.86]){
      const [x,,z]=front.point(t,0,.08);
      art.glow(x,grade+.32,z,2.7,5.2);
    }
    if(i===0){
      front.ledge(.06,.94,top-.12,top+.009,.156,'#6b7f75');
      lettering(front,'PEOPLES PLAZA',top-.051,'#ebe1c5',.026,.5,.169);
    }
    yield;
  }
  art.path([[4.52,-152.02],[5.6,-152.12],[6.52,-151.28],[8.51,-150.01],[10.76,-149.03]],.53,.092,stone);
  loveHyd(art);
}

export const waterfrontBuilders={
  'waterfront:prasads':prasads,
  'waterfront:ntrGhat':ntrGhat,
  'waterfront:ravindra':ravindra,
  'waterfront:pvStatue':pvStatue,
  'waterfront:peoplesPlaza':peoplesPlaza,
};
