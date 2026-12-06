import { BufferGeometry, Float32BufferAttribute, Color } from 'three';
import scan from './shade-trunk.json';

// Poly Haven Island Tree 01, CC0. Keep the trunk, roots and forks.
const trunk = new BufferGeometry();
trunk.setAttribute('position',new Float32BufferAttribute(scan.xyz.map(coordinate=>coordinate*.001),3));
trunk.setIndex(scan.index);
trunk.computeVertexNormals();
const faces=trunk.toNonIndexed();
trunk.dispose();

export function shadeTrunk(color:string,width:number,height:number) {
  const geometry=faces.clone().scale(width,height,width);
  const normals=geometry.getAttribute('normal');
  const pigment=new Color(color),colors=new Float32Array(normals.count*3);
  for(let i=0;i<normals.count;i++){
    const value=.83+.17*(.65*normals.getX(i)+.76*normals.getZ(i));
    colors.set([pigment.r*value,pigment.g*value,pigment.b*value],i*3);
  }
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  return geometry;
}
