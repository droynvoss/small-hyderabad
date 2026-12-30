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
  // Each waterline wraps from the nose centreline to the cylindrical cabin.
  // The sill and brow form the actual boundary of the windshield opening.
  const rows=[
    [-1.43, 0,9.28, 0,9.18, 0,8.85, 0,8.32],
    [-1.33, 0,10.57, .27,10.41, .44,9.83, .51,8.86],
    [-1.12, 0,11.45, .39,11.26, .69,10.49, .86,9.23],
    [-.84, 0,11.99, .48,11.79, .91,10.84, 1.12,9.18],
    [-.51, 0,12.13, .55,12.07, 1.03,11.15, 1.27,9.56],
    [-.27, 0,12.08, .57,12.01, 1.10,11.13, 1.34,9.51],
    [-.06, 0,11.93, .64,11.74, 1.14,10.94, 1.39,9.39],
    [.12, 0,11.32, .74,11.07, 1.21,10.46, 1.37,9.36],
    [.25, 0,10.82, .76,10.61, 1.24,9.96, 1.37,9.13],
    [.91, 0,10.29, .59,10.12, .94,9.69, 1.07,9.02],
    [1.08, 0,10.08, .51,9.96, .79,9.55, .92,8.91],
    [1.26, 0,9.71, .36,9.57, .57,9.26, .66,8.77],
    [1.38, 0,9.19, .18,9.10, .3,8.88, .355,8.51],
    [1.43, 0,8.53, 0,8.46, 0,8.25, 0,8.02],
  ];
  const barrel=[[7.65,1.43,0],[-4.4,1.43,0],[-6.1,1.26,.33],[-8.2,.94,.81],[-10.6,.46,1.24],[-12.25,.01,1.39]];
  for(const s of [1,-1] as const){
    const vertices:T.Vector3[]=[],indices:number[]=[];
    const stride=4+barrel.length;
    for(const [y,...line] of rows){
      for(let i=0;i<line.length;i+=2)vertices.push(new T.Vector3(s*line[i],y,line[i+1]));
      const v=y/1.43;
      for(const [z,r,h] of barrel)vertices.push(new T.Vector3(s*r*Math.sqrt(1-v*v),h+r*v,z));
    }
    const panes:number[]=[],frames:number[]=[],reflections:number[]=[];
    function quad(buffer:number[],a:T.Vector3,b:T.Vector3,c:T.Vector3,d:T.Vector3){
      for(const v of s===1?[a,b,c,a,c,d]:[a,d,c,a,c,b])buffer.push(v.x,v.y,v.z);
    }
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<stride-1;i++){
      const a=j*stride+i,b=a+1,c=b+stride,d=a+stride;
      if(j===8&&i<3){
        const border=[a,b,c,d].map(k=>vertices[k]);
        const centre=border.reduce((p,q)=>p.add(q),new T.Vector3()).multiplyScalar(.25);
        const window=border.map(p=>p.clone().lerp(centre,.105));
        for(let k=0;k<4;k++){
          const next=(k+1)%4;
          quad(frames,border[k],border[next],window[next],window[k]);
        }
        const left=window[3].clone().lerp(window[0],.23);
        const right=window[2].clone().lerp(window[1],.13);
        quad(reflections,left,right,window[2],window[3]);
        quad(panes,window[0],window[1],right,left);
      }else indices.push(...(s===1?[a,b,c,a,c,d]:[a,d,c,a,c,b]));
    }
    const body=new T.BufferGeometry().setFromPoints(vertices).setIndex(indices);
    body.computeVertexNormals();
    const normals=body.attributes.normal;
    for(let i=0;i<vertices.length;i++)if(vertices[i].x===0)normals.setX(i,0);
    body.normalizeNormals();
    add(body,skin,'body',s);
    for(const [points,tint] of [[frames,'#818c96'],[panes,'#1b3444'],[reflections,'#385465']] as const){
      const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3));
      g.computeVertexNormals();
      add(g,tint);
    }
    const half=(points:number[][])=>points.map(([x,z])=>[s*x,z]);
    // Taper thickness and camber continuously to the winglet.
    const wing:T.Vector3[]=[],faces:number[]=[];
    const foil=[[0,0],[.04,.31],[.22,.52],[.48,.39],[.8,.17],[1,.035],[1,-.04],[.64,-.22],[.19,-.32],[.04,-.21]];
    for(const [x,lead,trail,y,thickness] of [[0,3.26,-.89,1.31,.54],[5.1,3.22,-.79,1.31,.47],
      [13.35,2.27,1.06,1.42,.16],[13.5,2.22,1.09,1.54,.105],[13.76,1.65,1.04,2.83,.054]]){
      for(const [t,h] of foil){
        const u=h*thickness;
        wing.push(new T.Vector3(s*(x-(x>13.4?u:0)),y+(x>13.4?0:u),lead+(trail-lead)*t));
      }
    }
    const n=foil.length;
    for(let i=0;i<wing.length-n;i++){
      const j=i%n===n-1?i-n+1:i+1;
      faces.push(...(s===1?[i,i+n,j+n,i,j+n,j]:[i,j+n,i+n,i,j,j+n]));
    }
    const wingSkin=new T.BufferGeometry().setFromPoints(wing).setIndex(faces);
    wingSkin.computeVertexNormals();
    add(wingSkin,skin);
    // Follow the upper surface where the trailing-edge controls hinge.
    const hinge:number[]=[];
    for(let i=4;i<2*n;i+=n){
      const a=wing[i].clone(),b=wing[i+n].clone();
      a.y+=.006;b.y+=.006;
      quad(hinge,a,b,b.clone().add(new T.Vector3(0,-.001,-.025)),a.clone().add(new T.Vector3(0,-.001,-.025)));
    }
    const flaps=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(hinge,3));
    flaps.computeVertexNormals();
    add(flaps,'#63717c');
    add(panel(half([[0,-7.54],[5.12,-10],[5.08,-11.29],[0,-10.73]]),.16).translate(0,1.68,0),skin);
    add(new T.SphereGeometry(1,16,8).scale(.58,.61,3.22).translate(1.28*s,-.87,-.98),'#77838e');
    const x=s*4.47;
    function nacelle(profile:number[][],color:string){
      const g=new T.LatheGeometry(profile.map(([z,r])=>new T.Vector2(r,z)),16);
      add(g.rotateX(Math.PI/2).translate(x,1.04,0),color);
    }
    nacelle([[-.62,.04],[-.06,.39],[1.08,.57],[3.43,.71],[4.12,.68],[4.39,.59],[4.46,.47]],skin);
    nacelle([[4.46,.47],[4.48,.41],[4.49,0]],'#18242b');
    nacelle([[4.44,.335],[4.77,.34],[5.04,.26],[5.24,.13],[5.29,0]],'#424e58');
    add(new T.SphereGeometry(1,14,7).scale(.32,.14,.25).translate(x,.55,4.29),'#17252d');
    const port=new T.Shape();
    port.moveTo(-.146,.12);
    port.quadraticCurveTo(-.146,.218,-.05,.218);
    port.lineTo(.05,.218);
    port.quadraticCurveTo(.146,.218,.146,.12);
    port.lineTo(.146,-.12);
    port.quadraticCurveTo(.146,-.218,.05,-.218);
    port.lineTo(-.05,-.218);
    port.quadraticCurveTo(-.146,-.218,-.146,-.12);
    const glazing=new T.ShapeGeometry(port,2).rotateY(s*Math.PI/2);
    for(const z of [6.24,5.52,4.8,4.08,3.36,2.64,-.1,-.82,-1.54,-2.26,-2.98,-3.7])
      add(glazing.clone().translate(1.433*s,.037,z),glass);
  }
  const radome=new T.LatheGeometry([[11.87,.493],[12.075,.431],[12.198,.317],[12.24,.191],[12.25,0]]
    .map(([z,r])=>new T.Vector2(r,z)),18);
  add(radome.rotateX(Math.PI/2).scale(1,.91,1).translate(0,-.51,0),dark);
  add(panel([[-11.55,1.41],[-11.95,6.19],[-10.43,6.19],[-8.46,2.53],[-6.55,1.52]],.22,true),skin);
  const geometry=mergeGeometries(parts)!.scale(units,units,units).translate(0,center,0);
  geometry.userData={source:'C295',sections,socket:[-.095,-.88]};
  return geometry;
}

const propellers=new WeakMap<T.Object3D,T.Mesh[]>();
export function attachTransportProps(model:T.Mesh,units:number,center:number){
  const blade=new T.Shape([[-.09,.27],[-.15,.91],[-.045,1.83],[.102,1.89],[.16,1.31],[.115,.41]].map(([x,y])=>new T.Vector2(x,y)));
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
