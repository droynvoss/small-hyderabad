import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Metres, forward +Z. The hubs, saddle and grips match the rider's pedal poses.
// Each paint scheme costs one shared mesh for riders. Docks bake copies into
// their existing scenery batches, without requesting the animated rider asset.
type Paint='teal'|'rust'|'ochre';
const frames=new Map<Paint,T.BufferGeometry>();
export function cycleFrame(paint:Paint){
  const cached=frames.get(paint);
  if(cached)return cached;
  const enamel={teal:'#18a8a0',rust:'#df6740',ochre:'#e9ae32'}[paint];
  const rubber='#252c33',silver='#bbc6c4',slate='#424e50';
  const parts:T.BufferGeometry[]=[];
  const add=(geometry:T.BufferGeometry,color:string)=>{
    const tint=new T.Color(color);
    const colors=new Float32Array(3*geometry.getAttribute('position').count);
    for(let i=0;i<colors.length;i+=3)tint.toArray(colors,i);
    geometry.setAttribute('color',new T.BufferAttribute(colors,3));
    geometry.deleteAttribute('uv');
    parts.push(geometry);
  };
  const block=(x:number,y:number,z:number,w:number,h:number,d:number,color:string)=>
    add(new T.BoxGeometry(w,h,d).translate(x,y,z),color);
  const rod=(a:number,b:number,c:number,d:number,r:number,color:string,x=0)=>{
    const shaft=new T.CylinderGeometry(r,r,Math.hypot(c-a,d-b),5,1,true);
    add(shaft.rotateX(Math.atan2(c-a,d-b)).translate(x,(b+d)/2,(a+c)/2),color);
  };
  for(const z of [-.51,.54]){
    add(new T.TorusGeometry(.32,.026,5,20).rotateY(Math.PI/2).translate(0,.346,z),rubber);
    add(new T.TorusGeometry(.289,.012,3,20).rotateY(Math.PI/2).translate(0,.346,z),silver);
    for(let j=0;j<6;j++){
      const a=j*Math.PI/6,dz=.29*Math.cos(a),dy=.29*Math.sin(a);
      rod(z-dz,.346-dy,z+dz,.346+dy,.0055,silver);
    }
    block(0,.346,z,.139,.057,.057,slate);
  }
  for(const side of [-1,1]){
    rod(-.51,.346,0,.28,.015,enamel,side*.048);
    rod(-.51,.346,-.12,.76,.014,enamel,side*.048);
    rod(.54,.346,.487,.712,.018,slate,side*.047);
    rod(-.51,.346,-.62,.727,.009,slate,side*.052);
    block(side*.226,1.006,.543,.116,.044,.043,rubber);
  }
  rod(0,.28,-.12,.875,.026,slate);
  rod(0,.28,.491,.689,.032,enamel);
  rod(-.099,.694,.483,.792,.024,enamel);
  rod(.491,.68,.45,.98,.027,enamel);
  rod(.45,.98,.545,1.006,.02,silver);
  block(0,1.006,.543,.428,.028,.032,silver);
  block(0,.868,-.104,.15,.051,.234,rubber);
  block(0,.725,-.54,.148,.026,.37,slate);
  block(0,.726,-.74,.074,.046,.021,'#ed5034');
  block(0,.89,.503,.062,.049,.055,'#fff4b5');
  add(new T.TorusGeometry(.094,.016,4,10).rotateY(Math.PI/2).translate(.068,.28,0),slate);
  rod(-.51,.328,0,.184,.009,slate,.068);
  rod(-.51,.371,0,.372,.009,slate,.068);
  const frame=mergeGeometries(parts);
  for(const part of parts)part.dispose();
  frames.set(paint,frame);
  return frame;
}
