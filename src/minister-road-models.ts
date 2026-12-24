import type { CitySite } from './city-site-places';
import type { SiteArt, Ring } from './site-model-kit';
import { yard, type Yard } from './heritage-district-kit';
import { facadeMark, walls, word } from './hitec-facade';
import { createPedestrians } from './site-pedestrians';
import type { SiteCoverage } from './site-detail-fade';

const cream='#eee8d7',rail='#59646b',glass='#32728a',blue='#215783';
const greens=['#597b43','#456c4a','#799555','#315e4c'];

function fence(art:SiteArt,points:Ring){
  for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[a,b]=points[j];
    const n=Math.ceil(Math.hypot(x-a,z-b)/.52);
    for(let i=0;i<n;i++){
      const u=x+(a-x)*i/n,v=z+(b-z)*i/n,w=u+(a-x)/n,t=v+(b-z)/n;
      const h=art.floor(u,v)+.065,H=art.floor(w,t)+.065;
      art.surface([[u,h,v],[w,H,t],[w,H+.13,t],[u,h+.13,v]],'#b3a998');
      art.beam([u,h+.20,v],[w,H+.20,t],.017,rail);
      art.box(u,v,.05,.05,.22,h,cream);
    }
  }
}
function car(q:Yard,x:number,z:number,color:string){
  const y=q.grade(x,z)+.091;
  q.box(x,z,.195,.425,.086,y,color);
  q.box(x,z+.01,.165,.248,.063,y+.086,'#435563','glass');
  q.box(x,z+.017,.17,.194,.014,y+.149,color);
  for(const a of [-.068,.068])q.box(x+a,z+.214,.047,.012,.025,y+.046,'#f2d195');
}

// Rotated to the divided road at Khanamet. Two mirrored C wings enclose
// the central link, two light courts and the landscaped entrance terrace.
function* hospital(art:SiteArt){
  const q=yard(art,-891.2,-642.15,.18);
  art.grade(q.rectangle(0,0,22.4,13.65),.052,'#839265');
  art.grade(q.rectangle(0,.35,20.65,12.16),.065,'#b9b4a8');
  const y=Math.max(...q.rectangle(0,.36,16,7.85).map(([x,z])=>art.floor(x,z)))+.09;
  for(const side of [-1,1])fence(art,[q.at(side*8.75,-6.82),q.at(side*.48,-6.82)]);
  art.path([q.at(0,-7.74),q.at(0,-5.45)],.76,.085,'#dbd2bf');
  fence(art,[q.at(10.12,-6.82),q.at(11.2,-6.82),q.at(11.2,6.82),q.at(-11.2,6.82),q.at(-11.2,-6.82),q.at(-10.12,-6.82)]);
  for(const side of [-1,1]){
    art.path([q.at(side*9.45,-7.91),q.at(side*9.45,-5.23),q.at(side*8.83,-4.98),q.at(0,-4.98)],1.01,.079,'#818381');
    art.path([q.at(side*9.45,-5.12),q.at(side*9.45,5.4),q.at(0,5.4)],.91,.078,'#838681');
    for(let i=0;i<13;i++){
      const u=side*(1.65+i*.52);
      art.tree(...q.at(u,-6.19),.56+.18*(i%3),greens[i%4],i%4===1,'canopy');
      car(q,side*(.4+i*.41),6.12,[cream,'#586979','#a75d3d','#dce1e8'][i%4]);
      if(!(i%4))art.lamp(...q.at(u,-5.65),q.grade(u,-5.65)+.45);
    }
    for(let j=0;j<12;j++)art.tree(...q.at(side*10.67,-5+j),1.08+(j%3)*.12,greens[j%4],false,'canopy');
    for(const u of [8.78,10.12])q.box(side*u,-6.82,.14,.14,.35,q.grade(side*u,-6.82)+.05,cream);
    q.box(side*10.46,-6.32,.54,.64,.32,q.grade(side*10.46,-6.32)+.058,'#52828e','glass');
    q.box(side*10.46,-6.32,.67,.73,.053,q.grade(side*10.46,-6.32)+.38,cream);
    const p:Ring=[[-8,-3.5],[-2.45,-3.5],[-2.45,-.92],[-5.12,-.92],[-5.12,1.31],[-2.45,1.31],[-2.45,4.18],[-8,4.18]].map(([u,v])=>q.at(side*u,v));
    const low=Math.min(...p.map(([x,z])=>art.floor(x,z)))-.05;
    art.prism(p,low,y-low,'#918f87');
    art.prism(p,y,4.48,cream,'#c9c8bd',[],'architectural');
    for(const wall of walls(art,p)){
      const bays=Math.ceil(wall.length/.49);
      for(let floor=0;floor<10;floor++){
        const base=y+.44*floor;
        wall.panel(.015,.985,base+.078,base+.358,glass,'glass');
        for(let k=1;k<bays;k++){
          const t=k/bays;
          wall.panel(t-.018/wall.length,t+.018/wall.length,base+.064,base+.376,k%3?rail:cream,'metal',.019);
          if((floor+3*k)%7===1)wall.panel(t+.008,t+.78/bays,base+.092,base+.34,'#f6deae','window-light',.02);
        }
      }
      for(let i=0;i<=bays;i+=3){
        const t=i/bays;
        wall.ledge(t,t+.09/wall.length,y,y+4.48,.075,cream);
      }
      wall.ledge(0,1,y+4.4,y+4.58,.082,'#faf8ef');
      yield;
    }
    for(const v of [-2.15,2.73]){
      q.box(side*5.54,v,3.9,1.56,.26,y+4.48,'#a9aaa5');
      for(let j=0;j<6;j++){
        q.box(side*(4.02+j*.59),v,.43,1,.11,y+4.74,'#e3e1d9');
        for(const dz of [-.24,.24])art.cylinder(...q.at(side*(4.02+j*.59),v+dz),.15,.03,y+4.85,rail,10);
      }
    }
    for(let j=0;j<4;j++)art.tree(...q.at(side*(2.84+j*.55),.24),.86,greens[j],false,'canopy');
  }
  const lobby=q.rectangle(0,1.63,4.9,5.1);
  art.prism(lobby,y-.22,3.24,glass,'#e7e5da',[],'glass');
  const front=walls(art,lobby)[0];
  for(let j=1;j<15;j++)front.ledge(j/15-.004,j/15+.004,y,y+3.01,.036,cream);
  front.ledge(.02,.98,y+2.36,y+2.83,.07,blue);
  front.ledge(.435,.565,y+2.287,y+2.922,.081,'#efece7');
  facadeMark(front,'SINDHU HOSPITALS',.5,y+2.61,.58,.57,.096,cream);
  q.box(0,.08,1.95,1.68,.18,y+3.02,'#7da9b8','roof-glazing');
  for(let u=-.9;u<=.91;u+=.3)q.box(u,.08,.031,1.7,.032,y+3.20,cream);
  for(const s of [-1,1]){
    art.grade(q.rectangle(s*1.67,-2.74,1.19,2.79),.088,'#5b8c54');
    for(let i=0;i<4;i++)art.tree(...q.at(s*1.67,-1.72-i*.63),.64,greens[i],true,'canopy');
    for(const v of [-3.91,-2.05])art.cylinder(...q.at(s*.94,v),.052,.63,y,cream);
  }
  for(let i=0;i<9;i++)q.box(0,-4.47+.39*i,2.05,.4,.037,y-.054+i*.006,'#d3c6b4');
  q.box(0,-2.74,2.18,3.54,.09,y+.62,cream);
  for(let u=-.86;u<1;u+=.29)q.box(u,-2.74,.236,3.33,.02,y+.71,'#78a5ad','roof-glazing');
  art.glow(...q.at(0,-3.6),y+.58,3.2,8);
}

const signs=['#8c342a','#204d69','#226462','#a85f22','#444352','#56322b'];
const food=['CHAAT','DABELI','DOSAS','MAYUR PAN','KULFI','JUICES','DIMMY PAN','SANDWICH','PAV BHAJI','SWEETS','MOMOS','TEA'];
const motor=['CAR SONICS','AUTO TRIM','WHEELS','CAR DECORS','AUTO AUDIO','SEAT COVERS','MAHESHWARI','CAR CARE','ACCESSORIES','MOTORS'];
function shop(art:SiteArt,q:Yard,u:number,v:number,w:number,d:number,i:number,cars:boolean){
  const sign=cars?motor[i]:food[i],paint=signs[i%signs.length],side=v<0?1:-1;
  const p=q.rectangle(u,v,w,d),base=Math.min(...p.map(pt=>art.floor(...pt)))-.04;
  const y=Math.max(...p.map(pt=>art.floor(...pt)))+.097,floors=2+(i*7%3),top=y+.48+floors*.35;
  art.prism(p,base,y-base,'#948779');
  art.prism(p,y,top-y,['#d7cdb9','#e1c197','#c8cec9','#d3b3a0'][i%4],'#b8b1a6',[],'architectural');
  for(const [k,face] of walls(art,p).entries()){
    const main=k===(side>0?2:0);
    face.ledge(0,1,top-.018,top+.084,.03,cream);
    if(k%2)continue;
    for(let j=0;j<floors;j++){
      const lo=y+.525+j*.35;
      for(let a=0;a<4;a++){
        const t=.06+a*.233;
        face.panel(t,t+.175,lo,lo+.225,'#386374','glass');
        face.panel(t+.084,t+.09,lo,lo+.225,cream,'metal',.022);
        if((j+a+i)%4===0)face.panel(t+.012,t+.079,lo+.02,lo+.21,'#f0d397','window-light',.026);
      }
      if(main)face.ledge(.026,.974,lo-.05,lo-.02,.095,cream);
    }
    if(!main)continue;
    face.panel(.03,.97,y+.02,y+.33,'#294958','glass');
    for(const t of [.03,.33,.66,.95])face.ledge(t,t+.022,y,y+.353,.054,cream);
    face.ledge(.01,.99,y+.31,y+.477,.086,paint);
    word(face,sign,.5,y+.397,Math.min(.022,w*.83/(sign.length*4)),cream,false,.095,'lamp');
    face.ledge(.012,.988,y+.29,y+.31,.21,paint);
    face.panel(.08,.92,y+.279,y+.294,'#ffe1a5','lamp',.21);
  }
  const a=v+side*d/2;
  if(i%3===1){
    for(let j=0;j<3;j++)q.box(u+(j-1)*.38,v,.34,1.31,.055,top,'#39536a');
  }else{
    q.box(u+.24,v,.59,.62,.29,top,'#c5bfb0');
    art.cylinder(...q.at(u-.44,v),.16,.25,top,rail,10);
  }
  if(cars){
    car(q,u-.19,a+side*.35,[cream,blue,'#c04631',rail][i%4]);
    for(let k=0;k<3;k++){
      const x=u+w*.32;
      art.cylinder(...q.at(x,a+side*.15),.092,.052,y+k*.057,'#343836',12);
      art.cylinder(...q.at(x,a+side*.15),.047,.012,y+k*.057+.05,'#a9afb0',10);
    }
  }else{
    q.box(u,a+side*.275,.82,.24,.102,y,paint);
    q.box(u,a+side*.275,.86,.25,.018,y+.102,cream);
    for(const dir of [-1,1])q.box(u+dir*.39,a+side*.275,.018,.018,.21,y+.108,rail);
    for(let j=0;j<7;j++)q.box(u+(j-3)*.14,a+side*.275,.14,.43,.032,y+.318,j%2?paint:cream);
    for(let j=0;j<5;j++)art.cylinder(...q.at(u+(j-2)*.118,a+side*.26),.05,.05,y+.12,j%2?'#dd9945':'#c3c9c4',7);
    for(const dir of [-1,1])art.cylinder(...q.at(u+dir*.72,a+side*.31),.082,.087,y,paint,9);
  }
  if(i%2===0)art.glow(...q.at(u,a+side*.28),y+.3,1.3,2.2);
}

// Keep the through lanes between shop terraces open. Coordinates are
// metres / 10 along each row, measured from the local street origin.
const terraces=[
  {side:-1,start:-5.51,end:2.71,first:0,count:4},
  {side:-1,start:3.97,end:6.42,first:4,count:1},
  {side:1,start:-5.51,end:-.89,first:5,count:3},
  {side:1,start:.46,end:7.5,first:8,count:4},
];
const garages=[{side:-1,start:5.5,end:32.9,first:0,count:10}];

function* street(art:SiteArt,cars:boolean){
  const q=cars?yard(art,132.8,-426.2,1.005):yard(art,165.4,-395.7);
  for(const {side,start,end,first,count} of cars?garages:terraces){
    const back=cars?4.38:4.22,front=cars?1.88:1.77,walk=cars?1.1:.93;
    fence(art,[q.at(start,side*front),q.at(start,side*back),q.at(end,side*back),q.at(end,side*front)]);
    for(let j=0;j<count;j++){
      const i=j+first,step=(end-start)/count,u=start+(j+.5)*step;
      art.grade(q.rectangle(u,side*(back+walk)/2,step,back-walk),.069,'#c9bca9');
      shop(art,q,u,side*(back+front)/2,step-.08,back-front-.07,i,cars);
      const x=u-step*.46,v=side*(front-.23);
      if(j%2)art.tree(...q.at(x,v),.57+(j%3)*.05,greens[j%4],false,'canopy');
      else art.lamp(...q.at(x,v),q.grade(x,v)+.49);
      yield;
    }
  }
}

function junction(art:SiteArt){
  // Flush apron between the Minister Road fork and the southern carriageway.
  // Keep both road arms open below the existing metro viaduct.
  art.grade([[129.8,-427.96],[134.55,-427.7],[134.03,-426.93],[134.78,-424.93],
    [133.12,-424.09],[131.9,-425.25],[130.89,-423.56],[129.77,-423.78],[130.39,-426.65]],.082,'#656865');
  for(let i=0;i<22;i++){
    const x=129.77+i*.211,z=-427+(x-129.77)*.038;
    art.box(x,z,.088,.49,.008,art.floor(x,z)+.087,'#ede7d6',-.038);
  }
  const island:Ring=[[131.72,-423.95],[132.18,-424.54],[132.84,-423.72],[133.73,-421.43],[131.42,-421.88]];
  art.grade(island,.094,'#78905c');
  for(let j=0;j<6;j++)art.tree(132+j%3*.39,-422.03-Math.floor(j/3)*.58,.64+j*.052,greens[j%4],false,'canopy');
  for(const [x,z] of [[131.98,-423.92],[134.71,-427.02],[129.31,-426.18]]){
    const y=art.floor(x,z)+.06;
    art.cylinder(x,z,.023,.52,y,rail,8);
    art.box(x,z,.117,.084,.26,y+.41,'#313a39');
    for(let i=0;i<3;i++)art.box(x,z+.047,.051,.014,.049,y+.435+i*.079,i===2?'#ff6639':'#343e3e',0,i===2?'lamp':'solid');
  }
  const q=yard(art,132.8,-426.2,1.005);
  for(let i=0;i<5;i++)art.tree(...q.at(4+i*1.21,1.59),.73+i*.08,greens[i%4],i%2===1,'canopy');
}

export function* frontage(art:SiteArt,_survey:unknown,site:CitySite){
  if(site.key==='frontage:sindhu')yield* hospital(art);
  else if(site.key==='frontage:rasool')junction(art);
  else yield* street(art,site.key==='frontage:minister');
}

export function activity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  const cars=site.key==='frontage:minister';
  if(!cars&&site.key!=='frontage:colony')return;
  const q=cars?yard(art,132.8,-426.2,1.005):yard(art,165.4,-395.7);
  const routes=(cars?garages:terraces).map(({side,start,end,count})=>({
    path:[q.at(start+.12,side*(cars?1.19:1.05)),q.at(end-.12,side*(cars?1.19:1.05))],
    count:cars?16:count*3,speed:.103,offset:.077,
  }));
  return {...createPedestrians(art,site.center,coverage,routes),maxSpan:63};
}
