import { BufferAttribute, CanvasTexture, Color, SRGBColorSpace, type BufferGeometry, type MeshLambertMaterial } from 'three';
import { drawAirlineArt, drawGlazing } from './airline-art.ts';
import type { AirframeSection } from './airframe-mesh';

export type AirframePaintDimensions={code?:string;center:number;radius:number;half:number;span:number;highWing:boolean;engines:string};

// Portion of each engine section occupied by the outer cowling, measured
// from the intake. The rest contains the pylon or the much narrower exhaust.
const cowling:Readonly<Record<string,number>>={A320:.53,B737:.87,B787:.77,B77W:.47,
  A333:.63,A350:.77,E175:.66,AT72:.84};

const atlases=new Map<string,{map:CanvasTexture;uses:number}>();

/** Two sides share one texture. Only the lettering reverses, not the nose-to-tail paint. */
function useAtlas(material:MeshLambertMaterial,airline:string){
  if(airline==='Thai AirAsia')airline='AirAsia';
  let atlas=atlases.get(airline);
  if(!atlas){
    const canvas=document.createElement('canvas');
    const compact=['Executive','Citation','King Air','Legacy'].includes(airline);
    const exhibit=airline==='Airbus A380'||airline==='Boeing 777-9';
    canvas.width=compact?512:exhibit?2048:1024;
    canvas.height=canvas.width/2;
    const ctx=canvas.getContext('2d');
    if(!ctx)return false;
    ctx.fillStyle='#fff';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.scale(canvas.width/2048,canvas.width/2048);
    drawAirlineArt(ctx,airline,1);
    ctx.save();
    ctx.translate(0,512);
    drawAirlineArt(ctx,airline,-1);
    ctx.restore();
    if(compact)drawGlazing(ctx);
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
 * intake interiors, wheels and horizontal stabilizers stay unpainted. */
export function applyReferenceLivery(geometry:BufferGeometry,material:MeshLambertMaterial,airline:string,
  {code,center,radius,half,span,engines}:AirframePaintDimensions,sections:AirframeSection[],tipColor?:string){
  if(airline==='IndiGo'&&geometry.userData.source==='AT72')airline='IndiGo ATR';
  if(airline==='Malaysia Airlines'){
    if(code==='B38M')airline='Malaysia Airlines MAX';
    else if(geometry.userData.source!=='B737')airline='Malaysia Airlines Wide';
  }
  if(typeof document==='undefined'||!useAtlas(material,airline))return false;
  const p=geometry.getAttribute('position'),colors=geometry.getAttribute('color');
  const uv=new BufferAttribute(new Float32Array(p.count*2),2);
  const continuous=!!tipColor;
  const winglet=tipColor?new Color(tipColor):undefined;
  const whiteU=continuous?.05:.75,whiteV=continuous?.96:.625;
  for(let i=0;i<p.count;i++)uv.setXY(i,whiteU,whiteV);
  for(const {part,start,count,side,glazing} of sections){
    if(part==='rim'&&airline==='MRO Air India 2007'){
      // Tint the actual surrounds so the red outlines stay on the glazing.
      const surround=new Color('#a32634');
      for(let i=start;i<start+count;i++)if(p.getZ(i)<half*.81)
        colors.setXYZ(i,surround.r,surround.g,surround.b);
    }
    if(glazing){
      uv.array.set(glazing,start*2);
      for(let i=start;i<start+count;i++)colors.setXYZ(i,1,1,1);
      continue;
    }
    if(winglet&&(part==='tip'||part==='wing')){
      // Only tint winglets, never the entire horizontal lifting surface.
      const {source}=geometry.userData;
      for(let i=start;i<start+count;i+=3){
        // A long triangle can reach the tip from mid-wing. Paint only
        // complete tip facets so an isolated vertex cannot leave a streak.
        if(part!=='tip'){
          if(source!=='B737'&&source!=='A320'&&source!=='E175')break;
          const x=Math.min(Math.abs(p.getX(i)),Math.abs(p.getX(i+1)),Math.abs(p.getX(i+2)));
          const y=Math.max(p.getY(i),p.getY(i+1),p.getY(i+2));
          if(x<span*.94||y<center+radius*.22)continue;
        }
        for(let j=i;j<i+3;j++)colors.setXYZ(j,winglet.r,winglet.g,winglet.b);
      }
    }
    if(part==='wing'&&airline==='Legacy'){
      // Use the fin pigment on the swept tips, leaving the wing surface clean.
      for(let i=start;i<start+count;i++)if(Math.abs(p.getX(i))>half*.766){
        colors.setXYZ(i,1,1,1);
        uv.setXY(i,.19,1-(270+(side===1?0:512))/1024);
      }
    }
    if(part!=='fin'&&part!=='body'&&part!=='engine')continue;
    if(continuous){
      // Project the body and fin in the same coordinates. Independently
      // stretching paint to the fin chord makes a second, offset tail stripe.
      let top=-Infinity,bottom=Infinity,front=-Infinity,back=Infinity;
      if(part==='engine')for(let i=start;i<start+count;i++){
        top=Math.max(top,p.getY(i));bottom=Math.min(bottom,p.getY(i));
        front=Math.max(front,p.getZ(i));back=Math.min(back,p.getZ(i));
      }
      const doubleDeck=geometry.userData.source==='A380'&&(part==='body'||(part==='fin'&&airline==='Airbus A380'));
      const chord=Math.max(.0001,front-back)*(cowling[geometry.userData.source]??1);
      for(let i=start;i<start+count;i++){
        const y=p.getY(i),z=p.getZ(i);
        // The A380's upper cabin windows must stay below the wordmark.
        const deck=doubleDeck?(airline==='Airbus A380'?28:Math.max(0,Math.min(1,z/half*8))*28):0;
        const u=part==='engine'?420+410*Math.min(1,(front-z)/chord):Math.max(2,Math.min(2046,1024*(1-z/half)));
        const v=part==='engine'?44+156*(top-y)/Math.max(.0001,top-bottom):Math.max(4,Math.min(508,390+deck-80*(y-center)/radius));
        colors.setXYZ(i,1,1,1);
        uv.setXY(i,u/2048,1-(v+(side===1?0:512))/1024);
      }
      continue;
    }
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
        const t=(y-low)/(high-low),s=front===back?.5:(front-z)/(front-back);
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
