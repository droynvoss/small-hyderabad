import { yard, type Yard } from './heritage-district-kit';
import { poleLight, walls, word } from './hitec-facade';
import { mgbsCanopyHeight, mgbsChaderghatWalk, mgbsEntrances, mgbsSkywalks, mgbsTerminalWalk, mgbsWestApproach } from './mgbs-layout';
import { METRO_TRAIN_HEIGHT } from './motion';
import type { MetroPlatform } from './metro-station-data';
import { metroTrackLift } from './metro-track-height';
import { coveredWalk, liftTower, stairFlight } from './station-access-structures';
import type { SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const cream='#c6c3b7', fascia='#abaea6', metal='#778688', roof='#b8b6a8';
const stone='#918474', glaze='#739097', lamp='#f3dbaf';

function platformSign(art:SiteArt,s:Yard,u:number,v:number,y:number,text:string,color:string){
  const width=Math.max(.44,Math.min(1.18,text.length*.063));
  const f=walls(art,s.rectangle(u,v,width,.062));
  s.box(u,v,width,.062,.139,y,color);
  for(const face of [f[0],f[2]])word(face,text,.5,y+.070,.020,'#f5eddb',false,.012,'lamp');
}

function* platforms(art:SiteArt,platform:MetroPlatform){
  const s=yard(art,...platform.p,-platform.heading),green=platform.line==='metro-green';
  const center=green?0:-.36,half=7.04,edge=green?1.58:1.62;
  const start=center-half,end=center+half,room=green?.99:.71;
  const lift=metroTrackLift(platform.line,...platform.p);
  const y=(v:number)=>s.grade(0,v)+METRO_TRAIN_HEIGHT+lift;
  const slate=green?'#557b65':'#9d5b53';
  const canopy=(u:number,v:number)=>y(v)+room+.090*(1-Math.abs(u)/(edge+.16));

  for(let i=0;i<12;i++){
    const pitch=(end-start)/12,a=start+i*pitch,b=a+pitch,v=(a+b)/2;
    const level=y(v);
    s.box(0,v,1.47,pitch,.108,level-.157,fascia);
    const service=level-.37;
    s.box(0,v,edge*1.99,pitch,.085,service,cream);
    for(const side of [-1,1]){
      s.box(side*(edge+.48)*.5,v,edge-.48,pitch,.108,level-.004,cream);
      s.box(side*.502,v,.044,pitch,.011,level+.105,'#e5ce85');
      s.box(side*edge,v,.076,pitch,.084,level+.08,fascia);
      s.box(side*(edge-.024),v,.057,pitch,.246,service+.063,i%3?'#c0bdb0':glaze,i%3?'solid':'glass');
      if(i%3!==2)s.box(side*(edge-.035),v,.056,pitch*.72,.039,service+.267,cream);
      const outer=side*(edge+.16);
      const panel=(x:number,pos:number,offset=0)=>s.point(x,pos,canopy(x,pos)+offset);
      art.surface([panel(0,a),panel(outer,a),panel(outer,b),panel(0,b)],i%4===1?'#c6c2b5':roof,'metal');
      art.beam(panel(outer,a,-.039),panel(outer,b,-.039),.079,fascia);
      const x=.17*side,far=(edge-.205)*side;
      if(i%4!==3){
        art.surface([panel(x,a+.074,.018),panel(far,a+.074,.018),panel(far,b-.073,.018),panel(x,b-.073,.018)],
          i%3?'#536a77':'#607680','metal');
        for(let j=1;j<=5;j++){
          const u=x+(far-x)*j/6;
          art.beam(panel(u,a+.077,.024),panel(u,b-.072,.024),.011,'#a4aead');
        }
        art.beam(panel(x,v,.025),panel(far,v,.025),.013,'#8c9c9e');
      }
      s.box(side*(edge-.028),v,.045,pitch*.93,.025,level+.347,metal);
      if(i%2===0){
        const base=s.point(side*edge,v,level+.124);
        art.beam(base,s.point(side*edge,v,level+room-.26),.062,cream);
        for(const t of [-.26,.26]){
          art.beam(s.point(side*edge,v,level+room-.30),panel(side*(edge-.59),v+t,-.025),.043,cream);
          art.beam(panel(side*(edge-.59),v+t,-.025),panel(outer,v,-.031),.033,metal);
        }
        s.box(side*(edge-.45),v,.10,.47,.024,level+room-.12,lamp,'lamp');
      }
      if(i===3||i===8){
        s.box(side*1.26,v,.16,.42,.067,level+.139,'#677577');
        s.box(side*1.32,v,.049,.42,.12,level+.19,metal);
        const dest=green?(side===1?'3  JBS PARADE':'4  MGBS'):(side===1?'1  LB NAGAR':'2  MIYAPUR');
        platformSign(art,s,side*1.09,v-.34,level+.426,dest,slate);
        art.glow(...s.at(side*1.13,v),level+.47,2.6,4.4);
      }
    }
    yield;
  }

  for(const side of [-1,1]){
    const f=walls(art,s.rectangle(0,center,2*edge+.095,3.58))[side===1?1:3];
    const at=y(center)+(green?.60:.44);
    f.panel(.009,.991,at-.112,at+.104,'#60717a','metal',.008);
    f.panel(.009,.991,at-.117,at-.088,slate,'solid',.015);
    word(f,'MG BUS STATION',.5,at+.018,.032,'#ece8d8',false,.024,'lamp');
  }

  if(green){
    const rail=s.grade(0,0)+METRO_TRAIN_HEIGHT+lift;
    const tail:MapPoint[]=[s.at(0,0),s.at(0,7.14),[225.39,290.68],[225.86,292.55],[226.05,294.37],[225.92,296.09]];
    for(let i=1;i<tail.length;i++){
      const [x,z]=tail[i-1],[a,b]=tail[i],len=Math.hypot(a-x,b-z),end=art.floor(a,b)+METRO_TRAIN_HEIGHT+metroTrackLift(platform.line,a,b);
      const segment=yard(art,x,z,-Math.atan2(a-x,b-z)),begin=i===1?rail:art.floor(x,z)+METRO_TRAIN_HEIGHT+metroTrackLift(platform.line,x,z);
      const deck=(width:number,offset:number,tint:string)=>art.surface([
        segment.point(-width,0,begin+offset),segment.point(width,0,begin+offset),
        segment.point(width,len,end+offset),segment.point(-width,len,end+offset),
      ],tint,'metal');
      deck(.72,-.075,fascia);
      deck(.525,-.045,'#677375');
      for(const u of [-.56,-.38,.38,.56])art.beam(segment.point(u,0,begin-.020),segment.point(u,len,end-.020),.023,metal);
      if(i===1)for(const v of [1.2,5.2]){
        const base=segment.grade(0,v);
        segment.box(0,v,.40,.38,begin-.08-base,base,fascia);
      }
      if(i>1){
        const base=segment.grade(0,len*.80);
        segment.box(0,len*.80,.36,.35,end-.09-base,base,fascia);
      }
    }
  }
}

function* concourses(art:SiteArt,red:MetroPlatform,green:MetroPlatform){
  const main=yard(art,...green.p,-green.heading),low=main.grade(0,0)+.91;
  const redY=art.floor(...red.p)+METRO_TRAIN_HEIGHT;
  const high=main.grade(0,0)+METRO_TRAIN_HEIGHT+metroTrackLift(green.line,...green.p)-.37;
  for(const [u,v,w,d,y] of [[.02,-1.15,3.06,12.9,low],[2.59,-1.88,2.72,10.3,low],[.31,-.43,2.71,11.85,high]]){
    main.box(u,v,w,d,.120,y-.12,stone);
    for(const side of [-1,1])for(let bay=0;bay<12;bay++){
      const z=v+d*((bay+.5)/12-.5),x=u+side*w*.5;
      const colour=bay%4===1?glaze:cream;
      main.box(x,z,.053,d/12-.039,.244,y+.052,colour,bay%4===1?'glass':'solid');
      main.box(x,z,.067,d/12-.014,.038,y+.283,fascia);
      if(bay%3===0)main.box(x-side*.35,z,.074,.47,.026,y+.315,lamp,'lamp');
    }
    yield;
  }
  for(const v of [-5.14,-2.60,.14,3.37,4.67])for(const u of [-1.35,.51,2.96]){
    const ground=main.grade(u,v);
    if(low-ground>.18)main.box(u,v,.31,.32,low-ground-.084,ground,cream);
  }

  const redFrame=yard(art,...red.p,-red.heading);
  const arms=[{s:main,y:high,platform:main.grade(0,0)+METRO_TRAIN_HEIGHT+.84,label:'GREEN LINE'},
    {s:redFrame,y:low,platform:redY+.106,label:'RED LINE'}];
  for(const {s,y,platform,label} of arms){
    for(const u of [-1.29,1.29]){
      const y0=Math.min(y,platform-.21),height=platform-y0;
      s.box(u,-.38,.33,.44,height+.38,y0,cream);
      s.box(u,-.614,.25,.035,.244,platform+.022,glaze,'glass');
      s.box(u,-.637,.25,.022,.044,platform+.281,lamp,'lamp');
      for(let i=0;i<15;i++){
        const at=.97-1.12*i/15,level=y0+height*(i+1)/15;
        s.box(u,at,.31,.092,.046,level-.045,fascia);
        s.box(u,at+.031,.298,.014,.009,level,tactile);
      }
      platformSign(art,s,u,1.32,platform+.255,label,'#526973');
    }
    yield;
  }
}

const tactile='#d6bb79';
const connector=(point:[number,number,number]):MapPoint=>[point[0],point[2]];

export function* drawMgbsInterchange(art:SiteArt,red:MetroPlatform,green:MetroPlatform){
  yield* concourses(art,red,green);
  yield* platforms(art,red);
  yield* platforms(art,green);

  const skywalks=mgbsSkywalks(art.floor);
  for(const [i,run] of [skywalks.western,skywalks.eastern,skywalks.terminal].entries()){
    coveredWalk(art,{kind:'walkway',points:[],worldPath:()=>run},i===1?.79:.92,
      i===0?[1,3]:i===1?[1,2,5,7]:[1,2,3],mgbsCanopyHeight);
    yield;
  }
  for(const [i,run] of [skywalks.western,skywalks.eastern].entries()){
    const end=run.at(-1)!,{stairs,lift}=mgbsEntrances[i],join=connector(end);
    const headHeight=end[1];
    liftTower(art,lift,headHeight,i===1?.47:-.25);
    const s=yard(art,...join,-Math.atan2(lift[0]-join[0],lift[1]-join[1]));
    const length=Math.hypot(lift[0]-join[0],lift[1]-join[1]);
    s.box(0,length*.5,.53,length+.14,.09,headHeight-.09,cream);
    s.box(0,length*.5,.59,length+.12,.042,headHeight+.352,roof,'metal');
    for(const side of [-1,1])s.box(side*.258,length*.5,.035,length+.11,.21,headHeight+.098,glaze,'glass');
    const foot=art.floor(...stairs);
    const head=connector(run[run.length-2]);
    const fraction=i===0?.72:.47;
    const headPoint:MapPoint=[join[0]+(head[0]-join[0])*fraction,join[1]+(head[1]-join[1])*fraction];
    const entry=yard(art,...stairs,-Math.atan2(headPoint[0]-stairs[0],headPoint[1]-stairs[1]));
    stairFlight(art,stairs,headPoint,headHeight,i===0?'A':'B',.76,i===0?2:1);
    entry.box(0,.21,.69,.82,.041,foot+.112,stone);
    for(const x of [-.30,.30])entry.box(x,-.23,.052,.074,.38,foot+.132,metal);
    art.glow(...stairs,foot+.63,3.15,5.8);
    yield;
  }
  const end=skywalks.terminal.at(-1)!;
  const p=connector(end);
  const gallery=yard(art,...p,.68);
  platformSign(art,gallery,0,0, end[1]+.245,'BUS TERMINAL','#527366');
  for(const path of [mgbsTerminalWalk,mgbsChaderghatWalk,mgbsWestApproach]){
    art.path(path,.45,.130,fascia);
    art.path(path,.37,.151,'#bbb4a6');
    for(let i=1;i<path.length;i+=2)poleLight(art,...path[i],.71);
    yield;
  }
  for(const [x,z,a,b] of [[231.69,288.76,235.25,291.77],[237.22,294.37,240.52,296.61],
      [213.81,282.67,215.42,283.60],[211.32,289.06,212.82,288.22]]){
    const points:[[number,number],[number,number]]=[[x,z],[a,b]];
    art.path(points,.29,.056,'#a09985');
    for(let i=0;i<4;i++){
      const t=i/3,u=x+(a-x)*t,v=z+(b-z)*t,y=art.floor(u,v);
      art.box(u,v,.23,.17,.12,y+.026,stone,Math.atan2(b-z,a-x));
    }
  }
}
