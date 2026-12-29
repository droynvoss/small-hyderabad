import { neighbourhoodTemple, vimana } from './shrine-tower';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { compoundWall, courtPaving, gardenTree, plantedBed, shrub, stoneWalk } from './alwal-scenery';
import { annsWalk, holyWalk, kothaBund, loyolaWalk, oldBund } from './alwal-walks';
import type { AlwalKey } from './alwal-places';
import type { MapPoint } from './transit-data';
import raw from './alwal-survey.json';

const survey=raw as {
  holy:{center:MapPoint};joseph:{body:Ring};anns:Ring[];
  temple:Ring[];loyola:Ring[];loyolaPaths:Ring[];old:Ring;kotha:Ring;
};
const cream='#e8e3ce',wall='#d1ccb6',trim='#ede7d3',tile='#a37159',tileLight='#bd856a',plinth='#b8b8a4';
const rect=(x:number,z:number,w:number,d:number,angle=0):Ring=>{
  const c=Math.cos(angle),s=Math.sin(angle);
  return [[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>[x+a*c+b*s,z-a*s+b*c]);
};
const lowest=(art:SiteArt,p:Ring)=>Math.min(...p.map(([x,z])=>art.floor(x,z)));

function ridge(art:SiteArt,f:ReturnType<typeof frame>,y:number,rise:number,roof=tile) {
  const end=f.w*.5+.055,edge=f.d*.5+.07;
  const p=(x:number,z:number,h:number):Point3=>{const [a,b]=f.at(x,z);return [a,h,b];};
  for(const side of [-1,1]){
    art.surface([p(-end,side*edge,y),p(end,side*edge,y),p(end,0,y+rise),p(-end,0,y+rise)],side<0&&roof===tile?tileLight:roof);
    for(let i=0;i<=Math.floor(end*3.3);i++){
      const x=-end+(i+.5)*.57;if(x>=end)break;
      art.beam(p(x,side*edge,y+.014),p(x,0,y+rise+.014),.016,roof);
    }
    art.beam(p(-end,side*edge,y-.012),p(end,side*edge,y-.012),.049,trim);
    art.surface([p(side*end,-edge,y),p(side*end,edge,y),p(side*end,0,y+rise)],wall);
  }
  art.beam(p(-end,0,y+rise),p(end,0,y+rise),.047,roof);
}

function churchBody(art:SiteArt,outline:Ring,height:number,bays=true){
  const f=frame(outline), y=art.floor(f.x,f.z),base=lowest(art,outline)-.07;
  art.prism(outline,base,y+height-base,cream,wall);
  roofEdge(art,outline,y+.12,plinth,.071);
  roofEdge(art,outline,y+height-.023,trim,.071);
  ridge(art,f,y+height,height*.29);
  if(bays)for(const edge of walls(art,outline)){
    const count=Math.max(1,Math.floor(edge.length/.81));
    for(let i=0;i<count;i++){
      const [x,,z]=edge.point((i+.5)/count,y,.016),a=Math.atan2(edge.nx,edge.nz),width=Math.min(.40,edge.length*.35);
      art.arch(x,z,y+.30,width+.076,.62,a,trim);
      art.arch(x+edge.nx*.01,z+edge.nz*.01,y+.333,width,.55,a,i%3===0?'#85745d':'#5e7775',true,i%3===0?'lamp':'glass');
      art.box(x+edge.nx*.028,z+edge.nz*.028,.021,.014,.39,y+.337,'#d9d6c1',a);
      edge.ledge((i+.5)/count-width/edge.length*.58,(i+.5)/count+width/edge.length*.58,y+.29,y+.33,.067,'#c6c5ad');
    }
  }
  return y;
}

function entrance(art:SiteArt,x:number,z:number,angle:number,w:number,name:string,white=cream){
  const outline=rect(x,z,w,.15,angle),y=art.floor(x,z),f=frame(outline),front=edgeFacing(walls(art,outline),Math.sin(angle),Math.cos(angle));
  for(const k of [-1,1]){
    const [a,b]=f.at(k*(w*.5-.09),0),g=art.floor(a,b);
    art.box(a,b,.16,.218,.59,g,white,angle);
    art.box(a,b,.20,.25,.043,g+.58,trim,angle);
  }
  art.prism(outline,y+.48,.17,'#d1c7ad','#e3dac1');
  word(front,name,.5,y+.53,Math.min(.019,w/(name.length*5.1)),'#5d5a4d',false,.014);
}

function* holyTrinity(art:SiteArt){
  const [x,z]=survey.holy.center,a=-.088;
  const at=(u:number,v:number):MapPoint=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)];
  art.grade([at(-4.1,-2.42),at(3.85,-2.23),at(3.20,4.16),at(1.78,5.04),at(-3.23,4.94)],.02,'#939b70');
  churchBody(art,rect(...at(0,-.12),2.48,4.68,a),1.07);
  churchBody(art,rect(...at(0,-.54),4.28,1.44,a),1.12);
  const [tx,tz]=at(0,2.62), g=art.floor(tx,tz),tower=rect(tx,tz,1.50,1.60,a);
  art.prism(tower,g-.12,2.06,cream,trim);
  for(const h of [.12,.79,1.37,1.9])roofEdge(art,tower,g+h,trim,.08);
  const front=edgeFacing(walls(art,tower),0,1);
  const [fx,,fz]=front.point(.5,g,.021);
  const angle=Math.atan2(front.nx,front.nz);
  art.arch(fx,fz,g+.035,.70,.82,angle,'#c6c1a7');
  art.arch(fx+front.nx*.017,fz+front.nz*.017,g+.049,.56,.71,angle,'#655c4d');
  for(const edge of walls(art,tower)){
    const [a,,b]=edge.point(.5,g,.036), yaw=Math.atan2(edge.nx,edge.nz);
    for(const q of [-.14,.14]){
      const u=a+Math.cos(yaw)*q,v=b-Math.sin(yaw)*q;
      art.arch(u,v,g+1.36,.18,.42,yaw,'#647776');
      for(let i=0;i<4;i++)art.box(u+edge.nx*.011,v+edge.nz*.011,.145,.018,.027,g+1.40+i*.060,'#929b8b',yaw);
    }
  }
  for(const q of [-1,1])for(const k of [-1,1]){
    const [a,b]=at(q*.62,2.62+k*.66);
    art.box(a,b,.19,.19,1.99,g-.08,'#dedac7');
    art.cylinder(a,b,.121,.29,g+1.91,trim,4,.029);
    art.cylinder(a,b,.062,.18,g+2.18,trim,4,.006);
  }
  art.cylinder(tx,tz,.71,.14,g+1.94,'#cfcdbb',4,.63);
  art.cylinder(tx,tz,.51,.55,g+2.01,'#d8d4c0',4,.035);
  art.box(tx,tz,.042,.048,.16,g+2.54,'#a9a293');
  art.box(tx,tz,.144,.038,.038,g+2.62,'#a9a293');
  yield;
  stoneWalk(art,holyWalk,.46);
  courtPaving(art,...at(0,3.60),1.61,.68,a);
  for(const [i,[u,v]] of [[-3.5,2.8],[2.8,3.4],[-3.37,-2.1],[2.89,-1.82],[-2.6,4.59],[2.45,4.47]].entries()){
    const [x,z]=at(u,v);
    gardenTree(art,x,z,.84+i%3*.21,i+3,i===4?'palm':'shade');
  }
  for(const u of [-.86,.86]){
    art.uplight(...at(u,3.28),3.8,8);
    plantedBed(art,...at(u*1.55,4.37),.34,.71,u>0?31:41);
  }
  compoundWall(art,[at(-5.8,5.12),at(-4.47,5.31)]);
  compoundWall(art,[at(-3.26,5.31),at(2.25,5.12),at(4.2,4.24)],.25);
  poleLight(art,...at(-2.8,5.08),.54);
}

function* stJoseph(art:SiteArt){
  const outline=survey.joseph.body,f=frame(outline);
  const front=edgeFacing(walls(art,outline),-.19,.99),angle=Math.atan2(front.nx,front.nz);
  const y=art.floor(f.x,f.z),low=lowest(art,outline)-.06;
  art.prism(outline,low,y+.65-low,'#dcded0','#b7beb1');
  ridge(art,f,y+.58,.12,'#869389');
  const base=front.point(.5,y,0);
  const [x,,z]=base;
  const facade='#e7e6d8',trim='#a4b6ad',cap='#655961',wood='#805c43';
  front.panel(.008,.992,y+.02,y+.73,facade,'solid',.035);
  front.ledge(.006,.994,y+.403,y+.45,.145,'#bdc4b5');
  front.ledge(.007,.993,y+.708,y+.738,.067,cap);
  art.surface([front.point(.13,y+.728,.041),front.point(.35,y+.854,.041),front.point(.65,y+.854,.041),front.point(.87,y+.728,.041)],facade);
  const center=[front.point(.34,y+.68,.085),front.point(.66,y+.68,.085),front.point(.65,y+1.05,.085),
    front.point(.50,y+1.16,.085),front.point(.35,y+1.05,.085)] as Point3[];
  art.surface(center,'#e1e3d5');
  art.beam(front.point(.35,y+1.05,.087),front.point(.5,y+1.16,.087),.029,cap);
  art.beam(front.point(.5,y+1.16,.087),front.point(.65,y+1.05,.087),.029,cap);
  for(const t of [.37,.63]){
    front.panel(t-.024,t+.024,y+.43,y+1.047,trim,'solid',.095);
    for(let i=0;i<13;i++)front.panel(t-.024,t+.024,y+.45+i*.045,y+.456+i*.045,'#bcc8bd','solid',.097);
  }
  for(const [i,t] of [.12,.30,.50,.70,.88].entries()){
    const w=i===2?.092:.055;
    front.panel(t-w,t+w,y+.035,y+.396,'#c4b49b','solid',.046);
    front.panel(t-w+.011,t+w-.011,y+.039,y+.383,wood,'solid',.050);
    front.panel(t-.004,t+.004,y+.05,y+.37,'#594536','solid',.052);
  }
  for(const t of [.25,.75]){
    const [a,,b]=front.point(t,y,.052);
    art.arch(a,b,y+.449,.237,.208,angle,'#b1bfb3');
    art.arch(a+front.nx*.004,b+front.nz*.004,y+.46,.187,.173,angle,'#758077',true,'glass');
  }
  for(const [radius,color,offset] of [[.103,'#a9b8ad',.056],[.080,'#566c67',.061]] as const){
    const circle=Array.from({length:20},(_,i)=>{
      const a=i*Math.PI/10;
      return front.point(.5+radius*Math.cos(a)/front.length,y+.555+radius*Math.sin(a),offset);
    });
    art.surface(circle,color,'glass');
  }
  art.box(x+front.nx*.105,z+front.nz*.105,.04,.038,.296,y+.784,'#916156',angle);
  art.box(x+front.nx*.109,z+front.nz*.109,.208,.038,.049,y+.977,'#916156',angle);
  const [sx,,sz]=front.point(.50,y,.012);
  art.box(sx,sz,.23,.235,.096,y+1.13,'#c5cabc',angle);
  art.cylinder(sx,sz,.049,.15,y+1.22,'#d5cbc0',8,.025);
  art.cylinder(sx,sz,.029,.042,y+1.365,'#b19580',8,.023);
  for(const sign of [-1,1]){
    const tip=front.point(.5+sign*.026,y+1.40,.012);
    art.beam([sx,y+1.34,sz],tip,.016,'#d4c7b7');
  }
  const [tx,,tz]=front.point(.96,y,.02),ground=art.floor(tx,tz);
  for(const [i,level] of [.18,.63,1.04,1.41].entries()){
    art.cylinder(tx,tz,.34-i*.013,.075,ground+level,'#cbd0c4',16);
    if(i<3)for(const t of [0,2.094,4.188])
      art.cylinder(tx+.237*Math.cos(t),tz+.237*Math.sin(t),.037,.44,ground+level+.067,'#dce0d3',7);
  }
  art.box(tx,tz,.026,.032,.183,ground+1.47,'#adb59e',angle);
  art.box(tx,tz,.156,.03,.026,ground+1.57,'#adb59e',angle);
  word(front,'ST JOSEPHS',.16,y+.665,.016,'#776a52',false,.045);
  const walk:Ring=[front.point(.51,y,.23),front.point(.51,y,.88),front.point(.49,y,1.46)].map(([x,,z])=>[x,z]);
  stoneWalk(art,walk,.43);
  const [cx,,cz]=front.point(.51,y,.47);
  courtPaving(art,cx,cz,Math.min(2.16,front.length*.9),.52,angle);
  for(const t of [.23,.82]){
    const [a,,b]=front.point(t,y,.73);
    art.uplight(a,b,2.5,7);shrub(art,a,b,.135,t>.5?21:20,true);
  }
  for(const [i,[u,v]] of [[-2.24,-.9],[1.93,-.9],[2.2,1.56]].entries())gardenTree(art,...f.at(u,v),.75+i*.15,i+6);
  yield;
}

function academic(art:SiteArt,outline:Ring,height:number,name:string,style:'convent'|'college'|'library',roof='#c2b59d'){
  const f=frame(outline), y=art.floor(f.x,f.z), base=lowest(art,outline)-.08;
  const wallsColor=style==='convent'?'#d9b998':style==='library'?'#c4b99e':'#ddd1af';
  const fascia=style==='convent'?'#e7ccb0':'#e3d9bf',band=style==='convent'?'#b48b75':'#a3a491';
  art.prism(outline,base,y+height-base,wallsColor,roof);
  roofEdge(art,outline,y+height-.010,fascia,.064);
  const faces=walls(art,outline),front=edgeFacing(faces,style==='library'?.4:0,1);
  const floors=Math.max(1,Math.round(height/.34)),step=height/floors;
  for(const [j,edge] of faces.entries()){
    if(edge.length<.43)continue;
    const bays=Math.max(1,Math.round(edge.length/(style==='library'?.6:.47)));
    for(let row=0;row<floors;row++){
      const h=y+row*step;
      for(let bay=0;bay<bays;bay++){
        const l=(bay+.18)/bays,r=(bay+.82)/bays,mid=(l+r)*.5;
        edge.panel(l,r,h+step*.28,h+step*.80,'#61706a','glass',.025);
        edge.panel(mid-.009/edge.length,mid+.009/edge.length,h+step*.28,h+step*.80,fascia,'solid',.036);
        edge.ledge(l-.017/bays,r+.017/bays,h+step*.80,h+step*.91,.080,band);
        if((j*11+row*7+bay*13)%21===3)edge.panel(l+.023/bays,mid,h+step*.32,h+step*.73,'#d8aa75','lamp',.029);
      }
      edge.ledge(.01,.99,h+.028,h+.058,.023,fascia);
    }
  }
  if(name){
    front.panel(.23,.77,y+.025,y+.31,'#686a5d','glass',.032);
    front.ledge(.19,.81,y+.31,y+.39,.41,fascia);
    for(const t of [.21,.79]){
      const [x,,z]=front.point(t,y,.33),g=art.floor(x,z);
      art.box(x,z,.075,.076,Math.max(.23,y+.33-g),g,fascia);
      art.uplight(x,z,3.4,6);
    }
    word(front,name,.5,y+.40,Math.min(.037,front.length*.68/(name.length*5.1)),'#655d51',false,.051);
  }
}

function* stAnns(art:SiteArt){
  for(const [i,outline] of survey.anns.entries()){
    academic(art,outline,[1.35,.93,1.07,1.19,.59,.68,.62][i],i===0?'ST ANNS':i===1?'JUNIOR COLLEGE':'','convent');
    yield;
  }
  const field:Ring=[[577.40,-1237.6],[581.30,-1238.9],[584.2,-1241.4],[586.6,-1239.9],[584.6,-1237.8],[580.40,-1235.0]];
  art.grade(field,.025,'#ad9e7d');
  stoneWalk(art,annsWalk,.38);
  art.path([[588.44,-1235],[590.28,-1234.8],[592.07,-1233.4]],.43,.038,'#b6a58a');
  entrance(art,592.02,-1233.42,.59,1.13,'ST ANNS');
  compoundWall(art,[[588.44,-1235.8],[591.12,-1234.66],[591.56,-1233.91]],.23);
  for(const [i,[x,z]] of [[571.68,-1236.5],[573.22,-1233.62],[579.61,-1230.61],[585.48,-1233.02],[587.56,-1232.16],[589.56,-1234.27]].entries())
    gardenTree(art,x,z,.77+i%3*.14,21+i,i===4?'flower':'shade');
  for(const [x,z] of [[580.68,-1232.18],[584.67,-1230.67],[591.09,-1233.73]])poleLight(art,x,z,.59);
}

function* venkateswara(art:SiteArt){
  const main=survey.temple[0],f=frame(main),cx=f.x,cz=f.z,y=art.floor(cx,cz);
  const front=edgeFacing(walls(art,main),-1,0);
  const [gx,,gz]=front.point(.49,y,.22),angle=Math.atan2(front.nx,front.nz);
  courtPaving(art,468.05,-1113.68,1.59,2.10,.20,'#c5bba7');
  for(const [i,p] of survey.temple.entries()){
    const h=i===0?.46:i===2?.40:i===6?.62:.28+(i%3)*.08,base=lowest(art,p)-.045;
    art.prism(p,base,h,i===0?'#e8d0a4':i===6?'#c2ac87':'#d8c9a9',i===1||i===2?'#7299aa':'#bfb395');
    if(i===0||i===1||i===6){
      const {x,z}=frame(p);
      vimana(art,x,z,base+h,i===0?.46:i===1?.52:.68,i===6?0:.17,i===0?'#e6b343':i===1?'#488d90':'#ba6a45','#f8da97',i===0?4:3);
    }
    if(i===3||i===4||i===7){
      const side=edgeFacing(walls(art,p),-1,0);
      for(const t of [.18,.5,.82]){
        const [u,,v]=side.point(t,0,.01);
        art.arch(u,v,base+.075,side.length*.23,h-.105,Math.atan2(side.nx,side.nz),'#6c5841',false);
      }
    }
    roofEdge(art,p,base+h-.021,i===0?'#eddbaf':'#a9ae99',.058);
    yield;
  }
  const g=art.floor(gx,gz);
  art.box(gx,gz,1.14,.76,.20,g-.04,'#b2a283',angle);
  art.box(gx,gz,1.01,.64,.42,g+.14,'#dbc29b',angle);
  const tiers=['#ddbf94','#cfad81','#e3c097','#ceb08b','#d8bb8c'];
  for(let row=0;row<5;row++){
    const half=.53-row*.072,height=g+.51+row*.142;
    art.box(gx,gz,2*half,.58-row*.062,.129,height,tiers[row],angle);
    art.box(gx,gz,2*half+.068,.63-row*.062,.037,height+.106,'#eadeaf',angle);
    for(let n=-2;n<=2;n++){
      const u=n*half*.32,s=.31-row*.031;
      const x=gx+Math.cos(angle)*u+front.nx*s,z=gz-Math.sin(angle)*u+front.nz*s;
      art.arch(x,z,height+.009,.085,.095,angle,n%2===0?'#758a76':'#b98277',false);
      art.cylinder(x,z,.025,.054,height+.020,'#d4bd91',6,.020);
      art.cylinder(x,z,.019,.026,height+.077,'#dfc7a5',6);
    }
  }
  art.dome(gx,gz,.22,.108,g+1.20,'#dbc28d',false);
  for(let i=-2;i<=2;i++)art.cylinder(gx+Math.cos(angle)*i*.076,gz-Math.sin(angle)*i*.076,.025,.062,g+1.284,'#b49950',9,.007);
  art.arch(gx+front.nx*.34,gz+front.nz*.34,g+.065,.42,.41,angle,'#71664b',false);
  front.ledge(.13,.87,y+.26,y+.318,.33,'#b78072');
  const [a,b]=[468.44,-1113.53],low=art.floor(a,b);
  art.box(a,b,.23,.24,.074,low+.044,'#a19779');
  art.cylinder(a,b,.027,.63,low+.12,'#c3a262',9,.014);
  art.dome(a,b,.038,.070,low+.71,'#d6b467');
  // The old generic U-shaped building buried the entrance court.
  art.grade([[466.57,-1115.03],[467.95,-1114.78],[468.3,-1113.22],[466.25,-1112.88]],.036,'#dac8aa');
  stoneWalk(art,[[466.57,-1115.16],[gx,gz]],.38);
  for(const [u,v] of [[466.85,-1113.45],[467.13,-1114.02]]){
    const floor=art.floor(u,v);
    art.box(u,v,1.07,.38,.084,floor,'#aea18c',.18);
    for(const k of [-2,-1,0,1,2])for(const sign of [-1,1]){
      const dx=k*.23,dz=sign*.132;
      art.cylinder(u+.984*dx+.179*dz,v-.179*dx+.984*dz,.033,.29,floor+.08,'#daba89',8);
    }
    art.box(u,v,1.14,.42,.06,floor+.365,'#af684a',.18);
    yield;
  }
  compoundWall(art,[[466.51,-1114.76],[466.18,-1112.87],[467.81,-1112.53],[469.55,-1112.27],[471.19,-1112.34],[471.37,-1116.72],[469.25,-1116.97],[469,-1115.7],[466.58,-1116.12],[466.54,-1115.49]],.19,'#d8b480');
  gardenTree(art,467.72,-1112.97,.83,114,'flower');
  gardenTree(art,470.95,-1114.98,.92,96);
  gardenTree(art,468.92,-1112.64,.72,54,'palm');
  for(const [i,[x,z]] of [[467.95,-1113.37],[468.64,-1113.17],[469.56,-1113.41]].entries())shrub(art,x,z,.103,51+i,true);
  art.uplight(gx+front.nx*.58,gz+front.nz*.58,2.1,8);
}

function* loyola(art:SiteArt){
  const roofTints=['#8b9d8e','#adb5a6','#acb9a7','#beb491','#98a594','#9cab96','#a8b59e'];
  for(const [i,outline] of survey.loyola.entries()){
    const h=[1.49,1.36,1.18,.91,.71,1.15,.90,1.14,1.04,.63,.91,.92][i];
    academic(art,outline,h,i===0?'LOYOLA ACADEMY':i===1?'LIBRARY':'',i===1?'library':'college',roofTints[i%roofTints.length]);
    yield;
  }
  for(const [i,path] of survey.loyolaPaths.entries()){
    art.path(path,i===0?.38:.31,.037,'#b4a994');yield;
  }
  const main=survey.loyola[0],front=edgeFacing(walls(art,main),.51,.86),facing=Math.atan2(front.nx,front.nz);
  const [ax,,az]=front.point(.50,0,.12),yg=art.floor(ax,az);
  const portico=rect(ax,az,.83,.46,facing);
  art.prism(portico,yg+.7,.17,'#dcd1bd','#a6b1a1');
  art.arch(ax+front.nx*.24,az+front.nz*.24,yg+.17,.65,.55,facing,'#efe3c8',false);
  art.arch(ax+front.nx*.255,az+front.nz*.255,yg+.19,.47,.42,facing,'#69817b',false,'glass');
  for(let i=0;i<4;i++){
    const step=.28+i*.10;
    art.box(ax+front.nx*step,az+front.nz*step,1.04,.15,.16-i*.037,yg,'#bcb9aa',facing);
  }
  const [ex,ez]=[240.66,-1114.48],ey=art.floor(ex,ez);
  for(const side of [-1,1]){
    art.box(ex+side*.67,ez,.26,.29,.66,ey,'#b1876c',-.45);
    art.box(ex+side*.67,ez,.34,.35,.075,ey+.64,'#d4cbb1',-.45);
  }
  const gate=rect(ex,ez,1.66,.237,-.45);
  art.prism(gate,ey+.68,.145,'#557996','#65879e');
  word(edgeFacing(walls(art,gate),-.35,.94),'LOYOLA ACADEMY',.5,ey+.74,.017,'#ede8d5',false,.015,'lamp');
  const plaza:MapPoint=[221.9,-1124.26];
  courtPaving(art,...plaza,1.87,2.09,-.51);
  stoneWalk(art,loyolaWalk,.42);
  const grounds:Ring=[[204.11,-1138.3],[209.7,-1135.8],[206.56,-1129.78],[201.12,-1132.5]];
  const f=frame(grounds);
  art.grade(grounds,.028,'#9d9f73');
  const line=rect(f.x,f.z,f.w*.87,f.d*.83,f.angle);
  art.path([...line,line[0]],.024,.038,'#e1d5b2');
  art.path([f.at(0,-f.d*.41),f.at(0,f.d*.41)],.020,.038,'#e1d5b2');
  const circle=oval(f.x,f.z,.54,.54,18);
  art.path([...circle,circle[0]],.018,.039,'#e1d5b2');
  for(const [i,[x,z]] of [[214.49,-1111.35],[218.28,-1121.05],[220.54,-1123.07],[223.74,-1124.24],[225.11,-1121.22],[227.18,-1121.68],[224.9,-1129.59],[230.74,-1126.45],[213.41,-1129.69],[210.37,-1128.4]].entries()){
    gardenTree(art,x,z,.82+i%4*.19,141+i,i%3===1?'flower':'shade');
    if(i%2===0)poleLight(art,x+.32,z+.20,.61);
  }
  plantedBed(art,222.28,-1124.66,.38,.35,93);
  for(const [i,p] of [[225.76,-1120.97],[223.72,-1122.0],[219.60,-1121.45],[216.64,-1118.88],[217.44,-1119.34],[227.34,-1123.72],[226.80,-1124.1],[235.28,-1119.59],[236.34,-1118.4]].entries())
    shrub(art,...p as MapPoint,.15,253+i,i%3===0);
  const random=seededRandom(982);
  for(const [x,z] of [[237.10,-1117.49],[234.59,-1116.70],[237.52,-1115.94],[227.41,-1121.82],[216.33,-1122.25],[209.6,-1124.25],[209.4,-1132.46],[204.59,-1126.39],[211.38,-1128.45],[219.15,-1131.46],[219.1,-1127.22]]){
    if(!survey.loyola.some(ring=>pointInPolygon(x,z,ring)))gardenTree(art,x,z,.91+random()*.41,Math.floor(random()*129),random()<.20?'palm':'shade');
  }
}


function* lakeside(art:SiteArt,ring:Ring,bund:Ring,old:boolean){
  const tints=old?['#758758','#81936a','#819265']:['#778558','#698052','#85916b'];
  const c=middle(ring);
  for(let n=1;n<ring.length;n++){
    const [x,z]=ring[n-1],[a,b]=ring[n];
    if(Math.hypot(x-a,z-b)<.08)continue;
    const width=old?.24:.37;
    const near=([u,v]:MapPoint):MapPoint=>{
      const d=Math.hypot(u-c[0],v-c[1])||1;
      return [u+width*(u-c[0])/d,v+width*(v-c[1])/d];
    };
    art.grade([[x,z],[a,b],near([a,b]),near([x,z])],.022,tints[n%3]);
    if(n%8===0)yield;
  }
  art.path(bund,old?.48:.55,.047,old?'#c2a681':'#b09b7a');
  for(const [i,[x,z]] of bund.entries()){
    if(i%2===0&&i>0&&i<bund.length-1){
      const [a,b]=bund[i+1], h=Math.hypot(a-x,b-z),u=x+(b-z)/h*.38,v=z-(a-x)/h*.38;
      shrub(art,u,v,.14+i%3*.051,173+i);
      if(i%4===2)gardenTree(art,u-.32,v-.15,.75+i%3*.13,182+i);
    }
  }
  const plants=old
    ?[[399.13,-1086.3],[400.82,-1086.5],[398.37,-1082.45],[403.50,-1072.25],[413.24,-1065.6],[427.67,-1064.64],[430.66,-1071.97]]
    :[[481.64,-1157.86],[483.48,-1159.75],[486.64,-1160.1],[500.50,-1157.44],[506.59,-1144.25],[508.57,-1142.92],[501.87,-1132.42]];
  for(const [i,[x,z]] of plants.entries()){
    if(!pointInPolygon(x,z,ring))shrub(art,x,z,.19+(i%3)*.06,316+i);
  }
  if(!old){
    const [x,z]=[496.42,-1126.18],y=art.floor(x,z);
    art.box(x,z,1.38,1.29,.16,y-.02,'#b8af8e',-.16);
    art.box(x,z,.91,.84,.028,y+.13,'#768d78',-.16);
  }
}

export const alwalBuilders:Record<Exclude<AlwalKey,`alwal:mceme${string}`>,(art:SiteArt)=>Generator>={
  'alwal:hanuman':art=>neighbourhoodTemple(art,469.58,-1076.95,1.02,1.23,1.31,'#f2bf7c','#cd5227',4),
  'alwal:ganesh':art=>neighbourhoodTemple(art,469.27,-1075.6,1.26,.65,-.25,'#f5da9c','#21847e',3),
  'alwal:sai':art=>neighbourhoodTemple(art,467.06,-1065.08,2.23,.65,-.03,'#fff2da','#d99836',2),
  'alwal:devi':art=>neighbourhoodTemple(art,442.9,-1049.3,2.08,1.61,-.13,'#f5e9dc','#b5312b',4),
  'alwal:holy':holyTrinity,'alwal:joseph':stJoseph,'alwal:anns':stAnns,'alwal:temple':venkateswara,'alwal:loyola':loyola,
  'alwal:old':art=>lakeside(art,survey.old,oldBund,true),'alwal:kotha':art=>lakeside(art,survey.kotha,kothaBund,false),
};
export { oldBund, kothaBund };
