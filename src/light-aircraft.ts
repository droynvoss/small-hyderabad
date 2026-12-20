import * as T from 'three';
import { modeledAirframe } from './airframe-mesh.ts';

type Point=[number,number,number];

// Cut a paint boundary into a donor face. Sharing the intersection between
// adjacent colours keeps the pinstripes flush even at low viewing angles.
function paintBands(face:Point[],level:(point:Point)=>number,bands:[number,string][],
  draw:(polygon:Point[],ink:string)=>void) {
  for(const [limit,ink] of bands){
    if(!face.length)break;
    const lower:Point[]=[],upper:Point[]=[];
    let a=face.at(-1)!,la=level(a);
    for(const b of face){
      const lb=level(b);
      if((la<limit&&lb>limit)||(la>limit&&lb<limit)){
        const t=(limit-la)/(lb-la);
        const cut:Point=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
        lower.push(cut);upper.push(cut);
      }
      if(lb<=limit)lower.push(b);
      if(lb>=limit)upper.push(b);
      a=b;la=lb;
    }
    draw(lower,ink);
    face=upper;
  }
}

// e737's CC BY 4.0 Skyhawk donor, in its original quantized coordinates
// (X / span, Y and Z / length, all in ten-thousandths). Keep the fixed
// tricycle gear in flight. Smaller high-wing trainers use the same donor.
export function skyhawkModel(length:number,span:number,center:number,radius:number) {
  skyhawkTemplate??=buildTemplate(radius/length);
  return skyhawkTemplate?.clone().scale(span,length,length).translate(0,center,0);
}

let skyhawkTemplate:T.BufferGeometry|undefined;
function buildTemplate(radius:number) {
  const mesh=modeledAirframe('C172',1,1,0,radius);
  if(!mesh)return;
  const body=mesh.getAttribute('position'),positions:number[]=[],colors:number[]=[];
  const white='#fffdfa',blue='#174473',gold='#ee982b',glass='#294657',ink=new T.Color();
  function draw(face:Point[],paint:string){
    ink.set(paint);
    for(let i=2;i<face.length;i++)for(const [x,y,z] of [face[0],face[i-1],face[i]]){
      positions.push(x*.0001,y*.0001,z*.0001);
      colors.push(ink.r,ink.g,ink.b);
    }
  }
  const point=(i:number):Point=>[Math.round(body.getX(i)*1e4),Math.round(body.getY(i)*1e4),Math.round(body.getZ(i)*1e4)];
  const stripe=([,y,z]:Point)=>y+.035*z;
  for(let i=0;i<body.count;i+=3){
    const face=[point(i),point(i+1),point(i+2)];
    // The two original blades are separate from the silver spinner.
    if(face.every(p=>p[2]>=4561&&p[2]<=4600))continue;
    const x=Math.abs(face[0][0]+face[1][0]+face[2][0])/3;
    const y=(face[0][1]+face[1][1]+face[2][1])/3;
    const z=(face[0][2]+face[1][2]+face[2][2])/3;
    if(y<-760)draw(face,'#263445');
    else if(y<-450)draw(face,white);
    else if(z>4510)draw(face,'#96a5b3');
    else if(z<-2900&&x<120&&y>680){
      paintBands(face,([,,z])=>-z,[[3890,white],[4070,gold],[4180,white],[Infinity,blue]],draw);
    }else if(x>900&&y>1110){
      // Ailerons follow the tapered trailing edge outboard of the strut.
      if(face.some(p=>Math.abs(p[0])>2300)){
        paintBands(face,([x,,z])=>z-.165*Math.abs(x),[[470,'#d2dadd'],[495,'#81909b'],[Infinity,white]],
          (part,base)=>paintBands(part,([x])=>Math.abs(x),[[4520,base],[4620,gold],[4680,white],[Infinity,blue]],draw));
      }else draw(face,white);
    }else if(x<560&&z>-3770&&y<950&&y>-320){
      paintBands(face,stripe,[[264,white],[375,blue],[410,white],[457,gold],[Infinity,white]],draw);
    }else draw(face,white);
  }
  // The archived model has open window frames. Fit each pane to the
  // corresponding corners of the windshield, both doors and rear cabin.
  for(const side of [-1,1]){
    const panel=(face:Point[],paint=glass)=>{
      for(const p of face)p[0]*=side;
      draw(side<0?face:face.reverse(),paint);
    };
    panel([[0,1015,3140],[0,1388,2540],[481,1360,2540],[475,887,3048]],'#3e647a');
    panel([[475,887,3048],[481,1360,2540],[504,759,2480]]);
    panel([[504,737,2490],[493,1330,2540],[503,1290,1360],[506,717,1360]]);
    panel([[502,718,1250],[503,1270,1250],[453,1150,510],[457,699,264]]);
    panel([[0,807,-126],[374,792,-118],[455,1140,494],[0,1170,510]],'#38596b');
    panel([[457,699,264],[453,1150,510],[455,1140,494],[374,792,-118]],white);
  }
  mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  mesh.deleteAttribute('normal');
  mesh.computeVertexNormals();
  return mesh;
}

const propellers=new WeakMap<T.Mesh,T.Mesh>();
export function attachSkyhawkPropeller(model:T.Mesh) {
  const {center,half}=model.geometry.userData.airframe;
  const geometry=new T.BoxGeometry(.029,.444,.012,1,10,1);
  const points=geometry.getAttribute('position'),colors:number[]=[];
  const yellow=new T.Color('#f2b835'),black=new T.Color('#25323d');
  for(let i=0;i<points.count;i++){
    const y=points.getY(i);
    points.setX(i,points.getX(i)*(1.15-Math.abs(y)*3));
    const {r,g,b}=Math.abs(y)>.20?yellow:black;
    colors.push(r,g,b);
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const rotor=new T.Mesh(geometry,model.material);
  rotor.scale.setScalar(half);
  rotor.position.set(0,center+half*.102,half*.917);
  model.add(rotor);
  propellers.set(model,rotor);
  model.geometry.addEventListener('dispose',()=>{
    propellers.delete(model);
    geometry.dispose();
  });
}

export function spinSkyhawkPropeller(model:T.Mesh,seconds:number) {
  const rotor=propellers.get(model);
  // Slow the displayed rotation to avoid aliasing into a stationary blade.
  if(rotor)rotor.rotation.z=seconds*21;
}
