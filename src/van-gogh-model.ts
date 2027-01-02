import * as T from 'three';
import type { Yard } from './heritage-district-kit';
import { walls, word } from './hitec-facade';
import { hallThreeCourt } from './hitex-model';
import type { Point3, SiteArt } from './site-model-kit';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { MapPoint } from './transit-data';
import exhibitionAtlas from './van-gogh-exhibition.webp';

const ink='#28364c', deep='#1a2842', indigo='#314c77', brass='#c2a36b';
const exhibit={left:-4.50,right:4.30,back:1.04,front:4.14};
const atlasSize=1024;
const paintings={
  night:[8,8,600,474], wheat:[8,510,600,281],
  sunflowers:[626,8,372,472], portrait:[626,510,372,485],
} as const;
type Painting=keyof typeof paintings;
type Artwork={work:Painting;quad:[Point3,Point3,Point3,Point3];tint?:string};

function layout(art:SiteArt) {
  const q=hallThreeCourt(art);
  const grade=(u:number,v:number)=>q.grade(u,v);
  const projection=grade(projectionCenter,screenBack)+.12;
  const gallery=grade(3.03,1.24)+.115;
  return {q,grade,projection,gallery};
}

function panel(q:Yard,u:number,v:number,y:number,w:number,h:number):Artwork['quad'] {
  return [q.point(u-w/2,v,y),q.point(u+w/2,v,y),q.point(u+w/2,v,y+h),q.point(u-w/2,v,y+h)];
}

function signage(art:SiteArt,q:Yard,u:number,v:number,w:number,h:number,y:number,title:string,cell:number) {
  q.box(u,v,w,.070,h,y,deep);
  const face=walls(art,q.rectangle(u,v,w,.070))[2];
  face.ledge(.025,.975,y+h-.016,y+h-.005,.013,brass);
  word(face,title,.5,y+h/2,cell,'#fcdda1',false,.025,'lamp');
}

function entrance(art:SiteArt,q:Yard) {
  const u=.35,v=2.89,queueStart=3.25,queueEnd=3.58,queueMiddle=(queueStart+queueEnd)/2;
  const y=q.grade(u,v)+.07;
  art.grade(q.rectangle(u,3.26,2.23,1.02),.075,'#29456e');
  for(const side of [-1,1]){
    const x=u+side*1.04;
    const footing=q.grade(x,v)+.057,portraitHeight=y+1.102-footing;
    q.box(x,v,.245,.30,portraitHeight+.043,footing,deep);
    q.box(x,v+.159,.171,.022,portraitHeight-.084,footing+.089,indigo);
    q.box(x,v+.16,.031,.025,portraitHeight-.129,footing+.112,brass);
    q.box(x,v,.29,.345,.049,footing,ink);
    q.box(x,v,.285,.34,.039,y+1.102,brass);
    for(const z of [queueStart,queueEnd]){
      const [a,b]=q.at(u+side*.81,z);
      const ground=art.floor(a,b)+.075;
      art.cylinder(a,b,.065,.025,ground,'#536174',8);
      art.cylinder(a,b,.019,.253,ground+.017,'#8b8e87',8);
      art.cylinder(a,b,.032,.028,ground+.261,brass,8);
    }
    const xLine=u+side*.81;
    const rope=(z:number,h:number)=>q.point(xLine,z,q.grade(xLine,z)+h);
    art.beam(rope(queueStart,.349),rope(queueMiddle,.314),.022,'#ad6c4b');
    art.beam(rope(queueMiddle,.314),rope(queueEnd,.349),.022,'#ad6c4b');
    art.glow(...q.at(x,v+.15),y+.85,2.8,4.4);
  }
  q.box(u,v,2.35,.32,.44,y+1.10,deep);
  q.box(u,v,2.43,.38,.032,y+1.535,brass);
  q.box(u,v+.168,2.28,.018,.026,y+1.12,'#537da1');
  const title=walls(art,q.rectangle(u,v,2.35,.32))[2];
  word(title,'THE REAL VAN GOGH',.50,y+1.388,.029,'#fff0c7',false,.017,'lamp');
  word(title,'IMMERSIVE EXPERIENCE',.50,y+1.231,.018,'#e8c48c',false,.017,'lamp');
  for(const z of [3.28,3.52]){
    for(const s of [-1,1])art.path([q.at(u,z+.06),q.at(u+s*.10,z-.035)],.021,.085,'#deb66e');
  }
  const wayfindingY=q.grade(u,1.49)+.161;
  signage(art,q,u,1.49,1.16,.49,wayfindingY,'HITEX 2024',.025);
  for(const dx of [-.49,.49]){
    const base=q.grade(u+dx,1.49)+.057;
    q.box(u+dx,1.49,.047,.109,wayfindingY-base+.034,base,deep);
  }
}

function seat(art:SiteArt,q:Yard,u:number,v:number,y:number,tint:string) {
  const at=q.at(u,v);
  art.ellipsoid(...at,y+.055,.15,.054,.12,'#242c3b',q.angle);
  art.ellipsoid(...q.at(u,v-.029),y+.103,.148,.104,.116,tint,q.angle);
  art.ellipsoid(...q.at(u,v+.027),y+.074,.138,.071,.111,tint,q.angle);
}

function guest(art:SiteArt,q:Yard,u:number,v:number,y:number,coat:string,skin:string,photograph=false,seated=false) {
  // Scale standing poses around their feet, including the phone and its grip.
  // The seated guests use the original seat and armrest dimensions.
  const h=seated?1:.704,w=seated?1:.6;
  const hip=seated?.16:.088,shoulder=seated?.235:.166;
  q.box(u,v,.086*w,.056*w,(shoulder-hip+.018)*h,y+hip*h,coat);
  art.ellipsoid(...q.at(u,v),y+(shoulder+.042)*h,.034*w,.039*h,.032*w,skin,q.angle);
  art.ellipsoid(...q.at(u,v+.008*w),y+(shoulder+.055)*h,.036*w,.029*h,.032*w,'#30293a',q.angle);
  for(const side of [-1,1]){
    const x=u+side*.024*w;
    const knee=q.point(x,v-(seated?.098:.003*w),y+(seated?.123:.056*h));
    art.beam(q.point(x,v,y+hip*h),knee,.036*w,'#3d4356');
    art.beam(knee,q.point(x,v-(seated?.139:.010*w),y+.025*h),.031*w,'#3d4356');
    q.box(x,v-(seated?.158:.028*w),.041*w,.066*w,.018*h,y+.006,'#2e3441');
    const wrist=q.point(u+side*(photograph?.039:.06)*w,v-(photograph?.079:.004)*w,y+(photograph?shoulder+.028:hip+.006)*h);
    art.beam(q.point(u+side*.051*w,v,y+(shoulder-.013)*h),wrist,.024*w,coat);
    art.ellipsoid(wrist[0],wrist[2],wrist[1],.012*w,.016*h,.013*w,skin,q.angle);
  }
  if(photograph)q.box(u,v-.090*w,.061*w,.018*w,.043*h,y+(shoulder+.018)*h,'#45516a','metal');
}

function pot(art:SiteArt,q:Yard,u:number,v:number,y:number) {
  const [x,z]=q.at(u,v);
  art.cylinder(x,z,.105,.13,y,'#87664b',10,.139);
  art.cylinder(x,z,.139,.027,y+.12,'#ab825b',10);
  art.cylinder(x,z,.116,.009,y+.143,'#5c5140',10);
  for(const [dx,dz,h] of [[-.059,0,.31],[.051,-.04,.39],[.035,.045,.27]]){
    const root=q.point(u+dx*.55,v+dz,y+.149),end=q.point(u+dx,v+dz-.022,y+h);
    art.beam(root,end,.014,'#647651');
    art.ellipsoid(...q.at(u+dx+.043,v+dz),y+h-.058,.042,.016,.025,'#708255',q.angle);
    const petal=q.point(u+dx,v+dz-.01,y+h);
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9,[px,py,pz]=q.point(u+dx+Math.cos(a)*.049,v+dz+.009,y+h+Math.sin(a)*.049);
      art.ellipsoid(px,pz,py,.025,.025,.015,i%3?'#e3b657':'#f4cb69',q.angle);
    }
    art.ellipsoid(petal[0],petal[2],petal[1],.039,.039,.018,'#805440',q.angle);
  }
}

const projectionCenter=-2.63,screenBack=1.20,displayHeight=1.56;
const exhibitPanels=[
  {u:2.30,w:.48,h:.63,work:'portrait'},
  {u:3.09,w:.49,h:.63,work:'sunflowers'},
  {u:3.87,w:.58,h:.39,work:'wheat'},
] as const;

function* vanGogh(art:SiteArt) {
  const {q,grade,projection:y,gallery:galleryY}=layout(art),{left,right,back,front}=exhibit;
  const u=(left+right)/2,v=(back+front)/2;
  art.grade(q.rectangle(u,v,right-left,front-back),.052,'#aa9d8a');
  for(const k of [left+.06,right-.06])art.path([q.at(k,back+.06),q.at(k,front-.06)],.027,.064,brass);
  for(const k of [back+.06,front-.06])art.path([q.at(left+.06,k),q.at(right-.06,k)],.027,.063,brass);
  for(let i=0;i<27;i++){
    const x=left+.16+i*.319;
    art.grade(q.rectangle(x,4.16,.265,.07),.047,i%2?'#c8b9a1':'#b2a691');
  }
  entrance(art,q);
  yield;

  const width=3.51;
  art.grade(q.rectangle(projectionCenter,2.54,width,2.68),.082,deep);
  const screenFooting=grade(projectionCenter+width*.5,screenBack)-.024;
  q.box(projectionCenter,screenBack,width,.115,y+displayHeight+.065-screenFooting,screenFooting,deep);
  q.box(projectionCenter,screenBack,width+.08,.145,.054,y+displayHeight+.064,brass);
  art.path([q.at(projectionCenter-width*.49,3.888),q.at(projectionCenter+width*.49,3.888)],.038,.099,indigo);
  for(const s of [-1,1]){
    const x=projectionCenter+s*1.69;
    const sideFooting=grade(x,2.53)+.018;
    const wallHeight=grade(x,1.20)+.88-sideFooting;
    q.box(x,1.86,.109,1.30,wallHeight,sideFooting,ink);
    q.box(x,1.86,.133,1.33,.043,sideFooting+wallHeight,brass);
    q.box(x,2.53,.134,.142,wallHeight+.018,sideFooting,deep);
    q.box(projectionCenter+s*1.26,screenBack+.063,.70,.022,.87,y+.410,'#466082');
    q.box(projectionCenter+s*1.25,screenBack-.08,.26,.16,.082,y+displayHeight-.07,ink,'metal');
    q.box(projectionCenter+s*1.25,screenBack+.051,.108,.034,.035,y+displayHeight-.04,'#c6dbde','lamp');
    const bench=projectionCenter+s*1.09,benchTop=grade(bench-.29,3.48)+.185;
    q.box(bench,3.48,.60,.13,.042,benchTop,'#ad8758');
    for(const dx of [-.21,.21]){
      const foot=grade(bench+dx,3.48)+.081;
      q.box(bench+dx,3.48,.047,.11,benchTop-foot,foot,deep);
    }
    art.glow(...q.at(projectionCenter+s*1.16,1.69),y+.49,2.25,2.3);
  }
  q.box(projectionCenter,screenBack+.061,1.97,.026,1.35,y+.187,indigo);
  for(const [i,[dx,z]] of [[-.98,2.18],[-.49,2.51],[.11,2.30],[.70,2.43],[-.58,2.97],[.39,3.05],[.93,3.09]].entries()){
    seat(art,q,projectionCenter+dx,z,grade(projectionCenter+dx,z)+.102,['#ded3bf','#b38057','#728ba4','#a26c52'][i%4]);
  }
  guest(art,q,projectionCenter-.49,2.51,grade(projectionCenter-.49,2.51)+.102,'#b36e50','#bd8869',false,true);
  guest(art,q,projectionCenter+.39,3.05,grade(projectionCenter+.39,3.05)+.102,'#a3a08c','#a5755f',false,true);
  guest(art,q,projectionCenter+1.31,2.89,grade(projectionCenter+1.31,2.89)+.102,'#bd8c61','#aa775e',true);
  yield;

  const gallery=3.03;
  art.grade(q.rectangle(gallery,2.02,2.45,1.76),.066,'#71655e');
  for(let i=0;i<11;i++){
    const x=1.87+i*.22;
    art.path([q.at(x,1.34),q.at(x,2.86)],.013,.071,i%3?'#8b7964':'#9c866b');
  }
  const galleryFooting=grade(4.27,1.24)-.026;
  q.box(gallery,1.24,2.45,.108,galleryY+1.22-galleryFooting,galleryFooting,ink);
  q.box(gallery,1.24,2.50,.131,.044,galleryY+1.215,brass);
  signage(art,q,gallery,1.319,1.24,.21,galleryY+.970,'THE GALLERY',.023);
  for(const {u:x,w,h} of exhibitPanels){
    q.box(x,1.313,w+.076,.040,h+.052,galleryY+.234,'#94754b');
    q.box(x,1.32,w,.023,h,galleryY+.26,'#666d6c');
    q.box(x,1.329,.26,.028,.067,galleryY+.123,'#d1c2a2');
    q.box(x,1.395,.26,.105,.028,galleryY+.899,'#e7c48a','lamp');
  }
  // A low shop counter reads from either side without putting a roof over the gallery.
  const counter=3.14;
  const counterY=grade(2.83,counter-.20)+.066;
  const counterBase=grade(4.15,counter+.28)+.028;
  q.box(3.50,counter,1.28,.57,counterY+.27-counterBase,counterBase,ink);
  q.box(3.50,counter,1.35,.61,.042,counterY+.27,'#b89662');
  for(let i=0;i<5;i++){
    const x=3.04+i*.18;
    q.box(x,counter-.01,.135,.143,.022,counterY+.316,['#e5bb63','#9e7450','#466586'][i%3]);
    q.box(x,counter-.01,.141,.145,.009,counterY+.339,'#d8c5a4');
  }
  signage(art,q,3.51,counter+.311,.71,.113,counterY+.114,'SHOP',.018);
  pot(art,q,1.95,3.28,grade(1.95,3.28)+.055);
  pot(art,q,4.11,2.66,grade(4.11,2.66)+.069);
  guest(art,q,3.26,2.59,grade(3.26,2.59)+.066,'#476876','#bc886e');
  guest(art,q,2.48,2.39,grade(2.48,2.39)+.066,'#c69b60','#996c56',true);
  guest(art,q,.36,3.51,grade(.36,3.51)+.077,'#8f685c','#a87860');
  guest(art,q,.02,2.52,grade(.02,2.52)+.054,'#77858f','#a97760');
  guest(art,q,.23,2.57,grade(.23,2.57)+.054,'#c6a661','#b88569');
  const heart=grade(.126,2.57)+.389;
  for(const dx of [-.025,.025])art.ellipsoid(...q.at(.126+dx,2.566),heart+.024,.036,.033,.018,'#c55770',q.angle);
  art.surface([q.point(.070,2.580,heart+.024),q.point(.181,2.580,heart+.024),q.point(.126,2.580,heart-.048)],'#c55770','accent-lamp');
  art.glow(...q.at(3.7,2.6),grade(3.7,2.6)+.48,1.9,3.5);
}

export async function createVanGoghProjection(center:MapPoint,art:SiteArt,coverage:SiteCoverage,signal:AbortSignal) {
  const texture=await new T.TextureLoader().loadAsync(exhibitionAtlas).catch(()=>undefined);
  if(!texture||signal.aborted){
    texture?.dispose();
    return;
  }
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  const {q,grade,projection:y,gallery:galleryY}=layout(art);
  const floorPoint=(u:number,v:number)=>q.point(u,v,grade(u,v)+.098);
  const floor:Artwork['quad']=[
    floorPoint(projectionCenter-1.61,3.817),floorPoint(projectionCenter+1.61,3.817),
    floorPoint(projectionCenter+1.61,1.290),floorPoint(projectionCenter-1.61,1.290),
  ];
  const artwork:Artwork[]=[
    {work:'night',quad:panel(q,projectionCenter,screenBack+.077,y+.214,1.91,1.28)},
    {work:'night',quad:floor,tint:'#829dbf'},
    {work:'sunflowers',quad:panel(q,projectionCenter-1.26,screenBack+.077,y+.443,.62,.80),tint:'#f3d89e'},
    {work:'portrait',quad:panel(q,projectionCenter+1.26,screenBack+.077,y+.443,.62,.80),tint:'#c5d6eb'},
    ...exhibitPanels.map(({u,w,h,work})=>({work,quad:panel(q,u,1.334,galleryY+.267,w-.020,h-.020)})),
  ];
  const positions:number[]=[],uvs:number[]=[],colors:number[]=[],indices:number[]=[];
  for(const {work,quad,tint} of artwork){
    const [left,top,width,height]=paintings[work],vertex=positions.length/3;
    const color=new T.Color(tint??'#ffffff');
    for(const [i,[x,h,z]] of quad.entries()){
      positions.push(x-center[0],h,z-center[1]);
      colors.push(color.r,color.g,color.b);
      const u=left+([1,2].includes(i)?width-.5:.5),v=top+(i<2?height-.5:.5);
      uvs.push(u/atlasSize,1-v/atlasSize);
    }
    indices.push(vertex,vertex+1,vertex+2,vertex,vertex+2,vertex+3);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  const material=new T.MeshBasicMaterial({map:texture,vertexColors:true,toneMapped:false});
  applySiteCoverage(material,coverage,true);
  const mesh=new T.Mesh(geometry,material);
  mesh.name='Van Gogh projection and framed paintings';
  return mesh;
}

export const vanGoghBuilders={'venue:vanGogh':vanGogh};
