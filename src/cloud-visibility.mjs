import {pointInPolygon} from './geo.mjs';

/** A padded viewport can only be clear if the boundary never enters it. */
export function cloudViewportClear([west,north,east,south],boundary,padding) {
  if(boundary.length<3||!pointInPolygon((west+east)/2,(north+south)/2,boundary))return false;
  for(let i=0;i<boundary.length;i++){
    const [x,z]=boundary[i],[a,b]=boundary[(i+1)%boundary.length];
    if(Math.min(x,a)<=east+padding&&Math.max(x,a)>=west-padding&&
       Math.min(z,b)<=south+padding&&Math.max(z,b)>=north-padding)return false;
  }
  return true;
}
