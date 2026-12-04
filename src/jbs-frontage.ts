import { busBuilders } from './bus-models';
import type { CitySite } from './city-site-places';
import { yard,type Yard } from './heritage-district-kit';
import { poleLight,walls } from './hitec-facade';
import type { SiteCoverage } from './site-detail-fade';
import type { Ring,SiteArt } from './site-model-kit';
import { createPedestrians } from './site-pedestrians';
import { lettering } from './streetscape-model-kit';

export { createTerminalBuses } from './bus-models';

const blue='#537889',ivory='#d2c0a1',metal='#767f79',warm='#f1d5a3',yellow='#cfac63';
const footway:Ring=[[335.18,-481.17],[335.07,-479.04],[334.90,-476.55],[334.66,-474.0],
  [334.46,-471.99],[334.31,-470.19]];
const storefront:Ring=[[337.14,-476.03],[337.10,-474.62],[337.03,-473.30],[336.91,-471.42]];
const terminalWalk:Ring=[[335.40,-470.44],[337.22,-470.60],[339.22,-470.85],[341.61,-471.23],
  [344.22,-471.84],[345.80,-472.28],[347.19,-472.64]];
const shopColors=['#77918b','#a87760','#8f9065','#7d828d','#a38866','#668788','#9d755e','#78896a'];

function shelter(art:SiteArt){
  const q=yard(art,334.81,-475.71,1.672),y=q.grade(0,0),w=2.12;
  for(const u of [-.93,.09,.94]){
    q.box(u,.045,.046,.037,.414,y+.117,metal);
    q.box(u,-.067,.046,.037,.41,y+.119,metal);
  }
  q.box(0,0,w,.265,.052,y+.518,blue,'metal');
  q.box(0,.121,w-.09,.033,.114,y+.460,'#54768a');
  const sign=walls(art,q.rectangle(0,.114,w-.09,.03)).at(-1)!;
  lettering(sign,'JUBILEE BUS STOP',y+.515,'#eae0c4',.018,.50,.027);
  q.box(.17,-.085,1.42,.103,.027,y+.224,'#a69f89');
  q.box(.17,-.105,1.42,.023,.101,y+.249,'#adb2a1');
  q.box(0,0,1.78,.042,.018,y+.497,warm,'lamp');
  for(const u of [-.80,.61])art.glow(...q.at(u,.025),y+.5,1.2,1.6);
}

function auto(art:SiteArt,q:Yard,u:number,v:number,variant:number){
  const at=q.at(u,v),a=yard(art,...at,q.turn+Math.PI/2),y=a.grade(0,0)+.075;
  const paint=variant%3===1?'#d9ad4d':'#c99f43',shade='#484d45';
  a.box(0,0,.278,.145,.077,y+.034,paint);
  a.box(.104,0,.092,.123,.076,y+.063,paint);
  a.box(-.032,0,.211,.151,.045,y+.151,shade);
  a.box(-.106,0,.047,.15,.088,y+.078,shade);
  a.box(.082,0,.018,.117,.060,y+.100,'#8daba6','glass');
  for(const s of [-1,1]){
    a.box(.071,s*.071,.023,.015,.078,y+.082,'#a88e52');
    art.taperedRod(a.point(-.093,s*.070,y+.035),a.point(-.093,s*.085,y+.035),.036,.036,'#363c38',7);
  }
  art.taperedRod(a.point(.130,-.018,y+.037),a.point(.130,.018,y+.037),.030,.030,'#373b37',7);
  a.box(.15,0,.013,.029,.022,y+.077,'#f2e1b7', 'lamp');
}

function* shops(art:SiteArt){
  const q=yard(art,338.10,-473.76,1.675);
  for(let i=0;i<8;i++){
    const u=(i-3.5)*.54,v=.05*(i%3-1),w=.527+(i%2)*.011,d=.55+(i%4)*.045;
    const y=q.grade(u,v),h=.37+(i%3)*.073,paint=shopColors[i];
    const wall=q.rectangle(u,v,w,d);
    art.prism(wall,y+.046,h,'#bdb29c','#b9b9a9');
    q.box(u,v,w+.063,d+.08,.039,y+h+.04,i%3===1?'#989e92':'#aba892','metal');
    const face=walls(art,wall)[2];
    face.panel(.068,.932,y+.09,y+.287,i%3===1?'#8d8e7d':'#4e5d55','glass',.023);
    face.panel(.081,.919,y+h-.041,y+h+.046,paint,'solid',.044);
    const title=['TEA','SNACKS','TRAVELS','BAKERY','TIFFINS','WATER','GENERAL','CARGO'][i];
    lettering(face,title,y+h+.006,'#efe2c4',.017,.5,.054);
    if(i%3===1){
      for(let row=0;row<9;row++)face.panel(.085,.918,y+.103+row*.018,y+.107+row*.018,'#727a70','metal',.031);
    }else{
      face.ledge(.086,.894,y+.12,y+.171,.095,'#9b7f61');
      for(let j=0;j<5;j++)face.ledge(.14+j*.144,.22+j*.144,y+.177,y+.211+(j%3)*.014,
        .11,j%2===0?'#b09168':'#a76f57');
      face.panel(.10,.89,y+.237,y+.269,warm,'window-light',.032);
    }
    q.box(u,v+d*.5+.09,w+.028,.244,.034,y+.307,paint,'metal');
    for(const a of [-.21,.21])q.box(u+a,v+d*.5+.195,.019,.019,.222,y+.083,metal);
    if(i%2===0){
      q.box(u+.12,v+d*.5+.2,.096,.108,.096,y+.073,'#a18e6c');
      art.glow(...q.at(u,v+.41),y+.27,1.04,1.4);
    }
    yield;
  }
}

export function* jbsWithFrontage(art:SiteArt){
  yield* busBuilders['bus:jbs'](art);
  art.path(footway,.285,.113,'#b8b3a3');
  art.path(storefront,.66,.093,'#bdb09c');
  art.path(terminalWalk,.46,.095,'#bcb5a5');
  const crossing=yard(art,335.01,-470.65,1.648);
  for(let i=0;i<5;i++)art.path([crossing.at((i-2)*.058,-.259),crossing.at((i-2)*.058,.258)],.039,.114,'#d5cfb8');
  art.grade([[335.91,-476.42],[336.79,-476.33],[336.48,-471.43],[335.52,-471.35]],.059,'#9c9b8d');
  shelter(art);
  yield* shops(art);
  const bay=yard(art,336.15,-474.22,1.667);
  for(let i=0;i<8;i++){
    const u=(i-3.5)*.49,y=bay.grade(u,0);
    bay.box(u+.234,0,.014,.56,.008,y+.073,'#c8b680');
    if(i!==4)auto(art,bay,u,.015,i);
  }
  const stand=yard(art,336.18,-471.67,1.678),g=stand.grade(0,0);
  for(const u of [-.22,.22])stand.box(u,0,.038,.039,.40,g+.061,metal);
  stand.box(0,0,.53,.029,.124,g+.365,blue);
  lettering(walls(art,stand.rectangle(0,.018,.53,.028)).at(-1)!,'AUTO STAND',g+.436,'#efe2c2',.012,.5,.022);
  const kiosk=yard(art,336.15,-469.59,-.10),ky=kiosk.grade(0,0);
  kiosk.box(0,0,.73,.29,.36,ky+.049,'#c7bca5');
  kiosk.box(0,0,.81,.37,.054,ky+.404,blue,'metal');
  kiosk.box(-.034,-.151,.52,.023,.171,ky+.174,'#657e7e','glass');
  kiosk.box(-.035,-.163,.474,.022,.026,ky+.308,warm,'lamp');
  for(const p of [[334.66,-472.05],[335.17,-479.02],[337.68,-471.13],[336.61,-469.16]] as Ring)
    poleLight(art,...p,.78);
  const q=yard(art,352.38,-475.99,-.064),y=q.grade(0,0);
  for(const [i,u] of [-3.72,-1.18,1.15,3.54].entries()){
    q.box(u,2.4,.56,.12,.065,y+.158,'#94998a','metal');
    q.box(u,2.446,.56,.023,.101,y+.217,'#a8ad9b','metal');
    q.box(u-.48,2.2,.052,.053,.45,y+.105,metal);
    q.box(u-.48,2.2,.29,.034,.099,y+.49,i%2===0?blue:'#9a8059');
    q.box(u-.36,2.0,.61,.044,.016,y+.397,warm,'lamp');
  }
}

export function createJbsFrontageActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  if(site.key!=='bus:jbs')return;
  const crowd=createPedestrians(art,site.center,coverage,[
    {path:footway.slice(1),count:10,speed:.115,offset:.124},
    {path:storefront,count:15,speed:.076,offset:.106},
    {path:[[335.94,-476.38],[336.01,-475.86],[335.93,-475.42]],count:4,speed:.032,offset:.074},
    {path:terminalWalk,count:10,speed:.151,offset:.105},
    {path:[[347.86,-473.83],[350.2,-473.85],[352.55,-473.99],[355.08,-474.10],[356.70,-474.24]],
      count:17,speed:.139,offset:.123},
  ]);
  return {...crowd,maxSpan:66};
}
