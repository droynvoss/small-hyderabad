import * as T from 'three';

type Tree={x:number;z:number;s:number;kind:string};

const colors={
  park:['#617b53','#53714f','#6e8258'],
  forest:['#435f45','#4c6b4a','#58734e'],
  dry:['#727751','#65734f','#82845b'],
};
const bark=['#8a7a60','#89765b','#928367'];

export function regionalTrees(points:Tree[],floor:(x:number,z:number)=>number,random:()=>number) {
  const group=new T.Group();
  if(!points.length)return group;
  const facets=new T.IcosahedronGeometry(1,0).getAttribute('position');
  const vertices:number[]=[],pigment:number[]=[];
  for(const [x,y,z,w,h,d] of [[-.28,.03,0,.69,.76,.76],[.32,.13,-.1,.65,.78,.72],[.03,.47,.13,.68,.72,.69]]){
    for(let i=0;i<facets.count;i++){
      const a=facets.getX(i),b=facets.getY(i),c=facets.getZ(i);
      vertices.push(x+a*w,y+b*h,z+c*d);
      const tone=.82+Math.max(0,(b*h+y)*.17)+(x+.28)*.06;
      pigment.push(tone,tone,tone);
    }
  }
  const crown=new T.BufferGeometry();
  crown.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  crown.setAttribute('color',new T.Float32BufferAttribute(pigment,3));
  crown.computeVertexNormals();
  const foliage=new T.InstancedMesh(crown,new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true}),points.length);
  const trunks=new T.InstancedMesh(new T.CylinderGeometry(.088,.14,1,5),new T.MeshStandardMaterial({roughness:1}),points.length);
  const transform=new T.Object3D(),color=new T.Color();
  for(const [i,{x,z,s,kind}] of points.entries()){
    const y=floor(x,z),wood=kind==='wood'||kind==='forest',dry=kind==='scrub'||kind==='cemetery';
    const height=s*(dry?1.07:wood?1.64:1.34);
    const slender=.79+random()*.21,turn=random()*Math.PI*2;
    transform.position.set(x,y+height,z);
    transform.rotation.set(0,turn,0);
    transform.scale.set(s*slender,height*.76,s);
    transform.updateMatrix();
    foliage.setMatrixAt(i,transform.matrix);
    const palette=wood?colors.forest:dry?colors.dry:colors.park;
    foliage.setColorAt(i,color.set(palette[Math.floor(random()*palette.length)]));
    transform.position.y=y+height*.42;
    transform.scale.set(s,height*.84,s);
    transform.updateMatrix();
    trunks.setMatrixAt(i,transform.matrix);
    trunks.setColorAt(i,color.set(bark[i%bark.length]));
  }
  group.name='Regional tree canopies';
  group.add(trunks,foliage);
  return group;
}
