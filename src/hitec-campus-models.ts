import { pointInPolygon, seededRandom } from './geo.mjs';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word } from './hitec-facade';
import { hitecWorksites, type HitecCampusKey } from './hitec-campus-places';
import { garden, parking, promenade } from './campus-landscape';
import { bench } from './southeast-art';
import { knowledgeCourtyards } from './knowledge-city-grounds';
import { avanceGrounds, mindspaceGrounds, parkGardens, twitzaPlaza } from './business-park-grounds';
import { raidurgNeighborBuilders } from './raidurg-neighbor-models';
import { parkingLane } from './landmark-parking';
import { frame, middle, type Ring, type SiteArt } from './site-model-kit';
import { deckLight, siteExcavator, towerCrane, workFloodlights } from './tower-crane';
import { scaffold } from './construction-frame';
import { parkedCar } from './saidabad-art';
import { yard } from './heritage-district-kit';
import type { MapPoint } from './transit-data';

type Worksite=(typeof hitecWorksites)[number];
type ArtBuilder=(art:SiteArt)=>Generator<void>;
const concrete='#b9b4a8', hoarding='#97aead', darkerHoarding='#557779', pathStone='#b7b6a7';

export function workHoarding(art:SiteArt,parcel:Ring,gate:number) {
  for(const [i,face] of walls(art,parcel).entries()){
    const sections=Math.ceil(face.length/.57);
    const gap=i===gate?Math.max(1,Math.round(sections*.32)):0;
    const first=Math.floor((sections-gap)/2);
    for(let j=0;j<sections;j++){
      const a=j/sections,b=(j+1)/sections;
      if(j>=first&&j<first+gap)continue;
      const p=face.point(a,0),q=face.point(b,0);
      const y=art.floor(p[0],p[2])+.02,top=art.floor(q[0],q[2])+.02;
      const color=j%4===0?darkerHoarding:hoarding;
      art.surface([[p[0],y,p[2]],[p[0],y+.29,p[2]],[q[0],top+.29,q[2]],[q[0],top,q[2]]],color,'metal');
      art.beam([p[0],y,p[2]],[p[0],y+.31,p[2]],.025,'#586d6a');
      // Each run follows grade, including the reflective strip at wheel height.
      const stripe=(t:number,h:number)=>face.point(a+(b-a)*t,y+(top-y)*t+h,.008);
      art.surface([stripe(0,.074),stripe(0,.109),stripe(1,.109),stripe(1,.074)],j%2?'#f0e4c3':'#da9140');
      if(gap&&(j===first-1||j===first+gap)){
        const [x,h,z]=j<first?[q[0],top,q[2]]:[p[0],y,p[2]];
        art.box(x,z,.053,.053,.375,h,'#d78d38');
        art.box(x,z,.064,.064,.043,h+.375,'#ffe3ac',0,'lamp');
      }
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
  const du=-f.w*.10,dv=f.d*.13;
  const [lampX,lampZ]=f.at(du-.68,dv-.59);
  for(let u=-f.w*.37;u<f.w*.4;u+=1.07)for(let v=-f.d*.37;v<f.d*.4;v+=1.03){
    const [x,z]=f.at(u,v);
    if(Math.hypot(u-du,v-dv)<1.56||![-.31,.31].every(dx=>[-.24,.24].every(dz=>{
      const [a,b]=f.at(u+dx,v+dz);
      return pointInPolygon(a,b,inner);
    })))continue;
    const y=art.floor(x,z)+.062;
    art.box(x,z,.61,.46,.10,y,random()<.38?'#9e8b74':'#b8ab94',f.angle);
    if(random()<.6){
      art.box(x,z,.21,.20,.16,y+.10,'#a19784',f.angle);
      for(const dx of [-.065,.065])art.box(...f.at(u+dx,v),.022,.023,.165,y+.26,'#81583c',f.angle);
    }
  }
  for(const sign of [-1,1]){
    const track=dv+sign*.148;
    art.path([f.at(du-1.01,track),f.at(du+.36,track)],.124,.068,'#92765c');
  }
  siteExcavator(art,...f.at(du,dv),f.angle,.069);
  workFloodlights(art,lampX,lampZ,art.floor(lampX,lampZ)+.062);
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
    deckLight(art,...f.at(-f.w*.19,f.d*.19),roof+.04,f.angle);
    // The two open podium elevations retain exposed slab ends between bays.
    scaffold(faces[0],.09,.36,base+pitch*1.22,pitch,3);
    scaffold(faces[2],.34,.88,base+pitch*1.22,pitch,3);
    art.box(cx,cz,1.42,1.15,pitch*podium,base,'#978f81',f.angle);
    // The east work strip fits the entire footing between glazing and fence.
    // Set the jib from roof level so the lowered hook clears the plant room.
    const x=-895,z=-391.38;
    towerCrane(art,x,z,roof+1.83-art.floor(x,z),2.52,'#c6a168',5,0,true);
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
    {ring:rect(-.409,-.396,.380,-.116),levels:19,glass:11},
    {ring:rect(-.404,.113,.385,.398),levels:18,glass:9},
    {ring:rect(-.125,-.118,.380,.113),levels:20,glass:8},
  ];
  const base=y+.78;
  for(const [wing,{ring,levels,glass}] of wings.entries()){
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
        if(!highGlass&&floor===levels-3&&face!==entry){
          face.panel(.057,.94,h+.08,h+.23,'#5e9a85','metal',.102);
        }
        if(floor===levels-4&&face===entry){
          scaffold(face,.06,.94,h+.078,pitch,3);
        }
      }
      if(floor%3===2)yield;
    }
    const roof=base+levels*pitch-.35;
    const span=frame(ring);
    for(const k of [-.25,.25])deckLight(art,...span.at(span.w*k,0),base+(levels-1)*pitch+.078,span.angle);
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
    [[-.48,-.52],site.height+1.25,-.68,5.8],
    // Keep the combined east reaches shorter than the mast spacing.
    [[.505,-.51],site.height+2.05,-2.25,5.10],
    [[.345,.51],site.height+1.54,2.14,4.74],
  ];
  for(const [[u,v],height,angle,reach] of cranes){
    const [x,z]=f.at(u*w,v*d);
    // All three foundations stand outside the plinth. Set jib elevations
    // relative to the crown, independent of local grade at each footing.
    towerCrane(art,x,z,y+.12+height-art.floor(x,z),f.angle+angle,'#c29d61',reach);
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
  // The landscaped court runs between both east lobbies and the boundary walk.
  const court=yard(art,-946.1,-298,-.14);
  art.grade(court.rectangle(0,0,3.17,31.8),.032,'#b8b6a0');
  promenade(art,[court.at(.21,-15.61),court.at(.21,-1.4),court.at(.21,15.38)]);
  for(const end of [-1,1]){
    for(const v of [3.18,8.13,13.06]){
      garden(art,...court.at(-.45,end*v),1.431,3.65,.65,4);
      garden(art,...court.at(.93,end*v),1.431,3.94,.57,4);
      bench(art,...court.at(-.145,end*(v+.47)),1.431);
      poleLight(art,...court.at(.67,end*(v-.66)),.43);
    }
    for(const v of [1,5.71,10.65,15.48]){
      const row=end*v;
      tread(art,[court.at(-1.28,row),court.at(1.34,row)],.39);
    }
    yield;
  }
  // Alternating stone and shallow reflecting pools frame the central plaza.
  for(const v of [-.38,.38]){
    const pool=court.rectangle(-.91,v,1.27,.46);
    art.grade(pool,.068,'#ddd3ba');
    art.grade(court.rectangle(-.91,v,1.13,.32),.083,'#508287');
    for(const u of [-1.23,-.91,-.59])art.cylinder(...court.at(u,v),.039,.056,court.grade(u,v)+.083,'#d4e4dc',7);
  }
  promenade(art,[[-954.58,-299.89],[-952.74,-298.21],[-951.45,-298.22],[-948.69,-298.66],court.at(.21,0)]);
  for(const [x,z] of [[-954.12,-308.64],[-953.42,-303.83]])
    garden(art,x,z,1.43,3.92,.65,4);
  parking(art,-954.91,-308.52,1.43,10);
  parking(art,-954.31,-303.78,1.43,13,true);
  yield;
  parkingLane(art,[[-956.37,-312.34],[-955.95,-312.39],[-955.62,-308.45],[-954.65,-300.86],[-954.75,-299.88]],.4,1);
  garden(art,-953.48,-293.62,1.435,3.77,.53,4);
  garden(art,-952.49,-286.98,1.435,4.79,.53,5);
  const y=art.floor(...center)+.03;
  for(const dx of [-.35,.35])art.box(center[0]+dx,center[1],.044,.045,.35,y,'#9fa9a1',.14);
  art.box(center[0],center[1],.89,.53,.061,y+.35,'#82918d',.14,'metal');
  yield;
}

function* knowledgeGrounds(art:SiteArt) {
  yield* knowledgeCourtyards(art);
  yield* magmaStreetGrounds(art);
  yield* knowledgeWestGrounds(art);
  yield* knowledgeParkingApproaches(art);
  // Parallel drives to Nova and Octave. Keep turning space clear at each end.
  const corridor=yard(art,-885,-326,-.884);
  // Garden court between the Nova and Opel terraces, with an open crosswalk
  // to the Octave side and a clear service strip along the eastern edge.
  const court:Ring=[[-5.16,-3.06],[-5.16,-9.81],[-4.6,-10.46],[-.82,-10.46],
    [-.82,-7.92],[-1.06,-7.57],[-1.06,-3.06],[-5.16,-3.06]];
  promenade(art,court.map(([u,v])=>corridor.at(u,v)));
  for(const v of [-8.12,-5.31]){
    garden(art,...corridor.at(-4.4,v),corridor.turn+Math.PI/2,2.29,.79,3);
    bench(art,...corridor.at(-3.75,v),corridor.turn+Math.PI/2);
    poleLight(art,...corridor.at(-3.76,v+.88),.42);
  }
  garden(art,...corridor.at(-3.22,-11.45),corridor.turn,4.98,1.11,5);
  garden(art,...corridor.at(-2.92,-3.63),corridor.turn,2.12,.58,3);
  garden(art,...corridor.at(-1.39,-9.21),corridor.turn+Math.PI/2,1.63,.63,2);
  for(const u of [-4.61,-2.32]){
    tread(art,[corridor.at(u,-10.42),corridor.at(u,-9.48)],.26);
  }
  tread(art,[corridor.at(-5.3,-5.92),corridor.at(-6.13,-5.84)],.29);
  tread(art,[corridor.at(-2.88,-5.93),corridor.at(-2.88,-4.03)],.28);
  yield;
  promenade(art,[corridor.at(-8.24,.49),corridor.at(1.32,.49),corridor.at(11.7,.49)]);
  for(const u of [-6.58,-2.54,1.61,5.82,9.79]){
    garden(art,...corridor.at(u,1.09),corridor.turn,3.1,.55,4);
    bench(art,...corridor.at(u,.84),corridor.turn);
    poleLight(art,...corridor.at(u-1.66,1.12),.49);
  }
  garden(art,...corridor.at(5.45,-1.56),corridor.turn,10.12,.78,10);
  parking(art,...corridor.at(2.64,-2.32),corridor.turn,11);
  parking(art,...corridor.at(7.98,-2.32),corridor.turn,12);
  parking(art,...corridor.at(5.28,-.81),corridor.turn,13,true);
  for(const u of [4.64,10.27]){
    for(let i=0;i<5;i++)art.grade(corridor.rectangle(u+i*.103,-.18,.05,.34),.09,'#f0e9d8');
  }
  garden(art,...corridor.at(-12.46,-6.13),.686,6.24,.54,6);
  garden(art,...corridor.at(-13.74,-7.43),.686,8.16,.68,8);
  garden(art,...corridor.at(-6,-1.76),corridor.turn,4.04,.85,4);
  garden(art,...corridor.at(-2.1,-1.76),corridor.turn,2.33,.85,3);
  garden(art,...corridor.at(-11.94,8.22),.686,8.4,.87,8);
  promenade(art,[corridor.at(-11.29,3.29),corridor.at(-11.29,13.38)]);
  for(const u of [-23.19,-19.39,-15.62]){
    garden(art,...corridor.at(u,-1.1),corridor.turn,2.91,.63,3);
  }
  yield;
}

function parkingSign(art:SiteArt,x:number,z:number,turn:number,text='PARKING') {
  const f=yard(art,x,z,turn),y=art.floor(x,z);
  const outline=f.rectangle(0,0,.38,.072);
  f.box(0,0,.10,.092,.12,y,'#949b8b');
  art.prism(outline,y+.12,.28,'#455b59','#718078');
  word(walls(art,outline)[2],text,.5,y+.25,.013,'#e9dfbc',false,.017,'lamp');
}

function shelteredDrive(art:SiteArt,x:number,z:number,turn:number,width:number,length:number) {
  const f=yard(art,x,z,turn),outline=f.rectangle(0,0,width,length);
  const height=Math.max(...outline.map(p=>art.floor(...p)))+.37;
  art.prism(outline,height,.072,'#7d8983','#afb0a2');
  for(const v of [-length*.39,0,length*.39]){
    for(const u of [-width*.41,width*.41]){
      const y=f.grade(u,v);
      f.box(u,v,.062,.075,height-y,y,'#858d81');
    }
    f.box(0,v,width*.83,.049,.024,height-.024,'#c1b597','lamp');
  }
  for(const v of [-length*.28,length*.28])art.glow(...f.at(0,v),height-.045,1.55,2.25);
  art.path([f.at(0,-length*.5),f.at(0,length*.5)],width*.65,.062,'#6d7673');
}

function* knowledgeParkingApproaches(art:SiteArt) {
  // Gate 10 feeds the split private drive and the rear approach to Opel.
  parkingLane(art,[[-902.49,-307.48],[-902.22,-307.82],[-894.85,-316.87],[-898.17,-319.70],[-903.69,-324.43]],.32);
  parkingLane(art,[[-893.75,-316.03],[-899.78,-308.87],[-901.47,-307.14],[-901.70,-306.86]],.32);
  shelteredDrive(art,-894.12,-314.03,.698,.48,2.48);
  parkingSign(art,-903.57,-308.70,.698,'P');
  parkingSign(art,-895.02,-315.91,.698);
  yield;

  // The north gates serve the Nova loop and the Octave–Magma drive separately.
  parkingLane(art,[[-879.21,-337.93],[-880.27,-336.62],[-886.95,-328.22],[-887.46,-328.04],[-890.1,-330.17]],.32);
  parkingLane(art,[[-875.41,-337.98],[-876.70,-336.61],[-885.02,-326.17],[-890.95,-318.85]],.35);
  shelteredDrive(art,-872.89,-328.94,.698,.74,4.42);
  parkingSign(art,-879.32,-336.35,.698,'P');
  parkingSign(art,-876.41,-335.79,.698);
  yield;

  // Gate 6 and the Elixir drop-off split on the west side of Knowledge City Road.
  parkingLane(art,[[-876.01,-311.71],[-876.88,-312.47],[-877.84,-311.33],[-876.94,-310.57]],.32);
  const gate=yard(art,-876.19,-311.38,.698),y=art.floor(-876.19,-311.38);
  const booth=gate.rectangle(0,0,.27,.26);
  art.prism(booth,y,.27,'#9fa59a','#adaf9e');
  for(const face of walls(art,booth))face.panel(.17,.83,y+.073,y+.231,'#587272','glass');
  parkingSign(art,-877.23,-310.80,.698,'P');
  yield;
}

function* magmaStreetGrounds(art:SiteArt) {
  const at=(t:number,inset:number):MapPoint=>[-889.13+27.70*t-.763*inset,-294.26-32.69*t-.646*inset];
  // Orwell, Elixir and Magma share the northwest verge. The two Gate 6 lanes stay open.
  for(const [start,end] of [[.04,.465],[.518,.956]]){
    const side=(t:number)=>at(t,.76);
    const width=(end-start)*42.85,sections=Math.ceil(width/.81),bars=Math.ceil(width/.117);
    art.path([at(start,.495),at(end,.495)],.224,.037,'#b4a99c');
    for(let j=0;j<sections;j++){
      const t=start+(end-start)*j/sections,next=start+(end-start)*(j+1)/sections;
      const point=(k:number,h:number)=>{
        const [x,z]=side(k);
        return [x,art.floor(x,z)+h,z] as const;
      };
      const a=point(t,.09),b=point(next,.09);
      art.beam([...a],[...b],.071,j%3===0?'#6f736d':'#565d58',.15);
      for(const y of [.173,.331])art.beam([...point(t,y)],[...point(next,y)],.018,'#7e8a89');
      art.beam([...point(t,.15)],[...point(t,.353)],.030,'#879290');
      art.path([at(t,.39),at(next,.39)],.034,.052,j%2?'#748a6f':'#dddcd0');
      if(t>=.442&&j%2===0){
        const [x,z]=at((t+next)*.5,1.035);
        art.ellipsoid(x,z,art.floor(x,z)+.127,.29,.11,.24,'#607653',.70);
      }
    }
    for(let i=0;i<bars;i++){
      const [x,z]=side(start+(end-start)*i/bars);
      art.box(x,z,.012,.014,.192,art.floor(x,z)+.154,'#95a09e');
    }
    yield;
  }
  for(const t of [.464,.519]){
    const [x,z]=at(t,.76),y=art.floor(x,z);
    art.box(x,z,.153,.155,.37,y,'#616963',.70);
    art.box(x,z,.171,.174,.032,y+.37,'#b9bdb1',.70);
    art.glow(x,z,y+.34,1.38,1.7);
  }
  // The fence curves around the small corner building and meets the north frontage.
  const returnWall:Ring=[at(.956,.76),[-863.05,-326.37],[-862.91,-326.68],
    [-862.86,-326.92],[-862.97,-327.13],[-863.124,-327.242]];
  for(let i=1;i<returnWall.length;i++)frontageRailing(art,returnWall[i-1],returnWall[i]);
  art.path([[-868.65,-322.552],[-868.925,-322.780],[-869.025,-322.864]],.75,.056,'#b3b8af');
}

function frontageRailing(art:SiteArt,a:MapPoint,b:MapPoint) {
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]),posts=Math.ceil(length/.88);
  const at=(t:number,h:number):[number,number,number]=>{
    const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
    return [x,art.floor(x,z)+h,z];
  };
  for(let i=0;i<posts;i++){
    const t=i/posts,u=(i+1)/posts;
    art.beam(at(t,.069),at(u,.069),.102,i%4?'#646d64':'#747a70',.126);
    for(const y of [.135,.212,.30])art.beam(at(t,y),at(u,y),.018,'#adb6ad');
    art.beam(at(t,.094),at(t,.339),.039,'#818b85');
    for(let j=1;j<6;j++){
      const v=t+(u-t)*j/6;
      art.beam(at(v,.121),at(v,.322),.012,'#8b9590');
    }
  }
}

function* knowledgeWestGrounds(art:SiteArt) {
  // The street wall breaks at the existing driveways and Argus pedestrian stairs.
  const stretches:Ring[]=[
    [[-913.483,-315.417],[-909.372,-312.275]],
    [[-908.944,-311.929],[-908.65,-311.677]],
    [[-907.47,-310.663],[-903.248,-307.039]],
    [[-902.056,-306.05],[-900.256,-304.567]],
    [[-899.832,-304.217],[-890.192,-296.275]],
    [[-875.471,-336.869],[-867.780,-330.872]],
    [[-867.251,-330.460],[-863.124,-327.242]],
    [[-885.916,-344.462],[-878.964,-338.776]],
  ];
  for(const [index,[a,b]] of stretches.entries()){
    frontageRailing(art,a,b);
    if(index<5){
      const inside=(p:MapPoint):MapPoint=>[p[0]+.19,p[1]-.23];
      art.path([inside(a),inside(b)],.250,.038,'#a6a99b');
    }
    yield;
  }

  // Follow the outside of the innovation campus and the Nova–Opel service
  // approach. Each break leaves the corresponding driveway curb-to-curb.
  const returns:Ring[]=[
    [[-921.36,-342.92],[-915.07,-337.76],[-915.14,-336.48]],
    [[-925.08,-337.88],[-924.97,-335.48],[-924.45,-333.87],[-924.21,-333.51]],
    [[-923.32,-332.20],[-922.52,-330.61],[-921.66,-329.68]],
    [[-924.23,-327.31],[-923.04,-326.33]],
    [[-921.84,-325.36],[-921.13,-324.77]],
    [[-918.42,-319.24],[-915.14,-316.40],[-914.40,-315.84]],
    [[-920.32,-320.89],[-920.20,-320.77],[-918.98,-319.72]],
    [[-921.28,-321.80],[-920.89,-321.43]],
    [[-899.28,-333.86],[-899.17,-333.36],[-901.41,-330.65]],
    [[-902.63,-329.15],[-903.39,-328.20]],
  ];
  for(const run of returns){
    for(let i=1;i<run.length;i++)frontageRailing(art,run[i-1],run[i]);
    yield;
  }

  const novaEntry=yard(art,-879.74,-337.16,.698);
  const novaRoof=novaEntry.rectangle(0,0,1.98,.38);
  const novaSoffit=Math.max(...novaRoof.map(p=>art.floor(...p)))+.53;
  art.prism(novaRoof,novaSoffit,.087,'#646f64','#a89572');
  for(const side of [-1,1]){
    const [x,z]=novaEntry.at(side*.86,0),y=art.floor(x,z);
    art.box(x,z,.144,.15,novaSoffit-y,y,'#aaa99c',novaEntry.angle);
    art.box(x,z,.19,.197,.057,y,'#7d8176',novaEntry.angle);
    art.glow(x,z,novaSoffit-.032,1.28,1.9);
  }
  const novaFace=edgeFacing(walls(art,novaRoof),.64,-.77);
  word(novaFace,'NOVARTIS',.5,novaSoffit+.044,.015,'#f0f2f6',false,.012,'lamp');
  novaEntry.box(0,0,1.55,.032,.017,novaSoffit-.01,'#d5c59b','lamp');
  yield;

  // Gate 10's lintel spans the two mapped service lanes. All solid supports are outside them.
  const roof:Ring=[[-903.58,-309.04],[-901.08,-306.90],[-900.56,-307.58],[-903.12,-309.72]];
  const deck=Math.max(...roof.map(p=>art.floor(...p)))+.52;
  art.prism(roof,deck,.118,'#a9ab9f','#b9b9aa');
  for(const [x,z,w] of [[-903.57,-309.08,.18],[-901.84,-307.55,.15],[-900.59,-307.49,.18]]){
    const y=art.floor(x,z);
    art.box(x,z,w,w,deck-y,y,'#b1b4a8',-.71);
    art.box(x,z,w+.041,w+.041,.072,y,'#777f74',-.71);
  }
  for(const point of [[-903.79,-309.32],[-900.52,-307.41]] as Ring){
    const [x,z]=point,y=art.floor(x,z)+.055,booth=yard(art,x,z,.71);
    const outline=booth.rectangle(0,0,.35,.36);
    art.prism(outline,y-.04,.32,'#aeb4a9','#c5c5b5');
    for(const face of walls(art,outline)){
      face.panel(.13,.87,y+.094,y+.233,'#4f6968','glass',.008);
      face.panel(.48,.54,y+.094,y+.233,'#9aa897','metal',.013);
    }
    booth.box(0,0,.383,.384,.041,y+.279,'#c6c8b8');
  }
  const street=walls(art,roof)[0];
  word(street,'SATTVA',.5,deck+.058,.021,'#f8f7e6',false,.019,'lamp');
  street.panel(.87,.982,deck+.018,deck+.099,'#5c765c','solid',.012);
  word(street,'GATE 10',.925,deck+.033,.009,'#e4e6d7',false,.023);
  for(const t of [.22,.67]){
    const [x,,z]=street.point(t,0,-.19);
    art.box(x,z,.17,.075,.022,deck-.025,'#e4d3aa',-.71,'lamp');
    art.glow(x,z,deck-.06,1.75,1.9);
  }
  yield;

  const stairs:Ring=[[-908.02,-311.13],[-907.62,-311.60],[-907.23,-312.05],[-906.88,-312.46]];
  art.path(stairs,.78,.036,'#b4b6a8');
  const [sx,sz]=stairs[1],stair=yard(art,sx,sz,.70),base=art.floor(sx,sz)+.045;
  for(let i=0;i<6;i++)stair.box(0,.195-i*.077,.79,.091,.031,base+i*.017,'#bbbcae');
  for(const side of [-1,1]){
    const [x,z]=stair.at(side*.58,0);
    art.ellipsoid(x,z,art.floor(x,z)+.23,.24,.19,.47,'#627557',.70);
    art.uplight(x,z,2.2,3.2);
  }
}

function* knowledgeParking(art:SiteArt) {
  const lot:Ring=[[-914.98,-335.18],[-911.85,-332.94],[-918.72,-324.52],[-922.2,-327.06]];
  art.grade(lot,.039,'#8c9188');
  // Keep one aisle clear alongside each end of the parking rows.
  parkingLane(art,[[-922.84,-327.71],[-922.46,-327.43],[-922.07,-327.38],[-921.60,-327.01],
    [-920.27,-328.54],[-917.73,-331.52],[-914.98,-334.79]],.39,1);
  parkingLane(art,[[-914.98,-334.79],[-913.13,-333.67],[-912.19,-332.90],[-914.35,-330.24],
    [-917.96,-326.01],[-919.15,-324.64],[-919.15,-324.20],[-918.77,-323.45],[-918.96,-322.92]],.40,1);
  const guard=yard(art,-921.34,-325.48,.698),guardFloor=guard.grade(0,0);
  const booth=guard.rectangle(0,0,.30,.24);
  art.prism(booth,guardFloor,.28,'#a0a79c','#c6c6b5');
  for(const face of walls(art,booth))face.panel(.16,.84,guardFloor+.09,guardFloor+.24,'#5c7671','glass');
  parkingSign(art,-922.53,-326.82,.698);
  parkingSign(art,-918.22,-324.52,.698,'EXIT');
  const lotEdges:Ring[]=[
    [[-922.42,-327.03],[-918.86,-324.39]],
    [[-914.82,-335.32],[-912.01,-333.29]],
  ];
  for(const edge of lotEdges)art.path(edge,.11,.069,'#c3bca7');
  const rows:Ring[]=[
    [[-914.773,-334.547],[-912.30,-332.981]],
    [[-915.813,-333.133],[-913.05,-331.198]],
    [[-916.867,-331.813],[-914.02,-329.862]],
    [[-918.013,-330.48],[-915.213,-328.347]],
    [[-919.027,-329.0],[-916.387,-326.92]],
    [[-920.2,-327.627],[-917.64,-325.79]],
  ];
  const colors=['#c2c3ba','#7f8988','#4f626a','#9b9c91'];
  for(const [index,[from,to]] of rows.entries()){
    const start=(t:number):MapPoint=>[from[0]+(to[0]-from[0])*t,from[1]+(to[1]-from[1])*t];
    const a=start(.115),b=start(.885);
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),nx=-dz/length,nz=dx/length;
    const at=(t:number,n=0):MapPoint=>[a[0]+t*dx+n*nx,a[1]+t*dz+n*nz];
    const stalls=Math.floor(length/.306);
    art.path([a,b],.42,.047,'#b0ad9e');
    art.path([at(.03),at(.97)],.37,.055,'#6c7c63');
    for(const t of [.12,.37,.64,.87]){
      const [x,z]=at(t);
      if(pointInPolygon(x,z,lot))art.tree(x,z,.43,'#62785c');
    }
    for(const side of [-1,1])for(let i=1;i<stalls;i++){
      const a=at(i/stalls,side*.228),b=at(i/stalls,side*.67),c=at((i+.5)/stalls,side*.445);
      if(![a,b,c].every(p=>pointInPolygon(...p,lot)))continue;
      art.path([a,b],.011,.050,'#c9c9b7');
      if((index*5+i*7+side)%5<3&&i<stalls-1)parkedCar(art,...c,Math.atan2(nz,nx)+(side<0?Math.PI:0),colors[(i+index)%colors.length]);
    }
    yield;
  }
  for(const [x,z] of [[-918.68,-326.23],[-917.35,-330.10],[-914.44,-333.54]])poleLight(art,x,z,.50);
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
  'hitec-campus:skyview':function*(art){yield* skyviewGrounds(art); yield* raidurgNeighborBuilders.skyviewEdges(art);},
  'hitec-campus:gardenia':raidurgNeighborBuilders.gardenia,
  'hitec-campus:nagarjuna':raidurgNeighborBuilders.nagarjuna,
  'hitec-campus:equinox':raidurgNeighborBuilders.equinox,
  'hitec-campus:dallas':raidurgNeighborBuilders.dallas,
  'hitec-campus:iocl':raidurgNeighborBuilders.iocl,
  'hitec-campus:tworks-ev':raidurgNeighborBuilders.tWorksEv,
  'hitec-campus:orbit-grounds':raidurgNeighborBuilders.orbitGrounds,
  'hitec-campus:galaxy-grounds':raidurgNeighborBuilders.galaxyGrounds,
  'hitec-campus:mindspace-grounds':mindspaceGrounds,
  'hitec-campus:avance-grounds':avanceGrounds,
  'hitec-campus:twitza-grounds':function*(art){yield* raidurgNeighborBuilders.twitzaGrounds(art);yield* twitzaPlaza(art);},
  'hitec-campus:knowledge-park-grounds':function*(art){yield* raidurgNeighborBuilders.knowledgeParkEdges(art);yield* parkGardens(art);},
  'hitec-campus:knowledge':knowledgeGrounds,
  'hitec-campus:knowledge-parking':knowledgeParking,
  'hitec-campus:commerzone':function*(art){yield* commerzoneGrounds(art); yield* raidurgNeighborBuilders.commerzoneEdges(art);},
};
