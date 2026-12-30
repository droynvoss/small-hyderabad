import {doorOn} from './heritage-district-kit';
import {facadeMark,roofEdge,walls,type Wall} from './hitec-facade';
import type {SiteArt,Ring} from './site-model-kit';
import type {MapPoint} from './transit-data';
import {eastMetroBlocks,type EastBlock,type EastMetroKey} from './east-metro-places';
import survey from './east-metro-plans.json';

// Site polygons are measured against adjacent buildings and actual road
// widths, with a separate inset for the walls and one gate facing the kerb.
type Plan={site:Ring;shell:Ring;front:number;gate:number;gateAt?:number;road:MapPoint;core:MapPoint;trees:Ring;wings?:Plan[]};
const plans=survey as unknown as Record<EastBlock,Plan>;
const ivory='#f3e5cf',glass='#234352',umber='#77553c';
const styles:Record<EastBlock,[stone:string,trim:string,accent:string,levels:number]>={
  press:['#e3d8be',ivory,'#667854',4],
  rock:['#d1beac','#f7e1c8','#77695b',5],
  janardhan:['#eadbbf',ivory,'#a36245',5],
  imax:['#efe1cb','#ede7da','#78344a',5],
  agriculture:['#e4d5b7','#fff7e1','#387061',3],
  vasavi:['#ebd9c0',ivory,'#9f613e',5],
  rtc:['#e0c198',ivory,'#7f4036',1],
  vishnu:['#ecdbd1','#f8f7ea','#117278',3],
  aurus:['#e6dbcf',ivory,'#7f5743',5],
  jagjivan:['#e5c496','#f9ead6','#833d28',2],
  joy:['#dcbf95',ivory,'#305851',2],
  ragha:['#f0d8ac',ivory,'#973924',3],
  balaji:['#f5dbaf','#ebbc67','#a0293b',2],
  vysya:['#e4c6ae',ivory,'#946250',5],
  colony:['#ffe3b9','#fcf2dc','#9b5935',1],
  vijay:['#e7ddc6','#fff9de','#32576c',5],
  satya:['#f6db99','#5a8582','#ac4332',1],
  arcade:['#e3d3b9',ivory,'#295568',4],
  estates:['#e9d3aa','#fff7eb','#985739',4],
  prasanna:['#ffd690','#dd772f','#af3826',1],
  noor:['#f8f1d6','#32786a','#b3934c',1],
  fareed:['#e9ceac','#fff4de','#7c6147',5],
  homes:['#dac2a2','#f6ede0','#895838',5],
  nivas:['#f3e3ca','#bb937f','#6c6362',6],
  kautilya:['#edd6b9','#fefcf1','#6b836e',5],
  sairaja:['#f5d5ab','#fff6e6','#ab6046',5],
  summit:['#d3b7a8','#faf3e1','#805852',5],
  wanaparthy:['#efd8aa','#fff8de','#a06a48',2],
  shiva:['#eedcc0','#fcf1d7','#926556',4],
  esic:['#f1dbc4','#ede9dc','#964b3e',4],
  hillfort:['#dfb597','#f5ead4','#917158',5],
  saeed:['#e7d7b5','#f4f2e6','#174756',5],
  classic:['#e8d1bd','#f9efdb','#955546',5],
  hermitage:['#d2d4ce','#f6edde','#43656b',6],
  arena:['#d7d6c5','#f3f4eb','#b5382c',5],
  yadagiri:['#ded2b6',ivory,'#32605a',5],
  mansad:['#edc388','#fbecd3','#8d6349',4],
  wajid:['#ffecd4','#e3c897','#416876',5],
  ahmed:['#fff6db','#367957','#ac8747',1],
  threeM:['#dbc6ae','#faf3e2','#913e29',5],
  milia:['#e6e2d4','#326e68','#d1ac6d',2],
  sadan:['#dab598','#fcf5d9','#783e32',5],
  jamuna:['#d8cec0','#fff2da','#41698c',6],
  sahifa:['#faecd5','#fffeec','#be1d1d',1],
  cghs:['#e3e3d8','#dbecdc','#157768',2],
  temple:['#ffd47b','#e37638','#a13124',1],
  datta:['#e7cc9e',ivory,'#366279',4],
  archana:['#d49872','#f1e0be','#6e4038',7],
  rajani:['#dbcbb8','#fff0d4','#48645a',5],
  telecom:['#e5cca7','#fff1d6','#8e574a',4],
  icat:['#c3d2d5','#eeeae1','#1a4484',6],
  mithai:['#ecd9b2','#eabf70','#8b222c',5],
  spicy:['#b77a51','#edcb97','#502519',6],
  cosmos:['#f7eeda','#ac8356','#16573b',4],
  jubilee:['#e1b584','#fff1d9','#964d34',5],
  narsingh:['#eadcbd','#fbf7ed','#282226',3],
  silks:['#f2dec3','#eeb34c','#952148',3],
  onyx:['#4e6571','#e5cec1','#913f2e',5],
  unlimited:['#77757a','#dfd8ce','#ab2325',3],
  vinayaka:['#d0baa1',ivory,'#275167',5],
  prajay:['#6f8ea1','#faf5e7','#cc5333',13],
  onyxone:['#425866','#ede3cb','#747c8b',5],
  residency:['#cf9986','#f8edd4','#6e6043',5],
};
const homes=new Set<EastBlock>(['rock','janardhan','vasavi','aurus','vysya','vijay','residency','telecom','jubilee','yadagiri','wajid','mansad','threeM','sadan',
  'fareed','homes','nivas','kautilya','sairaja','summit','wanaparthy','shiva','esic','hillfort','classic']);
function at(f:Wall,t:number,depth=0):MapPoint{
  const [x,,z]=f.point(t,0,depth);
  return [x,z];
}

function grounds(art:SiteArt,key:EastBlock,plan:Plan,front:Wall){
  const [tone,trim,accent]=styles[key],residential=homes.has(key);
  const fences=walls(art,plan.site),gate=fences[plan.gate];
  const width=Math.min(gate.length*.77,front.length*.75,Math.max(.39,front.length*.3),1.06);
  const opening=plan.gateAt??.5,entrance=at(gate,opening);
  art.grade(plan.site,.032,residential?'#adc080':'#dbcbb7',[plan.shell]);
  art.path([at(front,.5),entrance,plan.road],width,.042,'#d7bfa3');
  for(const f of fences){
    const height=residential?.119:.063;
    function fence(a:number,b:number){
      const count=Math.ceil(f.length*(b-a)/1.22);
      for(let j=0;j<count;j++){
        const l=a+(b-a)*j/count,r=l+(b-a)/count;
        const base=art.floor(...at(f,(l+r)/2));
        const head=base+height;
        f.ledge(l,r,base-.05,head,.026,trim);
        f.ledge(l,r,head,head+.017,.032,accent);
        const pos=at(f,l);
        art.box(...pos,.046,.044,height+.075,art.floor(...pos),tone,Math.atan2(f.nx,f.nz));
      }
    }
    if(f!==gate){fence(0,1);continue;}
    const half=width/(2*f.length);
    fence(0,opening-half);fence(opening+half,1);
    for(const sign of [-1,1]){
      const p=at(f,opening+sign*half),y=art.floor(...p);
      art.box(...p,.059,.061,.165,y,accent);
      art.box(...p,.05,.05,.033,y+.165,'#ffe8b6',0,'lamp');
    }
    if(key==='telecom'){
      f.ledge(.355,.429,art.floor(...entrance)+.123,art.floor(...entrance)+.344,.026,'#fffcef');
      facadeMark(f,'BSNL',.392,art.floor(...entrance)+.234,.47,.18,.041,'#26599a');
    }
  }
  for(const [i,p] of plan.trees.entries()){
    art.cylinder(...p,.085,.057,art.floor(...p),'#805540',8);
    art.tree(...p,.38+(i%4)*.067,['#326b48','#689343','#427e4c'][i%3],false,'canopy');
  }
  // The three deeper forecourts have room to stand scooters parallel to
  // the frontage without blocking the central walkway or backing onto a lane.
  if(key==='prajay'||key==='spicy'||key==='jubilee'){
    for(const side of [.22,.78]){
      const p=at(front,side,.23);
      art.parkVehicle('scooter',...p,Math.atan2(front.nx,front.nz)+Math.PI/2,.186,.044);
    }
  }
}

function shrine(art:SiteArt,key:'temple'|'satya'|'prasanna',p:Plan,y:number){
  const [stone,trim,accent]=styles[key];
  art.prism(p.shell,y-.09,.51,stone,trim);
  roofEdge(art,p.shell,y+.425,ivory,.053);
  for(const [i,f] of walls(art,p.shell).entries()){
    const bays=Math.max(1,Math.floor(f.length/.37));
    for(let j=0;j<bays;j++){
      const center=(j+.5)/bays;
      if(i===p.front||f.length>.38)doorOn(art,f,center,y+.077,Math.min(.34,f.length/bays*.84),.283,
        accent,i===p.front?'#39251b':'#d48c3e','scallop');
      f.ledge(j/bays,(j+.08)/bays,y+.042,y+.42,.031,ivory);
    }
    f.ledge(0,1,y+.035,y+.071,.045,accent);
    f.ledge(0,1,y+.36,y+.398,.058,trim);
  }
  for(let i=0;i<4;i++){
    const w=(key==='satya'?.48:.665)-i*(key==='satya'?.074:.111),base=y+.445+.119*i;
    art.box(...p.core,w,w,.098,base,stone);
    art.box(...p.core,w+.039,w+.039,.03,base+.091,i%2?'#43847c':trim);
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2;
      art.cylinder(p.core[0]+Math.sin(a)*w/2,p.core[1]+Math.cos(a)*w/2,.048,.091,base,accent,8,.032);
    }
  }
  art.dome(...p.core,.14,.109,y+.922,'#d48138');
  art.cylinder(...p.core,.041,.098,y+1.023,'#f5c04a',9,.015);
}

function mosque(art:SiteArt,key:'milia'|'ahmed'|'noor',p:Plan,y:number){
  const [body,trim,gold,levels]=styles[key];
  const hall=key==='milia'?1.01:.644,roof=y+hall;
  art.prism(p.shell,y-.089,hall+.089,body,ivory);
  roofEdge(art,p.shell,roof,trim,.067);
  for(const [i,f] of walls(art,p.shell).entries()){
    if(f.length<.23)continue;
    const bays=Math.max(1,Math.floor(f.length/.77)*2+1);
    for(let j=0;j<bays;j++){
      const atDoor=i===p.front&&j===(bays-1)/2;
      for(let l=0;l<levels;l++){
        const base=y+hall*l/levels;
        doorOn(art,f,(j+.5)/bays,base+.061,Math.min(f.length/bays*.76,.314),
          hall/levels*.714,trim,atDoor&&!l?'#1b302d':'#3c5149','pointed');
      }
    }
    f.ledge(0,1,y+.022,y+.057,.042,trim);
    f.ledge(0,1,roof-.069,roof-.041,.051,gold);
    if(i!==p.front)continue;
    f.ledge(.36,.64,y+.039,y+.069,.146,ivory);
    for(const t of [.102,.898]){
      const pt=at(f,t,-.09),shaft=key==='milia'?.59:.403;
      art.cylinder(...pt,.083,shaft,roof,body,10,.059);
      for(const h of [.24,.78,1])art.cylinder(...pt,.097,.037,roof+shaft*h,trim,10);
      art.dome(...pt,.083,.092,roof+shaft+.036,body);
      art.cylinder(...pt,.015,.085,roof+shaft+.128,gold,7,.005);
    }
  }
  const radius=key==='milia'?.39:.24;
  art.cylinder(...p.core,radius,.1,roof,trim,16);
  art.dome(...p.core,radius,radius,roof+.098,ivory);
  art.cylinder(...p.core,.028,.115,roof+radius+.098,gold,8,.006);
}

function fascia(f:Wall,base:number,key:EastBlock){
  const art=f.art;
  const [stone,trim,accent]=styles[key];
  function sign(name:string,a:number,b:number,bottom:number,top:number,bg:string,ink:string,square=false){
    const height=top-bottom;
    f.ledge(a,b,base+bottom,base+top,.073,bg);
    facadeMark(f,name,(a+b)/2,base+(bottom+top)/2,
      Math.min((b-a)*f.length*.95,height*(square?.97:5.5)),height*.9,.09,ink,true,key==='silks'&&!square?null:undefined);
  }
  switch(key){
    case 'joy':
    case 'ragha':
    case 'balaji':{
      const sweets=key==='balaji';
      sign(sweets?'SRI BALAJI MITHAI':key==='joy'?'JOY CAFÉ':'RAGHAVENDRA',
        .12,.88,.329,.461,accent,sweets?'#ffdea0':ivory);
      // Counters flank the open centre bay, with two shelves of trays.
      for(const l of [.039,.692]){
        f.ledge(l,l+.269,base+.049,base+.143,.099,umber);
        f.panel(l,l+.269,base+.144,base+.232,'#396172','glass',.097);
        for(const h of [.148,.194]){
          f.ledge(l,l+.269,base+h,base+h+.012,.104,trim);
          for(let j=0;j<4;j++){
            const start=l+.013+.063*j;
            f.ledge(start,start+.049,base+h+.012,base+h+.031,.105,
              sweets?['#f5a057','#ffe6ae','#c17e3c','#d8ad66'][j]:j%2?'#bf7545':'#fff0c3');
          }
        }
        f.ledge(l,l+.269,base+.236,base+.245,.109,stone);
        for(let j=0;j<5;j++)f.ledge(l+.055*j,l+.055*(j+1),base+.267,base+.29,.132,j%2?trim:accent);
      }
      break;
    }
    case 'agriculture':
    case 'colony':
    case 'jagjivan':
    case 'rtc':{
      const wide=key==='jagjivan'||key==='agriculture';
      const h=key==='colony'||key==='rtc'?.524:.386;
      for(const t of wide?[.11,.295,.705,.89]:[.141,.859]){
        const p=at(f,t,.122);
        art.cylinder(...p,.032,h-.043,base+.043,trim,8);
        art.cylinder(...p,.048,.067,base+.032,stone,8);
        art.cylinder(...p,.043,.042,base+h-.042,accent,8);
      }
      f.ledge(.054,.946,base+h,base+h+.038,.193,trim);
      f.ledge(.052,.948,base+h+.038,base+h+.052,.197,accent);
      if(wide)sign(key==='jagjivan'?'BABU JAGJIVAN RAM BHAVAN':'AGRICULTURE',.264,.736,h+.057,h+.204,accent,ivory);
      break;
    }
    case 'imax':
      sign('IMAX INN',.31,.69,.326,.489,accent,ivory);
      for(const a of [.061,.814]){
        f.ledge(a,a+.125,base+.058,base+1.86,.058,accent);
        for(let i=1;i<=3;i++)f.ledge(a+.03*i,a+.03*i+.009,base+.07,base+1.86,.072,trim);
      }
      break;
    case 'vishnu':
      sign('VISHNU DENTAL',.138,.862,.331,.474,trim,accent);
      for(const a of [.094,.861]){
        f.ledge(a,a+.045,base+.068,base+1.23,.048,accent);
      }
      break;
    case 'arcade':
    case 'estates':
    case 'press':{
      const bays=key==='estates'?7:5;
      for(let i=0;i<bays;i++){
        if(i===Math.floor(bays/2))continue;
        const a=(i+.058)/bays,b=(i+.94)/bays;
        f.ledge(a,b,base+.271,base+.323,.115,i%2?umber:accent);
        f.panel(a,b,base+.062,base+.255,glass,'glass',.043);
        for(let j=0;j<=2;j++)f.ledge(a+(b-a)*j/2,a+(b-a)*j/2+.008,base+.054,base+.265,.047,trim);
      }
      for(let i=0;i<bays;i++)f.ledge((i+.015)/bays,(i+.075)/bays,base+.424,base+eastMetroBlocks[key].height,.049,stone);
      break;
    }
    case 'saeed':
      sign('SAEED PLAZA',.32,.68,.326,.45,'#734337',ivory);
      for(const t of [.015,.685]){
        f.ledge(t,t+.3,base+.269,base+.35,.123,accent);
        f.panel(t,t+.3,base+.072,base+.26,'#204055','glass',.05);
      }
      for(let i=0;i<8;i++)f.ledge(.042+i*.122,.05+i*.122,base+.57,base+1.73,.066,stone);
      break;
    case 'hermitage':
      sign('HERMITAGE',.227,.773,.341,.48,accent,ivory);
      for(const t of [.099,.835])f.ledge(t,t+.066,base+.09,base+2.34,.073,trim);
      break;
    case 'esic':
      sign('ESIC',.468,.532,.369,.63,'#fffefd',accent,true);
      break;
    case 'wanaparthy':
      for(const t of [.205,.795]){
        const p=at(f,t,.135);
        art.cylinder(...p,.042,.414,base+.038,ivory,9);
        art.cylinder(...p,.058,.04,base+.038,stone,9);
      }
      f.ledge(.14,.86,base+.441,base+.473,.213,accent);
      break;
    case 'arena':
      sign('ARENA ANIMATION',.194,.806,1.304,1.633,'#fffef4',accent);
      break;
    case 'sahifa':
      f.ledge(.013,.987,base+.329,base+.47,.062,accent);
      facadeMark(f,'INDIA POST',.203,base+.402,.275,.125,.075,ivory,true,'POST EMBLEM');
      facadeMark(f,'INDIA POST',.652,base+.402,.477,.076,.075,ivory,true,null);
      break;
    case 'cghs':
      sign('CGHS',.276,.724,.337,.494,accent,ivory);
      for(const [w,h] of [[.094,.04],[.032,.122]]){
        f.ledge(.183-w/2,.183+w/2,base+.415-h/2,base+.415+h/2,.061,accent);
      }
      break;
    case 'jamuna':
      for(let j=0;j<7;j++){
        if(j===3)continue;
        const l=(j+.085)/7,r=(j+.915)/7;
        f.ledge(l,r,base+.283,base+.34,.147,[accent,umber,'#913934'][j%3]);
        f.panel(l,r,base+.1,base+.272,'#143141','glass',.037);
      }
      break;
    case 'icat':
      sign('ICAT',.07,.93,1.633,2.03,'#ffffff','#1d4078');
      for(let i=0;i<6;i++)f.ledge(.02+i*.029,.031+i*.029,base+.42,base+1.58,.06,i%2?accent:trim);
      break;
    case 'mithai':
      sign('MITHAI WALA',.09,.91,.324,.516,accent,'#ffe7a9');
      for(let i=0;i<11;i++)f.ledge(i/11,(i+1)/11,base+.262,base+.314,.124,i%2?ivory:accent);
      break;
    case 'spicy':
      sign('SPICY HUB',.27,.73,1.864,2.085,accent,'#ffd791');
      for(const t of [.045,.895])f.ledge(t,t+.06,base+.04,base+2.4,.081,trim);
      for(let j=0;j<8;j++)f.ledge(.116+.096*j,.136+.096*j,base+.42,base+1.854,.058,stone);
      break;
    case 'cosmos':
      sign('COSMOS',.405,.595,.394,.962,'#fffef7','#16573b',true);
      for(const t of [.1,.24,.76,.9]){
        const p=at(f,t,.213);
        art.cylinder(...p,.072,.086,art.floor(...p)+.032,umber,9,.091);
        art.tree(...p,.311,'#48704c',false,'canopy',.069);
      }
      for(let i=0;i<23;i++)f.ledge(.014+i*.042,.02+i*.042,base+.343,base+.388,.164,umber);
      break;
    case 'narsingh':
      sign('NARSINGH',.04,.96,.791,1.246,'#ffffff','#222022',true);
      for(let i=0;i<7;i++)f.ledge(i/7,(i+1)/7,base+.402,base+.714,.032,
        ['#991e4c','#de8749','#eecc6a','#306761','#c48889','#913850','#cf9c4b'][i]);
      break;
    case 'silks':
      sign('VIGNESHWARA SILKS',.21,.79,.768,1.197,'#fff9f2',accent,true);
      sign('VIGNESHWARA SILKS',.012,.988,.368,.522,accent,ivory);
      break;
    case 'onyx':
      sign('VIJAY SALES',.034,.966,.357,.61,'#21283b','#ffffff');
      sign('SREE BANQUETS',.125,.875,.904,1.05,'#74394b',ivory);
      sign('NINE O NINE',.196,.804,1.452,1.602,'#22232a','#f3d6a6');
      break;
    case 'onyxone':
      sign('RELIANCE DIGITAL',.055,.518,.362,.663,'#123963','#ffffff');
      sign('FLECHAZO',.542,.941,.72,1.052,'#fffaf0','#147691');
      for(let i=0;i<19;i++)f.ledge(.02+i*.052,.029+i*.052,base+1.688,base+2.012,.068,trim);
      break;
    case 'unlimited':
      sign('UNLIMITED',.219,.781,.728,1.24,'#ffffff','#b51e1e',true);
      break;
  }
}

function* render(art:SiteArt,key:EastBlock){
  // The old Jamuna and Janapriya polygons span working lanes. Each
  // wing has its own kerb, approach and setback on its side of the road.
  const primary=plans[key];
  yield* block(art,key,primary);
  for(const wing of primary.wings??[])yield* block(art,key,wing);
}

function* block(art:SiteArt,key:EastBlock,plan:Plan){
  const faces=walls(art,plan.shell);
  const {height}=eastMetroBlocks[key];
  const [tone,trim,accent,levels]=styles[key];
  const front=faces[plan.front],home=homes.has(key),tower=key==='prajay';
  const y=art.floor(...at(front,.5)),top=y+height;
  grounds(art,key,plan,front);
  if(key==='milia'||key==='ahmed'||key==='noor'){mosque(art,key,plan,y);return;}
  if(key==='temple'||key==='satya'||key==='prasanna'){shrine(art,key,plan,y);return;}
  yield;
  const foundation=Math.min(y,...plan.shell.map(p=>art.floor(...p)))-.064;
  const rise=height/levels,stilt=key==='hermitage';
  const wallStart=stilt?y+rise:foundation;
  art.prism(plan.shell,wallStart,top-wallStart,tone,'#d4cab9');
  roofEdge(art,plan.shell,top+.014,trim,.044);
  if(stilt){
    // HMDA lists an open stilt level and five upper storeys. Leave
    // the centre of the south entrance free for the glazed lobby.
    art.grade(plan.shell,.033,'#8f8b80');
    art.prism(plan.shell,wallStart-.047,.048,'#b6b4a8',trim);
    art.box(...plan.core,.61,.61,wallStart-foundation,foundation,tone);
    for(const f of faces){
      const n=Math.ceil(f.length/.73);
      for(let j=0;j<n;j++){
        const p=at(f,j/n,-.048);
        art.box(...p,.079,.079,wallStart-foundation,foundation,trim,Math.atan2(f.nx,f.nz));
      }
    }
    for(const [i,[x,z]] of [[58.56,29.92],[59.85,30.39],[59.64,28.84],[58.98,28.86]].entries())
      art.parkVehicle('car',x,z,i<2?.48:3.32,.39,.044,['#ccccc0','#3b505c','#8696a2','#c4b493'][i]);
  }
  for(const [i,f] of faces.entries()){
    if(f.length<.151)continue;
    const retail=!home&&front===f&&key!=='agriculture'&&key!=='jagjivan'&&key!=='rtc'&&key!=='colony';
    const bays=Math.max(1,Math.round(f.length/(tower?.48:home?.45:.385)));
    const balcony=home&&f.length>1.5;
    for(let j=stilt?1:0;j<levels;j++){
      const base=y+j*rise;
      const glazing=tower||retail||key==='onyxone'&&f.length>2;
      const sill=base+rise*(glazing?.083:.22);
      const high=base+rise*(glazing?.925:.824);
      const edge=glazing?.035:.138;
      for(let k=0;k<bays;k++){
        const a=(k+edge)/bays,b=(k+1-edge)/bays;
        f.panel(a,b,sill,high,glazing?'#244b60':glass,'glass');
        if((i*3+j*7+k)%8===2)f.panel(a,b,sill,high,'#ffd494','window-light',.015);
        if(k%2===0)f.panel((k+.48)/bays,(k+.52)/bays,sill,high,trim,'solid',.019);
      }
      if(balcony&&j>0){
        f.ledge(0,1,base,base+.022,.078,trim);
        for(let k=0;k<bays;k+=2){
          const a=(k+.05)/bays,b=(k+.95)/bays;
          f.ledge(a,b,base+.023,base+.087,.075,accent);
          f.ledge(a,b,base+.088,base+.101,.081,trim);
        }
      }
      f.ledge(0,1,base+rise-.026,base+rise,.035,trim);
    }
    if(tower){
      for(const t of [.085,.877])f.ledge(t,t+.038,y+.057,top+.046,.069,accent);
      for(let j=1;j<levels;j+=5)f.ledge(.087,.913,y+j*rise,y+j*rise+.052,.061,accent);
    }
    if(f===front){
      const half=Math.min(.265,.211/f.length);
      const left=.5-half,right=.5+half;
      f.ledge(left,right,y+.026,y+.064,.156,trim);
      f.panel(left,right,y+.064,y+.322,'#153641','glass',.038);
      f.panel(.486,.514,y+.064,y+.322,trim,'solid',.041);
      f.ledge(left-.026,right+.026,y+.291,y+.322,.132,accent);
      f.panel(left,right,y+.291,y+.302,'#ffdda6','lamp',.135);
      fascia(f,y,key);
    }
    if(bays*levels>46)yield;
  }
  const p=plan.core,d=key==='narsingh'||key==='silks'?.198:.314;
  art.box(...p,d,d,.127,top,tone);
  art.box(...p,d+.035,d+.035,.021,top+.127,trim);
  if(home)art.cylinder(...p,.109,.128,top+.148,'#475456',10);
  else for(let i=0;i<5;i++)art.box(p[0]+(i-2)*d*.18,p[1],d*.12,d*.84,.014,top+.148,'#7a8180');
  if(tower||key==='onyxone'||key==='spicy'){
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const x=p[0]-.34+i*.34,z=p[1]+.398+j*.231;
      art.box(x,z,.331,.221,.027,top,'#535d5e');
      art.box(x,z,.312,.202,.021,top+.027,'#1d425d');
    }
  }
}

export const eastMetroBuilders=Object.fromEntries((Object.keys(eastMetroBlocks) as EastBlock[]).map(key=>
  ['east-metro:'+key,(art:SiteArt)=>render(art,key)])) as Record<EastMetroKey,(art:SiteArt)=>Generator>;
