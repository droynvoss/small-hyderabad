import { parkedCar } from './saidabad-art';
import { buildKotiGrounds, groundBoundary } from './heritage-ground-models';
import { heritagePlans as plans } from './heritage-district-places';
import { edgeFacing, poleLight, roofEdge, walls } from './hitec-facade';
import { archedWing, clock, doorOn, flutedColumn, gable, wideSteps, yard } from './heritage-district-kit';
import { middle, oval, type Ring, type SiteArt } from './site-model-kit';


export function* buildResidency(art:SiteArt) {
  const outline=plans.residency[0].p, s=yard(art,232.70,236.82,Math.PI-.045),y=s.grade(0,0);
  art.prism(outline,y-.16,.96,'#c7b89f','#b3a08c');
  const villa=s.rectangle(0,-.34,3.60,2.53);
  archedWing(art,villa,y,.1+1.33,'#d6ccb7','#eee0c8',2);
  gable(art,s,0,-.33,3.70,2.63,y+1.47,.28,'#a18b76','#917d6d',.63);
  const rear=s.rectangle(0,-2.00,1.66,.75);
  archedWing(art,rear,y,.86,'#c9baa2','#e7d9bd',1);
  for(const [side,face] of walls(art,outline).entries()){
    if(face.length<.37)continue;
    const bays=Math.ceil(face.length/.68);
    for(let i=0;i<bays;i++)doorOn(art,face,(i+.5)/bays,y+.16,Math.min(.31,face.length/bays*.52),.45,
      '#ded0b9','#65675c','round',i===0&&side%9===2);
    face.ledge(0,1,y+.67,y+.73,.052,'#d8c9ac');
    if(side%5===0)yield;
  }
  s.box(0,1.54,2.88,1.32,.17,y+.012,'#baa88f');
  for(let col=0;col<6;col++){
    const u=-1.18+col*.472,v=1.94;
    const [x,z]=s.at(u,v);
    flutedColumn(art,x,z,y+.18,1.01,.077,'#e2d7bd','#f0e3c8');
    for(let i=0;i<7;i++){
      const a=i*Math.PI*2/7,dx=.077*Math.cos(a),dz=.077*Math.sin(a);
      art.beam([x+dx,y+.291,z+dz],[x+dx*.82,y+1.036,z+dz*.82],.007,'#cdbfa6');
    }
    art.ellipsoid(x,z,y+1.132,.095,.027,.087,'#cfc0a0');
  }
  s.box(0,1.66,2.82,.78,.15,y+1.19,'#e5d9bf');
  gable(art,s,0,1.64,2.92,.96,y+1.34,.43,'#e9ddc4','#d7cab1',.04);
  const ped=(u:number,v:number,h:number)=>s.point(u,v,h);
  art.surface([ped(-1.43,2.132,y+1.34),ped(1.43,2.132,y+1.34),ped(0,2.132,y+1.77)],'#e8ddc5');
  art.beam(ped(-1.43,2.142,y+1.35),ped(0,2.142,y+1.78),.047,'#f3e7cf');
  art.beam(ped(0,2.142,y+1.78),ped(1.43,2.142,y+1.35),.047,'#f3e7cf');
  art.ellipsoid(...s.at(0,2.145),y+1.487,.127,.07,.026,'#bdaa8b',s.angle);
  wideSteps(art,s,0,3.45,2.50,.23,1.19,y-.07,'#c6b79e',11);
  for(const u of [-1.46,1.46]){
    const [x,z]=s.at(u,3.07);
    s.box(u,3.05,.31,.45,.13,y+.005,'#cdbda5');
    art.ellipsoid(x,z,y+.19,.12,.072,.19,'#9f947d',s.angle);
    art.ellipsoid(...s.at(u,3.20),y+.25,.072,.076,.078,'#a99c84');
    art.uplight(...s.at(u*.81,2.76),4,13);
  }
  art.path([s.at(0,3.52),s.at(0,6.28)],1.48,.049,'#baa98e');
  for(const u of [-2.32,2.30])art.tree(...s.at(u,3.58),1.18,'#778967',true);
  const rearFront=edgeFacing(walls(art,villa),.045,1);
  for(let i=0;i<7;i++){
    const t=(i+.5)/7;
    doorOn(art,rearFront,t,y+.32,.245,.53,'#e4d8bf','#788171','round',true);
    rearFront.ledge(t-.039,t+.039,y+.925,y+.979,.07,'#e8dcc4');
  }
  roofEdge(art,villa,y+1.445,'#e6d6b9',.083);
  for(let i=0;i<27;i++){
    const u=-1.38+i*.106;
    s.box(u,2.105,.045,.047,.083,y+1.211,'#d0bea1');
  }
  for(const u of [-1.09,-.56,0,.56,1.09]){
    art.glow(...s.at(u,1.16),y+.80,1.9,4.6);
  }
  yield;
  yield* buildKotiGrounds(art);
}

export function* buildHighCourt(art:SiteArt) {
  const s=yard(art,75.04,399.28,-.23),y=s.grade(0,0);
  const [main,...aux]=plans.highcourt;
  archedWing(art,main.p,y,2.07,'#a58c81','#cbb6a0',3);
  for(const [i,part] of aux.entries()){
    const [x,z]=middle(part.p);
    archedWing(art,part.p,art.floor(x,z),i===2?.95:1.18,'#a89184','#c7b5a0',2);
    yield;
  }
  const clay='#a86b62',deep='#876359';
  // The river-facing central dome is larger than the pair behind the main block.
  const domes:[number,number,number,number,number][]=[
    [0,-1.58,.548,.90,2.16],[-.77,1.18,.322,.58,2.09],[.75,1.19,.322,.58,2.09],
    [-4.68,-1.53,.246,.42,2.05],[-3.70,-1.51,.202,.36,2.08],[3.85,-1.54,.229,.43,2.05],
    [4.84,-1.58,.245,.45,2.05],[-4.61,2.35,.23,.44,1.99],[-3.68,2.24,.189,.36,1.95],
    [3.85,2.37,.209,.43,2.02],[4.82,2.34,.231,.42,2.02],
  ];
  for(const [u,v,rise,h,under] of domes){
    const [x,z]=s.at(u,v),base=y+under;
    art.cylinder(x,z,rise*.92,.19,base,'#c3ab9b',12);
    art.cylinder(x,z,rise*1.12,.066,base+.19,'#b19280',16);
    art.dome(x,z,rise,h,base+.245,clay);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,b=a+.044;
      art.beam([x+Math.cos(a)*rise*.83,base+.26+h*.10,z+Math.sin(a)*rise*.83],
        [x+Math.cos(b)*rise*.55,base+.26+h*.76,z+Math.sin(b)*rise*.55],.019,deep);
    }
    art.cylinder(x,z,rise*.093,.13,base+.24+h,'#8d7560',8,rise*.033);
    yield;
  }
  const portico=s.rectangle(0,-1.87,2.07,.63);
  art.prism(portico,y+.02,2.29,'#a78e84','#bea898');
  const front=edgeFacing(walls(art,portico),-.20,-1);
  for(const [t,w,h] of [[.24,.42,1.01],[.50,.60,1.35],[.76,.42,1.01]]){
    doorOn(art,front,t,y+.10,w,h,'#d0bba8','#68685d','pointed');
    doorOn(art,front,t,y+1.53,w*.61,.47,'#ceb9a5','#706e60');
  }
  // The mapped parcel extends into the pavement on both long sides.
  // Inset the coping to the kerb and cut openings at the four service roads.
  const perimeter:Ring=[[60.86,408.03],[70.4,406.77],[73.34,406.19],[81.96,405.28],[84.76,404.56],
    [82.42,391.48],[74.72,393.1],[65.34,395.15],[63.68,395.5],[58.28,396.76],[59.65,403.63],[59.8,404.28]];
  const [entry,...other]=[[64.39,395.35],[74.7,393.1],[82.94,394.36],[83.38,404.92]] as Ring;
  groundBoundary(art,perimeter,entry,1.32,.23,'#ac8b79',other);
  art.path([s.at(0,-2.19),[74.44,396.53],[74.8,396.04],other[0],[74.53,392.25]],.65,.058,'#b3a18c');
  art.path([[64.33,394.51],[64.64,398.13],[64.84,398.53],[65.45,398.73],[81.13,394.82],[84.29,394.03]],.45,.043,'#91897e');
  art.path([[81.13,394.82],[83.56,405.91]],.45,.043,'#91897e');
  for(const gate of [entry,...other])art.uplight(...gate,1.5,3.4);
  yield;
  // Recess the smaller wings behind the boundary to keep the gates open.
  for(const [x,z,angle,w,d] of [
    [65.71,396.66,.03,.82,1.92],[72.23,394.74,-.214,2.14,1.18],
    [75.98,393.94,-.214,1.26,1.17],[67.23,406.13,-.14,2.74,.70],
    [76.36,405.21,-.11,3.45,.66],
  ]){
    const annex=yard(art,x,z,angle);
    archedWing(art,annex.rectangle(0,0,w,d),annex.grade(0,0),.59,'#b19382','#d0baa1',1);
    yield;
  }
  // Two shaded parking courts with a clear aisle to the internal drive.
  for(const [x,z,angle,drive] of [[79.12,393.76,-.22,1.56],[68.5,396.67,-.22,1.31]]){
    const lot=yard(art,x,z,angle);
    art.grade(lot.rectangle(0,0,3.41,1.83),.061,'#918d82');
    art.path([lot.at(0,.72),lot.at(0,drive)],.52,.052,'#918d82');
    for(let j=0;j<12;j++){
      const u=(j-5.5)*.267;
      art.path([lot.at(u,-.81),lot.at(u,-.30)],.015,.073,'#e8dabd');
      if(j<11&&j%4!==2)parkedCar(art,...lot.at(u+.133,-.54),angle+Math.PI/2,['#eee5d6','#787f81','#426579','#c3bcb1'][j%4]);
    }
    for(const u of [-1.53,1.53])poleLight(art,...lot.at(u,.67),.49);
    yield;
  }
  for(const [x,z] of [[66.88,395.43],[68.24,395.11],[69.72,394.9],[70.54,395.66],[73.64,393.89],
    [77.28,393.19],[78.61,392.76],[79.94,392.48],[81.36,392.30],[82.07,393.32],
    [82.49,395.55],[82.71,396.62],[82.96,398.07],[83.25,399.65],[83.53,401.02],[83.8,402.48],
    [73.66,403.4],[73.93,404.67],[69.78,405.63],[66.77,404.73],[67.24,403.86],[65.68,400.63],
    [59.18,397.97],[59.42,399.41],[61.24,407.01],[65.21,406.92]]){
    art.tree(x,z,.84+Math.abs(Math.sin(x))*.34,x%2>1?'#56734d':'#748750');
  }
  for(const u of [-3.45,-1.08,1.14,3.56]){
    art.uplight(...s.at(u,-2.58),5.1,17);
  }
  art.glow(...s.at(.12,-2.24),y+2.36,3.05,11);
  for(const [x,z] of [[73.69,395.04],[75.58,394.96],[78.91,402.3],[73.67,402.61]])art.tree(x,z,1.06,'#748661',true);
  yield;
}

export function* buildMarket(art:SiteArt) {
  const [main,north]=plans.market;
  const s=yard(art,106.90,227.14,.026);
  const court:Ring=[[101.59,227.17],[106.79,232.78],[111.49,227.52],[109.96,224.94],[104.48,224.27]];
  const y=Math.max(...[...main.p,...north.p,...court].map(point=>art.floor(...point)))+.053;
  const ground=Math.min(...court.map(point=>art.floor(...point)))-.12;
  const colors=['#9c9286','#a89a87','#a29789'];
  art.prism(court,ground,y-ground,'#9b9181','#b9ab94');
  for(const [p,part] of [main,north].entries()){
    const h=p?.58:.82;
    const foundation=Math.min(...part.p.map(point=>art.floor(...point)))-.10;
    art.prism(part.p,foundation,y-foundation,'#918779','#a79987');
    art.prism(part.p,y,h,colors[p],'#a89988');
    const faces=walls(art,part.p);
    for(const [index,face] of faces.entries()){
      if(face.length<.24)continue;
      face.ledge(0,1,y+h-.077,y+h-.022,.041,'#b3a693');
      const bays=Math.max(1,Math.floor(face.length/.37));
      for(let i=0;i<bays;i++){
        const w=Math.min(.24,face.length/bays*.74),t=(i+.5)/bays;
        doorOn(art,face,t,y+.045,w,h*.65,'#b7a28b','#544d43','pointed',(i+index)%7===2);
        if(w<.13)continue;
        face.ledge(t-.022,t+.022,y+h-.02,y+h+.085,.018,'#a59783');
      }
      if(index%5===0)yield;
    }
  }
  for(const [x,z,heading] of [[102.12,226.54,2.51],[111.03,226.42,-2.20],[106.87,233.32,.05]]){
    const stairs=yard(art,x,z,heading);
    const grade=stairs.grade(0,.25),rise=Math.max(.065,y-grade);
    wideSteps(art,stairs,0,.24,.72,rise,.43,grade-.018,'#a99a86',4);
  }
  const [cx,cz]=s.at(.10,5.32);
  const tower=oval(cx,cz,.36,.36,8,Math.PI/8),tt=art.floor(cx,cz);
  art.prism(tower,tt-.09,1.54,'#9e9182','#a59887');
  for(const [j,face] of walls(art,tower).entries()){
    face.ledge(0,1,tt+.86,tt+.93,.046,'#b7a891');
    face.ledge(0,1,tt+1.43,tt+1.51,.041,'#b0a18a');
    if(j%2===0)clock(art,face,.5,tt+1.22,.115);
    else doorOn(art,face,.5,tt+1.06,.108,.25,'#bcad96','#5b554c');
  }
  art.cylinder(cx,cz,.40,.085,tt+1.43,'#b0a18d',12,.38);
  art.dome(cx,cz,.324,.337,tt+1.516,'#a29687');
  art.cylinder(cx,cz,.040,.125,tt+1.83,'#a49a86',8,.016);
  for(const [x,z] of [[102.05,227.0],[111.53,226.84],[105.55,231.69],[108.77,231.29],[107.0,225.35]]){
    art.uplight(x,z,3.35,10.5);
  }
  // Striped stalls remain inside the open central court.
  for(let i=0;i<6;i++){
    const u=-1.34+i*.51,v=.35+Math.abs(i-2.5)*.10;
    const floor=y;
    s.box(u,v,.39,.27,.104,floor,'#8c7e69');
    for(let stripe=0;stripe<5;stripe++){
      s.box(u+(stripe-2)*.073,v,.072,.34,.022,floor+.235,
        stripe%2===0?(i%2?'#846f62':'#728784'):'#c2ae8a');
    }
    for(const side of [-1,1])s.box(u+side*.16,v,.024,.027,.24,floor,'#8e8875');
  }
  yield;
}

export function* buildStateMuseum(art:SiteArt) {
  const [main,...sides]=plans.statemuseum;
  const s=yard(art,56.37,64.29,Math.PI/2-.14),y=s.grade(0,0);
  const lime='#deded6',trim='#efeee5',roof='#969b91',stone='#a6a9a0';
  archedWing(art,main.p,y,1.14,lime,trim,2,roof);
  roofEdge(art,main.p,y+1.174,trim,.088);
  for(const [u,depth,width] of [[-1.56,.10,1.04],[.02,-.11,1.55],[1.52,.05,1.04]]){
    const outline=s.rectangle(u,depth,width,.64);
    art.prism(outline,y+1.14,.065,'#b3b5ab','#c8c9c0',[],'architectural');
    roofEdge(art,outline,y+1.219,'#d8d9d0',.057);
  }
  for(const side of sides){
    archedWing(art,side.p,y-.03,.53,lime,trim,1,'#a9aca2');
    roofEdge(art,side.p,y+.528,trim,.058);
    for(const face of walls(art,side.p)){
      if(face.length<.42||face.nx>.55)continue;
      const bays=Math.max(1,Math.round(face.length/.19));
      for(let i=0;i<bays;i++){
        const [x,,z]=face.point((i+.5)/bays,y+.514,.009);
        art.arch(x,z,y+.514,.112,.063,Math.atan2(face.nx,face.nz),trim,false);
      }
    }
    yield;
  }
  const entrance=s.rectangle(-.13,.78,1.02,.81);
  art.prism(entrance,y-.05,1.50,lime,'#b5b8ae',[],'architectural');
  const front=edgeFacing(walls(art,entrance),-1,.08);
  doorOn(art,front,.50,y+.128,.77,.86,trim,'#56615c','scallop');
  doorOn(art,front,.5,y+1.045,.37,.32,trim,'#7c8479','scallop');
  front.ledge(.02,.98,y+1.42,y+1.50,.096,trim);
  wideSteps(art,s,-.13,1.63,1.02,.17,.49,y-.04,stone,5);
  const primary=edgeFacing(walls(art,main.p),-1,.12);
  primary.ledge(.01,.99,y+.592,y+.637,.095,trim);
  primary.ledge(.01,.99,y+1.072,y+1.103,.071,'#a9b0a7');
  for(const u of [-2.30,2.22]){
    const at=s.at(u,.35);
    s.box(u,.35,1.0,.88,1.26,y-.02,lime,'architectural');
    s.box(u,.35,1.09,.97,.087,y+1.20,'#bfc4ba','architectural');
    const bay=edgeFacing(walls(art,s.rectangle(u,.35,1.0,.88)),-1,.12);
    bay.ledge(0,1,y+.015,y+.109,.054,stone);
    bay.ledge(.18,.82,y+.56,y+.609,.108,trim);
    doorOn(art,bay,.50,y+.64,.387,.408,trim,'#66736e','scallop');
    doorOn(art,bay,.50,y+.161,.33,.304,trim,'#adb1a5','round');
    for(const t of [.22,.37,.63,.78]){
      bay.ledge(t-.018,t+.018,y+.544,y+.615,.105,'#abaea4');
    }
    const [x,z]=at;
    const supports=oval(x,z,.273,.267,8,s.angle+Math.PI/8);
    art.cylinder(x,z,.327,.093,y+1.282,trim,8,.327,'architectural');
    for(const [px,pz] of supports)flutedColumn(art,px,pz,y+1.36,.28,.033,trim,lime);
    for(let i=0;i<supports.length;i++){
      const [a,b]=supports[i],[c,d]=supports[(i+1)%supports.length];
      art.beam([a,y+1.603,b],[c,y+1.603,d],.041,trim);
    }
    art.cylinder(x,z,.340,.083,y+1.60,trim,8,.323,'architectural');
    art.dome(x,z,.327,.315,y+1.671,'#dbe0d7');
    art.cylinder(x,z,.044,.13,y+1.98,'#a4a596',8,.015);
    for(const dv of [-1,1]){
      const [px,pz]=s.at(u+dv*.511,.425);
      art.arch(px,pz,y+.39,.37,.54,s.angle+dv*Math.PI/2,'#a79c89',true);
    }
    art.uplight(...s.at(u,.99),3.8,12.8);
  }
  art.grade(s.rectangle(-.15,2.41,4.30,2.65),.047,'#afb2a6');
  for(const [u,v] of [[-.71,1.78],[.42,1.75]])art.tree(...s.at(u,v),.54,'#77946f',true);
  for(const u of [-1.54,1.28]){
    const [x,z]=s.at(u,2.32),g=art.floor(x,z);
    s.box(u,2.33,.60,.42,.065,g,'#9f927a');
    art.taperedRod(s.point(u,2.29,g+.15),s.point(u,2.79,g+.19),.061,.047,'#6c7061');
    for(const sign of [-1,1])art.ellipsoid(x,z+sign*.13,g+.104,.095,.105,.039,'#8a8070',s.angle);
    poleLight(art,...s.at(u,3.20),.54);
  }
  art.uplight(...s.at(0,1.70),3.65,14);
  yield;
}
