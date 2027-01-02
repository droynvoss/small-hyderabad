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
  const deep=new T.Color(street?'#377956':'#306e56');
  const light=new T.Color(street?'#a7c954':'#91b751');
  const bark=new T.Color('#75523a');
  const woodland=!street&&!site;
  // Forest clusters share vertices within each tuft. Street and campus
  // batches still consume expanded faces for their individual paintwork.
  const indices:number[]=[],shared=new Map<Vertex,number>();
  const guides:T.Vector3[]=[];
  const smooth=new Map<Vertex,T.Vector3>();
  const rand=seededRandom(street?1402:926);
  function triangle(a:Vertex,b:Vertex,c:Vertex,paint?:T.Color){
    for(const v of [a,b,c]){
      if(woodland){
        const index=shared.get(v);
        indices.push(index??vertices.length/3);
        if(index!==undefined)continue;
        shared.set(v,vertices.length/3);
      }
      const [x,y,z,l]=v;
      vertices.push(x,y,z);
      if(paint)colors.push(paint.r*l,paint.g*l,paint.b*l);
      else {
        const sun=T.MathUtils.smoothstep(l,.12,1.1);
        const mix=(soil:number,tip:number)=>T.MathUtils.lerp(soil,tip,sun);
        colors.push(mix(deep.r,light.r),mix(deep.g,light.g),mix(deep.b,light.b));
        if(woodland)continue;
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
  const fork:Vertex=[.03,trunk+.21,.03,1.2];
  for(let i=0;i<3;i++)triangle(foot[i],fork,foot[(i+1)%3],bark);
  // Ground contact belongs to the terrain-following shadow batch. A solid
  // polygon on the trunk clips through sloping lawns and catches sunlight.
  if(close){
    if(spreading||woodland){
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
  }
  function crown(x:number,y:number,z:number,r:number,h:number,n:number,turn:number,blooms=false,tone=1){
    const lo=ring(r,y,.31*tone,n,turn),hi=ring(r*.74,y+h*.69,.74*tone,n,turn+Math.PI/n);
    for(const v of [...lo,...hi]){
      const scale=.895+rand()*.105;
      v[0]=x+v[0]*scale;v[1]+=h*(rand()-.5)*.21;v[2]=z+v[2]*scale;
      v[3]*=.89+rand()*.22;
      if(woodland){
        // The insides of overlapping sprays receive less sky light.
        const exposed=Math.min(1,Math.hypot(v[0],v[2])*1.4);
        v[3]*=.72+.31*exposed;
      }
    }
    join(lo,hi);
    const summit:Vertex=[x-.125*r,y+h,z+.09*r,tone],base:Vertex=[x,y-.42*h,z,.04];
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      // Break the roll of the top into pairs of lighter brush-like facets.
      const glint=i===0||i===1;
      triangle(summit,hi[j],hi[i]);
      if(glint&&!woodland)for(let k=colors.length-9;k<colors.length;k+=3){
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
  const shoulder=trunk+.112,firstLeaf=vertices.length/3;
  if(woodland&&close){
    // Interleave high and low tips on a single rim rather than stacking
    // regular rings. Five overlapping tufts share the same sky direction.
    function tuft(x:number,z:number,r:number,bottom:number,top:number,turn:number,n:number,tone:number){
      const h=top-bottom;
      const summit:Vertex=[x-r*.14,top,z+r*.09,tone];
      const base:Vertex=[x*.86,bottom,z*.85,.055];
      const tips=ring(r,0,0,n,turn);
      for(const [i,v] of tips.entries()){
        const level=(i%2?.43:.57)+rand()*.12;
        const scale=(i%2?.95:.90)+rand()*.05;
        v[0]=x+v[0]*scale;
        v[1]=bottom+h*level;
        v[2]=z+v[2]*scale;
        const edge=Math.min(1,Math.hypot(v[0],v[2])*1.43);
        v[3]=(.27+level*.51+rand()*.16)*(.54+.46*edge)*tone;
      }
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        triangle(summit,tips[j],tips[i]);
        triangle(base,tips[i],tips[j]);
      }
    }
    tuft(-.08,.045,.65,.43,1,.14,8,1.07);
    tuft(.47,.075,.51,.316,.882,.32,7,1.02);
    tuft(-.22,.455,.478,.29,.762,1.86,7,.94);
    tuft(-.46,-.175,.494,.28,.801,3.37,7,.91);
    tuft(.119,-.474,.498,.37,.866,4.92,7,1.03);
  }else if(spreading&&close){
    // Interlocking lobes leave notches of sky along the silhouette. The
    // central spray is raised, so its top is visible between the shoulders.
    crown(-.051,.61,.042,.64,.39,flower?5:6,.26,flower);
    const sprays=flower?4:3;
    for(let i=0;i<sprays;i++){
      const a=i*2*Math.PI/sprays+.21+rand()*.21,w=(flower?.485:.548)+rand()*.081,r=.995-w;
      const bottom=(flower?.485:.448)+rand()*.092;
      crown(Math.cos(a)*r,bottom,Math.sin(a)*r,w,.31+rand()*.085,flower?4:5,a,flower&&(i===1||i===3),.86+i*.075);
    }
  }else if(close){
    // Spend the same 100 canopy triangles on rounder shoulders. A small
    // sunny lobe overlaps the crown, with a cooler one low on the other side.
    crown(-.04,shoulder+.066,.035,.704,1-shoulder-.066,7,.14);
    crown(.49,shoulder+.027,.14,.469,.401,6,.26,false,1.12);
    crown(-.415,shoulder-.013,-.19,.524,.37,6,2.01,false,.84);
    crown(-.185,shoulder+.016,.45,.478,.327,6,1.15,false,.97);
  }else{
    crown(0,shoulder,0,spreading?.99:woodland?.935:.848,1-shoulder,5,.16,flower);
    if(site)crown(.458,shoulder+.012,.136,.512,.389,4,.32,false,.87);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  if(woodland)geometry.setIndex(indices);
  geometry.computeVertexNormals();
  // Blend normals only within each spray. Its small facets catch
  // light together but stay distinct where two sprays overlap.
  const normals=geometry.getAttribute('normal'),start=normals.count-guides.length;
  const normal=new T.Vector3(),lobe=new T.Vector3();
  if(woodland){
    // Blend the normal of each cluster with the whole crown's envelope.
    // The sprays catch the same light without turning into separate balls.
    for(let i=firstLeaf;i<normals.count;i++){
      const p=i*3;
      normal.set(vertices[p],(vertices[p+1]-.53)*2.1,vertices[p+2]).normalize();
      normal.lerp(lobe.fromBufferAttribute(normals,i),.63).normalize();
      normals.setXYZ(i,normal.x,normal.y,normal.z);
    }
    return geometry;
  }
  guides.forEach((g,i)=>g.add(normal.fromBufferAttribute(normals,i+start)));
  for(const g of smooth.values())g.normalize();
  guides.forEach((g,i)=>{
    normal.fromBufferAttribute(normals,i+start).lerp(g,.79).normalize();
    normals.setXYZ(i+start,normal.x,normal.y,normal.z);
  });
  return geometry;
}

// One reusable 39-triangle template for the merged campus batches.
let prototype:T.BufferGeometry|undefined;
const treeTransform=new T.Matrix4(),treeScale=new T.Vector3();
export function siteTree(x:number,y:number,z:number,height:number,tint:T.Color){
  const tree=(prototype??=groveShape(false,true,true)).clone();
  const rgb=tree.getAttribute('color');
  const r=.63+Math.min(.98,tint.r*2.5),g=.55+Math.min(.84,tint.g*1.84),b=.69+Math.min(.86,tint.b*2.6);
  // Leave the trunk's first three triangles in bark colours.
  for(let i=9;i<rgb.count;i++)rgb.setXYZ(i,rgb.getX(i)*r,rgb.getY(i)*g,rgb.getZ(i)*b);
  // One normal transform and vertex pass for the full tree.
  treeTransform.makeRotationY(x*.24+z*.53)
    .scale(treeScale.set(height*.42,height*.89,height*.407)).setPosition(x,y,z);
  return tree.applyMatrix4(treeTransform);
}
