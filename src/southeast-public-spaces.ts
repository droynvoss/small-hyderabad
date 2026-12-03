import { poleLight, walls, word } from './hitec-facade';
import { gable, yard } from './heritage-district-kit';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import { pointInPolygon } from './geo.mjs';
import { along, bench, cream, greens, litWalk, railings, signAt, visitors, walk } from './southeast-art';
import survey from './southeast-survey.json';

function plantAlong(art:SiteArt,route:Ring,spacing:number,offset:number){
  along(route,spacing,([x,z],heading,i)=>{
    const d=offset+(i%3-1)*.08,u=x-Math.sin(heading)*d,v=z+Math.cos(heading)*d;
    art.tree(u,v,.40+(i*7%6)*.081,greens[i%greens.length],i%8===3);
  });
}

function* mansoorabadLake(art:SiteArt){
  const walks:Ring[]=[
    [[1019.03,674.85],[1019.13,669.81],[1020.61,663.61],[1021.20,657.69],[1021.55,649.98],
      [1022.40,645.32],[1024.51,641.96],[1027.52,640.24],[1030.46,639.53]],
    [[1035.55,641.37],[1040.01,642.77],[1043.77,645.14],[1047.19,647.67],[1050.04,650.95],
      [1051.06,654.35],[1050.20,658.55],[1047.29,659.64],[1043.17,660.54],[1040.80,662.26],
      [1040.13,665.45],[1040.66,670.67]],
  ];
  for(const [i,route] of walks.entries()){
    walk(art,route,.42,'#b2a085');
    litWalk(art,route,5.5,i===0?.29:-.30);
    plantAlong(art,route,2.0,i===0?-.49:.56);
    along(route,8.2,([x,z],a)=>bench(art,x-Math.sin(a)*.38,z+Math.cos(a)*.38,a));
    yield;
  }
  const bank:Ring=[[1021.68,647.32],[1021.54,654.25],[1020.67,661.74],[1019.34,669.02],[1019.35,674.40]];
  railings(art,bank,.13,'#777c66');
  const wet=survey.lake.water as Ring;
  art.water(wet,.063,'#758f74');
  for(let i=0;i<55;i++){
    const x=1022+(i*107%290)/10,z=644+(i*183%305)/10;
    if(!pointInPolygon(x,z,wet))continue;
    const size=.21+(i%5)*.084;
    const tuft=oval(x,z,size,size*(.42+i%4*.13),11,i*.5);
    if(tuft.every(([u,v])=>pointInPolygon(u,v,wet))){
      art.grade(tuft,.069,i%2?'#819473':'#768b6d');
      for(let stem=0;stem<4;stem++){
        const xx=x+(stem-1.5)*size*.27,zz=z+Math.cos(i*5+stem)*size*.23,y=art.floor(xx,zz)+.075;
        art.beam([xx,y,zz],[xx+.021,y+.052+stem*.020,zz-.012],.009,'#8c9162');
      }
    }
  }
  const weir=yard(art,1032.63,642.54,.165),y=weir.grade(0,0);
  weir.box(0,0,1.10,.42,.107,y+.055,'#a6a28b');
  for(const u of [-.39,0,.39])weir.box(u,0,.051,.43,.185,y+.083,'#b8b09a');
  walk(art,[[1030.81,640.62],[1032.93,641.18],[1034.74,641.52]],.32,'#b5a48b');
  signAt(art,1024.32,641.63,-.49,1.29,'PEDDA CHERUVU');
  poleLight(art,1034.42,641.79,.50);
}

function* rajivPark(art:SiteArt){
  const spine:Ring=[[1042.00,889.03],[1040.97,889.15],[1039.70,889.86],[1038.88,891.10],
    [1038.25,892.47],[1037.71,894.55],[1037.92,896.37],[1037.92,898.12],[1038.44,899.99]];
  const loop:Ring=[[1038.26,891.22],[1037.34,890.46],[1036.97,889.16],[1037.17,887.96],
    [1038.02,887.65],[1039.12,887.72],[1039.71,888.60],[1039.53,889.42],[1038.88,891.10]];
  const lowerPath:Ring=[[1037.75,895.51],[1036.54,896.71],[1034.94,897.87],[1033.45,897.39],
    [1032.09,896.34],[1031.36,894.59],[1031.75,893.19],[1033.59,892.82],[1035.84,892.65],[1038.24,892.49]];
  const sideRoute:Ring=[[1038.43,898.83],[1039.29,898.17],[1040.28,897.50],[1041.34,897.65]];
  art.grade(survey.park.ground as Ring,.053,'#85906a');
  for(const [i,p] of [spine,loop,lowerPath,sideRoute].entries()){
    walk(art,p,i===0?.38:.25);
    litWalk(art,p,i===0?2.2:3.65,i%2===0?.24:-.24);
    yield;
  }
  const central=oval(1038.21,888.81,.77,.86,24,.19);
  art.grade(central,.083,'#6e8b5e');
  art.grade(oval(1038.23,888.77,.46,.5,20),.096,'#a09870');
  const [fx,fz]=[1038.24,888.77],base=art.floor(fx,fz);
  art.cylinder(fx,fz,.278,.095,base+.093,'#a7aa8b',20);
  art.cylinder(fx,fz,.230,.019,base+.178,'#748e83',20);
  art.cylinder(fx,fz,.045,.086,base+.176,'#a7ae94',10);
  const theater=yard(art,1033.93,896.42,-.63),ty=theater.grade(0,0)+.11;
  art.grade(oval(1033.94,896.44,.90,.54,28,.63),.098,'#b1a286');
  for(let row=0;row<4;row++){
    const r=.32+row*.15,pts:Ring=[];
    for(let i=0;i<=15;i++)pts.push(theater.at(Math.cos(i*Math.PI/15)*r,Math.sin(i*Math.PI/15)*r*.56));
    art.path(pts,.076,.137+row*.032,row%2?'#a49177':'#c0ad8d');
  }
  theater.box(0,-.162,.88,.312,.051,ty,'#a49a83');
  const play=yard(art,1032.01,893.44,.11),py=play.grade(0,0)+.10;
  art.grade(play.rectangle(0,0,1.35,1.11),.101,'#b3a279');
  for(const u of [-.47,.47]){
    art.beam(play.point(u,-.26,py),play.point(u,0,py+.31),.028,'#718573');
    art.beam(play.point(u,.26,py),play.point(u,0,py+.31),.028,'#718573');
  }
  art.beam(play.point(-.51,0,py+.31),play.point(.51,0,py+.31),.036,'#af875a');
  for(const u of [-.21,.21]){
    for(const v of [-.038,.038])art.beam(play.point(u+v,0,py+.30),play.point(u+v,.014,py+.113),.010,'#7d7862');
    play.box(u,.014,.114,.075,.017,py+.106,'#ad735d');
  }
  const gate=yard(art,1041.83,889.07,1.51),gy=gate.grade(0,0);
  for(const u of [-.59,.59]){
    gate.box(u,0,.155,.173,.53,gy+.05,cream);
    art.lamp(...gate.at(u,0),gy+.59);
  }
  gate.box(0,0,1.27,.104,.128,gy+.49,'#78694e');
  word(walls(art,gate.rectangle(0,0,1.27,.104))[0],'RAJIV GANDHI PARK',.5,gy+.536,.019,'#eaddbc',false,.009,'lamp');
  railings(art,[[1041.83,888.42],[1041.89,886.97],[1042.21,885.61]],.19);
  railings(art,[[1041.87,889.7],[1041.86,892.02],[1042.26,893.14],[1042.34,896.69]],.19);
  for(const [x,z,a] of [[1036.96,889.29,1.44],[1038.33,894.78,1.32],[1036.41,895.93,-.71],
    [1031.74,894.51,1.14],[1038.28,898.96,1.23]])bench(art,x,z,a);
  const rows:Ring[]=[
    [[1029.35,889.90],[1029.99,892.55],[1030.16,895.64],[1031.59,897.87],[1033.8,899.24],[1036.31,898.60]],
    [[1036.54,886.19],[1035.34,887.92],[1035.31,890.09],[1034.25,891.19],[1032.33,891.8]],
    [[1040.57,890.58],[1040.79,892.35],[1041.28,894.00],[1041.40,895.72],[1040.90,899.23],[1039.55,901.05]],
    [[1036.22,893.52],[1035.01,893.43],[1034.20,894.20],[1035.02,895.68],[1036.91,894.62]],
  ];
  for(const line of rows){
    plantAlong(art,line,.53,.04);
    yield;
  }
  visitors(art,[[1038.18,892.82],[1035.11,892.77],[1037.98,897.28],[1032.16,896.29]]);
}

function produceStall(art:SiteArt,q:ReturnType<typeof yard>,u:number,v:number,index:number){
  const y=q.grade(u,v)+.112,canvas=['#a97b63','#a09365','#6b8379','#c1a16f','#857970'][index%5];
  for(const a of [-.23,.23])for(const b of [-.17,.17])q.box(u+a,v+b,.024,.024,.256,y,'#79776b');
  q.box(u,v,.51,.392,.028,y+.246,canvas);
  q.box(u,v+.18,.51,.038,.054,y+.205,canvas);
  q.box(u,v+.02,.385,.20,.064,y+.101,'#9e8261');
  for(let box=0;box<4;box++){
    const x=u-.142+box*.095,c=['#85945c','#b98d59','#9a6c59','#7b8a58'][(box+index)%4];
    q.box(x,v+.025,.084,.128,.025,y+.153,'#aa9676');
    for(let n=0;n<6;n++)q.box(x+(n%3-1)*.02,v+.006+Math.floor(n/3)*.049,.029,.037,.023,y+.176,c);
  }
  if(index%4===0){
    q.box(u,v+.14,.094,.047,.022,y+.205,'#d6c2a1');
    art.glow(...q.at(u,v),y+.236,1.4,2.0);
  }
}

function* rythuBazaar(art:SiteArt){
  const market:Ring=[[1167.77,825.24],[1171.33,825.59],[1172.27,826.25],[1172.23,828.35],
    [1171.2,829.03],[1167.7,828.77]];
  art.grade(market,.10,'#a7977d');
  const parts=survey.market.parts;
  for(const [i,part] of parts.entries()){
    const f=frame(part.p as Ring),q=yard(art,f.x,f.z,-f.angle),y=q.grade(0,0);
    const w=f.w,d=f.d,roofHeight=.36;
    art.grade(q.rectangle(0,0,w,d),.123,'#b3a88a');
    for(const u of [-w*.43,w*.43])for(const v of [-d*.43,d*.43])q.box(u,v,.039,.04,.26,y+.129,'#8e8b75');
    gable(art,q,0,0,w+.07,d+.072,y+roofHeight,.09,i%2?'#929e91':'#8ea099','#7d8c7e');
    for(let j=0;j<Math.max(2,Math.round(w/.5));j++)
      produceStall(art,q,(j-(Math.max(2,Math.round(w/.5))-1)/2)*.52,d*.42,i*5+j);
    art.glow(f.x,f.z,y+.352,2.0,4.1);
  }
  const row=yard(art,1169.84,828.34,.13);
  for(let i=0;i<6;i++)produceStall(art,row,(i-2.5)*.56,0,i+3);
  walk(art,[[1172.03,827.59],[1171.18,827.41],[1169.86,827.16],[1168.00,827.26]],.42,'#b9aa8e');
  signAt(art,1171.90,826.37,1.64,1.10,'RYTHU BAZAAR','#647c60');
  for(const [x,z] of [[1167.96,828.53],[1171.71,828.39],[1171.90,825.78]] as Ring)poleLight(art,x,z,.45);
  for(const [i,[x,z]] of ([[1171.42,827.97],[1169.36,827.61]] as Ring).entries()){
    const q=yard(art,x,z,.12+i*Math.PI),y=q.grade(0,0)+.118;
    q.box(-.07,0,.325,.14,.048,y+.044,'#728177');
    q.box(.126,0,.113,.131,.158,y+.041,'#b99b5c');
    q.box(.113,0,.125,.135,.090,y+.091,'#596b62','glass');
    q.box(-.093,0,.216,.108,.052,y+.093,'#ad9b74');
    for(const s of [-1,1])q.box(-.148,.078*s,.066,.033,.075,y,'#4b514a');
    q.box(.17,0,.054,.031,.067,y,'#484e48');
  }
  visitors(art,[[1171.57,827.37],[1170.93,827.28],[1169.84,827.43],[1169.00,827.02],[1168.44,827.53],
    [1170.07,828.05],[1172.02,827.10],[1168.08,827.85]]);
  yield;
}

export const southeastPublicSpaces={
  'southeast:lake':mansoorabadLake,
  'southeast:park':rajivPark,
  'southeast:market':rythuBazaar,
};
