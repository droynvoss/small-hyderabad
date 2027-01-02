import { nutritionGrounds, tarnakaBuilders } from './tarnaka-models';
import { hospitalBadge } from './hospital-signs';
import { addDistrictTree } from './district-tree-art';
import { buildFrontage } from './landmark-boundaries';
import { parkedCar } from './saidabad-art';
import { edgeFacing, poleLight, walls, type Wall } from './hitec-facade';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { block, curtain, footpath, lettering, nightEntry, roof } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';
import { nimsAnnexCatalog, type TenPublicKey } from './ten-public-places';
import { nimsAnnexOutlines, nimsCourts, nimsSurvey, ninSurvey } from './ten-public-survey';
import { nimsExpansion } from './nims-construction';

const pathGray='#a7a39a';
const foliage='#748a56';

function local(x:number,z:number,angle:number){
  const c=Math.cos(angle),s=Math.sin(angle);
  return (u:number,v:number):MapPoint=>[x+u*c+v*s,z-u*s+v*c];
}

function rect(at:(u:number,v:number)=>MapPoint,u:number,v:number,width:number,depth:number):Ring {
  return [at(u-width/2,v-depth/2),at(u+width/2,v-depth/2),at(u+width/2,v+depth/2),at(u-width/2,v+depth/2)];
}

function badge(face:Wall,title:string,y:number,cell:number,panel='#ded9cb',ink='#313e3e'){
  const half=Math.min(.47,(title.length*4+.8)*cell/(face.length*2));
  face.panel(.5-half,.5+half,y-cell*3.4,y+cell*3.4,panel,'solid',.019);
  lettering(face,title,y,ink,cell,.5,.026,false);
}

function recessedWindow(face:Wall,a:number,b:number,low:number,high:number,offset=.021,lit=false,glass='#5a7e81') {
  face.panel(a,b,low,high,'#576367','solid',offset);
  const inset=(b-a)*.033;
  face.panel(a+inset,b-inset,low+.014,high-.014,glass,'glass',offset+.006);
  face.panel((a+b)/2-inset*.4,(a+b)/2+inset*.4,low+.012,high-.012,'#8b9994','metal',offset+.010);
  if(lit)face.panel(a+inset,b-inset,low+.015,high-.015,'#ebca93','window-light',offset+.012);
}

function arcRoof(art:SiteArt,at:(u:number,v:number)=>MapPoint,width:number,back:number,front:number,y:number,rise:number,color:string,underside:string){
  const sample=(i:number,v:number,offset=0):Point3=>{
    const u=i*width/12-width/2,[x,z]=at(u,v);
    return [x,y+Math.sin(i*Math.PI/12)*rise+offset,z];
  };
  for(let i=0;i<12;i++){
    art.surface([sample(i,back),sample(i+1,back),sample(i+1,front),sample(i,front)],color);
    art.surface([sample(i,back,-.063),sample(i,front,-.063),sample(i+1,front,-.063),sample(i+1,back,-.063)],underside);
    art.surface([sample(i,front,-.063),sample(i,front),sample(i+1,front),sample(i+1,front,-.063)],color);
  }
}

function curbIsland(art:SiteArt,x:number,z:number,r1:number,r2:number,angle:number,color:string){
  art.grade(oval(x,z,r1+.075,r2+.075,30,angle),.081,'#ccba9e');
  art.grade(oval(x,z,r1,r2,30,angle),.092,color);
}

function lampInCanopy(art:SiteArt,x:number,z:number,y:number,width=.16){
  art.box(x,z,width,.10,.032,y,'#fff0c3',0,'lamp');
  art.glow(x,z,y-.01,2.35,5.1);
}

function ambulance(art:SiteArt,x:number,z:number,angle:number){
  const at=local(x,z,angle),y=art.floor(x,z)+.03;
  art.box(x,z,.54,.255,.139,y+.052,'#ece6d5',angle);
  art.box(...at(-.031,0),.31,.246,.048,y+.177,'#f6ecda',angle);
  art.box(...at(.148,0),.15,.248,.067,y+.15,'#e2decd',angle);
  art.box(...at(.166,0),.095,.20,.025,y+.197,'#536f77',angle,'glass');
  for(const side of [-1,1]){
    art.box(...at(-.065,side*.128),.335,.018,.029,y+.106,'#b9564b',angle);
    for(const u of [-.16,.18])art.box(...at(u,side*.122),.092,.041,.078,y+.013,'#464747',angle);
  }
  art.box(...at(.044,0),.046,.159,.035,y+.227,'#d66e59',angle,'accent-lamp');
}

function nimsGateway(art:SiteArt,x:number,z:number,angle:number){
  const at=local(x,z,angle),y=art.floor(x,z),wall='#e4ddc5',trim='#f3ead2';
  for(const u of [-1.70,-.79,.79,1.70]){
    art.box(...at(u,0),.25,.60,1.06,y-.11,wall,angle);
    art.box(...at(u,0),.34,.68,.09,y+.049,trim,angle);
    art.box(...at(u,0),.34,.64,.09,y+.89,trim,angle);
  }
  for(const [u,width,rise] of [[-1.24,.76,.46],[0,1.40,.66],[1.24,.76,.46]]){
    const cornice=y+.57;
    const curve=(r:number,i:number,v:number):Point3=>{
      const t=i*Math.PI/10;
      const [a,b]=at(u+Math.cos(t)*r,v);
      return [a,cornice+Math.sin(t)*rise*r/(width/2),b];
    };
    for(let i=0;i<10;i++){
      const r=width/2,j=i+1;
      for(const v of [-.24,.24]){
        art.surface([curve(r,i,v),curve(r+.095,i,v),curve(r+.095,j,v),curve(r,j,v)],trim);
      }
      art.surface([curve(r,i,-.24),curve(r,j,-.24),curve(r,j,.24),curve(r,i,.24)],wall);
    }
    const top=cornice+rise;
    const sign=rect(at,u,0,width+.33,.54);
    art.prism(sign,top-.015,u===0?.40:.141,wall,trim);
    if(u===0){
      art.box(...at(0,0),width+.49,.645,.092,top+.38,trim,angle);
      const [a,b]=at(0,-.5);
      const pole=at(0,0);
      const signfront=edgeFacing(walls(art,sign),a-pole[0],b-pole[1]);
      hospitalBadge(signfront,'NIZAMS INSTITUTE OF MEDICAL SCIENCES',.5,top+.18,signfront.length*.96,.303,.028,'#fffcf4','NIMS');
    }
    const [a,b]=at(u,-.50);
    art.uplight(a,b,2.1,6);
  }
}

function nimsGuardhouse(art:SiteArt){
  const angle=-1.1,at=local(-112.25,-197.06,angle),y=art.floor(...at(0,0));
  const booth=rect(at,0,0,.77,.51),faces=walls(art,booth);
  const front=edgeFacing(faces,.9,-.47);
  art.prism(booth,y-.055,.44,'#d9d7c9','#e4dfcf');
  art.box(...at(0,0),.88,.62,.10,y+.36,'#ece7d8',angle);
  art.box(...at(0,0),.82,.57,.044,y+.46,'#d2cfbf',angle);
  for(const f of faces){
    f.panel(.10,.74,y+.08,y+.33,'#6c7976','glass');
    f.panel(.31,.35,y+.08,y+.33,'#c9c5b6','solid',.021);
  }
  lettering(front,'NIZAMS INSTITUTE',y+.418,'#4b514b',.012,.5,.065,false);
  lettering(front,'MEDICAL SCIENCES',y+.381,'#4b514b',.011,.5,.065,false);
  const island=oval(...at(.0,-.12),.54,.39,18,angle);
  art.grade(island,.065,'#a4987e');
  for(const u of [-.32,-.14,.11,.29]){
    const [x,z]=at(u,-.38);
    art.rock(x,z,.076,.081,art.floor(x,z)+.073,'#688058',u);
  }
  lampInCanopy(art,...at(.04,-.29),y+.348,.086);
}

function* nimsGrounds(art:SiteArt){
  const cement='#c0b8a5', pavement='#92918a', striping='#ded7c0';
  const waiting:Ring=[[-141.24,-193.16],[-138.58,-194.34],[-137.82,-194.50],[-137.88,-195.64],[-140.28,-194.54],[-141.40,-194.23]];
  art.grade(waiting,.123,'#ad9a87');
  for(const [x,z] of [[-140.85,-193.78],[-140.24,-193.65],[-139.90,-194.57]] as Ring){
    const y=art.floor(x,z)+.126;
    art.box(x,z,.33,.10,.059,y+.066,'#9a816a',.39);
    art.box(x,z-.041,.33,.015,.073,y+.11,'#a68b72',.39);
    for(const dx of [-.12,.12])art.box(x+dx,z,.039,.062,.069,y,'#78776d',.39);
  }
  for(const [path,width] of [
    [[[-146.63,-191.20],[-145.47,-191.55],[-140.85,-194.16],[-138.52,-195.66],[-137.65,-195.95],[-136.64,-195.99]],.57],
    [[[-109.84,-198.57],[-116.98,-195.74],[-122.50,-193.54],[-127.11,-191.72],[-129.65,-190.63],[-128.52,-188.02]],.65],
    [[[-109.51,-197.55],[-115.49,-194.87],[-117.42,-193.87],[-124.69,-189.86],[-128.52,-188.02],
      [-129.09,-186.16],[-130.58,-182.64],[-134.99,-180.85],[-142.39,-179.74],[-143.89,-184.46],[-144.43,-185.75],[-145.55,-186.52],[-146.58,-189.59],[-146.63,-191.20]],.54],
  ] as [Ring,number][])art.path(path,width,.116,pavement);
  art.path([[-128.54,-188.19],[-127.99,-185.14],[-128.52,-183.93],[-130.04,-182.20],[-130.88,-181.90]],.24,.127,cement);
  art.path([[-136.57,-195.93],[-135.69,-195.64],[-135.31,-194.90]],.31,.127,cement);
  art.path([[-140.95,-193.84],[-139.86,-194.4],[-138.58,-194.87],[-137.92,-194.75]],.26,.143,cement);
  art.path([[-125.51,-191.32],[-123.18,-192.48],[-121.21,-193.32],[-119.96,-193.68]],.28,.152,cement);
  art.path([[-130.03,-189.88],[-129.29,-190.17],[-127.62,-191.32]],.20,.142,cement);
  art.grade([[-122.55,-193.34],[-120.07,-194.55],[-119.69,-194.37],[-119.63,-193.59],[-122.1,-192.57]],.138,'#a9a59d');

  // Hospital-side walls stop at the public approaches and join the existing worksite enclosure.
  const walls:Ring[]=[
    [[-110.96,-199.22],[-114.36,-198.98],[-118.72,-200.05],[-126.47,-198.63],[-127.20,-198.15]],
    [[-129.18,-197.55],[-132.35,-196.89],[-135.75,-196.35],[-138.69,-196.57],[-142.68,-194.55],
      [-145.01,-193.05],[-146.02,-192.43],[-147.22,-191.91]],
    [[-147.13,-190.37],[-147.71,-189.23],[-147.27,-188.0],[-146.36,-186.84]],
    [[-144.9,-185.88],[-144.4,-184.34],[-143.17,-181.10],[-142.93,-179.96],[-142.74,-178.76],[-140.48,-177.72],[-138.61,-176.27],[-136.98,-175.87]],
    [[-133.41,-174.93],[-132.24,-174.55],[-130.53,-175.13],[-126.22,-177.86],[-123.19,-179.35],[-120.94,-180.89],
      [-118.20,-183.24],[-118.78,-184.32]],
    [[-118.57,-185.44],[-119.66,-186.43],[-119.08,-187.91],[-118.29,-189.90],[-117.00,-190.47],[-114.4,-192.06],[-110.42,-194.14],[-108.36,-195.98]],
  ];
  yield* buildFrontage(art,walls,{masonry:'#b3a48d',cap:'#cfc6b2',iron:'#616760',base:.18,rail:.082,pitch:.84});
  for(const [x,z] of [[-147.28,-191.9],[-147.15,-190.35],[-118.78,-184.27],[-118.54,-185.45]] as Ring){
    const g=art.floor(x,z);
    art.box(x,z,.136,.135,.345,g,'#b9ad95');
    art.box(x,z,.162,.16,.018,g+.34,'#dacfbc');
    art.box(x,z,.069,.06,.036,g+.357,'#edd7aa',0,'lamp');
  }

  const laybys:[MapPoint,number,number][]=[
    [[-140.92,-193.30],.546,5],[[-125.35,-188.59],.43,7],[[-130.97,-182.32],.37,4],
  ];
  for(const [at,heading,count] of laybys){
    const p=local(...at,heading);
    art.grade(rect(p,0,0,.26*count+.04,.56),.118,pavement);
    art.path([p(-.13*count,.245),p(.13*count,.245)],.021,.130,striping);
    for(let i=0;i<=count;i++){
      const u=(i-count*.5)*.26;
      art.path([p(u,-.245),p(u,.245)],.018,.133,striping);
      if(i<count&&(i+count)%3!==0){
        const [x,z]=p(u+.13,0);
        parkedCar(art,x,z,heading+Math.PI/2,['#d1ccc3','#7f9399','#a09683','#c9cbcc'][i%4]);
      }
    }
  }
  for(const [x,z] of [[-120.74,-193.61],[-121.39,-193.33],[-121.94,-193.07]] as Ring){
    const p=local(x,z,.44);
    art.path([p(-.28,.15),p(.28,.15),p(.28,-.15),p(-.28,-.15)],.018,.158,striping);
  }
  for(const [x,z,angle] of [[-122.86,-192.58,.44],[-133.44,-181.87,.40],[-144.10,-184.65,-1.16]]){
    const p=local(x,z,angle);
    for(let i=0;i<5;i++)art.path([p(-.19+i*.094,-.24),p(-.19+i*.094,.24)],.047,.151,striping);
  }
  for(const [x,z] of [[-146.1,-191.15],[-143.45,-193.57],[-141.7,-193.72],[-137.87,-194.78],
    [-120.16,-193.31],[-116.06,-194.16],[-123.91,-189.04],[-128.98,-188.54],[-134.94,-182.91],
    [-138.25,-181.22],[-144.18,-184.04],[-132.29,-176.31],[-119.85,-185.29]] as Ring){
    poleLight(art,x,z,.62);
  }
  yield;

  const canopy:[number,number,number][]=[
    [-145.32,-190.37,.84],[-145.82,-189.01,.94],[-144.65,-186.13,1.14],[-143.34,-187.46,.98],
    [-141.50,-188.40,.91],[-140.20,-185.50,1.0],[-141.19,-184.47,1.33],[-141.76,-183.24,1.12],
    [-143.30,-183.88,.98],[-141.68,-181.28,1.05],[-140.57,-181.16,.98],[-139.19,-181.29,1.27],
    [-137.96,-181.56,1.24],[-136.96,-182.66,1.25],[-136.03,-183.30,1.12],[-135.28,-183.75,.93],
    [-139.31,-182.51,1.35],[-140.36,-183.56,1.35],[-138.04,-183.57,1.27],[-135.13,-176.81,.82],
    [-131.42,-175.50,.84],[-126.47,-177.38,.88],[-126.22,-181.68,.91],[-124.09,-184.91,.91],
    [-124.75,-187.25,.77],[-122.5,-190.45,.77],[-121.35,-190.55,.67],[-120.00,-191.21,.89],
    [-118.62,-192.53,.95],[-118.16,-190.56,.79],[-116.75,-192.10,1.0],[-114.70,-193.79,.93],
    [-138.72,-195.74,.70],[-140.39,-193.89,.72],[-141.11,-194.4,.82],[-142.37,-193.32,.86],
    [-137.03,-187.68,.58],[-135.25,-187.16,.69],
    [-140.69,-182.47,1.15],[-141.98,-182.12,1.14],[-142.49,-183.19,1.42],
    [-141.77,-185.22,1.29],[-140.12,-184.18,1.17],[-139.39,-183.68,1.38],
    [-138.68,-182.72,1.35],[-137.03,-183.50,1.22],[-136.12,-182.53,1.10],
    [-139.17,-180.52,.89],[-140.50,-178.95,1.02],[-137.38,-177.64,1.22],
    [-135.03,-174.99,.79],[-132.93,-175.31,1.12],[-131.24,-182.91,.93],
    [-128.15,-185.76,.74],[-126.32,-185.15,1.18],[-124.90,-184.93,.73],
    [-123.74,-186.22,.75],[-122.44,-184.76,.79],[-119.52,-185.71,.66],
  ];
  for(const [i,[x,z,h]] of canopy.entries())addDistrictTree(art,x,z,h,i%8===2?2:i%3===1?1:0,i,'oldCity');
  for(const [x,z,rw,rd] of [[-139.18,-182.63,1.25,.78],[-141.53,-184.70,1.14,.76],[-137.38,-182.95,1.0,.71],
    [-136.15,-187.94,.42,.33],[-118.37,-191.74,.72,.53]]){
    art.grade(oval(x,z,rw,rd,22,.39),.073,'#78815d');
  }
}

function* nims(art:SiteArt){
  const stone='#c7ad8c', stoneCap='#d1bc9f', glass=['#51737a','#668589','#456b75','#5c7f83'];
  const {outpatient,outpatientWing,specialty,emergency,rearClinic}=nimsSurvey;
  const specialtyRing:Ring=[...specialty.outline,[-130.50,-191.04],[-128.81,-191.70],[-127.1,-192.54],specialty.outline[0]];
  const spec=block(art,{p:specialtyRing,h:2.92,holes:nimsCourts.specialty},stone,'#bfb7a2',[.45,1]);
  roof(art,spec,stoneCap);
  const rounded=spec.faces.filter(f=>f.nz>.45);
  for(const [i,face] of spec.faces.entries()){
    const panels=Math.max(2,Math.min(15,Math.round(face.length/.36)));
    for(let level=0;level<6;level++){
      const y=spec.grade+.49+level*.361;
      const curved=rounded.includes(face);
      face.panel(.018,.982,y-.084,y+.245,curved?'#9ba9a2':stone,'solid',.016);
      for(let n=0;n<panels;n++){
        if(!curved&&(n%3)!==1)continue;
        const a=(n+.065)/panels,b=(n+.935)/panels;
        recessedWindow(face,a,b,y+.052,y+.225,.025,(n+level*5+i)%8===1,glass[(n+level+i)%glass.length]);
      }
    }
    if(i%2===1)yield;
  }
  const specialtyEntrance=edgeFacing(spec.faces,.3,1);
  const sy=nightEntry(art,specialtyEntrance,stoneCap,.56,.86,'#789194');
  lettering(specialtyEntrance,'SPECIALTY BLOCK',sy+.56,'#eee7d6',.033,.5,.09);
  const e=block(art,{p:emergency.outline,h:2.84,holes:nimsCourts.emergency},stone,'#b4ae9e',[.25,1]);
  roof(art,e,stoneCap);
  for(const [i,face] of e.faces.entries()){
    if(face.length<.6)continue;
    const bays=Math.max(2,Math.round(face.length/.74));
    for(let n=0;n<bays;n++){
      const a=n/bays,b=(n+1)/bays;
      face.ledge(a,a+(b-a)*.23,e.grade+.12,e.top+.028,.10,stoneCap);
      face.panel(a+(b-a)*.29,b-.024,e.grade+.45,e.top-.11,'#859594');
      for(let level=0;level<6;level++){
        const y=e.grade+.46+level*.358;
        recessedWindow(face,a+(b-a)*.30,b-.021,y+.039,y+.217,.035,(n*3+level+i)%7===0,glass[(n+level+i)%4]);
      }
    }
    if(i%3===1)yield;
  }
  const ey=nightEntry(art,e.front,stoneCap,.43,.85);
  lettering(e.front,'EMERGENCY',ey+.62,'#c04e45',.038,.49,.076);
  const from:MapPoint=[-126.32,-195.15],to:MapPoint=[-124.86,-195.66];
  const angle=-Math.atan2(to[1]-from[1],to[0]-from[0]);
  const connector=local((from[0]+to[0])/2,(from[1]+to[1])/2,angle);
  const y=Math.max(art.floor(...from),art.floor(...to))+.78;
  const envelope=rect(connector,0,0,2.05,.79);
  art.prism(envelope,y,1.305,stone,stoneCap);
  for(const side of [-1,1]){
    const line=edgeFacing(walls(art,envelope),Math.sin(angle)*side,Math.cos(angle)*side);
    for(let l=0;l<4;l++)for(let i=0;i<6;i++){
      const st=y+.15+l*.288,a=(i+.08)/6,b=(i+.92)/6;
      recessedWindow(line,a,b,st,st+.115,.024,(i+l)%5===0);
    }
    for(const u of [-.62,.62]){
      const [x,z]=connector(u,side*.32),grade=art.floor(x,z);
      art.box(x,z,.112,.142,y-grade,grade,stone,angle);
    }
  }
  const oldColor='#c0baa5';
  const oldStyle={band:'punched',pitch:.54,colors:['#596e6b','#69817d','#788683'],frame:'#a7a493'} as const;
  for(const [part,height] of [[outpatient,1.56],[outpatientWing,1.53],[rearClinic,2.62]] as const){
    const clinic=block(art,{p:part.outline,h:height,holes:part===outpatient?nimsCourts.outpatient:undefined},oldColor,'#b7b3a2',[.45,-1]);
    roof(art,clinic,'#cdc7b1',false);
    yield* curtain(clinic,Math.round(height/.31),{...oldStyle,colors:[...oldStyle.colors]},.23,.08);
  }
  for(const [i,part] of nimsAnnexCatalog.entries()){
    const annex=block(art,{p:nimsAnnexOutlines[i],h:part.height},part.height>2?'#c4b8a1':'#c7c0af','#b6b0a2',[.42,1]);
    roof(art,annex,'#d0c4ae');
    yield* curtain(annex,part.levels,{...oldStyle,colors:[...oldStyle.colors]},.13,.09);
  }
  for(const ring of [...nimsCourts.specialty,...nimsCourts.emergency]){
    art.grade(ring,.066,'#999783');
  }
  art.grade(nimsCourts.outpatient[0],.091,'#a2997d');
  const x=-138.26,z=-194.21,a=.43,op=local(x,z,a),opY=art.floor(x,z)+.034;
  art.grade(rect(op,0,-.61,2.45,1.47),.083,'#a8a296');
  arcRoof(art,op,2.04,-.98,.06,opY+.56,.40,'#ddd5bf','#e5c7af');
  for(const u of [-.91,.91]){
    art.box(...op(u,-.70),.14,.18,.58,opY,'#be9872',a);
    lampInCanopy(art,...op(u*.7,-.69),opY+.59);
  }
  const entry=rect(op,0,-.01,1.95,.08);
  const archwall=edgeFacing(walls(art,entry),-.4,-1);
  for(const u of [-.62,0,.62]){
    const center=op(u,-.09);
    art.arch(...center,opY,.48,.49,a,'#50453d',false);
    if(u!==0)art.box(...op(u,-.102),.31,.024,.26,opY+.075,'#688483',a,'glass');
  }
  lettering(archwall,'OUT PATIENT BLOCK',opY+.527,'#5b4c42',.024,.5,.028,false);
  const [mx,mz]=op(0,-.11);
  art.ellipsoid(mx,mz,opY+.677,.11,.091,.03,'#ba6955',a);
  art.box(...op(-.44,-.097),.52,.031,.07,opY+.62,'#6d8c73',a);
  art.box(...op(.44,-.097),.52,.031,.07,opY+.62,'#6d8c73',a);
  footpath(art,[[-133.16,-190.41],[-131.44,-190.08],[-130.18,-190.36]],'#b7aa99');
  footpath(art,[[-124.11,-192.65],[-121.38,-193.89],[-119.71,-194.73]],'#b7aa99');
  curbIsland(art,-128.71,-191.25,.87,.64,.43,foliage);
  curbIsland(art,-131.41,-190.71,.84,.21,.46,'#789059');
  for(const [tx,tz] of [[-132.88,-189.19],[-128.26,-191.15],[-122.55,-193.03],[-137.55,-196.48],[-139.61,-194.84],[-121.75,-198.9]] as Ring){
    poleLight(art,tx,tz,.692);
  }
  for(const [tx,tz] of [[-132.13,-190.48],[-127.63,-190.99],[-123.48,-192.80],[-122.99,-193.25]] as Ring){
    art.tree(tx,tz,.94,foliage,true);
  }
  ambulance(art,-120.71,-193.57,.42);
  ambulance(art,-122.30,-192.85,.42);
  nimsGateway(art,-116.98,-195.74,-1.18);
  nimsGuardhouse(art);
  yield* nimsGrounds(art);
  yield* nimsExpansion(art);
}

function* nationalNutrition(art:SiteArt){
  yield* nutritionGrounds(art);
  const peach='#c7917d', dark='#596267', roofTone='#c1b1a3', angle=-.43;
  const style={band:'punched',pitch:.54,colors:['#54666b','#728489','#576f70'],frame:'#997968'} as const;
  for(const [part,h,paint] of [
    [ninSurvey.main,1.52,peach],[ninSurvey.wingWest,1.48,peach],[ninSurvey.wingRear,1.54,'#c39b8a'],
    [ninSurvey.portico,1.40,peach],[ninSurvey.westernLab,1.29,'#c19c86'],[ninSurvey.easternLab,1.46,peach],
    [ninSurvey.residentialWing,2.59,'#cab9a1'],
  ] as const){
    const outer=block(art,{p:part.outline,h},paint,roofTone,[.42,-1]);
    yield* curtain(outer,h>2?6:3,{...style,colors:[...style.colors]},.14,.18);
    roof(art,outer,'#c5aa98',false);
  }
  const at=local(667.50,-254.60,angle), y=art.floor(...at(0,0));
  const fascia=rect(at,.0,0,2.82,.22), face=edgeFacing(walls(art,fascia),.42,-1);
  art.prism(fascia,y+1.06,.37,dark,'#707779');
  recessedWindow(face,.081,.925,y+1.135,y+1.36,.025,false,'#52656a');
  for(const u of [-.81,-.41,0,.41,.81])art.box(...at(u,-.125),.035,.061,.236,y+1.139,'#8f9090',angle);
  art.box(...at(-1.58,.025),.30,.38,1.925,y-.035,'#65686e',angle);
  for(const u of [-1.69,-1.615,-1.55,-1.48])
    art.box(...at(u,-.199),.022,.020,1.84,y+.01,'#9fa2a0',angle,'metal');
  const sign=rect(at,0,.029,2.52,.167);
  const signFace=edgeFacing(walls(art,sign),.42,-1);
  art.prism(sign,y+1.55,.35,'#e4e3d9');
  badge(signFace,'ICMR  NIN',y+1.741,.043,'#e4e3d9','#354b64');
  const porch=rect(at,0,-.44,2.65,.72);
  art.grade(rect(at,0,-.67,2.84,1.18),.094,'#afa59c');
  art.prism(porch,y+.68,.11,'#676465','#7e7770');
  const door=rect(at,0,-.22,2.62,.06);
  const doors=edgeFacing(walls(art,door),.42,-1);
  recessedWindow(doors,.08,.92,y+.13,y+.629,.025,true,'#4a5b5b');
  for(const u of [-.99,.99]){
    art.box(...at(u,-.589),.15,.17,.66,y+.028,'#b8a095',angle);
    lampInCanopy(art,...at(u*.58,-.519),y+.642);
  }
  const court=local(667.13,-257.46,angle);
  const ring=oval(...court(0,0),2.77,1.50,44,angle);
  art.grade(oval(...court(0,0),3.09,1.80,44,angle),.052,'#8f8f86');
  art.grade(oval(...court(0,0),2.85,1.58,44,angle),.074,'#b67364');
  art.grade(ring,.093,'#84965d');
  for(const [u,v,r] of [[-1.3,-.34,.44],[-.54,.45,.37],[.21,-.45,.37],[.87,.42,.37],[1.57,-.04,.44]]){
    art.grade(oval(...court(u,v),r,r*.74,16,angle),.106,'#7c7055');
    for(const a of [-.56,0,.56]){
      const [x,z]=court(u+a*r,v+.07*a);
      art.rock(x,z,.145,.15,art.floor(x,z)+.10,a===0?'#a56870':'#728d5a',u+a);
    }
  }
  for(let i=0;i<30;i++){
    const t=i*Math.PI*2/30,[x,z]=court(Math.cos(t)*2.69,Math.sin(t)*1.43);
    art.rock(x,z,.145,.14,art.floor(x,z)+.116,i%3===0?'#647a49':'#6c824f',t);
  }
  const flag=local(...court(.40,.52),angle), [fx,fz]=flag(0,0), fy=art.floor(fx,fz)+.098;
  art.cylinder(fx,fz,.22,.10,fy,'#b29e87',12);
  art.cylinder(fx,fz,.021,1.23,fy+.1,'#bab9a8',7);
  const [flyX,flyZ]=flag(.33,-.10);
  art.flag([fx,fy+1.28,fz],.345,.23,Math.atan2(flyZ-fz,flyX-fx),'india');
  for(const [x,z] of [[664.23,-257.18],[665.78,-255.72],[669.59,-256.15],[671.09,-255.15],[671.32,-253.7],
    [663.31,-253.84],[664.35,-252.1],[669.24,-250.5]] as Ring) poleLight(art,x,z,.54);
  for(const [i,[x,z]] of ([[664.75,-255.67],[665.58,-255.42],[670.04,-254.57],[662.46,-254.24],[671.51,-254.62],[672.17,-253.07]] as Ring).entries()){
    art.tree(x,z,1.04+i%3*.12,foliage,true);
  }
  const approach:Ring=[[663.67,-260.60],[664.18,-259.35],[665.1,-258.20]];
  art.path(approach,.63,.073,pathGray);
  footpath(art,[[669.62,-257.03],[670.88,-256.28],[671.63,-254.82]],'#b5afa2');
  const mark=local(664.03,-259.85,angle),base=rect(mark,0,0,1.47,.22),my=art.floor(...mark(0,0));
  art.prism(base,my-.016,.40,'#b8b1a2','#d1c7b1');
  badge(edgeFacing(walls(art,base),.42,-1),'ICMR NIN',my+.261,.035,'#b8b1a2','#435055');
  art.uplight(...mark(0,-.29),1.45,4);
}

export const tenPublicBuilders = {
  ...tarnakaBuilders,
  'ten-public:nims':nims,
  'ten-public:nin':nationalNutrition,
} satisfies Partial<Record<TenPublicKey,(art:SiteArt)=>Generator<void>>>;

