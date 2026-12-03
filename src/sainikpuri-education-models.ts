import { courtPaving, gardenTree, shrub, stoneWalk } from './alwal-scenery';
import { indusCourtWalk } from './alwal-walks';
import { pointInPolygon } from './geo.mjs';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { frame, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import { sainikpuriEducationFootprints, type SainikpuriEducationKey } from './sainikpuri-education-places';
import outlines from './sainikpuri-education-data.json';

type Campus = keyof typeof sainikpuriEducationFootprints;
type AcademicBlock = {ring:Ring;height:number};
type Palette = {wall:string;render:string;roof:string;trim:string;shadow:string;awning:string};

const stone='#d8cbb1',plant='#74865e',shade='#526a50',road='#a69a86',fence='#595e5a';
const schoolPaint:Palette={wall:'#d7c6a0',render:'#ded1af',roof:'#c0b39b',trim:'#b3ac9a',shadow:'#545d57',awning:'#a7674e'};
const collegePaint:Palette={wall:'#d5cbb6',render:'#e2d6bc',roof:'#b8ad96',trim:'#c6b99f',shadow:'#53645d',awning:'#8d9a80'};
const indusPaint:Palette={wall:'#ede2cb',render:'#f0e8d8',roof:'#c8c4b4',trim:'#dcd2ba',shadow:'#52636a',awning:'#c5bea9'};
const atomicPaint:Palette={wall:'#d7c0a9',render:'#e1c9aa',roof:'#b3a596',trim:'#bb9d80',shadow:'#4e626a',awning:'#8f9cac'};

function campusBlocks(key:Campus):AcademicBlock[] {
  return (outlines[key] as unknown as Ring[]).map((ring,i)=>({ring,height:sainikpuriEducationFootprints[key][i][1]}));
}

function rectangle(x:number,z:number,w:number,d:number,angle=0):Ring {
  const c=Math.cos(angle),s=Math.sin(angle);
  return [[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]]
    .map(([u,v])=>[x+c*u+s*v,z-s*u+c*v]);
}

function* academicBlock(
  art:SiteArt,{ring,height}:AcademicBlock,p:Palette,floors:number,
  front:[number,number],name='',entryStyle:'grille'|'arcade'|'canopy'='grille',
) {
  const f=frame(ring),y=art.floor(f.x,f.z),top=y+height;
  const base=Math.min(...ring.map(([x,z])=>art.floor(x,z)))-.08;
  art.prism(ring,base,top-base,p.wall,p.roof);
  const faces=walls(art,ring),entrance=edgeFacing(faces,...front),step=height/floors;
  for(const [i,face] of faces.entries()){
    if(face.length<.38)continue;
    const bays=Math.max(1,Math.round(face.length/.44));
    for(let floor=0;floor<floors;floor++){
      const slab=y+floor*step;
      face.panel(.01,.99,slab+.038,slab+step*.18,p.render);
      for(let b=0;b<bays;b++){
        const begin=(b+.15)/bays,end=(b+.83)/bays,lift=slab+step*.34;
        const lit=(i*13+b*17+floor*9)%19<3;
        face.panel(begin,end,lift,slab+step*.83,lit?'#dabb80':p.shadow,lit?'lamp':'glass',.028);
        const divider=(begin+end)*.5;
        face.panel(divider-.009/face.length,divider+.009/face.length,lift,slab+step*.83,p.trim,'metal',.038);
        face.ledge(begin-.02/bays,end+.02/bays,slab+step*.84,slab+step*.93,.067,p.awning);
        face.panel(begin,end,lift+.022,lift+.040,p.trim,'metal',.037);
      }
    }
    face.ledge(.01,.99,top-.06,top+.026,.061,p.render);
    if(i%9===0)yield;
  }
  if(name){
    const e=entrance, u=.48, half=Math.min(.29,.47/e.length), left=u-half,right=u+half;
    const height=Math.min(.37,step*.96);
    e.panel(left,right,y+.04,y+height,p.shadow,'glass',.06);
    if(entryStyle==='arcade'){
      const [x,,z]=e.point(u,y,.085);
      art.arch(x,z,y+.046,(right-left)*e.length,height,Math.atan2(e.nx,e.nz),p.shadow,false,'glass');
    }
    e.ledge(left-.025,right+.025,y+height+.025,y+height+.086,entryStyle==='canopy'?.47:.20,p.trim);
    for(const t of [left,right]){
      const [x,,z]=e.point(t,y,entryStyle==='canopy'?.38:.15);
      const low=art.floor(x,z);
      if(low<y+height)art.box(x,z,.055,.068,y+height-low,low,p.render);
      art.uplight(x+e.nx*.10,z+e.nz*.10,2.4,8);
    }
    e.ledge(left-.030,right+.030,y+.016,y+.05,.21,'#c0b49d');
    const band=y+height+.119;
    word(e,name,u,band,Math.min(.035,e.length/(name.length*4.7)),p.shadow,false,.087);
  }
  roofEdge(art,ring,top+.044,p.trim,.048);
}

function gate(art:SiteArt,x:number,z:number,angle:number,caption:string,color:string,sign:string,width:number,booth=false) {
  const low=art.floor(x,z),c=Math.cos(angle),s=Math.sin(angle),depth=booth?.39:.23;
  const height=booth?.57:.50;
  const at=(u:number,v=0):MapPoint=>[x+c*u+s*v,z-s*u+c*v];
  for(const side of [-1,1]){
    const [px,pz]=at(side*width*.47),g=art.floor(px,pz);
    art.box(px,pz,.15,depth,height,g,color,angle);
    art.box(...at(side*width*.47,.015),.19,depth+.06,.04,g+height-.02,sign,angle);
    poleLight(art,...at(side*(width*.5+.25),.16),.72);
    const a=at(side*width*.43,-.13),b=at(side*width*.20,-.13);
    art.path([a,b],.028,.082,'#bbb6a6');
    for(let i=0;i<5;i++){
      const [fx,fz]=at(side*width*(.22+i*.047),-.14);
      art.box(fx,fz,.021,.018,.25,art.floor(fx,fz)+.03,fence,angle);
    }
    art.beam([a[0],low+.25,a[1]],[b[0],low+.25,b[1]],.018,fence);
  }
  const header=rectangle(x,z,width+ .19,depth,angle);
  art.prism(header,low+height,.14,sign,color);
  const front=edgeFacing(walls(art,header),s,c);
  word(front,caption,.5,low+height+.073,Math.min(.024,width/(caption.length*4.65)),'#f1e6d5',false,.016,'lamp');
  if(booth){
    art.box(...at(0,-.06),.32,.40,.30,low,'#d7d2c4',angle);
    art.box(...at(0,.147),.27,.014,.116,low+.15,'#66808a',angle,'glass');
    art.box(...at(0,-.06),.42,.52,.10,low+.30,'#4a748d',angle);
  }
}

function landscaping(art:SiteArt,blocks:AcademicBlock[],trees:MapPoint[],lights:MapPoint[]) {
  for(const [i,[x,z]] of trees.entries()){
    if(blocks.some(block=>pointInPolygon(x,z,block.ring)))continue;
    art.tree(x,z,.72+(i%5)*.15,i%4===0?shade:plant,i%7===4);
  }
  for(const [x,z] of lights){
    if(!blocks.some(block=>pointInPolygon(x,z,block.ring)))poleLight(art,x,z,.69);
  }
}

function fenceLine(art:SiteArt,path:Ring,iron=false) {
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]),count=Math.ceil(length/.61);
    const place=(p:number,h:number):Point3=>{
      const x=a[0]+(b[0]-a[0])*p,z=a[1]+(b[1]-a[1])*p;
      return [x,art.floor(x,z)+h,z];
    };
    for(let j=0;j<count;j++){
      const a=place(j/count,.15),b=place((j+1)/count,.15),[x,,z]=a;
      art.beam(a,b,.13,stone);
      if(iron)art.beam(place(j/count,.29),place((j+1)/count,.29),.018,fence);
      art.box(x,z,.086,.091,iron?.33:.25,art.floor(x,z),stone);
    }
  }
}

function sportCourt(art:SiteArt,ring:Ring,paint:string,football=false) {
  const f=frame(ring),along=f.w*.91,across=f.d*.85;
  art.grade(ring,.108,paint);
  const perimeter=rectangle(f.x,f.z,along,across,f.angle);
  art.path([...perimeter,perimeter[0]],.028,.120,'#ded5b9');
  art.path([f.at(0,-across/2),f.at(0,across/2)],.023,.121,'#ded5b9');
  if(football){
    const circle=oval(f.x,f.z,across*.15,across*.15,24);
    art.path([...circle,circle[0]],.022,.123,'#ded5b9');
  }
  for(const side of [-1,1]){
    const aim=f.at(along*side/2,0),g=art.floor(...aim)+.108;
    const depth=across*(football?.19:.94);
    for(const edge of [-1,1]){
      const [x,z]=f.at(along*side/2,edge*depth*.5);
      art.cylinder(x,z,.024,football?.23:.12,art.floor(x,z)+.108,'#d9ddd3',7);
    }
    const [x,z]=f.at(along*side/2,-depth*.5),[a,b]=f.at(along*side/2,depth*.5);
    art.beam([x,g+(football?.21:.11),z],[a,g+(football?.21:.11),b],.024,'#d9ddd3');
  }
}

function schoolBus(art:SiteArt,x:number,z:number,angle:number) {
  const y=art.floor(x,z),body='#cfaa5e',c=Math.cos(angle),s=Math.sin(angle);
  const at=(u:number,v:number):MapPoint=>[x+c*u+s*v,z-s*u+c*v];
  art.box(x,z,.81,.22,.26,y+.048,body,angle);
  art.box(x,z,.79,.23,.034,y+.300,'#d6b66a',angle);
  for(const side of [-1,1]){
    art.box(...at(-.018,side*.111),.76,.010,.034,y+.113,'#a17747',angle);
    for(let i=0;i<5;i++)art.box(...at(-.281+i*.138,side*.112),.103,.012,.084,y+.198,'#5d6867',angle,'glass');
    for(const axle of [-1,1])art.box(...at(axle*.247,side*.102),.111,.054,.10,y,'#51534d',angle);
  }
  art.box(...at(.407,0),.012,.177,.083,y+.199,'#667c79',angle,'glass');
}

function* ramakrishna(art:SiteArt) {
  const blocks=campusBlocks('school');
  const grounds:Ring=[[727.38,-958.6],[732.2,-960.47],[737.65,-966.78],[741.2,-965.31],[743.22,-957.28],[740.12,-953.13],[736.50,-950.15],[727.26,-948.81],[725.98,-952.28]];
  art.grade(grounds,.040,'#879373');
  for(const [i,block] of blocks.entries()){
    const title=i===0?'RAMAKRISHNA BHAVAN':i===1?'ADMINISTRATIVE BLOCK':'';
    yield* academicBlock(art,block,schoolPaint,i===0||i===2?3:i<7?2:1,[-.88,-.32],title);
  }
  const admin=blocks[1],face=edgeFacing(walls(art,admin.ring),0,-1);
  const y=art.floor(...frame(admin.ring).at(0,0))+.23;
  for(const [i,color] of ['#dc8c51','#ece5d5','#648b66'].entries()){
    const a=y+(.09-i*.046);
    face.panel(.12,.46,a,a+.046,color,'solid',.043);
  }
  const courtyard:Ring=[[731.18,-957.13],[734.15,-956.13],[734.0,-953.77],[731.65,-954.31]];
  art.grade(courtyard,.068,'#bca994');
  art.path([[733.87,-957.65],[732.88,-955.82],[732.38,-954.86]],.34,.080,'#d6c9b0');
  const [x,z]=[732.89,-955.84],g=art.floor(x,z);
  art.cylinder(x,z,.34,.05,g+.077,'#9a8064',12);
  art.box(x,z,.22,.17,.14,g+.126,'#50544a');
  art.cylinder(x,z,.055,.18,g+.266,'#c3a477',9,.035);
  art.ellipsoid(x,z,g+.466,.043,.044,.043,'#b99567');
  art.cylinder(x,z,.206,.08,g+.62,'#bd9654',12,.055);
  art.uplight(x+.22,z+.19,2.1,9);
  gate(art,741.15,-956.64,1.24,'BHAVANS SCHOOL','#ddd2bd','#587991',1.38,true);
  fenceLine(art,[[740.89,-957.58],[740.05,-959.47],[739.5,-961.0]],true);
  landscaping(art,blocks,[[725.77,-954.0],[727.8,-955.1],[730.3,-956.52],[733.9,-954.27],[733.3,-957.12],
    [738.91,-954.1],[738.8,-959.2],[734.78,-962.84],[735.47,-965.34],[730.65,-950.7]],
    [[731.1,-956.4],[733.81,-953.7],[737.16,-958.37],[728.34,-954.67]]);
}

function* vivekananda(art:SiteArt) {
  const blocks=campusBlocks('college');
  art.grade([[733.74,-945.34],[738.67,-946.10],[744.8,-943.95],[745.06,-935.54],[739.23,-934.97],[731.96,-938.38]],.034,'#97a382');
  for(const [i,block] of blocks.entries()){
    const title=i===0?'IT BLOCK':i===1?'SCIENCE BLOCK':i===2?'MBA BLOCK':'';
    yield* academicBlock(art,block,collegePaint,i===0||i===2?3:i<8?2:1,i===2?[.9,.39]:[.55,-.65],title,i===0?'arcade':'canopy');
  }
  gate(art,743.84,-939.28,1.346,'VIVEKANANDA COLLEGE','#525f57','#546d55',1.05);
  art.path([[740.39,-940.37],[738.71,-941.08],[737.4,-941.22],[736.67,-942.91]],.29,.087,'#cfc0a5');
  art.path([[732.83,-936.42],[732.98,-935.52],[733.56,-933.03]],.25,.080,'#c3b79e');
  sportCourt(art,[[718.11,-936.83],[722.77,-934.15],[730.85,-947.49],[724.41,-949.77]],'#b2a282',true);
  sportCourt(art,[[725.06,-921.9],[731.28,-919.45],[736.35,-928.81],[729.28,-931.32]],'#b19e7d',true);
  sportCourt(art,[[725.94,-937.1],[727.69,-936.19],[729.03,-939.24],[727.26,-940.04]],'#839884');
  for(const [x,z] of [[718.8,-936.3],[724.87,-948.87],[726.5,-922.17],[734.78,-928.45]])poleLight(art,x,z,1.23);
  landscaping(art,blocks,[[740.82,-943.58],[744.42,-942.98],[743.54,-940.53],[738.18,-940.72],[737.13,-940.08],
    [734.6,-943.28],[732.23,-934.25],[728.12,-933.55],[723.66,-933.7],[728.12,-928.7],[736.7,-929.52]],
    [[744.18,-941.79],[740.52,-939.99],[735.98,-943.09],[732.61,-934.65],[733.09,-930.68],[725.45,-934.19]]);
}

function* indus(art:SiteArt) {
  const blocks=campusBlocks('indus'),[wing,entry]=blocks;
  const field:Ring=[[953.85,-1135.12],[955.22,-1134.4],[956.16,-1134.55],[957.36,-1133.9],[959.44,-1133.81],
    [960.46,-1134.26],[962.17,-1134.08],[962.83,-1143.69],[954.8,-1144.3]];
  art.grade([[950.08,-1149.67],[962.86,-1149.41],[962.26,-1129.62],[952.48,-1128.56],[948.81,-1134.17]],.042,'#97a47d');
  art.grade(field,.104,'#8a9b69');
  const pitch:Ring=[[956.2,-1136.03],[961.6,-1135.75],[961.89,-1142.45],[956.52,-1142.74]];
  art.path([...pitch,pitch[0]],.020,.124,'#dcd6b6');
  art.path([[956.38,-1139.4],[961.73,-1139.10]],.020,.124,'#dcd6b6');
  for(let i=0;i<5;i++)art.path([[955.18,-1136.4-i*1.39],[961.92,-1135.97-i*1.39]],.048,.116,'#9baa75');
  art.grade(rectangle(958.79,-1139.95,.42,1.81,-.048),.117,'#bca790');
  art.path([[958.48,-1140.66],[959.03,-1140.63]],.028,.123,'#eee3ca');
  art.path([[958.41,-1139.18],[958.96,-1139.15]],.028,.123,'#eee3ca');
  sportCourt(art,[[955.43,-1144.46],[959.15,-1144.1],[959.5,-1147.8],[955.76,-1148.16]],'#9faca0');
  sportCourt(art,[[952.03,-1145.38],[955,-1145.1],[955.21,-1147.5],[952.23,-1147.78]],'#a99578');
  for(const [i,block] of blocks.entries()){
    if(i===7)continue;
    yield* academicBlock(art,block,indusPaint,i===0||i===2?4:i===1?3:1,[.05,1],i===1?'INDUS UNIVERSAL':'','canopy');
  }
  const f=frame(entry.ring),y=art.floor(f.x,f.z);
  const front=edgeFacing(walls(art,entry.ring),.9,.6);
  const [a,,b]=front.point(.58,y,.12);
  art.prism(oval(a,b,.28,.34,14),y+.06,.67,'#e7dfcf','#d8cbb4');
  for(let i=0;i<2;i++){
    art.prism(oval(a,b,.293,.354,14),y+.23+i*.29,.047,'#cbc1ad','#d8cbb4');
    art.box(a+.27,b,.028,.19,.16,y+.272+i*.29,'#657981',0,'glass');
  }
  const courtyard:Ring=[[956.04,-1131.28],[957.26,-1130.97],[959.39,-1129.56],[957.22,-1129.20],[955.8,-1129.13]];
  art.grade(courtyard,.092,'#c6b89e');
  courtPaving(art,957.31,-1130.06,1.75,.86,-.13,'#c9beaa',.099);
  stoneWalk(art,indusCourtWalk,.23);
  for(const [i,[x,z]] of [[956.52,-1129.45],[957.92,-1129.62],[958.81,-1129.87],[959.78,-1129.56]].entries())
    shrub(art,x,z,.091,301+i,i%2===0);
  gardenTree(art,958.95,-1129.38,.58,312,'flower');
  const [x,z]=[957.22,-1130.32],g=art.floor(x,z);
  art.cylinder(x,z,.51,.09,g+.094,'#d7d6c8',24);
  art.cylinder(x,z,.44,.022,g+.173,'#71a3a9',24);
  for(let i=0;i<3;i++)art.cylinder(x,z,.25-i*.057,.057,g+.201+i*.086,'#d0d9cf',18);
  art.uplight(x+.42,z,2.1,10);
  const ramp:MapPoint[]=[[954.39,-1137.5],[954.24,-1136.55],[954.15,-1135.68],[954.07,-1135.24]];
  for(let i=1;i<ramp.length;i++){
    const [x,z]=ramp[i-1],[a,b]=ramp[i];
    const low=art.floor(x,z)+.10+i*.054,high=art.floor(a,b)+.155+i*.054;
    art.beam([x,low,z],[a,high,b],.075,'#d1c9b7',.19);
    art.beam([x,low+.12,z-.082],[a,high+.12,b-.082],.021,'#879793');
  }
  gate(art,961.19,-1129.97,-.24,'INDUS UNIVERSAL','#e7dfc8','#677b7b',1.0);
  art.grade([[955.12,-1127.29],[961.81,-1128.02],[961.56,-1123.29],[957.23,-1123.35],[955.85,-1124.89]],.039,'#b5a58a');
  for(let i=0;i<6;i++)schoolBus(art,956.89+i*.56,-1124.02+i*.017,1.49);
  poleLight(art,960.8,-1123.83,.76);
  fenceLine(art,[[962.45,-1130.55],[962.68,-1139.0],[963.13,-1148.28]],true);
  fenceLine(art,[[951.18,-1147.76],[950.17,-1139.0],[949.52,-1134.56]],true);
  const west=walls(art,wing.ring);
  const spectator=edgeFacing(west,0,-1);
  const [px,,pz]=spectator.point(.46,y,.48);
  art.box(px,pz,.76,.19,.08,art.floor(px,pz)+.1,'#ae9c7a');
  landscaping(art,blocks,[[949.9,-1132.50],[952.02,-1131.46],[956.09,-1129.61],[958.0,-1129.75],[960.01,-1134.17],
    [962.54,-1132.18],[954.07,-1144],[953.14,-1147.77],[960.01,-1148.89],[953.04,-1138.5]],
    [[957.93,-1129.89],[959.8,-1134.35],[961.85,-1137.96],[960.65,-1142.39],[955.03,-1144.05],[954.24,-1136.81]]);
}

function* atomic(art:SiteArt) {
  const blocks=campusBlocks('atomic');
  const court:Ring=[[1126.15,-678.43],[1130.2,-680.14],[1135.81,-680.57],[1137.19,-676.98],[1136.31,-670.43],
    [1136.87,-668.25],[1131.56,-665.28],[1128.48,-669.68]];
  art.grade(court,.047,'#b39e84');
  for(const [i,block] of blocks.entries()){
    yield* academicBlock(art,block,atomicPaint,i<2?3:i===2?2:1,[-.48,-.87],i===0?'AECS SCHOOL 1':'','canopy');
  }
  gate(art,1127.62,-679.34,-2.47,'AEC SCHOOL 1 HYD','#d2ad88','#53585b',1.08);
  art.path([[1127.9,-679.15],[1128.15,-678.66],[1129.33,-678.61],[1130.12,-678.52],[1131.03,-678.24]],.23,.089,'#d2c1a5');
  art.path([[1135.10,-677.1],[1135.40,-674.76],[1136.18,-673.05],[1136.33,-672.25],[1135.78,-669.8]],.24,.082,'#cfc1ab');
  const [x,z]=[1132.30,-679.15],g=art.floor(x,z);
  art.cylinder(x,z,.108,.058,g+.05,'#b4ab94',11);
  art.cylinder(x,z,.024,.70,g+.108,'#bdc2ba',8);
  for(const [i,color] of ['#de945a','#eeeadb','#66855d'].entries()){
    const b=(.80-i*.05)+g;
    art.surface([[x,b,z],[x+.32,b,z+.09],[x+.32,b-.05,z+.09],[x,b-.05,z]],color);
  }
  fenceLine(art,[[1127.92,-680.05],[1130.8,-681.36],[1135.06,-681.73],[1136.59,-679.28]],true);
  landscaping(art,blocks,[[1127.36,-678.15],[1126.24,-676.77],[1127.43,-674.11],[1130.55,-673.86],
    [1131.43,-670.91],[1133.01,-680.10],[1134.78,-678.47],[1136.38,-675.53],[1135.73,-670.59],[1131.44,-666.27]],
    [[1128.04,-678.77],[1129.79,-675.31],[1131.42,-673.93],[1134.67,-677.55],[1136.05,-672.4],[1134.58,-668.78]]);
}

export const sainikpuriEducationBuilders:Record<SainikpuriEducationKey,(art:SiteArt)=>Generator<void>>={
  'sainikpuri-education:school':ramakrishna,
  'sainikpuri-education:college':vivekananda,
  'sainikpuri-education:indus':indus,
  'sainikpuri-education:atomic':atomic,
};
