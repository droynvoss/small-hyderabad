import { telanganaThalli } from './telangana-thalli';
import { groundBoundary } from './heritage-ground-models';
import { raceBoundary, raceDirt, raceGate, raceStables, raceTurf } from './heritage-ground-layout';
import raceSurvey from './heritage-ground-survey.json';
export { createRacecourseHorses } from './racecourse-horses';
import type { MapPoint } from './transit-data';
import type { HeritageAddition } from './heritage-addition-places';
import { saidaniStepwellOpening } from './heritage-addition-places';
import { frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { archedWing, doorOn, flutedColumn, gable, openArch, wideSteps, yard, type Yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import shapes from './heritage-addition-outlines.json';
import { hillEntrance, hillFortApproach } from './palace-approach-models';

const outlines=shapes as unknown as Record<keyof typeof shapes,Ring>;
const sandstone='#aa8967', granite='#776b58', dark='#45443d';
const leaf=['#4d6742','#59794b','#657f4d','#516c49'];

function fence(art:SiteArt,path:Ring,height:number,depth:number,wall:string,cap:string,posts=0) {
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,b]=path[i];
    const length=Math.hypot(a-x,b-z),count=Math.ceil(length/1.3);
    for(let j=0;j<count;j++){
      const t0=j/count,t1=(j+1)/count;
      const p:MapPoint=[x+(a-x)*t0,z+(b-z)*t0],q:MapPoint=[x+(a-x)*t1,z+(b-z)*t1];
      const lo=art.floor(...p)-.045,hi=art.floor(...q)-.045;
      const nx=(b-z)/length,nz=(x-a)/length;
      const edge=(v:MapPoint,y:number,width:number):Point3=>[v[0]+nx*width,y,v[1]+nz*width];
      for(const side of [-1,1]){
        const half=depth*.5*side;
        art.surface([edge(p,lo,half),edge(q,hi,half),edge(q,hi+height,half),edge(p,lo+height,half)],wall,'granite');
      }
      const lip=depth*.5+.022;
      art.surface([edge(p,lo+height,lip),edge(q,hi+height,lip),
        edge(q,hi+height,-lip),edge(p,lo+height,-lip)],cap,'granite');
    }
    if(posts){
      const count=Math.max(1,Math.ceil(length/posts));
      for(let j=0;j<count;j++){
        const t=j/count,u=x+(a-x)*t,v=z+(b-z)*t;
        art.box(u,v,depth+.105,depth+.105,height+.065,art.floor(u,v),cap);
      }
    }
  }
}

function rail(art:SiteArt,p:Ring,h:number,color:string,spacing=.48) {
  for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1],[a,b]=p[i];
    const count=Math.max(1,Math.ceil(Math.hypot(a-x,b-z)/spacing));
    let last:Point3|undefined;
    for(let j=0;j<=count;j++){
      const u=x+(a-x)*j/count,v=z+(b-z)*j/count,y=art.floor(u,v),top:Point3=[u,y+h,v];
      if(j<count||i===p.length-1)art.box(u,v,.045,.045,h,y,color);
      if(last)art.beam(last,top,.032,color);
      last=top;
    }
  }
}

function groves(art:SiteArt,layout:MapPoint[],scale=1) {
  for(const [i,[x,z]] of layout.entries()){
    const size=(.62+(i*7%11)*.083)*scale;
    art.tree(x,z,size,leaf[i%leaf.length]);
    if(i%3===1)art.rock(x+.32,z+.22,size*.32,.15,art.floor(x+.32,z+.22),'#657846');
  }
}

function mosque(art:SiteArt,shape:Ring,east:boolean) {
  const [x,z]=middle(shape),y=art.floor(x,z);
  const f=frame(shape),plinth=shape.map(([a,b]):MapPoint=>[x+(a-x)*1.12,z+(b-z)*1.12]);
  const stone=east?'#b2a38a':'#8b7c65',trim=east?'#d4c8a6':'#b9a486';
  const h=east?.64:.82;
  art.prism(plinth,y-.18,.43,granite,'#b1a285',[],'granite');
  art.prism(shape,y+.25,h,stone,'#938a75',[],east?'lime-plaster':'granite');
  const entry=edgeFacing(walls(art,shape),east?1:.35,east?0:-1);
  for(const n of [.21,.50,.79]){
    doorOn(art,entry,n,y+.29,Math.min(.56,entry.length*.245),h*.80,trim,dark);
    entry.ledge(n-.09,n+.09,y+.29+h*.83,y+.33+h*.83,.021,trim);
  }
  entry.ledge(.07,.93,y+.20+h,y+.25+h,.055,trim);
  roofEdge(art,shape,y+.27+h,trim,.067);
  for(const side of [-1,1]){
    const [a,b]=f.at(side*(f.w/2-.10),f.d*.37);
    art.profile(a,b,y+.22+h,[[.16,0],[.15,.08],[.09,.09],[.08,.27],[.12,.30],[.08,.39],[0,.47]],trim,12);
  }
  const [a,,b]=entry.point(.5,y,.21);
  wideSteps(art,yard(art,a,b,Math.atan2(-entry.nx,-entry.nz)),0,.065,entry.length*.82,.26,.42,y-.008,sandstone,4);
}

function* naya(art:SiteArt) {
  const approach:Ring=[[-586,121.4],[-582.4,124.2],[-577.5,127.3],[-575.2,131.1],[-575.31,134.84]];
  art.path(approach,.42,.032,'#aa9572');
  art.path([[-575.31,134.84],[-576.76,135.14]],.4,.038,'#b5a07c');
  art.path([[-568.8,135.1],[-565.6,140],[-563,142.8],[-561.55,145.70]],.36,.036,'#ad9974');
  art.path([[-561.3,158.2],[-557.4,160.8],[-552.5,163.4],[-547,165],[-542,165.8],[-541,167.4]],.48,.035,'#af9a75');
  mosque(art,outlines.mulla,true);
  mosque(art,outlines.mustafa,false);
  const x=-575.305,z=134.836,y=art.floor(x,z);
  art.profile(x,z,y,[[.52,0],[.47,.17],[.46,.48],[.39,.92],[.26,1.24],[.18,1.4]],'#87755d',17,'granite');
  art.arch(x,z+.414,y+.032,.24,.43,0,'#494439',false);
  for(let i=0;i<8;i++){
    const a=i*2.399,length=.71+(i%3)*.16,dx=Math.cos(a)*length,dz=Math.sin(a)*length;
    const joint:Point3=[x+dx*.48,y+1.48+(i%4)*.10,z+dz*.48];
    art.taperedRod([x+dx*.13,y+1.02,z+dz*.12],joint,.131,.055,'#85765d');
    for(const side of [-1,1]){
      const end:Point3=[x+dx*1.26+dz*.28*side,y+1.83+(i%4)*.16,z+dz*1.26-dx*.28*side];
      art.taperedRod(joint,end,.061,.018,'#85765d',7);
      art.ellipsoid(end[0],end[2],end[1]+.095,.38,.28,.33,leaf[(i+side+4)%4],a);
    }
  }
  yield;
  const bx=-561.61,bz=146.63,base=art.floor(bx,bz);
  const curve=oval(bx,bz,1.14,.87,20,-.44).slice(0,14);
  art.prism(curve,base-.64,1.90,'#87796a','#9b8d74',[],'granite');
  fence(art,[[-567.3,136],[-565.8,137.5],[-564.7,139.1],[-563.5,141.0],[-561.3,142.5],[-559.1,145.4],[-558.1,148.8],[-556.8,151.4]],.53,.23,'#8d8069','#a4977e');
  for(const [i,[a,b]] of curve.entries()){
    const [nx,nz]=curve[(i+1)%curve.length];
    if(i%2===0)art.box(a,b,.19,.185,.19,base+1.25,'#9c8d75',Math.atan2(b-nz,nx-a));
    art.beam([a,base+1.245,b],[nx,base+1.245,nz],.108,'#a7977b');
  }
  const s=yard(art,bx-.43,bz-1.55,-.42);
  wideSteps(art,s,0,.74,.55,1.24,1.73,base-.12,'#a7997e',13);
  art.taperedRod([bx-.36,base+1.45,bz-.08],[bx+.30,base+1.51,bz+.18],.075,.057,'#4f5147');
  art.box(bx-.16,bz,.30,.19,.16,base+1.25,'#75705d');
  for(const [i,[a,b]] of [[-561.9,147.7],[-562.9,146.4],[-560.65,146.9],[-564,142.4],[-563.8,140.5],[-563,149.1],[-550,163.5],[-541.8,171.4],[-544.2,167.3]].entries()){
    art.rock(a,b,.22+(i%3)*.17,.23+(i%4)*.12,art.floor(a,b),'#908670',i,'granite');
  }
  groves(art,[[-579,132.3],[-575.4,137.1],[-573.2,133.5],[-570.9,137.1],[-566.4,143.3],[-560.1,149.8],[-556,156.2],[-546,165.6],[-539,171.2]],.94);
}

function vendor(art:SiteArt,s:Yard,u:number,v:number,index:number,covered:boolean) {
  const y=s.grade(u,v), colors=['#d3a451','#a55f36','#b98539','#789347','#c6b261'];
  s.box(u,v,.31,.24,.13,y,'#80674e');
  for(let i=0;i<3;i++){
    const a=u+(i-1)*.097;
    s.box(a,v,.09,.16,.079,y+.125,i===0?'#bd9463':'#a58359');
    for(let j=0;j<4;j++){
      art.ellipsoid(...s.at(a+(j%2-.5)*.036,v+(Math.floor(j/2)-.5)*.066),y+.203,.030,.018,.037,colors[(index+i)%colors.length]);
    }
  }
  if(covered){
    const tint=['#7e9869','#bc9f68','#788e9d','#b38a4f'][index%4];
    for(const du of [-.21,.21])s.box(u+du,v-.12,.024,.024,.255,y,'#666958');
    art.surface([s.point(u-.23,v-.16,y+.263),s.point(u+.23,v-.16,y+.263),
      s.point(u+.23,v+.26,y+.202),s.point(u-.23,v+.26,y+.191)],tint);
  }
}

function* mir(art:SiteArt) {
  const plaza:Ring=[[138.85,443.7],[140,438.1],[148.23,439.57],[147.5,443.65],[147,446.25],[139.47,444.85]];
  art.grade(plaza,.044,'#aa9a80');
  art.path([[138.7,443.68],[140.6,443.50],[143,443.35],[145.7,443.18],[147.58,443.12],[149.5,443.38]],.64,.062,'#c5b49b');
  art.path([[144.05,443.32],[144.30,441.41],[144.68,439.06]],.37,.063,'#b5a588');
  for(const [side,z] of [[-1,-.58],[1,.57]]){
    const s=yard(art,143.9,443.32,-.045);
    for(let i=0;i<14;i++)vendor(art,s,(i-6.5)*.49,z,side===1?i:i+1,true);
  }
  const entry=yard(art,147.63,443.1,Math.PI/2+.11),y=entry.grade(0,0);
  openArch(art,entry,1.47,.94,y,1.08,1.33,.45,'#d2b795','#e4cdae');
  for(const side of [-1,1]){
    for(const v of [-.25,.25])entry.box(side*.616,v,.118,.06,1.26,y,'#c6ab89');
    entry.box(side*.626,0,.29,.49,.091,y+1.39,'#d8c3a1');
    const [x,z]=entry.at(side*.62,0);
    art.profile(x,z,y+1.46,[[.107,0],[.107,.035],[.067,.052],[.078,.102],[.036,.145],[0,.18]],'#d7c1a0',10);
  }
  entry.box(0,0,.92,.46,.09,y+1.39,'#cbb38f');
  yield;
  for(const [x,z,w,d,angle,count] of [[143.42,441.55,5.9,.62,.181,3],[144.12,444.62,5.72,.72,.172,2],[144.46,439.82,5.9,.61,.177,1]]){
    const s=yard(art,x,z,angle),floor=s.grade(0,0);
    for(let i=0;i<count;i++){
      const v=(i-(count-1)/2)*(d+.066),top=floor+.37;
      s.box(0,v,w,d,.052,floor-.015,'#aa9679');
      gable(art,s,0,v,w,d,top,.142,i%2===0?'#788f9b':'#889ca6',i%2===0?'#627c8a':'#758c99');
      for(const edge of [-1,1])for(let j=0;j<=9;j++){
        const u=(j-4.5)*w/9;
        s.box(u,v+edge*(d/2-.032),.038,.038,.39,floor-.018,'#62737a','metal');
        if(edge===1&&j<9)vendor(art,s,u+w/18,v+.03,j+i,false);
      }
    }
  }
  for(const [x,z,w,d,a] of [[140.12,445.88,1.27,.48,.11],[141.57,446,1.72,.49,.1],[143.15,446.39,.71,.64,.16],[142.59,443.5,.44,.26,0]]){
    const s=yard(art,x,z,a),f=s.grade(0,0);
    s.box(0,0,w,d,.27,f-.04,'#a08162');
    gable(art,s,0,0,w+.07,d+.09,f+.25,.071,'#ab9277','#96846e');
  }
}

function* sarathi(art:SiteArt) {
  art.grade([[-248.94,-359],[-239.72,-356.8],[-240.03,-351.8],[-242.1,-349.95],[-247.25,-350.29],[-250.12,-351.35]],.034,'#aaa193');
  art.path([[-239.85,-356.14],[-241.54,-355.33],[-242.65,-354.02],[-244.39,-354.68],[-247.66,-355.3]],.75,.061,'#bdb0a0');
  fence(art,[[-240.38,-357.0],[-243,-357.68],[-246.3,-358.63],[-248.41,-359.05],[-249.6,-355.06],[-250.38,-352.14],[-249.46,-350.82],[-245.36,-349.68],[-242,-349.68],[-240.35,-350.22],[-239.64,-352.24],[-239.19,-354.92]],.24,.105,'#a57563','#c2a48b',1.25);
  rail(art,[[-240.38,-357],[-243,-357.68],[-246.25,-358.62],[-248.37,-359.03]],.43,'#777167',.24);
  const gate=yard(art,-240.06,-356.13,-1.23),gy=gate.grade(0,0);
  for(const d of [-.57,.57]){
    gate.box(d,0,.18,.22,.56,gy,'#985e54');
    gate.box(d,0,.212,.25,.056,gy+.56,'#c5ac85');
  }
  const sign=gate.rectangle(0,0,1.27,.076);
  gate.box(0,0,1.27,.076,.16,gy+.5,'#355978');
  word(edgeFacing(walls(art,sign),.77,.44),'SRI SARATHI STUDIOS',.5,gy+.58,.015,'#dec47b');
  for(const tag of ['studioNorth','studioSouth'] as const){
    const shape=outlines[tag],s=frame(shape),y=art.floor(s.x,s.z),top=y+(tag==='studioNorth'?.94:.72);
    art.prism(shape,y-.22,top-y+.22,'#bcb8a5','#a59f8a',[],'architectural');
    roofEdge(art,shape,top+.018,'#d1c3a4');
    for(let i=0;i<Math.round(s.w/.51);i++){
      const u=(i+.5-Math.round(s.w/.51)/2)*.51;
      art.box(...s.at(u,0),.082,s.d*.90,.035,top+.028,i%2===0?'#c1bcaa':'#99998c',s.angle);
    }
    for(const side of walls(art,shape)){
      const count=Math.floor(side.length/.45);
      for(let i=0;i<count;i++){
        const t=(i+.5)/count,d=.124/side.length;
        side.ledge(t-d,t+d,top-.49,top-.20,.039,'#d1c8b0');
        side.panel(t-d*.74,t+d*.74,top-.445,top-.23,'#686f67','glass',.05);
      }
    }
  }
  yield;
  const s=yard(art,-242.51,-352.8,.38),base=s.grade(0,0);
  for(const [u,v,w,d,h] of [[-.52,0,1.27,1.28,.69],[.39,.06,.92,1.05,.76],[.72,-.36,.56,.59,.49]]){
    const outline=s.rectangle(u,v,w,d);
    art.prism(outline,base-.11,h+.11,'#e2d5bc','#b29b83',[],'lime-plaster');
    roofEdge(art,outline,base+h+.031,'#c3a58a',.073);
    for(const face of walls(art,outline)){
      const count=Math.floor(face.length/.27);
      for(let i=0;i<count;i++){
        const t=(i+.5)/count,q=.064/face.length;
        face.panel(t-q,t+q,base+.20,base+.51,'#626e6c','glass',.025);
        face.ledge(t-q*1.12,t+q*1.12,base+.158,base+.186,.057,'#b28a78');
      }
    }
  }
  const [x,z]=s.at(-.02,.60);
  art.cylinder(x,z,.246,1.10,base-.04,'#e3d4b9',18,.225,'lime-plaster');
  for(const h of [.28,.56,.86])art.cylinder(x,z,.253,.035,base+h,'#b89278',16);
  art.cylinder(x,z,.331,.067,base+1.038,'#d7c3a6',20);
  art.cylinder(x,z,.278,.047,base+1.105,'#b5a38e',20,.254);
  const [a,b]=s.at(-.49,.69);
  art.box(a,b,.86,.29,.055,base+.38,'#c58c74',s.angle);
  art.box(a,b,.82,.31,.055,base+.025,'#a69177',s.angle);
  for(const [tag,x,z] of [['studioEast',-241.1,-356.12],['studioOffice',-244.26,-352.09],['studioService',-243.24,-350.71]] as const){
    const shape=outlines[tag],y=art.floor(x,z);
    art.prism(shape,y-.13,.51,'#bdb39f','#8c9490',[],'architectural');
    roofEdge(art,shape,y+.39,'#b4b6a8',.059);
  }
  groves(art,[[-248.73,-355.42],[-249.18,-354.87],[-246.02,-353.88],[-242.05,-351.08],[-240.54,-352.5],[-240.01,-354.91],[-243.02,-355.95],[-247.77,-350.74]],.97);
}

function* thalli(art:SiteArt) {
  const [x,z]=[54.58,-53.62],y=art.floor(x,z);
  const s=yard(art,x,z,-Math.PI/2);
  s.box(0,0,2.18,1.26,.055,y+.094,'#aa9a80');
  s.box(0,0,1.98,1.10,.043,y+.149,'#c5b295');
  s.box(0,0,.93,.69,.046,y+.192,'#9f876c');
  s.box(0,0,.73,.51,.158,y+.238,'#ad9479');
  s.box(0,0,.82,.64,.039,y+.394,'#d0bda2');
  const plinth=s.rectangle(0,0,.73,.51);
  word(edgeFacing(walls(art,plinth),1,0),'TELANGANA THALLI',.50,y+.317,.0081,'#585749');
  telanganaThalli(art,y+.433);
  for(const px of [-.64,.64])for(const pz of [-.36,.36]){
    const [a,b]=s.at(px,pz);art.cylinder(a,b,.051,.023,y+.193,'#b0a28c',10);
    art.glow(a,b,y+.39,1.6,2.1);
  }
  yield;
}

// The small block south of the tomb straddles the edge of the painted
// grove. Fit a level sill to all four surface samples, including the lawn
// and paving lifts. Using the raw DEM here buried the windows at the bend.
function saidaniRoadsideBlock(art:SiteArt,court:Yard){
  const b=yard(art,232.24,-237.48,.13);
  const outline=b.rectangle(0,0,.828,.822);
  const grades=outline.map(([x,z])=>art.floor(x,z));
  const foot=Math.min(...grades)-.038,sill=Math.max(...grades)+.078,roof=sill+.312;
  if(import.meta.env.SSR)art.audit?.roadEdges?.push([...outline,outline[0]]);
  art.prism(outline,foot,sill-foot,'#948575','#c7bba5');
  art.prism(outline,sill,roof-sill,'#ded8cd','#d9d2c3');
  const faces=walls(art,outline),front=edgeFacing(faces,-1,0);
  for(const f of faces){
    f.ledge(0,1,roof-.024,roof+.008,.017,'#eee7d7');
    for(const t of [.205,.795]){
      f.panel(t-.111,t+.111,sill+.081,roof-.069,'#365365','glass');
      f.panel(t-.009,t+.009,sill+.081,roof-.069,'#b2b1a8','metal',.018);
      f.ledge(t-.12,t+.12,sill+.067,sill+.083,.026,'#f4ebda');
    }
    if(f===front){
      f.panel(.42,.58,sill,roof-.08,'#3f4a50');
      f.ledge(.37,.63,roof-.076,roof-.057,.077,'#778b96');
    }
  }
  roofEdge(art,outline,roof+.021,'#b9b1a3',.054);
  b.box(.167,-.17,.233,.253,.134,roof,'#b2a794');
  b.box(.167,-.17,.254,.277,.022,roof+.134,'#e7dfce');
  art.cylinder(...b.at(-.16,.151),.091,.14,roof,'#344653',10);
  art.cylinder(...b.at(-.16,.151),.096,.015,roof+.14,'#53616a',10);

  // The path and landing share a single edge. End at the outside of the
  // recessed doorstep, with neither a floating cap nor a strip through the wall.
  const step=b.rectangle(-.474,0,.12,.266);
  art.prism(step,foot,sill-foot,'#ab9e8d','#dfcdb6');
  const walk:Ring=[court.at(-.517,-.833),court.at(-.38,-.833),court.at(-.38,.69),
    court.at(-.417,1.57),court.at(-.43,1.68),court.at(-.559,4.15),
    b.at(-.534,-.133),b.at(-.534,.133),court.at(-.636,5.13),court.at(-.77,5.13)];
  // The grove ends diagonally across the step. Carry the verge under the
  // whole footway and tuck the road side beneath the asphalt. Close the
  // downstream end with a grass bank down to the recessed terrain mesh.
  const edge:Ring=[court.at(-.53,-.833),court.at(-.825,5.13),court.at(-.831,5.32),
    court.at(.12,5.32),court.at(.32,4.75),court.at(.05,.64),court.at(-.405,.64)];
  art.grade(edge,.033,'#788755');
  const bank=(u:number,v:number,drop:number)=>court.point(u,v,court.grade(u,v)+.033-drop);
  for(let i=0;i<6;i++){
    const u=-.831+i*.951/6,v=u+.951/6;
    art.surface([bank(u,5.32,0),bank(v,5.32,0),bank(v,6.46,.42),bank(u,6.46,.42)],'#788755','ground');
  }
  art.grade(walk,.049,'#c5b7a0');
}

function* saidani(art:SiteArt) {
  // Local +u points away from Tank Bund Road. The side street branches
  // off at v=-1.24. Leave its mouth and the full trunk shoulder clear.
  const court=yard(art,234.29,-241.81,.465);
  const s=yard(art,...court.at(.39,-.035),court.turn),base=s.grade(0,0);
  const pit=yard(art,...saidaniStepwellOpening.center,saidaniStepwellOpening.angle);
  const enclosure:Ring=[court.at(-.415,-.836),court.at(1,-.836),court.at(1.73,-1.108),
    court.at(3.072,-1.108),court.at(3.072,.644),court.at(-.415,.644)];
  if(import.meta.env.SSR)art.audit?.roadEdges?.push([...enclosure,enclosure[0]]);
  art.grade(enclosure,.04,'#a4927b',[pit.rectangle(0,0,saidaniStepwellOpening.length,saidaniStepwellOpening.width)]);
  // Recess the two posts from the kerb and leave an opening to the steps.
  const boundary:Ring=[court.at(-.366,.613),court.at(-.366,-.73),court.at(-.076,-.73)];
  const rear:Ring=[court.at(.856,-.73),court.at(1.018,-.73),court.at(1.765,-1.021),
    court.at(2.992,-1.021),court.at(2.992,.562),court.at(1.176,.562)];
  for(const edge of [boundary,rear]){
    fence(art,edge,.111,.062,'#91816a','#d0bea2');
    rail(art,edge,.241,'#5d665f',.178);
  }
  for(const u of [-.076,.856]){
    const y=court.grade(u,-.73);
    court.box(u,-.73,.118,.118,.245,y,sandstone);
    court.box(u,-.73,.138,.138,.035,y+.245,'#e3d2b8');
  }
  const stone='#d6c3aa', cream='#eadcc5', insert='#6d7365', plum='#b59483';
  s.box(0,0,1.32,1.27,.20,base-.095,sandstone);
  s.box(0,0,1.21,1.18,.047,base+.105,cream);
  const mass=s.rectangle(0,0,1.02,1.02),drum=s.rectangle(0,0,.78,.78);
  art.prism(mass,base+.152,.51,stone,cream,[],'lime-plaster');
  art.prism(drum,base+.656,.226,stone,cream,[],'lime-plaster');
  for(const face of walls(art,mass)){
    for(let i=0;i<5;i++){
      const n=.10+i*.20;
      doorOn(art,face,n,base+.20,.153,.345,cream,insert,'scallop');
      const width=.049/face.length;
      for(const x of [-.024,0,.024]){
        face.panel(n+x/face.length-.004,n+x/face.length+.004,base+.235,base+.402,cream,'solid',.094);
      }
      for(const h of [.258,.294,.33,.366,.402])face.panel(n-width,n+width,base+h,base+h+.010,cream,'solid',.093);
    }
    for(const h of [.164,.548,.62])face.ledge(0,1,base+h,base+h+.026,.055,h===.548?plum:cream);
  }
  for(const face of walls(art,drum))for(const n of [.18,.5,.82])doorOn(art,face,n,base+.686,.145,.16,cream,insert,'scallop');
  const [x,z]=s.at(0,0);
  art.cylinder(x,z,.389,.052,base+.868,'#ceb9a2',18);
  art.dome(x,z,.389,.43,base+.92,'#e2d4c1');
  art.profile(x,z,base+1.345,[[.063,0],[.057,.039],[.03,.056],[.036,.094],[0,.155]],'#ac9278',14);
  for(const a of [-.47,.47])for(const b of [-.47,.47]){
    const [px,pz]=s.at(a,b);
    art.profile(px,pz,base+.66,[[.09,0],[.085,.06],[.045,.08],[.042,.213],[.064,.23],[.056,.29],[.02,.34],[0,.40]],cream,13);
  }
  wideSteps(art,s,0,-.792,.72,.119,-.17,base+.034,sandstone,4);
  yield;
  const {length,width}=saidaniStepwellOpening,y=pit.grade(0,0),depth=.69;
  const frame=pit.rectangle(0,0,length+.24,width+.25),hole=pit.rectangle(0,0,length,width);
  art.prism(frame,y-depth,.73,'#9f907a','#bdab92',[hole],'granite');
  pit.box(0,0,length-.026,width-.025,.03,y-depth,'#756b5e');
  for(const side of [-1,1]){
    for(let i=0;i<6;i++)pit.box(.15,side*(width*.5-.012),length-.35,.039,.021,y-.64+i*.11,'#bcaa90');
    pit.box(.01,side*(width*.5+.085),length+.20,.035,.064,y+.037,cream);
  }
  for(let i=0;i<10;i++){
    const u=length*.46-i*.059;
    pit.box(u,0,.069,width-.06,depth-.055*i,y-depth,'#aa9b86');
  }
  pit.box(-.49,0,.32,width-.045,.013,y-depth+.04,'#596f69');
  // Two old shells projected onto the carriageway below the tomb. Keep the
  // adjoining blue-roofed shed set back from the continuous footway.
  const shedY=court.grade(.13,1.145);
  court.box(.13,1.145,.75,.64,.361,shedY-.026,'#cbbaa0');
  court.box(.13,1.145,.84,.713,.055,shedY+.335,'#6f8d9b');
  for(const v of [.968,1.325])court.box(-.249,v,.021,.218,.145,shedY+.127,'#384e58');
  court.box(-.25,1.145,.022,.1,.251,shedY+.026,'#72574a');
  saidaniRoadsideBlock(art,court);
  for(const [u,v,h] of [[.031,1.96,.66],[.16,2.95,.83],[-.012,3.61,.61]]){
    art.tree(...court.at(u,v),h,h>.7?'#467448':'#65924e',false,'canopy',.024);
  }
  art.uplight(...s.at(.76,.38),2.4,6.8);
  art.uplight(...s.at(-.69,-.53),2.4,6.8);
}

function smoothLoop(p:Ring):Ring {
  const mix=(a:number,b:number,c:number,d:number,t:number)=>
    b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-3*c+d-a)));
  const out:Ring=[];
  for(let i=0;i<p.length;i++){
    const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];
    const n=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/2.6));
    for(let j=0;j<n;j++)out.push([mix(a[0],b[0],c[0],d[0],j/n),mix(a[1],b[1],c[1],d[1],j/n)]);
  }
  return [...out,out[0]];
}

function grandstand(art:SiteArt,outline:Ring,secondary:boolean) {
  const f=frame(outline),s=yard(art,f.x,f.z,-f.angle),y=s.grade(0,0),h=secondary?1.28:1.75;
  const {w,d}=f, limestone='#d3cfc2', shadow='#9fa69d', glass='#617b80';
  const off=art.floor(...s.at(0,d*.44));
  art.prism(outline,Math.min(y,off)-.18,Math.abs(y-off)+.57,shadow,'#a5a79b',[],'architectural');
  for(let i=0;i<9;i++){
    const v=(i-4)*d/10;
    s.box(0,v,w*.965,d*.115,.46+i*h*.077,y-.09,'#c6c4b5');
    s.box(0,v-.042,w*.948,.048,.051,y+.37+i*h*.077,'#668071');
    for(const u of [-.29,0,.29]){
      s.box(u*w,v,.17,d*.115,.47+i*h*.077,y-.088,'#ded6c2');
    }
  }
  const roofY=y+h+.32;
  for(const u of [-.45,-.27,-.09,.09,.27,.45]){
    s.box(u*w,d*.39,.102,.141,h+.46,y-.13,limestone);
    art.beam(s.point(u*w,d*.42,roofY-.072),s.point(u*w,-d*.53,roofY-.23),.10,'#b2b8ad',.10);
  }
  art.surface([s.point(-w*.526,-d*.57,roofY-.18),s.point(w*.526,-d*.57,roofY-.18),
    s.point(w*.526,d*.46,roofY+.09),s.point(-w*.526,d*.46,roofY+.09)],'#efebe0','architectural');
  for(const v of [-.57,.46]){
    art.beam(s.point(-w*.526,d*v,roofY+(v<0?-.21:.077)),s.point(w*.526,d*v,roofY+(v<0?-.21:.077)),.082,'#d0d3c8');
  }
  const face=edgeFacing(walls(art,outline),-.20,1);
  for(let i=0;i<Math.round(w/.35);i++){
    const n=(i+.5)/Math.round(w/.35),q=.105/face.length;
    face.panel(n-q,n+q,y+.08,y+.37,glass,'glass',.026);
    face.ledge(n-q*1.22,n+q*1.22,y+.395,y+.443,.06,limestone);
  }
}

function* race(art:SiteArt) {
  const turf=smoothLoop(raceTurf),dirt=smoothLoop(raceDirt);
  groundBoundary(art,raceBoundary,raceGate,1.4,.38,'#a39982');
  art.grade(raceBoundary,.028,'#8c8b67');
  art.path(turf,3.08,.060,'#657e4c');
  art.path(dirt,1.02,.069,'#b39a77');
  rail(art,dirt,.12,'#ddd3b9',.95);
  for(const path of raceSurvey.infieldPaths as Ring[]){
    art.path(path,.38,.047,'#baaa88');
  }
  yield;
  for(const [i,ring] of (raceSurvey.pools as Ring[]).entries()){
    art.grade(ring,.048,i%2?'#4c6562':'#58695a');
    art.path([...ring,ring[0]],.13,.053,'#899270');
    const [x,z]=middle(ring);
    if(i!==1)groves(art,[[x+.58,z+.62],[x-.66,z-.83],[x+.98,z-.84]],.61);
  }
  for(const [i,[x,z,r]] of raceSurvey.paddocks.entries()){
    const ring=oval(x,z,r,r*.85,22,.45);
    art.grade(ring,.048,i%3?'#a89777':'#a99073');
    rail(art,[...ring,ring[0]],.133,'#d7cbb0',r>.90?.42:.32);
    if(i%7===0){
      const s=yard(art,x,z,.73);
      s.box(-r*.75,0,.18,.27,.095,s.grade(-r*.75,0),'#8b8776');
    }
    if(i%5===4)yield;
  }
  for(const outline of [raceSurvey.trainingOval,raceSurvey.practiceBend] as Ring[]){
    const ring=smoothLoop(outline);
    art.grade(ring,.047,'#8a8868');
    art.path(ring,.56,.055,'#ac997a');
    rail(art,ring,.125,'#d3c9ad',.72);
  }
  yield;
  const entrance:Ring=[[414.73,294.58],raceGate,[415.23,292.15],[418.66,291.38],[422.24,292.77],[424.94,295.19]];
  art.path(entrance,.76,.055,'#ad9f8b');
  art.grade([[416.38,292.51],[418.04,290.07],[420.99,290.32],[422.96,292.39],[421.66,293.55],[418.85,293.27]],.054,'#a59d8b');
  const arrival=yard(art,414.85,293.08,1.52),y=arrival.grade(0,0);
  for(const u of [-.53,.53])arrival.box(u,0,.19,.18,.52,y,'#ab9b7e');
  arrival.box(0,0,1.23,.22,.133,y+.46,'#ddd0b4');
  const face=edgeFacing(walls(art,arrival.rectangle(0,0,1.23,.22)),-1,.05);
  word(face,'HYDERABAD RACE CLUB',.5,y+.54,.020,'#414840');
  grandstand(art,outlines.grandstand,false);
  grandstand(art,outlines.stewardsStand,true);
  for(const p of [outlines.grandstand,outlines.stewardsStand]){
    const f=frame(p),s=yard(art,f.x,f.z,-f.angle),g=s.grade(0,0);
    for(let i=0;i<8;i++){
      const u=f.w*((i+.5)/8-.5);
      s.box(u,-f.d*.515,.06,.06,.59,g+.033,'#8a8f83');
      s.box(u,-f.d*.52,.10,.09,.049,g+.612,'#c9c8bb');
    }
    for(const u of [-.41,-.15,.15,.41]){
      const [x,z]=s.at(u*f.w,f.d*.57);
      poleLight(art,x,z,.79);
    }
    yield;
  }
  for(const [i,{p}] of raceStables.entries()){
    const f=frame(p),s=yard(art,f.x,f.z,-f.angle),g=s.grade(0,0);
    const h=i===raceStables.length-1?.52:.41;
    art.prism(p,g-.053,h+.055,'#c6bba2','#acaa96',[],'architectural');
    gable(art,s,0,0,f.w+.12,f.d+.09,g+h,.13,i%2?'#a9afa4':'#c6c3b4','#8d9287',.11);
    for(const wall of walls(art,p)){
      if(wall.length<1.68)continue;
      const count=Math.floor(wall.length/.49);
      for(let i=0;i<count;i++){
        const c=(i+.5)/count;
        doorOn(art,wall,c,g+.045,.21,h*.62,'#ded0b7','#75786b','round',i%3===0);
        wall.ledge(c-.028,c+.028,g+h*.8,g+h*.87,.062,'#bcb6a0');
      }
    }
    yield;
  }
  const standWalk:Ring=[[419.14,290.3],[421.6,290.98],[424.37,290.24],[426.72,292.2],[432.4,297.11],[433.64,297.36],[439.36,299.41],[443.08,300.89]];
  art.path(standWalk,.42,.061,'#c2b398');
  for(const [x,z,r] of [[417.8,286.4,.67],[420.2,292.14,.84],[426.34,295.64,.79],[429.46,299.25,.72],
    [436.99,302.05,.68],[440.64,303.00,.67],[443.35,307.12,.61],[451.47,309.13,.64],[458.89,313.30,.72]]){
    art.tree(x,z,r,'#5d774d',true);
    poleLight(art,x+.24,z-.21,.58);
  }
}

function gopuram(art:SiteArt,s:Yard,width:number,y:number,scale=1) {
  const stone='#d3bca3', trim='#e3d0b4', ochre='#a87655';
  openArch(art,s,width,width*.46,y,.76*scale,.94*scale,.55*scale,stone,trim);
  for(const side of [-1,1]){
    s.box(side*width*.40,0,width*.28,.74*scale,.095*scale,y+.67*scale,trim);
    for(let j=0;j<6;j++){
      s.box(side*width*.40-.12+j*.048,.35*scale,.022,.033,.16*scale,y+.762*scale,'#b48d73');
    }
    s.box(side*width*.40,0,width*.29,.77*scale,.034*scale,y+.91*scale,trim);
  }
  for(let i=0;i<4;i++){
    const w=width*(.64-i*.11),d=(.51-i*.07)*scale,bottom=y+(.99+i*.178)*scale;
    const ring=s.rectangle(0,0,w,d);
    art.prism(ring,bottom,.164*scale,i%2===0?stone:'#c49f81',trim,[],'lime-plaster');
    roofEdge(art,ring,bottom+.165*scale,trim,.039*scale);
    for(const face of walls(art,ring)){
      const count=face.length>w*.72?Math.max(1,5-i):1;
      for(let n=0;n<count;n++)doorOn(art,face,(n+.5)/count,bottom+.028*scale,
        Math.min(.085,face.length/count*.57)*scale,.106*scale,trim,ochre,'round');
    }
  }
  gable(art,s,0,0,width*.32,.29*scale,y+1.69*scale,.095*scale,'#b38262','#a87859',.09*scale);
  for(const u of [-.12,0,.12]){
    const [x,z]=s.at(u*scale,0);art.dome(x,z,.039*scale,.087*scale,y+1.78*scale,'#b28b52');
  }
}

function* sita(art:SiteArt) {
  const northYard:Ring=[[-91.60,223.05],[-84.90,222.18],[-83.03,222.14],[-82.80,225.60],[-83.20,228.47],[-82.82,232.38],[-89.12,232.78],[-91.64,231.74]];
  art.grade(northYard,.039,'#aa9d83');
  art.grade([[-90.77,228.32],[-84.43,228.20],[-83.84,231.76],[-89.2,232.05],[-90.86,231.45]],.059,'#797e51');
  art.path([[-81.94,227.02],[-83.15,226.97],[-84.11,227.06],[-86.93,227.12]],.59,.069,'#c6b496');
  art.path([[-86.18,232.77],[-86.29,230.55],[-86.69,228.21],[-86.57,225.2]],.46,.065,'#b7a689');
  const wallsAndOpenings:Ring[]=[
    [[-91.65,226.58],[-91.6,223.02],[-87.82,222.66],[-84.8,222.11],[-83.07,222.08],[-82.96,226.36]],
    [[-83.05,227.77],[-82.99,229.75],[-82.84,232.34],[-85.42,232.57]],
    [[-86.91,232.64],[-89.14,232.77],[-89.16,231.96],[-91.65,231.74],[-91.65,228.02]],
  ];
  for(const run of wallsAndOpenings)fence(art,run,.38,.18,'#8a7b64','#ad9a7a',1.7);
  for(const [x,z,turn,sc] of [[-83.04,227.04,Math.PI/2,1],[-91.63,227.3,Math.PI/2,.72],[-86.16,232.63,0,.71]]){
    const gate=yard(art,x,z,turn);
    gopuram(art,gate,1.45,gate.grade(0,0)-.024,sc);
  }
  yield;
  const s=yard(art,-88.15,227.12,-.068),y=s.grade(0,0);
  const plinth=s.rectangle(0,0,2.72,2.08),hall=s.rectangle(0,0,2.43,1.82);
  art.prism(plinth,y-.083,.218,sandstone,'#c0ad8e',[],'granite');
  archedWing(art,hall,y+.135,.52,'#c4ad8d','#e1cdb0',1,'#baad93');
  wideSteps(art,s,0,1.28,1.34,.148,.26,y-.01,'#b7a284',4);
  for(const [u,v] of [[-.64,.66],[0,.66],[.64,.66],[-.64,-.66],[0,-.66],[.64,-.66]]){
    flutedColumn(art,...s.at(u,v),y+.128,.57,.065,'#c7af8e','#dac9a9');
  }
  const shrine=s.rectangle(-.18,-.12,.86,.78);
  art.prism(shrine,y+.65,.25,'#ceba9d','#d8c3a2',[],'lime-plaster');
  for(let i=0;i<3;i++){
    const size=.71-i*.155,r=s.rectangle(-.18,-.12,size,size);
    art.prism(r,y+.88+i*.112,.11,'#ba9979','#ddc6a2',[],'lime-plaster');
    roofEdge(art,r,y+.98+i*.112,'#e0cba7',.04);
  }
  const [sx,sz]=s.at(-.18,-.12);
  art.dome(sx,sz,.196,.177,y+1.207,'#c2a37a',false);
  art.dome(sx,sz,.049,.128,y+1.37,'#ad8a50');
  for(const [tag,stone] of [['templeNorth','#b2a083'],['templeShrine','#ccb898'],['templePorch','#bbab90'],['templePorchSide','#b6a48a'],['templeEast','#cbbca1']] as const){
    const outline=outlines[tag],[x,z]=middle(outline),y=art.floor(x,z);
    archedWing(art,outline,y,.44,stone,'#d8c7a7',1,'#bbad91');
  }
  groves(art,[[-90.47,229.8],[-88.92,229.56],[-87.55,230.54],[-87.03,231.8],[-84.89,229.53],[-84.06,231.41],
    [-91.14,224.09],[-89.96,223.36],[-84.02,223.67],[-84.36,225.41],[-83.47,225.12]],1.05);
}

function* hill(art:SiteArt) {
  art.path([[92.59,20.95],[92.43,21.32],[93.05,22.04],[93.60,22.24]],.39,.048,'#b1a084');
  fence(art,[[94.04,22.07],[93.52,22.79],[95.19,23.61],[98.14,24.1],[99.51,23.82]],.28,.17,'#917d65','#b6a083');
  const s=yard(art,96.98,20.72,.423),y=s.grade(0,0);
  const core=outlines.palace;
  const court=s.rectangle(.8,-.23,1.54,1.17);
  art.prism(core,y-.54,.64,'#a2947e','#ab9b82',[],'granite');
  art.prism(core,y+.10,.88,'#baac94','#9b9079',[court],'lime-plaster');
  art.prism(court,y+.087,.026,'#938770','#968a70');
  const cream='#d3c2a6', wall='#bdad92', shade='#66665a';
  for(const face of walls(art,core)){
    if(face.length<.67)continue;
    const count=Math.floor(face.length/.38);
    for(let i=0;i<count;i++){
      const t=(i+.5)/count;
      doorOn(art,face,t,y+.142,Math.min(.244,face.length/count*.73),.36,cream,shade);
      if(i%5!==3)doorOn(art,face,t,y+.595,.19,.265,cream,'#7e7a69');
    }
    face.ledge(0,1,y+.527,y+.564,.049,cream);
    face.ledge(0,1,y+.914,y+.961,.056,'#c6b796');
    for(let i=0;i<Math.round(face.length/.27);i++){
      if(i%4===3)continue;
      const lo=(i+.27)/Math.round(face.length/.27),hi=(i+.74)/Math.round(face.length/.27);
      face.ledge(lo,hi,y+.977,y+1.095,.034,wall);
    }
  }
  for(const face of walls(art,court))for(const n of [.17,.50,.83]){
    const [x,,z]=face.point(n,y,-.012);
    art.arch(x,z,y+.133,.21,.41,Math.atan2(face.nx,face.nz),'#675d4e');
  }
  yield;
  const veranda=yard(art,...hillEntrance.center,hillEntrance.turn);
  const porch=veranda.rectangle(0,0,1.65,.68);
  art.prism(porch,y+.03,.12,'#aa967d','#bfac90',[],'granite');
  for(const v of [-.26,.27])for(const u of [-.72,-.23,.23,.72]){
    flutedColumn(art,...veranda.at(u,v),y+.147,.62,.05,cream,'#c4ac8e');
  }
  veranda.box(0,0,1.68,.76,.077,y+.75,cream);
  veranda.box(0,0,1.74,.79,.057,y+.827,'#b5a284');
  veranda.box(0,-.30,1.64,.09,.165,y+.88,'#bfa887');
  yield* hillFortApproach(art,y+.15);
  for(const tag of ['palaceOutbuildingWest','palaceOutbuildingNorth','palaceServiceA','palaceServiceB','palaceServiceC','palaceServiceD'] as const){
    const p=outlines[tag],[x,z]=middle(p),base=art.floor(x,z);
    archedWing(art,p,base-.036,.29,'#ab9d84','#c1b294',1,'#938975');
  }
  const courtEdges=walls(art,court);
  for(const face of courtEdges)face.ledge(0,1,y+.976,y+1.027,.046,'#bfad8d');
  for(const [x,z,w,d,h] of [[96.15,17.88,.45,.49,1.20],[99.72,20.57,.42,.49,1.27],[98.64,22.67,.48,.50,1.21]]){
    const tower=yard(art,x,z,.42);
    art.prism(tower.rectangle(0,0,w,d),y+.085,h,'#c3b39a','#a69479',[],'lime-plaster');
    tower.box(0,0,w+.106,d+.106,.078,y+h+.062,cream);
    for(const u of [-1,1])for(const v of [-1,1])tower.box(u*w*.43,v*d*.43,.11,.117,.121,y+h+.14,cream);
  }
  groves(art,[[90.96,18.58],[92.05,16.46],[93.39,17],[96.65,16.13],[100.52,19.85],[100.9,22.51],[99.16,24.11],
    [95.29,24.14],[92.86,22.46],[91.8,21.39],[90.76,20.8],[88.6,15.1],[87.19,16.91]],1.08);
  for(const [i,[x,z]] of [[92.9,20.06],[93.63,20.0],[93.85,20.2],[94.06,20.1],[96.9,23.74],[99.9,23.29]].entries()){
    art.rock(x,z,.11+(i%4)*.038,.079,art.floor(x,z),'#aa987e',i,'granite');
  }
}

function* fox(art:SiteArt) {
  const bank:Ring=[[39.95,-1299.6],[46.0,-1297.14],[53.0,-1294.04],[58.0,-1291.82],
    [62.0,-1290.29],[67.0,-1288.26],[74.0,-1285.25],[79.0,-1283.23]];
  art.path(bank,.30,.049,'#baa98c');
  const x=61.74,z=-1294.43,land:MapPoint=[60.93,-1290.77],deck=art.floor(...land)+.088;
  const [ex,ez]=land,length=Math.hypot(ex-x,ez-z);
  const bridgeOrient=Math.atan2(ez-z,ex-x)-Math.PI/2;
  const crossing=yard(art,(x+ex)*.5,(z+ez)*.5,bridgeOrient);
  crossing.box(0,0,.224,length,.043,deck,'#7a7560');
  for(const d of [-.11,.11]){
    const a=crossing.point(d,-length*.53,deck+.13),b=crossing.point(d,length*.53,deck+.13);
    art.beam(a,b,.024,'#515748');
    for(let j=0;j<6;j++){
      const v=(j/5-.5)*length;
      crossing.box(d,v,.023,.022,.145,deck-.005,'#515748');
      if(j<5)art.beam(crossing.point(d,v,deck+.018),crossing.point(d,v+length/5,deck+.117),.014,'#5f614f');
    }
  }
  const pump=yard(art,x,z,.44),under=pump.rectangle(0,0,.53,.49),plinth=pump.rectangle(0,0,.66,.60);
  art.prism(under,Math.min(art.floor(x,z)-.11,deck-.35),Math.max(.35,deck-art.floor(x,z)+.11),'#8c8067','#a59275',[],'granite');
  art.prism(plinth,deck-.013,.084,'#a39073','#b3a184',[],'granite');
  const cream='#c1b095',wall='#a69a83';
  for(const side of [-1,1]){
    const [a,b]=pump.at(0,side*.189);
    openArch(art,yard(art,a,b,.44),.395,.205,deck+.071,.266,.327,.083,wall,cream);
    const [u,v]=pump.at(side*.189,0);
    openArch(art,yard(art,u,v,.44+Math.PI/2),.395,.205,deck+.071,.266,.327,.083,wall,cream);
  }
  pump.box(0,0,.48,.48,.058,deck+.394,cream);
  art.cylinder(x,z,.215,.045,deck+.446,'#a3947f',14);
  art.dome(x,z,.218,.212,deck+.49,'#beb29a');
  art.profile(x,z,deck+.696,[[.035,0],[.030,.024],[.029,.048],[0,.072]],'#877d6b',9);
  for(const u of [-.24,.24])for(const v of [-.22,.22]){
    const [a,b]=pump.at(u,v);
    art.cylinder(a,b,.028,.039,deck+.446,cream,8);
  }
  yield;
  // The crossing itself stays continuous over the culvert.
  const cut:Ring=[[60.65,-1290.15],[60.27,-1289.54],[59.61,-1288.75],[58.72,-1287.84]];
  art.path(cut,.55,.065,'#92846d');
  art.path(cut,.27,.079,'#697264');
  for(const side of [-1,1]){
    const coping=cut.map(([a,b]):MapPoint=>[a+side*.24,b+side*.10]);
    fence(art,coping,.16,.112,'#8b7e67','#aa9a7b');
  }
  const sill=yard(art,60.61,-1290.06,.52),floor=sill.grade(0,0);
  sill.box(0,0,.57,.10,.098,floor+.045,'#a19277');
  for(const u of [-.38,.38])sill.box(u,0,.21,.51,.20,floor+.014,'#aa9a80');
  groves(art,[[57.64,-1292.98],[57.72,-1291.98],[59.87,-1293.11],[62.38,-1291.63],[63.68,-1291.74],
    [63.22,-1288.72],[57.43,-1289.13],[55.95,-1292.51],[65.62,-1290.9],[69.09,-1288.17]],.58);
  for(const [i,[a,b]] of [[61.86,-1293.32],[59.93,-1293.85],[59.06,-1294.45],[62.29,-1292.91],[64.27,-1292.18],[65.72,-1291.58],[60.53,-1288.61]].entries()){
    art.rock(a,b,.14+(i%3)*.032,.11,art.floor(a,b),'#a19379',i,'granite');
  }
}

export const builders:Record<`heritage-addition:${HeritageAddition}`,(art:SiteArt)=>Generator>={
  'heritage-addition:naya':naya,
  'heritage-addition:mir':mir,
  'heritage-addition:sarathi':sarathi,
  'heritage-addition:thalli':thalli,
  'heritage-addition:saidani':saidani,
  'heritage-addition:race':race,
  'heritage-addition:sita':sita,
  'heritage-addition:hill':hill,
  'heritage-addition:fox':fox,
};
