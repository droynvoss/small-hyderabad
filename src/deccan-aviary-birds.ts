import * as T from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { MapPoint } from './transit-data';
import { aviaryPerches, kothwal } from './lakes-parks';

const flightCenter=kothwal(743,375);
const flights=[
  {radius:[4.33,5.38],phase:.35,period:19,altitude:1.34},
  {radius:[3.10,4.1],phase:2.15,period:23,altitude:1.72},
  {radius:[2.33,3.62],phase:4.33,period:16,altitude:1.00},
];

type Bird={group:T.Group;mixer:T.AnimationMixer};
type Flock={group:T.Group;birds:Bird[]};
type AviaryState={flock?:Flock;retryAt:number};
const states=new WeakMap<T.Group,AviaryState>();

function makeFlock(asset:GLTF,site:T.Group,coverage:SiteCoverage,elevation:(x:number,z:number)=>number):Flock {
  const group=new T.Group();
  group.name='deccan-aviary-birds';
  const fly=asset.animations.find(animation=>animation.name==='fly')!;
  const idle=asset.animations.find(animation=>animation.name==='idle')!;
  const source=asset.scene.getObjectByProperty('isSkinnedMesh',true) as T.SkinnedMesh;
  const blue=source.geometry.clone();
  const plumage=blue.getAttribute('color');
  const feather=new T.Color('#427fab');
  for(let i=0;i<plumage.count;i++){
    if(plumage.getX(i)>.78&&plumage.getY(i)<.12)plumage.setXYZ(i,feather.r,feather.g,feather.b);
  }
  for(const material of Array.isArray(source.material)?source.material:[source.material])applySiteCoverage(material,coverage,true);

  const local=(target:T.Group,[x,z]:MapPoint,y:number)=>target.position.set(x-site.position.x,y,z-site.position.z);
  const birds=Array.from({length:aviaryPerches.length+flights.length},(_,i)=>{
    const rig=clone(asset.scene);
    const mesh=rig.getObjectByProperty('isSkinnedMesh',true) as T.SkinnedMesh;
    if(i%2)mesh.geometry=blue;
    mesh.frustumCulled=false;
    const bird=new T.Group();
    bird.name=i<aviaryPerches.length?'perched-macaw':'flying-macaw';
    // Slightly enlarge the silhouette so it reads through the enclosure mesh.
    bird.scale.setScalar(.24+(i%3)*.018);
    bird.add(rig);
    const mixer=new T.AnimationMixer(rig);
    mixer.clipAction(i<aviaryPerches.length?idle:fly).play();
    if(i<aviaryPerches.length){
      const [u,v,heading]=aviaryPerches[i],point=kothwal(u,v);
      local(bird,point,elevation(...point)+.648);
      bird.rotation.y=heading;
    }
    group.add(bird);
    return {group:bird,mixer};
  });
  group.visible=false;
  site.add(group);
  return {group,birds};
}

export function updateAviaryBirds(site:T.Group,seconds:number,elevation:(x:number,z:number)=>number,span:number,coverage:SiteCoverage) {
  const visible=span<55;
  let state=states.get(site);
  if(!state&&visible){state={retryAt:0};states.set(site,state);}
  if(!state)return;
  if(!state.flock&&visible&&performance.now()>=state.retryAt){
    state.retryAt=Infinity;
    const pending=state;
    new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}models/painted/scarlet-macaw.glb`).then(asset=>{
      if(!site.parent?.parent){
        asset.scene.traverse(object=>{
          if(!(object instanceof T.Mesh))return;
          object.geometry.dispose();
          for(const material of Array.isArray(object.material)?object.material:[object.material])material.dispose();
        });
        return;
      }
      pending.flock=makeFlock(asset,site,coverage,elevation);
    }).catch(error=>{
      pending.retryAt=performance.now()+5000;
      console.warn('Macaw model unavailable',error);
    });
  }
  const flock=state.flock;
  if(!flock)return;
  flock.group.visible=visible;
  if(!visible)return;
  for(const [i,{group,mixer}] of flock.birds.entries()){
    mixer.setTime(seconds*(.94+i%4*.043)+i*.17);
    const flight=flights[i-aviaryPerches.length];
    if(!flight)continue;
    const a=seconds/flight.period*2*Math.PI+flight.phase,[rx,rz]=flight.radius;
    const x=flightCenter[0]+Math.cos(a)*rx,z=flightCenter[1]+Math.sin(a)*rz;
    const y=elevation(...flightCenter)+flight.altitude+Math.sin(a*2+.07*i)*.14;
    group.position.set(x-site.position.x,Math.max(y,elevation(x,z)+.66),z-site.position.z);
    group.rotation.set(-.12+Math.cos(a*2)*.095,Math.atan2(-Math.sin(a)*rx,Math.cos(a)*rz),-.24);
  }
}
