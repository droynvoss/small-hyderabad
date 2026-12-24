import { schoolSign } from './school-signs';

import { pointInPolygon } from './geo.mjs';
import { wideSteps, yard } from './heritage-district-kit';
import { poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { boundaryPier } from './landmark-boundary-kit';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import { buildIiitFootball, buildIiitFelicity, buildIiitTarangini } from './iiit-campus-model';
import buildings from './iiit-campus-buildings.json';
import landscape from './iiit-campus-landscape.json';

type Block={p:Ring;holes:Ring[];floors:number};
type PlaceModel={kind:keyof typeof palettes;blocks:Block[];door?:MapPoint};
type GroundPlan={walls:[Ring,boolean][];gate:[MapPoint,MapPoint];roundabout:MapPoint;gateRoads:Ring[];
  walks:[Ring,number][];basins:Ring[];water:Ring[];woodland:Pick<Block,'p'|'holes'>[];facultyGroves:Pick<Block,'p'|'holes'>[];trees:[number,number,number,number][]};
const sites=buildings as unknown as Record<string,PlaceModel>;
const grounds=landscape as unknown as GroundPlan;

const palettes={
  kohli:{wall:'#a1a9a4',trim:'#e1e1d8',roof:'#b4b9b1',glass:'#517786',base:'#aaa69b'},
  brick:{wall:'#d2c7ae',trim:'#ded4b9',roof:'#afb0a2',glass:'#647b7c',base:'#a38268'},
  himalaya:{wall:'#c6c3ae',trim:'#dfd9c7',roof:'#b6b7a9',glass:'#597685',base:'#a89b89'},
  nilgiri:{wall:'#d9cfb3',trim:'#e7dfc7',roof:'#b9b8a8',glass:'#658084',base:'#aaa187'},
  academic:{wall:'#b9c0b9',trim:'#daddd4',roof:'#b5b9ad',glass:'#547a87',base:'#a49e8f'},
  hostel:{wall:'#d0bca0',trim:'#e5dbc6',roof:'#c0bbb0',glass:'#667a74',base:'#a68a75'},
  residence:{wall:'#d6cbbb',trim:'#e6ddcc',roof:'#c0b9aa',glass:'#6d7a78',base:'#b39780'},
  guest:{wall:'#d1c7ae',trim:'#e1d8bd',roof:'#a9a698',glass:'#697973',base:'#ab9278'},
  recreation:{wall:'#ccc7ad',trim:'#e2d6bc',roof:'#a6aa9d',glass:'#6d8285',base:'#ab9680'},
};
const paving='#bcb4a3', metal='#626e68', granite='#555952';

function nearestEntry(edges:Wall[],approach:MapPoint) {
  return edges.filter(face=>face.length>.66).sort((a,b)=>{
    const cost=(face:Wall)=>{
      const [x,,z]=face.point(.5,0);
      const dx=approach[0]-x,dz=approach[1]-z;
      return Math.hypot(dx,dz)-(dx*face.nx+dz*face.nz)*.25;
    };
    return cost(a)-cost(b);
  })[0];
}

function* facade(edge:Wall,levels:number,y:number,style:PlaceModel['kind'],isEntry:boolean) {
  if(edge.length<.29)return;
  const paint=palettes[style];
  const bayCount=Math.max(1,Math.ceil(edge.length/(style==='kohli'?.52:.47)));
  const continuous=style==='academic'||style==='kohli';
  for(let level=0;level<levels;level++){
    const sill=y+level*.36+.09,head=sill+.164;
    const ribbon=continuous&&level>0;
    if(ribbon){
      edge.panel(.014,.986,sill,head,paint.glass,'glass',.018);
      edge.ledge(.01,.99,head+.016,head+.045,.053,paint.trim);
    }
    if(style==='hostel'&&levels>2)edge.ledge(.01,.99,sill-.055,sill-.023,.055,paint.trim);
    for(let col=0;col<bayCount;col++){
      const u=(col+.5)/bayCount,half=(ribbon?.40:.30)/bayCount;
      if(isEntry&&level===0&&Math.abs(u-.5)*edge.length<.59)continue;
      if(!ribbon)edge.panel(u-half,u+half,sill-.025,head+.025,paint.trim);
      edge.panel(u-half*.87,u+half*.87,sill,head,paint.glass,'glass',.025);
      if((col*5+level*7)%11<3)
        edge.panel(u-half*.71,u+half*.71,sill+.019,head-.016,'#e1c28c','window-light',.028);
      if(edge.length>.65){
        const divider=.010/edge.length;
        edge.panel(u-divider,u+divider,sill,head,paint.base,'metal',.032);
      }
      if(style==='residence'&&level>0&&col%2===0){
        edge.ledge(u-half*1.12,u+half*1.12,sill-.032,sill-.009,.141,paint.trim);
        edge.panel(u-half,u+half,sill,sill+.063,metal,'metal',.125);
      }else if(!ribbon)edge.ledge(u-half,u+half,sill-.035,sill-.015,.040,paint.trim);
    }
    if(edge.length>2.4)yield;
  }
}

function entry(art:SiteArt,face:Wall,y:number,name:string,style:PlaceModel['kind'],levels:number) {
  const paint=palettes[style];
  const ox=face.point(.5,0),q=yard(art,ox[0],ox[2],-Math.atan2(face.nx,face.nz));
  const w=Math.min(2.18,face.length*.84),half=w/face.length*.50;
  const canopy=style==='kohli'?.43:style==='nilgiri'?.40:.27;
  const head=y+.345,top=head+.093;
  face.panel(.5-half*.8,.5+half*.8,y+.025,head,paint.glass,'glass',.047);
  for(const side of [-1,0,1]){
    const u=.5+side*half*.68;
    face.panel(u-.012,u+.012,y+.026,head,paint.trim,'metal',.052);
  }
  face.ledge(.5-half,.5+half,head+.005,top,canopy,paint.trim);
  for(const side of [-1,1]){
    const p=q.at(side*w*.44,canopy-.04),ground=art.floor(...p);
    art.cylinder(...p,.034,Math.max(head-ground,.06),ground-.017,paint.trim,8);
    art.lamp(...q.at(side*w*.26,canopy*.43),head-.015);
  }
  if(style==='kohli'){
    // Curved rails and opaque floor edges wrap the blue glass entry bay.
    const short=Math.min(half*.82,.43);
    face.panel(.5-short,.5+short,top,y+levels*.36-.08,'#476f81','glass',.051);
    for(let row=1;row<levels;row++){
      const deck=y+row*.36+.055,ring=oval(...q.at(0,.034),w*.51,.244,20,q.angle);
      art.prism(ring,deck,.043,paint.trim);
      const rail=ring.filter(([a,b])=>(a-ox[0])*face.nx+(b-ox[2])*face.nz>=.056);
      for(let i=1;i<rail.length;i++){
        const a=rail[i-1],b=rail[i];
        art.beam([a[0],deck+.127,a[1]],[b[0],deck+.127,b[1]],.017,paint.trim);
        if(i%2)art.beam([a[0],deck+.040,a[1]],[a[0],deck+.123,a[1]],.015,paint.trim);
      }
    }
  }
  const caption=name.toUpperCase().replace('IIIT HYDERABAD ','');
  if(caption.length<38){
    face.ledge(.5-half,.5+half,top,top+.128,canopy,paint.trim);
    word(face,caption,.5,top+.064,Math.min(.021,w/(caption.length*4.25)),'#fff3cd',false,canopy+.009,'lamp');
  }
  const ground=art.floor(...q.at(0,canopy+.31));
  const climb=Math.min(.26,Math.max(.035,y-ground+.018));
  wideSteps(art,q,0,canopy+.13,w*.77,climb,.30,y-climb,paving,4);
}

function* roof(art:SiteArt,block:Block,top:number,kind:PlaceModel['kind']) {
  const f=frame(block.p);
  const inside=(p:MapPoint)=>pointInPolygon(...p,block.p)&&!block.holes.some(h=>pointInPolygon(...p,h));
  if(kind==='nilgiri'||kind==='brick'||kind==='hostel'){
    for(let x=-f.w*.43;x<=f.w*.43;x+=.49)for(let z=-f.d*.40;z<=f.d*.40;z+=.48){
      if(kind==='hostel'&&(Math.abs(z)>f.d*.22||Math.cos(x*2.7)<-.32))continue;
      const edges=[f.at(x-.20,z-.15),f.at(x+.20,z-.15),f.at(x+.20,z+.15),f.at(x-.20,z+.15)];
      if(!edges.every(inside))continue;
      const [a,b]=f.at(x,z);
      art.box(a,b,.40,.29,.026,top+.016,'#667882',f.angle,'metal');
      art.box(a,b,.012,.285,.004,top+.043,'#a3a9a2',f.angle,'metal');
    }
    yield;
  }
  for(const u of [-.26,.27]){
    const a=f.w*u,b=f.d*.15;
    if(![f.at(a-.19,b-.16),f.at(a+.19,b-.16),f.at(a+.19,b+.16),f.at(a-.19,b+.16)].every(inside))continue;
    art.box(...f.at(a,b),.36,.31,.082,top,'#9c9e91',f.angle);
  }
}

function* buildingsAt(art:SiteArt,building:PlaceModel,title:string){
  const paint=palettes[building.kind];
  for(const [n,block] of building.blocks.entries()){
    const f=frame(block.p),floor=art.floor(f.x,f.z),y=floor+.087,top=y+block.floors*.36;
    const foundation=Math.min(floor,...block.p.map(p=>art.floor(...p)))-.069;
    art.prism(block.p,foundation,y-foundation+.046,paint.base,paint.base,block.holes,'architectural');
    art.prism(block.p,y+.044,top-y-.044,paint.wall,paint.roof,block.holes,'architectural');
    roofEdge(art,block.p,top+.01,paint.trim,.049);
    const outer=walls(art,block.p);
    const frontage=n===0&&building.door?nearestEntry(outer,building.door):undefined;
    for(const face of [...outer,...block.holes.flatMap(p=>walls(art,p,true))])
      yield* facade(face,block.floors,y,building.kind,face===frontage);
    if(frontage)entry(art,frontage,y,title,building.kind,block.floors);
    yield* roof(art,block,top,building.kind);
    for(const hole of block.holes){
      art.grade(hole,.056,'#849267');
      const g=frame(hole);
      for(const v of [-.16,.16]){
        const t=g.at(0,g.d*v);
        if(g.d>1.05&&g.w>.88&&pointInPolygon(...t,hole))art.tree(...t,.45,'#718650',false,'canopy');
      }
    }
    yield;
  }
}

function* boundary(art:SiteArt) {
  for(const [line,solid] of grounds.walls){
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);
      const n=Math.max(1,Math.ceil(d/(solid?1.32:1.05)));
      const nx=-dz/d*.046,nz=dx/d*.046;
      const wall=solid?'#999889':'#9f9c89';
      for(let j=0;j<n;j++){
        const [x,z]=[a[0]+dx*j/n,a[1]+dz*j/n],u=x+dx/n,v=z+dz/n;
        const base=art.floor(x,z),end=art.floor(u,v),h=solid?.249:.084;
        for(const side of [-1,1]){
          const offsetX=side*nx,offsetZ=side*nz;
          art.surface([[x+offsetX,base-.053,z+offsetZ],[u+offsetX,end-.053,v+offsetZ],
            [u+offsetX,end+h,v+offsetZ],[x+offsetX,base+h,z+offsetZ]],wall,'architectural');
        }
        art.beam([x,base+h,z],[u,end+h,v],.100,'#b1ac99',.033);
        if(!solid){
          art.beam([x,base+.237,z],[u,end+.237,v],.019,metal);
          art.beam([x,base+.154,z],[u,end+.154,v],.012,metal);
          art.box(x,z,.057,.057,.256,base-.014,'#adab96');
        }
        if(j%9===8)yield;
      }
    }
    yield;
  }
}

function* drawGate(art:SiteArt) {
  const [a,b]=grounds.gate;
  const center:MapPoint=[(a[0]+b[0])/2,(a[1]+b[1])/2],turn=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const w=Math.hypot(b[0]-a[0],b[1]-a[1]),q=yard(art,...center,turn);
  for(const path of grounds.gateRoads)art.path(path,.565,.069,'#99968c');
  for(const p of grounds.gate)boundaryPier(art,p,turn,.55,'#5e6058','#d3cbb3');
  const inward=Math.sign((grounds.roundabout[0]-center[0])*-Math.sin(turn)+(grounds.roundabout[1]-center[1])*Math.cos(turn));
  const sign=q.rectangle(w*.75,inward*.055,.88,.13),low=art.floor(...q.at(w*.75,inward*.055));
  art.prism(sign,low-.055,.34,granite,'#8c8777',[],'granite');
  const front=walls(art,sign)[inward>0?0:2];
  schoolSign(front,'IIIT HYDERABAD',low+.135,.027,.79,.256);
  const [x,z]=grounds.roundabout,y=art.floor(x,z);
  art.cylinder(x,z,.455,.072,y+.059,'#bdbab0',24);
  art.cylinder(x,z,.372,.060,y+.106,'#7f885e',24);
  for(const [j,color] of ['#526f45','#678051','#64834c','#927769'].entries()){
    const t=j*Math.PI*.5;
    art.tree(x+Math.cos(t)*.18,z+Math.sin(t)*.18,.33,color,false,'canopy');
  }
  poleLight(art,x,z,.63);
  yield;
}

function* groundsAt(art:SiteArt){
  for(const [i,parcel] of grounds.woodland.entries()){
    art.grade(parcel.p,.043,i%3===1?'#7c886e':'#7c896c',parcel.holes);
    yield;
  }
  for(const parcel of grounds.facultyGroves){
    art.grade(parcel.p,.044,'#718463',parcel.holes);
    yield;
  }
  yield* boundary(art);
  for(const [i,[path,w]] of grounds.walks.entries()){
    art.path(path,w+.064,.101,'#a7a392');
    art.path(path,w,.114,paving);
    if(i%3===0)poleLight(art,...path[0],.56);
    yield;
  }
  for(const ring of grounds.basins){
    art.grade(ring,.051,'#81896a');
    const f=frame(ring);
    const inner=ring.map(([x,z]):MapPoint=>[f.x+(x-f.x)*.73,f.z+(z-f.z)*.73]);
    art.grade(inner,.057,'#657c62');
    art.path([...ring,ring[0]],.079,.069,'#a09d80');
    yield;
  }
  for(const ring of grounds.water){
    art.grade(ring,.065,'#a19276');
    const f=frame(ring);
    const inset=ring.map(([x,z]):MapPoint=>[f.x+(x-f.x)*.90,f.z+(z-f.z)*.90]);
    art.grade(inset,.078,'#71837a');
    yield;
  }
  for(const [i,[x,z,h,k]] of grounds.trees.entries()){
    art.tree(x,z,h,['#4c7047','#557c49','#668850','#5b7e50'][k],false,'canopy');
    if(i%16===15)yield;
  }
}

export function iiitCampusBuilder(art:SiteArt,_survey:unknown,site:CitySite){
  const id=site.key.slice('iiit-campus:'.length);
  if(id==='perimeter')return groundsAt(art);
  if(id==='main-gate')return drawGate(art);
  if(id==='football-ground')return buildIiitFootball(art);
  if(id==='tarangini-amphitheatre')return buildIiitTarangini(art);
  if(id==='felicity-ground')return buildIiitFelicity(art);
  return buildingsAt(art,sites[id],site.name);
}
