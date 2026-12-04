import { heritagePlans as plans } from './heritage-district-places';
import { edgeFacing, poleLight, roofEdge, walls } from './hitec-facade';
import { clock, cross, doorOn, gable, wideSteps, yard } from './heritage-district-kit';
import { wallLine } from './saidabad-art';
import { frame, middle, type Ring, type SiteArt } from './site-model-kit';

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

function lattice(art:SiteArt,s:ReturnType<typeof yard>,u:number,v:number,y:number,w:number,h:number,tone:string,pattern:number) {
  const halfW=w/2;
  const strip=(a:number,b:number,x:number,z:number,thickness:number)=>{
    const length=Math.hypot(x-a,z-b);
    const dx=(z-b)/length*thickness*.5,dz=(a-x)/length*thickness*.5;
    art.surface([s.point(a+dx,v,b+dz),s.point(x+dx,v,z+dz),
      s.point(x-dx,v,z-dz),s.point(a-dx,v,b-dz)],tone);
  };
  for(const x of [-halfW,halfW]){
    art.beam(s.point(u+x,v,y),s.point(u+x,v,y+h),.021,tone);
  }
  for(const z of [y,y+h]){
    art.beam(s.point(u-halfW,v,z),s.point(u+halfW,v,z),.022,tone);
  }
  const columns=Math.max(3,Math.ceil(w/.21)),rows=3;
  for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
    const x=u+(col+.5-columns*.5)*w/columns,yy=y+h/rows*(row+.5);
    const rx=w/columns*.46,ry=h/rows*.46;
    const p:[number,number][]=[[x-rx,yy],[x,yy+ry],[x+rx,yy],[x,yy-ry]];
    for(let k=0;k<4;k++)strip(...p[k],...p[(k+1)%4],.012);
    if(pattern%3===0){
      strip(...p[0],...p[2],.009);
      strip(...p[1],...p[3],.009);
    }else if(pattern%3===1){
      const star=Array.from({length:16},(_,i):[number,number]=>{
        const a=i*Math.PI/8,r=i%2?.30:.83;
        return [x+Math.cos(a)*rx*r,yy+Math.sin(a)*ry*r];
      });
      for(let i=0;i<star.length;i++)strip(...star[i],...star[(i+1)%star.length],.0065);
      for(const j of [0,4,8,12])strip(...p[(j/4+2)%4],...star[j],.006);
    }else{
      const flower=Array.from({length:12},(_,i):[number,number]=>{
        const a=i*Math.PI/6,petal=i%2===0?.66:.37;
        return [x+Math.cos(a)*rx*petal,yy+Math.sin(a)*ry*petal];
      });
      for(let i=0;i<flower.length;i++)strip(...flower[i],...flower[(i+1)%flower.length],.008);
      for(const j of [0,3,6,9])strip(...flower[j],...p[j/3],.0075);
    }
  }
}

export function* buildPaigah(art:SiteArt) {
  const cream='#d8d0b9',edge='#e5ddc8',honey='#c3ad90';
  const s=yard(art,414.28,675.55,-.015);
  art.grade(plans.grounds.paigah,.040,'#b3a992');
  art.path([[405.28,679.61],[408.25,678.65],[412.34,678.00],[416.78,678.2]],.59,.057,'#beb59e');
  art.path([[411.25,678.14],[411.35,674.72],[410.70,672.53]],.34,.057,'#c4b9a3');
  for(const [i,plan] of plans.paigah.entries()){
    const f=frame(plan.p),y=art.floor(f.x,f.z);
    if(i===4)continue;
    const built=f.w*f.d>2.55||i%7===1;
    const pale=['#d2c8b2','#d9d1bd','#c5b69d','#d0c2aa'][i%4];
    if(built){
      const height=f.w>2.1?.69:.50;
      art.prism(plan.p,y-.075,height+.075,pale,'#b6aa94');
      for(const face of walls(art,plan.p)){
        if(face.length<.24)continue;
        const n=Math.max(1,Math.round(face.length/.28));
        for(let j=0;j<n;j++)doorOn(art,face,(j+.5)/n,y+.092,Math.min(.193,face.length/n*.66),height*.67,
          edge,'#776e5f','scallop');
        face.ledge(0,1,y+height-.065,y+height+.024,.034,cream);
      }
      if(i%3===0)art.dome(f.x,f.z,Math.min(f.d*.30,.24),.24,y+height,honey);
    }else{
      art.prism(plan.p,y-.074,.19,'#b4a68d','#cfc3a8');
      const box=yard(art,f.x,f.z,-f.angle);
      const density=f.w>.76?2:1;
      for(let j=0;j<density;j++){
        const u=(j-(density-1)/2)*f.w*.31;
        box.box(u,0,.185,Math.min(f.d*.61,.53),.075,y+.116,pale);
        box.box(u,0,.14,Math.min(f.d*.53,.43),.064,y+.19,edge);
        box.box(u,-.105,.107,.064,.108,y+.239,cream);
      }
      for(const v of [-f.d*.48,f.d*.48]){
        lattice(art,box,0,v,y+.113,f.w*.84,.29,cream,i);
        box.box(0,v,f.w*.94,.044,.028,y+.42,edge);
      }
    }
    if(i%3===1)yield;
  }

  // The carved colonnade looks onto the principal burial court.
  for(const [i,x] of [413.22,414.35,415.51,416.81,418.09].entries()){
    const q=yard(art,x,677.43,.027),base=q.grade(0,0),width=i<3?1.11:1.21,depth=1.12;
    q.box(0,0,width,depth,.082,base+.041,'#b8ac95');
    for(const side of [-1,1]){
      for(const z of [-.36,.36]){
        const p=q.at(side*width*.46,z);
        art.cylinder(...p,.035,.50,base+.115,edge,8,.026);
        q.box(side*width*.46,z,.082,.083,.069,base+.539,'#cec0a7');
      }
      q.box(0,side*.46,width,.104,.06,base+.61,cream);
      q.box(side*width*.46,0,.097,depth,.065,base+.61,cream);
      q.box(0,side*.49,width,.044,.029,base+.130,honey);
      for(let row=0;row<2;row++){
        for(let k=0;k<13;k++){
          const u=(k-6)*width*.069;
          q.box(u,side*.49,.023,.027,.021,base+.587+row*.036,k%2===row?'#afa286':'#ded3b9');
        }
      }
      lattice(art,q,0,side*.431,base+.14,width*.83,.31,edge,i+Number(side>0));
    }
    const face=walls(art,q.rectangle(0,-.47,width,.10))[0];
    doorOn(art,face,.5,base+.455,width*.76,.159,'#e1d4b9','#b0a48b','scallop');
    for(const u of [-.21,.21]){
      q.box(u,0,.174,.43,.080,base+.12,'#d9cfb7');
      q.box(u,0,.126,.35,.058,base+.201,'#e3dac2');
      q.box(u,-.147,.096,.043,.11,base+.257,'#c8b69a');
    }
    art.uplight(...q.at(0,.61),1.6,3.5);
    yield;
  }
  for(const [u,v] of [[-1.9,1.43],[1.80,1.39],[-.32,-1.2]]){
    art.uplight(...s.at(u,v),2.3,6.8);
  }
  const tank=yard(art,411.42,677.53,-.014),ty=tank.grade(0,0)+.083;
  const rim=tank.rectangle(0,0,1.13,.96),water=tank.rectangle(0,0,.87,.70);
  art.prism(rim,ty-.052,.112,'#bbad8f','#c8b99b',[water]);
  art.water(water,.0,'#5e7970',[],ty+.011);
  for(const v of [-.34,.34])for(let row=0;row<3;row++){
    tank.box(0,v-Math.sign(v)*row*.050,.89,.053,.025,ty+.048-row*.011,'#b4a990');
  }
  roofEdge(art,rim,ty+.059,'#d9ccb0',.041);
  const paths:Ring[]=[
    [[411.05,678.32],[410.65,677.12],[410.79,675.55]],
    [[415.18,676.54],[417.31,676.48],[419.54,676.55]],
    [[416.95,678.41],[416.97,679.48],[415.55,679.61]],
  ];
  for(const aisle of paths){
    art.path(aisle,.27,.089,'#bcad91');
    art.path(aisle,.19,.095,'#c8ba9e');
  }
  wallLine(art,[[410.93,676.50],[410.73,677.03]],.19,'#c0b299');
  wallLine(art,[[411.80,676.61],[412.43,676.53],[414.49,676.50]],.187,'#c4b59a');
  for(const [x,z] of [[410.75,677.01],[416.4,676.45],[417.36,678.37],[415.74,679.02]] as Ring)
    art.uplight(x,z,1.48,2.45);
  for(const u of [-3.63,3.61])art.tree(...s.at(u,2.91),.72,'#768660');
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
