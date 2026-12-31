import { gachibowliStadiumCenter, gachibowliStadiumTurn, stadiumEndSegments, stadiumRim } from './gachibowli-sports-places';
import { yard, type Yard } from './heritage-district-kit';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { litWalk, railings, visitors, walk } from './southeast-art';
import { sportsAuthorityGrounds } from './gachibowli-sports-grounds';
import { stadiumMast } from './stadium-lighting';
import type { MapPoint } from './transit-data';

const concrete='#c2b9a5', chalk='#e6e5d4', steel='#899791', track='#ad695b';
const greens=['#70885c','#748d5e','#788a58'];
const stadiumRing=(q:Yard,r:number,y=0):Point3[]=>stadiumRim(r).map(([x,z])=>q.point(x,z,y));

function band(art:SiteArt,outer:Point3[],inner:Point3[],color:string) {
  for(let i=0;i<outer.length;i++){
    const next=(i+1)%outer.length;
    art.surface([outer[i],outer[next],inner[next],inner[i]],color);
  }
}

function horizon(points:Point3[]):Ring {
  return points.map(([x,,z])=>[x,z]);
}

function line(art:SiteArt,q:Yard,a:MapPoint,b:MapPoint,y:number,width=.017,color=chalk) {
  const dx=b[0]-a[0],dz=b[1]-a[1];
  const turn=Math.atan2(dz,dx);
  art.box(...q.at((a[0]+b[0])/2,(a[1]+b[1])/2),Math.hypot(dx,dz),width,.004,y,color,-q.turn-turn);
}

function border(art:SiteArt,q:Yard,u:number,v:number,w:number,d:number,y:number) {
  for(const side of [-1,1]){
    line(art,q,[u-w/2,v+side*d/2],[u+w/2,v+side*d/2],y);
    line(art,q,[u+side*w/2,v-d/2],[u+side*w/2,v+d/2],y);
  }
}

function goal(art:SiteArt,q:Yard,z:number,y:number,width=.73,height=.244) {
  const rear=z+Math.sign(z)*.20;
  for(const u of [-width/2,width/2]){
    art.beam(q.point(u,z,y),q.point(u,z,y+height),.017,chalk);
    art.beam(q.point(u,rear,y),q.point(u,z,y+height),.009,steel);
  }
  art.beam(q.point(-width/2,z,y+height),q.point(width/2,z,y+height),.017,chalk);
  for(let column=1;column<8;column++){
    const x=width*(column/8-.5);
    art.beam(q.point(x,rear,y),q.point(x,z,y+height),.005,'#cbd0bf');
  }
  for(let row=1;row<4;row++){
    const f=row/4;
    art.beam(q.point(-width/2,z+(rear-z)*f,y+height*(1-f)),q.point(width/2,z+(rear-z)*f,y+height*(1-f)),.005,'#cbd0bf');
  }
}

function football(art:SiteArt,q:Yard,y:number,width=6.75,length=10.48) {
  const w=width/2,d=length/2;
  for(let row=0;row<10;row++)q.box(0,length*(row/10-.45),width+.24,length/10,.016,y,greens[row%2],'floodlit');
  const mark=y+.017;
  border(art,q,0,0,width,length,mark);
  line(art,q,[-w,0],[w,0],mark);
  const circle=oval(0,0,.915,.915,24);
  for(let i=0;i<circle.length;i++)line(art,q,circle[i],circle[(i+1)%circle.length],mark);
  for(const side of [-1,1]){
    border(art,q,0,side*(d-.825),4,1.65,mark);
    border(art,q,0,side*(d-.275),1.83,.55,mark);
    q.box(0,side*(d-1.10),.043,.043,.006,mark,chalk);
    goal(art,q,side*d,mark);
    for(const x of [-w,w]){
      art.beam(q.point(x,side*d,y),q.point(x,side*d,y+.13),.012,chalk);
      art.surface([q.point(x,side*d,y+.13),q.point(x+.072,side*d,y+.103),q.point(x,side*d,y+.075)],'#cdb35b');
    }
  }
}

function ringDeck(art:SiteArt,q:Yard,r:number,inner:number,y:number,height:number,color:string) {
  art.prism(horizon(stadiumRing(q,r)),y,height,color,color,[horizon(stadiumRing(q,inner))]);
}

function *perimeter(art:SiteArt) {
  const groves:{area:Ring;trees:Ring}[]=[
    {
      area:[[-1304.2,-466.8],[-1303.3,-478.7],[-1296.6,-480.9],[-1290.6,-478.8],[-1291.3,-474.0],
        [-1294.7,-470.3],[-1295.2,-462.4],[-1299.8,-462.9]],
      trees:[[-1302.0,-475.45],[-1301.3,-473.45],[-1301.5,-469.75],[-1299.45,-477.55],[-1298.3,-475.7],
        [-1297.6,-472.3],[-1297.23,-468.1],[-1296.4,-460.85],[-1295.2,-465.5],[-1295.0,-476.2],
        [-1292.8,-477.07],[-1292.9,-473.76],[-1294.82,-469.2],[-1299.55,-466.38],
        [-1301.14,-477.16],[-1299.92,-471.61],[-1297.49,-470.68],[-1295.80,-473.26],[-1296.86,-478.76],[-1293.46,-475.76]],
    },
    {
      area:[[-1295.0,-452.8],[-1293.5,-452.0],[-1292.3,-449.6],[-1288.9,-446.2],[-1289.8,-443.3],
        [-1292.6,-443.1],[-1294.3,-446.7]],
      trees:[[-1294.14,-451.25],[-1292.95,-447.76],[-1292.48,-445.57],[-1290.6,-444.13],[-1288.68,-443.77]],
    },
    {
      area:[[-1274.24,-469.2],[-1271.6,-468.1],[-1271.13,-466.1],[-1271.75,-463.92],[-1274,-463.61]],
      trees:[[-1273.74,-468.55],[-1272.58,-466.78],[-1272.15,-464.7],[-1273.1,-456.75],[-1273.8,-454.01]],
    },
  ];
  for(const {area,trees} of groves){
    art.grade(area,.021,'#a0ad88');
    for(const [i,[x,z]] of trees.entries())art.tree(x,z,.92+i%5*.143,greens[i%greens.length]);
    yield;
  }
  const arrival:Ring=[[-1297.85,-457.73],[-1296.31,-459.39],[-1294.43,-459.08]];
  const northWalk:Ring=[[-1289.13,-472.65],[-1286.77,-473.57],[-1283.73,-473.72],[-1279.81,-473.30],[-1277.0,-471.61]];
  walk(art,arrival,.66,'#aaa28d',.075);
  walk(art,northWalk,.46,'#aca68e',.074);
  litWalk(art,northWalk,3.43,.29);
  art.duringOpening(()=>visitors(art,[[-1297.44,-458.18],[-1295.79,-459.3],[-1286.34,-473.46],[-1279.93,-473.38]]));
}

function *stadium(art:SiteArt) {
  const center=gachibowliStadiumCenter,q=yard(art,...center,gachibowliStadiumTurn);
  const y=Math.max(...[-3,0,3].flatMap(x=>[-5,0,5].map(z=>q.grade(x,z))))+.055;
  const bottom=Math.min(...stadiumRing(q,9.1).map(([x,,z])=>art.floor(x,z)))-.055;
  art.grade(horizon(stadiumRing(q,9.6)),.052,'#aaa48d');
  art.prism(horizon(stadiumRing(q,4.75)),bottom,y-bottom,'#898c77','#7b9063');
  band(art,stadiumRing(q,4.62,y+.028),stadiumRing(q,3.57,y+.028),track);
  for(let lane=0;lane<=8;lane++){
    const r=3.59+lane*.126;
    band(art,stadiumRing(q,r+.008,y+.033),stadiumRing(q,r-.008,y+.033),'#e0c9b1');
  }
  const sprintX=4.82;
  q.box(sprintX,-.52,.42,11,.026,y+.007,track);
  for(let i=0;i<4;i++)line(art,q,[4.62+i*.128,-6.02],[4.62+i*.128,4.98],y+.038,.012);
  for(const z of [-4.12,-3.96,4.17])line(art,q,[3.57,z],[5.02,z],y+.038,.024);
  football(art,q,y+.042);
  for(const side of [-1,1]){
    q.box(side*1.70,side*6.27,1.60,.43,.026,y+.044,'#b69b6e');
    line(art,q,[side*.40,side*5.73],[side*2.07,side*6.15],y+.051,.039,'#bd8a6e');
  }
  yield;

  ringDeck(art,q,9.16,8.77,bottom,y+1.98-bottom,concrete);
  ringDeck(art,q,9.25,8.64,y+1.32,.10,'#cfcbb8');
  ringDeck(art,q,8.97,8.68,y+1.90,.13,'#d0baa2');
  ringDeck(art,q,5.04,4.87,y+.06,.27,'#9d9f92');
  for(let row=0;row<11;row++){
    const r=5.01+row*.305,h=y+.22+row*.115;
    const a=stadiumRing(q,r,h),b=stadiumRing(q,r+.305,h);
    band(art,b,a,row%2===0?'#b8af9c':'#afa895');
    band(art,b,stadiumRing(q,r+.305,h+.115),'#a49b89');
    const c=stadiumRing(q,r+.126,h+.032),d=stadiumRing(q,r+.262,h+.032);
    for(let i=0;i<c.length;i++){
      const next=(i+1)%c.length;
      const end=i===stadiumEndSegments-1||i===c.length-1;
      if(end){
        const start=Math.sign(c[i][0]-center[0])>0?1:-1;
        for(let seat=-11;seat<=11;seat++){
          if(seat%6===0)continue;
          q.box(start*(r+.192),seat*.336,.145,.265,.037,h+.008,(seat+row)%3===0?'#a85247':'#b96151');
        }
        continue;
      }
      if(i%7===0)continue;
      art.surface([c[i],c[next],d[next],d[i]],i<stadiumEndSegments?(i%3===0?'#718d9f':'#607e92'):(i%3===0?'#80926b':'#728362'));
    }
    if(row%3===2)yield;
  }
  const edge=stadiumRing(q,9.23,y+2.29),shoulder=stadiumRing(q,8.00,y+2.36),eave=stadiumRing(q,6.15,y+2.25);
  const lower=stadiumRing(q,9.23,y+2.09),cladding=stadiumRing(q,9.23,y+1.28);
  band(art,edge,shoulder,'#bd9583');
  band(art,shoulder,eave,'#c7a28d');
  band(art,edge,lower,'#b6907d');
  band(art,lower,stadiumRing(q,6.15,y+2.16),'#a28d80');
  for(let i=0;i<edge.length;i++){
    const next=(i+1)%edge.length;
    if(i!==stadiumEndSegments-1&&i!==edge.length-1){
      art.beam(shoulder[i],eave[i],.022,'#b6937f');
      if(i%2===0)art.beam(lower[i],eave[i],.041,'#9a9a8a');
      art.surface([cladding[i],cladding[next],[lower[next][0],y+1.83,lower[next][2]],[lower[i][0],y+1.83,lower[i][2]]],
        i%3===0?'#777f78':'#8a9289','glass');
    }
    const [x,,z]=edge[i];
    art.cylinder(x,z,.065,2.14,y-.023,'#d3caba',8,.055);
  }
  for(const side of [-1,1])for(let v=-3.8;v<=4;v+=.47){
    q.box(side*9.23,v,.155,.096,2.03,y-.03,'#d8cfc0');
    q.box(side*9.205,v+.19,.07,.31,.63,y+.38,'#7a8c88','glass');
    q.box(side*9.255,v+.19,.022,.245,.068,y+.88,'#e8ca89','lamp');
  }
  for(const u of [-7.61,7.61])for(const v of [-9.45,9.45]){
    stadiumMast(art,q.at(u,v),center,4.02,1.15);
  }
  yield;

  q.box(-9.75,.54,1.06,2.48,.91,y-.12,'#b9b9a9');
  q.box(-10.1,.54,.69,1.97,.08,y+.58,'#55758d','metal');
  q.box(-9.65,.54,.12,1.86,.46,y+.032,'#647974','glass');
  q.box(-10.46,.54,.037,1.64,.044,y+.585,'#dbc38a','lamp');
  const sign=edgeFacing(walls(art,q.rectangle(-10.09,.54,.70,1.97)),-1,0);
  word(sign,'GACHIBOWLI STADIUM',.5,y+.608,.020,'#eeead4',false,.015,'lamp');
  for(const u of [-10.36,-9.95])for(const v of [-.27,1.34])q.box(u,v,.079,.079,.65,y-.04,'#b8bbb0');
  for(const v of [-2.3,2.75])poleLight(art,...q.at(-10.11,v),.78);
  for(const [u,v] of [[-10.60,-3.0],[-10.50,3.37],[9.71,4.35],[9.62,-4.0],[.04,13.57]]){
    const [x,z]=q.at(u,v);
    art.glow(x,z,art.floor(x,z)+.42,3.3,5);
  }
  art.duringOpening(()=>visitors(art,[q.at(-10.41,1.83),q.at(-10.52,2.25),q.at(-10.12,-1.1),q.at(8.91,-4.8)]));
  yield;
  yield* perimeter(art);
}

function *indoor(art:SiteArt) {
  const x=-1272.84,z=-480.34,rx=4.58,rz=4.34;
  const y=art.floor(x,z)+.45,base=Math.min(...oval(x,z,rx,rz,12).map(p=>art.floor(...p)))-.06;
  const ring=(r:number,h:number)=>oval(x,z,rx*r,rz*r,40).map(([u,v]):Point3=>[u,h,v]);
  const outer=ring(1,y+1.59),top=ring(.85,y+1.97),cap=ring(.69,y+2.13);
  art.grade(oval(x,z,rx+1.04,rz+.78,28),.072,'#afab96');
  art.prism(oval(x,z,rx*.97,rz*.98,40),base,y-base,'#a8a797','#b6b8a5');
  art.prism(oval(x,z,rx*.95,rz*.94,40),y,1.63,'#6f8c99','#7d9193');
  band(art,ring(.955,y+1.53),ring(.955,y+.15),'#536c78');
  band(art,outer,top,'#dfdfd5');
  band(art,top,cap,'#ece9d9');
  art.prism(horizon(cap),y+2.13,.036,'#d5dbd2','#e1e0d1');
  const foot=ring(.967,y+.056),windows=ring(.96,y+.052);
  for(let i=0;i<outer.length;i++){
    const next=(i+1)%outer.length;
    const w=windows[i],v=windows[next];
    art.surface([[w[0],y+.22,w[2]],[w[0],y+1.46,w[2]],[v[0],y+1.46,v[2]],[v[0],y+.22,v[2]]],
      ['#4d6571','#5f7985','#698994','#536e7a'][i%4],'glass');
    art.beam(foot[i],outer[i],i%5===0?.124:.039,'#aab4b1');
    art.beam(outer[i],cap[i],.031,'#c9cec0');
    if(i%4===1)art.box(w[0],w[2],.082,.083,.089,y+.69,'#e4c596',0,'lamp');
  }
  band(art,ring(.98,y+.75),ring(.98,y+.81),'#a2aba4');
  band(art,ring(1.005,y+1.58),ring(1.005,y+1.69),'#e0dccb');
  const q=yard(art,x,z,.01);
  for(let i=0;i<7;i++)q.box(0,5.05-i*.14,2.52,.17,.075+i*.047,base+.09,'#bcb5a0');
  q.box(0,4.22,2.68,.58,.08,y+.88,'#8a9a99','metal');
  q.box(0,4.03,2.18,.27,.65,y+.007,'#4d646a','glass');
  q.box(0,4.503,2.41,.027,.037,y+.891,'#e5c383','lamp');
  const face=edgeFacing(walls(art,q.rectangle(0,4.22,2.68,.58)),0,1);
  word(face,'INDOOR STADIUM',.5,y+.94,.025,'#e7dfc8');
  for(const u of [-1.55,1.55]){
    poleLight(art,...q.at(u,5.04),.68);
    art.glow(...q.at(u,4.45),y+.74,3.9,5);
  }
  const access:Ring=[[-1272.55,-474.45],[-1272.42,-472.03],[-1275.31,-470.5],[-1278.29,-472.06]];
  walk(art,access,.39);
  litWalk(art,access,2.30,.27);
  yield;
}

function *aquatic(art:SiteArt) {
  const q=yard(art,-1259.07,-481.64,.022),deck=q.rectangle(0,-.2,8.00,12.52);
  const y=Math.max(...deck.map(p=>art.floor(...p)),q.grade(0,0))+.064;
  const bottom=Math.min(...deck.map(p=>art.floor(...p)))-.067;
  const main=q.rectangle(0,0,2.72,5.10),dive=q.rectangle(.01,-4.64,2.55,2.26);
  art.prism(deck,bottom,y-bottom,'#a5a89b','#ccc9b3',[main,dive]);
  const pool=(u:number,v:number,w:number,d:number)=> {
    q.box(u,v,w,d,.026,y-.034,'#5893a3','glass');
    for(const side of [-1,1]){
      q.box(u+side*(w*.5+.044),v,.085,d+.16,.016,y,'#e1e1c9');
      q.box(u,v+side*(d*.5+.043),w+.17,.085,.016,y,'#e1e1c9');
    }
  };
  pool(0,0,2.72,5.10);
  pool(.01,-4.64,2.55,2.26);
  for(let lane=0;lane<10;lane++){
    const u=(lane-4.5)*.257;
    q.box(u,0,.025,4.46,.007,y-.003,'#427c95');
    for(const side of [-1,1]){
      q.box(u,side*2.18,.118,.019,.006,y-.003,'#427c95');
      q.box(u,side*2.69,.142,.170,.074,y+.008,'#669097');
      q.box(u,side*2.69,.17,.19,.027,y+.082,'#ede4ce');
    }
    if(lane<9)for(let segment=0;segment<12;segment++){
      q.box(u+.128,(segment-5.5)*.405,.022,.382,.014,y+.006,segment===0||segment===11?'#ab5c50':lane%2===0?'#d6bb61':'#e0ddd0');
    }
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*.5,h=.33+i*.29;
    q.box(x,-5.95,.105,.24,h,y,'#a9b0a3');
    q.box(x,-5.69,.178,.69,.054,y+h,'#d9daca');
    q.box(x,-5.46,.155,.25,.012,y+h+.059,'#85a49f');
  }
  yield;
  for(const side of [-1,1]){
    const u=side*3.13;
    q.box(u,1.55,1.88,9.56,.22,y,'#999e8d');
    for(let row=0;row<6;row++){
      const f=row/5;
      q.box(u+side*(f-.48)*1.56,1.55,.29,9.44,.13+f*.68,y+.21,'#bcc2ad');
      for(let i=-13;i<=13;i++){
        if(i%8===0)continue;
        q.box(u+side*(f-.47)*1.56,1.55+i*.334,.13,.26,.043,y+.34+f*.68,row%2?'#658995':'#6d919a');
      }
    }
    for(let j=0;j<9;j++){
      const v=-2.88+j*1.096;
      q.box(u+side*.88,v,.092,.087,1.49,y+.16,'#a9aba0');
      art.beam(q.point(u-side*.96,v,y+1.77),q.point(u+side*.99,v,y+1.53),.06,'#a6afa5');
    }
    art.surface([q.point(u-side*1.08,-3.37,y+1.77),q.point(u+side*1.1,-3.37,y+1.55),
      q.point(u+side*1.1,6.46,y+1.55),q.point(u-side*1.08,6.46,y+1.77)],'#c2c9bd','metal');
    for(let i=0;i<13;i++){
      const v=-3.31+i*.809;
      art.beam(q.point(u-side*1.07,v,y+1.782),q.point(u+side*1.09,v,y+1.562),.016,'#9baea7');
    }
    for(const v of [-2.8,1.35,5.1]){
      q.box(u-side*.89,v,.16,.086,.06,y+1.66,'#ecdec0','floodlight');
      art.glow(...q.at(u-side*.97,v),y+1.59,4.4,12);
    }
    railings(art,[q.at(u-side*1.0,-3.31),q.at(u-side*1.0,6.2)],.20,'#789296');
  }
  yield;
}

function *training(art:SiteArt) {
  const pitches:MapPoint[]=[[-1325.45,-445.98],[-1315.51,-454.83]];
  for(const [index,[x,z]] of pitches.entries()){
    const q=yard(art,x,z,-.15),outer=q.rectangle(0,0,6.15,10.17);
    const y=Math.max(...outer.map(p=>art.floor(...p)),q.grade(0,0))+.041;
    const bottom=Math.min(...outer.map(p=>art.floor(...p)))-.034;
    art.prism(outer,bottom,y-bottom,'#84978a','#497f9b');
    q.box(0,0,5.51,9.14,.015,y,'#5489a6','floodlit');
    const mark=y+.02;
    border(art,q,0,0,5.51,9.14,mark);
    for(const v of [-2.285,0,2.285])line(art,q,[-2.755,v],[2.755,v],mark);
    for(const side of [-1,1]){
      const end=side*4.57;
      const arc=Array.from({length:17},(_,i):MapPoint=>[
        Math.cos(i*Math.PI/16)*1.45,end-side*Math.sin(i*Math.PI/16)*1.45]);
      for(let i=1;i<arc.length;i++)line(art,q,arc[i-1],arc[i],mark);
      q.box(0,end-side*.64,.032,.032,.005,mark,chalk);
      goal(art,q,end,mark,.37,.22);
    }
    railings(art,[...outer,outer[0]],.27,'#70847d');
    for(const u of [-3.23,3.23])for(const v of [-3.45,3.45]){
      poleLight(art,...q.at(u,v),1.65);
      const [lx,lz]=q.at(u,v);
      art.glow(lx,lz,art.floor(lx,lz)+1.63,7,13);
    }
    for(const side of [-1,1]){
      const seatX=(index===0?-1:1)*3.78;
      for(let row=0;row<4;row++)q.box(seatX+side*(row-.75)*.145,side*2,.19,2.2,.19+row*.086,y,
        row%2?'#978a71':'#b0a287');
    }
    yield;
  }
  const center:MapPoint=[-1300.74,-444.84],q=yard(art,...center,.10);
  art.grade(oval(...center,6.05,9.25,42),.084,'#a99376');
  art.grade(oval(...center,5.02,8.15,42),.091,'#8e9765');
  for(let i=0;i<4;i++){
    const rings=[oval(...center,5.16+.23*i,8.29+.23*i,42),oval(...center,5.173+.23*i,8.303+.23*i,42)];
    art.grade(rings[1],.105,'#b6a284',[rings[0]]);
  }
  const court=yard(art,...center,.11);
  for(const v of [-4.1,4.1]){
    const [x,z]=court.at(0,v);
    goal(art,yard(art,x,z,.11),v<0?-.005:.005,art.floor(x,z)+.097);
  }
  for(const u of [-3,3])q.box(u,-6.61,.50,1.06,.035,q.grade(u,-6.61)+.085,'#b19475');
  const connector:Ring=[[-1306.5,-449.8],[-1304.6,-454.7],[-1300.1,-456.7],[-1296.4,-456.42],[-1294.31,-456.20]];
  walk(art,connector,.46,'#a5a38d');
  litWalk(art,connector,3.2,-.4);
  yield;
}

export const gachibowliSportsBuilders={
  'gachibowli-sports:stadium':stadium,
  'gachibowli-sports:indoor':indoor,
  'gachibowli-sports:aquatic':aquatic,
  'gachibowli-sports:training':training,
  'gachibowli-sports:authority':sportsAuthorityGrounds,
};
