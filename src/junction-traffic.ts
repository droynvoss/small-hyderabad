import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createPedestrians, type PedestrianRoute } from './site-pedestrians';
import { roadVehicleGeometry } from './motion';
import type { StationBuilder } from './rail-station-models';
import { reserveBay } from './bus-clearance';
import { railStationById, railStationPoint } from './rail-station-sites';
import { parkingPath } from './secunderabad-junction-model';

const passengerRoutes:PedestrianRoute[]=[
  {path:[[-1.21,-16],[-1.21,7.46]],count:13,speed:.115,offset:.262},
  {path:[[10.31,-18.56],[10.31,7.28]],count:14,speed:.127,offset:.262},
  {path:[[3.46,-17.48],[3.46,7.76]],count:8,speed:.107,offset:.262},
  {path:[[-2.92,-10.81],[-2.92,-4.39]],count:6,speed:.097,offset:.113},
  {path:[[-6.03,-2.8],[-6.03,1.89],[-6.28,2.45],[-6.28,10.32]],count:13,speed:.119,offset:.113},
  {path:[[-6.91,2.76],[-6.91,3.94]],count:3,speed:.083,offset:.112},
  {path:[[17.56,-12.72],[17.56,-6.71]],count:7,speed:.108,offset:.119},
  {path:[[22.54,-13.27],[19.36,-6.71]],count:9,speed:.125,offset:.123},
  {path:[[12.67,-18.1],[12.67,-16.72],[12.66,-10.61],[13.46,-9.38],[13.48,-4.2]],count:10,speed:.119,offset:.133},
];

type Point=[number,number];
type Stop=[number,number,number];
type Route={curve:T.CatmullRomCurve3;period:number;count:number};
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
const pose=new T.Object3D(),tangent=new T.Vector3();

// Scheduled routes now supply the moving fleet. Keep only the two
// ranks that are actually parked beside the Platform 1 shelters.
function parkedRank(group:T.Group,b:StationBuilder,variant:number,x:number){
  const site=railStationById.get('rail-secunderabad-junction')!;
  const {body,trim}=roadVehicleGeometry(2,variant,true);
  const mesh=new T.InstancedMesh(mergeGeometries([body,trim])!,paint,5);
  mesh.name=variant?'airport-buses':'city-buses';
  body.dispose();trim.dispose();
  for(let i=0;i<5;i++){
    const z=-12.19+i*1.24;
    const [u,v]=railStationPoint(site,[x,z]);
    pose.position.set(x,b.ground(x,z)+.105,z);
    pose.rotation.set(0,i%2?Math.PI:0,0);
    pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix);
    reserveBay(u,pose.position.y+b.groundElevation,v,Math.PI/2-site.heading);
  }
  group.add(mesh);
}

function fleet(group:T.Group,variant:number,route:Route){
  const auto=variant===3;
  const {body,trim}=roadVehicleGeometry(auto?1:0,0,true);
  if(auto){
    body.scale(.54,.54,.54);trim.scale(.54,.54,.54);
    const color=body.getAttribute('color'),ochre=new T.Color('#eba52b');
    for(let i=0;i<color.count;i++)color.setXYZ(i,ochre.r,ochre.g,ochre.b);
  }
  const mesh=new T.InstancedMesh(mergeGeometries([body,trim])!,paint,route.count);
  body.dispose();trim.dispose();
  mesh.name=['city-buses','airport-buses','platform-ten-cabs','platform-ten-autos'][variant];
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.boundingSphere=route.curve.getPoints(Math.max(45,route.curve.points.length*2)).reduce((s,p)=>s.expandByPoint(p),new T.Sphere());
  mesh.boundingSphere.radius+=1;
  group.add(mesh);
  if(!auto)for(let i=0;i<route.count;i++)mesh.setColorAt(i,new T.Color(['#f8f5eb','#c7cecd','#eed7a1'][i%3]));
  const slots=Array.from({length:route.count},(_,i)=>i).filter(i=>auto===(i%3===1));
  mesh.count=slots.length;
  return (time:number)=>{
    for(let slot=0;slot<slots.length;slot++){
      const i=slots[slot];
      const t=(time/route.period+i/route.count)%1;
      const progress=t-.73*Math.sin(2*Math.PI*route.count*t)/(2*Math.PI*route.count);
      route.curve.getPointAt(progress,pose.position);
      route.curve.getTangentAt(progress,tangent);
      pose.rotation.set(-Math.asin(tangent.y),Math.atan2(tangent.x,tangent.z),0,'YXZ');
      pose.updateMatrix();
      mesh.setMatrixAt(slot,pose.matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;
  };
}

export function junctionTraffic(b:StationBuilder){
  const group=new T.Group();
  group.name='junction-traffic';
  const pedestrians=createPedestrians({floor:b.ground},[0,0],{value:1},passengerRoutes);
  group.add(pedestrians.group);
  const ground=(x:number,z:number,lift=.114):Stop=>[x,b.ground(x,z)+lift,z];
  const route=(points:Stop[],period:number,count:number):Route=>({
    curve:new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),true),period,count,
  });
  const road=(points:Point[],lift=.115)=>points.map(([x,z])=>ground(x,z,lift));
  const rank=road([[-7.56,-.42],[-7.16,-2.23],[-5.56,-3.36],[-5.18,-5.4],[-4.31,-12.48],[-4.4,-13.44],
    [-4.75,-12.62],[-5.66,-5.39],[-6.19,-3.71],[-7.86,-2.12],[-8.33,6.48],[-8.41,12.75],
    [-8.36,14.78],[-8.06,15.4]],.115).reverse();
  const cabs=route([...rank,...road([[-7.69,5.1],[-7.83,11.29],[-7.81,13.78],[-7.48,14.39],[-6.65,14.57],
    [-3.73,14.57],[-3.14,14.89],[-2.97,15.51]]),...parkingPath(b),
    ...road([[-6.59,15.84],[-6.99,15.52],[-7.54,15.49]])],82,7);
  parkedRank(group,b,0,17.02);
  parkedRank(group,b,1,18.01);
  const updateCabs=fleet(group,2,cabs);
  const updateAutos=fleet(group,3,cabs);
  let clock=0,previous=0,load=0;
  function update(time:number,traffic:boolean,demand=0){
    const dt=Math.max(0,time-previous);
    previous=time;
    load=T.MathUtils.damp(load,demand,.22,dt);
    clock+=dt*(.68+.66*load);
    pedestrians.updateDensity(time,.62+.38*load);
    for(const child of group.children)if(child!==pedestrians.group)child.visible=traffic;
    if(traffic){updateCabs(clock);updateAutos(clock);}
  }
  update(0,true);
  return {group,update};
}

// Walkable strips between the station entrances and the kerbs. The short
// parallel paths keep arriving passengers clear of the portico pillars.
export function forecourtPassengers(b:StationBuilder,kacheguda:boolean){
  const routes:PedestrianRoute[]=kacheguda?[
    {path:[[-3.88,14.28],[-4.08,15.12],[-4.21,16.45],[-4.46,17.88],[-4.83,19.04],[-4.91,20.30]],offset:.081,count:15,speed:.118},
    {path:[[-3.92,16.66],[-4.29,16.73],[-4.43,17.80],[-4.72,18.68]],offset:.095,count:6,speed:.096},
  ]:[
    {path:[[3.12,16.82],[3.23,17.72],[3.36,19.68]],offset:.093,count:9,speed:.12},
    {path:[[3.81,16.84],[3.69,18.45],[3.75,19.63]],offset:.093,count:7,speed:.11},
    {path:[[2.89,18.22],[3.95,18.20],[4.20,18.06]],offset:.093,count:4,speed:.087},
  ];
  return createPedestrians({floor:b.ground},[0,0],{value:1},routes);
}
