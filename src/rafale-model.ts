import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Unarmed display silhouette, built in the flight renderer's +Z-forward frame. */
export function rafaleModel(units:number,center:number) {
  const parts:T.BufferGeometry[]=[];
  const skin='#aeb7b8',control='#9faaaa',glass='#456471',engine='#566366';
  const down=new T.Matrix4().makeRotationX(Math.PI/2);
  const across=new T.Matrix4().makeRotationY(-Math.PI/2);
  function paint(geometry:T.BufferGeometry,hex:string,canopy=false) {
    const flat=geometry.index?geometry.toNonIndexed():geometry;
    if(flat!==geometry)geometry.dispose();
    flat.deleteAttribute('uv');
    const color=new T.Color(hex),values=new Float32Array(flat.attributes.position.count*3);
    const highlight=new T.Color('#647c83'),tint=new T.Color();
    for(let i=0;i<values.length;i+=3){
      tint.copy(color);
      if(canopy)tint.lerp(highlight,T.MathUtils.smoothstep(flat.getAttribute('position').getY(i/3),.59,1.14)*.57);
      tint.toArray(values,i);
    }
    flat.setAttribute('color',new T.BufferAttribute(values,3));
    parts.push(flat);
  }
  function panel(points:number[][],thickness:number,rotation:T.Matrix4,y:number,hex:string) {
    const outline=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)));
    paint(new T.ExtrudeGeometry(outline,{depth:thickness,bevelEnabled:false})
      .applyMatrix4(rotation).translate(0,y,0),hex);
  }
  const shell=new T.LatheGeometry([
    [.86,-7.3],[1.05,-5.5],[1.19,-2.7],[1.15,-.6],[.91,1.85],[.72,3.9],[.53,5.5],[.29,6.65],[0,7.65],
  ].map(([radius,z])=>new T.Vector2(radius,z)),28).rotateX(Math.PI/2).scale(1.06,.78,1);
  paint(shell,skin);
  paint(new T.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI*.64).scale(.65,.63,2.17)
    .rotateX(-.10).translate(0,.50,2.36),glass,true);
  panel([[-6.75,.52],[-7.17,3.45],[-5.70,3.08],[-3.05,.66]],.15,across,.01,skin);
  for(const side of [-1,1]) {
    const half=(points:number[][])=>points.map(([x,z])=>[side*x,z]);
    panel(half([[.72,1.6],[5.45,-3.88],[5.36,-4.52],[.92,-6.04]]),.16,down,.03,skin);
    panel(half([[1.06,-4.98],[5.33,-4.29],[5.36,-4.52],[.92,-6.04]]),.07,down,.12,control);
    panel(half([[.73,3.51],[2.68,1.99],[.90,1.40]]),.13,down,.59,control);
    paint(new T.CylinderGeometry(.61,.49,2.15,16).rotateX(Math.PI/2).translate(side*.63,-.22,-6.43),engine);
    paint(new T.CircleGeometry(.47,16).rotateY(Math.PI).translate(side*.63,-.22,-7.52),'#3d4649');
    paint(new T.BoxGeometry(.61,.46,1.5).rotateY(side*.15).translate(side*.95,-.23,.24),control);
    paint(new T.PlaneGeometry(.43,.33).rotateY(side*.13).translate(side*.92,-.22,1.02),engine);
  }
  const geometry=mergeGeometries(parts)!;
  for(const part of parts)part.dispose();
  return geometry.scale(units,units,units).translate(0,center,0);
}
