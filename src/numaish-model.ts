import { gable,yard,type Yard } from './heritage-district-kit';
import { edgeFacing,poleLight,walls,word } from './hitec-facade';
import { exterior,frame,oval,type Ring,type SiteArt } from './site-model-kit';
import { numaishAisles,numaishGate,numaishPavilions,numaishWheel,numaishWheelTurn } from './numaish-layout';
import stalls from './numaish-stalls.json';

const ivory='#ede5ce',iron='#54605c',amber='#ecc688';
const cloth=['#7795a1','#bc7057','#b2a17d','#6d9683','#a6636d','#b39c68'];

function tallGate(art:SiteArt,q:Yard,y:number){
  const siding='#ca7c56',sand='#d9a673',bright='#edd1a2';
  for(const u of [-1.00,1.00]){
    const w=.28;
    q.box(u,0,w+.10,.34,.074,y,bright);
    q.box(u,0,w,.28,.94,y+.05,siding);
    q.box(u,0,w+.07,.33,.065,y+.91,bright);
    q.box(u,0,w+.09,.36,.052,y+.995,sand);
    for(const n of [-1,1])q.box(u+n*.08,.16,.038,.03,.76,y+.14,bright);
  }
  const sign=q.rectangle(0,0,2.24,.19);
  q.box(0,0,2.24,.19,.25,y+.99,siding);
  q.box(0,0,2.3,.23,.045,y+1.22,bright);
  const front=edgeFacing(walls(art,sign),-Math.sin(q.turn),Math.cos(q.turn));
  word(front,'EXHIBITION GROUNDS',.5,y+1.152,.025,ivory,false,.03,'lamp');
  front.panel(.29,.71,y+1.006,y+1.104,'#a84f3f','solid',.023);
  word(front,'AJANTA GATE',.5,y+1.064,.018,'#fff0b4',false,.036);
  for(let i=0;i<17;i++){
    const u=(i-8)*.122;
    const [x,z]=q.at(u,.112);
    art.box(x,z,.033,.027,.036,y+.993+.052*(1-(u/.99)**2),'#f0c27b',q.angle,'lamp');
  }
  for(const u of [-1.05,1.07])art.uplight(...q.at(u,.25),2.8,8);
}

function bigWheel(art:SiteArt,q:Yard){
  const y=q.grade(0,0)+.028,hub=y+1.84,body='#a86f60';
  art.grade(q.rectangle(0,0,3.88,2.0),.013,'#b9a282');
  for(const side of [-1,1])for(const v of [-.50,.50]){
    art.beam(q.point(side*1.34,v,y),q.point(side*.042,v*.57,hub),.062,body);
    q.box(side*1.34,v,.20,.25,.04,y,'#8a7b69');
  }
  art.beam(q.point(0,-.42,hub),q.point(0,.42,hub),.12,iron);
  for(const u of [-1.45,1.45]){
    const [x,z]=q.at(u,.74);
    poleLight(art,x,z,.94);
    art.glow(x,z,y+.54,5.6,7.8);
  }
}

function stringLights(art:SiteArt,q:Yard,a:number,b:number,v:number,y:number){
  for(const end of [a,b])art.cylinder(...q.at(end,v),.021,.89,y,iron,6);
  for(let i=0;i<10;i++){
    const t=i/9,u=a+(b-a)*t,height=y+.89-4*t*(1-t)*.16;
    q.box(u,v,.022,.024,.027,height-.03,amber,'lamp');
    if(i<9){
      const next=(i+1)/9;
      art.beam(q.point(u,v,height),q.point(a+(b-a)*next,v,y+.89-4*next*(1-next)*.16),.011,iron);
    }
  }
}


type StallKind=keyof typeof stalls;
const categories:Record<StallKind,string[]> = {
  textiles:['HANDLOOMS','SAREES','SHAWLS'],
  craft:['HANDICRAFTS','BANGLES','WOODWORK'],
  food:['CHAAT','CHAI','SWEETS'],
};

function stall(art:SiteArt,q:Yard,u:number,w:number,d:number,base:number,kind:StallKind,variant:number){
  const roof=cloth[variant%cloth.length],shade=cloth[(variant+2)%cloth.length];
  const front=d*.42,back=-d*.45;
  q.box(u,back,w,.033,.35,base,'#a89c82');
  for(const side of [-1,1])for(const v of [back,front]){
    q.box(u+side*w*.45,v,.022,.024,.46,base,iron);
  }
  gable(art,q,u,0,w,d,base+.442,.078,roof,shade,.026);
  q.box(u,front,w,.045,.067,base+.373,roof);
  const overhang=d*.51;
  for(let i=0;i<5;i++){
    const x=u+(i-2)*w*.177;
    q.box(x,overhang,w*.092,d*.11,.012,base+.431,i%2?roof:ivory);
    q.box(x,overhang+d*.055,w*.092,.017,.046,base+.390,i%2?roof:ivory);
  }
  q.box(u,d*.24,w*.80,.113,.127,base+.018,'#94765d');
  q.box(u,d*.24,w*.83,.13,.023,base+.145,'#b9a788');
  for(let i=0;i<4;i++){
    const x=u+(i-1.5)*w*.168,v=d*.245,tint=cloth[(variant*3+i)%cloth.length];
    if(kind==='food'){
      art.cylinder(...q.at(x,v),.019,.025,base+.17,i%2?'#a0794f':'#d2b080',8,.027);
    }else{
      q.box(x,v,w*.095,.061,.03,base+.169,tint);
      q.box(x,v-.011,w*.074,.048,.021,base+.199,cloth[(variant+i+3)%cloth.length]);
    }
    if(kind==='textiles'){
      q.box(x,back+.024,w*.095,.018,.175,base+.14,tint);
    }
  }
  const [x,z]=q.at(u,d*.32);
  art.box(x,z,.043,.033,.025,base+.319,'#ffe3a6',q.angle,'lamp');
  if(w>.4&&variant%3===0){
    const face=edgeFacing(walls(art,q.rectangle(u,front,w,.045)),-Math.sin(q.turn),Math.cos(q.turn));
    const names=categories[kind];
    word(face,names[Math.floor(variant/3)%names.length],.5,base+.389,.015,ivory,false,.009);
  }
  if(variant%3===0){
    const [x,z]=q.at(u-w*.22,0);
    art.box(x,z,.049,.054,.102,base+.05,shade,q.angle);
    art.ellipsoid(x,z,base+.18,.023,.028,.023,'#a77b59',q.angle);
  }
}

function carousel(art:SiteArt){
  const x=36.40,z=218.79,y=art.floor(x,z)+.043;
  art.grade(oval(x,z,1.11,.99,20),.021,'#908475');
  art.cylinder(x,z,.88,.050,y,'#b68150',20);
  art.cylinder(x,z,.052,.60,y,'#766659',8);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,b=a+Math.PI/6,c=Math.cos(a),s=Math.sin(a);
    art.surface([[x,y+.96,z],[x+.97*c,y+.66,z+.97*s],
      [x+.97*Math.cos(b),y+.66,z+.97*Math.sin(b)]],i%2?'#e3a458':'#b96948');
    art.cylinder(x+c*.83,z+s*.83,.015,.57,y+.084,'#ac815d',6);
    art.box(x+c*.94,z+s*.94,.034,.034,.029,y+.649,amber,0,'lamp');
    if(i%2===0)art.box(x+c*.55,z+s*.55,.15,.16,.105,y+.07,cloth[i%cloth.length],-a);
  }
  art.glow(x,z,y+.54,4,8);
}

function gateApproach(art:SiteArt,q:Yard){
  for(const side of [-1,1]){
    const u=side*1.87;
    for(let i=0;i<9;i++){
      const x=side*(1.25+i*.144),y=q.grade(x,0)+.015;
      q.box(x,0,.031,.03,.49,y,'#a37960');
    }
    const a=side*1.22,b=side*2.48;
    for(const h of [.19,.48]){
      art.beam(q.point(a,0,q.grade(a,0)+h),q.point(b,0,q.grade(b,0)+h),.035,'#b48764');
    }
    const y=q.grade(u,-.62)+.032;
    q.box(u,-.62,.45,.39,.40,y,'#b39a80');
    q.box(u,-.62,.51,.45,.045,y+.4,'#a4715d');
    q.box(u,-.42,.24,.018,.12,y+.185,'#debe86','window-light');
  }
}

function pavilion(art:SiteArt,outline:Ring,roof:string,index:number){
  const f=frame(outline),q=yard(art,f.x,f.z,facingAisle(yard(art,f.x,f.z,-f.angle)));
  const y=q.grade(0,0)+.046,h=index===0?.76:.56;
  art.prism(outline,y-.09,h+.09,'#b6a991',roof);
  for(const face of walls(art,outline)){
    if(face.length<.26)continue;
    face.ledge(0,1,y+h-.025,y+h+.018,.049,'#bab9aa');
    const n=Math.max(1,Math.round(face.length/.43));
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,half=.119/face.length;
      face.panel(t-half,t+half,y+.12,y+.37,i%3===0?'#b1946c':'#7a8175',i%3===0?'window-light':'glass',.031);
    }
  }
  if(index===0){
    const front=edgeFacing(walls(art,outline),-Math.sin(q.turn),Math.cos(q.turn));
    word(front,'EXHIBITION HALL',.5,y+.46,.032,'#e7dcc7',false,.037,'lamp');
    const [x,,z]=front.point(.5,y,.38);
    art.glow(x,z,y+.34,3.4,6.8);
  }
}

function midwaySquare(art:SiteArt){
  const x=59.30,z=212.21,y=art.floor(x,z)+.032;
  art.grade(oval(x,z,.77,.76,22),.043,'#b4a691');
  art.cylinder(x,z,.61,.085,y,'#baad95',16);
  art.cylinder(x,z,.54,.036,y+.075,'#84926a',16);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,px=x+.42*Math.cos(a),pz=z+.42*Math.sin(a);
    art.ellipsoid(px,pz,y+.17,.092,.074,.081,i%2?'#7b8f65':'#72885d');
    art.box(px,pz,.034,.034,.028,y+.119,'#e8bb72',0,'lamp');
  }
  art.cylinder(x,z,.082,.23,y+.104,'#b8af97',9);
  art.cylinder(x,z,.15,.026,y+.327,'#d6c9a9',14);
}

function facingAisle(q:Yard){
  const [x,z]=q.at(0,0);
  let distance=Infinity,direction=0;
  for(const path of numaishAisles){
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i],dx=c-a,dz=d-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      const ox=a+t*dx-x,oz=b+t*dz-z,ds=ox*ox+oz*oz;
      if(ds>=distance)continue;
      distance=ds;
      direction=-ox*Math.sin(q.turn)+oz*Math.cos(q.turn);
    }
  }
  return direction>=0?q.turn:q.turn+Math.PI;
}

function stallOpening(outline:Ring,u:number,width:number){
  let low=-Infinity,high=Infinity;
  for(const column of [u-width*.48,u,u+width*.48]){
    let a=Infinity,b=-Infinity;
    for(let i=0;i<outline.length;i++){
      const [x,z]=outline[i],[px,pz]=outline[(i+1)%outline.length];
      if((x<=column)===(px<=column))continue;
      const v=z+(pz-z)*(column-x)/(px-x);
      a=Math.min(a,v);
      b=Math.max(b,v);
    }
    low=Math.max(low,a);
    high=Math.min(high,b);
  }
  return {center:(high+low)/2,depth:high-low};
}

export function* numaish(art:SiteArt){
  const gate=yard(art,...numaishGate,-1.12);
  tallGate(art,gate,gate.grade(0,0)+.022);
  gateApproach(art,gate);
  bigWheel(art,yard(art,...numaishWheel,numaishWheelTurn));
  carousel(art);
  midwaySquare(art);
  for(const [i,aisle] of numaishAisles.entries()){
    art.path(aisle,i<2?.59:.36,.042,i<2?'#b0a79a':'#aba295');
  }
  yield;

  for(const [i,[outline,roof]] of numaishPavilions.entries())pavilion(art,outline,roof,i);
  yield;

  let rowIndex=0;
  for(const kind of ['textiles','craft','food'] as const){
    for(const footprint of stalls[kind]){
      const row=footprint as Ring;
      const f=frame(row);
      const turn=facingAisle(yard(art,f.x,f.z,-f.angle));
      const q=yard(art,f.x,f.z,turn);
      const c=Math.cos(turn),s=Math.sin(turn);
      const outline:Ring=exterior(row).map(([x,z])=>[(x-f.x)*c+(z-f.z)*s,-(x-f.x)*s+(z-f.z)*c]);
      const count=Math.max(1,Math.min(10,Math.round(f.w/.59))),w=f.w/count;
      art.grade(row,.049,'#a79781');
      for(let i=0;i<count;i++){
        const u=(i+.5)*w-f.w/2;
        const {center,depth}=stallOpening(outline,u,w*.92);
        if(depth<.17||!Number.isFinite(depth))continue;
        const bay=yard(art,...q.at(u,center),q.turn);
        stall(art,bay,0,w*.92,depth*.87,bay.grade(0,0)+.051,kind,rowIndex*2+i);
      }
      if(rowIndex%3===0&&f.w>1.15){
        const v=f.d*.57;
        stringLights(art,q,-f.w*.47,f.w*.47,v,q.grade(0,v)+.05);
        art.glow(...q.at(0,v),q.grade(0,v)+.34,2.1,4.7);
      }
      if(++rowIndex%4===0)yield;
    }
  }
  for(const path of numaishAisles.slice(0,3)){
    for(let i=1;i<path.length;i+=2){
      const [x,z]=path[i], [a,b]=path[i-1],length=Math.hypot(x-a,z-b);
      poleLight(art,x-.31*(z-b)/length,z+.31*(x-a)/length,.85);
    }
  }
}
