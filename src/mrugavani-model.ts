import type {Group} from 'three';
import {pointInPolygon,seededRandom} from './geo.mjs';
import {edgeFacing,poleLight,walls,word} from './hitec-facade';
import {frame,middle,type Point3,type Ring,type SiteArt} from './site-model-kit';
import type {MapPoint} from './transit-data';
import survey from './mrugavani-survey.json';

const entrance=survey.entrance as MapPoint;
const access=survey.access as Ring;
const perimeter=survey.outline as Ring;
const perimeterCrossings=[{at:[-1378.164,566.975],clearance:.95},{at:[-1453.706,553.231],clearance:3.15}];
const lodge=survey.lodge as Ring,pavilion=survey.pavilion as Ring,shed=survey.serviceShed as Ring;
const forecourt=survey.forecourt as Ring,parking=survey.parking as Ring,lawn=survey.groveLawn as Ring;
const ink='#2d4d70',dark='#42483d',lime='#cdcabc',earth='#ba9e7d';
const point=([x,z]:MapPoint,y:number):Point3=>[x,y,z];
const lerp=([x,z]:MapPoint,[a,b]:MapPoint,t:number):MapPoint=>[x+(a-x)*t,z+(b-z)*t];
const mean=(points:Ring):MapPoint=>points.reduce(([x,z],[u,v])=>[x+u/points.length,z+v/points.length],[0,0] as MapPoint);

type Scene={id:string;center:MapPoint;near:number;far:number;radius:number;build:(a:SiteArt)=>Generator<void>;masks?:Ring[];
  animate?:(model:Group,seconds:number,elevation:(x:number,z:number)=>number)=>void};
function rect(at:(x:number,z:number)=>MapPoint,x:number,z:number,w:number,d:number):Ring{
  return [at(x-w*.5,z-d*.5),at(x+w*.5,z-d*.5),at(x+w*.5,z+d*.5),at(x-w*.5,z+d*.5)];
}

function *gate(art:SiteArt){
  const [x,z]=entrance, tangent=access[4],distance=Math.hypot(tangent[0]-x,tangent[1]-z);
  const nx=(tangent[0]-x)/distance,nz=(tangent[1]-z)/distance;
  const at=(u:number,v:number):MapPoint=>[x-u*nz+v*nx,z+u*nx+v*nz];
  const angle=-Math.atan2(nx,-nz);
  art.path(access,.41,.098,earth);
  const approach=access[0];
  for(const side of [-1,1]){
    const shoulder:Ring=[[approach[0]+side*.27,approach[1]-.035],at(side*.51,-.32),at(side*.48,-.02)];
    art.path(shoulder,.054,.115,'#b9aa8f');
    for(const p of [at(side*.62,-.244),at(side*.79,-.13),at(side*1.05,-.15)]){
      art.rock(...p,.112,.093,art.floor(...p),'#9e8e74');
    }
  }
  art.path(access.slice(1,5),.24,.105,'#c1ad86');
  const piers=[-.391,.398];
  for(const u of piers){
    const p=at(u,.035),y=art.floor(...p);
    art.box(...p,.135,.147,.295,y,dark,angle);
    art.box(...p,.172,.163,.030,y+.29,'#57594d',angle);
    art.cylinder(...p,.043,.035,y+.319,'#9c9c87',8,.028);
    art.ellipsoid(...p,y+.358,.05,.027,.05,'#ddd6af');
    art.box(...p,.040,.039,.018,y+.337,'#e4cc93',angle,'lamp');
  }
  for(const side of [-1,1]){
    const origin=at(side*.333,.054);
    const atBar=(t:number):MapPoint=>at(side*(.333-t*.294),.054+t*(side===1?.14:.105));
    const ground=art.floor(...origin),top=(t:number)=>ground+.197+.065*Math.sin(t*1.28);
    for(let i=0;i<12;i++){
      const t=i/11,a=atBar(t);
      art.beam(point(a,ground+.031),point(a,top(t)+.012),.011,ink);
      if(i===11)continue;
      const b=atBar((i+1)/11);
      art.beam(point(a,top(t)),point(b,top((i+1)/11)),.011,ink);
      art.beam(point(a,top(t)-.029),point(b,top((i+1)/11)-.029),.008,'#426485');
      art.beam(point(a,ground+.064),point(b,ground+.064),.012,ink);
      art.beam(point(a,ground+.031),point(b,ground+.031),.012,ink);
    }
    const a=at(side*.466,.039),b=at(side*1.39,.044);
    const y=art.floor(...a),yb=art.floor(...b);
    art.surface([point(a,y),point(b,yb),point(b,yb+.211),point(a,y+.211)],lime);
    art.beam(point(a,y+.215),point(b,yb+.215),.028,'#d9d5c6');
    const short=at(side*.58,.15);
    art.box(...short,.174,.143,.229,art.floor(...short),'#d8ca9b',angle);
    art.box(...short,.235,.195,.042,art.floor(...short)+.227,'#93998a',angle);
    const fence=(v:number)=>at(side*v,-.065);
    for(let i=0;i<5;i++){
      const a=fence(.64+i*.14),b=fence(.64+(i+1)*.14);
      art.beam(point(a,art.floor(...a)+.064),point(b,art.floor(...b)+.064),.021,'#b6aa94');
      art.box(...a,.018,.018,.157,art.floor(...a)+.052,'#51564a',angle);
      const p=at(side*(.68+i*.14),.010);
      art.ellipsoid(...p,art.floor(...p)+.081,.09,.064,.055,'#829463');
    }
  }
  const board=at(-.943,-.119),by=art.floor(...board),sign=rect(at,-.943,-.119,.51,.023);
  art.box(...board,.51,.023,.235,by+.123,'#47665b',angle);
  for(const side of [-1,1])art.box(...at(-.943+side*.226,-.119),.024,.028,.360,by,'#506958',angle);
  const face=edgeFacing(walls(art,sign),-nx,-nz);
  word(face,'MRUGAVANI',.50,by+.281,.010,'#e4e6ce',false,.004);
  word(face,'NATIONAL PARK',.50,by+.213,.008,'#e4e6ce',false,.004);
  word(face,'CHILKUR',.50,by+.155,.007,'#d5d9c2',false,.004);
  const light=at(1.06,.23);
  const y=art.floor(...light);
  art.cylinder(...light,.022,.45,y,'#5e6250',7);
  art.box(...light,.065,.052,.028,y+.433,'#dfc68f',angle,'lamp');
  art.glow(...light,y+.41,2.9,3.6);
  yield;
}

function hipped(art:SiteArt,p:Ring,y:number,peak:number,color:string){
  const center=middle(p);
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length];
    art.surface([point(a,y),point(b,y),point(center,y+peak)],i%2?'#9a8d77':color);
    art.beam(point(a,y),point(b,y),.027,'#a69c87');
  }
}

function bench(art:SiteArt,[x,z]:MapPoint,angle:number) {
  const y=art.floor(x,z),angleX=Math.cos(angle),angleZ=-Math.sin(angle);
  for(const side of [-1,1])art.box(x+side*.077*angleX,z+side*.077*angleZ,.042,.063,.049,y,'#b3af97',angle);
  art.box(x,z,.220,.086,.025,y+.050,'#9d795b',angle);
  art.box(x-.031*Math.sin(angle),z-.034*Math.cos(angle),.222,.021,.047,y+.083,'#9d795b',angle);
}

function *grounds(art:SiteArt){
  art.grade(forecourt,.056,'#b99f7c');
  art.grade(parking,.057,'#aa9e80');
  const bay=frame(parking);
  for(let i=0;i<7;i++){
    const u=(i-3)*.30,a=bay.at(u,bay.d*.12),b=bay.at(u,bay.d*.35);
    art.path([a,b],.017,.071,'#c4b8a1');
    if(i%3!==0)continue;
    const p=bay.at(u+.137,bay.d*.235),y=art.floor(...p)+.063;
    art.box(...p,.166,.327,.078,y,i===0?'#8e9185':'#b7a383',bay.angle);
    art.box(...p,.147,.155,.042,y+.076,'#6b7b70',bay.angle,'glass');
  }
  art.grade(lawn,.053,'#79905c');
  const edges=[...lawn,lawn[0]];
  for(let i=1;i<edges.length;i++){
    const a=edges[i-1],b=edges[i];
    const d=Math.hypot(a[0]-b[0],a[1]-b[1]);
    const count=Math.max(2,Math.round(d/.241));
    for(let k=1;k<count;k++){
      const p=lerp(a,b,k/count),y=art.floor(...p);
      art.ellipsoid(...p,y+.07,.128,.075,.094,k%3?'#758c55':'#8c9e66');
    }
  }
  const visitor=frame(lodge),y=art.floor(visitor.x,visitor.z)+.067;
  art.prism(lodge,y-.085,.455,'#c7bfa7','#b6b19b');
  hipped(art,lodge,y+.37,.195,'#aaa398');
  const frontage=edgeFacing(walls(art,lodge),0,1);
  frontage.ledge(.25,.75,y+.227,y+.271,.129,'#bdbaa5');
  frontage.panel(.28,.42,y+.05,y+.203,'#5f6d5c','glass',.026);
  frontage.panel(.54,.76,y+.07,y+.197,'#747f68','glass',.027);
  frontage.panel(.55,.625,y+.096,y+.16,'#dec48d','window-light',.031);
  const lamp=visitor.at(-visitor.w*.27,visitor.d*.63);
  poleLight(art,...lamp,.43);
  const q=frame(pavilion),table=art.floor(q.x,q.z)+.042;
  art.prism(pavilion,table-.05,.102,'#b6aa8f','#bfb498');
  for(const [x,z] of pavilion)art.cylinder(x,z,.030,.309,art.floor(x,z)+.058,'#9b8b6f',7);
  hipped(art,pavilion,table+.361,.175,'#ac9a7a');
  art.box(q.x,q.z,.22,.20,.019,table+.307,'#ded4a9',q.angle,'lamp');
  art.glow(q.x,q.z,table+.287,3.1,3.15);
  yield;

  const support=frame(shed),by=art.floor(support.x,support.z);
  art.prism(shed,by-.05,.31,'#beb49d','#af9683');
  hipped(art,shed,by+.239,.12,'#ac8b76');
  const picnicEdge:Ring=[[-1372.99,563.43],[-1371.98,562.97],[-1370.82,563.22]];
  for(let j=1;j<picnicEdge.length;j++){
    const a=picnicEdge[j-1],b=picnicEdge[j],ya=art.floor(...a),yb=art.floor(...b);
    art.beam(point(a,ya+.09),point(b,yb+.09),.054,'#a2967e');
    for(let i=0;i<5;i++){
      const p=lerp(a,b,i/5),base=art.floor(...p);
      art.box(...p,.048,.052,.175,base,'#a89981');
    }
  }
  for(const [x,z,h] of [
    [-1379.47,566.63,.83],[-1379.22,565.82,.91],[-1378.6,565.32,.77],[-1378.38,564.22,1.09],
    [-1379.63,564.89,.98],[-1379.94,564.03,.89],[-1370.35,565.38,.92],[-1371.13,565.52,.77],
    [-1369.62,566.52,.94],[-1370.44,566.34,.82],[-1370.74,567.60,.67],[-1371.93,567.67,.77],
  ]){
    art.tree(x,z,h,'#607752');
    const y=art.floor(x+.15,z-.19);
    art.ellipsoid(x+.15,z-.19,y+.081,.16,.117,.14,'#788758');
  }
  const plots=survey.shadeSites as Ring;
  const random=seededRandom(7258);
  for(const [i,p] of plots.entries()){
    const h=.6+random()*.49;
    art.tree(...p,h,['#68835a','#788d5f','#5d7651'][i%3],i===0||i===8);
    if(i%3===2)bench(art,[p[0]+.19,p[1]+.11],.28);
  }
  for(const [i,p] of (survey.featureSites as Ring).entries()){
    if(i===1||i===5)bench(art,p,-.3);
    else if(i===2||i===4||i===6) {
      const low=art.floor(...p);
      art.box(...p,.233,.105,.042,low,'#b4a387',.27);
      art.box(...p,.017,.018,.272,low+.02,'#82735a');
      art.box(...p,.217,.027,.127,low+.234,'#526a5a',.27);
    }
  }
  yield;
}

function chital(art:SiteArt,[x,z]:MapPoint,angle:number,scale:number,stag=false){
  const c=Math.cos(angle),s=Math.sin(angle),at=(u:number,v:number):MapPoint=>[x+scale*(u*c+v*s),z+scale*(-u*s+v*c)];
  const y=art.floor(x,z),p=(u:number,v:number,h:number)=>point(at(u,v),y+h*scale);
  const back=stag?'#946445':'#ad784e',legs='#8d6546',belly='#ded0a6';
  art.ellipsoid(x,z,y+.111*scale,.115*scale,.046*scale,.041*scale,back,angle);
  art.ellipsoid(...at(.011,0),y+.086*scale,.081*scale,.027*scale,.032*scale,belly,angle);
  for(const t of [-.071,.074])for(const side of [-.021,.021]){
    art.beam(p(t,side,.106),p(t-.01,side,.048),.013*scale,legs);
    art.beam(p(t-.01,side,.048),p(t+.004,side,.008),.010*scale,legs);
  }
  art.beam(p(.077,0,.116),p(.108,0,.175),.035*scale,back);
  art.ellipsoid(...at(.128,0),y+.178*scale,.035*scale,.023*scale,.018*scale,back,angle);
  art.beam(p(.131,-.012,.183),p(.111,-.026,.205),.009*scale,legs);
  art.beam(p(.131,.012,.183),p(.111,.026,.205),.009*scale,legs);
  art.ellipsoid(...at(.154,0),y+.17*scale,.015*scale,.011*scale,.015*scale,'#564634',angle);
  if(stag)for(const side of [-1,1]){
    art.beam(p(.114,side*.012,.192),p(.079,side*.029,.275),.008*scale,'#d7bf96');
    art.beam(p(.093,side*.022,.235),p(.108,side*.032,.264),.006*scale,'#d7bf96');
    art.beam(p(.083,side*.028,.257),p(.063,side*.04,.276),.005*scale,'#d7bf96');
  }
  for(const side of [-1,1])for(let j=0;j<6;j++){
    const distance=j*.022-.064,zSide=side*(.028+.004*(j%2));
    const site=at(distance,zSide);
    art.box(...site,.007*scale,.007*scale,.004*scale,y+(.124+.008*(j%2))*scale,'#ded0a8',angle);
  }
}

function *habitat(art:SiteArt,ring:Ring,rocky:boolean,seed:number){
  const f=frame(ring),random=seededRandom(1103+seed);
  art.grade(ring,.054,rocky?'#ada68e':'#a5a878');
  for(let i=0;i<(rocky?13:34);i++){
    const p=f.at((random()-.5)*f.w*.90,(random()-.5)*f.d*.90);
    if(!pointInPolygon(...p,ring))continue;
    const y=art.floor(...p);
    if(rocky){
      const size=.14+random()*.40;
      art.rock(...p,size,.08+size*.46,y,['#a69e8d','#b3ab98','#928a7b'][i%3],random()*Math.PI);
    }else{
      const scale=.073+random()*.081;
      art.ellipsoid(...p,y+.046,scale,.060+.025*(i%2),scale*.49,i%3?'#93996d':'#9a9a6b',f.angle);
    }
  }
  yield;
}

function *forestTracks(art:SiteArt,tracks:Ring[]){
  for(const track of tracks){
    art.path(track,.358,.116,'#9d997a');
    art.path(track,.224,.121,'#b8a680');
    yield;
  }
}

function *perimeterWall(art:SiteArt,a:MapPoint,b:MapPoint){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]),steps=Math.ceil(length/1.25);
  const inside=(p:MapPoint)=>perimeterCrossings.some(({at,clearance})=>Math.hypot(p[0]-at[0],p[1]-at[1])<clearance);
  for(let i=0;i<steps;i++){
    const p=lerp(a,b,i/steps),q=lerp(a,b,(i+1)/steps);
    if(inside(p)||inside(q))continue;
    const base=art.floor(...p),end=art.floor(...q);
    const face=[point(p,base-.041),point(q,end-.041),point(q,end+.142),point(p,base+.142)];
    art.surface(face,i%3?'#8a8570':'#918b74');
    art.surface([...face].reverse(),'#8b8571');
    art.beam(point(p,base+.143),point(q,end+.143),.036,'#a5a08a');
    if(i%2===0)art.box(...p,.061,.061,.193,base-.025,'#95917d');
  }
  yield;
}

const perimeterSections:Ring[]=[];
let section:Ring=[perimeter[0]],sectionLength=0;
for(let i=1;i<perimeter.length;i++){
  const a=perimeter[i-1],b=perimeter[i];
  section.push(b);
  sectionLength+=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(sectionLength<38&&i<perimeter.length-1)continue;
  perimeterSections.push(section);
  section=[b];sectionLength=0;
}

function *wallsAlong(art:SiteArt,section:Ring){
  for(let i=1;i<section.length;i++)yield* perimeterWall(art,section[i-1],section[i]);
}

const deerClearings=(survey.patches.filter(patch=>patch.type==='glade').map(patch=>patch.p)) as Ring[];
const chitalHerds:Scene[]=deerClearings.slice(0,4).flatMap((clearing,i)=>{
  const f=frame(clearing);
  return [-1,0,1].map((side,j)=>{
    const center=f.at(side*f.w*.135,(j%2-.5)*f.d*.19);
    function *build(art:SiteArt){chital(art,center,.54+i*.72+j*.11,1.06-j*.1,j===0);yield;}
    return {id:'mrugavani-chital-'+i+'-'+j,center,near:27,far:76,radius:2,build,
      animate:(model:Group,time:number,elevation:(x:number,z:number)=>number)=>{
        const gait=time*.51+j*.8+i*2;
        const [x,z]=center,mx=x+Math.sin(gait)*.30,mz=z+Math.sin(gait*.56)*.23;
        model.position.set(mx,elevation(mx,mz)-elevation(x,z)+Math.abs(Math.cos(gait*3))*.010,mz);
      }};
  });
});

export const mrugavaniModels:Scene[]=[
  ...chitalHerds,
  ...perimeterSections.map((section,i)=>{
    const center=mean(section);
    const radius=Math.max(...section.map(([x,z])=>Math.hypot(x-center[0],z-center[1])))+3;
    return {id:'mrugavani-perimeter-'+i,center,near:76,far:243,radius,build:(art:SiteArt)=>wallsAlong(art,section)};
  }),
  {id:'mrugavani-main-gate',center:entrance,near:28,far:116,radius:8,build:gate},
  {id:'mrugavani-visitor-grounds',center:middle(forecourt),near:33,far:128,radius:27,build:grounds,
    masks:[forecourt,parking,lawn,lodge,pavilion,shed,rect((u,z)=>[entrance[0]+u,entrance[1]+z],0,-.20,2.18,.44)]},
  ...survey.trails.map((raw,i)=>{
    const paths=raw as Ring[],points=paths.flat(),center=mean(points);
    const radius=Math.max(...points.map(([x,z])=>Math.hypot(x-center[0],z-center[1])))+1.8;
    return {id:'mrugavani-track-'+i,center,near:52,far:178,radius,build:(art:SiteArt)=>forestTracks(art,paths)};
  }),
  ...survey.patches.map(({p,type},i)=>{
    const ring=p as Ring,center=middle(ring);
    return {id:'mrugavani-clearing-'+i,center,near:28,far:112,radius:9,build:(art:SiteArt)=>habitat(art,ring,type==='rock',i),masks:[ring]};
  }),
];
