import * as T from 'three';
import { prepareRoute, sampleRoute } from './site-pedestrians.ts';

// Left kerb going west from Next Galleria, past Singhania Mansion.
// Follow the changing carriageway width, then round the shop into the lane.
export function panjaguttaWalk(){
  const path=new T.CatmullRomCurve3([
    [-160.43,-277.86],[-161.16,-277.52],[-161.63,-277.35],
    [-166.64,-275.66],[-167.22,-275.51],[-167.62,-275.45],
    [-173.68,-274.53],[-174.57,-274.43],[-178.69,-274.04],
    [-179.13,-273.99],[-179.54,-274.02],[-180.97,-274.23],
    [-183.18,-274.79],[-183.62,-274.85],[-189.35,-275.91],
    [-197.75,-277.02],[-198.08,-277.04],[-198.27,-276.94],
    [-198.37,-276.72],[-198.46,-276.29],[-198.78,-274.27],[-198.81,-274.01],
  ].map(([x,z])=>new T.Vector3(x,0,z)));
  // Interpolate by metres travelled, including the short sections at the bend.
  const route=prepareRoute({path:path.getPoints((path.points.length-1)*12).map(p=>[p.x,p.z]),
    speed:.135,count:2,offset:0},[0,0]);
  const travel=route.length/route.speed,leg=travel+2;
  const centre=new T.Vector3(),direction=new T.Vector3(),ahead=new T.Vector3();
  function sample(seconds:number){
    const time=T.MathUtils.euclideanModulo(seconds,leg*2);
    const returning=time>=leg,t=returning?time-leg:time;
    const distance=Math.min(t*route.speed,route.length);
    const at=returning?route.length-distance:distance;
    sampleRoute(route,at,centre);
    sampleRoute(route,Math.min(route.length,at+.05),ahead);
    sampleRoute(route,Math.max(0,at-.05),direction);
    direction.subVectors(ahead,direction).normalize();
    const turn=T.MathUtils.smoothstep(t-travel,.35,1.65);
    const facing=Math.atan2(direction.x,direction.z)+Math.PI*(returning?1+turn:turn);
    const stride=T.MathUtils.smoothstep(Math.min(t,travel-t),0,.3);
    // Stagger their steps a little on the narrow side street.
    const lane=T.MathUtils.smoothstep(-centre.x,198.23,198.45);
    return {x:centre.x,z:centre.z,dx:direction.x,dz:direction.z,facing,lane,stride};
  }
  return {sample,travel};
}

// The grip is the origin. One low-poly mesh includes the hand, water,
// paper band, neck and cap, with no textures or separate material passes.
export function handBottle(){
  const xyz:number[]=[],rgb:number[]=[],index:number[]=[];
  const paint=new T.Color();
  const rows:[number,number,string][]=[
    [-.024,0,'#126779'],[-.024,.0046,'#198f9c'],[-.022,.0054,'#64dfe9'],
    [-.015,.0054,'#fffcea'],[-.008,.0054,'#2991b9'],[-.005,.0054,'#a76a4c'],
    [.002,.0066,'#7be4eb'],[.006,.0025,'#1069af'],[.009,.0025,'#489adb'],[.009,0,'#489adb'],
  ];
  for(let j=1;j<rows.length;j++){
    const start=xyz.length/3;
    paint.set(rows[j-1][2]);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      for(const [y,r] of [rows[j-1],rows[j]]){
        xyz.push(r*Math.cos(a),y,r*Math.sin(a));
        rgb.push(paint.r,paint.g,paint.b);
      }
      const a0=start+i*2,b0=start+(i+1)%8*2;
      if(rows[j-1][1])index.push(a0,a0+1,b0);
      if(rows[j][1])index.push(b0,a0+1,b0+1);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const bottle=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.39}));
  bottle.name='Panjagutta water bottle';
  return bottle;
}
