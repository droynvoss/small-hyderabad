import { pointInPolygon, seededRandom } from './geo.mjs';
import { edgeFacing, walls, word } from './hitec-facade';
import { exterior, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import { zooHabitats, zooExhibits, type ZooHabitat } from './zoo-layout';
import { segmentClearance, zooReeds, zooTree } from './zoo-planting';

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

function barrier(art:SiteArt,ring:Ring,height:number,spacing:number,wall=false,road?:SafariRoad,mesh=false) {
  const closed=[...ring,ring[0]];
  if(wall)art.path(closed,.19,.155,stone);
  const rail=mesh?'#666e62':wall?'#7c8070':green;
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
      if(mesh){
        const wire=(factor:number,lift:number):Point3=>[px+(qx-px)*factor,y+(qy-y)*factor+lift,pz+(qz-pz)*factor];
        for(let k=0;k<6;k++){
          const u=(k+.12)/6,v=(k+.88)/6,m=(u+v)*.5;
          art.beam(wire(u,.055),wire(v,height*.86),.009,'#788879');
          art.beam(wire(v,.055),wire(u,height*.86),.009,'#828e80');
          if(k%2===0)art.beam(wire(m,height*.87),wire(m,height),.010,rail);
        }
      }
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

function concreteBasin(art:SiteArt,at:MapPoint,rx:number,rz:number,angle:number,tint='#648479',wall=false) {
  const shore=oval(...at,rx,rz,20,angle),waterline=oval(...at,rx*.88,rz*.79,20,angle);
  art.grade(shore,.140,'#ada28a');
  art.water(waterline,.152,tint);
  art.path([...shore,shore[0]],.054,.167,'#c1b69c');
  const place=local(at,angle),steps=[-.54,-.39,-.24];
  for(const [i,position] of steps.entries()){
    const [x,z]=place(rx*position,-rz*.70);
    art.box(x,z,rx*.14,rz*.34,.018,art.floor(x,z)+.141+i*.009,['#9eaa8f','#a3a48b','#b9ae92'][i],angle);
  }
  if(wall){
    const rear=shore.slice(10,19);
    for(let i=1;i<rear.length;i++){
      const [x,z]=rear[i-1],[u,v]=rear[i],a=art.floor(x,z),b=art.floor(u,v);
      art.surface([[x,a+.144,z],[u,b+.144,v],[u,b+.253,v],[x,a+.253,z]],i%3===0?'#b0ac9d':'#9b998b');
      art.beam([x,a+.253,z],[u,b+.253,v],.035,'#c5bea9');
    }
    const [x,z]=place(rx*.47,-rz*.39);
    const base=art.floor(x,z);
    art.cylinder(x,z,.037,.31,base+.13,'#c7bfac',10,.034);
    art.cylinder(x,z,.041,.028,base+.431,'#d1c7ad',10,.034);
  }
}

function sheetRoof(art:SiteArt,at:MapPoint,angle:number,width:number,depth:number,eave:number,rise:number,
  color:string,seam:string,gabled=true) {
  const localPoint=local(at,angle),half=depth*.50;
  const point=(u:number,v:number,h=eave):Point3=>{
    const [x,z]=localPoint(u,v);
    const slope=gabled?1-Math.abs(v)/half:(v+half)/depth;
    return [x,h+Math.max(0,slope)*rise,z];
  };
  const halfWidth=width*.50;
  for(const [a,b] of gabled?[[-half,0],[0,half]]:[[-half,half]]){
    art.surface([point(-halfWidth,a),point(-halfWidth,b),point(halfWidth,b),point(halfWidth,a)],color);
    const strips=Math.max(4,Math.min(24,Math.round(width/.13)));
    for(let i=1;i<strips;i++){
      const u=width*(i/strips-.50);
      art.beam(point(u,a,eave+.012),point(u,b,eave+.012),.016,seam);
    }
    for(const u of [-halfWidth,halfWidth])art.beam(point(u,a),point(u,b),.040,seam);
  }
  for(const v of [-half,half])art.beam(point(-halfWidth,v),point(halfWidth,v),.041,seam);
  if(gabled)art.beam(point(-halfWidth,0),point(halfWidth,0),.038,seam);
}

function giraffeShade(art:SiteArt,h:ZooHabitat,at:MapPoint){
  const place=local(at,h.angle),y=art.floor(...at),w=2.35,d=1.18;
  art.box(...at,w,d,.105,y,'#b8aa8d',h.angle);
  art.box(...place(0,-.30),w*.88,.17,.41,y+.10,'#a79b7a',h.angle);
  for(const u of [-.95,0,.95])for(const v of [-.41,.41]){
    const support=place(u,v);
    art.box(...support,.10,.10,.075,y+.105,'#a89d82',h.angle);
    art.box(...support,.038,.043,.79,y+.165,'#4f6357',h.angle);
  }
  sheetRoof(art,at,h.angle,w*1.15,d*1.22,y+.92,.212,'#bec0a9','#859082');
  const truss=(u:number,v:number,lift:number):Point3=>{
    const [x,z]=place(u,v);
    return [x,y+lift,z];
  };
  for(const x of [-1.19,0,1.19]){
    art.beam(truss(x,-.67,.92),truss(x,.67,.92),.028,'#53655b');
    art.beam(truss(x,0,1.13),truss(x,0,.92),.024,'#53655b');
    for(const side of [-1,1])art.beam(truss(x,0,.92),truss(x,side*.38,1.01),.024,'#53655b');
  }
  for(let i=0;i<18;i++){
    const x=(i/18-.47)*w;
    art.box(...place(x,-.47),.135,.019,.28,y+.61,['#b0a286','#b9ae91','#aa9f84'][i%3],h.angle);
  }
}

function carnivoreDen(art:SiteArt,h:ZooHabitat,at:MapPoint){
  const place=local(at,h.angle),y=art.floor(...at),white=h.key==='white-tiger';
  const color=white?'#ad7259':'#9b8c79',trim=white?'#d09b7e':'#b4aa8e';
  const width=Math.min(h.rx*.48,1.34),depth=Math.min(h.rz*.44,.91);
  art.box(...at,width,depth,.445,y+.078,color,h.angle);
  art.box(...at,width*1.08,depth*1.11,.045,y+.518,trim,h.angle);
  const [x,z]=place(0,depth*.510);
  art.arch(x,z,y+.083,width*.47,.36,h.angle,trim,false);
  const [a,b]=place(0,depth*.519);
  art.arch(a,b,y+.086,width*.35,.29,h.angle,'#393c36',false);
  for(const side of [-1,1]){
    art.box(...place(side*width*.37,depth*.522),width*.16,.033,.14,y+.188,'#746e5e',h.angle);
  }
  const [p,q]=place(0,depth*.62);
  art.grade(oval(p,q,width*.55,.23,10,h.angle),.124,white?'#ae9470':'#a49776');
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
  art.glow(a,b,y+h+.075,Math.max(1.8,width*1.15),4.1);
}

function aviary(art:SiteArt,h:ZooHabitat) {
  const toWorld=local(h.at,h.angle), [x,z]=h.at, y=art.floor(x,z);
  const frames=Math.max(4,Math.round(h.rx*1.95));
  const apex=(u:number,v:number,lift:number):Point3=>{
    const [a,b]=toWorld(u,v);
    return [a,y+lift,b];
  };
  art.prism(zooBoundary(h),y-.09,.23,'#a9a189','#a4a98b');
  const ribs=[[-1,.16],[-1,.48],[-.89,.70],[-.66,.89],[-.35,1.009],[0,1.036],
    [.35,1.009],[.66,.89],[.89,.70],[1,.48],[1,.16]];
  for(let j=0;j<=frames;j++){
    const u=h.rx*(2*j/frames-1);
    for(let i=1;i<ribs.length;i++){
      const [v,lift]=ribs[i-1],[w,next]=ribs[i];
      art.beam(apex(u,v*h.rz,lift),apex(u,w*h.rz,next),.029,green);
    }
    for(const v of [-h.rz,h.rz]){
      if(j<frames)for(const level of [.28,.43,.58]){
        art.beam(apex(u,v,level),apex(u+2*h.rx/frames,v,level),.012,'#798877');
      }
    }
  }
  for(const [v,lift] of ribs) {
    art.beam(apex(-h.rx,v*h.rz,lift),apex(h.rx,v*h.rz,lift),.016,'#627869');
  }
  for(const side of [-1,1]){
    const [a,b]=toWorld(side*h.rx*.68,0);
    sheetRoof(art,[a,b],h.angle,h.rx*.42,h.rz*1.54,y+.662,.11,'#899688','#687d71');
    const [u,v]=toWorld(side*h.rx*.54,h.rz*.29);
    zooTree(art,u,v,.66,.38,'neem',0);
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

function habitatLamps(art:SiteArt,h:ZooHabitat,ring:Ring,blocked:SafariRoad) {
  const place=local(h.at,h.angle);
  const safari=h.kind==='safari';
  const broad=Math.max(h.rx,h.rz);
  const count=safari&&broad>5?8:broad>3?4:2;
  const reach=safari?Math.max(3.6,broad*.94):Math.max(2.4,broad*.86);
  // Shielded maintenance lights sit near the enclosure edge, clear of visitor
  // paths and the safari route. Their softer pools overlap inside the habitat.
  for(let i=0;i<count;i++){
    const angle=2*Math.PI*i/count+.42;
    const u=Math.cos(angle)*h.rx,v=Math.sin(angle)*h.rz;
    for(const edge of [.93,.84,.75]){
      const [x,z]=place(u*edge,v*edge);
      if(!pointInPolygon(x,z,ring)||blocked(x,z,.47))continue;
      const y=art.floor(x,z),height=safari?.88:.57;
      const aim=-Math.atan2(h.at[1]-z,h.at[0]-x);
      art.cylinder(x,z,.020,height,y+.072,'#596958',7,.014);
      art.box(x,z,.101,.062,.048,y+height+.069,'#516358',aim);
      art.box(x,z,.087,.051,.011,y+height+.059,'#e0c69e',aim,'lamp');
      const [a,b]=place(u*(edge-.095),v*(edge-.095));
      art.glow(a,b,y+height+.064,reach,safari?3.7:4.3);
      break;
    }
  }
}

function habitatDetails(art:SiteArt,h:ZooHabitat,ring:Ring,road?:SafariRoad) {
  const at=local(h.at,h.angle);
  const put=(u:number,v:number):Point3=>{
    const [x,z]=at(u*h.rx,v*h.rz);
    return [x,art.floor(x,z)+.12,z];
  };
  if(h.key==='elephant-odyssey'||h.key==='giraffe'||h.key==='gaur'){
    for(const [u,v] of [[-.27,-.53],[.55,.32]]){
      const [x,y,z]=put(u,v);
      const tall=h.key==='giraffe'?1.15:.62;
      for(const d of [-.13,.13])art.cylinder(x+d,z,.047,tall,y,'#7e7056',7,.034);
      art.box(x,z,.35,.25,.096,y+tall-.048,h.key==='giraffe'?'#637c84':'#95825d',h.angle);
      art.box(x,z,.31,.20,.04,y+tall+.049,'#97945f',h.angle);
    }
    const [x,y,z]=put(.06,.53);
    art.box(x,z,.78,.34,.066,y,'#aaa38d',h.angle);
    art.box(x,z,.70,.25,.022,y+.063,'#719594',h.angle,'glass');
  }
  if(h.kind==='moat'||h.kind==='safari'){
    for(let i=0;i<(h.kind==='safari'?7:4);i++){
      const turn=(i+.25)*Math.PI*2/(h.kind==='safari'?7:4);
      const [x,y,z]=put(Math.cos(turn)*.67,Math.sin(turn)*.65);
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

function habitatPlanting(art:SiteArt,h:ZooHabitat,ring:Ring,clear:SafariRoad) {
  const at=local(h.at,h.angle), random=seededRandom(Math.round(h.at[0]*1004+h.at[1]*3719));
  const flagship=h.key==='giraffe'||h.key==='elephant-odyssey'||h.kind==='moat';
  const samples=h.kind==='safari'?36:flagship?23:10;
  for(let j=0;j<samples;j++){
    const a=j*2.399+(random()-.5)*.47, edge=.66+random()*.29;
    const [x,z]=at(Math.cos(a)*h.rx*edge,Math.sin(a)*h.rz*edge);
    if(!pointInPolygon(x,z,ring)||clear(x,z,.48))continue;
    const tall=(h.kind==='safari'&&j%3===0)||(h.rx>3.0&&j%6===0);
    const obscuresView=Math.sin(a)>.10&&h.kind!=='safari';
    if(tall&&!obscuresView){
      const palm=h.key==='giraffe'||h.key==='elephant-odyssey';
      const height=.79+random()*.47;
      zooTree(art,x,z,palm?height*1.28:height,height*.53,palm?'palm':j%3===0?'banyan':'tamarind',flagship?2:0);
    }else{
      const damp=h.kind==='moat'||h.kind==='pool';
      const y=art.floor(x,z)+.118;
      if(j%3===0)art.rock(x,z,.11+random()*.14,.08+random()*.09,y,stone,a);
      zooReeds(art,x,z,(damp?.16:.095)+random()*.15,a,.119);
      const [u,v]=[x+Math.cos(a)*.18,z+Math.sin(a)*.18];
      if(!clear(u,v,.42)&&pointInPolygon(u,v,ring))zooReeds(art,u,v,.10+random()*.12,a+.43,.118);
    }
  }
}

export function *buildZooEnclosures(art:SiteArt,safariRoad:SafariRoad,paths:Ring[],rail:{x:number;z:number}[]) {
  const clearance=segmentClearance([...paths,rail.map(({x,z})=>[x,z])],1.25);
  for(const h of zooHabitats){
    const ring=zooBoundary(h),at=local(h.at,h.angle);
    const clear:SafariRoad=(x,z,reach)=>clearance(x,z)<reach||safariRoad(x,z,reach);
    if(h.kind==='aviary'){
      aviary(art,h);
      viewingBay(art,h);
      habitatLamps(art,h,ring,clear);
      yield;
      continue;
    }
    art.grade(ring,.087,h.kind==='safari'?'#9fa37a':h.kind==='moat'?'#aaa989':h.kind==='pool'?'#b6aa8b':'#acb283');
    if(h.kind==='moat')pond(art,h.at,h.rx*.87,h.rz*.83,h.angle,true);
    if(h.kind==='pool'){
      if(h.key==='hippo'){
        for(const side of [-1,1])concreteBasin(art,at(0,side*h.rz*.41),h.rx*.73,h.rz*.335,h.angle,'#718778');
        const back=at(.07,-h.rz*.81),y=art.floor(...back);
        art.box(...back,h.rx*1.03,.098,.39,y+.08,'#a37158',h.angle);
        art.box(...back,h.rx*1.07,.121,.041,y+.468,'#bd9780',h.angle);
      }else{
        const large=h.key==='wetland';
        pond(art,at(-h.rx*.11,h.rz*.14),h.rx*(large?.81:.63),h.rz*(large?.79:.67),h.angle);
      }
      if(h.key==='crocodiles')pond(art,at(h.rx*.54,-h.rz*.41),h.rx*.22,h.rz*.33,h.angle);
    }
    if(h.kind==='paddock'){
      art.grade(oval(...at(-h.rx*.11,h.rz*.18),h.rx*.63,h.rz*.56,16,h.angle),.114,
        h.key==='giraffe'?'#c5b189':h.key==='elephant-odyssey'?'#b7a07b':'#b9ad86');
      if(h.key==='elephant-odyssey'){
        concreteBasin(art,at(-h.rx*.59,h.rz*.22),1.54,.82,h.angle,'#64857f',true);
        art.grade(oval(...at(-h.rx*.62,-h.rz*.28),1.10,.48,12,h.angle),.117,'#a49472');
      }
      if(h.key==='giraffe'){
        art.grade(oval(...at(-h.rx*.44,-h.rz*.47),1.37,.62,12,h.angle),.117,'#a4a679');
      }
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
      const mesh=h.key==='giraffe'||h.key==='rhino'||h.kind==='primate';
      barrier(art,ring,h.kind==='primate'?.66:h.kind==='safari'?.55:h.key==='giraffe'?.57:.37,
        h.kind==='safari'?1.0:1.05,h.kind==='moat',road,mesh);
      const shade=at(h.rx*.53,-h.rz*.57);
      if(!clear(...shade,.57)){
        if(h.key==='giraffe')giraffeShade(art,h,shade);
        else if(h.key==='white-tiger'||h.key==='bengal-tiger')carnivoreDen(art,h,shade);
        else if(h.key!=='wetland')shelter(art,shade,h.angle,Math.min(2.45,Math.max(.72,h.rx*.49)),
          Math.min(1.18,h.rz*.47),h.kind==='moat'?'#a87d62':'#788d77',h.kind!=='safari');
      }
      habitatPlanting(art,h,ring,clear);
    }
    habitatDetails(art,h,ring,h.kind==='safari'?safariRoad:undefined);
    viewingBay(art,h);
    if(h.key!=='wetland')habitatLamps(art,h,ring,clear);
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

function reptileHouse(art:SiteArt,at:MapPoint,angle:number,width:number,depth:number) {
  const place=local(at,angle),y=art.floor(...at),front=depth*.48;
  const back=place(0,-depth*.11);
  art.box(...back,width*.89,depth*.82,.61,y+.03,'#98735f',angle);
  art.box(...back,width*.85,depth*.81,.045,y+.63,'#b59578',angle);
  const sizes=[.34,.23,.33,.29,.27,.37,.28,.32,.26];
  for(let i=0;i<sizes.length;i++){
    const u=(i-4)*width*.10;
    if(i===4)continue;
    const [x,z]=place(u,front-.09+Math.sin(i*1.6)*.05);
    art.rock(x,z,sizes[i],.45+(i%3)*.095,y+.123,['#a77866','#ad8472','#926a5c'][i%3],i*.73);
  }
  const [x,z]=place(0,front+.01);
  art.arch(x,z,y+.093,width*.30,.72,angle,'#c39377',false);
  const [u,v]=place(0,front+.028);
  art.arch(u,v,y+.09,width*.224,.56,angle,'#3f3932',false);
  for(let i=0;i<5;i++){
    const a=(i+.28)*.52+.20;
    const [p,q]=place(Math.cos(a)*width*.11,front+.042);
    art.box(p,q,.058,.017,.054,y+.12+.61*Math.sin(a),'#a16c59',angle);
  }
  for(const side of [-1,1]){
    const [a,b]=place(side*width*.27,front+.21),base=art.floor(a,b);
    art.box(a,b,width*.27,.27,.055,base+.104,'#b3a487',angle);
    for(let i=0;i<4;i++){
      const [p,q]=place(side*width*(.18+i*.068),front+.21);
      zooReeds(art,p,q,.20+(i%2)*.08,i+side,.152);
    }
  }
}

export function *buildZooVisitorDetails(art:SiteArt,paths:Ring[],shore:Ring,rail:Ring) {
  for(const [key,width,depth,angle,roof] of [
    ['reptiles',3.7,2.2,-.26,'#8b8c78'],['nocturnal',2.68,1.68,-.36,'#788a78'],
    ['museum',2.17,1.45,.14,'#ae8270'],['aquarium',2.25,1.38,-.16,'#6c928b'],
    ['safari-point',2.23,1.08,-.47,'#a37b60'],
  ] as const){
    const [,at]=zooExhibits[key];
    if(key==='reptiles')reptileHouse(art,at,angle,width,depth);
    else shelter(art,at,angle,width,depth,roof,true);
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
    if(key!=='reptiles'){
      art.box(...trim,width*.78,.075,.118,base+.50,green,angle);
      const face=edgeFacing(walls(art,sign),x-at[0],z-at[1]);
      const caption=zooExhibits[key][0].toUpperCase();
      word(face,caption,.5,base+.563,Math.min(.013,width*.70/(caption.length*4)),'#e8d8bd',false,.012,'lamp');
    }
    lampPost(art,...place(width*.51,depth*.55),true);
    yield;
  }
  const railClearance=segmentClearance([rail],.8),pathClearance=segmentClearance(paths,.8);
  const previous:MapPoint[]=[];
  for(const [index,path] of paths.entries()){
    const safari=index>=4&&index<=8;
    const main=[0,1,2,3,18,23,24,25,27,28,30].includes(index);
    const spacing=index===0?1.75:safari?5.6:main?3.2:3.9;
    let next=Math.min(1.25,spacing*.35);
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[a,b]=path[i],distance=Math.hypot(a-x,b-z);
      if(distance<.01)continue;
      for(;next<=distance;next+=spacing){
        const f=next/distance,px=x+(a-x)*f,pz=z+(b-z)*f;
        for(const side of [1,-1]){
          const nx=px+side*(b-z)*.55/distance,nz=pz-side*(a-x)*.55/distance;
          if(pointInPolygon(nx,nz,shore)||railClearance(nx,nz)<.36||pathClearance(nx,nz)<.37||
            previous.some(([u,v])=>(u-nx)**2+(v-nz)**2<1.5**2))continue;
          lampPost(art,nx,nz,main||safari);
          previous.push([nx,nz]);
          break;
        }
      }
      next-=distance;
    }
    yield;
  }
  const [,bridge]=zooExhibits['viewpoint-bridge'], y=art.floor(...bridge);
  art.box(...bridge,2.38,.75,.119,y+.145,'#b4aa96',-.45,'floodlit');
  const side=local(bridge,-.45);
  for(const v of [-.34,.34]){
    const [a,b]=side(-1.11,v),[x,z]=side(1.11,v);
    art.beam([a,y+.51,b],[x,y+.51,z],.049,green);
    for(const u of [-1.08,-.54,0,.54,1.08])art.cylinder(...side(u,v),.025,.26,y+.26,green,6);
  }
  const clearance=segmentClearance(paths,1.2);
  for(let i=1;i<shore.length;i++){
    const [x,z]=shore[i-1],[a,b]=shore[i],dx=a-x,dz=b-z,distance=Math.hypot(dx,dz);
    if(distance<.08)continue;
    const direction=pointInPolygon((x+a)*.50+dz/distance*.23,(z+b)*.50-dx/distance*.23,shore)?-1:1;
    const nx=direction*dz/distance,nz=-direction*dx/distance;
    const n=Math.min(5,Math.max(1,Math.ceil(distance/.81)));
    for(let j=0;j<n;j++){
      const t=(j+.33)/n,edge=.18+(i%3)*.095,px=x+dx*t+nx*edge,pz=z+dz*t+nz*edge;
      if(clearance(px,pz)<.49||pointInPolygon(px,pz,shore))continue;
      const y=art.floor(px,pz)+.032,height=.16+(j%3)*.06;
      if((i+j)%3===0)art.rock(px,pz,.19+(j%2)*.09,height*.66,y,stone,i+.21*j);
      zooReeds(art,px,pz,height,i+j,.036);
    }
  }
}
