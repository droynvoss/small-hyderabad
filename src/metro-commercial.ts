import { southIndiaStore } from './south-india-front';
import { pointInPolygon } from './geo.mjs';
import { facadeMark, equipment, roofEdge, walls, word, type Wall } from './hitec-facade';
import type { StreetElevation } from './metro-nearby-places';
import { frame, type Ring, type SiteArt } from './site-model-kit';

// The survey follows the outside edge of the block. Leave room inside it
// for the arcade, entrance and railings, including along oblique streets.
export function commercialBlock(art:SiteArt,lot:Ring,height:number,s:StreetElevation){
  const perimeter=walls(art,lot);
  const street=perimeter[s.face];
  const [x,,z]=street.point(.5,0);
  const base=art.floor(x,z),top=base+height;
  const hotel=s.kind==='hotel',shop=s.kind==='store'||s.kind==='arcade';
  const stone='#e7ddc6',metal='#505e61';
  const setback=s.design?(s.design==='enfield'?.67:.48):.21;
  const inset:Ring=lot.map(([a,b],i)=>{
    const prev=perimeter[(i+perimeter.length-1)%perimeter.length],next=perimeter[i];
    // Use a bounded mitre so a narrow return never forms a long spike.
    const d=Math.max(.74,1+prev.nx*next.nx+prev.nz*next.nz);
    const front=i===s.face||prev===street;
    return [a-.094*(prev.nx+next.nx)/d-(front?setback*street.nx:0),
      b-.094*(prev.nz+next.nz)/d-(front?setback*street.nz:0)];
  });
  art.grade(lot,.066,'#b3aa99');
  art.prism(inset,base-.062,height+.062,s.wall,'#aba99c');
  roofEdge(art,inset,top,stone,.039);
  const faces=walls(art,inset),front=faces[s.face];
  const entry=Math.min(.26,.47/street.length);
  const gate=street.point(.5,0);
  const door=front.point(.5,0);
  art.path([[gate[0],gate[2]],[door[0],door[2]]],entry*street.length*1.82,.079,'#d4c1a4');
  for(const edge of perimeter){
    const span=(a:number,b:number)=>{
      const end=(t:number,h:number)=>{
        const [u,,v]=edge.point(t,0);
        return edge.point(t,art.floor(u,v)+h);
      };
      art.beam(end(a,.104),end(b,.104),.085,'#968a77',.042);
      art.beam(end(a,.172),end(b,.172),.015,metal);
      const n=Math.ceil(edge.length*(b-a)/.42);
      for(let j=0;j<n;j++){
        const t=a+(b-a)*j/n;
        art.beam(end(t,.08),end(t,.18),.022,metal);
      }
    };
    if(edge===street){
      span(0,.5-entry); span(.5+entry,1);
      for(const k of [-1,1]){
        const [u,,v]=edge.point(.5+k*entry,0);
        const y=art.floor(u,v);
        art.cylinder(u,v,.045,.22,y,stone,6);
        art.cylinder(u,v,.036,.032,y+.22,'#ffdda1',6,.036,'lamp');
        const [a,,b]=edge.point(.5+k*.365,0,-.14);
        art.cylinder(a,b,.087,.072,art.floor(a,b)+.067,'#99654b',10,.106);
        art.tree(a,b,.43,'#4d7a45',hotel);
      }
    }else if(s.design==='mpm'&&edge===perimeter[0]){
      // Leave the second entrance clear all the way to the metro steps.
      span(0,.36);
      span(.64,1);
    }else span(0,1);
  }

  const story=(height-.18)/s.levels;
  const storefront=s.design&&(s.kind==='store'||s.design==='gumidelli'||s.design==='mpm');
  const showroom=s.design==='imperial'||s.design==='rsb'||s.design==='kala'||s.design==='cmr'||s.design==='shoppers';
  const belt=s.design==='white'||s.design==='gumidelli'||s.design==='surya';
  const identity=(face:Wall,caption:string)=>{
    if(s.design==='navketan'){
      face.ledge(.015,.985,top-.31,top+.03,.086,s.trim);
      facadeMark(face,caption,.5,top-.14,face.length*.74,.212,.1,'#fff2cf');
      return;
    }
    if(caption==='PANTALOONS'){
      face.ledge(.04,.96,top-.22,top+.032,.092,'#00898f');
      facadeMark(face,caption,.5,top-.094,face.length*.83,.187,.105,'#fffbef');
      return;
    }
    face.ledge(.04,.96,top-.175,top+.025,.046,s.trim);
    word(face,caption,.5,top-.074,Math.min(.029,face.length*.86/(caption.length*4)),'#ffefcd',false,.051,'lamp');
  };
  for(const [side,face] of faces.entries()){
    if(face.length<.21||showroom&&face===front)continue;
    const bays=Math.max(1,Math.round(face.length/(hotel?.38:shop?.47:.36)));
    const continuous=s.kind==='ribbon'||s.kind==='fins';
    for(let level=0;level<s.levels;level++){
      const lo=base+.082+level*story,hi=lo+story;
      const reveal=continuous?.025:hotel?.23:.108;
      if(level===0&&(storefront||s.design==='navketan')&&face===front)continue;
      if(belt){
        face.ledge(.002,.998,hi-.091,hi-.023,.072,s.design==='surya'?'#b29a79':'#eee9db');
      }else if(!hotel||level===0||level===s.levels-1)
        face.ledge(.003,.997,hi-.058,hi-.024,shop?.055:.027,level===0?s.trim:stone);
      for(let j=0;j<bays;j++){
        const a=(j+reveal)/bays,b=(j+1-reveal)/bays;
        const lit=(side*31+level*7+j*13)%11<3;
        face.panel(a,b,lo+(!level?.009:.031),hi-.068,s.glass,'glass');
        if(lit)face.panel(a+.022/bays,b-.022/bays,lo+.048,hi-.081,hotel?'#ebbe86':'#bacecc','window-light',.015);
        if(continuous||level===0)face.panel((j+.01)/bays,(j+.053)/bays,lo,hi-.046,metal,'metal',.019);
        if(shop&&!level)face.panel(a,b,hi-.124,hi-.066,[s.trim,'#87513f','#526269'][j%3],'solid',.022);
      }
    }
    if(s.kind==='fins'||shop||hotel&&face===front){
      for(let j=0;j<=bays;j+=s.kind==='fins'?1:2){
        const a=Math.max(.001,j/bays-.018/face.length),b=Math.min(.999,j/bays+.018/face.length);
        face.ledge(a,b,base+.063+(s.design==='navketan'?story:0),top-.165,face===front?.065:.038,hotel?s.trim:stone);
      }
    }
    if(face===front&&s.sign&&!storefront&&s.design!=='dbs')identity(face,s.sign);
    if(s.sign==='MERCURE'&&side===2)identity(face,s.sign);
  }
  if(s.design)streetDetail(art,street,front,faces,base,top,story,s);
  const w=Math.min(.28,.56/front.length);
  if(!showroom)front.panel(.5-w*.64,.5+w*.64,base+.077,base+.354,'#2f4850','glass',.043);
  if(!showroom)front.ledge(.496,.504,base+.077,base+.354,.054,stone);
  if(!storefront&&s.design!=='dbs'&&s.design!=='navketan'){
    front.ledge(.5-w,.5+w,base+.36,base+.414,.241,s.trim);
    front.panel(.5-w,.5+w,base+.369,base+.381,'#ffdfa6','lamp',.244);
  }
  if(s.sign==='GOWRA TRINITY'||s.sign==='SPLENDID TOWERS'){
    const text=s.sign==='GOWRA TRINITY'?'PASSPORT SEVA':'AIRTEL';
    front.ledge(.32,.68,base+.44,base+.585,.044,text==='AIRTEL'?'#ae222a':'#284376');
    word(front,text,.5,base+.514,Math.min(.019,front.length*.32/(4*text.length)),stone,false,.049,'lamp');
  }
  if(s.design==='mpm'||s.design==='surya'){
    const deck=frame(inset);
    art.box(...deck.at(0,0),1.18,.72,.28,top,'#b5b2a4',deck.angle);
    art.box(...deck.at(0,0),1.23,.77,.046,top+.28,stone,deck.angle);
    for(const d of [-1,1])equipment(art,deck,1.52,d*.48,.83,.62,top);
  }
  // Locate plant on the actual roof, even on the L and Y shaped blocks.
  for(const depth of [.79,1.11,1.46]){
    const [a,,b]=front.point(.5,0,-depth);
    if(![-.44,.44].every(u=>[-.31,.31].every(v=>pointInPolygon(a+u,b+v,inset))))continue;
    art.box(a,b,.74,.48,.185,top,'#d2cbbb');
    for(const u of [-.20,0,.20]){
      art.box(a+u,b,.176,.32,.061,top+.185,metal);
      for(const v of [-.07,.07])art.cylinder(a+u,b+v,.056,.016,top+.246,'#333e43',8);
    }
    break;
  }
}

// Use the surveyed entrance edge for the recess, signage and pedestrian lane.
// Tenants occupy the shop fascia only, even when the offices extend above it.
function streetDetail(art:SiteArt,street:Wall,front:Wall,faces:Wall[],base:number,top:number,story:number,s:StreetElevation){
  const {design,trim}=s;
  const cream='#f5ebd3',steel='#495459',y=base+.082;
  const sign=(face:Wall,a:number,b:number,caption:string,bottom:number,h:number,bg:string,ink=cream,depth=.107)=>{
    face.ledge(a,b,bottom,bottom+h,depth,bg);
    if(caption==='KARACHI BAKERY'){
      const middle=(a+b)*.5,span=b-a;
      facadeMark(face,'KB',middle-face.textDirection*span*.41,bottom+h*.5,
        face.length*span*.161,h*.83,depth+.01,'#f883ad',true,'KARACHI EMBLEM');
      facadeMark(face,caption,middle+face.textDirection*span*.085,bottom+h*.5,
        face.length*span*.766,h*.57,depth+.01,ink);
      return;
    }
    const cell=Math.min(h*.144,face.length*(b-a)*.91/(4*caption.length));
    word(face,caption,(a+b)/2,bottom+h*.50,cell,ink,false,depth+.007,'lamp');
  };
  if(s.approach){
    const [a,,b]=street.point(.5,0);
    const [u,,v]=street.point(.5,0,s.approach);
    art.path([[a,b],[u,v]],Math.min(.39,.37*street.length),.078,'#cbbfac');
  }
  for(const [i,[a,b]] of (s.planting??[]).entries()){
    art.cylinder(a,b,.192,.053,art.floor(a,b)+.025,'#838762',9);
    art.tree(a,b,.67+(i%3)*.11,i%2?'#47734a':'#597d46');
  }
  const walk:Ring=[.21,.79].map(t=>{
    const [x,,z]=street.point(t,0,-.285);
    return [x,z];
  });
  art.path(walk,.253,.086,'#cbbfac');
  (art.pedestrianRoutes??=[]).push({
    path:walk,offset:.09,speed:.112,count:street.length>3?3:2,fixedPace:true,passing:.052,
  });
  const [x,,z]=front.point(.5,0,.23);
  art.glow(x,z,y+.3,1.04,2);
  if(design==='imperial'){
    southIndiaStore(front,y,top);
    return;
  }
  if(design==='navketan'){
    // A deep colonnade separates the street shops from the upper offices.
    front.ledge(.003,.997,y+story-.047,y+story+.036,.178,'#dfc29f');
    for(let i=0;i<6;i++){
      const a=i/6,b=(i+1)/6;
      front.ledge(a,a+.015,y,y+story-.045,.161,cream);
      front.panel(a+.015,b-.003,y+.008,y+.29,i===2||i===3?'#284954':'#57767a','glass',.079);
      if(i===2||i===3)continue;
      front.panel(a+.016,b-.004,y+.25,y+.35,['#845142','#385764','#9c703b'][i%3],'solid',.094);
      for(let j=1;j<4;j++)front.panel(a+j*.041,a+j*.041+.005,y+.01,y+.25,steel,'metal',.095);
    }
    front.ledge(.985,1,y,y+story-.045,.161,cream);
    front.ledge(.332,.668,y+.317,y+.401,.227,trim);
    front.panel(.334,.666,y+.34,y+.355,'#ffe4b4','lamp',.231);
    for(let i=1;i<s.levels;i++)front.ledge(.013,.987,y+i*story,y+i*story+.052,.092,'#eee0c9');
    for(const side of [-1,1]){
      const t=.5+side*.171;
      front.ledge(t-.018,t+.018,y+story,top-.317,.088,'#ceb28e');
      for(let i=1;i<s.levels-1;i++){
        const lo=y+i*story;
        const mid=.5+.37*side;
        front.ledge(mid-.036,mid+.036,lo+.063,lo+.165,.124,'#b7b6a9');
        front.panel(mid-.03,mid+.03,lo+.075,lo+.147,steel,'metal',.129);
      }
    }
    const roof=frame([[346.6,-410.6],[349.9,-410.37],[349.7,-406.13],[346.23,-406.22]]);
    art.box(...roof.at(0,0),.834,.601,.29,top,'#bea888',roof.angle);
    art.box(...roof.at(0,0),.914,.668,.036,top+.29,cream,roof.angle);
    for(const u of [-.99,.99])equipment(art,roof,u,0,.572,.39,top);
    // Preserve the two side accesses. The forecourt narrows towards the junction.
    art.grade([[346.02,-405.33],[349.85,-405.19],[349.81,-404.35],[346.32,-402.53]],.063,'#868786');
    art.path([[347.925,-405.30],[347.865,-403.31]],.39,.09,'#d1bd99');
    art.path([[346.34,-402.57],[347.55,-403.20]],.064,.088,'#d7c69f');
    art.path([[348.18,-403.53],[349.78,-404.37]],.064,.088,'#d7c69f');
    for(let i=0;i<4;i++){
      const u=346.45+i*.33;
      art.path([[u,-404.86],[u,-404.23]],.015,.081,'#fff2cf');
      if(i!==1&&i<3)art.parkVehicle('car',u+.165,-404.54,0,.445,.088,i?'#344b5c':'#cfbba1');
    }
    for(const u of [346.17,349.54])art.tree(u,-405.02,.63,'#4a7345',true);
    return;
  }
  if(design==='rsb'||design==='kala'||design==='cmr'||design==='shoppers'){
    const tall=top-y,w=front.length,band=design==='shoppers'?top-.52:top-.34*tall;
    const dark=design==='shoppers'||design==='rsb';
    const pane=design==='shoppers'?'#283944':'#ece0c9';
    front.ledge(0,1,y,top,.061,pane);
    const bays=Math.max(4,2*Math.round(w/.79));
    for(let i=0;i<bays;i++){
      const a=i/bays,b=(i+1)/bays,door=Math.abs(i+.5-bays/2)<1;
      front.panel(a+.012,b-.012,y,y+.373,door?'#34454b':'#92684d','glass',.074);
      if(door){
        const mid=(a+b)*.5;
        front.panel(mid-.004,mid+.004,y+.012,y+.364,'#d3be9e','metal',.084);
        front.panel(mid+.011,mid+.019,y+.112,y+.218,'#ffe9b3','metal',.089);
      }else{
        // Individual dress displays, with a lit plinth behind the window.
        const mid=(a+b)/2,step=(b-a)*.29;
        front.panel(a+.021,b-.021,y+.051,y+.32,'#d9ac71','window-light',.077);
        front.panel(a+.018,b-.018,y+.026,y+.057,cream,'solid',.082);
        const p=(u:number,v:number)=>front.point(mid+step*u,y+v,.081);
        art.surface([p(-.91,.057),p(-.34,.17),p(-.56,.24),p(.56,.24),p(.34,.17),p(.91,.057)],
          ['#ce6540','#178780','#92455a','#cb9142'][i%4]);
        front.panel(mid-step*.25,mid+step*.25,y+.24,y+.279,cream,'solid',.083);
        art.beam(p(-.48,.236),p(.49,.124),.012,'#f4ce84');
      }
      front.ledge(a,a+.012,y,y+.382,.085,trim);
    }
    front.ledge(.012,.988,y+.38,y+.436,.205,trim);
    front.panel(.04,.96,y+.39,y+.404,'#ffe5b3','lamp',.208);
    if(design==='shoppers'){
      for(const u of [.02,.185,.815,.98])front.ledge(u-.011,u+.011,y+.437,band-.43,.118,'#a2abb3');
      for(const j of [1,2]){
        const v=y+.46+j*(tall-.46)/3;
        front.ledge(.008,.992,v-.042,v,.085,'#637781');
      }
      for(let j=0;j<3;j++){
        const lo=y+.46+j*(tall-.46)/3;
        for(let i=0;i<10;i++)front.panel(i*.1+.004,i*.1+.096,lo,lo+(tall-.46)/3-.04,'#465d66','glass',.074);
      }
    }else if(design==='kala'){
      // A perforated brass screen surrounds the red lotus sign.
      for(let i=0;i<9;i++)for(let k=0;k<8;k++){
        const u=(i+.5)/9,v=y+.45+(k+.5)*(tall-.48)/8;
        if(u>.16&&u<.84&&Math.abs(v-band)<.54)continue;
        const p=(dx:number,dy:number)=>front.point(u+dx,v+dy,.082);
        art.surface([p(-.048,0),p(0,.11),p(.048,0),p(0,-.11)],(i+k)%2?'#cc9c66':'#9b6434');
      }
    }else{
      for(let i=0;i<9;i++)front.ledge(i/9,i/9+.026,y+.44,top,.074,design==='rsb'?'#c19269':'#cec0aa');
      if(design==='cmr')front.ledge(.035,.965,y+.454,y+.528,.09,'#a78a55');
    }
    const h=design==='kala'?.91:design==='cmr'?.845:design==='rsb'?.23:.712;
    front.ledge(.025,.975,band-h*.57,band+h*.57,.098,dark?trim:'#fff9eb');
    facadeMark(front,s.sign,.5,band,w*.88,h,.117,dark?'#ffffff':'#352837');
    front.ledge(.002,.998,top-.055,top+.019,.118,trim);
    return;
  }
  if(design==='mpm'){
    // Dark podium transoms and paired silver mullions below the office tower.
    for(const face of faces){
      for(let j=0;j<3;j++)face.ledge(.008,.992,y+story*(j+1)-.058,y+story*(j+1),.083,trim);
      face.ledge(.005,.995,y+story*3,y+story*3+.073,.088,cream);
      for(const t of [.16,.34,.66,.84])face.ledge(t-.007,t+.007,y+story*3,top-.11,.081,'#c6cac4');
    }
    sign(front,.08,.92,s.sign,top-.32,.3,trim);
    const link=faces[0];
    sign(link,.30,.70,'METRO',y+.87,.18,trim);
    // The public approach ends at the foot of stair A. Keep walkers on
    // the podium side of the short service-road crossing.
    const [u,,v]=link.point(.5,0,.147);
    // Cut both pavement ends parallel to the kerbs of the 5.4 m service lane.
    const across=(offset:number,along:number):Ring[number]=>[
      -214.252+.300*offset+.954*along,-332.259+.954*offset-.300*along,
    ];
    const route:Ring=[[u,v],[-214.23,-331.77]];
    art.grade([[u-.21,v-.09],[u+.21,v+.09],across(.28,.23),across(.28,-.23)],.082,'#c3b7a2');
    art.grade([across(-.28,-.23),across(-.28,.23),[-213.85,-333.13],[-214.25,-332.90]],.082,'#c3b7a2');
    for(let i=-2;i<=2;i++){
      art.path([across(i*.105,-.22),across(i*.105,.22)],.054,.096,'#e4e0cf');
    }
    art.pedestrianRoutes.push({path:route,offset:.087,speed:.128,count:3,fixedPace:true,passing:.069});
    link.panel(.44,.56,y,y+.34,s.glass,'glass',.11);
    link.ledge(.496,.504,y,y+.34,.12,cream);
    link.ledge(.428,.572,y+.34,y+.398,.235,trim);
    link.panel(.43,.57,y+.356,y+.37,'#ffe3ac','lamp',.238);
  }
  if(design==='dbs'){
    for(const t of [0,.81]){
      front.ledge(t,t+.19,y,top,.085,s.wall);
      for(let j=1;j<13;j++)front.ledge(t,t+.19,y+j*.172,y+j*.172+.008,.091,'#8f7b6b');
    }
    sign(front,.01,.99,s.sign,y+.292,.15,steel);
  }
  if(design==='water'||design==='gagan'){
    for(const face of faces){
      if(face.length<1)continue;
      const bays=Math.ceil(face.length/.69);
      for(let i=1;i<bays;i++){
        const t=i/bays;
        face.ledge(t-.023/face.length,t+.023/face.length,y,top-.1,.073,design==='water'?cream:'#9e7156');
      }
    }
    if(design==='water'){
      sign(front,.08,.92,'IRRIGATION',y+.41,.153,trim);
      for(const t of [.17,.83]){
        const [u,,v]=street.point(t,0,.55);
        const ground=art.floor(u,v);
        art.cylinder(u,v,.065,.38,ground,'#e6d4ac',6);
        art.cylinder(u,v,.077,.055,ground+.38,cream,6,.077,'lamp');
      }
      const post=(t:number,h:number)=>{
        const [u,,v]=street.point(t,0,.55);
        return street.point(t,art.floor(u,v)+h,.55);
      };
      art.beam(post(.17,.34),post(.83,.34),.072,trim,.102);
      for(const t of [.12,.88]){
        const [u,,v]=street.point(t,0,-.11);
        art.tree(u,v,.81,'#477044');
      }
    }
  }
  if(design==='white'||design==='surya'){
    // Recessed gallery windows and continuous horizontal balustrades.
    for(let j=1;j<s.levels;j++){
      front.ledge(.015,.985,y+j*story,y+j*story+.052,.086,design==='white'?cream:s.wall);
      front.ledge(.02,.98,y+j*story+.086,y+j*story+.097,.085,steel);
    }
    if(design==='surya')for(const t of [.2,.4,.6,.8]){
      front.ledge(t-.014,t+.014,y+.32,top-.2,.094,trim);
    }
  }
  if(s.kind!=='store'&&design!=='gumidelli'&&design!=='mpm')return;
  const displayTop=y+.259;
  front.panel(.008,.992,y,displayTop,'#29414a','glass',.026);
  const n=Math.max(2,Math.floor(front.length/.43));
  for(let j=0;j<n;j++){
    const t=(j+.5)/n;
    if((Math.abs(t-.5)-.44/n)*front.length<.12)continue;
    const half=.44/n;
    front.panel(t-half,t+half,y+.018,displayTop-.024,design==='gold'?'#f3c577':'#a1b6b7','window-light',.032);
    front.ledge(t-half,t+half,y+.013,y+.05,.079,steel);
    if(design==='sales'){
      front.panel(t-half*.85,t+half*.85,y+.073,y+.204,'#1a2528','metal',.048);
      front.panel(t-half*.79,t+half*.79,y+.08,y+.193,j%2?'#67a1ad':'#c57856','lamp',.052);
    }else if(design==='bakery'||design==='gold'){
      for(const h of [.062,.128]){
        front.ledge(t-half,t+half,y+h,y+h+.01,.072,cream);
        for(const k of [-1,0,1]){
          const u=t+k*half*.64;
          front.panel(u-.19*half,u+.19*half,y+h+.01,y+h+.05,design==='gold'?'#eab34e':k?'#b46040':'#ded6ac','solid',.057);
        }
      }
    }
    front.ledge(t-half,t-half+.009,y,displayTop,.076,steel);
  }
  // Reserve the central bay for a glazed double door, away from the cases.
  const leaf=Math.min(.105,.115/front.length);
  for(const t of [.5-leaf,.5,.5+leaf]){
    front.panel(t-.017*leaf,t+.017*leaf,y+.006,displayTop,cream,'metal',.041);
  }
  for(const side of [-1,1]){
    const t=.5+side*leaf*.19;
    front.panel(t-.036*leaf,t+.036*leaf,y+.073,y+.157,cream,'metal',.045);
  }
  front.panel(.5-leaf,.5+leaf,y+.212,y+.222,steel,'metal',.045);
  front.ledge(.5-leaf,.5+leaf,y-.012,y+.01,.093,steel);
  front.ledge(.006,.994,displayTop,displayTop+.036,.18,trim);
  front.panel(.01,.99,displayTop+.009,displayTop+.019,'#ffe2ad','lamp',.182);
  if(design==='gumidelli'){
    sign(front,.01,.46,'TRENDS',y+.30,.16,'#25334a');
    sign(front,.47,.99,'RELIANCE DIGITAL',y+.30,.16,'#af3434');
    sign(front,.085,.915,s.sign,top-.19,.186,trim);
  }else if(design!=='mpm'){
    const ink=design==='enfield'?'#ff5539':design==='gold'?'#ffda91':cream;
    sign(front,.008,.992,s.sign,y+.296,design==='gold'?.214:.17,trim,ink);
    if(design==='gold'){
      sign(front,.01,.99,'GOLD & DIAMONDS',y+.51,.148,trim,ink);
      for(const a of [.01,.81]){
        front.ledge(a,a+.18,y+.658,top,.071,'#b68847');
        for(let i=0;i<6;i++)front.ledge(a+i*.03,a+i*.03+.01,y+.658,top,.088,'#f0d49d');
      }
    }
    if(design==='max'){
      for(let j=0;j<11;j++)front.ledge(.04+.086*j,.066+.086*j,y+.47,top-.2,.083,'#a9a7a2');
      front.ledge(.04,.96,y+.47,y+.495,.122,'#d23d46');
      sign(front,.12,.88,'SHIVAM COMPLEX',top-.19,.19,steel);
    }
    if(design==='sales'){
      front.ledge(.02,.98,top-.092,top,.086,trim);
      for(const t of [.02,.925])front.ledge(t,t+.055,y+.46,top,.084,trim);
    }
    if(design==='bakery'){
      for(let j=0;j<18;j++)front.ledge(j/18,(j+1)/18,y+.246,y+.292,.209,j%2?cream:trim);
    }
    if(design==='enfield'){
      sign(front,.14,.86,'DEV PLAZA',top-.185,.18,'#685246');
      for(const t of [.17,.32,.69,.84])displayBike(art,front,t,t<.5?'#a3332c':'#495951');
    }
  }
}

// Paired wheel rims, a sloping saddle, a fuel tank and swept handlebars.
function displayBike(art:SiteArt,face:Wall,t:number,color:string){
  const [x,,z]=face.point(t,0,.238);
  const y=art.floor(x,z)+.069;
  const pt=(u:number,h:number,w=0)=>face.point(t+(u*.62+w*.78)/face.length,y+h,.238+u*.78-w*.62);
  for(const u of [-.077,.077]){
    art.taperedRod(pt(u,.034,-.013),pt(u,.034,.013),.034,.034,'#242829',10);
    art.taperedRod(pt(u,.034,-.014),pt(u,.034,.014),.022,.022,'#b8b8b1',9);
    art.beam(pt(u,.034),pt(u*.72,.095),.011,'#9c9d91');
  }
  art.beam(pt(-.078,.036),pt(.042,.058),.023,'#323639');
  art.beam(pt(-.083,.084),pt(.006,.087),.034,'#40352e');
  art.beam(pt(.004,.089),pt(.041,.098),.044,color);
  art.beam(pt(.057,.102,-.038),pt(.057,.102,.038),.009,'#babad1');
  art.beam(pt(.047,.094),pt(.077,.094),.021,'#f9e7be');
}
