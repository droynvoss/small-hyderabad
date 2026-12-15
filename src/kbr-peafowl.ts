import * as T from 'three';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

// The source bird is a static display pose. A folded train, tucked feet and
// pivoting flight feathers let the same body make short flights across the path.
function flightWing() {
  const vertices:number[]=[],colors:number[]=[];
  const color=new T.Color();
  for(let i=0;i<13;i++){
    const a=i*.117-.39, length=.106-.026*(i/12)**2;
    const x=Math.cos(a)*length,z=Math.sin(a)*length;
    const feather=[[0,0,0],[x*.68,.012,z*.68-.013],[x,.002,z],[x*.67,.009,z*.67+.014]];
    color.set(i<6?'#b46936':i<9?'#744934':'#145158');
    for(const j of [0,1,2,0,2,3]){
      vertices.push(...feather[j]);
      colors.push(color.r,color.g,color.b);
    }
  }
  const shape=new T.BufferGeometry();
  shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  shape.computeVertexNormals();
  return shape;
}

export async function addPeafowl(group:T.Group,center:MapPoint,art:SiteArt,coverage:SiteCoverage,signal:AbortSignal) {
  const [{GLTFLoader},{MeshoptDecoder}]=await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'),import('three/addons/libs/meshopt_decoder.module.js'),
  ]);
  if(signal.aborted)return;
  const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .loadAsync(import.meta.env.BASE_URL+'models/kbr-peacock.glb');
  if(signal.aborted)return;
  const body=scene.getObjectByName('Body') as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
  const material=body.material;
  applySiteCoverage(material,coverage,true);
  const feathers=flightWing();
  const birds=[[-412.13,-194.91,-415.82,-192.18],[-412.71,-195.67,-417.52,-194.15],
    [-411.51,-190.13,-415.62,-187.29],[-419.63,-188.88,-422.67,-185.53]];
  const flock=birds.map(([x,z,u,v],i)=>{
    const bird=scene.clone();
    bird.name='KBR peacock';
    const train=bird.getObjectByName('Train')!,feet=bird.getObjectByName('Feet')!;
    const left=new T.Mesh(feathers,material),right=left.clone();
    left.position.set(.014,.014,-.009);
    right.position.set(-.014,.014,-.009);
    right.scale.x=-1;
    bird.add(left,right);
    bird.scale.setScalar(1.58);
    group.add(bird);
    const start=art.floor(x,z),end=art.floor(u,v);
    const bearing=Math.atan2(x-u,z-v);
    return (seconds:number)=>{
      const phase=(seconds*.1+i/birds.length)%1,back=phase>=.5;
      const t=(phase%.5)*2;
      const flight=T.MathUtils.clamp((t-.24)/.64,0,1);
      const height=Math.sin(Math.PI*flight);
      const lift=T.MathUtils.smoothstep(height,0,.45);
      const progress=T.MathUtils.smootherstep(flight,0,1);
      const path=back?1-progress:progress;
      const ground=T.MathUtils.lerp(start,end,path);
      bird.position.set(x+(u-x)*path-center[0],ground+.101+height*(1.28+i*.09),z+(v-z)*path-center[1]);
      bird.rotation.order='YXZ';
      bird.rotation.y=bearing+(back?Math.PI:0)+Math.PI*T.MathUtils.smoothstep(t,.89,1);
      bird.rotation.x=-.52*lift;
      feet.visible=lift<.56;
      train.rotation.x=lift*1.97;
      train.position.set(0,.074-.071*lift,.030+.078*lift);
      train.scale.x=.139-.112*lift;
      left.visible=right.visible=lift>.05;
      left.rotation.z=lift*(.17+Math.sin(seconds*19+i)*.83);
      right.rotation.z=-left.rotation.z;
    };
  });
  const update=(time:number)=>{for(const move of flock)move(time);};
  update(0);
  return update;
}
