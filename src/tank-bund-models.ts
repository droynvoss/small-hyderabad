import * as T from 'three';
import {bundSculpture} from './bund-sculptures';
import {bronzes,bronzeHeight} from './tank-bund-bronzes';
import {sitePart} from './site-props';
import {assembly,warningLights,type Member} from './crane-rig';
import {facadeMark,poleLight,roofEdge,walls} from './hitec-facade';
import {galleryShell} from './motorcycle-gallery';
import {block,curtain,lettering,roof} from './streetscape-model-kit';
import type {MapPoint} from './transit-data';
import type {Ring,SiteArt,Point3} from './site-model-kit';

const cream='#ecdbb0', brass='#d4a84e', stone='#bbac95', iron='#374346', terra='#bd6240';
const gold='#ebaf3e', leaf='#608351';
function local(art:SiteArt,x:number,z:number,angle:number,lift=0){
  const c=Math.cos(angle),s=Math.sin(angle),y=art.floor(x,z)+lift;
  const at=(a:number,b:number):MapPoint=>[x+a*c-b*s,z+a*s+b*c];
  const point=(a:number,b:number,h:number):Point3=>{const [u,v]=at(a,b);return [u,y+h,v];};
  const box=(a:number,b:number,w:number,d:number,h:number,base:number,color:string,lit=false)=>{
    art.box(...at(a,b),w,d,h,y+base,color,-angle,lit?'lamp':'solid');
  };
  return {at,point,box,y};
}

// The park tapers into the existing Tank Bund promenade at both ends.
function* vivekananda(art:SiteArt){
  const {at,y,box}=local(art,204.87,-184.93,-.96);
  const garden:Ring=[[-6.55,1.07],[-6.15,.36],[-4.78,-1.19],[.9,-3.8],[3.72,-4.28],[8.85,-2.28],[10.9,-.33],[11.27,.92]];
  const trace=(line:Ring)=>line.map(([u,v])=>at(u,v));
  art.grade(trace(garden),.043,'#83994f');
  art.path(trace([[-6.65,1.18],[-1,1.06],[7,.94],[11.34,1]]),.39,.069,'#d3be9c');
  art.path(trace([[-5.96,1.1],[-5.42,.16],[-4.38,-.82],[-1,-1.98],[2.5,-2.51],[4.96,-2.42],[7.8,-1.56],[9.56,-.46],[10.5,.98]]),.32,.075,'#d7c4a5');
  art.path(trace([[0,-2.14],[0,1.1]]),.47,.079,cream);
  art.path(trace([[5.6,-2.23],[5.6,.99]]),.38,.079,cream);
  for(const [u,v,r] of [[0,0,.63],[5.6,-.61,1.15]]){
    const [x,z]=at(u,v),h=art.floor(x,z);
    art.cylinder(x,z,r,.15,h-.05,stone,32);
    art.cylinder(x,z,r-.1,.025,h+.1,'#e2cda8',32);
    if(u){
      art.cylinder(x,z,.67,.14,h+.125,'#a86e49',24);
      art.cylinder(x,z,.61,.02,h+.265,'#547337',24);
      art.tree(x,z,1.65,'#406434',true);
      for(let i=0;i<20;i++){
        const a=i*Math.PI/10;
        art.ellipsoid(x+.49*Math.cos(a),z+.49*Math.sin(a),h+.295,.088,.065,.088,i%2?gold:'#d55a50');
      }
    }
  }
  // Rotary Park is on the lake side. The gilded figure faces the junction
  // through the iron gate, with a pale concave screen and a copper canopy.
  const [sx,sz]=at(2.08,.56);
  const front=local(art,sx,sz,-.96);
  const pink='#dbab93',marble='#dddcd6',granite='#633f37';
  art.grade(trace([[1.01,-.18],[3.15,-.18],[3.15,1.49],[1.01,1.49]]),.092,'#d1bb9f');
  front.box(0,0,.412,.346,.023,.092,'#533630');
  front.box(0,0,.359,.307,.028,.115,granite);
  front.box(0,0,.298,.255,.295,.143,granite);
  front.box(0,0,.311,.275,.014,.438,'#45302c');
  front.box(0,0,.209,.18,.026,.452,marble);
  front.box(0,.13,.232,.009,.231,.189,'#402e2b');
  for(const s of [-1,1]){
    front.box(s*.114,.136,.003,.004,.228,.191,brass);
    front.box(0,.136,.229,.004,.003,.304+s*.113,brass);
  }
  for(const [i,w] of [.19,.142,.164,.15,.124,.179,.08].entries())
    front.box(0,.136,w,.003,i===0||i===5?.009:.004,.381-i*.024,'#ebce92');

  // Construct the screen directly in the monument frame. Adjacent panels
  // share both edges so the arch stays behind the figure at any bearing.
  const screen=(i:number,back:boolean,top:boolean)=>{
    const u=i/8-1;
    return front.point(.198*u,-.155+.048*u*u-(back?.082:0),
      top?1.175-.067*(1-Math.sqrt(Math.max(0,1-u*u))):.095);
  };
  const panels:Point3[][]=[];
  for(let i=0;i<16;i++){
    const a=screen(i,false,false),b=screen(i+1,false,false);
    const c=screen(i+1,false,true),d=screen(i,false,true);
    const e=screen(i,true,false),f=screen(i+1,true,false);
    const g=screen(i+1,true,true),h=screen(i,true,true);
    panels.push([a,b,c,d],[f,e,h,g],[d,c,g,h]);
    if(i===0)panels.push([e,a,d,h]);
    if(i===15)panels.push([b,f,g,c]);
  }
  // A continuous slab has no ink outline at the tessellation seams.
  art.surfaces(panels.flatMap(([a,b,c,d])=>[[a,b,c],[a,c,d]]),'#d5d3cd','lime-plaster');
  for(const s of [-1,1]){
    front.box(s*.281,-.01,.26,.218,.147,.093,granite);
    front.box(s*.281,-.01,.273,.233,.015,.24,'#54352f');
    for(let j=0;j<4;j++)front.box(s*.281,.101,.207-j%2*.046,.004,.004,.143+j*.018,'#d6c4ae');
    front.box(s*.219,-.143,.05,.086,.817,.25,marble);
    for(const [u,v,h] of [[.219,-.143,1.067],[.257,-.08,.428]]){
      if(u>.23)front.box(s*u,v,.052,.072,h-.25,.25,marble);
      front.box(s*u,v,.061,.081,.014,h,pink);
      art.profile(...front.at(s*u,v),front.y+h+.014,[[.017,0],[.023,.007],[.024,.023],[.015,.038],[0,.052]],pink,12);
    }
    for(let j=0;j<3;j++)art.ellipsoid(...front.at(s*(.192+.078*j),.021),front.y+.291,.052,.069,.054,j===1?'#426630':leaf);
    front.box(s*.976,.225,.078,1.34,.201,.052,pink);
    front.box(s*.806,.867,.408,.075,.235,.052,pink);
    for(let k=0;k<7;k++)art.ellipsoid(...front.at(s*.916,k*.186-.35),front.y+.248,.088,.093,.121,leaf);
  }
  // Cantilever fixed to the screen. Keep its leading edge clear of the
  // turban when projected from the default isometric camera.
  front.box(0,-.124,.187,.095,.032,1.056,'#8d7463');
  const canopy=front.at(0,-.028);
  art.cylinder(...canopy,.141,.029,front.y+1.05,'#845749',32,.14);
  art.cylinder(...canopy,.143,.012,front.y+1.073,'#d6ae63',32);
  art.cylinder(...canopy,.14,.009,front.y+1.085,'#604941',32);
  art.cylinder(...canopy,.019,.009,front.y+1.041,'#422d27',12);
  bundSculpture(art,sx,front.y+.478,sz,.96,'vivekananda',4.55,'#e4ac3b');
  art.glowAt(front.point(0,.46,.295),1.54,2.36);
  for(const [from,to] of [[-5.71,.98],[3.19,5.28],[5.94,10.4]]){
    const n=Math.ceil((to-from)/.169);
    const edge=(i:number,lift:number):Point3=>{
      const u=from+(to-from)*i/n;
      const [x,z]=at(u,1.378-.014*u);
      return [x,art.floor(x,z)+lift,z];
    };
    for(let i=0;i<n;i++){
      art.beam(edge(i,.094),edge(i+1,.094),.065,stone,.097);
      art.beam(edge(i,.261),edge(i+1,.261),.018,iron);
      art.beam(edge(i,.117),edge(i,.271),.016,iron);
    }
  }
  yield;
  for(const [u,v] of [[-4,.37],[-2,.38],[3.92,.26],[7.55,.18],[8.83,.18]]){
    const h=art.floor(...at(u,v))-y;
    for(const s of [-1,1])box(u+s*.26,v,.046,.16,.199,h+.04,iron);
    box(u,v,.69,.18,.043,h+.225,terra);
    box(u,v+.083,.69,.025,.134,h+.27,terra);
  }
  for(const u of [-5,-1.23,.71,4.17,7,9.61])poleLight(art,...at(u,.59),.78);
  for(const [i,[u,v]] of trace([[-5.14,.56],[-4.47,-.18],[-3.42,-.5],[-2.52,-.91],[-1.53,-.64],
    [-1.16,-2.63],[.11,-2.99],[1.33,-3.38],[2.39,-3.31],[3.55,-3.62],[4.5,-3.34],[5.71,-2.94],
    [1.59,-1.39],[2.51,-.67],[3.55,-1.34],[4.24,-.71],[7.31,-.74],[8.58,-.41],[10.4,-.19]]).entries()){
    art.tree(u,v,1.1+.18*(i%5),['#456739','#486e49','#6a8839','#345b33'][i%4],i%6===0);
  }
  for(const [a,b] of [[-5.25,-.64],[3.56,5.13],[6.08,9.63]]){
    for(let u=a;u<b;u+=.305){
      const [x,z]=at(u,.65-.009*u);
      art.rock(x,z,.17,.146,art.floor(x,z)+.12,leaf,u);
    }
    yield;
  }
}

// The promenade is on the positive v side of each lakeside plinth.
function* gazebo(art:SiteArt){
  const {at,point,y,box}=local(art,187.78,-161.08,-.899);
  const metal='#243b39',rim='#45675a';
  box(0,0,2.25,1.025,.6,-.49,stone);
  box(0,0,2.3,1.065,.058,.11,'#898773');
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
    const u=(i-3.5)*.284,v=(j-1.5)*.258;
    art.surface([point(u-.14,v-.127,.17),point(u-.14,v+.127,.17),
      point(u+.14,v+.127,.17),point(u+.14,v-.127,.17)],(i+j)%3?'#b2ae91':'#bcb59c','ground');
  }

  // Flat iron scrolls share edges within the solid batch. Turn the same
  // bracket around each corner to meet the short beams at the ends.
  const scrolls:Point3[][]=[];
  function strip(u:number,v:number,du:number,dv:number,curve:MapPoint[],width:number){
    const edge=(a:number,h:number)=>point(u+a*du,v+a*dv,h);
    let previous:[Point3,Point3]|undefined;
    for(let i=0;i<curve.length;i++){
      const [a,h]=curve[i],[b,k]=curve[Math.max(0,i-1)],[c,l]=curve[Math.min(i+1,curve.length-1)];
      const scale=width*.5/Math.hypot(c-b,l-k),da=(l-k)*scale,dh=(b-c)*scale;
      const p=edge(a+da,h+dh),q=edge(a-da,h-dh);
      if(previous)scrolls.push([previous[0],p,q,previous[1]]);
      previous=[p,q];
    }
  }
  function bracket(u:number,v:number,du:number,dv:number){
    strip(u,v,du,dv,[[0,.485],[.027,.558],[.071,.615],[.128,.653],[.206,.678]],.014);
    strip(u,v,du,dv,[[.071,.615],[.078,.641],[.058,.662],[.03,.654],[.026,.631],[.045,.618],[.056,.635]],.01);
  }
  for(const side of [-1,1]){
    const v=side*.44,u=side*1.04;
    for(let j=0;j<=5;j++){
      const a=-1.04+.416*j;
      art.profile(...at(a,v),y,[[.041,.165],[.041,.19],[.029,.202],[.026,.257],
        [.014,.277],[.014,.625],[.031,.646],[.031,.676]],metal,8);
      if(j>0)bracket(a,v,-1,0);
      if(j<5)bracket(a,v,1,0);
      if(j===0||j===5)bracket(a,v,0,-side);
    }
    box(0,v,2.21,.047,.045,.667,metal);
    box(u,0,.047,.88,.045,.667,metal);
    for(const h of [.204,.316])box(u,0,.018,.88,.016,h,metal);
    for(let i=-5;i<=5;i++)box(u,.075*i,.01,.01,.1,.217,metal);

    const e=side*.564;
    art.surface([point(-1.165,e,.712),point(1.165,e,.712),point(.646,0,.864),point(-.646,0,.864)],'#316957');
    art.surface([point(side*1.165,-.564,.712),point(side*1.165,.564,.712),point(side*.646,0,.864)],'#285545');
    box(0,e,2.34,.024,.028,.685,metal);
    box(side*1.165,0,.024,1.125,.028,.685,metal);
    for(let j=-6;j<=6;j++)art.beam(point(j*.19,e,.713),point(j*.107,0,.865),.012,'#558372');
    for(const s of [-1,1])art.beam(point(side*1.165,s*.564,.713),point(side*.646,0,.865),.021,rim);
    art.cylinder(...at(side*.646,0),.023,.07,y+.866,metal,8,.005);
    art.cylinder(...at(side*.61,0),.009,.17,y+.68,metal,6);
    art.cylinder(...at(side*.61,0),.053,.112,y+.572,'#ffe4aa',8,.049,'lamp');
    art.glowAt(point(side*.61,0,.58),2,3.1);

    // A paired leaf crest rises from the centre of the street-facing eave.
    strip(0,.573,side,0,[[.18,.703],[.126,.742],[.081,.746],[.037,.778],[0,.837]],.016);
    strip(0,.573,side,0,[[.126,.742],[.075,.709],[.047,.727],[.051,.749]],.012);
  }
  box(0,0,1.33,.043,.04,.848,rim);
  box(0,.573,.022,.017,.142,.703,metal);
  art.surfaces(scrolls,metal);
  // Leave all five promenade bays open.
  for(const h of [.204,.316])box(0,-.44,2.08,.018,.016,h,metal);
  for(let i=1;i<30;i++)if(i%6)box(-1.04+2.08*i/30,-.44,.01,.01,.1,.217,metal);
  yield;
}

function* yellamma(art:SiteArt){
  const {at,box,point,y}=local(art,137.62,-90.77,-1.048);
  box(0,0,2.51,1.22,.63,-.53,'#977c67');
  box(0,0,2.56,1.24,.047,.1,cream);
  box(0,0,2.48,1.17,.018,.147,'#bc8262');
  for(const side of [-1,1]){
    box(side*1.24,0,.047,1.18,.143,.16,cream);
    box(side*.86,.421,.445,.44,.37,.163,'#eac193');
    for(const h of [.19,.445,.52])box(side*.86,.421,.472,.477,.046,h,h===.445?terra:cream);
    box(side*.86,.655,.175,.021,.238,.196,'#673930');
    art.dome(...at(side*.86,.421),.148,.132,y+.566,'#e1bf78');
    art.cylinder(...at(side*.86,.421),.031,.083,y+.687,brass,8,.011);
    art.cylinder(...at(side*.59,.61),.034,.076,y+.314,'#ffb745',8,.008,'lamp');
    art.cylinder(...at(side*.59,.61),.017,.164,y+.165,brass,8);
  }
  box(0,-.592,2.46,.049,.152,.161,cream);
  for(let i=0;i<4;i++)box(0,.59+.056*i,1.04,.094,.058,.121-.034*i,stone);
  for(const [h,r,d,color] of [[.16,.531,.066,cream],[.223,.465,.371,'#d69959'],[.578,.526,.055,terra],[.629,.555,.046,cream]] as const)
    art.cylinder(...at(0,0),r,d,y+h,color,24);
  for(let i=0;i<16;i++){
    if(i===0)continue;
    const a=i*Math.PI/8;
    art.cylinder(...at(.459*Math.sin(a),.459*Math.cos(a)),.036,.346,y+.23,i%2?cream:terra,8);
  }
  box(0,.471,.26,.05,.334,.224,'#492c29');
  box(0,.499,.088,.017,.161,.251,'#ff9f39',true);
  art.dome(...at(0,0),.462,.254,y+.666,'#c99467',false);
  art.cylinder(...at(0,0),.064,.141,y+.91,brass,10,.013);
  art.glowAt(point(0,.51,.46),2.5,4);
  yield;
}

// Both compounds occupy the banks of the same nala. Keep the cut-outs in
// the perimeter on the foot of each approach, away from the bridge decks.
type Frame=ReturnType<typeof local>;
function compound(art:SiteArt,outline:Ring,gap:number){
  art.grade(outline,.048,'#cec2a5');
  for(let i=0;i<outline.length;i++){
    if(i===gap)continue;
    const [x,z]=outline[i],[a,b]=outline[(i+1)%outline.length];
    const n=Math.ceil(Math.hypot(a-x,b-z)/.154);
    for(let j=0;j<n;j++){
      const u=x+(a-x)*(j+.5)/n,v=z+(b-z)*(j+.5)/n,y=art.floor(u,v);
      const w=Math.hypot(a-x,b-z)/n,turn=-Math.atan2(b-z,a-x);
      art.box(u,v,w+.002,.048,.182,y+.018,j%2?cream:'#b45138',turn);
      art.box(u,v,w+.002,.061,.024,y+.198,stone,turn);
      if(!j)art.box(x,z,.083,.083,.215,y+.012,cream,turn);
    }
  }
}
function crown(art:SiteArt,f:Frame,u:number,v:number,h:number,r:number,paint:string,tiers:number){
  const {at,y,box}=f;
  for(let i=0;i<tiers;i++){
    const w=r*(1-i*.113),level=h+i*r*.184;
    box(u,v,w,w*.72,r*.183,level,i%2?paint:terra);
    box(u,v,w*1.08,w*.81,r*.047,level,cream);
    box(u,v,w*1.025,w*.77,r*.026,level+r*.044,brass);
    for(const side of [-1,1])for(let k=-2;k<=2;k++){
      const x=u+k*w*.182,z=v+side*w*.369;
      box(x,z,w*.095,.028,r*.09,level+r*.071,k%2?'#4b8582':'#9a5138');
      art.ellipsoid(...at(x,z),y+level+r*.149,w*.059,r*.047,.028,k===0?gold:cream);
    }
  }
  const top=h+tiers*r*.184;
  box(u,v,r*.62,r*.51,.046,top,cream);
  art.dome(...at(u,v),r*.276,r*.224,y+top+.038,paint);
  for(const k of [-1,0,1])art.cylinder(...at(u+k*r*.168,v),r*.037,r*.149,y+top+.035+r*(k?.162:.211),brass,8,.006);
}
function doorway(art:SiteArt,f:Frame,u:number,v:number,base:number,paint:string){
  const {at,y,point,box}=f;
  box(u,v,.296,.038,.326,base,'#382b2c');
  box(u,v+.021,.068,.023,.112,base+.042,'#ffb447',true);
  for(const side of [-1,1]){
    const a=u+side*.166;
    box(a,v+.023,.041,.078,.35,base,brass);
    for(const h of [0,.064,.281,.328])box(a,v+.023,.072,.088,.028,base+h,h===.064?paint:cream);
    art.cylinder(...at(a,v+.092),.013,.094,y+base,brass,8);
    box(a,v+.092,.031,.034,.023,base+.093,'#ffda70',true);
  }
  for(let i=0;i<10;i++){
    const a=i*Math.PI/10,b=a+Math.PI/10;
    art.beam(point(u+.162*Math.cos(a),v+.027,base+.292+.093*Math.sin(a)),
      point(u+.162*Math.cos(b),v+.027,base+.292+.093*Math.sin(b)),.023,gold);
  }
  art.glowAt(point(u,v+.13,base+.202),1.73,3.5);
}
function mandapa(art:SiteArt,f:Frame,paint:string,accent:string){
  const {at,y,box}=f;
  box(0,0,1.27,1.39,.231,-.086,stone);
  box(0,-.19,1.21,.96,.452,.144,paint);
  for(let k=0;k<3;k++)box(0,.698+k*.049,.615,.104,.042,.112-k*.035,cream);
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const v=-.59+i*.186;
      box(.61*side,v,.045,.047,.422,.162,accent);
      box(.61*side,v,.074,.084,.054,.51,brass);
    }
    for(const v of [.339,.597])for(const d of [.263,.56]){
      const u=side*d;
      art.cylinder(...at(u,v),.027,.441,y+.145,accent,8);
      for(const h of [.146,.214,.503,.542])box(u,v,.088,.082,.043,h,h===.214?brass:cream);
    }
    box(side*.387,.297,.158,.04,.242,.172,accent);
    box(side*.387,.322,.112,.02,.187,.195,'#743d32');
    art.ellipsoid(...at(.387*side,.344),y+.307,.044,.086,.023,gold);
  }
  doorway(art,f,0,.298,.146,paint);
  for(const [h,w,d,c] of [[.566,1.37,1.44,cream],[.616,1.42,1.49,accent],[.658,1.34,1.39,'#e2c295']] as const)
    box(0,0,w,d,.047,h,c);
  for(let j=-5;j<=5;j++)box(.119*j,.69,.088,.059,.061,.70,j%2?accent:brass);
  crown(art,f,0,-.277,.701,.621,accent,4);
  for(const side of [-1,1])crown(art,f,side*.487,.479,.698,.246,paint,2);
}
function entrance(art:SiteArt,f:Frame,paint:string){
  const {box,y,at,point}=f;
  for(const side of [-1,1]){
    const x=side*.335;
    box(x,0,.119,.182,.47,.041,paint);
    for(const h of [.049,.126,.417,.468])box(x,0,.163,.231,.045,h,cream);
    box(x,.104,.057,.032,.213,.172,brass);
  }
  box(0,0,.884,.283,.073,.503,terra);
  box(0,0,.928,.321,.046,.575,cream);
  box(0,.147,.483,.036,.023,.518,'#ffdf9b',true);
  crown(art,f,0,0,.618,.55,paint,3);
  art.cylinder(...at(0,0),.027,.076,y+.424,brass,10,.014);
  art.glowAt(point(0,0,.408),1.8,3.1);
}
function grove(art:SiteArt,trees:Ring){
  for(const [i,[x,z]] of trees.entries()){
    art.tree(x,z,.74+(i*7%5)*.106,['#355e42','#507743','#688849','#476846'][i%4],i%9===6);
    art.ellipsoid(x+.107,z+.086,art.floor(x,z)+.125,.201,.114,.176,'#607c40');
  }
}
function* kesari(art:SiteArt){
  const grounds:Ring=[[-84.93,-400.87],[-84.5,-399.36],[-84.26,-398.51],[-83.81,-397.29],
    [-82.64,-396.09],[-80.07,-395.65],[-79.57,-397.73],[-79.23,-400.01],[-82.35,-401.38],[-84.75,-401.32]];
  compound(art,grounds,1);
  art.path([[-84.92,-398.77],[-84.34,-398.94],[-83.72,-399.21]],.469,.067,'#c48d68');
  art.path([[-84.2,-399.17],[-83.7,-400.41],[-82.9,-400.8],[-80.52,-399.81],[-80.12,-398.52],
    [-80.56,-397.93],[-82.79,-398.41],[-83.51,-397.74],[-84.11,-398.65]],.234,.073,'#e2d3b5');
  const f=local(art,-83.12,-399.23,1.239);
  mandapa(art,f,'#367692','#e39143');
  entrance(art,local(art,-84.38,-398.939,1.284),'#c58444');
  yield;
  const hall=local(art,-81.89,-399.65,.42);
  hall.box(0,0,1.344,.734,.517,-.029,'#d3a571');
  hall.box(0,0,1.396,.792,.061,.481,cream);
  for(let i=0;i<5;i++)hall.box(-.515+i*.256,.371,.162,.035,.214,.176,'#405f63');
  doorway(art,hall,0,.398,.087,'#47787a');
  const rear=local(art,-81.61,-396.75,.287);
  rear.box(0,0,2.07,.682,.391,.026,'#e2c69c');
  rear.box(0,0,2.17,.738,.048,.414,'#a6a9a1');
  for(let k=-3;k<=3;k++)rear.box(k*.29,-.353,.135,.035,.198,.123,'#496065');
  for(const [x,z] of [[-83.87,-399.76],[-82.94,-398.19],[-80.34,-399.66]])poleLight(art,x,z,.61);
  yield;
  grove(art,[[-84.47,-400.69],[-84.08,-400.92],[-83.62,-401.06],[-83.04,-401.07],[-82.48,-401.01],
    [-81.68,-400.62],[-80.91,-400.33],[-79.88,-399.9],[-79.8,-399.04],[-79.96,-398.42],
    [-80.32,-397.6],[-80.97,-397.95],[-81.64,-398.02],[-82.12,-398.32],[-82.54,-397.63],
    [-83.15,-397.24],[-83.69,-397.88],[-82.75,-396.83],[-82.4,-396.14],[-81.34,-396.02]]);
  yield;
}
function* katta(art:SiteArt){
  const grounds:Ring=[[-82.39,-405.16],[-79.69,-403.91],[-78.46,-403.57],[-78.15,-404.46],
    [-77.96,-405.31],[-77.65,-406.66],[-77.39,-409.19],[-78.26,-409.08],[-82.47,-406.13]];
  compound(art,grounds,3);
  art.path([[-77.57,-404.79],[-78.23,-404.93],[-79.17,-405.04],[-79.28,-405.58]],.475,.065,'#c79d76');
  art.path([[-78.33,-405.41],[-78.16,-406.91],[-79.16,-407.41],[-80.07,-406.93],
    [-80.14,-405.58],[-79.64,-405.06],[-79.32,-405.02]],.194,.063,'#f3d8a1');
  mandapa(art,local(art,-79.08,-406.38,-.158),'#c0653e','#457e75');
  entrance(art,local(art,-78.09,-404.91,-1.355),'#3e806f');
  yield;
  // The sheeted halls follow the two angled legs beside the bridge.
  for(const [x,z,a,w,d] of [[-81.32,-405.11,.37,1.527,.546],[-81.07,-406.04,-.551,1.16,.485],[-80.22,-404.62,.41,.723,.369]]){
    const f=local(art,x,z,a);
    f.box(0,0,w,d,.097,.012,stone);
    for(let j=0;j<4;j++)for(const side of [-1,1])f.box((j/3-.5)*(w-.107),side*(d*.5-.041),.049,.048,.337,.108,cream);
    f.box(0,0,w+.032,d+.049,.047,.441,'#8e9fa9');
    for(let k=0;k<8;k++)f.box((k/7-.5)*w,0,.021,d+.046,.013,.488,'#b9c8c7');
  }
  for(const [x,z] of [[-78.53,-404.49],[-79.86,-405.73],[-78.02,-407.07]])poleLight(art,x,z,.621);
  grove(art,[[-81.94,-405.94],[-80.42,-406.6],[-80.08,-407.17],[-79.72,-407.54],
    [-79.24,-407.88],[-78.67,-408.32],[-78.01,-408.46],[-77.83,-407.84],[-78.43,-407.68],
    [-80.49,-405.72],[-80.12,-405.86],[-79.72,-404.36],[-78.92,-404.13],[-78.54,-404.05]]);
  yield;
}

function* monument(art:SiteArt,index:number){
  const [,pose,x,z,angle]=bronzes[index];
  const {box,at,y}=local(art,x,z,angle);
  const pad:Ring=[at(-.6,-.29),at(.6,-.29),at(.6,.29),at(-.6,.29)];
  const {low,high}=art.gradeRange(pad);
  const h=high-y+.044;
  art.grade(pad,.041,'#c7b898');
  box(0,0,.544,.493,high-low+.129,low-y-.05,'#95836e');
  box(0,0,.47,.422,.047,h+.035,cream);
  const finish=index===0?'#c2bca9':index===1?'#894f3d':index%2?'#907761':'#796557';
  box(0,0,.365,.347,.213,h+.082,finish);
  box(0,-.176,.245,.012,.117,h+.131,'#403e36');
  for(let i=0;i<3;i++)box(0,-.185,i?.142:.196,.007,.007,h+.209-i*.025,brass);
  box(0,0,.466,.436,.035,h+.295,cream);
  const tall=bronzeHeight(pose);
  bundSculpture(art,x,high+.374,z,Math.PI-angle,pose,tall,['#576157','#725841','#615a47'][index%3]);
  for(const s of [-1,1]){
    box(s*.441,.038,.273,.258,.088,h-.011,'#ac8772');
    for(const t of [-.066,.066])art.ellipsoid(...at(s*.44+t,.038),y+h+.101,.089,.071,.114,'#517037');
  }
  // The first two figures share a shaded verge in front of a low hall.
  if(index<2){
    for(const [u,v,size] of [[-.57,.56,1.22],[.34,.64,1.54],[.74,.51,1.04]]){
      art.tree(...at(u,v),size,index?'#466535':'#416638');
    }
  }
  art.uplight(...at(0,-.225),1.25,1.48);
  yield;
}

const monumentBuilders=Object.fromEntries(bronzes.map((_,i)=>[
  'waterfront:bronze-'+i,(art:SiteArt)=>monument(art,i),
]));

function* nimajjanam(art:SiteArt){
  const amber='#e6a237',turn=1.69;
  // The west promenade remains the pedestrian route. Each landing has
  // a continuous revetment, a segregated crane pad and a landward access.
  const bank=local(art,14.15,-156.53,turn);
  for(let j=-12;j<=12;j++){
    const u=j*.472;
    const {box}=local(art,...bank.at(u,0),turn);
    box(0,.37,.474,1.87,.77,-.707,'#807568');
    box(0,-.55,.473,.117,.092,.052,stone);
    box(0,-.54,.473,.127,.026,.144,cream);
    box(0,-.541,.027,.028,.147,.167,iron);
    box(0,-.541,.474,.024,.022,.301,iron);
    if(j%3===0)box(0,-.564,.112,.028,.047,.214,'#ffd175',true);
  }
  for(let i=-1;i<=1;i++){
    const [x,z]=bank.at(i*3.86,0);
    const {at,box,point,y}=local(art,x,z,turn);
    box(0,0,3.85,.945,.026,.055,'#aea18c');
    box(0,.432,3.83,.051,.028,.082,cream);
    for(const side of [-1,1]){
      box(side*.748,0,.029,.80,.017,.082,'#ffcb60');
      for(let j=0;j<4;j++)box(side*.76,-.285+j*.19,.029,.029,.168,.081,iron);
      box(side*.76,-.009,.029,.631,.024,.241,iron);
    }
    // Slew ring above the extended stabilisers on the level bank.
    art.cylinder(...at(-.147,0),.15,.22,y+.275,iron,12);
    for(const side of [-1,1]){
      box(side*1.31,.33,1.16,.037,.121,.08,'#eec385');
      for(let k=0;k<7;k++)box(side*(.823+k*.18),.35,.087,.01,.107,.088,terra);
      poleLight(art,...at(side*1.84,-.26),.84);
      for(let k=0;k<5;k++){
        const a=side*(.83+k*.222),b=.141*Math.cos(k*13+i);
        art.cylinder(...at(a,b),.034,.082,y+.076,iron,6);
        art.cylinder(...at(a,b),.048,.089,y+.152,[gold,cream,terra,'#497b98'][k%4],7);
        art.ellipsoid(...at(a,b),y+.263,.032,.039,.032,'#a26d4b');
      }
    }
    const [u,h,v]=point(-.147,0,.493);
    art.glow(u,v,h+.27,3.7,5.6);
    art.addMachine((group,coverage)=>{
      const pivot=new T.Group(),reach=i?1.61:1.89,rise=i?1.77:2.075;
      pivot.position.set(u,h,v).sub(group.position);
      pivot.name='immersion-crane';
      const carrier=new T.Group();
      carrier.position.set(x,y+.083,z).sub(group.position);
      group.add(carrier);
      void sitePart(carrier,'Carrier',.685,[0,0,0],Math.PI/2-turn,coverage)
        .catch(()=>carrier.add(assembly([[[-.57,.13,0],[.56,.13,0],.27,iron]],coverage)));
      const jib:Member[]=[
        [[-.31,.105,0],[.21,.105,0],.22,amber],
        [[-.33,.14,0],[-.33,.24,0],.26,iron],
        [[.055,.21,0],[reach*.62,rise*.62+.079,0],.153,amber],
        [[reach*.60,rise*.6+.075,0],[reach,rise,0],.104,iron],
        [[.22,.12,0],[reach*.53,rise*.53,0],.046,cream],
        [[reach-.084,rise,0],[reach+.05,rise,0],.083,amber],
      ];
      const marks=warningLights(pivot,[[reach,rise+.068,0]],coverage);
      const rope=assembly([[ [0,0,0],[0,-1,0],.014,iron ]],coverage);
      rope.position.set(reach,rise,0);
      const tray:Member[]=[
        ...[-.183,-.061,.061,.183].map((z):Member=>[[-.392,0,z],[.392,0,z],.122,'#ab6e45']),
        [[-.39,0,0],[-.24,.78,0],.012,iron],[[.39,0,0],[.24,.78,0],.012,iron],
        [[-.24,.78,0],[0,.95,0],.012,iron],[[.24,.78,0],[0,.95,0],.012,iron],
      ];
      const lift=assembly(tray,coverage);
      void sitePart(lift,'Ganesh',.352+i*.014,[0,.06,0],0,coverage,
        ['#109fa8',undefined,'#ae3e88'][i+1]).catch(()=>{lift.visible=false;rope.visible=false;});
      pivot.add(assembly(jib,coverage),rope,lift);
      group.add(pivot);
      return (t,night)=>{
        marks.visible=night;
        const phase=t*.24+i*2.1,lower=(1+Math.cos(phase))*.5;
        pivot.rotation.y=Math.PI/2-turn-.72*Math.sin(phase);
        rope.scale.y=.16+lower*(rise-.77);
        lift.position.set(reach,rise-rope.scale.y-.95,0);
      };
    });
    yield;
  }
}
// Rounded glass corner on the junction. Keep the first floor open behind the
// glazing so the showroom floor, cars and rear partition have real depth.
function* shapoorjiShowroom(art:SiteArt,p:Ring){
  const {low,high}=art.gradeRange(p),y=high+.091,top=y+2.67,alum='#c2c8c7',ink='#26343f';
  galleryShell(art,p,0,low-.044,y,y+.48,top,ink,'#b6b9ae');
  const faces=walls(art,p),front=faces[0];
  for(const f of faces){
    const n=Math.max(1,Math.round(f.length/.304));
    for(let j=0;j<6;j++){
      const b=y+.48+j*.365;
      f.panel(0,1,b,b+.345,j%2?'#425d6b':'#567a8b','glass');
      for(let k=1;k<n;k++)f.panel((k-.026)/n,(k+.026)/n,b,b+.344,alum,'metal',.017);
      f.ledge(0,1,b+.282,b+.36,.032,alum);
    }
    if(f!==front)f.panel(.02,.98,y+.025,y+.401,'#364b55','glass');
    yield;
  }
  front.panel(0,1,y,y+.478,'#e7dec9','solid',-.63);
  art.surface([front.point(0,y),front.point(1,y),front.point(1,y+.406),front.point(0,y+.406)],'#9abcc7','roof-glazing');
  for(let i=0;i<=9;i++){
    const [x,,z]=front.point(i/9,y);
    art.box(x,z,.016,.022,.423,y,alum);
  }
  for(const [i,t] of [.19,.48,.74].entries()){
    const [x,,z]=front.point(t,y,-.266);
    art.parkVehicle('showroom-baleno',x,z,-.55,.404,y+.005-art.floor(x,z),['#d3dee4','#a12327','#f6f3e7'][i]);
    art.glow(x,z,y+.312,1.37,1.3);
  }
  front.ledge(0,1,y+.38,y+.515,.074,'#191d22');
  facadeMark(front,'NEXA',.53,y+.45,.64,.099,.079,'#fff');
  front.ledge(.014,.126,y+.52,top+.074,.077,'#253038');
  for(const [i,caption] of ['SHAPOORJI','TOWERS'].entries())
    facadeMark(front,caption,.07,top-.045-i*.067,.285,.048,.082,'#fff');
  for(const [f,t,w,b] of [[front,.68,.389,top-.16],[faces[4],.5,.98,y+.449]] as const){
    f.ledge(t-w/2,t+w/2,b-.104,b+.104,.055,'#113767');
    facadeMark(f,'HDFC BANK',t,b,w*f.length*.92,.169,.063,'#fff');
  }
  roofEdge(art,p,top+.034,alum,.06);
  art.box(82.38,-25.78,1.04,.9,.31,top,'#e2d9c4');
  for(let i=0;i<4;i++)art.box(83.26+.364*i,-25.72,.293,.48,.118,top,'#7d8c90');
  for(let i=0;i<3;i++)front.ledge(.837,.998,y-.026*(i+1),y-.026*i,.096*(i+1),'#b7ab94');
}

function* officeBlock(art:SiteArt,shapoorji:boolean){
  const campus:Ring=shapoorji?[[80.62,-28.71],[84.8,-28.83],[86.68,-26.41],[86.55,-18.98],[80.04,-17.77]]
    :[[-2.26,-23.48],[-.55,-24.81],[-1.6,-26.97],[.2,-27.58],[2.86,-29.88],[9.32,-21.54],[3.13,-17.03]];
  const buildings:Ring[]=shapoorji?[
    [[81.01,-28.08],[83.88,-28.15],[84.42,-28.04],[84.88,-27.78],[85.28,-27.36],[85.56,-26.67],[85.69,-24.72],[81.24,-24.41]],
    [[84.65,-20.74],[81.8,-20.87],[81.74,-19.44],[84.59,-19.32]],
    [[80.75,-18.4],[80.71,-19.81],[80.35,-19.81],[80.39,-18.4]]
  ]:[
    [[1.78,-24.38],[-.26,-22.7],[2.9,-18.86],[4.94,-20.54]],
    [[8.55,-21.72],[9.17,-22.23],[6.59,-25.48],[5.97,-24.98]],
    [[6.64,-22.28],[7.44,-22.9],[5.44,-25.51],[4.65,-24.9]]
  ];
  art.grade(campus,.053,'#baac98');
  for(const [i,a] of campus.entries()){
    const b=campus[(i+1)%campus.length],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.294);
    const pos=(j:number,h:number):Point3=>{
      const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;
      return [x,art.floor(x,z)+h,z];
    };
    for(let j=0;j<n;j++){
      const gate=shapoorji?2:5;
      if(shapoorji&&i===0&&j>=1&&j<=3)continue;
      if(i===gate&&Math.abs((j+.5)/n-(shapoorji?.51:.557))<.101)continue;
      art.beam(pos(j,.105),pos(j+1,.105),.065,stone,.188);
      art.beam(pos(j,.218),pos(j+1,.218),.059,cream);
      art.beam(pos(j,.041),pos(j,.266),.058,'#9c846b');
    }
  }
  if(shapoorji)art.path([[81.36,-30.98],[81.37,-28.63],[81.31,-28.124]],.577,.057,'#bcb6a8');
  const lane:Ring=shapoorji?[[87.79,-22.71],[86.32,-22.74],[81.14,-22.69]]:[[6.41,-18.48],[5.07,-20.13],[3.11,-22.54]];
  art.path(lane,.658,.075,'#888880');
  for(let j=0;j<6;j++){
    const frame=shapoorji?local(art,81.546+.515*j,-23.416,0):local(art,1.756+j*.432,-25.767+j*.526,-.657);
    frame.box(0,0,.397,.677,.016,.058,'#918b7a');
    if(j===1||j===4)continue;
    const car=['#faf3dd','#967d62','#4a6a78','#b74535'][j%4];
    if(shapoorji){
      art.parkVehicle('showroom-baleno',81.546+.515*j,-23.416,Math.PI/2,.415,.077,car);
      continue;
    }
    frame.box(0,0,.224,.442,.102,.096,car);
    frame.box(0,0,.195,.295,.057,.197,'#394650');
    frame.box(0,0,.189,.19,.019,.252,car);
  }
  for(const [i,p] of buildings.entries()){
    if(shapoorji&&i===0){
      yield* shapoorjiShowroom(art,p);
      continue;
    }
    const levels=shapoorji?(i===1?5:1):[7,3,3][i];
    const shell=block(art,{p,h:.59+levels*.348},i?'#c4b59d':'#d6c9ae','#b2a890',shapoorji?[.2,i?-1:1]:[.84,-.32]);
    const {front,grade,top}=shell;
    yield* curtain(shell,levels,{band:shapoorji?'ribbon':'punched',pitch:.343,colors:['#53696e','#43595e','#739093'],frame:shapoorji?'#c0c6bb':'#cbbfa7'});
    for(const f of shell.faces)if(f.length>.45){
      f.panel(.046,.955,grade+.093,grade+.376,'#455e60','glass',.016);
      for(let k=0;k<levels;k++)f.ledge(0,1,top-.154-k*.348,top-.117-k*.348,.069,cream);
    }
    roof(art,shell,cream,i===0);
    if(i===0){
      front.ledge(.28,.72,grade+.352,grade+.414,.262,'#b08966');
      front.ledge(.11,.89,top-.066,top+.17,.075,'#26536e');
      lettering(front,'TELEPHONE BHAVAN',top+.05,cream,.028,.5,.094);
      for(const t of [.305,.69]){
        const [x,,z]=front.point(t,0,.225);
        art.cylinder(x,z,.032,.44,grade-.058,cream,8);
        art.glow(x,z,grade+.286,2.05,3.02);
      }
      const [x,z]=[1.35,-22.51];
      for(let k=0;k<3;k++){
        const a=k*2.094,px=x+.107*Math.sin(a),pz=z+.107*Math.cos(a);
        art.beam([px,top,pz],[x,top+1.245,z],.023,iron);
        art.box(px,pz,.072,.076,.259,top+.826,cream,a);
      }
      art.cylinder(x,z,.028,.063,top+1.223,'#ff5433',6,.028,'lamp');
    }
    yield;
  }
  for(const p of shapoorji?[[80.9,-21.62],[85.71,-23.53],[86.36,-20.17],[84.14,-18.97]]:[[2.57,-25.8],[-.784,-23.77],[3.38,-18.27],[7.83,-21.04]]){
    art.tree(p[0],p[1],.66,leaf);
    poleLight(art,p[0]+.21,p[1],.49);
  }
}
function* shapoorji(art:SiteArt){
  yield* officeBlock(art,true);
  const west=block(art,{p:[[75.45,-29.17],[80.1,-28.82],[79.72,-22.62],[75.02,-22.94]],
    holes:[[[77.04,-27.46],[76.81,-24.37],[78.46,-24.25],[78.7,-27.35]]],h:2.41},
    '#d8c7aa','#ad9d8c',[0,-1]);
  yield* curtain(west,5,{band:'punched',frame:cream,colors:['#54666b','#56656a']});
  roof(art,west,cream,false);
  art.tree(77.66,-25.89,1.42,leaf);
}
export function* telephone(art:SiteArt){yield* officeBlock(art,false);}
export const tankBundBuilders={
  'waterfront:kesari':kesari,'waterfront:katta':katta,
  'waterfront:vivekananda':vivekananda,
  'waterfront:gazebo':gazebo,'waterfront:yellamma':yellamma,'waterfront:nimajjanam':nimajjanam,
  ...monumentBuilders,'waterfront:telephone':telephone,'waterfront:shapoorji':shapoorji,
};
