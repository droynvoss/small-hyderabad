import * as T from 'three';

import { metroDoorPitch, metroUnit } from './metro-car';

const beamGeometry=new T.BufferGeometry();
beamGeometry.setAttribute('position',new T.Float32BufferAttribute([
  -.016,0,0,.016,0,0,.22,0,2.3,-.016,0,0,.22,0,2.3,-.22,0,2.3,
],3));
beamGeometry.setAttribute('color',new T.Float32BufferAttribute([
  1,.80,.48,.20,1,.80,.48,.20,1,.80,.48,0,1,.80,.48,.20,1,.80,.48,0,1,.80,.48,0,
],4));

// Lens centres in local vehicle coordinates, separate from the coupler,
// roof equipment and collector that define the bounding box.
type Lamp={x:number;y:number;front:number;radius:number};
const commuter:Lamp={x:0,y:.255,front:1.19,radius:.023};
export const metroLightBounds:Lamp={x:.918*metroUnit,y:1.428*metroUnit,front:10.724*metroUnit,radius:.078*metroUnit};

// Place the illuminated panes exactly over the three wide saloon windows.
const metroWindows=new T.BufferGeometry();
const panes:number[]=[];
for(const side of [-1,1])for(const z of [-metroDoorPitch,0,metroDoorPitch]){
  const x=side*1.496;
  panes.push(x,-.38,z-.92,x,.38,z-.92,x,.38,z+.92,x,-.38,z-.92,x,.38,z+.92,x,-.38,z+.92);
}
metroWindows.setAttribute('position',new T.Float32BufferAttribute(panes,3));
metroWindows.scale(metroUnit,metroUnit,metroUnit);

export function trainLightBounds(kind:string):Lamp{
  if(kind==='wap4')return {x:0,y:.235,front:.886,radius:.014};
  if(kind==='lhb-amrit-wap5')return {x:.105,y:.226,front:.853,radius:.008};
  if(kind==='lhb-wdp4d')return {x:.112,y:.258,front:1.01,radius:.01};
  if(kind.startsWith('vande-cab'))return {x:.123,y:.227,front:1.083,radius:.007};
  if(kind.includes('wap')||kind==='wag9')return {x:.108,y:.239,front:kind==='lhb-wap5'?.839:.958,radius:.009};
  return commuter;
}

// Use the passenger glazing pigments of the packed stock. Windows retain
// their actual sill, spacing, bars and occlusion, even on reversed cars.
export function markSaloonGlass(geometry:T.BufferGeometry,kind:string){
  const local=/^(mmts|memu|demu)/.test(kind);
  const pigment=kind.startsWith('vande-')?8:kind.startsWith('icf-')?5:
    /^(lhb|lhb-(economy|shatabdi|duronto|humsafar|general|sleeper|amrit-general|amrit-sleeper))$/.test(kind)?9:
    kind==='lhb-vistadome'?32:0;
  if(!local&&!pigment)return false;
  const p=geometry.getAttribute('position'),c=geometry.getAttribute('color');
  const mask=new Uint8Array(p.count);
  for(let i=0;i<p.count;i++){
    const x=Math.abs(p.getX(i))/(local&&kind!=='mmts'?.65:1),y=p.getY(i),z=Math.abs(p.getZ(i));
    if(local){
      if(x>.281&&x<.294&&y>.267&&y<.41&&z<.83&&Math.abs(c.getX(i)-.1274)<.002)mask[i]=1;
    }else if(x>.152&&y>.19&&y<.32&&z<.9&&Math.round(c.getX(i)*255)===pigment)mask[i]=1;
  }
  geometry.setAttribute('saloonGlass',new T.BufferAttribute(mask,1));
  return true;
}

export function lightSaloon(material:T.Material,night:{value:number}){
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-saloon';
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    shader.uniforms.trainNight=night;
    shader.vertexShader='attribute float saloonGlass; varying float pane;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\npane=saloonGlass;');
    shader.fragmentShader='uniform float trainNight; varying float pane;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>','outgoingLight+=vec3(1.05,.68,.29)*trainNight*smoothstep(.8,1.,pane);\n#include <opaque_fragment>');
  };
}

export class TrainLights {
  readonly group=new T.Group();
  readonly night={value:0};
  private readonly metroCabin=new T.InstancedMesh(metroWindows,new T.MeshBasicMaterial({
    color:'#ffdd9e',side:T.DoubleSide,toneMapped:false,
  }),240);
  private readonly lenses=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({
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
    this.metroCabin.name='Illuminated train windows';
    this.lenses.name='Train headlights';
    this.beams.name='Train headlight pools';
    this.group.add(this.metroCabin,this.lenses,this.beams);
    for(const mesh of [this.metroCabin,this.lenses,this.beams]){
      mesh.count=0;
      mesh.frustumCulled=false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    }
  }

  begin(active:boolean){
    this.group.visible=active;
    this.night.value=active?1:0;
    this.metroCabin.count=this.lenses.count=this.beams.count=0;
  }

  add(body:T.Object3D,front:boolean,elevation:(x:number,z:number)=>number,bounds=commuter,deckLift=0){
    if(!this.group.visible)return;
    const {stamp}=this;
    const addStamp=(mesh:T.InstancedMesh)=>{
      if(mesh.count>=mesh.instanceMatrix.count)return;
      stamp.updateMatrix();
      mesh.setMatrixAt(mesh.count++,this.matrix.multiplyMatrices(body.matrix,stamp.matrix));
    };
    stamp.rotation.set(0,0,0);
    const metro=bounds===metroLightBounds;
    if(metro){
      stamp.position.set(0,2.44*metroUnit,0);
      stamp.scale.setScalar(1);
      addStamp(this.metroCabin);
    }
    if(!front)return;
    stamp.scale.set(bounds.radius,bounds.radius,bounds.radius*.64);
    for(const side of [-1,1]){
      stamp.position.set(side*bounds.x,bounds.y,bounds.front);
      addStamp(this.lenses);
      if(!bounds.x)break;
    }
    for(const sx of bounds.x?[-bounds.x,bounds.x]:[0]){
      this.point.set(sx,bounds.y,bounds.front).applyMatrix4(body.matrix);
      this.direction.set(0,0,1).applyQuaternion(body.quaternion);
      const {x,y,z}=this.point;
      const farY=elevation(x+this.direction.x*2.3,z+this.direction.z*2.3)+deckLift+(metro?.034:.187);
      stamp.position.copy(this.point);
      stamp.rotation.set(0,Math.atan2(this.direction.x,this.direction.z),0);
      stamp.rotateX(-Math.atan2(farY-y,2.3));
      stamp.scale.set(1,1,Math.hypot(2.3,farY-y)/2.3);
      stamp.updateMatrix();
      if(this.beams.count<this.beams.instanceMatrix.count)this.beams.setMatrixAt(this.beams.count++,stamp.matrix);
    }
  }

  end(){
    for(const mesh of [this.metroCabin,this.lenses,this.beams]){
      if(!mesh.count)continue;
      mesh.instanceMatrix.clearUpdateRanges();
      mesh.instanceMatrix.addUpdateRange(0,mesh.count*16);
      mesh.instanceMatrix.needsUpdate=true;
    }
  }
}
