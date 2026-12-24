import { schoolSign } from './school-signs';
import { pointInPolygon } from './geo.mjs';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { wideSteps, yard } from './heritage-district-kit';
import { buildFrontage } from './landmark-boundaries';
import { parkedCar } from './saidabad-art';
import { exterior, frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import data from './manuu-neighbourhood-survey.json';

type Style='viswa'|'coforge'|'tower'|'club'|'school'|'institute'|'pavilion';
type Block={p:Ring;holes:Ring[];height:number;style:Style;front:MapPoint;sign?:string};
type Ground='plaza'|'parking'|'lawn'|'pool'|'court'|'pitch';
type Site={blocks:Block[];fences:Ring[];gates:[number,number,number,number,string][];paths:[Ring,number][];
  trees:[number,number,number,number][];grounds:[Ground,Ring][]};
const sites=data as unknown as Record<string,Site>;
const glass='#486977',pale='#d7d3c1',curb='#c0b7a4',iron='#606a55';
const leaves=['#456c47','#396347','#52794e','#5c7b47','#69855a'];

function frontFace(art:SiteArt,block:Block):Wall{
  const [x,z]=middle(block.p);
  return edgeFacing(walls(art,block.p),block.front[0]-x,block.front[1]-z);
}

function* office(art:SiteArt,block:Block,base:number){
  const {p,height:h,style,sign}=block,viswa=style==='viswa';
  const crown=base+h,front=frontFace(art,block),f=frame(p);
  art.prism(p,base,h,viswa?'#426d78':'#476977',viswa?'#a5aba6':'#a5a7a2');
  for(const [edge,face] of walls(art,p).entries()){
    if(face.length<.12)continue;
    const rows=viswa?16:12,count=Math.max(1,Math.round(face.length/.36));
    for(let level=0;level<rows;level++){
      const low=base+level*(h/rows),top=low+h/rows;
      for(let i=0;i<count;i++){
        const left=i/count,right=(i+1)/count;
        const pane=level===0?'#374f55':(i*7+edge*3+level*11)%9<2?'#73929b':
          (i+level+edge)%4===1?'#557b8c':'#4a7080';
        face.panel(left+.014/count,right-.014/count,low+.026,top-.024,pane,'glass');
        if(level>0&&(i*11+level*7+edge*9)%17<4)
          face.panel(left+.18/count,right-.12/count,low+.074,top-.061,'#d6c3a1','window-light',.034);
      }
      face.ledge(0,1,top-.031,top-.010,viswa?.027:.048,viswa?'#9daead':'#849aa0');
      if(!viswa&&[2,6,9].includes(level)){
        const left=level===2?0:level===6?.66:.15;
        face.ledge(left,Math.min(1,left+.26),low+.088,top-.035,.062,'#2f4650');
      }
      if(level%4===3)yield;
    }
    if(viswa){
      // The fins rise clear of the double-height glass along each end of the sweeping diagonal.
      const fins=Math.max(2,Math.round(face.length/.21));
      for(let i=0;i<=fins;i++){
        const t=i/fins;
        const arc=Math.pow(Math.abs((edge%2?t:1-t)-.28),1.45);
        const start=base+.58+Math.min(1.82,arc*3.2);
        face.ledge(Math.max(0,t-.035/face.length),Math.min(1,t+.035/face.length),start,crown-.035,.104,
          edge%2?'#c6cac3':'#d0d3c9');
      }
    }
    yield;
  }
  const width=Math.min(front.length*.64,2.4),depth=viswa?.49:.33;
  const [x,,z]=front.point(.5,base,.065),q=yard(art,x,z,Math.atan2(-front.nx,front.nz));
  front.panel(.5-width*.47/front.length,.5+width*.47/front.length,base+.018,base+.46,'#365661','glass',.061);
  if(viswa){
    const canopy=(u:number,v:number,lift:number)=>q.point(u,v,base+.47+lift);
    const offsets=[-.5,-.29,0,.29,.5];
    for(let i=0;i<offsets.length-1;i++){
      const a=offsets[i],b=offsets[i+1],rise=(t:number)=>Math.pow(Math.abs(t)*2,2)*.22;
      art.surface([canopy(width*a,.07,rise(a)),canopy(width*b,.07,rise(b)),
        canopy(width*b,depth,rise(b)),canopy(width*a,depth,rise(a))],pale);
      art.beam(canopy(width*a,depth,rise(a)),canopy(width*b,depth,rise(b)),.047,'#c7c4b0');
    }
  }else{
    q.box(0,depth*.26,width,depth,.075,base+.475,pale);
  }
  for(const u of [-width*.4,width*.4])q.box(u,depth*.64,.048,.048,.46,base,'#95a39e');
  if(sign)word(front,sign,.5,base+(viswa?.66:.61),viswa?.024:.019,'#dfe4d9',false,.116);
  const [ax,az]=q.at(0,.33);
  art.glow(ax,az,base+.41,3.8,4.8);
  roofEdge(art,p,crown+.026,'#b9c0b9',.07);
  for(const side of [-1,1]){
    const [a,b]=f.at(side*f.w*.15,0);
    if(pointInPolygon(a,b,p))equipment(art,f,side*f.w*.15,0,.65,.47,crown,.11);
  }
}

function* building(art:SiteArt,block:Block){
  const {p,holes,height:h,style,sign}=block,f=frame(p);
  const low=Math.min(...exterior(p).map(pt=>art.floor(...pt)))-.065;
  const base=Math.max(low+.08,art.floor(...block.front)*.10+art.floor(f.x,f.z)*.90+.018);
  art.prism(p,low,base-low,'#9f9c8d','#bfb7a2',holes);
  if(style==='viswa'||style==='coforge'){yield* office(art,block,base);return;}
  const tower=style==='tower',school=style==='school',institute=style==='institute',pavilion=style==='pavilion';
  const [cladding,roof,trim]=tower?['#d5c0ab','#b7a89c','#e2cbb4']:school?['#a7a497','#b4b3a7','#dedbd0']:
    institute?['#d7c9a9','#aaa393','#e0d3b4']:['#b9b4a1','#a9a89a','#d0c8b6'];
  const count=tower?15:pavilion?1:Math.max(2,Math.round(h/.32));
  art.prism(p,base,h,cladding,roof,holes,school?'granite':'lime-plaster');
  const roofY=base+h,front=frontFace(art,block),faces=walls(art,p);
  for(const [side,face] of [...faces,...holes.flatMap(ring=>walls(art,ring,true))].entries()){
    if(face.length<.20)continue;
    const columns=Math.max(1,Math.round(face.length/(tower?.54:school?.46:.43)));
    const per=h/count;
    for(let level=0;level<count;level++){
      const y=base+level*per;
      if(tower&&level%4===0)face.ledge(0,1,y+.022,y+.089,.028,'#a9958e');
      for(let j=0;j<columns;j++){
        const t=(j+.5)/columns,step=1/columns,bay=(tower?.32:.35)*step;
        const sill=y+per*.23,top=y+per*.78;
        face.panel(t-bay,t+bay,sill-.024,top+.026,trim,'solid',.022);
        face.panel(t-bay*.84,t+bay*.84,sill,top,(j+level+side)%6<1?'#788d88':'#50656a','glass',.031);
        if((j*5+level*7+side*3)%13<3)face.panel(t-bay*.69,t+bay*.69,sill+.019,top-.022,'#e6cd9d','window-light',.045);
        if(tower&&level>0&&j%3===1&&side<faces.length){
          face.ledge(t-bay*1.25,t+bay*1.25,sill-.054,sill-.021,.117,trim);
          face.panel(t-bay*1.18,t+bay*1.18,sill-.015,sill+.046,'#a69386','metal',.121);
        }
        if(school&&j%2===0)face.ledge(t-bay*1.15,t+bay*1.15,top+.021,top+.042,.074,'#777b73');
      }
    }
    yield;
  }
  roofEdge(art,p,roofY+.022,trim,tower?.068:.055);
  if(tower&&front.length>.7){
    const span=Math.min(front.length*.64,1.55)/front.length;
    const left=.5-span*.5,right=.5+span*.5;
    const a=front.point(left,roofY+.02,-.025),b=front.point(.5,roofY+.22,-.025),c=front.point(right,roofY+.02,-.025);
    art.surface([a,b,c],'#ba9c87');
    art.beam(a,b,.032,trim);
    art.beam(b,c,.032,trim);
  }
  for(const opening of holes)roofEdge(art,opening,roofY+.023,trim,.049);
  for(const u of [-.23,.23]){
    const [x,z]=f.at(f.w*u,0);
    if(!pointInPolygon(x,z,p)||holes.some(hole=>pointInPolygon(x,z,hole)))continue;
    equipment(art,f,f.w*u,0,tower?.50:.31,tower?.42:.27,roofY,tower?.17:.072);
  }
  const [x,,z]=front.point(.5,base,.031),q=yard(art,x,z,Math.atan2(-front.nx,front.nz));
  const door=Math.min(front.length*.60,school?1.27:1.14);
  if(door<.34)return;
  front.panel(.5-door*.43/front.length,.5+door*.43/front.length,base+.02,base+.27,glass,'glass',.042);
  const apron=q.grade(0,.35)+.092;
  if(base>apron+.028)wideSteps(art,q,0,.36,door+.17,Math.min(.32,base-apron),.34,apron,trim,4);
  if(school&&sign){
    // The open stair tower has rounded landings and white piers against stone classrooms.
    for(const i of [1,2]){
      const level=base+h*i/3;
      art.prism(oval(...q.at(0,.18),.51,.29,15,q.angle),level,.083,'#d9d9ca');
      for(const u of [-.37,.37])q.box(u,.22,.065,.065,level-base,base,'#dfddd0');
    }
    q.box(0,.17,.81,.35,.058,base+h*.84,'#e3dfcf');
  }else if(institute&&sign){
    q.box(0,.22,door,.47,.34,base+.32,'#b8974c');
    const canopy=edgeFacing(walls(art,q.rectangle(0,.22,door,.47)),front.nx,front.nz);
    for(const t of [.22,.5,.78])canopy.panel(t-.077,t+.077,base+.40,base+.59,'#4e5952','glass');
    q.box(0,.27,door+.12,.54,.045,base+.272,'#aa7352');
    for(const u of [-door*.42,door*.42])q.box(u,.35,.11,.11,.29,base,'#c3a56b');
  }else{
    q.box(0,.14,door+.17,.34,.062,base+.31,trim);
  }
  if(sign){
    const lettering=school?'#59574e':'#6c6451';
    if(school)schoolSign(front,sign,base+Math.min(h*.83,.78),.086,2.64,.224);
    else word(front,sign,.5,base+Math.min(h*.83,.78),Math.min(.024,front.length/(sign.length*4.7)),lettering,false,.084);
  }
  art.glow(...q.at(0,.33),base+.31,2.75,3.9);
}

function gate(art:SiteArt,[x,z,heading,width,caption]:Site['gates'][number]){
  const q=yard(art,x,z,-heading),level=q.grade(0,0)-.025;
  const paint=caption==='NITHM'?'#c7b48f':'#c7c3ae',deep=caption==='NITHM'?'#537662':'#4f6259';
  const span=width+.12, height=caption==='NITHM'?.47:.37;
  for(const u of [-span*.5,span*.5]){
    q.box(u,0,.13,.19,height,level,paint);
    q.box(u,0,.16,.22,.029,level+height,curb);
    q.box(u,-.098,.081,.023,.033,level+height*.74,'#e8d0a0','lamp');
  }
  if(caption){
    q.box(0,0,span+.20,.165,.093,level+height,deep);
    const sign=edgeFacing(walls(art,q.rectangle(0,0,span+.20,.165)),-Math.sin(heading),-Math.cos(heading));
    word(sign,caption,.5,level+height+.046,Math.min(.015,span/(caption.length*4.5)),'#e6dac1');
  }
  art.glow(...q.at(0,.17),level+height,2.7,3.3);
}

function ground(art:SiteArt,kind:Ground,ring:Ring){
  const f=frame(ring);
  if(kind==='pool'){
    const water=oval(f.x,f.z,f.w*.42,f.d*.41,24,f.angle);
    art.grade(ring,.080,'#b7a88c');
    art.water(water,.098,'#457f91');
    art.path([...water,water[0]],.087,.11,'#dcdbc9');
    art.glow(f.x,f.z,art.floor(f.x,f.z)+.15,2.30,2.9);
    return;
  }
  if(kind==='court'){
    art.grade(ring,.085,'#5b7777');
    art.path([...ring,ring[0]],.025,.099,'#ded8bf');
    art.path([f.at(0,-f.d*.5),f.at(0,f.d*.5)],.022,.1,'#ded8bf');
    const [a,b]=f.at(0,-f.d*.45),[x,z]=f.at(0,f.d*.45);
    art.beam([a,art.floor(a,b)+.12,b],[x,art.floor(x,z)+.12,z],.012,'#b8bcaf');
    return;
  }
  art.grade(ring,.079,kind==='pitch'?'#888558':kind==='lawn'?'#58774e':kind==='parking'?'#88867a':'#b5ab97');
  if(kind==='pitch'){
    art.path([...ring,ring[0]],.057,.095,'#a79b76');
    art.path([f.at(-.83,0),f.at(.83,0)],.30,.101,'#b1a079');
    return;
  }
  if(kind==='lawn')return;
  art.path([...ring,ring[0]],.062,.1,curb);
  if(kind==='parking'){
    for(let i=Math.ceil(-f.w/.61);i<=Math.floor(f.w/.61);i++){
      const u=i*.30;
      const [a,b]=[f.at(u,-f.d*.29),f.at(u,f.d*.18)];
      if(![a,b].every(pt=>pointInPolygon(...pt,ring)))continue;
      art.path([a,b],.014,.096,'#dfd5ba');
      const car=f.at(u+.14,-f.d*.045);
      if(i%3===0&&pointInPolygon(...car,ring))parkedCar(art,...car,-f.angle+Math.PI*.5,i%2?'#dfdcd2':'#788879');
    }
    poleLight(art,...f.at(-f.w*.22,-f.d*.30),.61);
  }
}

function* modelSite(art:SiteArt,site:Site,style:string){
  const office=style==='viswa'||style==='coforge',school=style==='dps';
  yield* buildFrontage(art,site.fences,{masonry:school?'#aaa699':'#a49b85',cap:curb,
    base:office?.10:school?.24:.20,iron,rail:office?.095:school?.09:.13,pitch:1.45,picketSpacing:.14});
  for(const entry of site.gates)gate(art,entry);
  for(const [kind,shape] of site.grounds){
    ground(art,kind,shape);
    yield;
  }
  for(const [path,w] of site.paths){
    art.path(path,w+.11,.089,curb);
    art.path(path,w,.103,w>.58?'#858276':'#beb6a4');
  }
  for(const block of site.blocks)yield* building(art,block);
  for(const [i,[x,z,h,shade]] of site.trees.entries()){
    const color=leaves[shade];
    art.tree(x,z,h,color,!school&&i%23===3,'canopy');
    if(school&&h>1.12){
      const y=art.floor(x,z)+h*.60;
      art.rock(x+h*.14,z-h*.12,h*.29,h*.30,y,color,i*.67,'canopy');
      art.rock(x-h*.16,z+h*.09,h*.26,h*.27,y,leaves[(shade+1)%leaves.length],i*.32,'canopy');
    }
    if(i%20===19)yield;
  }
}

export function* manuuNeighbourhoodBuilder(art:SiteArt,_survey:unknown,site:CitySite){
  const slug=site.key.slice('manuu-neighbourhood:'.length);
  yield* modelSite(art,sites[slug],slug);
  if(slug==='serene')yield* modelSite(art,sites.sereneWest,slug);
}
