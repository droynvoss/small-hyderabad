import {exterior,frame,oval,type Point3,type Ring,type SiteArt} from './site-model-kit';
import {masonryBoundary,rectangle} from './bolarum-landscape';
import {edgeFacing,roofEdge,walls,word} from './hitec-facade';
import type {MapPoint} from './transit-data';
import type {NeredmetKey} from './neredmet-places';
import raw from './neredmet-survey.json';
import {safilgudaFrontageBuilders} from './safilguda-frontage-models';
import {paintPromenade,safilgudaBanks,safilgudaCanopy,safilgudaRetailDetail,safilgudaWalkDetail} from './safilguda-pilot-models';
import {districtAt,districtWeight} from './district-art-palette';

type Part={p:Ring;h:number;at:MapPoint};
type Tree=[x:number,z:number,height:number,seed:number];
type Street={paths:Ring[];lights:MapPoint[];parts:Part[]};
const survey=raw as unknown as {
  park:{lawn:Ring;terrace:Ring;temple:Part;spiral:MapPoint;playspot:MapPoint;path:Ring[];wall:Ring[];island:Ring};
  school:{west:Part;east:Part;south:Part;court:Ring;north:Ring;gate:Ring};
  kali:{cover:Ring;courtyard:Ring;shrine:Part;annex:Part;gate:Ring};
  moodu:{court:Ring;roof:Ring;front:Ring;shrine:Part[]};
  overpass:{span:[MapPoint,MapPoint];tails:[MapPoint,MapPoint][];drives:Ring};
  pathsBanda:Ring[];edgeRk:Ring[];reedPatches:{k:string;p:Ring}[];
  treeList:Record<string,Tree[]>;walls:Record<string,Ring[]>;context:Record<'west'|'village'|'north',Street>;
};

const greens=['#5c764d','#6d8753','#4d714e','#778e60'];
const cement='#c9c2ab',iron='#586264',zinc='#879492';

function* trees(art:SiteArt,points:Tree[]) {
  for(const [i,[x,z,h,seed]] of points.entries()){
    const y=art.floor(x,z);
    art.cylinder(x,z,.047*h,.60*h,y,'#776349',6,.030*h);
    for(let n=0;n<3;n++){
      const a=seed*.46+n*2.39;
      art.rock(x+Math.sin(a)*h*.125,z+Math.cos(a)*h*.125,h*(n===0?.385:.306),
        h*(n===0?.47:.32),y+h*(n===0?.65:.52),greens[(seed+n)%greens.length],a);
    }
    if(i%13===0)yield;
  }
}

function light(art:SiteArt,x:number,z:number,h=.59){
  const y=art.floor(x,z);
  art.cylinder(x,z,.025,h,y,iron,6,.017);
  art.box(x,z,.102,.078,.037,y+h,zinc);
  art.box(x,z,.077,.056,.024,y+h-.014,'#eed1a2',0,'lamp');
  art.glow(x,z,y+h-.026,1.85,2.5);
}

function block(art:SiteArt,part:Part,wall:string,roof:string){
  const top=art.floor(...part.at)+part.h,bottom=Math.min(...part.p.map(p=>art.floor(...p)))-.085;
  art.prism(part.p,bottom,top-bottom,wall,roof);
  return {top,bottom,sides:walls(art,part.p)};
}

function* street(art:SiteArt,key:keyof typeof survey.context) {
  const {paths,lights,parts}=survey.context[key];
  const wall=['#bdb7a6','#c6baa7','#bebcb0','#c8c4af'],paint=['#89958b','#9c8976','#928f87','#8f9da0'];
  for(const [i,path] of paths.entries()){
    art.path(path,.29,.026,key==='west'?'#afa48f':'#b4ac98');
    art.path(path,.16,.030,'#c7bda6');
    if(i%8===0)yield;
  }
  for(const [x,z] of lights)light(art,x,z);
  for(const [i,part] of parts.entries()){
    const {top,sides}=block(art,part,wall[i%wall.length],paint[(i+1)%paint.length]);
    const floors=Math.max(1,Math.round(part.h/.315)),base=top-part.h;
    for(const [edgeIndex,side] of sides.entries()){
      if(side.length<.46)continue;
      side.ledge(.035,.965,top-.027,top+.041,.031,cement);
      const bays=Math.max(1,Math.floor(side.length/.36));
      for(let j=0;j<bays;j++)for(let floor=0;floor<floors;floor++){
        const a=(j+.19)/bays,b=(j+.80)/bays,y=base+part.h/floors*floor+.10;
        side.panel(a,b,y,y+.116,'#6a7978','glass',.013);
        if((i*5+j*7+edgeIndex+floor*3)%12===0)side.panel(a+.018,b-.018,y+.016,y+.105,'#c49a70','lamp',.015);
      }
      if(edgeIndex===0&&side.length>1.45&&i%3===0){
        for(let j=0;j<3;j++){
          const left=.12+j*.27;
          side.ledge(left,left+.23,base+.23,base+.274,.064,paint[(i+j)%paint.length]);
          side.panel(left+.027,left+.208,base+.028,base+.205,'#758080','glass');
        }
      }
    }
    yield;
  }
  yield* trees(art,(survey.treeList[key]??[]).filter(([x,z])=>{
    const area=districtAt(x,z);
    return area?.id!=='safilguda'||districtWeight(area,x,z)<.1;
  }));
}

function along([x,z]:MapPoint,[a,b]:MapPoint){
  const length=Math.hypot(a-x,b-z),dx=(a-x)/length,dz=(b-z)/length;
  return {length,angle:-Math.atan2(dz,dx),at:(t:number,offset=0):MapPoint=>[x+(a-x)*t-dz*offset,z+(b-z)*t+dx*offset]};
}

function sign(art:SiteArt,point:MapPoint,angle:number,width:number,y:number,text:string,paint:string){
  const panel=rectangle(...point,width,.07,angle);
  art.prism(panel,y-.065,.136,paint,paint);
  const dir=[Math.sin(angle),Math.cos(angle)] as const;
  for(const side of walls(art,panel)){
    if(side.length<width*.9||Math.abs(side.nx*dir[0]+side.nz*dir[1])<.75)continue;
    word(side,text,.5,y,Math.min(.016,width*.88/(text.length*4.12)),'#f4e7c0',false,.009,'lamp');
  }
}

function gate(art:SiteArt,a:MapPoint,b:MapPoint,style:'school'|'kali'|'moodu'){
  const {at,length,angle}=along(a,b),center=at(.5);
  const ground=art.floor(...center),h=style==='moodu'?.65:.42;
  const paint=style==='moodu'?['#875554','#50716a','#bb8b54','#aa755d']:['#cec0a9','#b4947d'];
  for(const t of [0,1]){
    const p=at(t),y=art.floor(...p);
    art.box(...p,.122,.136,ground+h-y,y,paint[0],angle);
    art.box(...p,.168,.158,.04,ground+h-.04,paint[1],angle);
    if(style==='moodu')for(let m=0;m<4;m++)
      art.box(...p,.132,.146,.088,ground+.095+m*.109,paint[m%paint.length],angle);
  }
  if(style==='moodu'||style==='kali'){
    art.box(...center,length+.13,.165,.064,ground+h-.056,paint[1],angle);
    sign(art,center,angle,length*.83,ground+h+.026,style==='moodu'?'MOODU GULLU':'HYDERABAD KALIBARI',paint[0]);
    art.glow(...center,ground+h-.08,1.32,2.9);
  }
  const half=style==='moodu'?1:.5;
  for(let i=1;i<Math.round(length/.054);i++){
    const t=i/Math.round(length/.054);
    if(half===.5&&t>.33&&t<.67)continue;
    const p=at(t),high=(style==='moodu'?.31:.23)+Math.sin(t*Math.PI)*.05;
    art.box(...p,.012,.013,high,art.floor(...p)+.036,style==='moodu'?'#774644':'#6d736b',angle);
  }
}

function* school(art:SiteArt){
  const q=survey.school;
  art.grade(q.court,.033,'#a19b72');
  const field=frame(q.court),mark=(a:MapPoint,b:MapPoint)=>art.path([a,b],.018,.040,'#dfcda3');
  art.grade(rectangle(field.x,field.z,field.w*.60,field.d*.59,field.angle),.037,'#ad996f');
  for(let i=0;i<4;i++){
    const u=field.w*(.26+i*.025);
    mark(field.at(u,-field.d*.25),field.at(u,field.d*.24));
  }
  mark(field.at(-field.w*.27,-field.d*.23),field.at(field.w*.34,-field.d*.23));
  mark(field.at(-field.w*.27,field.d*.235),field.at(field.w*.34,field.d*.235));
  for(const [i,p] of [q.west,q.east,q.south].entries()){
    const {top,sides}=block(art,p,'#d8c5ae',i===2?'#a6aaa0':'#b9b7ac');
    roofEdge(art,p.p,top+.015,'#dcd3c1',.046);
    for(const face of sides){
      if(face.length<.66)continue;
      const bays=Math.max(1,Math.floor(face.length/.46));
      for(let floor=0;floor<3;floor++)for(let b=0;b<bays;b++){
        const a=(b+.14)/bays,t=(b+.85)/bays,level=top-p.h+.10+floor*.39;
        if(level+.26>top)continue;
        face.panel(a,t,level,level+.235,'#566c70','glass');
        face.ledge(a-.045/bays,t+.043/bays,level-.056,level-.010,.06,'#a6756d');
        if((b+i+floor*3)%7===1)face.panel(a+.026/bays,t-.024/bays,level+.021,level+.213,'#d5aa75','lamp',.019);
      }
      face.ledge(.02,.98,top-.066,top-.025,.06,'#b67d73');
    }
    if(i===2){
      const f=frame(p.p);
      for(let j=0;j<9;j++){
        const [x,z]=f.at(f.w*.074*(j-4),0);
        art.box(x,z,f.w*.061,f.d*.48,.034,top+.026,'#526675',f.angle,'metal');
      }
    }
    yield;
  }
  gate(art,q.gate[0],q.gate[1],'school');
  for(const p of [field.at(-field.w*.36,-field.d*.24),field.at(field.w*.34,field.d*.20)])light(art,...p,.66);
  yield* masonryBoundary(art,survey.walls.school,'school');
  yield* trees(art,survey.treeList.dav);
}

function* kalibari(art:SiteArt) {
  const q=survey.kali;
  art.grade(q.courtyard,.036,'#bdb19a');
  const {top,sides}=block(art,q.shrine,'#c99581','#ad7568');
  roofEdge(art,q.shrine.p,top,'#d5b098',.064);
  const g=frame(q.shrine.p);
  const height=top-q.shrine.h,c=art.floor(g.x,g.z);
  for(const face of sides.filter(side=>side.length>=.44)){
    const [x,,z]=face.point(.52,0,.025);
    const angle=Math.atan2(face.nx,face.nz);
    art.arch(x,z,height+.026,.45,.34,angle,'#a36e61',false);
    art.arch(x+face.nx*.012,z+face.nz*.012,height+.050,.37,.306,angle,'#d7ae91',false);
    art.arch(x+face.nx*.021,z+face.nz*.021,height+.056,.26,.238,angle,'#80564c',false);
    art.glow(x,z,c+.25,1.15,1.5);
  }
  for(let tier=0;tier<3;tier++){
    const factor=.80-tier*.13;
    art.box(g.x,g.z,g.w*factor,g.d*factor,.060,top+tier*.057,tier%2?'#caa28c':'#a97067',g.angle);
  }
  block(art,q.annex,'#d1c5ab','#9e846f');
  const cover=frame(q.cover),y=art.floor(cover.x,cover.z)+.94;
  const roofEnds=exterior(q.cover);
  for(const [i,u] of roofEnds.entries()){
    const v=roofEnds[(i+1)%roofEnds.length],low=art.floor(...u);
    art.cylinder(...u,.032,y-low,low,iron,6);
    art.beam([u[0],y,u[1]],[v[0],y,v[1]],.048,'#6a7476');
  }
  art.prism(q.cover,y,.041,'#808985','#7f8e92');
  for(let n=0;n<13;n++){
    const u=cover.w*.73*(n/12-.5);
    const [x,z]=cover.at(u,0);
    art.box(x,z,.023,cover.d*.71,.023,y+.043,'#95a1a2',cover.angle);
  }
  gate(art,q.gate[0],q.gate[1],'kali');
  for(const point of [cover.at(-cover.w*.26,0),cover.at(cover.w*.24,cover.d*.17)]){
    art.box(...point,.13,.07,.025,y-.054,'#e2c094',cover.angle,'lamp');
    art.glow(...point,y-.12,2.1,2.5);
  }
  yield* masonryBoundary(art,survey.walls.kali,'school');
  yield* trees(art,survey.treeList.kalibari);
}

function* moodu(art:SiteArt){
  const q=survey.moodu;
  const f=frame(q.roof),y=art.floor(f.x,f.z)+.59;
  art.grade(q.court,.034,'#bda98c');
  for(const [j,part] of q.shrine.entries()){
    const {top,sides}=block(art,part,['#b2855c','#b88f60','#ad8059'][j],['#a87c63','#b58d60','#a2735c'][j]);
    const face=edgeFacing(sides,0,-1),[x,,z]=face.point(.5,0,.028),angle=Math.atan2(face.nx,face.nz);
    art.arch(x,z,top-part.h+.027,.15,.23,angle,'#69524b',true);
    art.glow(x,z,top-.13,1.35,2.3);
    const {at:[u,v]}=part;
    art.box(u,v,.19,.22,.048,top,'#cbad81');
    art.cylinder(u,v,.041,.105,top+.04,'#b9a369',8,.012);
  }
  for(const u of exterior(q.roof)){
    const floor=art.floor(...u);
    art.cylinder(...u,.028,y-floor,floor,iron,6);
  }
  art.prism(q.roof,y,.043,'#70888f','#7b939d');
  const gateLine=along(q.front[0],q.front[1]);
  const from=gateLine.at(.26),to=gateLine.at(.70);
  gate(art,from,to,'moodu');
  for(const [i,t] of [.31,.48,.65].entries()){
    const p=gateLine.at(t),g=art.floor(...p);
    const colors=['#ae766a','#708779','#c2975b'];
    art.box(...p,.23,.13,.073,g+.71,colors[i],gateLine.angle);
    art.dome(...p,.098,.17,g+.75,colors[(i+1)%3]);
    art.cylinder(...p,.024,.068,g+.891,'#b8a173',8,.012);
  }
  yield* masonryBoundary(art,survey.walls.moodu,'grounds');
  yield* trees(art,survey.treeList.moodu);
}

function* bridge(art:SiteArt){
  const {span,tails,drives}=survey.overpass,line=along(...span);
  const deck=Math.max(...drives.map(p=>art.floor(...p)),...span.map(p=>art.floor(...p)))+.77;
  const [x,z]=line.at(.5),width=.47;
  art.box(x,z,line.length+.14,width,.108,deck-.09,iron,line.angle);
  art.box(x,z,line.length+.19,width+.071,.088,deck+.46,'#e4e1d3',line.angle);
  for(const side of [-1,1]){
    const p=line.at(.5,side*width*.47);
    art.box(...p,line.length,.025,.295,deck+.125,'#d5d5ca',line.angle);
    art.box(...p,line.length,.051,.065,deck+.027,'#626e73',line.angle);
    const at=(t:number,h:number):Point3=>{const [x,z]=line.at(t,side*width*.40);return [x,h,z];};
    for(let j=0;j<10;j++){
      art.beam(at(j/10,deck-.14),at((j+1)/10,deck-.045),.022,'#6e7879');
      art.beam(at(j/10,deck-.045),at((j+1)/10,deck-.14),.022,'#6e7879');
    }
  }
  for(const [a,b] of tails){
    const stair=along(a,b),base=art.floor(...b),rise=deck-base;
    art.box(...a,.38,.36,deck-art.floor(...a),art.floor(...a),'#a3a8a5',stair.angle);
    art.box(...a,.41,.41,.067,deck+.453,'#d7d9ce',stair.angle);
    const count=18;
    for(let n=0;n<count;n++){
      const t=(n+.5)/count;
      art.box(...stair.at(t),stair.length/count+.004,.30,.058,deck-rise*t-.018,cement,stair.angle);
    }
    for(const side of [-1,1]){
      const a=stair.at(0,side*.165),b=stair.at(1,side*.165);
      art.beam([a[0],deck+.265,a[1]],[b[0],base+.25,b[1]],.036,'#6f7979');
      for(const t of [.24,.48,.72,.94]){
        const point=stair.at(t,side*.165);
        art.box(...point,.023,.023,.28,deck-rise*t-.012,iron,stair.angle);
      }
    }
    art.box(...a,.24,.19,.025,deck+.406,'#e2c390',stair.angle,'lamp');
    art.glow(...a,deck+.39,1.55,2.1);
    yield;
  }
  for(const t of [.20,.50,.80]){
    const [x,z]=line.at(t);
    art.box(x,z,.20,.13,.024,deck+.407,'#e7c79b',line.angle,'lamp');
    art.glow(x,z,deck-.13,1.85,2.45);
  }
}

function* bank(art:SiteArt,paths:Ring[],color:string){
  for(const path of paths){
    art.path(path,.41,.062,'#9d9079');
    art.path(path,.30,.068,color);
    for(let i=8;i<path.length;i+=31)light(art,...path[i],.47);
    yield;
  }
}

function* lakePark(art:SiteArt){
  const q=survey.park;
  art.grade(q.island,.032,'#86976b');
  art.grade(q.lawn,.068,'#819263');
  art.grade(q.terrace,.072,'#beaf95');
  yield* paintPromenade(art,q.path);
  for(const path of q.path)for(let i=8;i<path.length;i+=31)light(art,...path[i],.47);
  const [x,z]=q.spiral;
  for(const size of [.45,.79,1.14]){const ring=oval(x,z,size,size,28);art.path([...ring,ring[0]],.018,.075,'#d8caae');}
  const [u,v]=q.playspot,base=art.floor(u,v);
  art.cylinder(u,v,.299,.047,base+.05,'#a7835d',12);
  for(let i=0;i<4;i++){
    const t=i*Math.PI/2,s=Math.PI/2;
    art.surface([[u,base+.102,v],[u+.27*Math.cos(t+s),base+.102,v+.27*Math.sin(t+s)],
      [u+.27*Math.cos(t+s*.5),base+.103,v+.27*Math.sin(t+s*.5)],
      [u+.27*Math.cos(t),base+.102,v+.27*Math.sin(t)]],['#b86a58','#c5a252','#6d8b80','#6d926d'][i]);
    art.cylinder(u+.22*Math.cos(t),v+.22*Math.sin(t),.013,.12,base+.073,iron,5);
  }
  for(const wall of q.wall){
    for(let i=1;i<wall.length;i++){
      const [x,z]=wall[i-1],[a,b]=wall[i],y=art.floor(x,z),g=art.floor(a,b);
      const palette=['#a5aca0','#aeb7a6','#879f9a','#b5baac'];
      art.beam([x,y+.098,z],[a,g+.098,b],.18,palette[i%palette.length],.118);
      for(const h of [.205,.34])art.beam([x,y+h,z],[a,g+h,b],.020,'#7f999c');
      if(i%3===1)art.box(x,z,.037,.036,.185,y+.18,'#7e9fa9');
    }
    yield;
  }
  const shrine=block(art,q.temple,'#b1ad9f','#bcbcaf');
  const f=frame(q.temple.p);
  const templeFace=edgeFacing(shrine.sides,.85,.5);
  for(let i=0;i<6;i++){
    const [x,,z]=templeFace.point(.12+i*.148,0,.031),y=art.floor(x,z);
    art.box(x,z,.065,.065,shrine.top-y,y,'#cbc3ad');
  }
  const [a,b]=f.at(-f.w*.23,0);
  for(let n=0;n<5;n++){
    const width=.47-n*.07;
    art.box(a,b,width,width*.95,.095,shrine.top+n*.081,n%2?'#b5af9b':'#cec6b0',f.angle);
    art.box(a,b,width+.053,width, .027,shrine.top+n*.081+.068,'#d0c7b3',f.angle);
  }
  art.glow(f.x,f.z,shrine.top-.04,1.45,2.55);
}

function* easternLake(art:SiteArt,key:'lake'|'banda'){
  const paths=key==='lake'?survey.edgeRk:survey.pathsBanda;
  yield* bank(art,paths,key==='lake'?'#ae9d7e':'#a89f87');
  // Keep RK Puram's water clear at close zoom. Its old reed and silt slabs
  // sat almost coplanar with the lake, breaking up the rendered surface.
  const patches=key==='banda'?survey.reedPatches.filter(({p})=>p[0][1]>=-725):[];
  for(const [i,{k,p}] of patches.entries()){
    art.grade(p,.093,k==='neredmet_reed'?'#728560':'#9c9076');
    if(i%2===0)yield;
  }
  yield* trees(art,survey.treeList[key]);
}

export const neredmetBuilders:Record<NeredmetKey,(art:SiteArt)=>Generator<void>>={
  ...safilgudaFrontageBuilders,
  'neredmet:safilguda-canopy':safilgudaCanopy,'neredmet:safilguda-banks':safilgudaBanks,'neredmet:safilguda-walk':safilgudaWalkDetail,
  'neredmet:safilguda-retail':safilgudaRetailDetail,
  'neredmet:park':lakePark,'neredmet:kalibari':kalibari,'neredmet:dav':school,
  'neredmet:bridge':bridge,'neredmet:moodu':moodu,
  'neredmet:lake':art=>easternLake(art,'lake'),'neredmet:banda':art=>easternLake(art,'banda'),
  'neredmet:west':art=>street(art,'west'),'neredmet:village':art=>street(art,'village'),'neredmet:north':art=>street(art,'north'),
};

