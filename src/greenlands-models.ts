import { manoharElevation, fernFront } from './begumpet-hotel-fronts';
import { shops, addOn } from './greenlands-shops';
import { greenlandsGrounds } from './greenlands-grounds';
import { gardenTree } from './alwal-scenery';
import { walls, facadeMark, roofEdge, poleLight, type Wall } from './hitec-facade';
import { parkingSpaces } from './landmark-parking';
import type { Ring, SiteArt } from './site-model-kit';
import { greenlandsPlaces } from './greenlands-places';

export type GreenlandsKey=keyof typeof greenlandsPlaces;
export function inGreenlands(key:string):key is GreenlandsKey {
  return Object.hasOwn(greenlandsPlaces,key);
}

// Local survey rings, inset at access roads. Retain the open side of the
// Manohar courtyard and the separate wings along Shanti Bagh Apartments Rd.
const outlines:Record<GreenlandsKey,Ring>={
  manohar:[[65.27,-445.49],[65.16,-441.35],[66.48,-439.72],[70.88,-439.79],
    [70.9,-442.52],[69.3,-443.96],[68.43,-443.1],[69.06,-442.39],[69.06,-441.6],
    [67.92,-441.61],[67.74,-442.14],[67.38,-442.55],[66.84,-442.77],[66.84,-444.38],
    [67.87,-443.46],[68.56,-444.18],[67.44,-445.42]],
  fernHotel:[[110.71,-378.83],[104.98,-379.44],[104.84,-378.14],[104.27,-378.2],
    [104.16,-377.16],[105.65,-377],[105.68,-377.23],[107.47,-377.04],[107.48,-377.16],
    [109.01,-376.99],[109.03,-377.17],[110.51,-377.01]],
  meridianPlaza:[[-137.53,-337.87],[-141.09,-334.35],[-140.3,-333.16],[-139.28,-332.2],
    [-138.64,-331.91],[-138.1,-331.78],[-136.84,-332.35],[-135.48,-333.71],[-136.31,-337.12]],
  lalBungalowCorner:[[-137.14,-338.91],[-135.71,-338.32],[-133.09,-338.24],[-131.85,-343.54],
    [-132.1,-343.54],[-133.06,-343.15],[-133.71,-342.51]],
  lakshmiNivas:[[-123.86,-342.67],[-129.01,-343.94],[-128.72,-341.14],[-124.61,-339.7],[-123.86,-342.38]],
  begumpetCghs:[[73.94,-447.12],[73.86,-444.22],[74.17,-444.19],[74.16,-443.58],[75.84,-443.55],
    [75.85,-444.1],[76.49,-444.11],[76.76,-443.61],[78.33,-443.51],[78.34,-443.85],
    [78.99,-443.84],[79.06,-448.13],[78.43,-448.14],[78.43,-448.58],[77.68,-448.59],
    [77.67,-448.37],[77.08,-448.38],[77.08,-448.6],[76.59,-448.61],[76.58,-448.1],[75.97,-448.11],
    [75.98,-448.62],[74.55,-448.52],[74.52,-447.46],[73.94,-447.46]],
  shantibagh:[[-98.82,-370.43],[-99.35,-370.61],[-99.94,-370.36],[-100.39,-370.93],
    [-101,-370.57],[-101.5,-371.24],[-102.25,-370.89],[-102.74,-371.47],[-103.29,-371.1],
    [-103.81,-371.74],[-104.35,-371.29],[-104.16,-370.75],[-104.82,-369.96],[-104.29,-369.24],
    [-103.72,-369.5],[-103.11,-368.97],[-102.61,-369.29],[-102.1,-368.79],[-101.63,-369.11],
    [-101.11,-368.58],[-100.53,-368.94],[-100.01,-368.32],[-99.52,-368.65],[-99.6,-369.21],
    [-98.91,-369.04],[-99.09,-368.53],[-98.73,-368.11],[-98.16,-368.36],[-97.72,-367.94],
    [-97.13,-368.2],[-96.74,-367.69],[-95.88,-368.15],[-96.12,-368.61],[-95.67,-369.13],
    [-96.19,-369.94],[-96.74,-369.69],[-97.26,-370.24],[-97.8,-369.96],[-98.32,-370.43]],
};
// Retain a walkable setback on the tight service-road plots.
function setback(ring:Ring,x:number,z:number,s:number):Ring{
  return ring.map(([a,b])=>[x+(a-x)*s,z+(b-z)*s]);
}
outlines.begumpetCghs=setback(outlines.begumpetCghs,76.64,-443.7,.932);
outlines.meridianPlaza=setback(outlines.meridianPlaza,-138.36,-334.74,.825);
outlines.lalBungalowCorner=setback(outlines.lalBungalowCorner,-134.66,-340.69,.84);
outlines.lakshmiNivas=setback(outlines.lakshmiNivas,-126.43,-341.86,.855);
outlines.shantibagh=setback(outlines.shantibagh,-100.2,-369.56,.939);

const northWing:Ring=[[-99.19,-371.73],[-98.78,-371.16],[-98.16,-371.49],[-97.82,-371.18]];
// Paired stairs on the long wing keep its outer corners inside both lanes.
for(let i=0;i<8;i++){
  const x=-97.73+i*.365,z=-371.92-i*.843;
  northWing.push([x,z],[x+.255,z-.24]);
}
northWing.push([-94.8,-378.58],[-95.61,-379.06]);
for(let i=0;i<8;i++){
  const x=-95.81-i*.42,z=-378.54+i*.87;
  northWing.push([x,z],[x+.17,z+.41]);
}

const cream='#f3ebd9';
const design={
  // Front edge, floors above lobby, walls, spandrels and glass
  manohar:[1,4,'#f9f6eb','#797774','#455868'],
  fernHotel:[0,6,'#f4f5ec','#579390','#347790'],
  shantibagh:[23,6,'#f5efe5','#998673','#425564'],
  meridianPlaza:[0,3,'#f4eee3','#676264','#395769'],
  lalBungalowCorner:[6,4,'#eadcc9','#a4624b','#33566a'],
  lakshmiNivas:[0,3,'#ded8cd','#9e9082','#48545f'],
  begumpetCghs:[0,4,'#f2e7d8','#225573','#45606d'],
} satisfies Record<GreenlandsKey,[number,number,string,string,string]>;

function portico(f:Wall,y:number){
  f.panel(.38,.62,y,y+.361,'#254453','glass',.04);
  f.ledge(.3,.7,y+.326,y+.473,.251,'#225573');
  facadeMark(f,'CGHS',.5,y+.399,.74,.118,.267,cream);
  for(const t of [.314,.686]){
    const [x,,z]=f.point(t,y,.192);
    f.art.cylinder(x,z,.029,.328,y,cream,8);
  }
}

function* wing(art:SiteArt,key:GreenlandsKey,ring:Ring,height:number,annex=false){
  const [front,levels,stone,trim,glass]=design[key];
  const [cx,cz]=greenlandsPlaces[key].center;
  const y=art.floor(cx,cz)+.085,low=Math.min(y,...ring.map(p=>art.floor(...p)))-.078,top=y+height;
  art.prism(ring,low,top-low,stone,'#d9d3c6');
  roofEdge(art,ring,top,cream,.047);
  const faces=walls(art,ring),hotel=key==='manohar',fern=key==='fernHotel';
  const flats=key==='shantibagh';
  const bay=fern?.55:flats?.57:.42;
  const rise=(height-.52)/levels;
  for(const [i,f] of faces.entries()){
    if(i%5===0)yield;
    if(f.length<.26)continue;
    if(hotel){manoharElevation(f,i,y,top);continue;}
    if(i===front&&!annex){
      if(fern){fernFront(f,y,top);continue;}
      if(flats){
        f.panel(.085,.915,y,y+.367,'#243849','glass',.024);
        f.ledge(.024,.976,y+.346,y+.399,.165,cream);
        for(const t of [.103,.5,.897])f.ledge(t-.016,t+.016,y,y+.346,.038,'#91816e');
      }
      if(!flats&&key!=='begumpetCghs'){shops(f,y,top,key);continue;}
    }
    if(annex&&key==='lalBungalowCorner'&&i===2){addOn(f,y,top);continue;}
    const n=Math.max(1,Math.round(f.length/bay));
    const ribbon=!flats&&!fern&&key!=='begumpetCghs';
    for(let j=0;j<n;j++){
      const balcony=flats&&f.length>.48&&(j+i)%4===1;
      const margin=balcony?.068:ribbon?.03:flats?.29:.185;
      const a=(j+margin)/n,b=(j+1-margin)/n;
      if(flats){
        if(i!==front||annex)f.panel(a,b,y+.123,y+.325,glass,'glass');
      }else f.panel((j+.032)/n,(j+.968)/n,y+.047,y+.413,glass,'glass');
      for(let level=0;level<levels;level++){
        const h=y+.52+rise*level,lit=(level*11+7*j+i*3)%9<2;
        f.panel(a,b,h+.058,h+rise-.039,glass,'glass',.013);
        if(lit)f.panel(a+.028/n,b-.028/n,h+.066,h+rise-.047,'#ffd089','window-light',.016);
        if(balcony){
          f.ledge(a,b,h,h+.028,.092,cream);
          f.panel(a,b,h+.026,h+.11,trim,'solid',.091);
        }else if(fern){
          f.panel((j+.486)/n,(j+.514)/n,h+.056,h+rise-.035,stone,'solid',.019);
        }
      }
      if(ribbon&&j%3===0)
        f.ledge(j/n,(j+.11)/n,y+.016,top,.044,cream);
    }
    f.ledge(0,1,y+.436,y+.51,.037,flats?cream:trim);
    if(ribbon)for(let k=1;k<levels;k++){
      const h=y+.52+k*rise;
      f.panel(0,1,h-.031,h+.048,stone,'solid',.017);
    }
  }
  if(key==='begumpetCghs')portico(faces[front],y);
  yield;
  return top;
}

function grounds(art:SiteArt,key:GreenlandsKey){
  if(key==='manohar'){
    // The one-way drive is already a city road. Leave both ends clear.
    art.grade([[64.81,-445.5],[65.41,-445.49],[65.21,-441.02],[66.14,-439.78],
      [70.88,-439.86],[70.9,-439.13],[65.99,-439.13],[64.71,-440.83]],.061,'#d7c5ac');
    art.grade([[67,-444.23],[68.5,-442.84],[68.85,-441.79],[67.96,-441.82],[67,-442.95]],.066,'#789951');
    for(const [i,[x,z]] of [[67.27,-443.22],[68.23,-442.21],[70.62,-439.42],
      [70.97,-438.99],[64.99,-445.15],[63.76,-444.64],[63.7,-442.85],[63.82,-441.11]].entries())
      gardenTree(art,x,z,i<5?.68:1.03,304+i,i<5?'palm':'shade');
    parkingSpaces(art,[68.87,-439.69],[70.45,-439.75],5,1,.08);
    for(const i of [0,1,3,4])art.parkVehicle('car',69.03+i*.316,-439.47-i*.005,1.56,.36,.088);
    for(const z of [-444.96,-442.41])poleLight(art,64.78,z);
    const sign=walls(art,[[62.81,-444.97],[62.81,-443.07],[63,-443.07],[63,-444.97]])[0];
    const base=art.floor(62.81,-444);
    for(const z of [-444.97,-443.07]){
      art.box(62.81,z,.164,.157,.48,base,cream);
      art.box(62.81,z,.187,.18,.036,base+.48,'#b89969');
      art.cylinder(62.81,z,.063,.112,base+.516,'#ffe89a',6,.045,'lamp');
    }
    sign.ledge(0,1,base,base+.449,.064,cream);
    facadeMark(sign,'THE MANOHAR',.5,base+.242,1.56,.137,.081,'#724f2b');
    const [x,,z]=sign.point(.5,base,.086);
    for(let j=0;j<4;j++){
      art.beam([x,base+.369+Math.sin(j*.785)*.067,z+Math.cos(j*.785)*.067],
        [x,base+.359-Math.sin(j*.785)*.067,z-Math.cos(j*.785)*.067],.029,'#c79a39');
    }
  }else if(key==='fernHotel'){
    art.grade([[105.03,-379.35],[110.72,-378.76],[110.85,-380.04],[105.16,-380.64]],.068,'#cfc7b6');
    art.path([[108.59,-379.02],[108.03,-379.24],[107.80,-379.57],[107.75,-380.07]],.45,.083,'#b3a597');
    parkingSpaces(art,[109.38,-379.12],[110.54,-378.95],4,-1,.096);
    for(const i of [0,1,3])art.parkVehicle('car',109.51+i*.32,-379.32+i*.034,1.67,.37,.1);
    for(const [i,x] of [105.29,105.83,106.37,110.62].entries())
      gardenTree(art,x,-379.72+(x-105)*.107,.795+.05*i,241+i,'palm');
    poleLight(art,109.21,-379.69);
  }else if(key==='shantibagh'){
    art.grade([[-99.33,-371.51],[-98.21,-371.03],[-98.52,-370.43],[-99.59,-370.61]],.057,'#cbbea4');
    art.path([[-99.31,-369.14],[-99.39,-368.64],[-99.17,-368.28],[-98.69,-367.89],[-98.71,-367.5]],.236,.076,'#c2b59d');
    const gate=walls(art,[[-98.28,-367.77],[-99.04,-367.94],[-99,-368.03]])[0];
    const entry=art.floor(-98.66,-367.85)+.286;
    gate.ledge(0,1,entry,entry+.107,.086,'#3b4950');
    facadeMark(gate,'SHANTIBAGH',.5,entry+.053,.689,.082,.098,'#ffde9f');
    for(const [i,[x,z]] of [[-98.25,-371.1],[-99.28,-370.92],[-103.96,-371.62],
      [-102.31,-368.98],[-100.83,-368.66],[-99.73,-368.36],[-97.65,-367.85]].entries())
      gardenTree(art,x,z,1.04+.14*(i%3),451+i,i>2?'palm':'shade');
  }else if(key==='lakshmiNivas'){
    art.path([[-125.63,-343],[-125.67,-344.6]],.42,.086,'#ece2c9');
    parkingSpaces(art,[-128.75,-343.68],[-126.64,-343.32],7,-1,.091);
    for(const i of [0,2,3,5])art.parkVehicle('car',-128.54+i*.299,-343.86+i*.052,1.74,.35,.094);
  }else if(key==='meridianPlaza'){
    art.path([[-139.04,-335.54],[-139.74,-336.24]],.36,.067,'#c6bda6');
  }else if(key==='begumpetCghs'){
    art.grade([[73.9,-447.12],[73.88,-444.2],[73.25,-444.27],[73.27,-447.16]],.067,'#d4c9b3');
    art.path([[74.15,-445.68],[73.06,-445.66]],.43,.076,'#efe0c9');
  }
}

export function* greenlandsBlock(art:SiteArt,key:GreenlandsKey,height:number){
  const top=yield* wing(art,key,outlines[key],height);
  if(key==='shantibagh')yield* wing(art,key,northWing,height,true);
  if(key==='lalBungalowCorner')yield* wing(art,key,setback([[-129.41,-338.14],[-129.43,-339.86],
    [-129.87,-343.56],[-130.93,-343.46],[-130.73,-340.58],[-131.06,-340.47],[-131.29,-338.19]],-130.3,-340.5,.765),2.1,true);

  const plant:Record<GreenlandsKey,Ring>={
    manohar:[[69.92,-440.63]],
    fernHotel:[[105.65,-378.47],[109.81,-377.98]],
    meridianPlaza:[[-138.33,-333.31],[-136.89,-334.38]],
    shantibagh:[[-103.37,-370.34],[-100.32,-369.71],[-97.07,-369.01],[-97.86,-372.44],[-96.36,-375.83]],
    lakshmiNivas:[[-127.78,-342.18],[-124.97,-341.58]],
    lalBungalowCorner:[[-133.3,-340.32]],
    begumpetCghs:[[74.94,-445.38],[77.94,-446.73]],
  };
  for(const [x,z] of plant[key]){
    art.box(x,z,.61,.423,.182,top,'#b9ada0');
    art.box(x,z,.65,.46,.029,top+.182,'#ede4d6');
    for(const d of [-.136,.136])art.cylinder(x+d,z,.096,.052,top+.211,'#4c626b',8);
  }
  if(key==='manohar'){
    for(let j=0;j<9;j++)for(const x of [65.74,66.39])
      art.box(x,-445.14+j*.391,.591,.353,.05,top+.04,'#3f5462');
    for(let j=0;j<7;j++)art.box(66.99+j*.39,-440.14,.351,.45,.05,top+.04,'#475b69');
  }
  yield;
  greenlandsGrounds(art,key);
  yield;
  grounds(art,key);
}
