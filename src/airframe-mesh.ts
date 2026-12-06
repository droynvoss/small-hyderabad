import { BufferGeometry, Color, Float32BufferAttribute, SRGBColorSpace } from 'three';
import sourceUrl from './airframe-meshes.json?url';

type AirframeMeshes = typeof import('./airframe-meshes.json');
type Aircraft = keyof AirframeMeshes;
let meshes:AirframeMeshes|undefined;
let loading:Promise<void>|undefined;

export function loadAirframeMeshes() {
  return loading??=(async()=>{
    try{
      const response=await fetch(sourceUrl,{signal:AbortSignal.timeout(8000)});
      if(!response.ok)throw new Error(`Airframe mesh data: ${response.status}`);
      meshes=await response.json() as AirframeMeshes;
    }catch(error){
      console.warn('Using procedural aircraft models',error);
    }
  })();
}

function sourceFor(code:string):Aircraft|undefined {
  if(code==='A321'||code==='A21N')return 'A321';
  if(code==='A320'||code==='A20N')return 'A320';
  if(/^B3[789X]M/.test(code))return 'B38M';
  if(code.startsWith('B73'))return 'B737';
  if(code.startsWith('B77'))return 'B777';
  if(code.startsWith('B78'))return 'B787';
  if(code==='A388'||code==='A380')return 'A380';
  if(/^AT7/.test(code))return 'at72';
  if(code==='C172')return 'c172';
}

export function modeledAirframe(code:string,length:number,span:number,center:number) {
  const source=sourceFor(code);
  if(!source||!meshes)return;
  const {xyz,color,index}=meshes[source];
  const positions=new Float32Array(xyz.length),colors=new Float32Array(xyz.length);
  const skin=new Color('#f6f0df'),tail=new Color('#4e657c'),ink=new Color();
  const lightSkin=new Color('#e6e5d7');
  const commercial=source!=='c172';
  for(let i=0;i<xyz.length;i+=3){
    const x=xyz[i]*.0001,y=xyz[i+1]*.0001,z=xyz[i+2]*.0001;
    positions[i]=x*span;
    positions[i+1]=center+y*length;
    positions[i+2]=z*length;
    ink.setRGB(color[i]/255,color[i+1]/255,color[i+2]/255,SRGBColorSpace);
    if(commercial&&z<-.29&&y>.057&&Math.abs(x)<.024)ink.copy(tail);
    if(commercial&&Math.abs(x)<.069&&Math.abs(y)<.059&&Math.min(ink.r,ink.g,ink.b)>.56)ink.copy(skin);
    if(source==='c172'&&y>-.055)ink.lerp(lightSkin,.88);
    ink.toArray(colors,i);
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const triangles=geometry.toNonIndexed();
  geometry.dispose();
  return triangles;
}
