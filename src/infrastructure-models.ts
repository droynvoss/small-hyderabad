import { necklaceLamp, necklacePaving } from './necklace-walk';
import { eastJoin, westJoin } from './ambedkar-grounds';
import { cycleFrame } from './healthway-bike';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { gable, yard, type Yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import { infrastructureSurvey as survey, narsingiEntry, healthwaySectionFor, lakefrontEdges, ntrPavilionIsland, stepwellOpening, type InfrastructureKey } from './infrastructure-places';
import { infrastructurePoint, healthwayFrames, toyRailCurve, yachtPier, lakeLevelAt, yachtCourses } from './infrastructure-paths';
import { sculptureWalk } from './bund-gardens';
import { bundLantern, bundLakeside } from './bund-lakeside';
import { buildFrontage } from './landmark-boundaries';
import { parkedCar } from './saidabad-art';
import { precinctBoundary, precinctGround, precinctSurvey } from './precinct-parcels';

const stone=['#af9c82','#bdaa8d','#a79680','#c0ab8b','#a2917b'];
const gravel='#c1b4a1';
const rails='#646e6c';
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

function* stepwellCampus(art:SiteArt) {
  // The interpretation centre is the narrow block between the well and garden.
  const gallery:Ring=[[302.55,-285.04],[303.04,-285.00],[302.89,-283.31],[302.40,-283.35]];
  const [gx,gz]=middle(gallery),floor=art.floor(gx,gz)+.025,roof=floor+.73;
  art.prism(gallery,floor,.73,'#c0c1b0','#b6b6a6');
  roofEdge(art,gallery,roof+.048,'#d0cbba',.038);
  const faces=walls(art,gallery),gardenSide=edgeFacing(faces,1,0),wellSide=edgeFacing(faces,-1,0);
  for(const face of [gardenSide,wellSide]){
    face.ledge(.01,.99,floor+.333,floor+.385,.17,'#c8c7b7');
    face.ledge(.01,.99,floor+.676,floor+.720,.12,'#c8c7b7');
    for(const [a,b] of [[.07,.20],[.30,.70],[.80,.93]]){
      face.panel(a,b,floor+.045,floor+.290,'#575f59','glass',.027);
      face.panel(a,b,floor+.429,floor+.633,'#63716a','glass',.027);
      face.panel(a+.012,b-.012,floor+.075,floor+.274,'#b8aa7c','window-light',.034);
      face.panel(a+.012,b-.012,floor+.465,floor+.609,'#a99e76','window-light',.034);
      for(const t of [a,(a+b)/2,b]){
        face.panel(t-.003,t+.003,floor+.053,floor+.293,'#8a8b7a','metal',.040);
        face.panel(t-.003,t+.003,floor+.425,floor+.64,'#8a8b7a','metal',.040);
      }
    }
    for(let i=0;i<=18;i++){
      const t=.025+i*.95/18;
      face.panel(t-.004,t+.004,floor+.385,floor+.52,'#565c54','metal',.169);
    }
    face.panel(.02,.98,floor+.505,floor+.524,'#63675d','metal',.176);
    const [x,,z]=face.point(.5,floor,.20);
    art.glow(x,z,floor+.37,1.6,2.8);
  }
  word(wellSide,'STEPWELL GALLERY',.53,floor+.315,.015,'#f3e5c9',false,.046);
  const service=yard(art,gx,gz,.088);
  service.box(-.044,.44,.23,.22,.141,roof+.021,'#a5a795');
  service.box(-.045,.44,.26,.25,.035,roof+.163,'#b9b7a6');
  // Stone apron carries visitors between the well and museum without covering the shaft.
  const entryCourt:Ring=[[302.17,-285.18],[303.24,-285.13],[303.04,-283.01],
    [301.95,-283.04],[300.9,-283.52],[302.17,-283.60]];
  art.grade(entryCourt,.042,'#c7bba5');
  // Paved gallery threshold, north and south exits and a low terraced court.
  for(const t of [.14,.5,.86]){
    wellSide.ledge(t-.071,t+.071,floor+.02,floor+.052,.18,'#b9aa93');
    wellSide.ledge(t-.066,t+.066,floor+.05,floor+.075,.115,'#d5c8aa');
  }
  for(let i=0;i<5;i++)service.box(-.54,(i-2)*.33,.14,.297,.018,service.grade(-.54,(i-2)*.33)+.049,'#ddceb8');
  const g=yard(art,304.32,-284.06,.018);
  const boundary:Ring=g.rectangle(0,0,2.46,2.05);
  art.grade(boundary,.047,'#b4a18b');
  art.grade(g.rectangle(-.13,0,1.69,1.38),.058,'#88975e');
  const loop=g.rectangle(-.12,0,1.82,1.57);
  art.path([...loop,loop[0]],.142,.071,'#dbcbac');
  art.path([g.at(-1.38,-.15),g.at(-1.03,-.15)],.244,.075,'#d5c9b5');
  for(const face of walls(art,boundary)){
    const runs=face.nx<-.8?[[0,.19],[.38,.52],[.69,1]]:[[0,1]];
    for(const [a,b] of runs){
      const count=Math.ceil((b-a)*face.length/.45);
      for(let j=0;j<count;j++){
        const t=a+(b-a)*j/count,end=a+(b-a)*(j+1)/count;
        const [x,,z]=face.point(t,0),base=art.floor(x,z)+.046;
        face.ledge(t,end,base-.05,base+.096,.033,'#b9ab92');
        face.ledge(t,end,base+.21,base+.23,.03,'#574d40');
        for(let k=0;k<5;k++){
          const q=t+(end-t)*k/5;
          face.ledge(q,q+.007,base+.09,base+.21,.023,'#6c5c49');
        }
      }
    }
  }
  for(let tier=0;tier<3;tier++){
    const u=.928+tier*.098;
    for(let j=-2;j<=2;j++){
      const v=j*.232;
      g.box(u-.023*j*j,v,.096,.224,.067+tier*.053,g.grade(u,v)+.054,stone[tier]);
    }
  }
  for(const v of [-.54,.54])for(const u of [-.54,.16]){
    const base=g.grade(u,v);
    g.box(u,v,.36,.104,.04,base+.148,'#9d7552');
    for(const d of [-.11,.11])g.box(u+d,v,.042,.088,.095,base+.055,'#776957');
  }
  for(const [u,v] of [[-1.12,.88],[1.06,-.86],[1.05,.86],[-1.11,-.88]]){
    const [x,z]=g.at(u,v);
    poleLight(art,x,z,.42);
    art.glow(x,z,g.grade(u,v)+.39,1.02,2.25);
  }
  yield;
}

function* stepwell(art:SiteArt) {
  const {center,angle,length,width}=stepwellOpening;
  const s=yard(art,...center,angle), top=s.grade(0,0)-.008;
  const hole=s.rectangle(0,0,length,width);
  art.grade(s.rectangle(-.02,0,4.65,2.02),.031,'#b6a991',[hole]);
  const coping='#ded8c5',granite='#948b7b',pool='#244e4a';
  const glowAt=(u:number,v:number,y:number,range:number,power:number)=>{
    const [x,z]=s.at(u,v);
    art.glow(x,z,y,range,power);
  };
  // A walk-through pointed portal at the western landing with a stepped cornice.
  const portal=-2.13;
  for(const side of [-1,1]){
    s.box(portal,side*.39,.17,.19,.739,top+.025,coping);
    s.box(portal,side*.39,.21,.22,.07,top+.03,granite);
    s.box(portal,side*.39,.20,.22,.04,top+.42,'#bba886');
    const edge=(j:number,cap=false)=>s.point(portal-.09,side*.295*(1-(j/9)**1.7),top+(cap?.766:.425+.31*j/9));
    for(let i=0;i<9;i++){
      const a=edge(i),b=edge(i+1);
      art.surface([a,b,edge(i+1,true),edge(i,true)],coping);
      art.beam(a,b,.035,'#c5b392');
    }
  }
  s.box(portal,0,.22,1.03,.061,top+.754,coping);
  s.box(portal,0,.25,1.08,.028,top+.815,'#baab90');
  glowAt(portal,0,top+.54,1.15,2.1);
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
    for(let i=0;i<4;i++)glowAt(-1.15+i*.73,side*.44,top-.20,1.17,3.55);
  }
  s.box(1.85,0,.10,1.63,.092,top-.025,coping);
  for(const side of [-1,1])s.box(-1.85,side*.555,.10,.52,.092,top-.025,coping);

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
        glowAt(.33,v*.75,y+.09,.78,2.4);
      }
    }
    s.box(right-.03,0,.077,outer*2,.249,y,stone[(tier+2)%stone.length]);
    const run=.215,steps=4;
    for(let i=0;i<steps;i++){
      const u=left+(i+.5)*run/steps;
      const height=.018+(steps-i-1)*.237/steps;
      s.box(u,0,run/steps+.002,Math.min(.51,outer*2-.18),height+.08,y-.098,stone[(i+tier)%stone.length]);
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
  // The carved headwall terminates the well. A short terrace runs behind it.
  s.box(1.866,0,.151,1.38,.62,top-.275,'#a99578');
  s.box(1.927,0,.264,1.44,.061,top+.335,'#c0ac8c');
  s.box(2.08,0,.255,1.28,.057,top+.013,'#c5b79e');
  for(const offset of [-.39,0,.39]){
    const [x,z]=s.at(1.778,offset);
    art.arch(x,z,top-.096,.302,.377,Math.PI/2-angle,'#c0aa87',false);
    const [a,b]=s.at(1.765,offset);
    art.arch(a,b,top-.087,.236,.297,Math.PI/2-angle,'#665c50',false);
    s.box(1.732,offset,.048,.271,.039,top-.103,'#b2a084');
    glowAt(1.60,offset,top-.022,.72,1.80);
  }
  for(const offset of [-.585,-.195,.195,.585]){
    s.box(1.75,offset,.078,.071,.388,top-.098,'#b6a07e');
    s.box(1.721,offset,.121,.096,.030,top+.258,'#c1ae8a');
  }
  for(let i=0;i<=10;i++){
    const v=-.668+i*.1336;
    s.box(2.044,v,.026,.024,.138,top+.39,'#65665d');
  }
  art.beam(s.point(2.044,-.685,top+.527),s.point(2.044,.685,top+.527),.020,'#68685e');
  for(const [u,v] of [[-2.11,-.91],[-.75,.91],[.99,-.91],[2.10,.91]]){
    const [x,z]=s.at(u,v),y=s.grade(u,v);
    art.cylinder(x,z,.021,.32,y,'#746b59',9,.013);
    art.box(x,z,.073,.063,.033,y+.31,'#ddc39a',s.angle,'lamp');
    art.glow(x,z,y+.29,1.05,2.25);
  }
  for(const side of [-1,1]){
    const [x,z]=s.at(2.12,side*.80);
    s.box(2.12,side*.80,.17,.16,.117,art.floor(x,z)+.02,granite);
    for(let i=0;i<22;i++){
      const u=-1.68+i*.16;
      s.box(u,side*.693,.052,.014,.062,top+.04,'#9e9380');
    }
    for(let i=0;i<13;i++){
      const u=(i-6)*.285;
      s.box(u,side*.907,.268,.193,.018,s.grade(u,side*.907)+.039,stone[(i+2)%stone.length]);
    }
  }
  yield* stepwellCampus(art);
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

function rectangularBasin(s:Yard,u:number,v:number,w:number,d:number,water:string,divisions=1) {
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
  for(const side of [-1,1])rectangularBasin(s,-2.3+side*3.06,side*.14,4.7,8.8,side>0?'#41665d':'#4d7165',2);
  clarifier(art,...infrastructurePoint(78.43508,17.40044),1.47,'#46695f',.20);
  rectangularBasin(beds,.65,.38,6.6,3.1,'#476c64',4);
  rectangularBasin(beds,.65,-4.66,6.9,3.4,'#52736a',1);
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
    rectangularBasin(lagoon,(col-1)*9.25,(row-.42)*7.7,8.83,7.18,row%2?'#53776b':'#4b6f65',2);
    yield;
  }
  for(let i=0;i<3;i++){
    clarifier(art,...s.at(-9.8+i*5.7,-4.6),2.50,i%2?'#597986':'#567972',.11+i*.24);
    yield;
  }
  rectangularBasin(s,9.85,2.15,7.2,9.9,'#456a67',3);
  rectangularBasin(s,1.75,3.3,5.9,5.3,'#628474',2);
  smallUtility(art,s,-5.8,3.1,4.8,2.17,.86,'#8c9d94');
  smallUtility(art,s,-11.5,1.0,3.15,2.15,.69,'#b1a491');
  art.path([s.at(-14,5.25),s.at(5.18,5.25),s.at(5.15,-10.9),lagoon.at(-13.9,4.9)],.64,.05,'#aaa795');
  for(const [u,v] of [[-12,5.55],[-6,5.44],[.35,5.48],[5.14,-7.49],[12.5,7.8]])lampAt(art,s,u,v,.69);
}

function* market(art:SiteArt) {
  const random=seededRandom(61092);
  precinctGround(art,'market','#a89f8d',.04);
  yield* precinctBoundary(art,'market',.29,'#aaa18b');
  for(const [i,building] of precinctSurvey.market.buildings.entries()){
    const [x,z,w,d,heading]=building.shed!;
    const s=yard(art,x,z,heading),y=s.grade(0,0)+.041;
    if(w<1){
      smallUtility(art,s,0,0,w,d,.29,'#9b9c90');
      continue;
    }
    openShed(art,s,0,0,w-.16,d-.17,d>2.6?.71:.61,
      ['#b0b7b4','#989f9a','#9ba7a6'][i%3],'#808f91',y);
    for(let u=-w*.44;u<w*.45;u+=.25+random()*.28){
      for(const v of [-1,1]){
        const height=.07+random()*.07;
        s.box(u,v*d*.30,.157,.127,height,y,
          ['#9a9351','#98624d','#758750','#ab8b54'][Math.floor(random()*4)]);
        if(random()>.45)s.box(u,v*d*.30,.134,.109,.021,y+height,'#877857');
      }
    }
    for(const u of [-w*.30,w*.30]){
      const at=s.at(u,d*.50);
      art.box(...at,.050,.043,.44,art.floor(...at),'#7f8578',s.angle);
    }
    yield;
  }
  for(const [x,z] of [[330.44,-741.12],[340.21,-741.18],[347.88,-741.15],[355.48,-741.32],[346.42,-747.39],[333.95,-750.79]])poleLight(art,x,z,.72);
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

function cycleRental(art:SiteArt) {
  // Narsingi Hub, west of the service road. The pickup counter is south
  // of the through entrance, with a separate washroom building to the NW.
  const court=yard(art,...narsingiEntry,.046);
  art.grade([[-6.12,-4.31],[-.56,-4.31],[-.56,5.77],[-2.07,5.77],[-6.12,-2.02]].map(([u,v])=>court.at(u,v)),.042,'#b7ad9e');
  art.path([court.at(-5.36,-3.61),court.at(-1.4,-3.61),court.at(-1.4,0)],.20,.054,'#d3c6ac');
  art.path([court.at(-3.61,0),court.at(-.302,0)],.70,.059,'#bc8574');
  const wash=court.grade(-5.44,-2.48)+.068;
  court.box(-5.44,-2.48,.86,1.46,.36,wash-.026,'#d8c7ac');
  court.box(-5.44,-2.48,.96,1.55,.055,wash+.335,'#9daba9');
  for(const v of [-2.85,-2.13])court.box(-5,v,.035,.23,.274,wash,'#34484a');
  const y=court.grade(-2.04,1.48)+.074;
  court.box(-2.04,1.48,1.77,1.56,.354,y-.029,'#317972');
  court.box(-2.04,.693,1.63,.023,.22,y+.064,'#324c57','glass');
  court.box(-2.04,.639,1.66,.15,.042,y+.068,'#dfbe8d');
  court.box(-2.04,1.43,1.96,1.74,.061,y+.334,'#ede2c6');
  court.box(-2.04,.36,1.93,.045,.145,y+.275,'#226063');
  word(walls(art,court.rectangle(-2.04,.36,1.93,.045))[0],'SMARTBIKE',.5,y+.36,.03,'#fbead1',false,.012,'lamp');
  for(const u of [-2.56,-2.04,-1.52])court.box(u,.68,.025,.03,.213,y+.075,'#e0d9bf');
  for(const u of [-2.65,-2.04,-1.43])for(const v of [.93,1.43,1.93])
    court.box(u,v,.119,.119,.037,y+.397,'#b6b6ab');
  warmStrip(art,court.point(-2.83,.585,y+.267),court.point(-1.23,.585,y+.267),.025);
  // Front counter faces the opening between the north and south solar runs.
  const trim='#e8e3d6',steel='#53666b',teal='#216265';
  for(const u of [-2.845,-1.235]){
    court.box(u,.47,.039,.044,.312,y-.015,steel);
    art.beam(court.point(u,.46,y+.198),court.point(u,.68,y+.327),.023,trim);
  }
  court.box(-2.04,.522,1.93,.336,.031,y+.309,trim);
  for(const side of [-1,1]){
    const u=-2.04+side*.89;
    for(let j=0;j<4;j++){
      const v=.918+j*.353;
      court.box(u,v,.023,.314,.206,y+.074,'#456775','glass');
      court.box(u,v,.029,.331,.023,y+.28,trim);
      court.box(u,v,.029,.331,.019,y+.07,trim);
    }
    court.box(u,1.45,.047,1.53,.043,y+.329,teal);
  }
  for(let j=0;j<=8;j++)court.box(-2.968+j*.232,1.43,.016,1.71,.011,y+.393,'#d2c8af');
  for(const u of [-2.65,-2.04,-1.43])for(const v of [.93,1.43,1.93])
    court.box(u,v,.096,.096,.015,y+.434,'#637472');
  // Two banks with a clear collection aisle. One is under the curved shelter,
  // the return bank sits in the open beside the entrance.
  const q=yard(art,...court.at(-1.77,-.061),.046);
  const base=q.grade(-1.17,-1.16)+.097;
  for(const [row,v] of [-1.65,-.62].entries()){
    const sign=row===0?-1:1;
    q.box(-1.17,v,2.12,.45,.067,base-.067,'#bfbeb2');
    q.box(-1.17,v+sign*.186,2.11,.042,.043,base,steel);
    for(let j=0;j<12;j++){
      const u=-2.135+j*.175;
      q.box(u,v+sign*.167,.044,.043,.117,base,teal);
      q.box(u,v+sign*.167,.05,.048,.015,base+.117,trim);
      if(j===(row===0?2:6)||j===9)continue;
      const paint=(['rust','teal','ochre'] as const)[j%3];
      const [x,z]=q.at(u,v);
      art.coloredGeometry(cycleFrame(paint).clone().scale(.15,.15,.15)
        .rotateY(q.angle+(1-row)*Math.PI).translate(x,base,z));
      q.box(u,v,.046,.012,.044,base+.022,steel);
      for(const s of [-1,1])q.box(u+s*.021,v,.023,.012,.009,base+.044+s*.022,'#272d2c');
    }
  }
  const crown=(u:number,t:number)=>q.point(u,-1.65+t*.41,base+.478-.083*t*t);
  for(const u of [-2.291,-1.17,-.049]){
    for(const s of [-1,1]){
      q.box(u,-1.65+s*.315,.031,.031,.435,base-.015,steel);
      art.beam(q.point(u,-1.65+s*.315,base+.286),crown(u,s*.285),.021,steel);
    }
    art.beam(q.point(u,-2.02,base+.386),q.point(u,-1.28,base+.386),.024,trim);
  }
  for(let i=0;i<8;i++){
    const t=i/4-1;
    art.surface([crown(-2.36,t),crown(.02,t),crown(.02,t+.25),crown(-2.36,t+.25)],
      i===3||i===4?'#9fcbd2':'#40818a','metal');
    for(let j=0;j<=8;j++){
      const u=-2.35+j*.295;
      art.beam(crown(u,t),crown(u,t+.25),.014,trim);
    }
  }
  for(const t of [-1,1])art.beam(crown(-2.36,t),crown(.02,t),.041,teal);
  warmStrip(art,q.point(-2.26,-1.65,base+.379),q.point(-.07,-1.65,base+.379),.013);
  for(const u of [-2.46,.14])lampAt(art,q,u,-1.69,.57);
  // Wayfinding and an open paved gathering area in front of the racks.
  const post=court.grade(-.96,-.62)+.044;
  for(const v of [-1.419,-.547])court.box(-.96,v,.032,.04,.475,post,steel);
  court.box(-.96,-.984,.045,1.036,.19,post+.325,teal);
  word(walls(art,court.rectangle(-.96,-.984,.045,1.036))[1],'NARSINGI HUB',.5,post+.425,.019,trim,false,.011,'lamp');
  for(const u of [-4.2,-3.4,-2.6]){
    court.box(u,-2.84,.62,.192,.056,court.grade(u,-2.84)+.049,'#96704c');
    court.box(u,-2.938,.62,.028,.118,court.grade(u,-2.84)+.054,'#806041');
  }
  // Rear louvers and a service door on the return side of the kiosk.
  for(const u of [-2.624,-2.22,-1.816]){
    court.box(u,2.269,.339,.039,.169,y+.099,'#304f54','glass');
    for(let j=0;j<4;j++)court.box(u,2.295,.344,.039,.017,y+.119+j*.044,trim);
  }
  court.box(-1.422,2.269,.207,.041,.285,y,steel);
  court.box(-1.422,2.297,.158,.018,.112,y+.139,'#789496','glass');
  // Drinking water, tyre pump and two short leaning rails near the benches.
  const pad=court.grade(-4.72,-1.34)+.046;
  court.box(-4.72,-1.34,.37,.279,.241,pad,steel);
  court.box(-4.72,-1.34,.371,.278,.054,pad+.241,trim);
  for(const u of [-4.81,-4.63])court.box(u,-1.179,.048,.091,.039,pad+.206,'#7bbacc');
  for(const u of [-4.28,-3.74]){
    for(const end of [-.139,.139])court.box(u+end,-.637,.019,.024,.132,pad,steel);
    court.box(u,-.637,.296,.023,.021,pad+.131,teal);
  }
  court.box(-4.26,-1.29,.045,.046,.177,pad,'#dc8940');
  court.box(-4.26,-1.29,.129,.031,.025,pad+.173,steel);
  art.glow(...withY(court.at(-2.04,.416),y+.26),1.72,2.72);
  for(let j=0;j<5;j++){
    const v=2.76+j*.61;
    court.box(-1.38,v,.88,.245,.058,court.grade(-1.38,v)+.06,'#b59580');
    art.tree(...court.at(-.85,v),.63,'#5c814e',true);
  }
  art.grade([[-7.5,-6],[-6.33,-4.1],[-6.3,-1.95],[-2.29,5.96],[-2.85,7.75],[-7.61,-3.36]].map(([u,v])=>court.at(u,v)),.037,'#718960');
  for(let j=0;j<17;j++){
    const v=-4+j*.615;
    const u=Math.max(-6.65,-5.56+v*.51);
    art.tree(...court.at(u,v),1+(j%4)*.16,'#55754b');
    if(j%2)art.tree(...court.at(u-.57,v+.24),1.37,'#456847');
  }
  for(const u of [-4.56,-1.2])lampAt(art,court,u,-3.1,.78);
  art.glow(...withY(q.at(-.41,-.66),y+.335),2.8,4.4);
}

function* cycle(art:SiteArt,_:unknown,site:CitySite) {
  const section=healthwaySectionFor(site),frames=healthwayFrames(section);
  art.path(section,.62,.060,'#c2bcb5');
  art.path(section,.472,.070,'#a56353');
  for(const sign of [-1,1]){
    const stripe=frames.map(p=>p.offset(sign*.079));
    art.path(stripe,.012,.079,'#e4c9cf');
  }
  if(site.id==='healthway-solar-cycle-track')cycleRental(art);
  // Clamp the longitudinal ribs to the same swept width tested for the path.
  // A bay has two supported spans and six photovoltaic module columns.
  const roof=(frame:typeof frames[number],side:number,lift=0)=>
    withY(frame.offset(side*.329),art.floor(...frame.center)+.442-side*.045+lift);
  const post=(frame:typeof frames[number])=>{
    const at=frame.offset(-.278),ground=art.floor(...at);
    art.box(...at,.052,.061,.101,ground+.044,'#858b87');
    art.beam(withY(at,ground+.112),roof(frame,-.845,-.027),.034,'#bcc8c7');
    art.beam(withY(at,ground+.291),roof(frame,.205,-.026),.018,'#879c9d');
    art.beam(roof(frame,-1,-.023),roof(frame,1,-.023),.026,'#b1bdb9');
  };
  const interpolate=(p:Point3,q:Point3,t:number):Point3=>[
    p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]),p[2]+t*(q[2]-p[2]),
  ];
  let open=true;
  for(let i=0;i<frames.length-1;i++){
    const a=frames[i],b=frames[i+1];
    if(a.center[1]<112.39&&b.center[1]>110.14){open=true;continue;}
    if(open)post(a);
    open=false;
    const front=roof(a,-1),back=roof(a,1),end=roof(b,-1),far=roof(b,1);
    art.surface([front,back,far,end],panelColors[i%4],'metal');
    for(const s of [-1,1])art.beam(roof(a,s),roof(b,s),.017,'#aebec1');
    for(const side of [-1/3,1/3])art.beam(roof(a,side,.004),roof(b,side,.004),.008,'#819cae');
    for(const j of [0,1,2,4,5]){
      const t=j/6;
      art.beam(interpolate(front,end,t),interpolate(back,far,t),.008,'#90a9b8');
    }
    const mid=interpolate(front,end,.5),foot=interpolate(withY(a.offset(-.278),art.floor(...a.center)+.06),
      withY(b.offset(-.278),art.floor(...b.center)+.06),.5);
    art.beam(foot,[foot[0],mid[1]-.029,foot[2]],.031,'#bfcbc8');
    art.beam([foot[0],mid[1]-.187,foot[2]],interpolate(mid,interpolate(back,far,.5),.546),.017,'#94a3a3');
    art.beam(mid,interpolate(back,far,.5),.017,'#99acae');
    post(b);
    warmStrip(art,roof(a,.62,-.047),roof(b,.62,-.047),.012);
    if(i%4===0)art.glow(...withY(a.center,art.floor(...a.center)+.319),1.18,2.38);
    if(i%6===0)yield;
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
  const frontY=q.grade(0,1.67);
  q.box(0,1.55,1.55,.58,.081,frontY+.018,'#b9ad91');
  for(const u of [-.61,.61]){
    q.box(u,1.59,.042,.048,.40,frontY+.091,'#698180');
    q.box(u,1.28,.33,.023,.318,y+.12,'#536c70','glass');
  }
  q.box(0,1.58,1.60,.61,.048,frontY+.478,'#a5b2ab');
  q.box(0,1.31,.47,.043,.375,y+.072,'#4f635e');
  word(front,'YACHT CLUB OF HYDERABAD',.5,y+.478,.019,'#e9dfc4',false,.034,'lamp');
  const rack=yard(art,...q.at(-1.28,-.24),q.turn),rackY=rack.grade(0,0);
  for(const v of [-.80,.06,.83]){
    for(const u of [-.38,.38])rack.box(u,v,.039,.047,.43,rackY+.033,'#617171');
    for(const h of [.13,.32])rack.box(0,v,.91,.055,.037,rackY+h,'#8b9387');
  }
  for(const [i,v] of [-.53,.35,.65].entries()){
    const [a,b]=rack.at(0,v);
    art.ellipsoid(a,b,rackY+.19+i*.085,.154,.045,.63,['#d3b466','#b9694e','#dad4bb'][i],rack.angle);
  }
  for(const u of [-.55,.54])q.box(u,1.49,.088,.112,.102,frontY+.103,'#aa7656');
  art.uplight(...q.at(-.76,1.62),1.9,3.25);
  art.path([survey.pier.at(-1)!,q.at(1.15,-1.65),q.at(1.23,-.12),
    q.at(1.14,1.53),q.at(.60,1.69)],.39,.052,'#bdb299');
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
  for(let i=0;i<15;i++){
    const u=-1.31+i*.219;
    for(const side of [-1,1]){
      if(side===1&&i>=6&&i<=10)continue;
      s.box(u,side*.355,.035,.036,.163,surface+.120,'#586d73');
      if(i<14&&!(side===1&&i>=5&&i<=10))
        s.box(u+.103,side*.355,.211,.025,.023,surface+.266,'#718890');
      if(i%3===1)s.box(u,side*.288,.091,.035,.019,surface+.149,'#b1b5a0');
    }
  }
  for(const u of [-1.14,.14,1.55])s.box(u,0,.033,.66,.008,surface+.151,'#ac9875');
  yield;
}

function* secretariatParking(art:SiteArt) {
  // The aerial view shows long rows toward NTR Gardens and on the southern edge,
  // and a smaller lot across the service lane beside the media centre.
  const lots=[
    {x:56.84,z:-65.75,w:13.72,d:2.51,rows:[-.91,.90]},
    {x:46.82,z:-41.11,w:13.67,d:2.16,rows:[.71]},
    {x:57.53,z:-41.11,w:4.64,d:2.16,rows:[.71]},
    {x:56.13,z:-36.30,w:6.77,d:2.86,rows:[-.91,.94]},
  ];
  const colors=['#dcdcd4','#a4a8a5','#575f66','#a7b3b8','#7c665e'];
  for(const [index,{x,z,w,d,rows}] of lots.entries()){
    const q=yard(art,x,z,.007);
    art.grade(q.rectangle(0,0,w,d),.049,'#807e78');
    for(const v of rows){
      const count=Math.floor((w-.58)/.29);
      for(let i=0;i<=count;i++){
        const u=(i-count/2)*.29;
        art.path([q.at(u,v-.232),q.at(u,v+.232)],.013,.068,'#d4cebd');
            if(i<count&&(i*13+index*7)%11<6)parkedCar(art,...q.at(u+.145,v),Math.PI*.5+q.turn,
          colors[(i+index)%colors.length]);
        if(i%12===11)yield;
      }
    }
    yield;
  }
}

function closedSecretariatGate(s:Yard,from:number,to:number,z:number,y:number,height:number,solid=false) {
  const iron='#414745',accent='#a89569',width=to-from,gap=.022;
  for(const direction of [-1,1]){
    const center=(from+to)/2+direction*width/4,leaf=width/2-gap;
    s.box(center,z,leaf,.053,.103,y,solid?'#6e8490':iron);
    for(const level of [.103,height*.55,height-.035])s.box(center,z,leaf,.036,.032,y+level,iron);
    for(const u of [center-leaf/2,center+leaf/2])s.box(u,z,.047,.061,height,y,iron);
    const pickets=Math.max(3,Math.round(leaf/.058));
    for(let i=0;i<pickets;i++){
      const u=center+((i+.5)/pickets-.5)*leaf;
      s.box(u,z,solid?leaf/pickets+.004:.012,.033,height-.103,y+.102,solid?'#778891':iron);
      if(!solid&&i%3===0){
        s.box(u,z,.024,.046,.036,y+height*.75,accent);
        s.box(u,z,.026,.061,.046,y+height-.023,accent);
      }
    }
  }
  s.box((from+to)/2,z+.029,.118,.028,.035,y+height*.42,accent);
}

function secretariatStreetGate(art:SiteArt,x:number,z:number,angle:number,width:number,shutter:boolean) {
  const q=yard(art,x,z,angle),y=q.grade(0,0);
  for(const side of [-1,1]){
    const u=side*(width/2-.095);
    q.box(u,0,.235,.58,.116,y-.037,'#ab8068');
    q.box(u,0,.195,.52,.50,y+.068,'#e0dacb');
    q.box(u,0,.255,.63,.049,y+.562,'#ede5d6');
    q.box(u,0,.133,.45,.062,y+.61,'#beae99');
    art.lamp(...q.at(u,.23),y+.665);
  }
  const span=width+.17;
  q.box(0,-.01,span,.68,.083,y+.661,'#e5ded0');
  q.box(0,-.01,span+.055,.71,.042,y+.744,'#bdb3a5');
  closedSecretariatGate(q,-width/2+.205,width/2-.205,.028,y+.058,.466,shutter);
  art.grade(q.rectangle(0,.06,width,.87),.049,'#a49b8e');
}

function* secretariatGrounds(art:SiteArt) {
  const stonework='#a87665',coping='#b99b86',iron='#343837',gold='#bda372';
  const west=37.90,east=66.25,north=-68.16,south=-39.50;
  // Keep the three modeled street openings aligned with the compound wall.
  yield* buildFrontage(art,[
    [[61.76,south],[west,south],[west,-67.15],[42.14,-67.96],[63.28,north]],
    [[65.39,north],[east,north],[east,-54.84]],
    [[east,-52.17],[east,south],[65.73,south]],
  ],{masonry:stonework,cap:coping,iron,base:.103,rail:.290,pitch:1.51,picketSpacing:.062,ornament:gold});
  for(const [x,z] of [[west+.36,north+.51],[east-.37,north+.54],[west+.38,south-.51]]){
    const y=art.floor(x,z),pavilion=yard(art,x,z);
    pavilion.box(0,0,.69,.69,.12,y-.05,'#b9927f');
    pavilion.box(0,0,.65,.65,.35,y+.07,'#e4ded0');
    pavilion.box(0,0,.78,.77,.059,y+.40,'#e7e0d1');
    art.dome(x,z,.255,.165,y+.461,'#ede7d8',false);
    for(const side of walls(art,pavilion.rectangle(0,0,.65,.65))){
      side.panel(.29,.70,y+.16,y+.34,'#75868a','glass',.018);
      side.ledge(.20,.80,y+.147,y+.17,.045,'#e7e0d1');
    }
  }

  secretariatStreetGate(art,64.335,north,0,2.11,false);
  // The original ornate east gates were removed. Show a closed metal screen at that opening.
  secretariatStreetGate(art,east,-53.505,Math.PI/2,2.67,true);

  // The south portico has two lanes divided by a glazed booth.
  const entry=yard(art,63.745,south,-.004),base=entry.grade(0,0);
  const plaster='#e6dfd0',trim='#f1eadd',roof='#c6bdb0';
  for(const u of [-1.87,1.87])for(const v of [-.36,.37]){
    entry.box(u,v,.22,.24,.121,base-.035,stonework);
    entry.box(u,v,.167,.176,.58,base+.071,plaster);
    entry.box(u,v,.212,.218,.044,base+.648,trim);
  }
  entry.box(0,0,4.18,1.06,.125,base+.683,plaster);
  entry.box(0,0,4.25,1.11,.048,base+.792,roof);
  const fascia=edgeFacing(walls(art,entry.rectangle(0,0,4.18,1.06)),0,1);
  word(fascia,'TELANGANA SECRETARIAT',.5,base+.733,.034,'#8b6c45',false,.021);
  entry.box(-.33,-.17,.66,.86,.119,base-.028,stonework);
  entry.box(-.33,-.17,.64,.83,.365,base+.077,plaster);
  entry.box(-.33,-.17,.72,.90,.063,base+.435,trim);
  for(const face of walls(art,entry.rectangle(-.33,-.17,.64,.83))){
    face.panel(.11,.90,base+.14,base+.325,'#687a7c','glass',.015);
    face.ledge(.07,.93,base+.131,base+.153,.029,trim);
    for(const t of [.34,.66])face.panel(t-.014,t+.014,base+.14,base+.331,trim,'solid',.026);
  }
  closedSecretariatGate(entry,-1.76,-.69,-.19,base+.048,.47);
  closedSecretariatGate(entry,.019,1.76,-.19,base+.048,.47);
  for(const u of [-1.79,-.70,.031,1.79])entry.box(u,-.19,.069,.079,.49,base+.034,iron);
  art.path([[64.63,-38.58],[64.61,-39.83],[64.54,-42.84]],.72,.057,'#8b867e');
  art.path([[62.51,-38.58],[62.51,-40.36],[62.75,-42.80]],.64,.057,'#8b867e');
  for(const u of [-1.50,1.49]){
    art.lamp(...entry.at(u,.26),base+.680);
    art.glow(...withY(entry.at(u,.26),base+.45),2.5,3);
  }
  yield;
  yield* secretariatParking(art);
  const lawnBounds=[[53.22,-63.13,63.77,-54.52],[53.22,-52.25,63.86,-43.49]] as const;
  for(const [index,[x,z,right,bottom]] of lawnBounds.entries()){
    const lawn:Ring=[[x+.54,z],[right-.27,z],[right,z+.29],[right,bottom-.31],
      [right-.30,bottom],[x+.56,bottom],[x+.16,bottom-.21],[x,bottom-.58],[x,z+.54],[x+.20,z+.17]];
    art.grade(lawn,.068,index?'#7d9766':'#82996c');
    art.path([...lawn,lawn[0]],.14,.078,'#cfc6b1');
    for(let i=0;i<24;i++){
      const dx=x+.56+(right-x-1.09)*i/23;
      art.rock(dx,index?z+.28:bottom-.28,.066,.082,
        art.floor(dx,index?z+.28:bottom-.28)+.061,'#587d4c');
    }
    const a=x+1.41,b=(z+bottom)*.5+.42,y=art.floor(a,b)+.069;
    art.cylinder(a,b,.62,.047,y,'#a9a38d',32);
    art.cylinder(a,b,.52,.014,y+.045,'#788e87',32);
    art.cylinder(a,b,.14,.066,y+.045,'#a9a794',12);
  }
  art.path([[52.65,-53.52],[64.51,-53.52]],1.42,.075,'#b5aa95');
  art.path([[56.04,-53.52],[64.12,-53.52]],.54,.087,'#82958e');
  for(const side of [-1,1])art.path([[53.1,-53.52+side*.65],[64.22,-53.52+side*.65]],.052,.092,'#e2d8c3');
  for(const [x,z] of [[64.37,-62.94],[64.37,-56.66],[64.40,-50.32],[64.40,-43.67],[53.15,-63.43],[53.17,-43.15]])
    poleLight(art,x,z,.45);
  for(const [a,b] of [
    [[west+.51,north+.31],[east-.77,north+.31]],[[west+.50,south-.29],[east-.70,south-.29]],
    [[east-.27,north+1.15],[east-.27,-54.92]],[[east-.27,-52.09],[east-.27,south-1.0]],
  ] as [MapPoint,MapPoint][]){
    art.path([a,b],.24,.057,'#788c60');
  }
  yield;
}

function* ntrPond(art:SiteArt) {
  const s=yard(art,19.75,-76.81,.11),base=s.grade(0,0);
  art.prism(ntrPavilionIsland,base-.18,.267,'#9a8670','#c7ab8e');
  roofEdge(art,ntrPavilionIsland,base+.082,'#ddc5a5',.060);
  // A low tiled pavilion on the island, with clear water visible around it.
  for(const [u,w,h] of [[-1.24,.62,.39],[0,1.84,.52],[1.21,.64,.38]]){
    const building=s.rectangle(u,0,w,.44);
    art.prism(building,base+.08,h,'#d6c0a0','#bd9b76');
    const face=edgeFacing(walls(art,building),-.14,.99);
    for(const bay of w>1?[.20,.39,.61,.80]:[.31,.70]){
      const [x,,z]=face.point(bay,base+.115,.016);
      art.arch(x,z,base+.142,w>1?.175:.137,.253,Math.atan2(face.nx,face.nz),'#625e51',false);
    }
    gable(art,s,u,0,w+.13,.62,base+.08+h,.16,'#ad735d','#875d50',.20);
  }
  for(const [side,reach] of [[-1,2.68],[1,2.12]]){
    const a=s.at(.26,side*.405),b=s.at(.26,side*reach);
    art.beam(withY(a,base+.08),withY(b,base+.08),.26,'#b7a48c',.067);
    for(const edge of [-1,1]){
      const from=s.at(.26+edge*.123,side*.41),to=s.at(.26+edge*.123,side*(reach-.06));
      art.beam(withY(from,base+.192),withY(to,base+.192),.021,'#ad987a');
      for(let i=.46;i<reach-.06;i+=.285){
        const [x,z]=s.at(.26+edge*.123,side*i);
        art.box(x,z,.037,.037,.10,base+.085,'#bdab90',s.angle);
      }
    }
  }
  const walk:Ring=[[16.44,-76.66],[16.76,-75.74],[17.96,-74.91],[22.40,-74.39],[23.50,-75.63],
    [23.66,-78.90],[23.29,-79.81],[22.62,-80.00],[18.62,-79.53],[16.70,-78.12],[16.44,-76.66]];
  art.path(walk,.23,.060,'#c6ae90');
  for(const [x,z] of [[16.44,-76.66],[17.96,-74.91],[22.40,-74.39],[23.60,-77.48],[22.62,-80.00],[18.62,-79.53]])
    poleLight(art,x,z,.36);
  for(const [x,z] of [[15.96,-76.12],[16.20,-78.20],[18.17,-80.02],[22.97,-80.20],[23.90,-77.11],[23.37,-74.99]]){
    art.tree(x,z,.72,'#4d7754');
  }
}

function* ntr(art:SiteArt) {
  yield* ntrPond(art);
  // Start and finish at the NTR Marg entrance. The rear turns follow the mapped
  // garden boundary around the separate cinema and memorial properties.
  const serviceGate:Ring=[[34.85,-68.95],[35.33,-69.07]];
  yield* buildFrontage(art,[[
    [19.95,-62.89],[29.57,-67.83],serviceGate[0],
  ],[
    serviceGate[1],[43.09,-70.85],[65.41,-71.68],[61.89,-92.08],
    [59.98,-95.71],[55.31,-98.85],[52.29,-99.54],[47.75,-99.98],
    [43.83,-98.77],eastJoin,
  ],[
    westJoin,[17.71,-82.18],
    [16.58,-80.38],[12.47,-78.68],[6.50,-77.76],[2.16,-77.63],[.75,-70.58],
    [1.40,-65.42],[3.46,-62.36],[11.60,-62.68],[18.60,-62.55],
  ]],{masonry:'#a9a28b',cap:'#c8bfaa',iron:'#4e594d',base:.092,rail:.201,pitch:.68,picketSpacing:.047});
  // OpenStreetMap node 3249939439 marks the separate private service gate.
  const [left,right]=serviceGate,gate=yard(art,(left[0]+right[0])*.5,(left[1]+right[1])*.5,
    Math.atan2(right[1]-left[1],right[0]-left[0]));
  const grade=gate.grade(0,0);
  for(const h of [.04,.22])gate.box(0,0,.43,.019,.023,grade+h,'#455249');
  for(let i=-5;i<=5;i++)gate.box(i*.037,0,.010,.014,.215,grade+.028,'#455249');
  yield;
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

function* lakefrontPromenade(art:SiteArt,_survey:unknown,site:CitySite) {
  const key=site.id.replace(/-promenade$/,'') as keyof typeof lakefrontEdges;
  const tankBund=key==='tank-bund-south'||key==='tank-bund-north';
  const runs=lakefrontEdges[key].runs;
  for(const path of runs){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],dx=path[i][0]-x,dz=path[i][1]-z,len=Math.hypot(dx,dz);
      const bays=Math.round(len/5);
      for(let j=0;j<bays;j++){
        const t=(j+.5)/bays,u=x+t*dx,v=z+t*dz,h=art.floor(u,v);
        if(tankBund){bundLantern(art,u,v,Math.atan2(dz,dx));continue;}
        necklaceLamp(art,u,v,h);
      }
    }
  }
  yield* buildFrontage(art,runs,{
    masonry:tankBund?'#a9a398':'#ada799',cap:'#d2c9b7',iron:tankBund?'#374847':'#53635e',
    base:tankBund?.105:.077,rail:tankBund?.128:.119,pitch:1.9,picketSpacing:.078,
    ornament:tankBund?'#52645d':undefined,
  });
  if(tankBund){
    yield* bundLakeside(art,key);
    yield* sculptureWalk(art,key);
  }else if(key!=='necklace-road-west'){
    yield* necklacePaving(art,key==='necklace-road-south'?'south':'north');
  }
}

type Builder=(art:SiteArt,survey:unknown,site:CitySite)=>Generator;
export const infrastructureBuilders:Record<Exclude<InfrastructureKey,'infra:depot'|'infra:sailing-annexe'|'infra:brkr-bhavan'>,Builder>={
  'infra:step':stepwell,'infra:wind':wind,'infra:filter':filter,'infra:amber':amber,
  'infra:market':market,'infra:solar':solar,'infra:cycle':cycle,
  'infra:yacht':yacht,'infra:ntr':ntr,'infra:secretariat':secretariatGrounds,
  'infra:tank-bund-south':lakefrontPromenade,'infra:tank-bund-north':lakefrontPromenade,
  'infra:necklace-road-south':lakefrontPromenade,'infra:necklace-road-west':lakefrontPromenade,
  'infra:necklace-road-north':lakefrontPromenade,
};

