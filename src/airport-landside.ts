import { yard, type Yard } from './heritage-district-kit';
import { poleLight, walls, word } from './hitec-facade';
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
  art.grade(q.rectangle(-.61,.70,7.4,6.65),.086,walk);
  art.prism(aeroPlazaOutline,y+.04,.88,'#b2a595','#b2b9b0');
  const names=['MCDONALDS','CAFE','FOOD COURT','AERO PLAZA','RETAIL VILLAGE','UDIPIS UPAHAR'];
  for(const [side,u] of [[-1,-1.51],[1,1.67]]){
    for(let i=0;i<4;i++){
      const v=-.87+i*.95;
      q.box(u,v,.031,.75,.48,y+.18,i%2?'#6c8787':'#758e90','glass');
      q.box(u-.03,v,.029,.54,.285,y+.24,'#c3a982','lamp');
      q.box(u+side*.28,v,.38,.84,.055,y+.80,i%3?'#939b92':'#a7816f','metal');
      if(i%2===0)art.glow(...q.at(u-side*.25,v),y+.62,2.5,3.0);
    }
  }
  const back=walls(art,q.rectangle(0,-1.21,4.2,.080))[2];
  for(let i=0;i<6;i++){
    const u=-2.0+i*.80,low=y+.19;
    q.box(u,-1.14,.71,.043,.50,low,'#668284','glass');
    q.box(u,-1.11,.63,.035,.12,low+.29,'#d2b989','lamp');
    word(back,names[i],(i+.53)/6,y+.746,Math.min(.020,.083/names[i].length),'#ddd2b8',false,.043);
  }
  const entrance=1.47;
  q.box(-.1,entrance,2.28,1.22,.066,y+1.08,'#aab4a8','metal');
  for(const u of [-1.19,1.00])for(const v of [1.07,1.93]){
    q.box(u,v,.046,.049,.99,y+.093,'#a8aaa2');
    q.box(u,v,.16,.14,.032,y+1.00,'#f7e1b5','lamp');
  }
  sign(art,q,-.12,2.10,1.68,y+1.02,'AERO PLAZA');
  for(const u of [-.89,-.21,.50,.91])for(const v of [-.17,.58,1.48,2.50]){
    if(Math.abs(u)<.25&&v>1.4)continue;
    const point=q.at(u,v),floor=art.floor(...point);
    art.cylinder(...point,.088,.086,floor+.087,'#716e5f',9,.019);
    art.cylinder(...point,.106,.023,floor+.171,'#c4a988',10);
    for(const s of [-1,1])q.box(u+.138*s,v,.070,.077,.027,floor+.123,'#7b796b');
    if((v+u)%1>.31){
      art.cylinder(...point,.012,.19,floor+.185,'#79766a',8);
      art.cylinder(...point,.141,.055,floor+.360,u<0?'#a66c5a':'#9c9270',9,.030);
    }
  }
  const [flagX,flagZ]=q.at(.19,3.28),flagY=art.floor(flagX,flagZ);
  art.cylinder(flagX,flagZ,.11,.054,flagY+.083,curb,16);
  art.cylinder(flagX,flagZ,.018,1.49,flagY+.135,'#a9aea4',9);
  for(const [i,hue] of ['#dc9859','#ede9d8','#61855f'].entries()){
    const h=flagY+1.60-i*.118;
    art.surface([[flagX,h,flagZ],[flagX+.55,h-.018,flagZ+.09],[flagX+.55,h-.131,flagZ+.09],
      [flagX,h-.113,flagZ]],hue);
  }
  poleLight(art,...q.at(-2.66,2.64),.83);
  poleLight(art,...q.at(2.76,1.78),.83);
}

function taxiStand(art:SiteArt) {
  const q=yard(art,-370.9,1860.67,.008),y=q.grade(0,0);
  art.grade(q.rectangle(4.22,1.72,10.56,2.88),.089,apron);
  art.grade(q.rectangle(2.88,-.10,7.4,1.0),.096,walk);
  for(const v of [.78,2.01]){
    for(let i=0;i<15;i++){
      const u=-.87+i*.71;
      art.path([q.at(u-.30,v-.19),q.at(u+.27,v-.19)],.019,.096,line);
      if(i%4!==2)parkedCar(art,...q.at(u,v),q.turn+Math.PI,i+5,true);
    }
  }
  for(const [u,caption] of [[.65,'TAXI'],[4.09,'PICK UP'],[7.32,'PUSHPAK']] as const){
    q.box(u,-.15,2.60,.65,.055,y+.53,roof,'metal');
    q.box(u,-.43,2.54,.048,.12,y+.417,glass);
    for(const s of [-1,1]){
      q.box(u+s*1.15,-.18,.042,.047,.53,y+.09,'#929b93');
      art.lamp(...q.at(u+s*.82,-.11),y+.465);
    }
    sign(art,q,u,.185,1.62,y+.387,caption);
  }
  crossing(art,q.at(-2.33,.9),q.at(-.62,.9),.44);
  for(const u of [-1.2,2.2,5.65,8.86])poleLight(art,...q.at(u,2.86),.94);
}

export function createAirportLandside(terrain:TerrainField) {
  const art=new SiteArt({id:'airport-landside',center:[-380,1852]},terrain);
  const zones:ParkingBlock[]=[
    {west:-412,east:-384,north:1850.36,south:1856.79,zone:'D1'},
    {west:-377.5,east:-354.6,north:1850.56,south:1856.31,zone:'D2'},
    {west:-411,east:-384,north:1858.89,south:1866.15,zone:'D3'},
    {west:-357.1,east:-347.3,north:1860.36,south:1866.21,zone:'D4'},
    {west:-411.8,east:-400.2,north:1840.34,south:1846.69,zone:'D5'},
    {west:-362.4,east:-346.0,north:1839.89,south:1846.18,zone:'D6'},
  ];
  zones.forEach((zone,index)=>parkingBlock(art,zone,index));
  foodCourt(art);
  taxiStand(art);
  for(const x of [-407.2,-397.5,-388.2,-365.0,-357.2]){
    crossing(art,[x,1857.27],[x,1858.30],.52);
  }
  return art.finish({value:1});
}
