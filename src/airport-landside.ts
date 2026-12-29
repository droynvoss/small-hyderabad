import { Group } from 'three';
import { installParking } from './street-parking';
import { yard, type Yard } from './heritage-district-kit';
import { pushpakApproach, pushpakExit } from './rgia-pushpak.mjs';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { addAirportApproach, addForecourtGarden, addKartainment } from './rgia-forecourt';
import { SiteArt, type Ring } from './site-model-kit';
import type { TerrainField } from './terrain';
import type { MapPoint } from './transit-data';

const apron='#929696',curb='#d1c8b3',walk='#bfc0ac',plant='#87936e';
const line='#ded9c9',roof='#b8bdb1';
const carPaint=['#dfded6','#c7cac5','#606d71','#a9aeb2','#ddd1b9','#744d50','#818c8a','#5f737a'];

export const aeroPlazaOutline:Ring=[
  [-379.63,1862.26],[-374.38,1862.27],[-374.17,1867.41],[-375.72,1867.86],
  [-375.88,1864.51],[-378.03,1864.48],[-377.99,1867.82],[-379.57,1867.90],
];

function parkedCar(art:SiteArt,x:number,z:number,angle:number,seed:number,taxi=false) {
  const length=seed%5===2?.47:.425;
  art.parkVehicle('car',x,z,angle,length,.128,carPaint[seed%(taxi?2:carPaint.length)]);
  if(taxi)art.box(x,z,.043,.066,.029,art.floor(x,z)+.128+length*.45,'#d4b373',-angle);
}

type ParkingBlock={west:number;east:number;north:number;south:number;zone:string;edge?:number};
function* parkingBlock(art:SiteArt,{west,east,north,south,zone,edge}:ParkingBlock,index:number) {
  // The southern two lots taper with the approach ramps. Leave room at
  // each end for a circulating lane, even on the shortest rows.
  const limit=(x:number)=>Math.min(south,edge===undefined?south:
    edge<0?1863.18+(x-west)*.386:1862.29+(east-x)*.43);
  const q=yard(art,west,north),w=east-west;
  const outline:Ring=[[west,north],[east,north]];
  for(let i=0;i<=12;i++){
    const x=east-w*i/12;
    outline.push([x,limit(x)]);
  }
  art.grade(outline,.115,apron);
  art.path([...outline,outline[0]],.045,.123,curb);
  const count=Math.floor((w-.46)/1.69),step=(w-.46)/count;
  for(let col=0;col<count;col++){
    const u=.23+(col+.5)*step;
    const d=Math.min(limit(west+u-.71),limit(west+u+.71))-north;
    const rows=Math.floor((d-.92)/.336);
    if(rows<1)continue;
    const length=rows*.336,mid=.46+length/2;
    art.grade(q.rectangle(u,mid,.285,length),.148,curb);
    art.grade(q.rectangle(u,mid,.232,length-.06),.156,plant);
    for(let j=0;j<rows;j++){
      const v=.628+j*.336;
      for(const side of [-1,1]){
        art.path([q.at(u+side*.15,v-.168),q.at(u+side*.65,v-.168)],.016,.127,line);
        const seed=index*117+col*23+j*71+(side>0?5:0);
        if(seed%11<5)parkedCar(art,...q.at(u+side*.404,v),side>0?Math.PI:0,seed);
      }
    }
    for(let j=0;j<Math.floor(length/.92);j++){
      const seed=col*7+j*13+index;
      art.tree(...q.at(u,.92+j*.92),.83+(seed%6)*.061,['#52724c','#406650','#608052','#466d47'][seed%4]);
    }
    yield;
    if(col%4===1)poleLight(art,...q.at(u,.49+length),.97);
    if(col%3===0&&d>3.3){
      const lane=u+step/2;
      const dir=col%2?1:-1;
      const v=mid+dir*.17;
      art.path([q.at(lane,mid-dir*.2),q.at(lane,v)],.034,.126,line);
      art.path([q.at(lane-.10,mid),q.at(lane,v),q.at(lane+.10,mid)],.032,.127,line);
    }
  }
  sign(art,q,.51,.23,.65,q.grade(.51,.23)+.48,zone);
}

function sign(art:SiteArt,q:Yard,u:number,v:number,w:number,y:number,title:string) {
  const points=q.rectangle(u,v,w,.071);
  for(const side of [-1,1]){
    const a=u+side*w*.39;
    const low=q.grade(a,v);
    q.box(a,v,.032,.032,y-low,low,'#48565b');
  }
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
  art.flag([flagX,flagY+1.60,flagZ],.55,.35,.17,'india');
  roofEdge(art,aeroPlazaOutline,y+1.187,'#8d968d',.096);
  // The upper terraces face into the courtyard. Keep the middle open.
  for(const side of [-1,1]){
    const u=side*1.82;
    q.box(u,1.62,1.17,2.84,.048,y+1.144,'#ac9273');
    for(let j=0;j<6;j++){
      const v=.44+j*.455;
      q.box(u+side*.43,v,.156,.39,.111,y+1.19,plant);
      q.box(u-side*.43,v,.047,.039,.277,y+1.19,'#72695b');
      q.box(u,v,1.08,.053,.047,y+1.47,'#dfc9a2');
    }
    for(const du of [-.43,.43])q.box(u+du,1.58,.043,2.65,.06,y+1.438,'#766456');
    for(const v of [.78,1.57,2.36]){
      q.box(u,v,.26,.17,.075,y+1.192,'#e1d8c2');
      for(const dv of [-.15,.15])q.box(u,v+dv,.197,.073,.061,y+1.194,'#745c4e');
    }
    // Twin entrance frames and illuminated tenant panels.
    q.box(u,3.33,1.49,.114,.204,y+.83,'#42595b');
    const fascia=edgeFacing(walls(art,q.rectangle(u,3.33,1.49,.114)),0,1);
    word(fascia,side<0?'FOOD COURT':'DINING',.5,y+.94,.027,'#ffecca',false,.025,'lamp');
    q.box(u,3.49,1.46,.46,.047,y+.497,'#789492','roof-glazing');
    for(const dx of [-.61,.61])q.box(u+dx,3.57,.041,.045,.416,y+.084,'#545e5b');
    art.glow(...q.at(u,3.68),y+.53,2.3,5);
    for(const v of [-1.74,-1.21,-.68]){
      q.box(u,v,1.22,.436,.04,y+1.144,'#637c82','roof-glazing');
      q.box(u,v,.027,.44,.044,y+1.146,'#a6b3ae');
    }
  }
  q.box(0,3.86,5.63,.305,.046,y+.078,curb);
  for(let i=-5;i<=5;i++)q.box(i*.46,3.86,.047,.046,.147,y+.119,'#616c64');
  for(const u of [-.46,.46])art.glow(...q.at(u,1.62),y+.58,2.12,4);
  for(const u of [-2.95,2.97])for(const v of [-2.37,1.69])poleLight(art,...q.at(u,v),.83);
}

function pushpakStand(art:SiteArt){
  // Hang the two boarding signs from the outer edge of the terminal canopy.
  const deck=yard(art,-377.9,1874.09,-.0176);
  const base=deck.grade(0,0)-.1;
  for(const u of [-3.55,3.65]){
    for(const dx of [-.88,.88])deck.box(u+dx,-1.69,.036,.42,.041,base+1.916,'#687778','metal');
    deck.box(u,-1.91,2.21,.076,.246,base+1.742,'#265e52');
    const face=edgeFacing(walls(art,deck.rectangle(u,-1.91,2.21,.076)),0,-1);
    word(face,u<0?'PUSHPAK PICKUP':'PUSHPAK DROP OFF',.5,base+1.865,.031,'#fff1cd',false,.012,'lamp');
  }

  // Passenger level by the terminal glass, clear of the two column rows.
  art.passengerWalk(deck.point(-14.7,-.82,base+.072),deck.point(14.7,-.82,base+.072),30,'airport');
  const q=yard(art,-364.46,1858.33),{at,box,grade,rectangle}=q;
  // The inbound bus empties on the upper deck and lays over at the west
  // end. The east end is the starting point for city-bound departures.
  for(const lane of [pushpakApproach,pushpakExit])art.path(lane,.56,.109,'#858b87');
  art.grade(rectangle(0,-.15,7.43,.80),.113,'#858b87');
  art.grade(rectangle(0,.83,7.28,1.13),.137,'#d0c8b4');
  art.path([at(-3.63,.295),at(3.63,.295)],.065,.151,'#f0bc50');
  for(let i=0;i<24;i++){
    const x=-3.58+i*.31;
    art.path([at(x,.23),at(x+.148,.23)],.05,.15,i%2?'#f5e6ba':'#474e50');
  }
  for(const side of [-1,1]){
    const u=side*1.69,y=grade(u,.92);
    for(const v of [-.215,.205])art.path([at(u-1.06,v),at(u+1.06,v)],.025,.13,'#f8e4a6');
    for(const x of [u-1.06,u+1.06])art.path([at(x,-.215),at(x,.205)],.023,.13,line);
    box(u,.861,3.19,1.02,.055,y+.585,'#e4dfcd','metal');
    box(u,.366,3.21,.064,.09,y+.532,'#228162');
    for(let i=0;i<4;i++){
      const x=u-1.482+i*.988;
      for(const z of [.48,1.23])box(x,z,.046,.047,.46,y+.13,'#40535a','metal');
      box(x,.86,.04,1.016,.022,y+.64,'#b0bcb6');
      if(i===3)continue;
      box(x+.497,.86,.913,.59,.016,y+.644,'#537580','roof-glazing');
      box(x+.497,1.215,.913,.031,.323,y+.201,'#799c9e','glass');
      box(x+.497,1.185,.912,.02,.048,y+.325,'#397c69');
      box(x+.497,.77,.58,.038,.018,y+.565,'#fff3cf','lamp');
      for(const dx of [.24,.7])box(x+dx,1.05,.047,.112,.053,y+.137,'#475754');
      box(x+.467,1.05,.70,.122,.028,y+.19,'#987452');
    }
    sign(art,q,u,1.35,2.66,y+.448,side<0?'PUSHPAK':'AIRPORT LINER');
    const fascia=edgeFacing(walls(art,rectangle(u,.366,3.21,.064)),0,-1);
    word(fascia,side<0?'PUSHPAK':'AIRPORT LINER',.5,y+.576,.014,'#fff2ce',false,.013,'lamp');
    art.glow(...at(u,.768),y+.51,2.9,6);
  }
  // Ticket counter, queue rails, passengers and luggage.
  const y=grade(0,.88);
  box(0,.93,.52,.62,.393,y+.14,'#386d67');
  box(0,.61,.44,.025,.165,y+.316,'#426071','glass');
  box(0,.566,.488,.12,.038,y+.28,curb);
  box(0,.89,.68,.78,.058,y+.54,'#d8d7c9');
  for(const u of [-.58,.58]){
    for(const v of [.56,.95,1.28])box(u,v,.022,.022,.118,y+.14,'#566466');
    box(u,.92,.02,.74,.018,y+.24,'#94a7a4');
  }
  for(const side of [-1,1]){
    const point=(u:number)=>q.point(side*u,.742,grade(side*u,.742)+.14);
    art.passengerWalk(point(.74),point(3.37),6,'airport');
  }
  crossing(art,[-372.26,1857.19],[-372.26,1858.18],.59);
  art.path([[-373.12,1859.21],[-370.69,1859.21],[-368,1859.31]],.41,.129,walk);
}

function taxiStand(art:SiteArt) {
  const q=yard(art,-370.9,1860.67),y=q.grade(0,0);
  art.grade(q.rectangle(1.18,1.15,3.91,2.88),.117,apron);
  for(const v of [.78,2.01]){
    for(let i=0;i<5;i++){
      const u=-.42+i*.73;
      art.path([q.at(u-.34,v-.19),q.at(u+.32,v-.19)],.019,.125,line);
      if(i%4!==2)parkedCar(art,...q.at(u,v),Math.PI,i+5,true);
    }
  }
  q.box(.84,-.44,2.53,.65,.055,y+.53,roof,'metal');
  for(const s of [-1,1]){
    q.box(.84+s*1.05,-.48,.042,.047,.45,y+.09,'#627671');
    q.box(.84+s*.57,-.43,.46,.13,.056,y+.166,'#798c86');
    art.lamp(...q.at(.84+s*.67,-.42),y+.465);
  }
  sign(art,q,.84,-.11,1.5,y+.39,'TAXI');
  crossing(art,q.at(-2.33,.9),q.at(-.62,.9),.44);
  for(const u of [-1.2,2.2])poleLight(art,...q.at(u,2.86),.94);
  pushpakStand(art);
}

function parkingRow(art:SiteArt,x:number,z:number,bays:number,covered=false){
  const q=yard(art,x,z),w=bays*.34;
  art.grade(q.rectangle(0,0,w,.6),.116,apron);
  for(let i=0;i<=bays;i++){
    const u=i*.34-w*.5;
    art.path([q.at(u,-.27),q.at(u,.27)],.015,.126,line);
    if(i<bays&&i%5!==2)parkedCar(art,...q.at(u+.17,0),Math.PI/2,i+Math.abs(Math.floor(x)));
    if(covered&&(i%4===0||i===bays)){
      const y=q.grade(u,.24);
      q.box(u,.24,.034,.038,.39,y+.12,'#687676');
      if(i){
        const start=Math.floor((i-1)/4)*1.36-w*.5;
        q.box((start+u)/2,0,u-start-.012,.72,.042,y+.505,'#536f80','metal');
        q.box((start+u)/2,0,u-start-.012,.024,.015,y+.548,'#c0c8bf');
      }
    }
  }
}

// Keep the GA drop-off between the service cabins and the north facade.
// The access spur meets the approach at the end of the elevated ramp.
function aviationDrive(art:SiteArt){
  const q=yard(art,-357,1878.2);
  art.grade(q.rectangle(0,.40,7.5,1.42),.092,'#adb0a5');
  const drive:Ring=[[-349.57,1866.30],[-350.37,1868.73],[-350.43,1872.99],[-350.47,1877.33],
    [-351.08,1878.18],[-359.52,1878.22],[-360.25,1877.58],[-360.25,1874.83],
    [-359.45,1873.87],[-351.35,1873.86],[-350.43,1872.99]];
  art.path(drive,.77,.118,'#767f7c');
  art.path(drive,.024,.125,'#debf72');
  art.grade(q.rectangle(0,.73,4.18,.56),.135,curb);
  art.grade(q.rectangle(-.18,-2.46,7.92,1.03),.06,'#a5ad96');
  for(const x of [-359.16,-353.66]){
    art.grade(yard(art,x,1872.35).rectangle(0,0,1.32,1.04),.075,plant);
    art.tree(x,1872.32,.77,'#416d43',false,'canopy');
  }
  parkingRow(art,-358.01,1874.75,8);
  parkingRow(art,-353.31,1874.75,9);
  parkingRow(art,-359.1,1875.68,4,true);
  for(const x of [-360.94,-353.3,-351.36]){
    for(const z of [1877.54,1878.98]){
      art.grade(yard(art,x,z).rectangle(0,0,.37,.39),.134,plant);
      art.tree(x,z,.78,'#45674c',true,'canopy');
    }
  }
  for(const x of [-360.94,-353.32])poleLight(art,x,1878.52,.73);
  art.glow(-357,1878.68,art.floor(-357,1878.68)+.61,2.6,3);
  for(let i=0;i<7;i++)art.path([[-350.81,1870.04+i*.105],[-350.04,1870.04+i*.105]],.048,.129,line);
  sign(art,q,5.66,-7.89,1.18,q.grade(5.66,-7.89)+.38,'PRIVATE');
}

function officeGrounds(art:SiteArt){
  const q=yard(art,-327.48,1856.6);
  // The internal aisles in the street tile serve the three strips of parking.
  for(const z of [1855,1856.48,1857.99])parkingRow(art,-327.45,z,14);
  for(const x of [-335.9,-331.03,-323.92,-319.3]){
    for(const z of [1853.12,1858.95,1860.85]){
      art.tree(x,z,.90,'#557845',true,'canopy');
    }
  }
  for(const z of [1848.12,1853.08,1859.73]){
    art.path([[-337.29,z],[-330.88,z]],.3,.08,walk);
    art.path([[-324.1,z],[-318.08,z]],.3,.08,walk);
    poleLight(art,-336.03,z,.84);
    poleLight(art,-318.17,z,.84);
  }
  art.path([[-337.29,1848.12],[-337.29,1859.73]],.32,.081,walk);
  art.path([[-318.08,1848.12],[-318.08,1859.73]],.32,.081,walk);
  for(const u of [-6.18,5.28]){
    art.grade(q.rectangle(u,0,1.68,1.29),.059,'#799261');
    for(let i=0;i<4;i++)art.rock(...q.at(u-.53+i*.35,0),.19,.16,q.grade(u,0)+.105,'#507149',i,'canopy');
  }
  art.path([[-313.83,1855.51],[-308.34,1855.51]],.4,.079,walk);
  parkingRow(art,-312.93,1851.32,5,true);
  parkingRow(art,-309.34,1851.31,6);
  parkingRow(art,-309.4,1854.85,6);
  for(const x of [-313.8,-312.34,-308.94,-308.13])art.tree(x,1855.48,.82,'#487856',true,'canopy');
  for(const x of [-313.6,-310.71,-306.19])poleLight(art,x,1860.13,.95);
  for(let i=0;i<9;i++){
    art.tree(-315.53,1845.98+i*1.54,.82+(i%3)*.099,'#466d47',false,'canopy');
    art.tree(-337.99,1847.95+i*1.44,.86+(i%2)*.16,'#548055',false,'canopy');
    art.tree(-335.32+i*1.23,1847.42,.93,'#426a40',false,'canopy');
  }
  art.grade(q.rectangle(-4.76,-13.55,6.8,4.8),.045,'#839862');
  art.path([[-336.5,1840.42],[-336.5,1845.75],[-329,1845.75],[-329,1840.42],[-336.5,1840.42]],.21,.071,walk);
  for(let i=0;i<10;i++){
    art.tree(-336.99+i*.97,1846.13,.95+(i%3)*.08,'#4c7848',false,'canopy');
    art.tree(-336.99+i*.97,1839.7,.93,'#5a7a47',false,'canopy');
  }
  art.path([[-336.5,1845.75],[-337.29,1848.12]],.24,.071,walk);
  art.path([[-313.83,1849.76],[-306.04,1849.76]],.33,.068,walk);
  art.glow(-309.71,1859.11,art.floor(-309.71,1859.11)+.66,2.8,4.6);
}

function serviceCourt(art:SiteArt){
  // Connect the detached workshops to the eastern service road.
  art.path([[-272.25,1835.09],[-285.81,1835.09],[-285.81,1847.88],
    [-268.75,1847.88],[-268.75,1835.09],[-272.25,1835.09]],.72,.071,'#898f86');
  art.path([[-268.75,1847.88],[-267.12,1847.88],[-265.46,1846.67],[-265.46,1826.54]],.91,.073,'#808881');
  art.grade(yard(art,-278.37,1841.27).rectangle(0,0,12.54,10.57),.047,'#b1b39f');
  parkingRow(art,-279.55,1845.12,7,true);
  parkingRow(art,-279.55,1843.31,7);
  for(let i=0;i<9;i++)art.tree(-267.63,1835.92+i*1.39,.97+(i%3)*.11,'#436d49',false,'canopy');
  for(const z of [1836.7,1841.56,1846.41])poleLight(art,-269.48,z,1.1);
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

// Work in short slices and yield to input between lots and spatial batches.
// Publish only complete models so navigation cannot expose unfinished geometry.
export async function buildAirportDetail<T>(steps:Generator<void,T>,signal:AbortSignal,waitForMotion:()=>Promise<void>|undefined){
  // Consecutive scheduler yields can still run several batches before the
  // browser paints. Limit forecourt and cargo work to one slice per frame.
  const sliceMs=3;
  await waitForMotion();
  let deadline=performance.now()+sliceMs;
  for(;;){
    signal.throwIfAborted();
    const next=steps.next();
    if(next.done)return next.value;
    if(performance.now()<deadline)continue;
    await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
    await waitForMotion();
    deadline=performance.now()+sliceMs;
  }
}

export function* createAirportLandside(terrain:TerrainField,signal:AbortSignal,coverage={value:1}) {
  const art=new SiteArt({id:'airport-landside',center:[-380,1852]},terrain,26);
  const zones:ParkingBlock[]=[
    {west:-408.37,east:-381.48,north:1850.41,south:1856.52,zone:'D1'},
    {west:-377.64,east:-354.37,north:1850.91,south:1855.97,zone:'D2'},
    {west:-408.86,east:-382.41,north:1859.17,south:1866.93,edge:-1,zone:'D3'},
    {west:-366.21,east:-349.49,north:1860.34,south:1868.56,edge:1,zone:'D4'},
    {west:-371.25,east:-366.96,north:1864.17,south:1867.85,zone:'D7'},
    {west:-411.8,east:-400.2,north:1840.34,south:1846.69,zone:'D5'},
    {west:-362.4,east:-346.0,north:1839.89,south:1846.18,zone:'D6'},
    {west:-413.8,east:-401.5,north:1804.5,south:1812.4,zone:'E9'},
    {west:-400.6,east:-390.7,north:1804.5,south:1812.4,zone:'E10'},
    {west:-351.12,east:-346.91,north:1850.01,south:1855.19,zone:'EAST'},
    {west:-386.1,east:-380.0,north:1840.1,south:1846.0,zone:'P4'},
  ];
  for(const [index,zone] of zones.entries())yield* parkingBlock(art,zone,index);
  foodCourt(art);
  yield;
  taxiStand(art);
  yield* addAirportApproach(art);
  yield;
  addForecourtGarden(art);
  yield;
  const karts=addKartainment(art);
  yield;
  chargingBays(art);
  aviationDrive(art);
  yield;
  officeGrounds(art);
  yield;
  serviceCourt(art);
  yield;
  // A central, planted pedestrian spine connects both parking banks to the plaza.
  art.grade([[-381.41,1849.48],[-377.85,1849.51],[-377.85,1856.85],[-381.41,1856.98]],.114,walk);
  for(const x of [-380.96,-378.35]){
    art.path([[x,1849.88],[x,1856.45]],.52,.132,plant);
    for(let i=0;i<6;i++)art.tree(x,1850.26+i*1.14,.89,'#497450',i%3===0);
  }
  for(const x of [-380.17,-379.19])art.path([[x,1849.66],[x,1856.79]],.072,.14,'#b19977');
  for(const x of [-407.2,-397.5,-388.2,-379.67,-357.2]){
    crossing(art,[x,1857.27],[x,1858.30],.52);
  }
  const spine=(z:number):[number,number,number]=>[-379.67,art.floor(-379.67,z)+.116,z];
  art.passengerWalk(spine(1849.73),spine(1856.74),10,'airport');
  art.passengerWalk([-373.04,art.floor(-373.04,1859.21)+.13,1859.21],
    [-368.13,art.floor(-368.13,1859.31)+.13,1859.31],7,'airport');
  const group=new Group();
  yield* art.finishBatches(group,coverage);
  if(art.parkedVehicles)installParking(group,art.parkedVehicles,coverage,signal);
  karts.group.position.copy(group.position).negate();
  group.add(karts.group);
  return {group,karts};
}
