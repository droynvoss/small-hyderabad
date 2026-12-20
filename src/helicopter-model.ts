import * as T from 'three';
import type { createAircraftLights } from './aircraft-lights.ts';

// Local +Z is the nose. Dimensions in metres until the final vertex pass.
// The H160 has swept Blue Edge blades, a canted Fenestron and a twin-plane
// stabilizer. Use a conventional exposed tail rotor on other families.
const scale=.109,navy='#182734',white='#f4f2eb',ink='#232e37',glass='#345568',gold='#ed8529';
type Vec=[number,number,number];
const rotors=new WeakMap<T.Mesh,[T.Mesh,T.Mesh]>();

function parts() {
  const xyz:number[]=[],rgb:number[]=[],tint=new T.Color();
  function add(g:T.BufferGeometry,color:string,x:number,y:number,z:number) {
    const pos=g.getAttribute('position');
    tint.set(color);
    for(let i=0;i<(g.index?.count??pos.count);i++){
      const j=g.index?.getX(i)??i;
      xyz.push((pos.getX(j)+x)*scale,(pos.getY(j)+y)*scale,(pos.getZ(j)+z)*scale);
      rgb.push(tint.r,tint.g,tint.b);
    }
    g.dispose();
  }
  function oval(x:number,y:number,z:number,w:number,h:number,d:number,color:string) {
    add(new T.SphereGeometry(1,16,10).scale(w,h,d),color,x,y,z);
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,color:string,angle=0) {
    add(new T.BoxGeometry(w,h,d).rotateY(angle),color,x,y,z);
  }
  function rod(a:Vec,b:Vec,r:number,end:number,color:string) {
    const axis=new T.Vector3(...b).sub(new T.Vector3(...a));
    const g=new T.CylinderGeometry(end,r,axis.length(),12);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));
    add(g,color,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  }
  function finish(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.computeVertexNormals();
    g.computeBoundingBox();
    return g;
  }
  return {add,oval,box,rod,finish};
}

function configuration(code:string) {
  const h160=code==='H160';
  const small=/^(R22|R44|R66|B06|B407|B505|AS50|AS55|EC30|EC35|H125|H130|H135|A119)$/.test(code);
  const fan=h160||/^(EC30|EC35|EC55|AS65|H130|H135|H145)$/.test(code);
  const blades=/^(R22|R44|B06)$/.test(code)?2:/^(AS50|AS55|EC30|B505)$/.test(code)?3:h160||code==='A139'?5:4;
  return {h160,small,fan,blades,factor:small?.80:/^(MI17|MI8|S92)$/.test(code)?1.29:1};
}

export function helicopterGeometry(code:string,gear:boolean) {
  const {h160,small,fan,factor}=configuration(code);
  const {add,oval,box,rod,finish}=parts();
  oval(0,0,.32,1.055,1.04,3.48,white);
  oval(0,-.39,.35,.996,.73,3.36,navy);
  oval(0,.175,2.33,.991,.828,1.41,glass);
  oval(0,-.29,3.08,.763,.472,.79,white);
  rod([0,.07,3.76],[0,1.01,2.61],.038,.047,navy);
  rod([0,.19,-1.53],[0,.72,-8.28],.678,.194,white);
  rod([0,.02,-1.95],[0,.62,-8.28],.432,.115,navy);
  for(const side of [-1,1]){
    if(h160)oval(side*.96,.112,.24,.145,.56,1.67,gold);
    oval(side*.96,.112,.24,.149,.51,1.59,navy);
    for(const [i,z] of [-.77,.21,1.17].entries()){
      oval(side*(i===2?.967:1),.177,z,.127,.368,.431,glass);
      box(side*1.075,-.042,z-.26,.065,.048,.162,white);
    }
    rod([side*1.029,-.32,-1.45],[side*1.035,-.29,1.55],.037,.04,gold);
    oval(side*.59,.785,-.43,.443,.418,1.61,white);
    oval(side*.61,.86,.71,.339,.276,.56,ink);
    rod([side*.62,.886,-1.57],[side*.68,.92,-2.19],.275,.206,ink);
    oval(side*.95,-.56,-.76,.308,.214,.756,white);
    if(small){
      for(const z of [-.91,1.2])rod([side*.74,-.61,z],[side*1.01,-1.36,z],.048,.048,ink);
      rod([side*1.01,-1.36,-1.65],[side*1.01,-1.36,1.87],.063,.063,ink);
      rod([side*1.01,-1.36,1.87],[side*1.01,-1.20,2.27],.063,.05,ink);
    }else if(gear){
      rod([side*.94,-.45,-.79],[side*1.09,-1.25,-.79],.074,.057,ink);
      rod([side*1.04,-1.25,-.79],[side*1.19,-1.25,-.79],.214,.214,ink);
    }
  }
  if(gear&&!small){
    rod([0,-.61,2.43],[0,-1.31,2.43],.068,.056,ink);
    rod([-.104,-1.31,2.43],[.104,-1.31,2.43],.154,.154,ink);
  }
  rod([0,1,0],[0,1.68,0],.144,.108,ink);
  oval(0,1.68,0,.34,.145,.34,navy);
  box(0,.68,-6.53,3.53,.093,.65,navy);
  if(h160){
    box(0,1.11,-6.53,3.53,.082,.61,white);
    for(const side of [-1,1])box(side*1.72,.89,-6.53,.067,.48,.61,navy);
  }
  const fin=new T.BoxGeometry(.167,1.25,.83).rotateX(-.37);
  add(fin,navy,0,fan?2.55:1.58,-8.95);
  if(fan){
    add(new T.TorusGeometry(.899,.182,8,32).rotateY(Math.PI/2).rotateZ(.18),white,0,1.21,-8.51);
    add(new T.TorusGeometry(.744,.048,6,32).rotateY(Math.PI/2).rotateZ(.18),navy,0,1.21,-8.51);
  }else rod([0,.64,-8.12],[0,1.27,-8.79],.235,.156,navy);
  const geometry=finish().scale(factor,factor,factor);
  geometry.userData.airframe={code,half:6.7*scale*factor,span:6.7*scale*factor};
  geometry.userData.rotorcraft=true;
  const lamps:Parameters<typeof createAircraftLights>[0]=[];
  for(const side of [-1,1])lamps.push({position:[side*1.72,.75,-6.53].map(v=>v*factor*scale) as Vec,
    kind:'position',size:6,color:side>0?'#ff4643':'#6dfeaf'});
  lamps.push({position:[0,(fan?3.18:2.24)*factor*scale,-9.13*factor*scale],kind:'beacon',size:8,color:'#ff5147'},
    {position:[0,-.58*factor*scale,3.54*factor*scale],kind:'landing',size:9,color:'#fff2c7'});
  return {geometry,lamps};
}

export function attachRotors(model:T.Mesh){
  const {blades,fan,factor,h160}=configuration(model.geometry.userData.airframe.code);
  const hub=parts(),tail=parts();
  for(let i=0;i<blades;i++){
    const angle=i*2*Math.PI/blades;
    const blade=(x:number,z:number,d:number,w:number,sweep:number,color:string)=>
      hub.box(x*Math.cos(angle)+z*Math.sin(angle),0,z*Math.cos(angle)-x*Math.sin(angle),w,.048,d,color,angle+sweep);
    blade(0,2.26,4.3,.265,0,ink);
    blade(h160?.064:0,4.94,1.13,.277,h160?.12:0,ink);
    blade(h160?.033:0,6.03,1.14,.262,h160?-.17:0,ink);
    blade(h160?-.07:0,6.62,.16,.253,h160?-.17:0,gold);
  }
  const n=fan?10:4;
  for(let i=0;i<n;i++){
    const angle=i*Math.PI*2/n,r=fan?.36:.55;
    tail.box(Math.sin(angle)*r,0,Math.cos(angle)*r,.10,.047,r*2,ink,angle);
  }
  tail.oval(0,0,0,.155,.16,.155,navy);
  const main=new T.Mesh(hub.finish(),model.material),antiTorque=new T.Mesh(tail.finish(),model.material);
  main.position.y=1.68*scale*factor;
  antiTorque.position.set(fan?0:.19,1.21,fan?-8.51:-8.74).multiplyScalar(scale*factor);
  antiTorque.rotation.order='ZYX';
  antiTorque.rotation.z=fan?Math.PI/2+.18:Math.PI/2;
  main.scale.setScalar(factor);
  antiTorque.scale.setScalar(factor);
  model.add(main,antiTorque);
  rotors.set(model,[main,antiTorque]);
  model.geometry.addEventListener('dispose',()=>{
    main.geometry.dispose();
    antiTorque.geometry.dispose();
    rotors.delete(model);
  });
}

export function spinRotors(model:T.Mesh,seconds:number){
  const pair=rotors.get(model);
  if(!pair)return;
  // Slow apparent motion to avoid strobing at mobile frame rates.
  pair[0].rotation.y=seconds*9;
  pair[1].rotation.y=seconds*13;
}
