import { churroltoFascia } from './churrolto-frontage';
import { facadeMark, namedMark, type Wall } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { block, glazedLevel, nightEntry, roof } from './streetscape-model-kit';
import type { Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { BanjaraDiningKey, BanjaraDiningVenue } from './banjara-dining-places';

type Venue=BanjaraDiningVenue;
const shell:Record<Venue,{p:Ring;face:number;h:number}>={
  vasaara:{p:[[-246.78,-176.5],[-245,-176.72],[-245.14,-177.89],[-245.77,-177.81],[-245.81,-178.12],[-246.72,-178.01],[-246.56,-176.78],[-246.81,-176.75]],face:0,h:2.48},
  churrolto:{p:[[-186.44,-170.67],[-187.67,-170.82],[-187.84,-169.33],[-186.61,-169.19]],face:2,h:0.89},
  alvo:{p:[[-338.28,-184.99],[-339.69,-185.22],[-339.86,-184.17],[-338.45,-183.94]],face:0,h:0.83},
  cafin:{p:[[-322.27,-115.85],[-324.41,-116.28],[-324.69,-114.92],[-322.55,-114.49]],face:1,h:0.56},
  lemerian:{p:[[-225.95,-24.73],[-225.57,-27.51],[-227.27,-27.75],[-227.69,-24.68],[-227.36,-24.63],[-227.32,-24.92]],face:1,h:2.06},
  liberty:{p:[[-217.85,-26.14],[-221.18,-26.73],[-221.6,-24.42],[-218.26,-23.82]],face:0,h:2.37},
  seasons:{p:[[-282.87,-224.16],[-283.29,-223.68],[-283.2,-223.61],[-283.34,-223.46],[-283.12,-223.27],[-283.3,-223.07],[-282.87,-222.7],[-282.72,-222.88],[-281.83,-222.1],[-281.21,-222.82],[-281.9,-223.42],[-282,-223.3]],face:11,h:1.71},
  bourbon:{p:[[-388,-194.83],[-389.51,-195.08],[-389.78,-193.48],[-388.27,-193.23]],face:0,h:1.36},
  brew:{p:[[-313.84,-241.97],[-315.74,-242.62],[-316.91,-239.82],[-314.88,-239.12]],face:1,h:0.94},
  graffiti:{p:[[-178.62,-43.89],[-180.16,-43.85],[-180.12,-42.46],[-178.58,-42.5]],face:0,h:1.35},
  frog:{p:[[-375.58,-274.15],[-376.85,-274.25],[-377.06,-271.7],[-375.79,-271.6]],face:0,h:1.96},
  exotica:{p:[[-294.43,-60.79],[-295.71,-59.78],[-295.04,-58.45],[-293.69,-59.01]],face:3,h:2.08},
  ohris:{p:[[-275.08,-39.19],[-277.06,-37.96],[-275.96,-36.16],[-273.97,-37.39]],face:1,h:2.22},
  skypark:{p:[[-240.84,-35.46],[-240.83,-34.08],[-238.37,-34.1],[-238.38,-35.47]],face:3,h:1.98},
  joint:{p:[[-218.2,-141.86],[-219.75,-142.25],[-220.35,-139.89],[-218.8,-139.5]],face:2,h:0.73},
  velvet:{p:[[-455.33,-91.55],[-452.79,-90.31],[-451.89,-92.13],[-454.44,-93.37]],face:2,h:1.0},
};

// The Road 12 kerb runs against the source polygon at Ohri’s. Its street
// edge includes the portico, so recess the glazed lobby into that outline.
const milk='#f3eadb',oak='#995e38',iron='#373538',honey='#ffc36d';
type Style=[name:string,stucco:string,trim:string,levels:number,apron:number];
const styles:Record<Venue,Style>={
  vasaara:['VASAARA','#eadac3','#73412c',7,0.23],
  churrolto:['CHURROLTO','#fff4df','#512a21',1,1.01],
  alvo:['ALVO FINE BAKING','#c5b6a9','#273934',2,1.23],
  cafin:['CAFIN COFFEE & KITCHEN','#ffefd7','#403a32',1,0.53],
  lemerian:['LEMERIAN WORKIN CAFE','#d4cec3','#993a31',5,0.39],
  liberty:['A’LA LIBERTY','#d5c4a4','#623c27',6,.79],
  seasons:['ALL SEASONS RESTAURANT','#e6cdad','#302825',4,.71],
  bourbon:['BOURBON & BREEZE','#cab79f','#215154',3,1.4],
  brew:['BREW COW','#dfd6c7','#826045',2,.18],
  graffiti:['CAFE GRAFFITI','#d6b89a','#232222',3,.15],
  frog:['CRAZY FROG','#b8aea4','#2d3331',5,.99],
  exotica:['EXOTICA','#ede6db','#513629',5,1.05],
  ohris:['OHRI’S EATMOR',milk,'#ad332b',5,.51],
  skypark:['SKYPARK CAFE','#c1beb6','#302929',5,.26],
  joint:['THE JOINT','#f1e9d5','#76503a',1,.54],
  velvet:['VELVET','#faf0da','#286260',2,1.55],
};

function at(w:Wall,t:number,d:number):MapPoint{
  const [x,,z]=w.point(t,0,d);
  return [x,z];
}

function pot(art:SiteArt,p:MapPoint,y:number,seed:number){
  art.cylinder(...p,.068,.117,y,'#bf8f67',8,.09);
  art.rock(...p,.108,.155,y+.102,seed%2?'#59815e':'#77955b',seed);
}

function* entry(art:SiteArt,k:Venue,w:Wall){
  const [,paint,trim,,reach]=styles[k];
  const canopy=Math.min(.315,reach*.71);
  const side=(t:number)=>at(w,t,reach);
  art.grade([at(w,.012,.01),at(w,.988,.01),side(.988),side(.012)],.052,'#cbbbaa');
  art.path([at(w,.5,.015),side(.5)],Math.min(.42,w.length*.44),.073,'#ae9b84');
  const y=nightEntry(art,w,trim,canopy,.44);
  if(reach<.31)return y;
  const gate=(a:number,b:number):Ring=>[side(a),side(b)];
  yield* buildFrontage(art,[gate(.02,.24),gate(.76,.98)],{
    masonry:paint,cap:milk,iron,base:.106,rail:.081,pitch:.55,picketSpacing:.064,
  });
  for(const t of [.119,.881]){
    const p=at(w,t,reach*.55);
    if(k==='ohris'||(reach>.9&&k!=='churrolto'))art.tree(...p,k==='ohris'?.91:.69,'#5c8150',k==='ohris');
    else pot(art,p,art.floor(...p)+.055,t<.5?1:2);
  }
  return y;
}

function plate(w:Wall,k:Venue,y:number,depth:number,h:number){
  const [title,,trim]=styles[k];
  const color=k==='frog'?'#bfeb72':k==='graffiti'?'#ffc324':milk;
  w.ledge(.042,.958,y-h/2,y+h/2,depth,trim);
  if(k==='brew'||k==='seasons'||k==='ohris'||k==='vasaara'||k==='alvo'||k==='cafin'){
    namedMark(w,title,k==='seasons'?'ALL SEASONS':k==='ohris'?'EATMOR':k==='cafin'?'CAFIN':k==='alvo'?'ALVO':title,.5,y,w.length*.85,h*.92,depth+.009,color);
  }else{
    const logo=k==='skypark'||k==='graffiti'?title:null;
    facadeMark(w,title,.5,y,w.length*.845,h*.84,depth+.009,color,true,logo);
  }
}

function table(art:SiteArt,w:Wall,t:number,d:number,y:number,chair:string){
  const a=Math.atan2(w.nx,w.nz);
  art.cylinder(...at(w,t,d),.021,.109,y,iron,7);
  art.cylinder(...at(w,t,d),.108,.018,y+.106,oak,10);
  for(const s of [-1,1]){
    art.box(...at(w,t,d+s*.168),.133,.104,.069,y,chair,a);
    art.box(...at(w,t,d+s*.21),.133,.024,.124,y+.047,chair,a);
  }
}

// Terrace photographs in the restaurant listings show three different
// arrangements. Keep the dining furniture on the inside of the parapet.
function terrace(art:SiteArt,k:Venue,w:Wall,y:number){
  const angle=Math.atan2(w.nx,w.nz);
  const box=(t:number,d:number,width:number,depth:number,h:number,dy:number,c:string)=>
    art.box(...at(w,t,-d),width,depth,h,y+dy,c,angle);
  const garden=k==='exotica',sky=k==='skypark';
  const span=w.length*(garden?.53:.78),center=garden?.39:.5;
  const t0=center-span/(2*w.length),t1=center+span/(2*w.length);
  const trim=garden?'#69432b':sky?'#80898e':milk;
  for(const t of [t0,t1])for(const d of [.67,1.12])
    box(t,d,.047,.047,.384,0,trim);
  box(center,.894,span+.072,.54,.055,.375,trim);
  if(garden){
    box(.72,.63,.096,1.01,.015,.005,'#518589');
    for(let i=0;i<7;i++)box(t0+i*(t1-t0)/6,.9,.028,.54,.034,.428,oak);
    for(let i=0;i<4;i++)pot(art,at(w,.855,-.19-.25*i),y,i);
    table(art,w,.27,-.91,y,'#a34931');
  }else{
    box(.5,1.093,span,.036,.368,0,sky?'#52737e':'#226361');
    box(.5,.81,span*.71,.139,.132,0,sky?'#57483c':oak);
    for(let i=0;i<5;i++){
      const t=.23+i*.135;
      if(sky)box(t,.675,.021,.019,.36,0,iron);
      else art.cylinder(...at(w,t,-.666),.058,.12,y,oak,9);
    }
  }
  for(const t of (garden?[.23,.53]:[.24,.5,.76]))
    table(art,w,t,-.363,y,sky?'#b96d4b':garden?'#ac503f':'#bd9b74');
  for(const t of [.093,.904])pot(art,at(w,t,-.18),y,3);
  art.glow(...at(w,.5,-.72),y+.3,1.5,2);
}

function* build(art:SiteArt,k:Venue){
  const spec=shell[k], [,paint,trim,levels,reach]=styles[k];
  // Leave the front half of The Joint’s large roof polygon open for the
  // shaded court. The adjoining narrow pavilion carries its street sign.
  const body:typeof spec=k==='joint'?{...spec,p:[spec.p[0],spec.p[1],[-219.97,-141.38],[-218.42,-140.99]]}:spec;
  const house=block(art,body,paint,'#998f80',[0,1]);
  const {faces,grade,top}=house;
  const front=faces[spec.face];
  const diningRoof=k==='exotica'||k==='skypark'||k==='bourbon';
  const upper=top-.054;
  const pitch=(upper-grade-.53)/Math.max(1,levels-1);
  for(const w of faces){
    if(w.length<.325)continue;
    glazedLevel(w,0,grade+.03,grade+.395,{pitch:.32,band:'curtain',frame:trim,colors:['#577377','#728583']});
    for(let i=1;i<levels;i++){
      const low=grade+.53+(i-1)*pitch;
      glazedLevel(w,i,low,low+pitch,{pitch:k==='ohris'?.42:.345,frame:paint,
        band:w===front&&k!=='ohris'?'ribbon':'punched',colors:['#4c666f','#5c787e','#758686']});
      w.ledge(.01,.99,low+pitch-.034,low+pitch,.037,k==='ohris'?trim:paint);
    }
  }
  yield;
  roof(art,house,trim,!diningRoof&&k!=='joint'&&k!=='cafin');
  if(diningRoof)terrace(art,k,front,top+.005);
  // The Joint has a second low pavilion on the street edge. The shaded
  // courtyard behind it sits between white walls with timber shutters.
  if(k==='joint'){
    const porch=block(art,{p:[[-219.19,-138.9],[-219.03,-139.53],[-220.12,-139.81],[-220.28,-139.18]],h:.52},paint,trim,[0,1]);
    const w=porch.faces[3];
    const y=yield* entry(art,k,w);
    plate(w,k,y+.434,.338,.137);
    roof(art,porch,trim,false);
    const a=Math.atan2(front.nx,front.nz);
    const floor=grade+.079;
    art.grade([spec.p[2],spec.p[3],body.p[3],body.p[2]],.068,'#c8b59c');
    for(const t of [.02,.98]){
      art.box(...at(front,t,.746),.045,1.49,.37,floor,paint,a);
      for(let i=0;i<6;i++)pot(art,at(front,t,.17+i*.222),floor+.37,i);
    }
    for(const t of [.18,.5,.82]){
      if(t!==.5)table(art,front,t,.72,floor,milk);
      for(const d of [.19,1.29])art.box(...at(front,t,d),.03,.03,.49,floor,oak,a);
      art.box(...at(front,t,.74),.034,1.14,.034,floor+.48,oak,a);
      for(const d of [.5,.98])art.cylinder(...at(front,t,d),.22,.029,floor+.51,'#c19d70',12);
      if(t!==.5)front.ledge(t-.102,t+.102,grade+.127,grade+.344,.046,oak);
    }
    return;
  }
  const y=yield* entry(art,k,front);
  if(k==='vasaara'){
    // The occupied sixth floor is open at the street with a mustard
    // canopy, dark steel roof trusses and a narrow row of tables.
    const base=top-.35;
    front.ledge(.025,.975,base-.019,base+.015,.204,paint);
    front.ledge(.012,.988,top,top+.039,.231,'#dbad51');
    for(const t of [.05,.35,.65,.95]){
      art.beam(front.point(t,base,.186),front.point(t,top,.186),.016,iron);
      art.beam(front.point(t,top-.084,.186),front.point(t,top,.032),.014,iron);
    }
    for(const t of [.2,.5,.8]){
      art.cylinder(...at(front,t,.116),.022,.098,base+.015,trim,8);
      art.cylinder(...at(front,t,.116),.08,.018,base+.113,oak,10);
      pot(art,at(front,t-.108,.099),base+.015,3);
    }
    plate(front,k,base-.128,.094,.218);
    return;
  }
  if(k==='lemerian'){
    plate(front,k,grade+.714,.079,.206);
    for(let i=0;i<8;i++){
      const t=.074+i*.12;
      front.ledge(t-.006,t+.006,y+.025,y+.36,.074,trim);
    }
    facadeMark(front,'EMPERADO',.5,y+.432,.6,.076,.297,milk,true,null);
    return;
  }
  if(k==='cafin'){
    // Tall divided lights on the left and a deep white arch to the right.
    for(let i=0;i<9;i++){
      const t=.072+i*.037;
      front.ledge(t-.006,t+.006,y+.02,y+.354,.069,milk);
    }
    for(const t of [.584,.952])front.ledge(t-.022,t+.022,y+.02,y+.212,.163,paint);
    const arch=(a:number)=>front.point(.768+.184*Math.cos(a),y+.21+.162*Math.sin(a),.148);
    for(let i=0;i<12;i++)art.beam(arch(i*Math.PI/12),arch((i+1)*Math.PI/12),.041,paint);
    plate(front,k,y+.472,.33,.168);
    for(let i=0;i<6;i++)pot(art,at(front,.102+i*.157,-.135),top,i);
    for(const t of [.11,.89])for(const d of [.34,1.12])
      art.beam(front.point(t,top,-d),front.point(t,top+.372,-d),.026,trim);
    for(let i=0;i<12;i++)
      art.box(...at(front,.5,-.3-i*.081),front.length*.89,.045,.027,top+.356,oak,Math.atan2(front.nx,front.nz));
    table(art,front,.34,-.74,top,milk);
    table(art,front,.66,-.74,top,milk);
    return;
  }
  if(k==='alvo'){
    // The published entrance still shows the former SOZO lettering.
    // Keep its glazed staircase and frame with the current bakery badge.
    const a=Math.atan2(front.nx,front.nz);
    for(let i=0;i<4;i++){
      const d=.278+i*.104;
      art.box(...at(front,.5,d),.617,.111,.042+.028*(3-i),y,paint,a);
      art.box(...at(front,.5,d+.056),.59,.008,.014,y+.028*(4-i),honey,a,'lamp');
    }
    for(const t of [.18,.82])pot(art,at(front,t,.338),y+.034,3);
    front.ledge(.014,.986,top-.077,top+.014,.218,trim);
  }
  if(k==='churrolto'){
    front.ledge(.046,.292,y+.135,y+.16,.131,oak);
    for(const t of [.095,.231]){
      art.cylinder(...at(front,t,.195),.024,.096,y+.024,trim,7);
      art.cylinder(...at(front,t,.195),.057,.018,y+.119,oak,9);
    }
    table(art,front,.811,.468,y+.046,'#a46b49');
  }
  const upstairs=k==='liberty'||k==='seasons'||k==='frog'||diningRoof;
  if(upstairs){
    const name=k==='liberty'?'LEELA GOPAL TOWERS':k==='frog'?'VINFLORA RESIDENCY':
      k==='seasons'?'GOURMET BAKLAVA':k==='exotica'?'12TH SQUARE':k==='skypark'?'OWNER’S PRIDE':'';
    if(name){
      const d=Math.min(.315,reach*.71)+.012;
      front.ledge(.145,.855,y+.38,y+.492,d,trim);
      facadeMark(front,name,.5,y+.439,front.length*.66,.082,d+.01,milk,true,null);
    }
    plate(front,k,k==='liberty'||k==='seasons'?grade+.53+pitch*1.5:top-.21,.079,k==='skypark'?.32:.237);
  }else if(k==='churrolto'){
    churroltoFascia(front,y+.628,.464,.142,true);
  }else plate(front,k,y+.465,Math.min(.315,reach*.71)+.019,k==='graffiti'?.27:.183);

  if(k==='graffiti'){
    for(const t of [.147,.853]){
      front.ledge(t-.1,t+.1,y+.035,y+.159,.107,'#ac5138');
      for(const f of [-.06,0,.06])art.rock(...at(front,t+f,.071),.048,.056,y+.156,'#628251',t+f);
    }
  }
  if(k==='liberty'||k==='frog'||k==='ohris'){
    for(const t of [0.025,.975]){
      front.ledge(t-.018,t+.018,grade+.07,top,.077,trim);
      front.panel(t-.004,t+.004,grade+.1,top-.02,honey,'lamp',.082);
    }
    if(k==='ohris')plate(front,k,top-.255,.094,.345);
  }else if(k==='velvet'||k==='brew'){
    const d=k==='velvet'?.875:.123;
    for(let i=0;i<16;i++){
      const t=.062+i*.058;
      front.ledge(t-.006,t+.006,y+.592,y+.615,d,oak);
    }
    if(k==='velvet'){
      const a=Math.atan2(front.nx,front.nz);
      for(const t of [.068,.32,.68,.932])art.box(...at(front,t,d-.018),.036,.036,.581,y,trim,a);
      for(const t of [.2,.8])table(art,front,t,.52,y+.045,iron);
    }
  }
}

export const banjaraDiningBuilders=Object.fromEntries((Object.keys(shell) as Venue[]).map(k=>
  [`banjara-dining:${k}`,(art:SiteArt)=>build(art,k)])) as Record<BanjaraDiningKey,(art:SiteArt)=>Generator<void>>;
