import { hospitalBadge } from './hospital-signs';
import { flutedColumn, yard } from './heritage-district-kit';
import { equipment, poleLight, roofEdge, walls } from './hitec-facade';
import { type Point3, type Ring, type SiteArt } from './site-model-kit';
import { block, curtain, lettering, nightEntry, porchStrip, roof } from './streetscape-model-kit';
import { pointInPolygon } from './geo.mjs';
import { along, bench, cream, greens, litWalk, railings, visitors, walk } from './southeast-art';
import survey from './southeast-survey.json';

function* awareHospital(art:SiteArt){
  const q=yard(art,798.42,657.12,1.69),y=q.grade(0,0),color='#d5ceba',paint='#e3d9c1';
  const front=(u:number)=>.30+.155*u*u;
  const pf=Array.from({length:19},(_,i)=>-2.24+i*4.48/18);
  const ring:Ring=[...pf.map(u=>q.at(u,front(u))),q.at(2.25,-.98),q.at(-2.25,-.98)];
  const h=2.52,base=Math.min(y,...ring.map(p=>art.floor(...p)))-.075;
  art.prism(ring,base,y+h-base,color,'#aeafa4');
  roofEdge(art,ring,y+h+.052,'#ddd3bb',.076);
  const facade=(u:number,v:number,depth=.014)=>q.point(u,front(u)+depth,v);
  for(const [n,u] of pf.entries()){
    const b=pf[n+1];
    if(b===undefined)break;
    for(const level of [.235,.637,1.019,1.401,1.784,2.17,2.405]){
      art.surface([facade(u,y+level,.053),facade(b,y+level,.053),facade(b,y+level+.041,.055),
        facade(u,y+level+.041,.055)],paint);
    }
    if(Math.abs(u+.12)>.22)for(let i=0;i<5;i++){
      const low=y+.355+i*.397,high=low+.178,a=u+.046,c=b-.041;
      art.surface([facade(a-.020,low-.022,.018),facade(c+.021,low-.022,.018),
        facade(c+.022,high+.023,.018),facade(a-.022,high+.023,.018)],'#b9b8a9');
      art.surface([facade(a,low,.023),facade(c,low,.023),facade(c,high,.023),facade(a,high,.023)],
        ['#6a8c96','#698491','#81979c','#536e7b'][(n*3+i)%4],'glass');
      if((n+i*3)%11<3)art.surface([facade(c-.004,low+.021,.031),facade(a+.007,low+.021,.031),
        facade(a+.007,high-.017,.031),facade(c-.004,high-.017,.031)],'#d5b380','window-light');
      art.beam(facade((a+c)/2,low,.036),facade((a+c)/2,high,.036),.011,'#d0ccba');
    }
    if(n%6===0)yield;
  }
  for(const u of [-2.06,-1.42,-.70,.70,1.42,2.06]){
    const [x,z]=q.at(u,front(u)+.027);
    flutedColumn(art,x,z,y+.134,2.27,.094,'#d0c8b5',paint);
    for(let i=0;i<4;i++){
      const a=q.turn+i*.223+.7;
      art.beam([x+.076*Math.sin(a),y+.31,z-.076*Math.cos(a)],
        [x+.068*Math.sin(a),y+2.13,z-.068*Math.cos(a)],.013,'#ebe0c8');
    }
    art.cylinder(x,z,.086,.16,y+2.443,paint,8);
    art.dome(x,z,.105,.137,y+2.586,'#d7d0bb',false);
  }
  q.box(0,.26,1.22,.95,.356,y+h-.022,'#d8ccb3');
  art.dome(...q.at(0,.37),.544,.320,y+h+.331,'#bca66c',false);
  art.profile(...q.at(0,.37),y+h+.623,[[.055,0],[.050,.052],[.035,.089],[.007,.16]],'#ba9b57',10);
  const board=walls(art,q.rectangle(0,.746,1.11,.063))[2];
  hospitalBadge(board,'GLENEAGLES',.5,y+2.485,1.08,.151,.021);
  board.panel(.035,.965,y+2.32,y+2.41,'#1c687a','solid',.019);
  lettering(board,'AWARE',y+2.365,'#faf9ea',.014,.5,.03);

  const entry=walls(art,q.rectangle(0,.41,1.25,.09))[2];
  entry.panel(.03,.97,y+.138,y+.501,'#516970','glass',.03);
  for(const t of [.18,.35,.57,.74,.91])
    entry.ledge(t-.013,t+.012,y+.11,y+.47,.047,'#c1beb0');
  const landing=q.rectangle(0,1.02,2.06,1.24);
  art.grade(landing,.121,'#b6b2a4');
  q.box(0,1.01,2.03,1.08,.073,y+.593,'#e2d8bf');
  q.box(0,1.48,2.01,.061,.053,y+.559,'#9e937d');
  for(const u of [-.88,.88]){
    flutedColumn(art,...q.at(u,1.42),y+.113,.49,.052,paint);
    q.box(u,1.47,.12,.074,.032,y+.549,'#ebcea0','lamp');
    art.glow(...q.at(u,1.28),y+.53,2.38,4.5);
  }
  const courtPath:Ring=[[792.41,656.97],[793.38,656.94],[794.38,656.48],[795.47,655.75],[796.95,655.66],[797.40,656.08]];
  walk(art,courtPath,.51,'#a69f8d');
  walk(art,[[794.69,657.19],[795.32,657.64],[796.12,657.9],[797.17,657.64]],.58,'#b4ada0');
  const shrine=yard(art,796.18,657.16,1.68),sy=shrine.grade(0,0)+.12;
  shrine.box(0,0,.55,.46,.105,sy,'#a3947e');
  for(const u of [-.218,.218])for(const v of [-.17,.17])
    shrine.box(u,v,.05,.054,.38,sy+.086,'#8f7164');
  shrine.box(0,0,.57,.45,.08,sy+.45,'#ae9c76');
  art.dome(...shrine.at(0,0),.185,.225,sy+.514,'#879381');
  art.cylinder(...shrine.at(0,0),.026,.081,sy+.719,'#bfa373',8,.009);
  art.ellipsoid(...shrine.at(0,0),sy+.229,.081,.096,.059,'#b48763');
  art.glow(...shrine.at(0,0),sy+.39,1.65,3.5);
  yield;

  for(const [i,part] of survey.hospital.parts.entries()){
    const annex=block(art,{p:part.p as Ring,h:i===0?.77:.45},'#b7b5a8','#a5a699',[-.19,1]);
    roof(art,annex,'#c6bda7',false);
    yield* curtain(annex,i===0?2:1,{band:'punched',colors:['#6a8386','#778d88'],frame:'#b4b3a3'},.11,.10);
  }
  const ambulance=yard(art,796.85,655.76,-.17),ay=ambulance.grade(0,0)+.13;
  ambulance.box(0,0,.51,.205,.153,ay+.071,'#dfd4bf');
  ambulance.box(.253,0,.163,.203,.115,ay+.051,'#d4c8b1');
  ambulance.box(.27,0,.11,.194,.062,ay+.166,'#60787f','glass');
  for(const side of [-1,1]){
    ambulance.box(0,.105*side,.486,.016,.027,ay+.107,'#af736a');
    ambulance.box(-.11,.110*side,.040,.010,.071,ay+.127,'#a86261');
    ambulance.box(-.11,.111*side,.076,.010,.025,ay+.151,'#a86261');
    for(const u of [-.18,.223])ambulance.box(u,.079*side,.083,.060,.076,ay,'#414a49');
  }
  ambulance.box(.17,0,.066,.119,.024,ay+.222,'#a26566','accent-lamp');
  for(const [x,z] of [[793.65,655.37],[794.72,658.39],[796.48,655.60],[796.94,658.32]] as Ring){
    art.tree(x,z,.57,'#778859',true);
    poleLight(art,x+.29,z+.21,.43);
  }
}

function* sushma(art:SiteArt){
  const [hall,...extras]=survey.cinema.parts;
  const [right,corner,wall,back]=hall.p as Ring;
  const round:Ring=Array.from({length:7},(_,i)=>{
    const t=i/6,r=1-t;
    return [corner[0]+r*r*.41-t*t*.034,corner[1]+r*r*.033+t*t*.43];
  });
  const ring:Ring=[right,...round,wall,back];
  const plaster='#bc8d80',band='#a8746b',light='#c69e8f';
  const q=block(art,{p:ring,h:1.84},plaster,'#b6ae9c',[.13,-1]),y=q.grade;
  const front=q.front;
  roof(art,q,'#c6a28d',false);
  for(const face of q.faces){
    face.ledge(0,1,y+.574,y+.631,.06,band);
    face.ledge(0,1,y+1.058,y+1.116,.091,band);
    face.ledge(0,1,y+1.11,y+1.147,.069,light);
    if(face!==front&&face.length<.35){
      face.panel(.055,.945,y+.712,y+.974,'#616e6a','glass',.037);
      face.panel(.035,.958,y+1.438,y+1.626,'#6b7672','glass',.036);
      face.ledge(.005,.08,y+.709,y+.979,.052,'#aa8877');
      face.ledge(.005,.075,y+1.435,y+1.63,.048,'#a48476');
    }
  }
  for(let i=0;i<9;i++){
    const t=.055+i*.111;
    front.ledge(t-.022,t+.02,y+.651,y+1.049,.046,'#997568');
    front.panel(t-.018,t+.013,y+.718,y+1.015,'#725951','solid',.051);
  }

  const facePoint=(t:number,u:number,v:number,depth:number):Point3=>front.point(t+u/front.length,y+v,depth);
  for(const t of [.24,.78]){
    const center=1.482;
    const disc=(r:number,d:number)=>Array.from({length:8},(_,i)=>{
      const a=i*Math.PI*.25;
      return facePoint(t,Math.cos(a)*r,center+Math.sin(a)*r,d);
    });
    art.surface(disc(.129,.046),'#a87969');
    art.surface(disc(.104,.055),'#565e58','glass');
    for(let spokes=0;spokes<8;spokes++){
      const a=Math.PI*.25*spokes;
      art.beam(facePoint(t,0,center,.061),facePoint(t,Math.cos(a)*.101,center+Math.sin(a)*.101,.061),.011,'#a7a59a');
    }
  }
  const panel=.505,relief=1.482;
  front.ledge(.395,.615,y+1.19,y+1.767,.049,'#95756b');
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,b=a+Math.PI/12;
    art.beam(facePoint(panel,.183*Math.cos(a),relief+.183*Math.sin(a),.067),
      facePoint(panel,.183*Math.cos(b),relief+.183*Math.sin(b),.067),.025,'#ddcbb2');
    const tip=a+.086;
    art.surface([facePoint(panel,.179*Math.cos(a),relief+.179*Math.sin(a),.069),
      facePoint(panel,.222*Math.cos(tip),relief+.222*Math.sin(tip),.069),
      facePoint(panel,.180*Math.cos(a+.17),relief+.180*Math.sin(a+.17),.069)],'#d8c7b0');
  }
  const limbs=[[0,.055,-.098,.094],[0,.056,.110,.073],[0,.034,-.109,-.025],
    [0,.037,.09,.009],[0,.077,0,-.044],[0,-.044,.091,-.084],[.091,-.084,.142,-.057],
    [0,-.044,-.043,-.091],[-.043,-.091,-.050,-.142]];
  for(const [a,b,c,d] of limbs)art.beam(facePoint(panel,a,relief+b,.071),facePoint(panel,c,relief+d,.071),.020,'#e3d0b5');
  const [hx,hy,hz]=facePoint(panel,0,relief+.108,.082);
  art.ellipsoid(hx,hz,hy,.031,.039,.024,'#dec8a9');

  const signLow=y+1.887,signHigh=y+2.197;
  for(const t of [.08,.19,.30,.41,.52,.63]){
    front.ledge(t,t+.006,signLow,signHigh,.059,'#867c6d');
    front.ledge(t,t+.005,y+1.827,signLow+.052,.061,'#82766a');
  }
  front.ledge(.08,.636,signHigh-.011,signHigh,.058,'#867c6d');
  front.ledge(.08,.636,signLow,signLow+.013,.060,'#867c6d');
  lettering(front,'SUSHMA 70MM',y+2.026,'#c69783',.029,.357,.066);
  front.ledge(.11,.97,y+.398,y+.509,.338,'#b6a18c');
  front.ledge(.28,.88,y+.455,y+.567,.345,'#c9c7b3');
  lettering(front,'SUSHMA THEATRE',y+.500,'#ba786e',.023,.58,.356);
  front.panel(.115,.962,y+.412,y+.431,'#dfc69c','lamp',.357);
  front.panel(.126,.908,y+.087,y+.405,'#5c6c6d','glass',.051);
  for(let i=0;i<8;i++){
    const t=.130+i*.109;
    front.ledge(t,t+.015,y+.085,y+.403,.060,'#c1a38f');
    const [x,,z]=front.point(t+.012,0,.246);
    art.box(x,z,.055,.062,.024,y+.389,'#e8d0a7',0,'lamp');
    if(i%3===1)art.glow(x,z,y+.359,1.65,2.3);
  }
  porchStrip(art,front,.04,.96,0,.46,'#b0a38d',.117);
  for(let row=0;row<3;row++)
    front.ledge(.12-row*.024,.92+row*.014,y+.134-row*.026,y+.158-row*.026,.09+row*.085,'#a7a08e');
  for(const face of q.faces.filter(f=>f!==front&&f.length>1.3)){
    for(let i=1;i<face.length/.82;i++){
      const t=i*.82/face.length;
      face.ledge(t-.024/face.length,t+.024/face.length,y+.60,y+1.67,.027,'#c09a87');
    }
  }
  const rooff=yard(art,q.axis.x,q.axis.z,-q.axis.angle);
  rooff.box(.70,-.4,1.19,.69,.09,q.top+.020,'#adac9f');
  equipment(art,q.axis,.54,-.38,.71,.43,q.top+.115,.109);
  for(const part of extras){
    const small=block(art,{p:part.p as Ring,h:.38},'#bcaa92','#b4aba0',[0,-1]);
    small.front.panel(.14,.82,small.grade+.090,small.grade+.281,'#667671','glass',.017);
    roof(art,small,'#bdb299',false);
  }
  const forecourt:Ring=[[1150.43,765.37],[1153.01,765.73],[1154.65,765.97],[1154.40,767.81],
    [1151.11,767.43],[1150.20,766.93]];
  art.grade(forecourt,.102,'#aaa18d');
  for(const [x,z] of [[1151.36,766.04],[1154.58,766.78]] as Ring)poleLight(art,x,z,.47);
  visitors(art,[[1152.75,767.37],[1153.39,766.88],[1152.24,766.92],[1150.79,766.73]]);
  yield;
}

function campusGate(art:SiteArt) {
  const q=yard(art,770.64,903.14,.083),y=q.grade(0,0)+.054;
  const heights=[.88,.794,.702,.744,.847,.915,.921,.866,.773,.642];
  for(let i=1;i<heights.length;i++){
    const a=-1.52+(i-1)*.33,b=a+.33,h1=y+heights[i-1],h2=y+heights[i];
    art.surface([q.point(a,-.15,h1),q.point(b,-.15,h2),q.point(b,.20,h2),q.point(a,.20,h1)],'#718d99','metal');
    art.surface([q.point(a,-.15,h1-.094),q.point(b,-.15,h2-.094),q.point(b,-.15,h2),q.point(a,-.15,h1)],
      i===1||i===heights.length-1?'#c1a067':'#608099');
    art.beam(q.point(a,-.152,h1-.091),q.point(b,-.152,h2-.091),.023,'#a3a8a0');
  }
  for(const u of [-1.25,-.67,1.14]){
    const height=u===-.67?.623:.688;
    q.box(u,.055,.111,.125,height,y,cream);
    q.box(u,.055,.179,.170,.114,y,'#928b7a');
    q.box(u,.066,.132,.14,.037,y+height-.024,'#d6b785');
    art.lamp(...q.at(u,.19),y+height-.082);
  }
  const panel=walls(art,q.rectangle(.245,-.176,1.91,.035))[0];
  panel.ledge(0,1,y+.739,y+.868,.029,'#648399');
  lettering(panel,'TKR EDUCATIONAL SOCIETY',y+.810,'#eadfc4',.019,.5,.034);
}

function* tkr(art:SiteArt){
  const walkways:Ring[]=[
    [[770.65,901.98],[770.52,903.23],[770.08,904.37],[768.14,904.63],[764.55,904.89],
      [760.01,905.57],[756.26,906.63],[752.72,907.93],[752.4,908.64],[752.4,909.5]],
    [[752.4,909.5],[752.44,910.46],[751.6,911.44],[752.07,913.42],[754.96,915.06],[759.02,914.93],[763.03,914.47],[765.50,914.76]],
    [[762.14,904.81],[761.90,902.44],[760.79,902.57],[755.33,902.46],[751.09,902.65]],
    [[768.12,904.69],[769.32,906.90],[770.24,910.53]],
    [[752.72,907.93],[752.47,905.35],[751.6,903.48],[751.09,902.65],[750.4,901.57],[749.7,901.4],[744.15,901.55],[743.5,903.52],[740.15,903.62]],
    [[752.07,913.42],[752.42,916.98],[753.01,918.22],[753.11,919.28],[756.56,918.94],[757.98,918.43]],
    [[764.03,914.78],[764.89,915.28],[765.07,917.82],[765.38,919.20],[770.52,918.69]],
  ];
  for(const p of walkways){
    walk(art,p,.47,'#b4a589');
    litWalk(art,p,4.05,.36);
  }
  const field:Ring=[[753.11,907.03],[761.59,905.35],[763.31,913.82],[755.48,914.96]];
  art.grade(field,.064,'#88966d');
  const crease:Ring=[[757.57,908.41],[758.48,911.28]];
  art.path(crease,.332,.078,'#b39f79');
  for(const [x,z] of crease){
    art.path([[x-.168,z+.046],[x+.168,z-.046]],.018,.092,'#d9cba7');
    for(let i=-1;i<=1;i++)art.cylinder(x+i*.041,z,.008,.081,art.floor(x,z)+.078,'#cbb68d',5);
  }
  for(const dz of [0,1.27]){
    const a=yard(art,764.43,907.41+dz,.140);
    art.grade(a.rectangle(0,0,1.65,.94),.085,dz?'#a17d62':'#718d86');
    const border=a.rectangle(0,0,1.49,.79);
    art.path([...border,border[0]],.023,.098,'#d4c7a8');
    art.path([a.at(0,-.39),a.at(0,.39)],.018,.105,'#d4c7a8');
    for(const u of [-.70,.70]){
      const [x,z]=a.at(u,0);
      const y=art.floor(x,z);
      art.cylinder(x,z,.018,.247,y+.088,'#7e8378',8);
      a.box(u,0,.027,.109,.063,y+.271,'#e0cba5');
    }
  }

  const courtyards:Ring[]=[
    [[745.92,904.44],[748.61,904.17],[748.92,906.49],[746.34,906.74]],
    [[746.35,914.43],[748.79,914.20],[749.28,915.73],[746.68,916.14]],
  ];
  for(const [i,part] of survey.tkr.parts.entries()){
    const p=part.p as Ring,h=part.h;
    const wall=i===0?'#ba9e85':i%3===0?'#c5baa7':'#bdb2a0';
    const holes=i===0?courtyards:undefined;
    const b=block(art,{p,h,holes},wall,i===0?'#b48c70':'#b4ac96',[0,1]);
    if(holes){
      for(const court of holes)roofEdge(art,court,b.top+.033,'#c5ac90',.055);
      const inner={...b,faces:holes.flatMap(court=>walls(art,court))};
      for(const face of inner.faces){
        for(const low of [.22,.54,.86]){
          face.panel(.07,.93,b.grade+low,b.grade+low+.14,'#6e8179','glass',-.017);
          face.ledge(.04,.96,b.grade+low-.06,b.grade+low-.023,-.044,'#c0a685');
          for(let i=1;i<8;i++)face.ledge(i/8-.009,i/8+.009,b.grade+low,b.grade+low+.144,-.022,'#b99e87');
        }
      }
    }
    roof(art,b,'#c9b99f',false);
    yield* curtain(b,i===0?3:h>.95?3:1,{band:'punched',pitch:.35,colors:['#657975','#6d8580','#8a9690'],
      frame:i===0?'#c0ae94':'#b6b4a2'},.12,.12);
    if(i===0){
      const {front,grade,top}=b;
      const main=walls(art,yard(art,749.77,908.96,1.49).rectangle(0,0,1.41,.08))[0];
      lettering(main,'TKR COLLEGE',grade+.86,'#f0d8ad',.023,.5,.014);
      for(const [x,z] of [[747.53,903.62],[749.62,916.65],[750.15,908.99]] as Ring){
        if(!pointInPolygon(x,z,p))continue;
        art.box(x,z,.58,.50,.105,top,'#b9a689');
        art.box(x,z,.44,.37,.042,top+.105,'#9c9584');
      }
      nightEntry(art,front,'#bcb09a',.32,.59);
    }
    if(i===8||i===9){
      const panelRows=i===8
        ?[[766.19,912.40,2.02,.43],[768.64,912.38,2.21,.43],[771.50,912.39,1.88,.43],
          [768.84,913.35,6.53,.47],[768.89,914.01,6.53,.35]]
        :[[766.66,915.44,1.76,.32],[768.57,915.72,1.44,.39],[767.24,916.37,3.23,.37],
          [769.64,915.19,1.07,.26],[771.17,915.30,1.40,.31]];
      for(const [x,z,w,d] of panelRows){
        const array=yard(art,x,z,i===8?-.018:-.105);
        array.box(0,0,w,d,.034,b.top+.080,'#4d626b','glass');
        for(let n=-Math.floor(w/.16);n<=Math.floor(w/.16);n++)
          array.box(n*.080,0,.008,d,.009,b.top+.114,'#89979a');
        array.box(0,0,w,.014,.009,b.top+.113,'#a9ada5');
      }
    }
    if(i%4===0)yield;
  }
  for(const court of courtyards){
    const [x,z]=court[0];
    art.grade(court,.084,'#9c9c7d');
    walk(art,[[x+.24,z+.19],court[2]],.25,'#b2a78f');
    poleLight(art,x+.40,z+.51,.46);
    bench(art,x+.64,z+.24,-.10);
    art.tree(x+1.27,z+1.26,.66,'#74865d');
  }
  const courtyardCanopy=yard(art,748.18,914.91,-.048),canopyBase=courtyardCanopy.grade(0,0)+.085;
  courtyardCanopy.box(0,0,.53,1.08,.056,canopyBase+.258,'#a6a191','metal');
  for(const u of [-.219,.219])for(const v of [-.458,.458])
    courtyardCanopy.box(u,v,.037,.038,.259,canopyBase,'#8e8877');
  courtyardCanopy.box(0,0,.35,.34,.020,canopyBase+.246,'#d4b787','lamp');
  art.glow(748.18,914.91,canopyBase+.229,1.2,2.0);
  railings(art,[[753.12,907.37],[754.23,912.21],[755.39,914.61]],.18,'#7b7f6e');
  const frontage:Ring=[[753.04,919.42],[757.13,919.01],[760.05,918.67],[763.12,919.15]];
  walk(art,frontage,.33,'#aa9c86');
  litWalk(art,frontage,2.48,-.26);
  for(const [i,[x,z]] of frontage.entries()){
    const planter=yard(art,x,z-.39,-.08);
    planter.box(0,0,.55,.28,.074,planter.grade(0,0)+.092,'#9d927b');
    art.tree(x,z-.39,.49,greens[i%greens.length],i%2===0);
  }
  campusGate(art);
  for(const [i,p] of ([[[752.72,904.45],[756.34,904.01],[760.56,903.63],[765.32,903.71],[768.58,903.33]],
    [[754.90,915.45],[757.71,915.13],[760.94,914.81],[764.02,914.43]]] as Ring[]).entries()){
    along(p,1.27,([x,z],_,n)=>art.tree(x,z,.44+(n*7%5)*.071,greens[(n+i)%5],n%6===3));
  }
  visitors(art,[[769.49,904.61],[768.84,904.53],[760.22,905.53],[751.85,908.27],[750.60,911.28],[752.75,914.21]]);
}

export const southeastBuildings={
  'southeast:hospital':awareHospital,
  'southeast:cinema':sushma,
  'southeast:tkr':tkr,
};
