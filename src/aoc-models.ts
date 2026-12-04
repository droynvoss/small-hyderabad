import { edgeFacing,poleLight,walls } from './hitec-facade';
import { gable,yard } from './heritage-district-kit';
import { frame,oval,type Ring,type SiteArt } from './site-model-kit';
import { block,glazedLevel,lettering,roof } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';
import type { AocKey } from './cantonment-places';

const ivory='#e0d6b7', brick='#954b43', warm='#ebd3a5', blue='#3d647d';
const circle:MapPoint=[531.54,-601.44];
const deck:Ring=[[537.8,-608.29],[543.2,-613.4],[546.3,-610.15],[541.81,-604.29],[541.05,-604.89]];
const lapPool:Ring=[[540.19,-608.70],[543.82,-611.80],[545.30,-610.25],[541.91,-606.84]];
const poolDrive:Ring=[[546.67,-605.50],[546.54,-606.09],[545.58,-607.29],[544.34,-606.39],[542.62,-605.29],[541.38,-605.74]];
const northWall:Ring=[[523.95,-601.79],[525.43,-601.69],[526.82,-602.09],[528.15,-603.04],[529.30,-604.09]];
const eastWall:Ring=[[530.97,-605.54],[532.07,-606.74],[533.41,-608.85]];

function shadeTree(art:SiteArt,[x,z]:MapPoint,height:number,tone:string,seed:number){
  const y=art.floor(x,z);
  art.cylinder(x,z,height*.047,height*.73,y,'#857761',7,height*.033);
  for(let i=0;i<5;i++){
    const a=seed+i*Math.PI*.4,spread=height*(.17+i%2*.11);
    art.rock(x+spread*Math.cos(a),z+spread*Math.sin(a),height*(.23+i%3*.037),
      height*.39,y+height*(.68+i%2*.13),i===2?'#728765':tone,a);
  }
}

function textBoard(art:SiteArt,at:MapPoint,angle:number,width:number,rows:string[],color:string,text:string,height=.53) {
  const q=yard(art,...at,angle),base=q.grade(0,0);
  for(const u of [-width*.38,width*.38])q.box(u,0,.036,.035,height+.14,base,'#737a72');
  q.box(0,0,width,.045,rows.length*.124+.065,base+height,color);
  const face=walls(art,q.rectangle(0,0,width,.045))[2];
  for(const [i,line] of rows.entries())
    lettering(face,line,base+height+.09+(rows.length-1-i)*.124,text,Math.min(.018,width/(line.length*4.5)),.5,.009);
}

function kerb(art:SiteArt,path:Ring,offset=.036) {
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1];
    const n=Math.max(1,Math.round(Math.hypot(dx,dz)/.23));
    for(let j=0;j<n;j++){
      const x=a[0]+dx*(j+.5)/n,z=a[1]+dz*(j+.5)/n;
      art.box(x,z,Math.hypot(dx,dz)/n,.065,.036,art.floor(x,z)+offset,
        j%2?'#ded8c1':'#4c514c',-Math.atan2(dz,dx));
    }
  }
}

function* portraitWall(art:SiteArt,path:Ring) {
  const caps=['#3d514b','#524c4d','#617060','#435359'];
  art.path(path,.51,.021,'#b28062');
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1];
    const n=Math.max(1,Math.round(Math.hypot(dx,dz)/.397)),turn=Math.atan2(dz,dx);
    const panelWidth=Math.hypot(dx,dz)/n;
    for(let j=0;j<n;j++){
      const x=a[0]+dx*(j+.5)/n,z=a[1]+dz*(j+.5)/n;
      const q=yard(art,x,z,turn),y=q.grade(0,0);
      q.box(0,0,panelWidth,.116,.08,y+.035,'#c29674');
      art.arch(x,z,y+.082,panelWidth,.43,-turn,'#cd9d78',false);
      art.arch(...q.at(0,.022),y+.103,panelWidth*.82,.363,-turn,'#ecd6b2',false);
      art.arch(...q.at(0,-.022),y+.103,panelWidth*.82,.363,-turn,'#dcc8a8',false);
      if((j+i)%2===0){
        const cap=caps[(i+j)%caps.length],tone=(i+j)%3?'#b08167':'#a97458';
        art.arch(...q.at(0,.028),y+.142,panelWidth*.67,.291,-turn,'#b2a08a',false);
        q.box(0,.036,.147,.008,.097,y+.162,cap);
        q.box(0,.040,.075,.008,.075,y+.259,tone);
        q.box(0,.044,.101,.008,.033,y+.322,cap);
        q.box(0,.045,.084,.007,.012,y+.204,'#ab9a72');
        for(const side of [-1,1])q.box(side*.050,.044,.025,.007,.011,y+.247,'#b5a47c');
      }else{
        for(let k=0;k<5;k++)q.box(0,.030,.16-(k%3)*.018,.007,.008,y+.277-k*.019,'#a49376');
      }
    }
    yield;
  }
}

function* chowk(art:SiteArt) {
  const [x,z]=circle,y=art.floor(x,z),outside=oval(x,z,.66,.66,36),bowl=oval(x,z,.43,.43,36),curb=oval(x,z,.49,.49,36);
  art.prism(outside,y-.10,.146,'#d5c9ae','#e3d9bf');
  art.prism(oval(x,z,.616,.616,36),y+.044,.047,'#516544','#647d49',[curb]);
  art.prism(curb,y+.044,.132,brick,'#a55d50',[bowl]);
  art.water(bowl,0,'#7faab2',[],y+.120);
  for(let j=0;j<36;j++){
    const a=j*Math.PI/18,dx=Math.cos(a),dz=Math.sin(a);
    art.rock(x+.552*dx,z+.552*dz,.074,.078,y+.069,j%3===0?'#7e9155':'#677e4c',a);
    if(j%3===0)art.cylinder(x+.385*dx,z+.385*dz,.012,.036,y+.12,'#928677',6);
  }
  for(const u of [-1,1])for(const v of [-1,1])art.beam([x+u*.075,y+.09,z+v*.075],
    [x+u*.25,y+.80,z+v*.13],.025,brick);
  const sign=yard(art,x,z,-.40);
  sign.box(0,0,.88,.34,.194,y+.744,'#934942');
  const board=walls(art,sign.rectangle(0,0,.88,.34));
  for(const face of [board[0],board[2]])lettering(face,'AOC CENTRE',y+.847,'#f0e6cb',.020,.5,.013);
  art.glow(x,z,y+.56,1.35,2.65);
  yield* portraitWall(art,northWall);
  yield* portraitWall(art,eastWall);
  const northWalk:Ring=[[523.76,-601.26],[525.55,-601.18],[527.10,-601.78],[528.61,-602.88],
    [530.05,-604.18],[531.88,-606.18],[533.29,-608.47]];
  art.path(northWalk,.40,.035,'#c69975');
  kerb(art,northWalk);

  const park:Ring=[[527.67,-603.95],[530.08,-605.99],[531.55,-607.48],[532.55,-606.86],[530.64,-604.79],[529.48,-603.80]];
  art.grade(park,.020,'#77835b');
  art.path([[529.51,-604.15],[530.11,-604.86],[530.95,-605.48]],.45,.049,'#c3ac86');
  const memorial=yard(art,530.02,-605.29,-.74),m=memorial.grade(0,0);
  memorial.box(0,0,.97,.60,.113,m+.025,'#b5a38c');
  memorial.box(0,0,.79,.49,.104,m+.133,'#d1b79c');
  memorial.box(0,0,.65,.38,.105,m+.232,'#b39782');
  memorial.box(0,0,.057,.057,.18,m+.334,brick);
  art.cylinder(...memorial.at(0,0),.016,1.97,m+.47,'#c1c1ad',8);
  for(const [i,tone] of ['#638756','#eadfc0','#d48a52'].entries())
    memorial.box(.18,.008,.36,.017,.062,m+2.19+i*.061,tone);
  art.uplight(...memorial.at(.39,.21),2.5,3.6);
  poleLight(art,529.33,-603.89,1.78);
  poleLight(art,532.14,-606.41,1.22);
  textBoard(art,[525.09,-601.13],-.31,.92,['VIKRAM BATRA','MARG'],blue,'#f0e8d1',.47);
  yield;

  const frontage:Ring=[[526.19,-602.95],[526.84,-602.24],[530.06,-605.23],[529.41,-605.94]];
  const f=frame(frontage),q=yard(art,f.x,f.z,-f.angle),floor=q.grade(0,0);
  art.prism(frontage,floor-.14,.77,'#cdb1a1','#c2a099');
  gable(art,q,0,0,f.w+.16,f.d+.133,floor+.60,.28,'#a47870','#936a64',.21);
  for(const face of walls(art,frontage))if(face.length>2){
    for(let j=1;j<12;j++){
      const t=j/12;
      face.panel(t-.021,t+.021,floor+.33,floor+.50,'#586761','glass',.027);
    }
  }
  const entry=yard(art,523.23,-601.35,-.53),ey=entry.grade(0,0);
  for(const u of [-.69,.69]){
    entry.box(u,0,.10,.14,.71,ey+.034,'#cfbfa7');
    entry.box(u,.077,.061,.018,.57,ey+.093,brick);
  }
  entry.box(0,0,1.48,.118,.145,ey+.72,ivory);
  const header=walls(art,entry.rectangle(0,0,1.47,.115))[2];
  lettering(header,'AOC CENTRE',ey+.822,brick,.012,.5,.011);
  lettering(header,'URC - REGIMENTAL SHOPS',ey+.755,brick,.010,.5,.011);
  const shop=yard(art,521.87,-600.99,-.78),sy=shop.grade(0,0);
  shop.box(0,0,1.24,1.10,.47,sy+.025,'#b8aa94');
  gable(art,shop,0,0,1.31,1.17,sy+.473,.22,'#66868c','#567981',.13);
  shop.box(.03,.564,.72,.028,.23,sy+.12,'#536964','glass');
  shop.box(.03,.588,.61,.017,.024,sy+.29,warm,'window-light');
  const south:Ring=[[523.42,-595.58],[527.62,-597.77],[528.43,-596.61],[525.81,-592.22],[523.68,-594.28]];
  art.grade(south,.030,'#7d865c');
  art.path([[524.19,-595.4],[525.80,-595.2],[527.65,-596.60]],.25,.055,'#baac8b');
  art.path([[525.82,-593.20],[525.80,-595.2],[525.92,-596.78]],.23,.057,'#ccba92');
  art.grade([[522.03,-602.17],[524.84,-602.43],[525.16,-605.10],[523.66,-606.35],[521.85,-604.59]],
    .017,'#78815e');
  art.grade([[529.50,-601.95],[528.77,-602.94],[530.2,-604.33],[531.35,-605.26],[530.40,-603.11]],
    .020,'#88916a');
  for(const [j,p] of ([[524.46,-605.4],[525.25,-607.09],[528.94,-607.90],[531.1,-609.56],[532.36,-610.45],
    [533.43,-611.3],[535.71,-609.2],[535.28,-606.67],[524.47,-595.63],[526.7,-596.88],[526.76,-593.73],
    [524.6,-593.37],[533.53,-599.18],[534.74,-599.91],[536.30,-601.42],[522.64,-602.79],
    [521.96,-604.07],[524.30,-603.62],[523.74,-605.02],[527.88,-606.32],[530.08,-607.77],
    [533.01,-609.88],[536.22,-607.85],[525.27,-595.64],[525.44,-594.12],[526.54,-594.90]] as Ring).entries())
    shadeTree(art,p,.68+(j%6)*.215,j%3?'#617653':'#526a4e',j*1.38);
  textBoard(art,[535.40,-603.00],-.34,.63,['BUS STOP'],blue,'#e8dfc1',.48);
  poleLight(art,535.78,-602.98,1.03);
}

function* swimmingPool(art:SiteArt){
  const grounds:Ring=[[536.90,-606.64],[537.83,-609.43],[541.53,-613.65],[543.01,-614],[547.02,-610.3],
    [550.03,-607.04],[549.98,-606.24],[540.15,-603.72],[538.72,-604.18]];
  art.grade(grounds,.02,'#788361');
  const f=frame(lapPool),q=yard(art,f.x,f.z,-f.angle);
  const border=Math.max(...deck.map(([x,z])=>art.floor(x,z)))+.11;
  const bottom=Math.min(...deck.map(([x,z])=>art.floor(x,z)))-.14;
  art.prism(deck,bottom,border-bottom,'#a79b81','#c9bba0',[lapPool]);
  art.water(lapPool,0,'#478ca6',[],border-.044);
  for(let i=0;i<lapPool.length;i++){
    const a=lapPool[i],b=lapPool[(i+1)%lapPool.length];
    art.beam([a[0],border+.011,a[1]],
      [b[0],border+.011,b[1]],.073,'#e1d2b1',.065);
  }
  for(let lane=1;lane<8;lane++){
    const v=(lane/8-.50)*f.d*.92,u=f.w*.475;
    art.beam(q.point(-u,v,border-.031),q.point(u,v,border-.031),.011,
      lane%2===0?'#e0c686':'#a8cbd0',.016);
    for(let stripe=0;stripe<24;stripe++){
      if(stripe%3===1)continue;
      const t=(stripe-11.5)*u/12;
      q.box(t,v,.031,.014,.012,border-.031,stripe<4||stripe>20?'#b48070':'#e4debc');
    }
  }
  for(let lane=0;lane<8;lane++){
    const v=((lane+.5)/8-.50)*f.d*.91;
    const u=f.w*.39,h=border-.041;
    art.surface([q.point(-u,v-.018,h),q.point(u,v-.018,h),q.point(u,v+.018,h),q.point(-u,v+.018,h)],'#367d95');
    q.box(-f.w*.54,v,.11,.117,.092,border+.011,'#cfccad');
    q.box(-f.w*.54,v,.146,.137,.033,border+.091,'#718a8c','metal');
  }
  for(const u of [-f.w*.26,f.w*.25]){
    for(const a of [-.078,.078])for(const height of [0,.115,.23])
      q.box(u+a,f.d*.497,.019,.035,.034,border-.068+height,'#a8aeaa','metal');
    for(const a of [-.078,.078])q.box(u+a,f.d*.507,.025,.033,.24,border-.028,'#bec5bc','metal');
    for(const h of [border-.012,border+.041])q.box(u,f.d*.489,.147,.038,.016,h,'#b4b9ae','metal');
    const [lx,lz]=q.at(u,f.d*.49);
    art.box(lx,lz,.18,.082,.046,border-.067,'#a6c8c8',-q.turn,'lamp');
    art.glow(lx,lz,border+.16,2.3,1.9);
  }
  yield;
  const poolHouse:Ring=[[538.60,-608.85],[541.77,-611.82],[542.50,-611.15],[539.31,-608.03]];
  const body=block(art,{p:poolHouse,h:1.04},'#c6bba5','#b8b1a2',[.35,.75]);
  roof(art,body,'#d5ceb5',true);
  const face=edgeFacing(body.faces,.35,.75),y=body.grade;
  glazedLevel(face,0,y+.55,y+.89,{band:'punched',colors:['#687e81','#849591'],frame:'#d9cbb7',pitch:.62});
  for(let i=0;i<8;i++){
    const t=i/8;
    face.ledge(t,t+.016,y+.127,y+.885,.052,'#d8c6ac');
    for(let j=0;j<7;j++)face.panel(t+.023+(j%2)*.008,t+.116,y+.144+j*.056,y+.153+j*.056,'#9b9180','solid',.02);
  }
  face.panel(.67,.81,y+.113,y+.528,'#587375','glass',.042);
  face.ledge(.598,.889,y+.538,y+.604,.23,ivory);
  face.panel(.658,.826,y+.486,y+.534,warm,'window-light',.045);
  const walk=poolDrive.slice(1);
  art.path(walk,.48,.052,'#b8aa90');
  const gate=yard(art,546.54,-606.09,-.41),gy=gate.grade(0,0);
  for(const u of [-.33,.33]){
    gate.box(u,0,.10,.115,.29,gy+.034,'#d6ccaf');
    gate.box(u,0,.125,.14,.037,gy+.314,'#c0b69d');
  }
  gate.box(0,0,.59,.028,.072,gy+.057,'#545e55','metal');
  for(let i=1;i<12;i++)gate.box((i-6)*.050,0,.017,.026,.152,gy+.115,'#53615b','metal');
  textBoard(art,[545.86,-605.87],-.34,.90,['SWIMMING POOL','AOC CENTRE'],'#b6c9cb','#304f64',.44);
  const fence:Ring=[[539.2,-603.97],[542.81,-604.93],[546.11,-606.03]];
  for(let j=1;j<fence.length;j++){
    const [ax,az]=fence[j-1],[bx,bz]=fence[j],dx=bx-ax,dz=bz-az;
    const n=Math.ceil(Math.hypot(dx,dz)/.48);
    for(let i=0;i<n;i++){
      const t=i/n,u=(i+1)/n,x=ax+dx*t,z=az+dz*t,ex=ax+dx*u,ez=az+dz*u;
      const a=art.floor(x,z),b=art.floor(ex,ez);
      art.cylinder(x,z,.020,.28,a+.025,'#a2a99e',6);
      for(const h of [.10,.18,.25])art.beam([x,a+h,z],[ex,b+h,ez],.014,'#a5aea4');
    }
  }
  for(const [i,p] of ([[539.14,-605.09],[537.98,-606.08],[540.57,-604.5],[542.43,-604.86],[543.76,-605.38],
    [545.19,-605.91],[547.49,-607.09],[548.35,-607.41],[547.73,-608.8],[547.35,-610.05],[546.16,-611.85],
    [538.15,-605.30],[538.79,-606.53],[540.56,-605.27],[544.51,-605.79],[548.59,-608.29],[549.03,-607.53]] as Ring).entries()){
    if(i===3||i===8)art.tree(...p,.86,'#667d53',true);
    else shadeTree(art,p,.60+(i%5)*.21,i%3?'#6c815b':'#566d50',i*.97);
  }
  const poolKerb:Ring=[[539.11,-603.57],[542.40,-604.66],[545.87,-605.69]];
  art.path(poolKerb,.187,.036,'#b5a991');
  kerb(art,poolKerb,.037);
  for(const p of [[541.65,-605.68],[545.55,-606.47],[545.79,-609.42],[543.61,-612.33]] as Ring)
    poleLight(art,...p,1.04);
}

export const aocBuilders:Record<AocKey,(art:SiteArt)=>Generator>={
  'aoc:chowk':chowk,
  'aoc:swimming-pool':swimmingPool,
};
