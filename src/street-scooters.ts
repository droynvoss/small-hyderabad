import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { applyIllustratedMaterial } from './illustrated-material.ts';
import type { Pitch } from './street-markets.ts';

// A step-through city scooter in metres, pointing along +Z. The broad
// mudguard, curved apron and double saddle are its silhouette at map scale.
function scooter(){
  const pieces:T.BufferGeometry[]=[];
  const paint=0xfbf7ef,steel=0xb0b6b4,tyre=0x35373b,seat=0x483e39;
  function part(shape:T.BufferGeometry,x:number,y:number,z:number,tint:number){
    const g=shape.index?shape.toNonIndexed():shape;
    const colors=new Float32Array(g.attributes.position.count*3),color=new T.Color(tint);
    for(let i=0;i<colors.length;i+=3)color.toArray(colors,i);
    g.setAttribute('color',new T.BufferAttribute(colors,3));
    g.deleteAttribute('uv');
    pieces.push(g.translate(x,y,z));
  }
  // Each horizontal section is [height, centre, half-width, half-depth].
  function shell(tint:number,...rings:[number,number,number,number][]){
    const p:number[]=[];
    const row=rings.map(([y,z,w,d])=>Array.from({length:10},(_,i)=>
      [w*Math.cos(i*Math.PI/5),y,z+d*Math.sin(i*Math.PI/5)]));
    for(let i=0;i<10;i++){
      const j=(i+1)%10;
      for(let k=1;k<row.length;k++){
        const a=row[k-1],b=row[k];
        p.push(...a[i],...b[i],...a[j],...a[j],...b[i],...b[j]);
      }
      if(i>0&&j>0){
        const a=row[0],b=row[row.length-1];
        p.push(...a[0],...a[i],...a[j],...b[0],...b[j],...b[i]);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.computeVertexNormals();
    part(g,0,0,0,tint);
  }
  for(const z of [-.61,.61]){
    part(new T.CylinderGeometry(.22,.22,.114,12).rotateZ(Math.PI/2),0,.22,z,tyre);
    part(new T.CylinderGeometry(.137,.137,.128,8).rotateZ(Math.PI/2),0,.22,z,steel);
  }
  shell(paint,[.33,-.36,.17,.39],[.56,-.44,.305,.484],[.69,-.42,.274,.408]);
  shell(seat,[.685,-.418,.26,.407],[.78,-.41,.248,.39],[.81,-.41,.219,.353]);
  shell(paint,[.36,.644,.115,.247],[.468,.644,.116,.193],[.509,.615,.068,.118]);
  shell(paint,[.207,.146,.17,.304],[.32,.115,.229,.43],[.34,.442,.228,.10],[.84,.47,.274,.089],[.98,.425,.143,.056]);
  // Footboard and inner leg shield keep the step-through open.
  part(new T.BoxGeometry(.42,.053,.53),0,.327,.084,tyre);
  part(new T.BoxGeometry(.085,.53,.08).rotateX(-.25),0,.47,.548,steel);
  part(new T.BoxGeometry(.73,.048,.05),0,.976,.413,tyre);
  shell(paint,[.91,.45,.123,.093],[1.015,.444,.203,.125],[1.073,.437,.151,.09]);
  part(new T.BoxGeometry(.203,.088,.047),0,1.01,.54,0xffdf98);
  part(new T.BoxGeometry(.234,.073,.049),0,.607,-.883,0xcb3829);
  for(const side of [-1,1]){
    part(new T.BoxGeometry(.02,.18,.021).rotateZ(-side*.45),side*.25,1.054,.433,steel);
    part(new T.IcosahedronGeometry(.058,0).scale(1.24,.86,.58),side*.295,1.141,.433,tyre);
  }
  return mergeGeometries(pieces).scale(.1,.1,.1);
}

const paints=[0xf1eee3,0x799fbb,0xbc7262,0x888785,0x9dbca9,0xeabc6e].map(c=>new T.Color(c));
const capacity=36;
export class ScooterRows{
  private mesh?:T.InstancedMesh;
  private readonly pose=new T.Object3D();
  private limit=capacity;
  begin(mobile:boolean){
    this.limit=mobile?15:capacity;
    if(this.mesh)this.mesh.count=0;
  }
  get ready(){return !!this.mesh;}
  get full(){return (this.mesh?.count??0)+2>this.limit;}
  place({x,z,y,dx,dz,yaw}:Pitch,group:T.Group){
    if(!this.mesh){
      const material=new T.MeshLambertMaterial({vertexColors:true});
      applyIllustratedMaterial(material,.58,'model');
      const mesh=new T.InstancedMesh(scooter(),material,capacity);
      mesh.name='Kerbside scooters';
      mesh.frustumCulled=false;
      mesh.count=0;
      group.add(this.mesh=mesh);
    }
    const {mesh,pose}=this;
    // Keep the row stable across pans and changes in tile load order.
    const seed=Math.abs(Math.round(x*811+z*383)),n=yaw!==undefined?1:seed%3===0?2:3;
    if(mesh.count+n>this.limit)return false;
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*.137,v=((seed+i*7)%5-2)*.007;
      pose.position.set(x+dx*u-dz*v,y!+.012,z+dz*u+dx*v);
      pose.rotation.set(0,yaw??(Math.atan2(-dz,dx)+Math.PI+.38+((seed+i*5)%7-3)*.036),.074);
      pose.scale.setScalar(.986+((seed+3*i)%4)*.023);
      pose.updateMatrix();
      mesh.setMatrixAt(mesh.count,pose.matrix);
      mesh.setColorAt(mesh.count++,paints[(seed+i*5)%paints.length]);
    }
    return true;
  }
  finish(){
    const mesh=this.mesh;
    if(!mesh)return;
    mesh.visible=mesh.count>0;
    if(mesh.visible){
      mesh.instanceMatrix.needsUpdate=true;
      mesh.instanceColor!.needsUpdate=true;
    }
  }
}
