import { hospitalBadge } from './hospital-signs';
import { siteExcavator, towerCrane, workFloodlights } from './tower-crane';
import { yard } from './heritage-district-kit';
import { edgeFacing, facadeMark, equipment, poleLight, roofEdge, walls } from './hitec-facade';
import { ironBoundary } from './landmark-boundary-kit';
import type { MapPoint } from './transit-data';
import { middle, type Point3, type Ring, type SiteArt } from './site-model-kit';
import {
  block, bollard, curtain, gate, glazedLevel, lettering, nightEntry, raisedPlanter, roof,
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
  lettering(podium.front,'PHOENIX',entry+.605,'#e3d9b7',.041,.46,.10);
  yield* grounds(art,survey,{...edge,plinth:.092,height:.162},.53);
  poleLight(art,-564.35,-168.55,.47);
  raisedPlanter(art,-564.06,-168.62,-.73,.45);
}

// Set both posts directly on the break in the Check Post Road hoarding.
function mantriPortal(art:SiteArt,[west,east]:Ring[]) {
  const [a,b]=west[west.length-1],[c,d]=east[0],half=Math.hypot(c-a,d-b)/2;
  const q=yard(art,(a+c)/2,(b+d)/2,Math.atan2(d-b,c-a)),y=q.grade(0,0);
  for(const s of [-1,1]){
    const floor=q.grade(half*s,0);
    q.box(half*s,0,.124,.17,y+.59-floor,floor,'#3a627a');
    q.box(half*s,0,.14,.19,.09,y+.59,'#c8893f');
    q.box(half*s,.39,.063,.75,.29,floor+.02,'#527383','metal');
  }
  const sign=q.rectangle(0,0,half*2+.15,.166);
  art.prism(sign,y+.68,.226,'#eae0c9');
  lettering(walls(art,sign)[0],'MANTRI A',y+.795,'#364e62',.044,.5,.085);
  q.box(.98,.96,.46,.62,.33,q.grade(.98,.96),'#83999e');
  q.box(.98,.96,.51,.66,.047,q.grade(.98,.96)+.33,'#dbd9c7');
  poleLight(art,...q.at(-.96,.95),.58);
}

function* mantri(art:SiteArt,{parts,boundary,arrival}:Survey){
  const lot=boundary.flat();
  art.grade(lot,.042,'#b39d80');
  art.path(arrival,1.19,.073,'#c5b399');
  art.path([arrival[2],[-526.21,-233.69],[-529.83,-230.81],[-533.71,-226.6]],.78,.077,'#cab49a');
  for(const run of boundary){
    for(let i=1;i<run.length;i++){
      const [x,z]=run[i-1],[u,v]=run[i],n=Math.ceil(Math.hypot(u-x,v-z)/.54);
      const at=(j:number,h:number):Point3=>{
        const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
        return [a,art.floor(a,b)+h,b];
      };
      for(let j=0;j<n;j++){
        art.surface([at(j,0),at(j,.32),at(j+1,.32),at(j+1,0)],j%4?'#69879a':'#e1ddd0','metal');
        art.beam(at(j,0),at(j,.34),.024,'#56646b');
      }
    }
    yield;
  }
  mantriPortal(art,boundary);
  // The permit allows a ground floor plus seven upper floors. Leave the
  // decks open around the lift cores and step down the unfinished ends.
  for(const [i,{p,h}] of parts.entries()){
    const [x,z]=middle(p),y=Math.max(...p.map(a=>art.floor(...a)))+.06;
    if(h<1){
      art.prism(p,y-.22,h+.22,'#918477','#817d74');
      continue;
    }
    const core=yard(art,x,z,-.39);
    core.box(0,0,.52,.89,h+.31,y-.16,'#8e8273');
    const levels=Math.round(h/.345);
    const deck:Ring=p.map(([u,v])=>[x+(u-x)*.988,z+(v-z)*.988]);
    for(let j=0;j<=levels;j++){
      const base=y+j*h/levels;
      art.prism(deck,base-.064,.064,'#c5bcac',j===levels?'#b4a38c':'#857e72');
    }
    for(const [k,face] of walls(art,deck).entries()){
      if(face.length<.24)continue;
      const n=Math.ceil(face.length/.59);
      for(let j=0;j<n;j++){
        const [a,,b]=face.point((j+.15)/n,0,-.062);
        art.box(a,b,.091,.107,h+.09,y-.11,'#a99c8a',.39);
        if((i+j+k)%3!==0)art.box(a,b,.022,.023,.17,y+h,'#825738',.39);
      }
      if(face.length>.95){
        face.panel(.036,.964,y+h-.31,y+h-.287,'#d49a49','metal');
        if((k+i)%3===0)face.panel(.06,.94,y+h-.98,y+h-.38,'#58887c');
        else if((k+i)%3===1)face.panel(.12,.62,y+.36,y+1.02,'#b58565','solid',-.08);
      }
    }
    for(const side of [-1,1]){
      core.box(.42*side,.06,.19,.77,.069,y+h,'#a67c54');
      for(let k=-1;k<=1;k++)core.box(.42*side+k*.054,.06,.018,.81,.024,y+h+.07,'#755339');
    }
    yield;
  }
  // Slew outwards over separate halves of the site, keeping both hook paths clear.
  towerCrane(art,-523.68,-233.46,4.93,-2.47,'#e5a34a',5.74);
  towerCrane(art,-518.18,-235.56,4.38,-.43,'#dfaf62',5.35);
  siteExcavator(art,-522.37,-236.52,-.04);
  for(const [x,z] of [[-526.7,-232.17],[-520.86,-236.77],[-510.51,-236.14]]){
    const stock=yard(art,x,z,-.39);
    for(let j=0;j<4;j++)stock.box(0,j*.118,.83,.098,.14,stock.grade(0,0)+.047,j%2?'#9a8674':'#a3947a');
    workFloodlights(art,...stock.at(-.59,0),stock.grade(-.59,0)+.042);
  }
  for(let i=0;i<15;i++){
    const x=-523.3+i*1.1,z=-238.04+.027*i+.14*Math.cos(i*2.2);
    art.tree(x,z,.88+.19*(i%3),i%2?'#517448':'#386344',false,'canopy');
  }
  for(const [x,z] of [[-532.62,-229.1],[-530.51,-232.84],[-529.25,-234.33],[-507.43,-237.22]])
    art.tree(x,z,1.04,'#517448',false,'canopy');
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
  hospitalBadge(front,'APOLLO CRADLE',.5,grade+.877,.98,.481,.118,'#654870');
  lettering(front,'DHARANI DEVI',grade+.491,'#4d7280',.021,.61,.097,false);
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
  front.ledge(.30,.68,top-.55,top-.13,.092,'#eeede5');
  facadeMark(front,'OMEGA HOSPITALS',.49,top-.34,front.length*.36,.375,.107,'#5a5b55',false);
  modestEntry(art,outer,'OMEGA','#ddded0','#eeeadc',.47,.23);
  roof(art,outer,dark);
  yield* grounds(art,survey,{...edge,plinth:.089},.28);
}

function* deshaw(art:SiteArt,survey:Survey) {
  const part=survey.parts[0];
  const charcoal='#515858',aluminium='#a4a6a0',concrete='#b9b8ab';
  const {faces,front,grade,top}=block(art,part,charcoal,'#8c9698',[.63,-.78]);
  const glazing={band:'curtain' as const,pitch:.22,
    colors:['#54737e','#66858c','#778f96','#59727f'],frame:'#46565d'};
  for(let level=0;level<5;level++){
    const y=grade+.05+level*.403;
    for(const face of faces){
      glazedLevel(face,level,y,y+.395,glazing);
      face.ledge(.002,.998,y+.005,y+.054,face===front?.115:.036,charcoal);
    }
    yield;
  }

  // A deep metal canopy shades the planted upper terrace on the park frontage.
  const roofTop=top+.40,slab=top+.045;
  front.ledge(.004,.996,slab-.042,slab+.028,.24,aluminium);
  front.panel(.024,.976,slab+.038,slab+.133,'#6f8b94','glass',.21);
  const [p1,p2,p3,p4]=[[0,-.54],[1,-.54],[1,.43],[0,.43]].map(([t,d])=>{
    const [x,,z]=front.point(t,0,d);return [x,z] as MapPoint;
  });
  const canopy=[p1,p2,p3,p4];
  art.prism(canopy,roofTop-.082,.082,charcoal,'#969996');
  art.surface(canopy.map(([x,z]):Point3=>[x,roofTop-.082,z]).reverse(),'#c3c2b5');
  for(const t of [.08,.30,.57,.86]) {
    for(const offset of [-.025,.025]){
      art.beam(front.point(t,slab,.132),front.point(t+offset,roofTop-.085,.344),.023,aluminium);
    }
    const [x,y,z]=front.point(t,roofTop-.094,.365);
    art.box(x,z,.044,.043,.014,y,'#eee7d2',0,'lamp');
  }

  // Keep the photovoltaic racks east of the raised atrium with a clear maintenance aisle.
  for(let row=0;row<12;row++){
    const depth=-.90-row*.314;
    const shift=.013*row;
    for(let col=0;col<4;col++){
      const a=.086+col*.090+shift,b=a+.076;
      const panel=[front.point(a,top+.048,depth),front.point(b,top+.048,depth),
        front.point(b,top+.070,depth-.245),front.point(a,top+.070,depth-.245)];
      art.surface(panel,'#3b4e5b','metal');
      art.beam(panel[0],panel[1],.009,'#839096');
      for(const point of [panel[0],panel[2]]){
        const [x,y,z]=point;
        art.box(x,z,.021,.021,y-top,top,'#777f7c');
      }
    }
  }
  const opening:MapPoint[]=[[.81,-.97],[.82,-2.34],[.54,-2.34]];
  const skylight=opening.map(([t,d])=>front.point(t,top+.062,d));
  art.prism(skylight.map(([x,,z])=>[x,z]),top,.062,'#a9aaa0');
  const ridge=front.point(.716,top+.237,-1.93);
  for(let i=0;i<skylight.length;i++){
    const a=skylight[i],b=skylight[(i+1)%skylight.length];
    art.surface([a,b,ridge],'#819da3','glass');
    art.beam(a,b,.024,'#c6c6bc');
    art.beam(a,ridge,.022,'#b5bcb5');
  }
  const rear=yard(art,-573.04,-167.63,2.02);
  rear.box(0,0,.48,.35,.12,top,'#a9aaa4');
  rear.box(0,0,.42,.31,.018,top+.12,'#697577','metal');
  yield;

  const floor=grade+.128;
  front.ledge(.075,.735,floor+.30,floor+.35,.055,'#43494c');
  front.ledge(.755,.984,floor+.231,floor+.524,.13,'#263845');
  facadeMark(front,'D E SHAW & CO',.869,floor+.38,front.length*.20,.219,.141,'#eeeee2');
  const canopyHeight=floor+.277;
  const canopyEdge=([t,d]:[number,number])=>front.point(t,canopyHeight+(d>.10?.02:0),d);
  const reach:MapPoint[]=[[.07,.055],[.735,.055],[.716,.33],[.658,.49],[.515,.54],[.356,.51],[.199,.53],[.103,.365]];
  for(let i=1;i<reach.length-1;i++){
    const face=[canopyEdge(reach[0]),canopyEdge(reach[i]),canopyEdge(reach[i+1])];
    art.surface(face,'#a7afa9','metal');
    art.surface(face.map(([x,y,z]):Point3=>[x,y-.016,z]).reverse(),'#b8bdb1','metal');
  }
  for(let i=0;i<reach.length;i++){
    art.beam(canopyEdge(reach[i]),canopyEdge(reach[(i+1)%reach.length]),.025,aluminium);
  }
  for(const t of [.18,.47,.66]){
    const foot=front.point(t+.036,0,.40);
    foot[1]=art.floor(foot[0],foot[2])+.018;
    art.beam(foot,front.point(t,canopyHeight,.463),.022,aluminium);
    const [x,y,z]=front.point(t,canopyHeight-.021,.34);
    art.lamp(x,z,y);
  }

  // The forecourt connects the sidewalk opening to the building's front doors.
  art.path(survey.arrival,.54,.065,'#a7a99d');
  art.path([survey.arrival[2],[-569.78,-172.92]],.37,.068,'#bfc1b5');
  yield* ironBoundary(art,survey.boundary,{...edge,wall:'#a4a195',cap:concrete,metal:'#969b91',
    plinth:.106,height:.221,postPitch:.73});
  const gapA=survey.boundary[0][1],gapB=survey.boundary[1][0];
  gate(art,gapA,gapB,'#929a96');
  const kiosk=yard(art,-570.05,-174.04,.67),base=art.floor(-570.05,-174.04);
  kiosk.box(0,0,.38,.35,.29,base,'#b5b0a1');
  kiosk.box(0,.176,.27,.028,.105,base+.135,'#5f7980','glass');
  kiosk.box(0,0,.45,.40,.047,base+.284,'#bdc1b9');
  art.lamp(-570.05,-174.04,base+.261);
  for(const p of [[.16,.66],[.84,.59]]){
    const [x,,z]=front.point(p[0],0,p[1]);
    raisedPlanter(art,x,z,.67,.45,true);
  }
}

function* ivy(art:SiteArt,survey:Survey) {
  const [tower,wing]=survey.parts;
  const copper='#986f5a',rib='#ba9379',screen='#8f6452';
  const y=art.floor(...middle(tower.p));
  const retail=inset(tower.p,.88),grade=Math.min(y,...retail.map(p=>art.floor(...p)))-.075;
  const skirt=y+.63,baseGlass=skirt+.77,top=y+tower.h;
  art.prism(retail,grade,skirt-grade,'#b9bab5');
  art.prism(tower.p,skirt,top-skirt,'#72838b','#8b8f88');
  art.surface(tower.p.map(([x,z]):Point3=>[x,skirt,z]).reverse(),'#ab9988');

  const faces=walls(art,tower.p),front=edgeFacing(faces,.63,-.78);
  const lobby=edgeFacing(walls(art,retail),.63,-.78);
  const glazing={band:'curtain' as const,pitch:.26,colors:['#617e89','#61838e','#7694a1','#587784'],frame:'#596f78'};
  for(const face of faces){
    const bays=Math.max(5,Math.round(face.length/.51));
    for(let bay=0;bay<bays;bay++){
      const a=(bay+.05)/bays,b=(bay+.95)/bays;
      face.panel(a,b,skirt+.009,baseGlass-.025,bay%3===0?copper:screen,'metal',.015);
      for(let band=1;band<7;band++){
        const level=skirt+band*.103;
        face.panel(a,b,level,level+.010,'#b0846d','metal',.019);
      }
      const t=bay/bays;
      face.ledge(Math.max(0,t-.018),t+.018,skirt-.065,top+.19,.064,rib);
    }
    face.ledge(.974,1,skirt-.065,top+.19,.064,rib);
    face.ledge(.004,.996,skirt-.072,skirt+.013,.076,copper);
    for(let level=0;level<8;level++){
      const low=baseGlass+level*.350;
      glazedLevel(face,level,low,low+.349,glazing);
    }
    face.ledge(.002,.998,top+.145,top+.212,.086,copper);
    const gutter=face===front?'#627956':'#879084';
    face.ledge(.025,.975,top+.015,top+.066,.077,gutter);
    yield;
  }
  // Keep both sign rails proud of the vertical copper ribs.
  front.ledge(.032,.288,skirt+.31,skirt+.62,.075,copper);
  front.ledge(.535,.945,skirt+.35,skirt+.65,.075,copper);
  facadeMark(front,'IVY',.16,skirt+.465,front.length*.214,.203,.084,'#eff7fc');
  facadeMark(front,'D E SHAW & CO',.74,skirt+.50,front.length*.38,.216,.084,'#eee9df');
  for(const fraction of [.22,.48,.74]){
    const [x,,z]=front.point(fraction,0,-.16);
    art.box(x,z,.38,.29,.12,top,'#8a8e89',-.66);
    art.box(x,z,.32,.23,.024,top+.116,'#626e6f',-.66,'metal');
  }
  for(let i=0;i<7;i++){
    const [x,,z]=front.point(.09+i*.126,0,.029);
    art.ellipsoid(x,z,top+.071,.097,.040,.054,'#697e55');
  }

  const rear=block(art,wing,'#acaaa1','#a7a69a',[.63,-.78]);
  for(const face of rear.faces){
    if(face===rear.faces[0])continue; // The first edge is the seam against the main tower.
    for(let row=0;row<8;row++){
      const low=rear.grade+.25+row*.379;
      glazedLevel(face,row,low,low+.35,{...glazing,band:'ribbon',pitch:.37});
      if(row>=3)face.ledge(.018,.982,low+.169,low+.201,.043,'#ac9c85');
    }
    yield;
  }
  roof(art,rear,'#b6b2a4',false);
  const equipmentLine=walls(art,wing.p)[1];
  for(const t of [.40,.62,.77]){
    const [x,,z]=equipmentLine.point(t,0,-.36);
    art.box(x,z,.35,.26,.10,rear.top,'#878b85',.41);
  }

  // The landscaped strip sits between the front glazing and the existing service road.
  const forecourt:Ring=[[-574.85,-175.85],[-573.00,-174.37],[-573.14,-174.17],[-574.89,-175.57]];
  art.grade(forecourt,.061,'#73855d');
  for(const [x,z] of [[-574.49,-175.52],[-573.77,-174.91]]){
    art.tree(x,z,.44,'#688358',true);
  }
  art.path(survey.arrival,.22,.077,'#bfb9aa');
  for(const [x,z] of [[-575.41,-175.91],[-575.24,-175.75],[-575.03,-175.63]])bollard(art,x,z);
  nightEntry(art,lobby,'#d1ccc0',.165,.62,'#57727c',.56);
  for(const at of [.19,.44,.69,.87]){
    const [x,,z]=lobby.point(at,0,.09),h=art.floor(x,z);
    art.lamp(x,z,h+.295);
  }
  yield* ironBoundary(art,survey.boundary,{...edge,wall:'#989b8e',cap:'#c2c0ad',
    metal:'#5f6864',plinth:.146,height:.252,postPitch:.76});
  const entrancePiers:MapPoint[]=[[-574.80,-176.49],[-573.43,-176.70]];
  for(const [x,z] of entrancePiers){
    const h=art.floor(x,z);
    art.box(x,z,.123,.129,.27,h-.014,'#aeafa6',.64);
    art.box(x,z,.142,.149,.031,h+.246,'#c0c3b6',.64);
  }
}

const builders:Record<Parcel,Build>={ivy,deshaw,mantri,lithop,trendset,taj,cradle,telangana,ntv,omega};
export const kbrPerimeterBuilders=Object.fromEntries(Object.entries(builders).map(([key,build])=>[
  `kbr-perimeter:${key}`,(art:SiteArt)=>build(art,surveys[key as Parcel]),
])) as Record<KbrPerimeterKey,(art:SiteArt)=>Generator<void>>;

