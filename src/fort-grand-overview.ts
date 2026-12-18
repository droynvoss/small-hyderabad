import * as T from 'three';
import { fortGrandPoint, fortGrandTurn } from './fort-grand-roads';
import { previewBatch } from './preview-batch';

// One colour batch per site. These silhouettes share the detailed models'
// local coordinates without loading the close-up artwork or its textures.
export function* fortGrandOverview(elevation:(x:number,z:number)=>number){
  const {shape,tree,finish}=previewBatch(elevation,fortGrandPoint,fortGrandTurn);
  shape(.44,0,14.2,6.24,.095,-.02,'#dbc8a9');
  shape(-.26,.26,7.07,4.55,.094,.035,'#51bfd5');
  shape(4.07,.4,1.44,3.44,.09,.04,'#68c7d6');
  shape(-3.62,-1.15,1.53,1.88,1.87,.13,'#d69142');
  for(let i=0;i<3;i++)shape(-.42,-1.88+i*.61,5.72,.34,.26,.59+i*.16,i===1?'#ffbe42':'#308ba8');
  shape(6.24,-2.35,1.29,.96,.48,.07,'#b86a42');
  for(let i=0;i<11;i++)tree(-5.82+i*1.22,2.7,i);
  yield finish('escape-water-park');

  shape(-.03,15,12.36,19.7,.09,-.02,'#82a15d');
  shape(0,17.6,6.6,1.1,1.25,.07,'#be8b60');
  shape(5.05,17.07,1.76,7.6,1.18,.07,'#d3aa79');
  for(const side of [-1,1]){
    shape(side*2.49,20.73,1.18,3,.74,.07,'#bc784b');
    shape(side*2.02,10,3.39,8.2,.06,.072,'#69934e');
    for(let i=0;i<12;i++)tree(side*5.89,6.5+i*1.52,i);
  }
  yield finish('fort-grand');

  for(let j=0;j<62;j++){
    const angle=j*2.4,r=Math.sqrt(j/62);
    const u=44+7.64*r*Math.cos(angle),v=-4.82+5.93*r*Math.sin(angle);
    if(Math.hypot(u-43.4,v+6.86)>1.26&&Math.hypot(u-48.5,v+4.51)>1.26)tree(u,v,j);
  }
  for(const [u,v] of [[43.4,-6.86],[48.5,-4.51]])shape(u,v,1.34,1.34,.95,.02,'#af6848');
  yield finish('panchavati-park');
}

// Feather the shallow margin into the ground. The outer edge has zero
// opacity and the strip stays below the pavement at each crossing.
export function inletVerge(edges:number[][][],elevation:(x:number,z:number)=>number){
  const points:number[]=[],colors:number[]=[],indices:number[]=[];
  const ink=new T.Color('#627b55');
  for(const line of edges){
    const last=line.length-1,loop=line[0]===line[last];
    for(let i=0;i<=last;i++){
      const [x,z]=line[i],[a,b]=line[i?i-1:loop?last-1:0],[u,v]=line[i<last?i+1:loop?1:last];
      const length=Math.hypot(u-a,v-b)||1,dx=(b-v)/length,dz=(u-a)/length;
      const fade=loop?1:Math.min(1,i/7,(last-i)/7,Math.max(0,(1572-z)/28));
      const index=points.length/3;
      for(const offset of [-.14,0,(.77+.23*Math.sin(x+z)) * fade]){
        const px=x+dx*offset,pz=z+dz*offset;
        points.push(px,elevation(px,pz)+.054,pz);
        colors.push(ink.r,ink.g,ink.b,offset===0?.64*fade:0);
      }
      if(i)for(let j=index;j<=index+1;j++)indices.push(j-3,j,j+1,j-3,j+1,j-2);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  geometry.setIndex(indices);
  const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide});
  material.forceSinglePass=true;
  return new T.Mesh(geometry,material);
}
