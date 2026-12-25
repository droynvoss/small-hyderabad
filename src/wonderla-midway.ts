import { oval, rectangularPad, type SiteArt, type Point3 } from './site-model-kit';
import { poleLight } from './hitec-facade';
import { river, roundabouts, wonderlaCenter, wonderlaPark } from './wonderla-layout';
import { shade } from './water-park-art';

const ivory='#f7e7bd',gold='#efaa2f',coral='#d8523c',jade='#268274',blue='#2980af';
const paints=[gold,coral,jade,blue];

// The footbridge crosses the south channel, leaving the full river loop open.
function flumes(art:SiteArt){
  const x=wonderlaCenter[0]+river.x,z=wonderlaCenter[1]+river.z,g=art.floor(x,z);
  const ring=(d:number)=>oval(x,z,river.rx+d,river.rz+d,44);
  art.grade(ring(.44),.11,ivory);
  art.grade(ring(.35),.16,'#369fb6');
  art.grade(ring(-.35),.172,ivory);
  art.grade(ring(-.40),.18,'#739451');
  for(const side of [-1,1]){
    art.box(x+side*.235,z+2.27,.032,1.95,.046,g+.433,jade);
    for(let i=0;i<6;i++)art.box(x+side*.235,z+1.32+.38*i,.028,.028,.20,g+.25,ivory);
  }
  art.box(x,z+2.27,.50,1.94,.065,g+.224,'#b68c5c');
  for(const i of [-1,1])for(const j of [-1,1]){
    art.cylinder(x+i*.29,z+j*.38,.045,2.77,g,jade,7);
  }
  for(let k=0;k<4;k++){
    art.box(x,z,.76,1,.066,g+.32+.68*k,ivory);
    if(k>0)for(let j=0;j<7;j++)art.box(x+.15*(k%2?1:-1),z+(j-3)*.125*(k%2?1:-1),.27,.125,.052,g+.26+k*.68-j*.085,gold);
  }
  art.box(x,z,1.02,1.28,.102,g+2.78,coral);
  art.box(x,z,.91,.96,.093,g+2.88,gold);
  for(const side of [-1,1]){
    const cx=x+side*1.35;
    art.cylinder(cx,z,.077,2.04,g,jade,7);
    for(const inner of [false,true]){
      const radius=inner?.53:.932;
      const point=(t:number):Point3=>{
        const a=t*4.5*Math.PI;
        return [cx-side*Math.cos(a)*radius,g+.34+(inner?1.32:2.07)*(1-t),z+Math.sin(a)*radius];
      };
      const [a,b,c]=point(0);
      if(inner)art.taperedRod([x+side*.27,b,z],[a,b,c],.103,.103,blue,8);
      for(let j=0;j<54;j++){
        const p=point(j/54),q=point((j+1)/54);
        const paint=inner?(side===1?blue:'#1d8c77'):(side===1?'#48b44f':'#12a797');
        art.taperedRod(p,q,.106,.112,j%12===0?gold:paint,8);
        if(j%6===3&&!inner){
          const [u,h,v]=p;
          art.cylinder(u,v,.026,h-g-.09,g,'#b6c1bd',6);
        }
      }
      const [u,h,v]=point(1);
      art.taperedRod([u,h,v],[u+side*.42,g+.24,v],.112,.106,inner?blue:jade,8);
    }
    art.grade(oval(cx+side*.4,z+.76,.39,.53),.195,'#49b8d3');
  }
  art.uplight(x,z+1.16,4.8,7);
}

// Two near-vertical speed chutes beside the four mat lanes.
function speedChutes(art:SiteArt){
  const x=wonderlaCenter[0]-1.83,z=wonderlaCenter[1]-1.55,g=art.floor(x,z);
  for(const side of [-1,1]){
    const a=x+side*.193,d=side===1?4.37:6.19;
    art.cylinder(a,z,.044,3.42,g,jade,7);
    const point=(t:number):Point3=>[a,g+.205+2.98*Math.exp(-t*t*8.8),z-t*d];
    for(let j=0;j<19;j++){
      const p=point(j/19),q=point((j+1)/19);
      art.beam(p,q,.263,side===1?'#e53932':'#c4273d',.075);
      for(const e of [-.133,.133])art.beam([a+e,p[1]+.06,p[2]],[a+e,q[1]+.06,q[2]],.038,ivory);
      if(j===4||j===8)art.cylinder(a,p[2],.029,p[1]-g-.026,g,jade,6);
    }
    art.grade(rectangularPad(a,z-d,.36,.89,0),.157,'#54bacc');
  }
  art.box(x,z,.86,.72,.092,g+3.09,ivory);
  art.box(x,z,.92,.84,.115,g+3.48,coral);
  for(let j=0;j<21;j++)art.box(x,z+.29,.348,.039,.043,g+.18+j*.143,ivory);
}

function midway(art:SiteArt){
  const [ox,oz]=wonderlaCenter;
  for(const [index,[u,v]] of roundabouts.entries()){
    const x=ox+u,z=oz+v,g=art.floor(x,z);
    art.grade(oval(x,z,1.57,1.57,24),.108,'#d6bc96');
    art.grade(oval(x,z,1.31,1.31,24),.128,index===1?'#ad6954':'#669f9c');
    art.cylinder(x,z,.21,1.13,g,paints[index],10,.13);
    for(let j=0;j<16;j++){
      const p=(i:number):Point3=>[x+1.21*Math.cos(i*Math.PI/8),g+1.06,z+1.21*Math.sin(i*Math.PI/8)];
      const a=p(j),b=p(j+1);
      if(index===1){
        art.surface([a,b,[x,g+1.72,z]],j%2?ivory:coral);
        art.beam(a,b,.08,j%2?gold:ivory);
      }
      if(j%4===0)poleLight(art,x+(a[0]-x)*1.18,z+(a[2]-z)*1.18,.54);
    }
    art.cylinder(x,z,.23,.20,g+(index===1?1.66:1.11),gold,8,.04,'lamp');
  }
  // A rocky splashdown lagoon and a flume descending from the hillside.
  const x=ox+4.58,z=oz+11.29,g=art.floor(x,z);
  for(let j=0;j<21;j++){
    const a=j*.21-.81,r=1.53+.12*Math.sin(j*3);
    const u=x+r*Math.cos(a),v=z+r*.8*Math.sin(a),h=.64+.38*Math.cos(a-1.5)+.28*Math.sin(j*13);
    art.rock(u,v,.46,h,art.floor(u,v),'#9a7154',a);
  }
  for(let j=0;j<4;j++){
    const a=x+(j-1.5)*.16;
    art.beam([a,g+1.11,z+1.4],[a,g+.195,z+.53],.15,j%2?'#90d8e1':'#e0f4ee',.046);
  }
  for(const side of [-1,1]){
    art.beam([x+side*.44,g+.22,z-.33],[x+side*.44,g+.19,z+.43],.077,coral);
  }
  art.box(x,z,.85,.63,.135,g+.164,'#dd8534');
  art.box(x,z,.77,.37,.043,g+.294,gold);
}

// Hipped kiosks, colonnades and striped shade sails along the visitor routes.
function pavilion(art:SiteArt,x:number,z:number,w:number,d:number,color:string){
  const y=art.floor(x,z),eave=y+.73;
  art.grade(rectangularPad(x,z,w+.27,d+.27,0),.102,'#decbae');
  art.box(x,z,w*.78,d*.74,.63,y,ivory);
  for(const side of [-1,1]){
    art.box(x,z+side*.372*d,w*.65,.036,.298,y+.253,'#355965',0,'glass');
    art.box(x,z+side*.403*d,w*.72,.16,.04,y+.248,color);
    for(const dir of [-1,1])art.box(x+w*.44*side,z+d*.42*dir,.052,.052,.732,y,jade);
    art.surface([[x-w/2,eave,z+side*d/2],[x+w/2,eave,z+side*d/2],[x+w*.33,eave+.32,z],[x-w*.33,eave+.32,z]],color);
    art.surface([[x+w*side/2,eave,z-d/2],[x+w*side/2,eave,z+d/2],[x+w*.33*side,eave+.32,z]],color);
  }
  art.box(x,z,w,d,.069,eave-.067,ivory);
  art.box(x,z,w*.68,.047,.047,eave+.313,gold);
  art.glow(x,z+d*.42,eave-.14,2.25,4.3);
}

export function* wonderlaMidway(art:SiteArt){
  const [x,z]=wonderlaCenter;
  flumes(art);
  speedChutes(art);
  yield;
  midway(art);
  yield;
  for(const [u,v,w,d,paint] of [
    [-1.09,-10.76,3.79,1.49,coral],[7.48,15.14,2.85,1.66,blue],
    [-9.75,11.76,2.32,1.28,gold],[8.04,6.98,2.10,.99,coral],
    [2.45,16.5,2.52,1.44,jade],[-7.57,1.42,1.58,.84,coral],
    [10.21,-3.79,2.15,.92,blue],[-14.51,-5.05,1.54,.87,jade],
  ] as const)pavilion(art,x+u,z+v,w,d,paint);
  for(const [a,b,c,d] of [[-1,-9.1,-1,-10.13],[7,12.9,7.48,14.38],[1.52,13.57,2.45,15.84],
    [10,-5.36,10.21,-4.17],[-14.51,-3.5,-14.51,-4.66],[-7,-1,-7.57,1.07],
    [-7.25,12.28,-8.63,11.76],[8.42,8.33,8.04,7.38],[-5,1,-3.48,-.56],
    [-5.18,-6.7,-6.2,-6.06],[9.57,1.06,9.57,.47],[5,6,4.93,7.58],
    [-3.9,8.96,-2.93,9.45],[1.47,-5.34,2.65,-6.58],[-5.54,10.1,-4.81,12.22],
    [-6.5,5.85,-4.6,6.25],[-6.5,5.85,-8.7,5.85],[3,4.5,2.8,2.02],
    [7,12.9,9.31,12.9],[3,4.5,.17,5.7],[2,8.2,1.52,9.12],[-8.45,-1.64,-10.23,-1.61],
    [4.6,-5.18,4.6,-6.39],[10,-5.36,10,-6.45],[-5.54,10.1,-7.35,9.61],[-7.35,9.61,-8.75,9.33]]){
    art.path([[x+a,z+b],[x+c,z+d]],.39,.132,'#e4c99e');
  }
  // Three peaked bays cover the ticket queues at the gate.
  for(let i=0;i<3;i++){
    const u=x-15.06+i*.78,v=z-3.52,g=art.floor(u,v);
    for(const side of [-1,1]){
      art.box(u,v+side*.54,.78,.054,.08,g+.81,jade);
      art.cylinder(u-.36,v+side*.54,.032,.83,g,ivory,6);
      art.surface([[u-.39,g+.87,v+side*.56],[u+.39,g+.87,v+side*.56],[u,g+1.25,v]],ivory);
      art.surface([[u+side*.39,g+.87,v-.56],[u+side*.39,g+.87,v+.56],[u,g+1.25,v]],i===1?gold:ivory);
    }
  }
  for(let j=0;j<5;j++){
    shade(art,x+.57-j*.69,z-9.84,.0,j);
    shade(art,x+10.86-j*.69,z-2.64,0,j+1);
  }
  yield;
  // Staggered groves along the inside of the fence. The west edge is
  // occupied by the entrance buildings and the northeast by the beach.
  for(let i=1;i<wonderlaPark.length;i++){
    const [a,b]=wonderlaPark[i-1],[c,d]=wonderlaPark[i];
    const n=Math.floor(Math.hypot(c-a,d-b)/.68);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,r=.957+.014*Math.cos(j*2.37);
      const u=(a+t*(c-a))*r,v=(b+t*(d-b))*r;
      if(u<-10&&v>-5.86&&v<11.9||u>8.5&&v>8.75&&v<15.44||v< -8&&u>7.08||v>16.62&&u>1&&u<4||v< -10.9&&u>-3.16&&u<1.26||v>1&&v<7&&u>11)continue;
      art.tree(x+u,z+v,.82+.59*(.5+.5*Math.sin(4*j+i)),['#416d47','#5d893e','#387754','#799740'][j%4],j%6===0,'canopy');
    }
  }
  for(const [a,b,r] of [[8.09,-3.14,.94],[-7.68,-10.04,.58],[-9.5,-2.61,.44],[-1.1,3.55,1.2],
    [10.06,2.85,.82],[10.81,4.85,.62],[.39,-6.83,.68],[2.69,6.52,.46],[-7.34,14.26,.75],
    [-6.99,-2.44,.62],[.41,14.60,.62],[11.04,7.47,.44],[-5.9,3.91,.39],[-2.48,4.25,.75],[-8.85,14.27,.79],[-3.65,2.85,.74],[-12.46,-7.82,.37],[1.34,4.12,.55]]){
    art.grade(oval(x+a,z+b,r,.73*r,14),.123,'#668a4b');
    for(let i=0;i<6;i++)art.tree(x+a+.65*r*Math.cos(i*1.05),z+b+.42*r*Math.sin(i*1.05),
      .4+.5*r+.26*Math.sin(i*4),i%2?'#56792f':'#347154',i===3,'canopy');
  }
}
