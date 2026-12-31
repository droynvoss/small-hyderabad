import { necklaceWalks } from './necklace-walk-layout';
import { cycleFrame } from './healthway-bike';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { CitySite } from './city-site-places';
import type { TerrainField } from './terrain';
import type { MapPoint } from './transit-data';
import { profiledWaterLift } from './map-geometry';
import { sailingCourses } from './sailing-annexe-layout';
import { sailingCourse, sailingDock } from './durgam-waterfront-paths';
import { cycleDistances, healthwaySectionFor, infrastructureSurvey as survey } from './infrastructure-places';
import { infrastructurePoint, groundCurve, toyRailCurve, depotWashPath, depotWashCenter, depotWashAngle, depotWashLength,
  lakeLevelAt, yachtCourses, marketTruckPath } from './infrastructure-paths';

type Layer='traffic'|'boats'|'trains';
type Tone = 'charcoal'|'metal'|'white'|'blue'|'teal'|'rust'|'lime'|'cream'|'glass'|'lamp'|'water'|'foam';
const paints:Record<Tone,T.MeshStandardMaterial>={
  charcoal:new T.MeshStandardMaterial({color:'#4f5a57',roughness:.86}),
  metal:new T.MeshStandardMaterial({color:'#8e9c98',metalness:.19,roughness:.48}),
  white:new T.MeshStandardMaterial({color:'#e4ded2',roughness:.63}),
  blue:new T.MeshStandardMaterial({color:'#537893',roughness:.69}),
  teal:new T.MeshStandardMaterial({color:'#40908d',roughness:.70}),
  rust:new T.MeshStandardMaterial({color:'#b16f5b',roughness:.71}),
  lime:new T.MeshStandardMaterial({color:'#a8b181',roughness:.70}),
  cream:new T.MeshStandardMaterial({color:'#e8c88e',roughness:.71}),
  glass:new T.MeshStandardMaterial({color:'#3c565c',roughness:.30,metalness:.14}),
  lamp:new T.MeshStandardMaterial({color:'#f1d7a9',emissive:'#edae59',emissiveIntensity:.26}),
  water:new T.MeshStandardMaterial({color:'#78968b',roughness:.60,transparent:true,opacity:.45,depthWrite:false}),
  foam:new T.MeshStandardMaterial({color:'#c6d9cb',transparent:true,opacity:.44,depthWrite:false}),
};
const boxGeometry=new T.BoxGeometry(1,1,1);
const wheelGeometry=new T.CylinderGeometry(.5,.5,1,12).rotateZ(Math.PI/2);
const sphereGeometry=new T.SphereGeometry(1,10,6);
const twoPi=Math.PI*2;
const lamp=paints.lamp;

function piece(root:T.Object3D,tone:Tone,x:number,y:number,z:number,w:number,h:number,d:number,geometry:T.BufferGeometry=boxGeometry) {
  const mesh=new T.Mesh(geometry,paints[tone]);
  mesh.position.set(x,y,z);
  mesh.scale.set(w,h,d);
  root.add(mesh);
  return mesh;
}

function batchPieces(root:T.Object3D) {
  const groups=new Map<T.Material,T.Mesh<T.BufferGeometry,T.Material>[]>();
  for(const child of root.children){
    if(!(child instanceof T.Mesh)||Array.isArray(child.material))continue;
    const parts=groups.get(child.material);
    if(parts)parts.push(child);else groups.set(child.material,[child]);
  }
  for(const [material,parts] of groups){
    if(parts.length<2)continue;
    const geometries=parts.map(mesh=>{
      mesh.updateMatrix();
      return mesh.geometry.clone().applyMatrix4(mesh.matrix);
    });
    const merged=mergeGeometries(geometries);
    geometries.forEach(geometry=>geometry.dispose());
    if(merged){root.remove(...parts);root.add(new T.Mesh(merged,material));}
  }
}

function sail(root:T.Group,tone:Tone,tip:number) {
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute([0,.46,.04, 0,.16,.00, tip,.16,-.028],3));
  geom.computeVertexNormals();
  const material=paints[tone].clone();
  material.side=T.DoubleSide;
  const mesh=new T.Mesh(geom,material);
  root.add(mesh);
}

function routeFollower(curve:T.CatmullRomCurve3,object:T.Object3D) {
  const position=new T.Vector3(),tangent=new T.Vector3();
  return (distance:number,side=0,reverse=false)=>{
    const t=T.MathUtils.clamp(distance,0,1);
    curve.getPointAt(t,position);
    curve.getTangentAt(t,tangent);
    object.position.copy(position);
    object.position.x+=tangent.z*side;
    object.position.z-=tangent.x*side;
    object.rotation.y=Math.atan2(tangent.x,tangent.z)+(reverse?Math.PI:0);
  };
}
const wrap=(phase:number)=>T.MathUtils.euclideanModulo(phase,1);

function sailboats(group:T.Group,courses:MapPoint[][],surface:(x:number,z:number)=>number,dinghies=false) {
  const hulls=courses.flatMap((points,course)=>{
    const curve=groundCurve(points,()=>0,0,true);
    const count=dinghies?4:3;
    return Array.from({length:count},(_,index)=>{
      const hull=new T.Group(),rig=new T.Group();
      const livery:Tone[]=['rust','blue','teal','cream'];
      const color=dinghies?livery[index]:index%2?(course?'teal':'blue'):'rust';
      piece(hull,'white',0,0,0,.102,.057,.242,sphereGeometry);
      piece(hull,color,0,.021,-.035,.104,.029,.257,sphereGeometry);
      piece(hull,'metal',0,.183,.03,.018,.33,.018);
      piece(hull,'charcoal',0,.064,-.043,.027,.054,.041,sphereGeometry);
      piece(hull,'cream',0,.103,-.063,.033,.041,.034,sphereGeometry);
      rig.rotation.y=.68;
      sail(rig,dinghies?color:'white',.186);
      sail(rig,dinghies?'white':color,-.086);
      hull.add(rig);
      for(const side of [-1,1]){
        const wake=piece(hull,'foam',side*.053,-.011,-.40,.024,.012,.44,sphereGeometry);
        wake.rotation.y=side*.14;
      }
      batchPieces(hull);
      group.add(hull);
      return {hull,rig,follow:routeFollower(curve,hull),period:dinghies?242:104+course*11,
        offset:dinghies?wrap(.035+index/count):index*.322+course*.118};
    });
  });
  return (time:number)=>{
    for(const {hull,rig,follow,period,offset} of hulls){
      const t=wrap(time/period+offset);
      follow(t);
      const tilt=Math.sin(t*twoPi*3+.56);
      hull.rotation.z=.151*tilt;
      rig.rotation.y=.62*Math.tanh(tilt*3);
      hull.position.y=surface(hull.position.x,hull.position.z)+.031+Math.sin(time*1.7+offset*34)*.013;
    }
  };
}

const regattaSail=new T.MeshStandardMaterial({color:'#eee9dd',roughness:.88,side:T.DoubleSide});
const regattaCloth=new T.BufferGeometry();
regattaCloth.setAttribute('position',new T.Float32BufferAttribute([
  0,.51,.065, -.025,.326,.012, .051,.244,.058,
  0,.51,.065, .051,.244,.058, .133,.171,-.093,
  -.025,.326,.012, -.023,.132,.012, .051,.244,.058,
  -.023,.132,.012, .047,.130,.029, .051,.244,.058,
  .051,.244,.058, .047,.130,.029, .133,.171,-.093,
  .047,.130,.029, .161,.131,-.14, .133,.171,-.093,
],3));
regattaCloth.computeVertexNormals();

function sailingRegatta(group:T.Group,water:number){
  type BoatPart={pose:T.Matrix4;local:T.Matrix4};
  const batches:{sample:T.Mesh<T.BufferGeometry,T.Material>;parts:BoatPart[]}[]=[];
  const area=new T.Box3();
  const boats=sailingCourses.flatMap((points,course)=>{
    const curve=groundCurve(points,()=>0,0,true),count=course===0?4:3;
    for(const point of curve.getPoints(48))area.expandByPoint(point);
    const period=curve.getLength()/(course===0?.27:.305);
    return Array.from({length:count},(_,i)=>{
      const hull=new T.Group(),rig=new T.Group();
      const type=i%3,short=type===0,width=short?.104:.098,length=short?.164:type===1?.235:.255;
      const color:Tone=(['blue','rust','teal','cream'] as const)[(i+course)%4];
      piece(hull,color,0,.009,0,width,.026,length,sphereGeometry);
      piece(hull,'white',0,.041,0,width*.965,.031,length*.965,sphereGeometry);
      piece(hull,'charcoal',0,.063,-.033,width*.68,.006,length*.40,sphereGeometry);
      piece(hull,'metal',0,.200,.067,.007,.29,.007);
      for(const crewZ of type===2?[-.062,-.124]:[-.077]){
        piece(hull,color,.033,.088,crewZ,.025,.036,.024,sphereGeometry);
        piece(hull,'cream',.037,.124,crewZ,.014,.017,.014,sphereGeometry);
      }
      const mainsail=new T.Mesh(regattaCloth,regattaSail);
      mainsail.name='sailing-dinghy-sail';
      mainsail.scale.set(short?.99:1.06,short?.71:.96,1);
      mainsail.position.y=short?.029:-.014;
      rig.add(mainsail);
      if(type===2){
        const jib=new T.Mesh(regattaCloth,regattaSail);
        jib.rotation.y=Math.PI*.88;
        jib.scale.set(.58,.59,.46);
        jib.position.set(0,.019,.162);
        rig.add(jib);
      }
      for(const side of [-1,1]){
        const wake=piece(hull,'water',side*.039,-.015,-length-.066,.011,.007,.126,sphereGeometry);
        wake.rotation.y=side*.17;
      }
      // Share draws across the fleet while retaining each hull and sail's motion.
      for(const [carrier,pose] of [[hull,hull.matrix],[rig,rig.matrixWorld]] as const){
        for(const child of carrier.children){
          if(!(child instanceof T.Mesh)||Array.isArray(child.material))continue;
          child.updateMatrix();
          const part={pose,local:child.matrix};
          const batch=batches.find(({sample})=>sample.geometry===child.geometry&&sample.material===child.material);
          if(batch)batch.parts.push(part);
          else batches.push({sample:child,parts:[part]});
        }
        carrier.clear();
      }
      return {hull,rig,follow:routeFollower(curve,hull),period,phase:(i+.17)/count+course*.048};
    });
  });
  const bounds=area.expandByScalar(1).getBoundingSphere(new T.Sphere());
  bounds.center.y=water;
  const instances=batches.map(({sample,parts})=>{
    const mesh=new T.InstancedMesh(sample.geometry,sample.material,parts.length);
    mesh.name=sample.name;
    mesh.boundingSphere=bounds;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(mesh);
    return {mesh,parts};
  });
  const matrix=new T.Matrix4();
  const update=(time:number,night:boolean)=>{
    group.visible=!night;
    if(night)return;
    for(const {hull,rig,follow,period,phase} of boats){
      follow(wrap(time/period+phase));
      const trim=Math.tanh(Math.sin(hull.rotation.y-.89)*2.2);
      hull.rotation.z=.13*trim+.037*Math.sin(time*1.19+phase*18);
      rig.rotation.y=.40*trim;
      hull.position.y=water+.028+.008*Math.sin(time*1.39+phase*27);
      hull.updateMatrix();
      rig.updateMatrix();
      rig.matrixWorld.multiplyMatrices(hull.matrix,rig.matrix);
    }
    for(const {mesh,parts} of instances){
      for(const [index,{pose,local}] of parts.entries())mesh.setMatrixAt(index,matrix.multiplyMatrices(pose,local));
      mesh.instanceMatrix.needsUpdate=true;
    }
  };
  update(0,false);
  return update;
}

function miniatureTrain(group:T.Group,terrain:TerrainField) {
  const curve=toyRailCurve((x,z)=>terrain.sampleSurface(x,z)), length=curve.getLength();
  const cars=Array.from({length:4},(_,i)=>{
    const car=new T.Group(),tone:Tone=i===0?'rust':i===1?'teal':i===2?'blue':'lime';
    piece(car,'charcoal',0,.071,0,.206,.066,.60);
    piece(car,tone,0,.129,0,.222,.088,.571);
    piece(car,i===0?'cream':tone,0,.294,-(i===0?.16:0),.255,.041,i===0?.29:.616);
    for(const side of [-1,1])for(const z of [-.216,.215]){
      piece(car,tone,side*.095,.217,z,.027,.175,.031);
      piece(car,'charcoal',side*.115,.058,z,.037,.126,.126,wheelGeometry);
      piece(car,'cream',side*.134,.058,z,.010,.059,.059,wheelGeometry);
    }
    if(i===0){
      piece(car,'rust',0,.167,.092,.165,.158,.334,sphereGeometry);
      piece(car,'charcoal',0,.253,.211,.068,.097,.063);
      piece(car,'cream',0,.307,.211,.091,.021,.081);
      piece(car,'lamp',0,.186,.282,.067,.066,.025);
    }else for(const z of [-.165,0,.165])piece(car,'cream',0,.169,z,.175,.032,.065);
    batchPieces(car);
    group.add(car);
    return routeFollower(curve,car);
  });
  return (time:number)=>{
    const distance=wrap(.012+Math.max(0,time-1.9)*.55/length);
    cars.forEach((follow,i)=>follow(wrap(distance-i*.67/length)));
  };
}

function washTrain(group:T.Group,terrain:TerrainField) {
  const floor=(x:number,z:number)=>terrain.sampleSurface(x,z);
  const curve=groundCurve(depotWashPath,floor,.145),l=curve.getLength();
  const cars=Array.from({length:3},(_,i)=>{
    const car=new T.Group();
    piece(car,'metal',0,.165,0,.303,.265,1.93);
    piece(car,'white',0,.302,0,.297,.058,1.89);
    piece(car,'teal',0,.126,0,.315,.055,1.92);
    for(const side of [-1,1]){
      for(const z of [-.75,-.38,0,.38,.75]){
        piece(car,'glass',side*.154,.231,z,.010,.103,.218);
        if(z!==0)piece(car,'metal',side*.158,.173,z+.131,.014,.195,.036);
      }
      for(const z of [-.66,.65])piece(car,'charcoal',side*.112,.039,z,.075,.070,.33);
    }
    if(i!==1){
      const front=i===0?1:-1;
      piece(car,'teal',0,.184,.923*front,.286,.260,.16,sphereGeometry);
      piece(car,'glass',0,.245,1.056*front,.224,.077,.023);
      piece(car,'lamp',-.092,.144,1.062*front,.042,.036,.022);
      piece(car,'lamp',.092,.144,1.062*front,.042,.036,.022);
    }
    batchPieces(car);
    group.add(car);
    return routeFollower(curve,car);
  });
  const water=new T.Group();
  water.position.set(depotWashCenter[0],floor(...depotWashCenter)+.19,depotWashCenter[1]);
  water.rotation.y=-depotWashAngle;
  const mist=Array.from({length:18},(_,i)=>{
    const x=(i%6-2.5)*depotWashLength*.132,side=i<9?-1:1;
    return {mesh:piece(water,'foam',x,.16,side*.28,.021,.021,.059,sphereGeometry),x,side};
  });
  group.add(water);
  return (time:number)=>{
    const phase=(1-Math.cos(time*.126))/2;
    const head=5.6+(l-6.65)*phase;
    cars.forEach((follow,i)=>follow((head-i*2.01)/l));
    water.visible=head>l*.39&&head-5.05<l*.61;
    if(water.visible)mist.forEach(({mesh,x,side},i)=>{
      const t=wrap(time*2.01+i*.139);
      mesh.position.set(x+Math.sin(t*Math.PI)*.064,.10+t*.31,side*(.29-t*.17));
      mesh.scale.setScalar(.013+.028*Math.sin(t*Math.PI));
    });
  };
}

// One shared cyclist mesh. The six pedal poses are baked into the GLB so
// individual riders need neither a skeleton nor an animation mixer.
let riderTemplate:Promise<T.Mesh>|undefined;
function riderModel(){
  return riderTemplate??=import('./painted-asset').then(({downloadMesh})=>downloadMesh('cyclist')).then(({scene})=>{
    const model=scene.getObjectByName('Cyclist');
    if(!(model instanceof T.Mesh)||model.morphTargetInfluences?.length!==5)throw Error('Missing cyclist pedal poses');
    return model;
  }).catch(error=>{riderTemplate=undefined;throw error;});
}
const framePaint=new T.MeshStandardMaterial({vertexColors:true,roughness:.64});
export function bicycle(group:T.Group,tone:'teal'|'rust') {
  const bike=new T.Group();
  bike.scale.setScalar(.15);
  bike.add(new T.Mesh(cycleFrame(tone),framePaint));
  const crank=piece(bike,'metal',0,.28,0,.018,.301,.024);
  bike.visible=false;
  group.add(bike);
  let weights:number[]|undefined;
  void riderModel().then(model=>{
    const rider=model.clone();
    weights=rider.morphTargetInfluences;
    bike.add(rider);
  }).catch(()=>{ /* A failed asset must not leave a riderless bicycle. */ });
  return {bike,pedal(angle:number){
    bike.visible=!!weights;
    if(!weights)return;
    crank.rotation.x=angle;
    const phase=wrap(angle/twoPi)*6;
    for(let j=0;j<5;j++)weights[j]=Math.max(0,1-Math.abs(phase-j-1));
  }};
}

function cyclists(group:T.Group,terrain:TerrainField,site:CitySite) {
  const section=healthwaySectionFor(site),curve=groundCurve(section,(x,z)=>terrain.sampleSurface(x,z),.085);
  const {start,length}=cycleDistances.get(section)!;
  const spacing=28;
  const riders=Array.from({length:2*Math.ceil(length/spacing)},(_,i)=>{
    const {bike,pedal}=bicycle(group,i%2===0?'teal':'rust');
    return {bike,pedal,follow:routeFollower(curve,bike)};
  });
  return (time:number)=>{
    riders.forEach(({bike,pedal,follow},i)=>{
      const reverse=i%2===1;
      const distance=wrap(((reverse?14-time*.92:time*.8)-start)/spacing)*spacing+Math.floor(i/2)*spacing;
      bike.visible=distance<length;
      if(bike.visible){
        follow(distance/length,reverse?-.116:.116,reverse);
        pedal(time*6+(reverse?1:0));
      }
    });
  };
}

// Short pairs on the broader stretches, with separate lines of travel.
// Ease riders out at the ends before recycling them behind the next group.
function shoreCyclists(group:T.Group,terrain:TerrainField,site:CitySite){
  const {east,bridge,west,ghat}=necklaceWalks;
  const routes=site.key==='infra:necklace-road-north'?[east.slice(0,10),bridge.slice(5,13)]:
    site.key==='infra:necklace-road-west'?[west.slice(1,16)]:[ghat.slice(3)];
  const riders=routes.flatMap(path=>{
    // Subdivide before smoothing so the spline cannot cut across the bank.
    const points:MapPoint[]=[path[0]];
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z,n=Math.ceil(Math.hypot(dx,dz)/.56);
      for(let j=1;j<=n;j++)points.push([x+dx*j/n,z+dz*j/n]);
    }
    const curve=groundCurve(points,(x,z)=>terrain.sampleSurface(x,z),.103);
    const length=curve.getLength();
    return Array.from({length:length>50?4:3},(_,i)=>{
      const reverse=i%2===1;
      const {bike,pedal}=bicycle(group,reverse?'teal':'rust');
      const follow=routeFollower(curve,bike);
      return (time:number)=>{
        const t=wrap(.17+i*.263+time*(reverse?.51:.59)/length);
        follow(reverse?1-t:t,reverse?-.081:.081,reverse);
        bike.scale.setScalar(.15*Math.min(1,Math.min(t,1-t)*length/.7));
        pedal(time*(reverse?6.4:7.3)+i);
      };
    });
  });
  return (time:number)=>{for(const update of riders)update(time);};
}

function turbine(group:T.Group,terrain:TerrainField) {
  const [x,z]=survey.centers.wind,angle=.42;
  const post=[x+Math.cos(angle)*.68,z+Math.sin(angle)*.68] as MapPoint;
  const spin=new T.Group();
  spin.position.set(...([post[0],terrain.sampleSurface(x,z)+1.07,post[1]] as [number,number,number]));
  group.add(spin);
  piece(spin,'metal',0,.25,0,.037,.53,.037);
  for(let arm=0;arm<3;arm++){
    const blade=new T.Group();
    blade.rotation.y=arm*twoPi/3;
    for(const y of [.064,.461])piece(blade,'metal',0,y,.116,.024,.019,.239);
    for(let i=0;i<7;i++){
      const offset=i-.3;
      const mesh=piece(blade,'white',Math.sin(offset*.19)*.074,.058+i*.065,.233,.055,.075,.032);
      mesh.rotation.y=-i*.17;
      mesh.rotation.z=-.19;
    }
    batchPieces(blade);
    spin.add(blade);
  }
  return (time:number)=>{spin.rotation.y=time*3.1;};
}

function truck(group:T.Group,tone:Tone) {
  const vehicle=new T.Group();
  piece(vehicle,'metal',0,.085,0,.234,.079,.658);
  piece(vehicle,tone,0,.184,.219,.258,.205,.245);
  piece(vehicle,'glass',0,.228,.345,.223,.086,.018);
  piece(vehicle,'cream',0,.160,-.13,.260,.118,.427);
  for(const side of [-1,1]){
    for(const z of [-.231,.216]){
      piece(vehicle,'charcoal',side*.114,.063,z,.055,.123,.123,wheelGeometry);
      piece(vehicle,'metal',side*.145,.063,z,.012,.057,.057,wheelGeometry);
    }
    piece(vehicle,'lamp',side*.091,.142,.354,.045,.042,.025);
    for(let i=0;i<5;i++)piece(vehicle,'rust',side*.130,.212,-.302+i*.078,.019,.069,.020);
  }
  batchPieces(vehicle);
  group.add(vehicle);
  return vehicle;
}

function marketTrucks(group:T.Group,terrain:TerrainField) {
  const curve=groundCurve(marketTruckPath,(x,z)=>terrain.sampleSurface(x,z),.061,true);
  const trucks=[routeFollower(curve,truck(group,'teal')),routeFollower(curve,truck(group,'white'))];
  return (time:number)=>trucks.forEach((follow,i)=>follow(wrap(time/(128+i*17)+i*.47+.13),.14));
}

function ripple(group:T.Group,terrain:TerrainField,points:MapPoint[],width:number,lift:number,drift=.68) {
  const ripples=points.flatMap(([x,z],i)=>Array.from({length:3},(_,j)=>{
    const y=terrain.sampleSurface(x,z)+lift;
    return {x,z,i,j,mesh:piece(group,'water',x,y,z,width,.012,.037,sphereGeometry)};
  }));
  return (time:number)=>{
    for(const {x,z,i,j,mesh} of ripples){
      const t=wrap(time*.14+j/3+i*.061);
      mesh.position.x=x+(t-.5)*.26;
      mesh.position.z=z+(t-.5)*drift;
      mesh.scale.x=width*(.25+.72*Math.sin(t*Math.PI));
    }
  };
}

export function createInfrastructureActivity(site:CitySite,terrain:TerrainField) {
  const group=new T.Group();
  group.name='infrastructure-activity';
  let update:(time:number,night:boolean)=>void, layer:Layer|undefined;
  switch(site.key){
    case 'infra:wind': update=turbine(group,terrain);break;
    case 'infra:ntr': update=miniatureTrain(group,terrain);layer='trains';break;
    case 'infra:depot': update=washTrain(group,terrain);layer='trains';break;
    case 'infra:yacht': {
      const water=terrain.sample(...lakeLevelAt())+.12;
      update=sailboats(group,yachtCourses,()=>water);layer='boats';break;
    }
    case 'infra:sailing-annexe': {
      const water=terrain.sample(...lakeLevelAt())+.12;
      update=sailingRegatta(group,water);layer='boats';break;
    }
    case 'durgam-waterfront': {
      const water=(x:number,z:number)=>terrain.sampleSurface(x,z)+profiledWaterLift;
      const underway=new T.Group();
      group.add(underway);
      const sail=sailboats(underway,[sailingCourse],water,true);
      const [[x,z],[a,b]]=sailingDock.ends;
      for(const [along,color] of [[.29,'blue'],[.69,'rust']] as const){
        const moored=new T.Group(),mx=x+(a-x)*along-.47,mz=z+(b-z)*along-.16;
        moored.position.set(mx,water(mx,mz)+.029,mz);
        moored.rotation.y=Math.atan2(a-x,b-z);
        piece(moored,'white',0,0,0,.095,.053,.228,sphereGeometry);
        piece(moored,color,0,.025,0,.097,.021,.225,sphereGeometry);
        piece(moored,'metal',0,.165,.026,.012,.30,.012);
        piece(moored,'cream',0,.117,-.042,.037,.033,.16);
        group.add(moored);
      }
      update=(time,night)=>{
        underway.visible=!night;
        if(!night)sail(time);
      };
      layer='boats';break;
    }
    case 'infra:market': update=marketTrucks(group,terrain);layer='traffic';break;
    case 'infra:necklace-road-west':
    case 'infra:necklace-road-north':
    case 'infra:necklace-road-south':update=shoreCyclists(group,terrain,site);layer='traffic';break;
    case 'infra:cycle': update=cyclists(group,terrain,site);layer='traffic';break;
    case 'infra:amber': update=ripple(group,terrain,[
      infrastructurePoint(78.53191,17.38091),infrastructurePoint(78.53204,17.38076),
    ],.87,.128);break;
    case 'infra:step': {
      const [x,z]=survey.centers.step;
      update=ripple(group,terrain,[[x+.64,z+.04]],.29,-1.35,.38);
      break;
    }
    default:return;
  }
  return {group,update(time:number,night:boolean,layers:Record<string,boolean>,sunUp:boolean){
    group.visible=!layer||(layers[layer]&&(layer!=='boats'||sunUp));
    if(!group.visible)return;
    lamp.emissiveIntensity=night?1.16:.26;
    update(time,night);
  }};
}
export type InfrastructureActivity=NonNullable<ReturnType<typeof createInfrastructureActivity>>&{radius?:number};

