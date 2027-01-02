import * as T from 'three';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { Ring } from './site-model-kit';
import type { MapPoint } from './transit-data';

export function measureUppalGround(ring:Ring, floor:(x:number,z:number)=>number) {
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
  const rx=(Math.max(...xs)-Math.min(...xs))/2,rz=(Math.max(...zs)-Math.min(...zs))/2;
  const x=Math.min(...xs)+rx,z=Math.min(...zs)+rz;
  const samples:number[]=[];
  for(let i=0;i<72;i++){
    const a=i*Math.PI*2/72;
    samples.push(floor(x+rx*Math.cos(a),z+rz*Math.sin(a)));
  }
  for(let u=-rx;u<=rx;u+=1.5)for(let v=-rz;v<=rz;v+=1.5){
    if((u/rx)**2+(v/rz)**2<1)samples.push(floor(x+u,z+v));
  }
  const ground=Math.max(...samples)+.07;
  return {x,z,rx,rz,ground,footing:Math.min(...samples)-.14,pitchY:ground+.132};
}

export function createUppalCricket(origin:MapPoint,floor:(x:number,z:number)=>number,coverage:SiteCoverage,ring:Ring) {
  const {x,z,pitchY}=measureUppalGround(ring,floor);
  const group=new T.Group();
  group.name='uppal-cricket-activity';
  group.position.set(x-origin[0],pitchY+.019,z-origin[1]);
  const fielders:MapPoint[]=[[-3.7,-2.8],[-1.6,-4],[1.55,-4.5],[3.8,-2.6],[4.16,.4],[2.8,2.65],[-3.5,1.65],[-2.4,3.1],[1.24,4.0]];
  const playerCount=5+fielders.length;
  const material=new T.MeshStandardMaterial({color:'#ffffff',roughness:.85,emissive:'#343443',emissiveIntensity:.30});
  applySiteCoverage(material,coverage,true);
  const kits=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,playerCount*6+1);
  const heads=new T.InstancedMesh(new T.IcosahedronGeometry(.5,1),material,playerCount*2+1);
  const dummy=new T.Object3D();
  const color=new T.Color();
  const styles=[
    ['#ef8043','#dd6232','#353845'],['#ef8043','#dd6232','#353845'],
    ['#557bad','#405786','#42638e'],['#557bad','#405786','#42638e'],
    ['#dfddd1','#555a61','#e4e0d2'],
  ];
  for(let i=0;i<playerCount;i++){
    const [shirt,trousers,hat]=styles[i]??styles[2];
    const skin=['#ba8e70','#a6785d','#d0a17b'][i%3];
    heads.setColorAt(i*2,color.set(skin));
    heads.setColorAt(i*2+1,color.set(hat));
    for(const [j,tint] of [shirt,shirt,shirt,trousers,trousers,'#e4ddd0'].entries())
      kits.setColorAt(i*6+j,color.set(tint));
  }
  kits.setColorAt(playerCount*6,color.set('#c6a06c'));
  heads.setColorAt(playerCount*2,color.set('#f5efd9'));
  for(const mesh of [kits,heads]){
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.boundingSphere=new T.Sphere(new T.Vector3(),6.4);
    group.add(mesh);
  }

  const {lerp,smoothstep}=T.MathUtils;
  function put(mesh:T.InstancedMesh,i:number,x:number,y:number,z:number,w:number,h:number,d:number,heading=0,swing=0){
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(swing,heading,0,'YXZ');
    dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
  }
  function player(i:number,x:number,z:number,heading:number,stride=0,arm=0,crouch=0){
    const across=Math.cos(heading),back=-Math.sin(heading),forwardX=-back,forwardZ=across;
    // Keep the same pitch and crease. Only local kit and pose offsets are in body space.
    const height=.106-crouch,step=Math.sin(stride)*.028;
    const i6=i*6;
    put(kits,i6,x,height,z,.039,.067,.031,heading);
    for(const side of [-1,1]){
      const reach=step*side*.9+Math.abs(arm)*.014;
      const ax=x+side*.024*across+reach*forwardX,az=z+side*.024*back+reach*forwardZ;
      const lx=x+side*(.011*across-step*.7*forwardX),lz=z+side*(.011*back-step*.7*forwardZ);
      put(kits,i6+(side<0?1:2),ax,height+.007+Math.abs(arm)*.027,az,.013,.055,.015,heading,arm*side+stride%1*side*.22);
      put(kits,i6+(side<0?3:4),lx,.044-crouch*.5,lz,.017,.078-crouch,.020,heading,side*step*11);
    }
    put(kits,i6+5,x,.008,z,.039,.016,.029,heading);
    put(heads,i*2,x,height+.047,z,.025,.032,.026);
    put(heads,i*2+1,x+forwardX*.004,height+.062,z+forwardZ*.004,.031,.016,.035,heading);
  }

  let lastTime=-1;
  function update(time:number){
    if(time===lastTime)return;
    lastTime=time;
    const t=time%8.4;
    const run=smoothstep(t,2.36,4.54);
    const reset=smoothstep(t,5.72,7.80);
    const crease=run*(1-reset);
    const swing=smoothstep(t,2.02,2.23)-smoothstep(t,2.35,2.74);
    const batZ=.83-1.66*crease;
    player(0,.20,batZ,crease>.025&&reset===0?Math.PI:-2.64,Math.sin(run*Math.PI)*t*10,1.23*swing);
    player(1,-.25,-.81+1.62*crease,crease>.025&&reset===0?0:.32,Math.sin(run*Math.PI)*t*10);
    put(kits,playerCount*6,.237+swing*.033,.053+swing*.073,batZ-.006-swing*.055,.013,.088,.010,-.21,lerp(-.35,1.19,swing));

    const runup=smoothstep(t,.23,1.69),retreat=smoothstep(t,2.28,5.40);
    const bowling=smoothstep(t,1.26,1.67)-smoothstep(t,1.72,2.02);
    player(2,-.07+.20*retreat,-2.48+1.57*runup*(1-retreat),retreat>0&&retreat<1?Math.PI:0,
      (Math.sin(Math.PI*runup)+.58*Math.sin(Math.PI*retreat))*t*14,2.05*bowling);
    player(3,.02,1.22,Math.PI,0,.18,.037);
    player(4,.52,-1.22,.20);

    const chase=smoothstep(t,2.55,4.20)-smoothstep(t,5.10,7.44);
    for(let i=0;i<fielders.length;i++){
      const [fx,fz]=fielders[i];
      const move=i===4?chase:0;
      const px=fx-1.38*move,pz=fz+.92*move;
      player(i+5,px,pz,Math.atan2(-px,-pz),move*Math.sin(t*7)*4,0,.019*(i===4?smoothstep(t,3.7,4.15)-smoothstep(t,4.20,4.55):0));
    }

    let bx=-.07,bz=-.89,by=.15,size=0;
    if(t>=1.68&&t<2.23){
      const progress=(t-1.68)/.55;
      bz=lerp(-.89,.76,progress);
      by=progress<.68?lerp(.15,.01,progress/.68):lerp(.01,.074,(progress-.68)/.32);
      size=.030;
    }else if(t>=2.23&&t<4.26){
      const progress=(t-2.23)/2.03;
      bx=lerp(.18,2.79,progress);bz=lerp(.76,1.29,progress);
      by=.023+.17*Math.sin(Math.min(1,progress*1.82)*Math.PI);
      size=.033;
    }else if(t>=4.54&&t<5.53){
      const progress=(t-4.54)/.99;
      bx=lerp(2.79,.06,progress);bz=lerp(1.29,1.22,progress);
      by=.091+.26*Math.sin(progress*Math.PI);size=.031;
    }
    put(heads,playerCount*2,bx,by,bz,size,size,size);
    kits.instanceMatrix.needsUpdate=heads.instanceMatrix.needsUpdate=true;
  }
  update(0);
  return {group,update};
}
