import { pointInPolygon, seededRandom } from './geo.mjs';
import { poleLight } from './hitec-facade';
import { hillShrineGrounds } from './khajaguda-building-places';
import { yard } from './heritage-district-kit';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import { along, bench, litWalk, railings, signAt, walk } from './southeast-art';
import type { MapPoint } from './transit-data';
import type { WestLandscapeKey } from './west-landscape-places';
import survey from './west-landscape-survey.json';

const granite=['#ada091','#9a9183','#8f897f','#b3a798','#beb3a5'];
const scrub=['#677453','#77805f','#879071','#5c745b'];
const pathClay='#b49d7d';
const palePaving='#c5b9a5';
const stone='#b2a78e';
const lampColor='#f4d7a0';

function closed(ring:Ring):Ring {return [...ring,ring[0]];}

function shadeGazebo(art:SiteArt,x:number,z:number,r:number,paint:string,heading=0) {
  const y=art.floor(x,z)+.12;
  art.cylinder(x,z,r*.97,.12,y-.07,stone,6);
  art.cylinder(x,z,r*.82,.033,y+.05,palePaving,6);
  for(const [u,v] of oval(x,z,r*.65,r*.65,6,heading)){
    const ground=Math.min(y+.04,art.floor(u,v)+.06);
    art.cylinder(u,v,.038,y+.56-ground,ground,'#a49a85',6,.031);
  }
  art.cylinder(x,z,r,.059,y+.55,paint,6);
  art.cylinder(x,z,r,.209,y+.609,paint,6,.14*r);
  art.cylinder(x,z,r*.105,.052,y+.808,'#7c7770',6,.055*r);
  art.box(x,z,.12,.12,.032,y+.519,lampColor,0,'lamp');
  art.glow(x,z,y+.51,2.8,3.6);
}

function reedBed(art:SiteArt,x:number,z:number,r:number,spin:number) {
  const y=art.floor(x,z)+.049;
  for(let i=0;i<4;i++){
    const angle=spin+i*Math.PI*.47;
    const u=x+Math.cos(angle)*r,v=z+Math.sin(angle)*r,tip=y+.14+.033*i;
    art.surface([[x-.025,y,z],[x+.025,y,z],[u,tip,v]],i%2?'#667b54':'#85926e');
  }
}

function* talab(art:SiteArt) {
  const lake=closed(survey.talab as Ring);
  const random=seededRandom(341);
  along(lake,1.17,([x,z],heading,i)=>{
    if(x<-978.3&&z<-201&&z>-260)return;
    const nx=-Math.sin(heading),nz=Math.cos(heading);
    const outer=pointInPolygon(x+.41*nx,z+.41*nz,lake)?-1:1;
    const u=x+.43*outer*nx,v=z+.43*outer*nz;
    if(pointInPolygon(u,v,lake))return;
    if(i%4!==0)reedBed(art,u,v,.12+.17*random(),random()*6.28);
    else art.rock(u,v,.19+.15*random(),.084,art.floor(u,v),granite[i%granite.length],heading);
    if(i%7===0&&z<-205)reedBed(art,u+nx*outer*.38,v+nz*outer*.38,.17,heading);
  });
  yield;
  const overlook:Ring=[[-969.9,-225.5],[-968.65,-223.61],[-967.43,-221.31],[-966.93,-218.95]];
  walk(art,overlook,.34,'#a29379',.114);
  art.lakeWalk(overlook,.114);
  for(const [x,z] of [[-995.55,-224.9],[-995.1,-208],[-993.75,-191.15]])
    poleLight(art,x,z,.61);
}

function* rukn(art:SiteArt) {
  const bank=survey.ruknLake.p as Ring;
  const promenade=survey.ruknPromenade as Ring;
  const island=survey.ruknLake.holes[0] as Ring;
  art.grade(promenade,.098,'#aea58c',[bank]);
  walk(art,promenade,.57,'#8b8c7c',.12);
  art.path(promenade,.042,.142,'#c8bda4');
  art.lakeWalk(promenade,.142);
  yield;
  railings(art,closed(bank),.19,'#bfc0ab');
  litWalk(art,promenade,2.5,-.38);
  yield;
  for(const fraction of [.11,.28,.48,.68,.89]){
    const index=Math.floor((promenade.length-1)*fraction);
    const [x,z]=promenade[index],a=promenade[index+1];
    const angle=Math.atan2(a[1]-z,a[0]-x);
    bench(art,x-Math.sin(angle)*.25,z+Math.cos(angle)*.25,angle);
  }
  yield;
  art.grade(island,.105,'#7b865d');
  art.path(closed(island),.24,.147,'#c2b594');
  along(closed(bank),.94,([x,z],heading,i)=>{
    const y=art.floor(x,z)+.104;
    art.box(x,z,.095,.042,.022,y,i%5===0?'#91aabc':lampColor,-heading,
      i%5===0?'accent-lamp':'lamp');
  });
  for(const [i,[x,z]] of [[-236.31,813.45],[-235.4,813.18],[-234.38,813.73],[-235.82,813.95]].entries()){
    art.tree(x,z,.42+i*.10,scrub[i]);
  }
  shadeGazebo(art,-224.9,803.41,.55,'#627e87');
  shadeGazebo(art,-224.09,815.42,.48,'#8c8a72');
  const seeds=seededRandom(455);
  along(promenade,.89,([x,z],heading,i)=>{
    if(i%5>0)return;
    const nx=-Math.sin(heading),nz=Math.cos(heading);
    const p:MapPoint=[x+nx*.49,z+nz*.49];
    if(!pointInPolygon(...p,bank))art.tree(...p,.26+seeds()*.28,scrub[i%scrub.length]);
  });
  signAt(art,-249.43,819.46,.48,1.83,'BUM RUKN-UD-DAULA','#5d756b');
}

function trackDistance(x:number,z:number,route:Ring) {
  let closest=Infinity;
  for(let i=1;i<route.length;i++){
    const [a,b]=route[i-1],[u,v]=route[i],dx=u-a,dz=v-b;
    const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
    closest=Math.min(closest,Math.hypot(x-a-t*dx,z-b-t*dz));
  }
  return closest;
}

function* hills(art:SiteArt) {
  const rock=survey.khajRock as Ring;
  const westShelf:Ring=[[-1098.7,-52.8],[-1096.7,-58.8],[-1090.6,-63.1],[-1084.6,-65.6],
    [-1076.7,-64.5],[-1069.7,-59.1],[-1068.0,-55.2],[-1073.7,-51.3],[-1070.7,-45.4],
    [-1072.8,-39.5],[-1076.6,-35.4],[-1082.6,-36.6],[-1086.7,-40.1],[-1090.0,-45.6],[-1096.0,-47.8]];
  const ascent:Ring=[[-1069.5,-34],[-1071,-36],[-1075,-41],[-1077.5,-45],[-1081,-49],[-1084,-51],[-1084.5,-55],[-1077,-57],[-1070,-60],[-1065,-64],[-1060,-67],[-1056,-69],[-1054,-72],[-1054.2,-77],[-1052,-79],[-1049,-80]];
  const saddle:Ring=[[-1084.5,-55],[-1089.2,-55.52],[-1090.84,-54.28],[-1093.5,-54.8],[-1095.35,-53.73]];
  art.grade(westShelf,.074,'#a39886');
  art.grade(rock,.078,'#9d9382');
  walk(art,ascent,.43,pathClay,.13);
  walk(art,saddle,.42,pathClay,.13);
  poleLight(art,-1070.45,-34.31,.54);
  poleLight(art,-1067.28,-33.54,.54);
  const rand=seededRandom(8423);
  const ridge=[rock,westShelf];
  const points=ridge.flat(),spacing=2.05;
  const west=Math.min(...points.map(p=>p[0])),east=Math.max(...points.map(p=>p[0]));
  const north=Math.min(...points.map(p=>p[1])),south=Math.max(...points.map(p=>p[1]));
  let count=0;
  for(let u=west;u<east;u+=spacing){
    for(let v=north;v<south;v+=spacing){
      const x=u+spacing*rand(),z=v+spacing*rand();
      if(!ridge.some(ring=>pointInPolygon(x,z,ring))||
        Math.min(trackDistance(x,z,ascent),trackDistance(x,z,saddle))<1.38||
        Math.hypot(x+1059.9,z+53.3)<3||
        hillShrineGrounds.some(([a,b])=>Math.hypot(x-a,z-b)<2.65))continue;
      const scale=.46+1.21*rand()*rand();
      const y=art.floor(x,z),heading=rand()*Math.PI*2;
      art.rock(x,z,scale,scale*(.27+rand()*.55),y+.035,granite[count%granite.length],heading);
      if(count%5===0){
        art.rock(x+.35,z-.23,scale*.68,scale*.38,art.floor(x+.35,z-.23)+.12,granite[(count+1)%granite.length],heading+.35);
      }
      if(++count%30===0)yield;
    }
  }
  const x=-1059.90,z=-53.30,y=art.floor(x,z);
  art.rock(x-.78,z+.54,1.90,.78,y+.02,'#8d8378',1.2);
  art.rock(x+.62,z+.42,1.58,.90,y+.12,'#a79d8d',2.0);
  art.rock(x+.16,z+.16,1.35,1.02,y+.83,'#a99f90',2.2);
  art.rock(x+.10,z-.02,1.13,.87,y+1.40,'#b0a69a',4.4);
  art.rock(x-.11,z-.21,1.03,.703,y+1.85,'#a99e91',4.7);
}

function* malkam(art:SiteArt) {
  const lake=closed(survey.malkam as Ring);
  const walkLine=survey.malkamWalk as Ring;
  const dry=(x:number,z:number,clearance:number)=>
    !pointInPolygon(x,z,lake)&&trackDistance(x,z,lake)>clearance;
  // The modeled walk replaces the two map lines. At the west road pinch point,
  // the shore offers no room for a separate paved path.
  walk(art,walkLine,.38,'#bab39d',.125);
  art.lakeWalk(walkLine,.125);
  const rand=seededRandom(365);
  along(walkLine,2.9,([x,z],heading,i)=>{
    const nx=Math.sin(heading),nz=-Math.cos(heading);
    for(const side of [1,-1]){
      const u=x+side*nx*.34,v=z+side*nz*.34;
      if(!dry(u,v,.26))continue;
      if(i%2===0)bench(art,u,v,heading);
      else poleLight(art,u,v,.44);
      break;
    }
  });
  along(walkLine,1.46,([x,z],heading,i)=>{
    if(x<-846&&z>-160&&z<-113)return;
    const nx=Math.sin(heading),nz=-Math.cos(heading);
    for(const side of [1,-1]){
      const u=x+side*nx*.82,v=z+side*nz*.82;
      if(!dry(u,v,.45)||trackDistance(u,v,walkLine)<.52)continue;
      if(i%3!==0)art.tree(u,v,.47+rand()*.39,scrub[i%scrub.length],i%8===2);
      break;
    }
    const u=x-nx*.44,v=z-nz*.44;
    if(i%4===0&&dry(u,v,.24))reedBed(art,u,v,.23,heading);
  });
  yield;
  const deck=yard(art,-815.08,-135.7,.75);
  const top=deck.grade(0,0)+.21;
  deck.box(0,0,1.21,.67,.09,top-.09,'#ad976f');
  const viewLine:Ring=[deck.at(-.59,-.28),deck.at(-.59,.30),deck.at(.53,.30)];
  railings(art,viewLine,.14,'#a5a48d');
  walk(art,[[-813.47,-137.27],[-814.0,-136.79],deck.at(.45,-.22)],.29,'#bab39d',.125);
  art.glow(...deck.at(-.27,.12),top+.14,2.2,2.9);
  shadeGazebo(art,-831.4,-153.5,.54,'#809084');
  shadeGazebo(art,-830.35,-152.83,.62,'#8e8975');
  signAt(art,-843.93,-160.74,1.43,1.34,'MALKAM CHERUVU','#5c7364');
}

export const westLandscapeBuilders: Record<WestLandscapeKey,(art:SiteArt)=>Generator> = {
  'west-landscape:talab':talab,
  'west-landscape:rukn':rukn,
  'west-landscape:hills':hills,
  'west-landscape:malkam':malkam,
};

