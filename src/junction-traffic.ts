import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createPedestrians, type PedestrianRoute } from './site-pedestrians';
import { createBusGeometry, createCarGeometry } from './road-vehicle-art';
import type { StationBuilder } from './rail-station-models';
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
type Route={curve:T.CatmullRomCurve3;period:number;count:number;progress?:(t:number)=>number};
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
const pose=new T.Object3D(),tangent=new T.Vector3(),rear=new T.Vector3();

// The first waypoint is the boarding stop. Speeds are relative weights so a
// longer straight runs faster than a turn while departures stay staggered.
type BusPoint=[x:number,z:number,speed:number];
function busRoute(b:StationBuilder,points:BusPoint[],count:number,dwell:number,offset:number):Route{
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>{
    const apron=z< -3&&z> -15.1&&x<Math.min(23.8,16.75-.51*z);
    return new T.Vector3(x,b.ground(x,z)+(apron ? .106 : .12),z);
  }),true);
  // Integrate the speed profile once. Sample each spline segment equally so
  // every speed change is tied to its waypoint even across short junctions.
  const samples=16;
  curve.arcLengthDivisions=points.length*samples;
  const distances=curve.getLengths(),length=curve.getLength();
  const times=[0];
  for(let i=0;i<points.length;i++){
    const speed=points[i][2]+points[(i+1)%points.length][2];
    times.push(times[i]+2*(distances[(i+1)*samples]-distances[i*samples])/speed);
  }
  // One bus every 16 seconds per service. Offsets separate the junction crossings.
  const period=count*16;
  const progress=(t:number)=>{
    const elapsed=(t*period+offset)%period-dwell;
    if(elapsed<=0)return 0;
    const time=elapsed*times[points.length]/(period-dwell);
    let i=0;
    while(times[i+1]<time)i++;
    const dt=time-times[i],from=points[i][2],to=points[(i+1)%points.length][2];
    const speed=from+(to-from)*dt/(times[i+1]-times[i]);
    return (distances[i*samples]+dt*(from+speed)*.5)/length;
  };
  return {curve,period,count,progress};
}

function fleet(group:T.Group,variant:number,route:Route,parked:Stop[]){
  const bus=variant!==2;
  const axle=bus ? .284/route.curve.getLength() : 0;
  const {body,trim}=bus?createBusGeometry(variant,true):createCarGeometry(0,true);
  const mesh=new T.InstancedMesh(mergeGeometries([body,trim])!,paint,route.count+parked.length);
  body.dispose();trim.dispose();
  mesh.name=['city-buses','airport-buses','platform-ten-cabs'][variant];
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.boundingSphere=route.curve.getPoints(Math.max(45,route.curve.points.length*2)).reduce((s,p)=>s.expandByPoint(p),new T.Sphere());
  for(const p of parked)mesh.boundingSphere.expandByPoint(tangent.fromArray(p));
  mesh.boundingSphere.radius+=1;
  group.add(mesh);
  for(const [index,p] of parked.entries()){
    pose.position.fromArray(p);
    pose.rotation.set(0,index%2?Math.PI:0,0);
    pose.updateMatrix();
    mesh.setMatrixAt(index+route.count,pose.matrix);
  }
  if(!bus)for(let i=0;i<route.count;i++)mesh.setColorAt(i,new T.Color(['#f8f5eb','#c7cecd','#eed7a1'][i%3]));
  return (time:number)=>{
    for(let i=0;i<route.count;i++){
      const t=(time/route.period+i/route.count)%1;
      const progress=route.progress?route.progress(t):t-.73*Math.sin(2*Math.PI*route.count*t)/(2*Math.PI*route.count);
      route.curve.getPointAt(progress,pose.position);
      if(bus){
        // Use the wheelbase to steer through tight turns, including the route seam.
        route.curve.getPointAt((1+progress-axle)%1,rear);
        route.curve.getPointAt((progress+axle)%1,tangent).sub(rear).normalize();
      }else route.curve.getTangentAt(progress,tangent);
      pose.rotation.set(-Math.asin(tangent.y),Math.atan2(tangent.x,tangent.z),0,'YXZ');
      pose.updateMatrix();
      mesh.setMatrixAt(i,pose.matrix);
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
  // City buses pull out beside Alpha Hotel, turn at the break in the
  // median under the metro and return on Regimental Bazaar Road.
  const city=busRoute(b,[
    [16.07,-10.50,0],[16.04,-12.69,.78],[16.33,-13.75,.69],[17.01,-14.96,.68],
    [17.73,-15.48,.9],[20.29,-15.66,1.17],[23.50,-15.88,1.26],[25.43,-16.20,1.32],
    [28.38,-16.63,1.04],[29.37,-16.78,.61],[29.87,-16.71,.39],[30.11,-16.49,.34],[30.14,-16.17,.34],
    [29.91,-15.83,.46],[28.71,-15.38,.85],[26.18,-13.81,1.4],[25.48,-13.23,1.53],
    [23.71,-11.09,1.6],[22.53,-9.05,1.66],[20.84,-5.50,1.62],[18.67,-2.03,.94],
    [18.27,-1.54,.57],[17.87,-1.39,.36],[17.49,-1.51,.37],[17.15,-1.97,.52],[16.71,-2.68,.67],[16.04,-3.81,.73],
    [16.04,-5.64,.84],[16.06,-8.93,.68],
  ],3,6,0);
  // The kerbside service heads past Rathifile and uses the junction by
  // Secunderabad East to return on the opposite side of the median.
  const airport=busRoute(b,[
    [20.90,-10.55,0],[20.13,-8.91,.84],[18.91,-6.45,.92],[18.59,-5.39,.79],
    [18.67,-3.65,.72],[18.51,-2.69,.86],[17.68,-.44,1.35],[16.99,1.28,1.62],
    [16.42,3.18,1.88],[16.19,5.38,2.13],[15.92,11.21,2.20],[15.69,16.84,2.19],
    [15.81,26.57,2.06],[15.43,30.95,1.17],[15.34,31.66,.56],[15.13,32.01,.42],[14.79,32.08,.4],
    [14.47,31.90,.42],[14.33,31.54,.48],[14.36,31.03,.66],[14.73,29.24,1.37],[15.19,19.23,2.19],
    [15.28,10.96,2.16],[15.55,5.37,1.97],[15.78,3.35,1.84],[16.48,.60,1.75],
    [18.17,-2.75,1.68],[20.73,-7.79,1.63],[22.58,-11.41,1.25],[23.42,-12.69,.82],
    [23.54,-13.41,.57],[23.35,-13.87,.43],[22.88,-13.96,.49],[22.34,-13.49,.66],
    [21.58,-11.93,.72],
  ],5,9,14);
  const rank=road([[-7.56,-.42],[-7.16,-2.23],[-5.56,-3.36],[-5.18,-5.4],[-4.31,-12.48],[-4.4,-13.44],
    [-4.75,-12.62],[-5.66,-5.39],[-6.19,-3.71],[-7.86,-2.12],[-8.33,6.48],[-8.41,12.75],
    [-8.36,14.78],[-8.06,15.4]],.115).reverse();
  const cabs=route([...rank,...road([[-7.69,5.1],[-7.83,11.29],[-7.81,13.78],[-7.48,14.39],[-6.65,14.57],
    [-3.73,14.57],[-3.14,14.89],[-2.97,15.51]]),...parkingPath(b),
    ...road([[-6.59,15.84],[-6.99,15.52],[-7.54,15.49]])],82,7);
  const updateCity=fleet(group,0,city,road(Array.from({length:5},(_,i)=>[17.02,-12.19+i*1.24]),.105));
  const updateAirport=fleet(group,1,airport,road(Array.from({length:5},(_,i)=>[18.01,-12.19+i*1.24]),.105));
  const updateCabs=fleet(group,2,cabs,[]);
  function update(time:number,traffic:boolean){
    pedestrians.update(time);
    for(const child of group.children)if(child!==pedestrians.group)child.visible=traffic;
    if(traffic){updateCity(time);updateAirport(time);updateCabs(time);}
  }
  update(0,true);
  return {group,update};
}
