import { ShapeUtils, Vector2 } from 'three';
import type { MapPoint } from './transit-data';
import { type Point3, type Ring, type SiteArt } from './site-model-kit';
import { skylineSites, type SkylineKey } from './skyline-site-places';

const tau=Math.PI*2;
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;

function sculptureSite(art:SiteArt,key:Extract<SkylineKey,'fish'|'deepam'>,turn:number) {
  const [x,z]=skylineSites.find(site=>site.key===key)!.center;
  const c=Math.cos(turn),s=Math.sin(turn),y=art.floor(x,z);
  const at=(u:number,v:number):MapPoint=>[x+c*u-s*v,z+s*u+c*v];
  const model=(u:number,v:number,h:number):Point3=>[x+c*u-s*v,y+h,z+s*u+c*v];
  const ring=(points:Ring)=>points.map(([u,v])=>at(u,v));
  const box=(u:number,v:number,w:number,d:number,h:number,low:number,color:string)=>{
    art.box(...at(u,v),w,d,h,y+low,color,-turn);
  };
  const oval=(u:number,v:number,rx:number,rz:number,count=32):Ring=>Array.from({length:count},(_,i)=>{
    const a=i/count*tau;
    return at(u+rx*Math.cos(a),v+rz*Math.sin(a));
  });
  return {at,model,ring,box,oval,y};
}

const fishProfiles=[
  [-2.61,1.02,.27,.38],[-2.46,1.08,.50,.59],[-2.21,1.17,.67,.78],[-1.93,1.25,.81,.93],
  [-1.55,1.27,.88,1.00],[-1.13,1.29,.90,1.05],[-.69,1.31,.92,1.09],[-.25,1.32,.94,1.13],
  [.19,1.31,.92,1.12],[.62,1.29,.89,1.08],[1.04,1.27,.83,1.00],
  [1.28,1.23,.75,.92],[1.40,1.20,.70,.87],[1.65,1.14,.61,.77],
  [1.91,1.07,.47,.62],[2.14,1.00,.34,.44],[2.31,.94,.19,.24],[2.38,.92,.045,.066],[2.40,.92,0,0],
];

export function* buildFishBuilding(art:SiteArt) {
  const f=sculptureSite(art,'fish',.245);
  const p=(u:number,angle:number,offset=0)=>{
    const i=Math.max(1,fishProfiles.findIndex(profile=>profile[0]>=u));
    const a=fishProfiles[i-1],b=fishProfiles[i];
    const t=(u-a[0])/(b[0]-a[0]);
    return f.model(u,(mix(a[3],b[3],t)+offset)*Math.cos(angle),
      mix(a[1],b[1],t)+(mix(a[2],b[2],t)+offset)*Math.sin(angle));
  };

  art.grade(f.ring([[-2.9,-1.55],[-2.9,1.6],[2.54,1.65],[2.69,-1.18],[2.05,-1.64]]),.05,'#a5a89c');
  for(const [u,v] of [[-1.72,-.58],[-1.72,.58],[-.76,-.70],[-.76,.70],[.52,-.67],[.52,.67],[1.54,-.48],[1.54,.48]]){
    const [x,z]=f.at(u,v);
    const ground=art.floor(x,z);
    art.cylinder(x,z,.10,Math.max(.26,f.y+.69-ground),ground,'#989f9b',8,.084);
  }
  f.box(.22,-.05,3.8,.85,.45,.20,'#7f8889');

  const silver=['#bbc9cb','#c5cfd0','#ccd4d3','#c0c9cb','#a6b3b8','#aebbc0'];
  const segments=48;
  // Leave a fine reveal between strips of cladding and wrap the blue gill around the shell.
  for(let ring=0;ring<fishProfiles.length-1;ring++){
    const a=fishProfiles[ring][0],b=fishProfiles[ring+1][0];
    const gill=a>=1.28&&b<=1.40;
    const crease=ring>0&&ring<fishProfiles.length-3;
    if(crease)for(let j=0;j<segments;j++){
      const t=j/segments*tau,q=(j+1)/segments*tau;
      art.surface([p(a-.005,t),p(a+.013,t),p(a+.013,q),p(a-.005,q)],
        ring===2||ring===3?'#687c85':'#9ba9ad','metal');
    }
    for(let j=0;j<segments;j++){
      const t=(j+.035)/segments*tau,q=(j+.965)/segments*tau;
      const tint=gill?Math.sin(t)>.19?'#477e9f':'#396179'
        :silver[(Math.floor((1+Math.sin(t))*2)+((ring*13+j*7)%11===0?1:0))%silver.length];
      art.surface([p(a,t),p(b,t),p(b,q),p(a,q)],tint,gill?'glass':'metal');
      art.surface([p(a,q),p(b,q),p(b,(j+1.035)/segments*tau),p(a,(j+1.035)/segments*tau)],gill?tint:'#aab7bb','metal');
    }
    yield;
  }
  const window=(u:number,v:number,a:number,w:number,depth:number)=>[
    p(u,a-w,depth),p(v,a-w,depth),p(v,a+w,depth),p(u,a+w,depth),
  ];
  for(const side of [-1,1]){
    for(const a of [-.43,.018,.46]){
      for(let n=0;n<13;n++){
        const u=-1.79+n*.23;
        const theta=side===1?a:Math.PI-a;
        art.surface(window(u,u+.175,theta,.083,.019),'#86989e','metal');
        art.surface(window(u+.017,u+.161,theta,.061,.027),(n+Math.round(a*10))%5===0?'#668894':'#465e6e','glass');
      }
    }
    const eyeAngle=side===1?.42:Math.PI-.42;
    const eye=(rx:number,ry:number,offset:number)=>Array.from({length:24},(_,i)=>{
      const a=i/24*tau;
      return p(1.822+rx*Math.cos(a),eyeAngle+ry*Math.sin(a),offset);
    });
    art.surface(eye(.153,.195,.018),'#738997','metal');
    art.surface(eye(.126,.159,.022),'#397b9e','glass');
    art.surface(eye(.066,.079,.024),'#244451','glass');
    const [x,y,z]=p(1.79,eyeAngle+(side===1?.047:-.047),.024);
    art.rock(x,z,.022,.017,y,'#cbd9dc');
  }
  // Dorsal fin and the swept upper and lower edges of the tail.
  const fin=(profile:[number,number][],thickness:number,warm:string)=>{
    const [left,right]=[-1,1].map(side=>profile.map(([u,h],i)=>
      f.model(u,side*thickness*(i===0||i===profile.length-1?1:.36),h)));
    const faces=ShapeUtils.triangulateShape(profile.map(([u,h])=>new Vector2(u,h)),[]);
    for(const face of faces){
      art.surface(face.map(i=>left[i]),warm,'metal');
      art.surface(face.map(i=>right[i]).reverse(),warm,'metal');
    }
    for(let i=0;i<profile.length;i++){
      const j=(i+1)%profile.length;
      art.surface([left[i],left[j],right[j],right[i]],'#cad2d2','metal');
    }
  };
  fin([[.26,2.14],[.06,2.32],[-.25,2.51],[-.63,2.58],[-1.05,2.57],[-.87,2.39],[-.85,2.14]],.11,'#aebdc3');
  fin([[-2.30,.67],[-2.55,.78],[-2.83,.56],[-3.14,.48],[-3.04,1.11],[-2.99,1.56],[-3.13,2.18],
    [-2.91,2.11],[-2.67,1.91],[-2.46,1.62],[-2.31,1.61]],.18,'#afbec2');
  for(const t of [.1,.38,.67]){
    art.beam(f.model(-2.38,-.073,.80+t),f.model(-3.015,-.071,.61+t*1.80),.017,'#9eacb1');
  }

  art.prism(f.oval(-.21,1.03,.73,.53),f.y+.59,.14,'#9ba9aa','#d6d9d4');
  f.box(-.20,1.025,.8,.30,.54,.05,'#526c76');
  for(let i=0;i<5;i++){
    f.box(-.20,1.66-i*.085,1.00,.15,.027+i*.042,.035,'#b3b8b1');
  }
  for(const u of [-.69,.28]){
    const [x,z]=f.at(u,1.37);
    art.cylinder(x,z,.054,.59,art.floor(x,z),'#9eacab',10);
    art.lamp(x,z,f.y+.56);
  }
  const walk=Array.from({length:25},(_,i)=>{
    const angle=Math.PI+i/24*Math.PI;
    return f.at(1.96*Math.cos(angle),-.56+2.05*Math.sin(angle));
  });
  art.grade(f.ring([[-2.12,-1.6],[-1.96,-2.45],[-1.35,-3.04],[1.32,-3.03],
    [1.91,-2.48],[2.10,-1.6]]),.042,'#8b9b76');
  for(const u of [-.57,.57]){
    art.grade(f.oval(u,-1.82,.36,.51,16),.063,'#647e60');
  }
  art.path(walk,.36,.052,'#b9b8a8');
  art.path([f.at(0,-2.48),f.at(0,-3.29)],.30,.053,'#b9b8a8');
  for(const u of [-2.65,2.53])for(const v of [-1.66,1.79]){
    const [x,z]=f.at(u,v);
    art.tree(x,z,.67,'#718862',true);
  }
  yield;
}

type LampRing=[height:number,shift:number,radiusX:number,radiusZ:number];

export function* buildAmaraDeepam(art:SiteArt) {
  const f=sculptureSite(art,'deepam',-.035);
  const foundation:Ring=[[-3.96,-.93],[-3.61,1.28],[-2.70,2.14],[4.70,2.15],[4.80,-5.55],[-5.2,-5.55],[-4.66,-3.08]];
  art.grade(f.ring(foundation),.044,'#b2afa3');
  const stoneRows=['#c4beb0','#b7b5a8','#c0baab'];
  for(let row=0;row<5;row++){
    const v=1.59+row*.087;
    f.box(.08,v,4.33-row*.22,.106,.13-row*.017,.017,stoneRows[row%3]);
  }
  art.prism(f.oval(.05,.02,2.53,1.89,42),f.y-.09,.22,'#979d97','#c5c1b4');
  art.prism(f.oval(.10,-.03,2.19,1.53,42),f.y+.095,.64,'#79888b','#777e7d');
  for(let index=0;index<34;index++){
    const a=index/34*tau,b=(index+.9)/34*tau;
    const base=(angle:number,y:number)=>f.model(.10+2.195*Math.cos(angle),-.03+1.535*Math.sin(angle),y);
    art.surface([base(a,.22),base(a,.69),base(b,.69),base(b,.22)],index%7===0?'#708887':'#475f64','glass');
  }
  const diya:LampRing[]=[
    [.39,.04,1.91,1.37],[.50,-.02,2.12,1.54],[.68,-.06,2.34,1.68],[.89,-.08,2.45,1.74],
    [1.11,-.08,2.46,1.74],[1.32,-.10,2.43,1.70],[1.51,-.12,2.34,1.62],
    [1.66,-.14,2.22,1.50],[1.76,-.17,2.10,1.38],[1.82,-.20,1.92,1.26],
  ];
  const shellPoint=([y,shift,rx,rz]:LampRing,a:number)=>{
    const nose=Math.max(0,-Math.cos(a))**4;
    return f.model(shift+rx*Math.cos(a)-nose*.22,Math.sin(a)*rz*(1-nose*.09),y+nose*.12);
  };
  const shades=['#9daea5','#aab8b2','#a6b7b7','#bac8c8','#c4cfd0','#cdd5d3','#c6d0d0','#c8d2d1','#d0d8d6'];
  for(let j=0;j<diya.length-1;j++){
    for(let i=0;i<64;i++){
      const a=i/64*tau,b=(i+1)/64*tau;
      const color=(i*13+j*7)%19===0&&j<3?'#a3b2ab':shades[j];
      art.surface([shellPoint(diya[j],a),shellPoint(diya[j+1],a),
        shellPoint(diya[j+1],b),shellPoint(diya[j],b)],color,'metal');
    }
    yield;
  }
  const rim=diya.at(-1)!;
  for(let i=0;i<64;i++){
    art.surface([f.model(-.17,0,1.87),shellPoint(rim,i/64*tau),shellPoint(rim,(i+1)/64*tau)],'#cbd2cf','metal');
  }
  const wickX=-1.61;
  art.prism(f.oval(wickX,.14,.53,.45,24),f.y+1.79,.19,'#9f8961','#c5b479');
  const flame=[
    [1.95,-.03,.32,.30,0],[2.11,-.04,.43,.34,.15],[2.29,.01,.43,.32,.38],[2.45,.08,.34,.25,.59],
    [2.59,.02,.25,.17,.85],[2.75,-.091,.19,.13,1.2],[2.91,-.109,.13,.087,1.4],
    [3.05,-.047,.089,.052,1.6],[3.22,.10,.035,.024,1.78],[3.30,.19,0,0,1.80],
  ];
  const flamePoint=([h,dx,rx,rz,spin]:number[],a:number)=>{
    const u=Math.cos(a)*rx*(1+Math.sin(a*3)*.19),v=Math.sin(a)*rz;
    return f.model(wickX+dx+Math.cos(spin)*u-Math.sin(spin)*v,
      .14+(h-2.17)*.14+Math.sin(spin)*u+Math.cos(spin)*v,h);
  };
  const flameTints=['#c68b43','#d9a451','#d1a055','#edb764','#dfaa53','#d29c4c','#f2c167'];
  for(let j=0;j<flame.length-1;j++)for(let i=0;i<28;i++){
    const a=i/28*tau,b=(i+1)/28*tau;
    const lit=(i+2*j)%28>18&&(i+2*j)%28<24;
    const color=flameTints[(Math.floor(i/4)+Math.floor(j/3))%flameTints.length];
    art.surface([flamePoint(flame[j],a),flamePoint(flame[j+1],a),
      flamePoint(flame[j+1],b),flamePoint(flame[j],b)],color,lit?'lamp':'metal');
  }
  yield;

  // The formal forecourt extends north from the glazed entrance.
  for(const u of [-2.89,-1.22,1.10,2.75]){
    for(const v of [-2.54,-4.32]){
      art.grade(f.ring([[u-.68,v-.59],[u+.68,v-.59],[u+.68,v+.59],[u-.68,v+.59]]),.061,'#64815f');
      art.grade(f.oval(u,v,.30,.26,12),.069,'#8da072');
    }
  }
  for(const u of [-3.94,3.77]){
    f.box(u,-3.83,1.05,2.02,.23,.046,'#aba497');
    f.box(u,-3.83,1.15,2.12,.069,.27,'#c3bbaa');
  }
  art.grade(f.ring([[-.34,-5.16],[.38,-5.16],[.38,-2.2],[-.34,-2.2]]),.060,'#789a9b');
  for(const v of [-4.86,-4.48,-4.10,-3.72,-3.34,-2.96,-2.58]){
    const [x,z]=f.at(.02,v);
    const y=art.floor(x,z)+.065;
    art.cylinder(x,z,.026,.10,y,'#b7cfcc',7,.008);
  }
  for(const u of [-4,3.91])for(const v of [-4.75,-2.90,-1.08,1.50]){
    const [x,z]=f.at(u,v),y=art.floor(x,z);
    art.cylinder(x,z,.031,.35,y,'#8e8e7c',7);
    art.lamp(x,z,y+.35);
  }
  for(const u of [-.70,-.41,.41,.70]){
    f.box(u,-1.62,.077,.081,.56,.07,'#9b876f');
  }
  f.box(0,-1.7,1.7,.26,.071,.64,'#a0a7a0');
  yield;
}
