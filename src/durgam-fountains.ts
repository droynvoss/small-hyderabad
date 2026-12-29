import * as T from 'three';
import type {TerrainField} from './terrain';
import {profiledWaterLift} from './map-geometry';
import {createInfrastructureActivity} from './infrastructure-activity';
import type {CitySite} from './city-site-places';
import {fountainDecks} from './durgam-waterfront-paths';

// Soft-edged mist and light reflected in the lake use the same falloff.
// Bake it once for both arrays instead of introducing dozens of lights.
function glowTexture(){
  const data=new Uint8Array(32*32*4).fill(255);
  for(let i=0;i<32*32;i++){
    const x=(i%32-15.5)/16,y=(Math.floor(i/32)-15.5)/16;
    data[i*4+3]=Math.round(255*Math.max(0,1-x*x-y*y)**3);
  }
  const texture=new T.DataTexture(data,32,32);
  texture.magFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}

export function createDurgamActivity(site:CitySite,terrain:TerrainField){
  const boats=createInfrastructureActivity(site,terrain)!;
  const group=new T.Group(),glow=glowTexture();
  group.add(boats.group);
  const palette=['#c064e2','#944acd','#448adb','#ff9633','#e13785'].map(hex=>new T.Color(hex));
  const day=new T.Color('#d5f4f4'),color=new T.Color(),pose=new T.Object3D();
  const arrays=fountainDecks.map(({x,z,turn},index)=>{
    const frame=new T.Group();
    frame.position.set(x,0,z);frame.rotation.y=turn;
    group.add(frame);
    const samples=Array.from({length:41},(_,i)=>{
      const u=(i-20)*.134;
      const v=.32*Math.sin(i*Math.PI/20);
      const y=terrain.sampleSurface(x+u*Math.cos(turn)+v*Math.sin(turn),z-u*Math.sin(turn)+v*Math.cos(turn))+profiledWaterLift+.044;
      return {u,v,y,i};
    });
    const bounds=new T.Sphere(new T.Vector3(0,samples[20].y,0),5);
    function batch(geometry:T.BufferGeometry,count:number,opacity:number,soft=false){
      const material=new T.MeshBasicMaterial({transparent:true,opacity,depthWrite:false,
        map:soft?glow:null,blending:soft?T.AdditiveBlending:T.NormalBlending,side:T.DoubleSide,forceSinglePass:true});
      const mesh=new T.InstancedMesh(geometry,material,count);
      mesh.boundingSphere=bounds;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      frame.add(mesh);
      return mesh;
    }
    const jets=batch(new T.CylinderGeometry(.74,1,1,6).translate(0,.5,0),41,.46);
    const haze=batch(new T.PlaneGeometry(),82,.33,true);
    if(index===0)haze.material.addEventListener('dispose',()=>glow.dispose());
    const reflection=batch(new T.PlaneGeometry().rotateX(-Math.PI/2),41,.45,true);
    const lamps=batch(new T.SphereGeometry(1,6,4),82,.98);
    const meshes=[jets,haze,reflection,lamps];
    function put(mesh:T.InstancedMesh,i:number,u:number,y:number,v:number,w:number,h:number,d:number){
      pose.position.set(u,y,v);pose.scale.set(w,h,d);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
      mesh.setColorAt(i,color);
    }
    return (time:number,night:boolean)=>{
      lamps.visible=reflection.visible=night;
      haze.material.opacity=night?.33:.13;
      const hue=time*.105%palette.length,k=Math.floor(hue);
      if(night)color.copy(palette[k]).lerp(palette[(k+1)%palette.length],hue-k);
      else color.copy(day);
      for(const {u,v,y,i} of samples){
        const phase=time*1.78;
        const wave=.5+.5*Math.sin(phase*1.54-3.75*Math.abs(u));
        const crest=.5+.5*Math.sin(phase+u*4.8);
        const h=(night?1:.38)*(.19+wave*.91+crest**2*(i%4===0?1.53:.78));
        pose.rotation.y=0;
        put(jets,i,u,y,v,.029,h,.029);
        if(night){
          put(reflection,i,u,y-.014,v,.44,1.47+h*.86,1);
          for(let j=0;j<2;j++)put(lamps,i*2+j,u,y+.025,j===0?-.40:.40,.036,.036,.036);
        }
        for(let j=0;j<2;j++){
          pose.rotation.y=j*Math.PI/2;
          put(haze,2*i+j,u,y+h*.51,v,.32+.15*wave,h*1.72,1);
        }
      }
      for(const mesh of meshes)if(mesh.visible){
        mesh.instanceMatrix.needsUpdate=true;
        mesh.instanceColor!.needsUpdate=true;
      }
    };
  });
  return {group,radius:site.radius,update(time:number,night:boolean,layers:Record<string,boolean>,sunUp:boolean){
    group.visible=true;
    boats.update(time,night,layers,sunUp);
    for(const run of arrays)run(time,night);
  }};
}
