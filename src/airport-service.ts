import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pointInPolygon } from './geo.mjs';
import { setModelNight, type SiteLightAnchor } from './site-model-kit';
import type { Airport, MapPoint } from './transit-data';

type Elevation = (x:number,z:number)=>number;
type ServiceField = Pick<Airport,'name'|'runways'|'taxiways'|'aprons'|'terminals'> & {
  stands?:MapPoint[][];
  serviceLanes?:MapPoint[][];
  vehicleLimit?:number;
};
type SeparateLight = T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type VehicleType='tug'|'bus'|'luggage'|'catering'|'stairs'|'operations'|'truck';
type VehiclePath={loop:T.CurvePath<T.Vector2>;parking:MapPoint;heading:number;length:number;terminalSide:boolean};
const steel='#6d7675',rubber='#40494b',glass='#547078',cream='#e0e3d8',amber='#c99c4f';

export function setAirportNight(root:T.Group,night:boolean) {
  setModelNight(root,night);
  root.traverse(object=>{
    if(!(object instanceof T.Mesh))return;
    const material=(object as SeparateLight).material;
    if(material.userData?.airportPane)material.emissiveIntensity=night?1.35:.075;
    if(material.userData?.airportFixture)material.emissiveIntensity=night?2.3:.08;
  });
}

export function airportLightAnchors(root:T.Group):readonly SiteLightAnchor[] {
  return root.userData.airportLights??root.userData.nightLights??[];
}

function createVehicle(kind:VehicleType) {
  const vehicle=new T.Group();
  vehicle.name=kind;
  const body:T.BufferGeometry[]=[],lamps:T.BufferGeometry[]=[];
  const part=(geometry:T.BufferGeometry,x:number,y:number,z:number,color:string,light=false,rotation=0)=>{
    const piece=geometry.index?geometry.toNonIndexed():geometry;
    if(piece!==geometry)geometry.dispose();
    piece.deleteAttribute('uv');
    piece.rotateZ(rotation).translate(x,y,z);
    const tint=new T.Color(color),count=piece.getAttribute('position').count;
    const colors=new Float32Array(count*3);
    for(let i=0;i<count;i++)tint.toArray(colors,i*3);
    piece.setAttribute('color',new T.BufferAttribute(colors,3));
    (light?lamps:body).push(piece);
  };
  const box=(w:number,h:number,d:number,x:number,y:number,z:number,color:string,light=false)=>
    part(new T.BoxGeometry(w,h,d),x,y,z,color,light);
  const wheel=(x:number,z:number,radius=.055)=>{
    part(new T.CylinderGeometry(radius,radius,.042,10),x,radius,z,rubber,false,Math.PI*.5);
    part(new T.CylinderGeometry(radius*.51,radius*.51,.044,8),x,radius,z,'#8b9290',false,Math.PI*.5);
  };
  const lights=(width:number,nose:number,tail:number,height:number)=>{
    for(const side of [-1,1]){
      box(.049,.025,.018,width*.33*side,height,nose,'#f4e4b7',true);
      box(.040,.028,.018,width*.33*side,height,tail,'#b96952',true);
    }
  };
  if(kind==='bus'){
    const w=.283,d=1.19;
    box(w,.235,d,0,.165,0,cream);
    box(w*.94,.032,d*.95,0,.295,0,'#9fb4ab');
    box(w*.84,.090,.018,0,.225,d*.50,glass);
    box(w*.88,.073,.018,0,.232,-d*.50,glass);
    for(const side of [-1,1]){
      for(let i=0;i<6;i++)box(.013,.064,.142,side*w*.51,.229,(i-2.5)*.172,glass);
      box(.012,.026,d*.96,side*w*.51,.130,0,'#638985');
      wheel(side*w*.52,.39,.068);wheel(side*w*.52,-.37,.068);
    }
    lights(w,d*.506,-d*.506,.13);
  }else if(kind==='truck'){
    const w=.285;
    box(w,.074,1.10,0,.108,0,steel);
    box(w*.97,.298,.71,0,.273,-.168,cream);
    box(w*.95,.204,.302,0,.206,.365,'#779493');
    box(w*.83,.081,.019,0,.238,.521,glass);
    box(w*.91,.042,.018,0,.119,.519,'#8f9894');
    for(const side of [-1,1]){
      box(.012,.068,.155,side*.140,.244,.38,glass);
      box(.019,.066,.12,side*.152,.185,.44,'#4a5c61');
      for(const z of [-.375,-.247,.374])wheel(side*.141,z,.062);
    }
    lights(w,.533,-.54,.139);
  }else{
    const large=kind==='catering'||kind==='stairs',length=large?.84:.59,width=large?.265:.236;
    box(width,.070,length,0,.096,0,steel);
    box(width,.127,.286,0,.182,length*.30,kind==='tug'||kind==='luggage'?amber:cream);
    box(width*.83,.060,.015,0,.207,length*.30+.143,glass);
    for(const side of [-1,1]){
      box(.012,.056,.125,side*width*.51,.205,length*.32,glass);
      wheel(side*width*.52,length*.27);wheel(side*width*.52,-length*.28);
    }
    if(kind==='catering'){
      box(width*1.09,.244,.56,0,.255,-.19,cream);
      box(.015,.058,.48,width*.55,.265,-.19,'#7b9b95');
      box(.22,.101,.013,0,.292,-.474,'#a7af9f');
    }else if(kind==='stairs'){
      for(let n=0;n<8;n++){
        const h=.13+n*.026;
        box(.23,h,.050,0,.08+h*.5,-.38+n*.058,cream);
        for(const side of [-1,1]){
          box(.014,.018,.059,side*.125,h+.155,-.38+n*.058,steel);
        }
      }
    }else if(kind==='operations'){
      box(width,.113,.239,0,.165,-.17,cream);
      box(width*.70,.024,.042,0,.266,.185,'#deae59',true);
    }else{
      box(width*.92,.034,.249,0,.151,-.155,'#bc9a54');
      box(.035,.044,.101,0,.105,-.32,'#767874');
    }
    if(kind==='luggage')for(let i=0;i<2;i++){
      const z=-.48-i*.309;
      box(.215,.045,.239,0,.11,z,steel);
      box(.169,.110,.205,0,.182,z,cream);
      box(.174,.018,.209,0,.237,z,'#a4a197');
      box(.022,.026,.097,0,.084,z+.155,steel);
      for(const side of [-1,1])wheel(side*.108,z,.038);
    }
    lights(width,length*.30+.150,-length*.502,.14);
  }
  for(const [entries,material] of [
    [body,new T.MeshStandardMaterial({vertexColors:true,roughness:.79})],
    [lamps,new T.MeshStandardMaterial({vertexColors:true,roughness:.62,emissive:'#d9a75e',emissiveIntensity:.08,
      userData:{airportFixture:true}})],
  ] as const){
    const combined=mergeGeometries(entries,false);
    entries.forEach(geometry=>geometry.dispose());
    if(combined)vehicle.add(new T.Mesh(combined,material));
  }
  return vehicle;
}

let apronShuttleTemplate:T.Group|undefined;
const shuttleBandGeometry=new T.BoxGeometry(.296,.037,1.135);
export function createAirportShuttles(count:number) {
  const template=(apronShuttleTemplate??=createVehicle('bus')).clone();
  const paint=new T.MeshStandardMaterial({color:'#638985',roughness:.75});
  const band=new T.Mesh(shuttleBandGeometry,paint);
  band.position.y=.133;
  template.add(band);
  return {paint,buses:Array.from({length:count},()=>template.clone())};
}

export function createCargoTrucks(drives:readonly T.CurvePath<T.Vector2>[],elevation:Elevation) {
  const group=new T.Group(),template=createVehicle('truck');
  group.name='RGIA cargo truck circulation';
  const traffic=drives.flatMap((route,routeIndex)=>{
    const length=route.getLength();
    const count=routeIndex===0?5:3;
    return Array.from({length:count},(_,i)=>{
      const truck=template.clone();
      const material=new T.MeshStandardMaterial({color:['#416583','#557a7d','#ae9067','#647777','#819293'][i],roughness:.76});
      const band=new T.Mesh(new T.BoxGeometry(.289,.056,.684),material);
      band.position.set(0,.245,-.168);truck.add(band);group.add(truck);
      return {truck,route,length,offset:i/count+routeIndex*.08,speed:routeIndex===0?.94:1.17};
    });
  });
  const sample=new T.Vector2();
  const update=(time:number)=>{
    for(const {truck,route,length,offset,speed} of traffic){
      const u=(time*speed/length+offset)%1,p=route.getPoint(u,sample),tangent=route.getTangent(u);
      truck.position.set(p.x,elevation(p.x,p.y)+.11,p.y);
      truck.rotation.y=Math.atan2(tangent.x,tangent.y);
    }
  };
  update(0);
  return {group,update,setNight:(night:boolean)=>setAirportNight(group,night)};
}

function servicePaths(field:ServiceField,parkedAircraft:readonly MapPoint[]):VehiclePath[] {
  const paths:VehiclePath[]=[];
  const inApron=([x,z]:MapPoint)=>field.aprons.some(apron=>pointInPolygon(x,z,apron));
  const standStarts=(field.stands??[]).map(path=>path[0]);
  const standEnds=(field.stands??[]).map(path=>path.at(-1)!);
  const touchesRunway=([x,z]:MapPoint)=>field.runways.some(({p,width})=>{
    if(p.length<2)return false;
    const a=p[0],b=p.at(-1)!,dx=b[0]-a[0],dz=b[1]-a[1],span=dx*dx+dz*dz;
    const t=T.MathUtils.clamp(((x-a[0])*dx+(z-a[1])*dz)/span,0,1);
    return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<width*.5+2.1;
  });
  const free=(p:MapPoint)=>inApron(p)&&!touchesRunway(p)&&!field.terminals.some(outline=>pointInPolygon(...p,outline))
    &&standStarts.every(([x,z])=>Math.hypot(x-p[0],z-p[1])>2.3)&&standEnds.every(([x,z])=>Math.hypot(x-p[0],z-p[1])>1.85)
    &&parkedAircraft.every(([x,z])=>Math.hypot(x-p[0],z-p[1])>2.75);
  const candidates=[
    ...(field.serviceLanes??[]).map(points=>({points,terminalSide:true})),
    ...field.taxiways.map(points=>({points,terminalSide:false})),
  ];
  for(const {points,terminalSide} of candidates)for(let i=1;i<points.length;i++){
    const [ax,az]=points[i-1], [bx,bz]=points[i];
    const length=Math.hypot(bx-ax,bz-az);
    if(length<7||length>82)continue;
    const dx=(bx-ax)/length,dz=(bz-az)/length;
    const at=(t:number,side:number):MapPoint=>[ax+dx*t-dz*side,az+dz*t+dx*side];
    for(const side of [2.28,-2.28,3.44,-3.44]){
      const start=length*.18,end=length*.82,turn=.62,road=.43;
      const inner=side-road,outer=side+road;
      if(![0,.25,.5,.75,1].every(progress=>[inner-.45,outer+.45].every(q=>free(at(T.MathUtils.lerp(start-turn,end+turn,progress),q)))))continue;
      const parking=at(start,side+Math.sign(side)*1.24);
      if(!free(parking))continue;
      const v=(t:number,l:number)=>new T.Vector2(...at(t,l));
      const loop=new T.CurvePath<T.Vector2>();
      loop.add(new T.LineCurve(v(start,inner),v(end,inner)));
      loop.add(new T.CubicBezierCurve(v(end,inner),v(end+turn,inner),v(end+turn,outer),v(end,outer)));
      loop.add(new T.LineCurve(v(end,outer),v(start,outer)));
      loop.add(new T.CubicBezierCurve(v(start,outer),v(start-turn,outer),v(start-turn,inner),v(start,inner)));
      paths.push({loop,parking,heading:Math.atan2(dx,dz),length:loop.getLength(),terminalSide});
      break;
    }
  }
  return paths.sort((a,b)=>Number(b.terminalSide)-Number(a.terminalSide)||b.length-a.length);
}

export function createApronService(field:ServiceField,elevation:Elevation,parkedAircraft:readonly MapPoint[]=[]){
  const group=new T.Group();
  group.name=field.name+' illustrated ground service';
  const selected:VehiclePath[]=[];
  for(const path of servicePaths(field,parkedAircraft)){
    if(selected.some(other=>Math.hypot(path.parking[0]-other.parking[0],path.parking[1]-other.parking[1])<4.1))continue;
    selected.push(path);
    if(selected.length>=(field.vehicleLimit??6))break;
  }
  const kinds:VehicleType[]=['tug','luggage','bus','operations','catering','tug'];
  const traffic=selected.map((path,i)=>{
    const vehicle=createVehicle(kinds[i%kinds.length]);
    group.add(vehicle);
    if(i%2===0){
      const parked=createVehicle(i%4===0?'stairs':'catering');
      const [x,z]=path.parking;
      parked.rotation.y=path.heading;
      parked.position.set(x,elevation(x,z)+.096,z);
      group.add(parked);
    }
    return {path,vehicle,phase:i*.21,speed:[.62,.49,.72,.76,.65,.58][i%6]};
  });
  const sample=new T.Vector2(),heading=new T.Vector2();
  const update=(time:number)=>{
    for(const {path,vehicle,phase,speed} of traffic){
      const progress=(time*speed/path.length+phase)%1;
      path.loop.getPoint(progress,sample);
      path.loop.getPoint((progress+.006)%1,heading);
      vehicle.position.set(sample.x,elevation(sample.x,sample.y)+.097,sample.y);
      vehicle.rotation.y=Math.atan2(heading.x-sample.x,heading.y-sample.y);
    }
  };
  update(0);
  return {group,update,setNight:(night:boolean)=>setAirportNight(group,night)};
}
