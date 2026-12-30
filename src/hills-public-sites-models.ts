import { schoolSign } from './school-signs';
import { apGemsPark } from './ap-gems-park-model';
import { ashokVihar, ministersClubhouse, ministersGrounds } from './banjara-civic-models';
import { greenValley } from './green-valley-models';
import type { CitySiteKey } from './city-site-places';
import type { HillsPublicSite } from './hills-public-sites-places';
import type { MapPoint } from './transit-data';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { ucoMark } from './uco-mark';
import { facadeMark, poleLight } from './hitec-facade';
import { gardenIron, ironBoundary } from './landmark-boundary-kit';
import { parkingSpaces } from './landmark-parking';
import { buildBanjaraRoadside } from './banjara-roadside-models';
import { banjaraRoadsideSites, type BanjaraRoadsideSite } from './banjara-roadside-places';
import { pointAlong, exterior, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import { block, curtain, gate, lettering, nightEntry, porchStrip, roof, type StreetscapePart } from './streetscape-model-kit';
import data from './hills-public-sites-survey.json';

type SurveyKey=Exclude<HillsPublicSite,'habitat'>;
type Lane={p:Ring;w:number};
type Ground={
  parts:StreetscapePart[];
  bounds:Ring;
  facing:MapPoint;
  entrances:[segment:number,position:number,width:number][];
  paths:Lane[];
  lawns?:Ring[];
  obstacles?:Ring[];
  canopy:number;
};
const surveys=data as unknown as Record<SurveyKey,Ground>;
const leaves=['#476649','#54764f','#5c7d53','#345940','#657e4f'];
const glass=['#4c727d','#6d9296','#5b8085','#405f65'];
const metal='#475954';

function nearest(point:MapPoint,a:MapPoint,b:MapPoint){
  const dx=b[0]-a[0],dz=b[1]-a[1],sq=dx*dx+dz*dz;
  return sq?Math.max(0,Math.min(1,((point[0]-a[0])*dx+(point[1]-a[1])*dz)/sq)):0;
}
function distance(p:MapPoint,q:MapPoint){return Math.hypot(p[0]-q[0],p[1]-q[1]);}
function lineDistance(p:MapPoint,line:Ring){
  let best=Infinity;
  for(let i=1;i<line.length;i++)best=Math.min(best,distance(p,pointAlong(line[i-1],line[i],nearest(p,line[i-1],line[i]))));
  return best;
}
function polygonClear(p:MapPoint,ring:Ring,margin:number){
  return !pointInPolygon(...p,ring)&&lineDistance(p,[...exterior(ring),ring[0]])>margin;
}
function canopyPatch(art:SiteArt,p:MapPoint,height:number,seed:number){
  const color=leaves[seed%leaves.length];
  art.tree(...p,height,color,seed%13===0);
  if(seed%13===0)return;
  const y=art.floor(...p)+height*.61;
  for(let k=0;k<3;k++){
    const a=(seed+k*2.09)*1.45;
    art.rock(p[0]+Math.cos(a)*height*.22,p[1]+Math.sin(a)*height*.22,
      height*(.27+k*.019),height*.3,y,leaves[(seed+k)%leaves.length],a);
  }
}
function* garden(art:SiteArt,lot:Ground,seed:number){
  const random=seededRandom(seed),{bounds,parts,paths}=lot;
  const closed=[...bounds,bounds[0]];
  const buildings=[...parts.map(part=>part.p),...(lot.obstacles??[])];
  for(const lawn of lot.lawns??[])art.grade(lawn,.036,'#617e50');
  for(const {p,w} of paths){
    art.path(p,w+.11,.054,'#918e7b');
    art.path(p,w,.072,w>.39?'#bab5a6':'#c0b29a');
    for(let i=1;i<p.length;i+=2){
      const a=p[i-1],b=p[i],length=distance(a,b);
      if(length<.55)continue;
      const m=pointAlong(a,b,.65),side=w/2+.09;
      const q:MapPoint=[m[0]+(b[1]-a[1])/length*side,m[1]-(b[0]-a[0])/length*side];
      if(pointInPolygon(...q,bounds)&&buildings.every(building=>polygonClear(q,building,.16)))poleLight(art,...q,.37);
    }
    yield;
  }
  const [west,east]=[Math.min(...bounds.map(p=>p[0])),Math.max(...bounds.map(p=>p[0]))];
  const [north,south]=[Math.min(...bounds.map(p=>p[1])),Math.max(...bounds.map(p=>p[1]))];
  const trees:MapPoint[]=[];
  for(let i=0;i<lot.canopy*29&&trees.length<lot.canopy;i++){
    const p:MapPoint=[west+random()*(east-west),north+random()*(south-north)];
    const height=.38+random()*.57;
    const margin=height*.4+.10;
    if(!pointInPolygon(...p,bounds)||lineDistance(p,closed)<margin
      ||buildings.some(building=>!polygonClear(p,building,margin))
      ||paths.some(path=>lineDistance(p,path.p)<path.w/2+margin)
      ||trees.some(tree=>distance(p,tree)<.49+margin))continue;
    canopyPatch(art,p,height,trees.length+i+seed);
    trees.push(p);
    if(trees.length%9===0)yield;
  }
}

function* compound(art:SiteArt,lot:Ground,paint:string,fullWall=false){
  const {bounds,entrances,paths}=lot;
  const runs:Ring[]=[];
  const buildings=[...lot.parts.map(part=>part.p),...(lot.obstacles??[])];
  const clear=(p:MapPoint)=>buildings.every(poly=>polygonClear(p,poly,.079));
  // Where a building reaches the parcel edge, its wall is the boundary.
  function retainClearRun(a:MapPoint,b:MapPoint){
    const pieces=Math.ceil(distance(a,b)/.076);
    let start:MapPoint|undefined;
    for(let i=0;i<pieces;i++){
      const p=pointAlong(a,b,i/pieces),q=pointAlong(a,b,(i+1)/pieces);
      if(clear(p)&&clear(q)&&clear(pointAlong(p,q,.5)))start??=p;
      else if(start){runs.push([start,p]);start=undefined;}
    }
    if(start)runs.push([start,b]);
  }
  for(const [i,a] of bounds.entries()){
    const b=bounds[(i+1)%bounds.length],length=distance(a,b);
    if(length<.035)continue;
    const openings:{t:number;half:number;gate:boolean}[]=[];
    for(const [segment,t,width] of entrances){
      if(i===segment)openings.push({t,half:width/(2*length),gate:true});
    }
    for(const {p,w} of paths){
      for(const edge of [p[0],p.at(-1)!]){
        const t=nearest(edge,a,b);
        if(t<=.02||t>=.98||distance(edge,pointAlong(a,b,t))>.34)continue;
        const half=(w+.19)/(2*length);
        if(openings.every(g=>Math.abs(g.t-t)>g.half+half))openings.push({t,half,gate:false});
      }
    }
    let t=0;
    for(const opening of openings.sort((x,y)=>x.t-y.t)){
      const from=Math.max(0,opening.t-opening.half),to=Math.min(1,opening.t+opening.half);
      if(t<from)retainClearRun(pointAlong(a,b,t),pointAlong(a,b,from));
      if(opening.gate&&to-from>.045){
        const left=pointAlong(a,b,from),right=pointAlong(a,b,to);
        if(clear(left)&&clear(right))gate(art,left,right,paint);
      }
      t=Math.max(t,to);
    }
    if(t<1)retainClearRun(pointAlong(a,b,t),b);
  }
  yield* ironBoundary(art,runs,{...gardenIron,
    wall:fullWall?'#a79982':'#a5a28f',cap:'#cbc1a9',metal:paint,post:fullWall?'#b7ab94':'#919183',
    plinth:fullWall?.204:.074,height:fullWall?.316:.238,postPitch:fullWall?1.06:.85,picketPitch:.105,
  });
}

function terraceSeat(art:SiteArt,[x,z]:MapPoint,h:number,angle:number,palette:string){
  art.cylinder(x,z,.023,.137,h,'#625b50',7);
  art.box(x,z,.15,.118,.019,h+.134,palette,angle);
  for(const s of [-1,1]){
    const u=x+.117*s*Math.cos(angle),v=z-.117*s*Math.sin(angle);
    art.box(u,v,.072,.085,.017,h+.079,'#a78c6f',angle);
    art.box(u,v,.026,.079,.066,h+.08,'#998464',angle);
    art.box(u,v,.044,.052,.079,h,'#756957',angle);
  }
}

function* temple(art:SiteArt,lot:Ground,golden:boolean){
  for(const [i,part] of lot.parts.entries()){
    const pale=golden?'#c9bfa7':'#ded0ac';
    const outer=block(art,part,i?pale:'#b2a88d','#d2c5a9',lot.facing);
    const {top,grade,front}=outer;
    roof(art,outer,'#ecdbad',false);
    for(const face of outer.faces){
      if(face.length<.28)continue;
      for(const h of [.11,.24])face.ledge(.02,.98,top-h,top-h+.035,.049,'#e3d3ab');
      const count=Math.max(1,Math.floor(face.length/.42));
      for(let col=0;col<count;col++){
        const t=(col+.5)/count,[x,,z]=face.point(t,0,.033),y=grade+.12;
        const angle=Math.atan2(face.nx,face.nz);
        art.arch(x,z,y,.20,Math.min(.29,part.h*.62),angle,'#ede0ba',false);
        const q=face.point(t,y+.021,.037);
        art.arch(q[0],q[2],q[1],.137,Math.min(.23,part.h*.49),angle,'#635943',false);
      }
    }
    if(i===0){
      const [x,z]=middle(part.p);
      const w=golden?.93:.48,d=golden?.82:.47,levels=golden?8:5,angle=outer.axis.angle;
      art.box(x,z,w+.2,d+.18,.13,top,'#d5c6a6',angle);
      for(let n=0;n<levels;n++){
        const ratio=1-n*.077,height=top+.105+n*.107,color=n%2?'#c99532':'#dfb54e';
        art.box(x,z,w*ratio,d*ratio,.084,height,color,angle,'gold');
        art.box(x,z,w*ratio+.05,d*ratio+.05,.026,height+.069,'#ebc86e',angle,'gold');
        for(const s of [-1,1]){
          const u=x+s*w*.29*ratio*Math.cos(angle),v=z-s*w*.29*ratio*Math.sin(angle);
          art.cylinder(u,v,.045*ratio,.078,height+.027,'#a67b2f',7,.025,'gold');
        }
      }
      art.profile(x,z,top+.105+levels*.107,[[.15,0],[.14,.046],[.091,.086],[.044,.16],[0,.192]],'#ecd273',12,'gold');
      nightEntry(art,front,'#ddc9a0',.26,.44,'#76674d');
      porchStrip(art,front,.32,.68,.04,.32,'#bcb09b');
      for(const t of [.27,.73]){
        const [u,,v]=front.point(t,0,.24);
        art.uplight(u,v,3.05,6);
      }
    }else{
      const [x,z]=middle(part.p);
      const size=Math.min(.22,outer.axis.w*.24,outer.axis.d*.23);
      if(size>.076)art.dome(x,z,size,.215,top,'#ccb16d');
    }
    yield;
  }
}

function* gallery(art:SiteArt,lot:Ground){
  for(const [i,part] of lot.parts.entries()){
    const outer=block(art,part,i===1?'#c6bda8':'#d8cab2','#cec3ac',lot.facing);
    const {front,top,grade}=outer;
    yield* curtain(outer,i===1?2:1,{band:'punched',pitch:.49,frame:'#aaa38e',colors:glass},.14,.13);
    roof(art,outer,'#e1d5bd',false);
    if(i===0||i===1){
      const centers:MapPoint[]=i===0?[[-713.87,-352.96]]:[[-709.81,-347.22],[-706.25,-343.45]];
      for(const [x,z] of centers){
        art.cylinder(x,z,.61,.145,top,'#cabca1',20);
        art.dome(x,z,.49,.30,top+.135,'#728e91',false);
        art.cylinder(x,z,.055,.12,top+.418,'#a2a99b',8);
      }
      nightEntry(art,front,'#d8c9b1',.42,.51);
      porchStrip(art,front,.24,.78,0,.59,'#b0a38a');
      if(i===0)lettering(front,'STATE GALLERY OF ART',grade+.61,'#f6e3b5',.052,.5,.087);
      for(const t of [.23,.77]){
        const [x,,z]=front.point(t,0,.40);
        art.uplight(x,z,3.2,6.8);
      }
    }
    yield;
  }
  art.prism(oval(-714.78,-356.39,1.23,.88,20,-.20),art.floor(-714.78,-356.39)+.014,.14,'#a8987e','#c8b997');
  for(const [x,z] of [[-713.2,-354.17],[-712.2,-353.1],[-710.87,-350.64]]){
    const y=art.floor(x,z);
    art.box(x,z,.23,.23,.12,y+.042,'#b6ab92');
    art.rock(x,z,.09,.33,y+.17,'#a48661',x*.88);
  }
}

function* society(art:SiteArt,lot:Ground){
  for(const [i,part] of lot.parts.entries()){
    const outer=block(art,part,i?'#d2c4a8':'#d4cbbb','#c6beaa',lot.facing);
    const {front,grade,top}=outer;
    if(i===0){
      yield* curtain(outer,3,{band:'punched',pitch:.38,frame:'#b1ab9a',colors:glass},.12,.10);
      nightEntry(art,front,'#b8a58a',.29,.59);
      outer.front.ledge(.07,.94,grade+.44,grade+.62,.069,'#7f5845');
      lettering(front,'TELUGU FILM CHAMBER',grade+.54,'#f0dbb1',.043,.50,.083);
      for(const face of outer.faces){
        face.ledge(.02,.98,top-.11,top-.05,.055,'#e5dac4');
        if(face.length>1.6)face.ledge(.02,.98,grade+.37,grade+.41,.061,'#89755c');
      }
    }
    roof(art,outer,'#d1c9b5',i===0);
    yield;
  }
}

function* parks(art:SiteArt,lot:Ground,butterfly:boolean){
  if(butterfly){
    const beds:MapPoint[]=[[-604.59,-368.57],[-603.72,-370.6],[-602.13,-373.07],[-600.12,-377.54],[-598.6,-381.12]];
    for(const [i,[x,z]] of beds.entries()){
      const y=art.floor(x,z);
      art.grade(oval(x,z,.43,.33,14,-.48),.063,'#718e54');
      for(let j=0;j<7;j++){
        const t=j*Math.PI*2/7;
        art.rock(x+.28*Math.cos(t),z+.20*Math.sin(t),.073,.078,y+.074,
          ['#c8994e','#af7158','#b59a62'][(i+j)%3],t);
      }
      yield;
    }
  }else{
    const courts:MapPoint[]=[[-709.93,-322.43],[-709.75,-321.43],[-709.56,-320.40],[-709.37,-319.38]];
    for(const [i,[cx,cz]] of courts.entries()){
      const angle=-.22,cos=Math.cos(angle),sin=Math.sin(angle);
      const point=(a:number,b:number):MapPoint=>[cx+a*cos+b*sin,cz-a*sin+b*cos];
      art.grade([point(-.25,-.43),point(.25,-.43),point(.25,.43),point(-.25,.43)],.082,i%2?'#57755e':'#62796e');
      art.path([point(-.20,-.36),point(.20,-.36),point(.20,.36),point(-.20,.36),point(-.20,-.36)],.017,.094,'#e0d4b6');
      art.path([point(-.20,0),point(.20,0)],.019,.096,'#e0d4b6');
    }
    const [x,z]=[-708.84,-319.24],y=art.floor(x,z);
    art.grade(oval(x,z,.55,.45,20),.079,'#c9a584');
    for(const dx of [-.20,.19])for(const dz of [-.14,.14]){
      art.beam([x+dx,y+.06,z+dz],[x+dx,y+.30,z+dz*.59],.025,'#618984');
    }
    art.beam([x-.23,y+.306,z],[x+.23,y+.306,z],.034,'#547d7b');
    for(const seat of [-.12,.12]){
      for(const v of [-.033,.033])art.beam([x+seat+v,y+.307,z],[x+seat+v,y+.142,z],.009,'#635b50');
      art.box(x+seat,z,.083,.073,.017,y+.13,'#a97756');
    }
    const [u,v]=[-708.54,-318.18];
    const base=art.floor(u,v);
    art.box(u,v,.15,.23,.019,base+.218,'#c9a765');
    art.beam([u,base+.226,v+.08],[u,base+.079,v+.31],.098,'#698f89');
  }
  for(const {p} of lot.paths){
    for(let i=1;i<p.length;i+=3){
      const a=p[i-1],b=p[i],m=pointAlong(a,b,.46),dx=b[0]-a[0],dz=b[1]-a[1];
      const len=Math.hypot(dx,dz);
      if(len<.1)continue;
      const x=m[0]+dz/len*.26,z=m[1]-dx/len*.26;
      if(!pointInPolygon(x,z,lot.bounds))continue;
      const y=art.floor(x,z),a0=-Math.atan2(dz,dx);
      art.box(x,z,.20,.07,.029,y+.092,'#9d7d59',a0);
      for(const sign of [-1,1])art.box(x+sign*dx*.07/len,z+sign*dz*.07/len,.035,.052,.09,y+.019,'#6c7063',a0);
    }
    yield;
  }
}

function* manam(art:SiteArt,lot:Ground){
  const outer=block(art,lot.parts[0],'#796049','#aa947c',lot.facing);
  const {front,top,grade,axis}=outer;
  yield* curtain(outer,2,{band:'curtain',pitch:.29,frame:'#58493b',colors:glass},.12,.18);
  for(const face of outer.faces){
    const count=Math.max(3,Math.round(face.length/.29));
    for(let i=0;i<count;i++){
      const t=(i+.53)/count;
      face.ledge(t-.013,t+.015,grade+.46,top+.075,.085,i%3===1?'#ac835d':'#937253');
    }
  }
  outer.front.ledge(.04,.96,top-.17,top+.07,.102,'#77523d');
  lettering(front,'MANAM CHOCOLATE',top-.055,'#f4d19b',.049,.5,.122);
  nightEntry(art,front,'#8e6c50',.23,.57);
  porchStrip(art,front,.16,.83,0,.28,'#aa9780');
  roof(art,outer,'#bd9d7f',false);
  const [x,z]=axis.at(axis.w*.10,0);
  art.box(x,z,axis.w*.26,axis.d*.66,.036,top+.023,'#6c9196',axis.angle,'glass');
  for(let i=0;i<8;i++){
    const [u,v]=axis.at(axis.w*.10,(i-3.5)*axis.d*.078);
    art.box(u,v,axis.w*.27,.017,.025,top+.057,'#aa9a82',axis.angle);
  }
  const side=block(art,lot.parts[1],'#ac9c85','#c2b29b',lot.facing);
  yield* curtain(side,1,{band:'punched',pitch:.29,frame:'#927c65',colors:glass},.09,.11);
  roof(art,side,'#c6b6a0',false);
}

function* littleVenues(art:SiteArt,lot:Ground,coffee:boolean){
  for(const [i,part] of lot.parts.entries()){
    const outer=block(art,part,coffee?'#f6efe0':'#e0d9cd',coffee?'#9b6e56':'#d1c9b9',lot.facing);
    const {front,top,grade}=outer;
    if(i===0){
      yield* curtain(outer,1,{band:'punched',pitch:.36,frame:coffee?'#445449':'#98978b',colors:glass},.081,.08);
      if(coffee){
        for(const t of [.15,.37,.60,.83]){
          const [x,,z]=front.point(t,0,.224),ground=art.floor(x,z);
          art.cylinder(x,z,.025,.31,ground,'#b19b78',8);
        }
        front.ledge(.07,.94,top-.091,top-.042,.235,'#72695a');
        // The panel sits to the right of the entry pier.
        const board=.5+.156*front.textDirection;
        front.ledge(board-.20,board+.20,top-.045,top+.193,.255,'#fffaf0');
        facadeMark(front,'ROASTERY COFFEE HOUSE',board,top+.074,.59,.213,.266,'#771f1b');
        // Keep the service aisle between the tables and bungalow open.
        for(let j=0;j<2;j++)for(let k=0;k<4;k++){
          const [x,,z]=front.point(.24+.07*k,0,.361+j*.089);
          art.box(x,z,.103,.089,.014,art.floor(x,z)+.075,(j+k)%2?'#e9e1d3':'#4a4842',Math.atan2(front.nx,front.nz));
        }
        for(const q of [[-356.77,-202.92],[-355.1,-202.48],[-354.56,-203.15]] as MapPoint[])
          terraceSeat(art,q,art.floor(...q)+.084,0,'#89775b');
      }
      nightEntry(art,front,coffee?'#a5815d':'#cbbdaf',.17,.38);
      if(!coffee)lettering(front,'SRISHTI ART',top-.084,'#fff1cd',.037,.51,.079);
      porchStrip(art,front,.13,.87,0,.20,'#b6a18a');
      for(const t of [.22,.78]){
        const [x,,z]=front.point(t,grade,.39);
        art.uplight(x,z,2,4.5);
      }
    }
    roof(art,outer,coffee?'#bb9174':'#dcd2c0',false);
    yield;
  }
}

function* convention(art:SiteArt,lot:Ground){
  const outer=block(art,lot.parts[0],'#d8ccaf','#d1c9b8',lot.facing);
  const {front,top,grade,axis}=outer;
  for(const [i,face] of outer.faces.entries()){
    if(face.length<.47)continue;
    face.ledge(.015,.985,top-.26,top-.08,.060,i%3===0?'#aa9d82':'#baad90');
    face.ledge(.01,.99,top-.081,top+.029,.029,'#e4dbc9');
    const bays=Math.ceil(face.length/.49);
    for(let bay=0;bay<bays;bay++){
      const t=(bay+.5)/bays;
      face.ledge(t-.015,t+.027,grade+.18,top-.16,.066,i%3===0?'#baa180':'#c8b795');
      if(bay%3===1)face.panel(t-.032,t+.035,grade+.48,top-.31,'#7a8c89','glass',.034);
    }
    yield;
  }
  roof(art,outer,'#e3dac6',false);
  const orientation=axis.angle;
  for(let i=0;i<12;i++){
    const [x,z]=axis.at((i-5.5)*.38,-.13);
    if(!pointInPolygon(x,z,outer.part.p))continue;
    art.box(x,z,.048,2.46,.050,top+.052,'#b1afa2',orientation,'metal');
  }
  nightEntry(art,front,'#cdbb9d',.50,.61);
  lettering(front,'JRC CONVENTIONS',grade+.94,'#fff2d7',.061,.5,.095);
  porchStrip(art,front,.19,.81,0,.72,'#b6a994');
  parkingSpaces(art,[-737.24,-114.9],[-732.46,-113.67],11,1);
  parkingSpaces(art,[-728.86,-108.86],[-729.80,-105.15],8,1);
  for(const [x,z] of [[-739.48,-112.57],[-737.65,-110],[-735.9,-104.54],[-732.47,-111.25]])poleLight(art,x,z,.54);
}

function* offices(art:SiteArt,lot:Ground,name:'krish'|'vimbri'|'rock'|'dse'){
  const school=name==='dse',apartments=name==='rock',office=name==='krish';
  const outer=block(art,lot.parts[0],school?'#d8ccb8':apartments?'#d8d2c5':office?'#cecfcc':'#575c60',
    office?'#b5b4ad':school?'#c6bba8':'#b7b1a4',lot.facing);
  const {front,top,grade,axis}=outer;
  yield* curtain(outer,office?6:school?4:5,
    {band:apartments||school?'punched':'curtain',pitch:school?.46:.29,frame:office?'#bfc4c2':apartments?'#b7ab99':'#858f8d',colors:glass},.19,.12);
  for(const face of outer.faces){
    if(face.length<.44)continue;
    if(office){
      for(const t of [.13,.52,.69])face.ledge(t-.018,t+.018,grade+.24,top-.07,.044,'#e3e1d8');
    }else if(apartments){
      const bays=Math.max(1,Math.round(face.length/.37));
      for(let i=0;i<bays;i++){
        const t=(i+.5)/bays;
        const [u,,v]=face.point(t,0,.065);
        const floor=art.floor(u,v);
        if(grade-floor>.33){
          face.panel((i+.19)/bays,(i+.78)/bays,floor+.10,floor+.225,'#56666a','glass',.027);
          if(grade-floor>.72)face.panel((i+.19)/bays,(i+.78)/bays,floor+.40,floor+.53,'#596b6e','glass',.027);
        }
        for(let f=1;f<=4;f++){
          if((i+f)%5===0)continue;
          const a=(i+.16)/bays,b=(i+.90)/bays,y=grade+.19+f*.285;
          face.ledge(a,b,y,y+.036,.11,'#e2d8c6');
          face.panel(a,b,y+.032,y+.090,'#a8a79b','metal',.108);
        }
        if(i%5===4)yield;
      }
    }else if(school){
      face.ledge(.015,.985,grade+.18,grade+.25,.052,'#a8896c');
      face.ledge(.015,.985,top-.14,top-.060,.053,'#e1cfad');
    }
  }
  if(office&&front.length>1){
    const point=(t:number,y:number)=>front.point(t,y,.025+Math.sin(t*Math.PI)*.16);
    for(let i=0;i<8;i++){
      const a=.03+.37*i/8,b=.03+.37*(i+1)/8;
      for(let floor=0;floor<6;floor++){
        const y=grade+.24+floor*.263;
        art.surface([point(a,y),point(b,y),point(b,y+.219),point(a,y+.219)],glass[(i+floor)%4],'glass');
        art.beam(point(a,y+.22),point(b,y+.22),.028,'#d6d8ce');
      }
      if(i%3===2)yield;
    }
    outer.front.ledge(.48,.94,grade+.38,grade+.52,.090,'#aa443c');
    lettering(front,'HONEYWELL',grade+.455,'#f6dbcd',.045,.72,.102);
    outer.front.ledge(.54,.92,grade+.61,grade+.72,.055,'#d6b749');
    facadeMark(front,'UCO BANK',.72,grade+.67,Math.min(.53,front.length*.34),.105,.078,'#00609e',true,null);
    front.art.signs!.at(-1)!.paintMark=ucoMark;
  }
  const entry=nightEntry(art,front,office?'#c9c8bd':apartments?'#cabfa9':school?'#d6bf9c':'#6d6d6b',
    school?.31:.25,.48);
  if(school)schoolSign(front,'DELHI SCHOOL OF EXCELLENCE',entry+.64,.078,1.75,.27);
  else if(!office)lettering(front,apartments?'LUMBINI ROCK CASTLE':'VIMBRI BOULEVARD',
    entry+.56,'#fff0d1',.045,.5,.078);
  porchStrip(art,front,.28,.74,0,.26,'#b7ab98');
  roof(art,outer,school?'#cfc0aa':'#d8d3c5',name!=='vimbri');
  if(name==='vimbri'){
    art.box(...axis.at(-axis.w*.22,axis.d*.08),axis.w*.43,axis.d*.53,.024,top+.012,'#b7ad95',axis.angle);
    const [x,z]=axis.at(-axis.w*.10,-axis.d*.13);
    art.box(x,z,axis.w*.42,axis.d*.31,.33,top+.033,'#65766f',axis.angle,'glass');
    art.box(x,z,axis.w*.45,axis.d*.33,.042,top+.35,'#a68b69',axis.angle);
    for(const side of [-1,1]){
      for(let i=0;i<5;i++){
        const [u,v]=axis.at(side*axis.w*.29,(i-2)*axis.d*.115+axis.d*.18);
        if(!pointInPolygon(u,v,outer.part.p))continue;
        terraceSeat(art,[u,v],top+.038,axis.angle,'#ae987a');
        if(i%2===0){
          const [px,pz]=axis.at(side*axis.w*.38,(i-2)*axis.d*.115+axis.d*.18);
          if(pointInPolygon(px,pz,outer.part.p)){
            art.box(px,pz,.10,.23,.068,top+.025,'#8c805f',axis.angle);
            art.rock(px,pz,.086,.12,top+.089,'#587750',i+side);
          }
        }
      }
    }
    for(const face of outer.faces){
      if(face.length<.30)continue;
      face.ledge(.02,.98,top+.041,top+.14,.020,'#515952');
      face.ledge(.02,.98,top+.135,top+.155,.030,'#b9ac91');
    }
    for(const pair of [[-.16,.12],[.11,.11],[.30,-.19]]){
      const [u,v]=axis.at(axis.w*pair[0],axis.d*pair[1]);
      if(pointInPolygon(u,v,outer.part.p))art.lamp(u,v,top+.167);
    }
    lettering(front,'HABITAT',top+.097,'#f2dbab',.031,.55,.034);
  }
  if(school){
    const points:Ring=[[-230.37,-179.08],[-230.00,-179.00],[-229.72,-177.73],[-230.11,-177.82]];
    art.grade(points,.056,'#8c8f68');
    for(let i=0;i<4;i++){
      const x=-230.14+i*.19,z=-178.92+i*.045;
      const y=art.floor(x,z);
      art.box(x,z,.16,.46,.16,y+.06,'#be9e52',-.26);
      art.box(x,z,.151,.34,.12,y+.204,'#cdb15f',-.26);
    }
  }
  yield;
}

function* build(art:SiteArt,key:SurveyKey,index:number){
  const lot=surveys[key];
  yield* garden(art,lot,124+index*61);
  const masonry=key==='golden'||key==='rock'||key==='dse';
  yield* compound(art,lot,key==='butterfly'||key==='play'?'#466858':metal,masonry);
  switch(key){
    case 'golden':
      art.grade([[-381.78,-72.43],[-378.65,-74.21],[-375.31,-74.02],[-373.98,-72.54],[-376.18,-70.71],[-379.53,-70.53]],.058,'#b4aa94');
      parkingSpaces(art,[-380.01,-72.69],[-377.34,-73.35],7,1);
      parkingSpaces(art,[-378.99,-71.45],[-376.25,-72.11],7,1);
      yield* temple(art,lot,true);break;
    case 'daiva':yield* temple(art,lot,false);break;
    case 'stateGallery':yield* gallery(art,lot);break;
    case 'filmChamber':yield* society(art,lot);break;
    case 'play':case 'butterfly':yield* parks(art,lot,key==='butterfly');break;
    case 'manam':yield* manam(art,lot);break;
    case 'srishti':case 'roastery':yield* littleVenues(art,lot,key==='roastery');break;
    case 'jrc':yield* convention(art,lot);break;
    case 'krish':case 'vimbri':case 'rock':case 'dse':yield* offices(art,lot,key);break;
  }
}

export const hillsPublicBuilders:Partial<Record<CitySiteKey,(art:SiteArt)=>Generator>>=
  {
    ...Object.fromEntries((Object.keys(surveys) as SurveyKey[]).map((key,i)=>[
      `hills-public:${key}`,(art:SiteArt)=>build(art,key,i),
    ])),
    ...Object.fromEntries(banjaraRoadsideSites.map(({key})=>[
      key,(art:SiteArt)=>buildBanjaraRoadside(art,key.slice('hills-public:'.length) as BanjaraRoadsideSite),
    ])),
    'hills-public:gems':apGemsPark,
    'hills-public:ashok':ashokVihar,
    'hills-public:ministers-clubhouse':ministersClubhouse,
    'hills-public:ministers-grounds':ministersGrounds,
    'hills-public:trendset':art=>greenValley(art,'trendset'),
    'hills-public:ridge':art=>greenValley(art,'ridge'),
  };
