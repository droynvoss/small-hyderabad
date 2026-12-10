import { pointInPolygon, seededRandom } from './geo.mjs';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word } from './hitec-facade';
import { hitecWorksites, type HitecCampusKey } from './hitec-campus-places';
import { frame, middle, type Ring, type SiteArt } from './site-model-kit';
import { towerCrane } from './tower-crane';
import type { MapPoint } from './transit-data';

type Worksite=(typeof hitecWorksites)[number];
type ArtBuilder=(art:SiteArt)=>Generator<void>;
const concrete='#b9b4a8', hoarding='#a5aaa2', darkerHoarding='#839692', pathStone='#b7b6a7';

export function workHoarding(art:SiteArt,parcel:Ring,gate:number) {
  for(const [i,face] of walls(art,parcel).entries()){
    const sections=Math.ceil(face.length/.57);
    for(let j=0;j<sections;j++){
      const a=j/sections,b=(j+1)/sections;
      if(i===gate&&Math.abs((a+b)/2-.5)<.17)continue;
      const p=face.point(a,0),q=face.point(b,0);
      const y=art.floor(p[0],p[2])+.02,top=art.floor(q[0],q[2])+.02;
      const color=j%4===0?darkerHoarding:hoarding;
      art.surface([[p[0],y,p[2]],[p[0],y+.29,p[2]],[q[0],top+.29,q[2]],[q[0],top,q[2]]],color,'metal');
      art.beam([p[0],y,p[2]],[p[0],y+.31,p[2]],.025,'#7c8d85');
    }
  }
}

export function earthworks(art:SiteArt,ring:Ring,seed:number) {
  const f=frame(ring),random=seededRandom(seed);
  art.grade(ring,.049,'#a4886b');
  const [cx,cz]=middle(ring);
  const inner:Ring=ring.map(([x,z])=>[cx+(x-cx)*.84,cz+(z-cz)*.84]);
  art.grade(inner,.062,'#ae9577');
  for(const face of walls(art,ring)){
    const p=face.point(.02,0,-.07),q=face.point(.98,0,-.07);
    const ey=art.floor(p[0],p[2])+.075,fy=art.floor(q[0],q[2])+.075;
    art.beam([p[0],ey,p[2]],[q[0],fy,q[2]],.088,'#c0aa90');
  }
  for(let u=-f.w*.37;u<f.w*.4;u+=1.07)for(let v=-f.d*.37;v<f.d*.4;v+=1.03){
    const [x,z]=f.at(u,v);
    if(!pointInPolygon(x,z,inner))continue;
    const y=art.floor(x,z)+.062;
    art.box(x,z,.61,.46,.10,y,random()<.38?'#9e8b74':'#b8ab94',f.angle);
    if(random()<.6)art.box(x,z,.21,.20,.16,y+.10,'#a19784',f.angle);
  }
  const [x,z]=f.at(-f.w*.10,f.d*.13),y=art.floor(x,z)+.065;
  art.box(x,z,.63,.31,.12,y,'#665f51',f.angle);
  art.box(x,z,.51,.26,.20,y+.12,'#c6a566',f.angle);
  const [u,v]=f.at(-f.w*.10+.7,f.d*.13);
  art.beam([x,y+.30,z],[u,y+.50,v],.082,'#ba9c64');
  art.box(u,v,.17,.20,.18,y+.32,'#777269',f.angle);
}

function* worksite(art:SiteArt,site:Worksite) {
  const f=frame(site.outline),[cx,cz]=site.center;
  const fitted=site.key==='hitec-campus:building-1';
  const podium=fitted?2:4;
  if(!fitted){
    art.grade(site.parcel,.033,'#a49c88');
    workHoarding(art,site.parcel,site.key==='hitec-campus:building-18'?1:0);
  }else{
    art.grade(site.parcel,.040,'#a9ada0');
  }
  yield;
  if(!site.height){
    earthworks(art,site.outline,84);
    return;
  }

  const base=art.floor(cx,cz)-.10, pitch=site.height/site.floors;
  const faces=walls(art,site.outline);
  for(const [i,face] of faces.entries()){
    const n=Math.max(2,Math.ceil(face.length/1.37));
    for(let j=0;j<n;j++){
      const [x,,z]=face.point((j+.10)/n,0,-.14);
      art.box(x,z,.16,.16,fitted?1.02:site.height-.23,base,concrete,f.angle);
    }
    if(fitted&&i%2===0){
      face.panel(.09,.91,base+.09,base+.78,'#4d737b','glass');
      face.panel(.28,.73,base+.12,base+.61,'#d0bc91','window-light',.021);
    }
  }
  for(let level=0;level<site.floors;level++){
    const y=base+level*pitch;
    art.prism(site.outline,y,pitch*.22,concrete,'#aaa89d');
    for(const [i,face] of faces.entries()){
      if(level<podium)continue;
      const cells=Math.max(2,Math.ceil(face.length/.45));
      for(let j=0;j<cells;j++){
        const a=j/cells,b=(j+1)/cells;
        const recess=i<3&&j>=cells*.35&&j<cells*.63&&
          (fitted?(level>=11&&level<=13):(level>=8+i&&level<=10+i));
        const tone=recess?'#345362':['#4e7890',site.glass,'#6c93a5','#527b8f'][(level*3+j+i*2)%4];
        face.panel(a+.04/cells,b-.045/cells,y+pitch*.19,y+pitch*.96,tone,'glass',recess?-.11:.023);
        if(fitted&&!recess&&level<site.floors-2&&(j+level*3+i)%11<3){
          face.panel(a+.1/cells,b-.09/cells,y+pitch*.25,y+pitch*.83,'#c7b297','window-light',.028);
        }
      }
      face.panel(.01,.99,y+pitch*.86,y+pitch*.95,'#91aeb5','metal',.028);
      if(level===podium||level===site.floors-1)face.ledge(0,1,y-.02,y+.045,.066,'#9da69f');
    }
    if(level%3===0)yield;
  }
  const roof=base+site.height-.06;
  art.prism(site.outline,roof-.09,.13,'#a3a8a3','#a8a99e');
  roofEdge(art,site.outline,roof+.05,'#9ea7a1');
  equipment(art,f,0,-f.d*.15,Math.min(2.1,f.w*.32),1.2,roof,.35);
  if(fitted){
    const entrance=edgeFacing(faces,0,1);
    const [x,,z]=entrance.point(.49,0,.35);
    art.box(x,z,Math.min(3.6,f.w*.68),.62,.075,base+.78,'#bcc6bd',f.angle,'metal');
    word(entrance,'MINDSPACE',.49,base+.81,.037,'#e3e0ce');
  }else{
    towerCrane(art,-903.75,-396.6,site.height+1.3,.43,'#c6a168',5);
  }
  yield;
}


/** Concrete frame, partial curtain wall and temporary steelwork in the November 2026 site photo. */
function* imageTower(art:SiteArt,site:Worksite) {
  const f=frame(site.outline);
  const y=art.floor(f.x,f.z)-.12;
  const w=f.w,d=f.d,pitch=.435;
  const rect=(u0:number,v0:number,u1:number,v1:number):Ring=>[
    f.at(u0*w,v0*d),f.at(u1*w,v0*d),f.at(u1*w,v1*d),f.at(u0*w,v1*d),
  ];
  art.grade(site.parcel,.034,'#a89f8e');
  workHoarding(art,site.parcel,0);
  art.prism(rect(-.457,-.442,.444,.437),y,.78,'#b6b5ac','#a5a39b');
  for(const v of [-.37,-.25,.24,.37]){
    const [x,z]=f.at(-w*.445,d*v);
    art.box(x,z,.13,.13,.73,y+.05,'#9b9b93',f.angle);
  }
  yield;

  const wings=[
    {ring:rect(-.409,-.396,.380,-.116),levels:19,glass:11,side:'wing'},
    {ring:rect(-.404,.113,.385,.398),levels:18,glass:9,side:'wing'},
    {ring:rect(-.125,-.118,.380,.113),levels:20,glass:8,side:'core'},
  ];
  const base=y+.78;
  for(const [wing,{ring,levels,glass,side}] of wings.entries()){
    const faces=walls(art,ring);
    const entry=edgeFacing(faces,-.75,.64);
    for(const face of faces){
      const columns=Math.max(2,Math.round(face.length/.96));
      for(let col=0;col<columns;col++){
        const t=(col+.04)/columns;
        const [x,,z]=face.point(t,0,-.085);
        art.box(x,z,.14,.14,pitch*levels+.01,base,'#b8b8ad',f.angle);
      }
    }
    for(let floor=0;floor<levels;floor++){
      const h=base+floor*pitch;
      art.prism(ring,h,.078,concrete,floor===levels-1?'#a09e92':'#a5a79e');
      for(const [edge,face] of faces.entries()){
        const cells=Math.max(2,Math.ceil(face.length/.38));
        const highGlass=floor<glass+(face===entry?0:-2);
        for(let i=0;i<cells;i++){
          const t=i/cells,b=(i+1)/cells;
          if(highGlass&&floor>=1&&((i+edge+wing)%9!==0||floor<glass-2)){
            const c=['#426b87','#507d96','#577f95','#6b8fa1'][(Math.floor(i/3)+floor+edge)%4];
            face.panel(t+.022/cells,b-.027/cells,h+.085,h+pitch-.019,c,'glass',.013);
          }
        }
        if(!highGlass&&floor===levels-3){
          face.panel(.057,.94,h+.08,h+.23,'#5e9a85','metal',.102);
        }
        if(floor>=levels-4&&face===entry){
          face.ledge(.023,.976,h+.070,h+.11,.198,'#999d92');
          face.panel(.035,.965,h+.218,h+.241,'#a9aba0','metal',.203);
        }
      }
      if(floor%3===2)yield;
    }
    const roof=base+levels*pitch-.35;
    for(const face of faces){
      const count=Math.ceil(face.length/.78);
      for(let i=1;i<count;i++){
        const pt=face.point(i/count,roof,-.11);
        art.beam(pt,[pt[0],roof+.42,pt[2]],.029,'#7f8178');
      }
    }
  }

  // The shallow foreground glazing terminates below the open central scaffold.
  const plinth=rect(-.412,-.105,-.128,.105);
  const glazingTop=base+2.78;
  art.prism(plinth,base,glazingTop-base,'#516f86','#858e89');
  for(const face of walls(art,plinth)){
    const cells=Math.ceil(face.length/.42);
    for(let col=0;col<cells;col++){
      const a=col/cells,b=(col+1)/cells;
      for(let i=0;i<7;i++){
        const level=base+.045+i*.378;
        face.panel(a+.023/cells,b-.023/cells,level,level+.346,col%3===1?'#608da3':'#4c778f','glass',.015);
      }
    }
  }
  yield;
  for(const [u,v] of [[-.27,-.064],[-.27,.064],[-.14,-.064],[-.14,.064]]){
    const [x,z]=f.at(u*w,v*d);
    art.box(x,z,.074,.074,4.88,glazingTop-.08,'#959e94',f.angle,'metal');
  }
  for(let i=0;i<9;i++){
    const h=glazingTop+i*.51;
    const [x,z]=f.at(-.206*w,0);
    art.box(x,z,w*.165,d*.158,.037,h,'#a0a89a',f.angle,'metal');
  }
  const crown=base+18.3*pitch;
  for(const u of [-.38,-.22,-.055,.12,.29,.37]){
    const [x,z]=f.at(u*w,0);
    art.box(x,z,.105,.11,1.02,crown,'#747f7d',f.angle);
    const [a,b]=f.at(u*w,-.335*d),[c,e]=f.at(u*w,.333*d);
    art.beam([a,crown+.73,b],[c,crown+.73,e],.108,'#7e8d87');
    art.beam([a,crown+.17,b],[x,crown+.73,z],.055,'#859089');
    art.beam([x,crown+.73,z],[c,crown+.17,e],.055,'#859089');
  }
  const cranes:[[number,number],number,number,number][]=[
    [[-.456,-.46],site.height+1.18,.46,5.8],
    [[.405,-.445],site.height+2.05,1.63,6.1],
    [[.345,.469],site.height+1.54,-.65,5.6],
  ];
  for(const [[u,v],height,angle,reach] of cranes){
    const [x,z]=f.at(u*w,v*d);
    towerCrane(art,x,z,height,f.angle+angle,'#c29d61',reach);
    yield;
  }
  for(const v of [-.32,-.20,-.07,.09,.24,.35]){
    const [x,z]=f.at(-.453*w,v*d),ground=art.floor(x,z);
    art.box(x,z,.37,.64,.12,ground+.037,'#978876',f.angle);
    art.box(x,z,.29,.55,.05,ground+.146,'#aeb5a4',f.angle);
  }
}

function tread(art:SiteArt,path:Ring,width:number) {
  art.path(path,width+.10,.041,'#d0cbb8');
  art.path(path,width,.053,pathStone);
}

function planter(art:SiteArt,x:number,z:number,w:number,d:number,angle:number,plant='#557655') {
  const y=art.floor(x,z)+.033;
  art.box(x,z,w,d,.065,y,'#c0bca7',angle);
  art.box(x,z,w-.085,d-.085,.03,y+.057,plant,angle);
  if(w>.75)art.tree(x,z,.52,plant);
}

function* skyviewGrounds(art:SiteArt){
  const center:MapPoint=[-950.7,-298.2];
  tread(art,[[-955,-297.7],center,[-947.2,-298.8]],.57);
  tread(art,[[-954.35,-297.8],[-952.8,-299],[-951.95,-299.6]],.33);
  for(const [x,z] of [[-953.8,-297.28],[-950.2,-297.9],[-948.1,-298.13]]){
    planter(art,x,z,.86,.42,.14);
    poleLight(art,x+.24,z-.41,.50);
  }
  const y=art.floor(...center)+.03;
  for(const dx of [-.35,.35])art.box(center[0]+dx,center[1],.044,.045,.35,y,'#9fa9a1',.14);
  art.box(center[0],center[1],.89,.53,.061,y+.35,'#82918d',.14,'metal');
  yield;
}

function* knowledgeGrounds(art:SiteArt) {
  const walks:Ring[]=[
    [[-907.9,-332.4],[-903.3,-328.9],[-898.1,-324.6]],
    [[-897.8,-320.4],[-893.4,-316.9],[-889.8,-313.9]],
    [[-883.6,-312.8],[-880.4,-308.9],[-876.9,-305.9]],
  ];
  for(const walk of walks){
    tread(art,walk,.45);
    const [x,z]=walk[1];
    planter(art,x+.48,z-.68,1.17,.53,-.71);
    poleLight(art,x-.34,z+.39,.55);
    yield;
  }
}

function* commerzoneGrounds(art:SiteArt) {
  const [x,z]=[-893.8,-269.5];
  art.grade([[-893.4,-274.2],[-886.8,-274.5],[-887.2,-270.1],[-894,-262.9],[-897,-265.9]],.036,'#687d58');
  tread(art,[[-889.2,-275],[-890,-273.2],[x,z],[-897,-265.9]],.60);
  tread(art,[[x,z],[-891.4,-267.6],[-889.8,-269.7],[-888.65,-271.6]],.35);
  for(const [u,v] of [[-891.4,-273.9],[-892.1,-269.7],[-894.55,-266.5],[-891.25,-269.6],[-888.4,-272.3]]){
    planter(art,u,v,1.25,.59,.86);
    poleLight(art,u+.32,v-.43,.60);
  }
  yield;
}

export const hitecCampusBuilders:Record<HitecCampusKey,ArtBuilder>={
  'hitec-campus:image':art=>imageTower(art,hitecWorksites[0]),
  'hitec-campus:building-1':art=>worksite(art,hitecWorksites[1]),
  'hitec-campus:building-8':art=>worksite(art,hitecWorksites[2]),
  'hitec-campus:building-18':art=>worksite(art,hitecWorksites[3]),
  'hitec-campus:skyview':skyviewGrounds,
  'hitec-campus:knowledge':knowledgeGrounds,
  'hitec-campus:commerzone':commerzoneGrounds,
};
