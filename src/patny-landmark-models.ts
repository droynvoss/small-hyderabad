import { doorOn, yard } from './heritage-district-kit';
import { edgeFacing, roofEdge, walls, word, type Wall } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import footprints from './patny-landmark-footprints.json';

type Part={p:Ring;h:number};
const {patny,patnyStreetfront,taj,mahakali}=footprints as Record<keyof typeof footprints,Part[]>;
const cream='#d4cbb8', ivory='#ddd7c9';

function nameplate(face:Wall,label:string,y:number,width:number,background:string,ink:string) {
  const half=width/2;
  face.ledge(.5-half,.5+half,y-.075,y+.075,.028,background);
  word(face,label,.5,y,Math.min(.023,face.length*width/(label.length*4.2)),ink,false,.033);
}

function roof(art:SiteArt,part:Part,top:number,trim:string) {
  const f=frame(part.p),s=yard(art,f.x,f.z,-f.angle);
  roofEdge(art,part.p,top+.055,trim,.065);
  s.box(-f.w*.17,f.d*.23,.39,.31,.20,top+.012,'#aeaa9d');
  s.box(f.w*.18,-f.d*.17,.32,.26,.075,top+.015,'#90958f');
  s.box(f.w*.18,-f.d*.17,.34,.28,.024,top+.09,'#abad9f','metal');
}

function mallFront(art:SiteArt,front:Wall,y:number) {
  const stone='#e0d7c2', moulding='#c2b49b', grille='#514941';
  front.panel(.014,.986,y+.23,y+2.01,stone,'solid',.021);
  front.ledge(.27,.73,y+1.02,y+2.13,.047,stone);
  front.ledge(.26,.74,y+2.13,y+2.19,.071,'#d5c8ae');
  for(const [left,right] of [[0,.27],[.73,1]])front.ledge(left,right,y+1.91,y+1.98,.055,moulding);

  for(const [i,[left,right]] of [[.052,.26],[.296,.704],[.74,.948]].entries()){
    const upper=i===1?2.06:1.895;
    front.ledge(left,right,y+1.026,y+upper,.065,grille);
    front.panel(left+.018,right-.018,y+1.064,y+upper-.039,'#807367','solid',.067);
    for(let slat=0;slat<11;slat++){
      const t=left+.026+(right-left-.052)*slat/10;
      front.panel(t-.0025,t+.0025,y+1.07,y+upper-.044,'#615547','metal',.071);
    }
    const inset=i===1?.044:.032;
    for(const [n,[bottom,top]] of [[1.12,1.42],[1.49,i===1?1.87:1.82]].entries()){
      const a=left+inset,b=right-inset;
      front.ledge(a,b,y+bottom,y+top,.082,'#3f3a37');
      front.panel(a+.006,b-.006,y+bottom+.013,y+top-.013,
        ['#a98071','#635a6a','#817d62','#82666d','#5d7178','#ab8f73'][i*2+n],'solid',.085);
      front.panel(a+.012,b-.012,y+bottom+.049,y+bottom+.061,'#c4a994','solid',.089);
    }
  }
  front.ledge(.35,.65,y+1.936,y+2.018,.081,'#8c5147');
  word(front,'CHENNAI',.5,y+1.976,.016,'#f3d4a2',false,.087);
  front.ledge(.043,.957,y+.822,y+1.015,.105,'#94443d');
  front.panel(.057,.943,y+.838,y+.853,'#cba36c','solid',.110);
  word(front,'THE CHENNAI',.5,y+.968,.010,'#efd7a4',false,.112);
  word(front,'SHOPPING MALL',.5,y+.902,.015,'#f3d5a2',false,.113);
  front.ledge(.066,.934,y+.750,y+.822,.29,'#65594e');
  front.panel(.08,.92,y+.780,y+.816,'#8f795e','metal',.295);

  for(const [left,right] of [[.08,.295],[.32,.68],[.705,.92]]){
    front.ledge(left,right,y+.211,y+.748,.042,'#9f896d');
    front.panel(left+.012,right-.012,y+.234,y+.716,'#415965','glass',.064);
    front.panel(left+.025,right-.025,y+.322,y+.584,'#b99a74','window-light',.068);
    for(const t of [left+.022,(left+right)/2,right-.022])
      front.panel(t-.007,t+.007,y+.22,y+.738,'#655c51','metal',.077);
    front.panel(left+.015,right-.015,y+.573,y+.589,'#766b5d','metal',.079);
  }
  for(let step=0;step<5;step++){
    const height=y-.005+step*.045;
    front.ledge(.052+step*.008,.948-step*.008,height,height+.046,.43-step*.075,
      step%2===0?'#a66a5d':'#b77b69');
  }
  for(const t of [.25,.5,.75]){
    const [x,,z]=front.point(t,y,.19);
    art.glow(x,z,y+.57,1.16,2.55);
  }
}

function* chennaiStreetfront(art:SiteArt) {
  for(const [i,part] of patnyStreetfront.entries()){
    const f=frame(part.p),y=art.floor(f.x,f.z)-.048,top=y+part.h;
    const faces=walls(art,part.p),front=edgeFacing(faces,0,-1);
    art.prism(part.p,y,part.h,i===0?'#ccbea5':'#b7b3a3','#b0aa99');
    for(const face of faces){
      if(face===front&&i===0)continue;
      if(i===0){
        for(let row=0;row<4;row++){
          const at=y+.37+row*.37;
          face.panel(.07,.94,at,at+.045,'#b2a38e','solid',.019);
        }
        continue;
      }
      const bays=Math.max(2,Math.round(face.length/.43));
      for(let floor=0;floor<3;floor++)for(let bay=0;bay<bays;bay++){
        const left=(bay+.16)/bays,right=(bay+.85)/bays,base=y+.36+floor*.43;
        face.panel(left,right,base,base+.24,'#596a72','glass',.021);
        face.ledge(left,right,base-.023,base+.013,.035,'#b2aa9a');
      }
    }
    if(i===0)mallFront(art,front,y);
    roof(art,part,top,ivory);
    yield;
  }
}

function* mall(art:SiteArt) {
  const [part]=patny,f=frame(part.p),y=art.floor(f.x,f.z)-.04,top=y+part.h;
  const faces=walls(art,part.p),east=edgeFacing(faces,1,0);
  art.prism(part.p,y,part.h,'#d3d0c5','#c7c8c0');
  for(const face of faces){
    face.ledge(.008,.992,y+.02,y+.13,.029,'#a5a296');
    face.ledge(.005,.995,top-.13,top-.043,.077,'#dedbd0');
    if(face.length<2.3)continue;
    face.ledge(.012,.988,y+1.14,y+1.21,.087,'#e2ded1');
    face.ledge(.015,.985,y+2.48,y+2.56,.084,'#ddd9ce');
    const count=Math.max(2,Math.round(face.length/1.25));
    for(let i=0;i<count;i++){
      const a=(i+.082)/count,b=(i+.925)/count;
      face.panel(a,b,y+1.25,y+2.44,i%2===0?'#dcd8cc':'#d7d4c8','solid',.018);
      if(face!==east&&i%3===1)face.panel(a,b,y+.31,y+.55,'#888f89','metal',.022);
    }
    art.beam(face.point(.015,top-.048,.008),face.point(.985,top-.048,.008),.088,'#ece8db');
  }
  yield;

  // Tall pale cladding sits above the raised shop ground and its separate glass entry.
  const gate=.60;
  east.ledge(.042,.962,y+.005,y+.11,.47,'#b7ada0');
  east.ledge(.067,.926,y+.067,y+.20,.33,'#c0b9ab');
  for(const [i,t] of [.14,.27,.39,.51,.735,.822,.912].entries()){
    const half=i>3?.043:.050,lit=i===3||i>3;
    east.panel(t-half,t+half,y+.16,y+.49,'#89948e',lit?'glass':'metal',.024);
    if(i<4)continue;
    east.ledge(t-half-.007,t+half+.007,y+.49,y+1.09,.035,'#c7b68e');
    east.panel(t-half,t+half,y+.56,y+1.011,'#54676e','glass',.049);
    east.panel(t-half+.015,t+half-.015,y+.592,y+.767,'#ae9071','window-light',.058);
    east.ledge(t-half-.014,t+half+.014,y+.506,y+.55,.083,'#d1c7ac');
    const [x,,z]=east.point(t,y,.14);
    art.glow(x,z,y+.53,1.48,2.7);
  }
  east.panel(gate-.054,gate+.073,y+.19,y+1.92,'#425a64','glass',.040);
  for(let i=0;i<=6;i++){
    const t=gate-.054+i*.127/6;
    east.panel(t-.002,t+.002,y+.20,y+1.91,'#829496','metal',.046);
  }
  east.ledge(gate-.079,gate+.098,y+1.10,y+1.16,.52,'#9ca9a3');
  east.panel(gate-.055,gate+.073,y+.23,y+.75,'#7a8a85','window-light',.050);
  const [x,,z]=east.point(gate+.012,y,.24);
  art.glow(x,z,y+.69,1.90,3.4);
  for(const [a,b] of [[.047,.562],[.674,.953]]){
    east.ledge(a,b,y+.03,y+.141,.473,'#bcb1a0');
    const count=Math.round((b-a)*east.length/.11);
    for(let i=0;i<=count;i++){
      const t=a+(b-a)*i/count;
      east.panel(t-.0016,t+.0016,y+.141,y+.328,'#695e56','metal',.474);
    }
    east.panel(a,b,y+.311,y+.328,'#72665d','metal',.482);
  }
  yield;

  // Satellite imagery shows a broad roof set inside the light perimeter and a few plant housings.
  const plant:Ring=[[317.41,-389.98],[316.32,-390.21],[314.93,-386.54],[316.52,-386.23]];
  art.prism(plant,top,.018,'#b6b8ae','#b7bab0');
  roofEdge(art,plant,top+.036,'#e3decf',.037);
  for(const [x,z,w,d] of [[316.54,-388.05,.56,.42],[315.41,-384.89,.53,.37],[312.75,-386.21,.88,.39],[312.03,-382.61,.46,.36]]){
    art.box(x,z,w,d,.126,top+.013,'#a8aaa0',.218);
    art.box(x,z,w+.03,d+.025,.025,top+.139,'#cacac0',.218);
  }
  yield;
}

function* hotel(art:SiteArt) {
  for(const [i,part] of taj.entries()){
    const f=frame(part.p),y=art.floor(f.x,f.z)-.085,top=y+part.h;
    const faces=walls(art,part.p),front=edgeFacing(faces,-.25,-1);
    art.prism(part.p,y,part.h,'#c0b8a7','#a9ab9c');
    for(const face of faces){
      const count=Math.max(2,Math.round(face.length/.45)),floors=i===0?5:4;
      for(let level=0;level<floors;level++){
        const base=y+.31+level*.35;
        face.ledge(.02,.98,base,base+.049,.038,ivory);
        for(let col=0;col<count;col++){
          const a=(col+.11)/count,b=(col+.84)/count;
          face.panel(a,b,base+.062,base+.30,'#526b75','glass',.031);
          if((col+level)%3!==1)face.panel(a+.04/count,b-.04/count,base+.077,base+.278,'#a9977d','window-light',.037);
        }
      }
    }
    if(i===0){
      front.panel(.20,.80,y+.04,y+.31,'#616d69','glass',.032);
      front.ledge(.13,.87,y+.30,y+.37,.22,'#aca08b');
      nameplate(front,'TAJ MAHAL HOTEL',y+.47,.80,'#5c6057','#eedbb5');
      const [a,,b]=front.point(.5,y,.20);art.glow(a,b,y+.25,1.4,2.7);
    }
    roof(art,part,top,cream);
    yield;
  }
}

function* temple(art:SiteArt) {
  const [porch,sanctuary,hall]=mahakali;
  const f=frame(porch.p),y=art.floor(f.x,f.z)-.035;
  const faces=walls(art,porch.p),front=edgeFacing(faces,.18,-1);
  art.prism(porch.p,y,.113,'#a99d83','#b8ab93');
  art.prism(porch.p,y+.525,.117,'#c9bda0','#c3bca8');
  roofEdge(art,porch.p,y+.66,'#ae9979',.068);
  for(const face of faces.filter(face=>face!==front&&face.nz<.3)){
    face.ledge(0,1,y+.11,y+.535,.008,'#c5b599');
    face.panel(.13,.87,y+.31,y+.47,'#a99b83','solid',.011);
  }

  // Recessed metal doors run along the street portico of the shrine.
  front.panel(.038,.962,y+.127,y+.526,'#584733','solid',.011);
  for(let bay=0;bay<6;bay++){
    const a=.047+bay*.151,b=a+.143,m=(a+b)/2;
    front.ledge(a,b,y+.147,y+.186,.051,'#a27b46');
    front.ledge(a,b,y+.449,y+.487,.052,'#af8b51');
    front.ledge(a-.009,a+.010,y+.128,y+.524,.055,'#c3a165');
    for(let bar=0;bar<9;bar++){
      const t=a+.012+bar*(b-a-.024)/8;
      front.panel(t-.0018,t+.0018,y+.176,y+.462,'#bda069','metal',.054);
    }
    for(const shift of [-.033,.033]){
      const t=m+shift;
      const at=(angle:number)=>front.point(t+Math.cos(angle)*.024,y+.317+Math.sin(angle)*.050,.061);
      for(let segment=0;segment<8;segment++)
        art.beam(at(segment*Math.PI/4),at((segment+1)*Math.PI/4),.009,'#d1af71');
    }
    front.panel(m-.003,m+.003,y+.18,y+.456,'#7b5d3b','metal',.059);
  }
  front.ledge(.935,.958,y+.124,y+.532,.056,'#c3a165');
  for(let step=0;step<3;step++){
    const y0=y-.004+step*.036;
    front.ledge(.042,.960,y0,y0+.036,.138-step*.036,'#ad9e85');
  }
  front.ledge(.015,.985,y+.515,y+.586,.082,'#a7604d');
  word(front,'SRI UJJAINI MAHAKALI',.50,y+.55,.014,'#f1d4a1',false,.088);
  front.ledge(.016,.984,y+.590,y+.637,.092,'#d0b982');

  for(const [t,w,h] of [[.15,.21,.19],[.325,.22,.22],[.50,.32,.27],[.675,.22,.22],[.85,.21,.19]]){
    doorOn(art,front,t,y+.643,w,h,'#c5ac78','#9a8063','round');
    const [x,,z]=front.point(t,y,.056);
    art.ellipsoid(x,z,y+.691,w*.24,h*.21,w*.15,'#bda280');
    art.ellipsoid(x,z,y+.755,w*.12,h*.14,w*.11,'#d0b888');
  }
  const [x,,z]=front.point(.5,y,.105);
  art.glow(x,z,y+.43,1.45,2.45);

  const core=frame(sanctuary.p),base=art.floor(core.x,core.z)-.04;
  art.prism(sanctuary.p,base,.730,'#c4b59b','#b8ac93');
  roofEdge(art,sanctuary.p,base+.745,'#b9a483',.05);
  const s=yard(art,core.x,core.z,-core.angle);
  for(let level=0;level<3;level++){
    const scale=1-level*.185;
    s.box(.11,.09,.65*scale,.47*scale,.111,base+.72+level*.096,level%2===0?'#c7ab7a':'#ac9470');
  }
  s.box(.11,.09,.25,.20,.09,base+1.002,'#c8ae80');
  yield;

  const a=frame(hall.p),courtY=art.floor(a.x,a.z)-.035,court=yard(art,a.x,a.z,-a.angle);
  art.prism(hall.p,courtY,.20,'#bdac91','#cec1a6');
  const opening=court.rectangle(0,0,.52,.45);
  art.prism(hall.p,courtY+.63,.12,'#d3c6ac','#d0caba',[opening]);
  for(const u of [-1.02,-.51,.51,1.02])for(const v of [-.43,.43]){
    court.box(u,v,.095,.11,.50,courtY+.17,'#a39276');
    court.box(u,v,.14,.15,.054,courtY+.584,'#b8a482');
  }
  for(const side of [-1,1]){
    court.box(0,side*.53,1.97,.082,.047,courtY+.746,'#bdaf98');
    art.glow(...court.point(0,side*.34,courtY+.43),1.45,2.5);
  }
  yield;
}

export const patnyLandmarkBuilders={
  'secunderabad:patny':mall,'secunderabad:patnyStreetfront':chennaiStreetfront,'secunderabad:taj':hotel,'secunderabad:mahakali':temple,
};
