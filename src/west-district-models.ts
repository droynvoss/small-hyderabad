import { skodaShowroom } from './pps-skoda-showroom';
import { districtGrounds } from './district-grounds';
import margins from './west-district-grounds.json';
import { gardenTree, shrub } from './alwal-scenery';
import { equipment, facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { westDistrictSites } from './west-district-places';
import survey from './west-district-survey.json';

type Key=keyof typeof survey;
const white='#faf5e7',ink='#203349',steel='#b5bdba';
const westOffices=new Set<Key>(['pioneer','gutenberg','newmark','dsr','swan']);
const colleges=new Set<Key>(['griet','grcp','pharmacy','shadan','bvrit','fddi','chait','aradhana','nsr','hdfc','nara2','nri','cgg','svk','vjim','police']);

// Edge facing the street, floors, forecourt depth and extent and finishes.
// The narrow frontages are recessed within their source plots for pavement clearance.
const elevations={
  pioneer:[1,6,0.69,0.036,0.964,'#ad735b','#843f33'],
  gutenberg:[0,8,0.94,0.036,0.964,'#efdec7','#ccb393'],
  dsr:[2,5,0.88,0.036,0.964,'#deddd4','#645e56'],
  newmark:[3,6,0.87,0.036,0.964,'#d6ba9b','#906c58'],
  vcon:[2,1,0.78,0.036,0.964,'#e9dcc2','#b58f5e'],
  swan:[0,4,0.46,0.036,0.964,'#eae9df','#548487'],
  asian:[1,2,0.778,0.056,0.943,'#e8e2d6','#487a9a'],
  wharf:[6,2,0.524,0.05,0.95,'#d97538','#ece2cb'],
  grill:[3,1,1.151,0.039,0.96,'#dfd6bc','#896946'],
  genpact:[0,14,0.582,0.071,0.917,'#e6e1d8','#aca9a0'],
  police:[4,4,0.528,0.034,0.965,'#e7e1d9','#b78049'],
  svk:[6,4,0.725,0.145,0.753,'#e6d5ba','#bba689'],
  vjim:[27,4,0.619,0.012,0.988,'#bea68f','#6b4934'],
  chaitanya:[1,2,0.36,0.075,0.925,'#e5cfaf','#b85a38'],
  spring:[3,4,0.647,0.05,0.95,'#dfe3e2','#355578'],
  vishal:[0,5,0.96,0.032,0.968,'#efede7','#9e9289'],
  bajaj:[1,3,1.423,0.044,0.956,'#d9e2dc','#476585'],
  nri:[3,5,1.41,0.042,0.958,'#e4dbc8','#4e80a6'],
  cgg:[0,2,0.41,0.038,0.962,'#efeadb','#a57152'],
  med:[3,4,0.554,0.035,0.965,'#eeeae4','#be4a50'],
  hdfc:[3,3,0.756,0.03,0.716,'#e5ded1','#214782'],
  vij:[3,1,1.19,0.025,0.975,'#efecd9','#21704c'],
  nara2:[3,4,0.64,0.055,0.945,'#e6e4d0','#305e97'],
  nsr:[2,3,0.38,0.032,0.968,'#dedfdb','#38438b'],
  canteen:[2,1,1.48,0.02,0.98,'#d5c29b','#934939'],
  chait:[2,5,1.11,0.02,0.98,'#eddeb1','#375387'],
  aradhana:[1,3,0.45,0.03,0.97,'#f6f3e8','#df9e2f'],
  shub:[6,4,0.51,0.053,0.947,'#f1f1e4','#226973'],
  honda:[2,1,0.823,0.06,0.94,'#cdced2','#c22431'],
  ratna:[2,1,1.16,0.03,0.97,'#e7decf','#22458d'],
  kode:[3,1,0.44,0.02,0.98,'#e6dfca','#ab503b'],
  sleep:[2,4,0.44,0.02,0.98,'#dadfdf','#d5d4d0'],
  pulla:[2,3,2.12,0.03,0.97,'#f7e6b7','#f2bf37'],
  nara:[2,5,0.32,0.04,0.96,'#f2e8d4','#1f609f'],
  griet:[10,4,1.69,0.16,0.94,'#eddfbe','#b07350'],
  grcp:[9,4,1.56,0.01,0.96,'#edc8a7','#bd6f58'],
  bomma:[0,2,0.945,0.03,0.97,'#ecc294','#e78c3c'],
  bvrit:[4,4,0.59,0.04,0.96,'#f4eddb','#679458'],
  paaka:[3,1,1.4,0.025,0.975,'#b77b4b','#6e4931'],
  monginis:[3,2,0.35,0.04,0.96,'#f5ebe3','#db0877'],
  trishul:[0,5,0.52,0.03,0.92,'#d9d5cd','#695348'],
  ramraj:[2,6,0.334,0.04,0.96,'#d8d4ca','#c8bca8'],
  pru:[2,3,0.36,0.04,0.96,'#fff6dc','#99534a'],
  pharmacy:[3,3,1.05,0.035,0.965,'#f4efe0','#718e7c'],
  shadan:[3,4,0.82,0.032,0.968,'#f7f2e6','#44927d'],
  lush:[2,2,0.46,0.04,0.96,'#f3e9da','#527553'],
  fddi:[0,3,0.9,0.022,0.978,'#e7dec8','#315884'],
} satisfies Record<Exclude<Key,'skoda'>,[number,number,number,number,number,string,string]>;

function gardenCourt(f:Wall,key:Exclude<Key,'skoda'>,y:number){
  const {art,length:L}=f;
  const [,,depth,a,b,paint,trim]=elevations[key];
  const school=colleges.has(key),lane=Math.min(.31,(b-a)*L*.29);
  const pt=(t:number,d:number):Ring[number]=>{
    const [x,,z]=f.point(t,0,d);return [x,z];
  };
  const bed=(l:number,r:number,lo:number,hi:number,c:string,h=.069)=>
    art.grade([pt(l,lo),pt(r,lo),pt(r,hi),pt(l,hi)],h,c);
  bed(a,b,0,depth,key==='paaka'?'#d0b187':school?'#a9aa9e':'#cebfad',.058);
  const apron=key==='grcp'?[pt(.5,.04),pt(.5,1.07),[-1025.88,-1285.71],[-1025.98,-1287.28],[-1025.81,-1287.99],[-1025.65,-1288.22]] as Ring:
    [pt(.5,.015),pt(.5,depth)] as Ring;
  if(key==='newmark'){
    bed(.725,.909,.098,depth,'#817d72',.07);
    for(const t of [.728,.907])art.path([pt(t,.12),pt(t,depth)],.016,.083,white);
    for(let i=0;i<5;i++)art.path([pt(.741,.132+i*.047),pt(.899,.132+i*.047)],.018,.08,ink);
  }
  if(key==='pioneer')apron.push([-881.217,-346.892]);
  if(key==='gutenberg')apron.push([-1299.981,-634.833]);
  if(key==='dsr')apron.push([-860.037,-447.532]);
  if(key==='newmark')apron.push([-891.372,-465.864]);
  if(key==='vcon')apron.push([-852.298,-559.067]);
  if(key==='swan')apron.push([-767.798,-497.136]);
  if(key==='shadan')apron.push([-951.04,570.27]);
  if(key==='griet')apron.push([-1032.31,-1284.09]);
  if(key==='grill')apron.push([-1402.49,-108.475],[-1402.453,-109.11],[-1401.046,-110.45]);
  if(key==='svk')apron.push([-1112.49,-347.795]);
  if(key==='asian')apron.push([-1624.798,-1087.833]);
  if(key==='vjim')apron.push([-838.083,-1514.82]);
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
    if((school&&key!=='grcp')||(westOffices.has(key)&&!(key==='newmark'&&dir>0))||key==='vcon'||key==='paaka'||key==='bomma')border.push(pt(post,depth-.035));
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
    if(key==='dsr'){
      art.parkVehicle('scooter',...pt(.5+dir*.421/L,.412),Math.atan2(f.nz,f.nx),.177,.073,dir<0?'#53646b':'#e5e3d7');
    }
    if((school||westOffices.has(key)||key==='vcon')&&key!=='svk'&&reach>1.05){
      if(key==='newmark'&&dir>0)continue;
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
  if(key==='genpact')for(const t of [.123,.217,.781,.877]){
    bed(t-.024,t+.024,.133,.43,'#569152');
    gardenTree(art,...pt(t,.277),.77,Math.round(t*125),'palm');
    for(const dir of [-1,1])shrub(art,...pt(t+dir*.014,.29),.119,23);
  }
  if(key==='police')for(const t of [.086,.914]){
    gardenTree(art,...pt(t,.278),.69,Math.round(t*139),'palm');
  }
  if(key==='bomma'||key==='bvrit'){
    const h=key==='bvrit'?.51:.42;
    for(const t of [.5-lane/L,.5+lane/L]){
      const [x,z]=pt(t,depth-.035);
      art.box(x,z,.084,.087,h,y,paint);
    }
    const row=walls(art,[pt(.5-.48/L,depth-.078),pt(.5+.48/L,depth-.078),pt(.5+.48/L,depth-.006),pt(.5-.48/L,depth-.006)])[2];
    row.ledge(0,1,y+h-.035,y+h+.136,.038,key==='bvrit'?white:'#ffd452');
    if(key==='bvrit'){
      facadeMark(row,'BVRIT',.5,y+h+.049,.83,.132,.049,ink);
    }else{
      facadeMark(row,'BOMMARILLU',.5,y+h+.081,.71,.073,.049,'#9e261e');
      facadeMark(row,'RESTAURANT & FUNCTION HALL A/C',.5,y+h+.007,.903,.044,.049,'#243046');
    }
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

// The verandah faces the lane and is open above a balustrade under clay tiles.
function wharfBalcony(f:Wall,y:number){
  const {art}=f;
  const low=y+.475,post='#f2e8ce',tile='#b44f32';
  f.ledge(.015,.985,low-.058,low,.291,post);
  for(const t of [.04,.27,.5,.73,.96]){
    art.beam(f.point(t,low,.263),f.point(t,low+.43,.263),.038,post);
    if(t!==.5){
      const [x,,z]=f.point(t,y,.104);
      art.cylinder(x,z,.036,.084,y+.274,'#ffe7a2',6,.023,'lamp');
    }
  }
  art.beam(f.point(.04,low+.124,.263),f.point(.96,low+.124,.263),.022,post);
  for(let i=0;i<32;i++){
    const t=.04+.92*(i+.5)/32;
    art.beam(f.point(t,low,.263),f.point(t,low+.125,.263),.013,post);
  }
  const eave=(t:number)=>f.point(t,low+.376,.349);
  const ridge=(t:number)=>f.point(t,low+.571,-.273);
  art.surface([eave(0),eave(1),ridge(1),ridge(0)],tile);
  for(let i=0;i<=31;i++)art.beam(eave(i/31),ridge(i/31),.019,'#df8655');
  art.beam(eave(0),eave(1),.036,post);
}

function grillPavilions(f:Wall,y:number){
  const {art}=f,turn=Math.atan2(f.nx,f.nz);
  for(const t of [.205,.795]){
    const a=.119,depth=.628;
    const [x,,z]=f.point(t,y,depth);
    art.box(x,z,.429,.526,.035,y-.023,'#adaa9b',turn);
    art.box(x,z,.151,.15,.096,y+.012,'#816044',turn);
    for(const side of [-1,1]){
      const [u,,v]=f.point(t,y,depth+.152*side);
      art.box(u,v,.128,.082,.075,y+.012,side>0?'#d86e3d':'#282d31',turn);
    }
    const corners=([[-1,-1],[1,-1],[1,1],[-1,1]]).map(([i,j])=>f.point(t+i*a,y+.363,depth+j*.231));
    for(const [i,p] of corners.entries()){
      art.beam([p[0],y,p[2]],p,.014,ink);
      const next=corners[(i+1)%4];
      art.surface([p,next,[x,y+.515,z]],i%2?'#b88b4a':'#d4a75f');
      art.beam(p,next,.018,'#754626');
    }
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

// Street View, Apr–Oct 2026. Units along a wall are fractions of its length.
// Keep signs on the tenant's actual band, independent of the floors above.
function shopFront(f:Wall,key:Key,y:number,top:number){
  const {art,length:L}=f,h=top-y;
  const band=(a:number,b:number,lo:number,hi:number,c:string,d=.064)=>f.ledge(a,b,y+lo,y+hi,d,c);
  const sign=(name:string,t:number,z:number,width:number,rise:number,d:number,c=white,logo?:string|null)=>
    facadeMark(f,name,t,y+z,width,rise,d,c,true,logo);
  const pane=(a:number,b:number,lo:number,hi:number,n:number,c='#3b596b')=>{
    f.panel(a,b,y+lo,y+hi,c,'glass',.016);
    for(let i=1;i<n;i++){
      const t=a+(b-a)*i/n;
      f.panel(t-.008/L,t+.008/L,y+lo,y+hi,steel,'metal',.023);
    }
  };
  const door=(t:number,w:number,lo:number,hi:number)=>{
    const u=w/(2*L);
    f.panel(t-u,t+u,y+lo,y+hi,'#173242','glass',.031);
    for(const j of [-1,0,1])band(t+j*u-.008/L,t+j*u+.008/L,lo,hi,steel,.039);
    for(const j of [-1,1])band(t+j*.017/L-.004/L,t+j*.017/L+.004/L,lo+.066,lo+.134,white,.05);
  };
  const stairs=(t:number,width:number,n:number,d:number,c:string)=>{
    const a=t-width/2,b=t+width/2;
    for(let j=0;j<n;j++)band(a,b,.016*j,.016*(j+1),c,d-(d-.093)*j/n);
    for(const edge of [a,b]){
      for(const [v,u] of [[d,.002],[.091,n*.016-.005]])
        art.beam(f.point(edge,y+u,v),f.point(edge,y+u+.086,v),.008,steel);
      art.beam(f.point(edge,y+.088,d),f.point(edge,y+.081+n*.016,.091),.008,steel);
    }
  };
  const car=(t:number,d:number)=>{
    const [x,,z]=f.point(t,0,d);
    art.parkVehicle('car',x,z,Math.atan2(f.nz,f.nx),.389,.073,t<.5?'#d9dad5':'#9e363d');
  };
  const [x,,z]=f.point(.5,0,.233);
  art.glow(x,z,y+.24,.69,1.8);
  if(key==='vishal'){
    pane(.021,.979,.057,.39,11);
    door(.542,.354,.067,.386);
    stairs(.542,.291,4,.241,steel);
    for(const t of [.06,.298,.709,.94])band(t-.012,t+.012,.012,.403,white,.098);
    band(.003,.997,.388,.706,'#124799',.087);
    for(let j=1;j<22;j++)band(j/22-.0012,j/22+.0012,.39,.701,'#205ab3',.09);
    band(.308,.692,.402,.692,white,.101);
    sign('VISHAL MEGA MART',.5,.547,L*.372,.263,.115);
    // Grouped vertical slots on the right, wider paired windows to the left.
    for(let j=0;j<4;j++){
      const low=.71+(h-.71)*j/4;
      const hi=low+(h-.71)*.71/4;
      if(j<3)for(const t of [.036,.189,.342])pane(t,t+.126,low+.018,hi,3);
      for(const t of [.523,.628,.743,.83,.916])pane(t,t+(t<.74?.071:.044),low+.018,hi,1);
    }
    for(const t of [.018,.775])band(t,t+.194,h-.022,h+.126,'#91857d',.067);
    band(.026,.43,h-.295,h-.133,'#25384e',.066);
    sign('CULT FIT',.146,h-.214,.315,.119,.078);
    sign('HYBRID GYM',.327,h-.214,.453,.057,.078);
    for(const t of [.203,.798]){
      const [px,,pz]=f.point(t,0,.224);
      gardenTree(art,px,pz,.515,Math.round(100*t),'palm');
    }
    car(.279,.605);
    car(.713,.605);
    return;
  }
  if(key==='bajaj'){
    pane(.028,.972,.072,.513,7);
    for(const a of [.038,.716]){
      band(a,a+.241,.088,.216,ink,.034);
      band(a+.009,a+.232,.101,.205,a<.5?'#5a789a':'#baa073',.04);
    }
    door(.5,.37,.091,.502);
    stairs(.5,.268,6,.348,'#a53530');
    band(.01,.99,.498,.94,'#fefefe',.071);
    sign('BAJAJ ELECTRONICS',.5,.719,L*.71,.433,.086,'#be312f');
    for(let j=0;j<2;j++){
      const low=.948+j*(h-.948)*.5;
      pane(.035,.965,low,low+(h-.948)*.434,4,'#48637b');
      band(.021,.979,low-.009,low+.009,steel,.048);
    }
    for(const t of [.017,.969])band(t,t+.014,.009,h,steel,.074);
    car(.238,.704);
    car(.756,.72);
    return;
  }
  if(key==='med'){
    const red='#c4161c';
    pane(.046,.971,.077,.34,6);
    door(.526,.304,.077,.334);
    stairs(.526,.373,5,.27,'#92877e');
    band(.01,.991,.337,.506,red,.092);
    sign('MEDPLUS',.538,.424,.476,.165,.101);
    pane(.034,.971,.509,.843,6,'#344653');
    band(.033,.625,.718,.849,'#164682',.064);
    sign('DOMINOS PIZZA',.325,.783,.457,.11,.075);
    // Projecting scarlet rainscreen conceals the upper storeys of the diagnostic centre.
    band(.007,.994,.851,h+.115,red,.084);
    for(let j=1;j<8;j++)band(j/8-.0018,j/8+.0018,.851,h+.111,'#ad1d24',.088);
    sign('MDx',.5,h-.078,.38,.174,.097);
    sign('MEDPLUS',.5,h-.287,.828,.274,.096);
    sign('Diagnostics',.5,h-.466,1.023,.15,.097);
    sign('Diagnostics  |  Clinics  |  Pharmacy',.5,h-.659,1.193,.054,.097);
    return;
  }
  if(key==='ramraj'){
    pane(.011,.989,.074,.352,6);
    door(.459,.235,.084,.345);
    door(.784,.215,.084,.345);
    for(const t of [.459,.784])stairs(t,.205,5,.229,'#866251');
    band(.011,.632,.344,.526,'#185a3b',.079);
    sign('RAMRAJ',.318,.435,.804,.161,.089,'#f3cc60');
    band(.641,.991,.344,.526,'#251f23',.077);
    sign('ROMAN ISLAND',.816,.435,.391,.059,.087);
    pane(.035,.965,.531,.809,4);
    band(.36,.771,.712,.822,'#293949',.056);
    sign('Live Ceramique',.565,.767,.477,.069,.064);
    for(const lo of [.842,1.279])pane(.028,.972,lo,lo+.289,3,'#455976');
    band(.006,.994,1.13,1.266,white,.061);
    sign('SIS',.104,1.199,.203,.082,.073,ink);
    sign('www.sisindia.com',.645,1.199,.603,.053,.073,ink);
    band(.114,.669,1.571,1.725,'#273349',.067);
    sign('CULT FIT',.254,1.648,.287,.119,.078);
    sign('GOLD’S GYM',.523,1.648,.306,.048,.078);
    for(let j=0;j<2;j++){
      const low=1.741+j*(h-1.741)/2;
      for(const t of [.054,.768])pane(t,t+.169,low+.044,low+.235,2);
      pane(.349,.648,low,low+.26,3);
      band(.322,.676,low,low+.071,white,.073);
    }
    return;
  }
  if(key==='pru'){
    pane(.04,.96,.063,.337,4);
    door(.627,.193,.064,.331);
    stairs(.618,.412,4,.225,'#9f6450');
    band(.005,.995,.332,.459,'#dc452a',.083);
    band(.087,.913,.356,.435,white,.094);
    sign('ICICI PRUDENTIAL',.5,.413,L*.773,.034,.102,'#7e3021',null);
    sign('MUTUAL FUND',.5,.377,L*.552,.026,.102,ink,null);
    pane(.037,.963,.469,.861,3);
    band(.088,.956,.562,.689,'#203556',.062);
    sign('NAINIRON',.522,.626,L*.673,.053,.071,'#f9d997');
    pane(.202,.798,.89,h-.058,3);
    for(const a of [.048,.741])band(a,a+.208,.994,1.263,'#9d5746',.063);
    return;
  }
  // Nallagandla's adjoining markets each have a single continuous fascia.
  const green=key==='vij',paint=green?'#1e624a':'#22458d';
  pane(.009,.991,.031,.394,13);
  door(.5,.403,.029,.348);
  for(let i=0;i<8;i++){
    const a=.013+.122*i;
    if(i!==3&&i!==4)band(a,a+.046,.033,.244,i%2?'#96806e':'#997649',.049);
  }
  band(.002,.998,.38,.562,paint,.124);
  band(.002,.998,.348,.38,'#b59f80',.122);
  if(green){
    for(const t of [.056,.941])sign('VIJETHA SUPERMARKETS',t,.47,.177,.175,.133);
    sign('VIJETHA',.243,.469,.797,.126,.134);
    sign('విజేత',.514,.47,.693,.124,.134);
    sign('विजेता',.764,.47,.706,.122,.134);
  }else{
    sign('RATNADEEP',.265,.471,.943,.173,.133);
    sign('రత్నదీప్',.71,.471,.863,.128,.134);
  }
  for(const t of [.197,.351,.658,.794])car(t,.663);
}

function* build(art:SiteArt,key:Key,height:number){
  districtGrounds(art,margins[key]);
  yield;
  const ring=survey[key].ring as Ring,holes=survey[key].holes as Ring[];
  if(key==='skoda'){yield* skodaShowroom(art,ring,height);return;}
  const [edge,levels,d,,,paint,trim]=elevations[key];
  const q=frame(ring),faces=walls(art,ring),f=faces[edge],L=f.length;
  const [fx,,fz]=f.point(.5,0,.082);
  const y=(westOffices.has(key)||key==='vcon'?art.floor(fx,fz):art.floor(q.x,q.z))+.077;
  const top=y+height,base=Math.min(y,...ring.map(p=>art.floor(...p)))-.085;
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
  if(!holes.length&&key!=='paaka'&&key!=='lush'&&key!=='wharf'&&key!=='grill')
    equipment(art,q,0,0,Math.min(.7,q.w*.35),Math.min(.31,q.d*.38),top+.009,.118);
  yield;

  const shop=key==='vishal'||key==='med'||key==='bajaj'||key==='vij'||key==='ratna'||key==='ramraj'||key==='pru';
  for(const [i,g] of faces.entries()){
    if((key==='sleep'||shop)&&i===edge)continue;
    const bays=Math.max(1,Math.round(g.length/(key==='genpact'?1.18:school?.47:.39)));
    const curtain=westOffices.has(key)||key==='shub'||key==='sleep'||key==='genpact'||key==='spring';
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
  if(key==='sleep'||shop){
    if(shop)shopFront(f,key,y,top);else libertyPlaza(f,y,top);
    gardenCourt(f,key,y);
    return;
  }
  const entry=Math.min(.259,.285/L),door=Math.min(.173,.184/L),porch=Math.min(d*.52,school?.384:.27);
  const stripe=(a:number,b:number,lo:number,hi:number,color:string,projection=.059)=>
    f.ledge(a,b,y+lo,y+hi,projection,color);
  const mark=(s:string,t:number,h:number,w:number,size:number,c:string,offset=.09)=>
    facadeMark(f,s,t,y+h,w,size,offset,c);
  const fins=(a:number,b:number,count:number,lo:number,hi:number,color:string,width=.042,reach=.083)=>{
    for(let j=0;j<count;j++){
      const x=a+(b-a)*(j/(count-1));
      stripe(x-width*.5/L,x+width*.5/L,lo,hi,color,reach);
    }
  };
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
    case 'pioneer':
      // Paired brick piers around the bronze glazing and a pale green crown.
      for(const [a,b] of [[.01,.093],[.21,.27],[.73,.79],[.907,.99]]){
        stripe(a,b,.024,height+.027,trim,.097);
        stripe(a+.008,b-.008,.028,height+.019,paint,.106);
      }
      for(const t of [.3,.7])stripe(t-.009,t+.009,.355,height-.064,ink,.071);
      stripe(.003,.997,height-.097,height+.018,'#bed0a1',.112);
      for(const t of [.058,.172,.292,.708,.828,.942])stripe(t-.014,t+.014,height-.115,height+.045,white,.135);
      break;
    case 'gutenberg':
      // Flanking strips of blue glass frame the recessed central core.
      for(const t of [.006,.312,.639,.945]){
        stripe(t,t+.049,.027,height+.092,paint,.082);
        stripe(t+.009,t+.04,.096,height+.041,trim,.092);
      }
      for(let i=1;i<levels;i++){
        const h=i*height/levels;
        stripe(.356,.644,h-.011,h+.123,paint,.086);
        stripe(.356,.644,h+.124,h+.14,trim,.094);
      }
      stripe(.31,.69,height-.09,height+.108,paint,.114);
      stripe(.055,.945,height+.091,height+.149,trim,.139);
      break;
    case 'dsr':
      for(const t of [.008,.903]){
        stripe(t,t+.089,.014,height+.04,trim,.099);
        stripe(t+.018,t+.072,.035,height,paint,.106);
      }
      stripe(.009,.991,height-.049,height+.085,trim,.115);
      stripe(.303,.342,.342,height-.048,white,.077);
      for(let j=1;j<levels;j++){
        const h=j*height/levels;
        stripe(.096,.904,h-.056,h+.002,trim,.075);
      }
      break;
    case 'swan':
    case 'newmark':{
      const bowed=key==='newmark',a=bowed?.172:.07,b=bowed?.828:.93;
      const bay=(t:number,h:number)=>f.point(t,y+h,.059+(bowed?.146:.081)*Math.sin(Math.PI*(t-a)/(b-a)));
      for(let i=0;i<12;i++){
        const left=a+(b-a)*i/12,right=a+(b-a)*(i+1)/12;
        for(let j=1;j<levels;j++){
          const lo=j*height/levels,hi=(j+1)*height/levels;
          art.surface([bay(left,lo),bay(right,lo),bay(right,hi),bay(left,hi)],
            i%4===2?'#3d728b':'#33657f','glass');
          art.beam(bay(left,hi),bay(right,hi),.018,steel);
        }
        art.surface([bay(left,height),bay(right,height),f.point(a+(b-a)*(i+1)/12,top,.002),
          f.point(a+(b-a)*i/12,top,.002)],steel,'metal');
        art.beam(bay(left,height/levels),bay(left,height),.013,steel);
        art.beam(bay(left,height/levels),bay(right,height/levels),.047,trim);
      }
      for(const t of [0,b]){
        stripe(t,t+a,.021,height+.088,paint,.097);
        stripe(t+.012,t+a-.012,height-.14,height+.049,trim,.107);
        if(bowed)for(let j=1;j<levels;j++){
          const h=j*height/levels;
          f.panel(t+.039,t+a-.039,y+h+.046,y+h+.334,'#3c5863','glass',.11);
        }
      }
      if(bowed){
        // Recess the parking portal under the outer stone wing.
        f.panel(.746,.956,y+.009,y+.329,'#18252c','solid',.119);
        stripe(.735,.968,.329,.358,steel,.157);
        for(const t of [.746,.95])stripe(t,t+.008,.02,.313,'#f3bd4e',.128);
        for(const h of [.08,.16,.24])stripe(.75,.95,h,h+.012,'#2a393f',.127);
      }
      break;
    }
    case 'vcon':
      for(const t of [.009,.18,.353,.6,.773,.944]){
        stripe(t,t+.047,.009,height-.142,paint,.097);
        stripe(t-.006,t+.053,height-.174,height-.112,trim,.114);
      }
      stripe(.003,.997,height-.111,height+.012,paint,.132);
      stripe(.003,.997,height-.025,height+.007,trim,.159);
      stripe(.349,.651,.35,.417,trim,.297);
      for(const t of [.376,.624]){
        art.beam(f.point(t,y,.245),f.point(t,y+.366,.245),.065,paint);
        stripe(t-.018,t+.018,.322,.36,white,.276);
      }
      break;
    case 'wharf':
      wharfBalcony(f,y);
      break;
    case 'grill':
      grillPavilions(f,y);
      break;
    case 'police':
      for(const a of [.047,.761])fins(a,a+.192,4,.024,height,white,.046);
      stripe(.31,.69,.354,.512,'#15528a',.057);
      mark('CYBERABAD POLICE COMMISSIONERATE',.5,.431,L*.361,.098,white);
      stripe(.299,.701,.516,.549,trim,.169);
      stripe(.273,.727,height-.056,height+.053,white,.105);
      break;
    case 'chaitanya':
      stripe(.16,.84,height-.206,height+.012,ink);
      mark('CHAITANYA FOOD COURT',.5,height-.058,L*.59,.091,white);
      mark('Bringing Back Our Spice',.5,height-.15,L*.354,.052,'#f8da8b');
      for(const a of [.11,.673]){
        stripe(a,a+.217,.017,.101,'#ad6f43',.136);
        stripe(a,a+.217,.101,.116,steel,.155);
        stripe(a,a+.217,.284,.313,trim,.164);
        for(const t of [a,a+.21])stripe(t,t+.007,.116,.287,steel,.13);
      }
      break;
    case 'vjim':
      stripe(.019,.981,.351,.482,'#73422d');
      mark('VIGNANA JYOTHI',.5,.447,L*.581,.052,white);
      mark('INSTITUTE OF MANAGEMENT',.5,.385,L*.871,.05,white);
      for(let i=0;i<4;i++)stripe(.139,.861,i*.008,(i+1)*.008,steel,.28-i*.026);
      for(let i=0;i<7;i++)stripe(.075+i*.14,.104+i*.14,.493,.514,paint,.282);
      stripe(.024,.976,.485,.493,trim,.283);
      break;
    case 'genpact':
      for(const t of [.035,.228,.712,.905])fins(t,t+.06,6,.452,height+.046,'#c17d47',.042,.108);
      for(const t of [.287,.713])stripe(t-.009,t+.009,.002,height,white,.147);
      stripe(.297,.703,.402,.458,steel,.453);
      for(const t of [.308,.398,.602,.692]){
        const [x,,z]=f.point(t,y,.397);
        art.cylinder(x,z,.046,.41,y,white,10);
        art.cylinder(x,z,.071,.136,y,trim,10);
      }
      break;
    case 'svk':
      for(const t of [.09,.276,.355,.645,.724,.91])for(const dx of [-.016,.016])
        stripe(t+dx-.009,t+dx+.009,.011,height,paint,.142);
      for(let i=0;i<6;i++)stripe(.346,.654,.007*i,.007*(i+1),white,.414-.043*i);
      stripe(.342,.658,.419,.472,trim,.382);
      for(const d of [.18,.299]){
        art.beam(f.point(.224,y+.106,d),f.point(.355,y+.146,d),.009,steel);
        for(const t of [.224,.355]){
          const h=y+(t>.3?.041:0);
          art.beam(f.point(t,h,d),f.point(t,h+.106,d),.009,steel);
        }
      }
      art.surface([f.point(.224,y,.18),f.point(.355,y+.041,.18),f.point(.355,y+.041,.299),f.point(.224,y,.299)],steel);
      break;
    case 'asian':
      stripe(.096,.904,.368,.423,trim,.353);
      for(let i=0;i<4;i++)stripe(.21,.79,.008*i,.008*(i+1),white,.311-i*.041);
      for(const a of [.101,.678]){
        fins(a,a+.221,7,.465,height-.019,white,.029,.075);
        for(let i=0;i<4;i++)stripe(a,a+.221,.482+.131*i,.501+.131*i,trim,.079);
        stripe(a+.047,a+.17,.017,.122,'#857f78',.112);
        stripe(a+.047,a+.17,.122,.137,steel,.13);
      }
      break;
    case 'spring':
      fins(.045,.955,8,.341,height-.023,steel,.03,.065);
      stripe(.144,.856,.346,.384,trim,.292);
      for(let j=1;j<levels;j++)stripe(.005,.995,.01+height*j/levels,.043+height*j/levels,white,.076);
      break;
    case 'nri':
      fins(.06,.94,4,.01,height,paint,.059,.097);
      stripe(.196,.804,.352,.393,trim,.362);
      for(let j=1;j<levels;j++)stripe(.025,.975,height*j/levels-.041,height*j/levels,white,.115);
      break;
    case 'cgg':
      for(const a of [.054,.755])fins(a,a+.191,4,.036,height,trim,.028,.092);
      stripe(.285,.715,.36,.411,paint,.208);
      stripe(.016,.984,height-.021,height+.042,white,.083);
      break;
    case 'aradhana':
      fins(.06,.94,4,.024,height,trim,.061);
      for(let i=1;i<levels;i++){
        const h=i*height/levels;
        stripe(.025,.975,h,h+.056,white,.127);
        stripe(.025,.975,h+.055,h+.133,trim,.112);
      }
      break;
    case 'hdfc':
      fins(.08,.92,6,.354,height-.057,'#bea085',.033);
      stripe(.055,.945,height-.045,height+.023,white,.117);
      break;
    case 'nsr':
      for(const t of [.09,.825])for(let j=0;j<7;j++)
        stripe(t,t+.079,.404+j*.137,.44+j*.137,steel,.075);
      break;
    case 'nara':
    case 'nara2':
      fins(.042,.958,key==='nara'?5:3,.375,height,white);
      for(let j=1;j<levels;j++){
        const base=j*height/levels;
        stripe(.019,.981,base+.034,base+.065,steel,.084);
      }
      break;
    case 'shub':
      for(const t of [.028,.89])stripe(t,t+.082,.018,height,white,.073);
      for(const t of [.185,.795])stripe(t,t+.021,.464,height-.035,trim,.065);
      break;
    case 'canteen':
      fins(.032,.968,6,.012,.681,'#81583c',.055);
      stripe(.019,.981,.625,.701,trim,.264);
      dining(f,y,false);
      break;
    case 'honda':
      stripe(.051,.949,.504,.655,white,.348);
      stripe(.051,.949,.461,.504,trim,.348);
      mark('Pride Honda Service',.5,.582,1.74,.101,trim,.362);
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
      fins(.061,.939,9,.451,height,'#e9be62',.114);
      stripe(.322,.678,.337,.39,trim,.244);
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
      if(key==='grcp')for(let j=1;j<levels;j++){
        const h=j*height/levels;
        stripe(.5-w,.5+w,h,h+.074,paint,.125);
      }
      break;
    }
    case 'kode':
      fins(.045,.955,9,.389,height-.033,white,.061);
      stripe(.036,.964,.426,.472,steel,.127);
      for(let i=0;i<10;i++){
        const [x,,z]=f.point((i+.5)/10,top,-1.61);
        art.box(x,z,.057,2.71,.028,top,'#dfdfd4',Math.atan2(f.nx,f.nz));
      }
      break;
    case 'bvrit':
      stripe(.174,.826,height-.236,height-.019,white);
      mark('BVRIT',.5,height-.132,L*.601,.182,ink);
      for(const t of [.04,.915])stripe(t,t+.045,.03,height-.392,trim,.073);
      break;
    case 'fddi':
      for(const t of [.072,.345,.62,.893])stripe(t,t+.028,.02,height,trim,.068);
      stripe(.407,.593,.361,.578,'#1c5381',.068);
      mark('FDDI',.5,.468,L*.174,.181,white);
      for(let i=0;i<5;i++)stripe(.406,.594,.008*i,.008*(i+1),steel,.338-i*.041);
      break;
    case 'pharmacy':
      fins(.043,.957,8,.039,height,white,.062);
      stripe(.045,.955,.419,.458,white,.139);
      break;
    case 'lush':
      stripe(.176,.824,height-.033,height+.162,'#365e3f');
      for(let i=0;i<11;i++){
        const [x,,z]=f.point(.207+.058*i,top,.065);
        art.rock(x,z,.043,.047,top+.137,'#607c42',i,'canopy');
      }
      mark('Lush Cafe',.5,height+.062,.667,.106,'#ffbaca');
      dining(f,top+.009,true);
      break;
    case 'paaka':
      fins(.033,.359,6,.02,.661,'#905637',.055);
      fins(.641,.967,6,.02,.661,'#905637',.055);
      stripe(.009,.991,.662,.709,'#6d4c32',.211);
      dining(f,y,false);
      break;
    case 'bomma':
      stripe(.018,.982,.408,.48,'#a75728',.15);
      fins(.052,.948,6,.472,height,'#d58d4e',.049);
      break;
    case 'trishul':
      for(const a of [.038,.851])stripe(a,a+.11,.022,height,'#af8456');
      for(let j=1;j<levels-1;j++){
        const h=j*height/levels;
        stripe(.149,.851,h,h+.077,white,.088);
      }
      stripe(.091,.909,height-.064,height+.037,trim,.107);
      break;
    case 'monginis':
    case 'pulla':{
      if(key==='pulla'){
        stripe(.079,.921,.343,.51,trim);
        mark('G PULLA REDDY',.5,.426,L*.777,.133,'#8a2320');
        for(const t of [.283,.717]){
          art.beam(f.point(t,y+.118,.111),f.point(t,y+.096,.356),.014,steel);
          art.beam(f.point(t,y+.096,.356),f.point(t,y,.356),.015,steel);
        }
      }else{
        stripe(.019,.981,.341,.385,'#ca4b7b',.134);
        faces[2].ledge(.009,.981,y+.341,y+.385,.134,'#ca4b7b');
      }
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
