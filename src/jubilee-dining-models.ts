import { facadeMark, type Wall } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import type { DiningVenue, JubileeDiningKey } from './jubilee-dining-places';
import type { MapPoint } from './transit-data';
import type { Ring, SiteArt } from './site-model-kit';
import { block, glazedLevel, nightEntry, raisedPlanter, roof, type Exterior } from './streetscape-model-kit';

// Local building tile outlines, with the entrance edge and clear distance
// from each end of that edge to the forecourt boundary.
const diningPlans={
  air:{p:[[-582.09,-281.59],[-583.73,-280.03],[-581.14,-277.36],[-579.67,-279.2]],front:2,h:2.53,court:[0.27,1.18]},
  nova:{p:[[-613.37,-311.43],[-617.58,-313.84],[-619.34,-311.54],[-615.57,-308.71]],front:2,h:2.66,court:[0.415,0.43]},
  prost:{p:[[-661.54,-271.11],[-661.34,-271.35],[-660.35,-270.55],[-658.68,-272.61],[-659.98,-273.68],[-661.85,-271.36]],front:3,h:1.04,court:[1.18,1.28]},
  tabula:{p:[[-665.76,-402.16],[-666.31,-402.86],[-665.4,-403.58],[-665.96,-404.3],[-667.44,-403.14],[-665.17,-400.25],[-663.83,-401.31],[-664.98,-402.78]],front:5,h:.84,court:[.85,.89]},
  concu:{p:[[-694.78,-353.52],[-694.91,-353.9],[-697.46,-352.97],[-696.85,-351.31],[-694.35,-352.22],[-694.53,-352.71],[-696,-352.17],[-696.29,-352.97]],front:6,h:0.83,court:[1.58,1.62]},
  hole:{p:[[-682.96,-344.91],[-684.23,-346.36],[-685.18,-345.51],[-683.91,-344.07]],front:1,h:.77,court:[.91,.9]},
  vault:{p:[[-685.5,-369.44],[-687.84,-367.08],[-686.82,-366.08],[-684.48,-368.44]],front:1,h:1.74,court:[0.53,0.72]},
  zero40:{p:[[-688.18,-297.51],[-689.42,-298.49],[-690.09,-297.65],[-688.84,-296.67]],front:0,h:1.22,court:[0.445,0.41]},
  telangana:{p:[[-602.08,-315.5],[-602.56,-315.8],[-603.33,-314.58],[-602.85,-314.28]],front:1,h:0.75,court:[0.72,0.94]},
  telugu:{p:[[-646.97,-251.93],[-646.08,-252.97],[-646.89,-253.67],[-646.65,-253.95],[-647.18,-254.4],[-648.16,-253.24],[-647.87,-253],[-648.02,-252.83]],front:7,h:0.81,court:[0.422,0.44]},
  anaganaga:{p:[[-694.3,-301.93],[-695.62,-302.94],[-696.87,-301.31],[-695.55,-300.3]],front:0,h:1.02,court:[0.54,0.62]},
  insomnia:{p:[[-616.82,-293.87],[-617.79,-292.29],[-615.97,-291.18],[-615,-292.75]],front:0,h:2.14,court:[0.487,0.46]},
  ouzo:{p:[[-692.33,-378.6],[-695.27,-376.24],[-692.72,-373.07],[-689.78,-375.43]],front:1,h:2.42,court:[0.54,0.54]},
  kissa:{p:[[-610.11,-320.2],[-610.74,-318.98],[-609.3,-318.23],[-608.67,-319.45],[-609.24,-319.75],[-609.42,-319.4],[-609.8,-319.6],[-609.63,-319.95]],front:1,h:0.89,court:[1.07,1.13]},
  sobremesa:{p:[[-635.42,-349.61],[-635.85,-348.35],[-632.89,-347.33],[-632.45,-348.59]],front:2,h:1.15,court:[1.05,1.07]},
  subko:{p:[[-595.97,-313.82],[-597.1,-314.28],[-597.68,-312.88],[-596.54,-312.41]],front:2,h:0.84,court:[1.53,1.44]},
  tiger:{p:[[-577.5,-342.59],[-579.19,-342.5],[-579.13,-341.2],[-577.43,-341.29]],front:1,h:0.79,court:[0.332,0.327]},
} satisfies Record<DiningVenue,{p:Ring;front:number;h:number;court:[number,number]}>;

const cream='#f4ebd9',iron='#302d32',wood='#78492f',brick='#b15c3f';
const finishes:Record<DiningVenue,[string,string,string,string]> = {
  insomnia:['INSOMNIA','#8b8581','#211f32','#c690ff'],
  ouzo:['OUZO CLUB & KITCHEN','#e5e0d4','#283640','#79dce0'],
  kissa:['KISSA COFFEE HOUSE','#ebe0d0','#faecdd','#442616'],
  sobremesa:['SOBREMESA','#e3d6bf','#33473e','#ffda91'],
  subko:['SUBKO','#ae9784','#24392b',cream],
  tiger:['TIGER LILY BISTRO','#d9a5a4','#103737','#ffd7c6'],
  air:['AIR LIVE','#756e69','#22292c','#fd8e41'],
  nova:['NOVA CLUB','#deddd9','#272531','#f6ade4'],
  prost:['PROST BREW PUB','#874931','#392920','#ffd479'],
  tabula:['TABULA RASA','#514640','#181715','#edc58d'],
  concu:['CONÇU','#f2eee7','#fffdfa','#332e2a'],
  hole:['THE HOLE IN THE WALL CAFE','#cf8552','#30504c','#ffe6bb'],
  vault:['VAULT BREWERY','#6b5a4b','#362f2c','#ffca7e'],
  zero40:['ZERO40 BREWING','#5b5350',cream,iron],
  telangana:['TELANGANA SPICE KITCHEN','#c18b68',cream,'#832f22'],
  telugu:['TELUGU MEDIUM','#dfafa0','#b96c51',cream],
  anaganaga:['ANAGANAGA','#d6a775','#73362b','#ffe7b1'],
};
const badges:Partial<Record<DiningVenue,string>>={
  vault:'VAULT BREWERY',subko:'SUBKO',tiger:'TIGER LILY',kissa:'KISSA',
  tabula:'TABULA RASA',prost:'PROST',concu:'CONCU HEART',telangana:'TSK',zero40:'ZERO40',
};

function at(w:Wall,t:number,depth:number):MapPoint{
  const [x,,z]=w.point(t,0,depth);
  return [x,z];
}

function* entry(art:SiteArt,key:DiningVenue,w:Wall){
  const [left,right]=diningPlans[key].court;
  const [,plaster,trim]=finishes[key];
  const curb=(t:number,inset=0)=>at(w,t,left+(right-left)*t-inset);
  const angle=Math.atan2(w.nx,w.nz);
  art.grade([at(w,0,0),at(w,1,0),curb(1),curb(0)],.049,key==='telugu'?'#9e9589':'#c2b19a');
  // The Road 35 pavement sits beyond the former shed at the tile seam.
  const approach=key==='tabula'?at(w,.5,1.84):curb(.5,-.037);
  art.path([at(w,.5,.01),approach],Math.min(.46,w.length*.42),.067,'#918a80');
  const depth=Math.min(.34,(left+right)*.32);
  const door=nightEntry(art,w,trim,depth,.39);
  const wide=w.length>1.06;
  for(const t of [.124,.876]){
    const reach=left+(right-left)*t;
    if(key==='hole'&&t<.5)continue;
    if(wide&&reach>.4)raisedPlanter(art,...at(w,t,Math.min(.4,reach*.48)),angle,.28,reach>.58);
    else {
      const [x,z]=at(w,t,.164),y=art.floor(x,z)+.05;
      art.cylinder(x,z,.052,.117,y,wood,8,.077);
      art.rock(x,z,.085,.109,y+.12,'#69834e',t);
    }
  }
  yield* buildFrontage(art,[[curb(.015,.064),curb(.247,.064)],[curb(.753,.064),curb(.985,.064)]],
    {masonry:plaster,cap:cream,iron,base:.1,rail:.089,pitch:.55,picketSpacing:.055});
  return door;
}

function fascia(w:Wall,key:DiningVenue,y:number,depth:number){
  const [text,,paint,ink]=finishes[key],badge=badges[key];
  const h=key==='nova'||key==='air'?.293:.214;
  w.ledge(.025,.975,y-h/2,y+h/2,depth,paint);
  if(key==='kissa'){
    facadeMark(w,text,.5,y,.43,h*.96,depth+.007,ink,true,badge);
  }else if(badge){
    const share=Math.min(.27,h/w.length);
    const t=.5-(.88-share)*.5*w.textDirection;
    facadeMark(w,badge==='CONCU HEART'?'CONÇU':badge,t,y,h*.94,h*.94,depth+.007,ink,true,badge);
    facadeMark(w,text,.5+share*.5*w.textDirection,y,w.length*(.84-share),h*.65,depth+.007,ink,true,null);
  }else facadeMark(w,text,.5,y,w.length*.83,h*.68,depth+.007,ink,true,null);
}

// The performance decks sit inside the mall parapets. The stage and
// lighting truss occupy the back edge, leaving the front row open.
function stage(art:SiteArt,w:Wall,top:number,width:number,depth:number,accent:string,shift=0){
  const angle=Math.atan2(w.nx,w.nz);
  const box=(dx:number,d:number,b:number,l:number,h:number,y:number,paint:string,lit=false)=>
    art.box(...at(w,.5+(dx+shift)/w.length,-d),b,l,h,top+y,paint,angle,lit?'lamp':'solid');
  box(0,depth,width,.56,.092,0,wood);
  box(0,depth+.22,width,.06,.43,.09,iron);
  for(const s of [-1,1]){
    box(s*width*.46,depth-.21,.053,.052,.48,.07,iron);
    box(s*width*.39,depth-.19,.112,.12,.24,.09,'#272326');
  }
  box(0,depth-.21,width,.057,.055,.526,iron);
  for(let i=-3;i<=3;i++){
    box(i*width*.124,depth-.211,.052,.068,.045,.483,accent,true);
    box(i*width*.124,depth+.179,.038,.028,.16+Math.cos(i*2)*.092,.24,accent,true);
  }
  for(const s of [-1,1]){
    const t=.5+s*.248;
    art.cylinder(...at(w,t,-.49),.022,.125,top,wood,7);
    art.cylinder(...at(w,t,-.49),.115,.02,top+.124,cream,10);
    for(const side of [-1,1])box(s*w.length*.248-shift,.49+side*.152,.109,.1,.08,.01,wood);
  }
  art.glow(...at(w,.5+shift/w.length,-depth),top+.4,1.45,2.2);
}

function mall(art:SiteArt,k:'air'|'nova',house:Exterior,w:Wall){
  const [,paint,trim,accent]=finishes[k],{top,grade,faces}=house;
  const nova=k==='nova';
  for(const wall of faces){
    for(let i=0;i<5;i++){
      const low=grade+.056+i*.429;
      glazedLevel(wall,i,low,low+.408,{pitch:nova?.39:.31,frame:trim,band:nova?'curtain':'ribbon',
        colors:['#50717a','#6b8389','#405863','#587785']});
      wall.ledge(0,1,low+.395,low+.435,.042,paint);
    }
    wall.ledge(.007,.993,top-.405,top-.041,.052,trim);
    wall.panel(.01,.99,top-.062,top-.041,accent,'lamp',.057);
  }
  const side=faces[3];
  for(let i=0;i<=10;i++){
    const t=.051+.089*i;
    side.ledge(t-.01,t+.01,grade+.53,top-.408,nova?.083:.058,nova?cream:'#7b675a');
  }
  w.ledge(.16,.84,grade+.486,grade+.707,.124,trim);
  facadeMark(w,nova?'ALCAZAR MALL':'ODYSSEY MALL',.5,grade+.598,w.length*.59,.14,.131,cream,true,null);
  fascia(w,k,top-.228,.103);
  facadeMark(side,finishes[k][0],.5,top-.23,side.length*.64,.17,.064,accent,true,null);
  stage(art,w,top,nova?2.04:1.44,nova?1.87:2.19,accent);
}

// A row of copper brewing vessels under a slatted steel shade.
function brewery(art:SiteArt,k:'prost'|'vault'|'zero40',w:Wall,top:number){
  const angle=Math.atan2(w.nx,w.nz),d=k==='zero40'?.72:k==='prost'?1.93:2.45;
  for(const t of [.23,.5,.77]){
    const p=at(w,t,-d);
    art.cylinder(...p,.121,.298,top,'#b0774c',12);
    art.cylinder(...p,.122,.065,top+.298,'#d69f69',12,.054);
    art.cylinder(...p,.024,.048,top+.36,iron,8);
    for(const h of [.063,.237])art.cylinder(...p,.126,.018,top+h,'#d9b582',12);
  }
  if(k==='zero40')return;
  for(const t of [.102,.898])for(const z of [.17,1.05])
    art.box(...at(w,t,-z),.041,.04,.39,top,iron,angle);
  for(let i=0;i<10;i++)
    art.box(...at(w,.075+i*.094,-.61),.058,.99,.048,top+.382,wood,angle);
  for(const t of [.306,.695]){
    art.cylinder(...at(w,t,-.61),.025,.129,top,iron,8);
    art.cylinder(...at(w,t,-.61),.122,.022,top+.127,wood,12);
    for(const d of [.411,.809])art.box(...at(w,t,-d),.14,.11,.089,top,iron,angle);
  }
  art.beam(w.point(.055,top+.376,-.164),w.point(.945,top+.376,-.164),.042,iron);
}

// Barrel vaults and pink lime plaster after Sona Reddy Studio's Telugu Medium.
// https://www.indesignlive.com/projects/sony-reddy-studio-designs-telugu-medium
function vaults(art:SiteArt,w:Wall,top:number){
  for(const t of [.268,.708]){
    const rim=(i:number,z:number)=>w.point(t+.192*Math.cos(i*Math.PI/10),top+.023+.155*Math.sin(i*Math.PI/10),-z);
    for(let i=0;i<10;i++){
      const a=rim(i,.118),b=rim(i+1,.118);
      art.surface([a,b,rim(i+1,1.16),rim(i,1.16)],i%2?brick:'#c87556','solid');
      art.beam(a,b,.027,'#dc9d77');
    }
    for(const z of [.118,1.16])art.surface(Array.from({length:11},(_,i)=>rim(i,z)),brick,'solid');
  }
}


// The upper venues are on the same lot as the lower shops. Keep the
// tenant signs on the club floors and the host name above the entrance.
function* club(art:SiteArt,k:'insomnia'|'ouzo',house:Exterior,w:Wall){
  const {grade,top,faces}=house;
  const [,paint,trim,accent]=finishes[k],ouzo=k==='ouzo';
  const split=ouzo?top-.557:top-.865;
  const count=ouzo?4:3;
  for(const f of faces){
    const pitch=(split-grade)/count;
    for(let i=0;i<count;i++){
      const y=grade+i*pitch;
      glazedLevel(f,i,y,y+pitch,{band:ouzo?'curtain':'ribbon',pitch:.32,colors:['#46545a','#736b64','#595e63'],frame:trim});
      f.ledge(.006,.994,y+pitch-.048,y+pitch,.054,paint);
    }
    f.ledge(0,1,split,top-.029,.036,trim);
    f.panel(.006,.994,split+.016,split+.04,accent,'lamp',.044);
    f.panel(.006,.994,top-.072,top-.048,accent,'lamp',.044);
    for(let i=0;i<11;i++){
      const t=.04+.092*i;
      f.ledge(t-.013,t+.013,split+.06,top-.095,.063,ouzo?'#3e535c':'#373044');
      if(!ouzo)f.panel(t-.006,t+.006,split+.098,split+.225+.12*Math.cos(i*1.43),accent,'lamp',.069);
    }
  }
  fascia(w,k,top-.283,.096);
  if(ouzo){
    for(const f of [w,faces[0]]){
      f.ledge(.295,.705,grade+.52,grade+1.01,.078,'#fffdf9');
      facadeMark(f,'NEERUS',.5,grade+.765,.94,.425,.085,'#ce1261',true,'NEERUS');
      for(const t of [.035,.119,.881,.965])f.ledge(t-.016,t+.016,grade+.06,split,.103,paint);
    }
    fascia(faces[0],k,top-.283,.096);
  }else{
    w.ledge(.11,.89,grade+.504,grade+.661,.106,trim);
    facadeMark(w,'JAYA CHAMBERS',.5,grade+.582,w.length*.7,.098,.112,cream,true,null);
  }
  yield* entry(art,k,w);
}

function garden(art:SiteArt,k:'kissa'|'sobremesa'|'subko'|'tiger',house:Exterior,w:Wall){
  const angle=Math.atan2(w.nx,w.nz);
  const depth=k==='tiger'?.2:k==='subko'?1.08:.768;
  const trim=finishes[k][2];
  if(k==='tiger'){
    const rear=house.faces[3];
    for(let i=0;i<5;i++){
      const t=.071+i*.211;
      art.tree(...at(rear,t,.4+(i%2)*.32),.52+i*.062,'#658257');
      art.rock(...at(w,t,.092),.091,.106,house.top-.021,'#557346',24+i);
    }
    return;
  }
  for(const t of [.188,.812]){
    const pt=at(w,t,depth),y=art.floor(...pt)+.054;
    art.cylinder(...pt,.019,.117,y,iron,8);
    art.cylinder(...pt,.112,.02,y+.117,wood,12);
    for(const side of [-1,1]){
      const x=at(w,t+side*.129,depth);
      art.box(...x,.093,.114,.071,art.floor(...x)+.068,trim,angle);
    }
  }
  if(k==='sobremesa'){
    const y=house.grade+.57;
    const bulb=(i:number)=>w.point(.064+i*.109,y-.125*Math.sin(i*Math.PI/8),.934);
    for(const i of [0,8])art.beam(bulb(i),w.point(.064+i*.109,house.grade,.934),.022,wood);
    for(let i=1;i<=8;i++){
      const p=bulb(i);
      art.beam(bulb(i-1),p,.009,iron);
      art.cylinder(p[0],p[2],.017,.035,p[1]-.035,'#ffd67e',7,.013,'lamp');
    }
  }else if(k==='subko'){
    for(const t of [.09,.91])art.box(...at(w,t,.848),.034,.034,.514,house.grade,wood,angle);
    for(let i=0;i<10;i++)art.box(...at(w,.07+i*.095,.485),.048,.88,.035,house.grade+.505,wood,angle);
    art.beam(w.point(.04,house.grade+.49,.848),w.point(.96,house.grade+.49,.848),.042,wood);
  }else{
    for(const t of [.035,.965])w.ledge(t-.022,t+.022,house.grade+.062,house.top,.145,'#ded1c3');
    for(const t of [.08,.92])art.tree(...at(house.faces[0],t,.49),.756,'#658257');
  }
}

function* build(art:SiteArt,k:DiningVenue){
  const plan=diningPlans[k];
  const [,paint,trim,accent]=finishes[k];
  const house=block(art,plan,paint,'#918577',[0,1]);
  const {top,grade,faces}=house,w=faces[plan.front];
  const clubHost=k==='insomnia'||k==='ouzo';
  roof(art,house,trim,clubHost);
  if(clubHost){
    yield* club(art,k,house,w);
    return;
  }
  if(k==='nova'||k==='air'){
    mall(art,k,house,w);
    yield* entry(art,k,w);
    return;
  }
  const brew=k==='vault'||k==='prost'||k==='zero40';
  const singleStorey=['subko','tiger','kissa','concu','hole','tabula','telangana'].includes(k);
  const levels=singleStorey?1:k==='vault'?4:k==='zero40'?3:2;
  const pitch=(plan.h-.055)/levels;
  for(const f of faces){
    if(f.length<.35)continue;
    for(let i=0;i<levels;i++){
      const lo=grade+i*pitch;
      glazedLevel(f,i,lo,lo+pitch,{pitch:k==='hole'?.28:.37,frame:brew?iron:trim,
        band:brew||k==='concu'?'curtain':'punched',colors:['#435151','#536963','#475355','#6c7266']});
      f.ledge(0,1,lo+pitch-.033,lo+pitch,.032,paint);
    }
  }
  yield;
  const door=yield* entry(art,k,w);
  fascia(w,k,Math.max(top-.138,door+.594),.113);
  if(k==='subko'||k==='kissa'||k==='tiger'||k==='sobremesa'){
    garden(art,k,house,w);
  }else if(brew){
    brewery(art,k,w,top);
    for(const t of [.055,.156,.844,.945])w.ledge(t-.014,t+.014,grade+.03,top-.26,.063,iron);
    w.panel(.01,.99,top-.042,top-.024,'#ffa74a','lamp',.049);
    if(k==='vault')fascia(faces[2],k,top-.154,.093);
    if(k==='prost')facadeMark(faces[2],'PROST',.5,top-.256,.464,.464,.065,accent,true,'PROST');
  }else if(k==='tabula'){
    const longSide=faces[4];
    fascia(longSide,k,top-.145,.084);
    stage(art,longSide,top,1.25,1.19,'#ffb562',.81);
    for(let i=0;i<11;i++){
      const p=w.point(.05+.09*i,top+.265-.14*Math.sin(i*Math.PI/10),-.085);
      if(i)art.beam(w.point(.05+.09*(i-1),top+.265-.14*Math.sin((i-1)*Math.PI/10),-.085),p,.009,iron);
      else art.beam(w.point(.05,top,-.085),p,.026,wood);
      art.cylinder(p[0],p[2],.019,.034,p[1]-.034,'#ffce77',7,.015,'lamp');
    }
    art.beam(w.point(.95,top,-.085),w.point(.95,top+.265,-.085),.026,wood);
  }else if(k==='telugu'){
    vaults(art,w,top);
    for(const t of [.042,.166,.834,.958])w.ledge(t-.024,t+.024,grade,top-.265,.053,brick);
  }else if(k==='telangana'){
    const wing=block(art,{p:[[-601.54,-315.02],[-601.92,-315.27],[-602.62,-314.18],[-602.23,-313.93]],h:.6},paint,wood,[1,1]);
    roof(art,wing,cream,false);
    for(const f of wing.faces)glazedLevel(f,0,wing.grade,wing.top-.055,{band:'punched',frame:wood,colors:['#496362']});
    for(let i=0;i<9;i++)art.beam(w.point(.08+.105*i,top+.058,-.09),w.point(.08+.105*i,top+.058,-.5),.044,wood);
  }else if(k==='anaganaga'){
    for(let i=0;i<15;i++){
      const t=.04+.065*i;
      w.ledge(t-.012,t+.012,grade+.49,top-.257,.083,i%2?wood:trim);
    }
    for(const t of [.086,.914])art.cylinder(...at(w,t,.14),.03,.52,grade,wood,8);
    w.ledge(.02,.98,grade+.515,grade+.555,.215,wood);
  }else{
    const awning=k==='hole'?w:faces[5];
    for(let i=0;i<13;i++){
      const a=.018+.074*i,b=a+.074;
      art.surface([awning.point(a,grade+.475,.044),awning.point(b,grade+.475,.044),
        awning.point(b,grade+.389,.27),awning.point(a,grade+.389,.27)],i%2?cream:k==='hole'?trim:'#c3aa92','solid');
    }
    if(k==='hole'){
      // The small outbuilding at the north corner borders the access lane.
      const kiosk=block(art,{p:[[-684.27,-346.36],[-684.57,-346.79],[-684.76,-346.65],[-684.46,-346.22]],h:.29},trim,wood,[0,1]);
      roof(art,kiosk,trim,false);
      for(const f of kiosk.faces)f.panel(.11,.89,kiosk.grade+.093,kiosk.top-.038,'#a78051','glass');
      fascia(faces[0],k,top-.142,.076);
    }
    if(k==='concu'){
      for(const t of [.235,.745]){
        const p=at(w,t,1.06);
        art.cylinder(...p,.018,.115,art.floor(...p)+.058,wood,8);
        art.cylinder(...p,.097,.017,art.floor(...p)+.172,cream,12);
      }
      facadeMark(faces[7],'CONÇU',.5,top-.139,.67,.15,.045,iron,true,null);
    }
  }
}

export const jubileeDiningBuilders=Object.fromEntries((Object.keys(diningPlans) as DiningVenue[]).map(k=>
  [`jubilee-dining:${k}`,(art:SiteArt)=>build(art,k)])) as Record<JubileeDiningKey,(art:SiteArt)=>Generator<void>>;
