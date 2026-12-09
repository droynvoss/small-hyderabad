import * as T from 'three';
import { edgeFacing, walls, word } from './hitec-facade';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { Point3, Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

// Main display windows wrap from Road No. 2 onto the service lane.
const front:MapPoint=[-388.795,-212.315];
const turn=1.898;
const across=[Math.cos(turn),-Math.sin(turn)] as const;
const outward=[Math.sin(turn),Math.cos(turn)] as const;
const width=1.435, depth=1.52;
const left=-width/2, right=width/2, service=.096;
const orange='#ea671b', charcoal='#3d4447', mullion='#555d60';

const at=(u:number,v:number):MapPoint=>[
  front[0]+u*across[0]+v*outward[0],
  front[1]+u*across[1]+v*outward[1],
];
const point=(u:number,v:number,y:number):Point3=>{
  const [x,z]=at(u,v);
  return [x,y,z];
};
const rectangle=(u0:number,u1:number,v0:number,v1:number):Ring=>[
  at(u0,v0),at(u1,v0),at(u1,v1),at(u0,v1),
];
const forecourt=(art:SiteArt)=>art.floor(...at(0,.31))+.148;
const groundFloor=(art:SiteArt)=>forecourt(art)+.043;

const upperPanes=[-.610,-.444,-.272,-.099,.073];
const roadPanes=[-1.43,-1.235,-1.047,-.854,-.658,-.465,-.269,-.078,.003];
const fasciaHeight=.123, fasciaCap=.025;
const displayBikes={
  'ktm-duke-390':[
    [-.453,-.179,.027,-.56,'ground'],[-.44,-.52,.021,-.42,'upper'],
    [-.461,-.737,.021,.50,'ground'],[-.46,.099,0,-.24,'forecourt'],
  ],
  'ktm-450-exc':[
    [-.257,-.182,.027,2.55,'ground'],[-.51,-.84,.021,2.63,'upper'],
  ],
  'ktm-790-adventure':[
    [-.059,-.198,.027,-.65,'ground'],[.58,.131,0,-.77,'forecourt'],
  ],
} as const;

export function* buildKtmShowroom(art:SiteArt) {
  const terrace=forecourt(art), y=groundFloor(art), upper=y+.392, roof=y+.813;
  const foundation=Math.min(...rectangle(left,right,-depth,.276).map(p=>art.floor(...p)))-.03;
  const box=(u:number,v:number,w:number,d:number,h:number,base:number,color:string,finish?:'metal'|'lamp'|'solid')=>
    art.box(...at(u,v),w,d,h,base,color,turn,finish);

  // Retaining wall meets the side returns. Three treads fill only the central opening.
  const leftEdge=left-.014,rightEdge=right+.014;
  const terraceOutline=[at(leftEdge,-.018),at(rightEdge,-.018),at(rightEdge,.291),
    at(.118,.291),at(-.073,.223),at(leftEdge,.210)];
  art.prism(terraceOutline,foundation,terrace-foundation,'#656b6b','#9e9e97');
  const wallBase=Math.min(art.floor(...at(left,.21)),art.floor(...at(right,.28)))-.02;
  const wallsAroundSteps=[
    [leftEdge,.183,-.073,.232],[.118,.263,rightEdge,.263],
    [leftEdge,.0,leftEdge,.183],[rightEdge,.0,rightEdge,.263],
  ];
  for(const [u0,v0,u1,v1] of wallsAroundSteps){
    const [x0,z0]=at(u0,v0),[x1,z1]=at(u1,v1);
    const bearing=Math.atan2(z0-z1,x1-x0);
    const length=Math.hypot(x1-x0,z1-z0);
    art.box((x0+x1)/2,(z0+z1)/2,length+.019,.045,terrace-wallBase+.014,wallBase,charcoal,bearing);
    art.box((x0+x1)/2,(z0+z1)/2,length+.019,.051,.011,terrace+.009,'#606667',bearing);
  }
  const stairGround=art.floor(...at(.022,.32))+.093;
  const rise=Math.max(.048,terrace-stairGround);
  for(let i=0;i<3;i++){
    const nosing=.321-i*.027, back=.213, top=terrace-rise*(2-i)/3;
    box(.022,(nosing+back)/2,.185,nosing-back,top-stairGround+.027,stairGround-.027,'#9b9b92');
  }
  // Pavers continue from the steps to the street-facing glass doors.
  art.surface([point(-.073,.216,terrace+.002),point(.112,.216,terrace+.002),
    point(.064,.034,terrace+.002),point(-.112,.034,terrace+.002)],'#b7b8b1');
  box(-.014,.022,.181,.089,.023,y-.03,'#a4a7a1');
  box(-.014,-.013,.177,.03,.012,y-.011,'#b4b7ae','metal');
  art.grade([at(-.067,.322),at(.11,.322),at(.11,.331),at(-.067,.319)],.105,'#a9aaa3');
  for(const [u,v] of [[-.562,.183],[-.338,.198],[.252,.232],[.51,.234]]){
    box(u,v,.141,.061,.043,terrace,'#6a6a61');
    box(u,v,.125,.048,.009,terrace+.04,'#60604d');
    for(const offset of [-.043,0,.043]){
      const [x,z]=at(u+offset,v);
      art.rock(x,z,.026,.041,terrace+.042,'#687a49',offset*24);
    }
  }
  for(const [u,v,height] of [[-.66,.14,.132],[-.205,.208,.12],[.665,.228,.159]]){
    const [x,z]=at(u,v);
    art.cylinder(x,z,.022,.042,terrace,'#8c8070',9,.036);
    const stem=point(u,v,terrace+.039), crown=point(u,v,terrace+height);
    art.taperedRod(stem,crown,.004,.002,'#7d7152',6);
    for(const [du,dv] of [[-.038,.015],[.044,.008],[.013,-.039],[-.006,.038]]) {
      art.beam(crown,point(u+du,v+dv,terrace+height-.034),.005,'#839359');
    }
  }
  yield;

  const frontWall=edgeFacing(walls(art,rectangle(left,right,-depth,0)),...outward);
  for(const [low,high] of [[y,y+.348],[upper,roof-fasciaHeight-fasciaCap+.008]]){
    box(-.674,-.022,.075,.071,high-low,low,charcoal);
    box(.085,-.027,.028,.078,high-low,low,charcoal);
    box(-.273,-.011,.697,.039,.019,low-.007,mullion);
    box(-.273,-.011,.697,.041,.018,high-.008,mullion);
    for(const u of low===y?[-.615,-.446,-.275,-.104,.001,.074]:upperPanes){
      box(u,-.009,.009,.031,high-low,low,mullion,'metal');
    }
  }
  // Door transom and pulls sit in front of the two glazed leaves.
  box(-.014,.004,.175,.019,.010,y+.26,mullion);
  for(const u of [-.017,.02])box(u,.014,.006,.014,.057,y+.105,'#aeb9b8','metal');
  for(const u of [-.698,-.685,-.672,-.659,-.646])
    box(u,.017,.004,.022,.278,y+.049,'#73777a','metal');

  box(0,-depth/2,width,depth,.032,y-.035,'#777974');
  box(0,-depth/2,width,depth,.046,upper-.046,'#42494b');
  box(0,-depth/2,width+.035,depth+.029,.052,roof-.044,charcoal,'metal');
  box(0,-.023,width+.028,.125,.088,y+.323,charcoal,'metal');
  box(-.31,-.008,.813,.062,fasciaHeight,roof-fasciaHeight-fasciaCap,'#ff772e');
  box(-.315,.023,.810,.018,fasciaCap,roof-fasciaCap,charcoal,'metal');
  box(right-.012,-depth/2,.051,depth,.788,y,'#555d5b');
  const roadFinish=left-.006;
  // A second glazed run faces RK Cineplex. Its entry and apron sit on the
  // Road No. 2 side of the building and connect around the corner.
  box(left-.074,-.72,.149,1.46,terrace-foundation,foundation,'#a3a39a');
  for(const [a,b] of [[-1.432,-.877],[-.513,.002]]){
    box(left-.146,(a+b)*.5,.043,b-a,.034,terrace-.024,'#545b58');
  }
  for(let i=0;i<3;i++){
    const edge=left-.233+i*.033, inside=left-.064;
    const step=terrace-.031*(2-i);
    box((edge+inside)/2,-.692,inside-edge,.369,step-foundation,foundation,'#a2a39a');
  }
  box(left-.037,-.692,.074,.369,.028,y-.028,'#b6b7ae');
  box(left-.098,-.672,.051,.358,.005,terrace+.002,'#b9bbb0');
  for(const v of [-1.366,-1.078,-.348,-.091]){
    box(left-.099,v,.075,.174,.049,terrace,'#6c6e64');
    for(const offset of [-.05,0,.05]){
      const [px,pz]=at(left-.103,v+offset);
      art.rock(px,pz,.024,.035,terrace+.045,'#748859',offset*30);
    }
  }
  for(const [low,high] of [[y,y+.346],[upper,roof-fasciaHeight-fasciaCap]]){
    box(roadFinish,-.72,.030,1.47,.015,low,mullion);
    box(roadFinish,-.72,.031,1.47,.019,high-.008,mullion);
    for(const v of roadPanes)box(roadFinish,v,.027,.011,high-low,low,mullion,'metal');
  }
  box(roadFinish,-.72,.108,1.49,.085,y+.324,charcoal,'metal');
  box(roadFinish,-.714,.061,1.475,fasciaHeight,roof-fasciaHeight-fasciaCap,'#ff772e');
  box(roadFinish-.023,-.716,.04,1.477,fasciaCap,roof-fasciaCap,charcoal);
  box(roadFinish-.013,-.705,.022,.190,.011,y+.262,mullion);
  box(roadFinish-.013,-.700,.024,.008,.258,y+.006,mullion);
  for(const v of [-.676,-.724])box(roadFinish-.021,v,.023,.007,.056,y+.122,'#bdc2bc','metal');
  ktmWordmark(art,0,0,roof-.121,.360,.071,(a,_b,h)=>point(left-.045,-.61+a,h));
  for(const v of [-1.25,-.90,-.55,-.20])
    box(roadFinish-.036,v,.023,.019,.012,y+.318,'#f7edd6','lamp');
  box(0,-depth+.037,width,.074,.788,y,'#4b5253');
  box(service+.014,-depth/2,.036,depth,.748,y,'#4a4e50');
  roofDetails(art,roof);
  yield;

  // The service bay is recessed and has its own front step and poster panels.
  box((service+right)/2,-.122,right-service-.027,.075,.307,y+.008,'#2d3942');
  box((service+right)/2,-.024,right-service-.017,.048,.305,upper-.001,'#334b5d');
  box(right-.065,-.006,.071,.059,.731,y,charcoal);
  box(service+.067,-.016,.10,.058,.325,y,charcoal);
  box(.14,-.045,.055,.068,.292,y+.019,'#4c5455');
  box(.412,-.008,.443,.046,.024,y-.018,'#a2a29a');
  // Graphic blocks are painted directly onto the two boards.
  for(const [bottom,v] of [[upper+.039,.001],[y+.045,-.082]]){
    art.surface([point(.202,v,bottom),point(.202,v,bottom+.063),
      point(.655,v,bottom+.147),point(.655,v,bottom+.084)],'#638092');
    art.surface([point(.433,v+.002,bottom+.081),point(.521,v+.002,bottom+.218),
      point(.602,v+.002,bottom+.191),point(.536,v+.002,bottom+.086)],'#ba592f');
    for(const [u,h] of [[.32,.08],[.54,.098]]){
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4, b=(i+1)*Math.PI/4;
        art.beam(point(u+.041*Math.cos(a),v+.003,bottom+h+.041*Math.sin(a)),
          point(u+.041*Math.cos(b),v+.003,bottom+h+.041*Math.sin(b)),.009,'#28343a');
      }
    }
  }
  word(frontWall,'SERVICE',.219,y+.371,.014,'#edece6',false,.043,'lamp');
  ktmWordmark(art,-.292,.033,roof-.121,.316,.071);
  box(.611,.01,.119,.021,.074,upper+.012,orange);
  ktmWordmark(art,.564,.025,upper+.033,.087,.023);
  yield;

  // Leave the glass wall open onto a modeled sales floor.
  box(-.28,-1.341,.714,.046,.288,y+.013,'#636561');
  box(-.303,-1.302,.701,.025,.244,y+.026,orange);
  const back=edgeFacing(walls(art,rectangle(left+.051,.071,-1.38,-1.283)),...outward);
  word(back,'READY TO RACE',.48,y+.212,.007,'#ede7d7',false,.018);
  box(-.585,-.302,.142,.093,.115,y+.005,'#a29d92');
  box(-.583,-.304,.152,.103,.012,y+.118,'#4c5353');
  box(-.561,-.295,.039,.015,.039,y+.133,'#323a3e');
  for(const u of [-.647,-.579,-.511]){
    box(u,-.361,.034,.016,.077,y+.157,'#393f41');
    box(u,-.35,.039,.036,.014,y+.247,'#cec9bb');
  }
  for(const positions of Object.values(displayBikes))for(const [u,v,h,angle,level] of positions){
    if(level==='forecourt')continue;
    const platformY=level==='upper'?upper:y;
    art.box(...at(u,v),.239,.114,h,platformY,level==='upper'?'#d2cec2':'#d86422',turn+angle);
    art.box(...at(u,v),.226,.105,.005,platformY+h-.004,'#e7dfcd',turn+angle);
  }
  for(const level of [y,upper]){
    for(const v of [-.082,-.319,-.659,-1.055]){
      box(-.276,v,.642,.017,.011,level+.306,'#fff0d7','lamp');
      const [x,z]=at(-.283,v);
      art.glow(x,z,level+.223,1.05,2.9);
    }
  }
  for(const u of [-.59,-.39,-.19,.029,.25,.48,.64]){
    box(u,.038,.018,.025,.010,y+.315,'#faf0d6','lamp');
  }
}

function ktmWordmark(art:SiteArt,u:number,v:number,y:number,width:number,height:number,place=point) {
  const stroke=(ax:number,ay:number,bx:number,by:number)=>{
    const a=place(u+width*(ax+ay*.094),v,y+height*ay);
    const b=place(u+width*(bx+by*.094),v,y+height*by);
    art.beam(a,b,height*.27,'#212323',.004);
  };
  stroke(.025,.12,.025,.86);
  stroke(.051,.47,.246,.86);
  stroke(.051,.47,.219,.12);
  stroke(.287,.86,.882,.86);
  stroke(.448,.12,.448,.86);
  stroke(.626,.12,.626,.86);
  stroke(.626,.86,.763,.48);
  stroke(.763,.48,.909,.86);
  stroke(.909,.86,.909,.12);
}

function roofDetails(art:SiteArt,roof:number) {
  for(const u of [left+.006,right-.006])
    art.box(...at(u,-depth/2),.035,depth,.033,roof,'#646968',turn);
  for(const v of [-.008,-depth+.013])
    art.box(...at(0,v),width,.039,.033,roof,'#646968',turn);
  for(const [u,v] of [[-.45,-1.13],[.38,-.94]]){
    art.box(...at(u,v),.182,.14,.039,roof,'#a7a9a4',turn);
    for(const du of [-.051,.018])
      art.box(...at(u+du,v),.009,.105,.008,roof+.039,'#686f6d',turn);
  }
}

export async function addKtmShowroomDetails(model:T.Group,art:SiteArt,coverage:SiteCoverage,signal:AbortSignal) {
  const y=groundFloor(art), upper=y+.392;
  const vertices:number[]=[];
  const pane=(a:number,b:number,bottom:number,top:number,road=false)=>{
    const corner=(u:number,h:number)=>{
      const [x,y,z]=road?point(left-.009,u,h):point(u,.006,h);
      return [x-model.position.x,y,z-model.position.z];
    };
    const bl=corner(a,bottom),br=corner(b,bottom),tl=corner(a,top),tr=corner(b,top);
    vertices.push(...bl,...br,...tr,...bl,...tr,...tl);
  };
  for(const [a,b] of [[-.611,-.448],[-.444,-.277],[-.273,-.107],[-.102,-.002],[.003,.073]])
    pane(a,b,y+.009,y+.343);
  for(let i=1;i<upperPanes.length;i++)
    pane(upperPanes[i-1]+.004,upperPanes[i]-.004,upper+.009,y+.813-fasciaHeight-fasciaCap);

  for(let i=1;i<roadPanes.length;i++){
    const a=roadPanes[i-1]+.006,b=roadPanes[i]-.006;
    pane(a,b,y+.009,y+.342,true);
    pane(a,b,upper+.009,y+.813-fasciaHeight-fasciaCap,true);
  }

  const glazing=new T.BufferGeometry();
  glazing.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  const glass=new T.MeshBasicMaterial({
    color:'#6b9ba9', transparent:true, opacity:.17, depthWrite:false, side:T.DoubleSide,
  });
  applySiteCoverage(glass,coverage,true);
  const window=new T.Mesh(glazing,glass);
  window.name='showroom-glazing';
  model.add(window);

  const {loadPaintedAsset,disposePaintedAsset}=await import('./painted-asset');
  const floors={ground:y,upper,forecourt:forecourt(art)};
  const bikeNames=Object.keys(displayBikes) as (keyof typeof displayBikes)[];
  await Promise.all(bikeNames.map(async name=>{
    const asset=await loadPaintedAsset(name).catch(()=>undefined);
    if(!asset)return;
    if(signal.aborted){
      disposePaintedAsset(asset);
      return;
    }
    const spots=displayBikes[name];
    const parked=new T.InstancedMesh(asset.geometry,asset.material,spots.length);
    const pose=new T.Object3D();
    // The meshes are in metres. City geometry uses ten metres per unit.
    pose.scale.setScalar(.1);
    const tireBase=asset.geometry.boundingBox!.min.y*.1;
    for(const [i,[u,v,h,angle,level]] of spots.entries()){
      const [x,z]=at(u,v);
      pose.position.set(x-model.position.x,floors[level]+h-tireBase,z-model.position.z);
      pose.rotation.y=turn+angle;
      pose.updateMatrix();
      parked.setMatrixAt(i,pose.matrix);
    }
    parked.instanceMatrix.needsUpdate=true;
    parked.computeBoundingSphere();
    parked.name=name;
    applySiteCoverage(asset.material,coverage,true);
    model.add(parked);
  }));
}
