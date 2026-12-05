import * as T from 'three';
import { seededRandom } from './geo.mjs';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';

export type CanopySample=[x:number,z:number,heightMetres:number,radiusDecimetres:number];
export type CanopyTree={x:number;z:number;s:number;h:number;kind:string};
type Shape = {positions:number[]; colors:number[]};

const points=new T.IcosahedronGeometry(1,0);
const facet=points.getAttribute('position').array;
points.dispose();

function lobe(out:Shape,x:number,y:number,z:number,r:number,h:number,d:number,tone:number,angle:number) {
  const c=Math.cos(angle),s=Math.sin(angle);
  for(let i=0;i<facet.length;i+=3){
    const dx=facet[i]*r,dz=facet[i+2]*d;
    out.positions.push(x+dx*c+dz*s,y+facet[i+1]*h,z-dx*s+dz*c);
    const shade=tone*(.88+facet[i+1]*.12);
    out.colors.push(shade,shade,shade);
  }
}

function treeShape(variant:number,close:boolean) {
  const crowns:Shape={positions:[],colors:[]},wood:Shape={positions:[],colors:[]};
  const random=seededRandom(8129+variant*703);
  const main=variant===1?.85:variant===2?.71:1;
  const trunk=variant===2?.36:variant===1?.59:.47;
  const bark=(start:T.Vector3,end:T.Vector3,bottom:number,top:number) => {
    const direction=end.clone().sub(start);
    const rotation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),direction.clone().normalize());
    const rod=new T.CylinderGeometry(top,bottom,direction.length(),5,1,true);
    rod.applyQuaternion(rotation);
    const center=start.clone().lerp(end,.5);
    rod.translate(center.x,center.y,center.z);
    const corners=rod.getIndex()!.array,vertices=rod.getAttribute('position').array;
    for(const index of corners){
      wood.positions.push(vertices[index*3],vertices[index*3+1],vertices[index*3+2]);
      const tone=.83+(index%5)*.037;
      wood.colors.push(tone,tone,tone);
    }
    rod.dispose();
  };
  bark(new T.Vector3(0,-.02,0),new T.Vector3(.037,trunk+.07,-.03),.063,.029);
  lobe(crowns,.02,.73,0,(close?.76:.91)*main,close?.27:.30,.84*main,1,random()*6.283);
  for(let j=0;j<(close?5:1);j++){
    const angle=j*2.39996+random()*.51;
    const r=main*(.35+random()*.22),x=Math.cos(angle)*r,z=Math.sin(angle)*r;
    const y=.59+random()*.16;
    if(close){
      bark(new T.Vector3(.012,trunk*.77,0),new T.Vector3(x,y,z),.033,.008);
      lobe(crowns,x*.9,y+.14,z*.9,.34*main,.126,.33*main,.98+random()*.15,angle);
      lobe(crowns,x*1.16,y+.09,z*1.16,.24*main,.105,.24*main,.85+random()*.22,angle+.6);
    }else lobe(crowns,x*.72,y+.075,z*.72,.54*main,.234,.51*main,.91+random()*.22,angle);
  }
  const timber=new T.Color(barkColors[variant]);
  const green=new T.Color(greens[variant]);
  const positions=new Float32Array(wood.positions.length+crowns.positions.length);
  positions.set(wood.positions);
  positions.set(crowns.positions,wood.positions.length);
  const colors=new Float32Array(positions.length);
  for(let i=0;i<wood.colors.length;i+=3){
    colors.set([timber.r*wood.colors[i],timber.g*wood.colors[i],timber.b*wood.colors[i]],i);
  }
  for(let i=0;i<crowns.colors.length;i+=3){
    colors.set([green.r*crowns.colors[i],green.g*crowns.colors[i],green.b*crowns.colors[i]],wood.colors.length+i);
  }
  const shape=new T.BufferGeometry();
  shape.setAttribute('position',new T.BufferAttribute(positions,3));
  shape.setAttribute('color',new T.BufferAttribute(colors,3));
  shape.computeVertexNormals();
  return shape;
}

const greens=['#6c8258','#617b57','#818558'];
const barkColors=['#786b53','#817256','#86755d'];

export function* buildCanopyBatches(group:T.Group,trees:CanopyTree[],terrain:(x:number,z:number)=>number,coverage:SiteCoverage|undefined,close:boolean) {
  if(!trees.length)return;
  const cells=new Map<string,CanopyTree[]>();
  for(const tree of trees){
    const kind=tree.kind==='scrub'?2:(Math.abs(Math.round(tree.x*107+tree.z*77))%4===0?1:0);
    const cell=close?24:54;
    const id=coverage?[Math.floor(tree.x/cell),Math.floor(tree.z/cell),kind].join(':'):String(kind);
    const batch=cells.get(id);
    if(batch)batch.push(tree);
    else cells.set(id,[tree]);
  }
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true});
  if(coverage)applySiteCoverage(material,coverage,close);
  const shapes=new Map<number,T.BufferGeometry>();
  const o=new T.Object3D(),c=new T.Color();
  for(const [key,batch] of cells){
    const type=Number(key.at(-1));
    const shape=shapes.get(type)??treeShape(type,close);
    shapes.set(type,shape);
    const instances=new T.InstancedMesh(shape,material,batch.length);
    for(const [index,tree] of batch.entries()){
      const {x,z,s,h,kind}=tree;
      const seed=Math.abs(Math.round(x*183+z*227));
      const wood=kind==='forest'||kind==='wood';
      const tone=(wood?.79:.86)+(seed%29)*.008;
      o.position.set(x,terrain(x,z),z);
      o.rotation.y=seed*2.39996;
      o.scale.set(s,h,s*(.86+(seed%19)*.012));
      o.updateMatrix();
      instances.setMatrixAt(index,o.matrix);
      instances.setColorAt(index,c.setRGB(tone,tone*(.95+(seed%11)*.009),tone*(.95+(seed%7)*.015)));
    }
    group.add(instances);
    yield;
  }
}

