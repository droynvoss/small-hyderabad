import neredmet from './neredmet-survey.json';
import {yard} from './heritage-district-kit';
import {edgeFacing,walls,word} from './hitec-facade';
import {oval,type Ring,type SiteArt} from './site-model-kit';
import {bundBank,playBank} from './safilguda-shore';

function* paintPromenade(art:SiteArt,paths:Ring[]) {
  for(const path of paths){
    art.path(path,.425,.094,'#a69b80');
    art.path(path,.354,.101,'#b9aa93');
    art.path(path,.114,.105,'#c6b7a4');
    for(let i=2;i<path.length-2;i+=3){
      const [x,z]=path[i],[a,b]=path[i+1],length=Math.hypot(a-x,b-z);
      const nx=(b-z)/length,nz=(x-a)/length;
      const u=i%2===0?.164:.171;
      art.path([[x-nx*u,z-nz*u],[x+nx*u,z+nz*u]],.012,.109,'#a4947c');
    }
    yield;
  }
}

const {path,temple}=neredmet.park;
export const bundWalk:Ring=[...path[0] as Ring,[768.68,-648.94],...path[1] as Ring];
export const playWalk:Ring=[[750.69,-627.2],[750.29,-627.54],[749.51,-628.13],[748.37,-628.98],
  [748.24,-629.25],[748.49,-629.94],[748.98,-630.82],[749.41,-631.44],[750.31,-631.56],[751.53,-630.72],[752.63,-629.82]];
const iron='#426868',sand='#d3bc95',terracotta='#b85b43',cream='#ebdcb5',blue='#428bb0';
function* railing(art:SiteArt,line:Ring,stone:boolean){
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i];
    const angle=-Math.atan2(b-z,a-x),n=Math.ceil(Math.hypot(x-a,z-b)/.43);
    for(let j=0;j<n;j++){
      const u=x+(a-x)*j/n,v=z+(b-z)*j/n,e=x+(a-x)*(j+1)/n,f=z+(b-z)*(j+1)/n;
      const y=art.floor(u,v),g=art.floor(e,f);
      if(stone){
        art.box((u+e)/2,(v+f)/2,Math.hypot(e-u,f-v)+.012,.105,.159,(y+g)/2-.026,j%2?'#9c9682':'#a6a18e',angle);
        art.beam([u,y+.14,v],[e,g+.14,f],.036,'#d9cbb0',.036);
      }
      art.box(u,v,.029,.029,.179,y+(stone?.134:.078),iron,angle);
      for(const h of [.104,.171]){
        const k=h+(stone?.134:.078);
        art.beam([u,y+k,v],[e,g+k,f],.017,iron);
      }
    }
    if(i%5===0)yield;
  }
}

function* shrine(art:SiteArt){
  const [x,z]=temple.at;
  const q=yard(art,x-.11,z-.09,-.918);
  const floor=Math.max(...q.rectangle(0,0,2.43,.87).map(p=>art.floor(...p)))+.14;
  q.box(0,0,2.48,.89,.21,floor-.21,'#ab8e73');
  q.box(0,0,2.5,.91,.027,floor,cream);
  for(let i=0;i<3;i++)q.box(.13,.48+i*.045,.91,.055,.044,floor-.03*i,sand);
  q.box(0,-.15,2.38,.55,.32,floor+.026,'#db9671');
  for(let i=0;i<7;i++){
    const u=(i-3)*.34;
    q.box(u,.129,.19,.018,.229,floor+.03,'#613c36');
    q.box(u,.144,.148,.012,.205,floor+.03,i===3?'#774134':'#a86c51');
    q.box(u,.153,.032,.014,.08,floor+.115,'#f4bc56','lamp');
    const glow=['#80d995','#ef7b65','#86b3ef'][i%3];
    q.box(u,.315,.29,.048,.022,floor+.325,glow,'accent-lamp');
    q.box(u,-.435,.16,.028,.20,floor+.08,'#f3c489');
  }
  for(let i=0;i<=7;i++){
    const u=(i-3.5)*.34;
    for(const v of [-.41,.359]){
      q.box(u,v,.089,.08,.066,floor+.026,terracotta);
      art.cylinder(...q.at(u,v),.032,.19,floor+.09,cream,8,.026);
      q.box(u,v,.096,.085,.034,floor+.28,'#468b85');
      q.box(u,v,.132,.09,.045,floor+.308,'#d2934b');
    }
  }
  yield;
  for(const [i,c] of [terracotta,cream,'#3a8d93','#e9b95f'].entries())
    q.box(0,0,2.58-i*.042,.94-i*.021,.032,floor+.35+i*.031,c);
  const sign=q.rectangle(.13,.455,1.39,.056);
  art.prism(sign,floor+.377,.127,'#943933');
  word(edgeFacing(walls(art,sign),.79,.61),'KATTA MAISAMMA',.5,floor+.44,.015,cream,false,.003,'lamp');
  for(const u of [-.81,.15,.92]){
    const big=u===.15;
    const count=big?5:3;
    for(let i=0;i<count;i++){
      const w=(count-i)*.09+.105,y=floor+.47+i*.095;
      q.box(u,0,w,w*.83,.08,y,i%2?'#cf7770':'#e9b976');
      q.box(u,0,w+.04,w*.83+.04,.024,y+.073,i%2?'#378686':'#a44838');
      for(const v of [-1,1])for(const t of [-.33,0,.33])
        q.box(u+w*t,v*w*.42,.046,.024,.058,y+.009,t===0?'#408388':cream);
    }
    const y=floor+.47+count*.095;
    art.cylinder(...q.at(u,0),.126,.114,y,'#c87941',8,.053);
    art.cylinder(...q.at(u,0),.046,.105,y+.111,'#e3af44',8,.009,'gold');
    yield;
  }
  // The roadside forecourt stops at the public pavement. Flank the
  // stepped entry with deepam stands, brass finials and flowering pots.
  art.grade(q.rectangle(.02,.568,2.45,.35),.044,'#ccb598');
  for(const side of [-1,1]){
    const u=.13+side*.567;
    const [a,b]=q.at(u,.55),base=q.grade(u,.55)+.045;
    art.cylinder(a,b,.053,.08,base,'#b47e39',8,.039);
    art.cylinder(a,b,.022,.209,base+.075,'#deb563',8,.011,'gold');
    art.cylinder(a,b,.024,.036,base+.278,'#d7a344',8,.063);
    art.cylinder(a,b,.023,.041,base+.314,'#ffb950',8,.002,'lamp');
    for(const dx of [.879,1.106]){
      const [a,b]=q.at(side*dx,.581),h=art.floor(a,b)+.045;
      art.cylinder(a,b,.052,.087,h,terracotta,8,.077);
      art.rock(a,b,.09,.096,h+.15,'#588242',dx);
      art.rock(a,b,.045,.03,h+.235,'#e39d4b',dx);
    }
  }
  const mast=q.at(-1.09,.19);
  art.cylinder(...mast,.013,.83,floor+.42,'#d1ad63',7);
  art.flag([mast[0],floor+1.22,mast[1]],.31,.147,-.86,'pennant','#e07834');
  art.glow(...q.at(.13,.49),floor+.405,1.42,2.04);
}

function* playground(art:SiteArt){
  art.grade([...playBank.slice(2).reverse(),...bundBank.slice(1,5),[750.68,-627.12],[749.96,-627.08]],.064,'#819c5b');
  art.grade([[747.26,-629.37],[749.96,-627.08],[750.68,-627.12],[751.46,-628.24],[748.41,-630.03]],.073,sand);
  art.path(playWalk,.292,.083,'#e0cda7');
  art.path(playWalk,.214,.086,'#b7866c');
  yield* railing(art,playBank.slice(2),true);
  yield* railing(art,[[747.26,-629.37],[749.96,-627.08],[750.31,-627.12]],false);
  // Climbing fort, ladder, slide and double swings inside the southern loop.
  const q=yard(art,749.72,-630.38,.49),base=q.grade(0,0)+.102;
  art.grade(q.rectangle(.098,.026,1.55,.802),.084,'#d8ad75');
  for(const v of [-.13,.13]){
    for(const u of [-.36,-.08])q.box(u,v,.029,.027,.44,base,blue);
    art.beam(q.point(-.08,v,base+.253),q.point(.55,v,base+.062),.032,terracotta);
    art.beam(q.point(-.49,v,base),q.point(-.36,v,base+.21),.019,iron);
  }
  q.box(-.22,0,.32,.31,.031,base+.177,'#e2b64e');
  art.cylinder(...q.at(-.22,0),.289,.18,base+.426,terracotta,8,.026);
  art.surface([q.point(-.08,-.123,base+.204),q.point(-.08,.123,base+.204),
    q.point(.55,.123,base+.019),q.point(.55,-.123,base+.019)],'#5caac0');
  for(let i=0;i<5;i++)q.box(-.49+i*.029,0,.026,.238,.017,base+i*.043,'#f4dc83');
  const s=yard(art,750.63,-629.67,-.83);
  const y=s.grade(0,0)+.074;
  for(const u of [-.31,.31])for(const v of [-.161,.161])
    art.beam(s.point(u,v,y),s.point(u,0,y+.36),.022,blue);
  s.box(0,0,.69,.028,.023,y+.345,terracotta);
  for(const u of [-.145,.145]){
    for(const side of [-1,1])s.box(u+side*.081,0,.009,.009,.279,y+.077,iron);
    s.box(u,0,.178,.074,.018,y+.068,'#edc14e');
  }
  yield;
  // Separate exercise bars and a roundabout on the wider middle landing.
  const deck=yard(art,768.82,-647.67,-.89),g=deck.grade(0,0)+.098;
  art.grade(deck.rectangle(-.16,0,1.77,.84),.086,'#c5a982');
  yield* railing(art,[deck.at(-1.04,-.28),deck.at(-1.04,.414),deck.at(.72,.414),deck.at(.72,-.28)],false);
  for(let i=0;i<4;i++)deck.box(-.94+i*.18,0,.024,.026,.334,g,blue);
  deck.box(-.67,0,.585,.029,.03,g+.318,'#e8b44b');
  const [a,b]=deck.at(.27,0);
  art.cylinder(a,b,.303,.067,g,'#408f94',16);
  art.cylinder(a,b,.048,.206,g,'#a24a41',8);
  for(let i=0;i<4;i++){
    const t=i*Math.PI/2,c=Math.cos(t),d=Math.sin(t);
    art.cylinder(a+.216*c,b+.216*d,.015,.105,g+.064,'#e5b746',6);
    art.beam([a,g+.165,b],[a+.216*c,g+.165,b+.216*d],.018,cream);
  }
  for(const [u,v] of [[748.13,-629.97],[749.67,-631.8],[751.07,-631.39],[748.61,-628.51],[768.06,-646.67]]){
    art.tree(u,v,.71,'#65854d');
  }
}

export function* lakePark(art:SiteArt){
  // Fill from the common wall to the walkway, including the former gap at the kiosk.
  art.grade([...bundBank,...bundWalk.slice(14).reverse()],.067,'#899c64');
  art.path(bundWalk,.95,.071,'#95a76d');
  // Shade the landward verge in small groups, leaving the temple frontage,
  // secondary play space, roadside footpath and narrow northern tip clear.
  for(const i of [13,16,26,35,43,46,51,58,84,89,97,100,104,108,133,138,142]){
    const [x,z]=bundWalk[i],[a,b]=bundWalk[i+1],d=.74/Math.hypot(x-a,z-b);
    const u=x+(z-b)*d,v=z+(a-x)*d;
    art.grade(oval(u,v,.41,.34,9),.041,'#819760');
    art.tree(u,v,.77+(i%5)*.067,i%2?'#557f4d':'#648743');
  }
  yield* playground(art);
  yield* paintPromenade(art,[bundWalk]);
  art.lakeWalk(bundWalk,.105);
  art.lakeWalk(playWalk.slice(1,-1),.086);
  yield* railing(art,bundBank,true);
  yield* shrine(art);
  for(let i=8;i<bundWalk.length-1;i+=17){
    if(i>=72&&i<=82)continue;
    const [a,b]=bundWalk[i],[u,v]=bundWalk[i+1],length=Math.hypot(u-a,v-b);
    const x=a+(b-v)*.31/length,z=b+(u-a)*.31/length,y=art.floor(x,z)+.07;
    art.cylinder(x,z,.022,.47,y,iron,7,.012);
    art.box(x,z,.089,.064,.039,y+.461,cream,0,'lamp');
    art.box(x,z,.097,.077,.018,y+.5,iron);
    art.glow(x,z,y+.46,1.7,2.36);
  }
  // Border trees and coping enclose Nadimi Bird Island, including the northern tip.
  const island=neredmet.park.island as Ring;
  art.path(island,.173,.068,'#888467');
  for(let i=1;i<island.length;i++){
    const [a,b]=island[i];
    art.rock(a,b,.16,.097,art.floor(a,b)+.053,'#948b76',i);
  }
}
