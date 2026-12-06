import { BufferGeometry, Color, Float32BufferAttribute, SRGBColorSpace } from 'three';
import meshes from './vegetation-meshes.json';

type Plant = keyof typeof meshes;
const prototypes = new Map<Plant,BufferGeometry>();

export function vegetationMesh(plant:Plant) {
  let source=prototypes.get(plant);
  if(!source){
    const {xyz,color,index}=meshes[plant];
    source=new BufferGeometry();
    source.setAttribute('position',new Float32BufferAttribute(xyz.map(value=>value*.001),3));
    const pigment=new Color(),colors=new Float32Array(color.length);
    for(let i=0;i<color.length;i+=3){
      pigment.setRGB(color[i]/255,color[i+1]/255,color[i+2]/255,SRGBColorSpace).toArray(colors,i);
    }
    source.setAttribute('color',new Float32BufferAttribute(colors,3));
    source.setIndex(index);
    source.computeVertexNormals();
    prototypes.set(plant,source);
  }
  return source.clone();
}
