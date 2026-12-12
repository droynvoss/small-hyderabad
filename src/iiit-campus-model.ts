import {pointInPolygon} from './geo.mjs';
import {poleLight, roofEdge, walls} from './hitec-facade';
import {frame,middle,oval,type Point3,type Ring,type SiteArt} from './site-model-kit';
import {lettering} from './streetscape-model-kit';
import {yard} from './heritage-district-kit';
import type {MapPoint} from './transit-data';
import data from './iiit-campus-survey.json';

const site=data as Record<keyof typeof data,Ring>;
const concrete='#c0bbae',steel='#75847d',white='#e1e0c8';
const lerp=([x,z]:MapPoint,[a,b]:MapPoint,t:number):MapPoint=>[x+(a-x)*t,z+(b-z)*t];

function bench(art:SiteArt,[x,z]:MapPoint,heading:number) {
  const y=art.floor(x,z),dx=Math.cos(heading),dz=-Math.sin(heading);
  for(const side of [-1,1]){
    const a=x+dx*.077*side,b=z+dz*.077*side;
    art.box(a,b,.030,.056,.047,art.floor(a,b)+.01,concrete,heading);
  }
  art.box(x,z,.22,.068,.018,y+.061,'#a6876b',heading);
  art.box(x-Math.sin(heading)*.026,z-Math.cos(heading)*.026,.22,.019,.043,y+.094,'#96755d',heading);
}

function along(points:Ring){
  const cumulative=[0];
  for(let i=1;i<points.length;i++)cumulative.push(cumulative[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  const length=cumulative.at(-1)!;
  return (t:number)=>{
    const at=length*t,i=cumulative.findIndex((distance,k)=>k>0&&distance>=at);
    if(i<1)return points.at(-1)!;
    return lerp(points[i-1],points[i],(at-cumulative[i-1])/(cumulative[i]-cumulative[i-1]));
  };
}

export function *buildIiitTarangini(art:SiteArt){
  const {stageRooms,seatingInner,seatingOuter}=site;
  art.grade(site.tarangini,.085,'#a49e90');
  art.path(site.amphiWalk,.30,.12,'#b6ad9a');
  const [x,z]=middle(stageRooms),deck=art.floor(x,z)+.13;
  const base=Math.min(...stageRooms.map(p=>art.floor(...p)))-.04;
  art.prism(stageRooms,base,deck-base,'#b7ac91',concrete);
  art.prism(stageRooms,deck,.69,'#d6c7aa','#b8b2a3',[],'lime-plaster');
  roofEdge(art,stageRooms,deck+.715,'#e0d1b7',.072);
  for(const edge of walls(art,stageRooms)){
    if(edge.length<.46)continue;
    for(const level of [.18,.46]){
      edge.ledge(.06,.94,deck+level-.013,deck+level+.114,.018,'#e0dac9');
      edge.panel(.21,.79,deck+level+.008,deck+level+.093,'#4d5655','glass',.020);
      const panes=Math.max(3,Math.round(edge.length/.145));
      for(let n=1;n<panes;n++){
        const t=.21+.58*n/panes;
        edge.panel(t-.006,t+.006,deck+level+.008,deck+level+.093,'#afa998','solid',.023);
      }
    }
    yield;
  }
  const studio=yard(art,-1242.91,-479.61,.33);
  studio.box(0,-.085,.81,.47,.53,deck+.31,'#d6c7aa','lime-plaster');
  studio.box(0,-.088,.82,.49,.027,deck+.837,'#c2b6a2');
  studio.box(0,.157,.36,.049,.29,deck+.31,'#555d56');
  for(const side of [-1,1])studio.box(side*.159,.192,.027,.028,.28,deck+.31,'#d6cbb7');
  const stageFloor=deck+.025;
  const arc=(rx:number,rz:number):Ring=>Array.from({length:23},(_,i)=>{
    const theta=Math.PI*i/22;
    return studio.at(rx*Math.cos(theta),.12+rz*Math.sin(theta));
  });
  const apron=arc(.96,.74),rim=arc(.70,.49);
  const stage:Ring=[...apron,studio.at(-.73,-.18),studio.at(.73,-.18)];
  art.prism(stage,base,stageFloor-base,'#918479','#d3cebf');
  for(let i=1;i<rim.length;i++){
    const [x,z]=rim[i-1],[a,b]=rim[i],top=stageFloor+.47;
    art.surface([[x,stageFloor,z],[a,stageFloor,b],[a,top,b],[x,top,z]],'#83463f');
    art.beam([x,top,z],[a,top,b],.032,'#e2d4bb');
  }
  for(const side of [-1,1]){
    for(let step=1;step<=3;step++){
      const [x,z]=studio.at(side*(1.08-step*.073),.30);
      const low=art.floor(x,z);
      studio.box(side*(1.08-step*.073),.30,.106,.27,Math.max(.026,(stageFloor-low)*step/3),low,'#c9c2b2');
    }
  }
  const outer=along(seatingOuter),inner=along(seatingInner),sections=19;
  const at=(s:number,t:number)=>lerp(inner(t),outer(t),s);
  const point=([x,z]:MapPoint,y:number):Point3=>[x,y,z];
  const grade=([x,z]:MapPoint)=>art.floor(x,z)+.06;
  const wall='#935b50';
  let seatTops=new Array<number>(sections+1).fill(stageFloor-.028);
  for(let tier=0;tier<8;tier++){
    const start=tier/8,end=(tier+1)/8;
    const front=seatTops.map((_,j)=>at(start,j/sections));
    const back=seatTops.map((_,j)=>at(end,j/sections));
    const tops=seatTops.map((last,j)=>Math.max(last+.045,Math.max(grade(front[j]),grade(back[j]))+.082));
    for(let j=0;j<sections;j++){
      const a=front[j],b=front[j+1],c=back[j+1],d=back[j];
      const x=tops[j],y=tops[j+1];
      const aisle=j===5||j===12;
      art.surface([point(d,x),point(c,y),point(b,y),point(a,x)],aisle?'#c2b394':'#d8cbb4');
      const baseA=tier===0?grade(a):seatTops[j],baseB=tier===0?grade(b):seatTops[j+1];
      art.surface([point(a,baseA),point(b,baseB),point(b,y),point(a,x)],aisle?'#b0a58e':wall);
      if(aisle){
        const m=lerp(a,d,.49),n=lerp(b,c,.49);
        const r=lerp(a,d,.77),s=lerp(b,c,.77);
        art.surface([point(m,x+.011),point(n,y+.011),point(s,y+.011),point(r,x+.011)],'#dfd2b7');
      }
      if(tier===7){
        art.surface([point(c,grade(c)),point(d,grade(d)),point(d,x),point(c,y)],wall);
        if(!aisle){
          art.beam(point(d,x+.17),point(c,y+.17),.016,steel);
          art.beam(point(d,x+.093),point(c,y+.093),.011,steel);
          art.beam(point(d,x),point(d,x+.17),.018,steel);
          if(j===sections-1||j===4||j===11)art.beam(point(c,y),point(c,y+.17),.018,steel);
        }
      }
      if(j===0)art.surface([point(d,grade(d)),point(a,grade(a)),point(a,x),point(d,x)],wall);
      if(j===sections-1)art.surface([point(b,grade(b)),point(c,grade(c)),point(c,y),point(b,y)],wall);
    }
    seatTops=tops;
    yield;
  }
  for(const [x,z] of [[-1245.09,-478.22],[-1241.99,-478.33],[-1246.04,-477.74]] as Ring){
    const y=art.floor(x,z);
    art.cylinder(x,z,.025,.53,y,steel,7,.019);
    art.box(x,z,.075,.053,.036,y+.518,'#e3d5b1',0,'lamp');
    art.glow(x,z,y+.533,1.6,1.8);
  }
  for(const [dx,dz] of [[-.43,.19],[.49,.34]]){
    const [x,z]=studio.at(dx,dz);
    art.box(x,z,.048,.046,.053,deck+.04,'#eed6a1',studio.angle,'lamp');
    art.glow(x,z,deck+.10,1.75,1.75);
  }
}

function courtBorder(art:SiteArt,f:ReturnType<typeof frame>,width:number,depth:number,mark=white) {
  const at=f.at,ring:Ring=[at(-width,-depth),at(width,-depth),at(width,depth),at(-width,depth)];
  art.path([...ring,ring[0]],.021,.137,mark);
  art.path([at(0,-depth),at(0,depth)],.021,.137,mark);
}

function *basketball(art:SiteArt) {
  const f=frame(site.basketball),w=f.w*.46,d=f.d*.44;
  art.grade(site.basketball,.100,'#7c9b8b');
  art.grade([f.at(-w,-d),f.at(w,-d),f.at(w,d),f.at(-w,d)],.126,'#668895');
  courtBorder(art,f,w,d,'#dfe4d7');
  const circle=oval(f.x,f.z,.18,.18,24,f.angle);
  art.path([...circle,circle[0]],.019,.138,'#dfe4d7');
  for(const side of [-1,1]){
    const [x,z]=f.at(w*side*.92,0);
    const y=art.floor(x,z)+.126;
    const [a,b]=f.at(w*side*.65,0);
    art.cylinder(x,z,.025,.359,y,'#d9dcd0',7);
    art.beam([x,y+.35,z],[a,y+.362,b],.033,'#d9dcd0');
    art.box(a,b,.026,.174,.111,y+.31,'#e6e6d6',f.angle);
    const [r,s]=f.at(w*side*.61,0),rim=oval(r,s,.026,.026,12);
    for(let j=0;j<rim.length;j++){
      const [u,v]=rim[j],[a,b]=rim[(j+1)%rim.length];
      art.beam([u,y+.322,v],[a,y+.322,b],.008,'#ba7054');
    }
    const paint:Ring=[f.at(w*side,-d*.45),f.at(w*side*.56,-d*.45),f.at(w*side*.56,d*.45),f.at(w*side,d*.45)];
    art.path(paint,.019,.138,'#dfe4d7');
    const reach=(angle:number)=>f.at(side*(w-Math.cos(angle)*.62),Math.sin(angle)*d*.89);
    art.path(Array.from({length:13},(_,i)=>reach(Math.PI*(i/12-.5))),.019,.139,'#dfe4d7');
  }
  for(const side of [-1,1]){
    const [x,z]=f.at(f.w*.37*side,f.d*.44*-side),y=art.floor(x,z);
    art.cylinder(x,z,.025,.72,y,steel,7);
    art.box(x,z,.12,.066,.036,y+.707,'#d0dacd',f.angle,'floodlight');
    art.glow(x,z,y+.68,3.9,3.4);
  }
  yield;
}

function *sportsSpace(art:SiteArt,kind:'volleyball'|'tennis'|'badminton') {
  const f=frame(site[kind]),w=f.w*.42,d=f.d*.41;
  const surface=kind==='tennis'?'#6e9790':kind==='volleyball'?'#aa7f63':'#aa9878';
  art.grade(site[kind],.099,surface);
  courtBorder(art,f,w,d);
  const net=[f.at(0,-d*.98),f.at(0,d*.98)] as const;
  const poles=net.map(([x,z])=>[x,art.floor(x,z)+.36,z] as Point3);
  net.forEach(([x,z])=>art.cylinder(x,z,.018,.27,art.floor(x,z)+.10,steel,6));
  art.beam(poles[0],poles[1],.012,'#d6d1b8');
  art.beam([poles[0][0],poles[0][1]-.086,poles[0][2]],[poles[1][0],poles[1][1]-.086,poles[1][2]],.014,'#7f897c');
  for(const side of [-1,1]){
    const [x,z]=f.at(f.w*.34*side,-d*.94);
    if(pointInPolygon(x,z,site[kind]))poleLight(art,x,z,.52);
  }
  yield;
}

export function *buildIiitFootball(art:SiteArt) {
  art.grade(site.football,.094,'#9e8969');
  const f=frame(site.football),w=f.w*.46,d=f.d*.44;
  courtBorder(art,f,w,d);
  const circle=oval(f.x,f.z,f.w*.095,f.w*.095,30,f.angle);
  art.path([...circle,circle[0]],.020,.137,white);
  for(const side of [-1,1]){
    const bounds:Ring=[f.at(w*side,-d*.45),f.at(w*side*.72,-d*.45),f.at(w*side*.72,d*.45),f.at(w*side,d*.45)];
    art.path(bounds,.021,.137,white);
    const at=[f.at(w*side,-d*.13),f.at(w*side,d*.13)] as const;
    const tops=at.map(([x,z])=>[x,art.floor(x,z)+.318,z] as Point3);
    at.forEach(([x,z])=>art.cylinder(x,z,.018,.207,art.floor(x,z)+.113,white,6));
    art.beam(tops[0],tops[1],.026,white);
    const [x,z]=f.at(w*.88*side,d*.96*-side);
    poleLight(art,x,z,.72);
    yield;
  }
}

function *gym(art:SiteArt) {
  const f=frame(site.gym);
  art.grade(site.gym,.11,'#a49f86');
  for(let i=0;i<4;i++){
    const [x,z]=f.at((i-1.5)*f.w*.195,0),y=art.floor(x,z)+.11;
    const hue=i%2?'#657f84':'#6c8060';
    art.box(x,z,.27,.22,.033,y,concrete,f.angle);
    for(const side of [-1,1]){
      const [a,b]=f.at((i-1.5)*f.w*.195+side*.092,0);
      art.cylinder(a,b,.021,.204,art.floor(a,b)+.13,hue,7);
    }
    const a=f.at((i-1.5)*f.w*.195-.092,0),b=f.at((i-1.5)*f.w*.195+.092,0);
    art.beam([a[0],y+.222,a[1]],[b[0],y+.222,b[1]],.018,'#c7b66e');
  }
  yield;
}

function *canteen(art:SiteArt,ring:Ring,front:MapPoint,label:string,awning:string){
  const f=frame(ring),[x,z]=middle(ring);
  const y=art.floor(x,z)+.06,low=Math.min(...ring.map(p=>art.floor(...p)))-.05;
  art.prism(ring,low,y-low+.30,'#c9b695','#92958a');
  const faces=walls(art,ring).sort((a,b)=>{
    const p=a.point(.5,y,0),q=b.point(.5,y,0);
    return Math.hypot(p[0]-front[0],p[2]-front[1])-Math.hypot(q[0]-front[0],q[2]-front[1]);
  });
  const edge=faces.find(face=>face.length>.27)??faces[0];
  edge.ledge(.09,.91,y+.085,y+.235,.036,'#6d6b55');
  edge.ledge(.08,.92,y+.100,y+.124,.10,'#b59d7a');
  edge.ledge(.015,.985,y+.270,y+.320,.12,awning);
  if(edge.length>.55)lettering(edge,label,y+.272,'#ede2c9',.007,.50,.13);
  const [u,,v]=edge.point(.5,y,.15);
  art.glow(u,v,y+.24,1.35,2.25);
  const [r,,s]=edge.point(.5,y,.38);
  const floor=art.floor(r,s);
  art.cylinder(r,s,.102,.028,floor+.106,'#aa8b6d',10);
  art.cylinder(r,s,.023,.105,floor,steel,7);
  for(const side of [-1,1]){
    const [a,,b]=edge.point(.5+side*.23,y,.48);
    art.box(a,b,.066,.069,.067,art.floor(a,b),'#807a67',f.angle);
  }
  yield;
}

function *researchStreet(art:SiteArt) {
  const path=site.research;
  art.path(path,.421,.121,'#aaa79d');
  art.path(path,.355,.129,'#c0b9a8');
  const sample=along(path);
  for(let i=1;i<49;i++){
    const [x,z]=sample(i/49),[a,b]=sample((i+.03)/49);
    const length=Math.hypot(a-x,b-z);
    if(length<1e-5)continue;
    const nx=(b-z)/length,nz=(x-a)/length;
    art.path([[x+nx*.162,z+nz*.162],[x-nx*.162,z-nz*.162]],.015,.137,'#a9a398');
    if(i%6===1){
      const p=x+nx*.30,q=z+nz*.30,y=art.floor(p,q);
      art.cylinder(p,q,.075,.056,y+.02,'#ac785d',9,.052);
      art.rock(p,q,.089,.108,y+.064,'#789168',i);
    }
    if(i%13===4)poleLight(art,x+nx*.43,z+nz*.43,.55);
    if(i%12===0)yield;
  }
  const [a,b]=site.researchBridge;
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx);
  const deck=Math.max(art.floor(...a),art.floor(...b))+.51,cx=(a[0]+b[0])*.5,cz=(a[1]+b[1])*.5;
  art.box(cx,cz,length,.225,.063,deck,concrete,angle);
  art.box(cx,cz,length,.244,.036,deck+.241,'#bfc1b7',angle);
  for(const side of [-1,1]){
    const point=(t:number,h:number):Point3=>[a[0]+dx*t-dz/length*.108*side,deck+h,a[1]+dz*t+dx/length*.108*side];
    art.beam(point(0,.077),point(1,.077),.025,'#d7d9cd');
    art.beam(point(0,.238),point(1,.238),.024,'#d7d9cd');
    for(let j=0;j<5;j++)art.beam(point(j/5,j%2?.228:.077),point((j+1)/5,j%2?.077:.228),.018,'#d7d9cd');
  }
  art.box(cx,cz,.062,.056,.013,deck+.221,'#f0dfb0',angle,'lamp');
  yield;
}

export function *buildIiitFelicity(art:SiteArt) {
  art.grade(site.felicity,.109,'#a78965');
  art.path([...site.felicity,site.felicity[0]],.099,.121,'#9a876b');
  yield;
}

export function *buildIiitSharedSpaces(art:SiteArt) {
  yield* basketball(art);
  yield* gym(art);
  for(const court of ['volleyball','tennis','badminton'] as const)yield* sportsSpace(art,court);
  for(const [ring,front,name,tint] of [
    [site.juice,[-1245.9,-477.8],'JUICE','#a86c50'],
    [site.vindhya,[-1230.4,-458.1],'VINDHYA','#7b987d'],
    [site.chaat,[-1231.5,-458.2],'CHAAT','#9b8060'],
    [site.eventCanteen,[-1252,-456.7],'BSB','#957056'],
  ] as const)yield* canteen(art,ring,[...front],name,tint);
  for(const [i,p] of site.seating.entries()){
    bench(art,p,i<6?-.72:.78);
    if(i%6===5)yield;
  }
  yield* researchStreet(art);
}
