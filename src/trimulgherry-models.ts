import {edgeFacing,facadeMark,roofEdge,walls,type Wall} from './hitec-facade';
import {yard} from './heritage-district-kit';
import {compoundWall} from './alwal-scenery';
import {oval,rectangularPad,type Ring,type SiteArt} from './site-model-kit';
import type {MapPoint} from './transit-data';
import type {TrimulgherryKey} from './trimulgherry-places';
import layout from './trimulgherry-layout.json';
import heights from './trimulgherry-heights.json';

type Store=keyof typeof layout;
type Plan={shell:Ring;site:Ring;front:number;core:MapPoint;height:number;levels:number;angle:number;
  width:number;gate:MapPoint;trees:Ring;spaces:Ring;walls:[MapPoint,MapPoint][]};
const cream='#f6ebd8',glass='#224657';
const fronts:Record<Store,[string,string,string,string,string?]>={
  croma:['#d8ddd8','#39b29d','#191d21','CROMA'],
  kfc:['#ebe6d9','#c41b2f','#ba1624','KFC'],
  bata:['#f4eada','#ba212b','#fffdfa','BATA','#b91a21'],
  digital:['#d3dcea','#f45b2a','#113e82','RELIANCE DIGITAL'],
  ratna:['#e7e5c9','#c72847','#b81632','RATNADEEP'],
  hdfc:['#e9e7dc','#175596','#145895','HDFC BANK'],
  axis:['#dfd8c9','#982149','#fffaf3','AXIS BANK','#891833'],
  medplus:['#eae3d6','#bc2025','#ffffff','MEDPLUS','#ba242c'],
  apollo:['#ece9dc','#de9a26','#f9fcf7','APOLLO PHARMACY','#006e73'],
  purple:['#e4d7bd','#5d345a','#473044','THE PURPLE LEAF'],
  vijaya:['#e6e1d8','#273f88','#ffffff','VIJAYA DIAGNOSTIC','#3e3382'],
  ghanshyam:['#ebdcb8','#268851','#18693e','GHANSHYAM'],
  trends:['#d7d2c8','#376597','#152b50','TRENDS'],
  mcd:['#b8895d','#513628','#a5121b','MCDONALDS'],
  eye:['#dfebee','#30a5af','#ffffff','TITAN EYE+','#24424b'],
  icici:['#ecc9ab','#b1411c','#a7371e','ICICI BANK'],
  dominos:['#c8d2df','#226da6','#fafafa','DOMINOS PIZZA','#165796'],
  aakash:['#dee7ea','#008fc2','#ffffff','AAKASH INSTITUTE','#03608b'],
  medical:['#e4dcbf','#287870','#21655e','TIRUMALA MEDICAL'],
  lalapollo:['#e5cdac','#006c79','#ffffff','APOLLO PHARMACY','#006e73'],
  phc:['#efdcc3','#26716f','#28625d','UPHC'],
  more:['#e6e4d0','#bc1c2f','#c51823','more'],
  vas:['#e6cca4','#996745','#fcf2dc',''],
  dwaraka:['#efdfca','#87625b','#f3e9da',''],
};

function level(art:SiteArt,side:Wall,y:number,h:number,trim:string,balcony:boolean){
  if(side.length<.19)return;
  const count=Math.max(1,Math.floor(side.length/.364));
  for(let j=0;j<count;j++){
    const a=(j+.12)/count,b=(j+.88)/count;
    side.panel(a,b,y+h*.24,y+h*.81,glass,'glass');
    if(j%4===2)side.panel(a,b,y+h*.25,y+h*.8,'#ffce87','window-light',.014);
    const r=.006/side.length,m=(a+b)/2;
    side.panel(m-r,m+r,y+h*.24,y+h*.81,cream,'metal',.023);
  }
  if(balcony){
    side.ledge(.02,.98,y+.015,y+.038,.079,cream);
    side.panel(.02,.98,y+.038,y+.112,trim,'solid',.073);
    side.ledge(.02,.98,y+.112,y+.125,.082,cream);
  }
  side.ledge(0,1,y+h-.029,y+h,.038,trim);
}

function* shop(art:SiteArt,key:Store){
  const p=layout[key] as Plan,[tone,trim,band,mark,ink=cream]=fronts[key];
  const faces=walls(art,p.shell),entry=faces[p.front],home=!mark;
  const [gx,,gz]=entry.point(.5,0),y=art.floor(...p.core),base=Math.min(...p.shell.map(t=>art.floor(...t)))-.05;
  art.grade(p.site,.029,home?'#91a860':'#d1bd9c',[p.shell]);
  art.path([[gx,gz],p.gate],p.width,.046,'#c8bda7');
  for(const [a,b] of p.walls){
    const r=home?.13:.057;
    art.beam([a[0],art.floor(...a)+r*.5,a[1]],[b[0],art.floor(...b)+r*.5,b[1]],r,tone,.036);
    art.beam([a[0],art.floor(...a)+r,a[1]],[b[0],art.floor(...b)+r,b[1]],.019,home?trim:'#b3a287',.046);
    if(home)art.box(...a,.06,.06,.194,art.floor(...a),cream);
  }
  for(const [i,t] of p.trees.entries()){
    art.cylinder(...t,.071,.066,art.floor(...t),'#a26b4b',7);
    art.tree(...t,(home?.48:.22)+(i%3)*.057,i%2?'#427c44':'#7eac4b',false,'canopy');
  }
  for(const [i,t] of p.spaces.entries())art.parkVehicle(i?'scooter':'car',...t,Math.PI/2-p.angle,i?.19:.37,.059,i?trim:'#c7cecd');
  yield;
  art.prism(p.shell,base,y+p.height-base,tone,'#dacdb8');
  roofEdge(art,p.shell,y+p.height+.015,cream,.043);
  const shopHeight=Math.min(.55,p.height/p.levels*1.21),rise=(p.height-shopHeight)/(p.levels-1);
  for(const [i,side] of faces.entries()){
    const front=i===p.front;
    if(!front)level(art,side,y,shopHeight,cream,false);
    for(let j=0;j<p.levels-1;j++){
      const bottom=y+shopHeight+j*rise;
      if(front&&['croma','trends','digital','aakash'].includes(key)){
        side.panel(0,1,bottom,bottom+rise,key==='aakash'?'#367396':'#18344a','glass');
        const n=Math.ceil(side.length/.298);
        for(let m=0;m<n;m++)side.ledge(m/n,(m+.062)/n,bottom,bottom+rise,.046,trim);
        side.ledge(0,1,bottom,bottom+.028,.052,cream);
      }else level(art,side,bottom,rise,front?trim:cream,(home||key==='purple')&&side.length>.84);
    }
  }
  const header=y+shopHeight*.54;
  entry.panel(0,1,y+.035,header,glass,'glass');
  const n=Math.max(3,Math.ceil(entry.length/.287));
  for(let j=0;j<n;j++)entry.ledge(j/n,(j+.063)/n,y+.04,header,.035,cream);
  const r=Math.min(.19,.169/entry.length);
  entry.panel(.5-r,.5+r,y+.03,header,'#102637','glass',.043);
  entry.ledge(.493,.507,y+.048,header,.061,'#d1d8d2');
  entry.ledge(.45-r,.55+r,y+.026,y+.065,.129,'#d4cbb7');
  entry.ledge(.012,.988,header,y+shopHeight,.071,band);
  entry.ledge(0,1,header-.024,header,.109,trim);
  if(mark){
    const width=Math.min(entry.length*.88,mark==='MCDONALDS'?.24:1.37);
    facadeMark(entry,mark,.5,(header+y+shopHeight)*.5,width,shopHeight*.394,.081,ink);
  }
  if(key==='mcd'||key==='kfc'){
    for(let i=0;i<7;i++)for(const x of [0,.79])entry.ledge(x+i*.03,x+(i+1)*.03,header-.01,y+shopHeight,.077,i%2?cream:band);
  }
  if(['medplus','medical','phc'].includes(key)){
    const top=y+shopHeight+.08;
    entry.ledge(.11,.23,top-.016,top+.016,.055,'#278c53');
    entry.ledge(.15,.19,top-.053,top+.053,.055,'#278c53');
  }
  // Low-seated hotel porte-cochère and condenser screens on the big retail roofs.
  if(key==='purple'){
    entry.ledge(.24,.76,header-.026,header+.006,.21,'#dbbb86');
    for(const u of [.26,.74]){
      const [x,,z]=entry.point(u,0,.185);
      art.box(x,z,.036,.036,header-art.floor(x,z),art.floor(x,z),trim,p.angle);
    }
  }
  if(['croma','bata','digital','kfc','axis','purple','icici','aakash'].includes(key)){
    const roof=yard(art,...p.core,-p.angle),h=y+p.height;
    for(const u of [-.12,.12]){
      roof.box(u,-.36,.22,.198,.111,h,'#adaea7');
      art.cylinder(...roof.at(u,-.36),.072,.015,h+.111,'#495b62',9);
      art.cylinder(...roof.at(u,-.36),.043,.018,h+.114,'#767e7d',9);
    }
  }
  art.box(...p.core,.27,.228,.13,y+p.height,tone,p.angle);
  art.cylinder(...p.core,.069,.112,y+p.height+.13,'#405962',9);
}

// OSM way 89581600. The north and south rows flank a pool court.
// Leave the east drive and the loop road to the street layer.
function* community(art:SiteArt){
  const p=heights.site as Ring,q=yard(art,296.32,-837.64,.262);
  art.grade(p,.017,'#89a265');
  compoundWall(art,[ [304.001,-835.28],...p.slice(3),...p.slice(0,3),[304.236,-836.32] ],.157,'#bfac8a');
  art.grade(q.rectangle(0,0,14.3,1.17),.026,'#c6b28f');
  for(const v of [-.535,.535])art.path([q.at(-7,v),q.at(7,v)],.163,.046,'#e1d2b8');
  const pool=q.at(-.57,0);
  art.grade(oval(...pool,1.27,.454,32,-.262),.049,'#f0ead6');
  art.water(oval(...pool,1.15,.373,32,-.262),.058,'#56adc1');
  for(let i=-6;i<=6;i++){
    if(i>=-2&&i<=1||i>=3)continue;
    art.tree(...q.at(i,0),.66+(i%3)*.044,'#588345');
  }
  // Shade the space between the outside walls and the apartment wings.
  for(let i=-6;i<=6;i++)for(const side of [-1,1]){
    const v=side<0?-3.158:2.893;
    const at=q.at(i,v);
    art.tree(...at,.63+((i+7)%3)*.19,i%2?'#587637':'#426953',i%3===0,'canopy');
  }
  for(const v of [-1.7,-.7,.4,1.4])art.tree(...q.at(-7.61,v),.83,'#4b7845');
  for(const side of [-1,1])q.box(8.045,side*.53,.185,.19,.42,q.grade(8.045,side*.53),'#e8dabe');
  for(const [i,ring] of (heights.blocks as Ring[]).entries()){
    const v=i<7?-1:1,u=i%7-3;
    const pos=q.at(u*2.04,v*1.61),y=art.floor(...pos),base=Math.min(...ring.map(t=>art.floor(...t)))-.067;
    art.prism(ring,base,y+1.95-base,i%2?'#f4e1cb':'#edd2b9','#d6cbbb');
    roofEdge(art,ring,y+1.95,cream,.04);
    for(const f of walls(art,ring)){
      if(f.length<.27)continue;
      const balcony=Math.abs(f.nz)>.75;
      for(let j=0;j<5;j++)level(art,f,y+j*.39,.39,i%3?'#c9987f':'#9c6751',balcony);
    }
    q.box(u*2.04,v*1.61,.48,.48,.22,y+1.95,'#e4dfd2');
    q.box(u*2.04,v*1.61,.51,.51,.036,y+2.17,cream);
    for(const side of [-1,1]){
      q.box(u*2.04+side*.581,v*1.61,.44,.85,.033,y+1.968,i%3===0?'#627d88':'#e9e3d4');
      q.box(u*2.04+side*.581,v*1.61,.44,.022,.018,y+1.999,cream);
    }
    art.cylinder(...pos,.112,.136,y+2.208,'#e1e5da',10);
    yield;
  }
}

function* fillingStation(art:SiteArt,indian:boolean){
  const [x,z,turn,w,d]=indian?[338.79,-891.57,.257,1.69,1.29]:[426.52,-682.87,-.79,1.31,1.44];
  const q=yard(art,x,z,turn),y=q.grade(0,0),blue=indian?'#1b366d':'#113c89',stripe=indian?'#f17b27':'#c93136';
  const roof=rectangularPad(x,z,w,d,-turn);
  art.grade(q.rectangle(0,0,w+.09,d+.13),.019,'#bcb6a8');
  art.prism(roof,y+.48,.115,blue,indian?'#4481bc':'#d5d7d5');
  for(const f of walls(art,roof))f.ledge(0,1,y+.475,y+.499,.012,stripe);
  const front=edgeFacing(walls(art,roof),-Math.sin(turn),Math.cos(turn));
  facadeMark(front,indian?'INDIAN OIL':'HP RETAIL',.5,y+.548,indian?.3:.79,.09,.022,cream);
  for(const a of [-1,1]){
    const u=w*.241*a;
    q.box(u,0,.184,d*.76,.044,q.grade(u,0)+.025,'#dfd7be');
    q.box(u,0,.069,.095,.43,q.grade(u,0)+.06,cream);
    for(const v of [-.27,.27]){
      q.box(u,v,.108,.098,.176,q.grade(u,v)+.06,blue);
      q.box(u,v,.113,.105,.073,q.grade(u,v)+.156,cream);
      q.box(u,v+.055,.075,.007,.037,q.grade(u,v)+.175,glass);
      q.box(u,v,.124,.12,.024,q.grade(u,v)+.23,stripe);
    }
    art.uplight(...q.at(u,0),3.2,6);
  }
  // The Kanajiguda forecourt has a wide triangular island between its
  // service lane and the public road. The HP site only has a short nose.
  const u=indian?.506:.064,v=indian?1.822:.837,g=q.grade(u,v);
  if(indian){
    art.grade([[337.04,-890.38],[337.42,-890.76],[337.78,-890.88],[339.39,-890.47],[339.68,-890.23],[339.99,-888.88],[339.87,-888.46]],.024,'#b3bb7a');
    for(const [x,z] of [[337.54,-890.51],[338.04,-890.28],[339.52,-889.14]]){
      art.tree(x,z,.315,'#668649');
    }
    art.parkVehicle('car',...q.at(0,.04),1.31,.392,.045,'#dfe1df');
  }else art.grade(q.rectangle(0,.86,.98,.155),.032,'#cec5b0');
  q.box(u,v,.193,.102,.55,g,'#ecebe0');
  q.box(u,v,.203,.12,.078,g+.259,stripe);
  q.box(u,v,.199,.114,.138,g+.333,blue);
  const head=q.rectangle(u,v,.28,.099);
  art.prism(head,g+.47,.266,'#fffdf2');
  const panel=edgeFacing(walls(art,head),-Math.sin(turn),Math.cos(turn));
  facadeMark(panel,indian?'INDIAN OIL':'HP',.5,g+.602,.246,.236,.009,blue);
  yield;
}

export const trimulgherryBuilders={
  ...Object.fromEntries((Object.keys(layout) as Store[]).map(k=>['trimulgherry:'+k,(art:SiteArt)=>shop(art,k)])),
  'trimulgherry:heights':community,
  'trimulgherry:hp':(art:SiteArt)=>fillingStation(art,false),
  'trimulgherry:mbr':(art:SiteArt)=>fillingStation(art,true),
} as Record<TrimulgherryKey,(art:SiteArt)=>Generator>;
