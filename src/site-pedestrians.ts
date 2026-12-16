import * as T from 'three';
import type { MapPoint } from './transit-data';
import type { Ring, SiteArt } from './site-model-kit';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';

export type PedestrianRoute={path:Ring;count:number;speed:number;offset:number;closed?:boolean};
const shirts=['#ae6a59','#4d8583','#d0ae68','#d5c7ac','#70845c','#8f7185','#ac7c58','#477888'];
const complexions=['#c18e68','#9e6c50','#865b43','#ddb18b'];

function prepareRoute(route:PedestrianRoute,center:MapPoint) {
  const points:MapPoint[]=[];
  const distances:number[]=[0];
  let length=0;
  for(const [x,z] of route.path){
    const point:MapPoint=[x-center[0],z-center[1]];
    const last=points.at(-1);
    if(last){
      const distance=Math.hypot(point[0]-last[0],point[1]-last[1]);
      if(distance<1e-6)continue;
      length+=distance;
      distances.push(length);
    }
    points.push(point);
  }
  if(route.closed&&points.length>1){
    const [x,z]=points[0], [u,v]=points.at(-1)!;
    const distance=Math.hypot(x-u,z-v);
    if(distance>1e-6){points.push(points[0]);length+=distance;distances.push(length);}
  }
  return {...route,points,distances,length};
}

function sampleRoute({points,distances}:ReturnType<typeof prepareRoute>,distance:number,out:T.Vector3) {
  let low=0,high=distances.length-1;
  while(high-low>1){
    const middle=(high+low)>>>1;
    if(distances[middle]<=distance)low=middle;else high=middle;
  }
  const a=points[low],b=points[high];
  const t=(distance-distances[low])/(distances[high]-distances[low]);
  out.set(T.MathUtils.lerp(a[0],b[0],t),0,T.MathUtils.lerp(a[1],b[1],t));
}

export function createPedestrians(art:Pick<SiteArt,'floor'>,center:MapPoint,coverage:SiteCoverage,routes:PedestrianRoute[]){
  const group=new T.Group();
  group.name='site-activity';
  const prepared=routes.map(route=>prepareRoute(route,center)).filter(route=>route.length>0&&route.count>0);
  const count=prepared.reduce((sum,route)=>sum+route.count,0);
  if(!count)return {group,update:(_time:number)=>{},updateDensity:(_time:number,_density:number)=>{}};
  const material=new T.MeshStandardMaterial({roughness:.89,flatShading:true});
  applySiteCoverage(material,coverage,true);
  const bodies=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,count*8);
  const heads=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),material,count*2);
  bodies.name='pedestrian-bodies';
  heads.name='pedestrian-heads';
  const pose=new T.Object3D(),tint=new T.Color(),position=new T.Vector3(),ahead=new T.Vector3(),behind=new T.Vector3();
  const bounds=new T.Box3();
  for(const {points,offset} of prepared){
    for(const [x,z] of points)bounds.expandByPoint(position.set(x,art.floor(x+center[0],z+center[1])+offset,z));
  }
  const sphere=bounds.expandByScalar(.39).getBoundingSphere(new T.Sphere());
  for(const mesh of [bodies,heads]){
    mesh.boundingSphere=sphere;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(mesh);
  }
  for(let i=0;i<count;i++){
    const shirt=shirts[(i*5+Math.floor(i/2))%shirts.length], trousers=i%3===0?'#6e6657':'#4b5355';
    const colors=[shirt,trousers,trousers,shirt,shirt,'#554d47','#554d47',i%4===0?'#786c61':'#465750'];
    for(const [part,color] of colors.entries())bodies.setColorAt(i*8+part,tint.set(color));
    heads.setColorAt(i*2,tint.set(complexions[i%complexions.length]));
    heads.setColorAt(i*2+1,tint.set(i%5===1?'#504840':'#34322f'));
  }
  const write=(mesh:T.InstancedMesh,index:number,x:number,y:number,z:number,yaw:number,pitch:number,w:number,h:number,d:number)=>{
    pose.position.set(x,y,z);
    pose.rotation.set(pitch,yaw,0,'YXZ');
    pose.scale.set(w,h,d);
    pose.updateMatrix();
    mesh.setMatrixAt(index,pose.matrix);
  };
  const update=(time:number,density=1)=>{
    let index=0;
    const visible=Math.ceil(count*density);
    bodies.count=visible*8;
    heads.count=visible*2;
    for(const route of prepared){
      const {length,closed,speed,count,offset}=route;
      const loop=closed?length:2*length;
      const turn=Math.min(.20,length*.12);
      const probe=Math.min(length*.018,.35);
      for(let i=0;i<count&&index<visible;i++,index++){
        const pace=speed*(1+(i%3)*.07);
        const d=T.MathUtils.euclideanModulo(time*pace+loop*(i+.39)/count,loop);
        let distance=d<=length?d:2*length-d;
        let heading=0,stepWeight=1;
        if(!closed){
          const edge=Math.min(distance,length-distance);
          stepWeight=T.MathUtils.smoothstep(edge,0,turn);
          if(edge<turn){
            const t=edge/turn,smoothed=turn*t*t*(2-t);
            distance=distance<length*.5?smoothed:length-smoothed;
          }
          // Open paths turn through both ends, keeping heading continuous across the loop seam.
          let halfTurns=T.MathUtils.smoothstep(d,length-turn,length+turn);
          if(d<turn)halfTurns+=T.MathUtils.smoothstep(d,-turn,turn)-1;
          else if(d>loop-turn)halfTurns+=T.MathUtils.smoothstep(d,loop-turn,loop+turn);
          heading=halfTurns*Math.PI;
        }
        sampleRoute(route,distance,position);
        sampleRoute(route,closed?(distance+probe)%length:Math.min(length,distance+probe),ahead);
        sampleRoute(route,closed?(distance+length-probe)%length:Math.max(0,distance-probe),behind);
        const yaw=Math.atan2(ahead.x-behind.x,ahead.z-behind.z)+heading;
        const x=position.x,z=position.z,y=art.floor(x+center[0],z+center[1])+offset;
        const cycle=(time*T.MathUtils.clamp(pace/.076,.84,2.45)+index*.21)*Math.PI*2;
        const step=Math.sin(cycle)*stepWeight,bob=.003*Math.abs(step),c=Math.cos(yaw),s=Math.sin(yaw);
        const scale=.93+index%4*.065;
        const limb=(part:number,side:number,forward:number,height:number,pitch:number,w:number,h:number,d:number)=>{
          write(bodies,index*8+part,x+(side*c+forward*s)*scale,y+height*scale,z+(-side*s+forward*c)*scale,yaw,pitch,w*scale,h*scale,d*scale);
        };
        limb(0,0,0,.112+bob,0,.049,.066,.035);
        const bag=index%3===1;
        limb(7,0,-.026,.115+bob,0,bag?.039:0,bag?.044:0,bag?.024:0);
        write(heads,index*2,x,y+(.161+bob)*scale,z,yaw,0,.023*scale,.026*scale,.023*scale);
        write(heads,index*2+1,x-.004*scale*s,y+(.174+bob)*scale,z-.004*scale*c,yaw,0,.024*scale,.015*scale,.024*scale);
        for(const side of [-1,1]){
          const part=side<0?1:2, stride=side*step;
          limb(part,side*.013,stride*.016,.044,-stride*.61,.021,.080,.022);
          limb(part+2,side*.030,-stride*.012,.103+bob,stride*.54,.014,.056,.016);
          limb(part+4,side*.013,stride*.038+.006,.010+Math.max(0,-stride)*.012,0,.021,.013,.035);
        }
      }
    }
    bodies.instanceMatrix.needsUpdate=heads.instanceMatrix.needsUpdate=true;
  };
  update(0);
  return {group,update:(time:number)=>update(time),updateDensity:update};
}
