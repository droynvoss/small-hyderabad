import { edgeFacing, poleLight, walls, type Wall } from './hitec-facade';
import { block, curtain, lettering, nightEntry, porchStrip, roof } from './streetscape-model-kit';
import { middle, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import survey from './lower-tank-bund-survey.json';

type Cinema = 'sandhya'|'devi'|'sudarshan'|'saptagiri'|'mayuri'|'odeon';
type CinemaDesign = { height:number; heading:MapPoint; wall:string; roof:string; trim:string; sign:string; caption:string };

const designs:Record<Cinema,CinemaDesign>={
  sandhya:{height:1.83,heading:[-.35,.94],wall:'#d2b49e',roof:'#ae9e8f',trim:'#a15645',sign:'#f4d9ac',caption:'SANDHYA 70MM'},
  devi:{height:1.94,heading:[.91,.43],wall:'#bcb7a2',roof:'#a69b85',trim:'#8e593e',sign:'#e9dab1',caption:'DEVI 70MM'},
  sudarshan:{height:1.82,heading:[.92,.30],wall:'#bc8990',roof:'#b1998c',trim:'#6eabb2',sign:'#e9e4c6',caption:'SUDARSHAN 35MM'},
  saptagiri:{height:1.79,heading:[.94,.40],wall:'#ab5d53',roof:'#ad9b89',trim:'#81a29a',sign:'#fae5bd',caption:'SAPTAGIRI 70MM'},
  mayuri:{height:1.35,heading:[.42,-.91],wall:'#dbc4a9',roof:'#a99b88',trim:'#aa4c4a',sign:'#f4dec5',caption:'SREE MAYURI'},
  odeon:{height:4.15,heading:[-.8,-.60],wall:'#b3ac9b',roof:'#a8a49b',trim:'#6e7774',sign:'#f5dba6',caption:'ODEON MALL'},
};

export function cinemaFront(art:SiteArt,key:Cinema){
  return edgeFacing(walls(art,survey[key][0].ring as Ring),...designs[key].heading);
}

function frames(face:Wall,y:number,w:number,top:number,rows:number,palette:string[]) {
  const bays=Math.max(3,Math.round(face.length/w));
  const start=y+.50, height=(top-start-.13)/rows;
  for(let row=0;row<rows;row++)for(let i=0;i<bays;i++){
    const a=(i+.075)/bays,b=(i+.925)/bays,low=start+row*height+.012,high=low+height-.025;
    face.panel(a,b,low,high,palette[(i*7+row*3)%palette.length],'glass',.034);
    if((i+row*2)%9===2)face.panel(a+.01,b-.01,low+.01,high-.014,'#dfba83','window-light',.038);
  }
  for(let i=0;i<=bays;i++){
    const t=i/bays;
    face.panel(Math.max(.004,t-.009),Math.min(.996,t+.009),start-.032,top-.075,'#c7c0aa','metal',.047);
  }
}

function poster(face:Wall,t:number,y:number,w:number,h:number,index:number) {
  const art=[
    ['#763c39','#d39a62','#d8ad83'],['#425868','#c37852','#d7ba91'],
    ['#485a54','#a4a05e','#d7aa73'],['#5f4964','#b17866','#d8a982'],
  ][index%4];
  const a=t-w/face.length/2,b=t+w/face.length/2;
  const width=b-a;
  face.ledge(a-.010,b+.010,y-.017,y+h+.017,.065,'#474643');
  face.panel(a,b,y,y+h,art[0],'solid',.069);
  face.panel(a+width*.08,b-width*.08,y+h*.09,y+h*.22,art[1],'solid',.072);
  face.panel(a+width*.32,b-width*.25,y+h*.40,y+h*.77,art[1],'solid',.073);
  face.panel(a+width*.45,b-width*.32,y+h*.67,y+h*.88,art[2],'solid',.074);
  face.panel(a+width*.20,b-width*.16,y+h*.32,y+h*.43,art[2],'solid',.076);
}

function marquee(face:Wall,caption:string,y:number,trim:string,text:string,lit=true){
  face.ledge(.051,.949,y-.124,y+.124,.101,trim);
  face.ledge(.045,.954,y+.092,y+.123,.127,'#ded1b2');
  lettering(face,caption,y,text,.047,.5,.133,lit);
}

function entry(art:SiteArt,face:Wall,trim:string,depth:number) {
  nightEntry(art,face,trim,depth,.69,'#556c6c');
  porchStrip(art,face,.03,.97,.034,depth+.31,'#b6ad98',.10);
  for(const t of [.06,.94]){
    const [x,,z]=face.point(t,0,depth+.22);
    poleLight(art,x,z,.48);
  }
}

function* singleScreen(art:SiteArt,key:Exclude<Cinema,'odeon'>) {
  const d=designs[key],p=survey[key][0].ring as Ring;
  const exterior=block(art,{p,h:d.height},d.wall,d.roof,d.heading);
  const {front,grade:y,top}=exterior;
  roof(art,exterior,key==='sudarshan'?d.trim:'#b5a594');
  for(const f of exterior.faces){
    if(f===front)continue;
    f.ledge(.016,.986,top-.06,top+.04,.062,'#d5bb9d');
    const count=Math.min(15,Math.max(2,Math.round(f.length/.49)));
    for(let i=0;i<count;i++){
      const a=(i+.17)/count,b=(i+.83)/count;
      f.panel(a,b,y+.37,y+.55,'#707870','glass');
      if(i%3===1)f.panel(a+.005,b-.005,y+.40,y+.53,'#bd9f6e','window-light',.017);
      f.panel(a,b,top-.36,top-.22,key==='devi'?'#838274':'#a29582','solid',.017);
    }
  }
  yield;
  if(key==='devi'){
    frames(front,y,.285,top,4,['#6e8586','#819492','#53696e','#93a2a0']);
    for(const t of [.012,.989])front.ledge(t-.009,t+.009,y+.20,top+.031,.097,'#c8bda5');
    marquee(front,d.caption,y+1.09,'#e0d5b9','#445b62');
    for(let i=0;i<5;i++)front.ledge(.71-i*.018,.974,y+.02+i*.023,y+.044+i*.023,.47-i*.058,'#a8a18d');
    poster(front,.28,y+.49,.58,.34,1);
  }else if(key==='sudarshan'){
    for(let i=0;i<4;i++){
      const t=.065+i*.29;
      front.ledge(t-.050,t+.055,y+.48,top+.065,.18,d.trim);
      for(let row=0;row<8;row++){
        const yy=y+.56+row*.132;
        for(let col=0;col<3;col++){
          const a=t+.078+col*.045;
          if(a<.961)front.panel(a,a+.027,yy,yy+.060,'#695d63','solid',.033);
        }
      }
    }
    marquee(front,d.caption,y+.60,'#487886',d.sign);
    lettering(front,'SUDARSHAN',top+.145,'#4d7782',.032,.50,.042,false);
    const counter=block(art,{p:survey.sudarshan[1].ring as Ring,h:.39},'#c9b397','#a59d85',d.heading);
    entry(art,counter.front,'#927362',.17);
    const [cx,cz]=middle(p);
    art.uplight(cx+front.nx*1.43,cz+front.nz*1.43,4,9);
  }else if(key==='saptagiri'){
    const angle=Math.atan2(front.nx,front.nz);
    for(let i=0;i<7;i++){
      const a=i/7,b=(i+1)/7,t=(a+b)*.5;
      front.ledge(a+.004,b-.004,y+.45,top-.084,.051,i%2===0?'#9d4841':'#a95452');
      const [x,,z]=front.point(t,0,.078);
      art.arch(x,z,top-.54,front.length*.129,.44,angle,d.trim,false);
      for(let j=1;j<4;j++){
        const q=a+(b-a)*j/4;
        front.panel(q-.002,q+.002,y+.49,top-.52,'#ce9c86','solid',.084);
      }
      for(let row=0;row<6;row++)front.panel(a+.006,b-.006,y+.53+row*.104,y+.54+row*.104,'#cb9984','solid',.089);
      front.ledge(a+.002,a+.009,y+.46,top+.04,.11,'#d6b19b');
    }
    marquee(front,d.caption,y+.64,'#754745',d.sign);
    poster(front,.5,y+.22,.63,.28,2);
  }else if(key==='sandhya'){
    for(let i=0;i<6;i++){
      const t=.035+i*.173;
      front.ledge(t-.014,t+.028,y+.49,top-.14,.119,'#bca58f');
      front.panel(t+.035,Math.min(.985,t+.148),top-.47,top-.25,'#7f8780','glass',.024);
    }
    for(const height of [.90,1.39,1.73])front.ledge(.043,.962,y+height-.044,y+height+.038,.097,'#b5977f');
    marquee(front,d.caption,y+.695,d.trim,d.sign);
    lettering(front,'SANDHYA 35MM',y+1.43,'#e9dbb9',.031,.49,.115);
    const side=edgeFacing(exterior.faces,-d.heading[1],d.heading[0]);
    side.ledge(.24,.76,top-.295,top-.04,.072,'#a15645');
    lettering(side,'SANDHYA 35MM',top-.157,'#f4d9ac',.040,.5,.081);
  }else{
    front.ledge(.04,.96,y+.48,y+.67,.20,'#ddc8a8');
    marquee(front,d.caption,y+.82,d.trim,d.sign,false);
    front.panel(.16,.84,y+.04,y+.445,'#685f55','solid',.061);
    for(let i=0;i<6;i++)front.panel(.19+i*.106,.197+i*.106,y+.05,y+.44,'#928274','metal',.075);
    porchStrip(art,front,.07,.94,.02,.55,'#b3aa94');
    const [x,,z]=front.point(.82,0,.29);
    poleLight(art,x,z,.44);
    return;
  }
  const depth=key==='devi'?.23:.26;
  entry(art,front,d.trim,depth);
  for(const [i,t] of [.14,.86].entries())poster(front,t,y+.44,key==='sandhya'?.39:.31,.29,i);
  const [x,,z]=front.point(.5,0,depth+.24);
  art.glow(x,art.floor(x,z)+.63,z,3.4,8.1);
}

function* odeon(art:SiteArt) {
  const d=designs.odeon;
  const exterior=block(art,{p:survey.odeon[0].ring as Ring,h:d.height},d.wall,d.roof,d.heading);
  const {front,grade:y,top}=exterior;
  yield* curtain(exterior,5,{band:'ribbon',pitch:.28,colors:['#576f73','#708784','#6f7d7b','#869793'],frame:'#c2baa7'},.54,.36);
  const edge=front;
  const depth=(t:number)=>.06+.24*Math.sin(Math.PI*t);
  for(let bay=0;bay<13;bay++){
    const a=bay/13,b=(bay+1)/13,da=depth(a),db=depth(b);
    for(let level=0;level<5;level++){
      const low=y+.50+level*.53;
      art.surface([edge.point(a,low,da),edge.point(a,low+.43,da),edge.point(b,low+.43,db),edge.point(b,low,db)],
        ['#536e74','#718a8d','#8b9c99','#677e7e'][(bay+level*3)%4],'glass');
      art.beam(edge.point(a,low+.454,da),edge.point(b,low+.454,db),.100,'#c9c4b5',.089);
    }
    art.beam(edge.point(a,y+.53,da),edge.point(a,y+3.16,da),.029,'#b3aea1');
  }
  edge.ledge(.018,.982,y+3.15,top-.096,.195,'#6d7370');
  edge.ledge(.12,.88,y+3.40,y+3.79,.228,'#4f5554');
  lettering(edge,'INOX',y+3.595,'#f1cc72',.067,.50,.234);
  edge.ledge(.076,.924,y+.63,y+.94,.35,'#535957');
  lettering(edge,d.caption,y+.784,d.sign,.051,.50,.361);
  lettering(edge,'ZUDIO',y+2.51,'#f5e8ce',.051,.25,.325);
  lettering(edge,'FUNX',y+2.51,'#f2c08a',.050,.75,.325);
  entry(art,edge,d.trim,.32);
  roof(art,exterior,'#c7bead');
  for(const t of [.26,.72]){
    const [x,,z]=edge.point(t,0,.37);
    art.glow(x,y+1.3,z,5,14);
  }
}

export const cinemaBuilders={
  'lower-tank-bund:sandhya':(art:SiteArt)=>singleScreen(art,'sandhya'),
  'lower-tank-bund:devi':(art:SiteArt)=>singleScreen(art,'devi'),
  'lower-tank-bund:sudarshan':(art:SiteArt)=>singleScreen(art,'sudarshan'),
  'lower-tank-bund:saptagiri':(art:SiteArt)=>singleScreen(art,'saptagiri'),
  'lower-tank-bund:mayuri':(art:SiteArt)=>singleScreen(art,'mayuri'),
  'lower-tank-bund:odeon':odeon,
};
