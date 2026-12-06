import { doorOn,flutedColumn,gable,wideSteps,yard,type Yard } from './heritage-district-kit';
import { edgeFacing,poleLight,roofEdge,walls,word,type Wall } from './hitec-facade';
import { type Ring,type SiteArt } from './site-model-kit';
import { railings,walk } from './southeast-art';
import type { AdditionalHeritageKey } from './additional-heritage-places';

type Builder = (art:SiteArt)=>Generator<void,void,unknown>;
const cream='#e3dfc9',ivory='#efebd9',dark='#4d5550',brass='#aa8752';
const net='#848575',white='#e4e2d5';

function pad(art:SiteArt,ring:Ring,height:number,wall:string,top:string) {
  const bottom=Math.min(...ring.map(([x,z])=>art.floor(x,z)))-.07;
  art.prism(ring,bottom,height-bottom,wall,top);
}

function eastSteps(art:SiteArt,q:Yard,u:number,v:number,width:number,climb:number,run:number,y:number,color:string,count:number) {
  const steps=yard(art,...q.at(u,v),q.turn+Math.PI);
  wideSteps(art,steps,0,0,width,climb,run,y,color,count);
}

function lampArch(art:SiteArt,face:Wall,t:number,y:number,w:number,h:number,color='#d8a87b') {
  const [x,,z]=face.point(t,y,.078);
  art.arch(x,z,y,w,h,Math.atan2(face.nx,face.nz),color,false,'window-light');
}

function grille(art:SiteArt,face:Wall,t:number,y:number,w:number,h:number,color=net,count=4) {
  const half=w/face.length/2;
  for(let i=0;i<=count;i++){
    const a=t-half+i*half*2/count,b=y+i*h/count;
    art.beam(face.point(a,y,.096),face.point(a,y+h,.096),.012,color);
    art.beam(face.point(t-half,b,.097),face.point(t+half,b,.097),.012,color);
  }
}

function drum(art:SiteArt,x:number,z:number,y:number,r:number,h:number,color:string,trim:string) {
  art.cylinder(x,z,r*1.04,h*.16,y,trim,16);
  art.cylinder(x,z,r*.84,h*.27,y+h*.14,color,16);
  art.dome(x,z,r,h*.65,y+h*.35,color);
  art.profile(x,z,y+h*.97,[[r*.067,0],[r*.035,h*.14],[r*.091,h*.16],[r*.028,h*.205],[0,h*.24]],brass,10);
}

function tower(art:SiteArt,x:number,z:number,y:number,r:number,h:number,body:string,trim:string,balconies:number) {
  art.cylinder(x,z,r*1.12,h*.11,y,trim,10);
  art.cylinder(x,z,r,h*.74,y+h*.08,body,12,r*.72);
  for(let flute=0;flute<8;flute++){
    const t=flute*Math.PI/4,c=Math.cos(t),s=Math.sin(t);
    art.beam([x+r*c,y+h*.10,z+r*s],[x+r*.76*c,y+h*.745,z+r*.76*s],r*.11,trim);
  }
  for(let level=0;level<balconies;level++){
    const hh=y+h*(.64-.15*level),rr=r*(1.13+.11*level);
    art.profile(x,z,hh,[[rr*.72,0],[rr,h*.042],[rr,h*.068],[rr*.89,h*.093]],trim,16);
    for(let n=0;n<8;n++){
      const t=n*Math.PI/4;
      art.cylinder(x+Math.cos(t)*rr*.83,z+Math.sin(t)*rr*.83,r*.089,h*.071,hh+h*.052,trim,5);
    }
    art.cylinder(x,z,rr*.94,h*.022,hh+h*.124,body,16);
  }
  art.cylinder(x,z,r*.65,h*.123,y+h*.747,body,12);
  drum(art,x,z,y+h*.858,r*.74,h*.15,body,trim);
}

function parapet(art:SiteArt,ring:Ring,y:number,color:string,bays=.21) {
  for(const face of walls(art,ring)){
    const count=Math.max(1,Math.round(face.length/bays));
    for(let n=0;n<count;n++){
      const [x,,z]=face.point((n+.5)/count,y,.034);
      const angle=Math.atan2(face.nx,face.nz);
      art.arch(x,z,y,Math.min(face.length/count*.6,.113),.11,angle,color);
      if(n%5===2)art.ellipsoid(x,z,y+.108,.025,.048,.025,color);
    }
  }
}

function* asmanGarh(art:SiteArt) {
  const q=yard(art,535.24,412.92,.018),base=q.grade(0,0)+.19;
  const yellow='#ce992f',lit='#e8b541',mould='#f2dfa0',shade='#b78532';
  const wings=[q.rectangle(-.55,.02,1.56,1.98),q.rectangle(.48,.28,1.30,1.48)];
  for(const [i,body] of wings.entries()){
    const top=base+(i===0?1.24:1.41);
    pad(art,body,base,yellow,shade);
    art.prism(body,base,top-base,yellow,'#ac9473');
    roofEdge(art,body,top,mould,.074);
    parapet(art,body,top+.009,mould,.127);
    for(const face of walls(art,body)){
      face.ledge(0,1,base+.032,base+.144,.055,shade);
      face.ledge(0,1,top-.17,top-.14,.035,lit);
      const n=Math.max(2,Math.round(face.length/.45));
      for(let j=0;j<n;j++){
        const t=(j+.5)/n;
        doorOn(art,face,t,base+.31,.19,.64,mould,'#4e4640');
        face.ledge(t-.10,t+.10,base+.26,base+.31,.050,shade);
        if(j%2===1)lampArch(art,face,t,base+.365,.09,.40,'#b48b53');
      }
    }
  }
  const [tx,tz]=q.at(.51,-.23);
  art.cylinder(tx,tz,.44,1.51,base,lit,24,.411);
  art.cylinder(tx,tz,.453,.069,base+1.48,mould,24);
  art.cylinder(tx,tz,.435,.042,base+1.554,shade,24);
  for(let n=0;n<24;n++){
    const t=n*Math.PI/12,x=tx+Math.cos(t)*.419,z=tz+Math.sin(t)*.419;
    art.box(x,z,.048,.051,.083,base+1.58,mould);
    if(n%4===1)art.arch(x,z,base+.62,.13,.50,Math.atan2(x-tx,z-tz),'#5a4d41');
  }
  for(const [x,z] of [q.at(-1.2,-.65),q.at(.91,-.66),q.at(1.18,.80)])art.uplight(x,z,2.4,8);
  yield;

  const g=yard(art,536.73,411.87,.010),gy=g.grade(0,0)+.024;
  for(const u of [-.66,.66]){
    g.box(u,0,.27,.30,.56,gy,yellow);
    g.box(u,0,.32,.35,.063,gy+.49,mould);
    g.box(u,0,.35,.41,.064,gy+.032,shade);
    g.box(u,0,.35,.35,.07,gy+.55,lit);
  }
  for(let i=0;i<30;i++){
    const a=i/30*Math.PI,b=(i+1)/30*Math.PI;
    const ring=(t:number,outer:boolean,v:number)=>
      g.point(Math.cos(t)*(outer?.81:.527),v,gy+.53+Math.sin(t)**1.21*(outer?.87:.48));
    for(const v of [-.14,.14])
      art.surface([ring(a,true,v),ring(b,true,v),ring(b,false,v),ring(a,false,v)],yellow);
    art.surface([ring(a,false,-.14),ring(b,false,-.14),ring(b,false,.14),ring(a,false,.14)],mould);
    art.surface([ring(a,true,-.14),ring(b,true,-.14),ring(b,true,.14),ring(a,true,.14)],lit);
  }
  art.cylinder(...g.at(0,0),.039,.13,gy+1.39,mould,6,.127);
  for(const u of [-.86,.86])art.uplight(...g.at(u,.21),2.1,6);
  walk(art,[[536.78,410.8],[536.75,411.86],[536.71,413.30]],.91,'#8c8a7d');
  for(const u of [-1.05,-.67,-.29,.08]){
    const z=-1.12,p=q.at(u,z),h=q.grade(u,z);
    q.box(u,z,.31,.19,.104,h+.019,shade);
    art.rock(...p,.13,.095,h+.16,'#587357');
  }
}

function bellaArcade(art:SiteArt,face:Wall,y:number,levels:number,front:boolean) {
  const bays=Math.max(2,Math.round(face.length/(front?1.02:.76)));
  for(let i=0;i<bays;i++){
    const t=(i+.5)/bays,w=Math.min(face.length/bays*.75,.74);
    for(let level=0;level<levels;level++){
      const low=y+.16+level*.76;
      doorOn(art,face,t,low,w,.57,ivory,level===0?'#7e9784':'#52745c','round');
      if((i+level*3)%4===0)lampArch(art,face,t,low+.048,w*.46,.40);
      const side=w*.40/face.length;
      for(let j=-2;j<=2;j++){
        const x=t+side*j/2;
        if(level===0)art.beam(face.point(x,low+.012,.097),face.point(x,low+.316,.097),.019,'#c5cbb9');
        else art.beam(face.point(x,low+.015,.086),face.point(x,low+.106,.086),.027,ivory);
      }
      if(level>0)face.ledge(t-side,t+side,low+.108,low+.131,.09,cream);
    }
    const [x,,z]=face.point(i/bays,0,.044);
    flutedColumn(art,x,z,y+.115,levels*.77-.11,.041,white,ivory);
  }
  face.ledge(0,1,y+.752,y+.82,.07,cream);
  face.ledge(0,1,y+levels*.77+.055,y+levels*.77+.14,.07,ivory);
}

function* bellaVista(art:SiteArt) {
  const q=yard(art,-63.92,-114.46,1.351),y=q.grade(0,0)+.14;
  const main:Ring=[[-63.65,-119.64],[-66.35,-119.05],[-64.18,-109.25],[-61.48,-109.85]];
  pad(art,main,y,'#b9b9a8',white);
  art.prism(main,y,1.61,'#d4d9d5','#b0b7b1');
  roofEdge(art,main,y+1.65,ivory,.095);
  for(const face of walls(art,main))bellaArcade(art,face,y,2,face.nx>.45);
  parapet(art,main,y+1.69,white,.23);

  const porch=q.rectangle(.28,-1.91,2.32,.99);
  art.prism(porch,y,1.74,'#d8ddd8','#b5b7ac');
  gable(art,q,.28,-1.90,2.43,1.08,y+1.72,.37,'#d5d8ce','#b3b9b0');
  const east=edgeFacing(walls(art,porch),1,-.25);
  doorOn(art,east,.5,y+.028,1.09,.78,ivory,'#485347','round');
  doorOn(art,east,.5,y+.99,1.14,.62,ivory,'#81958a','round');
  lampArch(art,east,.5,y+1.05,.75,.40);
  grille(art,east,.5,y+1.03,.79,.27,'#cccebf',7);
  for(const t of [.14,.86]){
    const [x,,z]=east.point(t,y,.046);
    flutedColumn(art,x,z,y+.07,1.60,.081,white,ivory);
  }
  yield;

  const walkIn:Ring=[[-60.32,-112.75],[-60.94,-114.22],[-61.76,-114.79],[-61.51,-116.37],[-60.87,-116.94]];
  walk(art,walkIn,.49,'#8e9287');
  for(const [x,z,h] of [[-59.94,-112.76,1.18],[-60.08,-115.86,1.62],[-62.16,-117.18,1.17],
    [-59.8,-118.2,1.42],[-60.2,-111.18,.91]]){
    art.tree(x,z,h,'#60825d',h<1.3);
  }
  for(const [x,z] of [[-61.79,-114.18],[-62.06,-115.07],[-61.85,-116.73],[-60.31,-112.75],[-61.36,-118.28]])
    art.uplight(x,z,3.05,9);
  for(const u of [-3.55,-2.63,2.61,3.52]){
    const p=q.at(u,-1.66);
    art.cylinder(...p,.107,.15,art.floor(...p)+.021,'#ad8770',7,.133);
    art.rock(...p,.13,.097,art.floor(...p)+.169,'#658165');
  }
}


function* shahiMasjid(art:SiteArt) {
  const q=yard(art,42.61,49.13,.194),ground=q.grade(0,0),y=ground+.147;
  const outline:Ring=[[40.04,50.3],[44.55,51.19],[45.18,47.98],[40.67,47.09]];
  pad(art,outline,y,'#a5a38f','#c3c2ae');
  art.prism(outline,y,.95,'#d8d9cb','#c5c7b7');
  const front=edgeFacing(walls(art,outline),-.19,.98);
  front.ledge(0,1,y+.88,y+.975,.080,ivory);
  for(const [i,t] of [.13,.31,.5,.69,.87].entries()){
    const rise=i===2?.70:.55,low=y+.085;
    doorOn(art,front,t,low,i===2?.62:.48,rise,ivory,'#587363');
    grille(art,front,t,low+.045,i===2?.31:.25,.285,'#788674');
    if(i%2===0)lampArch(art,front,t,low+.081,.26,.34,'#c5b68a');
    const [x,,z]=front.point(t-.079,y,.055);
    flutedColumn(art,x,z,y+.064,.82,.039,cream,ivory);
  }
  for(const side of walls(art,outline)){
    if(side===front)continue;
    for(let i=0;i<4;i++)doorOn(art,side,(i+.5)/4,y+.31,.276,.365,ivory,'#65756e');
  }
  parapet(art,outline,y+.968,'#e9e5d7',.23);
  roofEdge(art,outline,y+.957,white,.060);
  for(const [u,r] of [[-1.27,.53],[0,.70],[1.27,.53]]){
    const p=q.at(u,-.26);
    drum(art,...p,y+.972,r,r*.86,'#e8e4d5','#cccbbd');
  }
  for(const u of [-2.02,2.02]){
    const p=q.at(u,1.35);
    tower(art,...p,y+.018,.152,2.37,white,ivory,2);
  }
  yield;

  art.grade(q.rectangle(0,2.09,4.64,1.16),.073,'#b8b5a3');
  wideSteps(art,q,0,1.92,2.12,.138,.35,y-.14,'#c2bfae',4);
  const gate=q.rectangle(0,2.58,2.45,.22);
  const facing=walls(art,gate)[2];
  for(const u of [-1.08,1.08]){
    q.box(u,2.51,.22,.26,.54,ground+.043,white);
    const p=q.at(u,2.51);
    drum(art,...p,ground+.58,.127,.22,ivory,cream);
    art.uplight(...q.at(u,2.23),2.0,5);
  }
  facing.ledge(0,1,ground+.69,ground+.765,.047,cream);
  walk(art,[q.at(-1.7,2.81),q.at(0,2.80),q.at(1.57,2.64)],.383,'#a9a696',.083);
  for(const u of [-1.63,1.53])art.uplight(...q.at(u,1.83),2.6,7);
}

function* yousufain(art:SiteArt) {
  const q=yard(art,3.28,167.13,.12),y=q.grade(0,0)+.11;
  const jade='#6d8a6b',green='#597f67',wall='#d6d8c6',bluish='#a5b6ac';
  const shrine=q.rectangle(0,.17,1.66,1.65);
  const porch=q.rectangle(0,-1.13,1.52,1.05);
  pad(art,shrine,y,'#9e9b87',wall);
  art.prism(shrine,y,.86,wall,bluish);
  roofEdge(art,shrine,y+.89,ivory,.083);
  art.prism(porch,y-.02,.55,bluish,'#b3c1ba');
  roofEdge(art,porch,y+.55,'#b0bbb0',.060);
  const [x,z]=q.at(0,.17);
  drum(art,x,z,y+.84,.554,.81,'#e7e5d4','#d0d0ba');
  for(const face of walls(art,shrine)){
    face.ledge(0,1,y+.686,y+.736,.045,green);
    for(const t of [.21,.5,.79]){
      doorOn(art,face,t,y+.188,t===.5?.36:.22,.46,ivory,'#535f56','scallop');
      if(t===.5)lampArch(art,face,t,y+.239,.26,.32);
    }
  }
  for(const u of [-.75,.75]){
    for(const v of [-.55,.93]){
      drum(art,...q.at(u,v),y+.87,.079,.163,wall,green);
      q.box(u,v,.15,.15,.14,y+.74,ivory);
    }
  }
  for(const u of [-.56,.56])art.uplight(...q.at(u,1.13),2.4,7);
  yield;

  const entry=yard(art,3.53,163.69,.066),ey=entry.grade(0,0)+.036;
  const gate=entry.rectangle(0,0,1.16,.28);
  entry.box(0,0,1.16,.28,.72,ey,wall);
  const f=walls(art,gate)[0];
  doorOn(art,f,.5,ey+.026,.76,.57,ivory,'#4d6b58','scallop');
  f.ledge(0,1,ey+.70,ey+.746,.043,jade);
  word(f,'YOUSUFAIN',.50,ey+.650,.020,ivory,false,.054);
  for(const u of [-.51,.51]){
    drum(art,...entry.at(u,0),ey+.726,.101,.18,jade,ivory);
    const [gx,gz]=entry.at(u,.26);
    art.uplight(gx,gz,2.1,6);
  }
  const canopy:Ring=[[3.99,163.63],[5.41,163.73],[5.33,164.79],[3.92,164.69]];
  const cy=art.floor(4.67,164.2)+.085;
  pad(art,canopy,cy,'#a5a894','#b2ad9a');
  art.prism(canopy,cy,.36,'#aeb2a2','#a3ab9f');
  roofEdge(art,canopy,cy+.39,'#cccaba',.051);
  walk(art,[[3.56,164.02],[3.55,165.18],[3.31,166.14]],.66,'#b9b7a4',.109);
  const hauz=yard(art,4.72,167.83,.13),b=hauz.grade(0,0)+.058;
  const bevel=hauz.rectangle(0,0,.65,.85),inner=hauz.rectangle(0,0,.48,.68);
  art.prism(bevel,b,.13,'#a6a99a',ivory,[inner]);
  art.prism(inner,b+.015,.028,'#8f9c8f','#66867c');
  for(const [x,z] of [[4.9,165.58],[2.13,168.22],[4.62,169.02]])poleLight(art,x,z,.37);
  for(const [x,z] of [[4.93,168.71],[5.27,168.84],[5.59,168.81],[5.08,169.23],[5.43,169.37]]){
    const low=art.floor(x,z)+.074;
    art.box(x,z,.17,.30,.043,low,'#aeab94',-.049);
    art.box(x,z-.111,.11,.05,.087,low+.036,'#b9bba8',-.049);
  }
}

function masonryMosque(art:SiteArt,body:Ring,q:Yard,plinth:Ring,w:number,d:number,y:number,h:number,
  stoneColor:string,bays:number) {
  const carved=bays===5?'#c6b99d':'#ded6bd',facing=edgeFacing(walls(art,body),1,.05);
  pad(art,plinth,y,'#a5967d','#c4b89c');
  roofEdge(art,plinth,y,'#d0c3a6',.066);
  art.prism(body,y,h,stoneColor,'#a9a48d');
  roofEdge(art,body,y+h,carved,.065);
  parapet(art,body,y+h+.012,carved,.145);
  const start=.11,end=.89;
  for(let i=0;i<bays;i++){
    const t=start+(i+.5)*(end-start)/bays,center=i===(bays-1)/2;
    const archW=facing.length/bays*(center?.79:.62);
    const archHeight=h*(center?.72:.65);
    doorOn(art,facing,t,y+.072,archW,archHeight,carved,dark,bays===5?'scallop':'pointed');
    if(i%2===0)lampArch(art,facing,t,y+.125,archW*.48,archHeight*.58,'#b29369');
    if(bays===5){
      doorOn(art,facing,t,y+h-.28,archW*.70,.200,carved,'#8c8574','pointed');
      grille(art,facing,t,y+h-.251,archW*.46,.095,'#a39679',4);
    }else{
      const flank=archW*.58/facing.length;
      for(const side of [-1,1])facing.ledge(t+side*flank-.014,t+side*flank+.014,y+.11,y+h-.18,.061,carved);
      facing.ledge(t-.05,t+.05,y+h-.139,y+h-.115,.062,carved);
    }
  }
  for(const face of walls(art,body)){
    if(face.nx>.8)continue;
    for(const t of [.26,.5,.74])doorOn(art,face,t,y+h*.35,.139,h*.25,carved,'#85816e');
    face.ledge(0,1,y+h-.161,y+h-.11,.041,carved);
  }
  for(const u of [-w*.44,w*.44]){
    const p=q.at(u,-d*.42);
    tower(art,...p,y+.063,bays===5?.152:.123,bays===5?2.17:2.43,stoneColor,carved,bays===5?3:2);
    if(bays===5)art.cylinder(...p,.172,.095,y+.059,'#746956',12);
  }
}

function* khairatabad(art:SiteArt) {
  const q=yard(art,-17.13,-41.09,1.56),y=q.grade(0,0)+.162;
  const w=2.73,d=1.22;
  masonryMosque(art,q.rectangle(0,0,w,d),q,q.rectangle(0,-.35,w+.135,d+.72),w,d,y,1.09,'#d0c5ab',3);
  for(const u of [-.89,.87]){
    art.uplight(...q.at(u,-1.04),2.1,7);
  }
  eastSteps(art,q,0,-1.58,1.12,.159,.32,y-.159,'#b5ab91',4);
  walk(art,[q.at(.12,-1.94),q.at(0,-1.57)],.67,'#a8a498',.092);
  yield;

  const t=yard(art,-14.53,-45.83,.011),h=t.grade(0,0)+.132,body=t.rectangle(0,0,2.37,1.16);
  pad(art,t.rectangle(0,0,2.49,1.32),h,'#afa18a','#c0b197');
  art.prism(body,h,.69,'#c7b99f','#bab096');
  roofEdge(art,body,h+.711,'#d0c3a6',.059);
  parapet(art,body,h+.707,'#d0c3a6',.216);
  drum(art,...t.at(.02,.016),h+.713,.403,.565,'#d2c4ab','#b7a88c');
  for(const face of walls(art,body)){
    for(const k of [.25,.5,.75]){
      doorOn(art,face,k,h+.086,.27,.427,'#d1c2a3','#6c6a5c');
    }
  }
  for(const u of [-1.08,1.08])for(const v of [-.50,.50]){
    t.box(u,v,.128,.134,.17,h+.632,cream);
    drum(art,...t.at(u,v),h+.786,.062,.145,'#d2c4ab','#b7a88c');
  }
  art.uplight(...t.at(.25,.82),2.1,8);
}

function* toliMasjid(art:SiteArt) {
  const q=yard(art,-276.32,337.67,1.62),y=q.grade(0,0)+.26;
  const w=2.46,d=1.61;
  masonryMosque(art,q.rectangle(0,.22,w,d),q,q.rectangle(0,-.07,w+.55,d+.95),w,d,y,1.16,'#b5aa92',5);
  const body=q.rectangle(0,-1.24,w+.60,.76);
  pad(art,body,y,'#a3947c','#b8ac93');
  for(const u of [-.85,.84]){
    art.uplight(...q.at(u,-1.36),2.45,8);
  }
  eastSteps(art,q,0,-1.94,1.39,.26,.41,y-.26,'#beb199',5);
  yield;

  const apron:Ring=[[-275.23,335.96],[-272.90,336.49],[-273.20,339.39],[-275.13,339.34]];
  art.grade(apron,.069,'#a59b84');
  const yardRoute:Ring=[[-272.92,334.74],[-273.54,336.08],[-273.92,337.51],[-274.53,337.77]];
  walk(art,yardRoute,.56,'#aa9f8a',.091);
  for(const [x,z] of [[-273.07,336.26],[-274.07,338.72],[-274.28,336.87]])poleLight(art,x,z,.44);
  const cistern=yard(art,-274.99,336.94,1.62),cy=cistern.grade(0,0)+.08;
  const rim=cistern.rectangle(0,0,.63,.49),inner=cistern.rectangle(0,0,.51,.37);
  art.prism(rim,cy,.105,'#a3977c','#b4a68b',[inner]);
  art.prism(inner,cy+.016,.02,'#788e80','#6a877c');
}

function stairsOnSlope(art:SiteArt,route:Ring,width:number) {
  for(let leg=1;leg<route.length;leg++){
    const a=route[leg-1],b=route[leg],dx=b[0]-a[0],dz=b[1]-a[1];
    const length=Math.hypot(dx,dz),steps=Math.max(2,Math.ceil(length/.095));
    const turn=Math.atan2(dz,dx),q=yard(art,...a,turn);
    for(let i=0;i<steps;i++){
      const u=i*length/steps,run=length/steps+.01;
      const corners=q.rectangle(u+run*.5,0,run,width),flat=q.grade(u+run*.63,0)+.075;
      const bottom=Math.min(flat-.034,...corners.map(p=>art.floor(...p)))-.035;
      const tread=Math.max(flat,...corners.map(p=>art.floor(...p)+.022));
      q.box(u+run*.5,0,run,width,tread-bottom,bottom,i%2===0?'#a55c48':'#a25a49');
      if(i%6===0)q.box(u+.022,0,.033,width,.016,tread,'#c18e78');
    }
    for(const v of [-width*.53,width*.53]){
      const sides:Ring=Array.from({length:Math.ceil(length)+1},(_,i)=>q.at(i*length/Math.ceil(length),v));
      railings(art,sides,.212,'#90857c');
      if(leg%2===1)poleLight(art,...q.at(length*.62,v*1.13),.44);
    }
  }
}

function* pahadiShareef(art:SiteArt) {
  const q=yard(art,71.42,1530.64,1.528);
  const whiteWall='#dbd9c5',lime='#79a954',jade='#55844f';
  const y=q.grade(0,0)+.154,body=q.rectangle(0,0,2.90,1.55);
  pad(art,body,y,'#8d9a69','#b0a280');
  art.prism(body,y,1.04,whiteWall,'#c1c0a5');
  roofEdge(art,body,y+1.064,'#eae4ce',.052);
  const face=edgeFacing(walls(art,body),1,-.04);
  face.ledge(0,1,y+.025,y+.478,.042,lime);
  for(const [i,t] of [.09,.255,.421,.588,.760,.917].entries()){
    if(i===2||i===3)doorOn(art,face,t,y+.045,.245,.40,jade,'#485d4a');
    doorOn(art,face,t,y+.555,.267,.332,jade,'#4b5e4f','round');
    grille(art,face,t,y+.600,.174,.144,'#a9ae95',3);
    if(i%2===0)lampArch(art,face,t,y+.590,.177,.236,'#b6ca99');
    face.ledge(t-.044,t-.027,y+.999,y+1.077,.053,jade);
  }
  const roof=q.rectangle(.43,.10,.84,.86);
  art.prism(roof,y+1.025,.118,'#c6c5ae','#f1eddb');
  roofEdge(art,roof,y+1.147,white,.034);
  const wing:Ring=[[69.31,1525.23],[71.53,1525.17],[71.55,1525.97],[69.33,1526.02]];
  const wy=art.floor(70.53,1525.62)+.08;
  pad(art,wing,wy,'#9a997e','#b2a88d');
  art.prism(wing,wy,.52,'#a9af90','#d6d2bc');
  roofEdge(art,wing,wy+.53,ivory,.049);
  const shelter:Ring=[[73.49,1529.38],[73.8,1528.31],[74.7,1528.57],[74.4,1529.64]];
  const hy=art.floor(74.1,1529)+.11;
  pad(art,shelter,hy,'#989b80','#c5b8a0');
  art.prism(shelter,hy,.54,'#b8b395','#cac3ab');
  const pavilion:Ring=[[74.79,1528.61],[75.04,1527.96],[74.02,1527.56],[73.78,1528.21]];
  const py=art.floor(74.4,1528.02)+.09;
  pad(art,pavilion,py,'#a19b81','#bdb399');
  art.prism(pavilion,py,.38,'#adb19a','#d8cab0');
  for(const [x,z] of [[72.33,1529.78],[72.40,1531.53],[70.50,1525.9],[74.38,1528.65]])art.uplight(x,z,2.35,7);
  yield;

  const steps:Ring=[[76.83,1513.89],[74.10,1514.8],[74.02,1518.68],[72.86,1520.31],[69.84,1522.30],
    [71.43,1522.31],[72.27,1524.03],[73.04,1527.25],[74.8,1528.12],[76.54,1529.49],[77.45,1530.72]];
  stairsOnSlope(art,steps,.48);
  eastSteps(art,q,-.16,-1.09,.72,.153,.36,y-.153,'#a7604e',4);
  const terrace:Ring=[[71.95,1529.63],[72.99,1529.07],[73.45,1530.36],[72.73,1531.53],[71.95,1532.17]];
  art.grade(terrace,.078,'#b1a68e');
  railings(art,[...terrace,terrace[0]],.207,'#7f8578');
  const rocks:Ring=[[69.74,1525.16],[69.96,1527.11],[68.27,1528.63],[69.12,1530.13],
    [69.38,1531.58],[69.85,1532.62],[73.68,1532.98],[75.77,1527.35],[74.43,1524.56]];
  for(const [i,[x,z]] of rocks.entries()){
    const low=art.floor(x,z),radius=.23+(i%4)*.066;
    art.rock(x,z,radius,.14+(i%3)*.07,low,'#8e8270',i*.79);
    art.rock(x+.25,z-.12,radius*.70,.087,low,'#a5977e',i*.53);
  }
}

function* qutbShahiIdgah(art:SiteArt){
  // The 25 m qibla wall sits immediately north of Idgah Baoli.
  const q=yard(art,-742.46,125.75,-Math.PI/2+.039);
  const base=q.grade(0,0)+.10;
  const lime='#e9dfc7',molding='#d2c5a9',ashlar='#9c9990';
  q.box(0,0,2.48,.31,.465,base,lime);
  q.box(0,0,2.51,.355,.042,base+.460,molding);
  q.box(0,0,2.51,.366,.026,base+.502,lime);
  for(let i=-3;i<=3;i++){
    const u=i*.303,central=i===0;
    const [x,z]=q.at(u,.162),[a,b]=q.at(u,.176),[c,d]=q.at(u,.187);
    const width=central?.253:.216,height=central?.397:.338;
    art.arch(x,z,base+.025,width,height,q.angle,'#c3b69c');
    art.arch(a,b,base+.052,width*.83,height*.83,q.angle,'#f6e8c7');
    art.arch(c,d,base+.056,width*.65,height*.73,q.angle,'#b1a489');
    for(const sign of [-1,1]){
      const [mx,mz]=q.at(u+sign*.083,.182);
      art.ellipsoid(mx,mz,base+.392,.019,.019,.009,molding,q.angle);
    }
  }
  for(const u of [-1.19,1.19]){
    const [x,z]=q.at(u,0);
    art.cylinder(x,z,.173,.507,base,ashlar,20,.169);
    art.cylinder(x,z,.177,.038,base+.501,molding,20);
    art.dome(x,z,.176,.158,base+.539,lime);
    art.cylinder(x,z,.013,.044,base+.685,brass,8,.007);
  }
  for(let i=0;i<44;i++){
    const u=(i-21.5)*.049;
    q.box(u,.137,.028,.035,.054,base+.525,lime);
    q.box(u,-.137,.028,.035,.054,base+.525,lime);
  }
  for(const u of [-.96,-.65,-.32,0,.32,.65,.96]){
    const [x,z]=q.at(u,.11);
    art.cylinder(x,z,.021,.083,base+.54,lime,9,.013);
  }
  wideSteps(art,q,0,.245,.205,.106,.22,base-.05,molding,5);
  yield;
}

export const additionalHeritageBuilders:Record<AdditionalHeritageKey,Builder> = {
  'additional-heritage:asman-garh':asmanGarh,
  'additional-heritage:bella-vista':bellaVista,
  'additional-heritage:shahi-masjid':shahiMasjid,
  'additional-heritage:yousufain':yousufain,
  'additional-heritage:pahadi-shareef':pahadiShareef,
  'additional-heritage:khairatabad-mosque':khairatabad,
  'additional-heritage:toli-masjid':toliMasjid,
  'additional-heritage:qutb-shahi-idgah':qutbShahiIdgah,
};

