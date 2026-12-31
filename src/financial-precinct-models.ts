import { officeGardens } from './financial-arrivals';
import { knowledgeMark, knowledgeParking } from './knowledge-capital';
import * as T from 'three';
import type { CitySite } from './city-site-places';
import type { FinancialPrecinctKey } from './financial-precinct-places';
import type { MapPoint } from './transit-data';
import { type Ring, type SiteArt } from './site-model-kit';
import { yard } from './heritage-district-kit';
import { buildFrontage } from './landmark-boundaries';
import { block, curtain, lettering, nightEntry } from './streetscape-model-kit';
import { facadeMark, poleLight, roofEdge } from './hitec-facade';
import { space, terrace, type Space } from './precinct-grounds';
import { createPedestrians } from './site-pedestrians';
import { createCarGeometry } from './road-vehicle-art';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import plan from './financial-precinct-plan.json';

type Site = keyof typeof plan;
type Building = { p:Ring; walk?:Ring; levels:number; title:string; front:MapPoint; core:[number,number,number] };
type Grounds = {
  boundary:Ring; walls:Ring[]; blocks:Building[]; lanes:{p:Ring;width:number}[];
  features:Space[]; trees:[number,number,number][];
};
// Footprints and approach axes in map coordinates. Heights and individual plantings are estimates.
const survey=plan as unknown as Record<Site,Grounds>;
const paint={
  hyatt:['#c3a684','#835441','#435a51','#b69a73'],
  sheraton:['#ac644b','#f0e0c8','#394c54','#a5b4ad'],
  capgemini:['#d3cdbd','#f2eee2','#396371','#71969b'],
  orange:['#ecdac0','#c07d51','#536362','#92a3a1'],
  technova:['#607980','#c1cdca','#335365','#608a97'],
  hitachi:['#e2dcd1','#e6e7db','#335661','#507982'],
  honeywell:['#d7d2c4','#b2ab94','#485e65','#5c8087'],
  virtusa:['#b8aca1','#ede5cf','#3e6065','#7b9891'],
  sattva:['#63858a','#c7c6b9','#436772','#779797'],
};

function* building(art:SiteArt,key:keyof typeof paint,part:Building){
  const [wall,trim,shade,reflection]=paint[key];
  const {p,levels,title,front,core:[x,z,r]}=part;
  const rooms=key==='hyatt'||key==='sheraton'||key==='orange';
  const h=.22+levels*(key==='orange'?.322:key==='hyatt'?.353:.402);
  const outer=block(art,{p,h},wall,rooms?'#b9ad99':'#b0b4ac',front);
  const {grade,top,faces,axis}=outer;
  const door=part.walk?.[0];
  const face=door?faces.find(f=>{
    const [a,,b]=f.point(.5,0);
    return Math.hypot(a-door[0],b-door[1])<.003;
  })??outer.front:outer.front;
  roofEdge(art,p,top+.047,trim,.071);
  const podium=key==='sattva'?5:1;
  const offices=key==='sattva'?2.058:.495;
  if(levels>podium){
    yield* curtain(outer,levels-podium,{band:rooms?'punched':key==='honeywell'?'ribbon':'curtain',
      colors:[shade,reflection,shade],frame:rooms?wall:trim,pitch:key==='orange'?.34:.46},offices,.137);
  }
  for(const f of faces){
    if(f.length<.39)continue;
    if(key==='sattva')knowledgeParking(f,grade,grade+offices,title==='SAR 1',f===face);
    else f.panel(.042,.958,grade+.096,grade+.415,shade,'glass',.016);
    if(key==='orange'||key==='hyatt'){
      const count=Math.floor(f.length/.54);
      for(let i=1;i<count;i++)f.ledge(i/count-.016,i/count+.016,grade+.074,grade+.465,.075,trim);
      for(let i=1;i<levels;i++){
        const y=grade+.486+(i-1)*(h-.632)/(levels-1);
        f.ledge(.015,.985,y-.033,y+.021,.094,key==='orange'?'#f4e6d2':trim);
        if(key==='orange'&&f.length>1.2)f.panel(.07,.93,y+.025,y+.092,'#7c8c8b','glass',.089);
      }
    }else if(f.length>1.55){
      const count=Math.ceil(f.length/(key==='sheraton'?.76:1.26));
      for(let i=1;i<count;i++){
        const t=i/count,half=(key==='sheraton'?.064:.031)/f.length;
        f.ledge(t-half,t+half,grade+offices-.065,top+.051,key==='sheraton'?.125:.073,trim);
      }
      if(key==='sattva'||key==='technova')for(let i=key==='sattva'?6:3;i<levels;i+=3)
        f.ledge(0,1,grade+i*.402,grade+i*.402+.045,.092,trim);
    }
  }
  if(key==='hyatt'&&levels>=2){
    for(const f of faces){
      if(f.length<1.9)continue;
      // Terracotta eaves, inset timber screens and shaded ground-floor verandas.
      f.ledge(.003,.997,top-.095,top-.046,.126,'#874f38');
      const bays=Math.ceil(f.length/.67);
      for(let i=1;i<bays;i++){
        const t=i/bays;
        f.ledge(t-.021/bays,t+.021/bays,grade+.48,top-.095,.082,'#9a6445');
      }
    }
  }
  if(part.walk){
    art.path(part.walk,.395,.059,'#c9b99d');
    const entry=nightEntry(art,face,trim,title==='HYATT'?.56:.39,.53,shade);
    if(title==='HYATT'){
      // A shallow timber pergola above the recessed arrival doors.
      for(let i=-6;i<=6;i++){
        const t=.5+i*.038;
        art.beam(face.point(t,entry+.495,.09),face.point(t,entry+.495,.59),.031,'#734636');
      }
    }
    if(title==='MRS MAGE'){
      face.ledge(.205,.795,entry+.39,entry+.581,.408,'#735444');
      lettering(face,'MRS. MAGE',entry+.485,'#fff1cc',Math.min(.031,face.length*.013),.5,.42);
    }else if(title==='CAPGEMINI'){
      // Keep the illuminated wordmark in front of the vertical sunshades.
      face.panel(.08,.92,top-.753,top-.119,'#f3f2ea','floodlit',.129);
      facadeMark(face,title,.5,top-.434,face.length*.78,.523,.142,'#00699a');
      face.ledge(.08,.92,top-.798,top-.76,.145,'#377f9c');
      for(const t of [.16,.84]){
        const [a,,b]=face.point(t,0,.36);
        art.glow(a,b,entry+.38,1.86,2.65);
      }
    }else if(key==='sattva'){
      knowledgeMark(face,title,top);
    }else if(title==='VIRTUSA'||title==='HONEYWELL'||title==='HITACHI'||title==='TECHNOVA'){
      const span=Math.min(face.length*.73,title==='HITACHI'?2.05:2.89);
      const half=span/face.length*.5;
      const ink=title==='VIRTUSA'||title==='TECHNOVA'?'#25527a':'#bd3b2c';
      face.ledge(.5-half,.5+half,top-.542,top-.065,.147,'#f5f4ed');
      facadeMark(face,title,.5,top-.303,span*.91,.374,.157,ink);
      face.panel(.5-half,.5+half,top-.542,top-.506,ink,'metal',.152);
    }else if(title){
      const y=key==='hyatt'?entry+.483:top-.255;
      face.panel(.244,.756,y-.15,y+.154,shade,'metal',.147);
      lettering(face,title,y,'#fff1cc',
        Math.min(.048,face.length*.46/(4*title.length)),.5,.155);
      const [u,,v]=face.point(.5,0,.5);
      art.glow(u,v,entry+.27,1.62,.84);
    }
  }
  if(key==='sheraton'&&!title){
    terrace(art,x,z,3.25,1.89,.535,top+.04);
    return;
  }
  const q=yard(art,x,z,-axis.angle);
  const size=Math.min(1.8,r*1.37);
  if(key==='capgemini'&&r>1.41){
    // Narrow PV rows stop inside the surveyed rooftop service radius.
    const rows=Math.floor(r/.4);
    for(let i=0;i<rows;i++){
      const v=(i-(rows-1)/2)*.352;
      for(const side of [-1,1])q.box(side*r*.366,v,r*.66,.269,.052,top+.058,'#324956','glass');
    }
    for(const side of [-1,1]){
      const v=r*.66*side;
      q.box(0,v,r*.79,.29,.132,top+.01,trim);
      for(let i=-1;i<=1;i++)art.cylinder(...q.at(i*r*.24,v),.116,.036,top+.143,'#465758',9);
    }
  }else if(title==='SHERATON'){
    // The terracotta piers break at a light-coloured projecting roof cornice.
    face.ledge(0,1,top-.094,top+.035,.154,'#ebe3d7');
    face.ledge(.036,.127,grade+.49,top+.109,.183,'#c9b8a1');
    for(let i=0;i<levels-1;i++)
      face.panel(.055,.109,grade+.5+i*.4,grade+.818+i*.4,'#49626a','glass',.19);
    q.box(0,0,1.48,1.33,.32,top,'#b1a79b');
    for(let i=-1;i<=1;i++)q.box(i*.37,0,.305,1,.058,top+.32,'#696c6c');
  }else if(title==='HYATT'){
    q.box(0,0,size,size*.68,.092,top,'#687c7e','glass');
    for(let i=-4;i<=4;i++)q.box(i*size/9,0,.022,size*.69,.032,top+.092,trim);
  }else if(r>.32){
    q.box(0,0,size*.61,size*.69,.147,top,'#878982');
    for(let i=-1;i<=1;i++)q.box(i*size*.18,0,size*.143,size*.54,.048,top+.149,'#656c69');
    if(!rooms)for(const s of [-1,1])for(let i=-1;i<=1;i++)
      q.box(s*size*.445,i*size*.296,size*.235,size*.274,.056,top,'#314e5e','glass');
  }
  yield;
}

// The two halves of the drop-off loop share a single driveway at the east gate.
function valet(art:SiteArt,loop:Ring){
  art.addMachine((model,coverage)=>{
    const car=new T.Group();
    const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.68});
    applySiteCoverage(material,coverage,true);
    for(const geometry of Object.values(createCarGeometry(1,true)))car.add(new T.Mesh(geometry,material));
    model.add(car);
    const curve=new T.CatmullRomCurve3(loop.map(([x,z])=>new T.Vector3(x,0,z)),true);
    const position=new T.Vector3(),tangent=new T.Vector3();
    return seconds=>{
      const t=seconds%36;
      // The first point is the portico. Wait there for the next passenger.
      const progress=Math.max(0,t-8)/28;
      curve.getPointAt(progress,position);
      curve.getTangentAt(progress,tangent);
      car.rotation.y=Math.atan2(tangent.x,tangent.z);
      car.position.set(position.x,art.floor(position.x,position.z)+.068,position.z).sub(model.position);
    };
  });
}

export function financialActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  if(site.key!=='financial-precinct:hyatt')return;
  return createPedestrians(art,site.center,coverage,survey.hyatt.lanes.filter(lane=>lane.width<.3&&lane.p.length>3)
    .map(({p})=>({path:p,count:4,offset:.065,speed:.112})));
}

export function* precinct(art:SiteArt,key:Site){
  const {boundary,lanes,features,trees,walls,blocks}=survey[key];
  const hotel=key==='hyatt'||key==='sheraton';
  art.grade(boundary,.027,hotel?'#829563':'#929f79');
  yield* buildFrontage(art,walls,{masonry:hotel?'#ac9070':'#adae9e',cap:'#d5ceba',iron:'#4a5652',
    base:hotel?.19:.149,rail:.081,pitch:1.26,picketSpacing:.21});
  for(const wall of walls)for(const [x,z] of [wall[0],wall[wall.length-1]]){
    const y=art.floor(x,z);
    art.box(x,z,.158,.158,.32,y,'#897968');
    art.box(x,z,.172,.172,.028,y+.32,'#ffe4aa',0,'lamp');
    art.glow(x,z,y+.35,1.3,1.7);
  }
  for(const [i,{p,width}] of lanes.entries()){
    const walk=width<.35;
    art.path(p,width+.104,.036,'#c6bfae');
    art.path(p,width,.046+i*.0007,walk?'#d9c9ab':hotel?'#a19481':'#777d7a');
  }
  for(const feature of features){
    space(art,feature);
    yield;
  }
  yield* officeGardens(art,key,walls);
  if(key!=='wave')for(const part of blocks)yield* building(art,key,part);
  for(const [i,[x,z,h]] of trees.entries()){
    art.tree(x,z,h,['#54764c','#476c4e','#759152','#567b58','#8d9b59'][i%5],i%(hotel?6:15)===0);
    if(i%16===0){
      poleLight(art,x+.18,z,.46);
      yield;
    }
  }
  if(key==='hyatt'){
    // Light the footpaths between the guest wings and edge them with low planting.
    for(const {p,width} of lanes){
      if(width>=.3||p.length<4)continue;
      for(let j=1;j<p.length;j++){
        const [x,z]=p[j-1],[a,b]=p[j];
        const len=Math.hypot(a-x,b-z);
        if(len<.85)continue;
        const edge=yard(art,(x+a)/2,(z+b)/2,Math.atan2(b-z,a-x));
        const v=j%2?.214:-.214;
        const n=Math.ceil(len/.24);
        for(let k=1;k<n-1;k++){
          const u=(k/n-.5)*len;
          art.rock(...edge.at(u,v),.109,.089,edge.grade(u,v)+.081,k%4?'#60834e':'#9a8548',k);
        }
        if(j%2===0)poleLight(art,...edge.at(0,-v),.32);
      }
    }
    const drive=lanes[0].p;
    valet(art,[...drive.slice(5,-1),...drive.slice(2,5)]);
  }
}

export const financialBuilders=Object.fromEntries(
  (Object.keys(survey) as Site[]).filter(key=>key!=='wave')
    .map(key=>['financial-precinct:'+key,(art:SiteArt)=>precinct(art,key)]),
) as Record<FinancialPrecinctKey,(art:SiteArt)=>Generator>;
