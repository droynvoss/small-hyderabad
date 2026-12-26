import { yard, type Yard } from './heritage-district-kit';
import { facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { schoolSign } from './school-signs';
import { exterior, middle, type Ring, type SiteArt } from './site-model-kit';

// Road-facing edge of each clockwise survey ring, clear approach depth,
// exterior finish, trim and number of occupied levels.
const sites={
  ramaCroma:[0,.55,'#b9c3c0','#08605c',2],
  uppalEnfield:[1,.94,'#954e38','#282728',1],
  uppalTvs:[1,.52,'#dadeda','#1d4894',2],
  ramaDmart:[0,1.22,'#ebe1c8','#176147',3],
  yapral:[0,1.45,'#d3c8a8','#293f73',2],
  dammaiguda:[0,.65,'#d3d2b7','#28724a',2],
  bachpan:[0,.55,'#f6e1b8','#ce593b',4],
  pragathiNexa:[3,.54,'#a7acae','#24272b',1],
  boduppal:[3,.42,'#f2dfb4','#d56b38',5],
} as const;
type Branch=keyof typeof sites;
const cream='#fff6de',glass='#345665',steel='#bcc5c7';

function shell(key:Branch,ring:Ring){
  // Keep shallow cladding off the two Uppal corner roads, the residential
  // lane at Dammaiguda and the adjoining shop on the east side of DMart.
  return exterior(ring).map(([x,z],i)=>{
    if(key==='uppalTvs')return [x+(i===1||i===2?.27:0),z+(i<2?.17:0)];
    if(key==='uppalEnfield'&&(i===0||i===3))return [x-.11,z];
    if(key==='dammaiguda'&&(i===0||i===3))return [x-.10,z];
    if(key==='ramaDmart'&&(i===0||i===3))return [x-.13,z+.055];
    return [x,z];
  }) as Ring;
}

function doors(face:Wall,base:number,head:number,start=0,end=1){
  const count=2*Math.max(2,Math.round(face.length*(end-start)/.52)),step=(end-start)/count;
  face.ledge(start,end,base+.045,head,.042,'#435154');
  for(let i=0;i<count;i++){
    const t=start+i*step,door=Math.abs(i+.5-count/2)<1;
    face.panel(t+.04*step,t+.96*step,base+(door?.073:.116),head-.032,door?'#72929a':glass,'glass',.05);
    face.panel(t+.06*step,t+.94*step,head-.088,head-.066,cream,'lamp',.056);
    if(door){
      const a=t+(i<count/2?.82:.12)*step;
      face.panel(a,a+.055*step,base+.152,base+.248,cream,'metal',.061);
    }
  }
}

function classrooms(face:Wall,y:number,h:number,n:number,trim:string,play:boolean){
  const count=Math.max(2,Math.round(face.length/.39));
  face.ledge(0,1,y+h-.045,y+h,.047,trim);
  for(let i=0;i<count;i++){
    const a=(i+.12)/count,b=(i+.88)/count,on=(n*3+i)%7===1;
    face.panel(a,b,y+.085,y+h-.069,on?'#f0c985':glass,on?'window-light':'glass');
    face.ledge(a-.012,b+.012,y+h-.075,y+h-.054,.068,cream);
    if(play)face.ledge(a,b,y+.012,y+.078,.025,['#54a699','#efb83c','#ba5261'][(i+n)%3]);
    else face.ledge((a+b)*.5-.004,(a+b)*.5+.004,y+.083,y+h-.075,.02,steel);
  }
}

function storefront(key:Branch,face:Wall,y:number,top:number,trim:string){
  const w=face.length;
  if(key==='uppalEnfield'||key==='pragathiNexa'){
    const nexa=key==='pragathiNexa',head=top-.31;
    // The neighbour occupies the first 15 m of the wedge-shaped frontage.
    if(nexa)doors(face,y,head,.35,.65);
    else{
      face.ledge(.008,.314,y+.041,head,.023,'#633b30');
      for(let i=0;i<8;i++)face.ledge(.017+i*.037,.029+i*.037,y+.051,head,.042,'#805447');
      doors(face,y,head,.471,.811);
    }
    for(const left of nexa?[.025,.675]:[.338,.82]){
      const span=nexa?.3:.146;
      face.ledge(left,left+span,y+.04,head,.034,'#272b31');
      for(let j=0;j<10;j++){
        const z=head-.025-j*.034;
        face.ledge(left+.019,left+span-.019,z-.03,z,.052,j%2?'#828d92':'#a7afb0');
      }
      for(const t of [left+.011,left+span-.011])
        face.ledge(t-.006,t+.006,y+.05,head,.077,nexa?steel:'#c99555');
    }
    face.ledge(0,1,head,top,.094,trim);
    face.ledge(0,1,head-.012,head+.019,.183,nexa?steel:'#b07e4e');
    if(!nexa)face.ledge(.303,.781,head+.036,head+.29,.102,'#f8edda');
    facadeMark(face,nexa?'NEXA':'ROYAL ENFIELD',nexa?.422:.542,head+.163,w*(nexa?.53:.446),.206,.108,cream);
    facadeMark(face,'SERVICE',nexa?.796:.862,head+.153,w*.176,.119,.108,cream);
    return;
  }
  if(key==='bachpan'||key==='boduppal'){
    const play=key==='bachpan',floors=sites[key][4],rise=(top-y)/floors;
    doors(face,y,y+rise,.12,.88);
    for(let j=1;j<floors-1;j++)classrooms(face,y+j*rise,rise,j,trim,play);
    face.ledge(.014,.986,top-rise,top,.041,play?'#ecc353':'#253f63');
    if(play)schoolSign(face,'BACHPAN PLAY SCHOOL',top-.173,.073,w*.86,.32);
    else{
      schoolSign(face,'SRI CHAITANYA IIT',top-.127,.068,w*.87,.223);
      facadeMark(face,'JUNIOR COLLEGE',.5,top-.286,w*.57,.092,.078,cream,true,null);
    }
    for(const t of [.016,.936])face.ledge(t,t+.048,y,top-rise,.075,trim);
    return;
  }
  const croma=key==='ramaCroma',mart=key==='ramaDmart',tvs=key==='uppalTvs';
  const band=mart?.49:.335,cap=top-band,head=y+.456;
  doors(face,y,head,.028,.972);
  if(mart){
    face.ledge(0,1,head,cap,.036,'#c5b690');
    for(let i=0;i<12;i++){
      const a=.023+i*.08;
      face.panel(a,a+.067,head+.077,cap-.052,i%3===1?'#608483':glass,'glass',.044);
      face.ledge(a-.009,a+.002,head+.042,cap,.086,cream);
    }
  }else if(croma){
    for(let i=0;i<5;i++){
      const a=i*.2;
      face.panel(a+.008,a+.192,head,cap,'#418686','glass',.035);
      face.panel(a+.032,a+.168,head+.078,cap-.116,i%2?'#80c1b9':'#cab895','lamp',.046);
    }
  }else for(let j=0;j<3;j++)
    face.ledge(.015,.985,head+j*.034,head+.025+j*.034,.054,steel);
  face.ledge(.017,.983,head-.017,head+.024,.19,trim);
  const white=tvs||mart||key==='dammaiguda';
  face.ledge(0,1,cap,top,.076,white?cream:croma?'#162d31':trim);
  face.ledge(0,1,top-.027,top+.011,.094,tvs?'#bd3434':croma?'#53bfaf':trim);
  const mid=cap+band*.47;
  if(key==='dammaiguda'){
    facadeMark(face,'U',.17,mid,.222,.221,.087,trim,true,'USHODAYA EMBLEM');
    facadeMark(face,'USHODAYA',.635,mid+.042,w*.584,.106,.087,trim);
    facadeMark(face,'SUPER MARKET',.635,mid-.062,w*.55,.061,.087,trim);
  }else{
    facadeMark(face,mart?'DMART':tvs?'TVS':croma?'CROMA':'RATNADEEP',.5,mid,w*.824,band*.74,.089,white?trim:cream);
  }
}

function approach(art:SiteArt,q:Yard,key:Branch,w:number,d:number,trim:string){
  const school=key==='bachpan'||key==='boduppal',workshop=key==='pragathiNexa'||key==='uppalEnfield';
  const width=w-(key==='ramaDmart'?.585:.044),v=d-.056;
  art.grade(q.rectangle(0,d/2,width,d),.046,workshop?'#959998':'#c7bea9');
  art.path([q.at(0,.042),q.at(0,d)],Math.min(.52,w*.37),.059,key==='dammaiguda'?trim:'#e2d4bd');
  for(const side of [-1,1]){
    const u=side*(width/2-.022),x=u-side*.119;
    q.box(u,d/2,.036,d,school?.162:.093,q.grade(u,d/2)+.03,'#c0ae94');
    q.box(u,d/2,.041,d,.023,q.grade(u,d/2)+(school?.19:.12),trim);
    art.cylinder(...q.at(x,v-.094),.092,.102,q.grade(x,v-.094)+.049,'#9e6445',9,.104);
    art.tree(...q.at(x,v-.094),d>.8?.497:.321,'#527648');
    if(school){
      const half=.21,run=width/2-half;
      q.box(side*(half+run/2),v,run,.044,.113,q.grade(u,v)+.046,'#d1bf98');
      for(let j=0;j<6;j++){
        const p=side*(half+j*run/6);
        q.box(p,v,.013,.024,.092,q.grade(p,v)+.148,trim);
      }
      q.box(side*(half+run/2),v,run,.033,.017,q.grade(u,v)+.236,trim);
      q.box(side*half,v,.064,.067,.266,q.grade(side*half,v)+.044,cream);
      q.box(side*half,v,.08,.079,.029,q.grade(side*half,v)+.31,'#fada99','lamp');
    }else if(workshop){
      const x=side*w*.325;
      for(const a of [-1,1])art.path([q.at(x+.23*a,.072),q.at(x+.23*a,d)],.017,.063,cream);
      if(key==='pragathiNexa'&&side===1)art.parkVehicle('car',...q.at(x,.299),q.turn+Math.PI/2,.391,.068,'#627993');
      if(key==='uppalEnfield')for(let i=0;i<5;i++)
        art.parkVehicle('scooter',...q.at(x-side*.418,.173+i*.132),q.turn+.27,.187,.072,i%2?'#454246':'#914033');
    }else if(d>1){
      const park=side*width*.267;
      for(const h of [-1,1])art.path([q.at(park+h*.144,.206),q.at(park+h*.144,.802)],.016,.068,cream);
      if(side>0)art.parkVehicle('car',...q.at(park,.495),q.turn+Math.PI/2,.429,.075,'#6b7985');
      else for(let i=0;i<3;i++)art.parkVehicle('scooter',...q.at(park,.279+i*.16),q.turn-.26,.174,.075,'#a54234');
      poleLight(art,...q.at(u-side*.054,.235),.565);
    }else if(side===1&&w>1.25){
      for(let i=0;i<2;i++)art.parkVehicle('scooter',...q.at(w*.211+i*.117,d*.55),q.turn+1.18,.167,.069,i?'#39454e':'#943f32');
    }
  }
  for(let i=0;i<3;i++)q.box(0,.133-i*.036,Math.min(w*.44,.79),.139-i*.032,.016,q.grade(0,.06)+.056+i*.016,cream);
  art.glow(...q.at(0,.19),q.grade(0,.19)+.385,1.32,2.4);
}

// The two mapped service lanes run beneath this roof, either side of a
// single island. Keep their pavement and place the kiosk beyond the east lane.
function* fillingStation(art:SiteArt,p:Ring,h:number){
  const [x,z]=middle(p),q=yard(art,x,z,-.021),y=q.grade(0,0),top=y+h;
  const blue='#1b5594',red='#da373e';
  art.prism(p,top-.145,.145,blue,'#c1c4c1');
  for(const f of walls(art,p)){
    f.ledge(0,1,top-.035,top,.016,red);
    f.ledge(0,1,top-.154,top-.141,.019,cream);
    facadeMark(f,'Hindustan Petroleum',.5,top-.087,.91,.071,.021,cream,true,null);
    for(const t of [.095,.905])facadeMark(f,'HP',t,top-.085,.105,.099,.022,cream);
  }
  q.box(-.083,.146,.149,.846,.042,y+.056,cream);
  for(const s of [-1,1]){
    q.box(-.083,.146+s*.224,.069,.076,.447,y+.098,steel);
    q.box(-.083,.146+s*.346,.095,.101,.157,y+.096,blue);
    q.box(-.083,.146+s*.346,.101,.108,.062,y+.218,cream);
    q.box(-.083,.146+s*.346,.106,.077,.033,y+.234,glass,'glass');
    q.box(s*.36,0,.067,1.14,.018,top-.165,cream,'lamp');
    for(const t of [-1,1]){
      art.beam(q.point(-.083+t*.051,.146+s*.346,y+.219),q.point(-.083+t*.082,.146+s*.29,y+.115),.009,'#363839');
    }
  }
  yield;
  art.grade(q.rectangle(1.041,0,1.053,1.421),.04,'#b1aea0');
  q.box(1.238,.059,.53,.738,.311,y+.036,cream);
  q.box(1.238,.059,.624,.827,.063,y+.346,blue);
  for(let i=-1;i<=1;i++)q.box(.967,.059+i*.216,.018,.196,i?.159:.263,y+(i?.137:.065),glass,'glass');
  q.box(1.543,0,.037,1.402,.147,y+.04,cream);
  for(const side of [-1,1]){
    q.box(1.159,side*.691,.783,.038,.134,y+.04,cream);
    art.tree(...q.at(1.39,side*.544),.525,'#638252');
  }
  const sign=q.rectangle(-1.493,.919,.108,.287);
  art.prism(sign,y+.04,.846,blue);
  for(const face of walls(art,sign))if(face.length>.2){
    face.ledge(0,1,y+.636,y+.883,.012,cream);
    facadeMark(face,'HP',.5,y+.752,.203,.218,.022,blue);
    for(let i=0;i<3;i++)face.panel(.08,.92,y+.331+i*.094,y+.383+i*.094,i===1?red:cream,'lamp');
  }
  art.glow(x,z,top-.17,1.48,3.3);
}

export function* northFrontage(art:SiteArt,key:Branch|'uppalHp',part:{p:Ring;height:number}){
  if(key==='uppalHp')return yield* fillingStation(art,part.p,part.height);
  const [edge,apron,finish,trim,floors]=sites[key];
  const p=shell(key,part.p),[ax,az]=p[edge],[bx,bz]=p[(edge+1)%p.length];
  const q=yard(art,(ax+bx)/2,(az+bz)/2,Math.atan2(bz-az,bx-ax));
  const base=art.floor(...middle(p)),top=base+part.height,bottom=Math.min(base,...p.map(t=>art.floor(...t)))-.074;
  art.prism(p,bottom,top-bottom,finish,'#b8b6a8');
  const sides=walls(art,p),front=sides[edge],w=front.length;
  for(const [i,face] of sides.entries()){
    if(i===edge)continue;
    if(key==='bachpan'||key==='boduppal'){
      for(let n=0;n<floors;n++)classrooms(face,base+n*part.height/floors,part.height/floors,n,trim,key==='bachpan');
      continue;
    }
    const bays=Math.max(2,Math.round(face.length/(floors===1?.56:.73)));
    face.ledge(0,1,top-.082,top-.033,.028,trim);
    for(let j=0;j<bays;j++){
      const a=(j+.106)/bays,b=(j+.898)/bays;
      face.ledge(a-.05/bays,a-.012/bays,base,top-.084,.021,steel);
      for(let n=0;n<floors;n++){
        const y=base+(n+.52)*part.height/floors;
        face.panel(a,b,y-.039,y+.115,(i+j+n)%8===1?'#dabe94':glass,'glass');
        face.ledge(a,b,y+.116,y+.138,.038,finish);
      }
    }
  }
  roofEdge(art,p,top+.04,finish,.038);
  if(floors===1){
    // The service hall narrows at the north end of the Royal Enfield plot.
    for(let j=-4;j<=4;j++){
      const d=key==='uppalEnfield'?2.215+j*.162:2.76;
      q.box(j*w*.103,-d/2,.032,d,.039,top,steel);
    }
    for(const s of [-1,1])q.box(s*w*.205,-.795,w*.126,.683,.047,top,'#538392','roof-glazing');
  }else{
    const depth=sides[(edge+1)%p.length].length;
    q.box(-w*.166,-depth*.683,w*.365,Math.min(.524,depth*.255),.142,top,finish);
    q.box(-w*.166,-depth*.683,w*.389,Math.min(.564,depth*.274),.026,top+.142,trim);
    for(const t of [-1,1]){
      const x=w*.145+t*.106;
      q.box(x,-depth*.274,.19,.203,.086,top,steel);
      art.cylinder(...q.at(x,-depth*.274),.071,.014,top+.086,'#414e56',10);
    }
    if(depth>3)for(let i=0;i<5;i++)q.box(w*.288,-depth*(.455+i*.078),w*.223,depth*.066,.038,top,'#3d586c');
  }
  yield;
  storefront(key,front,base,top,trim);
  yield;
  if(key==='uppalEnfield')approach(art,yard(art,...q.at(.78,0),q.turn),key,w-1.56,apron,trim);
  else approach(art,q,key,w,apron,trim);
}
