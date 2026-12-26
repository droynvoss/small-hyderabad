import { districtGrounds } from './district-grounds';
import margins from './west-district-grounds.json';
import { gardenTree, shrub } from './alwal-scenery';
import { equipment, facadeMark, namedMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { westDistrictSites } from './west-district-places';
import survey from './west-district-survey.json';

type Key=keyof typeof survey;
const white='#faf5e7',ink='#203349',steel='#b5bdba';
const colleges=new Set<Key>(['griet','grcp','pharmacy','shadan','bvrit','fddi','chait','aradhana','nsr','hdfc','nara2']);

// Edge facing the street, floors, forecourt depth and extent, finishes and signage.
// The narrow frontages are recessed within their source plots for pavement clearance.
const elevations={
  hdfc:[3,3,0.756,0.03,0.716,'#e5ded1','#214782','HDFC BANK','STAFF TRAINING COLLEGE'],
  vij:[3,2,1.19,0.025,0.975,'#efecd9','#21704c','VIJETHA SUPERMARKETS',''],
  nara2:[3,4,0.64,0.055,0.945,'#e6e4d0','#305e97','NARAYANA JUNIOR COLLEGE',''],
  nsr:[2,3,0.38,0.032,0.968,'#dedfdb','#38438b','NSR IMPULSE','JUNIOR COLLEGE'],
  canteen:[2,1,1.48,0.02,0.98,'#d5c29b','#934939','GRIET','CANTEEN'],
  chait:[2,5,1.11,0.02,0.98,'#eddeb1','#375387','SRI CHAITANYA IIT','JUNIOR COLLEGE'],
  aradhana:[1,3,0.45,0.03,0.97,'#f6f3e8','#df9e2f','ARADHANA','COLLEGE OF EDUCATION'],
  shub:[6,4,0.51,0.053,0.947,'#f1f1e4','#226973','SHUBHAKARA','MULTI SPECIALITY HOSPITAL'],
  honda:[2,1,0.823,0.06,0.94,'#cdced2','#c22431','HONDA','PRIDE HONDA SERVICE'],
  ratna:[2,1,1.16,0.03,0.97,'#e7decf','#244d3b','RATNADEEP',''],
  kode:[3,1,0.44,0.02,0.98,'#e6dfca','#ab503b','VNR VJIET','SPORTS COMPLEX'],
  sleep:[2,4,0.44,0.02,0.98,'#dadfdf','#d5d4d0','THE SLEEP COMPANY',''],
  pulla:[2,3,2.12,0.03,0.97,'#f7e6b7','#f2bf37','G PULLA REDDY',''],
  nara:[2,5,0.32,0.04,0.96,'#f2e8d4','#1f609f','NARAYANA JUNIOR COLLEGE','RAMANUJAN BHAVAN'],
  griet:[10,4,1.69,0.16,0.94,'#eddfbe','#b07350','GRIET','IT BLOCK'],
  grcp:[9,4,1.56,0.01,0.96,'#edc8a7','#bd6f58','GRCP','COLLEGE OF PHARMACY'],
  bomma:[0,2,0.945,0.03,0.97,'#ecc294','#e78c3c','BOMMARILLU','RESTAURANT & FUNCTION HALL'],
  bvrit:[4,4,0.59,0.04,0.96,'#f4eddb','#679458','BVRIT',''],
  paaka:[3,1,1.4,0.025,0.975,'#b77b4b','#6e4931','PAAKA','ORGANIC CAFE'],
  monginis:[3,2,0.35,0.04,0.96,'#f5ebe3','#db0877','MONGINIS','CAKE SHOP'],
  trishul:[0,5,0.52,0.03,0.92,'#d9d5cd','#695348','TRISHUL GRAND',''],
  ramraj:[2,3,0.36,0.04,0.96,'#fff6dc','#2e6943','RAMRAJ',''],
  pharmacy:[3,3,1.05,0.035,0.965,'#f4efe0','#718e7c','SHADAN COLLEGE OF PHARMACY',''],
  shadan:[3,4,0.82,0.032,0.968,'#f7f2e6','#44927d','SCET','SHADAN COLLEGE OF ENGINEERING'],
  lush:[2,2,0.46,0.04,0.96,'#f3e9da','#527553','LUSH CAFE','BY THE LAKE'],
  fddi:[0,3,0.9,0.022,0.978,'#e7dec8','#315884','FDDI',''],
} satisfies Record<Key,[number,number,number,number,number,string,string,string,string]>;

function gardenCourt(f:Wall,key:Key,y:number){
  const {art,length:L}=f;
  const [,,depth,a,b,paint,trim]=elevations[key];
  const school=colleges.has(key),lane=Math.min(.31,(b-a)*L*.29);
  const pt=(t:number,d:number):Ring[number]=>{
    const [x,,z]=f.point(t,0,d);return [x,z];
  };
  const bed=(l:number,r:number,lo:number,hi:number,c:string,h=.069)=>
    art.grade([pt(l,lo),pt(r,lo),pt(r,hi),pt(l,hi)],h,c);
  bed(a,b,0,depth,key==='paaka'?'#d0b187':school?'#a9aa9e':'#cebfad',.058);
  const apron=key==='grcp'?[pt(.5,.04),pt(.5,1.07),[-1025.54,-1287.27],[-1025.27,-1287.99]] as Ring:
    [pt(.5,.015),pt(.5,depth)] as Ring;
  if(key==='shadan')apron.push([-951.04,570.27]);
  if(key==='griet')apron.push([-1032.31,-1284.09]);
  art.path(apron,lane*1.65,.071,school?'#d7c8af':'#ded0bc');

  // Slots flank the doorway. The centre stays open from threshold to street.
  for(const dir of [-1,1]){
    const limit=dir<0?a:b,t=limit-dir*.038/L,reach=Math.abs(limit-.5)*L;
    if(key==='grcp'&&dir<0)continue;
    if(reach<.44){
      const [x,z]=pt(t-dir*.055/L,.135);
      art.cylinder(x,z,.038,.073,y,'#9d633c',8,.05);
      art.rock(x,z,.055,.077,y+.077,'#567343',5,'canopy');
      continue;
    }
    const post=.5+dir*lane/L;
    const border=[pt(t,.032),pt(t,depth-.035)];
    if((school&&key!=='grcp')||key==='paaka'||key==='bomma')border.push(pt(post,depth-.035));
    for(let j=1;j<border.length;j++){
      const [x,z]=border[j-1],[u,v]=border[j];
      const low=art.floor(x,z)+.09,high=art.floor(u,v)+.09;
      art.beam([x,low,z],[u,high,v],.108,paint,.042);
      art.beam([x,low+.067,z],[u,high+.067,v],.022,trim,.053);
      art.box(u,v,.069,.069,.205,high-.09,paint);
    }
    const side=t-dir*.116/L;
    if(depth>.38){
      bed(Math.min(side,t),Math.max(side,t),.088,depth-.074,'#65934e');
      shrub(art,...pt(side,depth*.41),.107,dir+11,true);
      if(depth>.54){
        gardenTree(art,...pt(side,depth*.65),Math.min(.83,depth*.71),dir+32,
          key==='bomma'||key==='grcp'?'palm':'shade');
        poleLight(art,...pt(side,.17),.41);
      }
    }
    if(school&&reach>1.05){
      const car=depth>.74&&key!=='pharmacy';
      const step=car?.325:.162,n=Math.min(car?4:7,Math.floor((reach-.68)/step));
      for(let i=0;i<n;i++){
        const center=.5+dir*(.44+(i+.5)*step)/L;
        art.parkVehicle(car?'car':'scooter',...pt(center,depth*.5),Math.atan2(f.nz,f.nx),car?.38:.177,.073,
          ['#e7e2d8','#344054','#a6393f','#f6f3e7'][i%4]);
        art.path([pt(center+dir*step*.5/L,.11),pt(center+dir*step*.5/L,depth-.14)],.014,.078,white);
      }
      if(reach>2.6)for(let i=0;i<4;i++)
        gardenTree(art,...pt(side-dir*(.45+i*.52)/L,depth*.53),.61,15+i,'shade');
    }
  }
  if(key==='bomma'||key==='bvrit'){
    const h=key==='bvrit'?.51:.42;
    for(const t of [.5-lane/L,.5+lane/L]){
      const [x,z]=pt(t,depth-.035);
      art.box(x,z,.084,.087,h,y,paint);
    }
    const row=walls(art,[pt(.5-.48/L,depth-.078),pt(.5+.48/L,depth-.078),pt(.5+.48/L,depth-.006),pt(.5-.48/L,depth-.006)])[2];
    row.ledge(0,1,y+h-.035,y+h+.136,.038,key==='bvrit'?white:'#ffd452');
    facadeMark(row,key==='bvrit'?'BVRIT':'BOMMARILLU',.5,y+h+.049,.876,.139,.049,'#992521');
  }
}

// Platform height is either the garden paving or the roof terrace.
function dining(f:Wall,deck:number,roof:boolean){
  const {art,length:L}=f,turn=Math.atan2(f.nx,f.nz);
  const pos=(t:number,d:number):Ring[number]=>{const [x,,z]=f.point(t,0,d);return [x,z];};
  const wood=roof?'#a07451':'#754325';
  for(const t of roof?[.26,.74]:[.217,.782])for(const d of roof?[-.43,-1.03]:[.39,.99]){
    const w=roof?.28:.77;
    art.box(...pos(t,d),w,.142,.029,deck+.102,wood,turn);
    for(const dir of [-1,1]){
      art.box(...pos(t+dir*w*.35/L,d),.043,.115,.106,deck,wood,turn);
      art.box(...pos(t,d+dir*.158),w*.89,.084,.071,deck,roof?white:wood,turn);
    }
  }
  const dz=roof?-1.28:1.25;
  for(const t of [.065,.935])art.beam(f.point(t,deck,dz),f.point(t,deck+.424,dz),.018,wood);
  for(let i=0;i<10;i++){
    const p=(j:number)=>f.point(.065+.087*j,deck+.424-.077*Math.sin(Math.PI*j/10),dz);
    const [x,h,z]=p(i);
    art.beam(p(i),p(i+1),.008,ink);
    art.cylinder(x,z,.016,.027,h-.031,'#ffdda6',6,.012,'lamp');
  }
}

// Street-facing bays of Liberty Plaza on Old Mumbai Highway, in walking order.
function libertyPlaza(f:Wall,y:number,top:number){
  const {length:L,art}=f;
  const bays=[.009,.175,.332,.668,.844,.991];
  const beam='#bc4c36',slab='#d4d4ce';
  const showroom=y+.51,step=(top-showroom)/3;
  for(let i=0;i<5;i++){
    const a=bays[i],b=bays[i+1],center=(a+b)*.5;
    const color=['#39404a','#f9e5e0','#364f6c','#181b23','#ffcf26'][i];
    f.panel(a,b,y+.023,y+.31,'#244359','glass');
    const half=(i===2?.159:.104)/L;
    f.panel(center-half,center+half,y+.022,y+.293,'#18354a','glass',.026);
    for(const t of [center-half,center,center+half])f.ledge(t-.0017,t+.0017,y+.022,y+.303,.04,steel);
    for(let j=0;j<2;j++)f.ledge(a,b,y+.013*j,y+.013*(j+1),.117-.023*j,slab);
    f.ledge(a+.001,b-.001,y+.305,y+.489,.076,color);
    f.panel(a+.004,b-.004,y+.301,y+.308,'#ffdfa4','lamp',.081);
    for(let j=0;j<3;j++){
      const base=showroom+j*step;
      f.panel(a,b,base+.031,base+step-.049,j===2?'#547589':'#38576b','glass');
      f.ledge(a,b,base-.018,base+.032,.043,slab);
      const panes=i===2?5:3;
      for(let n=1;n<panes;n++){
        const t=a+(b-a)*n/panes;
        f.panel(t-.0016,t+.0016,base+.031,base+step-.048,steel,'metal',.023);
      }
    }
  }
  for(const t of bays){
    f.ledge(t-.007,t+.007,showroom+.005,top-.045,.064,beam);
    f.ledge(t-.005,t+.005,y+.018,y+.304,.046,slab);
  }
  f.ledge(.001,.999,top-.056,top+.039,.074,beam);
  const cy=y+.397;
  facadeMark(f,'LIBERTY PLAZA',.092,cy,L*.15,.091,.085,white);
  facadeMark(f,'GIVA',.254,cy,L*.099,.107,.085,'#6e3a45');
  facadeMark(f,'THE SLEEP COMPANY',.5,cy,L*.313,.168,.085,white);
  facadeMark(f,'cult',.711,cy,L*.069,.121,.085,white,true,'CULT FIT');
  facadeMark(f,'STORE',.778,cy,L*.061,.075,.085,white);
  for(const [j,c] of ['#3cb8eb','#ec3e7b','#efcc4c'].entries()){
    const t=.819+j*.007;
    f.panel(t,t+.005,y+.312,y+.48,c,'solid',.084);
  }
  facadeMark(f,'kamiliant',.917,cy,L*.131,.106,.085,'#272126');
  const [x,,z]=f.point(.5,y,.11);
  art.glow(x,z,y+.286,.72,2.5);
}

function* build(art:SiteArt,key:Key,height:number){
  districtGrounds(art,margins[key]);
  yield;
  const [edge,levels,d,,,paint,trim,brand,sub]=elevations[key];
  const ring=survey[key].ring as Ring,holes=survey[key].holes as Ring[];
  const q=frame(ring),faces=walls(art,ring),f=faces[edge],L=f.length;
  const y=art.floor(q.x,q.z)+.077,top=y+height,base=Math.min(y,...ring.map(p=>art.floor(...p)))-.085;
  const school=colleges.has(key);
  art.prism(ring,base,top-base,paint,key==='lush'?'#ad815d':'#cdc8bd',holes);
  roofEdge(art,ring,top+.026,trim,.048);
  for(const hole of holes){
    roofEdge(art,hole,top+.021,trim,.045);
    art.grade(hole,.047,'#659755');
    const mid=frame(hole);
    if(key==='griet')gardenTree(art,mid.x,mid.z,.76,24);
    for(const g of walls(art,hole,true))if(g.length>.65)for(let i=0;i<levels;i++)
      g.panel(.09,.91,y+(i+.24)*height/levels,y+(i+.82)*height/levels,'#49737e','glass');
  }
  if(!holes.length&&key!=='paaka'&&key!=='lush')
    equipment(art,q,0,0,Math.min(.7,q.w*.35),Math.min(.31,q.d*.38),top+.009,.118);
  yield;

  for(const [i,g] of faces.entries()){
    if(key==='sleep'&&i===edge)continue;
    const bays=Math.max(1,Math.round(g.length/(school?.47:.39)));
    const curtain=key==='shub'||key==='sleep';
    for(let j=0;j<levels;j++){
      const h=y+height*j/levels,rise=height/levels;
      const shop=i===edge&&j===0;
      const low=h+(shop?.033:curtain?.041:key==='kode'?.52:.112);
      const high=h+rise*(shop?.74:.87);
      const arched=(key==='shadan'||key==='pharmacy')&&!shop;
      for(let b=0;b<bays;b++){
        const margin=shop||curtain?.025:school?.16:.104;
        const a=(b+margin)/bays,r=(b+1-margin)/bays;
        g.panel(a,r,low,high-(arched?.07:0),shop?'#204657':curtain?'#356482':'#46727b','glass');
        if(arched)for(let m=0;m<5;m++){
          const t=a+(r-a)*m/5;
          g.panel(t,t+(r-a)/5,high-.071,high-.009*(m-2)**2,'#46727b','glass');
        }
        if(shop||curtain)g.ledge(a,a+.013/g.length,low,high,.027,steel);
      }
      if(g.length>.27)g.ledge(.001,.999,h+rise-.032,h+rise,.042,trim);
    }
  }
  yield;
  if(key==='sleep'){
    libertyPlaza(f,y,top);
    gardenCourt(f,key,y);
    return;
  }
  const entry=Math.min(.259,.285/L),door=Math.min(.173,.184/L),porch=Math.min(d*.52,school?.384:.27);
  const stripe=(a:number,b:number,lo:number,hi:number,color:string,projection=.059)=>
    f.ledge(a,b,y+lo,y+hi,projection,color);
  const mark=(s:string,t:number,h:number,w:number,size:number,c:string,offset=.104)=>
    facadeMark(f,s,t,y+h,w,size,offset,c);
  stripe(.5-entry,.5+entry,.293,.334,trim,porch);
  f.panel(.5-entry,.5+entry,y+.304,y+.311,'#ffe2ac','lamp',porch+.008);
  f.panel(.5-door,.5+door,y+.012,y+.293,ink,'glass',.065);
  for(const t of [.5-door,.5,.5+door])stripe(t-.008/L,t+.008/L,.018,.292,steel,.074);
  for(const t of [.5-.027/L,.5+.027/L])stripe(t-.006/L,t+.006/L,.125,.198,'#eec875',.086);
  for(let j=0;j<3;j++)stripe(.5-entry,.5+entry,.011*j,.011*(j+1),white,Math.min(.162,porch)-j*.022);
  if(porch>.208)for(const t of [.5-entry*.892,.5+entry*.892]){
    const [x,,z]=f.point(t,y,porch-.028);
    art.cylinder(x,z,.023,.302,y,white,8);
    art.cylinder(x,z,.031,.061,y,trim,8);
  }
  const [cx,,cz]=f.point(.5,y,porch);
  art.glow(cx,cz,y+.268,.72,2.5);

  switch(key){
    case 'aradhana':
      stripe(.035,.965,height-.355,height+.022,trim);
      mark(brand,.5,height-.097,1.39,.167,ink);
      mark(sub,.5,height-.273,1.84,.105,ink);
      for(const t of [.035,.339,.628,.928])stripe(t,t+.034,.024,height-.355,trim,.078);
      break;
    case 'nsr':
    case 'hdfc':
    case 'nara2':
    case 'shub':{
      const bank=key==='hdfc',hospital=key==='shub';
      stripe(.037,.963,height-.362,height+.04,bank?trim:white);
      mark(brand,.5,height-.155,L*.828,.332,ink);
      for(const t of [.034,.888])stripe(t,t+.078,.012,height-.375,trim,.063);
      if(sub){
        stripe(.111,.89,.336,.533,trim,.077);
        mark(sub,.5,.433,L*.738,hospital?.064:.102,white);
      }
      if(hospital){
        stripe(.056,.133,.826,1.112,'#c63838',.089);
        stripe(.004,.185,.918,1.021,'#c63838',.09);
      }
      break;
    }
    case 'canteen':
      stripe(.213,.787,.368,.704,white);
      namedMark(f,brand,sub,.5,y+.535,1.82,.263,.081,trim);
      dining(f,y,false);
      break;
    case 'honda':
      stripe(.051,.949,.504,.876,white,.348);
      stripe(.051,.949,.461,.504,trim,.348);
      namedMark(f,brand,sub,.5,y+.692,3.92,.306,.363,trim);
      for(const t of [.09,.398,.602,.91]){
        const [x,,z]=f.point(t,y,.323);
        art.cylinder(x,z,.033,.49,y,steel,8);
      }
      for(const t of [.156,.235,.314,.685,.764,.843]){
        const [x,,z]=f.point(t,y,.334);
        art.parkVehicle('car',x,z,Math.atan2(f.nz,f.nx),.423,.076,t<.25?white:ink);
      }
      break;
    case 'chait':
      stripe(.161,.839,height-.45,height+.049,'#fff5cf');
      mark(brand,.5,height-.204,L*.491,.387,ink);
      stripe(.368,.632,.342,.574,trim,.083);
      mark(sub,.5,.461,L*.234,.137,white);
      for(let j=0;j<9;j++){
        const t=.058+j*.109;
        stripe(t-.007,t+.007,.641,height-.455,'#f5c549',.061);
      }
      break;
    case 'ratna':
    case 'vij':
      stripe(.018,.982,.365,.748,trim);
      stripe(.209,.791,.399,.712,white,.079);
      mark(brand,.5,.553,L*.531,.277,ink);
      for(const a of [.13,.263,.717,.852]){
        const [x,,z]=f.point(a,y,.51);
        art.parkVehicle('scooter',x,z,Math.atan2(f.nz,f.nx),.182,.074);
        stripe(a-.048,a+.048,.059,.204,'#c59e61',.044);
      }
      break;
    case 'griet':
    case 'shadan':
    case 'grcp':{
      const w=Math.min(.45,.99/L);
      for(const s of [-1,1]){
        const t=.5+s*w;
        stripe(t-.03/L,t+.03/L,.021,height+.048,white,.105);
      }
      if(key==='shadan'){
        for(let j=1;j<levels;j++){
          const h=y+height*j/levels;
          for(let i=0;i<12;i++){
            const edge=(k:number)=>f.point(.5+.549*Math.cos(k*Math.PI/12)/L,h,.088+.21*Math.sin(k*Math.PI/12));
            art.beam(edge(i),edge(i+1),.068,trim,.056);
          }
          f.ledge(.5-.548/L,.5+.548/L,h-.022,h+.022,.21,white);
        }
      }else if(key==='griet'){
        for(let n=0;n<16;n++){
          const arch=(i:number)=>f.point(.5+.484*Math.cos(i*Math.PI/16)/L,y+.355+.33*Math.sin(i*Math.PI/16),.145);
          art.beam(arch(n),arch(n+1),.069,white);
        }
        for(const t of [.5-.484/L,.5+.484/L])stripe(t-.028/L,t+.028/L,.013,.368,white,.171);
      }
      stripe(.5-w,.5+w,height-.38,height+.012,white,.127);
      namedMark(f,brand,sub,.5,top-.184,2*w*L-.055,.298,.147,ink);
      break;
    }
    case 'kode':
      stripe(.058,.942,.366,.835,white);
      namedMark(f,brand,sub,.5,y+.602,2.92,.38,.083,'#21405b');
      for(let i=0;i<10;i++){
        const [x,,z]=f.point((i+.5)/10,top,-1.61);
        art.box(x,z,.057,2.71,.028,top,'#dfdfd4',Math.atan2(f.nx,f.nz));
      }
      break;
    case 'bvrit':
      stripe(.006,.994,height-.377,height+.012,white);
      mark(brand,.5,height-.183,L*.94,.34,ink);
      for(const t of [.04,.915])stripe(t,t+.045,.03,height-.392,trim,.073);
      break;
    case 'fddi':
      for(const t of [.072,.345,.62,.893])stripe(t,t+.028,.02,height,trim,.068);
      stripe(.375,.614,height-.384,height+.014,white,.079);
      mark(brand,.495,height-.178,L*.226,.291,ink);
      for(let i=0;i<5;i++)stripe(.406,.594,.008*i,.008*(i+1),steel,.338-i*.041);
      break;
    case 'pharmacy':
      stripe(.105,.895,height-.29,height+.019,'#185a58');
      mark(brand,.5,height-.136,L*.742,.177,white);
      break;
    case 'nara':
      stripe(.046,.954,height-.328,height+.038,white);
      mark(brand,.5,height-.142,L*.846,.277,ink);
      stripe(.205,.795,.35,.519,trim);
      mark(sub,.5,.434,L*.52,.104,white);
      break;
    case 'lush':
      stripe(.061,.939,height-.131,height+.214,'#355635');
      mark(brand,.5,height+.077,1.03,.169,'#ffc7c3');
      mark(sub,.5,height-.067,.876,.078,white);
      dining(f,top+.009,true);
      break;
    case 'paaka':
      for(let k=0;k<12;k++)stripe(.026+k*.079,.045+k*.079,.02,.661,'#905637',.049);
      stripe(.305,.695,.347,.669,trim,.07);
      mark(brand,.5,.557,1.12,.166,'#ffcf76');
      mark(sub,.5,.417,1.028,.084,white);
      dining(f,y,false);
      break;
    case 'bomma':
      stripe(.014,.986,.543,.915,'#ffce41');
      mark(brand,.5,.791,L*.86,.168,'#ae251e');
      mark(sub,.5,.612,L*.9,.083,ink);
      stripe(.799,.966,.021,.514,'#d2572d');
      break;
    case 'trishul':
      for(const a of [.038,.851])stripe(a,a+.11,.022,height,'#af8456');
      for(let j=1;j<levels-1;j++){
        const h=j*height/levels;
        stripe(.149,.851,h,h+.077,white,.088);
      }
      stripe(.091,.909,height-.284,height+.067,trim,.086);
      mark(brand,.5,height-.113,L*.762,.162,'#f8dea3');
      break;
    case 'ramraj':
      stripe(.01,.99,height-.284,height+.05,trim);
      stripe(.035,.965,height-.248,height+.017,white,.074);
      mark(brand,.5,height-.116,L*.879,.201,ink);
      break;
    case 'monginis':
    case 'pulla':{
      const cake=key==='monginis';
      stripe(.013,.987,.343,.649,trim);
      if(cake){
        const corner=faces[2];
        corner.ledge(.035,.965,y+.52,y+.871,.071,white);
        facadeMark(corner,brand,.5,y+.695,corner.length*.884,.274,.082,ink);
        stripe(.085,.715,.375,.619,white,.07);
        mark(sub,.85,.494,L*.221,.083,white);
      }
      mark(brand,cake?.4:.5,.497,L*(cake?.596:.91),.223,ink);
      for(const t of [.066,.723])for(let j=0;j<3;j++){
        stripe(t,t+.201,.041+.067*j,.055+.067*j,steel,.049);
        for(let m=0;m<4;m++){
          const pos=t+m*.049+.006;
          stripe(pos,pos+.037,.056+.067*j,.094+.067*j,['#ebc772','#d49682','#f3e4c1'][(j+m)%3],.043);
        }
      }
      break;
    }
  }
  yield;
  gardenCourt(f,key,y);
}

export const westDistrictBuilders=Object.fromEntries(westDistrictSites.map(site=>{
  const key=site.key.slice('jubilee-venue:wd-'.length) as Key;
  return [site.key,(art:SiteArt)=>build(art,key,site.footprintHeights![0])];
}));
