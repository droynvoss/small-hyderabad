import { equipment, facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { yard, type Yard } from './heritage-district-kit';
import { parkingSpaces } from './landmark-parking';
import { frame, middle, type Ring, type SiteArt } from './site-model-kit';
import { eastParade, type EastParadeKey } from './east-parade-places';
import survey from './east-parade-footprints.json';

const white='#fbf9ef',navy='#112e56',red='#c72b38',slate='#41464d',sky='#37799a',silver='#b6bfbe',glass='#284857';
// Clockwise survey edge, usable forecourt depth, cladding and storeys.
// Leave the shared side lane between Pai and Select clear of their displays.
const buildings={
  reliance:[0,.87,'#bdc3c6',5], federal:[0,1.15,'#cbc4ae',5],
  igloos:[0,.18,'#c93934',4], select:[1,.94,'#d9d7d0',4],
  pai:[1,1.52,'#dadada',3], vishal:[2,1.24,'#e6e2ce',4],
  sohail:[3,.49,'#e8ae86',3], fernandez:[0,1.07,white,5],
  aditya:[2,.51,'#ebb997',5], nkm:[1,.32,'#dfd6ba',5],
} as const;

function elevation(key:EastParadeKey,f:Wall,y:number,h:number){
  const strip=(a:number,b:number,l:number,t:number,c:string,d=.046)=>f.ledge(a,b,y+l,y+t,d,c);
  const mark=(s:string,x:number,z:number,w:number,v:number,c=white)=>
    facadeMark(f,s,x,y+z,w*f.length,v,.093,c);
  const panes=(a:number,b:number,low:number,high:number,n:number,m:number,c=glass)=>{
    const dx=(b-a)/n,dy=(high-low)/m;
    strip(a,b,low,high,slate,.023);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const u=a+i*dx,v=low+j*dy;
      f.panel(u+.003,u+dx-.003,y+v+.007,y+v+dy-.007,(i+j)%5===3?'#507589':c,'glass',.033);
      f.panel(u+.003,u+dx-.003,y+v+dy*.83,y+v+dy-.008,'#7497a3','glass',.036);
    }
  };
  const entrance=(a:number,b:number,n:number)=>{
    panes(a,b,.083,.441,n,1);
    for(let i=0;i<=n;i++){
      const t=a+(b-a)*i/n;
      strip(t-.004,t+.004,.082,.445,silver,.049);
    }
    for(const s of [-1,1]){
      const t=(a+b)/2+s*.014;
      strip(t-.004,t+.004,.17,.28,white,.057);
    }
    f.panel(a,b,y+.387,y+.401,'#ffdc9e','lamp',.053);
    strip(a-.009,b+.009,.422,.452,white,.103);
  };
  if(key==='sohail'){
    // The dining room occupies the southern end of a longer row of shops.
    strip(.001,.999,.46,h,'#e4bdae',.022);
    for(let j=0;j<5;j++){
      const a=j/5;
      if(j<2)entrance(a+.009,a+.191,6);
      else{
        strip(a+.012,a+.188,.062,.465,'#b7955c');
        for(let k=0;k<8;k++)strip(a+.012,a+.188,.086+k*.046,.092+k*.046,'#806342',.053);
        panes(a+.017,a+.183,.53,1.264,6,2);
        strip(a+.009,a+.191,.845,.944,'#ebc6b7',.05);
      }
      strip(a+.001,a+.013,.072,h,'#b88270',.067);
    }
    strip(.005,.219,.476,1.349,'#56392a',.07);
    for(let j=0;j<12;j++)strip(.008+j*.017,.011+j*.017,.917,1.33,'#9c7e62',.08);
    mark('HOTEL SOHAIL',.111,.776,.19,.161,'#ffe7ae');
    strip(.219,.384,.453,.683,'#64412f',.061);
    mark('Waves',.299,.587,.123,.135);
    mark('A/C DINING HALL',.299,.49,.142,.061);
    panes(.228,.38,.71,1.235,6,2);
    return;
  }
  if(key==='federal'){
    entrance(.04,.63,4);
    panes(.67,.977,.102,.427,2,1);
    for(let j=0;j<6;j++)strip(.046+j*.025,.054+j*.025,.107,.402,silver,.068);
    strip(.673,.975,.308,.439,navy,.07);
    mark('ATM',.825,.372,.194,.091);
    strip(.003,.997,.456,.714,'#004cbe');
    strip(.006,.994,.452,.483,'#ffae2e',.061);
    strip(.012,.988,.508,.695,white,.065);
    mark('FEDERAL BANK',.5,.6,.928,.169,navy);
    for(const a of [.054,.551]){
      for(let i=0;i<3;i++){
        const low=.791+i*.34;
        panes(a+.068,a+.322,low,low+.221,2,1);
        strip(a+.052,a+.339,low-.014,low+.007,white,.068);
      }
    }
    return;
  }
  if(key==='igloos'){
    strip(.016,.984,.06,.467,'#202932');
    entrance(.357,.643,2);
    for(const t of [.062,.306,.67,.914])strip(t,t+.027,.066,.47,silver,.095);
    panes(.145,.858,.481,h-.288,7,4,sky);
    for(const t of [.021,.862])strip(t,t+.117,.469,h,red,.08);
    strip(.121,.879,h-.29,h-.036,red,.068);
    mark('HOTEL IGLOOS',.5,h-.163,.687,.182);
    return;
  }
  entrance(.043,.957,6);
  if(key==='reliance'){
    strip(.001,.999,.451,.818,red);
    strip(.116,.884,.482,.788,white,.066);
    mark('RELIANCE DIGITAL',.5,.632,.723,.279,red);
    strip(.005,.995,.835,1.126,navy);
    mark('JEWELLERS',.5,.987,.492,.153,'#ffde9a');
    panes(.018,.982,1.138,h-.079,9,3,'#5b737f');
    for(let j=0;j<4;j++)strip(.062+j*.289,.074+j*.289,1.112,h-.037,silver,.064);
  }else if(key==='select'){
    strip(.001,.999,.447,.879,'#00439a');
    mark('BAJAJ',.284,.654,.504,.371);
    mark('SELECT',.761,.648,.381,.106);
    panes(.014,.986,.884,h-.209,7,5,'#245e8c');
    const gold='#c59655';
    f.art.surface([f.point(.462,y+.889,.068),f.point(.732,y+h-.013,.068),
      f.point(.997,y+h-.013,.068),f.point(.997,y+.889,.068)],gold,'metal');
    for(let i=0;i<3;i++){
      const t=.462+i*.042;
      f.art.beam(f.point(t,y+.889,.078),f.point(t+.27,y+h-.013,.078),.014,'#efd097');
    }
    for(const [r,z,c] of [[.154,.077,white],[.134,.084,'#1c4d7b']] as const){
      const circle=Array.from({length:24},(_,j)=>{
        const a=j*Math.PI/12;
        return f.point(.851+Math.cos(a)*r/f.length,y+h-.274+Math.sin(a)*r,z);
      });
      f.art.surface(circle,c);
    }
    strip(.017,.718,h-.224,h-.013,'#513a2f',.087);
    mark('ARABIAN MANDI',.369,h-.118,.636,.123,'#f3cd84');
    strip(.037,.413,h-.477,h-.271,'#272728',.067);
    mark('OYO',.224,h-.377,.311,.143,'#ff453b');
  }else if(key==='pai'){
    strip(.009,.991,.446,1.005,'#ed4d21');
    mark('PAI INTERNATIONAL',.5,.765,.445,.408);
    for(const a of [.042,.737]){
      strip(a,a+.219,.622,.966,white,.054);
      for(let i=0;i<3;i++)strip(a+.016+.065*i,a+.065+.065*i,.693,.867,['#73888e',sky,silver][i],.063);
    }
    mark('Electronics  |  Appliances',.5,.505,.811,.071);
    panes(.031,.969,1.029,h-.043,6,1);
    strip(.166,.834,1.05,1.214,slate,.067);
    mark('INDO INFRA',.5,1.133,.546,.074);
  }else if(key==='vishal'){
    strip(.004,.996,.454,.661,'#144899');
    strip(.198,.802,.477,.646,white,.054);
    mark('VISHAL MEGA MART',.5,.561,.594,.16,navy);
    mark('విశాల్',.891,.503,.133,.044);
    strip(.001,.999,.662,h-.015,'#333a41');
    for(const v of [.72,1.045])strip(.087,.913,v,v+.218,'#c3c5c4',.053);
    for(let j=0;j<8;j++)strip(.088+j*.116,.093+j*.116,.72,1.272,slate,.057);
    strip(.15,.857,1.087,1.224,'#252629',.066);
    mark('STAR FITNESS STUDIO',.504,1.167,.548,.051);
    strip(.317,.689,1.11,1.123,'#d39336',.074);
    strip(.239,.787,h+.021,h+.129,white,.069);
    mark('SFS GYM',.513,h+.075,.436,.068,red);
    for(let j=0;j<4;j++)strip(.337,.676,.052,.067+.006*j,silver,.209-j*.032);
  }else if(key==='fernandez'){
    panes(.109,.891,.47,h-.383,7,5,sky);
    for(const t of [.001,.896])strip(t,t+.103,.421,h,white,.098);
    strip(.041,.959,h-.39,h-.065,white,.065);
    mark('FERNANDEZ',.5,h-.231,.874,.226,slate);
    strip(.205,.81,.492,.661,navy,.057);
    mark('HYDERGUDA',.505,.577,.515,.104);
  }else if(key==='aditya'){
    strip(.008,.992,.45,.655,red);
    mark('ADITYA HOSPITAL',.5,.553,.904,.127);
    panes(.019,.981,.668,h-.066,7,4,sky);
    for(const t of [.315,.548]){
      strip(t,t+.133,.655,h,'#bd8055',.059);
      strip(t+.023,t+.11,.66,h,white,.072);
    }
    for(let j=0;j<13;j++)strip(.059+j*.068,.127+j*.068,.405,.445,j%2?white:'#a25042',.283);
    strip(.162,.839,1.474,1.774,white,.085);
    mark('ADITYA HOSPITALS',.5,1.627,.632,.235,navy);
    strip(.816,.979,.107,.382,'#24815d',.086);
    for(let j=0;j<6;j++)strip(.839,.954,.145+j*.035,.154+j*.035,white,.093);
  }else{
    strip(.011,.989,.457,.761,'#433331');
    mark('NKM’S GRAND',.5,.607,.81,.202,'#ffd889');
    for(let j=0;j<3;j++){
      const t=.031+j*.322;
      panes(t,t+.291,.818,h-.113,2,4,'#526372');
      strip(t-.012,t+.009,.795,h,white,.069);
    }
    for(let j=1;j<=3;j++)strip(.014,.986,.796+j*.284,.826+j*.284,'#c69661',.098);
    // Scaffolding and protective green mesh on the eastern bay.
    for(let j=0;j<10;j++)strip(.021,.347,.818+j*.115,.914+j*.115,j%2?'#357353':'#539467',.106);
    for(const t of [.029,.329])strip(t,t+.01,.759,h,'#947651',.115);
    for(let j=0;j<5;j++)strip(.017,.364,.797+j*.242,.811+j*.242,'#b5976d',.117);
  }
}

function forecourt(art:SiteArt,key:EastParadeKey,q:Yard,w:number,d:number,y:number){
  const side=w*.47;
  const planter=(u:number,v:number,h:number)=>{
    q.box(u,v,.121,.128,.083,y+.053,'#ab7052');
    q.box(u,v,.143,.141,.021,y+.128,'#dec395');
    art.tree(...q.at(u,v),h,h>.42?'#396a45':'#689040');
  };
  const scooter=(u:number,v:number)=>art.parkVehicle('scooter',...q.at(u,v),q.turn+1.29,.172,.067);
  const bays=(a:number,b:number,v:number,n:number)=>{
    parkingSpaces(art,q.at(a,v),q.at(b,v),n,-1,.064);
    art.parkVehicle('car',...q.at(a+(b-a)*.5/n,v-.217),q.turn+Math.PI/2,.369,.07,'#52677a');
  };
  art.grade(q.rectangle(0,d/2,w*.98,d),.053,key==='select'?'#aba79c':'#c5bca9');
  for(const s of [-1,1]){
    const x=side*s;
    q.box(x,d*.5,.035,d,.045,y+.046,silver);
    if(d>.81){
      q.box(x,d*.5,.026,d,.08,y+.089,'#dcccb8');
      q.box(x,d*.5,.018,d,.014,y+.233,slate);
      for(let j=0;j<=6;j++)q.box(x,.032+(d-.064)*j/6,.028,.026,.092,y+.152,slate);
    }
  }
  art.glow(...q.at(0,.13),y+.371,.5,1.43);
  if(key==='sohail'){
    for(let j=-2;j<=2;j++){
      const x=j*w/5;
      for(const s of [-1,1]){
        planter(x+s*.518,.136,.243);
        for(let k=0;k<3;k++)scooter(x+s*(.274+k*.114),.334);
      }
      q.box(x,.089,.44,.175,.038,y+.051,white);
    }
    poleLight(art,...q.at(-.68,.385),.576);
    return;
  }
  if(key==='fernandez'){
    // The small second footprint is the roof over the arrival lane.
    const canopy:Ring=[[191.2,78.32],[191.38,77.99],[190.74,77.64],[190.56,77.97]];
    art.prism(canopy,y+.42,.05,white,silver);
    for(const p of [canopy[0],canopy[3]])art.cylinder(...p,.019,.38,y+.056,slate,8);
    for(let i=0;i<4;i++){
      const p=q.at(-.24,.32+i*.194);
      art.cylinder(...p,.032,.079,y+.056,'#e76124',8,.01);
      art.cylinder(...p,.024,.013,y+.093,white,8,.019);
    }
    planter(-.719,.158,.383);
    bays(-.774,-.477,.891,1);
    return;
  }
  q.box(0,.064,Math.min(.54,w*.42),.113,.044,y+.048,'#f1e8d9');
  if(key==='igloos'){
    for(const s of [-1,1])planter(s*.7,.107,.176);
    return;
  }
  planter(-side+.095,.141,key==='reliance'?.698:.263);
  if(key==='reliance'){
    for(let j=0;j<=3;j++)q.box(side,.093+.222*j,.073,.074,.271,y+.048,'#888983');
    bays(.287,.883,.749,2);
    scooter(-.439,.318);
    scooter(-.596,.322);
  }else if(key==='select'){
    for(let j=0;j<8;j++)for(let i=0;i<4;i++){
      if((i+j)%2===0)art.grade(q.rectangle((j-3.5)*.16,.137+i*.178,.158,.174),.059,'#d6d8d9');
    }
    for(const s of [-1,1])for(let i=0;i<3;i++)scooter(s*(.291+i*.119),.47);
  }else if(key==='vishal'||key==='federal'||key==='pai'){
    const v=d-.153;
    bays(-side+.055,-.164,v,1);
    for(let j=0;j<2;j++)scooter(.24+j*.127,v-.134);
    if(key==='pai')poleLight(art,...q.at(side-.114,d-.118),.637);
  }else{
    planter(side-.097,.137,.241);
    if(key==='aditya')scooter(.326,.335);
  }
}

export function* eastParadeFront(art:SiteArt,key:EastParadeKey){
  const [edge,depth,tint,levels]=buildings[key];
  const ring=survey[key] as Ring;
  const front=ring[edge],end=ring[(edge+1)%ring.length];
  const q=yard(art,(front[0]+end[0])/2,(front[1]+end[1])/2,Math.atan2(end[1]-front[1],end[0]-front[0]));
  const h=eastParade[key].footprintHeights[0],y=art.floor(...middle(ring));
  const base=Math.min(y,...ring.map(p=>art.floor(...p)))-.07;
  art.prism(ring,base,h+y-base,tint,'#c6beb0');
  roofEdge(art,ring,y+h+.022,tint,.042);
  const roof=frame(ring);
  equipment(art,roof,roof.w*.154,0,.416,.19,y+h,.11);
  if(roof.w>2.15){
    const p=roof.at(-roof.w*.241,.026);
    art.cylinder(...p,.135,.143,y+h,'#6c7c81',12);
    art.cylinder(...p,.142,.022,y+h+.143,slate,12);
  }
  const faces=walls(art,ring);
  for(const [i,s] of faces.entries()){
    if(i===edge)continue;
    const n=Math.max(2,Math.floor(s.length/.426));
    for(let k=0;k<levels;k++){
      const v=y+(k+.356)*h/levels;
      for(let j=0;j<n;j++){
        const a=(j+.168)/n,b=(j+.829)/n;
        s.panel(a,b,v,v+.147,(j+k)%6===0?'#ad9981':glass,'glass');
        s.panel(a,b,v+.135,v+.151,silver,'metal',.019);
      }
      s.ledge(.005,.995,v+.162,v+.178,.021,silver);
    }
    if((key==='select'&&i===0)||(key==='pai'&&i===2)||(key==='reliance'&&i===3)){
      const brand=key==='select'?'BAJAJ':key==='pai'?'PAI INTERNATIONAL':'RELIANCE DIGITAL';
      const c=key==='select'?'#00439a':key==='pai'?'#ea502a':white;
      s.ledge(.005,.995,y+.461,y+.813,.056,c);
      facadeMark(s,brand,.5,y+.636,Math.min(s.length*.722,1.42),.317,.077,key==='reliance'?red:white);
    }
  }
  yield;
  elevation(key,faces[edge],y,h);
  yield;
  forecourt(art,key,q,faces[edge].length,depth,y);
}
