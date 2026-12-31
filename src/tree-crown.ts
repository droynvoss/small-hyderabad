import * as T from 'three';
import { seededRandom } from './geo.mjs';

// A broad, stepped crown replaces the thin stem and round ball silhouette.
// Both levels share the same trunk, shoulders, palette and crown height.
// Extra sprays are baked once per prototype, never animated per tree.
export function groveShape(close:boolean,street:boolean,site=false,form:'standard'|'rain'|'flower'='standard') {
  type Vertex=[number,number,number,number];
  const vertices:number[]=[],colors:number[]=[];
  // Keep the blue-green shadow and the yellow-green tips in separate
  // pigments. Scaling a single green left the underside almost black.
  const spreading=form!=='standard',flower=form==='flower';
  const deep=new T.Color(street?'#35744c':'#2c654e');
  const light=new T.Color(street?'#89b65c':'#78a259');
  const bark=new T.Color('#75523a'),shade=new T.Color('#a6b791');
  const guides:T.Vector3[]=[];
  const smooth=new Map<Vertex,T.Vector3>();
  const rand=seededRandom(street?1402:926);
  function triangle(a:Vertex,b:Vertex,c:Vertex,paint?:T.Color){
    for(const v of [a,b,c]){
      const [x,y,z,l]=v;
      vertices.push(x,y,z);
      if(paint)colors.push(paint.r*l,paint.g*l,paint.b*l);
      else {
        const sun=T.MathUtils.smoothstep(l,.12,1.1);
        const mix=(soil:number,tip:number)=>T.MathUtils.lerp(soil,tip,sun);
        colors.push(mix(deep.r,light.r),mix(deep.g,light.g),mix(deep.b,light.b));
        let guide=smooth.get(v);
        if(!guide)smooth.set(v,guide=new T.Vector3());
        guides.push(guide);
      }
    }
  }
  const trunk=spreading?.33:street?.395:.325;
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
    if(spreading){
      // Split the bole into two tapering forks below the umbrella.
      for(const sign of [-1,1]){
        const tip:Vertex=[sign*.49,.56,sign*.12,1.2];
        const base=ring(.063,.25,1,3,.2);
        for(let i=0;i<3;i++)triangle(base[i],tip,base[(i+1)%3],bark);
      }
    }
    // Aerial roots carry the low shoulders of the banyan. Reuse the
    // triangle allowance of the fifth spray, staying inside the verge.
    if(form==='rain')for(let k=0;k<4;k++){
      const a=k*Math.PI/2+.31,r=.29+(k%3)*.063;
      const x=Math.cos(a)*r,z=Math.sin(a)*r;
      const roots=ring(.028,-.018,.91,3,a);
      for(const p of roots){p[0]+=x;p[2]+=z;}
      const limb:Vertex=[x*1.09,.606,z*1.09,1.12];
      for(let i=0;i<3;i++)triangle(roots[i],limb,roots[(i+1)%3],bark);
    }
    const sides=spreading?6:8;
    const skirt=ring(street?.51:.69,-.019,1,sides,.19);
    skirt.forEach((v,i)=>{v[0]*=.9+.1*Math.sin(i*1.84);v[2]*=.84+.16*Math.cos(i*2.1);});
    for(let i=0;i<sides;i++)triangle([0,.022,0,.81],skirt[(i+1)%sides],skirt[i],shade);
  }
  function crown(x:number,y:number,z:number,r:number,h:number,n:number,turn:number,blooms=false){
    const lo=ring(r,y,.27,n,turn),hi=ring(r*.79,y+h*.63,.66,n,turn+.46);
    for(const v of [...lo,...hi]){
      const scale=.83+rand()*.17;
      v[0]=x+v[0]*scale;v[1]+=h*(rand()-.5)*.28;v[2]=z+v[2]*scale;
      v[3]*=.82+rand()*.34;
    }
    join(lo,hi);
    const summit:Vertex=[x-.19*r,y+h,z+.09*r,1],base:Vertex=[x,y-.42*h,z,.04];
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      // Break the roll of the top into pairs of lighter brush-like facets.
      const glint=i===0||i===1;
      triangle(summit,hi[j],hi[i]);
      if(glint)for(let k=colors.length-9;k<colors.length;k+=3){
        colors[k]*=1.17;colors[k+1]*=1.095;
      }
      if(blooms&&i!==2){
        // Ochre and vermilion bracts catch light on the highest sprays.
        const k=colors.length-9;
        colors[k]=.98;colors[k+1]=.35;colors[k+2]=.055;
        if(i===0||j===1){
          colors[k+3]=.87;colors[k+4]=.085;colors[k+5]=.033;
        }
      }
      if(close||site)triangle(base,lo[i],lo[j]);
      else if(i>0&&j>0)triangle(lo[0],lo[i],lo[j]);
    }
  }
  const shoulder=trunk+.112;
  if(spreading&&close){
    // Interlocking lobes leave notches of sky along the silhouette. The
    // central spray is raised, so its top is visible between the shoulders.
    crown(-.051,.61,.042,.60,.39,4,.26,flower);
    const sprays=flower?5:4;
    for(let i=0;i<sprays;i++){
      const a=i*2*Math.PI/sprays+.21+rand()*.21,w=(flower?.426:.535)+rand()*.086,r=.995-w;
      const bottom=(flower?.485:.448)+rand()*.092;
      crown(Math.cos(a)*r,bottom,Math.sin(a)*r,w,.31+rand()*.085,4,a,flower&&(i===1||i===4));
    }
  }else crown(0,shoulder,0,spreading?.99:.805,1-shoulder,5,.16,flower);
  if(!spreading&&(close||site))for(let i=0;i<(site?1:5);i++){
    const a=i*Math.PI*.4+(rand()-.5)*.31;
    const width=.36+rand()*.15,r=.962-width;
    const y=shoulder+(i%2?.14:-.025)+rand()*.067;
    crown(r*Math.cos(a),y,r*Math.sin(a),width,Math.min(.995-y,.248+rand()*.146),4,a);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  // Blend normals only within each spray. Its small facets catch
  // light together but stay distinct where two sprays overlap.
  const normals=geometry.getAttribute('normal'),start=normals.count-guides.length;
  const normal=new T.Vector3();
  guides.forEach((g,i)=>g.add(normal.fromBufferAttribute(normals,i+start)));
  for(const g of smooth.values())g.normalize();
  guides.forEach((g,i)=>{
    normal.fromBufferAttribute(normals,i+start).lerp(g,.69).normalize();
    normals.setXYZ(i+start,normal.x,normal.y,normal.z);
  });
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
