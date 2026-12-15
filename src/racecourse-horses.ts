import * as T from 'three';
import { raceTurf } from './heritage-ground-layout';
import type { CitySite } from './city-site-places';
import type { SiteActivity } from './city-site-models';
import type { SiteArt } from './site-model-kit';

export function createRacecourseHorses(site:CitySite,art:SiteArt,signal?:AbortSignal):SiteActivity|undefined {
  if(site.key!=='heritage-addition:race')return;
  const group=new T.Group();
  group.name='Malakpet racehorses';
  const course=new T.CatmullRomCurve3(raceTurf.map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal');
  course.arcLengthDivisions=512;
  const length=course.getLength(),p=new T.Vector3(),direction=new T.Vector3();
  const horses:{root:T.Group;mixer:T.AnimationMixer;pace:number;lane:number;start:number;duration:number}[]=[];
  const [originX,originZ]=site.center;
  let requested=false;
  async function addHorses() {
    const [{GLTFLoader},{MeshoptDecoder},{clone}]=await Promise.all([
      import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/libs/meshopt_decoder.module.js'),
      import('three/addons/utils/SkeletonUtils.js'),
    ]);
    if(signal?.aborted)return;
    const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const model=await loader.loadAsync(import.meta.env.BASE_URL+'models/malakpet-racehorse.glb');
    const clip=model.animations.find(action=>/gallop/i.test(action.name));
    if(signal?.aborted||!clip)return;
    for(const [i,lane] of [-.50,.18,.54,-.22,.30].entries()){
      const root=new T.Group(),figure=clone(model.scene);
      figure.scale.setScalar(.1);
      root.add(figure);
      const mixer=new T.AnimationMixer(figure);
      mixer.clipAction(clip).play();
      horses.push({root,mixer,pace:1.32+i*.012,lane,start:length*.81-i*.67,duration:clip.duration});
      group.add(root);
    }
  }
  return {group,maxSpan:105,focus:[446,278],radius:44,update(time){
    if(!requested){
      requested=true;
      void addHorses().catch(error=>{if(!signal?.aborted)console.warn('Could not load the racehorse model',error);});
    }
    for(const [i,horse] of horses.entries()){
      const u=((horse.start+time*horse.pace)%length+length)%length/length;
      course.getPointAt(u,p);course.getTangentAt(u,direction);
      const x=p.x+direction.z*horse.lane,z=p.z-direction.x*horse.lane;
      horse.root.position.set(x-originX,art.floor(x,z)+.072,z-originZ);
      horse.root.rotation.y=Math.atan2(direction.x,direction.z);
      horse.mixer.setTime((time*(.94+i*.019)+i*.13)%horse.duration);
    }
  }};
}
