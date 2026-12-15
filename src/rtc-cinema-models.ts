import { edgeFacing, poleLight, walls, type Wall } from './hitec-facade';
import { block, curtain, lettering, nightEntry, porchStrip, roof } from './streetscape-model-kit';
import { middle, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import survey from './lower-tank-bund-survey.json';

type Cinema = 'sandhya'|'devi'|'sudarshan'|'saptagiri'|'mayuri'|'odeon';
type CinemaDesign = { height:number; heading:MapPoint; wall:string; roof:string; trim:string; sign:string; caption:string };

const designs:Record<Cinema,CinemaDesign>={
  sandhya:{height:1.83,heading:[-.35,.94],wall:'#d5d2c8',roof:'#8494a4',trim:'#a15645',sign:'#f4d9ac',caption:'SANDHYA 70MM'},
  devi:{height:1.94,heading:[.91,.43],wall:'#bcb7a2',roof:'#a69b85',trim:'#8e593e',sign:'#e9dab1',caption:'DEVI 70MM'},
  sudarshan:{height:1.82,heading:[.92,.30],wall:'#c98172',roof:'#8e817a',trim:'#8ac9c1',sign:'#e9e4c6',caption:'SUDARSHAN 35MM'},
  saptagiri:{height:1.79,heading:[.94,.40],wall:'#ab5d53',roof:'#ad9b89',trim:'#81a29a',sign:'#fae5bd',caption:'SAPTAGIRI 70MM'},
  mayuri:{height:1.35,heading:[.42,-.91],wall:'#dbc4a9',roof:'#a99b88',trim:'#aa4c4a',sign:'#f4dec5',caption:'SREE MAYURI'},
  odeon:{height:4.15,heading:[-.93,-.38],wall:'#b3ac9b',roof:'#a8a49b',trim:'#6e7774',sign:'#f5dba6',caption:'ODEON MALL'},
};

export function cinemaFront(art:SiteArt,key:Cinema){
  return edgeFacing(walls(art,survey[key][0].ring as Ring),...designs[key].heading);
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

function entry(art:SiteArt,face:Wall,trim:string,depth:number,apron=depth+.31) {
  nightEntry(art,face,trim,depth,.69,'#556c6c');
  porchStrip(art,face,.01,.99,.01,apron,'#b6ad98',.083);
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
    // Devi's cream panel grid is capped by a red parapet and a two-tone roof sign.
    front.ledge(0,1,y+.48,top-.44,.044,'#d6cdb1');
    for(let i=1;i<9;i++)front.panel(i/9-.003,i/9+.003,y+.49,top-.44,'#aa987f','metal',.051);
    for(let j=0;j<4;j++)front.ledge(.005,.995,y+.5+j*.25,y+.513+j*.25,.055,'#ae9f8b');
    front.ledge(0,1,top-.46,top+.03,.11,'#ae5544');
    for(const t of [.17,.74])front.ledge(t,t+.012,top-.46,top+.03,.12,'#eed1a0');
    front.ledge(.10,.90,top+.03,top+.31,.048,'#f8efd5');
    lettering(front,'DEVI',top+.176,'#265d6b',.044,.36,.057,false);
    lettering(front,'70 MM',top+.164,'#a33126',.027,.69,.057,false);
    front.ledge(.085,.915,y+.64,y+.86,.112,'#555452');
    lettering(front,d.caption,y+.75,'#fbe2b7',.032,.5,.118);
    for(let i=0;i<5;i++)front.ledge(.71-i*.018,.974,y+.02+i*.023,y+.044+i*.023,.47-i*.058,'#a8a18d');
  }else if(key==='sudarshan'){
    for(let i=0;i<5;i++){
      const t=.10+i*.20;
      for(const side of [-1,1]){
        const edge=t+side*.056;
        art.surface([front.point(t,y+.70,.19),front.point(t,top+.14,.19),
          front.point(edge,top+.066,.065),front.point(edge,y+.70,.065)],side<0?d.trim:'#79b8b5');
        art.surface([front.point(t,top+.14,.19),front.point(edge,top+.066,.065),
          front.point(edge,top,.0),front.point(t,top,0)],d.trim);
      }
      if(i===4)break;
      for(let row=0;row<9;row++)for(let col=0;col<3;col++){
        const a=t+.063+col*.027;
        front.panel(a,a+.019,y+.816+row*.10,y+.876+row*.10,'#715048','solid',.024);
      }
    }
    front.ledge(.03,.97,y+.49,y+.737,.21,'#e4decb');
    lettering(front,d.caption,y+.614,'#3d3839',.023,.5,.219,false);
    for(const t of [.118,.882])front.panel(t-.087,t+.087,y+.51,y+.71,'#ac3337','solid',.216);
    for(const t of [.20,.5,.8])front.ledge(t-.006,t+.006,top,top+.39,.038,'#515962');
    front.ledge(.15,.85,top+.17,top+.367,.053,'#335762');
    lettering(front,d.caption,top+.27,'#e6ebcf',.026,.50,.057);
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
    const ivory='#ede8d8',ink='#704239';
    front.ledge(0,1,y+.47,top-.25,.056,ivory);
    for(let i=0;i<9;i++){
      const t=(i+.5)/9;
      front.panel(t-.018,t+.018,y+.52,top-.475,'#81796c','solid',.064);
      const [x,,z]=front.point(t,0,.067);
      art.arch(x,z,
        top-.47,.128,.175,Math.atan2(front.nx,front.nz),'#726f60',false);
    }
    for(const h of [top-.5,top-.43,top-.24])front.ledge(0,1,h,h+.036,.098,ivory);
    front.panel(.22,.78,top-.215,top+.018,'#554e45','solid',.04);
    front.ledge(.305,.695,top-.21,top+.021,.101,'#f4eddc');
    lettering(front,d.caption,top-.088,ink,.024,.5,.106,false);
    art.surface([front.point(.273,top+.028,.127),front.point(.5,top+.151,.127),front.point(.727,top+.028,.127)],ivory);
    for(const t of [.273,.727])art.beam(front.point(t,top+.028,.127),front.point(.5,top+.151,.127),.042,'#ada391');
    front.ledge(.325,.675,y+.475,y+.637,.281,'#f8eacc');
    lettering(front,'SANDHYA',y+.552,'#a4332b',.022,.5,.286,false);
    for(const [a,b] of [[0,.29],[.68,1]]){
      for(let j=0;j<=15;j++){
        const t=a+(b-a)*j/15;
        art.beam(front.point(t,y+.081,1.25),front.point(t,y+.32,1.25),.014,'#544b41');
      }
      for(const h of [.14,.281])art.beam(front.point(a,y+h,1.25),front.point(b,y+h,1.25),.021,'#463f36');
    }
    for(let j=0;j<10;j++){
      const t=(j+.5)/10;
      art.beam(front.point(t,top+.016,-.15),front.point(t,top+.016,-5.18),.028,'#aab4b8');
    }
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
  entry(art,front,d.trim,depth,key==='sandhya'?1.29:key==='devi'?.73:undefined);
  if(key!=='sudarshan')for(const [i,t] of [.092,.908].entries())poster(front,t,y+.17,.30,.25,i);
  const [x,,z]=front.point(.5,0,depth+.24);
  art.glow(x,z,art.floor(x,z)+.63,3.4,8.1);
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
  edge.ledge(.055,.945,y+2.22,y+2.58,.341,'#353936');
  lettering(edge,'ZUDIO',y+2.40,'#f5e8ce',.051,.25,.355);
  lettering(edge,'FUNX',y+2.40,'#f2c08a',.050,.75,.355);
  entry(art,edge,d.trim,.32,.78);
  roof(art,exterior,'#c7bead');
  for(const t of [.26,.72]){
    const [x,,z]=edge.point(t,0,.37);
    art.glow(x,z,y+1.3,5,14);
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
