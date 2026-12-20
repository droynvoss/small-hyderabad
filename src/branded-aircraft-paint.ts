import { BufferAttribute, CanvasTexture, SRGBColorSpace, type BufferGeometry, type MeshLambertMaterial } from 'three';
import { drawAirlineArt } from './airline-art.ts';
import type { AirframeSection } from './airframe-mesh';

export type AirframePaintDimensions={center:number;radius:number;half:number;span:number;highWing:boolean;engines:string};

const atlases=new Map<string,{map:CanvasTexture;uses:number}>();

/** Two sides share one texture. Only the lettering reverses, not the nose-to-tail paint. */
function useAtlas(material:MeshLambertMaterial,airline:string){
  let atlas=atlases.get(airline);
  if(!atlas){
    const canvas=document.createElement('canvas');
    canvas.width=1024;
    canvas.height=512;
    const ctx=canvas.getContext('2d');
    if(!ctx)return false;
    ctx.fillStyle='#fff';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.scale(.5,.5);
    drawAirlineArt(ctx,airline,1);
    ctx.translate(0,512);
    drawAirlineArt(ctx,airline,-1);
    const map=new CanvasTexture(canvas);
    map.colorSpace=SRGBColorSpace;
    map.anisotropy=4;
    atlas={map,uses:0};
    atlases.set(airline,atlas);
  }
  atlas.uses++;
  material.map=atlas.map;
  material.needsUpdate=true;
  function release(){
    material.removeEventListener('dispose',release);
    if(atlas&&--atlas.uses===0){
      atlas.map.dispose();
      atlases.delete(airline);
    }
  }
  material.addEventListener('dispose',release);
  return true;
}

/** Only explicitly marked skin, nacelle and fin faces receive paint. The bevels,
 * glazing, intake interiors, wheels and horizontal stabilizers stay unpainted. */
export function applyReferenceLivery(geometry:BufferGeometry,material:MeshLambertMaterial,airline:string,
  {center,radius,half,engines}:AirframePaintDimensions,sections:AirframeSection[]){
  if(typeof document==='undefined'||!useAtlas(material,airline))return false;
  const p=geometry.getAttribute('position'),colors=geometry.getAttribute('color');
  const uv=new BufferAttribute(new Float32Array(p.count*2),2);
  for(let i=0;i<p.count;i++)uv.setXY(i,.75,.625); // white swatch
  for(const {part,start,count,side} of sections){
    if(part!=='fin'&&part!=='body'&&part!=='engine')continue;
    const chords=new Map<number,{front:number;back:number}>();
    let low=Infinity,high=-Infinity;
    if(part==='fin')for(let i=start;i<start+count;i++){
      const y=p.getY(i),z=p.getZ(i),chord=chords.get(y)??{front:z,back:z};
      chord.front=Math.max(chord.front,z);
      chord.back=Math.min(chord.back,z);
      chords.set(y,chord);
      low=Math.min(low,y);
      high=Math.max(high,y);
    }
    for(let i=start;i<start+count;i++){
      const y=p.getY(i),z=p.getZ(i);
      let u=675,v=375;
      if(part==='body'){
        u=Math.max(2,Math.min(2046,1024*(1-z/half)));
        // Keep titles above both rows on the A380.
        const height=(y-center)/radius;
        v=Math.max(3,Math.min(197,engines==='four'?135-112*height:100-100*height));
      }else if(part==='fin'){
        const {front,back}=chords.get(y)!;
        const t=(y-low)/(high-low),s=(front-z)/(front-back);
        u=4+300*t+(504-300*t)*s;
        v=508-284*t;
      }
      colors.setXYZ(i,1,1,1);
      uv.setXY(i,u/2048,1-(v+(side===1?0:512))/1024);
    }
  }
  colors.needsUpdate=true;
  geometry.setAttribute('uv',uv);
  return true;
}
