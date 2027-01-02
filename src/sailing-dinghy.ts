import * as T from 'three';
import type {MapPoint} from './transit-data';

// Dimensions are local to the boat. The bow is +Z. Split only where
// motion differs (hull, swinging rig, water), never by paint colour.
type Point=[number,number,number];
const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,side:T.DoubleSide});
const wash=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
  side:T.DoubleSide,forceSinglePass:true});
const ivory='#fff4d9',navy='#233d50',teak='#bd7544',steel='#526574';

function panels(){
  const vertices:number[]=[],colors:number[]=[],paint=new T.Color();
  function face(color:string,a:Point,b:Point,c:Point,d?:Point){
    paint.set(color);
    vertices.push(...a,...b,...c);
    if(d)vertices.push(...a,...c,...d);
    for(let i=0;i<(d?6:3);i++)colors.push(paint.r,paint.g,paint.b);
  }
  function post(color:string,x:number,y:number,z:number,r:number,h:number,depth=r){
    const a:Point=[x-r,y,z-depth],b:Point=[x+r,y,z-depth],c:Point=[x+r,y,z+depth],d:Point=[x-r,y,z+depth];
    const top=([u,v,w]:Point):Point=>[u,v+h,w];
    face(color,top(a),top(b),top(c),top(d));
    for(const [p,q] of [[a,b],[b,c],[c,d],[d,a]])face(color,p,q,top(q),top(p));
  }
  function finish(){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.computeVertexNormals();
    return geometry;
  }
  return {face,post,finish};
}

function hull(tint:string,moored:boolean){
  const {face,post,finish}=panels();
  const frames=[[-.221,.066],[-.11,.097],[.025,.098],[.148,.066],[.252,.002]];
  for(let i=1;i<frames.length;i++){
    const [z,w]=frames[i-1],[v,r]=frames[i];
    for(const side of [-1,1]){
      const x=w*side,u=r*side;
      face(ivory,[x*.56,-.051,z],[u*.56,-.051,v],[u,.012,v],[x,.012,z]);
      face(tint,[x,.012,z],[u,.012,v],[u,.034,v],[x,.034,z]);
      face(i<3?navy:ivory,[0,.026,z],[0,.026,v],[u,.034,v],[x,.034,z]);
    }
  }
  face(tint,[-.066,.034,-.221],[.066,.034,-.221],[.037,-.051,-.221],[-.037,-.051,-.221]);
  post(teak,0,.031,-.124,.081,.009,.023);
  post(steel,0,.03,.033,.004,.411);
  if(moored){
    post(ivory,0,.096,-.068,.019,.031,.104);
    for(const z of [-.13,-.012]){
      face(tint,[-.02,.13,z-.007],[.02,.13,z-.007],[.02,.13,z+.007],[-.02,.13,z+.007]);
      for(const x of [-.02,.02])face(tint,[x,.096,z-.007],[x,.13,z-.007],[x,.13,z+.007],[x,.096,z+.007]);
    }
  }else{
    // Seated helm, orange vest and cap.
    post('#ec8634',.044,.038,-.121,.025,.062,.015);
    const profile=(i:number,r:number,y:number):Point=>
      [.044+r*Math.cos(i*Math.PI/3),y,-.12+r*Math.sin(i*Math.PI/3)];
    for(let i=0;i<6;i++){
      face('#b67651',profile(i,.009,.099),profile(i+1,.009,.099),profile(i+1,.013,.118),profile(i,.013,.118));
      face(ivory,profile(i,.015,.118),profile(i+1,.015,.118),[.044,.132,-.12]);
    }
    face(ivory,[.029,.119,-.117],[.059,.119,-.117],[.06,.118,-.09],[.028,.118,-.09]);
  }
  return finish();
}

function canvas(tint:string){
  const {face,post,finish}=panels();
  post(steel,0,.126,-.111,.004,.007,.111);
  // Curved cross-sections. The jib is smaller and cut higher than the main.
  for(const reach of [-.218,.183]){
    const point=(a:number,b:number):Point=>[
      .032*Math.sin(Math.PI*a)*(1-b), (reach>0?.106:.135)*(1-b)+b*(reach>0?.359:.436),
      reach*a*(1-b)];
    const seams=[0,.11,.15,.78,1];
    for(let j=1;j<seams.length;j++){
      const t=seams[j-1],u=seams[j];
      const shade=j===2?navy:j===1||(j===4&&reach<0)?tint:ivory;
      for(let i=0;i<3;i++){
        const a=i/3,b=(i+1)/3;
        face(shade,point(a,t),point(b,t),point(b,u),u===1?undefined:point(a,u));
      }
    }
  }
  return finish();
}

function waterline(moored:boolean,berths?:MapPoint[]){
  const xyz:number[]=[],rgba:number[]=[];
  // Fade across both edges of each ribbon and dissipate towards the stern.
  function ribbon(color:string,rows:number[][]){
    const {r,g,b}=new T.Color(color);
    for(let i=1;i<rows.length;i++)for(const sign of [-1,1]){
      for(const [row,s] of [[i-1,0],[i-1,sign],[i,0],[i,0],[i-1,sign],[i,sign]]){
        const [x,z,width,alpha]=rows[row];
        xyz.push(x+s*width,.009,z);
        rgba.push(r,g,b,s===0?alpha:0);
      }
    }
  }
  if(berths){
    // All four little catamarans and the pontoon share a single sheet.
    for(const [x,z] of berths)ribbon('#07354a',[[x,z+.21,.085,0],[x,z-.012,.18,.78],[x,z-.195,.118,0]]);
    for(const side of [-1,1]){
      const x=side*.86;
      ribbon('#123b47',[[x,.573,.052,0],[x,.44,.136,.56],[x,-.44,.136,.56],[x,-.57,.052,0]]);
    }
    ribbon('#123b47',[[0,.6,.96,0],[0,.462,1,.76],[0,-.46,1,.76],[0,-.6,.96,0]]);
  }else ribbon('#0c3643',[[0,.275,.014,0],[0,.13,.122,.64],[0,-.07,.16,.68],[0,-.212,.119,.6],[0,-.29,.079,0]]);
  if(!moored)for(const side of [-1,1]){
    ribbon('#e6ffff',[[.019,.225,.009,0],[.091,.084,.021,.7],
      [.137,-.21,.014,.4],[.18,-.379,.027,.28],[.226,-.56,.032,.12],[.269,-.75,.048,0]]
      .map(([x,z,width,alpha])=>[side*x,z,width,alpha]));
  }
  if(!moored)ribbon('#c9f3ed',[[0,-.191,.022,0],[0,-.245,.09,.37],[0,-.367,.077,.18],[0,-.546,.093,0]]);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
  return geometry;
}

export function jettyShade(berths:MapPoint[]){
  return new T.Mesh(waterline(true,berths),wash);
}
const wake=waterline(false),contact=waterline(true);
const shapes=new Map<string,T.BufferGeometry>();
function shared(key:string,build:()=>T.BufferGeometry){
  if(!shapes.has(key))shapes.set(key,build());
  return shapes.get(key)!;
}

export function dinghy(tint:string,moored=false){
  const boat=new T.Group();
  const body=new T.Mesh(shared(tint+moored,()=>hull(tint,moored)),enamel);
  body.name=moored?'Furled dinghy':'Dinghy hull';
  body.position.y=.031;
  boat.add(body,new T.Mesh(moored?contact:wake,wash));
  if(moored)return {boat,body};
  const rig=new T.Mesh(shared(tint,()=>canvas(tint)),enamel);
  rig.position.z=.033;
  body.add(rig);
  return {boat,body,rig};
}
