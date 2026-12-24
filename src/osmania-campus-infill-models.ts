import { pointInPolygon } from './geo.mjs';
import { flutedColumn, gable, openArch, wideSteps, yard, type Yard } from './heritage-district-kit';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import { academicBlock, type Block, type Style } from './osmania-expansion-models';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import survey from './osmania-campus-infill-survey.json';

type Door = [x:number,z:number,nx:number,nz:number,edge:number,clearance:number];
type CampusBlock = Block & {door:Door|null};
type CampusSurvey = {style:string;sign?:string;blocks:CampusBlock[];paths:[Ring,number][];
  trees?:[number,number,number,number][];roadsides?:Ring[];wall?:string;parcel?:Ring};
const sites=survey as unknown as Record<string,CampusSurvey>;
const colors={
  office:['#c8bda2','#dfd0b3','#a09178','#bdb19a','#5d6f65'],
  research:['#c4a991','#d6c3a8','#9b7268','#b7ac99','#4c7181'],
  administration:['#d8c6a2','#ebd7b5','#a48b76','#c3b79d','#586862'],
  controller:['#d5cbb5','#e4d8be','#80908a','#c9bca2','#536963'],
  technology:['#d2c5a9','#e6d6b6','#a29179','#bdb7a8','#556c66'],
  physical:['#c2a088','#d7b9a0','#9d8375','#b7ad9c','#718278'],
  lab:['#c8ba9d','#ded0b1','#9a8b79','#beb7a1','#576d64'],
  library:['#cec8b3','#e3dbc2','#a09a88','#b9b4ab','#57757c'],
  ncam:['#dbd6c1','#eee2cc','#a99d89','#ccc4af','#5f7a82'],
  residence:['#c5b69f','#d8c9ac','#a59178','#bfb5a2','#62746b'],
  quarters:['#c3b598','#d6c7a6','#9c8e78','#b7a994','#617568'],
  workshop:['#c6bba6','#d9cdb4','#998d7a','#aeb4ac','#5f7778'],
  police:['#cdbb9b','#e6d3ae','#838a7c','#baaf96','#63766c'],
  club:['#c7bda8','#e2d4b9','#9d9079','#a9b7b6','#596d69'],
  mosque:['#d6d7bf','#e3e3cb','#9da686','#cbd2b5','#5b7063'],
  shrine:['#d2cbb8','#e2ddc6','#a49b85','#bfbea3','#657866'],
} as const;
const trees=['#4f724d','#5b7f53','#4b6c4e','#678457','#527852','#6b865c'];
const stonePath='#b4a68b', iron='#68746a';

function blockStyle(variant:string,block:CampusBlock):Style {
  const [stone,trim,plinth,roof,glass]=colors[variant as keyof typeof colors]??colors.office;
  const rows=Math.max(1,Math.round(block.height/(variant==='residence'?.336:.41)));
  return {stone,trim,plinth,roof,glass,rows};
}

function frontOf(art:SiteArt,block:CampusBlock,door:Door) {
  const [x,z,nx,nz]=door;
  return walls(art,block.outline).reduce((best,wall)=>{
    const distance=(face:typeof wall)=>{
      const [a,,b]=face.point(.5,0);
      return Math.hypot(a-x,b-z)-2*(face.nx*nx+face.nz*nz);
    };
    return distance(wall)<distance(best)?wall:best;
  });
}

function dip(q:Yard,rise:number,span:number,y:number) {
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const x=side*(span*.44),v=.30+i*.075;
      q.box(x,v,.027,.027,.12,y-.035+i*rise/5,'#68716a');
    }
  }
}

function plaque(art:SiteArt,q:Yard,title:string,y:number,w:number,blue=false,offset=.14) {
  if(!title)return;
  q.box(0,offset,w,.04,.095,y,blue?'#537381':'#8f8371');
  const faces=walls(art,q.rectangle(0,offset,w,.04));
  const [a,b]=q.at(0,0),[x,z]=q.at(0,1);
  word(edgeFacing(faces,x-a,z-b),title,.5,y+.047,Math.min(.016,w/(title.length*6.1)),'#ede4ce');
}

function* entrance(art:SiteArt,block:CampusBlock,type:string,label:string,style:Style) {
  const door=block.door;
  if(!door)return;
  const [x,z,nx,nz,edge,space]=door;
  const [a,b]=middle(block.outline),y=art.floor(a,b)+.09;
  const q=yard(art,x,z,-Math.atan2(nx,nz));
  const height=block.height;
  const w=Math.min(2.58,edge*.75);
  const depth=Math.min(.58,space*.40);
  const level=y+.195;
  const foot=Math.min(level-.045,q.grade(0,depth+.27)+.085);
  const run=Math.min(.64,space*.38);
  const lobbyHeight=Math.min(.46,height*.57);
  if(w<.34)return;
  const glassEntry=(wide:number,v:number,h=lobbyHeight,Y=level)=>{
    q.box(0,v,wide,.031,h,Y,style.glass,'glass');
    for(const u of [-.49,-.177,.177,.49])q.box(u*wide,v+.02,.031,.038,h,Y,style.trim);
  };
  if(type==='research'){
    const width=1.75;
    q.box(0,.07,width+.39,.135,height*.93,y+.17,'#a47764','architectural');
    for(let i=0;i<4;i++){
      const low=y+.24+i*(height-.32)/4;
      q.box(0,.157,width,.052,(height-.41)/4,low,'#557b86','glass');
      for(const j of [-2,-1,0,1,2])q.box(j*width*.215,.188,.023,.03,(height-.41)/4,low,'#909f96');
    }
    q.box(0,.16,width+.42,.31,.11,y+height*.82,'#c4a593');
    for(const u of [-.33,.33])art.uplight(...q.at(u*width,.62),2.4,9);
    plaque(art,q,label,y+height*.835,width+.21,true,.329);
    wideSteps(art,q,0,.61,width,Math.max(.078,level-foot),.57,foot,stonePath,7);
    dip(q,level-foot,width,foot+.095);
  }else if(type==='administration'){
    const width=Math.max(w,.94),peak=y+height+.39;
    q.box(0,.013,width+.14,.40,height+.40,y,'#d2be9c','architectural');
    for(const u of [-.34,0,.34]){
      const xx=u*width;
      for(let i=0;i<3;i++)q.box(xx,.225,width*.23,.038,.15,y+.45+i*.275,'#65756a','glass');
      const [X,Z]=q.at(xx,.23);
      art.arch(X,Z,peak-.17,width*.275,.20,q.angle,'#e6d4b6',false);
      q.box(xx-width*.136,.23,.045,.075,height+.19,y+.15,'#e0cdad');
    }
    if(depth>.12){
      q.box(0,depth*.47,width+.52,depth,.091,level+.43,'#a99c85');
      for(const s of [-1,1])flutedColumn(art,...q.at(s*width*.54,depth*.78),level,.45,.055,style.trim);
    }
    plaque(art,q,label,level+.453,width+.44,true,depth);
    glassEntry(width*.62,.227,.37);
    wideSteps(art,q,0,Math.max(depth+.20,.45),width*.85,Math.max(.061,level-foot),Math.max(run,.25),foot,stonePath,6);
  }else if(type==='ncam'){
    const [X,Z]=frame(block.outline).at(0,-.1);
    art.cylinder(X,Z,.55,.105,y+height,'#d7d0ba',24);
    art.dome(X,Z,.49,.24,y+height+.10,'#c7c3b2',false);
    const width=Math.max(w,1);
    q.box(0,depth*.54,width+.16,depth+.09,.092,level+.53,style.trim);
    for(const s of [-1,1])for(const u of [.16,.40])flutedColumn(art,...q.at(s*width*u,depth*.77),level,.54,.047,style.trim);
    glassEntry(width*.57,.071,.44);
    plaque(art,q,label,level+.538,width,true,depth+.068);
    wideSteps(art,q,0,depth+run*.75,width,Math.max(.047,level-foot),run,foot,stonePath,6);
  }else if(type==='technology'){
    q.box(0,depth*.5,w+.31,depth,.066,level+.45,style.trim);
    for(let i=0;i<8;i++){
      const u=-w*.5+i*w/7;
      q.box(u,depth,w/7,.029,.036,level+.48+i%2*.049,i%2?'#a18970':'#c5aa87');
    }
    glassEntry(w*.62,.044);
    plaque(art,q,label,level+.51,w+.16,true,depth+.027);
    wideSteps(art,q,0,depth+run*.64,w*.88,Math.max(.049,level-foot),run,foot,stonePath,6);
  }else if(type==='mosque'){
    const f=frame(block.outline);
    art.cylinder(f.x,f.z,.18,.079,y+height,style.trim,16);
    art.dome(f.x,f.z,.163,.144,y+height+.078,'#8eaa83',false);
    for(const s of [-1,1]){
      const [X,Z]=q.at(s*w*.54,.03);
      art.cylinder(X,Z,.044,.39,y+height-.1,style.trim,8,.036);
      art.dome(X,Z,.048,.067,y+height+.27,'#87a07c',false);
    }
    const shell=yard(art,...q.at(0,.071),q.turn);
    openArch(art,shell,w*.88,w*.61,level,.24,.30,.10,style.trim,'#b1bea0');
    glassEntry(w*.58,.033,.215);
  }else{
    const v=Math.min(depth,.48);
    if(v>.08){
      q.box(0,v*.48,w+.17,v+.07,.058,level+lobbyHeight,style.trim);
      for(const s of [-1,1])q.box(s*w*.45,v*.77,.075,.087,lobbyHeight,level,style.stone);
    }
    glassEntry(w*.65,.055);
    plaque(art,q,label,level+lobbyHeight+.009,w+.08,['physical','library','police','controller'].includes(type),v+.042);
    if(run>.10)wideSteps(art,q,0,v+run*.65,w*.83,Math.max(.045,level-foot),run,foot,stonePath,type==='controller'?6:4);
    if(type==='controller')dip(q,level-foot,w,foot+.082);
  }
  if(space>1.12&&type!=='shrine'&&type!=='mosque'){
    for(const s of [-1,1]){
      const [X,Z]=q.at(s*(w*.63+.12),depth*.82),ground=art.floor(X,Z);
      art.cylinder(X,Z,.095,.08,ground+.074,'#b8a391',10,.107);
      art.rock(X,Z,.12,.12,ground+.141,'#70845e');
    }
  }
  yield;
}

function paths(art:SiteArt,paths:CampusSurvey['paths'],style=stonePath) {
  for(const [line,width] of paths)art.path(line,width,.115,style);
}

function* academicSite(art:SiteArt,data:CampusSurvey) {
  for(const [i,block] of data.blocks.entries()){
    const style=blockStyle(data.style,block);
    const front=block.door?frontOf(art,block,block.door):undefined;
    yield* academicBlock(art,block,style,front);
    if(i===0)yield* entrance(art,block,data.style,data.sign??'',style);
    const [x,z]=middle(block.outline);
    const roofY=art.floor(x,z)+.09+block.height;
    const f=frame(block.outline);
    if(f.w>.83&&f.d>.69&&pointInPolygon(f.x,f.z,block.outline)&&!block.courts.some(p=>pointInPolygon(f.x,f.z,p))){
      if(data.style==='quarters'){
        const roof=yard(art,f.x,f.z,-f.angle);
        gable(art,roof,0,0,Math.min(f.w*.81,1.1),Math.min(f.d*.78,.82),roofY,.095,'#a6957d','#9a886f',.14);
      }else if(data.style!=='ncam')art.box(f.x,f.z,.22,.23,.071,roofY,'#aaa28f',f.angle);
    }
    for(const court of block.courts){
      art.grade(court,.067,'#929779');
      const g=frame(court);
      if(g.d>1.35&&pointInPolygon(g.x,g.z,court))art.tree(g.x,g.z,.62,trees[i%trees.length]);
    }
    yield;
  }
  paths(art,data.paths);
}

function* woodland(art:SiteArt,data:CampusSurvey) {
  for(const [i,[x,z,size,tint]] of (data.trees??[]).entries()){
    const crown=size*(i%5===0?1.19:1.06);
    art.tree(x,z,crown,trees[tint],false,'canopy');
    if(i%3!==0){
      const low=art.floor(x,z);
      art.rock(x+.24,z-.13,size*.46,size*.36,low+size*.54,trees[(tint+1)%6],i*1.6,'canopy');
      if(i%4===0)art.rock(x-.28,z+.12,size*.31,size*.22,low+size*.56,trees[(tint+4)%6],i*.8,'canopy');
    }
    if(i%20===19)yield;
  }
}

function* boundary(art:SiteArt,data:CampusSurvey) {
  const style=data.wall??'verge';
  for(const road of data.roadsides??[]){
    if(style==='verge'){
      art.path(road,.22,.053,'#8d9070');
      yield;
      continue;
    }
    const wall=style==='red-stone'?'#976857':'#aaa08a';
    const cap=style==='red-stone'?'#b39982':'#c0b49a';
    for(const [i,b] of road.slice(1).entries()){
      const a=road[i],span=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const count=Math.ceil(span/1.42);
      for(let j=0;j<count;j++){
        const at=(t:number):MapPoint=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
        const p=at(j/count),q=at((j+1)/count),yp=art.floor(...p),yq=art.floor(...q);
        const h=style==='red-stone'?.24:.21;
        art.beam([p[0],yp+.095,p[1]],[q[0],yq+.095,q[1]],.124,wall,h);
        art.beam([p[0],yp+h-.018,p[1]],[q[0],yq+h-.018,q[1]],.155,cap,.041);
        if(j%2===0)art.box(...p,.155,.163,h+.036,yp-.035,cap);
      }
      yield;
    }
    const p=road.at(-1)!;
    art.box(...p,.156,.163,.25,art.floor(...p)-.031,cap);
  }
}

function* amphitheatre(art:SiteArt) {
  // The rectangular roof and the stepped, fan-shaped seating have independent footprints.
  const q=yard(art,700.37,-117.13,.32);
  const stage=yard(art,701.19,-119.07,.32);
  const y=stage.grade(0,0)+.10;
  art.grade(q.rectangle(0,.22,4.1,4.4),.047,'#ae9d86');
  stage.box(0,0,3.60,1.26,.16,y,'#ad9882');
  for(const x of [-1.67,1.67])stage.box(x,-.21,.09,.098,.56,y+.12,'#bca690');
  stage.box(0,-.13,3.72,.93,.10,y+.70,'#c0b9a8');
  stage.box(0,-.58,3.43,.099,.46,y+.22,'#998470');
  for(let i=0;i<11;i++){
    const v=-.90+.236*i;
    const rr=1.77+.031*i;
    const row=yard(art,...q.at(0,v),q.turn);
    for(const side of [-1,1]){
      const at=side*(rr*.51+.087),low=row.grade(at,0)-.024;
      const top=Math.max(low+.056,y+.08+i*.027);
      row.box(at,0,rr-.063,.244,top-low,low,i%3===0?'#a47d67':'#a98874');
      row.box(at,.077,rr-.049,.038,.018,top,'#c29d83');
    }
    if(i%4===3)yield;
  }
  art.path([q.at(0,1.74),q.at(0,2.06),[699.88,-114.49],[698.43,-113.45],[697.07,-113.23]],.34,.105,stonePath);
  for(const [x,z] of [[698.13,-115.46],[701.66,-115.05],[698.25,-118.12]])poleLight(art,x,z,.41);
}

function* park(art:SiteArt,data:CampusSurvey) {
  const boundary=data.parcel!;
  const f=frame(boundary),rx=f.w*.47,rz=f.d*.47;
  const edge=oval(f.x,f.z,rx,rz,46,f.angle);
  const turf=oval(f.x,f.z,rx*.91,rz*.91,46,f.angle);
  const hub=oval(f.x,f.z,.66,.66,20);
  art.grade(turf,.066,'#829465');
  art.path([...edge,edge[0]],.31,.108,'#beb096');
  art.path([...hub,hub[0]],.23,.114,'#c4b49a');
  const fence=oval(f.x,f.z,rx+.23,rz+.19,48,f.angle);
  for(const [i,a] of fence.entries()){
    if(i%12===0||i%12===11)continue;
    const b=fence[(i+1)%fence.length],p=art.floor(...a),q=art.floor(...b);
    art.beam([a[0],p+.115,a[1]],[b[0],q+.115,b[1]],.074,'#b2a387',.11);
    art.beam([a[0],p+.258,a[1]],[b[0],q+.258,b[1]],.021,iron);
    art.box(...a,.048,.05,.233,p+.047,iron);
  }
  for(const ray of [0,Math.PI/2,Math.PI,Math.PI*1.54]){
    const u=Math.sin(ray),v=Math.cos(ray);
    art.path([f.at(u*.65,v*.65),f.at(u*rx,v*rz)],.24,.110,'#b8a98d');
  }
  for(let i=0;i<edge.length;i++){
    const angle=i/edge.length*Math.PI*2;
    if(Math.abs(Math.sin(angle))<.22||Math.abs(Math.cos(angle))<.19)continue;
    const [x,z]=f.at(Math.cos(angle)*rx*.84,Math.sin(angle)*rz*.84);
    if(i%2===0)art.tree(x,z,.53+(i%5)*.077,trees[i%6],i%9===0);
    if(i%6===2)poleLight(art,x,z,.39);
    if(i%8===3)art.box(x,z,.22,.065,.067,art.floor(x,z)+.043,'#96866b',-angle);
    if(i%4===3)yield;
  }
  for(const [u,v] of [[-1.65,1.18],[1.63,-1.36],[-1.42,-1.62]]){
    const [x,z]=f.at(u,v),g=art.floor(x,z);
    art.tree(x,z,.54,'#648360',true);
    art.rock(x+.21,z,.14,.14,g+.041,'#7b8b5d');
  }
}

function* sports(art:SiteArt) {
  const q=yard(art,710.45,-208.1,-.035);
  const w=8.01,straight=6.95;
  const field:Ring=[[690.91,-211.50],[691.99,-214.0],[696.12,-216.12],[700.28,-217.43],
    [703.82,-215.61],[705.87,-210.83],[705.52,-205.17],[703.43,-201.05],[699.02,-201.69],
    [694.80,-203.12],[692.09,-207.16]];
  art.grade(field,.061,'#b2a07b');
  art.path([[693.84,-209.22],[698.67,-206.77],[703.04,-205.89]],.17,.076,'#ab9876');
  const ring=(pad:number):Ring=>{
    const out:Ring=[];
    for(const side of [-1,1])for(let i=0;i<=20;i++){
      const th=(i/20+(side+1)/2)*Math.PI;
      out.push(q.at(Math.cos(th)*(w/2+pad),side*-straight/2+Math.sin(th)*(w/2+pad)));
    }
    return out;
  };
  const outside=ring(.10),track=ring(-.04),inside=ring(-.76);
  art.grade(outside,.061,'#a69a7e');
  art.grade(track,.075,'#a97967',[inside]);
  art.grade(inside,.065,'#a39572');
  for(let j=0;j<6;j++){
    const lane=ring(-.13-j*.11);
    art.path([...lane,lane[0]],.019,.088,'#cbb59d');
    yield;
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++)poleLight(art,...q.at(s*(w/2+.23),-3.79+i*2.45),.53);
  }
  const courts=yard(art,718.66,-198.72,.39);
  for(let i=0;i<3;i++){
    const u=(i-1)*1.11;
    const playing=courts.rectangle(u,0,.91,1.75),border=courts.rectangle(u,0,1.07,1.95);
    art.grade(border,.078,'#839371');
    art.grade(playing,.087,'#66838a');
    art.path([...playing,playing[0]],.022,.103,'#d4d5bc');
    art.path([courts.at(u-.45,0),courts.at(u+.45,0)],.023,.105,'#d7d6be');
    const p=courts.at(u-.49,0),v=courts.at(u+.49,0);
    art.beam([p[0],art.floor(...p)+.145,p[1]],[v[0],art.floor(...v)+.145,v[1]],.018,iron);
  }
  yield;
}

function* pushpak(art:SiteArt) {
  const perimeter:Ring=[[584,-16.8],[586.2,-18.04],[589.8,-16.53],[591.2,-14.0],[592,-11.3],
    [589.5,-9.98],[587.41,-10.13],[586.3,-10.55],[584.5,-12.42],[583.77,-14.78]];
  art.grade(perimeter,.056,'#b2a381');
  art.path([[587.34,-14.22],[588.51,-13.37]],.19,.075,'#c0b397');
  art.path([...perimeter,perimeter[0]],.048,.071,'#bbaa89');
  yield;
}

function* buildCampusSite(art:SiteArt,_unused:unknown,site:CitySite) {
  const data=sites[site.key.slice('ou-campus:'.length)];
  switch(data.style){
    case 'woodland': yield* woodland(art,data); break;
    case 'boundary': yield* boundary(art,data); break;
    case 'nagaiah-amphitheatre': yield* amphitheatre(art); break;
    case 'kakateeya-park': yield* park(art,data); break;
    case 'c-grounds': yield* sports(art); break;
    case 'pushpak-ground': yield* pushpak(art); break;
    case 'oxygen-park': paths(art,data.paths,'#aa9c7e'); break;
    default: yield* academicSite(art,data);
  }
}

export const osmaniaCampusBuilders=Object.fromEntries(Object.keys(sites).map(key=>['ou-campus:'+key,buildCampusSite]));

