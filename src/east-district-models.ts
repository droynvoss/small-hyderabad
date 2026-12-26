import { districtGrounds } from './district-grounds';
import margins from './east-district-grounds.json';
import { facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { yard, type Yard } from './heritage-district-kit';
import { gardenTree, shrub } from './alwal-scenery';
import type { Ring, SiteArt } from './site-model-kit';
import survey from './east-district-survey.json';
import { eastDistrict, type EastDistrictKey as Key } from './east-district-places';

// Front edge of clockwise outline, forecourt depth in map units, storeys.
const front={
  venkatadri:[1,1.51,1],
  jn:[0,1.07,2],
  mec:[1,2.38,5],
  bharath:[1,0.44,1],
  colours:[1,0.48,1],
  pariwaar:[1,0.56,1],
  vijaya:[1,0.71,4],
  sudhir:[1,0.312,4],
  skanda:[4,0.66,1],
  suresh:[8,1.42,1],
  narayana:[3,0.36,4],
  indra:[3,0.97,1],
  amberpet:[1,1.64,2],
  sridevi:[0,1.65,1],
  spar:[3,0.28,1],
  anns:[0,0.41,2],
  avinash:[1,1.06,5],
  festival:[4,0.77,1],
  siddhartha:[2,0.44,3],
  tapasya:[2,0.61,4],
  osmania:[2,0.77,1],
  kapra:[0,0.77,3],
  vision:[1,0.69,3],
  indus:[0,0.73,4],
  aurora:[1,1.01,4],
  swetha:[1,0.67,1],
  anr:[1,1.19,1],
  kmec:[3,0.86,2],
} as const;
const cream='#faf4e4',silver='#c5cece',grey='#626569',blue='#214778',navy='#172e41',
  glass='#275369',gold='#ebb65d',wine='#922833',pink='#d97666',jade='#228382';
const cinema={
  venkatadri:['VENKATADRI', '#295e8a',cream],
  indra:['CINE TOWN', '#464250', gold],
  suresh:['SURESH', '#a5573e',cream],
  sridevi:['VLS SRIDEVI','#525961','#ffde61'],
} as const;
const halls={
  osmania:['OSMANIA GARDEN','#396256','#ffc683'],
  swetha:['SWETHA GARDENS','#85483a','#ffdd9d'],
  anr:['ANR CONVENTION','#513762','#eed489'],
  bharath:['BHARATH', '#99304d','#f994ba'],
  colours:['COLOURS','#613977','#fcd965'],
  pariwaar:['PARIWAAR','#258280','#9de0bd'],
  festival:['GRAND FESTIVAL PALACE','#853326','#ffdc90'],
} as const;

function skandagiri(art:SiteArt,q:Yard,y:number){
  // A pillared passage below the stepped gopuram. Keep the middle open.
  for(const s of [-1,1]){
    q.box(.322*s,0,.232,.48,.513,y,'#eac579');
    for(const x of [.234,.396])q.box(s*x,.247,.057,.082,.504,y,pink);
    q.box(s*.319,.23,.214,.13,.082,y+.048,'#e0ab63');
  }
  const colors=[pink,'#82b7cb','#f9db92',jade,'#8b70ac'];
  for(let j=0;j<6;j++){
    const width=1.052-.098*j,depth=.634-.052*j,h=y+.488+j*.193;
    q.box(0,0,width,depth,.036,h,'#c75d47');
    q.box(0,0,width-.033,depth-.029,.033,h+.036,cream);
    q.box(0,0,width-.116,depth-.091,.128,h+.066,colors[(j+1)%5]);
    for(const side of [-1,1])for(let a=-2;a<=2;a++){
      const u=a*(width-.235)/4;
      const [x,z]=q.at(u,side*(depth/2-.041));
      art.cylinder(x,z,.041,.084,h+.071,colors[(a+j+5)%5],6,.022);
      art.dome(x,z,.035,.041,h+.153,gold,false);
    }
  }
  q.box(0,0,.547,.307,.08,y+1.644,pink);
  for(let i=-3;i<=3;i++)art.dome(...q.at(i*.075,0),.042,.11,y+1.724,gold);
  for(const s of [-1,1]){
    const [x,z]=q.at(s*1.15,-.89);
    art.cylinder(x,z,.378,.163,y+.681,pink,8,.287);
    art.dome(x,z,.301,.28,y+.84,cream);
    art.cylinder(x,z,.037,.159,y+1.12,gold,8);
  }
  // The marquee projects in front of the two temple pillars. The striped
  // sunshade below it stays within the small paved entry court.
  const brass='#d69830',ivory='#fffaed',trim='#86501a';
  for(const s of [-1,1]){
    q.box(.946*s,.161,.077,.321,.428,y+.012,brass);
    q.box(.946*s,.33,.045,.022,.304,y+.017,ivory);
    q.box(.946*s,.315,.118,.093,.046,y+.453,gold);
    art.dome(...q.at(.946*s,.31),.037,.054,y+.498,brass);
  }
  q.box(0,.194,1.923,.263,.163,y+.318,trim);
  const marquee=walls(art,q.rectangle(0,.194,1.923,.263))[2];
  marquee.ledge(0,1,y+.309,y+.488,.021,brass);
  marquee.panel(.017,.983,y+.328,y+.469,ivory,'floodlit',.027);
  facadeMark(marquee,'SRI SUBRAHMANYA SWAMY DEVASTHANAM',.5,y+.398,1.783,.092,.036,'#925c0d',false);
  for(const h of [.313,.476])q.box(0,.349,1.964,.034,.011,y+h,gold);
  for(let i=0;i<23;i++){
    const a=(i-11.5)*.079,b=a+.079,tint=i%2?'#fbfbf5':'#2565ad';
    art.surface([q.point(a,.329,y+.311),q.point(a,.564,y+.263),
      q.point(b,.564,y+.263),q.point(b,.329,y+.311)],tint);
    q.box((a+b)/2,.564,.079,.012,.024,y+.239,tint);
  }
  art.glow(...q.at(0,.41),y+.146,1.24,3.1);
}

function street(art:SiteArt,k:Key,f:Wall,q:Yard,y:number,h:number){
  const w=f.length;
  const sill=(a:number,b:number,lo:number,hi:number,c:string,d=.046)=>f.ledge(a,b,y+lo,y+hi,d,c);
  const sign=(name:string,v:number,r:number,c:string=cream,width=.885,t=.5)=>
    facadeMark(f,name,t,y+v,width*w,r,.115,c);
  const panes=(a:number,b:number,lo:number,hi:number,n:number,c=glass)=>{
    for(let i=0;i<n;i++){
      const u=a+(b-a)*(i+.036)/n,v=a+(b-a)*(i+.964)/n;
      f.panel(u,v,y+lo,y+hi,c,'glass',.029);
      f.panel(u,v,y+hi-(hi-lo)*.234,y+hi,silver,'metal',.038);
    }
  };
  if(k==='skanda'){
    for(const [l,r] of [[.015,.36],[.64,.985]]){
      sill(l,r,.27,.34,wine);
      sill(l,r,.583,.63,'#e3a84d');
      for(let i=0;i<6;i++){
        const t=l+(r-l)*(i+.5)/6;
        sill(t-.009,t+.009,.031,.579,cream,.065);
      }
    }
    f.panel(.435,.565,y+.03,y+.5,'#4a3833','glass',.042);
    skandagiri(art,q,y);
    return;
  }
  panes(.035,.965,.017,.31,Math.max(5,Math.round(w/.239)));
  const canopy=Math.min(.274,front[k][1]*.62);
  sill(.216,.784,.305,.356,grey,canopy);
  for(let i=-3;i<=3;i++)q.box(i*w*.078,canopy-.012,.021,.019,.021,y+.297,'#ffda85','lamp');
  for(const x of [-1,1])q.box(x*.144,.058,.017,.042,.274,y+.016,silver);
  if(k in cinema){
    const [title,color,ink]=cinema[k as keyof typeof cinema];
    const top=h-.319;
    sill(.006,.994,.36,h,color,.049);
    sill(.006,.994,h-.043,h+.011,ink,.058);
    sign(title,h-.166,.188,ink,.78);
    if(k==='indra'){
      sill(.251,.749,top-.188,top,navy,.071);
      sign('INDRA NAGENDRA',top-.098,.115,cream,.458);
      for(let i=-11;i<=11;i++){
        const x=i*w*.042,b=.695+.18*(i%6)**2/25;
        art.beam(q.point(x,.09,h+.01+y),q.point(x,.09,y+b),.007,'#964d38');
        for(let j=0;j<6;j++)q.box(x,.092,.014,.017,.021,y+b+.064*j,'#fcd476','lamp');
      }
    }
    if(k==='sridevi'||k==='suresh'){
      sill(.144,.856,.424,top-.051,silver,.056);
      for(let j=0;j<6;j++)f.panel(.151+j*.117,.261+j*.117,y+.43,y+top-.064,navy,'glass',.065);
      for(const t of [.081,.918])sill(t-.021,t+.021,.393,top,ink,.081);
    }else{
      // Poster cases with a lit trim and small abstract artwork.
      for(const t of (k==='indra'?[.138,.862]:[.24,.5,.76])){
        const u=k==='indra'?.091:.113;
        sill(t-u,t+u,.427,top-.056,cream,.079);
        f.panel(t-u+.009,t+u-.009,y+.445,y+top-.08,t===.5?wine:navy,'glass',.087);
        art.surface([[t-u+.009,.445],[t+.012,top-.313],[t+u-.009,.445]].map(([a,b])=>f.point(a,y+b,.095)),t<.5?gold:jade);
      }
    }
    return;
  }
  if(k in halls){
    const [title,c,trim]=halls[k as keyof typeof halls];
    sill(.002,.998,h-.31,h,c,.077);
    sign(title,h-.154,k==='festival'?.095:.161,cream);
    if(k==='swetha'){
      for(let i=-8;i<=8;i++){
        const base=.374+Math.abs(i%4)*.045;
        art.beam(q.point(i*w*.055,.184,y+h-.31),q.point(i*w*.055,.184,y+base),.006,grey);
        for(let j=0;j<6;j++)q.box(i*w*.055,.186,.019,.023,.023,y+base+.069*j,'#ffd67d','lamp');
      }
    }
    const span=w*.31;
    for(let j=-1;j<=1;j++){
      const u=j*span;
      for(const s of [-1,1]){
        const v=u+s*span*.443;
        q.box(v,.091,.051,.153,h-.579,y+.309,'#d7c6a8');
        q.box(v,.096,.088,.169,.046,y+h-.631,trim);
      }
      for(let i=0;i<10;i++){
        const p=(m:number)=>q.point(u+span*.44*Math.cos(m*Math.PI/10),.146,y+h-.579+.207*Math.sin(m*Math.PI/10));
        art.beam(p(i),p(i+1),.032,trim,.036);
      }
      art.glow(...q.at(u,.152),y+h-.429,.45,1.76);
    }
    return;
  }
  if(k==='spar'){
    panes(.025,.975,.378,.709,19);
    sill(.01,.99,.731,h,'#f5f2e8');
    sign('SPAR',h-.278,.379,navy,.359);
    for(const t of [.029,.712])sill(t,t+.258,.79,h-.062,'#348e5b',.07);
    for(let j=0;j<19;j++)sill(.027+j*.051,.032+j*.051,.386,.718,grey,.054);
    return;
  }
  const school=k==='jn'||k==='mec',hospital=k==='vijaya',arch=k==='anns';
  const accent=k==='indus'||k==='kmec'?wine:k==='vision'?jade:k==='mec'?'#f4c450':k==='jn'?pink:k==='narayana'?'#eeca4e':
    k==='sudhir'?wine:k==='tapasya'?grey:k==='avinash'?'#f38428':blue;
  const base=school?accent:cream;
  const n=front[k][2]-1;
  for(let i=0;i<n;i++){
    const rise=(h-.68)/n,v=.354+i*rise;
    if(school){
      f.panel(.017,.983,y+v,y+v+rise-.015,'#4f5d5f','glass',.021);
      const bays=Math.ceil(w/.526);
      for(let j=0;j<=bays;j++){
        const t=.025+.95*j/bays;
        sill(t-.012,t+.012,v,v+rise,cream,.091);
      }
      sill(.006,.994,v,v+.079,base,.099);
      sill(.008,.992,v+.092,v+.109,cream,.102);
    }else{
      panes(.026,.974,v+.01,v+rise-.039,Math.ceil(w/.325),hospital?'#226b8c':glass);
      sill(.013,.987,v+rise-.036,v+rise-.006,accent,.066);
    }
  }
  const names:Partial<Record<Key,string>>={
    kmec:'KMEC BLOCK A',indus:'INDUS',aurora:'AURORA',vision:'VISION COLLEGE OF PHARMACY',
    mec:'MATRUSRI ENGINEERING COLLEGE',jn:'NEHRU ACADEMIC BLOCK',vijaya:'VIJAYA HOSPITAL',sudhir:'SAI SUDHIR COLLEGES',
    narayana:'NARAYANA JUNIOR COLLEGE',amberpet:'AMBERPET POLICE STATION',avinash:'AVINASH COLLEGE OF COMMERCE',
    siddhartha:'SIDDHARTHA DEGREE COLLEGE',tapasya:'TAPASYA COLLEGE',
  };
  const white=k==='tapasya'||k==='avinash'||k==='narayana'||arch;
  sill(.007,.993,h-.314,h,white?cream:school?'#983a2b':accent,.084);
  if(k==='kapra'){
    sill(.19,.27,h-.306,h-.005,cream,.092);
    sign('GHMC',h-.153,.251,blue,.068,.23);
    sign('KAPRA MUNICIPAL OFFICE',h-.15,.178,cream,.517,.553);
  }else if(arch){
    sign('ST ANNS COLLEGE',h-.156,.268,blue,.17,.139);
    sign('ST ANNS',h-.156,.164,blue,.604,.61);
    for(const s of [-1,1])art.cylinder(...q.at(s*.284,.17),.029,.275,y+.031,cream,9);
  }else sign(names[k]!,h-.157,white?.208:Math.min(.193,w*.077),white?navy:k==='siddhartha'?gold:cream);
  if(k==='kmec'){
    for(const u of [-.72,-.49,.49,.72])q.box(u,.213,.094,.113,.299,y+.014,wine);
    q.box(0,.237,1.76,.317,.065,y+.319,cream);
  }
  if(hospital){
    sill(.086,.18,.241,.334,wine,.091);
    sill(.109,.157,.197,.366,wine,.094);
  }
}

function court(art:SiteArt,k:Key,q:Yard,width:number,d:number){
  // Cinemas share their frontage with small neighbouring shops.
  const half=width*(k==='indra'?.303:.455);
  const w=2*half;
  const gate=Math.min(w*.45,d>1?.84:.47);
  const fence=k==='mec'?'#a4593b':k==='skanda'?'#bc764e':'#d6cdb8';
  art.grade(q.rectangle(0,d/2,w,d),.049,k in halls?'#dacbb6':'#bfbab4');
  art.path([q.at(0,.006),q.at(0,d)],gate-.024,.057,k==='skanda'?'#d6ba91':'#e5d7bc');
  const seed=Math.round(width*161);
  for(const s of [-1,1]){
    const x=s*(half-.026);
    const base=q.grade(x,d/2)+.032;
    q.box(x,d/2,.042,d,.113,base,fence);
    q.box(x,d/2,.049,d,.014,base+.113,cream);
    if(d>.5){
      const run=half-gate/2;
      q.box(s*(half-run/2),d-.032,run,.042,.094,q.grade(x,d)+.04,fence);
      for(const u of [half-.029,gate/2+.022]){
        const v=d-.037,y=q.grade(u*s,v);
        q.box(u*s,v,.058,.068,.188,y+.035,fence);
        q.box(u*s,v,.067,.075,.024,y+.223,cream);
        q.box(u*s,v,.048,.05,.033,y+.247,'#ffdda6','lamp');
      }
    }
    const strip=Math.min(.251,w*.139);
    const u=s*(half-.061-strip/2);
    const depth=d>.51?d-.141:d-.061;
    art.grade(q.rectangle(u,depth/2+.032,strip,depth),.063,'#658549');
    for(let j=0;j<Math.floor(depth/.24);j++){
      shrub(art,...q.at(u,.146+j*.24),strip*.385,seed+j+s,true);
    }
    if(d>.59&&w>1.5){
      gardenTree(art,...q.at(u,d-.229),k==='mec'?1.14:.763,seed+s,k==='mec'||k==='skanda'||k==='aurora'||k==='kmec'?'palm':'shade');
    }
  }
  if(d>.74){
    const car=w>1.97&&d>1.12,pitch=car?.257:.129;
    const n=Math.floor((half-gate/2-.371)/pitch);
    const v=d-.15-(car?.208:.103);
    for(const s of [-1,1])for(let j=0;j<n;j++){
      const u=s*(gate/2+.046+pitch*(j+.5));
      art.path([q.at(u-s*pitch*.5,v-.208),q.at(u-s*pitch*.5,v+.208)],.012,.063,cream);
      art.parkVehicle(car?'car':'scooter',...q.at(u,v),q.turn+Math.PI/2,car?.413:.174,.073,[wine,grey,cream,blue][(j+seed+s)%4]);
    }
  }
  if(k==='mec'||k==='amberpet'){
    const u=gate/2+.022,v=d-.037,y=q.grade(0,v);
    for(const s of [-1,1])q.box(u*s,v,.059,.07,.221,y+.243,fence);
    q.box(0,v,.118+2*u,.074,.121,y+.459,k==='mec'?'#933428':blue);
    facadeMark(walls(art,q.rectangle(0,v,.118+2*u,.074))[2],k==='mec'?'MATRUSRI':'AMBERPET PS',.5,y+.52,2*u,.066,.012,cream);
  }
  art.glow(...q.at(0,.138),q.grade(0,.138)+.22,1.37,2.37);
}

// The original Matrusri outline spans both sides of an internal lane.
function northWing(art:SiteArt){
  const block:Ring=[[451.63,518.18],[451.5,522.42],[456.45,522.42],[456.73,519.23],[454.53,518.18]];
  const y=art.floor(454,521);
  art.prism(block,y-.08,1.68,'#edbe52','#c9c3b4');
  roofEdge(art,block,y+1.632,cream,.055);
  for(const [i,f] of walls(art,block).entries()){
    for(let j=0;j<4;j++){
      const v=y+j*.387;
      if(i===1)f.ledge(.004,.996,v+.054,v+.119,.073,cream);
      const n=Math.ceil(f.length/.339);
      for(let m=0;m<n;m++)f.panel((m+.138)/n,(m+.862)/n,v+.151,v+.34,glass,'glass');
    }
  }
  art.grade([[451.56,522.42],[456.42,522.42],[456.42,523.088],[451.56,523.088]],.048,'#769456');
  art.path([[454,522.42],[454,523.5]],.442,.071,'#d9c8b8');
  for(const x of [451.92,452.71,455.28,456.07])gardenTree(art,x,522.795,.74,Math.round(x*42));
}

function* districtBuilding(art:SiteArt,k:Key){
  districtGrounds(art,margins[k]);
  yield;
  const [edge,d,levels]=front[k];
  const ring=survey[k] as Ring;
  const {center,footprintHeights:[h]}=eastDistrict[k];
  const y=art.floor(...center)+.052,base=Math.min(y,...ring.map(p=>art.floor(...p)))-.08;
  const paint=k==='mec'?'#f5cd64':k==='jn'?'#ef9985':k==='skanda'?'#e1b174':k in cinema?'#cfbfac':cream;
  art.prism(ring,base,h+y-base,paint,'#bcb6ab');
  roofEdge(art,ring,y+h+.028,paint,.048);
  const faces=walls(art,ring),f=faces[edge];
  for(const [i,g] of faces.entries()){
    if(i===edge||g.length<.27)continue;
    if(levels===1){
      const count=Math.ceil(g.length/.621);
      for(let j=0;j<count;j++){
        const t=(j+.5)/count;
        g.ledge(t-.026/count,t+.026/count,y+.034,y+h-.058,.029,k==='skanda'?wine:cream);
        g.panel(t-.19/count,t+.19/count,y+h-.31,y+h-.207,glass,'glass');
      }
      g.ledge(0,1,y+h-.098,y+h-.064,.033,k==='skanda'?cream:grey);
    }else{
      const count=Math.ceil(g.length/.432);
      for(let j=0;j<levels;j++){
        const v=y+(j+.239)*h/levels;
        for(let m=0;m<count;m++){
          const a=(m+.145)/count,b=(m+.855)/count;
          g.panel(a,b,v,v+.174,glass,'glass');
          g.panel(a,b,v+.132,v+.151,silver,'metal',.024);
        }
        g.ledge(.01,.99,v+.179,v+.199,.041,paint);
      }
    }
  }
  yield;
  const [x,,z]=f.point(.5,y);
  const q=yard(art,x,z,Math.atan2(-f.nx,f.nz));
  if(k!=='skanda'){
    const v=k==='festival'?-.534:Math.min(-.283,-f.length*.125);
    q.box(0,v,.354,.219,.122,y+h,grey);
    for(let j=-2;j<=2;j++)q.box(j*.062,v,.041,.199,.021,y+h+.122,silver);
    if(levels>1&&k!=='siddhartha'&&k!=='jn'&&k!=='indus'){
      art.cylinder(...q.at(.343,v),.086,.148,y+h,navy,10);
      art.cylinder(...q.at(.343,v),.095,.016,y+h+.148,silver,10);
    }
  }
  street(art,k,f,q,y,h);
  yield;
  court(art,k,q,f.length,d);
  if(k==='mec'){
    yield;
    northWing(art);
  }
}

export const eastDistrictBuilders=Object.fromEntries((Object.keys(eastDistrict) as Key[]).map(k=>[
  `ecil-area:ed-${k}`,(art:SiteArt)=>districtBuilding(art,k),
]));
