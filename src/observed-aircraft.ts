import { eJet, helicopterCode } from './aircraft-kind.ts';
import { helicopterGeometry, attachRotors } from './helicopter-model.ts';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createAircraftLights } from './aircraft-lights.ts';
import { modeledAirframe, sourceFor, type AirframeSection } from './airframe-mesh.ts';
import { skyhawkModel, attachSkyhawkPropeller } from './light-aircraft.ts';
import { rafaleModel } from './rafale-model.ts';

type Airframe = {
  name:string; length:number; span:number; diameter:number; sweep:number; fin:number;
  engines:'wing'|'four'|'rear'|'prop'|'single'; winglet:number; highWing?:boolean; tTail?:boolean;
  learjet?:boolean; tip?:'fence'|'split'|'swept'|'raked';
};
const a320:Airframe={name:'Airbus A320',length:37.6,span:34.1,diameter:3.95,sweep:.27,fin:8.5,engines:'wing',winglet:.12,tip:'fence'};
const b737:Airframe={...a320,name:'Boeing 737',length:39.5,span:35.8,diameter:3.76,sweep:.31,fin:8.8,winglet:.29};
const atr:Airframe={name:'ATR 72',length:27.2,span:27.1,diameter:2.87,sweep:.02,fin:6.2,engines:'prop',winglet:0,highWing:true,tTail:true};
const business:Airframe={name:'Business jet',length:20.9,span:19.6,diameter:2.5,sweep:.31,fin:5.4,engines:'rear',winglet:.17,tTail:true};

const trainer:Airframe={name:'Cessna 172 Skyhawk',length:8.28,span:11,diameter:1.45,sweep:.05,fin:2.1,engines:'single',winglet:0,highWing:true};
const legacy:Airframe={...business,name:'Embraer Legacy 600/650',length:26.33,span:21.17,diameter:2.4,fin:4.17};

function identify(type:string|null):Airframe {
  const code=type?.toUpperCase()??'';
  if(code==='A321'||code==='A21N')return code==='A21N'
    ?{...a320,name:'Airbus A321neo',length:44.5,span:35.8,winglet:.25,tip:'swept'}
    :{...a320,name:'Airbus A321',length:44.5};
  if(code==='A318'||code==='A319'||code==='A19N')return {...a320,name:code==='A318'?'Airbus A318':'Airbus A319',length:code==='A318'?31.4:33.8};
  if(code==='A320'||code==='A20N')return code==='A20N'?{...a320,name:'Airbus A320neo',span:35.8,winglet:.25,tip:'swept'}:a320;
  if(/^B3[789X]M/.test(code))return {...b737,name:'Boeing 737 MAX',length:code==='B3XM'?43.8:code==='B39M'?42.2:code==='B37M'?35.6:39.5,winglet:.34,tip:'split'};
  if(/^B73/.test(code))return {...b737,length:code==='B739'?42.1:code==='B737'?33.6:39.5,tip:'swept'};
  if(/^B75/.test(code))return {...a320,name:'Boeing 757',length:code==='B753'?54.5:47.3,span:38.1,diameter:3.76,sweep:.32,fin:10.3,winglet:.31,tip:'swept'};
  if(/^B76/.test(code))return {name:'Boeing 767',length:code==='B762'?48.5:code==='B764'?61.4:54.9,
    span:code==='B764'?51.9:47.6,diameter:5.03,sweep:.34,fin:12,engines:'wing',winglet:0};
  if(code==='B779')return {name:'Boeing 777-9',length:76.72,span:71.75,diameter:6.2,sweep:.36,fin:14,engines:'wing',winglet:0,tip:'raked'};
  if(/^B77/.test(code))return {name:'Boeing 777',length:/^B77[2L]/.test(code)?63.7:73.9,span:64.8,diameter:6.2,sweep:.36,fin:14,engines:'wing',winglet:0,tip:'raked'};
  if(/^B78/.test(code))return {name:'Boeing 787 Dreamliner',length:code==='B788'?56.7:code==='B78X'?68.3:63,span:60.1,diameter:5.77,sweep:.39,fin:12,engines:'wing',winglet:.075,tip:'raked'};
  if(/^A35/.test(code))return {name:'Airbus A350',length:code==='A35K'?73.8:66.8,span:64.75,diameter:5.96,sweep:.38,fin:13,engines:'wing',winglet:.27,tip:'swept'};
  if(/^A33/.test(code))return {name:'Airbus A330',length:code==='A332'?58.8:63.7,span:60.3,diameter:5.64,sweep:.36,fin:13,engines:'wing',winglet:.22};
  if(/^A38/.test(code))return {name:'Airbus A380',length:72.7,span:79.75,diameter:7.15,sweep:.32,fin:16,engines:'four',winglet:.10};
  if(/^B74/.test(code))return {name:'Boeing 747',length:70.7,span:64.4,diameter:6.50,sweep:.38,fin:14,engines:'four',winglet:.23};
  if(/^AT[47]/.test(code))return code.startsWith('AT4')?{...atr,name:'ATR 42',length:22.7,span:24.6}
    :code==='AT76'?{...atr,name:'ATR 72-600'}:atr;
  if(/^DH8/.test(code))return {...atr,name:'Dash 8',length:32.8,span:28.4,diameter:2.69,fin:7.2,sweep:.07};
  // EASA.IM.A.020 section III.4, dimensions for the four Model 45 variants.
  if(/^LJ(40|45|70|75)$/.test(code)){
    const extendedWing=code.startsWith('LJ7');
    return {...business,learjet:true,name:'Learjet '+code.slice(2),length:code.endsWith('0')?17.18:17.77,
      span:extendedWing?15.56:14.58,diameter:1.87,fin:2.88,winglet:extendedWing?1.04:.83};
  }
  if(code==='E35L')return legacy;
  if(code==='E135')return {...legacy,name:'Embraer ERJ 135',span:20.04,winglet:0};
  if(code==='E145')return {...business,name:'Embraer ERJ 145',length:29.9,span:20.04,diameter:2.28,winglet:0};
  const jet=eJet(code);
  if(jet)return {...a320,name:'Embraer '+jet[0],length:jet[1],span:jet[2],diameter:3.01,winglet:.19,tip:'swept'};
  if(/^E(17|19|2)/.test(code))return {...a320,name:'Embraer E-Jet',length:35.6,span:28.7,diameter:3.0,fin:7.6,winglet:.24};
  if(code==='CRJ2')return {...business,name:'Bombardier CRJ200',length:26.77,span:21.21,diameter:2.69};
  if(/^CRJ/.test(code))return {...business,name:'Bombardier CRJ',length:32.5,span:23.2,diameter:2.7};
  if(/^CL[356]/.test(code))return {...business,name:'Bombardier Challenger'};
  if(/^GL[567XF]/.test(code))return {...business,name:/^GLF/.test(code)?'Gulfstream':'Bombardier Global',length:29.5,span:28.3,diameter:2.8};
  if(helicopterCode(code))return {...trainer,name:code==='H160'?'Airbus H160B':code==='HELI'?'Helicopter':'Helicopter '+code,length:13.7,span:13.4};
  if(code==='TWEN')return {...trainer,name:'Tecnam P2010'};
  if(code==='DA40')return {...trainer,name:'Diamond DA40',highWing:false,span:11.9,tTail:true};
  if(/^(P28A|PA46|S6|P208)$/.test(code))return {...trainer,name:code,highWing:code==='S6'||code==='P208'};
  if(/^(DA42|P06T|P68|PA34|BE58|C310)$/.test(code)){
    return {...trainer,name:code==='DA42'?'Diamond DA42':code==='P06T'?'Tecnam P2006T':code,
      length:code==='P06T'?8.7:9.4,span:code==='DA42'?13.4:11.4,engines:'prop',highWing:code==='P06T'||code==='P68',tTail:code==='DA42'};
  }
  if(/^(BE20|BE9L|B350)$/.test(code))return {...atr,name:'Beechcraft King Air',highWing:false,
    length:code==='B350'?14.22:code==='BE9L'?10.82:13.36,span:code==='B350'?17.65:code==='BE9L'?15.32:16.61,diameter:1.68};
  if(/^(D228|DHC6|P180)$/.test(code))return {...atr,name:code,
    length:15,span:17,diameter:1.85,fin:4.1,highWing:code.startsWith('D')};
  if(code==='PC12'||code==='C208')return {...trainer,name:code==='PC12'?'Pilatus PC-12':'Cessna Caravan',
    length:12.7,span:16,diameter:1.7,fin:3.4,highWing:code==='C208',tTail:code==='PC12'};
  if(code.startsWith('C')&&sourceFor(code)==='C550')return {...business,
    name:code==='C550'?'Cessna Citation II':'Cessna Citation',length:code==='C750'?22.05:15.9,
    span:code==='C750'?19.38:15.9,diameter:1.89};
  if(/^H25[ABC]$/.test(code))return {...business,name:'Hawker 800 series',length:15.6,span:15.66,diameter:2.04};
  if(/^(BE40|E(50P|55P|545|550)|F2TH|F900|FA[678]X|G150|GALX|HA4T|LJ[36]\d|PC24|PRM1)$/.test(code)){
    return {...business,name:code,length:17,span:16.6,diameter:2.08,fin:4.2};
  }
  if(code==='C172')return trainer;
  if(code==='C150'||code==='C152')return {...trainer,name:'Cessna '+code.slice(1),length:7.34,span:10.16,diameter:1.26};
  if(code==='C182')return {...trainer,name:'Cessna 182 Skylane',length:8.84,span:10.97};
  if(/^C(17|18|20)|^PA/.test(code))return {...trainer,name:'Light aircraft',highWing:code.startsWith('C')};
  if(code==='RFAL')return {...business,name:'Dassault Rafale',length:15.3,span:10.9,diameter:1.75,sweep:.61,fin:3.5,winglet:0};
  return {...a320,name:code||'Aircraft',engines:'wing'};
}

export function aircraftTypeName(type:string|null) {
  return identify(type).name;
}

export function standDimensions(type:string){
  const {length,span,highWing}=identify(type);
  const half=length*.109/2;
  return {half,wing:span*.109/2,noseWheel:half*(highWing?.81:.74)};
}

export function aircraftGroundRadius(type:string) {
  const shape=identify(type);
  return Math.max(shape.span,shape.length)*.109*.5;
}

type Lamp=Parameters<typeof createAircraftLights>[0][number];
const fittedLamps=new Map<string,Lamp[]>();

function fitLampsToAirframe(geometry:T.BufferGeometry,lamps:Lamp[]) {
  const vertices=geometry.getAttribute('position'),triangle=new T.Triangle(),sample=new T.Vector3();
  return lamps.map(lamp=>{
    const target=new T.Vector3(...lamp.position),best=new T.Vector3();
    let closest=Infinity;
    for(let i=0;i<vertices.count;i+=3){
      triangle.a.fromBufferAttribute(vertices,i);
      triangle.b.fromBufferAttribute(vertices,i+1);
      triangle.c.fromBufferAttribute(vertices,i+2);
      const distance=triangle.closestPointToPoint(target,sample).distanceToSquared(target);
      if(distance>=closest)continue;
      closest=distance;
      best.copy(sample);
    }
    const outward=target.sub(best);
    if(outward.lengthSq()<1e-8)outward.set(Math.sign(best.x),1,0);
    const position=best.addScaledVector(outward.normalize(),.014).toArray() as Lamp['position'];
    return {...lamp,position};
  });
}

type WindshieldVertices=[front:number[],side:number[]];
const windshields=new Map<string,WindshieldVertices>();

function fitWindshield(body:T.BufferAttribute|T.InterleavedBufferAttribute,center:number,radius:number,half:number,
  form:'light'|'double-deck'|'standard'|'learjet'):WindshieldVertices {
  const panes:WindshieldVertices=[[],[]];
  const panels=form==='learjet'
      ?[[.04,.8,.683,.793,.636,.753],[.86,1.32,.612,.744,.589,.659]]
      :form==='light'
      ?[[.035,.73,.72,.87,.70,.84],[.80,1.36,.40,.76,.38,.69]]
      :[[.035,.55,.85,.912,.836,.897],[.607,1.01,.812,.895,.796,.875],[1.062,1.31,.767,.865,.766,.826]];
  const shift=form==='double-deck'?.022:0;
  const minimumZ=(panels.at(-1)![4]+shift)*half,maximumZ=(panels[0][3]+shift)*half;
  const triangles:T.Triangle[]=[];
  const indices=body.count;
  for(let i=0;i<indices;i+=3){
    const a=body.getZ(i),b=body.getZ(i+1),c=body.getZ(i+2);
    if(Math.max(a,b,c)<minimumZ||Math.min(a,b,c)>maximumZ)continue;
    const vertex=(index:number)=>new T.Vector3().fromBufferAttribute(body,index);
    triangles.push(new T.Triangle(vertex(i),vertex(i+1),vertex(i+2)));
  }

  const ray=new T.Ray(),hit=new T.Vector3();
  function point(side:number,angle:number,z:number){
    const x=Math.sin(angle)*side,y=Math.cos(angle),datum=center;
    ray.origin.set(x*radius*3,datum+y*radius*3,(z+shift)*half);
    ray.direction.set(-x,-y,0);
    let distance=Infinity;
    for(const {a,b,c} of triangles){
      if(!ray.intersectTriangle(a,b,c,false,hit))continue;
      const candidate=ray.origin.distanceToSquared(hit);
      if(candidate<distance)distance=candidate;
    }
    if(!Number.isFinite(distance))return;
    // Follow the facets of the airframe with a small offset for the glazing.
    return ray.at(Math.sqrt(distance)-radius*.052,new T.Vector3());
  }

  const angularSteps=8,depthSteps=6;
  for(const side of [-1,1])for(const [index,[inner,outer,backIn,frontIn,backOut,frontOut]] of panels.entries()){
    const samples=Array.from({length:angularSteps+1},(_,column)=>{
      const u=column/angularSteps,angle=T.MathUtils.lerp(inner,outer,u);
      return Array.from({length:depthSteps+1},(_,row)=>{
        const v=row/depthSteps;
        return point(side,angle,T.MathUtils.lerp(T.MathUtils.lerp(backIn,backOut,u),T.MathUtils.lerp(frontIn,frontOut,u),v));
      });
    });
    const panel=panes[index===0?0:1];
    for(let column=0;column<angularSteps;column++)for(let row=0;row<depthSteps;row++){
      const a=samples[column][row],b=samples[column][row+1],c=samples[column+1][row+1],d=samples[column+1][row];
      if(!a||!b||!c||!d)continue;
      const order=side>0?[a,b,c,a,c,d]:[a,c,b,a,d,c];
      for(const p of order)panel.push(p.x,p.y,p.z);
    }
  }
  return panes;
}

function aircraftGeometry(type:string|null,ground:boolean,stored=false,freight=false) {
  const shape=identify(type);
  const code=type?.toUpperCase()??'';
  if(helicopterCode(code))return helicopterGeometry(code,ground);
  const units=stored?.1:.109;
  const half=shape.length*units/2,r=shape.diameter*units/2,span=shape.span*units/2;
  const center=r*.25,wingY=shape.highWing?r*.75:-r*.17;
  const skyhawk=/^(C150|C152|C172|C182|TWEN|P208)$/.test(code);
  const imported=code==='RFAL'?rafaleModel(units,center)
    :skyhawk?skyhawkModel(half*2,span*2,center,r):modeledAirframe(code,half*2,span*2,center,r,freight);
  const sections=imported?.userData.sections as AirframeSection[]|undefined;
  const cockpit='#354d58',skin=stored?'#e1dccb':'#f6f0df',wing=stored?'#c9c9bd':'#d3d9d5',trim='#a0b1b2';
  const parts:T.BufferGeometry[]=[];
  const lamps:Parameters<typeof createAircraftLights>[0]=[];
  function put(geometry:T.BufferGeometry,color:string){
    const flat=geometry.index?geometry.toNonIndexed():geometry;
    if(flat!==geometry)geometry.dispose();
    flat.deleteAttribute('uv');
    const colors=new Float32Array(flat.attributes.position.count*3),tint=new T.Color(color);
    for(let i=0;i<colors.length;i+=3)tint.toArray(colors,i);
    flat.setAttribute('color',new T.BufferAttribute(colors,3));
    parts.push(flat);
  }
  function block(w:number,h:number,l:number,x:number,y:number,z:number,color:string) {
    put(new T.BoxGeometry(w,h,l).translate(x,y,z),color);
  }
  function profile(points:number[][],depth:number,rotation:T.Matrix4,x:number,y:number,z:number,color:string) {
    const path=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)));
    put(new T.ExtrudeGeometry(path,{depth,bevelEnabled:false}).applyMatrix4(rotation).translate(x,y,z),color);
  }
  function shell(points:number[][],x:number,y:number,z:number,color:string) {
    put(new T.LatheGeometry(points.map(([radius,length])=>new T.Vector2(radius,length)),16)
      .rotateX(Math.PI/2).translate(x,y,z),color);
  }
  function surface(vertices:number[],color:string) {
    const geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.computeVertexNormals();
    put(geometry,color);
  }
  type Section=[x:number,leading:number,trailing:number,y:number,thickness:number];
  function foil(sections:Section[],side:number) {
    const triangles:number[]=[],controls:number[]=[];
    const perimeter=[[0,0],[.21,.78],[.48,.55],[.83,.14],[1,0],[.72,-.21],[.30,-.39]];
    const levels=(s:Section)=>perimeter.map(([u,v])=>[s[0]*side,s[3]+s[4]*v,T.MathUtils.lerp(s[1],s[2],u)]);
    const quad=(buffer:number[],a:number[],b:number[],c:number[],d:number[])=>{
      if(side>0)buffer.push(...a,...b,...c,...a,...c,...d);
      else buffer.push(...a,...c,...b,...a,...d,...c);
    };
    for(let i=1;i<sections.length;i++){
      const a=levels(sections[i-1]),b=levels(sections[i]);
      for(let j=0;j<perimeter.length;j++){
        const next=(j+1)%perimeter.length;
        quad(i>1&&j===3?controls:triangles,a[j],b[j],b[next],a[next]);
      }
    }
    surface(triangles,wing);
    surface(controls,'#bec8c6');
  }
  function wingLights(side:number,wingTip:[number,number,number],strobeOffset:number,root:number) {
    const nav=side>0?'#ff4444':'#72ff9d';
    lamps.push({position:[wingTip[0],wingTip[1]+r*.12,wingTip[2]],color:nav,size:8,kind:'position'},
      {position:[wingTip[0],wingTip[1]+r*.04,wingTip[2]-strobeOffset],color:'#eef4ff',size:12,kind:'strobe'},
      {position:[side*r*1.64,wingY+r*.08,root+r*.020],color:'#fff0c1',size:12,kind:'landing'});
  }
  // Keep the paint on the actual procedural skin for types without a donor
  // (including the A330, 757 and Dash 8). Never add a second fuselage.
  const paintSections:AirframeSection[]=[];
  function markSkin(part:'body'|'engine'|'fin'|'tip',face?:number) {
    if(!/^([AB]\d|DH8|AT[47]|E1[79])/.test(code))return;
    const p=parts.at(-1)!.getAttribute('position');
    let start=0;
    for(let i=0;i<parts.length-1;i++)start+=parts[i].attributes.position.count;
    for(let i=0;i<p.count;i+=3){
      const side=(face??(p.getX(i)+p.getX(i+1)+p.getX(i+2)))>=0?1:-1;
      const last=paintSections.at(-1);
      if(last&&last.part===part&&last.side===side&&last.start+last.count===start+i)last.count+=3;
      else paintSections.push({part,start:start+i,count:3,side});
    }
  }
  function proceduralAirframe() {
    const noseProfile=[[.73,.98],[.83,.88],[.927,.62],[.981,.30],[1,0]];
    const fuselageProfile=[[0,-half],[r*.20,-half*.98],[r*.56,-half*.875],[r*.91,-half*.68],[r,-half*.48],
      [r,half*.61],...noseProfile.map(([z,radius])=>[r*radius,half*z])];
    const fuselage=new T.LatheGeometry(fuselageProfile.map(([radius,z])=>new T.Vector2(radius,z)),24)
      .rotateX(Math.PI/2).translate(0,center,0);
    if(code.startsWith('B74')){
      const positions=fuselage.getAttribute('position');
      for(let i=0;i<positions.count;i++){
        const z=positions.getZ(i)/half, y=(positions.getY(i)-center)/r;
        const deck=T.MathUtils.smoothstep(z,-.10,.64)*(1-T.MathUtils.smoothstep(z,.84,1));
        positions.setY(i,positions.getY(i)+r*.59*deck*Math.max(0,y)**1.4);
      }
      fuselage.computeVertexNormals();
    }
    put(fuselage,skin);
    markSkin('body');
    const horizontal=new T.Matrix4().makeRotationX(Math.PI/2);
    const vertical=new T.Matrix4().makeRotationY(-Math.PI/2);
    const tailZ=-half*(paintSections.length&&shape.tTail?.91:.78), fin=shape.fin*units*.84;
    // Keep the rudder on the same aft stations as the livery artwork.
    const outline=paintSections.length
      ?[[-half*.91,center],[-half*.982,center+fin],[-half*.865,center+fin],
        [-half*.65,center+fin*.24],[-half*.54,center]]
      :[[tailZ-.29*r,center],[tailZ-.47*r,center+fin],[tailZ+r*.75,center+fin],
      [tailZ+r*2.8,center+fin*.24],[tailZ+r*3.6,center]];
    profile(outline,r*.20,vertical,r*.10,0,0,stored?'#a25652':'#4e657c');
    markSkin('fin');
    // Looking forward along local +Z, +X points to the aircraft's port side.
    for(const side of [-1,1]){
      const root=half*.23,raked=shape.tip==='raked';
      const tip=root-span*shape.sweep-(raked?half*.04:0),wingChord=Math.max(Math.min(.25,half*.33),half*.28);
      const tipY=wingY+span*(raked?.103:shape.highWing?.016:.056);
      foil([
        [r*.7,root,root-wingChord*1.50,wingY,r*.44],
        [span*.37,root-span*shape.sweep*.30,root-wingChord-span*shape.sweep*.23,wingY+span*.024,r*.31],
        [span*.72,root-span*shape.sweep*.70,tip-wingChord*.45,wingY+span*.038,r*.21],
        [span,tip,tip-wingChord*(raked?.09:.19),tipY,r*.085],
      ],side);
      profile([[r*.45,tailZ+r*.95],[span*.27,tailZ-r*.45],[span*.27,tailZ-r*.84],[r*.43,tailZ-r*.50]]
        .map(([x,z])=>[x*side,z]),r*.105,horizontal,0,shape.tTail?center+fin*.96:center+r*.23,0,stored?'#a76258':wing);
      if(shape.winglet&&!raked){
        const height=shape.winglet;
        profile([[tip-wingChord*.23,tipY],[tip-wingChord*.40,tipY+height],
          [tip-wingChord*.25,tipY+height*.97],[tip,tipY]],r*.09,vertical,span*side+(.045*r),0,0,trim);
        markSkin('tip',side);
        if(shape.tip==='split'||shape.tip==='fence')profile([[tip-wingChord*.18,tipY],[tip-wingChord*.36,tipY-height*.53],
          [tip-wingChord*.26,tipY-height*.49],[tip-wingChord*.07,tipY]],r*.08,vertical,span*side+(.04*r),0,0,trim);
      }
      if(!shape.highWing){
        for(const station of [.29,.46,.63]){
          const position=station*span,back=root-span*shape.sweep*station-wingChord*(1.14-station*.52);
          shell([[0,-.21*r],[.19*r,.21*r],[.12*r,.92*r],[0,1.05*r]],position*side,wingY-.11*r,back,'#bdc4c0');
        }
      }
      const engineRadius=r*(shape.engines==='prop'?.43:shape.engines==='rear'?.46:shape.diameter>5?.59:.54);
      const engineLength=r*(shape.engines==='rear'?2.1:1.86),prop=shape.engines==='prop';
      const positions=shape.engines==='four'?[.29,.58]:shape.engines==='single'?[]:[shape.engines==='rear'?0.86/span:.33];
      for(const station of positions){
        const x=(shape.engines==='rear'?Math.min(.51,r*1.47):span*station)*side;
        const y=shape.engines==='rear'?r*.53:wingY-engineRadius*.76;
        const z=shape.engines==='rear'?-half*.62:root-span*shape.sweep*station+.07;
        if(!prop){
          block(engineRadius*.53,engineRadius*.87,engineLength*.49,x,y+engineRadius*.65,z-engineLength*.17,trim);
        }
        shell([[0,-engineLength*.51],[engineRadius*.67,-engineLength*.51],[engineRadius*.98,-engineLength*.32],
          [engineRadius,engineLength*.31],[engineRadius*.88,engineLength*.48],[engineRadius*.65,engineLength*.48],
          [engineRadius*.60,engineLength*.38]],x,y,z,stored?'#8b6358':'#b1c1b9');
        markSkin('engine',side);
        put(new T.CircleGeometry(engineRadius*.70,12).translate(x,y,z+engineLength*.38),cockpit);
        shell([[engineRadius*.87,engineLength*.453],[engineRadius*.86,engineLength*.488],
          [engineRadius*.667,engineLength*.488]],x,y,z,'#c7ccc6');
        shell([[engineRadius*.42,-engineLength*.57],[engineRadius*.63,-engineLength*.54],
          [engineRadius*.66,-engineLength*.48]],x,y,z,'#848f8f');
        put(new T.CircleGeometry(engineRadius*.46,12).rotateY(Math.PI).translate(x,y,z-engineLength*.56),cockpit);
        shell([[0,engineLength*.39],[engineRadius*.25,engineLength*.44],[0,engineLength*.53]],x,y,z,trim);
        if(prop&&!stored)for(let blade=0;blade<6;blade++){
          const angle=blade*Math.PI/3,sx=Math.sin(angle),sy=Math.cos(angle);
          put(new T.BoxGeometry(engineRadius*.22,engineRadius*1.99,.016)
            .rotateZ(-angle).translate(x+sx*engineRadius*1.12,y+sy*engineRadius*1.12,z+engineLength*.535),cockpit);
          block(engineRadius*.15,engineRadius*.16,.016,x+sx*engineRadius*2.02,y+sy*engineRadius*2.02,z+engineLength*.536,'#d4c4a3');
        }
      }
      const nav=side>0?'#ff4444':'#72ff9d';
      const wingTip:[number,number,number]=[side*span*.994,tipY+r*.074,tip-wingChord*.045];
      block(r*.21,r*.14,r*.18,...wingTip,stored?'#aea59a':nav);
      wingLights(side,wingTip,wingChord*.10,root);
      const row=(height:number,start:number,end:number)=>{
        const count=Math.min(43,Math.max(5,Math.round((end-start)/.105)));
        for(let i=0;i<count;i++){
          const z=start+(i+.5)*(end-start)/count;
          block(.025,r*.22,Math.min(.055,(end-start)/count*.64),side*Math.sqrt(r*r-height*height),center+height,z,cockpit);
        }
      };
      // Procedural airframes have separate cabin glazing. Keep the flight
      // deck and service doors on freighters, but omit both passenger decks.
      if(!freight){
        row(r*.30,-half*.61,half*.65);
        if(/^A38/i.test(type??''))row(r*.67,-half*.51,half*.65);
      }
      for(const z of [-half*.65,half*.69]){
        block(.022,r*.34,.040,side*r*.96,center+r*.12,z,trim);
        block(.024,r*.016,.092,side*r*.97,center-r*.025,z,trim);
      }
    }
    if(shape.engines==='single')put(new T.BoxGeometry(.021,r*3.1,.013).rotateZ(Math.PI*.18)
      .translate(0,center,half+.012),cockpit);
  }
  if(imported){
    parts.push(imported);
    const positions=imported.getAttribute('position');
    if(ground&&code==='B779'){
      // Fold the outer 3.5 m of each wing about the longitudinal hinge.
      // Preserve the same surface and normals on the inboard panels.
      const hinge=32.4*units,normals=imported.getAttribute('normal');
      for(let j=0;j<positions.count;j++){
        const x=positions.getX(j),out=Math.abs(x)-hinge;
        if(out<=0)continue;
        const s=Math.sign(x);
        positions.setXY(j,s*(hinge+.04*out),positions.getY(j)+out);
        normals.setXY(j,-s*normals.getY(j),s*normals.getX(j));
      }
    }
    let port=0,starboard=0;
    for(let i=1;i<positions.count;i++){
      if(positions.getX(i)>positions.getX(port))port=i;
      if(positions.getX(i)<positions.getX(starboard))starboard=i;
    }
    let offset=positions.count;
    for(const [side,i] of [[1,port],[-1,starboard]] as const){
      let tip:[number,number,number]=[positions.getX(i),positions.getY(i),positions.getZ(i)];
      const before=parts.length;
      if(imported.userData.source==='A321'){
        // The donor wing ends at 7.5 to 8.4 thousandths of fuselage
        // length above the datum. Seat both variants on that same edge.
        const neo=code==='A21N',root=Math.abs(tip[0]),depth=r*.026;
        const base=center+r*.175;
        const outline=neo
          ?[[-.154,0],[-.161,.21],[-.229,1.14],[-.248,1.17],[-.207,.19],[-.19,0]]
          :[[-.152,0],[-.199,.21],[-.207,.21],[-.19,-.24],[-.181,-.24]];
        profile(outline.map(([z,y])=>[z*half,y*r]),depth,new T.Matrix4().makeRotationY(-Math.PI/2),
          side*(root-depth/2)+depth/2,base,0,wing);
        if(neo){
          const p=parts.at(-1)!.getAttribute('position');
          for(let j=0;j<p.count;j++)p.setX(j,p.getX(j)+side*(span-root)*(p.getY(j)-base)/(1.17*r));
          parts.at(-1)!.computeVertexNormals();
          tip=[side*span,base+1.14*r,-.229*half];
        }
      }else if(shape.tip==='split'){
        // The lower MAX blade starts inside the donor's winglet bend.
        foil([[span*.942,-half*.252,-half*.305,center+r*.16,r*.046],
          [span*.977,-half*.31,-half*.346,center-r*.13,r*.043],
          [span,-half*.372,-half*.394,center-r*.41,r*.025]],side);
      }
      for(let j=before;j<parts.length;j++){
        const count=parts[j].attributes.position.count;
        sections?.push({part:'tip',start:offset,count,side});
        offset+=count;
      }
      wingLights(side,tip,r*.27,half*.23);
    }
  }else proceduralAirframe();
  if(!sections&&code!=='RFAL'&&!(skyhawk&&imported)){
    const body=parts[0].getAttribute('position');
    const key=imported?code+'-mesh':stored?code+'-stored':code;
    let panes=windshields.get(key);
    if(!panes){
      const form=shape.learjet?'learjet':shape.engines==='single'?'light':code.startsWith('A38')?'double-deck':'standard';
      panes=fitWindshield(body,center,r,half,form);
      windshields.set(key,panes);
    }
    for(const [index,vertices] of panes.entries())if(vertices.length)surface(vertices,index===0?'#405865':'#304550');
  }
  const noseZ=sections?standDimensions(code).noseWheel:half*.59;
  const kingAir=imported?.userData.source==='BE20';
  const clearance=kingAir?2.07:shape.learjet?1.615:shape===legacy?2.06:code.startsWith('B75')?2.37:sections?(shape.highWing?1.62:code.startsWith('B3')?1.71:1.91):1.95;
  // Ground gear is appended last. The airshow display can retract it
  // without creating a second A380, material or paint atlas.
  const gearStart=ground&&code==='A388'?parts.reduce((n,p)=>n+p.attributes.position.count,0):undefined;
  if((ground||skyhawk)&&!(imported&&skyhawk)){
    const track=kingAir?span*.314:r*(shape.learjet?1.36:sections&&!shape.highWing?1.73:.71);
    // Main strut sockets (fore/aft, height) measured on each donor wing box.
    const [station,socket]=imported?.userData.socket??(shape.learjet?[-.139,-.53]:[-.105,-.75]);
    const mainZ=half*station;
    const gear=[[0,noseZ,.64],[-track,mainZ,1],[track,mainZ,1]];
    const doubleDeck=code==='A388'||code==='A380';
    if(doubleDeck)for(const side of [-1,1])gear.push([side*r*.65,mainZ-r*1.18,1]);
    for(const [x,z,size] of gear){
      const tyre=r*(shape.diameter>5?.225:.27)*size,axle=center-r*clearance+tyre;
      const top=center+r*(x===0?-.62:socket);
      block(r*.09,top-axle,r*.12,x,(axle+top)/2,z,'#9da7a9');
      block(r*.14,(top-axle)*.5,r*.15,x,top-(top-axle)*.25,z,trim);
      const axles=!x||(shape.diameter<=5&&!code.startsWith('B75'))?[0]:code.startsWith('B77')||code==='A35K'||(doubleDeck&&Math.abs(x)<r)?[-r*.49,0,r*.49]:[-r*.25,r*.25];
      if(axles.length>1)block(r*.08,r*.11,axles.at(-1)!*2,x,axle,z,trim);
      for(const along of axles){
        put(new T.CylinderGeometry(tyre*.48,tyre*.48,r*.41*size,10).rotateZ(Math.PI/2)
          .translate(x,axle,z+along),trim);
        for(const side of [-1,1])put(new T.CylinderGeometry(tyre,tyre,r*.14*size,12).rotateZ(Math.PI/2)
          .translate(x+side*r*.13*size,axle,z+along),'#30363b');
      }
    }
  }
  lamps.push(
    {position:[0,center+r*.12,-half*1.007],color:'#fff6e7',size:8,kind:'position'},
    {position:[0,center+r*1.027,half*.035],color:'#ff594b',size:11,kind:'beacon'},
    {position:[0,center-r*1.027,half*.055],color:'#ff594b',size:10,kind:'beacon'});
  if(ground)lamps.push({position:skyhawk?[0,center-r*.24,half*.95]:[0,center-r*1.47,noseZ+r*.065],
    color:'#fff5d0',size:8,kind:'taxi'});
  const geometry=mergeGeometries(parts)!;
  for(const part of parts)part.dispose();
  geometry.computeBoundingBox();
  if(skyhawk&&imported)geometry.userData.skyhawk=true;
  if(shape.learjet)geometry.userData.learjet=true;
  geometry.userData.source=imported?.userData.source;
  if(gearStart!==undefined)geometry.userData.gearStart=gearStart;
  geometry.userData.bellyLine=center+r*.14;
  geometry.userData.sections=sections??(paintSections.length?paintSections:undefined);
  geometry.userData.airframe={code,center,radius:r,half,span,highWing:shape.highWing??false,engines:shape.engines};
  const key=`${code}/${ground}/${freight}/${!!imported}`;
  let attached=stored?[]:fittedLamps.get(key);
  if(!attached){
    attached=fitLampsToAirframe(geometry,lamps);
    fittedLamps.set(key,attached);
  }
  return {geometry,lamps:attached};
}

export function createStoredKingfisherGeometry() {
  const {geometry}=aircraftGeometry('AT75',false,true);
  // The aircraft on blocks has bare nacelles. Only skip the two propeller
  // sections, retaining the donor's cockpit, rivet seams, glazing and T-tail.
  if(geometry.userData.source==='AT72'){
    const indices:number[]=[],color=geometry.attributes.color;
    for(const section of geometry.userData.sections as AirframeSection[]){
      const {part,start,count}=section;
      if(part==='fan')continue;
      for(let i=start;i<start+count;i++){
        indices.push(i);
        if(part==='wing')color.setXYZ(i,.55,.52,.44);
        if(part==='metal')color.setXYZ(i,.24,.17,.125);
      }
    }
    geometry.setIndex(indices);
  }
  return geometry;
}

export function createObservedAircraft(type:string|null,ground=false,freight=false) {
  const {geometry,lamps}=aircraftGeometry(type,ground,false,freight);
  const model=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,emissive:'#506068',emissiveIntensity:.16}));
  const lights=createAircraftLights(lamps);
  model.add(lights);
  if(geometry.userData.skyhawk)attachSkyhawkPropeller(model);
  if(geometry.userData.rotorcraft)attachRotors(model);
  return Object.assign(model,{lights});
}

export type ObservedAircraft=ReturnType<typeof createObservedAircraft>;

// Use the longer dimension so the cloud edge cannot split a long narrowbody.
export function aircraftExtent(model:ObservedAircraft) {
  const box=model.geometry.boundingBox;
  return (box?Math.max(box.max.x,box.max.z,-box.min.z):1.9)*model.scale.x;
}
