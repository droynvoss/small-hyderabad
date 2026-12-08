import { pointInPolygon, seededRandom } from './geo.mjs';
import { doorOn, flutedColumn, wideSteps, yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { exterior, frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const granite='#b9a991', trim='#d9cab0', pathStone='#baa88e';
const foliage=['#597656','#65825a','#71885e','#718962','#536e55'];
const faceAngle=(x:number,z:number)=>Math.atan2(x,z);

function retainingEdge(art:SiteArt,a:MapPoint,b:MapPoint,height:number,color:string) {
  const chunks=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.05);
  for(let i=0;i<chunks;i++){
    const at=(t:number):MapPoint=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    const p=at(i/chunks),q=at((i+1)/chunks);
    const y=art.floor(...p),top=art.floor(...q);
    art.beam([p[0],y+height*.40,p[1]],[q[0],top+height*.40,q[1]],.12,color,height);
    art.beam([p[0],y+height*.87,p[1]],[q[0],top+height*.87,q[1]],.15,trim,.045);
  }
}

function* plantGrove(art:SiteArt,area:Ring,paths:Ring[],count:number,seed:number) {
  const rand=seededRandom(seed);
  const l=Math.min(...area.map(p=>p[0])),r=Math.max(...area.map(p=>p[0]));
  const t=Math.min(...area.map(p=>p[1])),b=Math.max(...area.map(p=>p[1]));
  const segments=paths.flatMap(path=>path.slice(1).map((p,i)=>[path[i],p]));
  const clear=(x:number,z:number)=>segments.every(([a,b])=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
    return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)>.62;
  });
  const planted:MapPoint[]=[];
  for(let i=0;i<count*5&&planted.length<count;i++){
    const x=l+(r-l)*rand(),z=t+(b-t)*rand();
    if(!pointInPolygon(x,z,area)||!clear(x,z)||planted.some(([a,b])=>Math.hypot(x-a,z-b)<.64))continue;
    planted.push([x,z]);
    const base=art.floor(x,z),height=.43+rand()*.87,color=foliage[Math.floor(rand()*foliage.length)];
    art.tree(x,z,height,color);
    art.rock(x+.11,z-.09,height*.27,height*.32,base+height*.56,color,i*.72);
    if(planted.length%12===0)yield;
  }
}

export function* artsGrounds(art:SiteArt) {
  // The entrance, divided axial beds, and the University Road turn-off share the same axis.
  const court:Ring=[[649.34,-151.03],[652.13,-152.66],[654.11,-153.87],[658.25,-155.04],
    [659.73,-153.12],[659.56,-151.69],[660.30,-147.95],[660.00,-145.52],[660.61,-142.9],
    [658.60,-145.05],[655.63,-145.29],[652.48,-146.20],[649.42,-148.85]];
  const lawnWest:Ring=[[651.25,-149.36],[654.02,-150.47],[655.60,-147.16],[654.66,-146.79],[652.81,-147.05]];
  const lawnEast:Ring=[[655.07,-151.24],[658.07,-152.64],[658.92,-151.35],[659.08,-148.67],
    [658.47,-146.74],[657.75,-147.50]];
  art.grade(court,.073,'#b3a795',[lawnWest,lawnEast]);
  for(const lawn of [lawnWest,lawnEast]){
    art.grade(lawn,.072,'#829461');
    art.path([...lawn,lawn[0]],.085,.096,'#c2b495');
    yield;
  }
  const axis=yard(art,656.31,-148.94,-.505);
  for(const side of [-1,1]){
    const bed=axis.rectangle(side*.24,0,.38,3.62);
    art.grade(bed,.100,'#748458');
    art.path([...bed,bed[0]],.041,.129,'#c0b397');
    for(let i=0;i<11;i++){
      const [x,z]=axis.at(side*.24,-1.60+i*.32);
      art.rock(x,z,.12,.073+(.025*(i%3)),art.floor(x,z)+.118,foliage[i%foliage.length],i);
    }
  }
  for(const [x,z] of [[653.46,-147.89],[658.52,-150.78]]){
    const y=art.floor(x,z);
    art.cylinder(x,z,.26,.078,y+.018,trim,14);
    art.cylinder(x,z,.20,.043,y+.077,'#8e9d76',14);
    art.cylinder(x,z,.067,.080,y+.099,'#c4ba9d',9);
    art.tree(x-.55,z+.12,.72,'#68865e',true);
  }
  for(const [x,z] of [[649.17,-150.35],[651.87,-148.13],[654.30,-146.39],[659.12,-145.19],[659.16,-151.97]])poleLight(art,x,z,.41);
  for(const [a,b] of [[[649.54,-150.96],[652.05,-152.43]],[[654.72,-153.91],[658.44,-155.50]]] as [MapPoint,MapPoint][]){
    retainingEdge(art,a,b,.17,granite);
  }
  const approaches:Ring[]=[[[649.4,-150.5],[654.5,-152.9],[659.8,-155.32]],[[659.08,-151.72],[659.86,-146.97],[660.61,-142.9]]];
  yield* plantGrove(art,[[658.05,-157.57],[658.84,-157.21],[660.22,-154.41],[660.75,-151.95],
    [660.63,-149.74],[659.79,-150.19],[659.49,-153.65],[658.20,-155.98]],approaches,11,1454);
  yield* plantGrove(art,[[643.10,-148.63],[644.94,-147.97],[650.51,-148.46],[652.37,-145.45],
    [652.00,-142.96],[648.15,-142.63],[646.26,-143.69],[643.06,-145.63]],approaches,24,1974);
}

export function* universityLibrary(art:SiteArt,outline:Ring,height:number) {
  const f=frame(outline),face=edgeFacing(walls(art,outline),.94,.34);
  const base=art.floor(f.x,f.z)+.10, top=base+height, roof='#b8b1a0';
  const low=Math.min(...exterior(outline).map(p=>art.floor(...p)))-.09;
  art.prism(outline,low,base-low,granite,trim);
  art.prism(outline,base,height,'#c7baa0',roof);
  roofEdge(art,outline,top,trim,.073);
  for(const wall of walls(art,outline)){
    if(wall.length<.44)continue;
    wall.ledge(0,1,base+.37,base+.42,.049,'#ded1b6');
    wall.ledge(0,1,top-.16,top-.105,.049,trim);
    const bays=Math.max(1,Math.round(wall.length/.34));
    for(let i=0;i<bays;i++){
      if(wall.nx>.9&&wall.length>2.5&&i>bays*.24&&i<bays*.76)continue;
      const t=(i+.5)/bays;
      for(let row=0;row<3;row++){
        const y=base+.11+row*.41;
        wall.panel(t-.34/bays,t+.34/bays,y,y+.23,trim,'solid',.015);
        wall.panel(t-.26/bays,t+.26/bays,y+.022,y+.208,'#637670','glass',.024);
        wall.panel(t-.032/bays,t+.032/bays,y+.014,y+.218,'#958d76','solid',.029);
      }
    }
    yield;
  }
  const [x,,z]=face.point(.5,base,.064),q=yard(art,x,z,-faceAngle(face.nx,face.nz));
  const width=Math.min(3.0,face.length*.91);
  q.box(0,.10,width,.29,1.46,base,'#d4c6a9');
  q.box(0,.259,width*.78,.034,.98,base+.14,'#797c69');
  for(const side of [-1,1]){
    const [a,b]=q.at(width*.33*side,.34);
    flutedColumn(art,a,b,base+.045,1.24,.125,'#dfd5bd','#e3d7bd');
    for(let i=0;i<7;i++)q.box(side*width*(.19+i*.017),.281,.015,.015,.72,base+.34,'#b2a78c');
  }
  q.box(0,.29,width*.36,.043,.65,base+.125,'#566a66','glass');
  q.box(0,.323,.027,.019,.60,base+.142,'#bab19b');
  q.box(0,.31,width+.15,.61,.089,base+1.34,trim);
  const panel=edgeFacing(walls(art,q.rectangle(0,.305,width,.079)),face.nx,face.nz);
  word(panel,'UNIVERSITY LIBRARY',.50,base+1.224,.016,'#675e4f');
  const foot=q.at(0,1.29),start=q.at(0,.35);
  const landing=Math.min(base-.05,art.floor(...foot)+.031),climb=base-landing+.10;
  wideSteps(art,q,0,1.25,width*.90,climb,.96,landing,'#cabcaa',9);
  for(const side of [-1,1]){
    const a=q.at(width*.48*side,.34),b=q.at(width*.48*side,1.38);
    art.beam([a[0],base+.18,a[1]],[b[0],landing+.153,b[1]],.094,'#bf9891',.10);
  }
  const approach:Ring=[start,foot,[647.05,-134.62],[651.22,-133.02]];
  art.path(approach,.58,.053,'#c6b89c');
  for(const [a,b] of [[[646.38,-135.23],[651.03,-133.39]],[[646.3,-133.84],[650.41,-132.06]]] as [MapPoint,MapPoint][])
    retainingEdge(art,a,b,.13,'#a89c87');
  for(const [i,[u,v]] of [[-1.7,1.52],[2,1.6],[-1.8,2.08],[1.7,2.7]].entries())art.tree(...q.at(u,v),.67+i*.13,foliage[i]);
  yield* plantGrove(art,[[646.81,-137.09],[648.90,-136.42],[652.10,-134.13],[650.96,-134.14],
    [648.49,-134.87],[646.71,-135.57]],[approach],12,9454);
  yield* plantGrove(art,[[641.43,-131.33],[643.63,-131.68],[646.98,-132.83],[650.92,-132.43],
    [651.36,-130.15],[647.82,-128.92],[644.75,-129.43]],[approach],21,9462);
}

export function* universityLaw(art:SiteArt,outline:Ring,approach:MapPoint) {
  const f=frame(outline);
  const face=edgeFacing(walls(art,outline),approach[0]-f.x,approach[1]-f.z);
  const y=art.floor(f.x,f.z)+.07,h=1.01;
  const cream='#d1b483',gold='#cfaf7d';
  art.prism(outline,y-.15,h+.15,cream,'#a9a496');
  for(const wall of walls(art,outline)){
    if(wall.length<.34)continue;
    wall.ledge(0,1,y+.23,y+.262,.068,'#c0a377');
    const bays=Math.max(1,Math.floor(wall.length/.51));
    for(let j=0;j<bays;j++){
      const t=(j+.5)/bays;
      if(wall===face&&Math.abs(t-.5)<.28)continue;
      wall.panel(t-.285/bays,t+.285/bays,y+.33,y+.69,'#dec396','solid',.023);
      wall.panel(t-.235/bays,t+.235/bays,y+.37,y+.64,'#697569','glass',.028);
      wall.panel(t-.026/bays,t+.026/bays,y+.36,y+.65,'#bfa479','solid',.034);
      wall.ledge(t-.28/bays,t+.28/bays,y+.327,y+.353,.073,'#d0b685');
    }
    yield;
  }
  roofEdge(art,outline,y+h,'#e1c69b',.079);
  const [x,,z]=face.point(.5,y,.17),q=yard(art,x,z,-faceAngle(face.nx,face.nz));
  const width=Math.min(2.35,face.length*.91);
  q.box(0,0,width,.58,1.31,y,'#dabb90');
  const front=edgeFacing(walls(art,q.rectangle(0,0,width,.58)),face.nx,face.nz);
  doorOn(art,front,.5,y+.095,width*.66,1.04,'#ba996d','#977b60');
  doorOn(art,front,.5,y+.123,width*.41,.66,'#d6b994','#685449');
  for(const t of [.31,.5,.69])doorOn(art,front,t,y+.827,.107,.17,gold,'#716a54');
  front.ledge(0,1,y+1.119,y+1.159,.084,gold);
  front.ledge(0,1,y+1.26,y+1.32,.104,'#e4c99e');
  word(front,'UNIVERSITY COLLEGE OF LAW',.5,y+1.178,.013,'#675949');
  const lane=q.at(0,1.30),landing=Math.min(y,art.floor(...lane)+.041);
  wideSteps(art,q,0,.67,width*.56,y-landing+.112,.39,landing,trim,4);
  art.path([q.at(0,.48),lane,approach],.40,.055,pathStone);
  const island:Ring=[[643.60,-118.03],[643.95,-118.52],[644.35,-118.48],[644.54,-118.21],
    [644.90,-116.56],[644.67,-116.18],[644.14,-116.04],[643.68,-116.33]];
  art.grade(island,.049,'#839563');
  art.path([...island,island[0]],.062,.067,'#b2ab93');
  for(const [a,b] of [[643.96,-118.10],[644.30,-117.32],[644.57,-116.64]])
    art.rock(a,b,.198,.125,art.floor(a,b)+.05,'#6d8559');
  const walk:Ring=[q.at(0,.48),lane,approach];
  yield* plantGrove(art,[[639.71,-120.83],[640.68,-120.02],[642.38,-119.53],[641.93,-118.39],
    [640.32,-117.79],[639.35,-118.63]],[walk],13,3434);
  yield* plantGrove(art,[[646.58,-120.12],[648.47,-120.23],[649.14,-119.68],[648.53,-118.79],
    [646.43,-118.24],[645.52,-119.04]],[walk],13,3404);
  for(const u of [-.72,.72]){
    const [a,b]=q.at(u,1.05);
    for(let i=0;i<9;i++){
      const angle=i*Math.PI*2/9,ground=art.floor(a,b)+.05;
      art.surface([[a-.018,ground,b],[a+.018,ground,b],[a+Math.cos(angle)*.225,ground+.13,b+Math.sin(angle)*.225]],'#607554');
    }
  }
}

export function* landscapeGarden(art:SiteArt) {
  const gardenEntry:Ring=[[661.05,-124.30],[663.24,-124.90],[666.13,-126.73],[670.53,-124.55],
    [674.42,-121.18],[678.57,-120.20],[683.32,-118.92],[687.08,-116.02],[694.24,-113.11]];
  const pondTrail:Ring=[[664.92,-126.06],[666.77,-130.55],[670.20,-131.06],[672.52,-134.64],
    [674.84,-134.10],[676.86,-131.36],[678.99,-128.58],[682.36,-126.43],[685.10,-123.67],[685.00,-121.02],[683.32,-118.92]];
  const secondary:Ring=[[654.65,-108.67],[658.06,-112.23],[661.14,-116.56],[664.68,-119.58],[668.06,-122.13],[674.42,-121.18]];
  const paths=[gardenEntry,pondTrail,secondary];
  // The roadside garden edge is a low clipped hedge with breaks at the real paths.
  for(const line of [
    [[663.45,-142.20],[663.18,-137.46],[661.90,-133.67],[661.02,-131.54],[660.63,-129.54],[660.23,-127.78]],
    [[659.69,-125.63],[659.36,-124.74],[658.30,-122.99],[657.25,-121.63],[655.98,-119.94]],
    [[655.22,-119.03],[653.35,-117.42],[653.16,-115.24],[654.31,-112.60]],
    [[655.38,-111.07],[658.77,-107.61],[661.42,-105.97],[662.47,-104.87]],
    [[663.53,-103.76],[666.43,-100.73],[670.56,-96.36],[674.14,-92.45]],
    [[674.99,-92.68],[678.22,-96.44],[681.04,-102.38],[683.52,-108.13],[686.36,-113.81]],
    [[690.27,-121.39],[693.33,-127.84],[696.28,-134.88],[688.22,-137.98],[681.14,-140.86],
      [670.55,-142.77],[663.45,-142.20]],
  ] as Ring[]){
    art.path(line,.152,.055,'#b1a997');
    for(const [i,b] of line.slice(1).entries()){
      const a=line[i],count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.147);
      for(let j=0;j<count;j++){
        const t=(j+.5)/count,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
        art.rock(x,z,.104,.077,art.floor(x,z)+.041,j%3===0?'#69845d':'#728d62',i+j*.67);
      }
      yield;
    }
  }
  for(const path of paths){
    art.path(path,.43,.043,'#b9a485');
    art.path(path,.29,.052,'#c2b092');
    yield;
  }
  for(const points of [
    [[679.33,-122.69],[684.02,-121.54],[683.24,-118.50],[679.07,-119.03]],
    [[678.84,-118.39],[683.31,-117.83],[682.10,-115.87],[678.55,-116.51]],
    [[665.49,-126.33],[668.58,-125.45],[677.36,-121.39],[676.97,-121.03],[668.29,-124.88],[665.50,-125.83]],
  ] as Ring[]){
    art.grade(points,.057,'#869866');
    art.path([...points,points[0]],.076,.082,'#b0a48a');
  }
  for(const [x,z,w,d] of [[661.52,-127.52,.32,.49],[664.51,-126.84,.45,.28],[675.8,-121.13,.57,.29],[682.2,-125.91,.52,.21]]){
    art.grade(oval(x,z,w,d,13),.067,'#8b9e6c');
    for(const side of [-1,1])art.tree(x+side*.18,z,.41,'#728956',true);
  }
  for(const [x,z] of [[664.01,-125.69],[674.83,-121.63],[681.84,-119.62],[686.62,-117.35],[692.94,-114.28]]){
    const y=art.floor(x,z);
    poleLight(art,x,z,.45);
    art.box(x+.24,z,.26,.099,.041,y+.089,'#947b63');
    for(const side of [-1,1])art.box(x+.24+side*.083,z,.039,.082,.089,y,'#a59e87');
  }
  yield* plantGrove(art,[[653.17,-117.08],[655.45,-120.86],[662.61,-126.03],[671.21,-124.06],
    [677.08,-122.46],[677.10,-119.04],[681.29,-116.02],[676.00,-110.76],[669.58,-105.71],[660.18,-108.42]],paths,74,4471);
  yield* plantGrove(art,[[670.53,-141.85],[681.12,-142.50],[690.23,-139.47],[695.62,-134.73],[692.54,-125.94],
    [687.30,-121.24],[684.79,-124.87],[684.19,-128.67],[684.03,-140.45],[675.65,-140.81]],paths,71,4472);
  const terraces=yard(art,700.04,-116.55,.359);
  const paving=terraces.rectangle(0,-.58,4.30,1.62);
  art.grade(paving,.067,'#b9ae96');
  const rowLevel=terraces.grade(0,0)+.093;
  for(let i=0;i<11;i++){
    const v=.20+i*.193;
    for(const side of [-1,1]){
      const [x,z]=terraces.at(side*1.02,v),ground=art.floor(x,z)-.016;
      const top=Math.max(ground+.049,rowLevel+i*.043);
      terraces.box(side*1.02,v,1.83,.193,top-ground,ground,i%3===0?'#a37d68':'#b08b74');
      terraces.box(side*1.02,v+.060,1.83,.028,.019,top-.006,'#c29e81');
    }
    if(i%4===3)yield;
  }
  art.path([[694.24,-113.11],[697.13,-113.42],[698.57,-113.32],[699.61,-113.71]],.39,.052,pathStone);
  for(let i=1;i<pondTrail.length-3;i++){
    const [x,z]=pondTrail[i], y=art.floor(x,z);
    for(const [j,[dx,dz]] of [[-.29,-.46],[.35,.37],[.55,.20]].entries())
      art.rock(x+dx,z+dz,.15+.12*j,.10+.055*j,y-.018,['#a7a18e','#a19c8d','#aba393'][j],i*.67);
  }
}
