import { parkedTugs } from './airport-service';
import { standDimensions } from './observed-aircraft';
import { contactPiers, rgiaTerminalParking } from './rgia-layout';
import { yard } from './heritage-district-kit';
import { applyFlagWind, expandFlagBounds, flagClothGeometry } from './flag-cloth';
import { buddhaHeight } from './memorial-measurements';
import * as T from 'three';
import { installSigns } from './site-signs';
import { places } from './places';
import { project, seededRandom, pointInPolygon } from './geo.mjs';
import { illustrateLandmark, inkBox, inkCylinder, inkBuffer } from './landmark-ink';
import { applyIllustratedMaterial, architecturalEdges } from './illustrated-material';
import { SiteArt, type Ring, type SiteLightAnchor } from './site-model-kit';
import type { TerrainField } from './terrain';
import { standGuidance, type ApronGate } from './airport-taxi';

const materials = new Map<string, T.MeshStandardMaterial>();
const cream = '#e8d8b5';
const light = '#f1e5ca';
const sandstone = '#bba381';
const shadow = '#7b6c57';
const gold = '#b7964e';
const boxes = new T.BoxGeometry(1,1,1);
const spheres = new T.SphereGeometry(1,14,9);
const smallSpheres = new T.SphereGeometry(1,7,4);
const vertical = new T.Vector3(0,1,0);

type SurveyedLandmark = {
  footprintIds:readonly string[];
  center:readonly [number,number];
  rotation:number;
};

export const surveyedLandmarks:Readonly<Record<string,SurveyedLandmark>> = {
  buddha: {footprintIds:[],center:[106.3,-117.7],rotation:0},
  charminar: {
    footprintIds: ['d2aca0fc-58e4-46e2-8ec6-d89d8abe14c8'],
    center: [102.35, 483.13],
    rotation: -.20,
  },
  secretariat: {
    footprintIds: ['e35c47bb-90fb-49c7-9bfc-1e29f5ce7bd8'],
    center: [44.81, -53.18],
    rotation: Math.PI / 2 + .01,
  },
  cyber: {
    footprintIds: ['074c5b77-da68-41ea-bd65-684ee1c69622'],
    center: [-890.839, -506.308],
    rotation: 2.18,
  },
  masjid: {
    footprintIds: ['1295b75c-0f49-461b-8e53-40a4776f038a','eb4019ff-b2dd-45fb-82d1-9b9636d99dfe'],
    center: [87.141, 496.621],
    rotation: Math.PI/2-.084,
  },
};

function part(parent: T.Group, geometry: T.BufferGeometry, color: string, x: number, y: number, z: number) {
  let material = materials.get(color);
  if (!material) {
    material = new T.MeshStandardMaterial({color, roughness: .94});
    illustrateLandmark(material,.87);
    materials.set(color, material);
  }
  const model = new T.Mesh(geometry, material);
  model.position.set(x,y,z);
  parent.add(model);
  return model;
}

function box(parent: T.Group,w:number,h:number,d:number,x:number,y:number,z:number,color:string) {
  const model = part(parent,boxes,color,x,y+h/2,z);
  model.scale.set(w,h,d);
  return model;
}

function planSlab(parent:T.Group,outline:readonly (readonly [number,number])[],y:number,depth:number,color:string) {
  const shape=new T.Shape();
  shape.moveTo(outline[0][0],-outline[0][1]);
  for(const [x,z] of outline.slice(1))shape.lineTo(x,-z);
  shape.closePath();
  const geometry=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
  part(parent,geometry,color,0,y,0).rotation.x=-Math.PI/2;
}

function disc(parent:T.Group,r:number,h:number,x:number,y:number,z:number,color:string,top=r,sides=18) {
  return part(parent,new T.CylinderGeometry(top,r,h,sides),color,x,y+h/2,z);
}

function orb(parent:T.Group,x:number,y:number,z:number,sx:number,sy:number,sz:number,color:string) {
  const model = part(parent,spheres,color,x,y,z);
  model.scale.set(sx,sy,sz);
  return model;
}

function rod(parent:T.Group,a:number[],b:number[],r:number,color:string,tip=r) {
  const direction = new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const model = part(parent,new T.CylinderGeometry(tip,r,direction.length(),7),color,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  model.quaternion.setFromUnitVectors(vertical,direction.normalize());
  return model;
}

function ring(parent:T.Group,r:number,tube:number,x:number,y:number,z:number,color:string,horizontal=false) {
  const torus = part(parent,new T.TorusGeometry(r,tube,6,24),color,x,y,z);
  if (horizontal) torus.rotation.x = Math.PI/2;
  return torus;
}

function side(parent:T.Group,turn:number,offset=0) {
  const group = new T.Group();
  group.rotation.y = turn*Math.PI/2;
  group.position.set(Math.sin(group.rotation.y)*offset,0,Math.cos(group.rotation.y)*offset);
  parent.add(group);
  return group;
}

function dome(parent:T.Group,r:number,h:number,x:number,y:number,z:number,color:string,ribs=12,finial=true) {
  const profile = [[0,0],[.68,0],[.85,.12],[.98,.28],[1,.44],[.96,.56],[.84,.70],[.62,.84],[.31,.94],[.11,.98],[0,1]];
  const model = new T.LatheGeometry(profile.map(([px,py])=>new T.Vector2(px*r,py*h)),ribs*4);
  const positions = model.getAttribute('position');
  for (let i=0;i<positions.count;i++) {
    const angle = Math.atan2(positions.getZ(i),positions.getX(i));
    const fluting = 1 + Math.cos(angle*ribs)*.04*Math.sin(positions.getY(i)/h*Math.PI);
    positions.setX(i,positions.getX(i)*fluting);
    positions.setZ(i,positions.getZ(i)*fluting);
  }
  model.computeVertexNormals();
  part(parent,model,color,x,y,z);
  ring(parent,r*.71,Math.max(.038,r*.043),x,y+.013,z,light,true);
  if(finial){
    disc(parent,r*.087,r*.27,x,y+h-.01,z,gold,r*.025,10);
    orb(parent,x,y+h+r*.24,z,r*.063,r*.074,r*.063,gold);
  }
}

function pointed(path:T.Shape|T.Path,w:number,h:number) {
  path.moveTo(-w/2,0);
  path.lineTo(-w/2,h*.52);
  path.quadraticCurveTo(-w/2,h*.80,0,h);
  path.quadraticCurveTo(w/2,h*.80,w/2,h*.52);
  path.lineTo(w/2,0);
}

function arch(parent:T.Group,w:number,h:number,openingW:number,openingH:number,depth:number,x:number,y:number,z:number,color:string) {
  const shape = new T.Shape();
  shape.moveTo(-w/2,0);
  shape.lineTo(-w/2,h);
  shape.lineTo(w/2,h);
  shape.lineTo(w/2,0);
  shape.lineTo(openingW/2,0);
  shape.lineTo(openingW/2,openingH*.52);
  shape.quadraticCurveTo(openingW/2,openingH*.80,0,openingH);
  shape.quadraticCurveTo(-openingW/2,openingH*.80,-openingW/2,openingH*.52);
  shape.lineTo(-openingW/2,0);
  shape.closePath();
  part(parent,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:8}),color,x,y,z);
}

function pane(parent:T.Group,w:number,h:number,x:number,y:number,z:number,color:string) {
  const shape = new T.Shape();
  pointed(shape,w,h);
  shape.closePath();
  return part(parent,new T.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:false,curveSegments:6}),color,x,y,z);
}

const flatPaneGeometry = (()=>{
  const shape=new T.Shape();
  pointed(shape,1,1);
  shape.closePath();
  return new T.ShapeGeometry(shape,4);
})();

function flatPane(parent:T.Group,w:number,h:number,x:number,y:number,z:number,color:string) {
  const pane=part(parent,flatPaneGeometry,color,x,y,z+.025);
  pane.scale.set(w,h,1);
  return pane;
}

function plasterRim(parent:T.Group,w:number,h:number,x:number,y:number,z:number,color:string,thickness:number) {
  const shape=new T.Shape();
  pointed(shape,w+thickness,h+thickness/2);
  const opening=(w-thickness)/2, apex=h-thickness/2;
  shape.lineTo(opening,0);
  shape.lineTo(opening,apex*.52);
  shape.quadraticCurveTo(opening,apex*.80,0,apex);
  shape.quadraticCurveTo(-opening,apex*.80,-opening,apex*.52);
  shape.lineTo(-opening,0);
  shape.closePath();
  part(parent,new T.ShapeGeometry(shape,5),color,x,y,z);
}

function stuccoBead(parent:T.Group,x:number,y:number,z:number,sx:number,sy:number,sz:number,color:string) {
  part(parent,smallSpheres,color,x,y,z).scale.set(sx,sy,sz);
}

function rim(parent:T.Group,w:number,h:number,x:number,y:number,z:number,color:string,r=.08) {
  const path = new T.Path();
  pointed(path,w,h);
  const points = path.getPoints(6);
  const curve = new T.CurvePath<T.Vector3>();
  for(let i=1;i<points.length;i++){
    curve.add(new T.LineCurve3(new T.Vector3(points[i-1].x,points[i-1].y,0),new T.Vector3(points[i].x,points[i].y,0)));
  }
  part(parent,new T.TubeGeometry(curve,20,r,5,false),color,x,y,z);
}

function column(parent:T.Group,x:number,y:number,z:number,h:number,r:number,color=cream) {
  box(parent,r*2.7,r*.45,r*2.7,x,y,z,sandstone);
  disc(parent,r,h,x,y+r*.28,z,color,r*.76,9);
  disc(parent,r*1.2,r*.27,x,y+h,z,light,undefined,9);
  box(parent,r*2.5,r*.47,r*2.5,x,y+h+r*.26,z,color);
}

function merlons(parent:T.Group,w:number,n:number,y:number,z:number,color:string,size=.30) {
  for (let i=0;i<n;i++){
    const x=(i-(n-1)/2)*w/n;
    box(parent,w/n*.53,size,size,x,y,z,color);
    box(parent,size*.61,size*.61,size*.74,x,y+size*.87,z,color).rotation.z=Math.PI/4;
  }
}

function steps(parent:T.Group,w:number,d:number,count:number,rise:number,x:number,y:number,z:number,color:string) {
  for (let i=0;i<count;i++) box(parent,w,rise*(i+1),d,x,y,z-i*d,color);
}

function charminar(parent:T.Group) {
  const stone = '#cfc4ae', stucco = '#e5ddc7', moulding = '#b3a68e';
  const shade = '#655d50', roof = '#ada38d', brass = '#85745f';

  // The ASI exterior plan is 31.95 m across the outer minaret bases.
  box(parent,2.69,.027,2.69,0,0,0,moulding);
  box(parent,2.66,.08,2.66,0,1.24,0,shade);
  box(parent,2.64,.08,2.64,0,1.46,0,stone);
  box(parent,2.54,.09,2.54,0,1.87,0,roof);
  box(parent,2.54,.05,2.54,0,2.35,0,roof);
  for (let i=-4; i<=4; i++) {
    box(parent,.009,.002,2.39,i*.241,2.4003,0,'#b7ad96');
    box(parent,2.39,.002,.009,0,2.4003,i*.241,'#b7ad96');
  }

  for (let turn=0; turn<4; turn++) {
    const facade = side(parent,turn,1.30);
    arch(facade,2.63,1.39,1.09,1.22,.32,0,.025,-.31,stone);
    plasterRim(facade,1.10,1.224,0,.025,.012,shade,.014);
    plasterRim(facade,1.15,1.251,0,.025,.017,stucco,.025);
    plasterRim(facade,1.23,1.285,0,.025,.028,moulding,.012);
    stuccoBead(facade,0,1.343,.038,.025,.047,.026,brass);

    for (const x of [-.86,.86]) {
      for (const y of [.11,.39,.66,.93]) {
        flatPane(facade,.114,.161,x,y,.013,shade);
        plasterRim(facade,.136,.178,x,y,.049,stucco,.013);
        box(facade,.165,.018,.051,x,y-.019,.024,moulding);
        for (const shift of [-.028,.028]) {
          box(facade,.018,.096,.011,x+shift,y+.017,.052,moulding);
        }
      }
      for (const shift of [-.144,.144]) box(facade,.018,1.23,.033,x+shift,.027,.018,stucco);
      const rosetteX = x*.48;
      ring(facade,.069,.009,rosetteX,1.241,.037,moulding);
      for (let petal=0; petal<8; petal++) {
        const a = petal*Math.PI/4;
        stuccoBead(facade,rosetteX+Math.cos(a)*.037,1.241+Math.sin(a)*.037,.044,.013,.013,.009,shade);
      }
    }

    // Corbelled balconies, their pierced upper screen and the 1889 clock.
    for (const [y,h,d,color] of [[1.368,.058,.20,moulding],[1.426,.031,.23,stucco],
      [1.74,.044,.15,stucco],[1.852,.047,.18,moulding],[1.901,.035,.21,stucco],
      [2.196,.04,.12,stucco],[2.337,.036,.11,stucco]] as const) {
      box(facade,2.56,h,d,0,y,.026,color);
    }
    for (let i=-10; i<=10; i++) {
      const x=i*.109;
      for (const y of [1.356,1.83]) {
        box(facade,.044,.064,.102,x,y-.026,.038,stucco);
        stuccoBead(facade,x,y-.025,.09,.022,.033,.028,moulding);
      }
      if (turn!==3 || Math.abs(i)>1) flatPane(facade,.066,.106,x,2.224,.040,shade);
    }
    for (let i=-4; i<=4; i++) {
      const x=i*.248;
      arch(facade,.252,.284,.172,.227,.057,x,1.464,.049,stucco);
      flatPane(facade,.174,.227,x,1.463,-.018,shade);
      plasterRim(facade,.180,.234,x,1.464,.112,moulding,.012);
      column(facade,x+.119,1.463,.136,.187,.022,stucco);
    }
    for (let i=-6; i<=6; i++) {
      if (turn===3 && i===0) continue;
      const x=i*.167;
      arch(facade,.170,.250,.118,.199,.043,x,1.943,.038,stucco);
      flatPane(facade,.117,.198,x,1.944,.007,shade);
      for (const offset of [-.027,.027]) box(facade,.011,.124,.017,x+offset,1.957,.068,moulding);
    }
    // The upper gallery has small diamond reliefs below its pierced arcade.
    for(let i=-10;i<=10;i++){
      const x=i*.112;
      if(turn===3&&Math.abs(i)<2)continue;
      const inset=box(facade,.023,.023,.009,x,1.919,.143,moulding);
      inset.rotation.z=Math.PI/4;
      const crest=box(facade,.015,.015,.009,x-.002,1.922,.153,stucco);
      crest.rotation.z=Math.PI/4;
    }
    merlons(facade,2.34,21,2.371,.047,stucco,.046);
    const clock=disc(facade,.064,.011,0,1.608,.144,brass,undefined,18);
    clock.rotation.x=Math.PI/2;
    disc(facade,.053,.011,0,1.608,.153,'#eee8d9',undefined,18).rotation.x=Math.PI/2;
    rod(facade,[0,1.608,.161],[.015,1.646,.161],.005,shade);
    rod(facade,[0,1.608,.161],[-.027,1.600,.161],.005,shade);

    // The western mosque screen has an unusually tall central mihrab.
    if (turn===3) {
      flatPane(facade,.28,.77,0,1.931,.093,stone);
      plasterRim(facade,.314,.784,0,1.933,.133,stucco,.027);
      plasterRim(facade,.263,.749,0,1.932,.139,moulding,.011);
      for (const x of [-1.08,-.58,.58,1.08]) {
        disc(facade,.034,.121,x,2.401,.053,stucco,.025,7);
        stuccoBead(facade,x,2.551,.053,.041,.051,.041,stucco);
        disc(facade,.014,.062,x,2.582,.053,brass,.004,7);
      }
    }
  }

  for (const x of [-1.345,1.345]) for (const z of [-1.345,1.345]) {
    const minaret = new T.Group();
    minaret.position.set(x,0,z);
    parent.add(minaret);
    disc(minaret,.248,.08,0,0,0,moulding,.248,18);
    disc(minaret,.235,1.36,0,.08,0,stone,.224,16);
    disc(minaret,.216,2.55,0,1.45,0,stone,.161,16);
    disc(minaret,.153,.42,0,3.99,0,stucco,.151,16);

    for (let i=0; i<12; i++) {
      const a = i*Math.PI/6;
      const x = Math.sin(a), z = Math.cos(a);
      box(minaret,.020,1.09,.019,x*.226,.096,z*.226,stucco).rotation.y=a;
      box(minaret,.013,.62,.011,x*.201,1.95,z*.201,stucco).rotation.y=a;
    }
    for (const [y,r] of [[1.26,.274],[1.62,.279],[2.72,.237],[3.63,.218]]) {
      disc(minaret,r*.78,.095,0,y-.095,0,moulding,r,18);
      disc(minaret,r,.052,0,y,0,stucco,r,18);
      disc(minaret,r*.91,.143,0,y+.055,0,stucco,r*.88,18);
      disc(minaret,r,.028,0,y+.197,0,stucco,r,18);
      for (let i=0; i<12; i++) {
        const a=i*Math.PI/6;
        flatPane(minaret,.063,.101,Math.sin(a)*r*.898,y+.074,Math.cos(a)*r*.898,shade).rotation.y=a;
        const c=a+.125;
        box(minaret,.015,.102,.017,Math.sin(c)*r*.921,y+.073,Math.cos(c)*r*.921,moulding).rotation.y=c;
        const x=Math.sin(a)*r*.842,z=Math.cos(a)*r*.842;
        orb(minaret,x,y-.050,z,.026,.032,.027,stone);
        const relief=box(minaret,.020,.020,.009,Math.sin(c)*r*.98,y+.168,Math.cos(c)*r*.98,moulding);
        relief.rotation.set(0,c,Math.PI/4,'YXZ');
      }
    }
    for (let i=0; i<8; i++) {
      const a=i*Math.PI/4;
      flatPane(minaret,.083,.158,Math.sin(a)*.151,4.034,Math.cos(a)*.151,shade).rotation.y=a;
    }
    disc(minaret,.181,.049,0,4.395,0,moulding,.181,18);
    dome(minaret,.204,.270,0,4.446,0,stucco,10);
    disc(minaret,.015,.090,0,4.777,0,brass,.002,7);
  }
}

const buddhaTerrace=[
  [-2.19,-.88],[-2.17,1.30],[1.26,1.51],[4.38,1.08],[4.37,-.97],[3.56,-.72],[3.56,-1.07],
  [1.28,-1.06],[1.27,-1.38],[-1.35,-1.36],[-1.35,-.88],
] as const;

function buddhaSkyline(){
  const group=new T.Group();
  planSlab(group,buddhaTerrace,-.235,.365,'#bcb49b');
  box(group,3.27,.018,1.93,2.38,.130,.055,'#7b8a5c');
  box(group,1.2,.64,1.2,0,.13,0,'#a29d8f');
  const robe=new T.LatheGeometry([[.18,0],[.23,1.32],[.14,1.5],[.09,1.56],[.14,1.68],[.10,1.81],[0,1.857]]
    .map(([r,y])=>new T.Vector2(r,y)),8);
  part(group,robe,'#d0cdbd',0,.77,0).scale.setScalar(buddhaHeight/1.857);
  return batchSite(group);
}

function buddha(parent:T.Group){
  const stone='#c6c3b2',lit='#d0cdbd',folds='#b3afa0',granite='#a29d8f';
  const terrace=buddhaTerrace;
  planSlab(parent,terrace,-.235,.31,'#9d927b');
  planSlab(parent,terrace,.075,.055,'#bcb49b');
  box(parent,3.27,.018,1.93,2.38,.130,.055,'#7b8a5c');
  for(let i=0;i<12;i++)for(let j=0;j<7;j++){
    if((i+j)%2===0)box(parent,.252,.013,.254,.91+i*.264,.149,-.739+j*.264,'#c7c0a2');
  }
  for(const [a,b] of [[terrace[1],terrace[2]],[terrace[2],terrace[3]],[terrace[5],terrace[10]]] as const){
    const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.25);
    for(let i=0;i<=count;i++){
      const t=i/count,x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t);
      box(parent,.041,.162,.042,x,.132,z,'#7d8069');
    }
    rod(parent,[a[0],.289,a[1]],[b[0],.289,b[1]],.021,'#7d8069');
  }
  box(parent,.38,.045,.39,4.84,-.013,.13,'#8c8672');
  box(parent,.48,.155,1.21,4.38,-.106,.13,'#928e7c');
  box(parent,.39,.031,1.15,4.41,.05,.13,'#a9a48a');
  for(const z of [-.45,.65])box(parent,.067,.205,.067,4.59,-.01,z,'#6d766d');
  for(let i=0;i<4;i++){
    box(parent,.125,.043,.73,4.36+i*.077,.077-i*.033,.12,'#a49e8c');
    box(parent,.022,.035,.74,4.40+i*.077,.099-i*.033,.12,'#c2b591');
  }
  for(const z of [-.36,.61]){
    rod(parent,[4.15,.285,z],[4.57,.147,z],.017,'#778079');
    box(parent,.056,.057,.047,4.51,.135,z,'#d7bd83');
  }
  for(const [x,z] of [[-1.64,-.57],[-1.60,.69],[.77,-.86],[.78,1.02],[4.1,-.49]] as const){
    box(parent,.090,.042,.090,x,.131,z,'#6f756c');
    box(parent,.066,.012,.068,x,.171,z,'#e3d1a5');
  }

  const ochre='#a78d65',cap='#c0a47a',relief='#b2986e';
  for(const [w,d,y,h] of [[1.62,1.45,.129,.115],[1.48,1.33,.241,.046],
    [1.37,1.23,.285,.234],[1.52,1.34,.519,.055],[1.40,1.28,.573,.036]]){
    box(parent,w,h,d,0,y,0,y===.285?ochre:cap);
  }
  for(let sideIndex=0;sideIndex<4;sideIndex++){
    const face=side(parent,sideIndex,sideIndex%2===0?.615:.685);
    for(let i=-2;i<=2;i++){
      const u=i*.205;
      box(face,.157,.139,.024,u,.344,0,relief);
      orb(face,u,.419,.019,.029,.041,.014,cap);
      box(face,.016,.201,.023,u-.085,.303,.015,'#9b815e');
    }
  }
  disc(parent,.569,.060,0,.605,0,ochre,.608,24);
  for(let i=0;i<23;i++){
    const a=i/23*Math.PI*2;
    orb(parent,Math.cos(a)*.540,.683,Math.sin(a)*.540,.059,.099,.059,cap);
  }
  disc(parent,.547,.045,0,.724,0,cap,.515,24);
  const figure=new T.Group();figure.name='buddha-figure';figure.position.y=.77;figure.rotation.y=Math.PI/2;parent.add(figure);
  // The low-detail crown is 1.857 units above the feet before scaling.
  figure.scale.setScalar(buddhaHeight/1.857);
  for(const x of [-.084,.081])orb(figure,x,.035,.065,.072,.031,.122,lit);
  const robe=new T.LatheGeometry([[.13,0],[.19,.069],[.196,.23],[.197,.52],[.202,.80],
    [.21,1.03],[.227,1.21],[.238,1.37],[.22,1.47],[.142,1.525],[.092,1.538]]
    .map(([r,y])=>new T.Vector2(r,y)),24);
  part(figure,robe,stone,0,.048,-.013).scale.z=.65;
  orb(figure,0,1.509,-.008,.075,.104,.073,stone);
  orb(figure,0,1.65,.005,.123,.153,.109,lit);
  orb(figure,0,1.714,-.018,.128,.094,.112,granite);
  orb(figure,0,1.795,-.025,.058,.062,.053,granite);
  for(const x of [-.112,.112])orb(figure,x,1.624,.004,.028,.076,.027,stone);
  for(const x of [-.049,.049])orb(figure,x,1.660,.099,.021,.005,.008,'#9b988b');
  orb(figure,0,1.631,.112,.018,.038,.022,lit);
  orb(figure,0,1.597,.095,.032,.006,.011,'#a7a293');
  for(let ring=0;ring<3;ring++)for(let i=0;i<12;i++){
    const a=(i+ring*.5)*Math.PI/6,r=.120-ring*.023;
    orb(figure,Math.cos(a)*r,1.693+ring*.034,Math.sin(a)*r*.86-.017,.018,.018,.019,granite);
  }
  rod(figure,[-.178,1.39,-.036],[-.271,1.18,.068],.080,stone,.053);
  rod(figure,[-.271,1.18,.068],[-.283,1.50,.121],.054,stone,.033);
  orb(figure,-.281,1.542,.125,.047,.067,.026,lit);
  for(let i=0;i<4;i++)
    orb(figure,-.314+i*.017,1.586+.017*(1-Math.abs(i-1.5)/1.5),.126,.011,.053,.02,lit);
  orb(figure,-.228,1.540,.129,.019,.040,.019,lit);
  rod(figure,[.177,1.413,-.028],[.280,1.176,.067],.080,stone,.055);
  rod(figure,[.280,1.176,.067],[.193,1.396,.109],.056,stone,.035);
  orb(figure,.157,1.426,.119,.050,.064,.025,lit);
  for(let i=0;i<4;i++)for(let k=0;k<3;k++){
    const x=-.087+i*.048,y=.14+k*.34;
    rod(figure,[x,y,.111],[x+.022,y+.34,.117],.006,k===1?folds:'#bebaa9',.004);
  }
  for(let i=0;i<5;i++){
    rod(figure,[.172,1.456-i*.039,.085],[-.087,1.21-i*.046,.111],.008,i%2?lit:folds,.006);
  }
}

// District view of the same two courtside towers. The fine model has
// thousands of individual window surrounds that disappear below one pixel.
function secretariatSkyline(){
  const p=new T.Group(),stone='#deded6',ivory='#f6f3ea',trim='#a9aaa1';
  const cap=(x:number,z:number,y:number,r:number)=>{
    const shell=new T.SphereGeometry(r,10,4,0,Math.PI*2,0,Math.PI/2);
    part(p,shell,ivory,x,y,z).scale.y=1.48;
  };
  for(const side of [-1,1]){
    box(p,18.54,4.41,1.9,0,0,side*3.78,stone);
    box(p,18.34,.05,1.70,0,4.41,side*3.78,trim);
    box(p,1.87,4.41,5.68,side*8.33,0,0,stone);
    box(p,1.67,.05,5.48,side*8.33,4.41,0,trim);
    const z=side*3.83;
    box(p,3.77,6.16,2.28,0,0,z,ivory);
    box(p,2.87,.60,1.99,0,6.16,z,stone);
    box(p,1,2,.04,0,3.45,side*4.99,'#506878');
    box(p,3.42,1.33,.89,0,0,side*5.39,ivory);
    cap(0,z,6.74,1.01);
    for(const x of [-8.93,-5.1,-2.28,2.28,5.1,8.93])cap(x,side*4.52,4.4,.405);
  }
  return batchSite(p);
}

function secretariat(parent:T.Group) {
  const stone='#deded6', ivory='#f6f3ea', trim='#cbc8b9', slate='#566e77';
  const granite='#a96e5c', graniteEdge='#be8b72', terracotta='#ae7965', goldPanel='#bda779';
  const wallTop=4.32;

  // An open inner court separates the eastern and western office wings.
  for (const [w,d,x,z] of [[18.54,1.9,0,3.78],[18.54,1.9,0,-3.78],
    [1.87,5.68,-8.33,0],[1.87,5.68,8.33,0]] as const) {
    box(parent,w+.10,.16,d+.12,x,0,z,'#96948a');
    box(parent,w+.09,.78,d+.11,x,.16,z,granite);
    box(parent,w+.12,.08,d+.13,x,.90,z,graniteEdge);
    box(parent,w,wallTop-.98,d,x,.98,z,stone);
    box(parent,w+.19,.105,d+.17,x,4.18,z,ivory);
    box(parent,w+.20,.122,d+.16,x,4.285,z,trim);
    box(parent,w-.20,.053,d-.20,x,4.406,z,'#a9aaa1');
  }
  box(parent,14.76,.048,5.61,0,.03,0,'#aaa99e');

  function windowFrame(face:T.Group,x:number,y:number,w:number,h:number,z:number,tone=slate) {
    box(face,w+.10,h+.081,.039,x,y-.037,z,ivory);
    box(face,w,h,.035,x,y,z+.030,tone);
    box(face,.018,h,.024,x,y,z+.054,trim);
    box(face,w,.016,.024,x,y+h*.42,z+.054,trim);
    box(face,w+.115,.029,.105,x,y-.035,z+.031,trim);
  }

  function courtWindows(face:T.Group,width:number){
    const bays=Math.round(width/.62);
    for(const y of [1.11,1.72,2.36,2.98,3.62]){
      for(let bay=0;bay<bays;bay++){
        const x=(bay-(bays-1)/2)*width/bays;
        box(face,.267,.254,.026,x,y,.016,ivory);
        box(face,.186,.173,.028,x,y+.045,.027,'#77858a');
      }
    }
    box(face,width,.068,.107,0,4.11,.018,ivory);
  }

  for(const [turn,x,z,width] of [[0,0,-2.826,14.76],[2,0,2.826,14.76],
    [1,-7.391,0,5.61],[3,7.391,0,5.61]] as const){
    const innerFace=side(parent,turn);
    innerFace.position.set(x,0,z);
    courtWindows(innerFace,width);
  }

  for (let turn=0; turn<4; turn++) {
    const long=turn%2===0;
    const face=side(parent,turn,long?4.741:9.27);
    const columns=long?35:17;
    const width=(long?18.40:9.24);
    const spacing=width/columns;

    for (let bay=0; bay<columns; bay++) {
      const x=(bay-(columns-1)/2)*spacing;
      if (long && Math.abs(x)<2.07) continue;
      const accent = (bay+turn)%6===3 ? '#71848a' : slate;
      flatPane(face,.255,.74,x,1.005,.010,accent);
      plasterRim(face,.288,.755,x,1.000,.053,ivory,.023);
      box(face,.019,.59,.013,x,1.030,.056,trim);
      box(face,.23,.022,.016,x,1.310,.054,trim);
      for (let floor=0; floor<5; floor++) {
        windowFrame(face,x,1.99+floor*.403,.208,.209,.015,accent);
      }
      windowFrame(face,x,4.017,.17,.117,.013,accent);
    }
    for (const [y,h,depth] of [[.986,.045,.11],[1.761,.106,.125],[3.981,.052,.104],[4.158,.074,.139]]) {
      box(face,width,h,depth,0,y,.019,ivory);
    }
    for (const y of [.28,.49,.70]) box(face,width,.019,.012,0,y,.066,graniteEdge);
    for (let i=-2; i<=2; i++) {
      const x=i*width/5;
      for (const dx of [-.058,.058]) box(face,.078,2.33,.092,x+dx,1.87,.045,ivory);
    }
  }

  function cupola(x:number,z:number,y:number,r:number,crown=false) {
    disc(parent,r*.83,r*.38,x,y,z,ivory,r*.83,12);
    for (let i=0; i<8; i++) {
      const a=i*Math.PI/4;
      flatPane(parent,r*.22,r*.22,x+Math.sin(a)*r*.815,y+r*.057,z+Math.cos(a)*r*.815,slate).rotation.y=a;
    }
    disc(parent,r*.92,r*.103,x,y+r*.38,z,trim,r*.91,18);
    dome(parent,r,r*1.15,x,y+r*.45,z,ivory,r<.5?6:12,!crown);
    if(crown){
      const apex=y+r*1.6, bronze='#83665a';
      disc(parent,.092,.063,x,apex,z,bronze,.087,8);
      for(const shift of [-.049,0,.049]) {
        stuccoBead(parent,x+shift,apex+.108,z,.056,.075,.073,bronze);
      }
    }
  }

  // Projecting bays and a procession of small white roof pavilions.
  for (const z of [-4.52,4.52]) {
    const direction=Math.sign(z);
    for (const x of [-8.93,-5.1,-2.28,2.28,5.1,8.93]) {
      const bay= new T.Group();
      bay.position.set(x,0,z);
      if (direction<0) bay.rotation.y=Math.PI;
      parent.add(bay);
      box(bay,.81,4.15,.75,0,.16,0,ivory);
      box(bay,.86,.80,.76,0,.16,.005,granite);
      box(bay,.89,.093,.82,0,4.238,0,trim);
      flatPane(bay,.18,.48,0,1.05,.396,slate);
      for (const y of [2.05,2.68,3.5]) windowFrame(bay,0,y,.16,.23,.402);
      cupola(x,z,4.345,Math.abs(x)===2.28?.345:.405);
    }
    for (const x of [-7,-3.68,3.68,7]) {
      const roof=new T.Group();
      roof.position.set(x,4.415,z*.90);
      parent.add(roof);
      box(roof,2.43,.096,.86,0,0,0,trim);
      for (const sign of [-1,1]) box(roof,2.35,.067,.55,0,.13,sign*.235,terracotta).rotation.x=sign*.25;
      cupola(x,z*.89,4.70,.267);
    }
  }
  for (const x of [-8.52,8.52]) {
    for (const z of [-2.55,0,2.55]) cupola(x,z,4.43,z===0?.35:.28);
  }

  // Two separate central towers above the court, each with a curved glazed bay.
  for (const [turn,z] of [[0,3.83],[2,-3.83]] as const) {
    box(parent,3.77,4.24,2.28,0,.15,z,stone);
    box(parent,3.57,1.91,2.16,0,4.19,z,ivory);
    box(parent,3.76,.11,2.32,0,6.05,z,trim);
    box(parent,2.87,.60,1.99,0,6.15,z,ivory);
    for(const [angle,x,front] of [[1,1.794,z],[2-turn,0,-z],[3,-1.794,z]] as const){
      const towerSide=side(parent,angle);
      if(x===0){
        towerSide.position.z=z+Math.sign(front)*1.081;
      } else {
        towerSide.position.set(x,0,front);
      }
      const width=x===0?3.39:2.10;
      for(const y of [4.54,5.09,5.64]){
        for(const column of [-1,0,1]){
          windowFrame(towerSide,column*width/3,y,.208,.273,.012,'#657a80');
        }
      }
      box(towerSide,width,.074,.102,0,5.408,.012,ivory);
    }
    const face=side(parent,turn,4.979);
    box(face,3.43,4.35,.071,0,1.21,.004,goldPanel);
    for (const x of [-1.46,-.96,-.47,0,.47,.96,1.46]) {
      for (let floor=0; floor<5; floor++) windowFrame(face,x,1.47+floor*.39,.193,.198,.048);
      if (Math.abs(x)>.8) {
        for (const y of [3.49,3.94,4.39,4.84,5.22]) windowFrame(face,x,y,.22,.222,.052);
      }
    }
    flatPane(face,1.02,1.62,0,3.60,.085,'#4b6772');
    plasterRim(face,1.077,1.651,0,3.58,.111,ivory,.051);
    for (const x of [-.25,0,.25]) box(face,.024,x===0?1.54:1.26,.031,x,3.63,.138,trim);
    for (const y of [4.12,4.58]) box(face,.99,.030,.025,0,y,.145,trim);
    for (const x of [-1.724,-.71,.71,1.724]) box(face,.092,4.39,.11,x,1.24,.057,ivory);
    box(face,3.73,.13,.178,0,5.56,.031,ivory);
    for (const x of [-.72,0,.72]) {
      flatPane(face,.315,.49,x,5.746,.041,slate);
      plasterRim(face,.338,.52,x,5.734,.078,ivory,.026);
    }
    for (const x of [-1.45,1.45]) cupola(x,z,6.138,.345);
    cupola(0,z,6.70,1.01,true);
  }

  for(const turn of [0,2]){
    const east=turn===0;
    const entrance=side(parent,turn,4.981);
    const w=east?3.49:2.87,depth=east?1.36:.96,overhang=east?1.04:.81;
    const roofY=east?1.37:1.18;
    // Both central porticos have a stone plinth, steps and recessed glazed doors.
    flatPane(entrance,1.62,1.07,0,.27,.069,'#555e5d');
    box(entrance,1.63,.22,.034,0,.225,.102,granite);
    for(const x of [-.78,-.39,0,.39,.78])box(entrance,.045,.98,.048,x,.31,.116,ivory);
    for(const y of [.48,.88,1.18])box(entrance,1.64,.042,.046,0,y,.119,trim);
    for(const x of [-.57,-.19,.19,.57])flatPane(entrance,.28,.33,x,.94,.108,'#a59b82');
    for(let step=0;step<5;step++){
      const length=depth+.42-step*.103;
      box(entrance,w-.03,.038,length,0,.035+step*.038,.15+length*.5,step%2?graniteEdge:granite);
    }
    for(const z of [.18,overhang]){
      for(const x of [-.437,-.342,.342,.437])column(entrance,x*w,.225,z,roofY-.225,.076,ivory);
    }
    box(entrance,w,.155,depth,0,roofY,.62*depth,ivory);
    box(entrance,w-.105,.048,depth-.073,0,roofY+.155,.62*depth,trim);
    for(let i=0;i<25;i++){
      const x=(i-12)*w*.037;
      box(entrance,.050,.051,.063,x,roofY-.013,1.10*depth,'#bbb4a4');
    }
    for(const x of [-.91,.91]){
      disc(entrance,.04,.09,x,.927,.31,'#987748',.056,8);
      disc(entrance,.063,.084,x,1.007,.31,'#f1dfa8',.048,8);
    }
    if(!east)continue;
    const pediment=new T.Shape();
    pediment.moveTo(-.96,0);
    pediment.quadraticCurveTo(-.29,.018,0,.25);
    pediment.quadraticCurveTo(.29,.018,.96,0);
    pediment.closePath();
    part(entrance,new T.ExtrudeGeometry(pediment,{depth:.12,bevelEnabled:false,curveSegments:8}),ivory,0,1.571,1.19);
    stuccoBead(entrance,0,1.702,1.319,.079,.073,.018,goldPanel);
  }
}

function granite(parent:T.Group,seed:number,count:number,radius:number,height:number){
  const rng=seededRandom(seed);
  const tones=['#a9a391','#b6aa90','#bdb399','#9f977d','#c0b49b'];
  const stone=new T.DodecahedronGeometry(1,0);
  for(let i=0;i<count;i++){
    const a=rng()*Math.PI*2, r=Math.sqrt(rng())*radius;
    const x=Math.cos(a)*r,z=Math.sin(a)*r*.81;
    const lift=height*Math.max(0,1-r/radius)*.79;
    const size=1.0+rng()*(radius-r)*.43;
    const rock=part(parent,stone,tones[i%tones.length],x,lift-size*.31,z);
    rock.rotation.set(rng()*.53,rng()*6.28,rng()*.52);
    rock.scale.set(size,size*(.59+rng()*.31),size*(.81+rng()*.43));
  }
}

const wallColors=['#b29f7c','#c9b691','#a89573','#c2ac83'];
function rampart(parent:T.Group,a:number[],b:number[],floor:number,height:number){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const wall=new T.Group();
  wall.position.set((a[0]+b[0])/2,floor,(a[1]+b[1])/2);
  wall.rotation.y=-Math.atan2(dz,dx);
  parent.add(wall);
  box(wall,length+.25,height,.79,0,0,0,wallColors[0]);
  box(wall,length+.25,.16,1.03,0,height-.15,0,wallColors[1]);
  const count=Math.ceil(length/.77);
  for(let i=0;i<count;i++){
    const x=(i+.5)/count*length-length/2;
    box(wall,length/count*.50,.34,.74,x,height,0,wallColors[1]);
    for(let row=0;row<3;row++){
      const center=x+(row%2?.21:0);
      if(center>=length/2)continue;
      for(const z of [-.409,.409])box(wall,.39,.137,.043,center,.27+row*.38,z,wallColors[(row+i)%wallColors.length]);
    }
  }
}

function fort(parent:T.Group){
  granite(parent,2703,111,26,11.2);
  const terraces=[
    {y:.21,h:2.28,p:[[-22,8],[-17,15],[-7,19],[7,18],[19,13],[23,6],[22,-4],[17,-12],[8,-15],[-7,-15],[-19,-10],[-24,0]]},
    {y:3.22,h:1.87,p:[[-16,4],[-11,11],[-3,12],[6,11],[13,6],[15,-2],[10,-8],[3,-11],[-9,-9],[-14,-3]]},
    {y:6.46,h:1.93,p:[[-9,4],[-4,6.5],[3,6.5],[7,2.8],[6,-3.2],[1.9,-6.1],[-4.5,-5.1],[-8,-2]]},
  ];
  for(const terrace of terraces){
    terrace.p.forEach((a,i,points)=>{
      rampart(parent,a,points[(i+1)%points.length],terrace.y,terrace.h);
      if(i%2!==0)return;
      disc(parent,1.29,terrace.h+.09,a[0],terrace.y,a[1],wallColors[0],1.15,14);
      disc(parent,1.30,.18,a[0],terrace.y+terrace.h+.08,a[1],wallColors[1],undefined,14);
      for(let j=0;j<10;j++){
        const angle=j*Math.PI/5;
        box(parent,.25,.31,.28,a[0]+Math.cos(angle)*1.16,terrace.y+terrace.h+.24,a[1]+Math.sin(angle)*1.16,wallColors[1]);
      }
    });
  }
  const keep=new T.Group();
  keep.position.set(-.83,8.88,.44);
  parent.add(keep);
  box(keep,7.65,.69,6.12,0,0,0,wallColors[1]);
  box(keep,7.25,3.27,5.42,0,.69,0,wallColors[0]);
  box(keep,7.58,.27,5.68,0,3.96,0,wallColors[1]);
  box(keep,5.32,2.20,3.47,0,4.23,-.33,wallColors[0]);
  box(keep,5.58,.18,3.65,0,6.43,-.33,wallColors[1]);
  for(let turn=0;turn<4;turn++){
    const face=side(keep,turn,turn%2===0?2.74:3.65);
    merlons(face,turn%2===0?7.06:5.42,9,4.23,.06,wallColors[1],.26);
    for(const x of [-2,0,2]){
      pane(face,.84,1.65,x,1.34,.024,'#73654f');
      rim(face,.99,1.74,x,1.31,.071,wallColors[1],.052);
    }
  }
  const approach=new T.Group();
  approach.position.set(-5,.03,1);
  approach.rotation.y=-.23;
  parent.add(approach);
  steps(approach,2.24,.56,23,.307,0,0,18,'#c5b18c');
  for(const [x,z,w,h] of [[-11,7,6,2.55],[8,5,4.8,2],[3,-9,7.3,2.51],[-10,-7,4.2,2.34]]){
    box(parent,w,.16,3,x,3.51,z,wallColors[2]);
    for(let i=0;i<3;i++)arch(parent,w/3,h,w/4.4,h*.82,.44,x+(i-1)*w/3,3.67,z+1.38,wallColors[i%2]);
    box(parent,w,.12,3,x,3.67+h,z,wallColors[1]);
  }
}

function cyber(parent:T.Group){
  const clay='#b9876e', clayLight='#d6a287', trim='#e5ded1', steel='#aab5b1';
  const cyan='#597f83', darkGlass='#47666b', roof='#a4a19a';
  const radius=4.62, cut=.225, height=3.76;
  const arcs=[cut,Math.PI+cut];
  const sweep=Math.PI-cut*2;
  const lightPositions:number[]=[],lightColors:number[]=[];
  const roomColors=['#ecd4ab','#e3ca97','#d0d9c7'].map(value=>new T.Color(value));
  function litQuad(a:number[],b:number[],c:number[],d:number[],ink:T.Color){
    lightPositions.push(...a,...b,...c,...a,...c,...d);
    for(let i=0;i<6;i++)lightColors.push(ink.r,ink.g,ink.b);
  }
  function litRoom(start:number,end:number,y:number,high:number,ink:T.Color){
    const r=radius+.040;
    const at=(angle:number,h:number)=>[Math.sin(angle)*r,h,Math.cos(angle)*r];
    litQuad(at(start,y),at(start,high),at(end,high),at(end,y),ink);
  }
  // The footprint is one cylindrical office block with two recessed atria.
  const outline=arcs.flatMap(angle=>[
    ...Array.from({length:25},(_,j)=>{
      const a=angle+j*sweep/24;
      return [Math.sin(a)*radius,Math.cos(a)*radius] as const;
    }),
    [Math.sin(angle+sweep)*radius*.93,Math.cos(angle+sweep)*radius*.76] as const,
    [-Math.sin(angle+sweep)*radius*.93,Math.cos(angle+sweep)*radius*.76] as const,
  ]);
  planSlab(parent,outline,-.25,.395,'#9b9e93');
  planSlab(parent,outline,.145,height,clay);
  planSlab(parent,outline,3.91,.128,roof);

  function curvedStrip(angle:number,y:number,edge:number,h:number,color:string){
    return part(parent,new T.CylinderGeometry(edge,edge,h,32,1,true,angle,sweep),color,0,y+h/2,0);
  }
  for(const start of arcs){
    for(let floor=0;floor<10;floor++){
      const y=.244+floor*.355;
      curvedStrip(start,y,radius+.024,.166,floor%4===0?darkGlass:cyan);
      curvedStrip(start,y+.167,radius+.05,.023,clayLight);
      if(floor%2===0)curvedStrip(start,y+.226,radius+.092,.071,trim);
      for(let room=0;room<48;room++){
        const circuit=(Math.floor(room/3)*7+floor*13+(start>1?11:0))%23;
        if(circuit>=7&&!(floor===9&&circuit<14))continue;
        const a=start+sweep*(room+.12)/48,b=start+sweep*(room+.88)/48;
        litRoom(a,b,y+.031,y+.126,roomColors[circuit%3]);
      }
    }
    curvedStrip(start,3.89,radius+.125,.087,trim);
    curvedStrip(start,4.00,radius+.087,.047,clayLight);
    for(let bay=0;bay<=12;bay++){
      const a=start+bay*sweep/12, r=radius+.059;
      box(parent,.062,3.55,.105,Math.sin(a)*r,.25,Math.cos(a)*r,trim).rotation.y=a;
      for(let floor=0;floor<10;floor++){
        const mid=a+sweep/26;
        if(bay===12)continue;
        box(parent,.021,.164,.051,Math.sin(mid)*r,.247+floor*.355,Math.cos(mid)*r,steel).rotation.y=mid;
      }
    }
    // Repeat the contrasting diamond bracing over the curved office wings.
    // The line segments follow the façade so they stay outside its glazing.
    const bays=14,storeys=8,diagridRadius=radius+.132;
    const point=(at:number,level:number):[number,number,number]=>{
      const angle=start+sweep*at/bays;
      return [Math.sin(angle)*diagridRadius,.32+level*.435,Math.cos(angle)*diagridRadius];
    };
    for(let level=0;level<storeys;level++){
      for(let bay=level%2;bay<=bays;bay+=2){
        for(const step of [-1,1]){
          if(bay+step<0||bay+step>bays)continue;
          rod(parent,point(bay,level),point(bay+step*.5,level+.5),.027,trim);
          rod(parent,point(bay+step*.5,level+.5),point(bay+step,level+1),.027,trim);
        }
      }
    }
  }

  for(const turn of [0,2]){
    const atrium=side(parent,turn,3.58);
    box(atrium,1.98,3.76,.29,0,.145,0,darkGlass);
    for(let bay=-4;bay<=4;bay++){
      const x=bay*.221;
      const z=.21+.128*(1-(x/.95)**2);
      box(atrium,.221,3.51,.044,x,.24,z,bay%3===0?'#62898c':cyan);
      box(atrium,.018,3.51,.040,x-.105,.24,z+.036,steel);
    }
    for(let floor=1;floor<10;floor++)box(atrium,2.07,.020,.316,0,.235+floor*.355,.214,steel);
    box(atrium,2.24,.198,.44,0,3.73,.174,trim);
    box(atrium,1.91,.067,.50,0,.590,.385,trim);
    box(atrium,1.65,.088,.40,0,.678,.385,'#d1bbab');
    for(const x of [-.78,.78])box(atrium,.092,.50,.094,x,.146,.58,steel);
    const toward=turn===0?1:-1;
    for(let bay=-4;bay<=4;bay++){
      const x=bay*.221,z=(3.58+.21+.128*(1-(x/.95)**2)+.030)*toward;
      for(const h of [.29,.66,1.03]){
        if((bay+4+Math.round(h*3))%4===0)continue;
        const lo=(x-.084)*toward,hi=(x+.084)*toward;
        litQuad([lo,h,z],[lo,h+.224,z],[hi,h+.224,z],[hi,h,z],roomColors[0]);
      }
    }
  }

  installSigns(parent,[{caption:'CYBER TOWERS',color:'#365980',lit:true,
    a:[-.705,3.775,3.985],b:[.705,3.775,3.985],c:[-.705,3.922,3.985]}]);
  for(const x of [-2.04,2.04])for(const z of [-1.42,1.42]){
    box(parent,1.35,.192,1.39,x,4.036,z,'#bbb5a8');
    box(parent,1.39,.053,1.43,x,4.229,z,trim);
    for(const offset of [-.39,.39])box(parent,.30,.092,.68,x+offset,4.282,z,'#7d8583');
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(lightPositions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(lightColors,3));
  geometry.computeBoundingSphere();
  const lighting=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  lighting.name='window-light';
  lighting.visible=false;
  parent.add(lighting);
}

function flag(parent:T.Group){
  disc(parent,2.13,.25,0,0,0,'#b6b399');
  disc(parent,1.68,.17,0,.25,0,'#d6d2b6');
  disc(parent,.165,20.0,0,.42,0,'#dcd8c3',.10);
  orb(parent,0,20.54,0,.155,.155,.155,gold);
  const geometry=flagClothGeometry([.055,20,0],5.36,5.36*2/3,0,'india');
  geometry.computeBoundingSphere();
  expandFlagBounds(geometry);
  const cloth=new T.MeshStandardMaterial({roughness:.96,side:T.DoubleSide});
  applyFlagWind(cloth);
  applyIllustratedMaterial(cloth,.53,'model');
  parent.add(new T.Mesh(geometry,cloth));
}

function tomb(parent:T.Group){
  const stone='#d6c8a6';
  box(parent,15.5,.24,15.5,0,0,0,'#a9ab83');
  box(parent,13.0,.43,12.73,0,.24,0,sandstone);
  steps(parent,6.0,.49,6,.11,0,.025,8.3,'#bca884');
  box(parent,11.72,.31,11.72,0,.68,0,cream);
  box(parent,10.8,4.43,10.8,0,1.0,0,stone);
  box(parent,11.11,.27,11.11,0,5.44,0,cream);
  box(parent,10.10,2.20,10.1,0,5.72,0,sandstone);
  box(parent,11.42,.28,11.42,0,7.91,0,cream);
  for(let i=0;i<4;i++){
    const face=side(parent,i,5.411);
    for(const x of [-3.47,0,3.47]){
      pane(face,1.80,3.29,x,1.55,.043,'#82765f');
      rim(face,2.03,3.41,x,1.51,.104,cream,.093);
      for(const s of [-1,1])column(face,x+s*.99,1.34,.185,3.72,.17,cream);
    }
    for(const x of [-4,-2.66,-1.33,0,1.33,2.66,4]){
      pane(face,.66,1.16,x,6.21,-.345,shadow);
      rim(face,.78,1.28,x,6.15,-.283,cream,.055);
    }
    merlons(face,9.82,14,8.20,-.121,cream,.23);
  }
  disc(parent,3.87,.93,0,8.18,0,stone,3.53,22);
  dome(parent,4.20,4.62,0,9.10,0,'#e2d6b7',14);
  for(const x of [-5.21,5.21])for(const z of [-5.22,5.22]){
    disc(parent,.38,2.81,x,6.0,z,cream,.29,10);
    dome(parent,.40,.63,x,8.82,z,cream,8);
  }
}

function shahiMaqbara(parent:T.Group) {
  const x=-1.94,start=2.37,end=7.12,width=.98,length=end-start,z=(start+end)/2;
  const stone='#b9b09e', trim='#d2c9b8', marble='#d8d4c7', shade='#8d8777';
  box(parent,width,.232,length,x,0,z,stone);
  box(parent,width,.028,length,x,.232,z,marble);
  box(parent,width+.06,.083,length+.05,x,.96,z,stone);
  box(parent,width+.116,.057,length+.08,x,1.027,z,trim);
  box(parent,width,.034,length-.04,x,1.084,z,'#787970');
  box(parent,.075,.7,length,x-width/2+.04,.26,z,stone);
  box(parent,width,.7,.08,x,.26,start+.04,stone);

  const arcade=new T.Group();
  arcade.rotation.y=Math.PI/2;
  arcade.position.set(x+width/2-.071,0,z);
  parent.add(arcade);
  const bays=11,bay=length/bays;
  for(let i=0;i<bays;i++){
    const u=(i+.5-bays/2)*bay;
    arch(arcade,bay,.7,.239,.539,.071,u,.26,0,stone);
    plasterRim(arcade,.264,.56,u,.26,.073,trim,.025);
    if(i%2===0){
      const graveZ=z-u;
      box(parent,.355,.038,.245,x-.116,.26,graveZ,marble);
      box(parent,.29,.047,.179,x-.116,.298,graveZ,trim);
    }
  }
  for(const offset of [-.29,0,.29]){
    arch(parent,.29,.7,.172,.53,.081,x+offset,.26,end-.081,stone);
    plasterRim(parent,.196,.55,x+offset,.26,end+.004,trim,.021);
  }
  box(parent,.068,.7,.087,x-.46,.26,end-.042,shade);
  box(parent,.068,.7,.087,x+.46,.26,end-.042,shade);
  disc(parent,.082,.255,x-.24,1.1,start+.23,stone,.072,8);
  dome(parent,.091,.104,x-.24,1.355,start+.23,trim,8,false);
}

function masjid(parent:T.Group){
  const granite='#aaa394', dressed='#c3b9a6', edge='#d5cbbc', inner='#68675d';
  const plan=[[-3.26,2.04],[3.26,2.04],[3.26,-2.02],[.72,-2.02],[.72,-3.06],
    [-.68,-3.06],[-.68,-2.02],[-3.26,-2.02]] as const;
  planSlab(parent,plan,.015,.147,granite);
  planSlab(parent,plan,2.00,.212,granite);
  box(parent,6.59,.071,4.18,0,2.194,0,dressed);
  box(parent,6.48,.032,4.09,0,2.257,0,'#666861');
  for(let i=-4;i<=4;i++)box(parent,.012,.002,3.93,i*.63,2.289,0,'#74766e');
  for(let i=-3;i<=3;i++)box(parent,6.31,.002,.012,0,2.289,i*.52,'#74766e');
  for(const x of [-3.22,3.22])box(parent,.089,.14,4.09,x,2.257,0,dressed);
  // The pale arcade rises higher above the west end of the roof.
  const west=side(parent,2,2.044);
  for(let i=-7;i<=7;i++){
    const u=i*.411,top=Math.abs(i)<2?.302:.217;
    arch(west,.412,top,.166,top*.75,.080,u,2.294,0,edge);
    box(west,.414,.037,.084,u,2.294+top-.005,0,dressed);
  }

  box(parent,6.52,.064,.24,0,.096,2.11,dressed);
  box(parent,6.32,.072,.28,0,.024,2.33,granite);
  box(parent,6.18,.026,.65,0,0,2.74,'#b2a593');

  // Three masonry arcades carry the roof, including the five openings on the east front.
  for(const z of [1.76,.49,-.76])for(let bay=-2;bay<=2;bay++){
    const x=bay*1.163;
    const color=z>1?granite:inner;
    arch(parent,1.164,1.858,.862,bay===0?1.59:1.512,.276,x,.148,z,color);
    if(z<1)continue;
    plasterRim(parent,.91,bay===0?1.614:1.538,x,.148,2.052,dressed,.078);
    plasterRim(parent,.966,bay===0?1.65:1.576,x,.150,2.062,edge,.027);
    for(const offset of [-.49,.49]){
      box(parent,.072,1.40,.07,x+offset,.183,2.031,dressed);
      box(parent,.111,.051,.073,x+offset,.923,2.059,edge);
    }
    const rosetteY=bay===0?1.838:1.759;
    ring(parent,.054,.010,x,rosetteY,2.069,edge);
    stuccoBead(parent,x,rosetteY,2.078,.034,.036,.017,dressed);
  }

  for(const x of [-3.095,3.095]){
    box(parent,.316,1.987,4.05,x,.147,0,granite);
    const sideWall=new T.Group();
    sideWall.rotation.y=Math.sign(x)*Math.PI/2;
    sideWall.position.set(x+Math.sign(x)*.162,0,0);
    parent.add(sideWall);
    for(const z of [-1.44,-.72,0,.72,1.44]){
      flatPane(sideWall,.23,.60,z,.66,0,inner);
      plasterRim(sideWall,.264,.633,z,.661,.041,dressed,.040);
      box(sideWall,.274,.045,.051,z,.648,.026,edge);
      for(const offset of [-.057,.057])box(sideWall,.012,.391,.016,z+offset,.67,.037,dressed);
    }
    box(sideWall,4.01,.071,.088,0,1.987,.019,dressed);
  }
  box(parent,6.46,1.87,.24,0,.155,-1.92,granite);
  box(parent,1.38,1.90,1.14,.020,.155,-2.44,granite);
  box(parent,1.55,.085,1.23,.020,2.077,-2.47,edge);
  const parapet=side(parent,0,2.082);
  box(parapet,6.41,.071,.17,0,1.94,0,dressed);
  box(parapet,6.40,.090,.148,0,2.26,0,dressed);
  for(let i=-12;i<=12;i++){
    const x=i*.219;
    flatPane(parapet,.143,.229,x,2.343,.006,dressed);
    box(parapet,.145,.082,.091,x,2.342,.010,dressed);
  }

  // Substantial octagonal granite corner towers carry open-looking lanterns.
  for(const x of [-2.976,2.976]) {
    const z=1.826;
    disc(parent,.321,.155,x,.126,z,dressed,.321,8);
    disc(parent,.273,2.088,x,.276,z,granite,.231,8);
    for(const [height,radius] of [[.420,.289],[1.22,.26],[2.24,.303],[2.386,.317]]){
      disc(parent,radius,.055,x,height,z,dressed,radius,8);
    }
    disc(parent,.315,.107,x,2.284,z,dressed,.295,12);
    disc(parent,.227,.360,x,2.423,z,dressed,.213,16);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      flatPane(parent,.087,.235,x+Math.sin(a)*.209,2.467,z+Math.cos(a)*.209,inner).rotation.y=a;
    }
    disc(parent,.253,.084,x,2.771,z,edge,.218,16);
    dome(parent,.248,.298,x,2.845,z,dressed,10);
  }
  shahiMaqbara(parent);

}

function bridge(parent:T.Group){
  parent.rotation.y=.264;
  const asphalt='#8d9691', concrete='#d7dcd0';
  box(parent,40.5,.41,2.92,0,.67,0,asphalt);
  for(const direction of [-1,1]){
    box(parent,4.25,.37,2.88,direction*21.90,.30,0,asphalt).rotation.z=-direction*.153;
  }
  for(const edge of [-1.45,1.45]){
    box(parent,40,.19,.097,0,1.08,edge,concrete);
    box(parent,40,.084,.14,0,1.43,edge,'#7a8883');
    for(let x=-19.7;x<20;x+=1.12)box(parent,.042,.35,.05,x,1.08,edge,'#85918c');
  }
  for(let x=-19.5;x<20;x+=1.46){
    for(const lane of [-.43,.43])box(parent,.61,.014,.043,x,1.088,lane,'#d4d7be');
  }
  for(const pylon of [-9.75,9.75]){
    box(parent,1.52,1.17,2.73,pylon,-.12,0,'#b1c2b9');
    box(parent,.57,5.5,.64,pylon,1.07,0,concrete);
    box(parent,.85,.24,.79,pylon,6.46,0,'#c5d0c3');
    for(const direction of [-1,1]){
      for(let i=1;i<8;i++){
        const x=pylon+direction*(.67+i*1.10);
        if(Math.abs(x)>20.0)continue;
        rod(parent,[pylon,6.29-.35*(7-i),0],[x,1.14,0],.04,'#d2dcd2');
      }
    }
  }
}

const builders:Record<string,(group:T.Group)=>void>={charminar,buddha,secretariat,fort,cyber,flag,tomb,masjid,bridge};
const extras=[
  {id:'qutb-shahi-tombs',model:'tomb',lon:78.39270,lat:17.39490},
  {id:'mecca-masjid',model:'masjid',lon:78.47330,lat:17.36060},
  {id:'durgam-bridge',model:'bridge',lon:78.38993,lat:17.43183},
];

/** A bespoke model replaces generic building footprints immediately around the site. */
export function landmarkFootprintRadius(model:string){
  const radii:Record<string,number>={charminar:1.8,buddha:2.2,secretariat:10.8,fort:25,cyber:4.8,flag:3,tomb:10,masjid:4.0,bridge:1};
  return radii[model]??7;
}

export function landmarkSiteData(){
  const sites=places.filter(place=>place.model&&builders[place.model]);
  return [...sites,...extras.filter(extra=>!sites.some(site=>site.model===extra.model))];
}

/** Write transformed parts into their final batch without cloning each mesh. */
function batchSite(source:T.Group) {
  const steps=batchParts(source);
  for(;;){
    const next=steps.next();
    if(next.done)return next.value;
  }
}

function* batchParts(source:T.Group):Generator<void,T.Group> {
  const groups=new Map<T.Material,T.Mesh<T.BufferGeometry,T.Material>[]>();
  const reusable=new Set<T.BufferGeometry>([boxes,spheres,smallSpheres,flatPaneGeometry]);
  const temporary=new Set<T.BufferGeometry>();
  source.updateMatrixWorld(true);
  source.traverse(object=>{
    if(!(object instanceof T.Mesh)||Array.isArray(object.material))return;
    const group=groups.get(object.material);
    if(group)group.push(object);
    else groups.set(object.material,[object]);
    if(!reusable.has(object.geometry))temporary.add(object.geometry);
  });

  const site=new T.Group();
  const normalMatrix=new T.Matrix3();
  let processed=0;
  for(const [appearance,parts] of groups){
    const attributes=Object.entries(parts[0].geometry.attributes);
    let vertexCount=0,indexCount=0;
    for(const {geometry} of parts){
      const count=geometry.getAttribute('position').count;
      vertexCount+=count;
      indexCount+=geometry.index?.count??count;
    }
    const merged=new T.BufferGeometry();
    const indices=vertexCount>=65536?new Uint32Array(indexCount):new Uint16Array(indexCount);
    for(const [name,{itemSize}] of attributes)
      merged.setAttribute(name,new T.BufferAttribute(new Float32Array(vertexCount*itemSize),itemSize));

    const ink=architecturalEdges&&appearance instanceof T.MeshStandardMaterial?inkBuffer(merged):undefined;
    let base=0,offset=0;
    for(const {geometry,matrixWorld} of parts){
      const count=geometry.getAttribute('position').count;
      const index=geometry.index;
      if(ink&&geometry===boxes)inkBox(ink,base,true);
      if(ink&&geometry instanceof T.CylinderGeometry)inkCylinder(ink,base,geometry,!!index);
      if(index){
        for(let i=0;i<index.count;i++)indices[offset++]=base+index.getX(i);
      }else{
        for(let i=0;i<count;i++)indices[offset++]=base+i;
      }
      // Object3D transforms are affine. Write directly to the final arrays
      // so the large terminal and monument batches need no vector round trip.
      const m=matrixWorld.elements,n=normalMatrix.getNormalMatrix(matrixWorld).elements;
      for(const [name,{itemSize}] of attributes){
        const input=geometry.getAttribute(name).array;
        const output=merged.getAttribute(name).array;
        if(name==='position'){
          for(let j=0,k=base*3;j<count*3;j+=3,k+=3){
            const x=input[j],y=input[j+1],z=input[j+2];
            output[k]=m[0]*x+m[4]*y+m[8]*z+m[12];
            output[k+1]=m[1]*x+m[5]*y+m[9]*z+m[13];
            output[k+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
          }
        }else if(name==='normal'){
          for(let j=0,k=base*3;j<count*3;j+=3,k+=3){
            const x=input[j],y=input[j+1],z=input[j+2];
            const a=n[0]*x+n[3]*y+n[6]*z,b=n[1]*x+n[4]*y+n[7]*z,c=n[2]*x+n[5]*y+n[8]*z;
            const scale=1/(Math.sqrt(a*a+b*b+c*c)||1);
            output[k]=a*scale;
            output[k+1]=b*scale;
            output[k+2]=c*scale;
          }
        }else output.set(input,base*itemSize);
      }
      base+=count;
      processed+=count;
      if(processed>=8192){processed=0;yield;}
    }
    merged.setIndex(new T.BufferAttribute(indices,1));
    merged.computeBoundingSphere();
    site.add(new T.Mesh(merged,appearance));
  }
  for(const geometry of temporary)geometry.dispose();
  return site;
}

function siteShadow(model:string){
  const sizes:Record<string,[number,number]>={charminar:[1.72,1.65],secretariat:[9.9,5.0],
    fort:[25.4,17.3],cyber:[4.7,4.5],flag:[2,2],tomb:[7.9,6.5],masjid:[3.4,2.2]};
  const size=sizes[model];
  if(!size)return null;
  const geometry=new T.PlaneGeometry(2,2);
  const shade=new T.ShaderMaterial({
    uniforms:{ink:{value:new T.Color('#756c52')}},
    vertexShader:`
      varying vec2 surface;
      void main(){
        surface = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader:`
      uniform vec3 ink;
      varying vec2 surface;
      void main(){
        float alpha = .24 * (1.0 - smoothstep(.64, 1.0, length(surface)));
        gl_FragColor = vec4(ink, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent:true,depthWrite:false,
  });
  const surface=new T.Mesh(geometry,shade);
  surface.rotation.x=-Math.PI/2;
  surface.scale.set(size[0],size[1],1);
  surface.position.set(size[0]*.18,-.043,size[1]*.19);
  return surface;
}

export function* landmarkSections(models?:ReadonlySet<string>):Generator<void,T.Group>{
  const root=new T.Group();
  root.name='Hand-modeled Hyderabad landmarks';
  for(const place of landmarkSiteData()){
    const key=place.model??'';
    if(models && !models.has(key))continue;
    const build=builders[key];
    if(!build)continue;
    const source=new T.Group();
    build(source);
    // Keep the figure separate so its close-up mesh can replace it in one frame.
    const figure=source.getObjectByName('buddha-figure');
    figure?.removeFromParent();
    const nightArtwork=source.getObjectByName('window-light');
    nightArtwork?.removeFromParent();
    yield;
    const model=yield* batchParts(source);
    if(nightArtwork)model.add(nightArtwork);
    if(figure){
      const fallback=yield* batchParts(figure as T.Group);
      fallback.name=figure.name;
      model.add(fallback);
    }
    if(key==='secretariat'||key==='buddha'){
      const skyline=key==='buddha'?buddhaSkyline():secretariatSkyline();
      const fine=model.children.slice();
      skyline.visible=false;
      model.add(skyline);
      model.userData.setDistrictView=(span:number)=>{
        const distant=span>(skyline.visible?182:211);
        if(distant===skyline.visible)return;
        skyline.visible=distant;
        for(const child of fine)child.visible=!distant;
      };
    }
    const surveyed=surveyedLandmarks[key];
    const [x,z]=surveyed?.center ?? project(place.lon,place.lat);
    model.name=place.id;
    model.position.set(x,.11,z);
    model.rotation.y=surveyed?.rotation??0;
    const contact=siteShadow(key);
    if(contact)model.add(contact);
    root.add(model);
  }
  return root;
}

type TerminalBounds={minX:number;maxX:number;minZ:number;maxZ:number};

function terminalBounds(points:number[][]):TerminalBounds {
  return {
    minX:Math.min(...points.map(point=>point[0])),
    maxX:Math.max(...points.map(point=>point[0])),
    minZ:Math.min(...points.map(point=>point[1])),
    maxZ:Math.max(...points.map(point=>point[1])),
  };
}

export function airportTerminalContains(x:number,z:number,footprints:number[][][]){
  return footprints.some(footprint=>pointInPolygon(x,z,footprint));
}

function terminalSlices(p:number[][],x:number){
  const intersections:number[]=[];
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length];
    if(x<Math.min(a[0],b[0])||x>=Math.max(a[0],b[0]))continue;
    const t=(x-a[0])/(b[0]-a[0]);
    intersections.push(T.MathUtils.lerp(a[1],b[1],t));
  }
  return intersections.sort((a,b)=>a-b);
}

function* terminalRoof(parent:T.Group,outline:number[][],bounds:TerminalBounds,originX:number) {
  const rows=18,roofA:number[]=[],roofB:number[]=[],seams:number[]=[];
  const breaks=new Set(outline.map(point=>point[0]));
  const joints=[-429,-414.7,-397.7,-392.2,-361.5,-358.5,-332.0,-318.8].map(x=>x-originX);
  for(const x of joints)if(x>bounds.minX&&x<bounds.maxX)breaks.add(x);
  for(let x=bounds.minX+.45;x<bounds.maxX;x+=.53)breaks.add(x);
  const sorted=[...breaks].sort((a,b)=>a-b);
  const roofPoint=(x:number,start:number,end:number,t:number)=>{
    const z=T.MathUtils.lerp(start,end,t);
    const span=end-start;
    const world=x+originX;
    const core=T.MathUtils.smoothstep(world,-402,-397)* (1-T.MathUtils.smoothstep(world,-362,-357));
    const wave=Math.pow(Math.sin(t*Math.PI),1.23+core*.50)*Math.min(1.68+core*.16,span*.166);
    return [x,2.48+wave,z];
  };
  const panel=(vertices:number[],a:number,b:number,left:number[],right:number[],j:number,t0:number,t1:number,raise=0)=>{
    const p0=roofPoint(a,left[j],left[j+1],t0),p1=roofPoint(b,right[j],right[j+1],t0);
    const p2=roofPoint(b,right[j],right[j+1],t1),p3=roofPoint(a,left[j],left[j+1],t1);
    for(const point of [p0,p3,p2,p0,p2,p1])vertices.push(point[0],point[1]+raise,point[2]);
  };
  for(let i=1;i<sorted.length;i++){
    if(i%24===0)yield;
    const a=sorted[i-1],b=sorted[i],width=b-a;
    if(width<1e-5)continue;
    const inset=Math.min(width*.001,1e-5);
    const left=terminalSlices(outline,a+inset),right=terminalSlices(outline,b-inset);
    if(left.length!==right.length)continue;
    for(let j=0;j<left.length-1;j+=2){
      const world=(a+b)*.5+originX;
      const wing=world<-417||world>-333;
      for(let row=0;row<rows;row++){
        const target=(wing&&row%6<2)||(world>-394&&world<-364&&row>11)?roofB:roofA;
        panel(target,a,b,left,right,j,row/rows,(row+1)/rows);
      }
      const ribLines=wing?[.19,.32,.45,.58,.71]:[.075,.50,.925];
      const span=Math.max(1,((left[j+1]-left[j])+(right[j+1]-right[j]))*.5);
      for(const t of ribLines)
        panel(seams,a,b,left,right,j,t-(wing?.093:.041)/span,t+(wing?.093:.041)/span,.025);
      const structural=joints.some(x=>Math.abs(a-x)<.0001);
      if(structural&&width>.025){
        const end=a+.040;
        const edge=terminalSlices(outline,Math.min(b-inset,end));
        if(edge.length===left.length)for(let row=0;row<rows;row++)
          panel(seams,a,Math.min(b,end),left,edge,j,row/rows,(row+1)/rows,.027);
      }
    }
  }
  for(const [vertices,color] of [[roofA,'#bfc3b8'],[roofB,'#afb8ae'],[seams,'#657571']] as const){
    if(!vertices.length)continue;
    const shape=new T.BufferGeometry();
    shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    // Match the attribute set used by other landmark parts for material batching.
    shape.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(vertices.length/3*2),2));
    shape.computeVertexNormals();
    const roof=part(parent,shape,color,0,0,0);
    roof.material.side=T.DoubleSide;
    roof.name='RGIA roof sheets';
  }
  for(let x=-396.4-originX;x<-362.6-originX;x+=1.96){
    if(x<bounds.minX+.2||x>bounds.maxX-.2)continue;
    const intervals=terminalSlices(outline,x);
    for(let i=0;i<intervals.length-1;i+=2){
      const w=intervals[i+1]-intervals[i];
      if(w<4)continue;
      for(const t of [.49,.81]){
        const point=roofPoint(x,intervals[i],intervals[i+1],t);
        const depth=Math.min(w*.092,1.84);
        const cabin=box(parent,.27,.13,depth,point[0],point[1]-.062,point[2],'#9ca9a4');
        cabin.rotation.x=t<.5?.17:-.18;
        const pane=box(parent,.172,.045,depth*.83,point[0],point[1]+.061,point[2],'#617e87');
        pane.rotation.x=cabin.rotation.x;
      }
    }
  }
  for(const x of [bounds.minX+.055,bounds.maxX-.055]){
    const intervals=terminalSlices(outline,x);
    for(let i=0;i<intervals.length-1;i+=2){
      const width=intervals[i+1]-intervals[i];
      if(width<.35)continue;
      for(let j=0;j<rows;j++){
        const t=(j+.5)/rows,point=roofPoint(x,intervals[i],intervals[i+1],t);
        box(parent,.095,point[1]-2.24,width/rows+.018,x,2.24,point[2],'#a6bab4');
      }
    }
  }
}

const terminalPane=new T.MeshStandardMaterial({color:'#aeb9ab',roughness:.5,
  emissive:'#d9aa71',emissiveIntensity:.075,userData:{airportPane:true}});
const terminalFixture=new T.MeshStandardMaterial({color:'#d7d0b5',roughness:.7,
  emissive:'#edc68b',emissiveIntensity:.08,userData:{airportFixture:true}});
applyIllustratedMaterial(terminalPane,.62);
applyIllustratedMaterial(terminalFixture,.75);
export const rgiaForecourtFootprintId='9a060588-01ff-42bd-823f-c9b128e90d27';

function terminalForecourt(apron:SiteArt,lights:SiteLightAnchor[]){
  const x=-377.9,z=1874.09,length=31.56,depth=4.62,turn=.0176;
  const site=yard(apron,x,z,-turn),origin=site.grade(0,0)-.1;
  const foot=(u:number,v:number)=>site.grade(u,v)-origin-.055;
  const source=new T.Group();
  const canopy=new T.Group();
  canopy.rotation.y=turn;
  source.add(canopy);
  // Keep the outer drop-off lane open to the sky and span both bus
  // roofs and the inside carriageway with the higher terminal canopy.
  const vault=new T.Group();
  vault.position.set(0,.71,.79);
  canopy.add(vault);
  for(let i=0;i<9;i++){
    const run=(i+.5)/9-.5,arch=Math.cos(run*Math.PI)*.27;
    const bow=box(vault,length,.166,depth/9+.026,0,1.29+arch,run*depth,
      i%2===0?'#bfc4b6':'#b4bfb5');
    bow.rotation.x=Math.sin(run*Math.PI)*.12;
    box(vault,length,.044,.021,0,1.452+arch,run*depth,'#a0aea8');
  }
  for(const localZ of [depth*.5,-depth*.5]){
    box(vault,length,.155,.11,0,1.38,localZ,'#b1b9b0');
    box(vault,length,.028,.062,0,1.362,localZ,'#e2c590').material=terminalFixture;
  }
  for(let i=0;i<16;i++){
    const s=(i+.5)/16-.5,u=length*s;
    const glassPosition=1.21;
    const sill=foot(u,glassPosition);
    box(canopy,1.62,1.08-sill,.097,u,sill,glassPosition,'#799197');
    box(canopy,1.47,.60,.022,u,.31,glassPosition-.064,'#b7b6a1').material=terminalPane;
    for(const side of [-1,1])box(canopy,.052,1.08-sill,.124,u+.34*side,sill,glassPosition,'#9ca9a0');
    const front=-1.695;
    const column=Math.abs(u)<10&&Math.abs(u)>1.3;
    const support=column?front:.69,ground=foot(u,support);
    box(canopy,.106,2.115-ground,.097,u,ground,support,'#aeb7ad');
    for(const side of [-1,1])rod(canopy,[u,1.72,support],[u+side*.41,2.065,support+.12],.033,'#96a2a1',.028);
    for(let j=0;j<5;j++){
      const v=-depth/2+j*depth/5,k=v+depth/5;
      const arch=(l:number)=>1.30+Math.cos(l/depth*Math.PI)*.25;
      rod(vault,[u,arch(v)-.15,v],[u,arch(k)-.15,k],.034,'#889994',.029);
      rod(vault,[u-.92,arch(v)-.11,v],[u,arch(k)-.15,k],.023,'#a0aca3',.023);
      rod(vault,[u+.92,arch(v)-.11,v],[u,arch(k)-.15,k],.023,'#a0aca3',.023);
    }
    if(i%2===0){
      box(canopy,.61,.031,.106,u,1.93,front+.33,'#d4be8e').material=terminalFixture;
      lights.push({position:[x+u*Math.cos(turn)-1.36*Math.sin(turn),origin+1.92,z-u*Math.sin(turn)-1.36*Math.cos(turn)],
        range:4.7,power:7.7});
    }
  }
  box(canopy,19.85,.135,.283,0,1.014,-1.695,'#c6c2ae');
  for(let i=0;i<37;i++)box(canopy,.522,.017,.036,(i-18)*.532,1.149,-1.822,
    i%2?'#dfa940':'#465353');
  apron.grade(site.rectangle(0,-.82,length,.42),.084,'#9c9e91');
  for(let i=0;i<33;i++)apron.grade(site.rectangle((i-16)*.940,-1.01,.58,.073),.096,
    i%3===0?'#c09f62':'#d4c8a5');
  // Pale paving, darker inlays and illuminated signs from the public entry panoramas.
  for(let i=0;i<32;i++){
    const u=(i-15.5)*.955;
    apron.grade(site.rectangle(u,-2.44,.937,.76),.078,i%4===0?'#a1a59c':'#c0c3b3');
    apron.grade(site.rectangle(u,-1.99,.937,.13),.079,'#89958d');
  }
  for(const u of [-11.4,-3.6,3.6,11.2]){
    box(canopy,1.58,.189,.052,u,1.75,-1.09,'#394b4b');
    for(let i=0;i<5;i++)box(canopy,.16,.021,.016,u-.51+i*.25,1.83,-1.122,'#e9d6a3').material=terminalFixture;
  }
  const model=batchSite(source);
  model.name='RGIA landside entrance canopy';
  model.position.set(x,origin,z);
  return model;
}

function* terminalFace(parent:T.Group,outline:number[][],origin:number[],lights:SiteLightAnchor[],baseY:number){
  const winding=outline.reduce((sum,a,i)=>{
    const b=outline[(i+1)%outline.length];
    return sum+a[0]*b[1]-b[0]*a[1];
  },0)<0?-1:1;
  for(let i=0;i<outline.length;i++){
    const a=outline[i],b=outline[(i+1)%outline.length];
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    if(length<.14)continue;
    const wall=new T.Group();
    wall.position.set((a[0]+b[0])/2,0,(a[1]+b[1])/2);
    wall.rotation.y=-Math.atan2(dz,dx);
    parent.add(wall);
    box(wall,length,.31,.15,0,.08,0,'#adaca0');
    box(wall,length,1.91,.11,0,.39,0,'#75969e');
    box(wall,length,.15,.20,0,2.31,0,'#dce1d4');
    const outwardX=dz/length*winding,outwardZ=-dx/length*winding;
    const side=-winding;
    const cols=Math.max(1,Math.ceil(length/.73));
    for(let n=0;n<cols;n++){
      if(n%32===0)yield;
      const offset=(n/cols-.5)*length;
      box(wall,.066,1.90,.15,offset,.43,0,'#bec9be');
      const u=length/cols;
      const bay=offset+u*.515,lit=(n+i*7)%8!==7;
      const upperPane=box(wall,u*.84,.72,.024,bay,1.45,side*.067,'#86a09e');
      upperPane.material=terminalPane;
      const groundPane=box(wall,u*.84,.59,.022,bay,.49,side*.062,'#739099');
      if(lit||(n+i)%5!==4)groundPane.material=terminalPane;
      box(wall,u*.86,.032,.155,bay,1.375,0,'#bfc7ba');
      if(n%3===1)box(wall,u*.74,.036,.075,bay,2.207,side*.082,'#c4b389').material=terminalFixture;
    }
    box(wall,length,.047,.14,0,1.32,0,'#c5cdc2');
    if(length>3.3)for(let n=4;n<length;n+=7.2){
      const t=n/length,x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t);
      lights.push({position:[x+origin[0]+outwardX*.53,baseY+1.38,z+origin[1]+outwardZ*.53],range:5.0,power:7.2});
    }
  }
}

function boardingPiers(footprints:number[][][],baseY:number,elevation:SiteArt['floor'],lights:SiteLightAnchor[]){
  const source=new T.Group(),stands:ApronGate[]=[];
  for(const {stand,wall:[x,z],outward,depth,type} of contactPiers(footprints)){
    const [dx,dz]=outward;
    const pier=new T.Group();
    pier.position.set(x,baseY,z);
    pier.rotation.y=Math.atan2(dx,dz);
    source.add(pier);
    // Keep the fixed section clear of the nose even for a wide-body.
    const reach=Math.min(3.82,depth-(type?standDimensions(type).half:4.2)-.95);
    const bays=Math.ceil(reach/.43),step=reach/bays;
    box(pier,.44,.4,reach+.24,0,.71,(reach-.24)/2,'#a2b6b5');
    box(pier,.52,.055,reach+.26,0,1.11,(reach-.24)/2,'#e1ddd0');
    for(const side of [-1,1])for(let n=0;n<bays;n++){
      box(pier,.021,.236,step-.042,side*.224,.84,step*(n+.5),'#86a6aa').material=terminalPane;
    }
    const post=reach-.18,ground=elevation(x+dx*post,z+dz*post)-baseY;
    disc(pier,.075,.77-ground,0,ground,post,'#a2a99d',.062,8);
    disc(pier,.113,.092,0,ground,post,'#818e85',.095,9);
    disc(pier,.315,.45,0,.69,reach,'#9caaa9',.315,12);
    disc(pier,.338,.054,0,1.14,reach,'#dddace',.338,12);
    box(pier,.35,.29,.035,0,.77,reach+.3,'#425862');
    const mouth=reach+.31;
    stands.push({stand,bridge:[x+dx*mouth,z+dz*mouth],outward,height:baseY+.915});
    if(stands.length%2===1){
      const lx=x+dx*.74-dz*1.4,lz=z+dz*.74+dx*1.4,foot=elevation(lx,lz)-baseY;
      disc(pier,.072,2.04-foot,-1.4,foot,.74,'#85908a',.043,7);
      box(pier,.42,.097,.23,-1.4,2,.74,'#b6af99');
      box(pier,.36,.035,.18,-1.4,1.965,.74,'#edcc96').material=terminalFixture;
      lights.push({position:[lx,baseY+1.96,lz],range:6.8,power:10});
    }
  }
  return {source,stands};
}

export function* airportTerminalSections(footprints:number[][][],aprons:Ring[],terrain:TerrainField,taxiways:Ring[]){
  const apron=new SiteArt({id:'RGIA gate markings',center:[-377,1885]},terrain);
  const elevation=apron.floor;
  const root=new T.Group();
  root.name='Rajiv Gandhi airport terminal';
  const lights:SiteLightAnchor[]=[];
  // Both wings meet at the same floor level. Sink the slab below the west end.
  const baseY=elevation(-377.4,1893.2)-.1;
  for(const points of footprints){
    if(points.length<4)continue;
    const worldBounds=terminalBounds(points);
    const origin=[(worldBounds.minX+worldBounds.maxX)/2,(worldBounds.minZ+worldBounds.maxZ)/2];
    const outline=points.map(point=>[point[0]-origin[0],point[1]-origin[1]]);
    const shape=new T.Shape(outline.map(point=>new T.Vector2(point[0],-point[1])));
    const source=new T.Group();
    const bottom=Math.min(...points.map(([x,z])=>elevation(x,z)))-baseY-.15;
    const base=new T.ExtrudeGeometry(shape,{depth:.405-bottom,bevelEnabled:false});
    part(source,base,'#b9beb1',0,bottom,0).rotation.x=-Math.PI/2;
    const ceilings=new T.ExtrudeGeometry(shape,{depth:.13,bevelEnabled:false});
    part(source,ceilings,'#c0c9bd',0,2.42,0).rotation.x=-Math.PI/2;
    yield* terminalRoof(source,outline,terminalBounds(outline),origin[0]);
    yield* terminalFace(source,outline,origin,lights,baseY);
    const terminal=yield* batchParts(source);
    terminal.position.set(origin[0],baseY,origin[1]);
    root.add(terminal);
  }
  const {source,stands}=boardingPiers(footprints,baseY,elevation,lights);
  root.add(yield* batchParts(source));
  // Keep raised landside kerbs out of the airside paint mesh and its clearance checks.
  const forecourt=new SiteArt({id:'RGIA forecourt paving',center:[-377,1885]},terrain);
  yield;
  root.add(terminalForecourt(forecourt,lights),forecourt.finish({value:1}));
  yield;
  // Local +v follows the aircraft nose. The concrete follows the terrain,
  // independently of the level terminal floor and boarding bridges.
  const tugs:T.Matrix4[]=[];
  const guidance=standGuidance(aprons,taxiways);
  const paint=(p:Ring[number],heading:number,type:string)=>{
    const q=yard(apron,...p,-heading);
    const {half,wing,noseWheel}=standDimensions(type);
    for(const side of [-1,1]){
      const edge=side*(wing+.16);
      apron.path([q.at(edge,-half-.32),q.at(edge,.3),q.at(edge*.66,half+.25)],.033,.049,'#ede4cf');
    }
    const paths=guidance({stand:p,outward:[-Math.sin(heading),-Math.cos(heading)]});
    // Recessed stop boards at the tail end of each contact stand.
    apron.grade(q.rectangle(0,-half-.39,.82,.31),.055,'#d6b65b');
    for(const u of [-.22,0,.22])apron.grade(q.rectangle(u,-half-.39,.072,.17),.06,'#604f3b');
    for(const path of paths)apron.path(path,.041,.052,'#e9bd49');
    apron.path([q.at(0,paths.length?0:-half-.52),q.at(0,noseWheel)],.041,.052,'#e9bd49');
    apron.path([q.at(-.38,noseWheel),q.at(.38,noseWheel)],.055,.053,'#e1cb87');
    const [x,z]=q.at(-1.12,half-.30);
    tugs.push(new T.Matrix4().makeRotationY(heading).setPosition(x,apron.floor(x,z)+.043,z));
  };
  for(const {p,heading,type} of rgiaTerminalParking){paint(p,heading,type);yield;}
  for(const {stand,outward} of stands){
    if(rgiaTerminalParking.some(({p,type})=>Math.hypot(p[0]-stand[0],p[1]-stand[1])<standDimensions(type).wing+2.22))continue;
    paint(stand,Math.atan2(-outward[0],-outward[1]),'A320');
    yield;
  }
  root.add(apron.finish({value:1}),parkedTugs(tugs));
  root.userData.airportLights=lights;
  root.userData.airportGates=stands;
  root.userData.airportStands=stands.map(gate=>gate.stand);
  return root;
}
