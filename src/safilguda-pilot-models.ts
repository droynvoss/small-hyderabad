import { rectangle } from './bolarum-landscape';
import { addDistrictTree } from './district-tree-art';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing,walls } from './hitec-facade';
import { createPedestrians } from './site-pedestrians';
import type { SiteCoverage } from './site-detail-fade';
import type { MapPoint } from './transit-data';
import survey from './safilguda-pilot-survey.json';
import neredmet from './neredmet-survey.json';
import frontages from './safilguda-frontage-survey.json';

type Tree=[x:number,z:number,h:number,kind:number,seed:number];
type GroundSpot=[x:number,z:number,angle:number];
const trees=survey.trees as Tree[];
const spaces=survey.spaces as GroundSpot[];
const reeds=survey.reeds as MapPoint[];
const beds=survey.beds as GroundSpot[];
const walks=neredmet.park.path as Ring[];
export function* safilgudaCanopy(art:SiteArt) {
  art.grade(neredmet.park.island as Ring,.036,'#657453');
  for(const [i,[x,z,h,kind,seed]] of trees.entries()){
    const shadow=h*(kind===0?.64:kind===3?.36:.48);
    art.grade(oval(x+h*.10,z+h*.055,shadow,shadow*.61,9,.29),.012,'#717960');
    addDistrictTree(art,x,z,h,kind,seed);
    if(i%8===7)yield;
  }
}

export function* safilgudaBanks(art:SiteArt) {
  for(const [i,[x,z,angle]] of beds.entries()){
    art.grade(oval(x,z,.30,.168,12,angle),.027,i%2?'#8e9167':'#828965');
    const y=art.floor(x,z),turn=i*2.39996;
    for(let j=0;j<4;j++){
      const a=turn+j*2.39;
      art.rock(x+Math.cos(a)*.099,z+Math.sin(a)*.094,.084+i%3*.012,.069,y+.034,
        ['#6c7b51','#7c8b59','#778051','#8d925c'][(i+j)%4],a);
      if(i%4===0&&j!==0)
        art.rock(x+Math.cos(a)*.10,z+Math.sin(a)*.10,.030,.025,y+.10,'#b68486',a);
    }
    if(i%4===3)yield;
  }
  for(const [i,[x,z]] of reeds.entries()){
    const y=art.floor(x,z)+.051;
    const scale=.82+(i%5)*.106;
    const start=i*2.39996;
    for(let blade=0;blade<7;blade++){
      const turn=start+blade*2.39996,dx=Math.cos(turn),dz=Math.sin(turn);
      const bend=scale*(.085+blade%3*.018),height=scale*(.085+blade%4*.024);
      const a:Point3=[x-dz*.013,y,z+dx*.013],b:Point3=[x+dz*.013,y,z-dx*.013];
      const middle:Point3=[x+dx*bend*.26,y+height*.64,z+dz*bend*.26];
      const tip:Point3=[x+dx*bend,y+height,z+dz*bend];
      art.surface([a,b,middle,tip],['#5f7150','#6f8053','#828761'][blade%3]);
    }
    if(i%14===13)yield;
  }
}

export function* paintPromenade(art:SiteArt,paths:Ring[]) {
  for(const path of paths){
    art.path(path,.425,.059,'#a69b80');
    art.path(path,.354,.066,'#b9aa93');
    art.path(path,.114,.069,'#c6b7a4');
    for(let i=2;i<path.length-2;i+=3){
      const [x,z]=path[i],[a,b]=path[i+1],length=Math.hypot(a-x,b-z);
      const nx=(b-z)/length,nz=(x-a)/length;
      const u=i%2===0?.164:.171;
      art.path([[x-nx*u,z-nz*u],[x+nx*u,z+nz*u]],.012,.072,'#a4947c');
    }
    yield;
  }
}

function bench(art:SiteArt,x:number,z:number,angle:number) {
  const y=art.floor(x,z),dx=Math.cos(angle),dz=-Math.sin(angle);
  for(const side of [-1,1]){
    art.box(x+dx*.068*side,z+dz*.068*side,.026,.054,.060,y,'#64736d',angle);
  }
  for(let j=0;j<3;j++){
    const delta=(j-1)*.021;
    art.box(x-dz*delta,z+dx*delta,.199,.018,.013,y+.052,'#a58462',angle);
    art.box(x+dz*.035,z-dx*.035,.200,.016,.015,y+.082+j*.017,'#9c8265',angle);
  }
}

export function* safilgudaWalkDetail(art:SiteArt) {
  for(const [i,[x,z,angle]] of spaces.entries()){
    bench(art,x,z,angle);
    const dx=Math.cos(angle),dz=-Math.sin(angle);
    const u=x+dx*.16,v=z+dz*.16,y=art.floor(u,v);
    if(i%3===1){
      art.cylinder(u,v,.040,.080,y,'#727b65',8,.037);
      art.cylinder(u,v,.044,.012,y+.080,'#5e6c60',8,.043);
    }
    if(i%3===2){
      const [a,b]=[x-dx*.174,z-dz*.174];
      art.grade(oval(a,b,.232,.14,12,angle),.031,'#c6b295',[],'floodlit');
      art.cylinder(a,b,.023,.50,art.floor(a,b),'#666e61',7,.014);
      art.box(a,b,.088,.075,.035,art.floor(a,b)+.48,'#7b8076');
      art.box(a,b,.074,.063,.012,art.floor(a,b)+.477,'#eed1a4',0,'lamp');
    }
    yield;
  }
}

export function* safilgudaRetailDetail(art:SiteArt) {
  const frontage=edgeFacing(walls(art,frontages.parts['big-town'][0].p as Ring),-.8,.58);
  const angle=Math.atan2(frontage.nx,frontage.nz);
  const tones=['#77878a','#a66a62','#d2c8ab'];
  for(const [i,t] of [.10,.132,.164].entries()){
    const [x,,z]=frontage.point(t,0,.234),y=art.floor(x,z)+.013;
    const dx=Math.cos(angle),dz=-Math.sin(angle);
    for(const side of [-1,1]){
      const a=x+dx*.055*side,b=z+dz*.055*side;
      art.taperedRod([a+dz*.022,y+.029,b-dx*.022],[a-dz*.022,y+.029,b+dx*.022],.026,.026,'#3a4443',8);
    }
    art.box(x,z,.134,.057,.042,y+.026,tones[i],angle);
    art.box(x-dx*.024,z-dz*.024,.072,.051,.016,y+.070,'#4a4842',angle);
    art.box(x+dx*.053,z+dz*.053,.018,.054,.051,y+.055,tones[i],angle);
    art.box(x+dx*.057,z+dz*.057,.010,.066,.012,y+.107,'#646b65',angle);
    yield;
  }
}

export function createSafilgudaPedestrians(center:MapPoint,art:SiteArt,coverage:SiteCoverage){
  return createPedestrians(art,center,coverage,walks.map((path,i)=>({
    path:path.slice(3,-3),count:i===0?9:5,speed:.126+i*.018,offset:.073,
  })));
}
