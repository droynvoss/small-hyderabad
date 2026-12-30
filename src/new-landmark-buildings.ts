import { grandHotelPlan, sagarHomeoPlan, southAbidsPlan } from './new-landmark-places';
import { clock, doorOn, flutedColumn, gable, openArch, yard, type Yard } from './heritage-district-kit';
import { edgeFacing, facadeMark, roofEdge, walls, word } from './hitec-facade';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import { buildFrontage } from './landmark-boundaries';
import { addDistrictTree } from './district-tree-art';

const pale='#dfceae',trim='#eadfc9',shadow='#6e6a60';
const masonry={masonry:'#b8a98d',cap:'#cfc1a7',iron:'#595e53',base:.24,rail:0,pitch:1.05};

function* palaceWing(art:SiteArt,q:Yard,u:number,v:number,w:number,d:number,y:number,columns:number) {
  const floor=q.rectangle(u,v,w,d);
  art.prism(floor,y-.14,1.26,pale,'#b5a998',[],'lime-plaster');
  roofEdge(art,floor,y+1.13,trim,.070);
  const faces=walls(art,floor);
  for(const face of faces){
    const bays=Math.max(1,Math.min(columns,Math.round(face.length/.60)));
    for(const at of [.10,.50,.57,1.01])face.ledge(.01,.99,y+at,y+at+.030,.051,trim);
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays,spacing=face.length/bays;
      doorOn(art,face,t,y+.09,spacing*.64,.39,trim,'#756a5e','round',i%5===2);
      doorOn(art,face,t,y+.61,spacing*.56,.36,trim,'#596969','round');
      const [x,,z]=face.point(t-.42/bays,y,.041);
      flutedColumn(art,x,z,y+.113,.398,.028,trim);
      const [u,,v]=face.point(t+.42/bays,y,.041);
      flutedColumn(art,u,v,y+.602,.406,.025,trim);
    }
    yield;
  }
  gable(art,q,u,v,w+.07,d+.09,y+1.10,.15,'#966e59','#826253',Math.min(d*.33,w*.17));
}

export function* sardarMahal(art:SiteArt) {
  const q=yard(art,120.18,490.50,.235),y=q.grade(0,0)+.035;
  const plot=q.rectangle(0,.06,6.08,6.60);
  art.grade(plot,.035,'#b3a38b');
  art.grade(q.rectangle(0,.18,3.48,3.89),.052,'#bdad92');
  for(const u of [-1.31,1.31])art.path([q.at(u,-2.04),q.at(u,2.11)],.036,.061,'#d2c0a4');
  yield* palaceWing(art,q,-2.31,.15,1.18,5.85,y,8);
  yield* palaceWing(art,q,2.34,.23,1.12,5.84,y,8);
  yield* palaceWing(art,q,.02,2.75,3.54,1.08,y,6);

  // A real passage under the north range leads into the court.
  const gateway=yard(art,...q.at(0,-2.66),q.turn);
  openArch(art,gateway,3.58,1.05,y-.01,.70,1.10,.94,pale,trim);
  gateway.box(0,0,3.64,1.02,.043,y+1.093,trim);
  const north=edgeFacing(walls(art,gateway.rectangle(0,0,3.56,.94)),.20,-.98);
  for(const t of [.14,.30,.70,.86]){
    doorOn(art,north,t,y+.117,.235,.40,trim,shadow,'round');
    doorOn(art,north,t,y+.697,.22,.28,trim,'#63716c','round');
  }
  word(north,'SARDAR MAHAL',.50,y+.909,.026,'#877451');
  gable(art,gateway,0,0,3.72,1.06,y+1.139,.14,'#a07860','#876550',.18);
  art.path([q.at(0,-3.70),q.at(0,-2.95),q.at(0,-1.92),q.at(0,1.85)],.98,.064,'#cbb79b');

  // The verandas and perimeter masonry meet the ranges at their corners.
  yield* buildFrontage(art,[[q.at(-3.00,-2.96),q.at(-3.00,3.29),q.at(3.00,3.29),q.at(3.00,-2.94)]],masonry);
  for(const [u,v] of [[-1.08,1.55],[1.12,-1.49]]) {
    const [x,z]=q.at(u,v);
    art.grade(oval(x,z,.30,.32,14),.074,'#8b8d64');
    addDistrictTree(art,x,z,1.31,0,Math.round((u+2)*14),'oldCity');
  }
  for(const v of [-1.70,-.65,.62,1.52])for(const u of [-1.64,1.64]){
    art.glow(...q.at(u,v),y+.43,1.35,1.8);
  }
}

export function* grandHotel(art:SiteArt) {
  const front=edgeFacing(walls(art,grandHotelPlan),.84,-.55);
  const [cx,,cz]=front.point(.5,0);
  const y=art.floor(cx,cz);
  const q=yard(art,cx,cz,Math.atan2(front.nx,-front.nz));
  const cream='#edd9b7',ivory='#f6ead3',red='#8f2826',timber='#694132',iron='#464a42';
  // Set the glass and timber doors back under the gallery. The outer
  // column line, not the dark recess, is the street-level footprint.
  const inside:Ring=grandHotelPlan.map(([x,z],i)=>i===1||i===2?[x-front.nx*.102,z-front.nz*.102]:[x,z]);
  art.prism(inside,y-.12,.946,'#d7bc96','#9b8a71',[],'architectural');
  const doors=edgeFacing(walls(art,inside),front.nx,front.nz);
  const bays=7;
  for(let i=0;i<bays;i++){
    const a=i/bays,b=(i+1)/bays,t=(i+.5)/bays;
    doors.panel(a+.008,b-.008,y+.043,y+.386,'#3e352f','solid');
    doors.panel(a+.018,b-.018,y+.058,y+.353,i===3?'#44342a':'#355055','glass',.019);
    if(i!==3){
      doors.panel(t-.003,t+.003,y+.055,y+.353,timber,'solid',.022);
      doors.panel(a+.017,b-.017,y+.054,y+.105,timber,'solid',.023);
    }
    doors.panel(a+.018,b-.018,y+.31,y+.324,'#c5935e','window-light',.024);
    front.panel(a+.004,b-.004,y+.572,y+.829,'#2c3634','glass',.002);
    for(let j=1;j<5;j++){
      const p=(i+j/5)/bays;
      front.panel(p-.0017,p+.0017,y+.594,y+.831,iron,'metal',.012);
    }
  }
  for(let i=0;i<=bays;i++){
    const t=.012+.976*i/bays;
    const u=(.5-t)*front.length;
    q.box(u,.031,.063,.135,.367,y+.035,cream);
    q.box(u,.031,.076,.148,.105,y+.037,red);
    q.box(u,.031,.079,.15,.036,y+.365,ivory);
    front.panel(t-.008,t+.008,y+.578,y+.822,cream,'solid',.018);
  }
  front.ledge(.002,.998,y+.398,y+.568,.049,ivory);
  front.ledge(.002,.998,y+.387,y+.403,.058,red);
  front.ledge(.002,.998,y+.568,y+.596,.046,cream);
  facadeMark(front,'GRAND HOTEL',.5,y+.482,1.36,.118,.061,red,false,null);
  facadeMark(front,'EST. 1935',.16,y+.48,.337,.045,.061,red,false,null);
  // Handrails, balusters and a fine diagonal grille behind the eaves.
  for(const h of [.614,.707])front.ledge(.005,.995,y+h,y+h+.015,.046,iron);
  for(let i=0;i<21;i++){
    const a=i/21,b=(i+1)/21;
    art.beam(front.point(a,y+.622,.038),front.point(b,y+.71,.038),.008,iron);
    art.beam(front.point(a,y+.71,.037),front.point(b,y+.622,.037),.008,iron);
  }
  for(let i=0;i<bays;i++){
    const t=(i+.5)/bays;
    // The small downlights are recessed into the fascia soffit.
    front.panel(t-.011,t+.011,y+.389,y+.403,'#ffdfad','lamp',.060);
    if(i%2===1)art.glowAt(front.point(t,y+.343,.069),.98,1.7);
  }
  yield;

  // Pitch both ends within the surveyed rear wall. The smaller red
  // canopy carries a raised central pediment and stops short of the road.
  gable(art,q,0,.325,2.68,.50,y+.827,.102,'#ad7952','#83604b',.16);
  const tile='#af4d32',ridge='#d67a4f',cap='#7e352a';
  const edge=(t:number)=>front.point(t,y+.762,.206);
  const top=(t:number)=>front.point(t,y+.861,-.008);
  art.surface([top(.002),top(.998),edge(.998),edge(.002)],tile);
  art.beam(edge(.002),edge(.998),.023,cap);
  for(let i=0;i<=42;i++){
    const t=.004+.992*i/42;
    art.beam(top(t),edge(t),.008,i%3?ridge:'#bf603c');
  }
  const left=edge(.41),right=edge(.59),peak=front.point(.5,y+.927,.206);
  art.surface([left,peak,right],cream);
  art.surface([left,peak,top(.5),top(.41)],tile);
  art.surface([right,top(.59),top(.5),peak],tile);
  for(const p of [left,right])art.beam(p,peak,.019,cap);
  art.beam(peak,top(.5),.015,ridge);

  // Secondary elevation faces Street No. 5. Leave the party wall blank.
  const side=edgeFacing(walls(art,inside),-.55,-.84);
  for(const t of [.19,.51,.82]){
    side.panel(t-.105,t+.105,y+.127,y+.32,'#5c5144','glass');
    side.panel(t-.105,t+.105,y+.617,y+.763,'#414949','glass');
    side.ledge(t-.119,t+.119,y+.766,y+.786,.055,tile);
    side.ledge(t-.119,t+.119,y+.104,y+.127,.039,ivory);
  }
  side.ledge(.012,.988,y+.398,y+.568,.034,ivory);
  facadeMark(side,'GRAND HOTEL',.5,y+.482,.794,.081,.043,red,false,null);
  // Continuous tiled strip from the recessed doors to the kerb.
  for(let j=0;j<2;j++)for(let i=0;i<21;i++){
    const at=(u:number,v:number):[number,number]=>{
      const [x,,z]=front.point(u/21,0,v*.119-.103);
      return [x,z];
    };
    art.grade([at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],.038,(i+j)%2?'#d0b495':'#ead7bd');
  }
  yield;
}

export function* sagarHomeo(art:SiteArt) {
  const face=edgeFacing(walls(art,sagarHomeoPlan),.78,-.63);
  const [x,,z]=face.point(.5,0),q=yard(art,x,z,Math.atan2(face.nx,-face.nz));
  const y=q.grade(0,0),blue='#104489',silver='#deddd1';
  q.box(0,.34,.58,.68,.13,y-.093,'#b6a38f');
  q.box(0,.564,.58,.23,.472,y+.037,'#ddcdb3');
  for(const u of [-.276,.276])q.box(u,.225,.028,.45,.464,y+.037,silver);
  q.box(0,.34,.58,.68,.104,y+.451,silver);
  roofEdge(art,sagarHomeoPlan,y+.553,'#cdc1aa',.022);
  q.box(0,.5,.216,.19,.087,y+.555,'#c6b9a6');
  // The branch photographs show a glass counter on the visitor's left
  // and floor-to-ceiling cabinets flanking the passage to the clinic.
  for(const s of [-1,1]){
    q.box(s*.231,.255,.055,.374,.30,y+.039,'#80888e');
    for(let i=0;i<4;i++){
      q.box(s*.202,.255,.022,.356,.039,y+.067+i*.067,['#dad6be','#b4c9ca','#d4b297','#ece2d5'][i]);
      q.box(s*.197,.255,.033,.369,.009,y+.11+i*.067,silver);
    }
    q.box(s*.231,.02,.05,.051,.345,y+.037,silver);
  }
  q.box(-.104,.201,.096,.312,.124,y+.04,'#779394');
  q.box(-.104,.201,.106,.316,.009,y+.164,'#d4e6df');
  q.box(.033,.434,.135,.014,.266,y+.04,'#76523f');
  q.box(0,-.026,.548,.053,.042,y,'#ccbba4');
  q.box(0,-.075,.559,.045,.022,y,'#ab9882');
  face.ledge(.005,.995,y+.341,y+.528,.038,blue);
  facadeMark(face,'SAGAR HOMOEO STORES',.5,y+.434,.536,.177,.044,'#ffffff',true,'SAGAR HOMOEO STORES');
  face.ledge(0,1,y+.525,y+.546,.077,silver);
  for(const t of [.15,.85])face.panel(t-.04,t+.04,y+.322,y+.34,'#ffdda0','lamp',.016);
  art.glowAt(face.point(.5,y+.272,.014),.68,1.08);
  yield;
}

export function* southAbids(art:SiteArt){
  const faces=walls(art,southAbidsPlan),front=edgeFacing(faces,-.84,.55);
  const [x,,z]=front.point(.5,0),q=yard(art,x,z,Math.atan2(front.nx,-front.nz));
  const y=q.grade(0,0),white='#fcf9ec',red='#b62a37',dark='#242c30',bronze='#b08b5f';
  art.prism(southAbidsPlan,y-.12,1.71,'#d1c7b6','#c9bfae',[],'architectural');
  roofEdge(art,southAbidsPlan,y+1.59,white,.029);
  for(const face of faces.slice(1)){
    for(let floor=0;floor<4;floor++){
      const h=y+.09+floor*.38;
      for(let i=0;i<Math.round(face.length/.44);i++){
        const span=1/Math.round(face.length/.44),t=(i+.5)*span;
        face.panel(t-.31*span,t+.31*span,h,h+.21,'#4d6269','glass');
        face.ledge(t-.36*span,t+.36*span,h+.21,h+.227,.041,white);
      }
      face.ledge(.01,.99,h+.255,h+.28,.022,'#ece1d0');
    }
    yield;
  }
  // Recessed entrance with brass mullions, display plinths and a row of
  // woven silk colours behind the ground-floor windows.
  front.ledge(.007,.993,y+.038,y+1.564,.025,dark);
  for(let i=0;i<12;i++){
    const a=i/12,b=(i+1)/12,t=(i+.5)/12;
    front.panel(a+.01,b-.01,y+.059,y+.389,i===5||i===6?'#463933':'#385860','glass',.033);
    front.ledge(a+.006,a+.011,y+.047,y+.402,.048,i<3?dark:bronze);
    if(i<3||i===5||i===6)continue;
    const fill=['#ca6340','#cc9e41','#22897b','#b13353'][i%4];
    front.panel(t-.022,t+.022,y+.096,y+.242,fill,'solid',.041);
    front.panel(t-.022,t+.022,y+.109,y+.118,'#ffd678','metal',.045);
  }
  front.ledge(.005,.25,y+.382,y+.56,.055,'#15191e');
  facadeMark(front,'SAMSUNG',.128,y+.475,.72,.114,.063,'#ffffff');
  front.ledge(.25,.99,y+.39,y+.569,.062,red);
  front.ledge(.25,.99,y+.383,y+.401,.195,bronze);
  front.ledge(.017,.983,y+.571,y+1.558,.052,white);
  facadeMark(front,'SOUTH INDIA SHOPPING MALL',.5,y+1.09,2.26,.86,.061,'#343c3c');
  for(const t of [.092,.908]){
    front.ledge(t-.068,t+.068,y+.61,y+1.516,.067,red);
    // Tall textile campaign panels flank the centre board.
    const u=(v:number)=>t+v*.06;
    front.panel(u(-1),u(1),y+.658,y+1.472,'#efe0b9','solid',.073);
    const p=(v:number,h:number)=>front.point(u(v),y+h,.077);
    art.surface([p(-.72,.694),p(-.22,1.206),p(.23,1.206),p(.67,.694)],t<.5?'#b03a56':'#186a61');
    art.beam(p(-.21,1.20),p(.43,.9),.028,'#f2b854');
    art.beam(p(-.63,.728),p(.58,.728),.018,'#ebb462');
    art.beam(p(.01,1.228),p(.01,1.316),.081,'#8e5741');
  }
  for(let i=0;i<3;i++)q.box(0,-.135+i*.045,.676,.045,.017*(i+1),y,'#ccbaa5');
  for(const t of [.31,.50,.69,.91])art.glowAt(front.point(t,y+.357,.093),1.19,1.18);
  for(const u of [-.95,.86]){
    q.box(u,.78,.51,.354,.142,y+1.59,'#ebe3d5');
    for(let j=-2;j<=2;j++)q.box(u+j*.084,.78,.052,.285,.014,y+1.732,'#707572');
  }
  yield;
}

export function* jamesStreet(art:SiteArt) {
  const outline:Ring=[[248.81,-346.09],[248.96,-348.67],[247.14,-348.77],[246.99,-346.20]];
  const q=yard(art,247.97,-347.43,-1.513),y=q.grade(0,0)+.036;
  const cream='#e0d7c2',dress='#eae4d4',blue='#65788a';
  art.prism(outline,y-.12,.978,cream,'#aba697',[],'lime-plaster');
  const faceSet=walls(art,outline),front=edgeFacing(faceSet,1,0);
  for(const face of faceSet){
    const n=face===front?5:3;
    for(const h of [.05,.494,.911])face.ledge(0,1,y+h,y+h+.039,.051,h===.494?blue:dress);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      doorOn(art,face,t,y+.077,.302,.332,dress,'#6f665a','round',face===front);
      doorOn(art,face,t,y+.554,.279,.301,dress,'#596d70','round');
      for(let l=0;l<4;l++)face.ledge(t-.082/face.length,t+.082/face.length,y+.576+l*.041,y+.586+l*.041,.053,blue);
    }
    yield;
  }
  q.box(0,.55,.88,.61,.40,y+.961,cream);
  q.box(0,.55,.98,.72,.062,y+1.348,dress);
  q.box(0,.55,.59,.53,.076,y+1.404,cream);
  const faces=walls(art,q.rectangle(0,.55,.88,.61));
  for(const face of faces){clock(art,face,.50,y+1.231,.115);face.ledge(.05,.95,y+1.292,y+1.318,.045,dress);}
  word(front,'JAMES STREET',.50,y+.877,.027,'#80605a',false,.055);
  word(front,'POLICE STATION',.50,y+.424,.018,'#766350');
  art.path([q.at(-1.19,1.07),q.at(1.19,1.07)],.24,.047,'#b9af9d');
  art.path([q.at(.14,.91),q.at(.14,1.35)],.31,.056,'#c7bcad');
  for(const u of [-.94,.96]){
    const [x,z]=q.at(u,.98);art.lamp(x,z,y+.578);art.glow(x,z,y+.39,1.37,2.25);
  }
}

export function* khazana(art:SiteArt) {
  // The heritage park condition report records an eastern entrance and vaults on all sides.
  const q=yard(art,-611.42,260.56,.482),y=q.grade(0,0)+.039;
  const plot=q.rectangle(0,0,7.60,5.92),court=q.rectangle(0,0,4.91,3.22);
  art.grade(plot,.037,'#a89e85');
  art.grade(court,.054,'#8a9165');
  const wings=[
    {u:0,v:-2.28,w:7.55,d:1.18},{u:0,v:2.26,w:7.55,d:1.19},
    {u:-3.20,v:0,w:1.20,d:3.39},{u:3.19,v:-1.19,w:1.15,d:1.08},{u:3.19,v:1.19,w:1.15,d:1.06},
  ];
  for(const {u,v,w,d} of wings){
    const ring=q.rectangle(u,v,w,d);
    art.prism(ring,y-.1,.67,'#b1a48c','#aa9f88',[],'granite');
    roofEdge(art,ring,y+.585,'#c6bba0',.061);
    const inside=edgeFacing(walls(art,ring),-u,-v),bays=Math.max(1,Math.floor(inside.length/.69));
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays;
      doorOn(art,inside,t,y+.038,Math.min(.49,inside.length/bays*.69),.405,'#c5b79d','#776c5b','pointed');
      if(i%3===1)inside.panel(t-.035,t+.035,y+.182,y+.231,'#a89d84','solid',.057);
    }
    yield;
  }
  const east=yard(art,...q.at(3.24,0),q.turn+Math.PI*.5);
  openArch(art,east,1.37,.87,y-.055,.73,.91,1.06,'#b6aa94','#d0c1a5');
  const entrance=edgeFacing(walls(art,east.rectangle(0,0,1.37,1.06)),.88,.46);
  word(entrance,'KHAZANA',.5,y+.842,.027,'#685945');
  art.path([q.at(3.93,0),q.at(3.69,0),q.at(2.55,0),q.at(-2.41,0)],.68,.069,'#c2b190');
  art.path([...court,court[0]],.26,.060,'#b2aa85');
  for(const [i,[u,v]] of [[-1.7,-.99],[-1.7,.95],[1.26,-.92],[1.28,.91]].entries()){
    addDistrictTree(art,...q.at(u,v),1.10,i%2,33+i,'oldCity');
    const level=q.grade(u,v);
    for(const j of [-1,1])q.box(u+j*.25,v,.32,.063,.052,level+.08,'#aba387');
  }
}
