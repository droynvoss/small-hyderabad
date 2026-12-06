import { BufferGeometry, Color, Float32BufferAttribute, SRGBColorSpace } from 'three';
import meshes from './market-prop-meshes.json';

type Prop=keyof typeof meshes;
const shapes=new Map<Prop,BufferGeometry>();

export function marketPropMesh(kind:Prop) {
  let shape=shapes.get(kind);
  if(!shape){
    const {xyz,color,index}=meshes[kind];
    const pigment=new Color(),colors=new Float32Array(color.length);
    for(let i=0;i<color.length;i+=3)pigment.setRGB(color[i]/255,color[i+1]/255,color[i+2]/255,SRGBColorSpace).toArray(colors,i);
    shape=new BufferGeometry().setIndex(index);
    shape.setAttribute('position',new Float32BufferAttribute(xyz.map(n=>n*.0001),3));
    shape.setAttribute('color',new Float32BufferAttribute(colors,3));
    shape.computeVertexNormals();
    shapes.set(kind,shape);
  }
  return shape.clone();
}
