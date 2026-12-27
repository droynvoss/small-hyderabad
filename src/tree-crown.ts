import * as T from 'three';
import { seededRandom } from './geo.mjs';

// A broad, stepped crown replaces the thin stem and round ball silhouette.
// Both levels share the same trunk, shoulders, palette and crown height.
// Extra sprays are baked once per prototype, never animated per tree.
export function groveShape(close:boolean,street:boolean,site=false) {
  type Vertex=[number,number,number,number];
  const vertices:number[]=[],colors:number[]=[];
  const leaf=new T.Color(street?'#467743':'#396f44'),bark=new T.Color('#694935'),shade=new T.Color('#8a996c');
  const rand=seededRandom(street?1402:926);
  function triangle(a:Vertex,b:Vertex,c:Vertex,paint?:T.Color){
    for(const [x,y,z,l] of [a,b,c]){
      vertices.push(x,y,z);
      if(paint)colors.push(paint.r*l,paint.g*l,paint.b*l);
      else colors.push(leaf.r*l*(.60+.66*y),leaf.g*l,leaf.b*l*(1.32-.47*y));
    }
  }
  const trunk=street?.46:.34;
  const ring=(radius:number,y:number,tone:number,n:number,angle:number):Vertex[]=>Array.from({length:n},(_,i)=>{
    const a=i*Math.PI*2/n+angle;
    return [Math.cos(a)*radius,y,Math.sin(a)*radius,tone];
  });
  function join(low:Vertex[],high:Vertex[]){
    for(let i=0;i<low.length;i++){
      const j=(i+1)%low.length;
      triangle(low[i],high[i],low[j]);
      triangle(low[j],high[i],high[j]);
    }
  }
  const foot=ring(.091,-.044,.83,3,0);
  for(let i=0;i<3;i++)triangle(foot[i],[.03,trunk+.21,.03,1.2],foot[(i+1)%3],bark);
  // A low shade skirt gives the crown a contact patch. Its outside edge
  // tucks back into the ground, avoiding a floating disc on uneven slopes.
  if(close){
    const skirt=ring(street?.24:.65,-.016,1,8,.19);
    for(let i=0;i<8;i++)triangle([0,.038,0,.65],skirt[(i+1)%8],skirt[i],shade);
  }
  function crown(x:number,y:number,z:number,r:number,h:number,n:number,turn:number){
    const lo=ring(r,y,.68,n,turn),hi=ring(r*.77,y+h*.63,1.27,n,turn+.38);
    for(const v of [...lo,...hi]){
      const scale=.83+rand()*.17;
      v[0]=x+v[0]*scale;v[1]+=h*(rand()-.5)*.28;v[2]=z+v[2]*scale;
      v[3]*=.84+rand()*.30;
    }
    join(lo,hi);
    const summit:Vertex=[x-.13*r,y+h,z+.12*r,1.62],base:Vertex=[x,y-.48*h,z,.42];
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      triangle(summit,hi[j],hi[i]);
      if(close||site)triangle(base,lo[i],lo[j]);
      else if(i>0&&j>0)triangle(lo[0],lo[i],lo[j]);
    }
  }
  const shoulder=trunk+.112;
  crown(0,shoulder,0,.99,1-shoulder,5,.16);
  if(close||site)for(let i=0;i<(site?1:5);i++){
    const a=i*2.4,r=.50+rand()*.09;
    crown(r*Math.cos(a),shoulder-.04+rand()*.21,r*Math.sin(a),.41,.23+rand()*.07,4,a);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  return geometry;
}

// One reusable 39-triangle template for the merged campus batches.
let prototype:T.BufferGeometry|undefined;
export function siteTree(x:number,y:number,z:number,height:number,tint:T.Color){
  const tree=(prototype??=groveShape(false,true,true)).clone();
  const rgb=tree.getAttribute('color');
  const r=.63+Math.min(.98,tint.r*2.5),g=.55+Math.min(.84,tint.g*1.84),b=.69+Math.min(.86,tint.b*2.6);
  // Leave the trunk's first three triangles in bark colours.
  for(let i=9;i<rgb.count;i++)rgb.setXYZ(i,rgb.getX(i)*r,rgb.getY(i)*g,rgb.getZ(i)*b);
  return tree.scale(height*.42,height*.89,height*.407).rotateY(x*.24+z*.53).translate(x,y,z);
}
