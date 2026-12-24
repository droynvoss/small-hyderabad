import { schoolSign } from './school-signs';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { yard, wideSteps } from './heritage-district-kit';
import { equipment, edgeFacing, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import survey from './uoh-campus-survey.json';

type Block={p:Ring;holes:Ring[];h:number};
type Gate={center:MapPoint;ports:[MapPoint,MapPoint];returns:Ring[]};
type FieldKind='football'|'tennis'|'basketball';
type RoofDetail='solar'|'blue';
type Site={
  style:string;blocks:Block[];front?:MapPoint;courts?:Ring[];
  paths?:[Ring,number,boolean][];trees?:[number,number,number,number][];
  sign?:string;cap?:[number,number,number];roof?:RoofDetail;
  fields?:[Ring,FieldKind][];lawns?:[Ring,string][];
  walls?:[Ring,'stone'|'trace'][];gate?:Gate;
};
const data=survey as unknown as Record<string,Site>;
const finishes={
  academic:{wall:'#cbbda7',trim:'#e1d6bd',plinth:'#a39682',roof:'#bcb5a6',glass:'#607c80'},
  residence:{wall:'#cbbfaa',trim:'#e1d5bc',plinth:'#a98b75',roof:'#b5afa2',glass:'#687c73'},
  hall:{wall:'#c8bca6',trim:'#ded4b9',plinth:'#9d8e79',roof:'#8f9d9c',glass:'#536c76'},
  research:{wall:'#d7c3aa',trim:'#e2d5bd',plinth:'#a48c76',roof:'#b7ae9f',glass:'#5b7a82'},
  pavilion:{wall:'#c9beaa',trim:'#e1d9c8',plinth:'#ac9e8b',roof:'#c3bba9',glass:'#546d70'},
  hostel:{wall:'#c28a62',trim:'#e3d8c4',plinth:'#a18471',roof:'#bab5a8',glass:'#667778'},
  market:{wall:'#c7b99e',trim:'#b48769',plinth:'#b3a28a',roof:'#a8a191',glass:'#526858'},
  sports:{wall:'#d5cebc',trim:'#e2d6c1',plinth:'#a7a696',roof:'#9da8a5',glass:'#5e777c'},
};
const grove=['#4b6d4b','#557850','#678658','#4a7053','#748858'];
const sand='#b9a98b', paving='#b6b2a2', rock='#9d927d';
const granite='#9f927b', mortar='#baac96';

function outline(points:Ring) {return [...points,points[0]];}

function facade(face:Wall,base:number,height:number,storeys:number,tint:typeof finishes.academic,first:boolean) {
  if(face.length<.31)return;
  const step=height/storeys,bays=Math.max(1,Math.min(26,Math.round(face.length/.44)));
  for(let row=0;row<storeys;row++){
    const sill=base+step*(row+.28),top=base+step*(row+.78);
    if(row>0)face.ledge(.004,.996,base+step*row-.019,base+step*row+.015,.028,tint.trim);
    for(let bay=0;bay<bays;bay++){
      if(first&&row===0&&Math.abs((bay+.5)/bays-.5)*face.length<.65)continue;
      const a=(bay+.14)/bays,b=(bay+.86)/bays,mid=(bay+.50)/bays;
      face.panel(a,b,sill-.024,top+.020,tint.trim,'solid');
      face.panel(a+.059/bays,b-.059/bays,sill,top,tint.glass,'glass',.020);
      if((bay*5+row*3)%13<3)face.panel(a+.081/bays,b-.081/bays,sill+.012,top-.013,'#ddbe86','window-light',.025);
      if(face.length>.7)face.panel(mid-.025/bays,mid+.025/bays,sill,top,tint.plinth,'metal',.031);
      face.ledge(a,b,sill-.029,sill-.007,.050,tint.trim);
    }
  }
}

function entrance(art:SiteArt,face:Wall,base:number,title:string,tint:typeof finishes.academic,style:string) {
  const w=Math.min(.36,1.02/face.length),a=.5-w,b=.5+w;
  if(face.length<.64)return;
  const [x,,z]=face.point(.5,0),front=yard(art,x,z,-Math.atan2(face.nx,face.nz));
  const roof=base+.37,depth=style==='hall'?.44:style==='market'?.31:.24;
  face.ledge(a,b,roof-.045,roof,depth,tint.trim);
  if(style==='hall'||style==='research'){
    if(!title)face.ledge(a,b,roof+.004,roof+.067,depth-.018,style==='hall'?'#607d8c':tint.wall);
    for(const side of [-1,1]){
      const p=front.at(side*(b-a)*face.length*.44,depth-.031);
      const y=art.floor(...p);
      art.cylinder(...p,.029,Math.max(.06,roof-y-.023),y-.025,tint.trim,8);
    }
  }
  const doorWidth=(b-a)*face.length*.72;
  face.panel(.5-w*.69,.5+w*.69,base+.037,roof-.087,tint.glass,'glass',.037);
  for(const side of [-1,0,1]){
    const u=.5+side*w*.77,pillar=.017/face.length;
    face.panel(u-pillar,u+pillar,base+.027,roof-.053,tint.trim,'metal',.049);
  }
  const walk=front.at(0,depth+.27);
  const low=Math.min(base-.017,art.floor(...walk)+.069);
  wideSteps(art,front,0,depth+.16,doorWidth+.16,Math.max(.05,base-low+.027),.31,low,paving,4);
  if(style==='market')for(const side of [-1,1]){
    const [p,q]=front.at(side*doorWidth*.58,depth-.034);
    art.box(p,q,.036,.034,roof-art.floor(p,q)-.037,art.floor(p,q),tint.trim,front.angle);
  }
  if(title){
    const cell=Math.min(.032,(b-a)*face.length/(title.length*4+2));
    const projection=title==='UNIVERSITY HEALTH CENTRE'?depth+.27:depth;
    face.ledge(a,b,roof,roof+cell*6.4,projection,'#425965');
    word(face,title,.5,roof+cell*3.2,cell,'#ece2c2',false,projection+.01,'lamp');
  }
  art.lamp(...front.at(0,depth-.04),roof-.074);
}

function roofFurniture(art:SiteArt,block:Block,f:ReturnType<typeof frame>,top:number,detail:RoofDetail|undefined) {
  const inside=(p:MapPoint)=>pointInPolygon(...p,block.p)&&!block.holes.some(r=>pointInPolygon(...p,r));
  if(detail==='solar'){
    for(let u=-f.w*.38;u<f.w*.41;u+=.51)for(let v=-f.d*.33;v<f.d*.37;v+=.45){
      if(![f.at(u-.23,v-.17),f.at(u+.23,v-.17),f.at(u+.23,v+.17),f.at(u-.23,v+.17)].every(inside))continue;
      const [x,z]=f.at(u,v);
      art.box(x,z,.442,.325,.023,top+.024,'#596c75',f.angle,'metal');
    }
  }else if(detail==='blue'){
    const spans=[[-f.w*.32,-f.d*.29],[0,-f.d*.29],[0,f.d*.29],[-f.w*.32,f.d*.29]];
    const shell=spans.map(([u,v])=>f.at(u,v));
    if(shell.every(inside)){
      art.surface(shell.map(([x,z],n)=>[x,top+(n===1||n===2?.19:.025),z]),'#7897a9','architectural');
      for(let rib=0;rib<9;rib++){
        const v=(rib/8-.5)*f.d*.58;
        const [x,z]=f.at(-f.w*.32,v),[a,b]=f.at(0,v);
        art.beam([x,top+.031,z],[a,top+.196,b],.014,'#9fb1b9');
      }
    }
  }
  const w=Math.min(.92,f.w*.32),d=Math.min(.65,f.d*.30);
  if([f.at(-w*.57,-d*.57),f.at(-w*.57,d*.57),f.at(w*.57,-d*.57),f.at(w*.57,d*.57)].every(inside))
    equipment(art,f,0,0,w,d,top,.097);
}

function* campusBuildings(art:SiteArt,site:Site,name:string) {
  const tint=finishes[site.style as keyof typeof finishes]??finishes.academic;
  for(const [i,block] of site.blocks.entries()){
    const f=frame(block.p),base=art.floor(f.x,f.z)+.085;
    const foot=Math.min(base-.17,...block.p.map(p=>art.floor(...p)-.058));
    const top=base+block.h,rows=Math.max(1,Math.round(block.h/.355));
    art.prism(block.p,foot,base+.055-foot,tint.plinth,tint.plinth,block.holes,'architectural');
    art.prism(block.p,base+.053,block.h-.053,tint.wall,tint.roof,block.holes,'architectural');
    roofEdge(art,block.p,top+.002,tint.trim,.053);
    const outer=walls(art,block.p);
    const front=i===0&&site.front&&edgeFacing(outer,...site.front);
    for(const edge of [...outer,...block.holes.flatMap(r=>walls(art,r,true))]){
      facade(edge,base,block.h,rows,tint,edge===front);
      if(edge.length>2.8)yield;
    }
    if(front&&block.h>.39)entrance(art,front,base,site.sign??(name.length<28?name.toUpperCase():''),tint,site.style);
    if(i===0&&site.cap){
      const [x,z,r]=site.cap;
      art.cylinder(x,z,r,.108,top,'#d6ccba',20);
      art.cylinder(x,z,r*.90,.125,top+.105,'#8c9d96',20,r*.83,'glass');
      art.cylinder(x,z,r*.88,.100,top+.227,'#d7d1bf',20,r*.64);
      art.cylinder(x,z,r*.64,.105,top+.323,'#e1dbcc',20,r*.18);
    }else if(f.w>.94&&f.d>.70&&rows>1)roofFurniture(art,block,f,top,i===0?site.roof:undefined);
    yield;
  }
  for(const ring of site.courts??[]){
    const interior=frame(ring),q=yard(art,interior.x,interior.z,-interior.angle);
    const w=interior.w,d=interior.d;
    art.grade(ring,.069,paving);
    art.grade(q.rectangle(0,0,w*.80,d*.79),.083,'#799069');
    art.path([q.at(-w*.46,0),q.at(w*.46,0)],.32,.092,paving);
    art.path([q.at(0,-d*.44),q.at(0,d*.44)],.32,.092,paving);
    for(const u of [-.27,.27])for(const v of [-.26,.26]){
      art.tree(...q.at(w*u,d*v),.66,'#67835b',false,'canopy');
      art.tree(...q.at(w*u*.64,d*v*.55),.46,'#778e64',false,'canopy');
    }
  }
}

function wallPair(art:SiteArt,from:MapPoint,to:MapPoint) {
  const dx=to[0]-from[0],dz=to[1]-from[1],distance=Math.hypot(dx,dz);
  if(distance<.015)return;
  const nx=-dz/distance*.044,nz=dx/distance*.044;
  const pieces=Math.max(1,Math.ceil(distance/1.22));
  const pair=(t:number)=>{
    const x=from[0]+dx*t,z=from[1]+dz*t,y=art.floor(x,z);
    return {lo:[x,y-.075,z] as const,hi:[x,y+.233,z] as const};
  };
  for(let i=0;i<pieces;i++){
    const a=pair(i/pieces),b=pair((i+1)/pieces);
    const plane=(inset:number)=>[
      [a.lo[0]+nx*inset,a.lo[1],a.lo[2]+nz*inset],
      [b.lo[0]+nx*inset,b.lo[1],b.lo[2]+nz*inset],
      [b.hi[0]+nx*inset,b.hi[1],b.hi[2]+nz*inset],
      [a.hi[0]+nx*inset,a.hi[1],a.hi[2]+nz*inset],
    ] as [number,number,number][];
    art.surface(plane(1),granite,'granite');
    art.surface(plane(-1).reverse(),granite,'granite');
    art.beam([a.hi[0],a.hi[1]+.008,a.hi[2]],[b.hi[0],b.hi[1]+.008,b.hi[2]],.108,mortar,.041);
  }
}
function enclosure(art:SiteArt,path:Ring) {
  for(let i=1;i<path.length;i++)wallPair(art,path[i-1],path[i]);
}

function drawGate(art:SiteArt,gate:Gate,id:string) {
  const [a,b]=gate.ports,dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz);
  const angle=Math.atan2(dz,dx),q=yard(art,(a[0]+b[0])/2,(a[1]+b[1])/2,angle);
  const main=id==='north-gate',small=id==='small-gate';
  const high=Math.max(art.floor(...a),art.floor(...b))+(main?.63:small?.29:.32);
  const cap=main?'#b58d55':small?'#77827e':'#c5b6a0';
  for(const side of [-1,1]){
    const u=side*w/2,y=q.grade(u,0);
    q.box(u,0,.22,.24,high-y+.04,y-.035,granite,'granite');
    q.box(u,0,.24,.30,.054,high,cap);
    q.box(u,0,.25,.27,.065,y-.028,'#b6a696');
    if(!small)art.lamp(...q.at(u,.025),high+.055);
  }
  if(main){
    q.box(0,0,w+.22,.18,.154,high-.014,cap);
    const faces=walls(art,q.rectangle(0,0,w+.20,.18));
    const text='UNIVERSITY OF HYDERABAD';
    const front=edgeFacing(faces,...(data[id].front??[0,1]));
    schoolSign(front,text,high+.061,.019,w,.176);
  }
  if(!main){
    // The South Gate has a signed wall and a low roadside canopy; the Small Gate has a booth.
    const toward=data[id].front??[0,1];
    const signedSide=Math.sign(Math.cos(angle)*toward[1]-Math.sin(angle)*toward[0]);
    const side=small?signedSide:-signedSide;
    const u=side*(w/2+.61),v=-signedSide*.088;
    const ground=q.grade(u,v);
    q.box(u,v,small?.48:1.24,.17,small?.35:.32,ground-.035,small?'#4f6267':'#5e6656','architectural');
    const face=edgeFacing(walls(art,q.rectangle(u,v,small?.48:1.24,.17)),...toward);
    const caption=small?'UOH':'UNIVERSITY OF HYDERABAD';
    if(small)word(face,caption,.5,ground+.18,.018,'#decfb0');
    else schoolSign(face,caption,ground+.125,.024,1.15,.25);
    if(small){
      q.box(u,v-.11,.57,.41,.050,ground+.32,'#bdb4a0');
      face.panel(.19,.81,ground+.20,ground+.28,'#5c7b7e','glass',.014);
    }
  }
  for(const path of gate.returns)enclosure(art,path);
}

function northGateGround(art:SiteArt) {
  const garden:Ring=[[-1382.82,-633.30],[-1381.08,-634.43],[-1378.92,-634.22],[-1377.44,-633.48],
    [-1376.56,-632.14],[-1376.84,-630.90],[-1378.73,-629.84],[-1380.12,-629.45],
    [-1381.50,-630.46],[-1382.48,-631.74]];
  art.grade(garden,.078,'#778a58');
  art.path(outline(garden),.13,.088,'#aba28a');
  const hub:MapPoint=[-1379.55,-632.00];
  for(const point of [[-1381.97,-633.72],[-1377.78,-633.63],[-1378.33,-630.07],[-1381.22,-630.56]] as Ring)
    art.path([point,hub],.14,.092,'#c3b694');
  const [x,z]=hub,y=art.floor(x,z);
  art.cylinder(x,z,.32,.063,y+.077,'#a89e83',16);
  art.cylinder(x,z,.022,1.30,y+.14,'#b8b6a6',6,.016);
  art.flag([x,y+1.41,z],.55,.35,.9,'india');
  for(const p of [[-1382.23,-632.61],[-1380.38,-634.17],[-1377.73,-632.88],[-1378.22,-630.65]] as Ring)
    art.tree(...p,.51,'#627a51',true,'canopy');
}

function sportsField(art:SiteArt,ring:Ring,kind:FieldKind) {
  const f=frame(ring),q=yard(art,f.x,f.z,-f.angle);
  const football=kind==='football',basketball=kind==='basketball';
  art.grade(ring,.082,football?'#788a60':basketball?'#a58772':'#64868a');
  // Fit the markings inside the actual surface instead of including the irregular access apron.
  const scale=[.83,.76,.69,.60,.53].find(factor=>
    q.rectangle(0,0,f.w*factor,f.d*factor).every(p=>pointInPolygon(...p,ring)));
  if(!scale)return;
  const w=f.w*scale,d=f.d*scale,chalk='#ded9bf';
  const rectangle=q.rectangle(0,0,w,d);
  const horizontal=w>d;
  const long=horizontal?w:d,short=horizontal?d:w;
  const at=(along:number,across:number)=>horizontal?q.at(along,across):q.at(across,along);
  const mark=(u:number,v:number,a:number,b:number)=>art.path([at(u,v),at(a,b)],.019,.123,chalk);
  if(football){
    for(let i=0;i<8;i++){
      const a=(i/8-.5)*long,b=a+long/8;
      art.grade([at(a,-short/2),at(b,-short/2),at(b,short/2),at(a,short/2)],.101,i%2?'#74885c':'#7f8e64');
    }
    const centre=oval(f.x,f.z,.50,.50,22);
    art.path(outline(centre),.019,.123,chalk);
    for(const side of [-1,1]){
      const end=side*long/2,inner=end-side*long*.13;
      mark(end,-short*.26,inner,-short*.26);
      mark(inner,-short*.26,inner,short*.26);
      mark(inner,short*.26,end,short*.26);
      const a=at(end,-.24),b=at(end,.24),y=Math.max(art.floor(...a),art.floor(...b))+.09;
      art.beam([a[0],y,a[1]],[a[0],y+.16,a[1]],.022,chalk);
      art.beam([b[0],y,b[1]],[b[0],y+.16,b[1]],.022,chalk);
      art.beam([a[0],y+.16,a[1]],[b[0],y+.16,b[1]],.022,chalk);
    }
  }else if(basketball){
    art.path(outline(oval(f.x,f.z,.139,.139,16)),.017,.123,chalk);
    for(const side of [-1,1]){
      const end=side*long/2,inner=end-side*long*.20;
      mark(end,-short*.21,inner,-short*.21);
      mark(inner,-short*.21,inner,short*.21);
      mark(inner,short*.21,end,short*.21);
    }
  }else{
    for(const side of [-1,1]){
      mark(-long/2,side*short*.34,long/2,side*short*.34);
      mark(side*long*.25,-short*.34,side*long*.25,short*.34);
    }
    mark(-long*.25,0,long*.25,0);
    const a=at(0,-short*.54),b=at(0,short*.54),y=Math.max(art.floor(...a),art.floor(...b))+.077;
    art.beam([a[0],y,a[1]],[a[0],y+.091,a[1]],.019,'#a4ae9e');
    art.beam([b[0],y,b[1]],[b[0],y+.091,b[1]],.019,'#a4ae9e');
    art.beam([a[0],y+.089,a[1]],[b[0],y+.089,b[1]],.014,'#d7ccae');
  }
  art.path(outline(rectangle),.023,.123,chalk);
  mark(0,-short/2,0,short/2);
}

function* sport(art:SiteArt) {
  const q=yard(art,-1458.33,-619.67,.026);
  const capsule=(r:number):Ring=>{
    const ring:Ring=[];
    for(const side of [-1,1])for(let i=0;i<=28;i++){
      const a=Math.PI*i/28;
      ring.push(q.at(Math.cos(a)*r*side,side*(3.94+Math.sin(a)*r)));
    }
    return ring;
  };
  const inner=3.66,outer=4.70;
  art.grade(capsule(outer+.12),.076,'#ab9b83');
  art.grade(capsule(outer),.083,'#956c5e');
  art.grade(capsule(inner),.086,'#989760');
  for(let lane=0;lane<=8;lane++)
    art.path(outline(capsule(inner+(outer-inner)*lane/8)),.013,.101,'#dac7a8');
  art.path([q.at(inner,-1.5),q.at(outer,-1.5)],.020,.108,'#eadbc0');
  art.path([q.at(-inner,4),q.at(-outer,4)],.020,.109,'#eadbc0');
  const pitch=yard(art,-1458.49,-619.61,-.012);
  art.grade(pitch.rectangle(0,0,.49,2.03),.102,'#c2ad8b');
  for(const z of [-.86,.86]){
    art.path([pitch.at(-.23,z),pitch.at(.23,z)],.015,.115,'#e0d3b4');
    for(const x of [-.027,0,.027])pitch.box(x,z,.011,.011,.092,pitch.grade(x,z)+.11,'#d1bd9b');
  }
  yield;
  for(const [u,v] of [[-5.4,-7.2],[5.4,-7.2],[-5.4,7],[5.4,7]])poleLight(art,...q.at(u,v),.98);
}

function hostelCourts(art:SiteArt) {
  const layout=[
    {x:-1585.66,z:-499.67,w:.98,d:1.88,color:'#7f8a74',basket:false},
    {x:-1584.37,z:-499.40,w:.98,d:1.88,color:'#7f8a74',basket:false},
    {x:-1584.57,z:-497.25,w:2.78,d:1.51,color:'#ab846f',basket:true},
  ];
  for(const {x,z,w,d,color,basket} of layout){
    const q=yard(art,x,z,.16);
    art.grade(q.rectangle(0,0,w+.20,d+.18),.069,'#c2b9a4');
    art.grade(q.rectangle(0,0,w,d),.084,color);
    art.path(outline(q.rectangle(0,0,w*.90,d*.90)),.022,.102,'#eee0c4');
    const mid=basket?[q.at(0,-d*.44),q.at(0,d*.44)]:[q.at(-w*.47,0),q.at(w*.47,0)];
    art.path(mid,.018,.105,'#eadbc4');
    for(const side of [-1,1]){
      if(basket){
        const u=side*w*.465,v=0,[p,qz]=q.at(u,v),base=art.floor(p,qz);
        q.box(u,v,.031,.028,.32,base+.071,'#646c66','metal');
        q.box(u-side*.059,v,.028,.18,.088,base+.357,'#dcd1b8');
        art.path([q.at(u-side*.48,-d*.27),q.at(u-side*.48,d*.27)],.018,.105,'#f0deba');
      }else{
        q.box(side*(w/2+.04),0,.022,.022,.28,q.grade(side*(w/2+.04),0)+.063,'#71756b','metal');
      }
    }
    if(!basket){
      const [a,b]=mid,high=Math.max(art.floor(...a),art.floor(...b))+.299;
      art.beam([a[0],high,a[1]],[b[0],high,b[1]],.015,'#dcd2b8');
    }
  }
  for(const x of [-1586.4,-1582.9])for(const z of [-500.6,-496.46])poleLight(art,x,z,.69);
}

function sukoon(art:SiteArt) {
  const lawn:Ring=[[-1401.4,-550.9],[-1398.8,-553.2],[-1394.8,-551.6],[-1392.7,-549.0],[-1393.6,-546.2],
    [-1395.7,-544.5],[-1399.9,-544.8],[-1402.04,-547.0]];
  art.grade(lawn,.055,'#aa9775');
  const stage=yard(art,-1397.63,-544.78,.095);
  for(let step=0;step<4;step++){
    const w=1.72-step*.14,d=.86-step*.12;
    stage.box(0,step*.035,w,d,.08,stage.grade(0,0)+step*.065,'#bcb09a');
    stage.box(0,step*.035-d*.49,w,.027,.018,stage.grade(0,0)+step*.065+.064,'#d0c2a7');
  }
  for(const side of [-1,1])poleLight(art,...stage.at(side*1.03,.17),.58);
}

const shores:Record<string,readonly MapPoint[]>={
  'buffalo-shore':[[-1476.8,-541.8],[-1469.1,-545.5],[-1453.9,-548.1],[-1449.2,-543.1],[-1484.2,-508.9]],
  'peacock-shore':[[-1422.3,-476.1],[-1414.9,-474.7],[-1406.2,-476.5],[-1394.7,-477.4],[-1388.2,-475.5],[-1373.7,-470.7]],
};

function* draw(art:SiteArt,site:Site,id:string,name:string) {
  if(site.blocks.length)yield* campusBuildings(art,site,name);
  for(const [ring,color] of site.lawns??[])art.grade(ring,.079,color);
  for(const [path,w,paved] of site.paths??[]){
    art.path(path,w+.065,.077,paved?'#a49f8d':'#998d71');
    art.path(path,w,.085,paved?paving:sand);
    yield;
  }
  if(site.gate)drawGate(art,site.gate,id);
  if(id==='north-gate')northGateGround(art);
  if(id==='campus-sports-complex')yield* sport(art);
  if(id==='sukoon-ground')sukoon(art);
  for(const [ring,kind] of site.fields??[]){
    sportsField(art,ring,kind);
    yield;
  }
  if(id==='south-sports-courts')hostelCourts(art);
  for(const [path,kind] of site.walls??[]){
    if(kind==='stone')enclosure(art,path);
    else art.path(path,.12,.056,'#a1997d');
    yield;
  }
  for(const [i,[x,z,h,color]] of (site.trees??[]).entries()){
    art.tree(x,z,h,grove[color],false,'canopy');
    if(h>.64)art.rock(x+.16,z-.14,h*.26,h*.35,art.floor(x,z)+h*.53,grove[(color+1)%grove.length],x*.48,'canopy');
    if(i%14===13)yield;
  }
  const random=seededRandom(692);
  for(const [x,z] of shores[id]??[]){
    for(let i=0;i<5;i++){
      const X=x+(random()-.5)*.70,Z=z+(random()-.5)*.67;
      const r=.13+random()*.31;
      art.rock(X,Z,r,r*(.36+random()*.55),art.floor(X,Z)+.04,rock,random()*6.3);
    }
    yield;
  }
}

export function uohCampusBuilder(art:SiteArt,_survey:unknown,site:CitySite){
  const id=site.id.slice('uoh-'.length);
  return draw(art,data[id],id,site.name);
}
