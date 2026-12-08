import { heritagePlans as plans } from './heritage-district-places';
import { edgeFacing, poleLight, roofEdge, walls } from './hitec-facade';
import { clock, cross, doorOn, gable, wideSteps, yard } from './heritage-district-kit';
import { frame, type Ring, type SiteArt } from './site-model-kit';

export function* buildSpanishMosque(art:SiteArt) {
  const maps=plans.spanish,s=yard(art,80.10,-431.66,-Math.PI/2+.067),y=s.grade(0,0);
  const white='#e5e1d2',mint='#aebfb0',trim='#d4d2bc';
  art.grade(s.rectangle(0,2.10,3.05,2.56),.043,'#b8b4a7');
  for(let i=-6;i<=6;i++)art.path([s.at(i*.225,1.0),s.at(i*.225,3.25)],.021,.048,'#a1a49a');
  for(let i=0;i<7;i++)art.path([s.at(-1.43,1.04+i*.315),s.at(1.43,1.04+i*.315)],.019,.048,'#a6a99e');
  art.prism(maps[0].p,y-.08,.98,white,'#ccc5b2');
  art.prism(maps[1].p,y-.09,.48,'#dcd9c9','#bebca9');
  const core=s.rectangle(.03,1.36,2.54,.23);
  art.prism(core,y-.03,.95,white,trim);
  const front=edgeFacing(walls(art,core),1,.09);
  for(const t of [.13,.32,.68,.87]){
    doorOn(art,front,t,y+.145,.265,.56,mint,'#586e61','pointed');
    const [x,,z]=front.point(t,y,.072);
    art.beam([x,y+.20,z],[x,y+.558,z],.016,'#84988a');
    for(let row=0;row<6;row++){
      const z0=front.point(t,y,.08)[2],d=.052;
      art.beam([x,y+.22+row*.040,z0-d],[x,y+.22+row*.04,z0+d],.011,'#b1bcaa');
    }
  }
  front.ledge(0,1,y+.025,y+.14,.043,'#879b89');
  front.ledge(0,1,y+.845,y+.927,.067,'#d2cfb5');
  for(let i=0;i<21;i++){
    const t=(i+.5)/21;
    front.ledge(t-.011,t+.011,y+.91,y+.985,.059,'#dbd7c0');
  }
  const portal=s.rectangle(0,1.53,.625,.39);
  art.prism(portal,y-.02,1.05,'#e8e3d2','#c3c8b1');
  const door=edgeFacing(walls(art,portal),1,0);
  doorOn(art,door,.5,y+.12,.40,.75,'#d4d5bf','#596960','scallop');
  wideSteps(art,s,0,1.97,.58,.13,.285,y-.01,'#a4ad9b',4);
  gable(art,s,0,-.27,2.28,1.92,y+.90,.26,'#c6c4ac','#c1bda5',.28);
  const turret=(u:number,v:number,r:number,h:number,base:number)=>{
    const [x,z]=s.at(u,v);
    art.cylinder(x,z,r,.17,base,white,8,r*.9);
    art.cylinder(x,z,r*1.15,.063,base+.15,trim,8);
    art.cylinder(x,z,r*.91,h*.38,base+.202,white,8,r*.76);
    art.cylinder(x,z,r*1.09,.05,base+.17+h*.38,'#d2d2bc',8);
    art.profile(x,z,base+.21+h*.38,[[r*.98,0],[r*.75,h*.14],[r*.49,h*.27],[r*.30,h*.42],[r*.12,h*.57],[0,h*.63]],mint,8);
    art.cylinder(x,z,r*.11,.105,base+.21+h*.98,'#ae9661',8,r*.043);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      const dd=r*.89;
      art.arch(x+Math.sin(a)*dd,z+Math.cos(a)*dd,base+.267,r*.31,h*.22,a,'#7f8e7e',true);
    }
  };
  for(const u of [-1.16,1.16])for(const v of [-1.13,1.36])turret(u,v,.145,.685,y+.92);
  turret(0,1.43,.229,.775,y+.988);
  turret(0,-.86,.156,.546,y+1.02);
  for(const u of [-.75,-.49,.49,.75]){
    const [x,z]=s.at(u,1.37);
    art.cylinder(x,z,.043,.13,y+.95,white,8,.032);
    art.cylinder(x,z,.043,.19,y+1.08,mint,8,.004);
  }
  for(const u of [-.86,-.21,.68])art.uplight(...s.at(u,1.91),3.7,12);
  for(const [u,v] of [[-1.49,2.71],[1.39,2.74]]){
    art.tree(...s.at(u,v),.83,'#798963',true);
    poleLight(art,...s.at(u*.91,v+.21),.4);
  }
  yield;
}

function nave(art:SiteArt,outline:Ring,center:[number,number],length:number,width:number,turn:number,pink:string,roof:string) {
  const s=yard(art,...center,turn),y=s.grade(0,0);
  art.prism(outline,y-.081,.93,pink,'#d6baab');
  gable(art, s, 0,-.12,length,width,y+.855,.405,roof,'#835f55',.15);
  for(const face of walls(art,outline)){
    if(face.length<.43)continue;
    const n=Math.max(1,Math.round(face.length/.50));
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,w=Math.min(.240,face.length/n*.60);
      doorOn(art,face,t,y+.246,w,.503,'#e4cfc0',i%3===0?'#7b8892':'#676e6c','pointed',i%6===3);
      face.ledge(t-.051/n,t+.071/n,y+.024,y+.75,.069,pink);
    }
    face.ledge(0,1,y+.810,y+.876,.054,'#dfc5b9');
  }
  return y;
}

export function* buildStMary(art:SiteArt) {
  const plan=plans.mary[0].p, s=yard(art,395.59,-414.92,-.029);
  const y=nave(art,plan,[395.57,-415.05],5.20,1.51,Math.PI/2-.021,'#c99e98','#976e60');
  const tower=s.rectangle(-.01,2.63,.83,.70);
  art.prism(tower,y-.07,1.97,'#d4aaa4','#d7b4a8');
  for(const face of walls(art,tower)){
    for(const level of [.47,1.12,1.74])face.ledge(0,1,y+level,y+level+.043,.058,'#e0c5b8');
    for(const t of [.37,.63]){
      doorOn(art,face,t,y+1.30,.163,.337,'#e3c6bb','#655f60','pointed');
      for(let n=0;n<5;n++){
        face.panel(t-.07,t+.07,y+1.358+n*.038,y+1.373+n*.038,'#a58981','solid',.083);
      }
    }
  }
  const front=edgeFacing(walls(art,tower),0,1);
  doorOn(art,front,.5,y+.057,.53,.71,'#e5cfc5','#695758','pointed',true);
  doorOn(art,front,.5,y+.865,.35,.31,'#e5cfbe','#a08074','pointed');
  s.box(0,2.63,.94,.8,.091,y+1.91,'#e5c4b6');
  for(const v of [2.29,2.98])for(let i=-2;i<=2;i++){
    s.box(i*.165,v,.092,.085,.102,y+2.002,'#d9b7aa');
  }
  for(const u of [-.37,.37])for(const v of [2.31,2.95]){
    const [x,z]=s.at(u,v);
    art.cylinder(x,z,.085,.20,y+1.99,'#debbae',8,.058);
    art.cylinder(x,z,.063,.17,y+2.18,'#e2c2b3',8,.008);
  }
  cross(art,s,0,2.97,y+2.071,.283,'#c9b49f');
  for(const u of [-.55,.56]){
    const [a,b]=s.at(u,2.60);
    art.cylinder(a,b,.115,1.10,y+.05,'#c49b94',8,.097);
    art.cylinder(a,b,.092,.28,y+1.13,'#d4b1a7',8,.015);
    art.cylinder(a,b,.020,.09,y+1.40,'#e1c7b2',8,.008);
  }
  wideSteps(art,s,0,3.49,1.37,.155,.46,y-.073,'#b5a294',7);
  const walkway=s.rectangle(-.04,3.79,2.37,1.77);
  art.grade(walkway,.045,'#b6ada1');
  const [mx,mz]=s.at(.90,3.44), ground=art.floor(mx,mz);
  art.box(mx,mz,.34,.27,.147,ground,'#a89a8b');
  art.ellipsoid(mx,mz,ground+.253,.109,.145,.067,'#e0d8c9');
  art.ellipsoid(mx-.060,mz+.017,ground+.219,.105,.045,.051,'#d4cabc');
  art.ellipsoid(mx,mz+.006,ground+.379,.045,.051,.040,'#eddfcb');
  for(const u of [-.73,.31,.83])art.uplight(...s.at(u,3.21),3.05,10.5);
  for(const u of [-1.12,1.14]){
    const [a,b]=s.at(u,4.23);
    art.tree(a,b,.85,'#7b865e',true);
    poleLight(art,...s.at(u*.90,3.69),.42);
  }
  for(let i=0;i<6;i++){
    const v=3.11+i*.232;
    art.path([s.at(-1.09,v),s.at(1.09,v)],.017,.056,'#a99e90');
  }
  yield;
}

export function* buildStJoseph(art:SiteArt) {
  const plan=plans.joseph[0].p, s=yard(art,131.72,102.79,-.02);
  const pink='#cd9f9a',high='#e7bdb0';
  const y=nave(art,plan,[131.70,102.84],3.24,1.02,Math.PI/2-.018,pink,'#a27768');
  const frontCore=s.rectangle(0,1.52,1.48,.66);
  art.prism(frontCore,y-.06,1.18,pink,'#d0b1a3');
  const front=edgeFacing(walls(art,frontCore),0,1);
  doorOn(art,front,.5,y+.08,.515,.66,'#e5c6b4','#6b625d','round');
  doorOn(art,front,.5,y+.754,.26,.31,'#e4c1b5','#987f76','round');
  front.ledge(.035,.965,y+1.04,y+1.112,.074,high);
  const p=(u:number,v:number,h:number)=>s.point(u,v,y+h);
  art.surface([p(-.74,1.86,1.118),p(.74,1.86,1.118),p(0,1.86,1.491)],high);
  art.beam(p(-.77,1.883,1.117),p(0,1.883,1.52),.044,'#e6c3b4');
  art.beam(p(0,1.883,1.52),p(.77,1.883,1.117),.044,'#e6c3b4');
  cross(art,s,0,1.83,y+1.50,.193,'#75909e');

  for(const u of [-.66,.66]){
    const f=s.rectangle(u,1.56,.405,.49);
    art.prism(f,y-.054,1.67,'#cb9f99','#cfa597');
    const faces=walls(art,f);
    for(const face of faces){
      face.ledge(0,1,y+1.159,y+1.216,.035,'#e5c2b5');
      face.ledge(0,1,y+1.594,y+1.679,.045,'#e6c3b5');
      doorOn(art,face,.5,y+1.302,.245,.303,'#dfb9ae','#6c655c','round');
    }
    if(u<0)clock(art,edgeFacing(faces,0,1),.5,y+1.436,.093,.115);
    const [x,z]=s.at(u,1.56);
    art.cylinder(x,z,.142,.078,y+1.654,'#c99f92',12);
    art.dome(x,z,.162,.196,y+1.724,'#ca9d91',false);
    cross(art,s,u,1.56,y+1.918,.135,'#a17e73');
    art.uplight(...s.at(u,2.12),2.9,9.7);
  }
  art.grade(s.rectangle(0,2.65,2.24,1.77),.048,'#b5aa9e');
  wideSteps(art,s,0,2.23,1.52,.117,.40,y-.025,'#c3a79c',6);
  s.box(0,2.066,.39,.38,.007,y+.074,'#9d625b');
  for(const u of [-.94,.94]){
    const g=s.grade(u,2.47);
    art.cylinder(...s.at(u,2.47),.069,.067,g,'#976e58',8,.085);
    art.rock(...s.at(u,2.47),.10,.084,g+.08,'#6d876b');
  }
  yield;
}
