import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {AirframeSection} from './airframe-mesh';

// Airbus C295 transport brochure, dimensions with winglets. Metres, +Z forward.
// The raised aft underside leads into the cargo ramp below the low tailplane.
export function transportModel(units:number,center:number){
  const parts:T.BufferGeometry[]=[],sections:AirframeSection[]=[];
  const skin='#89949d',dark='#313b43',glass='#253c49';
  let start=0;
  function add(input:T.BufferGeometry,hex:string,part?:AirframeSection['part'],side:1|-1=1){
    const g=input.index?input.toNonIndexed():input;
    g.deleteAttribute('uv');
    const n=g.attributes.position.count;
    const color=new T.Color(hex),array=new Float32Array(n*3);
    for(let i=0;i<array.length;i+=3)color.toArray(array,i);
    g.setAttribute('color',new T.BufferAttribute(array,3));
    if(part)sections.push({part,start,count:n,side});
    parts.push(g);
    start+=n;
  }
  function panel(points:number[][],depth:number,across=false){
    const path=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)));
    const g=new T.ExtrudeGeometry(path,{depth,bevelEnabled:false}).translate(0,0,-depth/2);
    return across?g.rotateY(-Math.PI/2):g.rotateX(Math.PI/2);
  }
  const rings=[[-12.25,.04,1.39],[-10.6,.46,1.24],[-8.2,.94,.81],[-6.1,1.26,.33],
    [-4.4,1.43,0],[7.65,1.43,0],[8.93,1.36,-.02],[9.95,1.14,-.19],
    [10.43,.96,-.33],[11.5,.72,-.39],[12,.44,-.41],[12.25,0,-.43]];
  for(const s of [1,-1] as const){
    const body=new T.LatheGeometry(rings.map(([z,r])=>new T.Vector2(r,z)),12,s===1?0:Math.PI,Math.PI).rotateX(Math.PI/2);
    const p=body.attributes.position;
    for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+rings[i%rings.length][2]);
    body.computeVertexNormals();
    add(body,skin,'body',s);
    const half=(points:number[][])=>points.map(([x,z])=>[s*x,z]);
    add(panel(half([[0,3.28],[5.1,3.22],[13.59,2.27],[13.59,1.06],[5,-.79],[0,-.89]]),.27).translate(0,1.33,0),skin);
    add(panel([[1.05,1.25],[2.3,1.25],[1.65,2.74],[1.04,2.7]],.083,true)
      .rotateZ(-s*.14).translate(s*13.39,0,0),skin);
    add(panel(half([[0,-7.54],[5.12,-10],[5.08,-11.29],[0,-10.73]]),.16).translate(0,1.68,0),skin);
    add(new T.SphereGeometry(1,16,8).scale(.58,.61,3.22).translate(1.28*s,-.87,-.98),'#77838e');
    const x=s*4.47;
    add(new T.CylinderGeometry(.66,.45,4.13,16).rotateX(Math.PI/2).translate(x,1.04,2.22),skin);
    add(new T.CylinderGeometry(.44,.42,.51,14).rotateX(Math.PI/2).translate(x,1.04,4.42),dark);
    add(new T.ConeGeometry(.34,.76,16).rotateX(Math.PI/2).translate(x,1.04,4.98),skin);
    add(new T.SphereGeometry(1,12,6).scale(.33,.16,.26).translate(x,.57,4.23),dark);
    for(const z of [6.24,5.52,4.8,4.08,3.36,2.64,-.1,-.82,-1.54,-2.26,-2.98,-3.7])
      add(new T.SphereGeometry(1,8,5).scale(.048,.224,.135).translate(1.426*s,.037,z),glass);
    for(const [dx,y,z,w,h,rot] of [[.46,.49,10.2,.86,.56,.48],[1.04,.5,9.53,.8,.56,1.03],[1.29,.52,8.76,.61,.54,1.37]]){
      add(new T.BoxGeometry(w,h,.045).rotateX(-.48).rotateY(rot*s).translate(dx*s,y,z),glass);
    }
  }
  add(new T.SphereGeometry(1,16,8).scale(.5,.48,.44).translate(0,-.42,11.87),dark);
  add(panel([[-11.55,1.41],[-11.95,6.19],[-10.43,6.19],[-8.46,2.53],[-6.55,1.52]],.22,true),skin);
  const geometry=mergeGeometries(parts)!.scale(units,units,units).translate(0,center,0);
  geometry.userData={source:'C295',sections,socket:[-.095,-.88]};
  return geometry;
}

const propellers=new WeakMap<T.Object3D,T.Mesh[]>();
export function attachTransportProps(model:T.Mesh,units:number,center:number){
  const blade=new T.Shape([[-.09,.27],[-.15,.91],[-.09,1.84],[.04,1.9],[.137,1.24],[.092,.28]].map(([x,y])=>new T.Vector2(x,y)));
  const geometry=mergeGeometries(Array.from({length:6},(_,i)=>
    new T.ShapeGeometry(blade).rotateZ(i*Math.PI/3)))!.scale(units,units,units);
  const material=new T.MeshLambertMaterial({color:'#29333b',side:T.DoubleSide});
  model.geometry.addEventListener('dispose',()=>{
    propellers.delete(model);
    geometry.dispose();
    material.dispose();
  });
  const blades=[-1,1].map(side=>{
    const rotor=new T.Mesh(geometry,material);
    rotor.position.set(side*4.47*units,center+1.04*units,4.68*units);
    model.add(rotor);
    return rotor;
  });
  propellers.set(model,blades);
}

export function spinTransportProps(model:T.Mesh,seconds:number){
  const props=propellers.get(model);
  if(props)for(const rotor of props)rotor.rotation.z=seconds*16;
}
