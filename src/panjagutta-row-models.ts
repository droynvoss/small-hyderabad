import { facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { yard, openArch, type Yard } from './heritage-district-kit';
import { parkingSpaces } from './landmark-parking';
import { middle, type Ring, type SiteArt } from './site-model-kit';
import { panjaguttaShops, type Shop } from './panjagutta-row-places';
import survey from './panjagutta-row-footprints.json';

const white='#f9f6eb',black='#20242a',blue='#356d90',glass='#25485c',silver='#bac2c3',red='#cc292e';
// Edge runs clockwise along the street. Its outward normal points to the
// pavement, independently of the angle used to frame the shop on selection.
const fronts={
  puma:[3,.98,black,red,2],wood:[0,1.39,'#b49a74','#284a35',3],
  samsung:[1,.41,'#d7d2c6',black,2],bajaj:[3,.61,white,red,3],
  smart:[2,.46,white,'#1580a1',3],ratna:[2,.81,white,'#235991',4],
  reliance:[3,1.28,white,red,4],kotak:[1,.445,'#d2cec5',red,3],
  hut:[0,.88,'#b99678','#b6202e',3],mosque:[3,.49,white,blue,2],
} as const;

function arrival(art:SiteArt,key:Shop,q:Yard,w:number,d:number,y:number){
  const bank=key==='kotak';
  // At the Road 12 corner the kerb runs diagonally across the setback.
  const end=(u:number)=>bank?d+.158*u:d;
  art.grade([-w/2,w/2,w/2,-w/2].map((u,i)=>q.at(u,i<2?0:end(u))),.052,'#cabea8');
  const half=Math.min(.366,w*.221);
  for(let i=0;i<3;i++)q.box(0,.073+i*.045,half*2,.045,.082-i*.022,y+.051,white);
  for(const side of [-1,1]){
    const x=side*(w/2-.035);
    q.box(x,end(x)*.49,.042,end(x)*.97,.082,y+.053,bank?black:'#e5dbc6');
    for(const v of [.12,end(x)-.075])q.box(x,v,.055,.057,.14,y+.053,silver);
    if(w>1.16){
      const u=side*(w/2-.137);
      q.box(u,.12,.137,.153,.079,y+.051,'#a09779');
      art.tree(...q.at(u,.12),bank?.61:.27,bank?'#457954':'#608940');
    }
  }
  if(bank||key==='ratna'){
    const a=w*.49,g=bank?.38:.312;
    for(const side of [-1,1]){
      const rail=(u:number,h:number):[number,number,number]=>{
        const [x,z]=q.at(u,end(u)-.041);
        return [x,y+h,z];
      };
      for(const [h,w] of [[.074,.038],[.189,.018]])art.beam(rail(side*a,h),rail(side*g,h),w,h===.074?'#ccc1af':black);
      for(let i=0;i<=9;i++){
        const u=side*(g+(a-g)*i/9);
        q.box(u,end(u)-.041,.014,.014,.108,y+.09,black);
      }
    }
  }
  if(w>1.28&&d>.75){
    const u=w*.45,v=d-.089;
    const count=Math.max(1,Math.floor((u-half)/.244));
    parkingSpaces(art,q.at(half+.023,v),q.at(u,v),count,-1,.058);
    art.parkVehicle('car',...q.at(u-(u-half)/count*.5,v-.226),q.turn+Math.PI/2,.385,.062,'#476379');
    if(w>1.55)poleLight(art,...q.at(-u,d-.12),.42);
  }
  if(!bank&&w>1.12&&d>.44)art.parkVehicle('scooter',...q.at(-w*.32,end(-w*.32)*.59),q.turn+.25,.174,.061,'#823b35');
  art.glow(...q.at(0,.2),y+.362,.47,1.58);
}

function shopfront(art:SiteArt,key:Shop,f:Wall,faces:Wall[],y:number,h:number,trim:string){
  const w=f.length;
  const band=(a:number,b:number,l:number,t:number,tint:string,d=.057)=>f.ledge(a,b,y+l,y+t,d,tint);
  const logo=(name:string,t:number,v:number,width:number,height:number,c:string)=>
    facadeMark(f,name,t,y+v,w*width,height,.088,c);
  const panes=2*Math.max(2,Math.round(w/.57));
  for(let j=0;j<panes;j++){
    const door=Math.abs(j+.5-panes/2)<1;
    const a=j/panes,b=(j+1)/panes;
    f.panel(a+.006,b-.006,y+(door?.125:.153),y+.449,door?'#506879':glass,'glass',.038);
    f.panel(a+.013,b-.013,y+.391,y+.414,'#ffe5ac','lamp',.047);
    band(a,a+.009,.128,.454,silver,.051);
    if(door)band(.5+(j<panes/2?-.02:.01),.5+(j<panes/2?-.01:.02),.177,.265,white);
    else band(a+.019,b-.019,.154,.221,j%3?'#a68d68':'#956553',.054);
  }
  band(.01,.99,.441,.467,trim,.131);
  if(key==='puma'){
    band(.008,.992,.45,h-.041,black,.069);
    band(.002,.998,h-.04,h,red,.075);
    logo('PUMA',.505,.708,.805,.214,white);
    for(const dir of [0,1])art.beam(f.point(.03,y+(dir?.426:.133),.074),f.point(.97,y+(dir?.133:.426),.074),.018,silver);
    const corner=faces[4];
    corner.ledge(0,1,y+.068,y+h-.042,.067,black);
    corner.ledge(0,1,y+h-.04,y+h,.074,red);
    facadeMark(corner,'PUMA CAT',.5,y+.747,.235,.18,.078,white);
    corner.panel(.079,.915,y+.114,y+.513,'#844431','glass',.073);
    for(let i=0;i<6;i++)corner.panel(.08+i*.14,.212+i*.14,y+.174+i*.024,y+.239+i*.024,i===4?'#f5d8bd':'#b18c61','solid',.078);
    return;
  }
  if(key==='reliance'){
    band(.001,.999,.453,h-.079,white,.038);
    band(.007,.993,.448,.512,red,.099);
    band(.045,.946,.528,1.035,'#f5f4ee');
    logo('RELIANCE DIGITAL',.616,.757,.621,.371,red);
    for(let j=0;j<10;j++)band(.706,.981,1.104+j*.065,1.145+j*.065,black);
    return;
  }
  if(key==='wood'){
    band(.003,.997,.448,.906,'#254734');
    band(.358,.642,.453,.901,'#ffffff',.065);
    logo('WOODLAND',.5,.68,.254,.423,'#15452e');
    for(let i=0;i<9;i++)band(i/9+.009,i/9+.105,.939,h-.109,glass,.029);
    for(const t of [.042,.229,.677,.864])band(t,t+.079,.488,.855,'#365a3e',.073);
    return;
  }
  if(key==='samsung'){
    band(.002,.998,.45,.707,black);
    logo('SAMSUNG',.5,.58,.83,.159,white);
    for(let i=0;i<4;i++)band(i/4+.023,i/4+.224,.732,h-.091,glass,.023);
    band(.006,.994,h-.079,h-.02,silver);
    return;
  }
  if(key==='bajaj'){
    band(.002,.998,.459,1.078,'#fefefe');
    logo('BAJAJ ELECTRONICS',.5,.768,.837,.606,red);
    for(const side of [.012,.951])band(side,side+.039,.12,h,red,.078);
    band(.066,.928,1.102,h-.078,glass,.032);
    const s=faces[2];
    for(const v of [.56,.995])s.ledge(.018,.986,y+v,y+v+.262,.03,glass);
    s.ledge(.523,.969,y+.064,y+.437,.041,'#292932');
    for(let j=0;j<5;j++)s.panel(.535,.961,y+.323+j*.021,y+.337+j*.021,silver,'metal',.045);
    s.ledge(.03,.48,y+.185,y+.429,.044,'#8d2148');
    facadeMark(s,'LG',.255,y+.312,.237,.134,.061,white);
    return;
  }
  if(key==='kotak'){
    band(.009,.991,.45,.669,trim);
    band(.226,.774,.464,.657,white,.069);
    logo('KOTAK',.5,.561,.512,.177,blue);
    for(let i=0;i<9;i++)for(let j=0;j<3;j++){
      const t=.054+i*.1,v=.706+j*.277;
      f.panel(t,t+.096,y+v,y+v+.27,(i+j)%4?'#45748b':'#568398','glass',.022);
    }
    band(.089,.912,1.229,1.263,white,.085);
    return;
  }
  if(key==='smart'||key==='ratna'){
    const clinic=key==='smart';
    const name=clinic?'SMARTVISION':'RATNADEEP';
    band(.006,.994,.449,.831,trim);
    if(clinic)band(.152,.848,.481,.803,'#ffffff',.068);
    logo(name,.5,.639,clinic?.618:.775,.309,clinic?blue:white);
    const floors=key==='ratna'?2:1;
    for(let j=0;j<floors;j++){
      const base=.867+j*.415;
      for(const t of [.047,.678]){
        band(t,t+.269,base,base+.26,glass,.023);
        band(t+.126,t+.14,base,base+.26,silver,.042);
        band(t-.008,t+.277,base+.26,base+.281,white,.088);
      }
    }
    band(.357,.643,.838,h-.039,'#457486',.046);
    for(let i=0;i<3;i++)band(.381+i*.111,.395+i*.111,.843,h-.037,silver);
    if(clinic)for(const t of [.029,.882])for(let j=0;j<4;j++)band(t,t+.087,.483+j*.084,.547+j*.084,j%2?white:'#b2d2c1',.072);
    return;
  }
  band(.014,.986,.47,.917,'#fdf8f5');
  logo('PIZZA HUT',.5,.691,.618,.398,red);
  for(let i=0;i<14;i++)band(.022+i*.069,.071+i*.069,.926,h-.046,i%2?'#8e5b3a':'#633f32');
  for(const t of [.009,.927])band(t,t+.063,.104,h,trim,.09);
}

function* prayerCourt(art:SiteArt,q:Yard,w:number,y:number){
  const blueRoof='#68a9c5',stone='#eeebdf',ochre='#ecbc58';
  // The cadastral outline is the enclosure. Leave the forecourt open and
  // keep the prayer hall, canopy and doorway on distinct footprints.
  const p=survey.mosque as Ring;
  art.grade(p,.056,'#c5bead');
  const hall=[q.at(-1.45,-1.41),q.at(1.38,-1.41),q.at(1.38,-5.86),q.at(-1.45,-5.79)] as Ring;
  art.prism(hall,y-.076,1.294,white,stone);
  for(const f of walls(art,hall)){
    const n=Math.max(4,Math.round(f.length/.541));
    for(let j=0;j<n;j++){
      for(const v of [.09,.645])f.ledge((j+.142)/n,(j+.858)/n,y+v,y+v+.372,.028,glass);
    }
    f.ledge(0,1,y+.542,y+.604,.05,blueRoof);
  }
  roofEdge(art,hall,y+1.254,white,.044);
  const centre=q.at(0,-3.54);
  art.cylinder(...centre,.722,.224,y+1.219,stone,18);
  art.dome(...centre,.677,.567,y+1.439,blueRoof);
  art.cylinder(...centre,.028,.166,y+1.986,ochre,8,.009);
  for(const t of [-1.295,1.23]){
    const pt=q.at(t,-1.612);
    art.cylinder(...pt,.112,1.037,y+1.146,white,10,.077);
    for(const z of [1.329,1.836,2.1])art.cylinder(...pt,.128,.052,y+z,blueRoof,10);
    art.dome(...pt,.089,.13,y+2.183,blueRoof);
    art.cylinder(...pt,.014,.073,y+2.296,ochre,7,.004);
  }
  yield;
  for(const f of walls(art,p).slice(0,3))f.ledge(0,1,y+.048,y+.332,.033,white);
  // The front edge runs south to north. Keep the northern gate clear.
  const step=w/7;
  for(let j=0;j<7;j++){
    const x=-w/2+(j+.5)*step,gate=j===5;
    const s=yard(art,...q.at(x,-.063),q.turn);
    openArch(art,s,step,step*(gate?.808:.69),y+.054,gate?.615:.365,gate?.753:.477,.104,white,blueRoof);
    if(!gate)q.box(x,-.127,step,.031,.413,y+.056,blue);
    if(j<6)q.box(x+step/2,-.064,.073,.15,.047,y+.535,blueRoof);
    if(gate)art.grade(q.rectangle(x,.197,step*.83,.565),.061,'#d2c4aa');
  }
  for(const t of [-1.47,-.49,.49,1.47])q.box(t,-.26,.049,.049,.55,y+.056,white);
  q.box(0,-.799,3.13,1.164,.053,y+.604,'#9fabac');
  for(let j=0;j<21;j++)q.box(-1.482+j*.148,-.799,.019,1.151,.024,y+.652,silver);
  for(const t of [-1.72,1.68])art.tree(...q.at(t,-2.765),.604,'#426a4e');
  art.glow(...q.at(step*2,.088),y+.475,.77,1.69);
}

export function* panjaguttaFront(art:SiteArt,key:Shop){
  const [edge,depth,wall,trim,levels]=fronts[key];
  const ring=survey[key] as Ring,[x,z]=ring[edge],[a,b]=ring[(edge+1)%ring.length];
  const q=yard(art,(x+a)/2,(z+b)/2,Math.atan2(b-z,a-x));
  const h=panjaguttaShops[key].footprintHeights[0],base=art.floor(...middle(ring)),top=base+h;
  const faces=walls(art,ring),f=faces[edge];
  if(key==='mosque')return yield* prayerCourt(art,q,f.length,base);
  const bottom=Math.min(base,...ring.map(p=>art.floor(...p)))-.072;
  art.prism(ring,bottom,top-bottom,wall,'#c6c3b9');
  for(const [i,s] of faces.entries()){
    if(i===edge||key==='bajaj'&&i===2||key==='puma'&&i===4)continue;
    const count=Math.max(1,Math.round(s.length/.491));
    for(let j=0;j<count;j++)for(let n=0;n<levels;n++){
      const v=base+(n+.38)*h/levels;
      s.panel((j+.154)/count,(j+.837)/count,v,v+.139,(j+n)%7===4?'#ddbd8e':glass,'glass',.011);
    }
    s.ledge(.007,.993,top-.063,top-.018,.025,key==='puma'?red:silver);
  }
  roofEdge(art,ring,top+.032,wall,.031);
  const [mx,mz]=middle(ring);
  const vent=yard(art,mx,mz,q.turn),width=Math.min(.47,f.length*.38);
  vent.box(0,0,width,.181,.1,top,silver);
  for(let j=-2;j<=2;j++)vent.box(j*width*.182,0,width*.094,.161,.021,top+.1,glass);
  yield;
  shopfront(art,key,f,faces,base,h,trim);
  yield;
  arrival(art,key,q,f.length,depth,base);
  if(key==='bajaj'){
    const s=faces[2],u=s.point(.5,base),v=s.point(1,base),lane=yard(art,u[0],u[2],Math.atan2(v[2]-u[2],v[0]-u[0]));
    art.grade(lane.rectangle(.31,.906,.536,1.816),.053,'#776f64');
    for(const side of [.028,.588])lane.box(side,.86,.036,1.67,.118,base+.027,white);
    for(let j=0;j<6;j++)lane.box(.31,.222+j*.068,.49,.021,.009,base+.062,silver);
  }
}
