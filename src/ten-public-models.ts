import { edgeFacing, poleLight, walls, word, type Wall } from './hitec-facade';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { block, curtain, footpath, lettering, nightEntry, roof } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';
import type { TenPublicKey } from './ten-public-places';
import { nimsSurvey, ninSurvey } from './ten-public-survey';
import { nimsExpansion } from './nims-construction';

export { createTenPublicActivity } from './nims-construction';

const cream='#d3c9af';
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
      lettering(signfront,'NIZAMS INSTITUTE',top+.233,'#454945',.023,.5,.022,false);
      lettering(signfront,'MEDICAL SCIENCES',top+.105,'#454945',.023,.5,.022,false);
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

function* nims(art:SiteArt){
  const stone='#c7ad8c', stoneCap='#d1bc9f', glass=['#51737a','#668589','#456b75','#5c7f83'];
  const {outpatient,outpatientWing,specialty,emergency,rearClinic}=nimsSurvey;
  const specialtyRing:Ring=[...specialty.outline,[-130.50,-191.04],[-128.81,-191.70],[-127.1,-192.54],specialty.outline[0]];
  const spec=block(art,{p:specialtyRing,h:2.92},stone,'#bfb7a2',[.45,1]);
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
  const e=block(art,{p:emergency.outline,h:2.84},stone,'#b4ae9e',[.25,1]);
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
    const clinic=block(art,{p:part.outline,h:height},oldColor,'#b7b3a2',[.45,-1]);
    roof(art,clinic,'#cdc7b1',false);
    yield* curtain(clinic,Math.round(height/.31),{...oldStyle,colors:[...oldStyle.colors]},.23,.08);
  }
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
  nimsGateway(art,-116.98,-196.13,.50);
  nimsGuardhouse(art);
  yield* nimsExpansion(art);
}

function* nationalNutrition(art:SiteArt){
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
  for(const [i,ink] of ['#d68b54','#f2eddf','#57905a'].entries()){
    const h=fy+1.28-i*.071;
    const [a,b]=flag(.33,-.1);
    art.surface([[fx,h,fz],[a,h-.014,b],[a,h-.085,b],[fx,h-.071,fz]],ink);
  }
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
  'ten-public:nims':nims,
  'ten-public:nin':nationalNutrition,
} satisfies Partial<Record<TenPublicKey,(art:SiteArt)=>Generator<void>>>;

