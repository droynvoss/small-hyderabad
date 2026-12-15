import { pointInPolygon, seededRandom } from './geo.mjs';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { doorOn, wideSteps, yard } from './heritage-district-kit';
import { buildFrontage } from './landmark-boundaries';
import { parkedCar } from './saidabad-art';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import { bench, railings } from './southeast-art';
import type { MapPoint } from './transit-data';
import layouts from './surveyed-precinct-layouts.json';

type Layout = {
  stone: keyof typeof styles;
  walls?:Ring[];
  barriers?:Ring[];
  courts?:[color:string,...ring:Ring][];
  paths?:[width:number,color:string,...line:Ring][];
  groves?:[kind:'grove'|'palm',x:number,z:number,radius:number,count:number][];
  buildings?:[kind:'ward'|'hospital'|'clinic'|'science'|'academic'|'hostel'|'museum',height:number,ring:Ring,front:MapPoint,holes?:Ring[]][];
  plantingClearance?:[ring:Ring,holes:Ring[]][];
  fixtures?:[kind:string,x:number,z:number,size?:number,angle?:number][];
};

const styles={
  hospital:{masonry:'#ac9c85',cap:'#c4b79d',iron:'#596159',base:.17,rail:.145,pitch:1.23},
  rail:{masonry:'#ada395',cap:'#c6bda8',iron:'#525c58',base:.125,rail:.17,pitch:1.20},
  granite:{masonry:'#958573',cap:'#ae9d88',iron:'#66645a',base:.19,rail:.085,pitch:1.28},
  bazaar:{masonry:'#baad98',cap:'#d6c8ad',iron:'#58544b',base:.22,rail:0,pitch:1.42},
  lime:{masonry:'#b9ab92',cap:'#d3c4a9',iron:'#636258',base:.23,rail:.07,pitch:1.12},
  museum:{masonry:'#aaa28e',cap:'#c0b499',iron:'#5b6259',base:.135,rail:.18,pitch:1.20},
  garden:{masonry:'#a7a18d',cap:'#c2bba6',iron:'#566657',base:.096,rail:.155,pitch:1.67},
  institution:{masonry:'#a69c88',cap:'#bdb39e',iron:'#505d59',base:.178,rail:.14,pitch:1.62},
};
const surveys=layouts as unknown as Record<string,Layout>;
const greys=['#a8a9a0','#979b97','#c1bbb0','#6f7c77'];
const greens=['#536849','#62764c','#718155','#596f50','#526949'];

function lineDistance(x:number,z:number,line:Ring) {
  let nearest=Infinity;
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i];
    const dx=c-a,dz=d-b,squared=dx*dx+dz*dz;
    if(!squared)continue;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/squared));
    nearest=Math.min(nearest,Math.hypot(x-a-t*dx,z-b-t*dz));
  }
  return nearest;
}

function* precinctBlock(art:SiteArt,id:string,[kind,h,ring,front,holes=[]]:NonNullable<Layout['buildings']>[number]) {
  const shape=frame(ring),foundation=ring.map(point=>art.floor(...point));
  const y=Math.max(art.floor(shape.x,shape.z),...foundation)-.012;
  const base=Math.min(...foundation)-.10;
  const stone=kind==='ward'?'#bdaf96':kind==='hospital'?'#c1c0b5':kind==='hostel'?'#b8b6a9':kind==='museum'?'#d5d0be':'#bfbaad';
  const cap=kind==='hospital'?'#a4adb1':kind==='science'?'#a2a99d':'#bdb4a0';
  const trim=kind==='ward'?'#d8c7a9':'#ddd8c5';
  const rows=Math.max(1,Math.round(h/(kind==='clinic'?.39:.35)));
  const faces=walls(art,ring), entry=edgeFacing(faces,front[0]-shape.x,front[1]-shape.z);
  art.prism(ring,base,y-base+.088,'#988e7b',cap,holes,'architectural');
  art.prism(ring,y+.07,h-.07,stone,cap,holes,'architectural');
  roofEdge(art,ring,y+h+.035,trim,.058);
  for(const hole of holes){
    const court=frame(hole);
    roofEdge(art,hole,y+h+.019,trim,.035);
    const landscaped=id==='osmania-medical-college';
    art.grade(hole,.047,landscaped?'#6e8258':'#85866b');
    if(court.w>1.2&&court.d>.85){
      art.path([court.at(-court.w*.42,0),court.at(court.w*.42,0)],.22,.06,'#b7ac93');
      for(const u of [-.27,.27])for(const v of landscaped?[-.27,.27]:[.22]){
        const [x,z]=court.at(u*court.w,v*court.d);
        if(pointInPolygon(x,z,hole))art.tree(x,z,landscaped?.74:.55,'#657e52',false,'canopy');
      }
    }
  }
  const wings=[...faces,...holes.flatMap(hole=>walls(art,hole,true))];
  for(const face of wings){
    if(face.length<.33)continue;
    const n=Math.max(1,Math.ceil(face.length/(kind==='hostel'?.31:.42)));
    for(let row=0;row<rows;row++){
      const altitude=y+.08+row*(h-.088)/rows;
      face.ledge(0,1,altitude-.026,altitude+.009,.039,trim);
      for(let i=0;i<n;i++){
        const t=(i+.5)/n,w=.32/n,high=altitude+Math.min(.222,h/rows*.73);
        if(face===entry&&row===0&&Math.abs(t-.5)<.16)continue;
        if(kind==='ward'){
          doorOn(art,face,t,altitude+.041,Math.min(.28,face.length/n*.64),high-altitude-.021,
            trim,'#555d54','round',(i+row)%7===0);
        }else{
          face.panel(t-w,t+w,altitude+.037,high,(i+row)%7===0?'#7d8d8d':'#52696f','glass',.018);
          face.ledge(t-w,t+w,high,high+.022,.028,trim);
          if(n>3)face.panel(t-.022/n,t+.022/n,altitude+.037,high,'#b9bbac','metal',.023);
        }
      }
    }
    if(face.length>1.25)face.ledge(.019,.981,y+h-.077,y+h-.029,.052,trim);
    yield;
  }
  const [x,,z]=entry.point(.5,y,.085),q=yard(art,x,z,Math.atan2(-entry.nx,entry.nz));
  const width=Math.min(1.22,entry.length*.53),frontY=q.grade(0,-.45);
  doorOn(art,entry,.5,y+.095,Math.min(.69,width*.68),Math.min(.38,h*.72),
    trim,'#495d5c',kind==='ward'?'round':'pointed',true);
  if(width>.45){
    entry.ledge(.50-width/2/entry.length,.50+width/2/entry.length,
      y+.325,y+.379,.237,cap);
    wideSteps(art,q,0,-.255,width,Math.max(.045,y+.095-frontY),.17,frontY-.025,trim,3);
  }
  const sign=id==='osmania-medical-college'&&h===1.68?'OSMANIA MEDICAL COLLEGE'
    :id==='csir-ngri'&&h===1.54?'CSIR – NGRI':undefined;
  if(sign){
    word(entry,sign,.5,
      y+Math.min(h-.078,.52),.018,'#5c5e54',false,.031);
  }
  if(kind!=='clinic'&&shape.w>2.55&&shape.d>1.2){
    for(const [i,position] of [-.24,0,.23].entries()){
      const [u,v]=shape.at(position*shape.w,shape.d*.12*(i%2===0?1:-1));
      if(!oval(u,v,.28,.21,8).every(([x,z])=>pointInPolygon(x,z,ring)&&
        holes.every(hole=>!pointInPolygon(x,z,hole))))continue;
      art.box(u,v,.37,.27,.068,y+h+.006,cap,shape.angle);
      art.box(u,v,.29,.20,.015,y+h+.073,'#9b9b90',shape.angle);
      for(const shift of [-.075,.075])art.box(u+Math.cos(shape.angle)*shift,
        v-Math.sin(shape.angle)*shift,.075,.134,.021,y+h+.084,'#737d79',shape.angle);
    }
  }
  art.uplight(x,z,2.5,3.6);
}

function fixture(art:SiteArt,[kind,x,z,size=.4,angle=0]:NonNullable<Layout['fixtures']>[number],style:(typeof styles)[keyof typeof styles]) {
  const q=yard(art,x,z,angle),y=q.grade(0,0);
  if(kind==='lamp'){poleLight(art,x,z,.38);return;}
  if(kind==='bench'){bench(art,x,z,angle);return;}
  if(kind==='ledge'){
    for(let section=0;section<3;section++){
      const [a,b]=q.at(section*size*.51-size*.47,section*.20);
      art.rock(a,b,size*(.48-.045*section),.27+size*(.34-.026*section),art.floor(a,b)-.06,
        ['#9a8976','#ae9e84','#8b7e72'][section],angle+.12*section);
    }
    return;
  }
  if(kind==='flag'){
    art.cylinder(x,z,.108,.046,y,'#aa9a80',8);
    art.cylinder(x,z,.024,.79,y+.037,'#716f60',8,.015);
    art.flag([x,y+.83,z],.29,.19,angle,'india');
    return;
  }
  if(kind==='planter'){
    art.cylinder(x,z,size,.091,y+.027,'#a69a81',12);
    art.cylinder(x,z,size*.83,.035,y+.116,'#737e58',12);
    return;
  }
  if(kind==='gate'||kind==='zohra-gate'){
    for(const side of [-1,1]){
      const u=side*size*.49;
      const g=q.grade(u,0);
      q.box(u,0,.118,.127,.33,g-.015,style.masonry);
      q.box(u,0,.155,.163,.048,g+.308,style.cap);
    }
    if(kind==='zohra-gate'){
      q.box(0,0,size*.83,.045,.223,y+.011,'#3d6455');
      for(const side of [-1,1])art.dome(...q.at(side*size*.49,0),.062,.054,y+.356,'#6d896e');
    }
    return;
  }
  if(kind==='parking'){
    for(let i=0;i<4;i++){
      const u=(i-1.5)*size/4;
      art.path([q.at(u,-.14),q.at(u,.15)],.015,.061,'#d0c5aa');
      if(i===1||i===3)parkedCar(art,...q.at(u-.055,0),angle+Math.PI/2,greys[i]);
    }
    return;
  }
  if(kind==='bollards'){
    for(let i=0;i<6;i++){
      const a=q.at((i-2.5)*size/5,0),g=art.floor(...a);
      art.cylinder(...a,.035,.108,g+.025,'#746f61',7,.034);
      art.cylinder(...a,.037,.018,g+.094,'#c5b08b',7,.037);
    }
    return;
  }
  for(let i=0;i<Math.max(2,Math.round(size/.3));i++){
    const u=-size*.4+i*.24;
    const g=q.grade(u,0);
    q.box(u,0,.164,.136,.096,g,'#a08764');
    if(kind==='crates')continue;
    for(const side of [-1,1])q.box(u+side*.077,.044,.018,.017,.22,g,'#746e5d');
    const tint=['#8b7460','#667c79','#a08d72'][(i+Math.floor(Math.abs(x*3)))%3];
    q.box(u,.022,.208,.19,.023,g+.219,tint);
    q.box(u,-.071,.208,.022,.038,g+.204,'#cab9a0');
  }
}

export function* surveyedPrecinct(art:SiteArt,id:string) {
  const survey=surveys[id];
  if(!survey)return;
  const style=styles[survey.stone];
  for(const [color,...ring] of survey.courts??[])art.grade(ring,.059,color);
  for(const [width,color,...route] of survey.paths??[]){
    art.path(route,width+.042,.064,'#918775');
    art.path(route,width,.076,color);
    yield;
  }
  if(survey.walls)yield* buildFrontage(art,survey.walls,{...style,picketSpacing:.073});
  for(const barrier of survey.barriers??[])railings(art,barrier,.13,style.iron);
  for(const part of survey.buildings??[])yield* precinctBlock(art,id,part);
  for(const prop of survey.fixtures??[])fixture(art,prop,style);
  const keepouts=[...((survey.paths??[]).map(([, ,...route])=>route)),...(survey.walls??[])];
  for(const [kind,x,z,radius,count] of survey.groves??[]){
    const rand=seededRandom(Math.abs(Math.round(x*389+z*241)));
    for(let i=0;i<count;i++){
      const a=i*2.39996+rand()*.44,d=radius*Math.sqrt((i+.7)/(count+.7));
      const u=x+Math.cos(a)*d,v=z+Math.sin(a)*d*.81;
      if(keepouts.some(run=>lineDistance(u,v,run)<.52)||
        survey.plantingClearance?.some(([ring,holes])=>pointInPolygon(u,v,ring)&&
          holes.every(hole=>!pointInPolygon(u,v,hole))))continue;
      const height=.59+rand()*.80;
      art.tree(u,v,height,greens[i%greens.length],kind==='palm','canopy');
      if(i%4===0)art.grade(oval(u,v,height*.33,height*.29,9),.042,'#737953');
    }
    yield;
  }
}

