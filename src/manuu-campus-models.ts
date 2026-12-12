import { pointInPolygon } from './geo.mjs';
import { buildFrontage } from './landmark-boundaries';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word } from './hitec-facade';
import { flutedColumn, gable, openArch, wideSteps, yard } from './heritage-district-kit';
import { exterior, frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import { parkedCar } from './saidabad-art';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import survey from './manuu-campus-model-data.json';

type Area={p:Ring;holes:Ring[]};
type Block=Area&{h:number};
type Gate={at:MapPoint;turn:number;width:number;route:Ring};
type Model={style:keyof typeof facade;blocks:Block[];front:MapPoint};
const campus=survey as unknown as {
  walls:Ring[];gates:Gate[];parks:(Area&{kind:string})[];pitch:Area;theatre:Area;ponds:Area[];reservoirRing:Area;lots:Area[];
  trees:[number,number,number,number][];rocks:[number,number,number,number][];walks:[Ring,number][];
  parkEdges:Ring[];theatreEdges:Ring[];pitchEdges:Ring[];pitchApron:Area;parkTrees:[number,number,number,number][];
  models:Record<string,Model|undefined>;
};
const ivory='#e4ded0',coping='#d5cebc',green='#6b9282',glass='#577772';
const foliage=['#456f4b','#587b4f','#69865a','#758c58'];
const facade={
  admin:['#d6dbcb','#b0b4a9','#d9dfcc',3],
  library:['#b5a6a0','#aca697','#ddd3bf',2],
  academic:['#d5cfc1','#b9b3a4','#e1dbcd',3],
  institution:['#ccc9b7','#adae9d','#d9d4c3',3],
  rose:['#c3aaa0','#b6a999','#d8cbb9',2],
  residence:['#d5c7b5','#b0ab9c','#e2d7bf',4],
  quarters:['#c9b89f','#a3a594','#d7c7b0',2],
  clinic:['#d7d3bd','#a9aea2','#e6dfc9',1],
  hall:['#bdb6a4','#aab2ad','#d0c7b0',1],
} as const;

function *entryGate(art:SiteArt,index:number){
  const {at,turn,width}=campus.gates[index];
  const q=yard(art,...at,turn),y=Math.min(q.grade(-width*.5,0),q.grade(width*.5,0))-.024;
  if(index===0){
    openArch(art,q,1.31,.89,y,1.09,1.30,.31,ivory,green);
    for(const s of [-1,1]){
      openArch(art,yard(art,...q.at(s*.68,0),turn),.65,.32,y,.54,.73,.26,ivory,green);
      for(const u of [s*.88,s*.51])for(const v of [-.15,.15]){
        const [x,z]=q.at(u,v),height=Math.abs(u)>.7?1.13:1.51;
        art.cylinder(x,z,.078,height,y,ivory,12,.068);
        art.cylinder(x,z,.105,.057,y+height-.12,'#d5dfcb',12);
        art.cylinder(x,z,.095,.06,y+height-.03,'#d2d9c7',12);
        art.dome(x,z,.092,.10,y+height+.023,green);
        art.cylinder(x,z,.015,.057,y+height+.112,'#b39d70',7,.004);
      }
    }
    const face=edgeFacing(walls(art,q.rectangle(0,0,1.31,.31)),Math.sin(turn),-Math.cos(turn));
    word(face,'BAAB E ILM',.5,y+1.198,.015,'#565d47',false,.016);
    for(const u of [-.56,.56]){
      q.box(u,-.186,.052,.026,.051,y+.46,'#decc9d','lamp');
      q.box(u,-.169,.060,.035,.047,y+1.31,'#e7d7b4','lamp');
    }
  }else{
    const clear=.84;
    for(const side of [-1,1]){
      q.box(side*(clear*.5+.083),0,.166,.235,.72,y,'#c6c4a7');
      q.box(side*(clear*.5+.083),0,.202,.26,.039,y+.72,ivory);
      q.box(side*.586,0,.078,.184,.35,y,'#bbb8a2');
    }
    q.box(0,0,1.29,.20,.138,y+.61,'#799381');
    const face=edgeFacing(walls(art,q.rectangle(0,0,1.29,.20)),-Math.sin(turn),Math.cos(turn));
    word(face,'SILVER JUBILEE GATE',.5,y+.673,.011,'#eee3c2',false,.016);
  }
  for(const u of [-width*.48,width*.48]){
    const [x,z]=q.at(u,-.17);
    art.glow(x,z,y+.50,2.5,5);
  }
  yield;
}

function *campusBuilding(art:SiteArt,{blocks,style,front}:Model){
  const [baseColor,roofColor,trim,floors]=facade[style];
  for(const [blockIndex,{p,holes,h}] of blocks.entries()){
    const f=frame(p),center=middle(p);
    const base=Math.min(...p.map(k=>art.floor(...k)))-.075;
    const y=Math.max(base+.105,art.floor(...center)+.056);
    const roof=y+h;
    art.prism(p,base,y-base,'#a99d87',trim,holes);
    art.prism(p,y,h,baseColor,roofColor,holes,'lime-plaster');
    roofEdge(art,p,roof+.021,trim,.058);
    const faces=walls(art,p);
    for(const outline of holes){
      roofEdge(art,outline,roof+.015,trim,.048);
      art.grade(outline,.048,style==='library'?'#78925f':'#8c8e73');
    }
    for(const [edge,face] of [...faces,...holes.flatMap(hole=>walls(art,hole,true))].entries()){
      if(face.length<.18)continue;
      const n=Math.max(1,Math.round(face.length/(style==='residence'?.36:.45)));
      const row=(h-.07)/floors;
      for(let level=0;level<floors;level++){
        const low=y+level*row;
        face.ledge(0,1,low+row*.82,low+row*.9,.024,trim);
        for(let i=0;i<n;i++){
          const t=(i+.5)/n,m=.30/n,sill=low+row*.23,top=low+row*.75;
          const pale=style==='admin'?'#75988b':(i+edge)%4===2?'#718782':glass;
          if(style==='admin'||style==='library'){
            const [x,,z]=face.point(t,sill,.028);
            const axis=Math.atan2(face.nx,face.nz);
            art.arch(x,z,sill,face.length*m*1.95,top-sill+.057,axis,trim,style==='admin');
            const [u,,v]=face.point(t,sill+.011,.050);
            art.arch(u,v,sill+.011,face.length*m*1.53,top-sill+.030,axis,pale,style==='admin','glass');
          }else{
            face.panel(t-m,t+m,sill-.025,top+.015,trim,'solid',.021);
            face.panel(t-m*.81,t+m*.81,sill,top,pale,'glass',.027);
          }
          if((edge+level*3+i*7)%12<3)face.panel(t-m*.56,t+m*.56,sill+.01,sill+row*.27,'#e4c99c','window-light',.053);
          if(style==='residence'&&level>0&&edge<faces.length&&i%4===2){
            face.ledge(t-m*1.2,t+m*1.2,sill-.081,sill-.044,.100,trim);
            face.ledge(t-m*1.2,t+m*1.2,sill-.034,sill+.004,.106,'#7e8a82');
          }
        }
      }
    }
    if(style!=='quarters'&&style!=='hall'&&blockIndex===0){
      const frontWall=edgeFacing(faces,front[0]-center[0],front[1]-center[1]);
      const at=frontWall.point(.5,y,.16);
      const turn=Math.atan2(frontWall.nx,frontWall.nz);
      const q=yard(art,at[0],at[2],-turn);
      const doorWidth=Math.min(frontWall.length*.48,style==='admin'?1.92:1.14);
      const bottom=q.grade(0,.35)+.024;
      const h1=Math.min(.56,h*.58);
      frontWall.panel(.5-doorWidth*.42/frontWall.length,.5+doorWidth*.42/frontWall.length,y+.018,y+h1-.065,'#4f6c63','glass',.021);
      q.box(0,.08,doorWidth,.54,.067,y+h1,trim);
      for(const sign of [-1,1]){
        const [x,z]=q.at(sign*doorWidth*.43,.25);
        flutedColumn(art,x,z,art.floor(x,z),Math.max(.17,y+h1-art.floor(x,z)),.031,trim);
      }
      if(y>bottom+.04)wideSteps(art,q,0,.40,doorWidth*.94,Math.min(.24,y-bottom),.30,bottom,coping,5);
      art.glow(...q.at(0,.29),y+h1-.02,2.8,4.1);
    }
    if(style==='admin'){
      const frontWall=edgeFacing(faces,front[0]-center[0],front[1]-center[1]);
      for(const t of [.22,.5,.78]){
        const [x,,z]=frontWall.point(t,roof,-.29);
        const base=.18+(t===.5?.08:0);
        art.cylinder(x,z,.27,base,roof,trim,12);
        art.cylinder(x,z,.284,.05,roof+base-.021,'#bbc3ad',12);
        art.dome(x,z,.255,.29,roof+base+.025,green);
        art.cylinder(x,z,.018,.087,roof+base+.306,'#af9b6e',8,.004);
      }
    }
    if(style==='hall'){
      const q=yard(art,f.x,f.z,-f.angle);
      gable(art,q,0,0,f.w*.94,f.d*.83,roof,.16,'#879591','#9ca39a',.19);
    }else if(f.w>1.1&&f.d>.9){
      for(const u of [-.19,.19]){
        const [x,z]=f.at(u*f.w,0);
        if(pointInPolygon(x,z,p)&&!holes.some(hole=>pointInPolygon(x,z,hole)))equipment(art,f,u*f.w,0,.34,.29,roof,.064);
      }
    }
    if(style==='library'){
      const title=edgeFacing(faces,front[0]-center[0],front[1]-center[1]);
      if(title.length>1.31)word(title,'SAIYID HAMID LIBRARY',.5,y+h*.80,.011,'#d8ccb3',false,.025);
    }
    yield;
  }
}

function fountain(art:SiteArt,x:number,z:number,r:number) {
  const y=art.floor(x,z)+.112;
  art.cylinder(x,z,r,.11,y,'#b5b6a0',30);
  art.cylinder(x,z,r*.84,.020,y+.112,'#698a8e',30);
  art.cylinder(x,z,.077,r*.32,y+.124,'#c9c3a5',12,.045);
  art.cylinder(x,z,.125,.040,y+.124+r*.30,ivory,14);
  art.glow(x,z,y+.20,1.7,3.6);
}

function* gardens(art:SiteArt,central:boolean){
  for(const {p,holes,kind} of campus.parks){
    if((kind==='central')!==central)continue;
    art.grade(p,.053,kind==='central'?'#839361':'#80916b',holes);
    if(kind==='central'){
      const [x,z]=[-1098.86,-253.92];
      const plaza=oval(x,z,.73,.73,28);
      art.grade(plaza,.119,'#b9ac91');
      art.path([...plaza,plaza[0]],.056,.127,'#ddd1b3');
      fountain(art,x,z,.53);
      for(const edge of campus.parkEdges){
        art.path(edge,.21,.074,'#758454');
        art.path(edge,.063,.107,'#cac0a4');
      }
      for(const [u,v,height,shade] of campus.parkTrees)art.tree(u,v,height,foliage[shade],false,'canopy');
      const arms=[[-1103.18,-254.09],[-1094.89,-253.97],[-1098.02,-261.21],[-1099.48,-249.23]] as Ring;
      for(const a of arms)poleLight(art,...a,.54);
    }
    yield;
  }
  if(central)return;
  for(const [i,[path,width]] of campus.walks.entries()){
    art.path(path,width+.063,.093,'#aaa38e');
    art.path(path,width,.111,'#c4b9a1');
    if(i%2===0&&i<8){
      const [x,z]=path[Math.max(1,path.length-2)];
      const [a,b]=path.at(-1)!;
      const length=Math.hypot(a-x,b-z);
      if(length>.05)poleLight(art,x+(b-z)/length*(width*.5+.09),z-(a-x)/length*(width*.5+.09),.52);
    }
    yield;
  }
  const outline=exterior(campus.reservoirRing.p);
  const center:MapPoint=[-1103.19,-217.67];
  const ring=outline.map(([x,z]):MapPoint=>[center[0]+(x-center[0])*.92,center[1]+(z-center[1])*.92]);
  const interior=oval(...center,1.85,2.34,30,.19);
  art.grade(outline,.06,'#aaa58c');
  art.grade(interior,.075,'#787e6a');
  art.path([...ring,ring[0]],.23,.112,'#b6af98');
  yield* buildFrontage(art,[[...ring,ring[0]]],{masonry:'#aca691',cap:'#bfb8a2',base:.08,rail:.085,pitch:1.0,iron:'#616a5d',picketSpacing:.14});
  for(const {p} of campus.ponds){
    // The base map supplies the water surface; shore paths sit outside its shoreline.
    if(p===campus.ponds[1].p){
      const [x,z]=middle(p);
      const rim=p.map(([u,v]):MapPoint=>[x+(u-x)*1.08,z+(v-z)*1.08]);
      art.path([...rim,rim[0]],.17,.081,'#aaa48a');
      for(const at of rim.filter((_,i)=>i%6===0))poleLight(art,...at,.43);
    }
  }
}

function *sportsGround(art:SiteArt){
  const {p,holes}=campus.pitch,f=frame(p);
  art.grade(campus.pitchApron.p,.078,'#aa9d82',campus.pitchApron.holes);
  art.grade(p,.089,'#a79468',holes);
  yield* buildFrontage(art,campus.pitchEdges,{masonry:'#b2a68a',cap:'#c9b99b',base:.095,rail:.15,pitch:1.45,iron:'#626f59',picketSpacing:.14});
  const width=f.w*.40,depth=f.d*.38;
  const line=(route:Ring)=>art.path(route,.024,.101,'#d3c6a9');
  line([f.at(-width,-depth),f.at(width,-depth),f.at(width,depth),f.at(-width,depth),f.at(-width,-depth)]);
  line([f.at(0,-depth),f.at(0,depth)]);
  const circle=oval(f.x,f.z,.83,.83,24);
  line([...circle,circle[0]]);
  for(const side of [-1,1]){
    const u=width*side;
    line([f.at(u,-depth*.38),f.at(u*.72,-depth*.38),f.at(u*.72,depth*.38),f.at(u,depth*.38)]);
    const [x,z]=f.at(u,0),q=yard(art,x,z,-f.angle);
    const y=q.grade(0,0)+.10;
    for(const s of [-1,1])q.box(0,s*.35,.034,.034,.235,y,ivory);
    q.box(0,0,.032,.70,.031,y+.225,ivory);
    poleLight(art,...f.at(u*.84,side*depth*1.24),1.22);
  }
  const y=art.floor(f.x,f.z)+.102;
  art.box(f.x,f.z,2.04,.29,.008,y,'#b19d76',f.angle);
  yield;
}

function *openTheatre(art:SiteArt){
  const shape=campus.theatre.p;
  const [x,z]=[-1109.175,-234.81];
  const q=yard(art,x,z,.007),y=art.floor(x,z)+.17;
  const ring=(r:number)=>Array.from({length:27},(_,i)=>q.at(Math.cos(Math.PI*i/26)*r,Math.sin(Math.PI*i/26)*r*.965));
  art.grade(shape,.092,'#b9ae94');
  const terrace=oval(x,z-.08,2.92,2.72,36);
  const apron=terrace.filter(([,v])=>v>=z-.62);
  art.grade(apron,.091,'#aaa084');
  yield* buildFrontage(art,campus.theatreEdges,{masonry:'#b5a789',cap:'#d0c2a4',base:.13,rail:.088,pitch:.86,iron:'#666d57',picketSpacing:.13});
  q.box(0,-.56,2.46,1.17,.19,y-.06,'#b7ad9b');
  q.box(0,-1.21,2.62,.77,.66,y-.10,'#d0c4ae','lime-plaster');
  q.box(0,-1.21,2.69,.84,.052,y+.545,'#889490');
  const canopy=oval(...q.at(0,-.70),1.24,.71,28,q.angle);
  art.prism(canopy,y+.546,.049,'#718781','#7d9186');
  roofEdge(art,canopy,y+.576,'#a5a890',.032);
  q.box(0,-.814,1.83,.025,.30,y+.02,'#77786e');
  for(const u of [-.9,.9]){
    q.box(u,-.27,.060,.058,.445,y+.10,'#99927e');
    q.box(u,-.22,.035,.029,.034,y+.48,'#e4d3ae','lamp');
    art.glow(...q.at(u,-.12),y+.45,2.6,4.0);
  }
  for(let i=0;i<7;i++){
    const outer=ring(1.27+i*.225),inner=ring(1.05+i*.225);
    const floor=y+i*.055;
    for(let j=0;j<26;j++){
      const [a,b]=outer[j],[c,d]=outer[j+1],[e,f]=inner[j+1],[g,h]=inner[j];
      const end=Math.max(floor,art.floor(a,b)+.10,art.floor(c,d)+.10);
      const aisle=[5,12,20].includes(j);
      art.surface([[a,end,b],[c,end,d],[e,end,f],[g,end,h]],aisle?'#b1a591':i%3===1?'#c5b59b':'#d1c3ac');
      art.surface([[e,end,f],[g,end,h],[g,end-.065,h],[e,end-.065,f]],aisle?'#938875':'#a59079');
      if(aisle&&i%3===1)art.box((e+g)*.5,(f+h)*.5,.041,.035,.013,end+.008,'#e8cf9a',0,'lamp');
    }
    yield;
  }
  for(const u of [-1.27,1.27])poleLight(art,...q.at(u,.12),.57);
}

function *grounds(art:SiteArt){
  yield* buildFrontage(art,campus.walls,{masonry:'#aaa18c',cap:'#c0b7a1',base:.26,rail:0,pitch:1.7,iron:'#667264'});
  yield* gardens(art,false);
  for(const {p,holes} of campus.lots){
    art.grade(p,.089,'#a6a194',holes);
    const f=frame(p),inset=f.d*.30;
    for(let i=0;i<Math.floor(f.w/.32);i++){
      const u=-f.w*.42+i*.32;
      const [x,z]=f.at(u,0);
      if(!pointInPolygon(x,z,p))continue;
      art.path([f.at(u,-inset),f.at(u,inset)],.016,.105,'#d6cebb');
      if(i%5===2)parkedCar(art,x,z,-f.angle+Math.PI*.5,i%3?'#d4d1c0':'#698081');
    }
    poleLight(art,...f.at(0,inset),.58);
    yield;
  }
  for(const [i,[x,z,h,k]] of campus.trees.entries()){
    art.tree(x,z,h,foliage[k],i%61===7,'canopy');
    if(i%18===17)yield;
  }
  for(const [i,[x,z,r,h]] of campus.rocks.entries()){
    art.rock(x,z,r,h,art.floor(x,z)+.015,i%3?'#98937e':'#a9a28e',i*.28);
    if(i%14===13)yield;
  }
}

export function manuuCampusBuilder(art:SiteArt,_survey:unknown,site:CitySite){
  if(site.key==='manuu')return grounds(art);
  const key=site.key.slice('manuu-campus:'.length);
  switch(key){
    case 'main-gate':return entryGate(art,0);
    case 'silver-jubilee-gate':return entryGate(art,1);
    case 'open-air-theatre':return openTheatre(art);
    case 'sports-ground':return sportsGround(art);
    case 'central-park':return gardens(art,true);
  }
  const model=campus.models[key];
  if(!model)throw new Error('Unknown MANUU site '+site.key);
  return campusBuilding(art,model);
}
