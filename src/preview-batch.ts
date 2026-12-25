import {illustrateLandmark,inkBox,inkBuffer} from './landmark-ink';
import {architecturalEdges} from './illustrated-material';
import * as T from 'three';
import { buffer, conformSurface, polygon } from './map-geometry';

type LocalPoint=(u:number,v:number)=>[number,number];
type Point=[number,number,number];

// Bake the small shapes into one vertex-coloured draw per footprint.
export function previewBatch(elevation:(x:number,z:number)=>number,at:LocalPoint,turn=0){
  const cube=new T.BoxGeometry().toNonIndexed(),crown=new T.OctahedronGeometry();
  const rotation=new T.Matrix4().makeRotationY(-turn);
  let positions:number[]=[],colors:number[]=[];
  const boxes:number[]=[];
  const shape=(u:number,v:number,w:number,d:number,h:number,base:number,tint:string,tree=false)=>{
    const [x,z]=at(u,v),y=elevation(x,z)+base+h*.5;
    const matrix=new T.Matrix4().makeScale(w,h,d).premultiply(rotation);
    if(tree)matrix.scale(new T.Vector3(.5,.5,.5));
    stamp(tree?crown:cube,matrix.setPosition(x,y,z),tint);
  };
  function stamp(geometry:T.BufferGeometry,matrix:T.Matrix4,tint:string){
    if(geometry===cube)boxes.push(positions.length/3);
    const color=new T.Color(tint),vertex=new T.Vector3();
    const attribute=geometry.getAttribute('position');
    for(let i=0;i<attribute.count;i++){
      vertex.fromBufferAttribute(attribute,i).applyMatrix4(matrix);
      positions.push(vertex.x,vertex.y,vertex.z);
      colors.push(color.r,color.g,color.b);
    }
  }
  const tree=(u:number,v:number,i:number)=>{
    const size=1.24+.22*Math.sin(i*13);
    shape(u,v,size,size,size*1.32,.04,['#416741','#6b904f','#54804b'][i%3],true);
  };
  const finish=(id:string)=>{
    const mesh=new T.Mesh(buffer(positions,colors),new T.MeshLambertMaterial({vertexColors:true}));
    illustrateLandmark(mesh.material,.9);
    if(architecturalEdges){
      const ink=inkBuffer(mesh.geometry);
      for(const offset of boxes)inkBox(ink,offset,false);
    }
    boxes.length=0;
    mesh.name=id;
    positions=[];colors=[];
    return mesh;
  };

  function pad(ring:number[][],height:number,tint:string,grid:Parameters<typeof conformSurface>[2]){
    const flat:number[]=[],color=new T.Color(tint);
    polygon(flat,ring.map(([u,v])=>at(u,v)),height);
    const surface=conformSurface(flat,elevation,grid);
    for(let i=0;i<surface.length;i+=3){
      positions.push(surface[i],surface[i+1],surface[i+2]);
      colors.push(color.r,color.g,color.b);
    }
  }
  function point([u,h,v]:Point){
    const [x,z]=at(u,v);
    return new T.Vector3(x,elevation(x,z)+h,z);
  }
  function beam(from:Point,to:Point,w:number,h:number,tint:string){
    const a=point(from),b=point(to);
    const matrix=new T.Matrix4().lookAt(a,b,new T.Vector3(0,1,0));
    matrix.scale(new T.Vector3(w,h,a.distanceTo(b)+.03)).setPosition(a.lerp(b,.5));
    stamp(cube,matrix,tint);
  }
  return {shape,tree,pad,beam,finish};
}
