import { pointInPolygon } from './geo.mjs';
import { edgeFacing, walls, word } from './hitec-facade';
import { exterior, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import { zooHabitats, zooExhibits, type ZooHabitat } from './zoo-layout';

const stone='#aba28c', gravel='#c3ad90', green='#52695b', water='#648e91', reeds='#829567';

function local(at:MapPoint,angle:number) {
  const c=Math.cos(angle),s=Math.sin(angle);
  return (x:number,z:number):MapPoint=>[at[0]+x*c+z*s,at[1]-x*s+z*c];
}

export function zooBoundary(h:ZooHabitat):Ring {
  if(h.outline)return h.outline;
  const toWorld=local(h.at,h.angle);
  if(h.kind==='aviary'||h.kind==='primate')return [
    toWorld(-h.rx,-h.rz),toWorld(h.rx,-h.rz),toWorld(h.rx,h.rz),toWorld(-h.rx,h.rz),
  ];
  return oval(...h.at,h.rx,h.rz,18,h.angle).map(([x,z],i)=>[
    h.at[0]+(x-h.at[0])*(.98+.08*Math.sin(i*1.89)),
    h.at[1]+(z-h.at[1])*(.98+.09*Math.cos(i*1.71)),
  ]);
}

function lampPost(art:SiteArt,x:number,z:number,tall=false) {
  const y=art.floor(x,z),h=tall?.85:.49;
  art.cylinder(x,z,.078,.072,y,stone,8);
  art.cylinder(x,z,.024,h,y+.07,green,7,.016);
  if(tall){
    art.box(x,z,.17,.095,.046,y+h+.07,'#ead5a6',0,'lamp');
    art.glow(x,z,y+h+.07,4.6,8);
  }else art.lamp(x,z,y+h+.071);
}

type SafariRoad=(x:number,z:number,reach:number)=>boolean;

function barrier(art:SiteArt,ring:Ring,height:number,spacing:number,wall=false,road?:SafariRoad) {
  const closed=[...ring,ring[0]];
  if(wall)art.path(closed,.19,.155,stone);
  const rail=wall?'#7c8070':green;
  for(let i=1;i<closed.length;i++){
    const [x,z]=closed[i-1],[a,b]=closed[i];
    const count=Math.max(1,Math.ceil(Math.hypot(a-x,b-z)/spacing));
    for(let j=0;j<count;j++){
      const u=j/count,v=(j+1)/count;
      const px=x+(a-x)*u,pz=z+(b-z)*u,qx=x+(a-x)*v,qz=z+(b-z)*v;
      if(road?.((px+qx)*.5,(pz+qz)*.5,.42+Math.hypot(qx-px,qz-pz)*.5))continue;
      const y=art.floor(px,pz)+.105, qy=art.floor(qx,qz)+.105;
      for(const lift of [height*.43,height])art.beam([px,y+lift,pz],[qx,qy+lift,qz],.027,rail);
      art.cylinder(px,pz,wall?.044:.027,height+.055,y,rail,6);
    }
  }
}

function pond(art:SiteArt,at:MapPoint,rx:number,rz:number,angle:number,island=false) {
  const bank=oval(...at,rx,rz,22,angle);
  const inner=oval(...at,rx*.89,rz*.83,22,angle);
  const dry=island?[oval(...at,rx*.63,rz*.60,20,angle)]:[];
  art.grade(bank,.118,'#aaa58c');
  art.water(inner,.149,water,dry);
  if(island)art.grade(dry[0],.156,'#a8ad83');
  for(let i=0;i<bank.length;i+=3){
    const [x,z]=bank[i];
    art.rock(x,z,.17,.16,art.floor(x,z)+.08,stone,i);
    art.rock(x+.13,z+.08,.105,.27,art.floor(x+.13,z+.08)+.09,reeds,i);
  }
}

function shelter(art:SiteArt,at:MapPoint,angle:number,width:number,depth:number,roof:string,built=false) {
  const [x,z]=at,y=art.floor(x,z), point=local(at,angle),h=built?.59:.43;
  art.box(x,z,width,depth,.105,y,stone,angle);
  if(built){
    const [u,v]=point(0,-depth*.27);
    art.box(u,v,width*.90,depth*.46,h,y+.10,'#a59c85',angle);
    const [a,b]=point(0,-depth*.028);
    art.box(a,b,width*.30,.038,h*.67,y+.10,'#535b53',angle);
  }
  for(const u of [-.43,.43])for(const v of [-.40,.40]){
    const [a,b]=point(u*width,v*depth);
    art.cylinder(a,b,.036,h,y+.10,green,7);
  }
  art.box(x,z,width*1.15,depth*1.14,.09,y+h+.10,roof,angle);
  const [a,b]=point(0,depth*.34);
  art.box(a,b,.16,.075,.034,y+h+.063,'#edcf9e',angle,'lamp');
}

function aviary(art:SiteArt,h:ZooHabitat) {
  const toWorld=local(h.at,h.angle), [x,z]=h.at, y=art.floor(x,z);
  const frames=Math.max(4,Math.round(h.rx*1.95));
  const apex=(u:number,v:number,lift:number):Point3=>{
    const [a,b]=toWorld(u,v);
    return [a,y+lift,b];
  };
  art.prism(zooBoundary(h),y-.09,.23,'#a9a189','#a4a98b');
  for(let j=0;j<=frames;j++){
    const u=h.rx*(2*j/frames-1);
    for(const side of [-1,1]){
      const v=h.rz*side;
      art.beam(apex(u,v,.12),apex(u,v,.64),.038,green);
      art.beam(apex(u,v,.64),apex(u,v*.55,.94),.031,green);
      art.beam(apex(u,v*.55,.94),apex(u,0,1.03),.031,green);
      if(j<frames)for(const level of [.28,.43,.58]){
        art.beam(apex(u,v,level),apex(u+2*h.rx/frames,v,level),.012,'#798877');
      }
    }
  }
  for(const [v,lift] of [[-1,.64],[-.55,.94],[0,1.03],[.55,.94],[1,.64]]) {
    art.beam(apex(-h.rx,v*h.rz,lift),apex(h.rx,v*h.rz,lift),.035,green);
  }
  for(const side of [-1,1]){
    const [a,b]=toWorld(side*h.rx*.68,0);
    art.box(a,b,h.rx*.43,h.rz*1.56,.064,y+.67,'#819186',h.angle);
  }
  for(let i=0;i<4;i++){
    const [a,b]=toWorld(h.rx*(-.5+i*.31),i%2?.25:-.21);
    art.cylinder(a,b,.028,.44,y+.14,'#836f52',6);
    art.beam([a-.20,y+.56,b],[a+.20,y+.56,b],.035,'#80694e');
    art.ellipsoid(a,b,y+.635,.071,.087,.044,(h.key==='parrots'?['#b55746','#63875b','#d29b57','#5a829e']:['#9c956f','#757a60'])[i%(h.key==='parrots'?4:2)]);
  }
}

function viewingBay(art:SiteArt,h:ZooHabitat) {
  const side=local(h.at,h.angle);
  const [x,z]=side(-h.rx*.18,h.rz*.82),y=art.floor(x,z);
  art.box(x,z,.9,.43,.10,y+.08,gravel,h.angle);
  art.box(x,z,.105,.095,.24,y+.16,green,h.angle);
  const [a,b]=side(-h.rx*.18,h.rz*.85);
  art.box(a,b,.41,.075,.17,y+.34,'#657965',h.angle);
  art.box(a,b,.31,.083,.038,y+.407,'#d7c8a8',h.angle);
  lampPost(art,...side(h.rx*.22,h.rz*.85));
}

function habitatDetails(art:SiteArt,h:ZooHabitat,ring:Ring,road?:SafariRoad) {
  const at=local(h.at,h.angle);
  const put=(u:number,v:number):Point3=>{
    const [x,z]=at(u*h.rx,v*h.rz);
    return [x,art.floor(x,z)+.12,z];
  };
  if(h.key==='elephant-odyssey'||h.key==='giraffe'||h.key==='gaur'){
    for(const [u,v] of [[-.30,-.36],[.50,.22]]){
      const [x,y,z]=put(u,v);
      const tall=h.key==='giraffe'?1.15:.62;
      for(const d of [-.13,.13])art.cylinder(x+d,z,.047,tall,y,'#7e7056',7,.034);
      art.box(x,z,.35,.25,.096,y+tall-.048,'#95825d',h.angle);
      art.box(x,z,.31,.20,.04,y+tall+.049,'#81856a',h.angle);
    }
    const [x,y,z]=put(.06,.53);
    art.box(x,z,.78,.34,.066,y,'#aaa38d',h.angle);
    art.box(x,z,.70,.25,.022,y+.063,'#719594',h.angle,'glass');
  }
  if(h.kind==='moat'||h.kind==='safari'){
    for(let i=0;i<(h.kind==='safari'?7:4);i++){
      const turn=(i+.25)*Math.PI*2/(h.kind==='safari'?7:4);
      const [x,y,z]=put(Math.cos(turn)*.43,Math.sin(turn)*.43);
      if(!pointInPolygon(x,z,ring)||road?.(x,z,.91))continue;
      art.rock(x,z,.23+(i%3)*.08,.23+(i%2)*.10,y+.027,stone,turn);
      if(i%2===0)art.beam([x-.28,y+.09,z+.14],[x+.31,y+.20,z-.18],.090,'#8a7356');
    }
  }
  if(h.kind==='pool')for(let i=0;i<9;i++){
    const turn=(i+.4)*.32;
    const [x,y,z]=put(Math.cos(turn)*.84,Math.sin(turn)*.70);
    for(const bend of [-.039,0,.045])art.beam([x,y,z],[x+bend,y+.17,z+.037],.012,reeds);
  }
}

export function *buildZooEnclosures(art:SiteArt,safariRoad:SafariRoad) {
  for(const h of zooHabitats){
    const ring=zooBoundary(h),at=local(h.at,h.angle);
    if(h.kind==='aviary'){
      aviary(art,h);
      viewingBay(art,h);
      yield;
      continue;
    }
    art.grade(ring,.087,h.kind==='safari'?'#9fa37a':h.kind==='moat'?'#aaa989':'#a7ae84');
    if(h.kind==='moat')pond(art,h.at,h.rx*.87,h.rz*.83,h.angle,true);
    if(h.kind==='pool'){
      if(h.key==='hippo'){
        for(const side of [-1,1])pond(art,at(0,side*h.rz*.41),h.rx*.73,h.rz*.335,h.angle);
      }else{
        const large=h.key==='wetland';
        pond(art,at(-h.rx*.11,h.rz*.14),h.rx*(large?.81:.63),h.rz*(large?.79:.67),h.angle);
      }
      if(h.key==='crocodiles')pond(art,at(h.rx*.54,-h.rz*.41),h.rx*.22,h.rz*.33,h.angle);
    }
    if(h.kind==='paddock'){
      art.grade(oval(...at(-h.rx*.11,h.rz*.29),h.rx*.66,h.rz*.57,15,h.angle),.114,'#b8ac86');
      if(h.key==='elephant-odyssey')pond(art,at(-h.rx*.59,h.rz*.22),1.48,.75,h.angle);
      if(h.key==='deer-land')for(const side of [-1,1]){
        const x=side*h.rx*.27;
        barrier(art,[at(x,-h.rz*.70),at(x,h.rz*.66)],.27,.61);
      }
      if(h.key==='rhino')pond(art,at(h.rx*.49,-h.rz*.49),.33,.26,h.angle);
    }
    if(h.key==='primates'){
      for(const x of [-h.rx*.74,0,h.rx*.68]){
        const [a,b]=at(x,-h.rz*.17),y=art.floor(a,b)+.13;
        art.beam([a-.31,y,b-.15],[a+.12,y+.79,b-.15],.077,'#997d54');
        art.beam([a+.29,y,b+.21],[a+.12,y+.79,b-.15],.073,'#997d54');
        art.box(a,b,.50,.48,.081,y+.53,'#a28a5e');
        art.beam([a-.45,y+.53,b],[a+.37,y+.55,b+.17],.034,'#b29a71');
      }
      barrier(art,[at(-.64,-2.36),at(-.5,1.92),at(-.32,1.93)],.67,.43);
    }
    if(h.kind==='garden'){
      for(const side of [-1,1]){
        const [x,z]=at(side*h.rx*.55,0);
        art.grade(oval(x,z,.55,h.rz*.75,14,h.angle),.125,side>0?'#ac776e':'#c5a76b');
        for(let j=0;j<6;j++){
          const [a,b]=at(side*(h.rx*.42+(j%2)*.22),((j-2.5)/5)*h.rz);
          art.rock(a,b,.14,.21,art.floor(a,b)+.13,j%2?'#ae7172':'#d0ab59',j);
        }
      }
      art.path([at(0,-h.rz),at(0,h.rz)],.36,.148,gravel);
    }else{
      const road=h.kind==='safari'?safariRoad:undefined;
      barrier(art,ring,h.kind==='primate'?.66:h.kind==='safari'?.55:.37,h.kind==='safari'?1.0:1.05,h.kind==='moat',road);
      if(h.key!=='wetland')shelter(art,at(h.rx*.53,-h.rz*.57),h.angle,
        Math.min(2.45,Math.max(.72,h.rx*.49)),Math.min(1.18,h.rz*.47),
        h.kind==='moat'?'#a87d62':'#788d77',h.kind!=='safari');
      for(let j=0;j<(h.kind==='safari'?24:6);j++){
        const a=j*2.399, edge=.55+(j%4)*.105;
        const [x,z]=at(Math.cos(a)*h.rx*edge,Math.sin(a)*h.rz*edge);
        if(!pointInPolygon(x,z,ring)||road?.(x,z,.72))continue;
        if(j%3!==1&&h.kind!=='pool')art.tree(x,z,.90+(j%5)*.25,'#768965',j%7===0);
        else art.rock(x,z,.18+(j%4)*.07,.19,art.floor(x,z)+.093,stone,j);
      }
    }
    habitatDetails(art,h,ring,h.kind==='safari'?safariRoad:undefined);
    viewingBay(art,h);
    yield;
  }
}

export function buildZooEntrance(art:SiteArt) {
  const at:MapPoint=[-140.52,604.45], angle=Math.PI*.46, place=local(at,angle);
  const y=art.floor(...at),brick='#aba694',cap='#827a68';
  art.grade([place(-3,-1.4),place(3,-1.4),place(3,1.8),place(-3,1.8)],.13,'#beb39c');
  for(const side of [-1,1]){
    const [x,z]=place(side*1.95,0);
    art.box(x,z,.29,.52,.89,y,brick,angle);
    for(let n=1;n<9;n++)art.box(x,z,.297,.527,.012,y+n*.092,'#918e7e',angle);
    art.box(x,z,.39,.56,.06,y+.866,green,angle);
    const [a,b]=place(side*3.18,-.03);
    art.box(a,b,2.32,.37,.43,y,brick,angle);
    for(let n=1;n<5;n++)art.box(a,b,2.33,.375,.015,y+n*.085,'#918d7b',angle);
    lampPost(art,...place(side*2.35,.59),true);
  }
  art.box(...at,4.17,.31,.14,y+.882,green,angle);
  art.box(...at,4.25,.23,.23,y+.98,cap,angle);
  const board=[place(-2.12,-.117),place(2.12,-.117),place(2.12,.117),place(-2.12,.117)];
  const signage=edgeFacing(walls(art,board),1,0);
  word(signage,'NEHRU ZOOLOGICAL PARK',.5,y+1.088,.042,'#eee4c9',false,.012);
  art.box(...at,.46,.68,.44,y,brick,angle);
  const glazed=place(0,.352);
  art.box(...glazed,.35,.045,.22,y+.215,'#506261',angle,'glass');
  art.box(...at,.56,.74,.063,y+.445,green,angle);
  art.cylinder(...at,.18,.075,y+.60,'#cbb998',16);
  art.uplight(...place(-1.42,.40),3.5,9);
  art.uplight(...place(1.42,.40),3.5,9);
}

export function *buildZooPerimeter(art:SiteArt,boundary:Ring) {
  const ring=exterior(boundary);
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length];
    const dx=a-x,dz=b-z,length=Math.hypot(dx,dz);
    if(length<.03)continue;
    const divisions=Math.ceil(length/1.45),nx=dz/length*.105,nz=-dx/length*.105;
    for(let j=0;j<divisions;j++){
      const t=j/divisions,u=(j+1)/divisions;
      const px=x+dx*t,pz=z+dz*t,qx=x+dx*u,qz=z+dz*u;
      if((px+qx)/2>-145&&Math.abs((pz+qz)/2-604.7)<3.1)continue;
      const y=art.floor(px,pz)-.065,v=art.floor(qx,qz)-.065;
      const height=px>-166?.47:.38;
      const point=(end:boolean,side:number,lift:number):Point3=>end?[qx+side*nx,v+lift,qz+side*nz]:[px+side*nx,y+lift,pz+side*nz];
      for(const side of [-1,1])for(let course=0;course<3;course++){
        const low=height*course/3,high=height*(course+1)/3;
        art.surface([point(false,side,low),point(true,side,low),point(true,side,high),point(false,side,high)],
          ['#a39d88','#b3ab96','#aaa18b'][(course+(j%3===2?1:0))%3]);
      }
      art.surface([point(false,-1.23,height+.018),point(false,1.23,height+.018),
        point(true,1.23,height+.018),point(true,-1.23,height+.018)],'#9b947e');
      if(j===0||j%3===0)art.box(px,pz,.265,.27,height+.038,y,'#a9a28d',-Math.atan2(dz,dx));
    }
    if(i%5===0)yield;
  }
}

export function *buildZooVisitorDetails(art:SiteArt,paths:Ring[],shore:Ring) {
  for(const [key,width,depth,angle,roof] of [
    ['reptiles',3.7,2.2,-.26,'#8b8c78'],['nocturnal',2.68,1.68,-.36,'#788a78'],
    ['museum',2.17,1.45,.14,'#ae8270'],['aquarium',2.25,1.38,-.16,'#6c928b'],
    ['safari-point',2.23,1.08,-.47,'#a37b60'],
  ] as const){
    const [,at]=zooExhibits[key];
    shelter(art,at,angle,width,depth,roof,true);
    const place=local(at,angle),front=depth*.58;
    const [x,z]=place(0,front),base=art.floor(x,z);
    art.box(x,z,width*.76,.34,.055,base+.103,'#c5b595',angle);
    for(const side of [-1,1]){
      const [a,b]=place(side*width*.34,front+.26),y=art.floor(a,b);
      art.box(a,b,.23,.23,.128,y+.11,'#a89976',angle);
      art.tree(a,b,.27,'#748465');
    }
    const trim=place(0,front+.02);
    const sign:Ring=[place(-width*.39,front),place(width*.39,front),place(width*.39,front+.075),place(-width*.39,front+.075)];
    art.box(...trim,width*.78,.075,.118,base+.50,green,angle);
    const face=edgeFacing(walls(art,sign),x-at[0],z-at[1]);
    const caption=zooExhibits[key][0].toUpperCase();
    word(face,caption,.5,base+.563,Math.min(.013,width*.70/(caption.length*4)),'#e8d8bd',false,.012,'lamp');
    lampPost(art,...place(width*.51,depth*.55),true);
    yield;
  }
  for(const [index,path] of paths.entries()){
    if(![0,3,6,13,18,27,28,29,30].includes(index))continue;
    let next=index===0?.45:1.7;
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[a,b]=path[i],distance=Math.hypot(a-x,b-z);
      if(distance<.01)continue;
      for(;next<=distance;next+=index===0?1.75:3.65){
        const f=next/distance, nx=x+(a-x)*f+(b-z)*.52/distance,nz=z+(b-z)*f-(a-x)*.52/distance;
        if(!pointInPolygon(nx,nz,shore))lampPost(art,nx,nz,index===3||index===18);
      }
      next-=distance;
    }
    yield;
  }
  const [,bridge]=zooExhibits['viewpoint-bridge'], y=art.floor(...bridge);
  art.box(...bridge,2.38,.75,.119,y+.145,'#b4aa96',-.45);
  const side=local(bridge,-.45);
  for(const v of [-.34,.34]){
    const [a,b]=side(-1.11,v),[x,z]=side(1.11,v);
    art.beam([a,y+.51,b],[x,y+.51,z],.049,green);
    for(const u of [-1.08,-.54,0,.54,1.08])art.cylinder(...side(u,v),.025,.26,y+.26,green,6);
  }
  for(let i=2;i<shore.length;i+=2){
    const [x,z]=shore[i];
    art.rock(x,z,.40,.25,art.floor(x,z)+.03,stone,i);
    if(i%4===0)art.rock(x+.19,z+.14,.20,.26,art.floor(x+.19,z+.14)+.044,reeds,i);
  }
}
