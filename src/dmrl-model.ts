import footprints from './dmrl-footprints.json';
import { yard } from './heritage-district-kit';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { publicBlock } from './saidabad-art';
import { along, greens } from './southeast-art';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import { block, curtain, lettering, nightEntry, roof } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';

const cream='#dad4c0';
const brick='#985e50';
const navy='#29488d';
const glazing=['#4f6266','#647477','#56676d'];
const finishes={
  brick:{wall:'#b28671',top:'#a7a295',frame:'#c5b7a1'},
  cream:{wall:'#cec7b2',top:'#b7b3a3',frame:'#dbd3ba'},
  metal:{wall:'#aeafa1',top:'#898f8d',frame:'#b9beb3'},
  stone:{wall:'#b9ad95',top:'#c1b8a6',frame:'#d6c9ac'},
};
type AnnexFinish=keyof typeof finishes;

function* mainBuilding(art:SiteArt,p:Ring,h:number){
  const b=block(art,{p,h},'#c9c9c4','#aca99a',[-.24,-1]);
  yield* curtain(b,3,{band:'punched',pitch:.31,colors:glazing,frame:'#a88679'},.21,.19);
  roof(art,b,'#c6bda2',false);

  for(const f of b.faces){
    f.ledge(.01,.99,b.top-.105,b.top-.016,.094,'#c8b898');
    f.ledge(.01,.99,b.grade+.041,b.grade+.16,.043,brick);
    const count=Math.max(2,Math.round(f.length/.40));
    for(let i=1;i<count;i++){
      const t=i/count;
      f.ledge(t-.026/f.length,t+.026/f.length,b.grade+.2,b.top-.12,.044,'#d7d3c7');
    }
  }

  const {front:f,grade,top}=b;
  const left=.408,right=.574;
  const sill=grade+.43,head=top-.12;
  f.ledge(left-.015,right+.015,sill-.03,head+.021,.072,'#d4ceba');
  f.panel(left,right,sill,head,'#637982','glass',.082);
  const columns=12,levels=7;
  for(let row=0;row<levels;row++){
    const low=sill+(head-sill)*row/levels,high=low+(head-sill)/levels;
    f.panel(left,right,low,low+.012,'#a5afab','solid',.093);
    for(let col=0;col<columns;col++){
      const a=left+(right-left)*col/columns;
      const end=a+(right-left)/columns;
      f.panel(a,a+.015/f.length,low,high,'#a6ada9','solid',.092);
      if((row*5+col*7)%13<2)f.panel(a+.022/f.length,end-.012/f.length,low+.022,high-.016,'#dcb483','window-light',.086);
    }
  }

  const entry=(left+right)/2;
  const y=nightEntry(art,f,brick,.36,.14,'#5d6b68',entry);
  lettering(f,'MAIN BUILDING',y+.42,'#e5d8b9',.018,entry,.37);
  for(const t of [left,right]){
    const [x,,z]=f.point(t,0,.12);
    art.glow(x,z,y+.30,1.5,1.5);
  }
  const [x,,z]=f.point(entry,0,.075);
  art.box(x,z,1.93,.15,.114,top-.045,'#c5b69b',b.axis.angle);
}

function frontage(art:SiteArt){
  const a=yard(art,504.15,726.13,-.314);
  const base=Math.max(a.grade(-1.22,0),a.grade(1.22,0));
  const soffit=base+.68;
  const posts=[-1.28,-.44,.44,1.28];
  a.box(0,0,2.74,.58,.078,soffit,cream);

  for(const u of posts){
    const ground=a.grade(u,.10);
    a.box(u,.10,.13,.25,soffit-ground,ground,brick);
    a.box(u,.10,.18,.27,.049,ground,'#bca994');
    a.box(u,.10,.25,.27,.086,soffit-.098,brick);
    art.lamp(...a.at(u,-.05),soffit-.113);
  }
  for(const side of [-1,1]){
    for(let i=0;i<posts.length-1;i++){
      const left=posts[i],right=posts[i+1],middle=(left+right)/2;
      const profile=[
        a.point(left,side*.28,soffit-.078),
        a.point(left+.16,side*.28,soffit-.009),
        a.point(middle,side*.28,soffit+.007),
        a.point(right-.16,side*.28,soffit-.009),
        a.point(right,side*.28,soffit-.078),
        a.point(right,side*.28,soffit+.097),
        a.point(left,side*.28,soffit+.097),
      ];
      art.surface(profile,brick);
    }
  }
  a.box(.22,-.12,1.88,.077,.23,soffit+.105,'#ece7d5');
  const plaque=edgeFacing(walls(art,a.rectangle(.22,-.12,1.88,.077)),-.31,-.95);
  word(plaque,'DMRL',.5,soffit+.219,.040,navy);
  art.glow(...a.at(.22,-.23),soffit+.29,1.2,1.75);

  const beds:Ring[]=[
    [[501.24,727.84],[502.65,727.38]],
    [[505.66,726.49],[507.95,725.75],[509.43,725.26]],
  ];
  for(const bed of beds){
    art.path(bed,.34,.10,'#b1aa96');
    art.path(bed,.22,.115,'#bdb4a0');
  }
  for(const [x,z] of [[501.52,728.04],[506.6,726.38],[509.0,725.64]] as Ring)poleLight(art,x,z,.44);
}

function flag(art:SiteArt,x:number,z:number){
  const a=yard(art,x,z,-.24),ground=art.floor(x,z);
  art.grade(oval(x,z,.79,.68,32),.085,'#ac9c87');
  art.grade(oval(x,z,.63,.53,32),.102,'#b7836b');
  art.grade(oval(x,z,.48,.41,32),.118,'#b9ab97');
  art.cylinder(x,z,.089,.093,ground+.12,'#cecab5',10);
  art.cylinder(x,z,.017,1.92,ground+.20,'#aaaead',8,.011);
  const height=ground+2.08;
  const edge=(offset:number,drop:number)=>a.point(-offset,Math.sin(offset*9)*.031,height-drop-offset*.068);
  for(const [row,tone] of ['#d88142','#f0ecdc','#387748'].entries()){
    const top=row*.106,bottom=top+.106;
    for(let i=0;i<6;i++){
      const left=i*.085,right=left+.085;
      art.surface([edge(left,top),edge(right,top),edge(right,bottom),edge(left,bottom)],tone);
    }
  }
  const wheel=Array.from({length:12},(_,i)=>{
    const t=i/12*Math.PI*2;
    return a.point(-.255+.037*Math.cos(t),.030,height-.183+.037*Math.sin(t));
  });
  art.surface(wheel,navy);
  art.lamp(x+.34,z-.39,ground+.235);
}

function* gardens(art:SiteArt){
  const westLawn:Ring=[[507.97,729.37],[511.42,728.2],[513.12,727.94],[512.23,730.01],[511.38,731.54],[509.5,732.89]];
  const eastLawn:Ring=[[513.38,727.88],[517.7,726.99],[517.26,731.38],[513.43,732.35],[513.57,731.36]];
  for(const lawn of [westLawn,eastLawn]){
    art.grade(lawn,.084,'#777f52');
    const ends=lawn.slice(0,3);
    art.path(ends,.098,.118,'#b3a38a');
  }
  art.path([[511.94,728.23],[512.1,729.62],[512.72,731.07],[513.35,732.74]],.32,.099,'#a5735f');
  flag(art,512.72,731.07);

  along([[508.41,729.47],[511.42,728.40]],.23,([x,z],_,i)=>{
    art.rock(x,z,.135,.14,art.floor(x,z)+.102,greens[i%greens.length],i);
  });
  along([[513.69,728.22],[517.26,727.46]],.23,([x,z],_,i)=>{
    art.rock(x,z,.135,.14,art.floor(x,z)+.102,greens[i%greens.length],i);
  });

  const groves:Ring[]=[
    [[499.38,733.71],[500.19,733.96],[496.88,732.99],[499.85,730.31],[502.01,731.82],[504.68,730.05],[500.53,732.03],[499.14,730.81],[496.91,730.24],[498.52,729.78],[497.93,736.35]],
    [[501.96,742.06],[503.92,736.02],[502.43,743.0],[503.7,736.85],[499.92,741.06],[502.65,739.4],[502.68,737.82],[498.57,735.64],[501.21,735.47],[498.3,740.02],[503.48,734.6],[503.99,739.48],[502.82,735.31]],
    [[506.84,739.24],[507.69,738.36],[503.29,744.59],[504.23,738.67],[507.32,740.0],[503.83,740.78],[506.92,738.22],[504.82,743.96],[503.82,743.94],[504.61,741.92],[505.95,739.3],[506.01,743.52]],
    [[517.77,742.92],[512.32,745.52],[516.09,740.17],[513.62,744.91],[519.69,734.66],[516.85,736.12],[513.27,740.07],[516.68,738.49],[520.21,741.69],[521.18,737.93],[516.91,739.33],[512.43,739.34],[521.86,738.68],[516.27,743.56]],
    [[522.22,729.1],[522.54,727.12],[524.06,728.66],[517.14,726.87],[520.47,727.82],[521.09,729.33],[525.07,728.68],[519.41,726.84],[523.4,727.35],[528.07,729.31],[519.62,728.4],[525.68,727.95],[521.73,727.19]],
    [[522.27,732.69],[524.24,735.48],[524.61,734.32],[526.49,739.16],[524.71,737.94],[523.67,734.0],[531.51,734.98],[529.29,733.34],[522.44,733.9],[529.24,735.01],[527.29,737.57],[526.31,736.75],[525.74,739.75],[530.53,736.26],[525.54,738.26]],
    [[522.23,744.91],[519.71,746.1],[521.35,748.01],[523.08,745.61],[526.31,746.11],[523.82,747.34],[519.81,748.34],[526.95,745.26],[520.16,746.71],[525.66,743.18],[527.94,744.56],[520.57,743.69],[523.19,744.5],[525.49,742.43]],
    [[499.56,744.49],[509.5,750.03],[505.83,748.98],[510.16,747.95],[502.0,748.96],[502.78,748.18],[509.74,746.43],[498.76,743.42],[505.28,749.92],[506.28,750.03]],
  ];
  for(const [group,grove] of groves.entries()){
    for(const [i,[x,z]] of grove.entries()){
      const tone=greens[(group+i*3)%greens.length];
      art.tree(x,z,.85+(i*19+group*7)%11*.072,tone,i%9===4);
    }
    yield;
  }
  const walk:Ring=[[514.99,745.55],[518.11,744.6],[521.79,742.84],[524.44,741.13]];
  art.path(walk,.19,.099,'#b7ab95');
  for(const [x,z] of [[508.24,729.62],[510.71,728.94],[515.59,727.95],[515.04,732.02],
    [514.99,745.55],[518.11,744.6],[521.79,742.84],[524.44,741.13]] as MapPoint[])poleLight(art,x,z,.4);
}

export function* dmrlCampus(art:SiteArt){
  for(const part of footprints){
    if(part.kind==='main')yield* mainBuilding(art,part.p as Ring,part.h);
    else{
      const finish=finishes[part.kind as AnnexFinish];
      yield* publicBlock(art,part,{...finish,glass:glazing,levels:part.h>.81?2:1});
    }
    yield;
  }
  frontage(art);
  yield* gardens(art);
}
