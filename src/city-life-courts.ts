import { marketWalk } from './city-life-streets';
import { yard } from './heritage-district-kit';
import { poleLight, walls, word } from './hitec-facade';
import { parkedCar } from './saidabad-art';
import { bench, signAt } from './southeast-art';
import { oval, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const limestone='#ddcfb4',iron='#394f51';

function gate(art:SiteArt,a:MapPoint,b:MapPoint,color=limestone){
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),w=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const q=yard(art,a[0],a[1],angle);
  for(const u of [0,w]){
    const y=q.grade(u,0);
    q.box(u,0,.134,.134,.432,y-.025,color);
    q.box(u,0,.16,.16,.055,y+.402,limestone);
    art.lamp(...q.at(u,0),y+.474);
  }
}

function abids(art:SiteArt){
  gate(art,[120.7,130.56],[120.71,131.58],'#946957');
  gate(art,[120.74,135.58],[120.75,136.42],'#946957');
  const school=yard(art,121.94,136.22,-.035);
  const court=school.rectangle(0,0,1.83,3.55);
  art.grade(court,.085,'#b56f51');
  const lines=school.rectangle(0,0,1.63,3.21);
  art.path([...lines,lines[0]],.019,.095,limestone);
  art.path([school.at(-.81,0),school.at(.81,0)],.018,.096,limestone);
  const centre=oval(121.94,136.22,.19,.19,20);
  art.path([...centre,centre[0]],.017,.098,limestone);
  for(const side of [-1,1]){
    const y=school.grade(0,side*1.65);
    school.box(0,side*1.65,.024,.025,.512,y,iron);
    school.box(0,side*1.56,.24,.024,.133,y+.39,limestone);
    school.box(0,side*1.51,.09,.09,.018,y+.415,'#b05132');
    const key=school.rectangle(0,side*1.32,.51,.56);
    art.path([...key,key[0]],.017,.099,limestone);
    for(let j=0;j<6;j++){
      const z=131.04+side*.55-j*.009,x=121.06+j*.62;
      art.ellipsoid(x,z,art.floor(x,z)+.16,.32,.134,.145,j%2?'#5e8649':'#48754c');
    }
    bench(art,122.19,131.04+side*.86,0);
  }
  for(const x of [121.26,123.93])for(const z of [130.28,131.85])poleLight(art,x,z,.48);
  signAt(art,120.56,132.43,-1.57,1.16,'ST GEORGES','#773e36');
  // Bookcases face the pavement. Keep the cross-drive and school entrances open.
  for(const z of marketWalk.regular){
    const q=yard(art,marketWalk.x+.62,z,-Math.PI/2),y=q.grade(0,0)+.098;
    q.box(0,0,.57,.085,.258,y,'#895e41');
    for(let i=0;i<3;i++){
      q.box(0,-.041,.58,.074,.014,y+.081*i,limestone);
      for(let j=0;j<12;j++)q.box(-.25+j*.045,-.054,.039,.041,.052+((i+j)%3)*.007,y+.013+i*.081,
        ['#cc743c','#487783','#9c3f39','#d3a349','#59644f'][(i*2+j)%5]);
    }
    q.box(0,0,.61,.16,.036,y+.258,'#594332');
  }
}

function hospital(art:SiteArt){
  gate(art,[392.92,-211.36],[393.01,-212.82]);
  gate(art,[393.43,-219.94],[393.49,-221.12]);
  // The link between the wings crosses above the service drive.
  const link=yard(art,409.72,-200.96,-.53),base=link.grade(0,0)+1.02;
  link.box(0,0,1.42,.435,.39,base,'#5a7982','glass');
  for(const y of [base,base+.385])link.box(0,0,1.45,.468,.041,y,limestone);
  for(let j=-3;j<=3;j++)link.box(j*.18,0,.024,.456,.38,base+.02,limestone);
  const forecourt=yard(art,406.77,-208.52,.119);
  art.grade(forecourt.rectangle(0,0,3.35,.79),.062,'#a59d8e');
  for(let i=0;i<=6;i++)art.path([forecourt.at(-1.5+i*.5,-.32),forecourt.at(-1.5+i*.5,.32)],.016,.071,limestone);
  for(const [x,z] of [[411,-211.55],[400.93,-212.76],[409.91,-209.39],[421.92,-210.09]])poleLight(art,x,z,.64);
  for(const [x,z] of [[396.32,-218.34],[407.1,-221.85],[402.22,-213.96],[408.15,-213.32]])bench(art,x,z,.1);
}

function polytechnic(art:SiteArt){
  gate(art,[-119.56,14.14],[-118.47,13.2]);
  signAt(art,-117.23,12.23,-.65,2.19,'GOVT POLYTECHNIC','#394f71');
  for(const [x,z] of [[-115.8,16.26],[-113.3,18.9]]){
    art.grade(oval(x,z,.67,.55,20),.084,'#87a35f');
    art.tree(x,z,1.18,'#52734e',true,'canopy');
  }
  const quad=yard(art,-107.29,17.11,-.24);
  art.grade(quad.rectangle(0,0,4.48,3.08),.068,'#c5a577');
  art.path([quad.at(-1.31,0),quad.at(1.31,0)],.38,.086,'#d3b784');
  for(const u of [-1.05,1.05])for(const v of [-.036,0,.036])quad.box(u,v,.012,.012,.118,quad.grade(u,v)+.088,limestone);
  for(const x of [-106,-108.4])bench(art,x,15.54,-.09);
  for(const [x,z] of [[-119.95,16.95],[-117.89,24.72],[-108.12,24.25],[-113.1,12.24]])poleLight(art,x,z,.6);
}

function hotelDrive(art:SiteArt){
  gate(art,[-121.77,10.61],[-121.1,10.48]);
  gate(art,[-117.99,8.32],[-117.21,7.77]);
  const q=yard(art,-119.64,8.43,-.633);
  // Follow the two openings in the angled street wall, under the porte-cochère.
  const lane=[q.at(-2.9,1.03),q.at(-2.7,.65),q.at(-2.48,.23),q.at(-2.19,.07),
    q.at(-1.54,-.06),q.at(-.51,-.09),q.at(1.24,-.04),q.at(1.53,.12),q.at(1.71,.43),q.at(1.94,1.14)];
  art.path(lane,.55,.077,'#b6a789');
  art.path(lane,.48,.091,'#8e887e');
  art.grade(q.rectangle(-.34,-.49,1.12,.56),.073,'#d2bfa5');
  for(const u of [-2.26,-1.98,-1.7,-1.42,-1.14,-.86,-.58,-.3,-.02,.26,.54,.82,1.1]){
    q.box(u,.51,.28,.29,.109,q.grade(u,.51),'#b9ab91');
    const [x,z]=q.at(u,.51);
    art.ellipsoid(x,z,q.grade(u,.51)+.139,.169,.105,.138,'#537039');
  }
  for(const u of [-1.89,.72]){
    art.tree(...q.at(u,.52),.89,'#5c783b',true,'canopy');
    poleLight(art,...q.at(u+.34,.49),.45);
  }
  for(const [u,v] of [[-2.45,-.63],[2.33,-.46]]){
    const [x,z]=q.at(u,v);
    art.grade(oval(x,z,.42,.35,18),.051,'#769558');
    art.tree(x,z,.98,'#456e46',false,'canopy');
    art.uplight(x,z,1.25,2.5);
  }
  parkedCar(art,...q.at(1.68,-.55),q.angle,'#d6d7cc');
  const rear=yard(art,-119.07,4.17,.38);
  art.grade(rear.rectangle(0,0,2.15,.73),.064,'#afa592');
  for(const u of [-.7,-.23,.23,.7])parkedCar(art,...rear.at(u,0),-.38,u<0?'#b3bcc0':'#464f55');
}

export function courtyard(art:SiteArt,id:string){
  switch(id){
    case 'abids-sunday-book-bazaar':abids(art);break;
    case 'gandhi-hospital':hospital(art);break;
    case 'government-polytechnic-masab-tank':polytechnic(art);break;
    case 'the-golkonda-hotel-masab-tank':hotelDrive(art);break;
    case 'saifabad-mint-museum':{
      gate(art,[25.47,-50.97],[25.09,-49.75],'#ba8f71');
      signAt(art,24.96,-48.87,-1.26,1.58,'MINT MUSEUM','#383b42');
      for(let i=0;i<5;i++)parkedCar(art,16.76+i*.51,-46.94,-.09,['#ded6b9','#7b8e97','#9a5749'][i%3]);
      for(const z of [-54.3,-52.8,-48.1])poleLight(art,24.63+(z+50)*-.28,z,.5);
      break;
    }
    case 'hotel-br-classic':gate(art,[-123.92,12.87],[-123.17,12.21]);break;
    case 'cafe-555-masab-tank':gate(art,[-137,11.95],[-135.66,12.12]);break;
  }
}

export function* masabFront(art:SiteArt,id:string,p:MapPoint[],h:number){
  const cafe=id==='cafe-555-masab-tank',base=Math.max(...p.map(v=>art.floor(...v)))+.07;
  const low=Math.min(...p.map(v=>art.floor(...v)))-.06;
  art.prism(p,low,base+h-low,cafe?'#beae91':'#e0dccd','#c5bfb2');
  const faces=walls(art,p);
  for(const [i,face] of faces.entries()){
    const front=cafe?i===0:i===0||i===1||i===5;
    const count=Math.max(1,Math.round(face.length/.29));
    for(let j=0;j<(cafe?4:5);j++){
      const y=base+.5+j*(h-.5)/(cafe?4:5);
      face.panel(.01,.99,y,y+.246,cafe?'#485c61':'#42789b','glass');
      for(let k=0;k<count;k++){
        const t=k/count;
        face.ledge(t,t+(front?.055:.29)/count,y-.014,y+.26,.043,limestone);
        if((j*3+k)%5===0)face.panel(t+.31/count,t+.96/count,y+.009,y+.237,'#d8b68e','window-light',.019);
      }
      face.ledge(0,1,y+.245,y+(cafe?.30:.316),.071,cafe?'#cabb9b':'#f4efdd');
    }
    face.ledge(0,1,base+h,base+h+.087,.032,limestone);
    if(face.length>.5){
      face.panel(.023,.977,base+.055,base+.405,'#303e44','glass');
      for(let j=1;j<count;j++)face.ledge(j/count-.006,j/count+.006,base+.038,base+.38,.033,limestone);
    }
    yield;
  }
  const front=faces[0];
  front.ledge(0,1,base+.319,base+.536,.085,cafe?'#962520':'#273a52');
  word(front,cafe?'AQEEQ RESTAURANT':'HOTEL BR CLASSIC',cafe?.59:.5,base+.422,cafe?.021:.022,'#ffdc84',false,.094,'lamp');
  if(cafe){
    word(front,'CAFE',.104,base+.458,.018,'#fce8cc',false,.095,'lamp');
    word(front,'555',.104,base+.383,.016,'#ffd576',false,.095,'lamp');
    for(const t of [.067,.16,.264,.68,.78,.9]){
      for(let j=0;j<3;j++)front.ledge(t,t+.068,base+.073+j*.049,base+.11+j*.049,.058,['#c38354','#bd7836','#bd974d'][j]);
    }
  }
  front.ledge(.02,.98,base+.28,base+.319,.216,cafe?'#712f28':'#434a51');
  for(let j=0;j<13;j++){
    const t=(j+.5)/13;
    front.panel(t-.012,t+.012,base+.292,base+.31,'#ffe8ae','lamp',.219);
  }
  for(const t of [.16,.84]){
    const [x,y,z]=front.point(t,base,.155);
    art.glow(x,z,y+.26,1.76,5);
  }
}
