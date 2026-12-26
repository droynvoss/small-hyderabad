import { compoundWall, gardenTree, shrub } from './alwal-scenery';
import { equipment, facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { parkingSpaces } from './landmark-parking';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { northAvenueSites, type NorthAvenueKey } from './north-avenue-places';
import survey from './north-avenue-survey.json';

type Key=keyof typeof survey;
const ivory='#eee9da',ink='#25384a',steel='#acb5b5',red='#ae2939',blue='#185b89';

// Entrance edge, storeys, door position, clear apron depth, usable edge interval,
// stucco, trim and window spacing. Distances are in ten-metre map units.
const frontage={
  exchange:[2,4,.69,.51,.02,.98,'#e5bc98','#ab7256',.51],
  dwaraka:[3,5,.55,.34,.02,.98,'#c5ceae','#7f9784',.41],
  vw:[3,1,.68,.91,.614,.884,'#d0d6d7','#285178',.82],
  nikhil:[2,5,.54,.20,.04,.96,'#e0e2df','#667f99',.37],
  mriet:[2,4,.68,.83,.56,.96,'#ebdfc2','#a35536',.52],
  sib:[1,2,.68,.21,.29,.97,'#f2ceca','#ad2d39',.35],
  ramayya:[4,5,.44,.76,.03,.97,'#d0d0c9','#657c82',.36],
  medwin:[3,6,.5,1.87,.05,.95,'#d8d8c8','#587d80',.49],
  kun:[0,2,.34,.28,.03,.97,'#e9e9e6','#444f54',.37],
  parishram:[2,12,.5,.97,.02,.98,'#cbc6ae','#a1947e',.46],
  aayakar:[2,8,.51,.69,.19,.96,'#e9dbbd','#955b4d',.42],
  stanley:[0,3,.51,1.08,.025,.97,'#ecd09a','#965339',.39],
  vijetha:[4,4,.56,1.36,.025,.97,'#dfdbd0','#78554b',.55],
  sbiit:[7,6,.5,.62,.015,.985,'#dfd3c3','#79685f',.59],
  haca:[9,6,.46,.195,.11,.517,'#c4c2b6','#858988',.52],
  mnj:[13,5,.46,1.05,.025,.96,'#e6dfca','#9e4546',.45],
} satisfies Record<Key,[number,number,number,number,number,number,string,string,number]>;

// The outer SBIIT tile outline encloses five separate buildings.
const instituteBlocks:Ring[]=[
  [[-285,-12.87],[-286.34,-11.38],[-286.48,-10.93],[-286.36,-10.23],[-285.89,-9.19],[-285.09,-8.82],[-283.93,-9.06],[-283.3,-9.57],[-282.93,-10.74],[-282.96,-11.81],[-285,-12.87]],
  [[-284.75,-16.03],[-285.45,-15.09],[-285.29,-13.89],[-284.36,-13.07],[-283.2,-13.35],[-282.45,-14.34],[-282.53,-15.57],[-283.5,-16.26]],
  [[-288.01,-13.68],[-288.54,-13.32],[-287.18,-11.32],[-286.65,-11.69]],
  [[-288.37,-12.44],[-288.9,-12],[-287.02,-9.7],[-286.48,-10.14]],
  [[-286.92,-14.18],[-287.65,-13.65],[-287.31,-13.17],[-286.58,-13.7]],
];

function instituteGrounds(art:SiteArt){
  const perimeter=survey.sbiit as Ring;
  const boundary:Ring=[[-280.63,-8.1],[-281.04,-11.7],[-282.28,-16.35],[-282.77,-17.52],...perimeter.slice(2,6),[-281.06,-6.85]];
  art.grade(boundary,.036,'#609253');
  compoundWall(art,boundary,.16,'#ac9e84');
  art.path([[-283.06,-10.13],[-282.1,-9.84],[-280.83,-7.52],[-279.6,-7.3]],.513,.071,'#928f82');
  art.path([[-282.1,-9.84],[-281.82,-11.76],[-282.9,-13.78]],.33,.074,'#d7c7a9');
  art.path([[-284.98,-12.55],[-285.55,-13.18],[-287.7,-12.11]],.227,.073,'#dac5a6');
  art.grade([[-284.34,-8.75],[-282.35,-8.81],[-281.89,-7.89],[-284.27,-7.88]],.064,'#aaa99b');
  art.path([[-282.36,-8.57],[-281.45,-8.64]],.416,.073,'#aaa99b');
  parkingSpaces(art,[-284.21,-8.34],[-282.46,-8.36],5,1,.084);
  for(const [i,color] of ['#365064','#e4dcc3','#b3423e'].entries()){
    art.parkVehicle('car',-284.035+i*.35,-8.13,Math.PI/2,.385,.077,color);
  }
  for(const [i,[x,z]] of ([[-285.8,-8.32],[-285.31,-7.8],[-284.56,-7.33],[-283.42,-6.97],[-282.44,-6.67],[-281.47,-10.7],[-281.44,-11.56],[-286.31,-13.03],[-285.88,-14.72]] as Ring).entries()){
    gardenTree(art,x,z,i%2?.79:1.05,i+41,i<7?'palm':'shade');
    shrub(art,x+.08,z,.138,i+12);
  }
  for(let i=1;i<instituteBlocks.length;i++){
    const ring=instituteBlocks[i],frameY=art.floor(...ring[0]),levels=i===1?5:1,top=frameY+levels*.413;
    art.prism(ring,frameY-.08,top-frameY+.08,'#dfd3c3','#c2c5bc');
    roofEdge(art,ring,top+.022,'#79685f',.045);
    for(const g of walls(art,ring))for(let j=0;j<levels;j++){
      const y=frameY+.083+j*.413;
      g.panel(.09,.91,y,y+.242,'#356179','glass');
      g.ledge(.04,.96,y+.248,y+.287,.033,ivory);
    }
  }
}

// Keep the observed rings in the survey. Recess walls along the narrow
// service lanes and preserve a pavement between the entrance and carriageway.
function envelope(key:Key):Ring{
  const p=survey[key] as Ring;
  switch(key){
    case 'kun':return [[-83.61,-129.44],[-84.02,-131.54],[-87.14,-130.91],[-86.81,-128.76],[-83.61,-129.44]];
    case 'nikhil':return [[-295.6,-282.92],[-297.7,-282.96],[-297.76,-282.02],[-295.65,-282.01],[-295.6,-282.92]];
    case 'dwaraka':return [...p.slice(0,6),[-9.28,-3.55],[-5.56,-8.6],p[0]];
    case 'sbiit':return instituteBlocks[0];
    case 'mnj':return [p[0],[-33.72,70.93],[-27.65,70.84],...p.slice(3,7),[-27.91,63.35],[-35.81,63.45],...p.slice(9)];
    case 'aayakar':return [[88.22,35.87],[82.43,38.96],p[2],p[3],[88.22,35.87]];
    case 'vw':return [[143.69,-1083.91],[142.22,-1080.5],...p.slice(2,-1),[143.69,-1083.91]];
    default:return p;
  }
}

function forecourt(art:SiteArt,key:Key,f:Wall,y:number){
  const [,,door,d,a,b,paint,trim]=frontage[key],space=(b-a)*f.length;
  const pt=(t:number,r:number):Ring[number]=>{
    const [x,,z]=f.point(t,0,r);
    return [x,z];
  };
  const w=Math.min(key==='mriet'||key==='parishram'?.49:.25,space*.19)/f.length,drive=['vw','mnj','medwin','vijetha'].includes(key);
  const paving=drive?'#8f9290':'#c0b4a1';
  art.grade([pt(a,0),pt(b,0),pt(b,d),pt(a,d)],.073,paving);
  art.path([pt(door,.01),pt(door,d)],(drive?.58:.42)*Math.min(1,space),.084,drive?'#757d7f':'#dfd4c1');
  if(key==='exchange'||key==='haca'){
    for(const t of key==='haca'?[.322,.55]:[.11,.25,.44,.85]){
      gardenTree(art,...pt(t,key==='haca'?.166:.309),key==='haca'?.51:.88,Math.round(t*100));
    }
    if(key==='exchange')compoundWall(art,[pt(.03,.43),pt(.58,.43)],.242,paint);
  }
  if(key==='stanley')art.path([pt(door,d),[90.32,93.58]],.32,.084,'#dfd4c1');
  if(key==='medwin')art.path([pt(door,1.82),[70.19,127.55]],.57,.084,'#757d7f');
  if(key==='vw')art.path([pt(door,d),[155.79,-1076.32]],.59,.084,'#757d7f');
  const canopy=Math.min(.58,d*.67);
  f.ledge(door-w,door+w,y+.29,y+.34,canopy,trim);
  f.panel(door-w,door+w,y+.294,y+.302,'#ffe3a1','lamp',canopy+.005);
  const s=Math.min(.16/f.length,w*.79);
  f.panel(door-s,door+s,y+.012,y+.29,ink,'glass',.066);
  for(const t of [door-s,door,door+s])f.ledge(t-.008,t+.008,y,y+.29,.076,steel);
  for(const t of [door-s*.22,door+s*.22])f.ledge(t-.003,t+.003,y+.103,y+.182,.083,'#f7d999');
  if(canopy>.29){
    for(const t of [door-w*.91,door+w*.91]){
      const [x,z]=pt(t,canopy-.038);
      art.cylinder(x,z,.032,.33,y,key==='mriet'?trim:paint,8);
      art.cylinder(x,z,.041,.064,y,trim,8);
    }
  }
  if(!drive)for(let i=0;i<3;i++)f.ledge(door-w,door+w,y+.011*i,y+.011*(i+1),Math.min(.18,d*.68)-.02*i,key==='mriet'?'#30353a':ivory);
  art.glow(...pt(door,canopy),y+.26,.84,2.6);
  for(const t of [a+.085/f.length,b-.085/f.length]){
    if(d>.31&&space>1){
      compoundWall(art,[pt(t,.054),pt(t,d-.046)],.095,paint);
      shrub(art,...pt(t,d*.58),.084,33,key==='mriet'||key==='stanley');
    }else{
      const [x,z]=pt(t,.108);
      art.cylinder(x,z,.041,.071,y,'#a26546',8,.054);
      art.rock(x,z,.059,.068,y+.094,'#668552',7,'canopy');
    }
    if(d>.67){
      gardenTree(art,...pt(t,d*.79),d>.96?.77:.51,Math.round(200*t),key==='vijetha'||key==='mnj'?'palm':'shade');
      poleLight(art,...pt(t,.235),.41);
    }
  }
  if(d>.79&&space>2){
    const start=door+.37/f.length,end=b-.19/f.length;
    if((end-start)*f.length>.32)parkingSpaces(art,pt(start,.29),pt(end,.29),Math.floor((end-start)*f.length/.29),1,.093);
  }
  if(key==='mriet'||key==='stanley'||key==='exchange'){
    for(const [l,r] of [[a,door-w*1.34],[door+w*1.34,b]]){
      if(r<=l)continue;
      compoundWall(art,[pt(l,d-.048),pt(r,d-.048)],.097,paint);
      const n=Math.ceil((r-l)*f.length/.084);
      for(let i=0;i<=n;i++){
        const t=l+(r-l)*i/n;
        art.beam(f.point(t,y+.03,d-.048),f.point(t,y+.16,d-.048),.013,ink);
      }
      art.beam(f.point(l,y+.15,d-.048),f.point(r,y+.15,d-.048),.016,ink);
    }
  }
}

function* build(art:SiteArt,key:Key,height:number){
  const [edge,levels,door,,,,paint,trim,pitch]=frontage[key];
  const ring=envelope(key),q=frame(ring),faces=walls(art,ring),f=faces[edge];
  const y=art.floor(q.x,q.z)+.075,top=y+height,base=Math.min(y,...ring.map(p=>art.floor(...p)))-.095;
  art.prism(ring,base,top-base,paint,key==='vw'?'#a2aaad':'#c2bfb3');
  roofEdge(art,ring,top+.023,trim,.045);
  equipment(art,q,0,0,Math.min(.75,q.w*.31),.27,top+.01,.13);
  yield;

  const rise=height/levels;
  for(const [i,g] of faces.entries()){
    const bays=Math.max(1,Math.round(g.length/pitch));
    if(key==='vw'){
      g.ledge(.003,.997,y+.51,y+.56,.032,blue);
      for(let j=0;j<bays;j++){
        g.panel((j+.09)/bays,(j+.91)/bays,y+.65,y+.92,'#688899','glass');
        g.ledge(j/bays,(j+.04)/bays,y,top,.034,steel);
      }
    }else if(key==='kun'||(key==='dwaraka'&&i>=2&&i<=5)||(key==='ramayya'&&(i===5||i===6))){
      // Wrap continuous glazing around the hotel curve and the hospital chamfer.
      for(let j=0;j<levels;j++){
        const h=y+rise*j;
        for(let k=0;k<bays;k++)g.panel((k+.015)/bays,(k+.985)/bays,h+.037,h+rise-.025,
          key==='dwaraka'?'#296288':key==='kun'?'#466572':'#437d88','glass',.021);
        g.ledge(0,1,h,h+.037,.039,trim);
      }
    }else{
      const ribbon=key==='nikhil'||key==='sbiit'||key==='vijetha';
      for(let row=0;row<levels;row++){
        const h=y+row*rise;
        const open=g===f&&row===0;
        const gap=open?.035:ribbon?.061:.189,lo=h+(open?.023:rise*.24),hi=h+rise*.851;
        g.ledge(.002,.998,h+.009,h+.038,.027,row%2&&key==='dwaraka'?trim:paint);
        for(let j=0;j<bays;j++){
          const a=(j+gap)/bays,b=(j+1-gap)/bays;
          g.panel(a,b,lo,hi,ribbon?'#537985':'#385263','glass',.016);
          if((j+row*11+i*3)%13===2)g.panel(a,b,lo,hi,'#e3ba81','window-light',.021);
          if(g===f){
            g.ledge(a,b,hi,hi+.018,.049,trim);
            g.panel((a+b)*.5-.005,(a+b)*.5+.005,lo,hi,steel,'metal',.023);
          }
        }
      }
    }
    yield;
  }
  const band=(a:number,b:number,lo:number,hi:number,color:string,d=.062)=>f.ledge(a,b,y+lo,y+hi,d,color);
  const mark=(s:string,t:number,h:number,w:number,size:number,c=ivory,wall=f)=>facadeMark(wall,s,t,y+h,w,size,.096,c);
  const fins=(a:number,b:number,n:number,lo:number,hi:number,color:string,width=.039)=>{
    for(let i=0;i<=n;i++){
      const t=a+(b-a)*i/n;
      band(t-width*.5/f.length,t+width*.5/f.length,lo,hi,color,.084);
    }
  };
  switch(key){
    case 'exchange':{
      band(.055,.434,.354,1.45,ivory);
      fins(.083,.404,7,.363,.97,trim,.072);
      mark('BSNL',.245,1.195,.92,.4,blue);
      band(.46,.973,.338,.532,blue);
      mark('TELEPHONE EXCHANGE',.714,.433,1.68,.114);
      const [x,z]=q.at(-1.22,.72);
      for(let j=0;j<4;j++){
        const h=top+j*.247;
        for(const side of [-1,1]){
          art.beam([x+side*.13,h,z],[x-side*.13,h+.247,z],.017,steel);
          art.beam([x+side*.13,h,z],[x+side*.13,h+.247,z],.022,j%2?red:ivory);
        }
      }
      art.cylinder(x,z,.017,.31,top+.981,steel,6);
      art.lamp(x,z,top+1.29);
      break;
    }
    case 'dwaraka':
      for(const g of faces.slice(2,6)){
        g.ledge(0,1,y+.36,y+.426,.061,ivory);
        g.ledge(0,1,top-.068,top+.071,.066,ivory);
      }
      for(const i of [1,6]){
        const g=faces[i];
        g.ledge(.022,.978,y+.36,y+.618,.06,'#343941');
        mark('HOTEL DWARAKA PALACE',i===6?.22:.5,.487,i===6?2.21:Math.min(g.length*.9,3.6),.163,'#ffd289',g);
      }
      faces[6].ledge(.59,.964,y+.331,y+.613,.072,'#105657');
      mark('SREE MAYUR WINES',.778,.484,1.986,.154,ivory,faces[6]);
      mark('BLACK DOG',.499,.484,.924,.12,'#ffe0a6',faces[6]);
      band(.03,.97,.985,1.33,'#283747');
      mark('DWARAKA',.5,1.157,.63,.11,'#ffd78f');
      break;
    case 'vw':
      band(.009,.99,.568,1.02,ivory);
      mark('VOLKSWAGEN',.582,.789,.379,.38,blue);
      mark('Volkswagen Service',.719,.792,3.16,.253,ink);
      mark('PPS Motors',.92,.792,1.64,.206,ink);
      for(let i=0;i<9;i++){
        const t=.058+i*.061;
        band(t,t+.052,.012,.483,'#35414a',.047);
        for(let k=0;k<5;k++)band(t,t+.052,.37+.021*k,.385+.021*k,steel);
        for(const a of [t,t+.05])band(a,a+.002,.038,.126,'#f5ce5b');
      }
      for(let i=0;i<10;i++){
        const [x,z]=q.at(-4.25+i*1.385,-.54);
        art.box(x,z,.55,2.36,.033,top,'#acc9ce',q.angle,'roof-glazing');
      }
      break;
    case 'nikhil':
      band(.01,.99,.345,.507,red);
      mark('HEART INSTITUTE',.25,.428,.88,.086);
      mark('NEURO INSTITUTE',.75,.428,.88,.086);
      band(.062,.938,1.556,2.108,'#ffffff');
      mark('NIKHIL HOSPITALS',.5,1.837,1.71,.492,blue);
      for(const a of [.009,.932])band(a,a+.056,.529,1.526,trim);
      break;
    case 'mriet':
      band(.567,.792,.34,height,trim);
      for(const t of [.572,.767])band(t,t+.016,.341,height,ivory,.084);
      for(const h of [.79,1.16])f.panel(.61,.749,y+h,y+h+.235,'#8eb6c7','glass',.072);
      band(.298,.958,1.491,1.922,trim,.088);
      mark('MRIET',.336,1.701,.39,.39,blue);
      mark('MALLA REDDY INSTITUTE OF ENGINEERING & TECHNOLOGY',.65,1.705,4.674,.182,ivory);
      band(.578,.781,.339,.587,trim,.179);
      mark('MRIET',.68,.464,.214,.214,ivory);
      for(const t of [.052,.242,.432,.837])f.ledge(t,t+.016,y,top,.058,'#bf9962');
      break;
    case 'sib':
      band(.008,.992,.344,.583,red);
      band(.009,.992,.345,.362,'#f3a55e',.067);
      mark('SOUTH INDIAN BANK',.5,.473,1.202,.109);
      band(.03,.327,.017,.338,ivory);
      f.panel(.067,.289,y+.032,y+.23,ink,'glass',.069);
      band(.051,.304,.23,.333,red,.073);
      mark('ATM',.178,.28,.243,.076);
      f.panel(.138,.214,y+.116,y+.188,'#79c3c9','lamp',.08);
      break;
    case 'ramayya':
      band(.012,.989,.345,.649,trim);
      mark('RAMAYYA PRAMILA',.5,.531,1.19,.096);
      mark('HOSPITAL',.5,.407,.62,.091);
      band(.648,.972,.687,2.225,ivory);
      fins(.696,.918,3,.783,1.764,trim);
      band(.775,.845,1.869,2.156,red,.072);
      band(.697,.923,1.967,2.06,red,.073);
      break;
    case 'medwin':
      band(.241,.759,.001,.35,'#202b30',.057);
      band(.038,.962,.356,.638,trim);
      mark('MEDWIN',.5,.499,1.328,.193);
      for(const g of [faces[1],faces[5]]){
        g.ledge(.022,.978,top-.422,top,.071,ivory);
        mark('MEDWIN',.5,height-.156,1.34,.179,trim,g);
        mark('HOSPITAL',.5,height-.317,.883,.11,red,g);
      }
      for(const a of [.058,.834])band(a,a+.108,.689,height,trim);
      for(let j=2;j<levels;j++)band(.16,.84,j*rise,j*rise+.062,ivory,.092);
      break;
    case 'kun':
      band(.003,.997,1.419,1.782,'#f1f2ee');
      mark('BMW',.875,1.6,.285,.285,ink);
      mark('KUN Exclusive',.397,1.6,1.29,.152,ink);
      fins(.035,.965,6,.354,1.415,steel,.021);
      band(.006,.994,.808,.922,ink);
      for(const g of [faces[1],faces[3]]){
        g.ledge(.01,.99,top-.239,top,.051,ivory);
        mark('BMW',.5,1.66,.206,.206,ink,g);
      }
      for(let k=0;k<7;k++)shrub(art,...q.at(-q.w*.5-.09,(k-3)*.25),.14,k+23);
      break;
    case 'parishram':
      for(let j=1;j<levels;j++)band(.004,.996,rise*j,rise*j+.085,ivory,.063);
      fins(.027,.973,8,.884,height,ivory,.088);
      for(const h of [1.13,1.536,2.74,3.15,3.97])band(.766,.941,h,h+.041,blue,.13);
      band(.046,.954,.411,.875,'#f6f5ef',.091);
      mark('SBI',.122,.644,.56,.218,blue);
      mark('TELANGANA STATE INDUSTRIAL',.555,.738,3.32,.133,blue);
      mark('INFRASTRUCTURE CORPORATION LTD',.555,.561,3.66,.136,blue);
      band(.312,.688,4.467,4.824,'#293c51',.089);
      mark('PARISHRAM BHAVAN',.5,4.647,1.68,.134);
      break;
    case 'aayakar':
      band(.392,.632,.342,2.754,'#d99b88');
      fins(.408,.616,5,.863,2.749,'#efd5ba',.065);
      mark('आयकर भवन',.512,.708,1.17,.175,ink);
      mark('AAYAKAR BHAVAN',.512,.492,1.404,.14,ink);
      band(.239,.761,2.689,3.115,ivory,.091);
      mark('AAYAKAR BHAVAN',.5,2.906,3.081,.249,blue);
      break;
    case 'stanley':
      fins(.031,.969,6,.552,1.313,'#cb6d41',.072);
      for(const j of [1,2,3])band(.003,.997,rise*j-.065,rise*j,ivory,.097);
      band(.208,.81,.365,.812,ivory,.11);
      mark('STANLEY COLLEGE',.509,.589,1.346,.404,red);
      for(const t of [.267,.735])band(t,t+.024,0,.36,trim,.201);
      break;
    case 'vijetha':
      for(const t of [.013,.796]){
        band(t,t+.187,.686,height,trim);
        for(const h of [.742,1.217])band(t+.024,t+.163,h,h+.334,ivory,.072);
      }
      band(.005,.995,.345,.69,'#167634');
      band(.028,.177,.359,.675,ivory,.07);
      mark('VIJETHA SUPERMARKETS',.103,.511,.32,.291);
      mark('VIJETHA',.413,.527,.987,.2);
      mark('విజేత',.812,.527,.634,.169);
      for(const t of [.379,.742]){
        art.beam(f.point(t,y+.21,.056),f.point(t,y+.154,.457),.016,steel);
        art.beam(f.point(t,y+.154,.457),f.point(t,y,.457),.016,steel);
      }
      break;
    case 'sbiit':
      band(.02,.98,.352,height,blue);
      for(let j=2;j<levels;j++){
        const h=rise*j;
        f.panel(.13,.87,y+h,y+h+.315,'#365260','glass',.07);
      }
      band(.037,.963,.361,.824,ivory,.083);
      mark('SBI',.5,.68,.63,.218,blue);
      mark('SBIIT',.5,.466,.72,.128,blue);
      instituteGrounds(art);
      break;
    case 'haca':
      fins(.018,.982,12,.353,height,'#b2b5b1',.079);
      for(let j=1;j<levels;j++)band(.013,.987,j*rise,j*rise+.05,'#c5c5be');
      band(.387,.532,.348,height,ink,.091);
      for(let j=2;j<levels;j++)band(.395,.525,j*rise,j*rise+.16,'#596974',.096);
      band(.316,.605,.353,.782,'#166040',.104);
      mark('HACA BHAVAN',.46,.572,1.986,.22);
      band(.132,.281,.021,.338,'#e1e5d9',.09);
      band(.135,.279,.104,.244,'#263f51',.102);
      band(.124,.288,.308,.442,'#1a79a0',.166);
      mark('DAIRY',.206,.377,.678,.101);
      break;
    case 'mnj':
      band(.005,.995,.353,.78,'#ae202b');
      mark('MNJ INSTITUTE OF ONCOLOGY',.5,.654,2.394,.14);
      mark('REGIONAL CANCER CENTRE',.5,.469,2.026,.107);
      for(const t of [.022,.834]){
        band(t,t+.143,.818,height,ivory);
        for(let k=0;k<8;k++)band(t,t+.143,.896+k*.179,.931+k*.179,trim,.075);
      }
      band(.336,.664,1.717,2.344,ivory);
      band(.47,.53,1.799,2.26,red,.076);
      band(.415,.585,1.945,2.107,red,.078);
      break;
  }
  yield;
  forecourt(art,key,f,y);
}

export const northAvenueBuilders=Object.fromEntries(northAvenueSites.map(site=>{
  const key=site.key.slice('banjara-roadside:na-'.length) as Key;
  return [site.key,(art:SiteArt)=>build(art,key,site.footprintHeights![0])];
})) as Record<NorthAvenueKey,(art:SiteArt)=>Generator<void>>;
