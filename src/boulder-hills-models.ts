import { doorOn } from './heritage-district-kit';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { exterior, frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { LakesideAndCityKey } from './lakeside-and-city-sites';
import survey from './lakeside-and-city-survey.json';

const sandstone='#c7b99f', limestone='#ded4bd', wood='#805c47', bronze='#6f7669';
const tiles=['#ab755e','#a16954','#ad7d66','#a46f58','#b17a60'];

type Building = {id:string;p:Ring;holes?:Ring[]};
type BuildingKey = Exclude<LakesideAndCityKey,'golf'>;
export const lakesideSurvey=survey as unknown as Record<BuildingKey,Building[]> & {golf:{areas:{p:Ring;k:string}[]}};

function shell(art:SiteArt,record:Building,height:number,paint:string,roof:string) {
  const outline=exterior(record.p),f=frame(outline);
  const level=art.floor(...middle(outline)),base=Math.min(level,...outline.map(p=>art.floor(...p)))-.065;
  const top=level+height;
  art.prism(outline,base,top-base,paint,roof,record.holes);
  return {outline,f,level,top,faces:walls(art,outline)};
}

function hippedRoof(art:SiteArt,outline:Ring,y:number,rise:number,tint:number) {
  const f=frame(outline), center=middle(outline);
  const cos=Math.cos(f.angle),sin=Math.sin(f.angle);
  const hips:Ring=outline.map(([x,z])=>{
    const dx=x-center[0],dz=z-center[1];
    const u=(dx*cos-dz*sin)*.42,v=(dx*sin+dz*cos)*.23;
    return [center[0]+u*cos+v*sin,center[1]-u*sin+v*cos];
  });
  art.prism(hips,y+rise-.028,.028,tiles[tint%tiles.length]);
  for(let i=0;i<outline.length;i++){
    const j=(i+1)%outline.length;
    const a:Point3=[outline[i][0],y,outline[i][1]],b:Point3=[outline[j][0],y,outline[j][1]];
    const c:Point3=[hips[j][0],y+rise,hips[j][1]],d:Point3=[hips[i][0],y+rise,hips[i][1]];
    art.surface([a,b,c,d],tiles[(tint+i%3)%tiles.length]);
    const length=Math.hypot(b[0]-a[0],b[2]-a[2]);
    for(let line=1;line<4&&length>f.d*.45;line++){
      const t=line*.21;
      const row=(low:Point3,high:Point3):Point3=>[
        low[0]+(high[0]-low[0])*t,low[1]+rise*t+.003,low[2]+(high[2]-low[2])*t,
      ];
      art.beam(row(a,d),row(b,c),.011,'#8b5c49');
    }
  }
  roofEdge(art,outline,y,'#805843',.029);
}

function lettered(face:Wall,label:string,height:number,paint:string) {
  word(face,label,.5,height,Math.min(.080,face.length*.65/(label.length*4)),paint,false,.048);
}

export function* boulderClub(art:SiteArt) {
  for(const [index,record] of lakesideSurvey.boulderClub.entries()){
    const big=index<2;
    const {outline,f,level,top,faces}=shell(art,record,[.57,.59,.29,.24,.30][index],'#a39481','#8f7764');
    hippedRoof(art,outline,top,big?.19:.09,index);
    for(const face of faces){
      if(face.length<.30)continue;
      // Quiet sandstone courses and recessed timber glazing under the red-tile eaves.
      for(let layer=0;layer<(big?3:2);layer++){
        const h=level+.074+layer*.10;
        face.panel(.02,.98,h,h+.010,'#baad94','solid',.014);
      }
      if(!big||face.length<.65)continue;
      const count=Math.max(2,Math.round(face.length/.38));
      for(let bay=0;bay<count;bay++){
        const t=(bay+.5)/count,half=.112/face.length;
        face.panel(t-half,t+half,level+.14,top-.09,'#566d69','glass',.034);
        face.panel(t-.013/face.length,t+.013/face.length,level+.14,top-.075,wood,'solid',.048);
        if(bay%3!==1)face.panel(t-half*.82,t+half*.82,level+.18,top-.125,'#d1a069','lamp',.044);
      }
    }
    if(big){
      const entrance=edgeFacing(faces,.46,.89);
      const [x,,z]=entrance.point(.5,level,.32);
      const a=Math.atan2(entrance.nx,entrance.nz),length=Math.min(1.12,entrance.length*.82);
      art.box(x,z,length,.46,.063,top-.078,'#986b55',a);
      for(const t of [.50-length*.42/entrance.length,.50+length*.42/entrance.length]){
        const [u,,v]=entrance.point(t,level,.48);
        art.box(u,v,.083,.082,top-level-.06,level,sandstone,a);
        art.uplight(u,v,1.9,3);
      }
      if(index===1)lettered(entrance,'BOULDER HILLS',top-.073,'#f0dfb6');
      art.box(...f.at(.12,-.1),.19,.19,.14,top+.038,'#958773',f.angle);
    }
    yield;
  }

  const pool:[number,number]=[-1179.2,-293.98];
  const turn=.30;
  const local=(x:number,z:number):[number,number]=>[
    pool[0]+x*Math.cos(turn)+z*Math.sin(turn),pool[1]-x*Math.sin(turn)+z*Math.cos(turn),
  ];
  const y=art.floor(...pool);
  art.box(...pool,3.8,2.38,.085,y,'#bdbb9a',turn);
  art.box(...pool,2.79,1.24,.035,y+.081,'#d7ddd0',turn);
  art.box(...pool,2.66,1.105,.018,y+.102,'#589fa5',turn,'glass');
  art.box(...local(1.19,0),.22,1.05,.011,y+.125,'#80b5b4',turn);
  art.box(...local(-1.19,0),.082,1.06,.010,y+.124,'#75afb4',turn);
  for(let i=0;i<6;i++){
    const x=-1.41+i*.52;
    art.box(...local(x,.91),.24,.40,.043,y+.086,'#b78961',turn);
    art.box(...local(x,.92),.216,.31,.030,y+.127,'#e5d8ac',turn);
    if(i%2===0){
      const [u,v]=local(x,1.13);
      art.cylinder(u,v,.017,.38,y+.09,'#ac9679',7);
      art.cylinder(u,v,.228,.113,y+.424,'#e2d4ad',8,.035);
    }
  }
  for(const x of [-1.76,1.75]){
    const [a,b]=local(x,-.76);
    art.tree(a,b,.79,'#779963',true);
    art.uplight(a,b,2.4,4);
    const [u,v]=local(x*.60,-.515);
    art.glow(u,v,y+.15,1.69,5);
  }
}

export function* boulderVillas(art:SiteArt) {
  const heights=[.61,.58,.63,.60,.54,.49,.46,.49,.75,.59];
  for(const [index,record] of lakesideSurvey.boulderVillas.entries()){
    const colors=['#dfd0ac','#e0d5bb','#d2bc9c','#d8c7a7'];
    const paint=colors[index%colors.length];
    const {outline,level,top,faces}=shell(art,record,heights[index],paint,'#ad7a62');
    hippedRoof(art,outline,top,index===8?.18:.133,index);
    for(const face of faces){
      if(face.length<.48)continue;
      face.ledge(.02,.98,top-.268,top-.241,.025,'#c6ae8e');
      const bays=Math.max(1,Math.round(face.length/.45));
      for(let i=0;i<bays;i++){
        const t=(i+.5)/bays;
        for(const h of [level+.094,top-.215]){
          const windowWidth=Math.min(.158,face.length/bays*.55);
          const half=windowWidth/(2*face.length);
          face.panel(t-half,t+half,h,h+.138,'#6e7770','glass',.031);
          face.ledge(t-half*1.14,t+half*1.14,h-.027,h,.056,limestone);
          if((index+i)%3===0)face.panel(t-half*.78,t+half*.78,h+.017,h+.110,'#dcb680','lamp',.039);
        }
      }
    }
    const front=edgeFacing(faces,index%3===0?.94:.36,index%3===0?-.33:.94);
    if(front.length>.48){
      const width=Math.min(.33,front.length*.52);
      doorOn(art,front,.52,level,.19,.235,'#efdebc','#7d5b40','round',true);
      const [a,,b]=front.point(.52,level,.13);
      const turn=Math.atan2(front.nx,front.nz);
      art.box(a,b,width,.21,.038,level+.015,'#b8aa8d',turn);
      if(index%2===0){
        const t=width*.51/front.length;
        front.ledge(.52-t,.52+t,top-.29,top-.255,.14,'#c5a786');
        front.ledge(.52-t,.52+t,top-.175,top-.159,.135,'#665d50');
        for(const side of [-1,1])front.ledge(.52+side*t-.011,.52+side*t+.011,top-.264,top-.163,.132,'#665d50');
      }
      if(index%2===0)art.uplight(a,b,1.26,1.8);
    }
    yield;
  }
}

export function* golfEdge(art:SiteArt) {
  for(const [index,record] of lakesideSurvey.golfEdge.entries()){
    const tower=index<2, floors=tower?30:14;
    const {outline,f,level,top,faces}=shell(art,record,tower?10:5.56,tower?'#d5d3c6':'#aead9f','#aaa8a0');
    const storey=(top-level-.26)/floors;
    for(const [side,face] of faces.entries()){
      if(face.length<.38)continue;
      const windows=Math.max(2,Math.min(18,Math.round(face.length/.49)));
      for(let levelIndex=0;levelIndex<floors;levelIndex++){
        const y=level+.11+levelIndex*storey, lounge=tower&&(levelIndex===23||levelIndex===24);
        if(lounge){
          face.panel(.012,.988,y+.035,y+storey-.034,'#577877','glass',.031);
          face.panel(.08,.91,y+.10,y+storey-.063,'#cbab70','lamp',.042);
        }else{
          for(let bay=0;bay<windows;bay++){
            const left=(bay+.091)/windows,right=(bay+.91)/windows;
            face.panel(left,right,y+.055,y+storey-.034,bay%3===0?'#607d83':'#728a8d','glass',.034);
            if((index*13+side*3+levelIndex*5+bay*7)%19<2)
              face.panel(left+.005,right-.005,y+.075,y+storey-.060,'#d9b37b','lamp',.041);
            if(tower&&face.length>1.5&&bay%3!==2)
              face.panel(left+.005,right-.005,y+.044,y+.109,'#8fabad','glass',.139);
          }
        }
        face.ledge(0,1,y+.009,y+.048,tower?.145:.046,tower?'#dad5c7':'#bfc4bf');
      }
      if(tower)for(let bay=0;bay<=windows;bay++){
        const t=bay/windows;
        face.panel(Math.max(0,t-.018/face.length),Math.min(1,t+.018/face.length),level+.11,top-.10,'#d7d4ca','solid',.144);
      }
    }
    roofEdge(art,outline,top,'#b7b6ad',.090);
    if(tower){
      const face=edgeFacing(faces,.08,.99);
      lettered(face,'GOLF EDGE',top-.17,'#678a4c');
      const rx=Math.max(.47,f.w*.23),rz=Math.max(.39,f.d*.44);
      art.box(...f.at(.32,0),rx,rz,.41,top,'#b6b2a5',f.angle);
      equipment(art,f,-.34,.03,rx*.64,rz*.75,top,.19);
      const entry=edgeFacing(faces,.85,.45);
      const [u,,v]=entry.point(.59,level,.43);
      art.uplight(u,v,3.8,6);
    }
    yield;
  }
}

export function* isbAcademic(art:SiteArt) {
  const [wings,atrium,...annexes]=lakesideSurvey.isbAcademic;
  const {outline,f,level,top,faces}=shell(art,wings,2.08,sandstone,'#b6a68a');
  const courtyard=wings.holes?.flatMap(p=>walls(art,p))??[];
  for(const [i,face] of [...faces,...courtyard].entries()){
    if(face.length<.36)continue;
    const out=i<faces.length?1:-1;
    const bays=Math.max(2,Math.round(face.length/.37));
    for(let floor=0;floor<4;floor++){
      const y=level+.22+floor*.435;
      face.ledge(.012,.988,y-.056,y-.028,.049*out,'#b3a388');
      for(let bay=0;bay<bays;bay++){
        const t=(bay+.5)/bays,hw=Math.min(.115/face.length,.34/bays);
        face.panel(t-hw,t+hw,y,y+.235,'#728482','glass',.028*out);
        if((floor+bay*2+bays)%7===0)face.panel(t-hw*.88,t+hw*.88,y+.021,y+.201,'#d9b881','lamp',.035*out);
      }
    }
    yield;
  }
  roofEdge(art,outline,top,'#c5b59c',.080);
  const [cx,cz]=middle(atrium.p);
  const upper=oval(cx,cz,2.07,2.06,34,f.angle);
  art.prism(atrium.p,level-.06,2.36,sandstone,'#aea087');
  art.prism(upper,level+1.51,2.02,'#c5b69d','#a9987f');
  roofEdge(art,upper,level+3.54,'#e0d0b0',.115);
  const raisedCrown=oval(cx,cz,1.46,1.46,30,f.angle);
  art.prism(raisedCrown,level+3.52,.147,'#9b947e','#ada084');
  for(const [index,face] of walls(art,upper).entries()){
    for(let floor=0;floor<3;floor++){
      const h=level+1.65+floor*.50;
      face.panel(.21,.79,h,h+.34,'#758884','glass',.028);
      if((index*3+floor)%11===0)face.panel(.25,.75,h+.04,h+.292,'#dcb988','lamp',.045);
    }
    if(index%2===0)face.ledge(.02,.16,level+1.47,level+3.54,.076,'#beae91');
  }
  for(const [index,record] of annexes.entries()){
    const part=shell(art,record,index===0?.59:.43,'#b5ab95','#aaa08b');
    roofEdge(art,part.outline,part.top,'#c5b8a1',.043);
  }
  const front=edgeFacing(faces,.81,.58),a=Math.atan2(front.nx,front.nz);
  const [fx,,fz]=front.point(.5,level,.66);
  const fn=(width:number,depth:number):[number,number]=>[
    fx+width*Math.cos(a)+depth*Math.sin(a),fz-width*Math.sin(a)+depth*Math.cos(a),
  ];
  for(let i=0;i<7;i++)art.box(...fn(0,i*.145),2.24+i*.104,.16,(7-i)*.047,level,'#bbaa8f',a);
  for(const sign of [-1,1]){
    const [x,z]=fn(sign*1.6,.85);
    art.uplight(x,z,2.7,5);
    const [u,v]=fn(sign*1.82,1.86);
    art.tree(u,v,.67,'#788f68');
    poleLight(art,u,v+.19,.57);
  }
}

export function* infosysGachibowli(art:SiteArt) {
  const heights=[2.72,2.56,2.55,2.35];
  for(const [index,record] of lakesideSurvey.infosysGachibowli.entries()){
    const {outline,f,level,top,faces}=shell(art,record,heights[index],'#bbb9ac','#a9a89b');
    const storey=(heights[index]-.20)/6;
    for(const [side,face] of faces.entries()){
      if(face.length<.40)continue;
      const bays=Math.max(2,Math.round(face.length/.51));
      for(let floor=0;floor<6;floor++){
        const y=level+.12+floor*storey;
        face.panel(.004,.996,y+.045,y+storey*.78,side%2===0?'#6d8d90':'#789899','glass',.022);
        for(let bay=0;bay<bays;bay++){
          const u=(bay+.055)/bays;
          face.panel(u,u+.042/face.length,y+.021,y+storey*.89,'#a9ae9e','metal',.033);
          if((index*7+side*11+bay+floor*5)%17===0)
            face.panel(u+.047/face.length,(bay+.88)/bays,y+.11,y+storey*.70,'#d7b17a','lamp',.035);
        }
        face.ledge(.009,.991,y+storey*.88,y+storey,side%4===0?.114:.058,'#b6b8ac');
      }
      yield;
    }
    roofEdge(art,outline,top,'#b6b4a6',.080);
    const entry=edgeFacing(faces,.60,.80);
    const [x,,z]=entry.point(.54,level,.28);
    const angle=Math.atan2(entry.nx,entry.nz);
    art.box(x,z,Math.min(entry.length*.79,1.31),.48,.065,level+.39,'#a5aaa0',angle);
    art.uplight(x,z,2.8,5);
    equipment(art,f,-.81,.07,.80,.50,top,.16);
    if(index===0)lettered(entry,'INFOSYS',top-.11,'#e0ddd0');
  }
}
