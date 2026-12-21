import * as T from 'three';

import { metroDoorPitch, metroUnit } from './metro-car';

const lampSize=.037;
const windowGeometry=new T.BufferGeometry();
const windows:number[]=[];
for(const side of [-1,1])for(let bay=0;bay<10;bay++){
  const x=side*.504,z=(bay-4.5)*.086,h=.023,w=.027;
  windows.push(x,-h,z-w,x,h,z-w,x,h,z+w,x,-h,z-w,x,h,z+w,x,-h,z+w);
}
windowGeometry.setAttribute('position',new T.Float32BufferAttribute(windows,3));

const beamGeometry=new T.BufferGeometry();
beamGeometry.setAttribute('position',new T.Float32BufferAttribute([
  -.095,0,0,.095,0,0,.22,0,2.3,-.095,0,0,.22,0,2.3,-.22,0,2.3,
],3));
beamGeometry.setAttribute('color',new T.Float32BufferAttribute([
  1,.80,.48,.20,1,.80,.48,.20,1,.80,.48,0,1,.80,.48,.20,1,.80,.48,0,1,.80,.48,0,
],4));

type Bounds={width:number;height:number;length:number;front:number;floor:number};
const commuter:Bounds={width:.582,height:.50,length:2.22,front:1.168,floor:0};
export const metroLightBounds:Bounds={width:2.96*metroUnit,height:3.8*metroUnit,length:21*metroUnit,front:10.76*metroUnit,floor:0};

// Place the illuminated panes exactly over the three wide saloon windows.
const metroWindows=new T.BufferGeometry();
const panes:number[]=[];
for(const side of [-1,1])for(const z of [-metroDoorPitch,0,metroDoorPitch]){
  const x=side*1.496;
  panes.push(x,-.38,z-.92,x,.38,z-.92,x,.38,z+.92,x,-.38,z-.92,x,.38,z+.92,x,-.38,z+.92);
}
metroWindows.setAttribute('position',new T.Float32BufferAttribute(panes,3));
metroWindows.scale(metroUnit,metroUnit,metroUnit);

export function trainLightBounds(geometry:T.BufferGeometry):Bounds {
  geometry.computeBoundingBox();
  const {min,max}=geometry.boundingBox!;
  return {width:max.x-min.x,height:max.y-min.y,length:max.z-min.z,front:max.z,floor:min.y};
}

export class TrainLights {
  readonly group=new T.Group();
  private readonly cabin=new T.InstancedMesh(windowGeometry,new T.MeshBasicMaterial({
    color:'#ffdd9e',side:T.DoubleSide,toneMapped:false,
  }),440);
  private readonly metroCabin=new T.InstancedMesh(metroWindows,this.cabin.material,240);
  private readonly lenses=new T.InstancedMesh(new T.SphereGeometry(lampSize,7,5),new T.MeshBasicMaterial({
    color:'#fff1c9',toneMapped:false,
  }),100);
  private readonly beams=new T.InstancedMesh(beamGeometry,new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,
    polygonOffset:true,polygonOffsetFactor:-1,
  }),100);
  private readonly stamp=new T.Object3D();
  private readonly matrix=new T.Matrix4();
  private readonly point=new T.Vector3();
  private readonly direction=new T.Vector3();

  constructor(){
    this.group.name='Train night lighting';
    this.cabin.name='Illuminated train windows';
    this.lenses.name='Train headlights';
    this.beams.name='Train headlight pools';
    this.group.add(this.cabin,this.metroCabin,this.lenses,this.beams);
    for(const mesh of [this.cabin,this.metroCabin,this.lenses,this.beams]){
      mesh.count=0;
      mesh.frustumCulled=false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    }
  }

  begin(active:boolean){
    this.group.visible=active;
    this.cabin.count=this.metroCabin.count=this.lenses.count=this.beams.count=0;
  }

  add(body:T.Object3D,front:boolean,elevation:(x:number,z:number)=>number,bounds=commuter,express=false,deckLift=0){
    if(!this.group.visible)return;
    const {stamp}=this;
    const windowY=bounds.floor+bounds.height*(express?.64:.68);
    const addStamp=(mesh:T.InstancedMesh)=>{
      if(mesh.count>=mesh.instanceMatrix.count)return;
      stamp.updateMatrix();
      mesh.setMatrixAt(mesh.count++,this.matrix.multiplyMatrices(body.matrix,stamp.matrix));
    };
    stamp.rotation.set(0,0,0);
    const metro=bounds===metroLightBounds;
    stamp.position.set(0,metro?2.44*metroUnit:windowY,0);
    if(metro)stamp.scale.setScalar(1);
    else stamp.scale.set(bounds.width,express?.82:1,bounds.length);
    addStamp(metro?this.metroCabin:this.cabin);

    if(!front)return;
    const noseY=metro?1.428*metroUnit:bounds.floor+bounds.height*(express?.55:.58);
    if(metro)stamp.scale.set(.39,.36,.24);
    else stamp.scale.set(.76,.66,.28);
    for(const side of [-1,1]){
      stamp.position.set(side*(metro?.918*metroUnit:bounds.width*.24),noseY,bounds.front+(metro?0:.01));
      addStamp(this.lenses);
    }
    this.point.set(0,0,bounds.front).applyMatrix4(body.matrix);
    this.direction.set(0,0,1).applyQuaternion(body.quaternion);
    const x=this.point.x,z=this.point.z,farX=x+this.direction.x*2.3,farZ=z+this.direction.z*2.3;
    const ground=elevation(x,z),farGround=elevation(farX,farZ);
    stamp.position.set(x,ground+deckLift+(metro?.034:.187),z);
    stamp.rotation.set(0,Math.atan2(this.direction.x,this.direction.z),0);
    stamp.rotateX(-Math.atan2(farGround-ground,2.3));
    stamp.scale.set(1,1,1);
    stamp.updateMatrix();
    if(this.beams.count<this.beams.instanceMatrix.count)this.beams.setMatrixAt(this.beams.count++,stamp.matrix);
  }

  end(){
    for(const mesh of [this.cabin,this.metroCabin,this.lenses,this.beams]){
      if(!mesh.count)continue;
      mesh.instanceMatrix.clearUpdateRanges();
      mesh.instanceMatrix.addUpdateRange(0,mesh.count*16);
      mesh.instanceMatrix.needsUpdate=true;
    }
  }
}
