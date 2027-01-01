import { ContactShades } from './contact-shades';
import { applyIllustratedMaterial } from './illustrated-material.ts';
import * as T from 'three';
import { unpackGzip } from './map-data.mjs';
import { clearsTaxiwaySigns } from './rgia-airfield';
import { pointInPolygon } from './geo.mjs';
import { setModelNight, type SiteLightAnchor } from './site-model-kit';
import type { Airport, MapPoint } from './transit-data';

type Elevation = (x:number,z:number)=>number;
type ServiceField = Pick<Airport,'name'|'runways'|'taxiways'|'aprons'|'terminals'> & {
  stands?:MapPoint[][];
  serviceLanes?:MapPoint[][];
  displayClearance?:{at:MapPoint;radius:number}[];
  vehicleLimit?:number;
};
type SeparateLight = T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
type VehicleType='tug'|'bus'|'luggage'|'catering'|'stairs'|'operations'|'truck'|'fuel';
type VehiclePath={loop:T.CurvePath<T.Vector2>;parking:MapPoint;heading:number;length:number;terminalSide:boolean};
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

type FleetAsset=Exclude<VehicleType,'catering'>|'cart'|'lift';
type PackedMesh={points:number[];index:number[];lights?:number[];chassisFaces?:number};
type Fleet=Record<FleetAsset,{body:T.Mesh;lamps?:T.Mesh;cab?:T.Mesh}>;
let fleetModels:Fleet|undefined;
let loadingFleet=false,retryAfter=0;
const waitingForFleet=new Map<T.Group,(fleet:Fleet)=>void>();
const finish=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.74,side:T.DoubleSide});
applyIllustratedMaterial(finish,.65,'model');
const lights=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const shuttleBandGeometry=new T.BoxGeometry(.286,.025,1.15);
const truckBandGeometry=new T.BoxGeometry(.26,.051,.65);

// Live arrivals can reserve a stand while the camera is across town.
// Defer the shared vehicle download and mesh decoding until an airfield is in view.
async function loadFleet(){
  const url=new URL('./apron-fleet.gz',import.meta.url);
  const response=await fetch(url,{signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error('Apron fleet '+response.status);
  const data:Record<FleetAsset,PackedMesh>=await (await unpackGzip(response)).json();
  const fleet={} as Fleet;
  const ink=new T.Color();
  for(const key of Object.keys(data) as FleetAsset[]){
    const {points,index}=data[key],size=points.length/4*3;
    const pos=new Float32Array(size),color=new Float32Array(size);
    for(let i=0,j=0;i<points.length;i+=4,j+=3){
      pos[j]=points[i]*.001;
      pos[j+1]=points[i+1]*.001;
      pos[j+2]=points[i+2]*.001;
      ink.setHex(points[i+3]).toArray(color,j);
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('color',new T.BufferAttribute(color,3));
    geometry.setAttribute('position',new T.BufferAttribute(pos,3));
    geometry.setIndex(index);
    const body=new T.Mesh(geometry,finish);
    const {chassisFaces,lights:lit}=data[key];
    fleet[key]={body};
    if(chassisFaces){
      const cab=new T.BufferGeometry();
      cab.setAttribute('position',geometry.attributes.position);
      cab.setAttribute('color',geometry.attributes.color);
      cab.setIndex(geometry.index);
      cab.setDrawRange(0,chassisFaces);
      fleet[key].cab=new T.Mesh(cab,finish);
    }
    if(lit){
      const lamps=new T.BufferGeometry();
      lamps.setAttribute('position',geometry.attributes.position);
      lamps.setAttribute('color',geometry.attributes.color);
      lamps.setIndex(lit);
      fleet[key].lamps=new T.Mesh(lamps,lights);
    }
  }
  return fleet;
}

export function cancelApronVehicle(vehicle:T.Group){
  waitingForFleet.delete(vehicle);
}

function onFleetReady(vehicle:T.Group,apply:(fleet:Fleet)=>void){
  if(fleetModels)apply(fleetModels);
  else waitingForFleet.set(vehicle,apply);
}

export function requestApronFleet(){
  if(fleetModels||loadingFleet||performance.now()<retryAfter)return;
  loadingFleet=true;
  void loadFleet().then(models=>{
    fleetModels=models;
    for(const install of waitingForFleet.values())install(models);
    waitingForFleet.clear();
  },error=>{
    retryAfter=performance.now()+5000;
    console.warn('Could not load apron vehicles',error);
  }).finally(()=>{loadingFleet=false;});
}

export function parkedTugs(positions:T.Matrix4[]){
  const group=new T.Group();
  group.name='RGIA pushback tractors';
  onFleetReady(group,({tug})=>{
    const tractors=new T.InstancedMesh(tug.body.geometry,finish,positions.length);
    const shades=new ContactShades(group,positions.length,false);
    positions.forEach((matrix,i)=>{
      tractors.setMatrixAt(i,matrix);
      const m=matrix.elements;
      shades.add(m[12],m[13],m[14],Math.atan2(m[8],m[10]),.2,.38);
    });
    shades.finish();
    group.add(tractors);
  });
  return group;
}

function createVehicle(kind:VehicleType|'cart',paint?:T.MeshStandardMaterial){
  const vehicle=new T.Group();
  vehicle.name=kind;
  onFleetReady(vehicle,fleet=>{
    const {body,lamps,cab}=fleet[kind==='catering'?'truck':kind];
    if(kind==='catering'&&cab)vehicle.add(cab.clone(),fleet.lift.body.clone());
    else vehicle.add(body.clone());
    if(lamps)vehicle.add(lamps.clone());
    if(paint){
      const bus=kind==='bus';
      const band=new T.Mesh(bus?shuttleBandGeometry:truckBandGeometry,paint);
      band.position.set(0,bus?.087:.24,bus?0:-.086);
      vehicle.add(band);
    }
  });
  return vehicle;
}

export function createAirStairs(){
  return createVehicle('stairs');
}

export function createAirportShuttles(count:number) {
  const paint=new T.MeshStandardMaterial({color:'#638985',roughness:.75});
  return {paint,buses:Array.from({length:count},()=>createVehicle('bus',paint))};
}

// Only count vehicles whose meshes have actually loaded. Keep the
// service group's night state separate from the shared fleet materials.
function apronShades(group:T.Group){
  const shades=new ContactShades(group,group.children.length);
  let night=false;
  function update(){
    shades.begin();
    for(const vehicle of group.children){
      if(!vehicle.visible||!vehicle.children.length)continue;
      const {name}=vehicle;
      const cart=name==='cart',small=cart||name==='tug'||name==='luggage';
      const length=cart?.31:small?.37:name==='bus'?1.16:name==='operations'?.49:name==='stairs'?.68:.91;
      shades.vehicle(vehicle,small?.18:.27,length,.94,night&&!cart&&name!=='stairs');
    }
    shades.finish();
  }
  return {update,setNight(value:boolean){night=value;setAirportNight(group,night);update();}};
}

export function createCargoTrucks(drives:readonly T.CurvePath<T.Vector2>[],elevation:Elevation,transfers:T.Group[]=[]) {
  const group=new T.Group();
  group.name='RGIA cargo truck circulation';
  const traffic=drives.flatMap((route,routeIndex)=>{
    const length=route.getLength();
    const count=routeIndex===0?5:3;
    return Array.from({length:count},(_,i)=>{
      const material=new T.MeshStandardMaterial({color:['#416583','#557a7d','#ae9067','#647777','#819293'][i],roughness:.76});
      const truck=createVehicle('truck',material);
      group.add(truck);
      return {truck,route,length,offset:i/count+routeIndex*.08,speed:routeIndex===0?.94:1.17};
    });
  });
  if(transfers.length)group.add(...transfers);
  const shades=apronShades(group);
  const sample=new T.Vector2();
  const update=(time:number)=>{
    for(const {truck,route,length,offset,speed} of traffic){
      const u=(time*speed/length+offset)%1,p=route.getPoint(u,sample),tangent=route.getTangent(u);
      truck.position.set(p.x,elevation(p.x,p.y)+.11,p.y);
      truck.rotation.y=Math.atan2(tangent.x,tangent.y);
    }
    shades.update();
  };
  update(0);
  return {group,update,setNight:shades.setNight};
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
  const clearOfDisplays=([x,z]:MapPoint)=>!field.displayClearance||
    field.displayClearance.every(({at,radius})=>Math.hypot(x-at[0],z-at[1])>radius+.65);
  const free=(p:MapPoint)=>clearOfDisplays(p)&&inApron(p)&&!touchesRunway(p)&&!field.terminals.some(outline=>pointInPolygon(...p,outline))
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
      if(!free(parking)||!clearsTaxiwaySigns(parking))continue;
      const v=(t:number,l:number)=>new T.Vector2(...at(t,l));
      const loop=new T.CurvePath<T.Vector2>();
      loop.add(new T.LineCurve(v(start,inner),v(end,inner)));
      loop.add(new T.CubicBezierCurve(v(end,inner),v(end+turn,inner),v(end+turn,outer),v(end,outer)));
      loop.add(new T.LineCurve(v(end,outer),v(start,outer)));
      loop.add(new T.CubicBezierCurve(v(start,outer),v(start-turn,outer),v(start-turn,inner),v(start,inner)));
      // Reserve both directions and the entire turning envelope. Long
      // straight legs can pass over a sign even if both ends are clear.
      const steps=Math.ceil(loop.getLength()/.35);
      let clear=true;
      for(let i=0;i<steps;i++){
        const p=loop.getPoint(i/steps);
        if(!free([p.x,p.y])||!clearsTaxiwaySigns([p.x,p.y])){clear=false;break;}
      }
      if(!clear)continue;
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
  const kinds:VehicleType[]=['tug','luggage','bus','operations','fuel','tug'];
  const traffic=selected.map((path,i)=>{
    const vehicle=createVehicle(kinds[i%kinds.length]);
    const carts=vehicle.name==='luggage'?Array.from({length:3},()=>createVehicle('cart')):[];
    group.add(vehicle,...carts);
    if(i%2===0){
      const parked=createVehicle(i%4===0?'stairs':'catering');
      const [x,z]=path.parking;
      parked.rotation.y=path.heading;
      parked.position.set(x,elevation(x,z)+.068,z);
      group.add(parked);
    }
    return {path,vehicle,carts,phase:i*.21,speed:[.62,.49,.72,.76,.65,.58][i%6]};
  });
  const shades=apronShades(group);
  const sample=new T.Vector2(),ahead=new T.Vector2(),hitch=new T.Vector2();
  const update=(time:number)=>{
    for(const {path,vehicle,carts,phase,speed} of traffic){
      const progress=(time*speed/path.length+phase)%1;
      path.loop.getPoint(progress,sample);
      // A fixed wheelbase keeps short and long service roads turning alike.
      path.loop.getPoint((progress+.11/path.length)%1,ahead);
      vehicle.position.set(sample.x,elevation(sample.x,sample.y)+.068,sample.y);
      const yaw=vehicle.rotation.y=Math.atan2(ahead.x-sample.x,ahead.y-sample.y);
      if(!carts.length)continue;
      hitch.set(sample.x-.146*Math.sin(yaw),sample.y-.146*Math.cos(yaw));
      for(let i=0;i<carts.length;i++){
        const cart=carts[i];
        // Meet the preceding hitch exactly. Aim each drawbar from a trailing
        // sample, so the train bends round both ends of the apron loop.
        path.loop.getPoint((1+progress-(.332+i*.34)/path.length)%1,sample);
        const angle=cart.rotation.y=Math.atan2(hitch.x-sample.x,hitch.y-sample.y);
        const dx=Math.sin(angle),dz=Math.cos(angle);
        const x=hitch.x-.186*dx,z=hitch.y-.186*dz;
        cart.position.set(x,elevation(x,z)+.068,z);
        hitch.set(x-.154*dx,z-.154*dz);
      }
    }
    shades.update();
  };
  update(0);
  // Reserve the swept area once, including the cart trains' tight turns.
  const reserved=selected.flatMap(path=>[new T.Vector2(...path.parking),
    ...path.loop.getSpacedPoints(Math.ceil(path.length/.55))]);
  return {group,update,reserved,setNight:shades.setNight};
}
