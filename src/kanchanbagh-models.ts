import survey from './kanchanbagh-survey.json';
import { yard } from './heritage-district-kit';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { arrival, parkedCar, patterns, publicBlock, trees } from './saidabad-art';
import { type Ring, type SiteArt } from './site-model-kit';
import { along, bench, greens, railings, signAt } from './southeast-art';
import { block, bollard, curtain, footpath, lettering, nightEntry, roof } from './streetscape-model-kit';

const sky='#7faeba';
const ivory='#dcd8ca';
const windowGlass=['#52656d','#70838a','#5c7075'];
const duskBrick='#ae7768';
const south:[number,number]=[0,1];

export function* apolloDrdo(art:SiteArt){
  const [main,...annexes]=survey.apollo;
  const b=block(art,{p:main.p as Ring,h:main.h},ivory,'#bab4a3',south);
  roof(art,b,'#cfcaaf',false);
  yield* curtain(b,3,{band:'punched',pitch:.34,colors:windowGlass,frame:'#b4c3bc'},.19,.11);

  const {front:f,grade,top}=b;
  f.ledge(.005,.995,top-.205,top-.025,.063,sky);
  f.ledge(.015,.985,grade+.42,grade+.56,.084,sky);
  for(let j=0;j<14;j++){
    const t=(j+.5)/14;
    const [x,,z]=f.point(t,0,.081);
    const angle=Math.atan2(f.nx,f.nz);
    art.arch(x,z,grade+1.04,.36,.26,angle,'#dcd6c1',false);
    art.arch(x+f.nx*.01,z+f.nz*.01,grade+1.051,.268,.181,angle,'#819599',false,'glass');
    f.ledge(t-.196/f.length,t-.15/f.length,grade+.59,top-.20,.083,ivory);
  }

  const [tx,,tz]=f.point(.46,0,.15);
  const tower=yard(art,tx,tz,Math.atan2(f.nz,f.nx)-Math.PI/2);
  const base=art.floor(tx,tz)-.04;
  art.cylinder(tx,tz,.34,top-base+.44,base,'#ddd9ca',24);
  tower.box(0,.17,.67,.36,.36,top+.082,'#e3decc');
  tower.box(0,.01,.27,.23,.086,top+.424,'#adc5c1');
  for(const level of [.38,.84,1.24]){
    tower.box(-.093,-.32,.042,.019,.153,base+level,'#65787b','glass');
    tower.box(.093,-.32,.042,.019,.153,base+level,'#65787b','glass');
  }

  const signMid=.22;
  for(const t of [signMid-.12,signMid+.12]){
    const [x,,z]=f.point(t,0,-.055);
    art.box(x,z,.025,.031,.29,top,'#787b76');
  }
  lettering(f,'APOLLO DRDO',top+.262,'#b65c5a',.031,signMid,-.044);
  lettering(f,'HOSPITAL',top+.132,'#b65c5a',.025,signMid,-.044);
  const entry=.73;
  const portico=nightEntry(art,f,sky,.65,.35,'#769299',entry);
  f.ledge(entry-.15,entry+.15,portico+.433,portico+.532,.664,'#a9c7c4');
  lettering(f,'APOLLO HOSPITALS',portico+.481,'#edf0df',.019,entry,.674);
  yield;

  for(const [i,p] of annexes.entries()){
    yield* publicBlock(art,p,{wall:'#d3cec0',top:i?'#9eb4ad':'#a7a698',frame:'#b1af99',glass:windowGlass,
      heading:south,label:i?'CANTEEN':undefined});
  }

  const walk:Ring=[[440.64,701.38],[442.55,701.48],[446.49,702.02],[449.66,702.14]];
  const forecourt:Ring=[[442.68,699.12],[449.55,700.06],[450.01,701.87],[443.05,701.28]];
  art.grade(forecourt,.081,'#b3b7a0');
  patterns(art,walk);
  for(const [i,x] of [443.04,443.96,444.78,445.53,446.24,447.3,448.23,449.03].entries()){
    const z=700.12+(x-443.0)*.117;
    art.tree(x,z,.67+(i*3%5)*.043,greens[i%5],true);
    if(i%3===0)bollard(art,x,z+.46);
  }
  for(const [i,p] of [[440.52,702.77],[440.79,704.96],[442.37,705.32],[450.41,701.32]].entries()){
    poleLight(art,p[0],p[1],.45+(i%2)*.07);
  }
  const sideGarden:Ring=[[441.03,702.32],[448.97,703.02],[449.61,704.37],[442.28,704.24],[441.18,703.49]];
  art.grade(sideGarden,.076,'#818d6b');
  along([[441.52,702.66],[444.23,702.94],[448.76,703.36]],.26,([x,z],_,i)=>{
    art.rock(x,z,.155,.14,art.floor(x,z)+.105,greens[i%greens.length],i);
  });
  for(const [i,[x,z]] of [[442.27,703.5],[443.32,703.56],[445.81,703.91],[447.17,703.54],[448.58,703.79]].entries())
    art.tree(x,z,.87+i%3*.14,greens[i]);
  const dropoff=yard(art,448.57,701.52,.14);
  for(let i=0;i<5;i++){
    const u=(i-2)*.22;
    art.path([dropoff.at(u,-.23),dropoff.at(u,.067)],.012,.133,'#e0d7bb');
  }
  parkedCar(art,448.52,701.44,1.71,'#e1dbcc');
}

export function* kvKanchanbagh(art:SiteArt){
  for(const [i,part] of survey.kv.entries()){
    const heading:[number,number]=i===0?[-.21,-1]:i<3?[1,0]:[-1,0];
    const b=block(art,{p:part.p as Ring,h:part.h},i===0?duskBrick:'#d7cfb9','#b4a591',heading);
    roof(art,b,'#c5b99c',false);
    yield* curtain(b,i<5?2:1,{band:'punched',pitch:.34,colors:windowGlass,frame:'#e3d9c4'},.081,.082);
    for(const f of b.faces){
      f.ledge(.005,.995,b.grade+.02,b.grade+.079,.038,'#718b96');
      if(i<5)f.ledge(.004,.996,b.grade+.383,b.grade+.412,.062,'#ddd4bc');
    }
    if(i===0){
      const f=b.front,y=nightEntry(art,f,'#ddd1bb',.27,.32,'#687b7f');
      lettering(f,'KV KANCHANBAGH',y+.43,'#e9debf',.019,.50,.282);
      for(const t of [.34,.61]){
        const [x,,z]=f.point(t,0,.29),a=yard(art,x,z);
        art.rock(x,z,.11,.14,a.grade(0,0)+.12,'#788153',t);
      }
    }
    yield;
  }

  const courtyard:Ring=[[391.19,729.86],[395.57,729.20],[396.17,733.42],[393.83,733.8],[392.81,733.16],[391.50,733.47]];
  art.grade(courtyard,.074,'#bbae94');
  const walk:Ring=[[395.27,731.03],[394.95,732.09],[394.16,733.75]];
  footpath(art,walk,'#c9bca5');
  railings(art,[[395.42,731.28],[395.23,732.51]],.13,'#627c8d');
  art.tree(394.88,730.24,1.01,'#718346');
  art.tree(393.54,733.42,.74,'#607854');
  art.tree(392.60,730.78,.72,'#6a815a');

  const field=yard(art,394.45,744.48,-.184);
  const corners:Ring=[[0,-4.81],[2.94,-4.81],[3.53,-4.25],[3.53,4.07],[2.93,4.72],
    [-2.93,4.72],[-3.53,4.07],[-3.53,-4.25],[-2.94,-4.81]].map(([u,v])=>field.at(u,v));
  art.grade(corners,.071,'#a99a79');
  art.grade(field.rectangle(0,0,5.33,7.89),.088,'#858e5e');
  art.path([...corners,corners[0]],.067,.106,'#d9c7a0');
  art.path([field.at(-2.55,0),field.at(2.55,0)],.024,.105,'#c9c39f');
  art.path([field.at(0,-.65),field.at(0,.65)],.032,.107,'#d7c3a3');
  for(const u of [-2.37,2.52]){
    const [x,z]=field.at(u,-4.12);
    poleLight(art,x,z,.51);
    bench(art,...field.at(u,4.03),field.turn);
  }
  arrival(art,[[390.23,737.31],[390.53,736.6],[391.04,736.15]],'KV KANCHANBAGH',1.38);
}

const housingPaint=['#c6bea2','#d2c7ae','#bdbb9e','#d1c6ac'];
const roofPaint=['#b0aa98','#a5a392','#b4ab93'];
const edgeGardens:Ring[]=[
  [[360.13,752.96],[362.56,752.0],[366.7,750.34]],
  [[366.31,759.66],[369.91,760.14],[371.51,760.6]],
  [[373.51,756.52],[374.73,754.7],[375.96,752.99]],
  [[375.59,747.8],[377.39,747.09],[379.12,746.36]],
  [[387.56,750.93],[388.32,753.13],[388.92,755.55]],
  [[394.96,766.81],[395.19,766.9],[395.41,766.99],[395.64,767.08],[395.87,767.17]],
  [[414.67,765.27],[414.43,765.35],[414.2,765.44],[413.96,765.52],[413.72,765.6],[413.49,765.68],[413.25,765.77],[413.01,765.85],[412.77,765.93],[412.54,766.02],[412.3,766.1],[412.3,766.1],[412.07,766.19],[411.85,766.28],[411.62,766.36],[411.39,766.45]],
  [[413.84,774.92],[415.5,773.86],[417.62,772.71]],
  [[424.27,754.34],[427.27,753.46],[429.72,752.3]],
  [[433.01,743.81],[439.51,741.72],[443.84,740.38]],
];

function townshipSign(art:SiteArt){
  const q=yard(art,350.37,761.63,1.92);
  const top=Math.max(q.grade(-.87,0),q.grade(.87,0))+.67;
  for(const u of [-.87,.87]){
    const grade=q.grade(u,0);
    q.box(u,0,.12,.22,top-grade,grade,'#c7c7b9');
    q.box(u,0,.15,.24,.057,top-.13,'#b67a51');
    art.glow(...q.at(u-.10,-.11),top-.17,1.7,2.1);
  }
  for(let i=0;i<10;i++){
    const left=(i-5)*.174,right=left+.174;
    const arch=(u:number)=>q.point(u,0,top+.17*(1-(u/.87)**2));
    art.beam(arch(left),arch(right),.11,'#c3c6ba',.13);
  }
  q.box(0,-.026,1.24,.068,.11,top+.102,'#d9d6be');
  const f=edgeFacing(walls(art,q.rectangle(0,-.026,1.24,.068)),-.94,-.34);
  word(f,'DRDO TOWNSHIP',.5,top+.153,.019,'#354f75');
}

export function* labQuarters(art:SiteArt){
  for(const [i,part] of survey.quarters.entries()){
    const b=block(art,{p:part.p as Ring,h:part.h},housingPaint[i%housingPaint.length],roofPaint[i%roofPaint.length],south);
    roof(art,b,'#b6ae98',false);
    yield* curtain(b,2,{band:'punched',pitch:.44,colors:windowGlass,frame:'#c1b697'},.071,.078);
    for(const f of b.faces){
      if(f.length<1.18)continue;
      f.ledge(.017,.982,b.grade+part.h*.483,b.grade+part.h*.483+.030,.093,'#a79076');
      for(const t of [.25,.75]){
        f.ledge(t-.12/f.length,t+.12/f.length,b.grade+.13,b.top-.074,.040,'#c8baa0');
      }
    }
    if(i%5===0&&b.axis.w>1.6){
      const [x,z]=b.axis.at(0,0);
      art.box(x,z,.39,.31,.12,b.top+.032,'#b7aa8e',b.axis.angle);
      const [tx,tz]=b.axis.at(.14,.036);
      art.cylinder(tx,tz,.07,.088,b.top+.16,'#7e8073',8);
    }
    if(i%3===0)yield;
  }

  for(const [i,edge] of edgeGardens.entries()){
    trees(art,edge,.83,1.08);
    if(i%2===0)along(edge,2.2,([x,z])=>poleLight(art,x+.13,z+.11,.46));
    yield;
  }

  for(const path of [
    [[358.42,755.75],[367.77,759.02],[369.88,759.79]],
    [[377.06,752.38],[382.88,749.96],[385.67,748.92]],
    [[395.0,775.91],[396.44,775.32],[399.22,773.79]],
    [[422.1,772.77],[427.14,769.88],[434.12,765.9]],
    [[434.51,748.19],[450.62,743.05],[464.44,738.56],[476.64,734.64]],
  ] as Ring[]){
    footpath(art,path,'#b4ab95');
    along(path,2.85,([x,z])=>poleLight(art,x,z,.45));
    yield;
  }

  townshipSign(art);
  const green=yard(art,419.11,762.51,-.48);
  art.grade(green.rectangle(0,0,3.08,1.84),.068,'#829064');
  art.path([green.at(-1.39,.56),green.at(1.45,.55)],.21,.103,'#c0ad8d');
  for(const u of [-.85,.70]){
    bench(art,...green.at(u,.40),green.turn);
    const xz=green.at(u,-.45);
    art.tree(...xz,.69,'#778954');
  }
  const [x,z]=green.at(.95,.50),y=art.floor(x,z);
  art.glow(x,z,y+.33,1.1,1.6);
  signAt(art,...green.at(-1.35,.39),green.turn,.78,'LAB QUARTERS');
}
