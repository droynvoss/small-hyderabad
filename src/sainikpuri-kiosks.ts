import { edgeFacing, facadeMark, walls, type Wall } from './hitec-facade';
import type { SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const black='#24232a',gold='#f1bd51',ivory='#fff1d4',glass='#445660';
const left=(f:Wall,t:number)=>f.textDirection===1?t:1-t;
function sign(f:Wall,t:number,y:number,w:number,h:number,caption:string,ink:string,d=.01){
  facadeMark(f,caption,left(f,t),y,w,h,d,ink,true,null);
}

// The kiosk on the right of the bank sits well ahead of the steps. Opposite
// Koi, the cold-dessert counter and trailer stand outside the shawarma shop.
// Street View Kp6tTPIHzLiJMa63F66inw and 9_pN1HIElH_J87mXFj6YmQ.
export function foodCourt(art:SiteArt,f:Wall,key:string){
  const angle=Math.atan2(f.nx,f.nz);
  const at=(t:number,d:number):MapPoint=>{
    const [x,,z]=f.point(left(f,t),0,d);
    return [x,z];
  };
  const stall=(t:number,d:number,w:number,depth:number)=>{
    const pos=(u:number,v:number)=>at(t+u/f.length,d+v);
    const a=w/2,b=depth/2;
    const face=edgeFacing(walls(art,[pos(-a,-b),pos(a,-b),pos(a,b),pos(-a,b)]),f.nx,f.nz);
    const y=art.floor(...pos(0,0))+.037;
    const box=(u:number,v:number,low:number,width:number,length:number,h:number,c:string)=>
      art.box(...pos(u,v),width,length,h,y+low,c,angle);
    // Light the serving ledge from under the fascia.
    art.glowAt(face.point(.5,y+.205,.085),.64,.56);
    return {face,box,y};
  };
  if(key==='fifth:2'){
    for(const t of [.13,.225,.34,.49])
      art.parkVehicle('scooter',...at(t,.46),angle+.15,.176,.056,t===.34?'#e5d9bc':'#343a40');
    const {face,box,y}=stall(.838,.424,.318,.206);
    box(0,0,0,.318,.206,.283,black);
    box(0,0,.279,.337,.224,.012,'#404040');
    for(let j=-7;j<=7;j++)box(j*.02,.107,0,.017,.012,.086+(j%3)*.005,'#e3a629');
    face.panel(.048,.952,y+.095,y+.206,'#383a38','metal',.004);
    for(let j=1;j<=5;j++)face.panel(.05,.95,y+.094+j*.018,y+.096+j*.018,'#494942','metal',.006);
    face.ledge(.035,.965,y+.085,y+.094,.031,'#cebda2');
    for(const u of [-.112,-.067,.086,.119])box(u,.126,.094,.02,.019,.03,u>0?'#e4bb57':'#c4532b');
    sign(face,.5,y+.247,.29,.044,'SMOKY DOCKY',gold);
    for(const t of [.1,.9])box((t-.5)*.3,.11,.224,.019,.008,.003,gold);
  }else if(key==='fifth:4'){
    for(const t of [.14,.71])art.parkVehicle('scooter',...at(t,.238),angle-.19,.166,.056,'#363938');
  }else if(key==='fifth:5'){
    const ice=stall(.147,.338,.218,.226);
    ice.box(0,0,0,.218,.226,.266,black);
    ice.box(0,0,.242,.225,.237,.081,'#702656');
    ice.face.panel(.09,.91,ice.y+.116,ice.y+.231,glass,'glass',.004);
    ice.face.ledge(.045,.955,ice.y+.104,ice.y+.116,.028,'#c2bcb4');
    for(const u of [-.074,-.038,.026,.065])ice.box(u,.128,.116,.02,.018,.027,u>0?'#e5989f':'#ffefc6');
    sign(ice.face,.341,ice.y+.287,.131,.038,'KOREAN','#ff81cc',.013);
    sign(ice.face,.813,ice.y+.287,.066,.038,'ICE','#7ce3ff',.013);
    const van=stall(.405,.285,.295,.194);
    for(const s of [-1,1])van.box(s*.083,0,0,.059,.177,.056,black);
    van.box(0,0,.043,.295,.194,.146,'#359a98');
    for(let i=0;i<7;i++){
      const r=(i+.5)/7;
      van.box(0,0,.189+i*.011,.295,.194*Math.sqrt(1-r*r),.011,'#50b6ac');
    }
    van.face.panel(.114,.886,van.y+.091,van.y+.171,'#328885','metal',.003);
    van.face.ledge(.083,.917,van.y+.08,van.y+.089,.023,'#b1d1c3');
    for(const u of [-.118,.118])van.box(u,.098,.055,.019,.009,.01,'#cc4930');
    for(const t of [.64,.93]){
      art.cylinder(...at(t,.19),.037,.065,art.floor(...at(t,.19))+.037,'#ad703f',8,.051);
      art.tree(...at(t,.19),.166,'#487745');
    }
  }else return false;
  return true;
}

export function foodFront(f:Wall,key:string,y:number,h:number){
  const fruit=key==='fifth:4';
  const span=(a:number,b:number)=>[Math.min(left(f,a),left(f,b)),Math.max(left(f,a),left(f,b))] as const;
  const bay=(a:number,b:number,low:number,high:number,c:string,d=.017)=>
    f.panel(...span(a,b),y+low,y+high,c,'glass',d);
  if(fruit){
    bay(.02,.837,.037,.222,glass);
    for(const t of [.021,.203,.394,.62,.837])f.ledge(...span(t,t+.011),y+.032,y+.231,.027,'#cbc0a9');
    for(const t of [.055,.227,.65])for(let i=0;i<3;i++){
      const low=.054+.038*i;
      bay(t,t+.142,low,low+.029,['#d69c60','#b46a46','#edc475'][i],.024);
    }
    f.ledge(...span(.012,.854),y+.22,y+.306,.048,'#903031');
    sign(f,.426,y+.27,.73,.051,'Dry Fruit House',ivory,.056);
    sign(f,.425,y+.234,.267,.019,'EAT HEALTHY',ivory,.056);
    bay(.863,.985,.04,.316,'#3e494b');
    for(let j=0;j<8;j++)f.ledge(...span(.862,.99),y+.026+j*.03,y+.056+j*.03,.139-j*.016,'#88837e');
    bay(.036,.974,.323,h-.016,'#566364');
    for(const t of [.045,.31,.63,.92])f.ledge(...span(t,t+.02),y+.31,y+h,.048,'#d6c7ac');
    f.ledge(.023,.977,y+.308,y+.328,.097,'#cbb89c');
    for(const level of [.354,.384,.409])f.ledge(.032,.968,y+level,y+level+.005,.089,'#adb2ad');
    f.ledge(.31,.69,y+h-.1,y+h-.014,.069,'#fbf8ed');
    sign(f,.5,y+h-.057,.224,.064,'ilatto',black,.078);
  }else{
    bay(.017,.973,.037,.244,'#353335');
    for(let i=0;i<9;i++)bay(.486,.947,.062+i*.019,.065+i*.019,'#464345',.019);
    f.ledge(...span(.456,.965),y+.241,y+.326,.06,black);
    sign(f,.71,y+.284,.563,.047,'ABC CHARCOAL SHAWARMA',gold,.071);
    f.ledge(...span(.615,.806),y+.326,y+.402,.058,black);
    sign(f,.71,y+.364,.141,.056,'ABC',gold,.068);
    bay(.027,.956,.431,h-.02,glass);
    for(const t of [.025,.31,.59,.91])f.ledge(...span(t,t+.022),y+.432,y+h,.04,'#e4e1cd');
    f.ledge(.01,.99,y+.402,y+.425,.085,'#eee1cf');
    for(const level of [.444,.47])f.ledge(.023,.973,y+level,y+level+.006,.077,'#a4a298');
  }
}
