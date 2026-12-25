import { standDimensions } from './observed-aircraft';
import tender from './airport-tender.json' with {type:'json'};
import { createAirportShuttles, createCargoTrucks } from './airport-service';
import { roundedGroundPath, standGuidance } from './airport-taxi';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { facadeMark, poleLight, roofEdge, walls, word } from './hitec-facade';
import { airsideBusRoute, rgiaBusRamps, rgiaParkingPads, rgiaPadPoint as atPad, freightAngle as turn, rgiaCargoBuildings, rgiaCargoDrives, rgiaDisplayStands, rgiaRemoteGates, rgiaFreightSurfaces, rgiaNavigationEquipment, rgiaTower } from './rgia-layout';
import { SiteArt } from './site-model-kit';
import type { TerrainField } from './terrain';
import type { Airport, MapPoint } from './transit-data';
import { distanceToAirportSegment, rgiaRotaries } from './rgia-airfield';
import { rgiaWoods } from './rgia-woodland';
import { applyIllustratedMaterial } from './illustrated-material';
import * as T from 'three';

const paint='#e4c77f',rubber='#414b4b',steel='#687a7c',rail='#a3a99c';

function warehouse(art:SiteArt,b:typeof rgiaCargoBuildings[number]) {
  const q=yard(art,b.x,b.z,turn),y=q.grade(0,0)+.045;
  const {width:w,depth:d,height:h,dock:sign}=b,wall=sign===1?2:0;
  const main=q.rectangle(0,0,w,d),faces=walls(art,main);
  const blueDart=b.name==='BLUE DART';
  art.prism(main,y,h,blueDart?'#b5c1c4':'#c4c8bd',b.roof);
  roofEdge(art,main,y+h+.034,'#ece8d9',.12);
  const amazon=b.name==='AMAZON';
  for(const face of faces){
    if(!amazon){face.panel(0,1,y+h-.28,y+h-.12,b.trim,'metal',.018);continue;}
    face.panel(0,1,y,y+.36,'#b4a291');
    for(let u=.37;u<face.length;u+=.37){
      face.panel((u-.009)/face.length,u/face.length,y+.36,y+h-.075,'#acaeaa','metal',.008);
    }
  }
  for(let i=-w*.46;i<=w*.47;i+=.48){
    q.box(i,0,.038,d-.13,.045,y+h,b.roof,'metal');
  }
  const sails=Math.max(2,Math.round(w/3.1));
  for(let i=0;i<sails;i++){
    const u=(i+.5)*w/sails-w*.5;
    if(!b.solar){
      q.box(u,-d*.095,.20,d*.65,.077,y+h+.028,'#aabcb8','glass');
      q.box(u,d*.23,.37,.49,.16,y+h+.038,'#a1adab','metal');
    }else for(let j=0;j<5;j++){
      const v=-d*.30+j*d*.12;
      q.box(u,v,w/sails*.92,d*.106,.078,y+h+.074,j%2?'#4a616c':'#536d79','metal');
      q.box(u,v,w/sails*.86,.018,.014,y+h+.154,'#8b9794','metal');
    }
  }
  const edge=sign*d/2,approach=d*.5+2.06;
  art.grade(q.rectangle(0,sign*approach,w+1.1,4.02),.050,'#8f9896');
  art.path([q.at(-w/2,sign*(approach+1.65)),q.at(w/2,sign*(approach+1.65))],.042,.094,paint);
  const bays=Math.max(2,Math.floor(w/1.02));
  for(let i=0;i<bays;i++){
    const u=(i+.5)*w/bays-w*.5,door=i%4!==3;
    q.box(u,edge+sign*.038,.65,.06,.62,y+.153,door?'#526770':'#899e9e',door?'metal':'glass');
    if(door)for(let j=0;j<5;j++)q.box(u,edge+sign*.075,.59,.011,.020,y+.225+j*.098,'#829392');
    q.box(u,edge+sign*.39,.94,.80,.085,y+.86,b.trim,'metal');
    for(const side of [-1,1]){
      q.box(u+side*.44,edge+sign*.23,.04,.043,.20,y+.077,'#c6a55c');
      art.path([q.at(u+side*.44,edge+sign*.54),q.at(u+side*.44,edge+sign*2.52)],.023,.10,'#c9c6b7');
    }
    if(i%4===1)art.glow(...q.at(u,edge+sign*.97),y+1.04,4.2,6.4);
  }
  const front=faces[wall];
  if(amazon){
    // HYD3 has its full wordmark high on the grey skin, towards the corner.
    facadeMark(front,b.name,.16,y+h-.396,1.89,.545,.025,'#252933',false,'AMAZON CARGO');
  }else if(!blueDart)word(front,b.name,.5,y+h-.18,Math.min(h*.044,w/(b.name.length*5.1)),'#f0e9cd',false,.035,'lamp');
  if(blueDart){
    for(const face of faces){
      face.panel(.025,.975,y+h-.42,y+h-.05,b.trim,'metal',.028);
      face.panel(.025,.975,y+h-.42,y+h-.385,'#deb84e','solid',.032);
      word(face,b.name,.5,y+h-.209,Math.min(.052,face.length*.89/36),'#f8d330',false,.042,'lamp');
    }
    for(let i=0;i<5;i++){
      const v=-2.89+i*1.39;
      q.box(-w*.5-.04,v,.104,.60,.59,y+.132,'#384f64','metal');
      q.box(-w*.5-.41,v,.72,.73,.063,y+.72,'#1f4d75','metal');
      for(const u of [-2.31,-2.89])q.box(u,v,.36,.025,.013,q.grade(u,v)+.10,'#c5ad62');
    }
    art.path([q.at(-2.13,-d/2),q.at(-2.13,d/2)],.042,.11,'#dfbd60');
    art.grade(q.rectangle(-2.33,.03,1.64,d+.48),.052,'#939f9e');
  }
}

function controlTower(art:SiteArt) {
  const [x,z]=rgiaTower,y=art.floor(x,z),q=yard(art,x,z,turn);
  art.grade(q.rectangle(-.94,-.62,4.92,5.08),.064,'#a6ada4');
  q.box(-1.3,-1.2,3.75,3.03,1.11,y+.035,'#b0bab1');
  q.box(-1.3,-1.24,3.6,1.16,.14,y+1.16,'#e2e1d5');
  for(let i=0;i<8;i++)q.box(-2.85+i*.43,.32,.31,.035,.46,y+.43,'#789392','glass');
  art.cylinder(x,z,.89,.25,y+.065,'#acaa9d',24,.79);
  art.cylinder(x,z,.78,5.03,y+.27,'#d0cbbd',24,.70);
  for(let h=.62;h<5.1;h+=.258)art.cylinder(x,z,.776-(h-.27)*.014,.014,y+h,'#c2bfb3',24);
  q.box(-.22,.716,.235,.055,3.86,y+.42,'#4d514b');
  for(const h of [.43,1.35,2.28,3.21,4.18])q.box(-.22,.753,.273,.075,.067,y+h,'#ddd6c8');
  q.box(.684,-.08,.34,.33,4.86,y+.34,'#505c60');
  for(let i=0;i<15;i++){
    const h=y+.49+i*.316;
    q.box(.779,-.08,.34,.47,.057,h,'#b5b9b2');
    q.box(.91,-.08,.027,.395,.12,h+.052,'#829694','glass');
  }
  art.cylinder(x,z,.71,.36,y+5.27,'#95918a',28,.82);
  const base=5.58,top=7.53;
  const shell=(h:number)=>.77+(h-base)*(1.45-.77)/(top-base);
  for(const [from,to,material] of [[base,5.94,'metal'],[5.94,6.18,'glass'],[6.18,6.34,'metal'],[6.34,6.66,'glass'],
    [6.66,6.84,'metal'],[6.84,7.18,'glass'],[7.18,7.29,'metal'],[7.29,top,'glass']] as const){
    art.cylinder(x,z,shell(from),to-from,y+from,material==='glass'?'#466065':'#817e77',28,shell(to),material);
  }
  for(let i=0;i<28;i++){
    const a=(i+.5)*2*Math.PI/28,dx=Math.cos(a),dz=Math.sin(a);
    art.beam([x+dx*(shell(5.93)+.008),y+5.93,z+dz*(shell(5.93)+.008)],
      [x+dx*(shell(top)+.009),y+top,z+dz*(shell(top)+.009)],.023,'#adb2a9');
  }
  art.cylinder(x,z,1.48,.104,y+top,'#a8a698',28,1.55);
  art.cylinder(x,z,1.55,.065,y+top+.104,'#565751',28,1.52);
  art.cylinder(x-.78,z-.47,.018,.83,y+top+.149,'#aaa9a0',8);
  art.box(x-.80,z-.46,.12,.073,.06,y+top+.19, '#a85648',.45,'lamp');
  art.glow(x,z,y+7.03,3.2,5.6);
}

function navigation(art:SiteArt) {
  for(const {p:[x,z],type} of rgiaNavigationEquipment){
    const q=yard(art,x,z,turn),y=q.grade(0,0);
    if(type==='localizer'){
      art.grade(q.rectangle(0,0,.56,3.92),.059,'#adb2aa');
      for(let i=0;i<13;i++){
        const v=(i-6)*.265;
        q.box(0,v,.056,.041,.26,y+.073,'#d2d4c9');
        q.box(.035,v,.17,.056,.080,y+.289,i%2?'#e2ded1':'#b9705d');
      }
      q.box(-.01,0,.048,3.42,.034,y+.163,rail);
      q.box(.94,1.64,.68,.82,.43,y+.056,'#c5c5b4');
    }else{
      art.grade(q.rectangle(0,0,1.53,1.33),.064,'#aeafa5');
      q.box(-.26,.34,.66,.47,.40,y+.058,'#dcd7c5');
      for(let n=0;n<8;n++)q.box(.39,-.21,.089,.101,.125,y+.085+n*.125,n%2?'#e6ded0':'#bc6855');
      for(const h of [.44,.72,.99])q.box(.39,-.2,.50,.072,.052,y+h,'#c1c4b9');
    }
  }
}

// A single draw for both stations. Positions are millimetres, +Z is the cab.
function rescueFleet(art:SiteArt) {
  const geometry=new T.BufferGeometry();
  const palette=tender.palette.map(hex=>new T.Color(hex));
  const positions=[],colors=[];
  for(let i=0;i<tender.vertices.length;i+=4){
    const v=tender.vertices;
    positions.push(v[i]*.0001,v[i+1]*.0001,v[i+2]*.0001);
    colors.push(...palette[v[i+3]].toArray());
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(tender.index);
  const main=yard(art,-202.23,1900,turn),cargo=yard(art,-462.8,1907.7,turn);
  const parking=[...[-2.40,-.48,.48,2.40].map(u=>main.at(u,1.32)),...[-.42,1.71].map(u=>cargo.at(u,5.99))];
  const fleet=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({vertexColors:true,flatShading:true}),parking.length);
  applyIllustratedMaterial(fleet.material,.68,'model');
  fleet.name='RGIA airport rescue vehicles';
  parking.forEach(([x,z],i)=>fleet.setMatrixAt(i,new T.Matrix4().makeRotationY(-turn).setPosition(x,art.floor(x,z)+.062,z)));
  return fleet;
}

function mainFireStation(art:SiteArt) {
  const q=yard(art,-202.23,1900,turn);
  art.grade(q.rectangle(0,2.05,6.92,4.38),.059,'#a1a59c');
  art.path([[-201.74,1902.13],[-201.72,1903.91]],.65,.082,'#818885');
  for(let i=0;i<7;i++){
    const u=(i-3)*.96;
    art.path([q.at(u,.14),q.at(u,2.28)],.027,.076,paint);
  }
  for(const u of [-3.17,3.17])poleLight(art,...q.at(u,1.98),1.27);
}

function cargoApron(art:SiteArt) {
  const q=yard(art,-462.8,1907.7,turn);
  art.grade(q.rectangle(0,0,7.4,14.1),.059,'#a9aba1');
  const base=q.grade(.65,3.94)+.036;
  q.box(.65,3.94,3.26,2.1,.78,base,'#c3c7bc');
  const station=walls(art,q.rectangle(.65,3.94,3.26,2.1))[2];
  station.panel(0,1,base+.537,base+.743,'#a73c37','metal',.049);
  word(station,'FIRE AND RESCUE',.5,base+.64,.027,'#f6f2df',false,.056,'lamp');
  q.box(.65,3.94,3.36,2.21,.054,base+.78,'#edeade');
  for(const u of [-.24,1.54]){
    q.box(u,3.47,.48,.36,.14,base+.834,'#92a1a1','metal');
    q.box(u,3.47,.42,.30,.016,base+.974,'#43575d','metal');
  }
  art.glow(...q.at(.65,5.78),base+.78,3.8,4.6);
  art.path([q.at(.65,6.83),q.at(.65,7.52),[-461.08,1916.03],[-461.06,1916.94]],.65,.082,'#8d938f');
  for(const u of [-.42,.65,1.71]){
    const y=q.grade(u,4.97)+.064;
    q.box(u,5.01,.88,.044,.49,y,'#986659','metal');
    for(let j=0;j<4;j++)q.box(u-.3+j*.2,5.04,.174,.017,.117,y+.30,'#405764','glass');
    for(const side of [-1,1])art.path([q.at(u+side*.4,5.1),q.at(u+side*.4,6.9)],.026,.075,paint);
  }
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const u=-3.1+i*1.08,v=-5.85+j*1.13,y=q.grade(u,v)+.092;
    art.grade(q.rectangle(u,v,1.03,1.08),.083,i%2?'#9b9f98':'#929991');
    if((i+j)%4!==1){
      q.box(u,v,.57,.68,.06,y,rubber);
      q.box(u,v,.49,.59,.23,y+.06,['#b8bbc1','#a7b7ab','#bcbdab','#8f9d99'][(i*3+j)%4],'metal');
      q.box(u,v+.30,.42,.024,.042,y+.22,'#767e76');
    }
  }
  for(const u of [-3.55,3.45])poleLight(art,...q.at(u,-3.2),2.2);
}

function airfieldLandscape(art:SiteArt,airport:Airport) {
  const random=seededRandom(25620);
  const runway=airport.runways[0],a=runway.p[0],b=runway.p.at(-1)!;
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const q=yard(art,...a,Math.atan2(b[1]-a[1],b[0]-a[0]));
  const grass=['#6e7659','#727958','#747959','#6b7656'];
  // Carry the shoulder around each runway end. Both perimeter drives
  // meet a maintenance turning head outside the threshold lights.
  for(const sign of [1,-1]){
    const at=(u:number,v:number)=>q.at(sign===1?u:length-u,v);
    const entry:MapPoint=sign===1?[-560.94,1959.27]:[-122.9,1952.97];
    art.grade([at(10,-38.45),at(-4,-38.45),at(-10,-35),at(-12,-26),
      at(-12,4),at(-9,10.5),at(-4,15),at(4,16.3),at(10,16.3)],.012,'#757d5e');
    art.grade([at(2,-20),at(-5.5,-20),at(-7,-17),at(-7,1.5),
      at(-5,4.2),at(2,4.2)],.018,'#817d63');
    art.grade([at(.01,-2.99),at(-4.9,-9.7),at(-5.12,-9.7),at(-5.12,2.2),
      at(-4.24,3),at(.01,3)],.025,'#87837a');
    art.path([entry,at(-5.55,-4.76),at(-4.15,-4.76)],.52,.032,'#676e6d');
  }
  // Infield between the through taxilane and the south apron. Keep all
  // ground patterns below the asphalt, including the diagonal exits.
  art.grade([q.at(96,-41),q.at(331,-41),q.at(331,-37),q.at(96,-37)],.015,'#747958');
  for(const [offset,width] of [[-11.9,18.3],[9.6,13.4],[-31.5,13.9]]){
    const margin=width*.5;
    for(let start=-2;start<length+2;start+=13){
      const end=Math.min(start+13,length+2);
      art.grade([q.at(start,offset-margin),q.at(end,offset-margin),q.at(end,offset+margin),q.at(start,offset+margin)],.015,
        grass[Math.floor(random()*grass.length)]);
      if((start+2)%39===0)for(let j=0;j<4;j++){
        const u=start+random()*(end-start),v=offset+(random()-.5)*width*.8;
        art.grade(q.rectangle(u,v,.38+random()*.7,.18+random()*.35),.023,'#958d71');
      }
    }
    art.path([q.at(2,offset-.46),q.at(length-5,offset-.46)],.22,.026,'#777963');
    art.path([q.at(2,offset-.46),q.at(length-5,offset-.46)],.082,.031,'#626554');
  }

}

function campusBoundary(art:SiteArt,boundary:MapPoint[]) {
  const access=rgiaCargoDrives.flatMap(p=>p.slice(1).map((b,i)=>[p[i],b] as const));
  for(const [i,a] of boundary.entries()){
    const b=boundary[(i+1)%boundary.length],distance=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const pieces=Math.ceil(distance/1.65);
    for(let k=0;k<pieces;k++){
      const along=(t:number):MapPoint=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
      const p=along(k/pieces),q=along((k+1)/pieces),m=along((k+.5)/pieces);
      if(m[1]>1869&&m[1]<1871&&Math.abs(m[0]+350.4)<1.06)continue; // GA gate
      if(access.some(([c,d])=>distanceToAirportSegment(m,c,d)<.89))continue;
      const low=art.floor(...p),high=art.floor(...q);
      art.beam([p[0],low+.138,p[1]],[q[0],high+.138,q[1]],.242,i%5===0?'#a99b82':'#b4a78c',.143);
      art.beam([p[0],low+.275,p[1]],[q[0],high+.275,q[1]],.051,'#c7bda6',.169);
      if(k%2===0)art.box(...p,.19,.19,.36,low+.027,'#a99f8e');
    }
  }
}

function cargoRotary(art:SiteArt) {
  const {x,z,r:kerb}=rgiaRotaries[0];
  const q=yard(art,x,z),y=q.grade(0,0);
  for(const [r,h,base,color] of [[kerb,.063,.04,'#657e51'],[1.68,.13,.08,'#ad9b7e'],[1.55,.036,.21,'#829563'],
    [.97,.16,.23,'#ae9f85'],[.88,.046,.39,'#839263']] as const){
    art.cylinder(...q.at(0,0),r,h,y+base,color,32);
  }
  for(let i=0;i<35;i++){
    const angle=i/35*Math.PI*2,u=Math.cos(angle)*2.49,v=Math.sin(angle)*2.49;
    art.box(...q.at(u,v),.082,.43,.058,q.grade(u,v)+.086,i%2===0?'#cbd0bc':'#58645b',-angle);
    if(i%3===0)art.rock(...q.at(u*.73,v*.73),.19,.076,y+.205,'#729052',angle);
  }
  art.tree(...q.at(0,0),.83,'#3e6742');
}

// One instanced trunk batch and one crown batch per grove. Preserve the
// original seeded tree positions, understory, orientation and layer switch.
function* addAirportWoodland(art:SiteArt,group:T.Group) {
  const random=seededRandom(712605);
  const canopy=['#365f39','#426a40','#446b43','#557748','#587b47','#6c814f'];
  const understory=['#3f663a','#4a7040','#5f7848','#738451'];
  const pick=(colors:string[])=>colors[Math.floor(random()*colors.length)];
  const trunk=new T.CylinderGeometry(1,1,1,6),crown=new T.IcosahedronGeometry(1,0);
  const material=new T.MeshStandardMaterial({roughness:1});
  applyIllustratedMaterial(material,.96,'foliage');
  const pose=new T.Object3D(),tint=new T.Color();
  for(const {outline,spacing,scale} of rgiaWoods){
    const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1]);
    const west=Math.min(...xs),east=Math.max(...xs),north=Math.min(...zs),south=Math.max(...zs);
    const capacity=Math.ceil((east-west)/spacing)*Math.ceil((south-north)/spacing);
    const trunks=new T.InstancedMesh(trunk,material,capacity);
    const crowns=new T.InstancedMesh(crown,material,capacity*3);
    trunks.count=crowns.count=0;
    const add=(mesh:T.InstancedMesh,x:number,y:number,z:number,r:number,h:number,color:string,angle=0)=>{
      pose.position.set(x,y,z);
      pose.rotation.y=angle;
      pose.scale.set(r,h,mesh===trunks?r:r*.81);
      pose.updateMatrix();
      mesh.setMatrixAt(mesh.count,pose.matrix);
      mesh.setColorAt(mesh.count++,tint.set(color));
    };
    for(let z=north;z<south;z+=spacing)for(let x=west;x<east;x+=spacing){
      const u=x+random()*spacing,v=z+random()*spacing;
      if(random()<.12||!pointInPolygon(u,v,outline))continue;
      // Clear service drives, the courtyard wings and their roof edges.
      if((u>-318&&u<-301.94&&v>1844.64)||(u>-332&&u<-318&&v>1844.5)
        ||(u>-304.95&&u<-302.35&&v>1839.1))continue;
      const h=(.56+.60*random())*scale,y=art.floor(u,v);
      add(trunks,u,y+h*.285,v,h*.076,h*.57,'#8b755b');
      add(crowns,u,y+h*.714,v,h*.42,h*.51,pick(canopy),u*.24+v*.53);
      add(crowns,u+.15,y+h*.696,v-.22,h*.46,h*.39,pick(canopy),random()*6);
      const a=random()*Math.PI*2,dx=Math.cos(a)*.56,dz=Math.sin(a)*.56;
      if(pointInPolygon(u+dx,v+dz,outline)){
        const r=.24+random()*.30,low=.14+random()*.16;
        add(crowns,u+dx,art.floor(u+dx,v+dz)+.058+low*.4,v+dz,r,low,pick(understory),a);
      }
    }
    for(const mesh of [trunks,crowns]){
      mesh.name='canopy';
      mesh.computeBoundingSphere();
      group.add(mesh);
    }
    yield;
  }
}

function transferBuses(art:SiteArt){
  const route=roundedGroundPath(airsideBusRoute(),1.52),length=route.getLength();
  const {buses,paint}=createAirportShuttles(3);
  const floor=art.floor;
  paint.color.set('#287e8b');
  const p=new T.Vector2(),d=new T.Vector2();
  const [west,east]=rgiaBusRamps;
  function update(time:number){
    for(const [i,bus] of buses.entries()){
      const u=(time*1.03/length+i/buses.length)%1;
      route.getPoint(u,p);
      const cover=Math.min(p.x-west.x,east.x-p.x);
      // The hidden part of the trip consumes time. Both transitions are
      // under the portal roof, clear of the aircraft travelling above.
      bus.visible=cover<1.2;
      if(!bus.visible)continue;
      route.getTangent(u,d);
      const sink=T.MathUtils.smoothstep(cover,-.19,1.2);
      bus.position.set(p.x,floor(p.x,p.y)+.155-sink*.63,p.y);
      bus.rotation.y=Math.atan2(d.x,d.y);
    }
  }
  update(0);
  return {buses,update};
}

function airsideTransfer(art:SiteArt){
  for(const {x,z,sign,end} of rgiaBusRamps){
    const q=yard(art,x,z,sign<0?Math.PI:0),length=Math.abs(end-x);
    // A flared turning head at each end of the two-lane road.
    const bulb:MapPoint[]=[q.at(0,-.73),q.at(length-2.55,-.73)];
    for(let i=-6;i<=6;i++)bulb.push(q.at(length+1.27*Math.cos(i*Math.PI/12),1.25*Math.sin(i*Math.PI/12)));
    bulb.push(q.at(length-2.55,.73),q.at(0,.73));
    art.grade(bulb,.14,'#777773');
    for(const [i,color] of ['#393c3c','#454745','#53544f','#61615a','#6e6c66'].entries()){
      art.grade(q.rectangle(.36+i*.72,0,.72,1.43),.144,color);
    }
    for(const side of [-1,1]){
      art.path([q.at(0,side*.66),q.at(length-2.55,side*.66),q.at(length-.25,side*1.15)],.032,.147,'#e5dfcb');
      // Low retaining walls with a sloping top, capped at the portal.
      for(let i=0;i<8;i++){
        const u=(i+.5)*.72,h=.48-.054*i,v=side*.78,y=q.grade(u,v)+.123;
        q.box(u,v,.73,.128,h,y,'#afa797');
        q.box(u,v,.73,.14,.025,y+h,'#d9d4c4');
      }
      for(let i=0;i<4;i++)q.box(.16+i*1.44,side*.70,.14,.045,.055,q.grade(.16+i*1.44,0)+.19,'#ffd083','lamp');
    }
    for(let u=.75;u<length-2.55;u+=.83)art.path([q.at(u,0),q.at(u+.46,0)],.032,.148,'#ede4cb');
    const y=q.grade(0,0);
    q.box(-.32,0,1.24,1.81,.11,y+.61,'#c6c1af');
    q.box(.31,0,.04,1.79,.073,y+.6,'#564f42');
    for(let v=-.76;v<.86;v+=.22)q.box(.335,v,.022,.11,.058,y+.605,'#efc362');
    for(const v of [-.78,.78])q.box(-.43,v,1.15,.14,.54,y+.075,'#878578');
    q.box(-.87,0,.08,1.48,.52,y+.09,'#272f34');
    q.box(.16,0,.065,1.33,.026,y+.588,'#ffdc9d','lamp');
    art.glow(...q.at(.48,0),y+.51,1.45,1.9);
  }
}

function eastApron(art:SiteArt){
  // Grass islands between the parallel taxilanes and their swept turns.
  for(const [x,z,w,d] of [[-302.54,1889.02,5.14,18.84],[-302.42,1904.71,4.85,5.79],
    [-294.23,1885.24,4.69,13.52],[-287.74,1885.18,2.78,13.22],[-294.1,1901.0,4.35,2.48]]){
    const q=yard(art,x,z,-.012);
    for(const inset of [0,.16]){
      const ring:MapPoint[]=[];
      const r=Math.min(w*.47,d*.34,1.68);
      for(let side=0;side<4;side++)for(let i=0;i<=4;i++){
        const a=(side+i/4)*Math.PI*.5;
        ring.push(q.at((side===0||side===3?1:-1)*(w/2-r)+(r-inset)*Math.cos(a),
          (side<2?1:-1)*(d/2-r)+(r-inset)*Math.sin(a)));
      }
      art.grade(ring,inset?.067:.06,inset?'#597654':'#b3ac96');
    }
  }
  // Fine slab joints read as one pad, not a grid of stand-sized patches.
  for(const [a,b,n,s] of rgiaParkingPads){
    for(let x=a+2.2;x<b;x+=2.2)art.path([atPad(x,n),atPad(x,s)],.024,.048,'#9c948b');
    for(let z=n+2.17;z<s;z+=2.17)art.path([atPad(a,z),atPad(b,z)],.024,.048,'#9c948b');
  }
  airsideTransfer(art);
}

export function* createRgiaScenery(terrain:TerrainField,airport:Airport,boundary:MapPoint[]) {
  const art=new SiteArt({id:'rgia-airside',center:[0,0]},terrain,34);
  airfieldLandscape(art,airport);
  yield;
  for(const building of rgiaCargoBuildings){warehouse(art,building);yield;}
  controlTower(art);
  navigation(art);
  mainFireStation(art);
  yield;
  cargoApron(art);
  campusBoundary(art,boundary);
  cargoRotary(art);
  yield;
  const freight=rgiaCargoDrives.map(points=>roundedGroundPath(points,1.3));
  for(const route of freight){
    const steps=Math.ceil(route.getLength()/.32);
    const points=Array.from({length:steps+1},(_,i)=>{
      const p=route.getPoint(i/steps);
      return [p.x,p.y] as MapPoint;
    });
    // Paint the private legs from the same curves the trucks follow.
    let leg:MapPoint[]=[];
    for(const [i,p] of points.entries()){
      if(rgiaFreightSurfaces.some(ring=>pointInPolygon(...p,ring))){
        if(!leg.length&&i>0)leg.push(points[i-1]);
        leg.push(p);
      }else if(leg.length){
        art.path([...leg,p],.88,.085,'#747f7c');
        leg=[];
      }
    }
    if(leg.length>1)art.path(leg,.88,.085,'#747f7c');
  }
  eastApron(art);
  yield;
  const guidance=standGuidance(airport.aprons,airport.taxiways);
  for(const stand of rgiaDisplayStands){
    const q=yard(art,...stand.p,-stand.heading);
    const gate=rgiaRemoteGates.find(g=>g.stand===stand.p);
    const wide=gate?.remote&&gate.wide;
    const {half:length,wing,noseWheel}=standDimensions(stand.aircraft?.[0]??(wide?'B77W':'A320'));
    const half=wing+.29,depth=wide?4.42:gate?3.05:Math.max(3.55,length+.36);
    const eastRow=stand.p[0]>-286&&stand.p[0]<-228&&stand.p[1]<1893;
    const forward=eastRow?Math.min(depth,Math.abs(stand.p[1]-rgiaBusRamps[1].z)-.86):depth;
    // Keep the apron continuous beneath the bay markings.
    for(const u of [-half+.06,half-.06]){
      art.path([q.at(u,-depth),q.at(u,forward)],.038,.079,'#ded8c7');
    }
    // Connect tail-in clearance to the nearest through line only when it
    // lies behind this stand. Facing rows share a short pushback area.
    const outward:MapPoint=[-Math.sin(stand.heading),-Math.cos(stand.heading)];
    const leads=guidance(gate??{stand:stand.p,outward}).filter(path=>{
      if(gate)return true;
      const [x,z]=path[0];
      const dx=x-stand.p[0],dz=z-stand.p[1];
      return dx*outward[0]+dz*outward[1]>4&&Math.abs(dx*outward[1]-dz*outward[0])<3.3;
    });
    for(const path of leads)art.path(path,.054,.081,paint);
    const tail=leads.length?0:-depth;
    art.path([q.at(0,tail),q.at(0,noseWheel)],.054,.081,paint);
    if(!leads.length)art.path([q.at(-.34,tail),q.at(.34,tail)],.05,.081,paint);
    art.path([q.at(-.48,noseWheel),q.at(.48,noseWheel)],.06,.082,paint);
    if(stand.label!=='MRO'){
      const hold=-depth+.05;
      q.box(0,hold,.91,.36,.009,q.grade(0,hold)+.085,'#c9ac5b');
      for(const u of [-.25,0,.25])q.box(u,hold,.085,.20,.006,q.grade(0,hold)+.097,'#534c3c');
    }
    if(!gate&&length<3.15&&length+.53<forward)art.grade(q.rectangle(0,length+.34,.63,.26),.08,'#7e8988');
    if(stand.aircraft&&stand.label!=='MRO'){
      const y=q.grade(half-.26,-2.72)+.09;
      q.box(half-.26,-2.72,.38,.55,.087,y,steel);
      q.box(half-.26,-2.72,.32,.48,.19,y+.086,'#b4b7ae','metal');
    }
  }
  const group=new T.Group();
  yield* art.finishBatches(group,{value:1});
  group.add(rescueFleet(art));
  yield* addAirportWoodland(art,group);
  const cargo=createCargoTrucks(freight,art.floor);
  const transfer=transferBuses(art);
  cargo.group.add(...transfer.buses);
  group.add(cargo.group);
  return {group,cargo:{...cargo,update(time:number){cargo.update(time);transfer.update(time);}}};
}
