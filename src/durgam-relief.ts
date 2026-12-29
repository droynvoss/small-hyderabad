import {BufferGeometry,Color,Float32BufferAttribute} from 'three';
import type {SiteArt} from './site-model-kit';

// Broad granite shoulders behind the walking track. Heights here are
// small additions to the DEM, tapering to zero before roads and buildings.
const ridges=[
  [-843,-243,9.8,2.18],[-844,-252,7.05,1.19],[-843,-268,5.05,1.1],
  [-835,-273,6.7,1.48],[-830,-278,2.97,.85],[-835,-239,7,1.52],
  [-821,-236,4.61,.82],[-778,-238,2.65,.6],[-778,-289,6.14,1.17],
  [-805,-330,4.7,.48],
];

export function relief(x:number,z:number){
  let height=0;
  for(const [u,v,r,h] of ridges){
    const t=1-((x-u)**2+(z-v)**2)/(r*r);
    if(t>0)height+=h*t*t;
  }
  return height;
}

export function* graniteSlopes(art:SiteArt){
  // Each cell belongs to one ridge even where the slopes merge.
  const done=new Set<number>(),step=.68;
  const leaf=new Color('#648159'),soil=new Color('#889475'),color=new Color();
  for(const [u,v,r] of ridges){
    const positions:number[]=[],colors:number[]=[],indices:number[]=[],corners=new Map<number,number>();
    const corner=(i:number,j:number)=>{
      const key=i*1024+j,known=corners.get(key);
      if(known!==undefined)return known;
      const index=positions.length/3;
      corners.set(key,index);
      const x=i*step,z=j*step,h=relief(x,z);
      // TerrainField leaves .36 units of headroom for overlays. Sink
      // the rim through that offset instead of leaving a raised lip.
      const skirt=.38*Math.max(0,1-h*4)**2;
      positions.push(x,art.floor(x,z)+h-.026-skirt,z);
      // Feather the edge into the base terrain so the mesh grid never
      // reads as a staircase from the other side of the water.
      const tone=.87+.08*Math.sin(i*.34+j*.59)+.05*Math.cos(i*.79-j*.28);
      color.copy(soil).lerp(leaf,Math.min(1,h*2.25)).multiplyScalar(tone);
      colors.push(color.r,color.g,color.b);
      return index;
    };
    for(let j=Math.floor((v-r)/step);j<=(v+r)/step;j++){
      for(let i=Math.floor((u-r)/step);i<=(u+r)/step;i++){
        const key=i*1024+j;
        if(done.has(key)||Math.hypot((i+.5)*step-u,(j+.5)*step-v)>r+.5)continue;
        done.add(key);
        const a=corner(i,j),b=corner(i+1,j),c=corner(i+1,j+1),d=corner(i,j+1);
        indices.push(a,d,c,a,c,b);
      }
    }
    const mesh=new BufferGeometry();
    mesh.setAttribute('position',new Float32BufferAttribute(positions,3));
    mesh.setAttribute('color',new Float32BufferAttribute(colors,3));
    mesh.setIndex(indices);
    mesh.computeVertexNormals();
    art.coloredGeometry(mesh,'ground');
    yield;
  }
}
