import { eJet } from './aircraft-kind.ts';
import { BufferAttribute, BufferGeometry, Color, SRGBColorSpace } from 'three';
import { fetchMap, mapAsset } from './map-assets.ts';

type AirframeMeshes = typeof import('../public/data/airframe-meshes.json');
type Aircraft = keyof AirframeMeshes;
let meshes:AirframeMeshes|undefined;
let loading:Promise<void>|undefined;

// Expand shared arrays once per download, before any variants are built.
// The full-colour Cessna uses the original absolute coordinates.
export function decodeAirframes(data:AirframeMeshes){
  for(const mesh of Object.values(data)){
    if(!('delta' in mesh)||!mesh.delta)continue;
    const {xyz,index}=mesh;
    for(let i=3;i<xyz.length;i++)xyz[i]+=xyz[i-3];
    for(let i=1;i<index.length;i++)index[i]+=index[i-1];
    mesh.delta=false;
  }
  return data;
}

export function loadAirframeMeshes() {
  return loading??=(async()=>{
    try{
      const response=await fetchMap(mapAsset('data/airframe-meshes.json'),{signal:AbortSignal.timeout(8000)});
      if(!response.ok)throw new Error(`Airframe mesh data: ${response.status}`);
      meshes=decodeAirframes(await response.json());
    }catch(error){
      loading=undefined;
      throw error;
    }
  })();
}

export function sourceFor(code:string):Aircraft|undefined {
  if(code==='A321'||code==='A21N')return 'A321';
  if(/^A(31[89]|320|19N|20N)$/.test(code))return 'A320';
  if(/^B(73|3[789X]M)/.test(code))return 'B737';
  if(code.startsWith('A33'))return 'A333';
  if(code.startsWith('B74'))return 'B744';
  if(code.startsWith('B76'))return 'B763';
  if(code.startsWith('B75'))return 'B752';
  if(code.startsWith('B77'))return 'B77W';
  if(code.startsWith('B78'))return 'B787';
  if(code.startsWith('A35'))return 'A350';
  if(code==='A388'||code==='A380')return 'A380';
  if(/^AT[47]/.test(code))return 'AT72';
  if(code.startsWith('DH8'))return 'DH8D';
  if(/^LJ(40|45|70|75|[36]\d)$/.test(code))return 'LJ45';
  if(/^(H25[ABC]|HA4T|G150|GALX|F2TH)$/.test(code))return 'H25B';
  if(/^(C(25[A-C]?|5(10|25|[256][0X])|6[58]0|750)|BE40|E(50P|55P|545|550)|PC24|PRM1)$/.test(code))return 'C550';
  if(/^(CRJ2|CL[356]|GL[567XF])/.test(code))return 'CRJ2';
  if(/^(BE20|BE9L|B350)$/.test(code))return 'BE20';
  if(code==='E35L')return 'E35L';
  if(code==='E135'||code==='E145')return 'E145';
  if(eJet(code)||/^E(17|19|2)/.test(code))return 'E175';
  if(code==='C172')return 'c172';
}

const pigments={body:'#fafaf8',fin:'#4e657c',wing:'#cbd2d6',tip:'#cbd2d6',engine:'#ecefed',metal:'#99a6af',
  fan:'#293541',glass:'#1d3548',pane:'#1d3548',rim:'#97a8b3',seam:'#778899'};
export type AirframeSection={part:keyof typeof pigments;start:number;count:number;side:1|-1;glazing?:Float32Array};

// Project before the model is stretched to a specific variant. Both sides
// sample the same two anti-aliased swatches in the existing livery texture.
function glazingUV(part:'glass'|'pane',projection:{slope:number;cabin:number[];screen:number[]},
  xyz:number[],indices:number[],start:number,count:number){
  const {slope,cabin:[first,pitch,w,y,h],screen:[bottom,top,end,lo,hi]}=projection;
  const uv=new Float32Array(count*2);
  const clamp=(t:number)=>Math.max(0,Math.min(1,t));
  for(let i=0;i<count;i++){
    const j=(indices[start+i]%(xyz.length/3))*3;
    const u=slope*xyz[j]-xyz[j+2],v=xyz[j+1];
    if(part==='pane'){
      const du=u-first-Math.round((u-first)/pitch)*pitch;
      uv[2*i]=(1800+120*clamp(.5+du/(2*w)))/2048;
      uv[2*i+1]=1-(244+240*clamp(.5-(v-y)/(2*h)))/1024;
    }else{
      const t=clamp((v-lo)/(hi-lo)),front=bottom+(top-bottom)*t;
      // Anchor the center post even on a curved, multi-facet nose.
      const s=xyz[j]===0?0:clamp((u-front)/(end-front));
      uv[2*i]=(1296+720*s)/2048;
      uv[2*i+1]=1-(756+240*(1-t))/1024;
    }
  }
  return uv;
}

export function modeledAirframe(code:string,length:number,span:number,center:number,radius:number,freight=false) {
  const source=sourceFor(code);
  if(!source||!meshes)return;
  const variant=freight&&(source==='A321'||source==='B737'||source==='B752'||source==='B77W'||source==='A333'||source==='B744'||source==='B763')?`${source}F` as const:source;
  const donor=meshes[variant],{xyz,index}=donor;
  const aircraft=new BufferGeometry(),airliner='sections' in donor;
  const positions=new Float32Array(xyz.length*(airliner?2:1));
  const indices=index.slice();
  const longWing=source==='E175'&&eJet(code)?.[2]===28.65;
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
    // Reserve the outer 85 cm on each neo wing for its swept tip.
    // The E170 donor has nearly vertical tips. Fit the longer E175
    // wing by bending the existing outer panels outwards, leaving the
    // engine stations on the 26 m wing and one continuous tip per side.
    const flare=longWing?Math.max(0,Math.min(1,(x-.477)/.023)):0;
    const reach=code==='A21N'?span*.5*34.1/35.8:longWing?span*.5*(26+2.65*flare)/28.65:span*.5;
    const lateral=x<=width?x*radius/width:radius+(x-width)*(reach-radius)/(.5-width);
    // The CSL Learjet is oversized. Keep its fin 2.88 m above the cabin
    // axis, for 4.39 m total height with the undercarriage extended.
    const height=source==='LJ45'?y/.1598*radius*(2.88/.935):radius*y/donor.radius;
    positions[i]=lateral;
    positions[xyz.length+i]=-lateral;
    positions[i+1]=positions[xyz.length+i+1]=center+height;
    positions[i+2]=positions[xyz.length+i+2]=z*length;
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
      const glazing='glazing' in donor&&(part==='pane'||part==='glass')
        ?glazingUV(part,donor.glazing,xyz,indices,start,count):undefined;
      sections.push({part,start,count,side,glazing});
      ink.set(pigments[part]);
      for(let i=start;i<start+count;i++)ink.toArray(palette,i*3);
      start+=count;
    }
    triangles.setAttribute('color',new BufferAttribute(palette,3));
    triangles.userData.sections=sections;
    triangles.userData.socket=donor.socket;
  }
  triangles.userData.source=source;
  return triangles;
}
