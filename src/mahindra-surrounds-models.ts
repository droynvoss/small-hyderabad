import { pointInPolygon } from './geo.mjs';
import { edgeFacing, roofEdge, walls, word, type Wall } from './hitec-facade';
import type { MahindraSurroundsKey } from './mahindra-surrounds-places';
import survey from './mahindra-surrounds-survey.json';
import { exterior, frame, middle, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

type Shop = 'saarvani'|'tea'|'blue'|'shutter';
type Residence = 'coral'|'grand'|'terrace'|'house'|'outbuilding';
type Building = {p:Ring;h:number;style:Shop|Residence;levels:number;variation:number;holes?:Ring[]};
type Survey = {gate:Building[];west:Building[];north:Building[];shoulders:Ring[];posts:MapPoint[];scooters:MapPoint[];trees:MapPoint[]};
const blocks=survey as unknown as Survey;

const plaster=['#ded3bf','#d3c8b8','#cac8bf','#dabda7','#c8c9b7','#d5c6c1'];
const trim=['#afa492','#acab99','#b5b5ad','#b69e90','#9fa595','#b7aaa9'];
const window='#6b7979', steel='#7f8680', cream='#e0d9c6', glow='#e5c994';

function base(art:SiteArt,b:Building,front:string,roof:string) {
  const y=art.floor(...middle(b.p))+.042;
  const low=Math.min(y,...exterior(b.p).map(p=>art.floor(...p)))-.041;
  art.prism(b.p,low,y-low,'#a59f91','#a59f91',b.holes);
  art.prism(b.p,y,b.h,front,roof,b.holes);
  return y;
}

function canopy(art:SiteArt,face:Wall,from:number,to:number,high:number,reach:number,tone:string) {
  art.surface([face.point(from,high,.012),face.point(from,high-.024,reach),
    face.point(to,high-.024,reach),face.point(to,high,.012)],tone,'metal');
  art.beam(face.point(from,high-.024,reach),face.point(to,high-.024,reach),.018,tone);
  const span=face.length*(to-from);
  const count=Math.max(2,Math.round(span/.11));
  for(let i=0;i<count;i++){
    const t=from+(to-from)*(i+.5)/count;
    art.beam(face.point(t,high+.005,.015),face.point(t,high-.020,reach),.008,'#abb1a7');
  }
}

function sign(face:Wall,caption:string,y:number,tone:string,ink:string) {
  const size=Math.min(.015,face.length*.70/(caption.length*4));
  face.ledge(.09,.91,y-size*3.3,y+size*3.3,.039,tone);
  word(face,caption,.5,y,size,ink,false,.042);
}

function shop(art:SiteArt,b:Building,style:Shop) {
  const tea=style==='tea',saarvani=style==='saarvani',blue=style==='blue';
  const wall=blue?'#6a8493':tea||saarvani?'#dcd8c9':'#c2b9a7';
  const y=base(art,b,wall,style==='blue'?'#889ba3':'#979c91');
  const face=edgeFacing(walls(art,b.p),1,0);
  const doorTone=blue?'#466a81':style==='shutter'?'#8f5147':'#736a62';
  const open=tea||saarvani;
  face.panel(.075,.925,y+.016,y+b.h*.68,doorTone,'metal',.013);
  if(open){
    face.panel(.18,.82,y+.03,y+b.h*.59,'#817e6d','glass',.019);
    face.panel(.28,.54,y+.08,y+b.h*.49,glow,'lamp',.025);
    face.ledge(.115,.89,y+.067,y+.099,.043,tea?'#697c55':'#b19f84');
    face.ledge(.525,.555,y+.02,y+b.h*.64,.026,wall);
    const [x,h,z]=face.point(.55,y+b.h*.64,.09);
    art.glow(x,z,h,1.12,1.45);
  }else{
    for(let row=1;row<=5;row++){
      const h=y+.025+row*b.h*.086;
      face.panel(.09,.91,h,h+.008,blue?'#7d9aa7':'#ac7064','metal',.016);
    }
  }
  canopy(art,face,.035,.965,y+b.h*.705,tea?.14:.051,tea?'#6a8563':'#5d6869');
  if(tea)sign(face,'TEA TIME',y+b.h*.86,'#e2e0d2','#536850');
  if(saarvani)sign(face,'SAARVANI',y+b.h*.86,'#e9c34f','#a64336');
}

function residence(art:SiteArt,b:Building,style:Residence) {
  const v=b.variation;
  const coral=style==='coral',grand=style==='grand',terrace=style==='terrace';
  const frontage=coral||grand||terrace;
  const paint=coral?'#e1d5bc':grand?'#cbc9bf':plaster[v%plaster.length];
  const edging=coral?'#c77b62':grand?'#a39378':trim[v%trim.length];
  const y=base(art,b,paint,style==='outbuilding'?'#94988b':'#bfbaab');
  if(style==='outbuilding')return;
  const faces=walls(art,b.p);
  const front=edgeFacing(faces,1,0);
  const floors=b.levels;
  const top=y+b.h;
  roofEdge(art,b.p,top+.014,frontage?'#ded7c4':edging,frontage?.052:.033);
  for(const [side,face] of faces.entries()){
    if(face.length<.23)continue;
    const street=face===front;
    const width=frontage?.47:.52;
    const bays=Math.max(1,Math.min(frontage?5:4,Math.round(face.length/width)));
    const floor=(b.h-.075)/floors;
    for(let row=0;row<floors;row++){
      const low=y+.038+row*floor;
      if(frontage&&street&&row>0)face.ledge(.026,.974,low-.023,low+.021,.058,coral?edging:cream);
      for(let bay=0;bay<bays;bay++){
        const t=(bay+.5)/bays, half=.27/bays;
        const lit=(v+row*11+bay*7+side*3)%17===2;
        face.panel(t-half,t+half,low+floor*.22,low+floor*.75,lit?glow:window,lit?'lamp':'glass',.014);
        if(street&&frontage&&row>0){
          face.panel(t-half,t+half,low+.035,low+.090,steel,'metal',.065);
          face.panel(t-half*1.08,t+half*1.08,low+.087,low+.101,cream,'solid',.071);
        }
      }
    }
  }
  if(grand){
    front.ledge(.055,.25,y+.27,top-.10,.027,'#ba9f83');
    for(let i=0;i<5;i++){
      const t=.068+i*.038;
      front.ledge(t,t+.013,y+.29,top-.12,.041,'#906f58');
    }
    sign(front,'AM GRAND',y+.265,'#e0d9c6','#595b52');
  }
  if(coral)for(const t of [.045,.86])front.ledge(t,t+.075,y+.047,top,.030,edging);
  if(frontage){
    front.panel(.15,.86,y+.01,y+.20,'#7b7870','solid',.016);
    front.ledge(.19,.85,y+.200,y+.239,.042,cream);
    front.panel(.43,.60,y+.039,y+.166,'#c7b48b','lamp',.024);
    const [x,h,z]=front.point(.54,y+.227,.07);
    art.glow(x,z,h,1.25,1.43);
  }
  const f=frame(b.p), service=f.at(-f.w*.23,-f.d*.19);
  if(f.w>.60&&f.d>.40&&pointInPolygon(...service,b.p)){
    art.box(...service,f.w*.24,f.d*.28,terrace?.13:.086,top,'#b3ac9b',f.angle);
    if(terrace)art.box(...service,f.w*.31,f.d*.34,.026,top+.13,'#888f8c',f.angle,'metal');
  }
}

function scooter(art:SiteArt,[x,z]:MapPoint,index:number) {
  const y=art.floor(x,z)+.025;
  const palette=['#707d85','#af6049','#d1c6ad','#53696d'];
  for(const v of [-.061,.061]){
    art.taperedRod([x-.011,y+.026,z+v],[x+.011,y+.026,z+v],.023,.023,'#45484a',7);
  }
  art.box(x,z-.012,.049,.100,.039,y+.035,palette[index%palette.length]);
  art.box(x,z-.021,.039,.065,.015,y+.072,'#575954');
  art.beam([x,y+.031,z+.051],[x,y+.088,z+.029],.011,'#8b9392');
  art.beam([x-.026,y+.086,z+.029],[x+.026,y+.086,z+.029],.011,'#646a66');
}

function roadside(art:SiteArt) {
  for(const line of blocks.shoulders){
    art.path(line,.17,.071,'#b6b19d');
    art.path(line,.043,.079,'#c6bfac');
  }
  let previous:Point3|undefined;
  for(const [i,[x,z]] of blocks.posts.entries()){
    const ground=art.floor(x,z);
    const height=.66;
    const arm:Point3=[x,ground+height-.072,z];
    art.cylinder(x,z,.019,height,ground,'#a39f90',6,.012);
    art.beam([x-.069,arm[1],z],[x+.045,arm[1],z],.012,'#73796b');
    if(i%2===0){
      art.beam([x,ground+.60,z],[x+.101,ground+.64,z],.012,'#72796f');
      art.box(x+.111,z,.053,.031,.015,ground+.627,'#e2c898',0,'lamp');
      art.glow(x+.11,z,ground+.62,1.54,1.5);
    }
    if(previous){
      const midpoint:Point3=[(previous[0]+x)*.5,(previous[1]+arm[1])*.5-.087,(previous[2]+z)*.5];
      art.beam(previous,midpoint,.004,'#68675d');
      art.beam(midpoint,arm,.004,'#68675d');
    }
    previous=arm;
  }
  blocks.scooters.forEach((position,index)=>scooter(art,position,index));
  blocks.trees.forEach(([x,z],index)=>art.tree(x,z,.48+index%3*.09,index%2?'#738361':'#647a57'));
}

function* decorate(art:SiteArt,buildings:Building[]) {
  for(const building of buildings){
    const type=building.style;
    if(type==='tea'||type==='saarvani'||type==='blue'||type==='shutter')shop(art,building,type);
    else residence(art,building,type);
    yield;
  }
}

export const mahindraSurroundBuilders:Record<MahindraSurroundsKey,(art:SiteArt)=>Generator>={
  'mahindra-surrounds-gate':function*(art){
    yield* decorate(art,blocks.gate);
    roadside(art);
  },
  'mahindra-surrounds-west':art=>decorate(art,blocks.west),
  'mahindra-surrounds-north':art=>decorate(art,blocks.north),
};
