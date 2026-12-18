import {aocCircle as circle} from './marredpally-places';
import {boundary,treeBelt} from './cantonment-landscape';
import { edgeFacing,poleLight,walls } from './hitec-facade';
import { gable,yard } from './heritage-district-kit';
import { frame,oval,type Ring,type SiteArt } from './site-model-kit';
import { block,glazedLevel,lettering,roof } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';
import type { AocKey } from './cantonment-places';

const ivory='#e0d6b7', brick='#954b43', warm='#ebd3a5', blue='#3d647d';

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
  const northWalk:Ring=[[523.94,-601.40],[525.55,-601.18],[527.10,-601.78],[528.61,-602.88],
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
  textBoard(art,[524.65,-601.04],-.31,.92,['VIKRAM BATRA','MARG'],blue,'#f0e8d1',.47);
  yield;

  const frontage:Ring=[[525.58,-603.76],[526.23,-603.05],[529.45,-606.04],[528.80,-606.75]];
  const f=frame(frontage),q=yard(art,f.x,f.z,-f.angle),floor=q.grade(0,0);
  art.prism(frontage,floor-.14,.77,'#cdb1a1','#c2a099');
  gable(art,q,0,0,f.w+.16,f.d+.133,floor+.60,.28,'#a47870','#936a64',.21);
  for(const face of walls(art,frontage))if(face.length>2){
    face.ledge(0,1,floor+.06,floor+.13,.045,'#ac7565');
    face.ledge(0,1,floor+.54,floor+.59,.058,ivory);
    for(let j=1;j<12;j++){
      const t=j/12;
      face.panel(t-.024,t+.024,floor+.21,floor+.49,'#506468','glass',.027);
      face.ledge(t-.026,t+.026,floor+.19,floor+.22,.045,ivory);
      face.ledge(t+.035,t+.045,floor+.12,floor+.54,.04,ivory);
    }
  }
  // Return the frontage along the two sides of the shop access road.
  const shops:Ring=[[522.61,-601],[521.02,-600.35],[519.28,-599.88],[516.55,-599.24],
    [514.67,-601.27],[513.22,-605.68],[522.79,-605.71],[522.59,-603.12],[522.68,-602.12],[522.61,-601]];
  boundary(art,shops);
  boundary(art,[[523.83,-601.7],northWall[0]]);
  boundary(art,[eastWall.at(-1)!,[534.55,-610.62],[535.28,-611.92],[536.05,-613.5],[529.16,-613.32],[528.98,-611.47],
    [528.42,-610.21],[526.06,-607.13],[524.27,-603.96],[523.68,-603.08],[523.83,-601.7]]);
  boundary(art,[northWall.at(-1)!,[529.9,-604.60]],.22);
  boundary(art,[[530.48,-605.09],eastWall[0]],.22);
  const entry=yard(art,523.23,-601.35,-.53),ey=entry.grade(0,0);
  for(const u of [-.69,.69]){
    entry.box(u,0,.10,.14,.71,ey+.034,'#cfbfa7');
    entry.box(u,.077,.061,.018,.57,ey+.093,brick);
  }
  entry.box(0,0,1.48,.118,.145,ey+.72,ivory);
  const header=walls(art,entry.rectangle(0,0,1.47,.115))[2];
  lettering(header,'AOC CENTRE',ey+.822,brick,.012,.5,.011);
  lettering(header,'URC - REGIMENTAL SHOPS',ey+.755,brick,.010,.5,.011);
  const shop=yard(art,521.7,-601.78,-.42),sy=shop.grade(0,0);
  shop.box(0,0,1.24,1.10,.47,sy+.025,'#b8aa94');
  gable(art,shop,0,0,1.31,1.17,sy+.473,.22,'#66868c','#567981',.13);
  shop.box(.03,.564,.72,.028,.23,sy+.12,'#536964','glass');
  shop.box(.03,.588,.61,.017,.024,sy+.29,warm,'window-light');
  const south:Ring=[[523.42,-595.58],[527.62,-597.77],[528.43,-596.61],[525.81,-592.22],[523.68,-594.28]];
  art.grade(south,.030,'#7d865c');
  boundary(art,[[525.38,-596.60],south[0],...south.slice(4),south[3],south[2],south[1],[526.36,-597.11]],.18);
  art.path([[524.19,-595.4],[525.80,-595.2],[527.65,-596.60]],.25,.055,'#baac8b');
  art.path([[525.82,-593.20],[525.80,-595.2],[525.92,-596.89]],.23,.057,'#ccba92');
  art.grade([[522.03,-602.17],[524.84,-602.43],[525.16,-605.10],[523.66,-606.35],[521.85,-604.59]],
    .017,'#78815e');
  art.grade([[529.50,-601.95],[528.77,-602.94],[530.2,-604.33],[531.35,-605.26],[530.40,-603.11]],
    .020,'#88916a');
  for(const [j,p] of ([[524.46,-604.1],[525.35,-605.65],[528.94,-607.90],[531.1,-609.56],[532.36,-610.45],
    [533.43,-611.3],[535.71,-609.2],[533.64,-606.03],[524.47,-595.63],[526.7,-596.88],[526.76,-593.73],
    [524.6,-593.37],[533.53,-599.18],[534.64,-600.16],[536.30,-600.93],[522.64,-602.79],
    [521.96,-604.07],[524.65,-603.27],[522.54,-604.89],[527.32,-607.04],[530.08,-607.77],
    [533.01,-609.88],[534.28,-607.34],[525.27,-595.64],[525.44,-594.12],[526.54,-594.90],
    [524.84,-602.58],[525.36,-603.17],[526.36,-606.3],[528.69,-608.02],
    [527.51,-608.93],[530.37,-609],[529.59,-606.93],[531.17,-607.88],
    [520.71,-602.38],[521.44,-603.14],[520.61,-603.91],[518.69,-601.17]] as Ring).entries())
    shadeTree(art,p,.68+(j%6)*.215,j%3?'#617653':'#526a4e',j*1.38);
  yield* treeBelt(art,'circle');
  poleLight(art,537.42,-603.55,1.03);
}

function* swimmingPool(art:SiteArt){
  // The pool fence runs from one gatepost to the other, behind the deck.
  const grounds:Ring=[[546.87,-606.22],[549.98,-606.24],[550.03,-607.04],[547.02,-610.3],[543.25,-614.49],
    [541.43,-614.12],[537.72,-609.58],[536.9,-606.64],[538.72,-604.18],[539.2,-603.97],
    [540.45,-604.13],[541.95,-604.03],[542.81,-604.69],[546.11,-606.03]];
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
  const fence=grounds;
  for(let j=1;j<fence.length;j++){
    const [ax,az]=fence[j-1],[bx,bz]=fence[j],dx=bx-ax,dz=bz-az;
    const n=Math.ceil(Math.hypot(dx,dz)/.48);
    for(let i=0;i<n;i++){
      const t=i/n,u=(i+1)/n,x=ax+dx*t,z=az+dz*t,ex=ax+dx*u,ez=az+dz*u;
      const a=art.floor(x,z),b=art.floor(ex,ez);
      art.box((x+ex)/2,(z+ez)/2,Math.hypot(dx,dz)/n+.005,.078,.16,(a+b)*.5-.045,'#bdad90',-Math.atan2(dz,dx));
      art.cylinder(x,z,.023,.31,a+.025,'#a2a99e',6);
      for(const h of [.15,.23,.31])art.beam([x,a+h,z],[ex,b+h,ez],.018,'#a5aea4');
    }
  }
  for(const [i,p] of ([[539.14,-605.09],[537.98,-606.08],[540.35,-604.64],[542.99,-605.07],[543.76,-605.38],
    [545.19,-605.91],[547.49,-607.09],[548.35,-607.41],[547.73,-608.8],[547.35,-610.05],[546.16,-611.85],
    [538.15,-605.30],[538.79,-606.53],[540.56,-605.27],[544.51,-605.79],[548.59,-608.29],[549.03,-607.53]] as Ring).entries()){
    if(i===3||i===8)art.tree(...p,.86,'#667d53',true);
    else shadeTree(art,p,.60+(i%5)*.21,i%3?'#6c815b':'#566d50',i*.97);
  }
  const poolKerb:Ring=[[539.11,-603.57],[540.51,-603.90],[541.99,-603.79],[542.97,-604.42],[545.87,-605.69]];
  art.path(poolKerb,.187,.036,'#b5a991');
  kerb(art,poolKerb,.037);
  for(const p of [[541.65,-605.68],[545.55,-606.47],[545.79,-609.42],[543.61,-612.33]] as Ring)
    poleLight(art,...p,1.04);
}

function* faith(art:SiteArt){
  const q=yard(art,528.27,-576.45,.36);
  const court:Ring=[q.at(-.47,1.54),q.at(-3.54,1.54),q.at(-3.54,-.81),
    q.at(-2.3,-1.51),q.at(3.33,-1.51),q.at(3.48,1.54),q.at(.47,1.54)];
  art.grade(court,.038,'#a99e80');
  boundary(art,court,.29);
  art.path([q.at(0,1.96),q.at(0,.47)],.68,.062,'#dac49f');
  art.path([q.at(-3.19,.55),q.at(3.13,.55)],.46,.061,'#dbc8a7');
  for(const u of [-.47,.47]){
    q.box(u,1.54,.13,.15,.46,q.grade(u,1.54),ivory);
    q.box(u,1.54,.17,.18,.06,q.grade(u,1.54)+.44,brick);
  }
  // A shared forecourt connects four small prayer halls.
  for(const [i,tint] of ['#af5439','#688d80','#a15b47','#d8aa51'].entries()){
    const u=(i-1.5)*1.5,y=q.grade(u,-.34)+.07;
    q.box(u,-.36,1.42,1.28,.16,y-.11,'#bdab8d');
    q.box(u,-.51,1.34,1.02,.59,y,ivory);
    q.box(u,.012,.26,.04,.42,y+.045,'#684e40');
    for(const side of [-1,1]){
      q.box(u+side*.42,.015,.19,.04,.23,y+.22,'#4a5651','glass');
      q.box(u+side*.56,.22,.066,.071,.5,y+.034,'#eee5ca');
    }
    q.box(u,.18,1.39,.37,.061,y+.51,tint);
    q.box(u,-.51,1.41,1.13,.08,y+.57,'#f4e6c7');
    if(i===0){
      for(let j=0;j<6;j++){
        const w=.78-j*.102;
        q.box(u,-.51,w,w,.106,y+.65+j*.099,j%2?tint:'#e8ab6a');
      }
    }else if(i===2){
      gable(art,q,u,-.51,1.47,1.19,y+.65,.32,tint,'#884439');
      q.box(u,-.01,.049,.04,.35,y+.90,ivory);
      q.box(u,-.01,.215,.04,.043,y+1.12,ivory);
    }else{
      for(const offset of [-.54,.54]){
        art.cylinder(...q.at(u+offset,-.06),.075,.34,y+.64,ivory,8);
        art.cylinder(...q.at(u+offset,-.06),.1,.14,y+.98,tint,8,.01);
      }
      art.cylinder(...q.at(u,-.51),.365,.16,y+.65,ivory,16);
      art.ellipsoid(...q.at(u,-.51),y+.8,.36,.32,.36,tint);
    }
    if(i!==2)art.cylinder(...q.at(u,-.51),.046,.19,y+(i===0?1.23:1.1),'#e4b247',8,.006);
    art.glow(...q.at(u,.29),y+.48,.92,1.2);
    yield;
  }
  for(const u of [-2.76,-1.76,1.76,2.76])art.tree(...q.at(u,1.11),.83,'#637c4d',false,'canopy');
  yield* treeBelt(art,'centre');
}

function* athletics(art:SiteArt){
  const field:Ring=[[259.1,-496.35],[273.1,-491.94],[281.04,-484.16],[273.25,-462.9],[252.03,-467.84]];
  art.grade(field,.121,'#778954');
  art.path([...field,field[0]],.23,.143,'#cdaa7e');
  const center=oval(264.5,-481,4.15,4.15,40);
  art.path([...center,center[0]],.14,.145,'#b7a370');
  const q=yard(art,264.5,-481,.26);
  art.grade(q.rectangle(0,0,.75,2.12),.138,'#ad916d');
  for(const end of [-1,1])art.path([q.at(-.32,end*.87),q.at(.32,end*.87)],.04,.15,'#eee0be');
  for(let i=0;i<3;i++){
    const arc=oval(254.7,-471.2,2.72+i*.29,2.72+i*.29,48);
    art.path(arc.slice(34,48),.096,.142,'#c2ab7c');
  }
  for(let i=0;i<2;i++){
    const p=yard(art,254.15+i*.57,-483.27-i*2.42,.237);
    p.box(0,0,1.03,2.03,.48,p.grade(0,0)-.045,ivory);
    gable(art,p,0,0,1.17,2.17,p.grade(0,0)+.43,.11,'#687589','#57627a');
  }
  yield* treeBelt(art,'field');
}

export const aocBuilders:Record<AocKey,(art:SiteArt)=>Generator>={
  'aoc:chowk':chowk,'aoc:faith':faith,'aoc:athletics':athletics,
  'aoc:swimming-pool':swimmingPool,
};
