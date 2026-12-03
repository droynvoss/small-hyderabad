import { pointInPolygon, seededRandom } from './geo.mjs';
import { gable, yard, type Yard } from './heritage-district-kit';
import { poleLight, walls, word } from './hitec-facade';
import { frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import { infrastructureSurvey as survey, healthwaySectionFor, stepwellOpening, type InfrastructureKey } from './infrastructure-places';
import { infrastructurePoint, healthwayFrames, toyRailCurve, depotWashPath, yachtPier, lakeLevelAt, yachtCourses } from './infrastructure-paths';

const stone=['#af9c82','#bdaa8d','#a79680','#c0ab8b','#a2917b'];
const gravel='#c1b4a1';
const rails='#646e6c';
const dark='#4a5350';
const panelColors=['#314e69','#3b5b77','#426582','#395675'];

function warmStrip(art:SiteArt,a:Point3,b:Point3,width:number) {
  const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
  art.box((a[0]+b[0])/2,(a[2]+b[2])/2,length,width,width*.56,(a[1]+b[1])/2,'#f6cc8b',
    -Math.atan2(dz,dx),'lamp');
}

function lampAt(art:SiteArt,s:Yard,u:number,v:number,height=.66) {
  poleLight(art,...s.at(u,v),height);
}

function openShed(art:SiteArt,s:Yard,u:number,v:number,w:number,d:number,h:number,roof:string,shade:string,base?:number) {
  const y=base??s.grade(u,v);
  s.box(u,v,w,d,.12,y-.075,'#bdb6a6');
  const n=Math.max(3,Math.ceil(w/.83));
  for(let i=0;i<=n;i++)for(const side of [-1,1]){
    const x=u+(i/n-.5)*w,z=v+side*d*.44;
    s.box(x,z,.065,.066,h,y,'#8c9187');
    s.box(x,z,.123,.127,.1,y,'#a8a495');
  }
  gable(art,s,u,v,w+.15,d+.16,y+h,.17+d*.035,roof,shade);
  warmStrip(art,s.point(u-w*.37,v,y+h-.045),s.point(u+w*.37,v,y+h-.045),.043);
  art.glow(...withY(s.at(u,v),y+h*.48),Math.min(9,w*.72),10);
}

function withY([x,z]:MapPoint,y:number):Point3 {return [x,y,z];}

function fence(art:SiteArt,ring:Ring,height=.28,spacing=.64) {
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length];
    const count=Math.ceil(Math.hypot(a-x,b-z)/spacing);
    for(let j=0;j<count;j++){
      const f=j/count,t=(j+1)/count,ax=x+(a-x)*f,az=z+(b-z)*f,bx=x+(a-x)*t,bz=z+(b-z)*t;
      const low=art.floor(ax,az),high=art.floor(bx,bz);
      art.box(ax,az,.044,.044,height,low+.014,rails);
      for(const scale of [.43,.96])art.beam([ax,low+height*scale,az],[bx,high+height*scale,bz],.019,rails);
    }
  }
}

function smallUtility(art:SiteArt,s:Yard,u:number,v:number,w:number,d:number,h:number,roof='#998775') {
  const outline=s.rectangle(u,v,w,d),y=s.grade(u,v);
  art.prism(outline,y-.08,h+.08,'#d0c5af',roof);
  for(const side of walls(art,outline)){
    side.ledge(.04,.96,y+h-.045,y+h+.04,.06,'#cebe9c');
    const n=Math.max(1,Math.floor(side.length/.59));
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      side.panel(t-.25/n,t+.25/n,y+h*.43,y+h*.73,'#677674','glass',.026);
      if(i%3===0)side.panel(t-.16/n,t+.14/n,y+h*.45,y+h*.68,'#a99d79','lamp',.031);
    }
  }
}

function panel(art:SiteArt,s:Yard,u:number,v:number,w:number,d:number,y:number,color:string,tilt=.16) {
  const x=u-w/2,b=u+w/2,z=v-d/2,a=v+d/2;
  const low=y-d*tilt/2,high=y+d*tilt/2;
  art.surface([s.point(x,z,high),s.point(b,z,high),s.point(b,a,low),s.point(x,a,low)],color,'glass');
  for(const row of [0,1]){
    const v2=row?a:z,y2=row?low:high;
    art.beam(s.point(x,v2,y2-.013),s.point(b,v2,y2-.013),.028,'#81939a');
  }
  for(let i=1;i<Math.ceil(w/.32);i++){
    const u2=x+i*w/Math.ceil(w/.32);
    art.beam(s.point(u2,z,high+.008),s.point(u2,a,low+.008),.008,'#728696');
  }
}

function* stepwell(art:SiteArt) {
  const {center,angle,length,width}=stepwellOpening;
  const s=yard(art,...center,angle), top=s.grade(0,0)-.008;
  const hole=s.rectangle(0,0,length,width);
  art.grade(s.rectangle(-.02,0,4.65,2.02),.031,'#b6a991',[hole]);
  const coping='#c0b195',granite='#a3927b',pool='#365953';
  for(const side of [-1,1]){
    s.box(0,side*(width/2+.055),length+.19,.135,.126,top-.026,coping);
    const v=side*(width/2+.12);
    for(let i=0;i<=24;i++){
      const u=(i/24-.5)*3.76;
      s.box(u,v,.019,.023,.113,top+.079,'#5a5a4d');
      if(i%6===0)s.box(u,v,.068,.074,.125,top+.016,granite);
    }
    art.beam(s.point(-1.88,v,top+.186),s.point(1.88,v,top+.186),.022,'#655e4f');
    art.beam(s.point(-1.88,v,top+.111),s.point(1.88,v,top+.111),.015,'#726857');
    warmStrip(art,s.point(-1.64,side*.625,top+.015),s.point(1.70,side*.625,top+.015),.028);
    for(let i=0;i<4;i++)art.glow(...s.point(-1.15+i*.73,side*.44,top-.20),1.17,3.55);
  }
  for(const u of [-1.85,1.85])s.box(u,0,.10,1.63,.092,top-.025,coping);

  // Descending landings recede towards the pool and expose six separate courses of retaining wall.
  for(let tier=0;tier<6;tier++){
    const y=top-(tier+1)*.237;
    const left=-length/2+.053+tier*.215,right=length/2-.025-tier*.062;
    const outer=width/2-tier*.064,ledge=.074;
    for(const side of [-1,1]){
      s.box((left+right)/2,side*(outer-ledge/2),right-left,ledge,.245,y,stone[tier%stone.length]);
      s.box((left+right)/2,side*(outer-ledge*.66),right-left+.013,ledge*.70,.027,y+.019,coping);
      for(let course=0;course<3;course++){
        const uCount=Math.ceil((right-left)/.24);
        for(let i=0;i<uCount;i++){
          const u=left+(i+.5)*(right-left)/uCount;
          s.box(u,side*(outer-ledge-.006),(right-left)/uCount-.007,.018,.071,y+.016+course*.076,stone[(i*3+course+tier)%stone.length]);
        }
      }
      if(tier===1||tier===3){
        const a=left+.12,b=right-.09,v=side*(outer-ledge-.027);
        warmStrip(art,s.point(a,v,y+.034),s.point(b,v,y+.034),.022);
        art.glow(...s.point(.33,v*.75,y+.09),.78,2.4);
      }
    }
    s.box(right-.03,0,.077,outer*2,.249,y,stone[(tier+2)%stone.length]);
    const run=.216,steps=4;
    for(let i=0;i<steps;i++){
      const u=left+(i+.5)*run/steps;
      const height=.24+(steps-i-1)*.059;
      s.box(u,0,run/steps+.008,outer*2-.08,height,y-.018,stone[(i+tier)%stone.length]);
      if(i===steps-1&&tier%2===0)for(const side of [-1,1]){
        s.box(u,side*(outer-.127),.030,.112,.014,y+height-.017,'#e6c38b','lamp');
      }
    }
    yield;
  }

  const surface=top-1.39;
  s.box(.58,0,1.54,.65,.19,surface-.19,'#656d59');
  s.box(.58,0,1.48,.62,.015,surface+.01,pool, 'glass');
  s.box(1.24,0,.11,.69,.26,surface-.09,'#94836b');
  s.box(-.20,0,.13,.69,.16,surface+.023,'#aa957a');
  for(let i=0;i<15;i++){
    const u=-.09+(i%7)*.20,v=-.24+Math.floor(i/7)*.20;
    s.box(u,v,.067+(i%4)*.021,.009,.004,surface+.028,i%3===1?'#75928a':'#607f72');
  }
  for(const v of [-.421,.421]){
    for(let i=0;i<6;i++){
      const u=.175+i*.169;
      s.box(u,v,.027,.153,.25,top-.66,'#a9977c');
      const side=v>0?-1:1;
      const center:MapPoint=s.at(u,v+side*.082);
      art.arch(...center,top-.645,.13,.154,s.angle,'#6f6252',false);
      art.arch(...s.at(u,v+side*.092),top-.622,.084,.098,s.angle,'#85725d',false);
    }
  }

  // Cross-passage above the access stairs and the arched niches on the headwall.
  const gate=-1.02, gateY=top-.54;
  for(const side of [-1,1])s.box(gate,side*.39,.29,.33,.50,gateY,stone[side===1?1:2]);
  s.box(gate,0,.32,1.09,.094,top-.012,coping);
  const radius=.27,face=gate+.17;
  for(let i=0;i<11;i++){
    const arc=(t:number,r:number)=>s.point(face,Math.cos(t)*r,gateY+.25+Math.sin(t)*r);
    const a=i*Math.PI/11,b=(i+1)*Math.PI/11;
    art.surface([arc(a,radius),arc(b,radius),arc(b,radius+.069),arc(a,radius+.069)],stone[i%stone.length]);
  }
  for(const offset of [-.30,0,.30]) {
    const [x,z]=s.at(1.725,offset);
    art.arch(x,z,top-.49,.19,.26,Math.PI/2-angle,'#6d6255',false);
    art.arch(x-.009,z,top-.48,.144,.207,Math.PI/2-angle,'#86745d',false);
    art.glow(...s.point(1.61,offset,top-.38),.75,2.4);
  }
  for(const [u,v] of [[-2.11,-.91],[-.75,.91],[.99,-.91],[2.10,.91]]){
    const [x,z]=s.at(u,v),y=s.grade(u,v);
    art.cylinder(x,z,.021,.32,y,'#746b59',9,.013);
    art.box(x,z,.073,.063,.033,y+.31,'#ddc39a',s.angle,'lamp');
    art.glow(x,z,y+.29,1.05,2.25);
  }
  for(const side of [-1,1]){
    const [x,z]=s.at(2.12,side*.80);
    s.box(2.12,side*.80,.282,.27,.091,art.floor(x,z)+.02,'#a6967c');
    art.ellipsoid(x,z,art.floor(x,z)+.123,.129,.079,.112,'#65794f');
    for(let i=0;i<13;i++){
      const u=(i-6)*.285;
      s.box(u,side*.907,.268,.193,.018,s.grade(u,side*.907)+.039,stone[(i+2)%stone.length]);
    }
  }
}

function* wind(art:SiteArt) {
  const s=yard(art,...survey.centers.wind,.42);
  const outline=s.rectangle(0,0,3.7,2.55);
  art.grade(outline,.046,'#a89d87');
  art.grade(s.rectangle(.17,-.12,3.13,1.80),.052,'#aea998');
  const y=s.grade(0,0);
  s.box(.68,0,.39,.39,.09,y+.018,'#c1bcaa');
  art.cylinder(...s.at(.68,0),.054,.99,y+.08,'#ced7cf',12,.036);
  for(let i=0;i<3;i++){
    panel(art,s,-1.14+i*.46,.26,.42,.40,y+.30,panelColors[i]);
    s.box(-1.14+i*.46,.26,.038,.052,.28,y+.024,'#929b95');
  }
  s.box(-1.23,-.48,.31,.26,.35,y+.035,'#9da69c');
  fence(art,s.rectangle(0,0,3.52,2.29),.225,.46);
  for(const [u,v] of [[-1.8,.92],[1.7,-.90]])lampAt(art,s,u,v,.50);
  yield;
}

function rectangularBasin(art:SiteArt,s:Yard,u:number,v:number,w:number,d:number,water:string,divisions=1) {
  const y=s.grade(u,v),thick=.16;
  s.box(u,v,w,d,.21,y-.11,'#a39683');
  for(let i=0;i<divisions;i++){
    const a=u-w/2+(i+.5)*w/divisions;
    s.box(a,v,w/divisions-.16,d-.19,.013,y+.104,water,'glass');
    s.box(a,v+d*.24,w/divisions-.18,.027,.012,y+.121,'#719185','glass');
    s.box(u-w/2+(i+1)*w/divisions,v,thick,d,.07,y+.12,'#b7ae92');
  }
  for(const side of [-1,1]){
    s.box(u,v+side*d/2,w+.10,thick,.153,y+.063,'#c1b398');
    s.box(u+side*w/2,v,thick,d,.156,y+.063,'#b4aa90');
  }
}

function clarifier(art:SiteArt,x:number,z:number,r:number,color:string,bridge=.12) {
  const y=art.floor(x,z);
  art.prism(oval(x,z,r,r,40),y-.14,.38,'#afa894','#a9a286',[oval(x,z,r-.151,r-.151,40)]);
  art.cylinder(x,z,r-.148,.048,y+.123,color,40);
  art.cylinder(x,z,r*.115,.19,y+.167,'#bbb9a1',16);
  const s=yard(art,x,z,bridge);
  s.box(r*.085,0,r*1.72,.115,.045,y+.276,'#89948c');
  for(const sign of [-1,1])art.beam(s.point(-r*.77,sign*.063,y+.408),s.point(r*.91,sign*.063,y+.408),.021,'#b3beb0');
}

function* filter(art:SiteArt) {
  const s=yard(art,...infrastructurePoint(78.43455,17.40037),.23);
  const beds=yard(art,...infrastructurePoint(78.43595,17.39979),.23);
  art.grade(s.rectangle(-2.3,0,12.4,12.2),.028,'#a49a81');
  art.grade(beds.rectangle(.37,0,9.6,4.4),.034,'#aa9e87');
  for(const side of [-1,1])rectangularBasin(art,s,-2.3+side*3.06,side*.14,4.7,8.8,side>0?'#41665d':'#4d7165',2);
  clarifier(art,...infrastructurePoint(78.43508,17.40044),1.47,'#46695f',.20);
  rectangularBasin(art,beds,.65,.38,6.6,3.1,'#476c64',4);
  rectangularBasin(art,beds,.65,-4.66,6.9,3.4,'#52736a',1);
  smallUtility(art,beds,.57,-2.55,7.3,.87,.47,'#a48470');
  smallUtility(art,s,-1.2,7.0,5.3,1.3,.51,'#a7836a');
  smallUtility(art,s,2.64,-7.0,4.4,1.3,.53);
  art.path([s.at(-9,7.8),s.at(6.5,7.8),beds.at(-4.72,3.2)],.57,.047,gravel);
  for(const u of [-7.9,-.3,3.6])lampAt(art,s,u,7.3,.56);
  for(const u of [-3.92,3.72])lampAt(art,beds,u,2.16,.55);
  yield;
}

function* amber(art:SiteArt) {
  const s=yard(art,...infrastructurePoint(78.53103,17.38108),-.66);
  const lagoon=yard(art,...infrastructurePoint(78.53307,17.38328),-.65);
  art.grade(survey.amberBoundary,.017,'#939f7c');
  for(let row=0;row<2;row++)for(let col=0;col<3;col++){
    rectangularBasin(art,lagoon,(col-1)*9.25,(row-.42)*7.7,8.83,7.18,row%2?'#53776b':'#4b6f65',2);
    yield;
  }
  for(let i=0;i<3;i++){
    clarifier(art,...s.at(-9.8+i*5.7,-4.6),2.50,i%2?'#597986':'#567972',.11+i*.24);
    yield;
  }
  rectangularBasin(art,s,9.85,2.15,7.2,9.9,'#456a67',3);
  rectangularBasin(art,s,1.75,3.3,5.9,5.3,'#628474',2);
  smallUtility(art,s,-5.8,3.1,4.8,2.17,.86,'#8c9d94');
  smallUtility(art,s,-11.5,1.0,3.15,2.15,.69,'#b1a491');
  art.path([s.at(-14,5.25),s.at(5.18,5.25),s.at(5.15,-10.9),lagoon.at(-13.9,4.9)],.64,.05,'#aaa795');
  for(const [u,v] of [[-12,5.55],[-6,5.44],[.35,5.48],[5.14,-7.49],[12.5,7.8]])lampAt(art,s,u,v,.69);
}

function* market(art:SiteArt) {
  const s=yard(art,...survey.centers.market,.12);
  const random=seededRandom(61092);
  art.grade(survey.marketBoundary,.031,'#b6a68e');
  for(const [row,v] of [-8.2,-1.65,6.5].entries()){
    for(const [col,u] of [-7.6,1.5,10.6].entries()){
      const y=s.grade(u,v);
      openShed(art,s,u,v,7.92,2.71,.66,row===2?'#aeb9b7':col===2?'#8faba9':'#a5a8a0','#879397',y);
      for(let i=0;i<14;i++){
        const x=u+(random()-.5)*6.4,z=v+(random()-.5)*2.6,y2=s.grade(x,z)+.05;
        s.box(x,z,.23,.18,.12,y2,['#96904f','#a95340','#729259','#a98b44'][i%4]);
      }
      yield;
    }
    art.path([s.at(-12.15,v+2.04),s.at(15.13,v+2.04)],1.18,.051,'#a59b8a');
    lampAt(art,s,-11.45,v+1.92,.72);lampAt(art,s,7.68,v+1.94,.74);
  }
  // Biogas equipment, mixed market waste receiving floor and utility yard.
  const g=yard(art,...infrastructurePoint(78.49588,17.47265),-.32);
  art.grade(g.rectangle(0,0,7.9,5.8),.041,'#b9ad98');
  const y=g.grade(0,0);
  for(const x of [-2.32,.36]){
    art.cylinder(...g.at(x,-.78),.86,.94,y+.027,'#619081',28);
    art.ellipsoid(...g.at(x,-.78),y+.96,.87,.36,.87,'#4b746b');
    art.cylinder(...g.at(x,-.78),.88,.075,y+.88,'#aab6a0',28);
    art.beam(g.point(x,-1.60,y+.63),g.point(x,-2.30,y+.63),.065,'#a1b388');
  }
  art.beam(g.point(-2.3,-2.30,y+.63),g.point(2.45,-2.30,y+.63),.065,'#a1b388');
  openShed(art,g,2.26,.45,2.02,3.37,.89,'#a1b2b2','#798e94');
  smallUtility(art,g,-2.0,1.61,2.62,1.14,.54,'#927d6b');
  fence(art,g.rectangle(-.29,-.25,7.05,5.31),.25,.52);
  for(const x of [-3.92,2.49])lampAt(art,g,x,2.73,.82);
}

function* solar(art:SiteArt) {
  for(const [index,ring] of survey.solarFields.entries()){
    art.grade(ring,.038,'#80936d');
    const [x,z]=middle(ring),s=yard(art,x,z);
    const minZ=Math.min(...ring.map(p=>p[1])),maxZ=Math.max(...ring.map(p=>p[1]));
    const minX=Math.min(...ring.map(p=>p[0])),maxX=Math.max(...ring.map(p=>p[0]));
    const d=.52,l=1.26;
    for(let row=0,zz=minZ+.49;zz<maxZ-.36;row++,zz+=.89){
      if(row%8===7)continue;
      for(let col=0,xx=minX+.77;xx<maxX-.52;col++,xx+=l+.06){
        if(![-1,1].every(a=>[-1,1].every(b=>pointInPolygon(xx+a*l*.54,zz+b*d*.58,ring))))continue;
        const y=art.floor(xx,zz),u=xx-x,v=zz-z;
        panel(art,s,u,v,l,d,y+.17,panelColors[(row*13+col*3+index)%4],.23);
        art.box(xx,zz,.066,.056,.18,y-.015,'#8c9990');
      }
      yield;
    }
    const [a,b]=ring[0];
    lampAt(art,s,a-x+.38,b-z+.54,.66);
    smallUtility(art,s,a-x+.71,b-z+1.1,1.12,.64,.35,'#9daca1');
  }
}

function* cycle(art:SiteArt,_:unknown,site:CitySite) {
  const section=healthwaySectionFor(site),frames=healthwayFrames(section);
  art.path(section,.62,.060,'#c2bcb5');
  art.path(section,.472,.070,'#806c80');
  for(const sign of [-1,1]){
    const stripe=frames.map(p=>p.offset(sign*.079));
    art.path(stripe,.012,.079,'#e4c9cf');
  }
  for(let i=0;i<frames.length-1;i++){
    const a=frames[i],b=frames[i+1];
    const roof=(frame:typeof a,side:number)=>{
      const at=frame.offset(side*.342);
      return withY(at,art.floor(...frame.center)+.415-side*.044);
    };
    art.surface([roof(a,-1),roof(a,1),roof(b,1),roof(b,-1)],panelColors[i%4],'glass');
    for(const side of [-1,1]){
      const from=roof(a,side),to=roof(b,side);
      art.beam(from,to,.029,'#788d92');
    }
    const at=a.offset(-.28),ground=art.floor(...at);
    art.box(...at,.041,.048,.43,ground+.05,'#abb2aa');
    art.beam(roof(a,-1),roof(a,1),.025,'#a4b2ad');
    warmStrip(art,withY(a.offset(.21),art.floor(...a.center)+.345),
      withY(b.offset(.21),art.floor(...b.center)+.345),.016);
    if(i%9===0)art.glow(...withY(a.center,ground+.31),1.3,2.25);
    if(i%16===0)yield;
  }
}

function track(art:SiteArt,path:MapPoint[],gauge:number,ballast:number,sleeperStep:number) {
  const frames=healthwayFrames(path,sleeperStep);
  if(frames.length<2)return;
  art.path(path,ballast,.075,'#9e9485');
  for(const side of [-1,1])art.path(frames.map(p=>p.offset(side*gauge/2)),.023,.139,'#616b69');
  for(const f of frames){
    const angle=Math.atan2(f.tangent[1],f.tangent[0]);
    art.box(...f.center,.051,ballast*.86,.028,art.floor(...f.center)+.116,'#847768',-angle);
  }
}

function* depot(art:SiteArt) {
  for(const ring of survey.depotBuildings){
    const f=frame(ring),s=yard(art,f.x,f.z,-f.angle);
    const y=s.grade(0,0), h=f.d>4?1.23:.91;
    art.prism(ring,y-.24,h+.24,'#b8c0b4','#a0b1b1');
    for(const face of walls(art,ring)){
      const count=Math.max(1,Math.floor(face.length/.71));
      face.ledge(0,1,y+h-.10,y+h+.022,.051,'#98a5a4');
      for(let i=0;i<count;i++){
        const t=(i+.5)/count;
        face.panel(t-.29/count,t+.29/count,y+h*.22,y+h*.76,'#596b6c','glass',.028);
        if(i%3===1)face.panel(t-.26/count,t+.25/count,y+h*.72,y+h*.76,'#dacaa3','lamp',.036);
      }
    }
    if(f.d>4)for(let v=-f.d*.35;v<f.d*.40;v+=1.15){
      s.box(0,v,f.w*.94,.19,.065,y+h,'#d5e0d8', 'glass');
    }
    yield;
  }
  const f=frame(survey.washOutline),s=yard(art,f.x,f.z,-f.angle);
  openShed(art,s,0,0,f.w,f.d,1.14,'#acb9bc','#789093');
  for(const x of [-1.16,-.38,.38,1.16])for(const sign of [-1,1]){
    art.cylinder(...s.at(x,sign*f.d*.31),.064,.55,s.grade(x,sign*f.d*.31)+.23,'#3f827d',10);
  }
  for(const line of survey.depotSidings){
    track(art,line,.151,.39,.59);
    yield;
  }
  track(art,depotWashPath,.151,.36,.46);
  for(const [x,z] of depotWashPath) poleLight(art,x+.7,z,.73);
}

function* yacht(art:SiteArt) {
  const s=yard(art,...yachtPier,-1.69);
  const lake=lakeLevelAt();
  const surface=art.floor(...lake)+.22;
  for(const [x,z] of yachtCourses[0]){
    art.cylinder(x,z,.078,.126,surface-.101,'#bc8061',10,.046);
    art.lamp(x,z,surface+.025);
  }
  const q=yard(art,...infrastructurePoint(78.47586,17.42935),-.12);
  const y=q.grade(0,0);
  q.box(0,0,1.61,2.56,.61,y-.055,'#d4c8a9');
  gable(art,q,0,0,1.75,2.70,y+.55,.31,'#9eaeac','#748c90');
  const front=walls(art,q.rectangle(0,0,1.64,2.60))[2];
  word(front,'YCH',.5,y+.38,.052,'#dfd7b7',false,.033,'lamp');
  art.path([q.at(0,-2.02),q.at(0,0),s.at(-4.88,0)],.57,.052,'#bdb299');
  for(let i=0;i<survey.pier.length-1;i++){
    const a=survey.pier[i],b=survey.pier[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(d<.045)continue;
    const y2=surface+.055;
    art.beam(withY(a,y2),withY(b,y2),.74,'#b2a896',.126);
  }
  s.box(.5,0,3.65,.69,.14,surface-.020,'#ab9176');
  for(let i=0;i<15;i++)s.box(-1.27+i*.238,0,.222,.71,.038,surface+.105,i%3?'#bfa887':'#a79079');
  for(const [u,v] of [[-1.21,-.37],[.24,.38],[1.81,.34]])art.lamp(...s.at(u,v),surface+.185);
  for(const [u,v] of [[-.41,.87],[.29,.89],[1.02,.93]]){
    const [x,z]=s.at(u,v);
    art.ellipsoid(x,z,surface-.015,.42,.105,.159,'#dbd6bc',s.angle);
    art.box(x,z,.19,.15,.031,surface+.062,'#729093',s.angle);
  }
  yield;
}

function* ntr(art:SiteArt) {
  const curve=toyRailCurve(art.floor);
  const points=curve.getSpacedPoints(Math.ceil(curve.getLength()/.62)).map(p=>[p.x,p.z] as MapPoint);
  track(art,points,.110,.29,.36);
  const first=curve.getPointAt(.012),t=curve.getTangentAt(.012);
  const s=yard(art,first.x,first.z,Math.atan2(t.z,t.x));
  const y=s.grade(0,0);
  openShed(art,s,0,.52,2.68,.79,.53,'#ae715e','#875e50');
  s.box(0,.54,2.77,.713,.056,y+.12,'#bcb099');
  for(const offset of [-1.59,1.59])lampAt(art,s,offset,.88,.53);
  const random=seededRandom(43906);
  for(let i=0;i<30;i++){
    const p=curve.getPointAt((i+.21)/30),t=curve.getTangentAt((i+.21)/30);
    const offset=(i%2?-1:1)*(.86+random()*.90);
    const x=p.x+t.z*offset,z=p.z-t.x*offset;
    // Preserve path-side structures at the station and the open western platform.
    if(Math.hypot(x-first.x,z-first.z)<2.1)continue;
    art.tree(x,z,.52+random()*.75,['#718d61','#547c5f','#7c9163'][i%3],i%7===0);
    if(i%7===3)art.lamp(x+t.z*.28,z-t.x*.28,art.floor(x,z)+.11);
  }
  yield;
}

type Builder=(art:SiteArt,survey:unknown,site:CitySite)=>Generator;
export const infrastructureBuilders:Record<InfrastructureKey,Builder>={
  'infra:step':stepwell,'infra:wind':wind,'infra:filter':filter,'infra:amber':amber,
  'infra:market':market,'infra:solar':solar,'infra:cycle':cycle,'infra:depot':depot,
  'infra:yacht':yacht,'infra:ntr':ntr,
};

