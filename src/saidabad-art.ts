import { yard, gable } from './heritage-district-kit';
import { roofEdge, walls, edgeFacing, word } from './hitec-facade';
import { type Ring, type SiteArt } from './site-model-kit';
import { block, curtain, nightEntry, roof } from './streetscape-model-kit';
import { along, greens, litWalk, signAt, walk } from './southeast-art';
import type { MapPoint } from './transit-data';

export const plaster='#d9c8a9',concrete='#ada99b',iron='#535e5d';
const planters=['#7c8e64','#72875a','#667c53','#8c9265'];

export function wallLine(art:SiteArt,line:Ring,height=.24,color='#c2b297') {
  along(line,.37,([x,z],turn,i)=>{
    const q=yard(art,x,z,turn),y=q.grade(0,0)+.023;
    q.box(0,0,.373,.081,height,y,color);
    q.box(0,0,.375,.10,.024,y+height,'#ad9f89');
    if(i%4===0)q.box(0,0,.115,.119,height+.058,y,'#c6b799');
  });
}

export function gate(art:SiteArt,x:number,z:number,turn:number,width:number,name:string,color='#587469') {
  const q=yard(art,x,z,turn),y=q.grade(0,0)+.09;
  for(const side of [-1,1]){
    q.box(side*width*.55,0,.13,.136,.61,y,'#987c68');
    q.box(side*width*.55,0,.18,.176,.048,y+.58,plaster);
    for(let i=0;i<9;i++){
      const u=side*width*(.18+i*.039);
      q.box(u,0,.013,.015,.39,y,iron);
    }
    q.box(side*width*.335,0,width*.35,.026,.051,y+.32,iron);
    art.glow(...q.at(side*width*.56,.055),y+.505,1.5,2.5);
  }
  q.box(0,0,width*1.26,.14,.16,y+.516,color);
  const front=edgeFacing(walls(art,q.rectangle(0,0,width*1.26,.14)),-Math.sin(turn),Math.cos(turn));
  word(front,name,.5,y+.597,Math.min(.025,width/(name.length*3.58)),'#e5d9b9',false,.013,'lamp');
}

export function trees(art:SiteArt,line:Ring,spacing:number,scale=1){
  along(line,spacing,([x,z],_,i)=>{
    art.tree(x,z,(.54+i%5*.087)*scale,greens[i%greens.length],i%7===3);
    if(i%3===0)art.rock(x+.21,z+.053,.145,.13,art.floor(x+.21,z+.053)+.055,planters[i%4],i*1.79);
  });
}

type PublicBlock={p:number[][];h:number};
type Facade={
  wall:string;top:string;frame:string;glass:string[];
  roof?:'gable'|'plant';label?:string;heading?:MapPoint;holes?:Ring[];levels?:number;
};
export function* publicBlock(art:SiteArt,part:PublicBlock,style:Facade) {
  const p=part.p as Ring;
  const b=block(art,{p,h:part.h,holes:style.holes},style.wall,style.top,style.heading??[0,1]);
  roof(art,b,style.frame,style.roof==='plant');
  const floors=style.levels??Math.max(1,Math.round(part.h/.37));
  yield* curtain(b,floors,{band:'punched',pitch:.38,colors:style.glass,frame:style.frame},.105,.094);
  for(const face of b.faces){
    face.ledge(0,1,b.grade+.037,b.grade+.104,.032,'#a89a83');
    if(face.length>1.5){
      for(let bay=0;bay<3;bay++){
        const t=(bay+1)/4;
        face.ledge(t-.037/face.length,t+.032/face.length,b.grade+.15,b.top-.048,.038,style.frame);
      }
    }
  }
  if(style.roof==='gable'){
    const q=yard(art,b.axis.x,b.axis.z,-b.axis.angle);
    gable(art,q,0,0,b.axis.w*.94,b.axis.d*.91,b.top,.15,'#987a66','#876d5d',.20);
  }
  if(style.holes){
    for(const court of style.holes){
      art.grade(court,.071,'#a39f80');
      roofEdge(art,court,b.top+.033,style.frame,.05);
    }
  }
  if(style.label){
    nightEntry(art,b.front,style.frame,.30,.34);
    word(b.front,style.label,.5,b.top-.135,Math.min(.03,b.front.length/(4.13*style.label.length)),'#dbd1af',false,.05,'lamp');
  }
  return b;
}

export function parkedCar(art:SiteArt,x:number,z:number,turn:number,color:string) {
  const q=yard(art,x,z,turn),y=q.grade(0,0)+.074;
  q.box(0,0,.353,.158,.076,y+.024,color);
  q.box(-.011,0,.171,.137,.061,y+.093,'#657681','glass');
  q.box(-.012,0,.118,.129,.016,y+.148,color);
  for(const side of [-1,1]){
    for(const u of [-.103,.111])q.box(u,side*.073,.067,.023,.065,y,'#424747');
    q.box(.177,side*.050,.012,.043,.023,y+.073,'#e1d5ad');
    q.box(-.178,side*.050,.011,.044,.019,y+.071,'#a06053');
  }
}

export function patterns(art:SiteArt,line:Ring,crossing=false) {
  walk(art,line,.29,'#b3a99b',.128);
  along(line,.39,([x,z],turn,i)=>{
    const q=yard(art,x,z,turn);
    if(i%5===0)art.path([q.at(0,-.114),q.at(0,.114)],.015,.129,'#989586');
    if(crossing&&i%4<2)art.path([q.at(.03,-.085),q.at(.03,.10)],.029,.131,'#c2b58d');
  });
}

export function arrival(art:SiteArt,path:Ring,label:string,turn:number) {
  patterns(art,path);
  litWalk(art,path,2.2,.27);
  const [x,z]=path[0];
  signAt(art,x+.29,z+.23,turn,.95,label);
}

export function planter(art:SiteArt,x:number,z:number,turn=0){
  const a=yard(art,x,z,turn),y=a.grade(0,0);
  a.box(0,0,.45,.35,.079,y+.082,'#ae9e87');
  a.box(0,0,.395,.291,.02,y+.159,'#807e66');
  art.rock(x,z,.157,.13,y+.183,'#708660',turn*2.9);
}

export function canopy(art:SiteArt,x:number,z:number,turn:number,w:number,d:number,color:string){
  const q=yard(art,x,z,turn),y=q.grade(0,0)+.098;
  q.box(0,0,w,d,.054,y+.306,color);
  q.box(0,0,w*.81,d*.78,.024,y+.295,'#d6c09a');
  for(const u of [-w*.44,w*.44])for(const v of [-d*.45,d*.45])
    q.box(u,v,.029,.029,.31,y,'#726e61');
  art.glow(x,z,y+.271,1.15,2.2);
}
