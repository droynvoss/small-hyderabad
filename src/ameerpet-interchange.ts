import { ameerpetArms, ameerpetPoint, ameerpetWalks } from './ameerpet-layout';
import { walls, word } from './hitec-facade';
import { yard, type Yard } from './heritage-district-kit';
import { METRO_TRAIN_HEIGHT } from './motion';
import type { MetroPlatform } from './metro-station-data';
import { metroTrackLift } from './metro-track-height';
import type { Point3, SiteArt } from './site-model-kit';

const concrete='#c1bcb0', fascia='#a9b3b1', steel='#6d7b7e', roof='#b9b2a0';
const glass='#72939c', charcoal='#505b5d', paving='#b4aea0', tactile='#dcc17c';
const lamp='#f3d9a4';
const transferFlights={
  red:{u:.91,start:1.77,end:3.69},
  blue:{u:.97,start:3.44,end:1.68},
};

function frameBetween(art:SiteArt,[x,z]:[number,number],[a,b]:[number,number]){
  return yard(art,x,z,-Math.atan2(a-x,b-z));
}

function railing(art:SiteArt,s:Yard,x:number,start:number,end:number,y:number,h=.23){
  for(const offset of [.055,h])art.beam(s.point(x,start,y+offset),s.point(x,end,y+offset),.029,steel);
  const bays=Math.ceil((end-start)/.49);
  for(let i=0;i<=bays;i++)s.box(x,start+(end-start)*i/bays,.037,.036,h,y,steel);
}

function slopedSurface(art:SiteArt,s:Yard,u:number,v:number,width:number,end:number,a:number,b:number,color:string){
  const edge=width*.5;
  art.surface([s.point(u-edge,v,a),s.point(u+edge,v,a),s.point(u+edge,end,b),s.point(u-edge,end,b)],color,'metal');
}

function sign(art:SiteArt,s:Yard,u:number,v:number,w:number,y:number,name:string,color='#405e74'){
  const box=s.rectangle(u,v,w,.069);
  s.box(u,v,w,.069,.153,y,color);
  const size=Math.min(.023,w/(name.length*5.8));
  for(const i of [0,2])word(walls(art,box)[i],name,.5,y+.076,size,'#f4ead7',false,.012,'lamp');
}

function flight(art:SiteArt,s:Yard,u:number,v:number,end:number,width:number,low:number,high:number,covered=false){
  const length=Math.abs(end-v),steps=Math.max(5,Math.ceil((high-low)/.026)),dir=Math.sign(end-v);
  const step=length/steps,edge=width*.5;
  const level=(t:number)=>low+t*(high-low);
  const point=(x:number,t:number,h:number)=>s.point(u+x,v+(end-v)*t,level(t)+h);
  if(covered)slopedSurface(art,s,u+width*.265,v,width*.42,end,low+.012,high+.012,charcoal);
  for(let i=0;i<steps;i++){
    const floor=level((i+1)/steps),at=v+dir*step*(i+.5),stepsWide=covered?width*.54:width;
    s.box(u-(width-stepsWide)*.5,at,stepsWide,step+.009,.057,floor-.057,concrete);
    s.box(u-(width-stepsWide)*.5,at+dir*.026,stepsWide*.94,.010,.009,floor,i%4===0?tactile:'#95958b');
  }
  for(const x of covered?[-edge,.026,edge]:[-edge,edge]){
    art.beam(point(x,0,-.04),point(x,1,-.04),.066,concrete);
    art.beam(point(x,0,.22),point(x,1,.22),.029,steel);
    for(const t of [0,.33,.67,1])
      art.beam(point(x,t,0),point(x,t,covered?.40:.22),.033,steel);
    if(covered)art.beam(point(x,0,.392),point(x,1,.392),.033,fascia);
  }
  if(!covered)return;
  for(const side of [-1,1]){
    art.surface([point(0,0,.436),point(.60*width*side,0,.393),
      point(.60*width*side,1,.393),point(0,1,.436)],roof,'metal');
  }
}

function streetArm(art:SiteArt,s:Yard,arm:typeof ameerpetArms[number],level:number){
  const {label,u,v,lu,lv,head,d,side,lift,stairs}=arm,width=.49;
  const low=art.floor(...stairs)+.148;
  flight(art,s,u,v,head,width,low,level,true);
  const top=lv+d*.20,inner=side>0?.68:-2.61,span=Math.abs(u-inner);
  const join=(u+inner)/2,landing=(head+top)/2,landingLength=Math.abs(top-head)+.52;
  s.box((u+lu)*.5,landing,width+.11+Math.abs(u-lu),landingLength,.092,level-.092,concrete);
  s.box(join,head,span+.13,.65,.112,level-.112,concrete);
  s.box(join,head,span+.17,.71,.039,level+.388,roof,'metal');
  for(const z of [head-.32,head+.32]){
    art.beam(s.point(u,z,level+.08),s.point(inner,z,level+.08),.049,fascia);
    art.beam(s.point(u,z,level+.38),s.point(inner,z,level+.38),.038,steel);
    const bays=Math.ceil(span/.43);
    for(let i=0;i<bays;i++){
      const x=u+(inner-u)*(i+.5)/bays;
      s.box(x,z,span/bays-.026,.026,.237,level+.113,glass,'glass');
      s.box(x+side*.15,z,.029,.036,.368,level+.02,steel);
    }
  }
  const ground=art.floor(...lift),height=level+.40-ground;
  s.box(lu,lv,.40,.43,height,ground,concrete);
  s.box(lu,lv,.46,.48,.054,level+.40,fascia,'metal');
  s.box(lu+side*.207,lv,.027,.31,height-.14,ground+.09,glass,'glass');
  for(const h of [ground+.32,level-.05,level+.27]){
    s.box(lu+side*.22,lv,.029,.326,.035,h,steel);
  }
  s.box(lu,lv-d*.226,.235,.040,.264,ground+.146,charcoal);
  s.box(lu,lv-d*.25,.018,.020,.237,ground+.151,fascia);
  s.box(lu,lv-d*.242,.25,.042,.037,ground+.41,lamp,'lamp');
  art.path([s.at(u,v-d*.29),s.at(u,v+d*.08)],width+.07,.146,paving);
  for(const dz of [.09,.16,.23])s.box(u,v-d*dz,width,.025,.009,low,tactile);
  sign(art,s,u,v,width+.08,low+.32,'ARM '+label);
  s.box(join,head,span*.66,.067,.023,level+.366,lamp,'lamp');
  art.glow(...stairs,low+.33,2.05,3.9);
}

function* platform(art:SiteArt,line:MetroPlatform){
  const s=yard(art,...line.p,-line.heading),isRed=line.line==='metro-red';
  const color=isRed?'#a95f56':'#537d9c',center=isRed?-1.17:0;
  const start=center-7.05,end=center+7.05;
  const railHeight=METRO_TRAIN_HEIGHT+metroTrackLift(line.line,...line.p);
  const level=(v:number)=>s.grade(0,v)+railHeight;
  const canopy=(v:number)=>level(v)+(isRed?.77:.65);
  const edge=isRed?1.37:1.24,transfer=isRed?transferFlights.red:transferFlights.blue;
  const wellStart=Math.min(transfer.start,transfer.end)+.045;
  const wellEnd=Math.max(transfer.start,transfer.end)-.072;
  const joins=[start,-wellEnd,-wellStart,wellStart,wellEnd,end];
  for(let i=1;i<joins.length;i++){
    const a=joins[i-1],b=joins[i],len=b-a,segments=Math.ceil(len/1.20);
    const treads=i===2||i===4;
    for(let j=0;j<segments;j++){
      const depth=len/segments,v=a+depth*(j+.5),y=level(v);
      s.box(0,v,1.54,depth,.109,y-.172,concrete);
      for(const side of [-1,1]){
        const [left,right]=treads&&side===1?[.465,transfer.u-.19]:[.465,edge];
        s.box(side*(right+left)*.5,v,right-left,depth,.106,y-.002,concrete);
        s.box(side*.482,v,.040,depth,.013,y+.103,tactile);
        s.box(side*edge,v,.072,depth,.071,y+.082,fascia);
        if(treads&&side===1){
          s.box(transfer.u-.201,v,.025,depth,.029,y+.285,steel);
          s.box(transfer.u-.201,v,.032,.034,.205,y+.102,fascia);
        }
      }
    }
  }
  yield;
  for(const side of [-1,1]){
    const outside=side*edge,lip=side*(edge+.14);
    const covered=isRed||side===1;
    for(let i=0;i<14;i++){
      const a=start+i*(end-start)/14,b=start+(i+1)*(end-start)/14,v=(a+b)*.5;
      const top=canopy(v),startTop=canopy(a),endTop=canopy(b);
      s.box(outside,v,.056,b-a,.088,level(v)+.124,fascia);
      if(covered){
        art.surface([s.point(0,a,startTop+.075),s.point(lip,a,startTop),
          s.point(lip,b,endTop),s.point(0,b,endTop+.075)],i%5===0?'#c7beaa':roof,'metal');
        art.beam(s.point(lip,a,startTop-.025),s.point(lip,b,endTop-.025),.061,fascia);
        const from=side*.22,to=side*(edge-.18);
        const panel=(u:number,z:number)=>s.point(u,z,canopy(z)+.094-.075*Math.abs(u/lip));
        art.surface([panel(from,a+.07),panel(to,a+.07),panel(to,b-.07),panel(from,b-.07)],'#586f7b','metal');
        for(let k=-1;k<=1;k++)art.beam(panel(from,v+k*.22),panel(to,v+k*.22),.012,'#889ba0');
        s.box(outside,v,.067,.045,Math.max(.21,top-level(v)-.18),level(v)+.145,steel);
        art.beam(s.point(outside,a,top-.10),s.point(0,a,top+.054),.028,steel);
        if(i%3===1){
          art.beam(s.point(outside,v,top-.22),s.point(outside-side*.52,v,top-.018),.048,fascia);
          s.box(outside-side*.28,v,.084,.48,.027,top-.103,lamp,'lamp');
        }
      }
      for(const y of [.213,.369])s.box(outside,v,.043,b-a,.025,level(v)+y,steel);
      if(i%3===0){
        s.box(outside-side*.15,v,.18,.42,.050,level(v)+.15,charcoal);
        s.box(outside-side*.21,v,.049,.42,.105,level(v)+.19,steel);
      }
      if(i%4===1)yield;
    }
    const top=canopy(center);
    const face=walls(art,s.rectangle(0,center,(edge+.08)*2,3.12))[side>0?1:3];
    face.panel(.035,.965,top-.31,top-.124,'#52636a','solid',.008);
    face.panel(.035,.965,top-.317,top-.282,color,'solid',.013);
    word(face,'AMEERPET',.5,top-.194,.030,'#f0ead7',false,.021,'lamp');
    for(const v of [center-3.85,center+3.85]){
      sign(art,s,side*.98,v,.66,level(v)+.326,
        isRed?(side===1?'1  LB NAGAR':'2  MIYAPUR'):(side===1?'3  RAIDURG':'4  NAGOLE'),color);
      art.glow(...s.at(side*.99,v),level(v)+.41,2.65,4.9);
    }
  }
}

function concourseDeck(art:SiteArt,s:Yard,u:number,width:number,start:number,end:number,depth:number,level:(v:number)=>number){
  const left=u-width*.5,right=u+width*.5;
  const a=level(start),b=level(end);
  slopedSurface(art,s,u,start,width,end,a,b,concrete);
  for(const x of [left,right])art.surface([
    s.point(x,start,a),s.point(x,end,b),s.point(x,end,b-depth),s.point(x,start,a-depth),
  ],fascia);
  art.surface([s.point(right,start,a-depth),s.point(left,start,a-depth),
    s.point(left,end,b-depth),s.point(right,end,b-depth)],concrete);
}

function* concourses(art:SiteArt,s:Yard,blue:MetroPlatform){
  const ticket=(v:number)=>Math.max(s.grade(-2.15,v),s.grade(-1.13,v),s.grade(.88,v))+.94;
  const redFloor=(v:number)=>s.grade(0,v)+METRO_TRAIN_HEIGHT+.85;
  const upper=(v:number)=>redFloor(v)-.36;
  const unionStart=-8.05,unionEnd=5.36;
  const bays=28,length=(unionEnd-unionStart)/bays;
  for(let i=0;i<bays;i++){
    const a=unionStart+i*length,b=a+length,v=(a+b)*.5;
    concourseDeck(art,s,-1.09,3.61,a,b,.115,ticket);
    concourseDeck(art,s,-.22,1.21,a,b,.095,upper);
    for(const side of [-1,1]){
      const x=-1.09+side*1.81;
      if(ameerpetArms.some(arm=>arm.side===side&&Math.abs(v-arm.head)<.51))continue;
      const y=ticket(v);
      s.box(x,v,.053,length-.023,.086,y,fascia);
      s.box(x,v,.051,length-.04,.192,y+.102,i%4===0?'#a8aaa0':glass,'glass');
      s.box(x,v,.053,length-.015,.034,y+.311,steel);
    }
    if(i%5===0)yield;
  }
  for(const v of [-7,-3.03,1.17,4.71]){
    const y=ticket(v);
    s.box(-1.10,v,3.59,.183,.108,y-.168,'#a0a49b');
    for(const u of [-2.08,.04]){
      const base=s.grade(u,v),h=y-.147-base;
      if(h>.25)s.box(u,v,.253,.23,h,base,concrete);
    }
    s.box(-1.10,v,2.51,.064,.026,y+.375,lamp,'lamp');
  }
  for(const v of [-5.52,3.34]){
    const y=ticket(v);
    for(let i=0;i<5;i++){
      const u=-1.50+i*.18;
      s.box(u,v,.103,.234,.105,y+.012,'#879797','metal');
      s.box(u,v,.058,.065,.013,y+.118,i%4?'#83ac8e':'#b98271','lamp');
    }
  }
  const blueFrame=yard(art,...blue.p,-blue.heading);
  for(const d of [-1,1]){
    const {u,start,end}=transferFlights.blue;
    const v=d*end,from=d*start,level=blueFrame.grade(0,v)+METRO_TRAIN_HEIGHT+.104;
    const access=blueFrame.at(u,from),local=s.at(0,0);
    const foot=ticket((access[0]-local[0])*Math.sin(s.angle)+(access[1]-local[1])*Math.cos(s.angle));
    blueFrame.box(u-.065,from+d*.16,.56,.35,.081,foot-.081,concrete);
    flight(art,blueFrame,u,from,v,.37,foot,level);
    railing(art,blueFrame,1.26,v-.43,v+.43,level);
    const red=transferFlights.red,turn=d*red.start,top=d*red.end;
    const landing=upper(turn);
    flight(art,s,red.u,turn,top,.37,landing,redFloor(top)+.104);
    flight(art,s,.61,turn-d*1.87,turn,.33,ticket(turn-d*1.87),landing);
    s.box(.72,turn,.68,.40,.079,landing-.079,concrete);
    sign(art,s,.68,top,.63,redFloor(top)+.29,'TRANSFER','#586b73');
  }
  return ticket;
}

function* streets(art:SiteArt,s:Yard){
  for(const paths of Object.values(ameerpetWalks))for(const {points,width} of paths){
    art.path(points,width+.045,.123,'#9a998d');
    art.path(points,width,.148,paving);
    art.path(points,width*.20,.153,'#bbb0a0');
    yield;
  }
  for(const [u,v] of [[2.44,3.79],[2.36,5.09],[-2.51,-10.72],[-2.59,2.14],[4.50,-15.99]]){
    const base=s.grade(u,v)+.145;
    s.box(u,v,.053,.054,.60,base,steel);
    s.box(u,v,.16,.085,.043,base+.57,fascia,'metal');
    s.box(u,v,.13,.062,.022,base+.563,lamp,'lamp');
    art.glow(...s.at(u,v),base+.55,2.75,5.9);
  }
  const stop=s.grade(2.42,4.21)+.15;
  s.box(2.42,4.21,.041,.046,.48,stop,steel);
  sign(art,s,2.42,4.21,.35,stop+.422,'BUS','#4d7790');
  for(const v of [3.24,3.52,4.74,5.01]){
    const base=s.grade(2.45,v)+.135;
    s.box(2.45,v,.044,.043,.205,base,charcoal);
    s.box(2.45,v,.047,.045,.032,base+.16,tactile);
  }
  // Rails along the Sarathi Studios approach stop where the side street opens.
  const approach=ameerpetWalks.sarathi[1].points;
  for(let i=1;i<approach.length;i++){
    const a=approach[i-1],b=approach[i],path=frameBetween(art,a,b);
    const distance=Math.hypot(b[0]-a[0],b[1]-a[1]),side=-.275;
    const p=(z:number,h:number):Point3=>path.point(side,z,path.grade(side,z)+.123+h);
    for(const h of [.09,.236])art.beam(p(0,h),p(distance,h),.026,fascia);
    const posts=Math.ceil(distance/.34);
    for(let j=0;j<posts;j++){
      const z=distance*j/posts;
      art.beam(p(z,0),p(z,.24),.032,steel);
    }
  }
  const bay=yard(art,...ameerpetPoint(-3.58,-10.24),s.turn);
  const base=bay.grade(0,0);
  art.grade(bay.rectangle(0,0,1.66,2.26),.080,'#98988d');
  for(const x of [-.69,.68]){
    bay.box(x,0,.033,1.78,.011,base+.094,'#b5aa85');
    for(let i=0;i<8;i++){
      const z=(i-3.5)*.216;
      bay.box(x*.7,z,.35,.018,.012,bay.grade(x*.7,z)+.094,'#bdb293');
      if(i%4===1)continue;
      const y=bay.grade(x*.7,z)+.1;
      bay.box(x*.7,z,.24,.085,.084,y,i%3===0?'#7c6358':'#5b6667');
      for(const wheel of [-.092,.089])bay.box(x*.7+wheel,z,.056,.048,.062,y-.011,charcoal);
    }
  }
}

export function* drawAmeerpetInterchange(art:SiteArt,red:MetroPlatform,blue:MetroPlatform){
  const s=yard(art,...red.p,-red.heading);
  const ticket=yield* concourses(art,s,blue);
  yield* platform(art,blue);
  yield* platform(art,red);
  for(const arm of ameerpetArms){
    streetArm(art,s,arm,ticket(arm.head));
    yield;
  }
  yield* streets(art,s);
}
