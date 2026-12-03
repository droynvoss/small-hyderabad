import { poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { block, curtain, lettering, porchStrip, roof } from './streetscape-model-kit';
import { buildSaroornagarStreet } from './saroornagar-streets';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import survey from './saroornagar-survey.json';

const pathStone='#b5a080',trim='#ddd0b5';
const greenery=['#67815c','#72845b','#546f53','#788a60'];

function drawWalk(art:SiteArt,route:Ring,width:number,color=pathStone){
  art.path(route,width,.116,'#8d8974');
  art.path(route,width-.060,.124,color);
}

function row(route:Ring,spacing:number,draw:(x:number,z:number,angle:number,index:number)=>void){
  let next=spacing/2,index=0;
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[a,b]=route[i];
    const dx=a-x,dz=b-z,length=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx);
    if(length<.001)continue;
    for(;next<length;next+=spacing)draw(x+dx*next/length,z+dz*next/length,angle,index++);
    next-=length;
  }
}

function fence(art:SiteArt,route:Ring,color:string,height=.13){
  const rail=route.map(([x,z]):Point3=>[x,art.floor(x,z)+height+.086,z]);
  for(let i=1;i<rail.length;i++)art.beam(rail[i-1],rail[i],.028,color);
  row(route,.43,(x,z)=>art.cylinder(x,z,.021,height+.028,art.floor(x,z)+.076,color,6));
}

function faceArch(art:SiteArt,face:Wall,t:number,y:number,w:number,h:number,frameColor:string,
  inset:string,depth=.028,pointed=false,lit=false){
  const [x,,z]=face.point(t,0,depth);
  const angle=Math.atan2(face.nx,face.nz);
  art.arch(x,z,y,w,h,angle,frameColor,pointed);
  const [a,,b]=face.point(t,0,depth+.007);
  art.arch(a,b,y+.028,w*.80,h-.057,angle,inset,pointed,'glass');
  if(lit)art.arch(a+face.nx*.006,b+face.nz*.006,y+.078,w*.45,h*.59,angle,'#d5a477',pointed,'window-light');
}

function* lake(art:SiteArt){
  for(const route of survey.northBund as Ring[]){
    drawWalk(art,route,.23,'#b7afa0');
    fence(art,route.map(([x,z])=>[x-.11,z+.14]),'#77817b',.10);
    row(route,.61,(x,z,angle,i)=>{
      const a=x+.24*Math.sin(angle),b=z+.24*Math.cos(angle);
      art.rock(a,b,.11+i%3*.025,.065,art.floor(a,b)+.037,['#8d8879','#a69e89','#998f82'][i%3],angle);
    });
    row(route,3.7,(x,z,angle)=>poleLight(art,x+.19*Math.sin(angle),z+.19*Math.cos(angle),.46));
    yield;
  }
  yield;
  for(const route of survey.westWalk as Ring[]){
    drawWalk(art,route,.38,'#ab9b7f');
    row(route,4.3,(x,z,angle,i)=>{
      const px=x-.17*Math.sin(angle),pz=z-.17*Math.cos(angle);
      if(i%2===0)poleLight(art,px,pz,.43);
      else art.tree(px,pz,.43+(i%3)*.09,greenery[i%greenery.length]);
    });
  }
  for(const route of survey.rockBank as Ring[])row(route,.65,(x,z,angle,i)=>{
    const u=x-.14*Math.sin(angle),v=z-.14*Math.cos(angle);
    art.rock(u,v,.12+i%4*.016,.082,art.floor(u,v)+.046,['#8d8e7d','#a6a393','#b8b09d'][i%3],angle);
  });
}

function* park(art:SiteArt){
  for(const route of survey.parkPaths as Ring[])drawWalk(art,route,.33);
  const waterfront:Ring=[[688.62,551.45],[689.43,553.28],[691.0,557.36],[692.29,560.57],[693.10,562.77]];
  fence(art,waterfront,'#697768');

  const gate=yard(art,699.29,553.59,1.20),gy=gate.grade(0,0);
  drawWalk(art,[[700.04,552.68],[699.722,553.404],[699.329,554.192],[698.369,553.927]],.40,'#b9ae98');
  for(const side of [-1,1]){
    const x=side*.53,y=gate.grade(x,0);
    gate.box(x,0,.139,.178,.52,y+.092,'#d4c9b4');
    gate.box(x,0,.186,.213,.028,y+.592,trim);
    gate.box(x,.106,.061,.053,.094,y+.47,'#d8c1a0','lamp');
    for(const v of [-.31,.28])
      art.beam(gate.point(x,0,y+.44),gate.point(x,v,gy+.59),.021,'#78807a');
  }
  const arc=(u:number,v:number)=>gate.point(u,v,gy+.605+(1-(u/.67)**2)*.139);
  for(let i=0;i<12;i++){
    const a=(i/12-.50)*1.34,b=((i+1)/12-.50)*1.34;
    art.surface([arc(a,-.34),arc(a,.32),arc(b,.32),arc(b,-.34)],i%3?'#858c81':'#929a8f','metal');
    for(const v of [-.34,.32])art.beam(arc(a,v),arc(b,v),.018,'#626c64');
  }
  const title=walls(art,gate.rectangle(0,-.348,.85,.025))[0];
  title.panel(0,1,gy+.551,gy+.645,'#616d5f','metal',.012);
  lettering(title,'PRIYADARSHINI PARK',gy+.620,'#efe5cb',.014,.5,.020);
  art.glow(...gate.at(0,-.23),gy+.61,2.0,3.7);
  for(const side of [-1,1]){
    const a=gate.at(side*.64,-.14),b=gate.at(side*1.18,-.14);
    fence(art,[a,b],'#596a5f',.19);
  }
  yield;

  for(const [i,part] of survey.park.entries()){
    const kiosk=block(art,{p:part.p as Ring,h:i===0?.26:.23},'#c2b69a','#a2785b',[-1,-.3]);
    const {front,grade,top,axis}=kiosk;
    if(i===0){
      art.profile(axis.x,axis.z,top,[[.48,0],[.42,.055],[.07,.18],[0,.2]],'#b37356',8);
      for(const t of [.18,.82]){
        const [x,,z]=front.point(t,0,.095);
        art.cylinder(x,z,.026,.26,art.floor(x,z)+.105,'#81765e',8);
        art.glow(x,z,grade+.29,1.8,3.3);
      }
    } else {
      roof(art,kiosk,'#a18f73',false);
      front.panel(.22,.78,grade+.09,grade+.25,'#6b7065','glass',.024);
      front.panel(.36,.64,grade+.10,grade+.23,'#d7bb8a','window-light',.027);
    }
  }

  const garden=[692.2,554.7] as const;
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,x=garden[0]+.57*Math.cos(a),z=garden[1]+.51*Math.sin(a);
    art.grade(oval(x,z,.212,.147,13,a),.091,['#8d7769','#81844f','#a0805f'][i%3]);
    for(let j=0;j<6;j++){
      const t=j*Math.PI/3,u=x+.13*Math.cos(t),v=z+.09*Math.sin(t);
      art.rock(u,v,.059,.064,art.floor(u,v)+.09,['#9f6960','#b18d56','#d2b989'][i%3],t);
    }
  }
  art.grade(oval(...garden,.179,.168,20),.098,'#817d64');

  const play:Ring=[[695.42,566.54],[696.48,566.84],[696.95,567.74],[696.4,568.59],[695.28,568.20],[694.94,567.31]];
  art.grade(play,.088,'#baa47f');
  const y=art.floor(695.83,567.42)+.096;
  for(const delta of [-.30,.30]){
    art.beam([695.83+delta,y,567.7],[695.83+delta,y+.26,567.42],.029,'#667e68');
    art.beam([695.83+delta,y,567.15],[695.83+delta,y+.26,567.42],.029,'#667e68');
  }
  art.beam([695.48,y+.26,567.42],[696.18,y+.26,567.42],.035,'#b28051');
  for(const delta of [-.14,.14]){
    for(const edge of [-.04,.04])art.beam([695.83+delta+edge,y+.25,567.42],[695.83+delta+edge,y+.092,567.43],.009,'#696d63');
    art.box(695.83+delta,567.43,.093,.061,.026,y+.08,'#9a7364');
  }

  const lamps:Ring=[[689.1,550.13],[690.12,553.52],[691.81,557.61],[692.85,560.47],[694.22,563.11],
    [697.5,562.20],[698.99,556.21],[694.54,554.13],[694.39,550.28],[698.55,564.9],
    [696.25,569.13],[692.44,569.41]];
  for(const [x,z] of lamps)poleLight(art,x,z,.42);
  for(const [x,z,angle] of [[689.61,552.82,-1.12],[691.07,556.19,-1.11],[692.51,559.37,-1.09],[697.13,559.27,.86],[694.51,555.45,.15]]){
    const ground=art.floor(x,z);
    art.box(x,z,.25,.095,.043,ground+.116,'#a07d5e',angle);
    art.box(x,z,.25,.032,.078,ground+.12,'#b18a65',angle);
  }
  const trees:Ring=[[689.54,550.54],[690.47,551.76],[691.95,550.44],[693.28,550.14],[692.45,552.21],
    [691.30,554.66],[692.96,553.31],[694.93,551.77],[695.52,552.6],[695.82,554.24],[696.7,553.61],
    [693.34,555.51],[695.02,556.45],[696.52,557.24],[697.84,556.12],[698.93,557.39],[699.41,558.93],
    [691.96,556.10],[692.96,558.16],[692.49,559.52],[694.56,558.62],[695.83,559.32],[696.41,560.24],
    [695.83,562.23],[694.89,563.42],[696.43,563.61],[697.78,564.02],[696.23,565.2],[697.59,565.75],
    [692.91,566.82],[693.24,568.06],[693.91,569.60],[694.16,570.39],[695.48,569.79],[697.8,567.45]];
  for(const [i,[x,z]] of [...trees,...survey.parkGroves as Ring].entries()){
    art.tree(x,z,.38+(i*13%9)*.055,greenery[i%4],i%7===0);
    if(i%8===7)yield;
  }
}

function* cinema(art:SiteArt){
  const copper='#b4a08a',band='#c8b295',shadow='#4e4c47';
  const [a,b]=survey.cinema;
  const entrance=block(art,{p:a.p as Ring,h:1.71},copper,'#a49b8c',[.31,-.95]);
  const rear=block(art,{p:b.p as Ring,h:1.47},'#a99a87','#9e9789',[.31,-.95]);
  const {front,grade:y,axis}=entrance;
  roof(art,entrance,'#ae9b83',false);
  roof(art,rear,'#aea088',false);

  front.ledge(.003,.997,y+.39,y+1.66,.044,copper);
  for(const h of [.47,.91,1.42,1.62])front.ledge(.004,.998,y+h,y+h+.069,.087,band);
  for(let col=1;col<12;col++)front.panel(col/12,col/12+.002,y+.47,y+1.64,'#9e8d79','solid',.052);
  const paint=['#6a7777','#567574','#92736a','#697685','#8c6259','#a48a78'];
  for(let i=0;i<6;i++){
    const top=i<4,start=top ? .032+i*.242:(i===4?.044:.758),end=start+(top ? .214:.201);
    const bottom=top?1.027:.568,high=top?1.406:.870;
    front.ledge(start-.012,end+.012,y+bottom-.020,y+high+.018,.096,shadow);
    front.panel(start,end,y+bottom,y+high,paint[i],'glass',.102);
    front.panel(start+.002,end-.002,y+high-.022,y+high,'#e3cbae','window-light',.107);
    for(let layer=0;layer<3;layer++){
      const left=start+(end-start)*(.10+layer*.115);
      front.panel(left,left+(end-start)*(.50-layer*.075),y+bottom+.032+layer*.031,y+bottom+.042+layer*.031,'#c3a887','solid',.109);
    }
  }
  front.panel(.283,.733,y+.525,y+.884,'#586667','glass',.063);
  for(let i=0;i<9;i++){
    const t=.288+i*.050;
    front.panel(t,t+.006,y+.525,y+.88,'#716b60','solid',.071);
  }
  front.ledge(.009,.992,y+.38,y+.464,.29,'#585b57');
  front.ledge(.009,.992,y+.407,y+.429,.297,'#a2a49a');
  front.panel(.045,.955,y+.388,y+.405,'#e4ca9e','lamp',.304);
  front.panel(.24,.72,y+.064,y+.36,'#465a60','glass',.079);
  for(let i=0;i<7;i++){
    const t=.249+i*.066;
    front.panel(t,t+.006,y+.064,y+.368,'#a09582','solid',.088);
    if(i%2===1)front.panel(t+.012,t+.045,y+.136,y+.333,'#dabb8a','window-light',.088);
  }
  for(const t of [.185,.82]){
    const [x,,z]=front.point(t,0,.24);
    art.glow(x,z,y+.37,2.2,5.1);
  }
  front.ledge(.40,.63,y+1.59,y+1.99,.06,'#a98c77');
  lettering(front,'MIRAJ',y+1.823,'#9c5552',.039,.516,.068);
  lettering(front,'CINEMAS',y+1.681,'#874b46',.028,.516,.068);
  for(const [t,name] of [[.21,'SHALINI'],[.795,'SHIVANI']] as const){
    front.ledge(t-.152,t+.152,y+1.618,y+1.654,.079,shadow);
    lettering(front,name,y+1.735,'#e3daca',.037,t,.084);
    for(const dt of [-.108,.105])front.ledge(t+dt,t+dt+.012,y+1.647,y+1.747,.055,'#8f8b80');
  }
  porchStrip(art,front,.014,.985,0,.49,'#b6ac99',.116);
  for(const depth of [.09,.18,.27]){
    front.ledge(.225,.739,y+.104-depth*.15,y+.142-depth*.15,depth,'#a59e8f');
  }

  const sides=entrance.faces.filter(face=>face!==front);
  for(const face of sides){
    face.ledge(.015,.985,y+.91,y+.95,.060,'#a18d76');
    for(const t of [.21,.71])face.panel(t,t+.12,y+.4,y+.61,'#697171','glass',.027);
  }
  for(const [u,v] of [[.3,.28],[-.45,-.3]]){
    const [x,z]=axis.at(u,v);
    art.box(x,z,.45,.34,.14,entrance.top,'#90918a',axis.angle);
    for(let i=0;i<5;i++)art.box(x-.16+i*.075,z,.022,.23,.019,entrance.top+.14,'#bdb8a9',axis.angle);
  }
  yield* curtain(rear,1,{band:'punched',pitch:.56,frame:'#a79884',colors:['#737872','#5e6968']},.27,.53);
}

function* victoria(art:SiteArt){
  const [palace,annexe]=survey.victoria;
  const ivory='#c9c2b4',lime='#e1d4bb',pink='#ad938b',stone='#a59d8b';
  const p=block(art,{p:palace.p as Ring,h:1.21,holes:palace.holes as Ring[]},ivory,'#b7b0a0',[.06,-1]);
  const y=p.grade;
  const court=palace.holes![0] as Ring;
  art.grade(court,.104,'#af9a7d');
  art.grade([[805.04,482.43],[810.35,482.75],[810.22,485.19],[804.9,484.88]],.111,'#b8aa8a');
  for(const face of [...p.faces,...walls(art,[...court].reverse())]){
    if(face.length<.73)continue;
    for(const h of [.11,.62,1.091,1.191])face.ledge(0,1,y+h,y+h+.037,.046,h<.4?stone:lime);
    const count=Math.max(1,Math.round(face.length/.58));
    for(let i=0;i<count;i++){
      const t=(i+.5)/count;
      if(face.length<1.45&&face.nz<-.95&&count===2){
        const [x,,z]=face.point(t,0);
        if(x>807.73&&x<808.92&&z<478.0)continue;
      }
      faceArch(art,face,t,y+.15,Math.min(.34,face.length/count*.65),.40,pink,'#64635a',.028,true,i%3===0);
      faceArch(art,face,t,y+.704,Math.min(.28,face.length/count*.57),.30,lime,'#5b5b53',.028,false);
      const d=.026/face.length;
      face.ledge(t-.51/count-d,t-.51/count+d,y+.154,y+1.13,.061,'#b5ac9a');
    }
    if(face.length>1.32){
      const a=face.point(.008,y+1.307,.040),b=face.point(.992,y+1.307,.040);
      art.beam(a,b,.037,stone);
      for(let i=1;i<face.length/.12;i++){
        const t=i*.12/face.length;
        art.beam(face.point(t,y+1.22,.04),face.point(t,y+1.30,.04),.018,stone);
      }
    }
  }
  yield;
  roofEdge(art,palace.p as Ring,y+1.215,lime,.055);
  const tower=block(art,{p:[[807.71,477.64],[808.93,477.71],[808.85,479.12],[807.63,479.05]],h:1.85},
    '#c7b6a8','#b2a89a',[.06,-1]);
  const front=tower.front,cy=tower.grade;
  for(const h of [.19,.66,1.049,1.793])front.ledge(-.026,1.03,cy+h,cy+h+.064,.08,h===.19?'#929595':lime);
  front.ledge(.003,.997,cy+.177,cy+.686,.034,'#adbac0');
  for(const t of [.18,.5,.82]){
    faceArch(art,front,t,cy+.185,.344,.474,'#c8c3b6','#545d61',.052,false,true);
    const [x,,z]=front.point(t,0,.16);
    art.glow(x,z,cy+.41,2.9,6.6);
  }
  faceArch(art,front,.5,cy+1.04,.568,.68,lime,'#363b3a',.031,false);
  front.ledge(.23,.77,cy+1.316,cy+1.363,.15,stone);
  for(const t of [.115,.875])faceArch(art,front,t,cy+1.095,.133,.235,lime,'#575b54',.033);
  lettering(front,'VICTORIA MEMORIAL',cy+.768,'#5f686b',.018,.5,.036,false);

  for(let i=0;i<6;i++)front.ledge(.038-i*.012,.963+i*.012,cy+.154-i*.025,cy+.181-i*.025,.117+i*.070,'#aaa598');
  for(const [x,z] of [[807.79,477.85],[808.86,477.92],[807.72,478.93],[808.80,478.99]] as Ring){
    art.cylinder(x,z,.105,.214,cy+1.846,pink,8);
    art.dome(x,z,.123,.16,cy+2.048,'#737876',false);
    art.cylinder(x,z,.012,.078,cy+2.186,'#72716b',6);
  }
  for(const [x,z] of [[802.64,479.52],[813.43,480.16],[802.37,487.16],[812.55,487.77]] as Ring){
    art.cylinder(x,z,.515,.111,y+1.22,lime,20);
    art.dome(x,z,.49,.36,y+1.33,'#a8a797',false);
    art.cylinder(x,z,.018,.10,y+1.68,'#9a8e72',8);
  }

  const school=block(art,{p:annexe.p as Ring,h:.78},'#c2b8a3','#a59780',[.07,-.99]);
  roof(art,school,'#b0a38b',false);
  yield* curtain(school,2,{band:'punched',pitch:.46,frame:'#afa48e',colors:['#62726f','#5c635c']},.10,.10);

  const field:Ring=[[802.31,464.14],[817.43,465.18],[817.06,475.49],[802.2,474.63]];
  art.grade(field,.044,'#b19a73');
  const wicket:Ring=[[809.43,468.98],[809.31,470.92]];
  art.path(wicket,.29,.060,'#baaa88');
  for(const [x,z] of wicket)art.path([[x-.20,z],[x+.20,z]],.016,.064,'#ded0ad');

  const entryPath:Ring=[[800.20,476.04],[802.68,476.14],[805.16,476.32],[808.28,476.58],[808.27,477.52]];
  art.path(entryPath,.51,.107,'#b8ad94');
  for(const x of [805.77,810.33]){
    for(let i=0;i<7;i++)art.rock(x+(i-3)*.35,477.32+(x-808)*.056,.145,.154,y-.002,greenery[i%4],i);
  }
  for(const [x,z] of [[802.09,477.42],[804.17,477.34],[812.23,477.82],[814.3,478.12],[809.82,476.38]] as Ring){
    art.uplight(x,z,3.1,7.2);
    if(x<805||x>812)art.tree(x+.25,z-.18,.79,'#607d57');
  }
  for(const [x,z] of [[798.4,476.02],[801.27,476.08],[815.3,476.52],[819.1,478.15],[819.5,481.1],[809.2,487.6]] as Ring){
    poleLight(art,x,z,.49);
  }
  const entry=walls(art,[[791.18,479.99],[791.60,480.65],[791.51,480.72],[791.10,480.06]])[0];
  for(const t of [0,1]){
    const [x,,z]=entry.point(t,0),floor=art.floor(x,z);
    art.box(x,z,.22,.23,.44,floor,'#b4aaa0',-.97);
    art.box(x,z,.26,.26,.039,floor+.44,lime,-.97);
    art.lamp(x,z,floor+.47);
  }
}

function* temple(art:SiteArt){
  const ivory='#dedacc',plaster='#eeeadc',groove='#b3afa0',gold='#b79d5c';
  const [main,...wings]=survey.temple;
  const shrine=block(art,{p:main.p as Ring,h:.69},ivory,'#bdbfb7',[-.20,1]);
  roof(art,shrine,plaster,false);
  const {axis,top}=shrine;
  const turn=axis.angle;
  const compound:Ring=[[877.25,445.92],[881.84,444.96],[882.39,447.51],[877.81,448.51]];
  art.grade(compound,.087,'#b8b5a6');
  const plaza:Ring=[[878.4,445.63],[880.96,445.11],[881.27,446.72],[878.69,447.29]];
  art.grade(plaza,.097,'#c6bfb1');
  for(const [index,part] of wings.entries()){
    const hall=block(art,{p:part.p as Ring,h:[.60,.37,.33,.49][index]},ivory,'#b3b4aa',[-.20,1]);
    roof(art,hall,index===0?'#c9c6b8':plaster,false);
    const {front,grade}=hall,count=Math.max(1,Math.round(front.length/.35));
    for(let i=0;i<count;i++){
      const t=(i+.5)/count;
      faceArch(art,front,t,grade+.072,.18,.24,plaster,'#777c74',.024,true,i%2===0);
    }
    if(index===0||index===3){
      for(let i=0;i<5;i++){
        const [x,z]=hall.axis.at(0,hall.axis.d*(i-2)*.16);
        art.box(x,z,hall.axis.w*.76,hall.axis.d*.139,.013,hall.top+.024,'#757d7a',hall.axis.angle,'metal');
      }
    }
  }
  for(const face of shrine.faces){
    const count=Math.max(2,Math.round(face.length/.27));
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,d=.023/face.length;
      face.ledge(t-.5/count-d,t-.5/count+d,shrine.grade+.14,top-.057,.049,'#f0ebdb');
      faceArch(art,face,t,shrine.grade+.126,.17,.32,plaster,'#817c69',.028,true,face===shrine.front&&i%2===0);
    }
    for(const h of [.08,.17,.52,.627])face.ledge(0,1,shrine.grade+h,shrine.grade+h+.037,.056,plaster);
  }
  yield;
  const [sx,sz]=[879.53,443.31];
  const [dx,dz]=[Math.cos(turn),-Math.sin(turn)];
  for(let level=0;level<6;level++){
    const w=1.17-level*.161,d=.94-level*.125,y=top+.013+level*.153;
    art.box(sx,sz,w,d,.116,y,ivory,turn);
    art.box(sx,sz,w+.074,d+.062,.037,y+.112,plaster,turn);
    const outline:Ring=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>[
      sx+u*dx-v*dz,sz+u*dz+v*dx
    ]);
    for(const face of walls(art,outline)){
      const bays=Math.max(1,4-Math.floor(level/2));
      for(let i=0;i<bays;i++){
        const t=(i+.5)/bays;
        faceArch(art,face,t,y+.018,Math.min(.123,face.length*.63/bays),.082,plaster,'#9f9a8a',.021,true);
        const [x,,z]=face.point(t,0,.036);
        art.ellipsoid(x,z,y+.050,.022,.026,.022,plaster);
      }
    }
  }
  art.dome(sx,sz,.189,.147,top+.928,plaster,false);
  art.profile(sx,sz,top+1.069,[[.061,0],[.047,.029],[.052,.058],[.021,.115],[0,.143]],gold,12);
  for(const [x,z] of [[878.45,445.30],[880.75,444.82]] as Ring){
    const base=Math.max(art.floor(x,z)+.66,top-.085);
    art.cylinder(x,z,.347,.10,base,plaster,16);
    art.dome(x,z,.315,.303,base+.093,plaster,false);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,u=x+Math.cos(a)*.304,v=z+Math.sin(a)*.304;
      art.ellipsoid(u,v,base+.154,.052,.075,.047,ivory);
      art.ellipsoid(u,v,base+.216,.032,.037,.031,plaster);
    }
    art.profile(x,z,base+.392,[[.036,0],[.041,.026],[.031,.057],[0,.091]],gold,12);
  }

  const canopy:Ring=[[878.46,446.28],[879.06,446.15],[879.66,446.02],[880.26,445.89],[880.86,445.76],[881.46,445.63]];
  const canopyY=shrine.grade+.59;
  const ax=canopy[0][0],az=canopy[0][1],bx=canopy.at(-1)![0],bz=canopy.at(-1)![1];
  const width=.49,heading=Math.atan2(bz-az,bx-ax);
  const [nx,nz]=[-Math.sin(heading),Math.cos(heading)];
  const curve=(x:number,z:number,a:number):Point3=>[x+nx*Math.cos(a)*width,canopyY+Math.sin(a)*.16,z+nz*Math.cos(a)*width];
  for(let i=1;i<canopy.length;i++){
    const [x,z]=canopy[i-1],[u,v]=canopy[i];
    for(let j=0;j<9;j++){
      const a=j*Math.PI/9,b=(j+1)*Math.PI/9;
      art.surface([curve(x,z,a),curve(u,v,a),curve(u,v,b),curve(x,z,b)],i%2?'#7a8785':'#85918d','metal');
      art.beam(curve(x,z,a),curve(x,z,b),.014,'#c4c4b7');
    }
    for(const s of [-1,1]){
      const qx=x+s*nx*width,qz=z+s*nz*width,y=art.floor(qx,qz);
      art.cylinder(qx,qz,.025,Math.max(.12,canopyY-y),y,plaster,8);
    }
    if(i%2===1)art.glow(x,z,canopyY-.013,2.2,5);
  }
  const gate=walls(art,[[880.96,447.70],[879.86,447.94],[879.84,447.87],[880.94,447.63]])[0];
  const gy=art.floor(880.46,447.83);
  gate.ledge(0,1,gy+.46,gy+.56,.125,plaster);
  lettering(gate,'ASHTALAKSHMI',gy+.507,'#7c6450',.018,.5,.131,false);
  for(const t of [.065,.935]){
    const [x,,z]=gate.point(t,0,.065),floor=art.floor(x,z);
    art.box(x,z,.14,.13,gy+.56-floor,floor,ivory,-heading);
    art.ellipsoid(x,z,gy+.59,.077,.071,.06,plaster);
    art.lamp(x,z,gy+.63);
  }
  drawWalk(art,[[880.40,447.80],[880.60,446.63],[880.32,445.93]],.32,'#bfb7a7');
  const gardenEdge:Ring=[[878.23,449.11],[878.63,450.72],[879.12,452.62],[879.57,454.42]];
  for(const route of [gardenEdge,[[881.89,449.12],[882.25,450.64],[882.50,452.06],[882.94,453.10]] as Ring]){
    row(route,.63,(x,z,angle,i)=>{
      art.rock(x,z,.19,.19,art.floor(x,z)+.045,greenery[i%4],angle);
      if(i%3===0)art.tree(x,z,.65,greenery[i%4]);
    });
  }
  for(const [x,z] of [[878.56,445.85],[880.99,445.62],[881.57,447.35]] as Ring)art.uplight(x,z,3.05,7);
}

export const saroornagarBuilders={
  'saroornagar:lake':lake,
  'saroornagar:park':park,
  'saroornagar:temple':temple,
  'saroornagar:cinema':cinema,
  'saroornagar:victoria':victoria,
  'saroornagar:street-station':buildSaroornagarStreet,
  'saroornagar:street-sbh':buildSaroornagarStreet,
  'saroornagar:street-bund-east':buildSaroornagarStreet,
  'saroornagar:street-bund-west':buildSaroornagarStreet,
  'saroornagar:street-park-edge':buildSaroornagarStreet,
} satisfies Partial<Record<CitySite['key'],(art:SiteArt,survey:unknown,site:CitySite)=>Generator<void>>>;
