import { doorOn, flutedColumn, gable, wideSteps, yard } from './heritage-district-kit';
import { poleLight, roofEdge, walls, word } from './hitec-facade';
import { type Ring, type SiteArt } from './site-model-kit';
import { block, roof } from './streetscape-model-kit';
import { along, greens, railings, visitors, walk } from './southeast-art';
import plans from './southeast-survey.json';

function archArcade(art:SiteArt,line:Ring,bayWidth:number,high:number,stone:string,recess=true) {
  along(line,bayWidth,([x,z],heading,i)=>{
    const q=yard(art,x,z,heading),y=q.grade(0,0)+.075,half=bayWidth*.5;
    q.box(0,0,bayWidth+.038,.41,.083,y+high-.061,stone);
    q.box(0,0,bayWidth+.037,.51,.043,y+high+.025,'#b5a889');
    for(const x of [-half,half])q.box(x,0,.123,.45,high-.062,y,stone);
    const width=half-.05;
    const rise=.24*high,spring=.62*high;
    for(let step=0;step<8;step++){
      const from=step/8,to=(step+1)/8;
      const a=-width+2*width*from,b=-width+2*width*to;
      const curve=(t:number)=>spring+rise*Math.sin(Math.PI*t)**.72;
      for(const v of [-.22,.22]){
        art.surface([q.point(a,v,y+curve(from)),q.point(b,v,y+curve(to)),q.point(b,v,y+high-.047),
          q.point(a,v,y+high-.047)],stone);
      }
      art.surface([q.point(a,-.22,y+curve(from)),q.point(b,-.22,y+curve(to)),
        q.point(b,.22,y+curve(to)),q.point(a,.22,y+curve(from))],'#867d6b');
    }
    if(recess)q.box(0,-.184,bayWidth-.10,.047,high-.11,y,'#817765');
    if(i%9===4)q.box(.02,.155,.046,.032,.032,y+high-.13,'#e8c796','lamp');
  });
}

function minaret(art:SiteArt,x:number,z:number,y:number) {
  const tau=Math.PI*2,sand='#a08e73',shade='#8b7b65',rim='#beaa8a';
  art.cylinder(x,z,.192,.18,y,sand,8);
  art.cylinder(x,z,.135,1.28,y+.17,sand,12,.105);
  for(let i=0;i<12;i++){
    const a=i/12*tau;
    art.beam([x+.136*Math.cos(a),y+.19,z+.136*Math.sin(a)],[x+.106*Math.cos(a),y+1.45,z+.106*Math.sin(a)],.014,
      i%2===0?rim:shade);
  }
  for(const [bottom,radius] of [[1.42,.166],[1.83,.147]]){
    art.profile(x,z,y+bottom,[[radius*.72,0],[radius,.06],[radius,.095],[radius*.88,.12]],rim,16);
    art.cylinder(x,z,radius*.65,.28,y+bottom+.09,sand,12,radius*.61);
    for(let i=0;i<8;i++){
      const a=i/8*tau,u=x+Math.cos(a)*radius*.88,v=z+Math.sin(a)*radius*.88;
      art.cylinder(u,v,.013,.112,y+bottom+.083,'#c4ae90',6);
    }
    art.cylinder(x,z,radius,.022,y+bottom+.185,rim,16);
  }
  art.dome(x,z,.100,.165,y+2.18,rim);
  art.profile(x,z,y+2.332,[[.024,0],[.014,.038],[.025,.057],[0,.094]],'#b99763',10);
}

function* hayatBakshi(art:SiteArt){
  const q=yard(art,1423.43,878.03,1.719),ground=q.grade(0,0);
  const base=ground+.39,ivory='#d5c5ac',aged='#b0a08a',ashlar='#b5a58a';
  const terrace:Ring=[[1420.47,875.00],[1429.21,876.24],[1428.55,881.85],[1419.86,880.71]];
  art.grade([[1418.99,873.89],[1434.33,875.63],[1433.38,883.94],[1418.38,882.22]],.061,'#aba184');
  const toe=Math.min(...terrace.map(p=>art.floor(...p)))-.066;
  art.prism(terrace,toe,base-toe,ashlar,'#c2b49a');
  roofEdge(art,terrace,base,'#d5c5a4',.063);
  const shell=q.rectangle(0,-.12,3.07,1.79);
  art.prism(shell,base-.025,.98,ivory,'#a6a18c');
  roofEdge(art,shell,base+.98,'#cbb998',.087);
  const front=walls(art,shell)[0];
  for(let i=0;i<5;i++){
    const t=(i+.5)/5;
    const [x,,z]=front.point(t,0,.032);
    doorOn(art,front,t,base+.032,.474,.698,'#b69f81','#615c51','pointed',false);
    doorOn(art,front,t,base+.056,.315,.559,'#716758','#494942','pointed',false);
    front.ledge(t-.106,t-.092,base+.05,base+.804,.078,aged);
    front.ledge(t+.089,t+.103,base+.05,base+.804,.078,aged);
    front.ledge(t-.069,t+.070,base+.789,base+.818,.073,aged);
    for(let bars=-3;bars<=3;bars++){
      const width=bars*.042/front.length,high=base+.655-Math.abs(bars)*.039;
      art.beam(front.point(t+width,base+.09,.079),front.point(t+width,high,.079),.011,'#8d8876');
    }
    for(const h of [.18,.29,.40,.51])art.beam(front.point(t-.165/front.length,base+h,.082),
      front.point(t+.165/front.length,base+h,.082),.009,'#8d8876');
    if(i%2===0)art.glow(x+.12,z,base+.42,1.8,2.8);
  }
  for(const u of [-1.43,1.43]){
    minaret(art,...q.at(u,-.81),base+.140);
    q.box(u,-.81,.333,.339,.16,base+.035,'#ab9c82');
  }
  for(let i=0;i<=31;i++){
    const u=(i/31-.5)*2.90;
    q.box(u,-.965,.047,.056,.113,base+.97,ivory);
    if(i%5===0){
      q.box(u,-.963,.079,.083,.22,base+.961,'#ac987e');
      art.dome(...q.at(u,-.962),.042,.055,base+1.18,'#b4a184',false);
    } else {
      q.box(u,-.961,.040,.055,.075,base+1.095,'#b5a38a');
      q.box(u,-.962,.033,.061,.025,base+1.151,'#c1af94');
    }
  }
  for(const side of walls(art,shell).slice(1)){
    side.ledge(0,1,base+.861,base+.915,.048,aged);
    for(const t of [.25,.50,.75])doorOn(art,side,t,base+.34,.205,.378,'#b9ac94','#7d745f','pointed');
  }
  wideSteps(art,q,0,-1.83,2.36,.39,.71,base-.39,'#b3a18a',7);
  const cistern=yard(art,1426.61,878.46,.15);
  art.prism(cistern.rectangle(0,0,1.05,.55),base+.009,.076,'#ad9e83','#a89c83',[cistern.rectangle(0,0,.88,.39)]);
  art.prism(cistern.rectangle(0,0,.87,.38),base+.015,.016,'#7e9386','#7e9286');
  for(let i=0;i<3;i++)cistern.box(-.39+i*.07,0,.073,.36,.046-i*.012,base+.027,'#a59781');
  for(const [x,z] of [[1424.67,876.78],[1424.53,879.66],[1428.72,877.38],[1428.37,880.48]] as Ring)
    art.uplight(x,z,3.1,6);
  yield;

  for(const [i,wing] of plans.mosque.wings.entries()){
    const {p}=wing;
    const v=block(art,{p:p as Ring,h:.44},'#a89b81','#a99d80',[.18,i%2?.99:-.99]);
    roof(art,v,'#bcae91',false);
  }
  const outer:Ring=[[1419.63,872.84],[1426.69,873.77],[1433.82,874.74],[1434.56,875.12],[1434.02,878.70]];
  const south:Ring=[[1433.86,880.08],[1433.45,884.20],[1426.45,883.20],[1418.81,882.21],[1419.60,875.39]];
  // The measured bands are low masonry rooms. Their gallery faces the open enclosure.
  for(const line of [outer,south]){
    // Keep the north gallery on the courtyard side of the row of rooms.
    const gallery:Ring=line===outer?[[1419.68,873.77],[1426.69,874.68],...line.slice(2)]:line;
    art.path(gallery,.83,.083,'#9b8e74');
    const inside:Ring=gallery.map(([x,z])=>[x+(1426-x)*.016,z+(879-z)*.04]);
    archArcade(art,inside,.51,.43,'#b3a48a');
    yield;
  }
  const east=yard(art,1433.91,879.41,1.72),ey=east.grade(0,0);
  east.box(0,0,1.36,.59,.070,ey+.82,'#b5a587');
  archArcade(art,[east.at(-.63,0),east.at(.63,0)],1.24,.82,'#aa9d85',false);
  const approach:Ring=[[1433.77,879.51],[1431.73,879.27],[1429.51,878.94],[1428.61,878.81]];
  walk(art,approach,.58,'#baab90');
  for(const [x,z] of [[1432.91,879.96],[1430.88,880.81],[1421.33,874.90],[1430.39,876.77]] as Ring)
    poleLight(art,x,z,.40);
  for(const [i,[x,z]] of ([[1420.83,881.52],[1421.41,875.57],[1429.53,877.66],[1431.16,877.42],
    [1432.24,881.50],[1431.23,882.41],[1428.83,881.94],[1422.76,874.88]] as Ring).entries())
    art.tree(x,z,.51+i%4*.09,greens[i%4]);
}

function* trinetra(art:SiteArt){
  const [main,...service]=plans.temple.parts;
  const p=main.p as Ring;
  art.grade([[1181.78,908.68],[1185.05,908.99],[1184.62,913.02],[1181.36,912.44]],.069,'#b8a485');
  for(const [i,part] of service.entries()){
    const wing=block(art,{p:part.p as Ring,h:part.h},'#bdb099','#9c8c77',[1,.2]);
    roof(art,wing,'#c2b194',false);
    if(i===0)doorOn(art,wing.front,.54,wing.grade+.07,.25,.18,'#b7a17e','#807571');
  }
  const body=block(art,{p,h:.39},'#cbc2ae','#ba987c',[0,1]);
  body.front.ledge(.02,.98,body.grade+.095,body.grade+.159,.041,'#a17b6b');
  doorOn(art,body.front,.5,body.grade+.097,.323,.295,'#dbc594','#655955','scallop');
  const porch=yard(art,1183.25,911.51,.12),py=porch.grade(0,0);
  for(const u of [-.97,-.59,.59,.97])for(const v of [0,.49])
    flutedColumn(art,...porch.at(u,v),py+.064,.45,.047,'#cfc7b1','#b38b70');
  porch.box(0,.23,2.20,1.08,.062,py+.526,'#a08975');
  gable(art,porch,0,.21,2.45,1.24,py+.57,.245,'#ac7965','#9f705e',.41);
  porch.box(0,.78,.92,.05,.142,py+.408,'#6f6252');
  word(walls(art,porch.rectangle(0,.78,.92,.05))[2],'TRINETRA',.50,py+.466,.023,'#ebd3a5',false,.01,'lamp');
  const crest=yard(art,1183.51,909.89,.12);
  const c=body.top+.026;
  for(let level=0;level<4;level++){
    const size=1-level*.167,h=c+level*.096;
    crest.box(0,0,.48*size,.47*size,.076,h,level%2?'#c7bda1':'#d7c9ab');
    crest.box(0,0,.51*size,.50*size,.020,h+.071,'#c6aa7e');
    for(const t of [-.13,0,.13]){
      art.ellipsoid(...crest.at(t*size,.235*size),h+.049,.029,.052,.028,
        ['#a78769','#beb491','#9e9a80'][(level+(t===0?1:0))%3]);
    }
  }
  art.dome(...crest.at(0,0),.099,.103,c+.365,'#d4bb84',false);
  art.cylinder(...crest.at(0,0),.017,.080,c+.453,'#bfa160',8,.005);
  yield;

  const w:Ring=[[1181.77,909.04],[1181.18,913.64],[1181.19,916.05],[1182.17,916.43]];
  railings(art,w,.207,'#916b56');
  for(const [x,z] of [[1181.27,914.65],[1181.39,915.58],[1182.03,916.27],[1183.42,912.71]] as Ring){
    const p=art.floor(x,z);
    art.box(x,z,.122,.134,.242,p+.049,'#bea588');
    art.box(x,z,.146,.152,.033,p+.286,'#d8c9a1');
  }
  const approach:Ring=[[1182.20,917.11],[1182.43,915.55],[1182.74,914.02],[1183.18,912.12]];
  walk(art,approach,.49,'#b1a493');
  for(const [i,[x,z]] of ([[1181.86,911.22],[1184.56,908.59],[1184.19,912.31],[1184.7,914.46],
    [1181.74,913.64],[1182.94,916.47]] as Ring).entries())
    art.tree(x,z,.51+i%3*.18,greens[i%5]);
  art.uplight(1183.16,911.92,2.5,4.4);
  art.uplight(1184.12,910.92,2.2,2.6);
  poleLight(art,1182.95,914.64,.37);
  visitors(art,[[1182.72,913.26],[1182.55,914.31],[1183.20,912.03]]);
}

export const southeastHeritage={'southeast:mosque':hayatBakshi,'southeast:temple':trinetra};
