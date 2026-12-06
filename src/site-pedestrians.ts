import * as T from 'three';
import type { MapPoint } from './transit-data';
import type { Ring, SiteArt } from './site-model-kit';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';

export type PedestrianRoute={path:Ring;count:number;speed:number;offset:number;closed?:boolean};
const shirts=['#ae6a59','#4d8583','#d0ae68','#d5c7ac','#70845c','#8f7185','#ac7c58','#477888'];
const complexions=['#c18e68','#9e6c50','#865b43','#ddb18b'];

export function createPedestrians(art:Pick<SiteArt,'floor'>,center:MapPoint,coverage:SiteCoverage,routes:PedestrianRoute[]){
  const group=new T.Group();
  group.name='site-activity';
  const count=routes.reduce((sum,route)=>sum+route.count,0);
  const material=new T.MeshStandardMaterial({roughness:.89,flatShading:true});
  applySiteCoverage(material,coverage,true);
  const bodies=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,count*8);
  const heads=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),material,count*2);
  const pose=new T.Object3D(),tint=new T.Color(),position=new T.Vector3(),ahead=new T.Vector3(),behind=new T.Vector3();
  const bounds=new T.Box3();
  const prepared=routes.map(route=>{
    const points=route.path.map(([x,z])=>{
      bounds.expandByPoint(position.set(x-center[0],art.floor(x,z)+route.offset,z-center[1]));
      return new T.Vector3(x-center[0],0,z-center[1]);
    });
    const curve=new T.CurvePath<T.Vector3>();
    for(let i=1;i<points.length;i++)curve.add(new T.LineCurve3(points[i-1],points[i]));
    if(route.closed)curve.closePath();
    return {...route,curve,length:curve.getLength()};
  });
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
  const update=(time:number)=>{
    let index=0;
    for(const {curve,length,closed,speed,count,offset} of prepared){
      const loop=closed?length:2*length;
      for(let i=0;i<count;i++,index++){
        const pace=speed*(1+(i%3)*.07);
        const d=(time*pace+loop*(i+.39)/count)%loop;
        const back=d>length, t=(back?2*length-d:d)/length;
        const delta=Math.min(.018,.35/length);
        curve.getPoint(t,position);
        curve.getPoint(closed?(t+delta)%1:Math.min(1,t+delta),ahead);
        curve.getPoint(closed?(t+1-delta)%1:Math.max(0,t-delta),behind);
        const yaw=Math.atan2(ahead.x-behind.x,ahead.z-behind.z)+(back?Math.PI:0);
        const x=position.x,z=position.z,y=art.floor(x+center[0],z+center[1])+offset;
        const cycle=(time*(1.73+i%3*.12)+index*.21)*Math.PI*2;
        const step=Math.sin(cycle),bob=.003*Math.abs(step),c=Math.cos(yaw),s=Math.sin(yaw);
        const scale=.93+index%4*.065;
        const at=(side:number,forward:number)=>[x+side*c+forward*s,z-side*s+forward*c];
        const limb=(part:number,side:number,forward:number,height:number,pitch:number,w:number,h:number,d:number)=>{
          const [a,b]=at(side*scale,forward*scale);
          write(bodies,index*8+part,a,y+height*scale,b,yaw,pitch,w*scale,h*scale,d*scale);
        };
        limb(0,0,0,.112+bob,0,.049,.066,.035);
        const bag=index%3===1;
        limb(7,0,-.026,.115+bob,0,bag?.039:0,bag?.044:0,bag?.024:0);
        write(heads,index*2,x,y+(.161+bob)*scale,z,yaw,0,.023*scale,.026*scale,.023*scale);
        const [hx,hz]=at(0,-.004*scale);
        write(heads,index*2+1,hx,y+(.174+bob)*scale,hz,yaw,0,.024*scale,.015*scale,.024*scale);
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
  return {group,update};
}
