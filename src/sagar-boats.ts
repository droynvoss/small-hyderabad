import * as T from 'three';
import { createPositionLights } from './aircraft-lights';
import { architecturalEdges } from './illustrated-material';
import { FaceInk, illustrateLandmark, inkBuffer } from './landmark-ink';

export type LakeCraft='launch'|'bhagmati'|'cruiser'|'speedboat';
export const hullScale:Record<LakeCraft,number>={launch:.49,bhagmati:.81,cruiser:.75,speedboat:.295};
type Point=[number,number,number];

export type BoatHours=import('./solar-paint').SolarLighting['boats'];

export function boatService(kind:LakeCraft){
  return kind==='launch'||kind==='speedboat'?'lumbini':'sunUp';
}

// One indexed sheet takes the place of the two hard-edged wake strips.
// The centre vertex of each row carries the peak opacity. A negative value
// marks the contact shadow, which stays attached when the ferry ties up.
export function boatWake(kind:LakeCraft){
  const xyz:number[]=[],alpha:number[]=[],indices:number[]=[];
  function strip(side:number,rows:number[][]){
    const start=alpha.length;
    for(const [x,z,width,opacity] of rows){
      const i=alpha.length;
      if(i>start)for(const j of [i,i+1])indices.push(j-3,j-2,j,j,j-2,j+1);
      for(let edge=-1;edge<=1;edge++){
        xyz.push(side*x+edge*width,0,z);
        alpha.push(edge?0:opacity);
      }
    }
  }
  const twin=kind==='cruiser'||kind==='bhagmati';
  const beam=kind==='launch'?.39:twin?.47:.44;
  strip(0,[[0,1.6,.26,0],[0,.69,beam*1.72,-.74],[0,-1.13,beam*1.68,-.8],[0,-1.59,.39,0]]);
  for(const side of [-1,1]){
    // Twin hulls part the water farther apart at the bow.
    strip(side,[[twin?.35:.09,1.49,.027,0],[beam+.025,.68,.092,.84],
      [beam+.063,-1.18,.132,.89],[.89,-2.98,.19,.67],[1.57,-5.25,.255,.32],[2.55,-9,.37,0]]);
  }
  const geometry=new T.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('edgeAlpha',new T.Float32BufferAttribute(alpha,1));
  const material=new T.ShaderMaterial({
    uniforms:{tint:{value:new T.Color('#eef8e9')},phase:{value:0},strength:{value:.85},reach:{value:1}},
    vertexShader:`attribute float edgeAlpha;
      uniform float reach, phase, strength;
      varying float vWakeAlpha;
      void main(){
        vec3 p=position;
        // Contract the trail towards the transom near a berth. Neither
        // the bow nor the contact shadow moves relative to the hull.
        if(p.z < -1.6){
          p.x=sign(p.x)*mix(.48,abs(p.x),reach);
          p.z=mix(-1.23,p.z,reach);
        }
        vWakeAlpha=edgeAlpha;
        if(edgeAlpha>0.)vWakeAlpha*=strength*(.76+.24*sin(2.8*p.z+phase+sign(p.x)));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`uniform vec3 tint;
      varying float vWakeAlpha;
      void main(){
        gl_FragColor=vec4(vWakeAlpha<0. ? vec3(.004,.036,.061) : tint,abs(vWakeAlpha));
        #include <colorspace_fragment>
      }`,
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  });
  return new T.Mesh(geometry,material);
}

// Water already traversed on departure, in local hull coordinates.
// The trail spans 7.77 units beyond the stern at -1.23.
export function wakeReach(clearance:number,scale:number){
  return T.MathUtils.clamp((clearance/scale-1.23)/7.77,0,1);
}

function boatParts(){
  const xyz:number[]=[],rgb:number[]=[],ink=new FaceInk(),tint=new T.Color();
  function face(color:string,a:Point,b:Point,c:Point,d:Point,outline=true){
    if(outline&&architecturalEdges)ink.panels(xyz.length/3);
    xyz.push(...a,...b,...c,...a,...c,...d);
    tint.set(color);
    for(let i=0;i<6;i++)rgb.push(tint.r,tint.g,tint.b);
  }
  function box(color:string,x:number,y:number,z:number,w:number,h:number,d:number){
    const end=(v:number):Point[]=>[[x-w/2,y-h/2,v],[x+w/2,y-h/2,v],[x+w/2,y+h/2,v],[x-w/2,y+h/2,v]];
    const a=end(z-d/2),b=end(z+d/2);
    face(color,a[3],a[2],a[1],a[0]);face(color,b[0],b[1],b[2],b[3]);
    for(let i=0;i<4;i++){const j=(i+1)%4;face(color,a[i],a[j],b[j],b[i])}
  }
  function finish(){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geometry.computeVertexNormals();
    if(architecturalEdges)geometry.userData.ink=ink;
    return geometry;
  }
  return {face,box,finish};
}

// Dimensions are local to the hull. The launch carries warm strips under
// the canopy, the open boat has low gunwale lights and a lit windscreen rail.
export function runningLights(kind:LakeCraft,lamps?:Parameters<typeof createPositionLights>[0]){
  if(boatService(kind)!=='lumbini')return;
  const {box,finish}=boatParts();
  const launch=kind==='launch',warm='#ffde93';
  for(const side of [-1,1]){
    const nav=side>0?'#ff4637':'#42ffac';
    lamps?.push({position:launch?[side*.493,.759,.704]:[side*.476,.408,.597],color:nav,size:8});
    if(launch){
      box(nav,side*.451,.718,.704,.087,.076,.132);
      box(warm,side*.445,.661,-.17,.046,.046,1.91);
      for(let i=0;i<5;i++)box('#fff1bf',side*.397,.602,-.876+i*.358,.026,.12,.044);
    }else{
      box(nav,side*.443,.367,.597,.082,.076,.145);
      box(warm,side*.458,.376,-.617,.04,.036,.965);
    }
  }
  lamps?.push({position:launch?[0,.841,.654]:[0,.566,.253],color:'#fff7d6',size:12},
    {position:launch?[0,.379,-1.23]:[0,.468,-1.35],color:warm,size:9});
  if(launch){
    box('#fff7d6',0,.802,.654,.083,.064,.095);
    box(warm,0,.344,-1.203,.153,.06,.066);
  }else{
    box('#fff7d6',0,.541,.253,.716,.041,.037);
    box(warm,0,.44,-1.328,.127,.046,.076);
  }
  return finish();
}

export function boatLighting(kind:LakeCraft){
  const lamps:Parameters<typeof createPositionLights>[0]=[];
  const geometry=runningLights(kind,lamps);
  if(!geometry)return;
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true}));
  mesh.add(createPositionLights(lamps));
  return mesh;
}

// Local +Z is forward. Sections follow the waterline from transom to bow.
// Boats on the pier use the same vertex colours and face boundaries as the
// moving fleet, batched with the park instead of adding a draw per fitting.
export function lakeHull(kind:LakeCraft,occupied=false){
  const {box,face,finish}=boatParts();
  const white='#fcf7eb',blue='#126da9',navy='#183d60',glass='#275266',orange='#f16a27',black='#26313a';
  const launch=kind==='launch',fast=kind==='speedboat',bhagmati=kind==='bhagmati';
  const cruise=!launch&&!fast;
  function hull(x:number,w:number){
    const stations=[[-1.23,.93,0],[-.85,1,0],[.58,1,.016],[.98,.88,.031],[1.29,.56,.063],[1.49,.074,.094]];
    const deck=cruise?.23:.244;
    const bands:[number,number,string][]=[
      [-.075,.77,navy],[.039,.92,launch?'#04a0cf':white],
      [deck-.061,1,fast?'#ce453e':launch?white:blue],[deck-.022,1,launch?blue:white],[deck,1,'#bebbb2'],
    ];
    const section=(i:number,k:number,side:number):Point=>{
      const [z,width,rise]=stations[i],[y,flare]=bands[k];
      return [x+side*w*width*flare,y+rise*k/4,z];
    };
    for(let i=1;i<stations.length;i++){
      for(const s of [-1,1])for(let k=0;k<4;k++){
        face(bands[k][2],section(i-1,k,s),section(i,k,s),section(i,k+1,s),section(i-1,k+1,s),false);
      }
      face(bands[4][2],section(i-1,4,-1),section(i,4,-1),section(i,4,1),section(i-1,4,1),false);
    }
    for(const i of [0,stations.length-1])for(let k=0;k<4;k++){
      face(bands[k][2],section(i,k,-1),section(i,k,1),section(i,k+1,1),section(i,k+1,-1),false);
    }
  }
  function buoy(x:number,y:number,z:number){
    const p=(i:number,r:number):Point=>[x,y+Math.sin(i*Math.PI/6)*r,z+Math.cos(i*Math.PI/6)*r];
    for(let i=0;i<12;i++)face(i%3?orange:white,p(i,.05),p(i+1,.05),p(i+1,.095),p(i,.095),false);
  }
  if(cruise){
    for(const s of [-1,1])hull(.337*s,.141);
    box(white,0,.246,-.045,.956,.084,2.38);
    box(blue,0,.293,-.045,.966,.035,2.39);
    box(white,0,.457,-.17,.865,.312,1.90);
    box(white,0,.645,-.076,.996,.072,2.33);
    box(bhagmati?blue:navy,0,.677,-.076,1,.03,2.34);
    const bridgeWidth=bhagmati?.59:.72;
    box(white,0,.82,.705,bridgeWidth,.277,.46);
    for(const side of [-1,1])box(glass,side*bridgeWidth*.24,.86,.94,bridgeWidth*.434,.116,.018);
    box(bhagmati?blue:white,0,.974,.711,bridgeWidth+.065,.042,.515);
    box(white,0,1.095,.71,.021,.216,.021);
    // A stretched awning over the open upper deck, with a scalloped border.
    for(const s of [-1,1]){
      if(bhagmati){
        face(white,[0,1.057,-1.19],[0,1.057,.438],[s*.466,.99,.438],[s*.466,.99,-1.19]);
      }else{
        for(let i=0;i<4;i++){
          const at=(j:number,z:number):Point=>[s*.466*j/4,1.14-.15*(j/4)**2,z];
          face('#fff1d8',at(i,-1.19),at(i,.438),at(i+1,.438),at(i+1,-1.19),false);
        }
      }
      box(glass,s*(bridgeWidth/2+.006),.86,.735,.019,.116,.341);
      for(let i=0;i<9;i++){
        const z=-1+i*.205;
        box(glass,.436*s,.49,z,.018,.19,.164);
        box(black,.498*s,.237,z,.043,.128,.079);
        box(white,.457*s,.455,z,.016,.294,.018);
      }
      for(let i=0;i<6;i++){
        const z=-1.14+i*.302;
        box(white,.44*s,.838,z,.025,.31,.026);
        if(!bhagmati)box('#bd3739',.441*s,.903,z,.032,.171,.084);
        face(bhagmati?blue:'#bc3d37',[s*.466,.992,z-.05],[s*.466,.992,z+.23],
          [s*.466,.945,z+.14],[s*.466,.945,z+.04],false);
      }
      for(const h of [.4,.461,.753,.815])box(white,s*.464,h,-.09,.02,.017,2.22);
      for(const z of [-1.18,.681,1.01]){
        box(white,s*.464,.398,z,.018,.201,.02);
        box(white,s*.464,.748,z,.018,.154,.02);
      }
      if(!bhagmati)for(let i=0;i<5;i++){
        const z=-1.14+i*.302;
        face('#d45042',[s*.451,.991,z],[s*.451,.891,z+.142],[s*.451,.863,z+.155],[s*.451,.978,z],false);
        face('#d45042',[s*.451,.991,z+.302],[s*.451,.891,z+.142],[s*.451,.863,z+.155],[s*.451,.978,z+.302],false);
      }
      for(const z of [-.83,.12,.88])buoy(s*.482,.458,z);
      buoy(s*.477,.79,-.65);
    }
    for(const h of [.4,.461,.753,.815])box(white,0,h,1.01,.928,.017,.02);
    if(bhagmati)buoy(.484,.785,.357);
    for(let i=0;i<6;i++)box(glass,(i-2.5)*.135,.49,.786,.113,.18,.018);
    for(let i=0;i<4;i++)box('#b77245',0,.745,-.962+i*.345,.69,.104,.086);
  }else{
    hull(0,fast?.47:.411);
    const trim=fast?white:blue;
    for(const s of [-1,1]){
      const x=(fast?.453:.395)*s;
      box(trim,x,.292,-.17,.046,.113,2.062);
      for(let row=0;row<(fast?2:7);row++){
        const v=fast?-.72+row*.57:-.94+row*.228;
        box(fast?'#abbfc8':'#0c6093',.194*s,.339,v,.26,.121,.067);
        if(occupied&&(fast||row%3!==s+1)){
          // Match the seated passengers across the two differently scaled hulls.
          const k=1/hullScale[kind],seat=.335;
          box(orange,.194*s,seat+.032*k,v+.035,.051*k,.064*k,.033*k);
          const head=(i:number,y:number,r:number):Point=>[.194*s+Math.cos(i*Math.PI/3)*r*k,seat+y*k,v+.035+Math.sin(i*Math.PI/3)*r*k];
          for(let i=0;i<6;i++){
            face('#925937',head(i,.063,.009),head(i+1,.063,.009),head(i+1,.081,.013),head(i,.081,.013),false);
            face('#372d2c',head(i,.081,.013),head(i+1,.081,.013),head(i+1,.092,.004),head(i,.092,.004),false);
          }
        }
      }
      if(launch){
        for(let i=0;i<6;i++)box(white,x,.514,-1.055+i*.358,.018,.426,.024);
        for(const h of [.375,.433])box(white,x,h,-.11,.019,.016,2.14);
        for(const v of [-1.164,.925])box(white,x,.384,v,.021,.112,.021);
        for(const z of [-.88,-.24,.48])box(black,x*1.066,.19,z,.036,.112,.087);
        for(const z of [-.69,.38])buoy(x*1.07,.4,z);
        face('#61bee4',[0,.792,-1.132],[0,.792,.789],[s*.452,.702,.789],[s*.452,.702,-1.132]);
        box('#038dc1',s*.445,.689,-.17,.029,.054,1.92);
      }else{
        face(glass,[x*.82,.325,.413],[x*.82,.524,.253],[x*.82,.524,-.055],[x*.82,.325,-.29]);
        box('#4883aa',x,.353,-.611,.045,.039,.989);
      }
    }
    if(launch){
      box(white,0,.709,.771,.88,.042,.027);
      for(const h of [.375,.433])box(white,0,h,.925,.802,.016,.019);
      for(const x of [-.26,0,.26])box(white,x,.356,.925,.02,.167,.018);
      for(const x of [-.027,.027])box(navy,x,.631,.653,.021,.152,.02);
      box(blue,0,.384,.583,.32,.219,.245);
      box(glass,0,.543,.646,.315,.141,.028);
    }else{
      face('#4c798f',[-.371,.326,.418],[.371,.326,.418],[.371,.527,.252],[-.371,.527,.252]);
      box(white,0,.528,.253,.77,.022,.027);
      box(black,0,.197,-1.316,.225,.403,.186);
      box('#5f707c',0,.411,-1.326,.23,.068,.198);
    }
  }
  return finish();
}

export function passengerBoat(kind:LakeCraft){
  const hull=lakeHull(kind,true);
  if(architecturalEdges)hull.userData.ink.write(inkBuffer(hull));
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:'#344049',emissiveIntensity:.093});
  illustrateLandmark(material,.87,'model');
  return new T.Mesh(hull,material);
}
