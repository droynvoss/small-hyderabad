import * as T from 'three';
import type { StationBuilder } from './rail-station-models';

type Point=[number,number,number];
type Member=[start:Point,end:Point,width:number,color:string];
const up=new T.Vector3(0,1,0);
const colors={tower:'#c5794d',edge:'#b35439',steel:'#859594',mobile:'#8b4843',slide:'#c4c5b6'};
const material=new T.MeshStandardMaterial({color:'#ffffff',roughness:.72});

function assembly(members:Member[]) {
  const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,members.length);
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

function hoist(parent:T.Group,withBeam=false) {
  const group=new T.Group();
  const cable=new T.Mesh(new T.BoxGeometry(.021,1,.021),new T.MeshStandardMaterial({color:'#545b56'}));
  const hook=new T.Group();
  const members:Member[][]=[
    [[[0,.099,0],[0,.025,0],.052,'#b68649'],[[0,.028,0],[.081,-.011,0],.034,'#b68649']],
    [[[-.36,-.23,0],[.36,-.23,0],.075,'#8c9892'],[[-.25,-.225,0],[0,.008,0],.018,'#77715f'],
      [[.25,-.225,0],[0,.008,0],.018,'#77715f']],
  ];
  hook.add(assembly(withBeam?members.flat():members[0]));
  group.add(cable,hook);
  parent.add(group);
  return (x:number,y:number,length:number)=>{
    group.position.set(x,y,0);
    cable.position.y=-length/2;
    cable.scale.y=length;
    hook.position.y=-length;
  };
}

function towerCrane(b:StationBuilder,group:T.Group) {
  const x=10.55,z=-23.25,ground=b.ground(x,z),height=5.86;
  b.box(x,z,.79,.74,.16,ground,'#a6a395');
  for(const a of [-.133,.133])for(const d of [-.133,.133])
    b.box(x+a,z+d,.042,.042,height,ground+.09,colors.tower);
  for(let y=.18;y<height-.30;y+=.43)for(const side of [-1,1]){
    b.beam([x-.13,ground+y,z+side*.13],[x+.13,ground+y+.37,z+side*.13],.028,colors.edge);
    b.beam([x+side*.13,ground+y,z+.13],[x+side*.13,ground+y+.37,z-.13],.028,colors.tower);
  }
  const pivot=new T.Group();
  pivot.position.set(x,ground+height+.11,z);
  const members:Member[]=[];
  const end=10.68,start=-2.62;
  for(const side of [-1,1]){
    const z=side*.10;
    members.push([[start,0,z],[end,0,z],.068,colors.tower],[[start,.245,z],[end,.245,z],.050,colors.tower]);
    members.push([[start,.01,z],[-.24,.01,z],.126,'#737b75']);
    for(let x=start;x<end-.1;x+=.493){
      members.push([[x,0,z],[x,.245,z],.035,colors.edge]);
      members.push([[x,0,z],[Math.min(x+.493,end),.245,z],.030,colors.tower]);
    }
  }
  members.push([[-.32,.34,0],[-.32,1.04,0],.087,colors.edge], [[-.32,1.02,0],[end,.245,0],.025,colors.steel],
    [[-.32,1.02,0],[start,.245,0],.026,colors.steel],[[.29,-.075,.18],[.29,.21,.18],.215,'#617981']);
  pivot.add(assembly(members));
  group.add(pivot);
  const moveHook=hoist(pivot,true);
  return (t:number)=>{
    pivot.rotation.y=-2.68+.36*Math.sin(t*.105);
    moveHook(6.68+1.28*Math.sin(t*.078+.35),-.042,.99+.42*Math.sin(t*.16+.5));
  };
}

function mobileCrane(b:StationBuilder,group:T.Group) {
  const x=-17.42,z=-14.25,y=b.ground(x,z),boomLength=6.4;
  b.box(x,z,.355,1.03,.116,y+.07,'#5a6663');
  b.box(x,z+.376,.348,.31,.224,y+.148,'#bdb2a0');
  b.glass(x,z+.522,.314,.021,.109,y+.25,'#517079');
  for(const side of [-1,1]){
    for(const along of [-.38,-.15,.13,.36])b.box(x+side*.188,z+along,.078,.15,.139,y+.015,'#393f3d');
    for(const along of [-.31,.28]){
      b.box(x+side*.28,z+along,.262,.065,.043,y+.114,'#8e5350');
      b.box(x+side*.397,z+along,.076,.086,.107,y+.01,'#676b63');
    }
  }
  const pivot=new T.Group(),boom=new T.Group();
  pivot.position.set(x,y+.28,z-.16);
  pivot.add(assembly([[[-.24,0,0],[.34,0,0],.267,colors.mobile]]));
  boom.add(assembly([
    [[0,0,0],[2.4,0,0],.171,colors.mobile],
    [[1.97,0,0],[4.52,0,0],.125,'#a87664'],
    [[4.19,0,0],[boomLength,0,0],.082,colors.slide],
    [[.12,-.12,.035],[1.47,-.055,.035],.075,'#a19282'],
    [[boomLength,0,-.061],[boomLength,0,.061],.064,'#6a6458'],
  ]));
  pivot.add(boom);
  group.add(pivot);
  const moveHook=hoist(pivot);
  return (t:number)=>{
    const elevation=1.06+.09*Math.sin(t*.091+1.3);
    pivot.rotation.y=-.83+.19*Math.sin(t*.106+1.4);
    boom.rotation.z=elevation;
    moveHook(boomLength*Math.cos(elevation),boomLength*Math.sin(elevation),.91+.35*Math.sin(t*.147+2.3));
  };
}

export function createJunctionCraneMotion(builder:StationBuilder) {
  const group=new T.Group();
  group.name='secunderabad-construction-cranes';
  const tower=towerCrane(builder,group),mobile=mobileCrane(builder,group);
  let lastTime=-1;
  const update=(time:number)=>{
    if(time===lastTime)return;
    lastTime=time;
    tower(time);
    mobile(time);
  };
  update(0);
  return {group,update};
}
