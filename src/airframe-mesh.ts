import { BufferAttribute, BufferGeometry, Color, SRGBColorSpace } from 'three';
const sourceUrl=new URL('./airframe-meshes.json',import.meta.url);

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
  if(/^A(31[89]|320|19N|20N)$/.test(code))return 'A320';
  if(/^B(73|3[789X]M)/.test(code))return 'B737';
  if(code.startsWith('B77'))return 'B77W';
  if(code.startsWith('B78'))return 'B787';
  if(code.startsWith('A35'))return 'A350';
  if(code==='A388'||code==='A380')return 'A380';
  if(/^AT7/.test(code))return 'AT72';
  if(code==='E145')return 'E145';
  if(/^E(175|75[LS])$/.test(code))return 'E175';
  if(code==='C172')return 'c172';
}

const pigments={body:'#fafaf8',fin:'#4e657c',wing:'#cbd2d6',engine:'#ecefed',metal:'#99a6af',
  fan:'#293541',glass:'#1d3548',rim:'#97a8b3',seam:'#778899'};
export type AirframeSection={part:keyof typeof pigments;start:number;count:number;side:1|-1};

export function modeledAirframe(code:string,length:number,span:number,center:number,radius:number) {
  const source=sourceFor(code);
  if(!source||!meshes)return;
  const donor=meshes[source],{xyz,index}=donor;
  const aircraft=new BufferGeometry(),airliner='sections' in donor;
  const positions=new Float32Array(xyz.length*(airliner?2:1));
  const indices=index.slice();
  const colors=new Float32Array(airliner?0:positions.length),ink=new Color(),lightSkin=new Color('#e6e5d7');
  for(let i=0;i<xyz.length;i+=3){
    const x=xyz[i]*.0001,y=xyz[i+1]*.0001,z=xyz[i+2]*.0001;
    if(!airliner){
      positions[i]=x*span;
      positions[i+1]=center+y*length;
      positions[i+2]=z*length;
      ink.setRGB(donor.color[i]/255,donor.color[i+1]/255,donor.color[i+2]/255,SRGBColorSpace);
      if(y>-.055)ink.lerp(lightSkin,.88);
      ink.toArray(colors,i);
      continue;
    }
    // A stretch changes the cabin length, not its diameter or the tail height.
    const width=donor.halfWidth;
    const lateral=x<=width?x*radius/width:radius+(x-width)*(span/2-radius)/(.5-width);
    const height=radius*y/donor.radius;
    // Sweep the A321's short tip fence into a sharklet on the neo.
    const sharklet=code==='A21N'&&x>.498&&y>.009?(y-.009)*5.6:0;
    positions[i]=lateral;
    positions[xyz.length+i]=-lateral;
    positions[i+1]=positions[xyz.length+i+1]=center+height+sharklet*length;
    positions[i+2]=positions[xyz.length+i+2]=(z-sharklet*.64)*length;
  }
  if(airliner){
    // Reuse centerline vertices so the nose and keel have continuous normals.
    const mirror=(i:number)=>xyz[i*3]===0?i:i+xyz.length/3;
    for(let i=0;i<index.length;i+=3)indices.push(mirror(index[i]),mirror(index[i+2]),mirror(index[i+1]));
  }else aircraft.setAttribute('color',new BufferAttribute(colors,3));
  aircraft.setAttribute('position',new BufferAttribute(positions,3));
  aircraft.setIndex(indices);
  aircraft.computeVertexNormals();
  const triangles=aircraft.toNonIndexed();
  aircraft.dispose();
  if(airliner){
    const sections:AirframeSection[]=[],palette=new Float32Array(indices.length*3);
    let start=0;
    for(const side of [1,-1] as const)for(const [key,count] of Object.entries(donor.sections)){
      const part=key as AirframeSection['part'];
      sections.push({part,start,count,side});
      ink.set(pigments[part]);
      for(let i=start;i<start+count;i++)ink.toArray(palette,i*3);
      start+=count;
    }
    triangles.setAttribute('color',new BufferAttribute(palette,3));
    triangles.userData.sections=sections;
    triangles.userData.socket=donor.socket;
  }
  return triangles;
}
