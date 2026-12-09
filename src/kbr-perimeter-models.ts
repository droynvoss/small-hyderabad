import { yard } from './heritage-district-kit';
import { equipment, poleLight, roofEdge, walls } from './hitec-facade';
import { ironBoundary } from './landmark-boundary-kit';
import type { MapPoint } from './transit-data';
import { middle, type Point3, type Ring, type SiteArt } from './site-model-kit';
import {
  block, curtain, lettering, nightEntry, raisedPlanter, roof,
  type Exterior, type StreetscapePart,
} from './streetscape-model-kit';
import type { KbrPerimeterKey } from './kbr-perimeter-places';
import raw from './kbr-perimeter-survey.json';

type Parcel = keyof typeof raw;
type Survey = {parts:StreetscapePart[];boundary:Ring[];arrival:Ring};
type Build = (art:SiteArt,survey:Survey)=>Generator<void>;
type WallStyle = Parameters<typeof ironBoundary>[2];
const surveys=raw as unknown as Record<Parcel,Survey>;
const stone='#d0cabc',dark='#626864';
const blue=['#5a7b83','#537b87','#668b93','#6e9298'];
const smoke=['#5c6969','#667671','#74817b','#4a5b5c'];

const edge:WallStyle={wall:'#a5a091',cap:'#c3b9a5',metal:'#68716b',plinth:.114,height:.209,postPitch:.81,picketPitch:.104};
const yardWall:WallStyle={wall:'#767a72',cap:'#b1a895',metal:'#676f66',post:'#918b79',plinth:.217,height:.247,postPitch:1.09,picketPitch:.17};

function* grounds(art:SiteArt,{boundary,arrival}:Survey,style:WallStyle= edge,walkWidth=.27) {
  yield* ironBoundary(art,boundary,style);
  art.path(arrival,walkWidth,.093,'#b6b0a1');
  const [x,z]=arrival[1];
  const h=art.floor(x,z);
  art.box(x,z,.065,.065,.157,h+.02,'#878e84');
  art.box(x,z,.070,.070,.026,h+.174,'#dfcc9f',0,'lamp');
}

function inset(p:Ring,factor:number):Ring{
  const [cx,cz]=middle(p);
  return p.map(([x,z])=>[cx+(x-cx)*factor,cz+(z-cz)*factor]);
}

function pavedCourt(art:SiteArt,outline:Ring,marks:[MapPoint,MapPoint][]=[]) {
  art.grade(outline,.085,'#a9a89d');
  for(const mark of marks)art.path(mark,.018,.096,'#e2d8be');
}

function* lithop(art:SiteArt,survey:Survey){
  const part=survey.parts[0],y=art.floor(...middle(part.p));
  const podium=block(art,{...part,h:2.12},'#595f5a','#8f8b7c',[1,-1]);
  yield* curtain(podium,5,{band:'ribbon',pitch:.47,colors:smoke,frame:'#6c746b'},.42,.14);
  // Broad bronze panels are broken by the triangular openings under the upper offices.
  for(const face of podium.faces){
    if(face.length<1.1)continue;
    const span=Math.max(2,Math.round(face.length/.75));
    for(let i=0;i<span;i++){
      const a=(i+.045)/span,b=(i+.955)/span,t=(a+b)*.5;
      const low=y+.42,top=y+1.97;
      const point=(u:number,h:number)=>face.point(u,h,.053);
      art.surface([point(a,top),point(b,top),point(t,low+.37)],i%3===0?'#b09566':'#a79774','metal');
      art.beam(point(a,low),point(b,top),.025,'#9c8c6b');
      art.beam(point(a,top),point(b,low),.024,'#817b65');
      for(let line=1;line<5;line++){
        const v=a+(b-a)*line/5;
        const base=low+.37+(top-low-.37)*Math.abs((v-t)/(t-a));
        art.beam(point(v,base),point(v,top),.012,'#c3a97b');
      }
    }
    face.ledge(.012,.988,y+1.96,y+2.09,.091,'#a8a394');
    face.ledge(.012,.988,y+.391,y+.432,.089,'#7c7566');
    yield;
  }
  const tower=inset(part.p,.87),ring=inset(part.p,.93);
  art.prism(ring,y+2.08,.126,'#b4aa94','#8c9a7d');
  art.prism(tower,y+2.17,part.h-2.17,'#748487','#a6aa9f');
  for(const face of walls(art,tower)){
    const cols=Math.max(3,Math.round(face.length/.17));
    for(let row=0;row<14;row++){
      const low=y+2.22+row*.378;
      const limit=row>=10?.975:.956;
      face.ledge(.018,limit,low-.015,low+.017,.060,'#a4adab');
      for(let col=0;col<cols;col++){
        const a=.018+(limit-.018)*(col+.053)/cols,b=.018+(limit-.018)*(col+.947)/cols;
        face.panel(a,b,low+.027,low+.344,blue[(col*7+Math.floor(row/2))%blue.length],'glass',.025);
        if((row*5+col*3)%29<6)face.panel(a+.001,b-.001,low+.048,low+.318,'#c5ae89','window-light',.029);
      }
      if(row%5===0)yield;
    }
  }
  // Stepped terraces with planted edges face Mathur Road.
  const front=walls(art,tower).reduce((best,f)=>f.nx-f.nz>best.nx-best.nz&&f.length>1.1?f:best);
  for(const [row,reach] of [[0,.39],[1,.34],[3,.29],[5,.22],[7,.15]]){
    const low=y+2.21+row*.377;
    front.ledge(.53,.96,low-.06,low+.02,reach,'#b9b5a6');
    front.panel(.554,.95,low+.035,low+.132,'#698457','solid',reach-.028);
    front.panel(.53,.96,low+.074,low+.158,'#7d9290','glass',reach);
    for(let i=0;i<7;i++){
      const [x,h,z]=front.point(.55+i*.058,low+.128,reach-.070);
      art.ellipsoid(x,z,h,.076,.066,.062,'#778d5a');
    }
  }
  roofEdge(art,tower,y+part.h+.04,'#b9b6a7',.104);
  equipment(art,podium.axis,0,.19,.87,.58,y+part.h,.19);
  const entry=nightEntry(art,podium.front,'#8e8d80',.27,.33,'#4c777e',.48);
  lettering(podium.front,'PHOENIX',entry+.51,'#e3d9b7',.045,.46,.10);
  yield* grounds(art,survey,{...edge,plinth:.092,height:.162},.53);
  poleLight(art,-564.35,-168.55,.47);
  raisedPlanter(art,-564.06,-168.62,-.73,.45);
}

function mantriPortal(art:SiteArt,arrival:Ring) {
  const [a,b]=arrival,[x,z]=b;
  const angle=Math.atan2(b[0]-a[0],b[1]-a[1]);
  const q=yard(art,x,z,angle);
  const y=art.floor(x,z);
  for(const [width,height,depth] of [[1.13,.65,.21],[.92,.57,.36],[.74,.49,.49]]){
    for(const u of [-width/2,width/2])q.box(u,depth,.103,.123,height,y,'#b4a481');
    q.box(0,depth,width+.104,.123,.093,y+height,'#c0aa83');
  }
  const sign=walls(art,q.rectangle(0,.135,1.1,.12))[0];
  lettering(sign,'MANTRI',y+.752,'#464e58',.041,.53,.02);
  q.box(.64,-.084,.38,.48,.29,y+.02,'#a59880');
  q.box(.64,-.084,.41,.51,.041,y+.31,'#a4a599');
  q.box(.64,-.333,.31,.024,.127,y+.145,'#688689','glass');
}

function* mantri(art:SiteArt,survey:Survey){
  for(const [i,part] of survey.parts.entries()){
    const base=block(art,part,'#a8a497','#b7b4a5',[.42,-1]);
    if(part.h<1){
      yield* curtain(base,1,{band:'ribbon',pitch:.47,colors:smoke,frame:'#918b77'},.12,.12);
      roof(art,base,'#aa9e8e',false);
      continue;
    }
    const stories=Math.round(part.h/.30);
    for(const face of base.faces){
      if(face.length<.47)continue;
      const bays=Math.max(2,Math.round(face.length/.51));
      for(let row=0;row<stories;row++){
        const h=base.grade+.10+(part.h-.19)*row/stories;
        const step=(part.h-.19)/stories;
        face.panel(.025,.975,h+.035,h+step*.90,'#565957','solid',.019);
        face.ledge(.010,.990,h-.012,h+.045,.061,'#bdb7a7');
        for(let j=0;j<=bays;j++){
          const t=.027+.946*j/bays;
          face.ledge(t-.006,t+.010,h+.029,h+step,.081,(i+j)%4===0?'#9f9c91':'#b5b0a3');
          if(row>1&&row<stories-2&&(i*3+row+j*5)%9<4)
            face.panel(t+.018,t+.854/bays,h+.052,h+step*.80,'#839a98','glass',.035);
        }
      }
      yield;
    }
    roofEdge(art,part.p,base.top+.034,'#aea797',.081);
    const [x,z]=middle(part.p);
    art.box(x,z,.43,.39,.18,base.top,'#98978b',base.axis.angle);
    if(i%2===0)for(const [u,v] of [[-.24,-.19],[.27,.24]]){
      const [x,z]=base.axis.at(u,v);
      art.cylinder(x,z,.021,.181,base.top,'#77776d',6);
    }
  }
  yield* grounds(art,survey,yardWall,.72);
  mantriPortal(art,survey.arrival);
  for(const [x,z,h] of [[-529.61,-232.85,.64],[-522.51,-236.76,.8],[-511.73,-236.94,.91]])
    art.tree(x,z,h,'#6a8055',true);
}

function streetShell(art:SiteArt,part:StreetscapePart,heading:MapPoint,wall=stone){
  return block(art,part,wall,'#aaa89b',heading);
}

function modestEntry(art:SiteArt,outer:Exterior,title:string,paint='#d7d1bd',ink='#e0dfca',at=.5,depth=.22){
  const grade=nightEntry(art,outer.front,paint,depth,.68,smoke[1],at);
  lettering(outer.front,title,grade+.58,ink,.037,at,.074);
  return grade;
}

function* trendset(art:SiteArt,survey:Survey){
  const outer=streetShell(art,survey.parts[0],[.2,1],'#c6c8bd');
  const {front,grade,top}=outer;
  yield* curtain(outer,5,{band:'ribbon',pitch:.32,colors:blue,frame:'#b4b9b1'},.35,.16);
  for(const t of [.065,.28,.70,.94])front.ledge(t-.022,t+.022,grade+.091,top-.03,.152,'#d4d4c8');
  front.ledge(.03,.972,top-.091,top+.082,.141,'#d1d4c8');
  for(const [a,b] of [[.10,.263],[.72,.922]]){
    front.ledge(a,b,grade+.58,top-.110,.121,'#8c9e9f');
    for(let i=0;i<5;i++){
      const h=grade+.58+i*(top-grade-.71)/5;
      front.panel(a+.004,b-.004,h+.021,h+.283,blue[i%blue.length],'glass',.126);
      front.ledge(a,b,h-.004,h+.016,.149,'#acb9b3');
    }
  }
  nightEntry(art,front,'#bcbdad',.27,.68,smoke[1],.53);
  front.ledge(.16,.88,grade+.533,grade+.615,.164,'#a7b1aa');
  lettering(front,'TRENDSET TOWERS',grade+.574,'#eee6cc',.032,.52,.170);
  roof(art,outer,'#c2c6b9');
  yield* grounds(art,survey,edge,.235);
}

function* taj(art:SiteArt,survey:Survey){
  const outer=streetShell(art,survey.parts[0],[.18,-1],'#dbd7cb');
  const {front,grade,top}=outer;
  yield* curtain(outer,4,{band:'punched',pitch:.34,colors:smoke,frame:'#aeb0a6'},.11,.14);
  for(const t of [.06,.31,.60,.93]){
    for(const dt of [-.015,0,.015])front.ledge(t+dt-.004,t+dt+.004,grade+.43,top-.038,.047,'#eae4d6');
    for(let n=0;n<4;n++)front.ledge(t-.031,t+.033,grade+.39+n*.306,grade+.414+n*.306,.067,'#beb8a9');
  }
  for(let i=1;i<=4;i++)front.ledge(.019,.98,grade+i*.347,grade+i*.347+.049,.098,'#ded7c6');
  front.ledge(.26,.83,grade+.405,grade+.494,.087,'#c7ad78');
  lettering(front,'TAJ MAHAL HOTEL',grade+.454,'#5c513c',.022,.544,.093,false);
  // Curved glass canopy above the side stairs, with ribs returning to the front wall.
  const t=.77,width=.19,bottom=grade+.305;
  const section=(step:number,depth:number):Point3=>front.point(t+(step/8-.5)*width,bottom+.12*Math.sin(step/8*Math.PI),depth);
  for(let r=0;r<8;r++){
    art.surface([section(r,.02),section(r+1,.02),section(r+1,.42),section(r,.42)],'#748482','glass');
    for(const d of [.02,.22,.42])art.beam(section(r,d),section(r+1,d),.015,'#dad3bf');
    art.beam(section(r,.02),section(r,.42),.013,'#d6d0be');
  }
  const [x,,z]=front.point(t,0,.25);
  const q=yard(art,x,z,Math.atan2(front.nx,front.nz)),low=art.floor(x,z);
  for(let j=0;j<4;j++)q.box(0,-j*.045,.42,.36-j*.054,.035*(j+1),low-.007,'#b7af9f');
  for(const t of [.70,.85]){
    const [x,,z]=front.point(t,0,.397),base=art.floor(x,z);
    art.cylinder(x,z,.019,Math.max(.09,bottom-base),base,'#c7c6b7',8);
  }
  roof(art,outer,'#d4ccbb',false);
  pavedCourt(art,[[-526.20,-136.37],[-524.77,-136.02],[-524.74,-135.61],[-526.12,-135.83]]);
  yield* grounds(art,survey,edge,.48);
}

function* cradle(art:SiteArt,survey:Survey){
  const outer=streetShell(art,survey.parts[0],[1,-.78],'#ced3c8');
  const {front,grade,top}=outer;
  yield* curtain(outer,4,{band:'curtain',pitch:.29,colors:['#4c777a','#5e8b89','#628985','#739c95'],frame:'#849d92'},.27,.104);
  for(const face of outer.faces){
    face.ledge(.022,.977,top-.106,top+.031,.068,'#c4c9bc');
    for(const u of [.12,.43,.71,.94])face.ledge(u-.007,u+.008,grade+.36,top-.039,.091,'#c4cbbc');
  }
  front.ledge(.047,.97,grade+.387,grade+.571,.089,'#e3e2d5');
  lettering(front,'APOLLO CRADLE',grade+.492,'#604c78',.037,.49,.097,false);
  lettering(front,'DHARANI DEVI',grade+.414,'#4d7280',.021,.61,.097,false);
  nightEntry(art,front,'#d1d3c7',.29,.55,'#658d86',.6);
  roof(art,outer,'#b4c2b5');
  yield* grounds(art,survey,{...edge,plinth:.065,height:.166},.26);
}

function* telangana(art:SiteArt,survey:Survey){
  const outer=streetShell(art,survey.parts[0],[.07,-1],'#d9d4c4');
  const {front,grade,top}=outer;
  yield* curtain(outer,3,{band:'punched',pitch:.50,colors:smoke,frame:'#b2ab97'},.22,.13);
  for(const face of [front,outer.faces[(outer.faces.indexOf(front)+2)%outer.faces.length]]){
    for(let row=0;row<3;row++){
      const low=grade+.14+row*.404;
      face.ledge(.125,.872,low-.027,low+.013,.154,'#d9d2bd');
      face.panel(.128,.872,low+.06,low+.338,'#565f59','solid',.022);
      for(let i=0;i<12;i++){
        const u=.141+i*.065;
        face.ledge(u-.006,u+.006,low-.021,low+.336,.173,'#ded7c4');
        if(row>0)face.panel(u+.008,u+.055,low+.017,low+.102,'#899188','glass',.158);
        if((i+row*5)%7<2)face.panel(u+.014,u+.044,low+.126,low+.270,'#d7b682','window-light',.029);
      }
    }
    face.ledge(.022,.980,top-.071,top+.042,.089,'#e4dbc7');
    for(const t of [.079,.920]){
      const [x,,z]=face.point(t,0,-.186);
      art.cylinder(x,z,.295,.103,top-.02,'#d8cfb9',18);
      art.dome(x,z,.275,.278,top+.084,'#c6c1b1',false);
      art.cylinder(x,z,.019,.104,top+.345,'#b8a684',8);
    }
  }
  modestEntry(art,outer,'TELANGANA BHAVAN','#d5cbb7','#bd7597',.54,.23);
  roof(art,outer,'#d2cbb9',false);
  yield* grounds(art,survey,yardWall,.33);
  for(const [x,z] of [[-412.70,-117.15],[-413.89,-115.98],[-406.64,-116.11]]){
    poleLight(art,x,z,.46);
  }
}

function* ntv(art:SiteArt,survey:Survey){
  const outer=streetShell(art,survey.parts[0],[-1,.32],'#c5c9bd');
  const {front,grade,top}=outer;
  yield* curtain(outer,6,{band:'ribbon',pitch:.31,colors:blue,frame:'#a6b4af'},.40,.14);
  const entry=nightEntry(art,front,'#a6aea8',.25,.75,'#697f7c',.53);
  for(const [a,b] of [[.027,.235],[.702,.807]]){
    front.ledge(a,b,grade+.55,top-.032,.064,'#d5d8cc');
    for(let i=0;i<8;i++){
      const h=grade+.69+i*.244;
      front.panel(a+.019,b-.019,h,h+.012,'#b4b9af','solid',.067);
      if(i%2===0)front.panel(a+.037,b-.037,h+.017,h+.098,'#5e7780','glass',.067);
    }
  }
  const glazing=['#487799','#5081a3','#487e9d','#5e91ab'];
  for(const [a,b] of [[.239,.696],[.813,.966]]){
    front.ledge(a,b,grade+.543,top-.048,.070,'#547580');
    const across=Math.max(2,Math.round((b-a)*front.length/.19));
    for(let i=0;i<8;i++)for(let col=0;col<across;col++){
      const h=grade+.55+i*.267,u=a+(b-a)*col/across,v=a+(b-a)*(col+1)/across;
      front.panel(u+.002,v-.002,h+.006,h+.259,glazing[(i+col*3)%4],'glass',.084);
      if((i*5+col*3)%17<3)front.panel(u+.005,v-.005,h+.019,h+.230,'#c8ae89','window-light',.087);
    }
  }
  lettering(front,'N',grade+1.52,'#b36754',.066,.39,.093);
  lettering(front,'T',grade+1.52,'#d2a962',.066,.53,.093);
  lettering(front,'V',grade+1.52,'#b1c3c8',.066,.67,.093);
  lettering(front,'RACHANA TELEVISION',entry+.53,'#e1dbbf',.023,.51,.094);
  const [x,,z]=front.point(.53,0,.22),base=art.floor(x,z);
  const q=yard(art,x,z,Math.atan2(front.nx,front.nz));
  for(let step=0;step<4;step++)q.box(0,-step*.035,.56,.39-step*.060,.033*(step+1),base,'#abaea0');
  for(const u of [-.25,.25]){
    const a=q.point(u,.18,base+.14),b=q.point(u,-.16,base+.27);
    art.beam(a,b,.020,'#9baaa3');
    art.beam(q.point(u,.18,base+.012),a,.016,'#9baaa3');
    art.beam(q.point(u,-.16,base+.125),b,.016,'#9baaa3');
  }
  roof(art,outer,'#b5bcae');
  yield* grounds(art,survey,edge,.235);
}

function* omega(art:SiteArt,survey:Survey){
  const outer=streetShell(art,survey.parts[0],[1,.02],'#b7bab6');
  const {front,grade,top}=outer;
  yield* curtain(outer,5,{band:'punched',pitch:.39,colors:smoke,frame:'#8f9996'},.29,.13);
  for(const t of [.19,.74]){
    front.ledge(t-.034,t+.034,grade+.29,top-.125,.080,'#8a8c83');
    front.panel(t-.024,t+.024,grade+.37,top-.17,'#a47265','solid',.084);
  }
  front.ledge(.093,.911,top-.46,top-.282,.092,'#b7bcb7');
  lettering(front,'OMEGA HOSPITALS',top-.362,'#5a5b55',.041,.49,.097,false);
  modestEntry(art,outer,'OMEGA','#ddded0','#eeeadc',.47,.23);
  roof(art,outer,dark);
  yield* grounds(art,survey,{...edge,plinth:.089},.28);
}

const builders:Record<Parcel,Build>={mantri,lithop,trendset,taj,cradle,telangana,ntv,omega};
export const kbrPerimeterBuilders=Object.fromEntries(Object.entries(builders).map(([key,build])=>[
  `kbr-perimeter:${key}`,(art:SiteArt)=>build(art,surveys[key as Parcel]),
])) as Record<KbrPerimeterKey,(art:SiteArt)=>Generator<void>>;

