import * as T from 'three';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';

type Point=[number,number,number];
export type Member=[start:Point,end:Point,width:number,color:string];
const up=new T.Vector3(0,1,0);
const material=new T.MeshStandardMaterial({color:'#ffffff',roughness:.72});

export function assembly(members:Member[],coverage?:SiteCoverage) {
  const paint=coverage?material.clone():material;
  if(coverage)applySiteCoverage(paint,coverage,true);
  const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),paint,members.length);
  const matrix=new T.Matrix4(),a=new T.Vector3(),b=new T.Vector3();
  const delta=new T.Vector3(),quaternion=new T.Quaternion(),scale=new T.Vector3(),tint=new T.Color();
  for(const [i,[start,end,width,color]] of members.entries()){
    a.fromArray(start);b.fromArray(end);delta.subVectors(b,a);
    const length=delta.length();
    quaternion.setFromUnitVectors(up,delta.divideScalar(length));
    scale.set(width,length,width);
    mesh.setMatrixAt(i,matrix.compose(a.lerp(b,.5),quaternion,scale));
    mesh.setColorAt(i,tint.set(color));
  }
  return mesh;
}

export function hoist(parent:T.Group,withBeam=false,coverage?:SiteCoverage) {
  const group=new T.Group();
  group.name='crane-trolley';
  const cable=new T.Mesh(new T.BoxGeometry(.021,1,.021),new T.MeshStandardMaterial({color:'#545b56'}));
  if(coverage)applySiteCoverage(cable.material,coverage,true);
  const hook=new T.Group();
  hook.name='crane-hook';
  const members:Member[][]=[
    [[[0,.099,0],[0,.025,0],.065,'#e29c37'],[[0,.061,0],[0,.042,0],.071,'#424b50'],
      [[0,.028,0],[.05,-.011,0],.028,'#696158'],[[.05,-.011,0],[.079,.025,0],.028,'#696158']],
    [[[-.36,-.23,0],[.36,-.23,0],.075,'#8c9892'],[[-.25,-.225,0],[0,.008,0],.018,'#77715f'],
      [[.25,-.225,0],[0,.008,0],.018,'#77715f']],
  ];
  hook.add(assembly(withBeam?members.flat():members[0],coverage));
  group.add(cable,hook);
  parent.add(group);
  return (x:number,y:number,length:number)=>{
    group.position.set(x,y,0);
    cable.position.y=-length/2;
    cable.scale.y=length;
    hook.position.y=-length;
  };
}

// A single unlit draw for all the red markers and the down-facing work lamps.
export function warningLights(parent:T.Group,points:Point[],coverage?:SiteCoverage) {
  const material=new T.MeshBasicMaterial();
  if(coverage)applySiteCoverage(material,coverage,true);
  const lenses=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,points.length+2);
  lenses.name='crane-lights';
  const matrix=new T.Matrix4(),red=new T.Color('#ff3621'),white=new T.Color('#fff3cc');
  points.forEach(([x,y,z],i)=>{
    lenses.setMatrixAt(i,matrix.makeScale(.103,.094,.103).setPosition(x,y,z));
    lenses.setColorAt(i,red);
  });
  for(let i=0;i<2;i++){
    lenses.setMatrixAt(points.length+i,matrix.makeScale(.12,.045,.067).setPosition(.12,-.073,i?.092:-.092));
    lenses.setColorAt(points.length+i,white);
  }
  lenses.visible=false;
  parent.add(lenses);
  return lenses;
}
