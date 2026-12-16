import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import mesh from './metro-car.json';

// Author in metres. The route simulator uses a 2.36-unit coach pitch before scaling.
export const metroPitch=2.36;
export const metroUnit=metroPitch/21.7;
export const metroPivot=6.7*metroUnit;
export const metroDoorPitch=5.1;
type Point=[number,number,number];
const steel='#e1e0da',door='#cdcecc',roof='#b4b6b7',blue='#1385c1',red='#df363e',green='#4bb335';
const gasket='#192329',glass='#30424b',dark='#374044',trim='#89949a';

// The driving motor cars have a cab and a shorter passenger saloon. Each side
// has four pairs of sliding doors. The trailer carries the pantograph.
export function metroCar(face:-1|0|1,parked=false) {
  const parts:T.BufferGeometry[]=[];
  const positions:number[]=[],colors:number[]=[];
  const tint=new T.Color();
  function paint(out:number[],color:string,count:number){
    tint.set(color);
    for(let i=0;i<count;i++)out.push(tint.r,tint.g,tint.b);
  }
  function quad(a:Point,b:Point,c:Point,d:Point,color:string){
    positions.push(...a,...b,...c,...a,...c,...d);
    paint(colors,color,6);
  }
  function part(geometry:T.BufferGeometry,color:string) {
    const g=geometry.index?geometry.toNonIndexed():geometry;
    if(g!==geometry)geometry.dispose();
    g.deleteAttribute('uv');
    if(!g.hasAttribute('normal'))g.computeVertexNormals();
    const rgb:number[]=[];
    paint(rgb,color,g.attributes.position.count);
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    parts.push(g);
  }
  function box(w:number,h:number,d:number,x:number,y:number,z:number,color:string) {
    part(new T.BoxGeometry(w,h,d).translate(x,y,z),color);
  }
  function disk(x:number,y:number,z:number,r:number,color:string,axis:'x'|'y'|'z',sign=1){
    const g=new T.CircleGeometry(r,12);
    if(axis==='x')g.rotateY(sign*Math.PI/2);
    if(axis==='y')g.rotateX(-Math.PI/2);
    part(g.translate(x,y,z),color);
  }

  const back=-10.48,front=face?9.35:10.48;
  // Horizontal sections of the stainless body and the swept blue cant rail.
  // The last value is the centre of the sloped cab face at each height.
  const sections:[number,number,number,string][]=[
    [.79,1.33,10.54,trim],[1.05,1.44,10.69,steel],[1.28,1.45,10.72,steel],
    [3.09,1.45,10.38,steel],[3.29,1.44,10.32,blue],[3.47,1.32,10.21,blue],
    [3.55,1.15,10.04,blue],[3.58,.98,9.95,roof],
  ];
  for(let i=1;i<sections.length;i++){
    const [y,w]=sections[i-1],[h,r,,color]=sections[i];
    for(const s of [-1,1]){
      const a=s>0?front:back,b=s>0?back:front;
      quad([s*w,y,a],[s*w,y,b],[s*r,h,b],[s*r,h,a],color);
    }
    for(const s of face?[-1]:[-1,1]){
      const z=s>0?front:back;
      quad([-s*w,y,z],[s*w,y,z],[s*r,h,z],[-s*r,h,z],trim);
    }
  }
  quad([-.98,3.58,front],[.98,3.58,front],[.98,3.58,back],[-.98,3.58,back],roof);
  box(2.56,.18,front-back,0,.8,(front+back)/2,dark);
  for(const s of face?[-1]:[-1,1]){
    box(2.15,2.51,.4,0,2.13,s*10.68,dark);
    for(const d of [10.52,10.64,10.76])box(2.22,2.6,.052,0,2.13,s*d,gasket);
  }

  for(const s of [-1,1]){
    // Keep the CC0 Tevy bogie frame. Place its centre at the pivot sampled by motion.
    const [vertices,indices]=mesh.bogie_front_mesh;
    const frame=new T.BufferGeometry();
    frame.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    frame.setIndex(indices);
    frame.scale(.01,.009,.01).translate(0,0,6.7-6.25);
    if(s<0)frame.rotateY(Math.PI);
    part(frame,dark);
    box(2.42,.42,2.78,0,.5,s*6.7,dark);
    box(2.53,.32,.39,0,.31,s*6.7,dark);
    for(const z of [5.47,7.93]){
      part(new T.CylinderGeometry(.42,.42,1.65,12).rotateZ(Math.PI/2).translate(0,.42,s*z),gasket);
      if(!parked)for(const side of [-1,1])disk(side*1.215,.44,s*z,.18,trim,'x',side);
    }
    for(const z of [1.08,3.54])box(2.24,.47,2,0,.565,s*z,dark);

    // Individual seals and rounded glass, with the door cutouts in register on both sides.
    function panel(z:number,y:number,width:number,height:number,x:number,color:string,r=.025) {
      const a=z-width/2,b=z+width/2,c=y-height/2,d=y+height/2;
      const p=(u:number,v:number):Point=>[s*x,v,z-s*(u-z)];
      quad(p(a+r,c),p(b-r,c),p(b-r,d),p(a+r,d),color);
      if(r){
        quad(p(a,c+r),p(a+r,c),p(a+r,d),p(a,d-r),color);
        quad(p(b-r,c),p(b,c+r),p(b,d-r),p(b-r,d),color);
      }
    }
    function window(z:number,w:number,h:number,x:number) {
      panel(z,2.44,w,h,x,gasket,.089);
      if(!parked)panel(z,2.44,w-.062,h-.07,x+.012,glass,.08);
    }
    for(let i=0;i<4;i++){
      const z=(i-1.5)*metroDoorPitch;
      panel(z,2.05,1.55,2.1,1.464,gasket,0);
      for(const leaf of [-1,1]){
        panel(z+leaf*.375,2.06,.716,2.04,1.48,door,0);
        window(z+leaf*.375,.49,1.025,1.487);
      }
      if(i<3)window(z+metroDoorPitch/2,2.03,.96,1.47);
    }
    window(-9.36,.61,.914,1.47);
    if(!face)window(9.36,.61,.914,1.47);
    else{
      panel(9.63,2.07,.86,2.06,1.468,trim);
      panel(9.63,2.08,.79,1.96,1.48,door);
      window(9.63,.51,1.04,1.49);
      disk(s*1.47,2.68,8.8,.247,'#1d4372','x',s);
      disk(s*1.48,2.68,8.8,.185,'#f8f7ed','x',s);
      if(!parked){
        for(const [slope,color] of [[.42,red],[2.12,green],[4.03,blue]] as const){
          part(new T.BoxGeometry(.01,.025,.17).rotateX(slope)
            .translate(s*1.49,2.68-Math.sin(slope)*.077,8.8+Math.cos(slope)*.077),color);
        }
      }
      for(const [y,color] of [[1.70,blue],[1.57,red]] as const)panel(9.625,y,1.83,.077,1.491,color,0);
      for(const [i,color] of [blue,red,green].entries()){
        const h=1.7-i*.13;
        const p=(z:number,y:number):Point=>[s*1.496,y,z];
        const a=p(8.73,h),b=p(8.52,1.34+i*.23);
        const c=p(8.52,b[1]+.073),d=p(8.73,h+.073);
        if(s>0)quad(a,b,c,d,color);else quad(b,a,d,c,color);
      }
    }
    // Twin roof-mounted AC packs, with a lower ribbed section between them.
    const z=s*6.18;
    box(1.91,.27,3.89,0,3.674,z,'#a2a5a2');
    for(const t of [-1,1]){
      disk(0,3.818,z+t*1.08,.59,dark,'y');
      disk(0,3.826,z+t*1.08,.455,trim,'y');
      if(!parked)disk(0,3.834,z+t*1.08,.20,dark,'y');
    }
    for(let i=-2;i<=2;i++)box(1.45,.02,.071,0,3.823,z+i*.136,'#515a5a');
    for(const x of [.48,.71,.94])box(.042,.033,8.35,s*x,3.592,0,'#d7d8d6');
  }

  if(face){
    // Wrap the paint and glazing around the same curved surface as the nose.
    function nose(u:number,y:number,lift=0):Point{
      const i=sections.findIndex(([h],i)=>i>0&&h>=y);
      const [a,w,z]=sections[i-1],[b,r,v]=sections[i];
      const t=(y-a)/(b-a);
      return [u*(w+(r-w)*t),y,z+(v-z)*t-.105*u*u-.33*u**8+lift];
    }
    function band(left:number,right:number,low:number,high:number,paint:string,lift=0,bend=0){
      const n=Math.max(2,Math.ceil((right-left)*10));
      const p=(u:number,y:number)=>nose(u,y+bend*(u/right)**6,lift);
      for(let j=0;j<n;j++){
        const a=left+(right-left)*j/n,b=left+(right-left)*(j+1)/n;
        quad(p(a,low),p(b,low),p(b,high),p(a,high),paint);
      }
    }
    for(let i=1;i<sections.length;i++){
      const [y,w]=sections[i-1],[h,r]=sections[i];
      band(-1,1,y,h,h>3.09?gasket:steel);
      for(const s of [-1,1]){
        const a=nose(s,y),b=nose(s,h),c:Point=[s*r,h,front],d:Point=[s*w,y,front];
        const color=h>3.09?blue:steel;
        if(s===1)quad(a,d,c,b,color);else quad(d,a,b,c,color);
      }
    }
    const crown:Point=[0,3.58,front];
    for(let i=-10;i<10;i++){
      positions.push(...crown,...nose(i/10,3.58),...nose((i+1)/10,3.58));
      paint(colors,gasket,3);
    }
    for(const [low,high] of [[1.54,3.09],[3.09,3.29]]){
      band(-1,1,low,high,blue,.022);
      band(-.905,.905,Math.max(low,1.745),high,gasket,.047);
    }
    band(-.905,.905,3.29,3.47,gasket,.046);
    band(-.34,.34,1.17,1.55,blue,.028);
    band(-.81,.81,1.52,1.615,red,.067,.305);
    band(-.75,.75,1.615,1.72,green,.069,.219);
    band(-.585,.585,3.05,3.29,'#101619',.072);
    band(-.4,.4,3.14,3.215,'#eba646',.09);
    band(-.297,.297,1.956,2.945,glass,.071);
    for(const s of [-1,1]){
      band(s*.54-.199,s*.54+.199,1.932,2.925,glass,.074);
      band(s*.335-.009,s*.335+.009,1.28,3.035,dark,.082);
      band(s*.557-.166,s*.557+.166,1.236,1.516,'#abb1b0',.042);
      for(const u of [.481,.633]){
        const [x,y,z]=nose(s*u,u<.5?1.341:1.428,.068);
        disk(x,y,z,.107,dark,'z');
        disk(x,y,z+.009,.078,face>0?'#fff3cd':'#e34e40','z');
      }
      // Twin wipers, swept up from the base of the windshield.
      part(new T.BoxGeometry(.029,.733,.023).rotateX(-.186).rotateZ(-s*.286)
        .translate(s*.756,2.185,10.637),gasket);
    }
    disk(0,1.834,10.681,.097,'#184069','z');
    disk(0,1.834,10.687,.059,steel,'z');
    box(1.83,.25,.98,0,3.684,8.75,roof);
    box(1.66,.32,.82,0,.711,10.16,dark);
    box(.47,.26,.43,0,.676,10.605,gasket);
    box(.53,.228,.09,0,.685,10.813,trim);
  }else{
    box(1.5,.135,2.55,0,3.653,0,trim);
    for(const s of [-1,1]){
      part(new T.BoxGeometry(.062,.06,1.65).rotateX(-.348).translate(s*.34,3.997,-.11),dark);
      part(new T.BoxGeometry(.05,.05,1.47).rotateX(.385).translate(s*.34,4.55,0),dark);
    }
    box(1.73,.059,.23,0,4.824,-.676,gasket);
  }
  const shell=new T.BufferGeometry();
  shell.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  shell.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  shell.computeVertexNormals();
  parts.push(shell);
  const geometry=mergeGeometries(parts)!;
  for(const p of parts)p.dispose();
  geometry.scale(metroUnit,metroUnit,metroUnit);
  if(face===-1)geometry.rotateY(Math.PI);
  return geometry;
}
