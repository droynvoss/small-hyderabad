import { yard, type Yard } from './heritage-district-kit';
import { poleLight, walls, word } from './hitec-facade';
import { addAirportApproach, addForecourtGarden, addKartainment } from './rgia-forecourt';
import { SiteArt, type Ring } from './site-model-kit';
import type { TerrainField } from './terrain';
import type { MapPoint } from './transit-data';

const apron='#929696',curb='#d1c8b3',walk='#bfc0ac',plant='#87936e';
const line='#ded9c9',glass='#648085',roof='#b8bdb1';
const carPaint=['#dfded6','#c7cac5','#606d71','#a9aeb2','#ddd1b9','#744d50','#818c8a','#5f737a'];

export const aeroPlazaOutline:Ring=[
  [-379.63,1862.26],[-374.38,1862.27],[-374.17,1867.41],[-375.72,1867.86],
  [-375.88,1864.51],[-378.03,1864.48],[-377.99,1867.82],[-379.57,1867.90],
];

function parkedCar(art:SiteArt,x:number,z:number,angle:number,seed:number,taxi=false) {
  const q=yard(art,x,z,angle),y=q.grade(0,0)+.082;
  const color=taxi?carPaint[seed%2]:carPaint[seed%carPaint.length],long=seed%5===2;
  const length=long?.495:.425;
  q.box(0,0,length,.187,.087,y+.030,color);
  q.box(-.023,0,long?.287:.235,.157,.047,y+.118,glass,'glass');
  q.box(-.042,0,.154,.151,.013,y+.165,color);
  for(const v of [-.083,.083]){
    q.box(length*.505,v*.79,.016,.042,.017,y+.077,'#e8dfc8');
    q.box(-length*.505,v*.80,.016,.039,.021,y+.076,'#a65b54');
    for(const u of [-.135,.132])q.box(u,v*1.09,.076,.023,.061,y,'#454b4b');
  }
  if(taxi)q.box(-.038,0,.043,.066,.029,y+.175,'#d4b373');
}

type ParkingBlock={west:number;east:number;north:number;south:number;zone:string};
function parkingBlock(art:SiteArt,{west,east,north,south,zone}:ParkingBlock,index:number) {
  const q=yard(art,(west+east)*.5,(north+south)*.5,-.015),w=east-west,d=south-north;
  art.grade(q.rectangle(0,0,w,d),.076,apron);
  for(let col=0;col<Math.floor((w-.56)/1.68);col++){
    const u=-w*.5+.78+col*1.68;
    const median=q.rectangle(u,0,.23,d-.64);
    art.grade(median,.111,plant);
    for(let j=0;j<Math.floor((d-.56)/.36);j++){
      const v=-d*.5+.39+j*.36;
      for(const side of [-1,1]){
        art.path([q.at(u+side*.15,v-.18),q.at(u+side*.62,v-.18)],.017,.086,line);
        const seed=index*117+col*23+j*71+(side>0?11:0);
        if(seed%11<5)parkedCar(art,...q.at(u+side*.39,v),q.turn+(side>0?0:Math.PI),seed);
      }
    }
    for(let j=0;j<Math.floor(d/1.55);j++){
      art.tree(...q.at(u,-d*.5+.70+j*1.50),.31+(col%4)*.07,col%3===0?'#748863':'#6d8163');
    }
    if(col%6===2)poleLight(art,...q.at(u,d*.5-.31),1.0);
  }
  const at=q.at(-w*.5+.31,-d*.5+.15),y=art.floor(...at);
  sign(art,q,-w*.5+.31,-d*.5+.15,.52,y+.46,zone);
}

function sign(art:SiteArt,q:Yard,u:number,v:number,w:number,y:number,title:string) {
  const points=q.rectangle(u,v,w,.071);
  art.prism(points,y,.22,'#57717b','#8b9994');
  word(walls(art,points)[2],title,.5,y+.125,Math.min(.041,w/(title.length*6.2)),'#f6e5c3',false,.024,'lamp');
}

function crossing(art:SiteArt,a:MapPoint,b:MapPoint,width:number) {
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const q=yard(art,(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(dz,dx));
  for(let i=0;i<Math.floor(length/.15);i++)art.grade(q.rectangle(-length*.5+.07+i*.15,0,.064,width),.135,'#dddace');
}

function foodCourt(art:SiteArt) {
  const q=yard(art,-376.93,1864.53,-.016),y=q.grade(0,0);
  art.grade(q.rectangle(.02,.38,6.9,6.80),.084,'#b2b6ad');
  art.prism(aeroPlazaOutline,y+.04,1.10,'#656d68','#babdb2');
  const faces=walls(art,aeroPlazaOutline);
  const stores=['FOOD TIME','RATNADEEP','SIP OF SKY','BARLEY AND GRAPES','MCDONALDS','BUFFALO WILD WINGS'];
  for(const [index,face] of faces.entries()){
    const bays=Math.max(2,Math.round(face.length/.49));
    face.ledge(.016,.984,y+.46,y+.51,.13,'#919b93');
    face.ledge(.012,.988,y+.815,y+.847,.085,'#a6afa4');
    face.panel(.018,.982,y+.855,y+1.11,'#787c6f','metal',.019);
    for(let i=0;i<bays;i++){
      const a=(i+.05)/bays,b=(i+.94)/bays,t=(a+b)/2;
      face.panel(a,b,y+.105,y+.444,i%3?'#6f8888':'#8d9b92','glass',.026);
      face.panel(a,b,y+.535,y+.80,'#697d80','glass',.025);
      face.panel(t-.014/face.length,t+.014/face.length,y+.125,y+.785,'#a9b0a4','metal',.032);
      face.panel(a+.005,b-.005,y+.113,y+.157,'#9ea89c','solid',.036);
      face.panel(a,a+.013,y+.861,y+1.11,'#8b8e80','metal',.025);
      if(i%4===1){
        face.ledge(a,b,y+.48,y+.52,.19,'#819590');
        word(face,stores[(index+i)%stores.length],t,y+.594,Math.min(.018,.082/stores[(index+i)%stores.length].length),'#fff0cf',false,.043,'lamp');
      }
    }
  }
  // Continuous dining galleries above the open seating court.
  for(const [side,u,caption] of [[-1,-1.00,'BARLEY AND GRAPES'],[1,1.06,'SIP OF SKY']] as const){
    q.box(u,.98,.31,3.76,.070,y+.505,'#a1a89a','metal');
    q.box(u-side*.164,.98,.019,3.71,.146,y+.583,'#78918c','glass');
    q.box(u-side*.175,.98,.030,3.74,.027,y+.73,'#afb7ab','metal');
    const fascia=walls(art,q.rectangle(u,1.66,.063,1.2))[side===1?3:1];
    word(fascia,caption,.5,y+.953,Math.min(.023,.24/caption.length),'#e7d5b0');
    for(let i=0;i<10;i++){
      const v=-.65+i*.35;
      q.box(u-side*.175,v,.026,.035,.16,y+.58,'#a2aca3');
      const y0=q.grade(u,v);
      q.box(u-side*.17,v,.035,.033,y+.49-y0,y0,'#667972');
      art.beam(q.point(u-side*.02,v,y+.39),q.point(u-side*.19,v,y+.52),.022,'#8d9c91');
      if(i%2===0)q.box(u-side*.107,v,.029,.141,.016,y+.48,'#f3deb4','lamp');
    }
    for(let i=0;i<8;i++){
      const v=.28+i*.35,low=q.grade(u*.70,v);
      const [x,z]=q.at(u*.72,v);
      q.box(u*.76,v,.24,.22,.07,low+.108,'#bdb198');
      if(i%2===0){
        q.box(u*.76+.17,v-.018,.06,.083,.082,low+.091,'#777d68');
        q.box(u*.76-.17,v+.02,.062,.08,.081,low+.091,'#777d68');
        art.cylinder(x,z,.012,.23,low+.15,'#73776c',8);
        art.cylinder(x,z,.172,.072,low+.375,side===1?'#b85241':'#aa493f',10,.025);
        art.cylinder(x,z,.170,.014,low+.374,'#c46b54',10);
      }else{
        art.cylinder(x,z,.083,.083,low+.086,'#826b55',9,.112);
        art.tree(x,z,.30,'#708d63');
      }
    }
  }
  for(let i=0;i<21;i++){
    const v=.03+i*.151;
    art.path([q.at(-.32,v),q.at(.32,v)],.012,.097,i%5===0?'#949e91':'#abb0a4');
  }
  for(const [u,v] of [[-.88,3.13],[.92,3.13],[-.53,-.06],[.59,-.08]]){
    const [x,z]=q.at(u,v),low=art.floor(x,z);
    art.cylinder(x,z,.105,.104,low+.087,'#8f745c',11,.139);
    art.tree(x,z,.49,'#6c885d');
    art.glow(x,z,low+.55,1.55,1.8);
  }
  const court=walls(art,q.rectangle(0,.001,2.14,.071))[2];
  court.panel(.265,.735,y+.55,y+.89,'#343d40','solid',.121);
  court.panel(.29,.71,y+.579,y+.855,'#566a73','glass',.138);
  word(court,'AERO PLAZA',.5,y+1.169,.037,'#fff2d6',false,.090,'lamp');
  const front=walls(art,q.rectangle(.03,-2.28,5.03,.055))[0];
  word(front,'AERO PLAZA',.51,y+1.166,.040,'#f7e9cf',false,.054,'lamp');
  q.box(.02,-2.68,2.59,.83,.065,y+.485,'#9ba49a','metal');
  for(const u of [-1.20,1.24])q.box(u,-2.89,.063,.066,.46,y+.086,'#82918b');
  for(let i=0;i<4;i++){
    const v=-3.08+i*.12;
    q.box(0,v,1.12,.15,.020+i*.025,q.grade(0,v)+.074,'#c9c9bb');
  }
  const [flagX,flagZ]=q.at(.19,-1.19),flagY=y+1.12;
  art.cylinder(flagX,flagZ,.11,.054,flagY+.083,curb,16);
  art.cylinder(flagX,flagZ,.018,1.49,flagY+.135,'#a9aea4',9);
  for(const [i,hue] of ['#dc9859','#ede9d8','#61855f'].entries()){
    const h=flagY+1.60-i*.118;
    art.surface([[flagX,h,flagZ],[flagX+.55,h-.018,flagZ+.09],[flagX+.55,h-.131,flagZ+.09],
      [flagX,h-.113,flagZ]],hue);
  }
  for(const u of [-2.95,2.97])for(const v of [-2.37,1.69])poleLight(art,...q.at(u,v),.83);
}

function taxiStand(art:SiteArt) {
  const q=yard(art,-370.9,1860.67,.008),y=q.grade(0,0);
  art.grade(q.rectangle(1.18,1.15,3.91,2.88),.089,apron);
  art.grade(q.rectangle(4.78,-1.11,9.46,.50),.096,walk);
  for(const v of [.78,2.01]){
    for(let i=0;i<6;i++){
      const u=-.42+i*.51;
      art.path([q.at(u-.30,v-.19),q.at(u+.27,v-.19)],.019,.096,line);
      if(i%4!==2)parkedCar(art,...q.at(u,v),q.turn+Math.PI,i+5,true);
    }
  }
  for(const [u,v,caption] of [[.65,-.75,'TAXI'],[6.72,-.73,'PICK UP'],[8.26,-1.13,'PUSHPAK D']] as const){
    q.box(u,v,1.90,.57,.055,y+.53,roof,'metal');
    q.box(u,v-.24,1.84,.048,.12,y+.417,glass);
    for(const s of [-1,1]){
      q.box(u+s*.81,v-.18,.042,.047,.45,y+.09,'#929b93');
      q.box(u+s*.56,v+.10,.46,.13,.042,y+.25,'#798c86');
      art.lamp(...q.at(u+s*.63,v-.11),y+.465);
    }
    sign(art,q,u,v+.28,1.54,y+.387,caption);
  }
  crossing(art,q.at(-2.33,.9),q.at(-.62,.9),.44);
  for(const u of [-1.2,2.2,5.65,8.86])poleLight(art,...q.at(u,2.86),.94);
  for(const u of [6.70,8.18,9.65]){
    const v=-2.20,base=q.grade(u,v)+.09;
    art.grade(q.rectangle(u,v,1.27,.46),.093,'#969d94');
    q.box(u,v,1.18,.31,.30,base+.06,'#d3e4dd');
    q.box(u,v,1.10,.317,.106,base+.24,'#386b71','glass');
    q.box(u,v,1.12,.314,.071,base+.106,'#438a7e');
    q.box(u,v,1.13,.314,.033,base+.169,'#d4a75d');
    q.box(u,v,1.06,.284,.045,base+.356,'#e2e5d9');
    for(const x of [-.33,.35])for(const z of [-.158,.158])q.box(u+x,v+z,.14,.043,.125,base,'#394747');
  }
}

function chargingBays(art:SiteArt) {
  const q=yard(art,-351.2,1847.68,-.014);
  art.grade(q.rectangle(0,0,4.62,1.01),.11,'#92a895');
  for(let i=0;i<6;i++){
    const u=(i-2.5)*.68,y=q.grade(u,0)+.12;
    art.path([q.at(u+.30,-.40),q.at(u+.30,.46)],.025,.127,'#e2e4cc');
    q.box(u,-.37,.128,.128,.238,y,'#f0eee5');
    q.box(u,-.295,.082,.020,.097,y+.111,'#4c8b74','glass');
    if(i%3!==1)parkedCar(art,...q.at(u,.07),q.turn+Math.PI,i+3);
  }
  sign(art,q,0,-.49,.65,q.grade(0,-.49)+.39,'EV');
}

export function createAirportLandside(terrain:TerrainField) {
  const art=new SiteArt({id:'airport-landside',center:[-380,1852]},terrain,26);
  const zones:ParkingBlock[]=[
    {west:-412,east:-384,north:1850.36,south:1856.79,zone:'D1'},
    {west:-377.5,east:-357.90,north:1850.56,south:1856.31,zone:'D2'},
    {west:-411,east:-384,north:1858.89,south:1866.15,zone:'D3'},
    {west:-357.1,east:-347.3,north:1860.36,south:1866.21,zone:'D4'},
    {west:-371.25,east:-366.75,north:1864.42,south:1867.75,zone:'D7'},
    {west:-411.8,east:-400.2,north:1840.34,south:1846.69,zone:'D5'},
    {west:-362.4,east:-346.0,north:1839.89,south:1846.18,zone:'D6'},
    {west:-413.8,east:-401.5,north:1804.5,south:1812.4,zone:'E9'},
    {west:-400.6,east:-390.7,north:1804.5,south:1812.4,zone:'E10'},
    {west:-357.5,east:-347.1,north:1849.8,south:1856.4,zone:'EAST'},
    {west:-386.1,east:-380.0,north:1840.1,south:1846.0,zone:'P4'},
  ];
  zones.forEach((zone,index)=>parkingBlock(art,zone,index));
  foodCourt(art);
  taxiStand(art);
  addAirportApproach(art);
  addForecourtGarden(art);
  const karts=addKartainment(art);
  chargingBays(art);
  for(const x of [-407.2,-397.5,-388.2,-365.0,-357.2]){
    crossing(art,[x,1857.27],[x,1858.30],.52);
  }
  const group=art.finish({value:1});
  karts.group.position.copy(group.position).negate();
  group.add(karts.group);
  return {group,karts};
}
