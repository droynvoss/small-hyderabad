import { edgeFacing, equipment, roofEdge, walls, word, type Wall } from './hitec-facade';
import { frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import { banjaraFootprintIndex, type BanjaraLandmarkKey } from './banjara-landmark-places';
import geometry from './banjara-landmark-footprints.json';

type Landmark = keyof typeof geometry.parts;
type Point = Ring[number];
type Part = { outline:Ring; height:number };
type Builder = (art:SiteArt)=>Generator<void>;

const warm='#e8c18c';
const darkGlass='#4b6169';
const parts=geometry.parts as unknown as Record<Landmark,Ring[]>;

function footprints(name:Landmark):Part[] {
  return parts[name].map((outline,i)=>({outline,height:banjaraFootprintIndex[name][i][1]}));
}

function surfaceBox(x:number,z:number,w:number,d:number,angle:number):Ring {
  const c=Math.cos(angle),s=Math.sin(angle);
  const points:Ring=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
  return points.map(([u,v])=>[x+u*c+v*s,z-u*s+v*c]);
}

function shell(art:SiteArt,part:Part,color:string,roof:string=color){
  const {outline,height}=part, [x,z]=middle(outline);
  const y=Math.min(...outline.map(([u,v])=>art.floor(u,v)),art.floor(x,z))-.06;
  art.prism(outline,y,height,color,roof);
  return {x,z,y,top:y+height,faces:walls(art,outline),axis:frame(outline)};
}

function sign(face:Wall,text:string,y:number,color:string,size=.1,depth=.055,lit=false){
  word(face,text,.5,y,Math.min(size,face.length*.88/(4*text.length)),color,false,depth,lit?'lamp':'solid');
}

function windows(face:Wall,y:number,levels:number,pitch:number,color:string,style:'bays'|'ribbons'='bays'){
  const bays=Math.max(1,Math.round(face.length/.54));
  for(let floor=0;floor<levels;floor++){
    const base=y+floor*pitch;
    for(let bay=0;bay<bays;bay++){
      const pad=style==='ribbons'?.04:.18;
      const start=(bay+pad)/bays,end=(bay+1-pad)/bays;
      face.panel(start,end,base,base+pitch*.60,color,'glass',.017);
      if((bay*3+floor)%9===1)
        face.panel(start+.016/bays,end-.016/bays,base+.018,base+pitch*.48,warm,'lamp',.021);
    }
  }
}

function pole(art:SiteArt,x:number,z:number,height=.48){
  const y=art.floor(x,z);
  art.cylinder(x,z,.026,height,y,'#53615e',7,.019);
  art.lamp(x,z,y+height);
}

function canopy(art:SiteArt,face:Wall,y:number,width:number,depth:number,color:string){
  const frac=Math.min(.42,width/face.length/2);
  face.ledge(.5-frac,.5+frac,y,y+.105,depth,color);
  for(const t of [.5-frac+.025,.5+frac-.025]){
    const [x,,z]=face.point(t,y,depth-.06);
    const base=art.floor(x,z);
    art.cylinder(x,z,.044,Math.max(.10,y-base),base,'#a69c87',8);
    art.lamp(x,z,y-.045);
  }
}

function kiosk(art:SiteArt,part:Part,i:number){
  const {axis,y,top,faces}=shell(art,part,'#b2a890','#979c92');
  roofEdge(art,part.outline,top+.045,'#747e79');
  const front=edgeFacing(faces,1,.7);
  front.panel(.08,.92,y+.035,top-.09,'#665b4c');
  front.panel(.12,.88,top-.15,top-.09,i%2?'#76918b':'#958570');
  const [x,,z]=front.point(.5,top,.21);
  art.lamp(x,z,top+.045);
  equipment(art,axis,0,0,.23,.16,top,.09);
}

function* market(art:SiteArt){
  const marketParts=footprints('market');
  const yard:Ring=[[-333.61,215.80],[-329.29,214.82],[-323.79,215.11],[-323.15,221.85],[-330.12,223.54],[-333.73,221.84]];
  art.grade(yard,.013,'#aea18b');
  const flowers=['#edac39','#f18b3b','#d55365','#f2d27b','#c15b86','#e5dbb1'];
  const roofs=['#8aa6b4','#9fa6a0','#487580'];
  for(const [i,part] of marketParts.entries()){
    if(i>2){kiosk(art,part,i);yield;continue;}
    const f=frame(part.outline);
    const y=Math.min(...part.outline.map(([x,z])=>art.floor(x,z)));
    const eave=y+part.height*.88,peak=eave+Math.min(.20,f.d*.095);
    art.prism(part.outline,eave-.035,.035,'#7f8983','#a3a79a');
    for(const edge of walls(art,part.outline)){
      const posts=Math.max(2,Math.ceil(edge.length/.94));
      for(let n=0;n<posts;n++){
        const [x,,z]=edge.point((n+.08)/posts,0);
        const ground=art.floor(x,z);
        art.cylinder(x,z,.032,Math.max(.12,eave-ground),ground,'#586e68',6);
      }
    }
    if(i<2){
      for(const side of [-1,1]){
        const make=(u:number,v:number,h:number)=>{const [x,z]=f.at(u,v);return [x,h,z] as [number,number,number];};
        art.surface([make(-f.w/2,0,peak),make(f.w/2,0,peak),make(f.w/2,side*f.d/2,eave),make(-f.w/2,side*f.d/2,eave)],roofs[i],'metal');
        for(let n=1;n<Math.round(f.w/.26);n++){
          const u=-f.w/2+n*.26;
          art.beam(make(u,0,peak+.014),make(u,side*f.d/2,eave+.012),.025,'#677f83');
        }
      }
    }else{
      for(const edge of walls(art,part.outline))edge.ledge(.02,.98,eave-.05,eave,.055,roofs[i]);
    }
    const rows=Math.min(12,Math.max(3,Math.floor(f.w/.40)));
    for(let n=0;n<rows;n++){
      const u=f.w*((n+.5)/rows-.5);
      const [x,z]=f.at(u,(i===1?-.20:.20)*f.d);
      const ground=art.floor(x,z);
      art.box(x,z,.25,.21,.095,ground+.008,'#977556',f.angle);
      for(let bunch=0;bunch<3;bunch++){
        const [a,b]=f.at(u+(bunch-1)*.063,(i===1?-.20:.20)*f.d+Math.sin(n+bunch)*.022);
        art.rock(a,b,.042,.045,ground+.102,flowers[(i*2+n+bunch)%flowers.length],bunch);
      }
      if(n%4===0)art.lamp(x,z,eave-.058);
    }
    if(i===0){
      const face=edgeFacing(walls(art,part.outline),.12,1);
      face.ledge(.04,.96,eave-.115,eave-.022,.05,'#546767');
      sign(face,'FLOWER MARKET',eave-.071,'#f5e4c2',.011,.058,true);
    }
    yield;
  }
  for(let i=0;i<9;i++){
    const x=-328.19+i*.44,z=217.71-i*.041,y=art.floor(x,z);
    art.box(x,z,.33,.29,.023,y+.012,i%2?'#756e8b':'#9b725f',-.10);
    for(let j=0;j<6;j++){
      const u=x+(j%3-1)*.086,v=z+(j<3?-.067:.064);
      art.rock(u,v,.047,.059,y+.056,flowers[(i+Math.floor(j/2))%flowers.length],j);
    }
  }
  for(const [x,z] of [[-328.2,218.74],[-327.05,222.02],[-324.33,218.1]]){
    const y=art.floor(x,z);
    art.box(x,z,.37,.21,.067,y+.075,'#95714d',-.10);
    for(const dx of [-.11,.11])for(const dz of [-.09,.09])
      art.cylinder(x+dx,z+dz,.039,.047,y+.014,'#4a514e',8);
    for(let i=0;i<4;i++)
      art.rock(x+(i-1.5)*.068,z,.045,.045,y+.15,flowers[i],i);
  }
}

function* hotel(art:SiteArt){
  const [part]=footprints('hotel');
  const {y,top,faces,axis}=shell(art,part,'#dad9c9','#b6bab1');
  const front=edgeFacing(faces,.6,.8);
  for(const face of faces){
    if(face.length>.3){
      face.panel(.02,.98,y+.08,y+.63,'#485457','solid',.018);
      windows(face,y+.82,6,.33,'#637f91');
    }
    face.ledge(0,1,top-.13,top+.045,.04,'#edebdb');
  }
  const [cx,,cz]=front.point(.5,0,.15);
  const angle=Math.atan2(front.nx,front.nz);
  const bay=oval(cx,cz,.72,.34,16,angle);
  art.prism(bay,top-.88,.51,'#526d79','#657c81');
  for(const [i,wall] of walls(art,bay).entries()){
    wall.panel(.09,.92,top-.827,top-.40,i%3===0?'#dbb386':'#7597a0',i%3===0?'lamp':'glass',.019);
    wall.ledge(0,1,top-.41,top-.35,.018,'#edefdf');
  }
  front.ledge(.06,.94,top-.25,top+.25,.050,'#deded1');
  sign(front,'THE GOLKONDA',top+.06,'#b04f42',.046,.065,true);
  front.panel(.25,.75,y+.11,y+.55,'#849ba0','glass',.025);
  canopy(art,front,y+.64,1.72,.48,'#444c4b');
  const [px,,pz]=front.point(.52,y,.28);
  art.glow(px,pz,y+.54,3.2,9);
  const rest=edgeFacing(faces,-1,-.6);
  rest.ledge(.16,.84,y+.38,y+.56,.05,'#5f5043');
  sign(rest,'JEWEL OF NIZAM',y+.47,'#e7cc92',.019,.061,true);
  equipment(art,axis,0,-.35,.43,.30,top);
  equipment(art,axis,-.5,-.35,.27,.23,top);
  yield;
}

function walkway(art:SiteArt,points:Ring,width:number,color:string){
  art.path(points,width,.021,color);
  for(let i=0;i<points.length-1;i+=3)pole(art,...points[i]);
}

function* jvr(art:SiteArt){
  const loop:Ring=[[-190.32,-206.62],[-188.92,-203.71],[-185.58,-199.20],[-181.71,-195.65],
    [-179.64,-194.91],[-176.44,-195.83],[-172.58,-197.13],[-172.60,-199.78],[-174.25,-202.74],
    [-177.37,-205.67],[-179.25,-209.80],[-181.65,-211.54],[-186.12,-211.70],[-189.13,-210.22],[-190.32,-206.62]];
  walkway(art,loop,.44,'#b9a893');
  walkway(art,[[-179.64,-194.91],[-177.61,-193.86],[-174.65,-192.49],[-170.94,-189.52],[-168.70,-191.28]],.55,'#b8a08b');
  const [part]=footprints('jvr');
  const {y,top,faces}=shell(art,part,'#ad9b7d','#8d7257');
  const front=edgeFacing(faces,1,.65);
  front.panel(.13,.88,y+.08,top-.10,'#665c4b','glass');
  sign(front,'JVR PARK',top-.10,'#e9d7ad',.031,.031,true);
  canopy(art,front,top-.07,1.34,.29,'#8d7257');
  for(const [x,z] of [[-176.56,-193.51],[-175.36,-192.54],[-171.50,-191.90],[-169.87,-193.25]]){
    art.tree(x,z,.87,'#788a57',true);
    art.uplight(x+.18,z+.22,2.3,6.5);
  }
  for(const [x,z] of [[-176.06,-194.19],[-171.01,-191.88],[-187.83,-202.52]]){
    const y=art.floor(x,z);
    art.box(x,z,.44,.13,.045,y+.14,'#947b5a',-.78);
    for(const dx of [-.14,.14])art.box(x+dx,z,.035,.09,.14,y,'#637067');
  }
  yield;
}

function* lotus(art:SiteArt){
  const shore=geometry.shore.lotus as unknown as Ring, [cx,cz]=middle(shore);
  const walk=shore.map(([x,z]):Point=>{
    const ratio=.69/Math.hypot(x-cx,z-cz);
    return [x+(x-cx)*ratio,z+(z-cz)*ratio];
  });
  walkway(art,walk,.43,'#b8a890');
  walkway(art,[[-465.65,-100.29],[-465.20,-101.02],[-464.73,-101.43]],.47,'#beac95');
  const [gx,gz]=[-465.03,-100.75],base=art.floor(gx,gz);
  art.box(gx,gz,.12,1.08,.80,base,'#ad9e82',.43);
  const front=edgeFacing(walls(art,surfaceBox(gx,gz,.12,1.08,.43)),1,0);
  sign(front,'LOTUS POND',base+.64,'#4e6352',.022,.024);
  art.uplight(gx+.15,gz,2.2,6);
  for(const [x,z,angle] of [[-466.46,-100.85,.10],[-476.62,-107.61,-.68],[-471.87,-88.94,-.40]]){
    const y=art.floor(x,z);
    art.box(x,z,.39,.14,.032,y+.125,'#8b765f',angle);
    art.box(x,z,.38,.026,.105,y+.16,'#8b765f',angle);
    for(const side of [-1,1])art.box(x+Math.cos(angle)*side*.13,z-Math.sin(angle)*side*.13,.028,.10,.128,y,'#6c756a',angle);
  }
  for(const [i,[x,z]] of [[-482.5,-103.95],[-481.39,-102.42],[-469.1,-95.04],[-474.25,-92.51]].entries()){
    for(let n=0;n<9;n++){
      const a=n*2.39996, r=.13+.20*Math.sqrt(n), u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;
      const h=art.floor(u,v)+.047;
      art.surface(oval(u,v,.11,.077,6,a).map(([x,z])=>[x,h,z]),i%2?'#778e58':'#6c8b69');
      if(n%4===0)art.rock(u,v,.036,.058,h+.015,'#c989aa',a);
    }
  }
  yield;
}

function steppedShikhara(art:SiteArt,x:number,z:number,y:number,width:number,height:number,angle:number,tall=false) {
  const colors=['#a86a50','#b17352','#b57959','#bd8260'];
  const courses=tall?14:8;
  for(let i=0;i<courses;i++){
    const t=i/courses,w=width*(1-.76*t*t);
    const h=height/courses;
    art.box(x,z,w,w,h+.005,y+i*h,colors[i%colors.length],angle);
    art.box(x,z,w*1.04,w*1.04,h*.27,y+i*h,colors[(i+2)%colors.length],angle);
    for(const dx of [-.33,0,.33])for(const dz of [-1,1]){
      const [u,v]=[dx*w,dz*w*.49],c=Math.cos(angle),s=Math.sin(angle);
      art.box(x+u*c+v*s,z-u*s+v*c,w*.122,w*.082,h*.68,y+i*h+h*.22,'#b87d5b',angle);
      art.box(x+v*c+u*s,z-v*s+u*c,w*.082,w*.122,h*.68,y+i*h+h*.22,'#b87d5b',angle);
    }
  }
  art.cylinder(x,z,width*.16,height*.095,y+height,'#c49561',16);
  art.cylinder(x,z,width*.12,height*.038,y+height*1.087,'#b78655',12,width*.078);
  art.cylinder(x,z,.018,.22,y+height*1.105,'#68544b',7);
  const h=y+height*1.105+.20;
  art.surface([[x,h,z],[x,h-.13,z],[x+.24,h-.04,z+.044]],'#b44b35','accent-lamp');
}

function* temple(art:SiteArt){
  const templeParts=footprints('temple');
  const court:Ring=[[-415.87,-114.96],[-412.92,-114.80],[-407.61,-114.10],[-407.37,-111.66],[-413.04,-111.12],[-415.67,-112.22]];
  art.grade(court,.018,'#d2b194');
  for(let j=0;j<5;j++)art.path([[-415.53,-113.94+j*.37],[-407.77,-113.18+j*.37]],.057,.024,'#b98469');
  for(const [i,part] of templeParts.entries()){
    const isShrine=i===3;
    const {x,z,axis,y,top,faces}=shell(art,isShrine?{...part,height:.47}:part,'#ae7656','#b98360');
    for(const face of faces){
      face.ledge(.01,.99,y+.035,y+.12,.082,'#8d5944');
      face.ledge(.02,.98,top-.125,top-.04,.12,'#ca9570');
      const niches=Math.max(1,Math.round(face.length/.39));
      for(let n=0;n<niches;n++){
        const t=(n+.5)/niches,[a,,b]=face.point(t,0,.035);
        art.arch(a,b,top-.359,Math.min(.16,face.length/niches*.66),.22,Math.atan2(face.nx,face.nz),'#835746',true);
        face.ledge(t-.02,t+.02,top-.434,top-.13,.043,'#c78d68');
      }
    }
    if(isShrine){
      const [sx,sz]=axis.at(-axis.w*.20,0);
      steppedShikhara(art,sx,sz,top,Math.min(1.43,axis.d*.80),1.61,axis.angle,true);
      const [px,pz]=axis.at(axis.w*.145,0);
      steppedShikhara(art,px,pz,top,.9,.67,axis.angle);
      art.uplight(sx-.40,sz+.85,4.2,13);
      art.uplight(px+.32,pz+.73,3.8,12);
    }else if(i===1||i===2){
      steppedShikhara(art,x,z,top,Math.min(.68,axis.d*.71),.36,axis.angle);
    }else{
      for(let n=0;n<6;n++){
        const [a,b]=axis.at((n-2.5)*axis.w/7,0);
        art.box(a,b,.14,axis.d*.22,.21,top,'#ba8461',axis.angle);
      }
    }
    const entry=edgeFacing(faces,-1,-.35);
    const [lx,,lz]=entry.point(.47,0,.32);
    art.uplight(lx,lz,3.0,10);
    yield;
  }
}

function hospitalWing(art:SiteArt,part:Part,levelCount:number,cladding:string,trim:string,towards:Point,caption?:string){
  const {y,top,faces,axis}=shell(art,part,cladding,'#aea994');
  const pitch=(part.height-.71)/levelCount;
  for(const face of faces){
    windows(face,y+.42,levelCount,pitch,'#687d80','ribbons');
    for(let i=0;i<levelCount;i++){
      const h=y+.37+i*pitch;
      face.ledge(.05,.95,h,h+.042,.043,trim);
    }
    face.ledge(.02,.98,top-.17,top+.03,.06,trim);
  }
  const front=edgeFacing(faces,...towards);
  if(caption){
    front.ledge(.06,.94,top-.26,top-.049,.069,'#f1e1c4');
    sign(front,caption,top-.155,'#535b57',.039,.078);
  }
  equipment(art,axis,0,0,.33,.24,top);
  return {front,y,top,axis};
}

function* basava(art:SiteArt){
  for(const [i,part] of footprints('basava').entries()){
    const labels=['BASAVATARAKAM','DAY CARE','JAMSETJI TATA BLOCK','RESEARCH'];
    const {front,y,top}=hospitalWing(art,part,i===2?6:5,i===2?'#d2d2c4':'#c3ac8a',
      i===2?'#a8afa8':'#84654f',[.29,1],labels[i]);
    if(i===0){
      front.panel(.03,.97,y+.12,y+.46,'#594b41','glass',.027);
      front.ledge(.08,.69,y+.47,y+.57,.08,'#a76e86');
      sign(front,'OUTPATIENT',y+.521,'#f0ddcc',.016,.088,true);
      canopy(art,front,y+.54,1.60,.29,'#9c7e65');
    }else if(i===2){
      const [x,,z]=front.point(.65,0,.19),ring=oval(x,z,.30,.27,12);
      art.prism(ring,y+.08,top-y-.22,'#708d96','#99a8a6');
      for(const [j,face] of walls(art,ring).entries()){
        for(let n=0;n<5;n++){
          face.panel(.05,.95,y+.29+n*.48,y+.60+n*.48,j%4===0?'#d5b897':'#86a4a8',j%4===0?'lamp':'glass',.019);
        }
      }
    }
    const [x,,z]=front.point(.5,0,.15);
    art.glow(x,z,y+.32,2.9,9.5);
    yield;
  }
}

function* muffakham(art:SiteArt){
  const courtyard:Ring=[[-236.27,-262.07],[-235.14,-262.25],[-231.07,-262.79],[-229.83,-261.70],[-232.09,-261.17],[-236.11,-260.29]];
  art.grade(courtyard,.013,'#b8a68f');
  const lanes:Ring=[[-235.77,-261.12],[-232.00,-262.04],[-229.80,-261.84],[-225.4,-262.20]];
  art.path(lanes,.48,.017,'#b39e85');
  for(const [i,part] of footprints('muffakham').entries()){
    const tone=['#d3cbb7','#c5c6b6','#cbc3ae','#b7a892'];
    const caption=i===0?'M J COLLEGE':i===4?'SULTAN UL ULOOM':undefined;
    const {front,y,top,axis}=hospitalWing(art,part,i%3===0?4:3,tone[i%tone.length],'#e4dccc',[.16,-1],caption);
    if(i===0||i===4){
      for(let n=0;n<4;n++){
        const h=y+.41+n*(top-y-.62)/4;
        front.ledge(.10,.88,h,h+.07,.21,'#d5cdb7');
        front.panel(.10,.88,h+.07,h+.12,'#6c887e','metal',.215);
      }
      canopy(art,front,y+.43,1.13,.34,'#d1c6ae');
    }
    for(const dx of [-.18,.18]){
      const [x,z]=axis.at(dx,-.12);
      art.cylinder(x,z,.087,.13,top,'#56605b',9);
    }
    yield;
  }
  pole(art,-232.22,-261.73);
  pole(art,-227.93,-261.71);
}

function* gallery(art:SiteArt){
  for(const [i,part] of footprints('gallery').entries()){
    const {y,top,faces,axis}=shell(art,part,i===0?'#ddd9cb':'#cbc6b7','#a6a292');
    const front=edgeFacing(faces,-.24,1);
    if(i===0){
      front.panel(.10,.38,y+.12,top-.16,'#596968','glass',.028);
      front.panel(.40,.87,top-.37,top-.17,'#e1d4c2','solid',.032);
      word(front,'KALAKRITI',.64,top-.268,.023,'#545956',false,.036);
      const swatches=['#943e64','#e4aa56','#647d8a','#6d8b65','#986452'];
      for(const [n,color] of swatches.entries())
        front.panel(.53+n*.056,.585+n*.056,y+.18,y+.27+(n%3)*.078,color,'solid',.038);
      canopy(art,front,y+.39,.60,.13,'#666b64');
    }else{
      front.panel(.09,.84,y+.15,y+.49,'#617476','glass',.02);
      sign(front,'ART CAFE',top-.10,'#69554e',.020);
    }
    const [x,,z]=front.point(.26,y,.13);
    art.glow(x,z,y+.29,2.0,9);
    equipment(art,axis,0,0,.19,.19,top,.09);
    yield;
  }
}

function* studios(art:SiteArt){
  const stageParts=footprints('studios');
  const drive:Ring=[[-430.08,-256.68],[-433.84,-258.63],[-434.76,-261.92],[-436.95,-264.02],[-439.47,-263.14]];
  art.path(drive,.69,.014,'#9c9d91');
  for(const [i,part] of stageParts.entries()){
    const stage=i===1||i===3;
    const {y,top,faces,axis}=shell(art,part,stage?'#a2a3a0':'#aa8671',stage?'#898f90':'#92938b');
    const front=edgeFacing(faces,1,.41);
    if(stage){
      front.panel(.11,.45,y+.044,y+.54,'#666e70','metal');
      front.panel(.55,.88,y+.044,y+.50,'#646b6d','metal');
      faceSlats(front,y+.07,y+.49,.12,.44,'#838a86');
      faceSlats(front,y+.07,y+.45,.56,.87,'#838a86');
      sign(front,i===3?'ANR SOUND AND VISION':'SOUND STAGE',top-.17,'#e8e4d1',.04);
      for(let n=0;n<10;n++){
        const u=(n-4.5)*axis.w/10;
        art.box(...axis.at(u,0),.034,axis.d*.79,.041,top,'#707878',axis.angle,'metal');
      }
    }else{
      for(const face of faces)windows(face,y+.14,i===2?2:1,.254,darkGlass);
      if(i===2)sign(front,'FILM SCHOOL',top-.16,'#f1ddba',.03);
    }
    const [x,,z]=front.point(.28,y,.27);
    art.glow(x,z,y+.33,2.6,8);
    yield;
  }
  const [x,z]=[-430.34,-257.42],y=art.floor(x,z);
  const entrance=surfaceBox(x,z,.17,1.44,-.31);
  art.prism(entrance,y-.014,.65,'#a17564','#ccae95');
  const front=edgeFacing(walls(art,entrance),1,.31);
  front.panel(.05,.95,y+.19,y+.58,'#e4ddcc','solid',.021);
  sign(front,'ANNAPURNA',y+.344,'#414e60',.028,.025);
  const a=front.point(.39,y+.445,.024),b=front.point(.61,y+.445,.024),c=front.point(.50,y+.547,.024);
  art.surface([a,b,c],'#a84d43');
  art.uplight(x+.17,z,2.8,7);
}

function faceSlats(face:Wall,low:number,high:number,start:number,end:number,color:string){
  for(let y=low;y<high;y+=.045)face.panel(start,end,y,y+.015,color,'metal',.021);
}

function* care(art:SiteArt){
  const [part]=footprints('care');
  const {y,top,faces,axis}=shell(art,part,'#c4c6be','#9ca8a4');
  const direction:Point=[-.83,-.55];
  const main=edgeFacing(faces,...direction);
  for(const face of faces){
    if(face.length<.35)continue;
    const visible=face.nx*direction[0]+face.nz*direction[1]>.14;
    if(visible){
      face.ledge(.04,.96,y+.58,top-.16,.057,'#e2e4dc');
      const seams=Math.max(2,Math.ceil(face.length/.12));
      for(let n=1;n<seams;n++){
        const t=n/seams;
        face.panel(t-.012,t+.012,y+.63,top-.17,n%4===0?'#a6a9a5':'#c8ccc7','metal',.063);
      }
      for(let n=0;n<7;n++)
        face.panel(.045,.955,y+.72+n*.43,y+.736+n*.43,'#b2bdb8','metal',.064);
      if(face.length>.75){
        const [x,,z]=face.point(.50,y,.07);
        art.box(x,z,.16,.13,.026,y+.57,'#e3b0c2',0,'accent-lamp');
      }
    }else windows(face,y+.55,8,.36,'#70878d');
    face.panel(.10,.92,y+.08,y+.47,'#567079','glass',.021);
  }
  main.ledge(.10,.90,top-.81,top-.24,.077,'#eef0e7');
  sign(main,'CARE',top-.42,'#943c58',.072,.092,true);
  sign(main,'HOSPITALS',top-.63,'#436275',.027,.093);
  sign(main,'EMERGENCY',y+.55,'#9a4551',.020,.044,true);
  canopy(art,main,y+.49,1.02,.19,'#9da9a6');
  const [x,,z]=main.point(.52,y,.08);
  art.glow(x,z,y+.35,2.1,9);
  equipment(art,axis,.0,-.35,.37,.24,top,.18);
  yield;
}

function* virinchi(art:SiteArt){
  const [part]=footprints('virinchi');
  const {y,top,faces,axis}=shell(art,part,'#c8ae7f','#a9a594');
  const main=edgeFacing(faces,-1,.30);
  for(const face of faces){
    windows(face,y+.58,7,.44,'#4e5a61','ribbons');
    for(const h of [y+.41,y+1.67,top-.31,top-.068])
      face.ledge(.023,.977,h,h+.068,.059,'#dec399');
  }
  main.ledge(.08,.92,y+.48,top-.34,.09,'#b8986b');
  for(let i=0;i<8;i++){
    const s=.13+.105*i;
    for(let j=0;j<6;j++)
      main.panel(s,s+.055,y+.66+j*.48,y+1.005+j*.48,'#4f5f64',j%3===i%3?'lamp':'glass',.099);
    const [x,,z]=main.point(s-.023,y,.135);
    art.cylinder(x,z,.084,2.71,y+.63,'#cdae79',10,.065);
    art.cylinder(x,z,.126,.07,y+3.33,'#e0c397',10);
    art.cylinder(x,z,.11,.09,y+.54,'#dfbf8d',10);
  }
  main.ledge(.04,.96,top-.40,top-.24,.17,'#dbc096');
  const a=main.point(.15,top-.24,.155), b=main.point(.85,top-.24,.155),c=main.point(.5,top+.29,.155);
  art.surface([a,b,c],'#cfb182');
  art.beam(a,c,.070,'#e4c89d');
  art.beam(b,c,.070,'#e4c89d');
  sign(main,'VIRINCHI',top-.322,'#684e42',.043,.180);
  const [gx,,gz]=main.point(.50,y,.098);
  art.arch(gx,gz,y+.07,.79,.48,Math.atan2(main.nx,main.nz),'#586b6e',false,'glass');
  canopy(art,main,y+.50,1.55,.24,'#a3977f');
  for(const t of [.18,.5,.82]){
    const [x,,z]=main.point(t,y,.22);
    art.uplight(x,z,4.12,12);
  }
  equipment(art,axis,0,-.29,.34,.27,top,.17);
  yield;
}

function* police(art:SiteArt){
  for(const [i,part] of footprints('police').entries()){
    const {y,top,faces,axis}=shell(art,part,i?'#ab9b87':'#a67966','#a9a498');
    const front=edgeFacing(faces,-.82,.52);
    for(const face of faces){
      for(let n=1;n<Math.floor(part.height/.082);n++)
        face.panel(.01,.99,y+n*.082,y+n*.082+.011,'#b3927d','solid',.016);
      if(face.length>.30)windows(face,y+.13,i?1:2,i?.22:.38,darkGlass);
      face.ledge(0,1,top-.115,top+.035,.043,'#bcae98');
    }
    if(i===0){
      front.ledge(.08,.92,top-.111,top+.03,.048,'#536b7a');
      sign(front,'POLICE',top-.034,'#efdbc3',.024,.051,true);
      front.panel(.30,.69,y+.035,y+.37,'#666864','glass',.028);
      canopy(art,front,y+.39,.82,.15,'#82776c');
    }
    const [x,,z]=front.point(.50,y,.17);
    art.glow(x,z,y+.44,2.2,7);
    equipment(art,axis,0,-.18,.18,.17,top,.08);
    yield;
  }
}

export const banjaraLandmarkBuilders:Record<BanjaraLandmarkKey,Builder> = {
  'banjara-landmark:market':market,
  'banjara-landmark:hotel':hotel,
  'banjara-landmark:jvr':jvr,
  'banjara-landmark:temple':temple,
  'banjara-landmark:lotus':lotus,
  'banjara-landmark:basava':basava,
  'banjara-landmark:muffakham':muffakham,
  'banjara-landmark:gallery':gallery,
  'banjara-landmark:studios':studios,
  'banjara-landmark:care':care,
  'banjara-landmark:virinchi':virinchi,
  'banjara-landmark:police':police,
};
