import * as T from 'three';

// Metres, +Z forward. The belt and glazing are continuous rings, so switching
// detail adds fittings without changing the outline, axles or ride height.
// length, width, height, wheelbase, rear and front roof ends, windscreen foot, wheel radius
const profiles=[
  [3.86,1.735,1.52,2.45,-1.45,.47,1.22,.30], // Swift
  [4.66,1.917,1.86,2.75,-2.02,.60,1.27,.39], // Scorpio N
  [3.99,1.82,1.84,2.45,-1.55,.48,.79,.39], // Thar, including rear carrier
  [3.995,1.735,1.52,2.45,-.95,.39,1.19,.30], // Dzire
  [3.995,1.804,1.62,2.498,-1.27,.44,1.26,.33], // Nexon
  [4.735,1.83,1.79,2.75,-2.00,.51,1.55,.34], // Innova Crysta
  [3.995,1.79,1.66,2.50,-1.69,.54,1.19,.335], // Brezza
];
export const carCount=profiles.length;
export const bikeCount=3;
type P=[number,number,number];
const rubber=0x20252c,ink=0x12202a,glass=0x203e50,chrome=0xc3ced1,white=0xffffff;
class Parts {
  positions:number[]=[];
  colors:number[]=[];
  lamps:number[]=[];
  face(c:number,a:P,b:P,d:P,e?:P,light=0){
    const color=new T.Color(c);
    for(const v of e?[a,b,d,a,d,e]:[a,b,d]){
      this.positions.push(...v);
      this.colors.push(color.r,color.g,color.b);
      this.lamps.push(light);
    }
  }
  // Bridge matching profiles with flat facets.
  join(a:P[],b:P[],c:number){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length;
      this.face(c,a[i],a[j],b[j],b[i]);
    }
  }
  box(c:number,x:number,y:number,z:number,w:number,h:number,l:number){
    const ends=[-1,1].map(s=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v]):P=>[x+u*w/2,y+v*h/2,z+s*l/2]));
    this.join(ends[0],ends[1],c);
    for(const [a,b,d,e] of ends)this.face(c,a,b,d,e);
  }
  wheel(x:number,y:number,z:number,r:number,width:number,n:number,spare=false){
    const side=x<0?-1:1;
    const ring=(radius:number,offset:number)=>Array.from({length:n},(_,i):P=>{
      const angle=i*2*Math.PI/n,a=radius*Math.cos(angle),b=y+radius*Math.sin(angle);
      return spare?[x+a,b,z-offset]:[x+side*offset,b,z+a];
    });
    const outer=ring(r,width/2);
    this.join(outer,ring(r,-width/2),rubber);
    for(const side of x?[1]:[-1,1]){
      const hub=ring(r*.58,side*width*.51);
      this.join(side>0?outer:ring(r,-width/2),hub,0x242930);
      for(let i=0;i<n;i++)this.face(i%2?0x83929c:chrome,hub[i],hub[(i+1)%n],ring(0,side*width*.56)[0]);
    }
  }
  geometry(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    g.setAttribute('roadLamp',new T.Float32BufferAttribute(this.lamps,1));
    g.scale(.1,.1,.1);
    g.computeVertexNormals();
    g.computeBoundingBox();
    return g;
  }
}

function car(body:Parts,trim:Parts,i:number,fine:boolean){
  const [length,width,h,base,back,top,foot,r]=profiles[i];
  const jeep=i===2,suv=i===1||i===6,sedan=i===3,contrast=jeep||i===4||i===6;
  const w=width/2,end=length/2,rear=-end+(jeep?.32:0),belt=h*(jeep?.66:.636),sill=r*.63;
  const cabin=sedan?-1.61:rear+.14,roof=w*(jeep?.92:suv?.85:.78);
  const outline=(x:number,y:number,a:number,b:number,t:number):P[]=>[
    [-x+t,y,a],[x-t,y,a],[x,y,a+t],[x,y,b-t],[x-t,y,b],[-x+t,y,b],[-x,y,b-t],[-x,y,a+t]];
  const fill=(ring:P[],part:Parts,c:number)=>{
    for(let j=1;j<ring.length-1;j++)part.face(c,ring[0],ring[j],ring[j+1]);
  };
  const low=outline(w*.94,sill,rear+.03,end-.06,.19);
  const skirt=outline(w*.975,sill+.09,rear,end,.16);
  const waist=outline(w,belt-.09,rear,end,.155);
  const shoulder=outline(w*.93,belt,rear+.055,end-.09,.17);
  trim.join(low,skirt,jeep||suv||contrast?rubber:0x4c565b);
  body.join(skirt,waist,white);
  body.join(waist,shoulder,0xf0f4f6);
  fill(shoulder,body,white);
  const baseRing=outline(w*.93,belt,cabin,foot,.094);
  const topRing=outline(roof,h-.056,back,top,.105);
  trim.join(baseRing,topRing,glass);
  const cap=outline(roof-.047,h,back+.045,top-.045,.08);
  const lid=contrast?trim:body;
  lid.join(topRing,cap,contrast?rubber:0xf2f6fa);
  fill(cap,lid,contrast?0x303943:white);
  const panel=(z:number,x:number,y:number,a:number,b:number,c:number,light=0)=>
    trim.face(c,[x-a/2,y-b/2,z],[x+a/2,y-b/2,z],[x+a/2,y+b/2,z],[x-a/2,y+b/2,z],light);
  const grille=jeep?.39:i===5?.67:i===0?.51:.48;
  panel(end+.002,0,belt*.611,grille*2,belt*.42,ink);
  panel(end+.006,0,sill+.163,.41,.105,sedan?0xf3b629:0xf1f3ee);
  panel(rear-.004,0,belt*.59,.38,.104,sedan?0xffc924:0xe5e9e5);
  if(jeep)trim.wheel(0,.985,-end+.16,.38,.28,12,true);
  if(fine){
    if(jeep||i===1)for(let k=-3;k<=3;k++)panel(end+.004,k*grille*.24,belt*.675,.036,.255,chrome);
    else for(let k=0;k<3;k++)panel(end+.004,0,belt*(.56+k*.10),grille*1.84,.017,0x60717c);
    panel(end+.006,0,belt*.735,.108,.065,white);
    if(i===1||i===4||i===6)trim.box(0x243745,0,h+.006,top-.405,roof*1.48,.012,.55);
    if(i===4||i===6)panel(rear-.003,0,belt-.18,w*1.55,.074,0x552129);
  }
  for(const s of [-1,1]){
    for(const axle of [-1,1]){
      const z=base*.5*axle+(jeep?.15:i===5?.06:.01);
      trim.wheel(s*(w-.074),r,z,r,.21,fine?12:8);
      if(fine){
        const arc=(radius:number,dx:number)=>Array.from({length:9},(_,k):P=>
          [s*(w+dx),r+radius*Math.sin(k*Math.PI/8),z+radius*Math.cos(k*Math.PI/8)]);
        const inner=arc(r+.006,.033),outer=arc(r+.057,.012);
        for(let k=0;k<8;k++)trim.face(contrast||suv?rubber:0x424b52,inner[k],inner[k+1],outer[k+1],outer[k]);
      }
    }
    // B/C pillars and sloping A pillars, following the glass plane.
    const strip=(a:number,b:number,size:number,fixed:boolean)=>{
      const x=s*(w*.93+.004),u=s*(roof+.004);
      (fixed?trim:body).face(fixed?rubber:white,[x,belt,a],[x,belt,a+size],[u,h-.056,b+size],[u,h-.056,b]);
    };
    strip(foot-.18,top-.19,.083,contrast);
    strip(cabin+.095,back+.11,jeep?.34:i===0?.20:.119,contrast);
    strip(-.22,-.24,.095,true);
    if(!sedan&&!jeep)strip(cabin+.65,back+.43,.083,true);
    const lampX=w-.292;
    panel(end+.008,s*lampX,belt-.196,.254,jeep?.19:i===4?.067:.118,0xe3f6ff,1);
    panel(rear-.01,s*(w-.273),belt-.216,.198,jeep||i===1?.25:.14,0xcf1724,-1);
    if(fine){
      trim.box(ink,s*(w+.042),belt+.055,foot-.246,.196,.092,.134);
      body.box(white,s*(w+.061),belt+.096,foot-.24,.168,.031,.123);
      trim.box(0xb7c3c6,s*w,belt-.104,0,.009,.024,base);
      for(const z of jeep?[-.3]:[-.112,Math.max(cabin+.29,-1.17)])
        trim.box(chrome,s*w,belt-.19,z,.037,.041,.168);
      if(suv||i===5)trim.box(0xa8b1b2,s*(roof-.085),h+.026,(top+back)/2,.053,.057,top-back-.28);
      panel(end+.005,s*lampX,sill+.186,.118,.065,chrome);
      panel(rear-.012,s*(w-.26),belt-.215,.127,.032,0xffc09e);
      // Side repeaters on the chamfered corners.
      for(const nose of [true,false]){
        const z=nose?end:rear,d=nose?-1:1;
        const x=s*(w-.15),u=s*w;
        trim.face(nose?0xe9f3ed:0xb91c2c,[x,belt-.25,z],[u,belt-.25,z+d*.149],
          [u,belt-.144,z+d*.149],[x,belt-.144,z],nose?1:-1);
      }
    }
  }
}

function bike(body:Parts,trim:Parts,i:number,fine:boolean){
  const scooter=i===3,sport=i===1,classic=i===0;
  const r=scooter?.236:.305,z=scooter?.62:sport?.68:.66;
  const shirt=[0x905642,0x2c424f,0x467d96,0x846485][i];
  function tube(part:Parts,c:number,a:P,b:P,r1:number,r2=r1,n=5){
    const p=new T.Vector3(...a),q=new T.Vector3(...b),axis=q.clone().sub(p).normalize();
    const u=new T.Vector3(1,0,0).cross(axis).normalize(),v=u.clone().cross(axis);
    const ring=(at:T.Vector3,radius:number)=>Array.from({length:n},(_,k):P=>{
      const t=k*Math.PI*2/n;
      return at.clone().addScaledVector(u,radius*Math.cos(t)).addScaledVector(v,radius*Math.sin(t)).toArray();
    });
    const first=ring(p,r1),last=ring(q,r2);
    part.join(first,last,c);
    for(let j=1;j<n-1;j++){
      part.face(c,first[0],first[j],first[j+1]);
      part.face(c,last[0],last[j],last[j+1]);
    }
  }
  for(const dir of [-1,1])trim.wheel(0,r,dir*z,r,sport?.15:.115,fine?12:8);
  trim.box(0x444d51,0,.404,-.07,.31,.32,.46);
  tube(body,white,[0,.60,-.79],[0,.59,scooter?-.03:.21],scooter?.217:.107,.183);
  tube(trim,rubber,[0,.745,-.735],[0,.737,.02],.112,.095);
  if(scooter)tube(body,white,[0,.29,.25],[0,.965,.43],.158,.193);
  else tube(body,white,[0,.74,-.012],[0,sport?.855:.787,.335],.152,.197,7);
  trim.box(rubber,0,1.02,.39,.735,.042,.061);
  for(const s of [-1,1]){
    tube(trim,chrome,[s*.09,r,z],[s*.09,1.02,.395],.032);
    tube(trim,rubber,[s*.081,r,-z],[s*.103,.418,0],.048);
    const knee:P=[s*.208,.658,.14],elbow:P=[s*.257,.995,.047];
    tube(trim,0x34465a,[s*.093,.825,-.204],knee,.113,.082);
    tube(trim,0x34465a,knee,[s*.196,.315,scooter?.15:-.054],.082,.061);
    trim.box(rubber,s*.196,.285,scooter?.185:0,.126,.089,.218);
    tube(trim,shirt,[s*.136,1.222,sport?.015:-.104],elbow,.075,.057);
    tube(trim,shirt,elbow,[s*.31,1.022,.398],.057,.046);
    if(fine){
      tube(trim,ink,[s*.242,1.015,.4],[s*.339,1.16,.46],.014);
      trim.box(ink,s*.346,1.16,.46,.096,.056,.047);
    }
  }
  tube(trim,classic?chrome:rubber,[.188,.34,-.737],[.188,.295,-.044],.066,.045);
  const lean=sport?.094:-.067;
  tube(trim,shirt,[0,.827,-.185],[0,1.29,lean],.157,.207,7);
  const helmet=classic||scooter?0xe9e6d9:ink;
  tube(trim,helmet,[0,1.29,lean],[0,1.522,lean],.14,.17,8);
  tube(trim,helmet,[0,1.522,lean],[0,1.598,lean],.17,.078,8);
  trim.box(0x244259,0,1.465,lean+.117,.245,.107,.11);
  tube(body,white,[0,.927,.433],[0,.941,.59],.133,.103);
  trim.face(0xffedcd,[-.075,.89,.609],[.075,.89,.609],[.075,1,.609],[-.075,1,.609],1);
  trim.face(0xe62423,[-.077,.614,-.81],[.077,.614,-.81],[.077,.705,-.81],[-.077,.705,-.81],-1);
}

export function miniature(type:number,variant:number,fine:boolean){
  const body=new Parts(),trim=new Parts();
  if(type===0)car(body,trim,variant,fine);
  else bike(body,trim,type===4?3:variant,fine);
  return {body:body.geometry(),trim:trim.geometry()};
}

export function lightRoadTrim(surface:T.Material){
  const previous=surface.onBeforeCompile,key=surface.customProgramCacheKey();
  surface.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer);
    shader.vertexShader=shader.vertexShader.replace('#include <common>',
      '#include <common>\nattribute float roadLamp; varying float vLamp;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvLamp=roadLamp;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',
      '#include <common>\nvarying float vLamp;').replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance += (1.0-paintDaylight)*(max(vLamp,0.0)*vec3(1.18,1.03,.76)+max(-vLamp,0.0)*vec3(.93,.028,.009));');
  };
  surface.customProgramCacheKey=()=>key+'|road-lenses';
}
