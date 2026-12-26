import { compoundWall, gardenTree } from './alwal-scenery';
import { equipment, facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import survey from './west-parade-survey.json';
import { westParadeVenues, type WestParadeVenue } from './west-parade-places';

// Street edge, pavement depth at the two corners, door centre, floors and cladding.
// The four rings facing highways use the actual carriageway on their own side.
const approaches={
  holistic:[0,.80,.80,.27,4,'#eae7e2'],
  sravani:[0,.30,.45,.23,6,'#d3dad8'],
  sah:[2,.59,.47,.48,2,'#eeeeec'],
  remedy:[0,.46,.46,.46,4,'#e6e5df'],
  ellaa:[2,1.36,1.17,.50,5,'#ede8db'],
  csr:[3,1.86,1.83,.67,5,'#c0c0bd'],
  dcb:[0,.48,.425,.685,4,'#dedbd3'],
  jsr:[2,1.15,1.47,.53,5,'#e9dfcd'],
  smr:[0,1.40,1.19,.65,5,'#e3e2df'],
  vijetha:[2,1.74,1.92,.48,3,'#dad4c6'],
} satisfies Record<WestParadeVenue,[number,number,number,number,number,string]>;

const white='#fffdf5',silver='#c6cbca',charcoal='#303841',blue='#234764';
function windows(w:Wall,y:number,top:number,levels:number,count:number,a=0,b=1,curtain=false){
  const step=(top-y)/levels,span=(b-a)/count,inset=curtain?.018:.166;
  for(let i=0;i<levels;i++){
    const low=y+step*i;
    for(let j=0;j<count;j++){
      const u=a+(j+inset)*span,v=a+(j+1-inset)*span;
      const color=curtain?['#477a90','#43758c','#548a9c','#477f90'][(i+j*3)%4]:'#405965';
      w.panel(u,v,low+step*(curtain?.027:.22),low+step*(curtain?.98:.85),color,'glass',.015);
    }
    w.ledge(a,b,low,low+(curtain?.013:.028),curtain?.019:.035,curtain?'#345062':silver);
  }
}

function approach(art:SiteArt,w:Wall,key:WestParadeVenue,y:number){
  const [edge,left,right,door,,shell]=approaches[key];
  const p=(u:number,d:number):Ring[number]=>{const [x,,z]=w.point(u,0,d);return [x,z]};
  const setback=(u:number)=>left+(right-left)*u;
  const driveway=key==='sah',hotel=key==='ellaa',mall=key==='jsr'||key==='smr';
  const width=w.length,half=Math.min(.21,.21/width),walk=half*width*2.26;
  const paving=key==='jsr'?'#ba8978':driveway?'#e2dfda':'#beb9af';
  art.grade([p(.01,.002),p(.99,.002),p(.99,setback(.99)),p(.01,setback(.01))],.068,paving);
  if(driveway){
    for(let j=1;j<10;j++)art.path([p(j/10,.013),p(j/10,setback(j/10))],.008,.074,'#a19f99');
    for(const d of [.16,.32])art.path([p(.01,d),p(.99,d)],.009,.074,'#a19f99');
  }else{
    art.path([p(door,.006),p(door,setback(door))],walk,.077,hotel?'#d1b997':'#e3d9c7');
    for(let i=0;i<3;i++){
      const d=.063+i*.066;
      art.path([p(door-half,d),p(door+half,d)],.055,.097-i*.006,silver);
      art.path([p(door-half,d+.024),p(door+half,d+.024)],.009,.099-i*.006,white);
    }
    w.panel(door-half,door+half,y,y+.303,'#19323f','glass',.069);
    for(const u of [door-half,door,door+half])w.ledge(u-.009/width,u+.009/width,y,y+.314,.08,silver);
    for(const u of [door-.021/width,door+.021/width])w.ledge(u-.005/width,u+.005/width,y+.094,y+.205,.089,white);
    art.glow(...p(door,.132),y+.27,1.03,1.93);
  }
  for(const side of [-1,1]){
    const u=side<0?.022:.978,d=setback(u),v=u-side*Math.min(.096/width,.083);
    if(!driveway&&width>1)compoundWall(art,[p(u,.048),p(u,d-.046)],mall||hotel?.184:.122,shell);
    const [x,z]=p(v,d*.62),floor=art.floor(x,z)+.069;
    const r=width<1?.048:.075;
    art.cylinder(x,z,r,.082,floor,driveway?'#525962':'#997859',8);
    art.rock(x,z,r*1.11,r*1.2,floor+.081,'#5f8246',edge+2+side,'canopy');
    if(key==='sravani'||hotel||mall||key==='vijetha'||key==='csr'){
      gardenTree(art,x,z,hotel?.96:key==='sravani'?.56:.71,13+side,key==='vijetha'?'shade':'palm');
    }
  }
  // Keep the door clear and let vehicles enter directly from the road.
  function bays(start:number,d:number,n:number,scooters=false){
    const step=(scooters?.13:.295)/width,len=scooters?.182:.376;
    for(let i=0;i<=n;i++){
      const u=start+i*step;
      art.path([p(u,d),p(u,d+len+.034)],.012,.079,white);
      if(i<n&&i!==2)art.parkVehicle(scooters?'scooter':'car',...p(u+step*.5,d+len*.55),
        Math.atan2(w.nz,w.nx),len,.072,['#e7e6e0','#526981','#a54b43','#827c70'][i%4]);
    }
  }
  switch(key){
    case 'holistic': bays(.55,.20,4);break;
    case 'ellaa':
      bays(.071,.44,5);bays(.77,.36,4);
      for(const u of [.26,.32,.38,.62,.68,.74])gardenTree(art,...p(u,.81),.76,Math.round(u*50),'palm');
      break;
    case 'smr': bays(.18,.35,5);break;
    case 'jsr': {
      bays(.113,.44,2);
      const [x,z]=p(.833,1.092),base=art.floor(x,z)+.072,angle=Math.atan2(w.nx,w.nz);
      art.box(x,z,.342,.26,.264,base,'#ecdabe',angle);
      for(let i=0;i<4;i++)art.box(x,z,.436-i*.083,.35-i*.081,.034,base+.264+i*.034,'#b66343',angle);
      art.box(...p(.833,1.227),.249,.011,.115,base+.122,blue,angle);
      break;
    }
    case 'csr':
      bays(.124,.65,2);
      for(const u of [.126,.232,.338,.44,.871]){
        const [x,z]=p(u,.246),base=art.floor(x,z)+.07;
        art.cylinder(x,z,.065,.091,base,'#985132',8);
        art.rock(x,z,.077,.112,base+.099,'#66854d',2,'canopy');
      }
      break;
    case 'sravani': bays(.54,.10,6,true);break;
    case 'remedy': bays(.683,.15,2,true);break;
    case 'dcb': bays(.132,.146,4,true);break;
    case 'vijetha':
      bays(.13,.57,4,true);bays(.66,.57,4,true);
      for(const [a,b] of [[.026,.293],[.70,.975]]){
        compoundWall(art,[p(a,1.52),p(b,1.52)],.147,'#b7ab96');
        for(let n=0;n<9;n++)art.cylinder(...p(a+(b-a)*n/8,1.52),.009,.207,y+.13,charcoal,5);
      }
      break;
  }
}

function* construct(art:SiteArt,key:WestParadeVenue,h:number){
  const [edge,,,,floors,shell]=approaches[key],shape=survey[key] as Ring;
  const f=frame(shape),faces=walls(art,shape),front=faces[edge],y=art.floor(f.x,f.z)+.072;
  const top=y+h,bottom=Math.min(y,...shape.map(([x,z])=>art.floor(x,z)))-.09;
  art.prism(shape,bottom,top-bottom,shell,'#b8b7ae');
  roofEdge(art,shape,top+.018,shell,.052);
  equipment(art,f,0,0,Math.min(.27*f.w,.58),.257,top+.008,.131);
  if(f.w>3)equipment(art,f,-f.w*.28,.09,.392,.305,top+.012,.119);
  yield;
  for(const w of faces)if(w!==front){
    if(key==='vijetha'){
      w.ledge(.01,.99,y+.44,y+.49,.055,silver);
      for(let i=1;i<7;i++)w.ledge(i/7-.008,i/7+.008,y+.015,top-.015,.047,'#c7bfb1');
    }else if(key==='sah'){
      w.ledge(.005,.995,y+.48,y+.567,.031,charcoal);
      windows(w,y+.58,top-.02,1,5,.03,.97);
    }else{
      const curtain=key==='sravani'||key==='csr'&&w===faces[0];
      windows(w,y+.027,top-.061,floors,Math.max(2,Math.round(w.length/.417)),.017,.983,curtain);
      if(curtain)for(let j=1;j<5;j++)w.ledge(j/5-.013,j/5+.013,y+.31,top,.044,charcoal);
    }
  }
  const band=(a:number,b:number,low:number,high:number,color:string,d=.057)=>front.ledge(a,b,y+low,y+high,d,color);
  const label=(text:string,u:number,v:number,width:number,height:number,color=white,d=.097)=>
    facadeMark(front,text,u,y+v,width,height,d,color);
  const glass=(a:number,b:number,low:number,high:number,rows:number,cols:number)=>
    windows(front,y+low,y+high,rows,cols,a,b,true);
  const at=(u:number,v:number,d:number)=>front.point(u,y+v,d);
  if(key!=='sah')glass(.02,.98,.01,.315,1,Math.max(3,Math.round(front.length/.34)));
  switch(key){
    case 'holistic':
      windows(front,y+.43,top-.124,3,3,.012,.354);
      windows(front,y+.43,top-.124,3,3,.648,.988);
      glass(.409,.591,.41,h-.015,6,3);
      for(const u of [.353,.592])band(u,u+.055,.415,h,charcoal,.082);
      band(.305,.695,h-.355,h+.055,white,.10);
      label('SRI SRI HOLISTIC HOSPITALS',.5,h-.15,1.18,.341,blue,.12);
      band(.051,.849,.345,.436,'#757c81',.33);
      for(const u of [.12,.422])for(const s of [-1,1])
        art.beam(at(u,0,.281),at(u+s*.046,.35,.281),.034,white);
      band(.59,.96,.226,.341,'#28606a',.075);
      label('PHARMACY',.775,.284,.825,.079);
      break;
    case 'sravani':
      glass(.008,.992,.419,h-.037,6,12);
      for(const u of [.014,.242,.49,.738,.969])band(u,u+.015,.40,h,'#354759',.049);
      band(.018,.31,h-.066,h+.419,white,.077);
      label('SRAVANI HOSPITALS',.164,h+.177,.63,.445,blue);
      band(.005,.995,.312,.432,white,.211);
      for(const u of [.045,.415,.936]){
        const [x,,z]=at(u,0,.165);
        art.cylinder(x,z,.035,.325,y,white,8);
      }
      label('24/7 EMERGENCY',.236,.374,1.02,.091,'#ba2924',.227);
      band(.56,.924,.213,.306,'#146359');
      label('PHARMACY',.741,.259,.614,.069);
      break;
    case 'sah':
      band(.005,.995,.012,.56,charcoal);
      for(const u of [.055,.536]){
        front.panel(u,u+.402,y+.008,y+.39,'#151c22','solid',.062);
        for(let j=0;j<4;j++)band(u,u+.402,.39+j*.028,.414+j*.028,'#72787c',.072);
        for(const t of [u+.048,u+.348])band(t,t+.014,.012,.22,'#d85d22',.068);
        const [x,,z]=at(u+.198,0,.16);
        art.glow(x,z,y+.342,.82,1.3);
      }
      band(.018,.982,.55,.85,white,.079);
      band(.738,.98,.561,.84,'#e67d28',.091);
      label('BRIDGESTONE',.377,.703,1.325,.168,charcoal,.104);
      label('SELECT',.86,.701,.416,.091,white,.108);
      label('S A H WHEELS',.51,.521,.756,.062);
      for(const u of [.005,.97])band(u,u+.024,.012,h,charcoal,.089);
      break;
    case 'remedy': {
      glass(.059,.941,.492,h-.035,5,10);
      for(const a of [.135,.688]){
        for(const u of [a,a+.128])band(u,u+.04,.49,1.343,charcoal,.066);
        band(a,a+.168,1.341,1.384,charcoal,.079);
      }
      for(const u of [.347,.632])band(u,u+.026,.497,h,shell,.059);
      band(.02,.98,.309,.35,white,.184);
      band(.147,.853,.35,.522,'#264680',.092);
      label('REMEDY HOSPITALS',.5,.437,1.07,.118,white,.105);
      const side=faces[3];
      side.panel(.035,.365,y,y+.327,'#263d47','glass',.047);
      side.ledge(.024,.387,y+.327,y+.459,.254,white);
      facadeMark(side,'EMERGENCY',.205,y+.394,.613,.088,.263,'#be3527');
      const p=(u:number,d:number):Ring[number]=>{const [x,,z]=side.point(u,0,d);return [x,z]};
      art.grade([p(.01,0),p(.99,0),p(.99,.88),p(.01,.88)],.071,'#b7b2a9');
      art.path([p(.205,.015),p(.205,.88)],.47,.08,'#ddd7bf');
      for(let j=0;j<5;j++)art.parkVehicle('scooter',...p(.442+.075*j,.199),Math.atan2(side.nz,side.nx),.18,.078,j%2?blue:charcoal);
      gardenTree(art,...p(.81,.49),1.02,29,'shade');
      break;
    }
    case 'ellaa':
      for(const [a,b] of [[.006,.401],[.599,.994]]){
        windows(front,y+.306,top-.059,4,8,a,b);
        for(let i=0;i<4;i++){
          const base=.30+i*.414;
          band(a,b,base,base+.055,white,.104);
          front.panel(a,b,y+base+.054,y+base+.15,'#a6b2b3','glass',.099);
        }
      }
      glass(.407,.593,.024,h-.061,5,7);
      for(const u of [.401,.571])band(u,u+.028,.021,h,shell,.141);
      band(.38,.62,.71,.881,'#d2c9b6',.54);
      for(const u of [.399,.601])art.beam(at(u,.002,.452),at(u,.747,.452),.077,white);
      band(.461,.539,h-.268,h+.271,'#2f503b');
      label('ELLAA HOTEL',.5,h+.002,.584,.49);
      for(const u of [.442,.558])front.panel(u-.032,u+.032,y+.02,y+.658,'#c6965d','window-light',.038);
      break;
    case 'csr':
      glass(.02,.98,.54,h-.078,4,8);
      for(let j=0;j<8;j++){
        const a=.024+j*.12;
        band(a,a+.033,.556,h-.072,['#a34c42','#658055','#4e7491','#deaa45'][j%4]);
      }
      band(.012,.988,.317,.553,'#b4babb',.126);
      for(let i=0;i<3;i++)front.panel(.014,.985,y+.336+i*.092,y+.348+i*.092,'#9da2a2','metal',.129);
      label('Audi Hyderabad',.299,.438,1.043,.103,'#842e28',.145);
      label('e-tron',.68,.438,.372,.088,charcoal,.145);
      label('AUDI',.869,.445,.435,.211,charcoal,.145);
      band(.08,.68,1.203,1.594,white,.083);
      label('ZAGGLE',.375,1.397,1.05,.333,'#a62130');
      band(.241,.899,h-.071,h+.127,charcoal);
      label('CSR ESTATE',.57,h+.023,1.153,.131);
      break;
    case 'dcb':
      windows(front,y+.5,top-.023,3,6,.03,.97);
      for(const u of [.019,.251,.474,.866,.961])band(u,u+.024,.462,h,'#e0d1ae',.071);
      for(const j of [0,1,2])band(.012,.988,.516+j*.386,.546+j*.386,'#bcab8f',.082);
      band(.011,.365,.302,.484,'#aa3431',.131);
      label('IndusInd Bank',.188,.395,.693,.095,white,.147);
      band(.367,.987,.302,.484,'#193862',.134);
      band(.367,.987,.298,.316,'#e6bc55',.137);
      label('DCB BANK',.789,.397,.623,.142,white,.15);
      label('డీసీబీ బ్యాంక్',.52,.395,.532,.093,white,.15);
      band(.521,.947,.772,.889,white,.094);
      label('SAI ANURAG HOSPITAL',.734,.829,.84,.086,'#8e2a40',.101);
      for(const u of [.573,.794])art.beam(at(u,.17,.078),at(u,.091,.364),.011,silver);
      break;
    case 'jsr':
      windows(front,y+.942,top-.177,2,8,.021,.979);
      for(let i=0;i<5;i++)band(.23+i*.128,.259+i*.128,.971,h,shell,.09);
      glass(.095,.905,.681,.957,1,8);
      band(.057,.943,.941,1.021,'#766f64',.158);
      band(.036,.964,.307,.68,'#206744',.164);
      label('VIJETHA SUPERMARKETS',.122,.492,.338,.329,white,.181);
      label('VIJETHA',.395,.491,.926,.171,white,.181);
      label('విజేత',.773,.491,.73,.17,white,.181);
      band(.062,.938,.688,.879,'#74402a',.12);
      label('KRISHNA GODAVARI FLAVOURS',.50,.783,2.05,.112,white,.142);
      band(.201,.799,h-.052,h+.178,'#414140',.073);
      label('JSR MALL',.5,h+.062,1.343,.179);
      break;
    case 'smr':
      glass(.017,.982,.36,h-.105,5,15);
      for(const [a,b,low,high] of [[.02,.55,.425,1.139],[.835,.991,.42,1.261],[.009,.981,h-.27,h+.045]]){
        band(a,b,low,high,'#7d5137');
        const n=Math.round((b-a)*54);
        for(let j=0;j<n;j++)band(a+j*(b-a)/n,a+(j+.43)*(b-a)/n,low,high,'#a67a59',.089);
      }
      band(.016,.983,1.243,1.394,white,.114);
      band(.559,.795,.074,1.109,white,.043);
      glass(.609,.748,.074,.67,1,2);
      band(.471,.878,.342,.402,charcoal,.325);
      band(.025,.378,.063,.456,'#343633',.105);
      label('SMR VINAY',.202,.394,.738,.085,'#83bdde',.117);
      label('METRO',.202,.264,.849,.148,'#ff5a49',.117);
      label('MALL',.202,.131,.492,.081,'#83bdde',.117);
      band(.06,.257,.704,1.09,'#e8bc38',.113);
      band(.06,.257,.704,.826,'#153351',.118);
      label('INOX',.158,.768,.493,.09,white,.126);
      label('100',.158,.957,.66,.193,charcoal,.126);
      label('SMR HOLDINGS',.677,.906,.985,.344,blue);
      break;
    case 'vijetha':
      for(let j=0;j<18;j++){
        const t=(j+.5)/18,rise=.986+.227*Math.sqrt(1-(2*t-1)**2);
        front.panel(.081+j*.0465,.126+j*.0465,y+.47,y+rise,'#42616d','glass',.041);
      }
      band(.083,.918,.771,.812,blue,.05);
      for(const side of [-1,1])art.beam(at(.5,.478,.092),at(.5+side*.116,1.143,.092),.104,'#d55a2b',.04);
      band(.051,.949,.302,.469,shell,.198);
      label('VIJETHA 70MM',.493,.383,.945,.101,'#ba4a29',.212);
      label('విజేత',.221,1.46,.502,.144,'#942a21');
      for(let j=1;j<=5;j++)band(j/6-.002,j/6+.002,1.223,h,'#b3afa5',.023);
      break;
  }
  yield;
  approach(art,front,key,y);
}

export const westParadeBuilders=Object.fromEntries(westParadeVenues.map(site=>{
  const key=site.key.slice('jubilee-venue:'.length) as WestParadeVenue;
  return [site.key,(art:SiteArt)=>construct(art,key,site.footprintHeights![0])];
}));
