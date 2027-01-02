import { standingVisitor } from './standing-visitor';
import { gable,yard,type Yard } from './heritage-district-kit';
import { edgeFacing,poleLight,walls,word } from './hitec-facade';
import { exterior,frame,oval,type Ring,type SiteArt } from './site-model-kit';
import { numaishAisles,numaishGate,numaishGateTurn,numaishPavilions,numaishWheel,numaishWheelTurn } from './numaish-layout';
import stalls from './numaish-stalls.json';

const ivory='#ede5ce',iron='#54605c',amber='#ecc688';
const cloth=['#7795a1','#bc7057','#b2a17d','#6d9683','#a6636d','#b39c68'];

function tallGate(art:SiteArt,q:Yard,y:number){
  // The slim blue crown sits on an open steel frame above the long lintel.
  const blue='#22416a',red='#ae4335',cream='#eee1c4';
  const face=(u:number,v:number,w:number,d:number)=>
    edgeFacing(walls(art,q.rectangle(u,v,w,d)),-Math.sin(q.turn),Math.cos(q.turn));
  for(const u of [-1.68,-.58,.58,1.52]){
    q.box(u,0,.154,.19,.076,y,'#a99078');
    art.cylinder(...q.at(u,0),.062,.52,y+.072,cream,10);
    for(const side of [-1,1])art.beam(q.point(u,0,y+.41),q.point(u+side*.125,0,y+.58),.038,cream);
    q.box(u,0,.18,.17,.038,y+.565,cream);
  }
  q.box(-.08,0,3.44,.16,.136,y+.589,blue);
  q.box(-.08,0,3.47,.18,.026,y+.725,red);
  word(face(-.08,0,3.44,.16),'ALL INDIA INDUSTRIAL EXHIBITION - NUMAISH',.5,y+.657,.016,ivory,false,.012,'lamp');
  for(const u of [-.48,-.27,.27,.48])q.box(u,0,.021,.027,.268,y+.75,iron);
  q.box(0,0,1.01,.057,.095,y+.868,red);
  word(face(0,0,1.01,.057),'AJANTA GATE',.5,y+.917,.014,ivory,false,.012,'lamp');
  const arc=(t:number)=>y+1.217-.123*t*t;
  q.box(0,0,1.38,.054,.14,y+.976,blue);
  word(face(0,0,1.38,.054),'EXHIBITION GROUNDS',.5,y+1.045,.017,ivory,false,.014,'lamp');
  for(let i=-10;i<10;i++){
    const a=i/10,b=(i+1)/10;
    art.beam(q.point(.69*a,0,arc(a)),q.point(.69*b,0,arc(b)),.024,blue);
    art.surface([q.point(.69*a,0,y+1.09),q.point(.69*b,0,y+1.09),
      q.point(.69*b,0,arc(b)),q.point(.69*a,0,arc(a))],blue);
    q.box(.69*a,.017,.018,.017,.018,arc(a),amber,'lamp');
  }
  for(const u of [-1.13,1.05]){
    const w=u<0?.96:.80;
    q.box(u,-.122,w,.323,.54,y,cream);
    q.box(u,-.122,w+.04,.37,.049,y+.525,'#a4977b');
    for(const side of [-1,1]){
      q.box(u+side*.195,.047,.268,.024,.194,y+.216,'#354955','window-light');
      q.box(u+side*.195,.088,.31,.116,.026,y+.197,'#b99870');
      for(let i=-1;i<=1;i++)q.box(u+side*.195+i*.067,.066,.009,.016,.204,y+.21,iron);
    }
    q.box(u,.051,w,.035,.092,y+.423,red);
    word(face(u,.051,w,.035),'TICKETS',.5,y+.469,.013,ivory,false,.012);
    art.glow(...q.at(u,.17),y+.45,1.65,4);
  }
}

function bigWheel(art:SiteArt,q:Yard){
  const y=q.grade(0,0)+.028,hub=y+1.84,body='#a86f60';
  art.grade(q.rectangle(0,0,3.88,2.0),.013,'#b9a282');
  for(const side of [-1,1])for(const v of [-.50,.50]){
    art.beam(q.point(side*1.34,v,y),q.point(side*.042,v*.57,hub),.062,body);
    q.box(side*1.34,v,.20,.25,.04,y,'#8a7b69');
  }
  art.beam(q.point(0,-.42,hub),q.point(0,.42,hub),.12,iron);
  for(const u of [-1.45,1.45]){
    const [x,z]=q.at(u,.74);
    poleLight(art,x,z,.94);
    art.glow(x,z,y+.54,5.6,7.8);
  }
}

function stringLights(art:SiteArt,q:Yard,a:number,b:number,v:number,y:number){
  for(const end of [a,b])art.cylinder(...q.at(end,v),.021,.89,y,iron,6);
  for(let i=0;i<10;i++){
    const t=i/9,u=a+(b-a)*t,height=y+.89-4*t*(1-t)*.16;
    q.box(u,v,.022,.024,.027,height-.03,amber,'lamp');
    if(i<9){
      const next=(i+1)/9;
      art.beam(q.point(u,v,height),q.point(a+(b-a)*next,v,y+.89-4*next*(1-next)*.16),.011,iron);
    }
  }
}


type StallKind=keyof typeof stalls;
const categories:Record<StallKind,string[]> = {
  textiles:['HANDLOOMS','SAREES','SHAWLS'],
  craft:['HANDICRAFTS','BANGLES','WOODWORK'],
  food:['CHAAT','CHAI','SWEETS'],
};

function stall(art:SiteArt,q:Yard,u:number,w:number,d:number,base:number,kind:StallKind,variant:number){
  const roof=cloth[variant%cloth.length],shade=cloth[(variant+2)%cloth.length];
  const front=d*.42,back=-d*.45;
  q.box(u,back,w,.033,.35,base,'#a89c82');
  for(const side of [-1,1])for(const v of [back,front]){
    q.box(u+side*w*.45,v,.022,.024,.46,base,iron);
  }
  gable(art,q,u,0,w,d,base+.442,.078,roof,shade,.026);
  q.box(u,front,w,.045,.067,base+.373,roof);
  const overhang=d*.51;
  for(let i=0;i<5;i++){
    const x=u+(i-2)*w*.177;
    q.box(x,overhang,w*.092,d*.11,.012,base+.431,i%2?roof:ivory);
    q.box(x,overhang+d*.055,w*.092,.017,.046,base+.390,i%2?roof:ivory);
  }
  // Keep folded goods and bowls below the shopkeeper's eyeline.
  const counter=base+.096,depth=Math.min(.13,d*.49);
  q.box(u,d*.24,w*.80,depth*.87,.067,base+.018,'#94765d');
  q.box(u,d*.24,w*.83,depth,.011,counter-.011,'#b9a788');
  for(let i=0;i<4;i++){
    const x=u+(i-1.5)*w*.168,v=d*.245,tint=cloth[(variant*3+i)%cloth.length];
    if(kind==='food'){
      art.cylinder(...q.at(x,v),.019,.025,counter,i%2?'#a0794f':'#d2b080',8,.027);
    }else{
      q.box(x,v,w*.095,.061,.023,counter,tint);
      q.box(x,v-.011,w*.074,.048,.017,counter+.023,cloth[(variant+i+3)%cloth.length]);
    }
    if(kind==='textiles'){
      q.box(x,back+.024,w*.095,.018,.175,base+.14,tint);
    }
  }
  const [x,z]=q.at(u,d*.32);
  art.box(x,z,.043,.033,.025,base+.319,'#ffe3a6',q.angle,'lamp');
  if(w>.4&&variant%3===0){
    const face=edgeFacing(walls(art,q.rectangle(u,front,w,.045)),-Math.sin(q.turn),Math.cos(q.turn));
    const names=categories[kind];
    word(face,names[Math.floor(variant/3)%names.length],.5,base+.389,.015,ivory,false,.009);
  }
  if(variant%3===0){
    // A shallow bay needs the seller behind the inner edge of the counter.
    const [x,z]=q.at(u-w*.22,Math.min(0,d*.24-depth*.5-.02));
    standingVisitor(art,x,z,base,q.angle,shade,'#a77b59');
  }
}

function carousel(art:SiteArt){
  const x=36.40,z=218.79,y=art.floor(x,z)+.043;
  art.grade(oval(x,z,1.11,.99,20),.021,'#908475');
  art.cylinder(x,z,.88,.050,y,'#b68150',20);
  art.cylinder(x,z,.052,.60,y,'#766659',8);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,b=a+Math.PI/6,c=Math.cos(a),s=Math.sin(a);
    art.surface([[x,y+.96,z],[x+.97*c,y+.66,z+.97*s],
      [x+.97*Math.cos(b),y+.66,z+.97*Math.sin(b)]],i%2?'#e3a458':'#b96948');
    art.cylinder(x+c*.83,z+s*.83,.015,.57,y+.084,'#ac815d',6);
    art.box(x+c*.94,z+s*.94,.034,.034,.029,y+.649,amber,0,'lamp');
    if(i%2===0)art.box(x+c*.55,z+s*.55,.15,.16,.105,y+.07,cloth[i%cloth.length],-a);
  }
  art.glow(x,z,y+.54,4,8);
}

function gateApproach(art:SiteArt,q:Yard){
  // Ticket queues flank the entry. Leave the perpendicular service lane clear.
  for(const [u,w] of [[-1.13,.97],[1.05,.81]]){
    art.grade(q.rectangle(u,.30,w+.12,1.18),.035,'#ceaf87');
    for(const i of [-1,0,1]){
      const a=u+i*w*.45;
      for(const v of [.21,.78])art.cylinder(...q.at(a,v),.016,.137,q.grade(a,v)+.035,iron,7);
      art.beam(q.point(a,.21,q.grade(a,.21)+.164),q.point(a,.78,q.grade(a,.78)+.164),.019,iron);
    }
  }
  for(const side of [-1,1]){
    art.grade(q.rectangle(side*.92,-3.56,1.20,3.27),.027,'#c5ae88');
    art.grade(q.rectangle(side*.36,-3.56,.048,3.27),.031,'#b06843');
  }
  // Festoon lights lead from the ticket office to the midway island.
  for(const v of [-2.42,-4.61,-6.65]){
    stringLights(art,q,-.89,.89,v,q.grade(0,v)+.041);
    art.glow(...q.at(0,v),q.grade(0,v)+.65,2.9,4.8);
  }
  for(const side of [-1,1]){
    const u=side*1.26;
    for(let i=0;i<(side>0?2:3);i++){
      const v=-2.32-i*.60;
      const bay=yard(art,...q.at(u,v),q.turn+side*Math.PI/2);
      stall(art,bay,0,.58,.57,bay.grade(0,0)+.034,side>0?'food':'craft',i*3);
    }
    for(const v of side>0?[-4.87]:[-6.31]){
      const y=q.grade(u,v);
      art.cylinder(...q.at(u,v),.29,.079,y,'#b9825b',12);
      art.tree(...q.at(u,v),.82,'#5c8944');
    }
  }
}

function pavilion(art:SiteArt,outline:Ring,roof:string,index:number){
  const f=frame(outline),q=yard(art,f.x,f.z,facingAisle(yard(art,f.x,f.z,-f.angle)));
  const y=q.grade(0,0)+.046,h=index===0?.76:.56;
  art.prism(outline,y-.09,h+.09,'#b6a991',roof);
  // Keep each raised ventilator inside the roof, even at clipped corners.
  if(f.w>2.4){
    const span=f.w*.56;
    const local=exterior(outline).map(([x,z]):[number,number]=>[
      (x-f.x)*Math.cos(q.turn)+(z-f.z)*Math.sin(q.turn),
      (z-f.z)*Math.cos(q.turn)-(x-f.x)*Math.sin(q.turn),
    ]);
    const {center,depth}=stallOpening(local,0,span/.96);
    if(depth>.62){
      const width=Math.min(.61,depth*.49);
      q.box(0,center,span,width,.11,y+h,'#57717a');
      gable(art,q,0,center,span+.08,width+.085,y+h+.11,.073,'#c3beb0','#9eaea9',.056);
      for(let i=0;i<Math.floor(span/.37);i++){
        const u=(i+.5)*span/Math.floor(span/.37)-span/2;
        q.box(u,center,.028,width+.025,.11,y+h,ivory);
      }
    }
  }
  for(const face of walls(art,outline)){
    if(face.length<.26)continue;
    face.ledge(0,1,y+h-.025,y+h+.018,.049,'#bab9aa');
    const n=Math.max(1,Math.round(face.length/.43));
    const entrance=face.length>1.49&&face.nz*Math.cos(q.turn)-face.nx*Math.sin(q.turn)>.7;
    if(entrance){
      const half=Math.min(.33,.58/face.length);
      face.panel(.5-half,.5+half,y+.005,y+.389,'#2c4754','glass',.029);
      face.ledge(.5-half,.5+half,y+.367,y+.414,.145,index%2?'#9d4537':'#146a70');
      for(const t of [.5-half,.5,.5+half])face.ledge(t-.015/face.length,t+.015/face.length,y,y+.37,.046,ivory);
    }
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,half=.119/face.length;
      if(entrance&&Math.abs(t-.5)<Math.min(.33,.58/face.length)+half)continue;
      face.panel(t-half,t+half,y+.12,y+.37,i%3===0?'#b1946c':'#7a8175',i%3===0?'window-light':'glass',.031);
    }
  }
  if(index===0){
    const front=edgeFacing(walls(art,outline),-Math.sin(q.turn),Math.cos(q.turn));
    front.ledge(.32,.68,y+.457,y+.69,.043,'#2a525c');
    word(front,'EXHIBITION HALL',.5,y+.574,.032,'#fff0c9',false,.056,'lamp');
    const [x,,z]=front.point(.5,y,.38);
    art.glow(x,z,y+.34,3.4,6.8);
  }
}

function midwayRestAreas(art:SiteArt){
  // Shade and seating in the gaps between the temporary stall rows.
  const groves=[
    [42,211],[43,211],[42,212],[43,212],[41,213],[39,214],
    [47,210],[50,210],[53,210],[57,207],[58,208],
    [62,212],[63,212],[64,213],[65,213],[66,214],
    [69,213],[70,213],[72,214],[73,216],[73,218],[72,218],
    [61,220],[62,220],[63,220],[41,224],[42,224],[43,225],
    [53,226],[54,226],[63,228],[64,228],[65,228],
  ];
  for(const [i,[x,z]] of groves.entries()){
    const y=art.floor(x,z)+.026;
    art.cylinder(x,z,.30,.059,y,'#b57854',12);
    art.cylinder(x,z,.32,.022,y+.059,'#ebcf96',12);
    art.cylinder(x,z,.24,.012,y+.081,'#729150',12);
    art.tree(x,z,.87+(i*13%7)*.068,['#527e45','#448158','#6c913e'][i%3]);
  }
  for(const [x,z,angle] of [[42.5,210,.20],[62.5,211,-.38],[70,214,.41],[71,218,.52],[44,225,.17]]){
    const q=yard(art,x,z,angle);
    const y=q.grade(0,0)+.039;
    art.grade(q.rectangle(0,0,1.46,.88),.029,'#cba477');
    for(const u of [-.42,.42]){
      for(const side of [-1,1]){
        q.box(u,.21*side,.49,.086,.031,y+.049,'#975039');
        q.box(u+side*.17,0,.037,.47,.048,y,iron);
      }
      q.box(u,0,.48,.235,.039,y+.099,ivory);
      art.cylinder(...q.at(u,0),.016,.52,y,iron,7);
      art.cylinder(...q.at(u,0),.367,.114,y+.50,u>0?'#b84737':'#178c89',10,.041);
      art.cylinder(...q.at(u,0),.37,.023,y+.48,ivory,10);
    }
  }
}

function midwaySquare(art:SiteArt){
  const x=59.30,z=212.21,y=art.floor(x,z)+.032;
  art.grade(oval(x,z,.77,.76,22),.043,'#b4a691');
  art.cylinder(x,z,.61,.085,y,'#baad95',16);
  art.cylinder(x,z,.54,.036,y+.075,'#84926a',16);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,px=x+.42*Math.cos(a),pz=z+.42*Math.sin(a);
    art.ellipsoid(px,pz,y+.17,.092,.074,.081,i%2?'#7b8f65':'#72885d');
    art.box(px,pz,.034,.034,.028,y+.119,'#e8bb72',0,'lamp');
  }
  art.cylinder(x,z,.082,.23,y+.104,'#b8af97',9);
  art.cylinder(x,z,.15,.026,y+.327,'#d6c9a9',14);
}

function facingAisle(q:Yard){
  const [x,z]=q.at(0,0);
  let distance=Infinity,direction=0;
  for(const path of numaishAisles){
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i],dx=c-a,dz=d-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      const ox=a+t*dx-x,oz=b+t*dz-z,ds=ox*ox+oz*oz;
      if(ds>=distance)continue;
      distance=ds;
      direction=-ox*Math.sin(q.turn)+oz*Math.cos(q.turn);
    }
  }
  return direction>=0?q.turn:q.turn+Math.PI;
}

function stallOpening(outline:Ring,u:number,width:number){
  let low=-Infinity,high=Infinity;
  for(const column of [u-width*.48,u,u+width*.48]){
    let a=Infinity,b=-Infinity;
    for(let i=0;i<outline.length;i++){
      const [x,z]=outline[i],[px,pz]=outline[(i+1)%outline.length];
      if((x<=column)===(px<=column))continue;
      const v=z+(pz-z)*(column-x)/(px-x);
      a=Math.min(a,v);
      b=Math.max(b,v);
    }
    low=Math.max(low,a);
    high=Math.min(high,b);
  }
  return {center:(high+low)/2,depth:high-low};
}

export function* numaish(art:SiteArt){
  const gate=yard(art,...numaishGate,numaishGateTurn);
  tallGate(art,gate,gate.grade(0,0)+.022);
  gateApproach(art,gate);
  yield;
  bigWheel(art,yard(art,...numaishWheel,numaishWheelTurn));
  carousel(art);
  yield;
  midwaySquare(art);
  midwayRestAreas(art);
  yield;
  for(const [i,aisle] of numaishAisles.entries()){
    art.path(aisle,i<2?.59:.36,.042,i<2?'#b0a79a':'#aba295');
  }
  yield;

  for(const [i,[outline,roof]] of numaishPavilions.entries()){
    pavilion(art,outline,roof,i);
    yield;
  }

  let rowIndex=0;
  for(const kind of ['textiles','craft','food'] as const){
    for(const footprint of stalls[kind]){
      const row=footprint as Ring;
      const f=frame(row);
      const turn=facingAisle(yard(art,f.x,f.z,-f.angle));
      const q=yard(art,f.x,f.z,turn);
      const c=Math.cos(turn),s=Math.sin(turn);
      const outline:Ring=exterior(row).map(([x,z])=>[(x-f.x)*c+(z-f.z)*s,-(x-f.x)*s+(z-f.z)*c]);
      const count=Math.max(1,Math.min(10,Math.round(f.w/.59))),w=f.w/count;
      art.grade(row,.049,'#a79781');
      for(let i=0;i<count;i++){
        const u=(i+.5)*w-f.w/2;
        const {center,depth}=stallOpening(outline,u,w*.92);
        if(depth<.17||!Number.isFinite(depth))continue;
        const bay=yard(art,...q.at(u,center),q.turn);
        stall(art,bay,0,w*.92,depth*.87,bay.grade(0,0)+.051,kind,rowIndex*2+i);
      }
      if(rowIndex%3===0&&f.w>1.15){
        const v=f.d*.57;
        stringLights(art,q,-f.w*.47,f.w*.47,v,q.grade(0,v)+.05);
        art.glow(...q.at(0,v),q.grade(0,v)+.34,2.1,4.7);
      }
      rowIndex++;
      yield;
    }
  }
  for(const path of numaishAisles.slice(0,3)){
    for(let i=1;i<path.length;i+=2){
      if(path[i]===numaishGate)continue;
      const [x,z]=path[i], [a,b]=path[i-1],length=Math.hypot(x-a,z-b);
      poleLight(art,x-.31*(z-b)/length,z+.31*(x-a)/length,.85);
    }
  }
}
