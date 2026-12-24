import { yard } from './heritage-district-kit';
import { oval, rectangularPad, type Ring, type SiteArt, type Point3 } from './site-model-kit';
import type { MapPoint } from './transit-data';
import { poleLight, walls, word } from './hitec-facade';
import { secondBeach, equinox, jalaviharCenter, matSlides, racerPoint, skyWheel, wavePools, wonderlaCenter } from './wonderla-layout';
import { waterParkWalkCurves } from './wonderla-activity';

const ivory='#eee1c3',teal='#3a838b',steel='#9baaa6',blue='#3782a7';
const slideColors=['#dc7452','#f1bf49','#61ad8a','#4382b7'];

// Rings start at one gate post and end at the other. Keep the gate opening
// free, and split long walls to follow the terrain around the lake.
export function parkFence(art:SiteArt,ring:Ring,gate=true){
  for(let i=1;i<ring.length;i++){
    const [x,z]=ring[i-1],[u,v]=ring[i],n=Math.ceil(Math.hypot(u-x,v-z)/1.35);
    let y=art.floor(x,z);
    for(let j=1;j<=n;j++){
      const a=x+(u-x)*(j-1)/n,b=z+(v-z)*(j-1)/n;
      const c=x+(u-x)*j/n,d=z+(v-z)*j/n,h=art.floor(c,d);
      art.beam([a,y+.08,b],[c,h+.08,d],.16,'#bfae91',.09);
      art.beam([a,y+.265,b],[c,h+.265,d],.038,teal);
      art.box(a,b,.085,.085,.33,y-.016,ivory);
      for(const t of [.2,.4,.6,.8])art.box(a+(c-a)*t,b+(d-b)*t,.018,.018,.122,y+(h-y)*t+.14,teal);
      y=h;
    }
  }
  const [x,z]=ring[0],[u,v]=ring.at(-1)!;
  for(const [a,b] of [ring[0],ring.at(-1)!]){
    const g=art.floor(a,b);
    art.box(a,b,.19,.19,gate?.74:.34,g,teal);
    art.box(a,b,.22,.22,.062,g+(gate?.735:.33),ivory,0,'lamp');
  }
  if(!gate)return;
  const angle=-Math.atan2(v-z,u-x),g=art.floor((x+u)/2,(z+v)/2);
  art.box((x+u)/2,(z+v)/2,Math.hypot(v-z,u-x)+.26,.51,.098,g+.73,teal,angle);
  art.glow((x+u)/2,(z+v)/2,g+.66,2.8,7);
}

export function shade(art:SiteArt,x:number,z:number,angle:number,i:number){
  const g=art.floor(x,z)+.112;
  art.cylinder(x,z,.018,.32,g,steel,6);
  art.cylinder(x,z,.273,.092,g+.28,i%2===0?'#dc9057':teal,8,.045);
  art.cylinder(x,z,.28,.023,g+.262,ivory,8);
  for(const side of [-1,1]){
    const a=x+Math.cos(angle)*.21*side,b=z-Math.sin(angle)*.21*side;
    art.box(a,b,.128,.31,.048,art.floor(a,b)+.125,ivory,angle);
    art.box(a-Math.sin(angle)*.113,b-Math.cos(angle)*.113,.132,.08,.048,art.floor(a,b)+.17,'#6fa6a0',angle);
  }
}

function waveBeach(art:SiteArt,park:keyof typeof wavePools,beach=wavePools[park]){
  const [ox,oz]=park==='wonderla'?wonderlaCenter:jalaviharCenter;
  const {center:[x,z],angle,w,d}=beach,c=Math.cos(angle),s=Math.sin(angle);
  const at=(u:number,v:number):MapPoint=>[ox+x+u*c+v*s,oz+z-u*s+v*c];
  art.grade(rectangularPad(ox+x,oz+z,w+.87,d+1.12,angle),.116,'#d9cbb2');
  art.grade(rectangularPad(ox+x,oz+z,w+.09,d+.09,angle),.14,ivory);
  art.grade(rectangularPad(ox+x,oz+z,w,d,angle),.163,'#54a7bd');
  const [a,b]=at(0,-d*.5-.175),base=art.floor(a,b);
  art.box(a,b,w*.92,.32,.48,base+.11,teal,angle);
  art.box(a,b,w*.95,.385,.06,base+.59,ivory,angle);
  for(let i=-4;i<=4;i++){
    const [x,z]=at(i*w*.091,-d*.5);
    art.box(x,z,w*.071,.066,.26,base+.165,'#44626b',angle);
    art.box(x,z,.136,.09,.047,base+.50,ivory,angle,'lamp');
  }
  for(let i=-2;i<=2;i++){
    const [x,z]=at(i*w*.177,d*.5+.30);
    shade(art,x,z,angle,i);
  }
  for(const side of [-1,1]){
    const [x,z]=at(side*(w*.5+.16),-.36*d);
    poleLight(art,x,z,.71);
    const [a,b]=at(side*(w*.5+.16),d*.23),g=art.floor(a,b);
    art.box(a,b,.215,.21,.335,g+.128,ivory,angle);
    art.box(a,b,.24,.255,.074,g+.46,'#c55642',angle);
    art.cylinder(a,b,.019,.34,g+.468,steel,7);
    art.cylinder(a,b,.226,.07,g+.78,'#ca5a47',8,.027);
    // Recessed pool steps with twin side rails.
    for(let i=0;i<3;i++){
      const [u,v]=at(side*(w*.5-.02*i),d*.35);
      art.box(u,v,.074,.28,.03,art.floor(u,v)+.148+i*.012,ivory,angle);
    }
    for(const t of [-1,1]){
      const [u,v]=at(side*(w*.5+.075),d*.35+t*.14),[p,q]=at(side*(w*.5-.13),d*.35+t*.14);
      const h=art.floor(u,v);
      art.beam([u,h+.117,v],[u,h+.258,v],.016,steel);
      art.beam([u,h+.258,v],[p,h+.17,q],.016,steel);
    }
  }
}

function raceSlides(art:SiteArt,park:keyof typeof matSlides) {
  const [ox,oz]=park==='wonderla'?wonderlaCenter:jalaviharCenter;
  const {center:[a,b],angle,lanes,scale}=matSlides[park];
  const x=ox+a,z=oz+b,w=lanes*.24*scale,top=1.45*scale;
  const c=Math.cos(angle),s=Math.sin(angle),g=art.floor(x,z);
  const at=(u:number,v:number):MapPoint=>[x+c*u+s*v,z-s*u+c*v];
  const far=at(0,3.73*scale);
  art.grade(rectangularPad(...far,w+.48,1.3,angle),.126,ivory);
  art.grade(rectangularPad(...far,w+.32,1.16,angle),.163,'#5dadbd');
  for(let lane=0;lane<lanes;lane++){
    function point(t:number,edge=0):Point3{
      const [u,h,v]=racerPoint(park,lane,t);
      const y=g+h+(art.floor(ox+u,oz+v)-g)*t;
      return [ox+u+edge*c,y+(edge?.065:0),oz+v-edge*s];
    }
    for(let j=0;j<14;j++){
      const start=point(j/14),end=point((j+1)/14);
      const left=point(j/14,-.125*scale),right=point(j/14,.125*scale);
      const l2=point((j+1)/14,-.125*scale),r2=point((j+1)/14,.125*scale);
      const paint=park==='wonderla'?(lane%2?'#e14739':'#b7283f'):slideColors[lane];
      art.surface([left,start,end,l2],paint);
      art.surface([start,right,r2,end],paint);
      if(lane===0)art.beam(left,l2,.033,ivory);
      art.beam(right,r2,.033,ivory);
      if(j%3===0&&j<10&&lane===0){
        const [u,h,v]=start,last=point(j/14,w-.239*scale);
        art.beam([u,h-.035,v],[last[0],last[1]-.10,last[2]],.064,steel);
        for(const [x,y,z] of [start,last])art.cylinder(x,z,.027,y-art.floor(x,z)-.05,art.floor(x,z),steel,7);
      }
    }
  }
  art.box(x,z,w+.41,.86*scale,.086,g+top-.078,ivory,angle);
  for(const side of [-1,1])for(const dir of [-1,1]){
    const [u,v]=at(side*(w*.5+.12),dir*.36*scale),h=art.floor(u,v);
    art.cylinder(u,v,.041,g+top+.365-h,h,teal,8);
  }
  art.box(x,z,w+.49,.97*scale,.082,g+top+.34,'#c06a47',angle);
  // Two returns of the access stair behind the launch deck.
  for(const side of [-1,1]){
    const g0=g+(side+1)*top*.25,v=-.47*scale-(side+1)*.125;
    for(let i=0;i<10;i++){
      const [p,q]=at(w*side*(i/9-.5),v);
      art.box(p,q,w*.121,.235,.07,g0+top*(i+1)/20,ivory,angle);
    }
    const p=at(-side*w*.5,v-.125),q=at(side*w*.5,v-.125);
    art.beam([p[0],g0+.17,p[1]],[q[0],g0+top*.5+.17,q[1]],.018,teal);
  }
}

function spiral(art:SiteArt,x:number,z:number,scale:number) {
  const base=art.floor(x,z);
  const point=(t:number):Point3=>[x+Math.cos(t*3.7*Math.PI)*.838*scale,base+.239+1.49*(1-t)*scale,z+Math.sin(t*3.7*Math.PI)*.78*scale];
  const end=point(1);
  art.grade(oval(end[0],end[2],.68*scale,.545*scale),.125,ivory);
  art.grade(oval(end[0],end[2],.58*scale,.445*scale),.163,'#65adbc');
  for(let i=0;i<60;i++){
    const a=point(i/60),b=point((i+1)/60);
    art.taperedRod(a,b,.127*scale,.131*scale,i%10<5?'#e59045':blue,9);
    if(i%10===0){
      const [u,h,v]=a;
      art.beam([x,h-.108,z],[u,h-.108,v],.05,steel);
    }
  }
  art.cylinder(x,z,.071,1.7*scale,base,steel);
  const [a,h,b]=point(0);
  art.box(a+.22,b,.52,.59,.063,h-.13,teal);
  for(const d of [-.23,.23]){
    art.cylinder(a+.43,b+d,.035,h-base+.24,base,steel,6);
  }
  for(let j=0;j<10;j++)art.box(a+.43,b,.034,.45,.027,base+.19+j*.135*scale,steel);
  art.box(a+.22,b,.61,.62,.052,h+.23,'#e9b145');
}

export function waterZone(art:SiteArt,wonderla:boolean){
  const park=wonderla?'wonderla':'jalavihar';
  const [x,z]=wonderla?wonderlaCenter:jalaviharCenter;
  waveBeach(art,park);
  raceSlides(art,park);
  if(wonderla)waveBeach(art,park,secondBeach);
  else spiral(art,x+1.38,z-9.2,.91);
  for(const [i,walk] of waterParkWalkCurves(wonderla).entries()){
    const path:Ring=walk.getSpacedPoints(i===0?56:32).map(p=>[x+p.x,z+p.z]);
    const w=i===0?.64:.48;
    art.path(path,w,.12,'#9f9986');
    art.path(path,w-.083,.145,'#dfcaa5');
    for(let j=4;j<path.length;j+=10){
      const [a,b]=path[j],t=walk.getTangentAt(j/(path.length-1));
      poleLight(art,a-t.z*.40,b+t.x*.40,.43);
    }
  }
}

export function wonderlaSupports(art:SiteArt){
  const [x,z]=wonderlaCenter;
  const [u,v]=skyWheel.offset,a=x+u,b=z+v,g=art.floor(a,b);
  // The Sky Wheel stands on an observation tower above the park.
  art.cylinder(a,b,.88,skyWheel.deck-.5,g,'#ced0bd',12,.69);
  for(let i=0;i<10;i++){
    const h=g+.24+i*.428;
    art.cylinder(a,b,.89-i*.018,.22,h,'#688895',12,.875-i*.018,'glass');
    art.cylinder(a,b,.914-i*.018,.046,h+.21,ivory,12);
  }
  art.cylinder(a,b,.73,.28,g+4.48,ivory,16,1.12);
  art.cylinder(a,b,1.12,.19,g+4.76,teal,16,1.12,'glass');
  art.cylinder(a,b,1.18,.05,g+4.95,ivory,16);
  art.uplight(a-.94,b,6,12);
  const [ex,ez]=equinox,ax=x+ex,az=z+ez,h=art.floor(ax,az);
  art.grade(oval(ax,az,2.67,1.46),.107,'#bf9c83');
  for(const side of [-1,1]){
    for(const dir of [-1,1])art.beam([ax+dir*1.17,h+.11,az+side*1.08],[ax,h+2.92,az+side*.79],.107,teal);
    art.cylinder(ax,az+side*.79,.12,.11,h+2.92,'#fac071',10,.09,'lamp');
  }
  art.beam([ax,h+2.92,az-.91],[ax,h+2.92,az+.91],.136,'#d89244');
}

export function playIsland(art:SiteArt,x:number,z:number){
  const g=art.floor(x,z);
  for(const side of [-1,1])for(const end of [-1,1])art.cylinder(x+.28*side,z+.25*end,.031,.80,g,teal,6);
  art.box(x,z,.66,.63,.066,g+.50,ivory);
  art.cylinder(x,z,.52,.19,g+.8,'#e7944b',6,.088);
  art.cylinder(x,z,.06,.056,g+.98,teal,7);
  for(const side of [-1,1]){
    const a=x+side*.17;
    art.beam([a,g+.56,z+.26],[a,g+.23,z+.77],.204,side===1?blue:'#e5ae39',.072);
    art.cylinder(x+side*.93,z-.095,.034,.47,g,teal,7);
    art.cylinder(x+side*.93,z-.095,.327,.118,g+.47,side===1?'#e46d42':'#e7b94a',10,.135);
    for(let j=0;j<9;j++){
      const t=j*Math.PI*2/9;
      art.taperedRod([x+side*.93+.29*Math.cos(t),g+.47,z-.095+.29*Math.sin(t)],
        [x+side*.93+.366*Math.cos(t),g+.174,z-.095+.366*Math.sin(t)],.009,.021,'#b9ede7',5);
    }
  }
}

export function pendulumSlide(art:SiteArt,x:number,z:number){
  const g=art.floor(x,z);
  art.grade(rectangularPad(x,z,3.87,1.42),.11,'#ccbda2');
  const point=(i:number,t:number):Point3=>[x+i*.162,g+.205+1.48*(i/10)**2,z+t];
  for(let i=-10;i<10;i++){
    const a=point(i,-.46),b=point(i,.46),c=point(i+1,.46),d=point(i+1,-.46);
    art.surface([a,b,c,d],i%4===0?'#efa150':blue);
    for(const s of [-1,1]){
      const p=point(i,s*.46),q=point(i+1,s*.46);
      art.beam(p,q,.103,ivory);
      if(i%2===0)art.cylinder(p[0],p[2],.032,p[1]-g-.08,g+.08,teal,6);
    }
  }
  for(const t of [-.46,.46]){
    const p=point(10,t);
    art.cylinder(p[0],p[2],.032,p[1]-g,g,teal,6);
  }
  art.box(x-1.75,z,.36,1.06,.062,g+1.63,teal);
  art.uplight(x-.88,z+.66,2.7,8);
}

// The banquet grounds continue south past the slides, narrowing to the
// glass pavilion between the two inlets. The service drive stays to its east.
export function* banquetGrounds(art:SiteArt){
  const drive:Ring=[[-12.25,-299.26],[-11.22,-298.61],[-8.01,-296.53],[-5.75,-295.4],
    [-3.54,-294.6],[-.45,-293.84],[-.02,-290.46],[.19,-288.54],[1.2,-285.69],[.95,-283.14]];
  art.path(drive,.875,.104,'#979385');
  art.path(drive,.76,.117,'#bbae98');
  art.path([[-.77,-312.35],[2.37,-317.57],[9.22,-314.58]],.71,.117,'#afa892');
  art.path([[-1.13,-291.4],[-.1,-291.4]],.72,.122,'#e0ceae');
  art.path([[.1,-285.6],[1.2,-285.69]],.72,.122,'#e0ceae');
  art.path([[-5.63,-299.19],[-5.94,-297.87],[-6.83,-295.93]],.58,.121,'#e0ceae');
  const lawn=yard(art,-3.05,-297.72,.53);
  art.grade(lawn.rectangle(0,0,5.04,2.94),.103,'#71924f');
  for(let i=-4;i<=4;i++){
    art.grade(lawn.rectangle(i*.541,0,.52,2.86),.112,i%2?'#80a85a':'#88ae65');
    for(const s of [-1,1]){
      const [x,z]=lawn.at(i*.546,s*1.37);
      art.ellipsoid(x,z,art.floor(x,z)+.188,.27,.112,.12,i%3===0?'#c88965':'#557441',-.53);
    }
  }
  for(const [i,[x,z,w,d,angle,h]] of [
    [-7.21,-300.12,3.61,2.24,.53,.94],[-2.12,-291.34,2.08,4.14,-.051,1.03],
    [-.65,-285.5,1.69,3.46,-.12,.76]].entries()){
    const q=yard(art,x,z,angle),p=q.rectangle(0,0,w,d),base=Math.max(...p.map(a=>art.floor(...a)))+.106;
    art.prism(p,base-.25,h+.25,i===2?'#567779':'#dec39e','#c7bea8');
    for(const [j,face] of walls(art,p).entries()){
      const count=Math.ceil(face.length/.353);
      for(let k=0;k<count;k++){
        const a=(k+.056)/count,b=(k+.944)/count;
        face.panel(a,b,base+.068,base+h*.79,i===2?'#49858d':'#405e66','glass',.021);
        if((k+j)%3===0)face.panel(a,b,base+.097,base+h*.67,'#fdc780','window-light',.026);
      }
      face.ledge(0,1,base+h*.78,base+h*.86,.088,'#efe2cb');
    }
    if(i===2){
      // Timber-framed Glass House and a small rock cascade facing the lake.
      for(const side of [-1,1])for(let j=-4;j<=4;j++){
        q.box(side*(w/2+.025),j*.381,.057,.041,h,base,'#87563e');
      }
      const [x,z]=q.at(-1.47,.36);
      art.grade(oval(x,z,.29,.79,18,-.12),.128,'#488d99');
      for(let j=-3;j<=3;j++){
        const [u,v]=q.at(-1.71,.36+j*.234);
        art.rock(u,v,.181,.137+.081*Math.cos(j*.74),art.floor(u,v)+.176,'#8d8172',j);
      }
      for(const v of [.18,.37,.56])art.beam(q.point(-1.66,v,base+.283),q.point(-1.47,v,base+.027),.055,'#a2d6d8');
    }
    const front=walls(art,p)[1];
    word(front,['GRAND LAWNS','VEDIKA','GLASS HOUSE'][i],.5,base+h*.925,.022,'#69432e',false,.103);
    q.box(w/2+.153,0,.41,1.23,.062,base+.49,'#b89d77');
    for(const s of [-1,1]){
      q.box(w/2+.299,s*.52,.053,.053,.62,base-.11,'#d5c3a5');
      const ridge=base+h+.24;
      art.surface([q.point(s*w*.527,-d*.519,base+h),q.point(s*w*.527,d*.519,base+h),
        q.point(0,d*.519,ridge),q.point(0,-d*.519,ridge)],i===2?'#a95c47':i===1?'#a7bab6':'#e5d9bd');
      for(let k=0;k<=9;k++){
        const v=d*(k/9-.5);
        art.beam(q.point(s*w*.524,v,base+h+.01),q.point(0,v,ridge+.01),.026,'#ede1c5');
      }
    }
    art.glow(...q.at(w/2+.23,0),base+.43,2.72,4.8);
    yield;
  }
  for(const [x,z,angle,n] of [[-2.41,-294.57,.32,7],[-9.12,-298.06,.54,6],[1.69,-286.13,-1.67,5],[5.94,-316.86,.41,20]]){
    const q=yard(art,x,z,angle);
    art.grade(q.rectangle(0,0,n*.32,.61),.089,'#999281');
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*.32,y=q.grade(u,0);
      q.box(u,0,.285,.55,.031,y+.092,'#948b7e');
      if(i%4===1)continue;
      q.box(u,0,.201,.428,.094,y+.125,['#e6ddc5','#9e5447','#48565d'][i%3]);
      q.box(u,0,.18,.244,.062,y+.212,'#49626d');
    }
  }
  for(const [x,z,a,b,n] of [[-4.72,-292.03,-3.26,-284.41,10],[.67,-293.74,1.28,-288.17,8],
    [-2.85,-287.53,-1.18,-282.48,7],[1.87,-284.5,.04,-282.06,5],[-8.5,-295.76,-4.61,-293.5,7],
    [-5.64,-300.78,-2.88,-299.6,5],[6.04,-312.94,10.56,-310.17,7],
    [-11.08,-297.78,-8.92,-293.54,8],[-8.61,-293.53,-6.93,-292.99,4],[11.85,-309.22,9.63,-300.46,13],
    [8.95,-299.75,5.36,-294.32,8],[.74,-316.12,-3.19,-310.39,9],[2.85,-318.56,9.58,-315.48,9]]){
    for(let i=0;i<n;i++){
      const t=i/(n-1),u=x+(a-x)*t,v=z+(b-z)*t;
      art.tree(u,v,.74+(i%3)*.176,i%2?'#467146':'#598352',i%4===3,'canopy');
      if(i%3===0)poleLight(art,u+.19,v,.54);
    }
    yield;
  }
}
