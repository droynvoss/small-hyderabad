import * as T from 'three';
import { seededRandom } from './geo.mjs';

let slopes:T.DataTexture|undefined;

// One tile of short wind waves. Integer wave numbers make the derivatives
// periodic too. Store signed slopes rather than highlights so the camera
// and light can move independently of the wave pattern.
export function rippleSlopes(){
  if(slopes)return slopes;
  const size=128,random=seededRandom(37941);
  const field=new Float32Array(size*size*2);
  const cycle=Float32Array.from({length:size},(_,i)=>Math.sin(i*Math.PI*2/size));
  for(let wave=0;wave<44;wave++){
    const v=3+Math.floor(random()*24);
    const u=Math.round((random()-.5)*v*1.25);
    const phase=Math.floor(random()*size);
    const scale=1/Math.hypot(u,v);
    for(let row=0,i=0;row<size;row++){
      for(let x=0;x<size;x++){
        const height=cycle[(phase+row*v+x*u)&(size-1)]*scale;
        field[i++]+=height*u;
        field[i++]+=height*v;
      }
    }
  }
  const pixels=Uint8Array.from(field,v=>T.MathUtils.clamp(Math.round(127.5+v*10),0,255));
  slopes=new T.DataTexture(pixels,size,size,T.RGFormat);
  slopes.wrapS=slopes.wrapT=T.RepeatWrapping;
  slopes.magFilter=T.LinearFilter;
  slopes.minFilter=T.LinearMipmapLinearFilter;
  slopes.generateMipmaps=true;
  slopes.needsUpdate=true;
  return slopes;
}
