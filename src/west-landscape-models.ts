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
  // Follow the western bund between the mapped waterline and the two carriageways.
  const bund:Ring=[[-985.53,-245.38],[-986.48,-241.33],[-987.75,-237.03],
    [-989.67,-231.14],[-991.81,-225.46],[-992.89,-222.46],[-993.23,-219.57],
    [-992.84,-215.54],[-992.11,-210.88],[-991.57,-206.54],[-991.11,-201.7],
    [-990.37,-196.18],[-989.98,-190.27]];
  const bank:Ring=bund.map(([x,z])=>[x+.4,z]);
  art.path(bund,.83,.073,'#969779');
  walk(art,bund,.385,palePaving,.117);
  art.lakeWalk(bund,.117);
  railings(art,[bank[0],[-985.43,-244.08]],.151);
  railings(art,[[-985.78,-243.03],[-985.99,-242.01]],.151);
  railings(art,[[-986.44,-240.08],...bank.slice(2,8)],.151);
  railings(art,bank.slice(9),.151);
  const spur:Ring=[bund[8],[-990.44,-211.8],[-988.95,-212.55],[-987.54,-212.67],[-985.97,-213.09]];
  const northGarden:Ring=[bund[1],[-984.99,-240.52],[-982.6,-240.07],[-980.12,-241.05],
    [-980.38,-242.61],[-981.94,-243.43],[-984.02,-243.76],[-986.02,-243.56]];
  walk(art,spur,.34,pathClay,.113);
  art.lakeWalk(spur,.113);
  for(const [x,z,r] of [[-984.37,-241.03,1.62],[-984.07,-239.48,1.33],[-990.67,-214.25,1.42],
    [-989.57,-210.05,1.54],[-988.78,-207.16,1.19],[-989.26,-202.76,.98]]){
    art.grade(oval(x,z,r,r*.77,13),.052,'#82905b');
    for(let i=0;i<6;i++){
      const a=i*2.4,d=r*(.25+.12*i);
      const u=x+Math.cos(a)*d,v=z+Math.sin(a)*d*.72;
      if(pointInPolygon(u,v,lake)||Math.min(trackDistance(u,v,bund),trackDistance(u,v,spur),trackDistance(u,v,northGarden))<.52)continue;
      art.tree(u,v,.72+random()*.57,scrub[i%4],i===2,'canopy');
    }
  }
  yield;
  for(const [x,z,turn] of [[-986.39,-239.65,1.87],[-991.81,-214.16,1.45],[-991.09,-208.51,1.45]]){
    const q=yard(art,x,z,turn);
    art.grade(q.rectangle(0,0,1.46,.79),.109,'#bcaa8f');
    for(const u of [-.41,.41])bench(art,...q.at(u,.17),turn);
    poleLight(art,...q.at(0,.29),.56);
  }
  // Leave the narrowest stretch open, where road and water almost meet.
  for(const [x,z] of [bund[1],bund[3],bund[6],bund[8],bund[10],bund[11]])poleLight(art,x-.25,z,.54);
  const overlook:Ring=[[-969.9,-225.5],[-968.65,-223.61],[-967.43,-221.31],[-966.93,-218.95]];
  walk(art,overlook,.34,'#a29379',.114);
  art.lakeWalk(overlook,.114);
  walk(art,northGarden,.28,pathClay,.112);
  art.lakeWalk(northGarden,.112);
  for(const [x,z] of [[-981.3,-241.7],[-982.25,-242.16],[-981.15,-240.07],[-983.37,-241.6],[-984.15,-242.33]]){
    art.tree(x,z,.89,'#567747',false,'canopy');
  }
  const eastBank:Ring=[[-971.8,-232.32],[-970.36,-227.36],[-969.61,-223.25],[-969.98,-220.23],
    [-971.19,-217.84],[-970.77,-213.89],[-970.29,-207.72],[-969.97,-205.83],
    [-970.53,-201.39],[-970.94,-196.15],[-971.54,-191.42]];
  along(eastBank,.53,([x,z],a,i)=>{
    const u=x+random()*.55,v=z+random()*.16;
    // Leave a gap for the east-bank buildings and their approach.
    if((v>-230.1&&v<-226.5)||(v>-206.1&&v<-203.36)||pointInPolygon(u,v,lake)||trackDistance(u,v,overlook)<.64)return;
    if(i%3===0)reedBed(art,u,v,.19,a);
    else art.tree(u,v,.52+random()*.63,scrub[i%4],false,'canopy');
  });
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
  const ascent:Ring=[[-1069.5,-34],[-1071,-36],[-1074.95,-39.5],[-1076.87,-42.24],[-1077.5,-45],
    [-1081.39,-48.62],[-1084.15,-50.77],[-1085.96,-52.27],[-1086.11,-54.71],[-1084.5,-55],[-1077,-57],[-1070,-60],[-1065,-64],[-1060,-67],[-1056,-69],[-1054,-72],[-1054.2,-77],[-1052,-79],[-1049,-80]];
  const saddle:Ring=[[-1086.11,-54.71],[-1089.2,-55.52],[-1090.84,-54.28],[-1093.5,-54.8],[-1095.35,-53.73]];
  art.grade(westShelf,.074,'#a39886');
  art.grade(rock,.078,'#9d9382');
  walk(art,ascent,.43,pathClay,.13);
  walk(art,saddle,.42,pathClay,.13);
  art.lakeWalk(ascent,.13);
  art.lakeWalk(saddle,.13);
  // Low vegetation sits in the lee of outcrops, leaving the ridge paths exposed.
  const pockets=seededRandom(1225);
  for(const route of [ascent,saddle]){
    for(let i=1;i<route.length-1;i++){
      const [x,z]=route[i],angle=Math.atan2(route[i+1][1]-z,route[i+1][0]-x);
      const q=yard(art,x,z,angle);
      for(let j=0;j<6;j++){
        const [u,v]=q.at(pockets()*1.36-.68,(i%2?1:-1)*(.57+pockets()*.52));
        if(Math.min(trackDistance(u,v,ascent),trackDistance(u,v,saddle))<.47||
          hillShrineGrounds.some(([a,b])=>Math.hypot(u-a,v-b)<2.65))continue;
        if(j===0)art.tree(u,v,.57+pockets()*.25,scrub[i%4],false,'canopy');
        else art.rock(u,v,.086+pockets()*.14,.073+pockets()*.106,art.floor(u,v)+.075,
          j%3?scrub[(i+j)%4]:granite[i%5],angle);
      }
      if(i%5===0)yield;
    }
  }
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

// Retain the regional water surface. These short survey runs follow the dry
// side of the mapped banks, with gaps for streets, outfalls and the sluice.
function* wetland(art:SiteArt,runs:Ring[],seed:number){
  const random=seededRandom(seed);
  for(const run of runs){
    along(run,1.15,([x,z],a,i)=>{
      const nx=-Math.sin(a),nz=Math.cos(a);
      if(random()<.18)return;
      const r=.14+random()*.18;
      if(i%5===0)art.rock(x+nx*.18,z+nz*.18,r,.11,art.floor(x,z)+.028,granite[i%4],a);
      else for(let j=0;j<3;j++){
        const t=(j-1)*.3,k=.11+random()*.29;
        reedBed(art,x+nx*k+nz*t,z+nz*k-nx*t,r,a+random()*3);
      }
      if(i%4===1){
        const k=.87+.49*random();
        art.tree(x+nx*k,z+nz*k,.82+random()*.65,scrub[i%3],false,'canopy');
      }
    });
    yield;
  }
}

function plantedVerge(art:SiteArt,line:Ring,width:number){
  art.path(line,width,.046,'#819565');
  along(line,.85,([x,z],a,i)=>{
    const shift=width*.23*Math.sin(i*2.11),u=x-Math.sin(a)*shift,v=z+Math.cos(a)*shift;
    if(i%4!==2)art.tree(u,v,.93+.25*Math.sin(i*1.72),scrub[i%4],false,'canopy');
    for(const s of [-1,1]){
      const px=x+s*Math.sin(a)*width*.31,pz=z-s*Math.cos(a)*width*.31;
      art.rock(px,pz,.14+i%3*.036,.18,art.floor(px,pz)+.04,i%2?'#6e894f':'#566f47',a);
    }
  });
}

function* bundWalk(art:SiteArt,route:Ring,side:number,narrow=false){
  const width=narrow?.29:.42;
  art.path(route,width+.18,.073,'#9e957e');
  walk(art,route,width,'#d4bc98',.105);
  art.lakeWalk(route,.105);
  const fence:Ring=route.map(([x,z],i)=>{
    const [a,b]=route[Math.max(0,i-1)],[c,d]=route[Math.min(i+1,route.length-1)];
    const scale=side*(width/2+.06)/Math.hypot(c-a,d-b);
    return [x+(d-b)*scale,z-(c-a)*scale];
  });
  railings(art,fence,.14,'#7c8270');
  yield;
  along(route,2.6,([x,z],a,i)=>{
    const dx=-side*Math.sin(a),dz=side*Math.cos(a),k=narrow?.207:.41;
    if(!narrow&&i%3===1)bench(art,x+dx*k,z+dz*k,a);
    else if(i%3===0)poleLight(art,x+dx*k,z+dz*k,.49);
    if(!narrow){
      const t=.93+.17*Math.sin(i);
      art.tree(x+dx*t,z+dz*t,.87+.22*Math.cos(i),scrub[i%4],i%6===1,'canopy');
    }
  });
  yield;
}

function* nallagandla(art:SiteArt){
  const west:Ring=[[-1614.93,-730.44],[-1611.18,-732.12],[-1608.36,-729.94],[-1604.07,-728.11],
    [-1603.45,-727.09],[-1603.11,-723.84],[-1603.9,-717.27],[-1605.32,-713.41],[-1606.49,-712.14],
    [-1607.77,-711.83],[-1611.09,-709.26],[-1611.75,-707.89],[-1612,-705.91],[-1611.29,-697.62],
    [-1610.62,-695.29],[-1609.58,-694.07],[-1608.59,-693.69],[-1608.19,-692.97]];
  yield* bundWalk(art,west,1);
  plantedVerge(art,[[-1606.49,-727.87],[-1605.37,-726.91],[-1605.13,-725.83]],.98);
  plantedVerge(art,[[-1605.42,-723.97],[-1605.87,-719.66],[-1607.15,-716.74],[-1608.14,-715.12]],1.82);
  plantedVerge(art,[[-1610.03,-711.59],[-1612.83,-709.57],[-1613.77,-706.97],[-1613.42,-702.62]],1.05);
  const north:Ring=[[-1595.07,-753.12],[-1591.21,-753.39],[-1575.98,-753.28]];
  yield* bundWalk(art,north,1,true);
  walk(art,[west[2],[-1610.49,-729.38],[-1613.42,-728.94]],.34,pathClay);
  walk(art,[west[8],[-1607.47,-713.45],[-1609.71,-715.68]],.34,pathClay);
  shadeGazebo(art,-1606.08,-725.39,.69,'#718477');
  walk(art,[west[5],[-1604.72,-724.53],[-1605.69,-725.14]],.29);
  signAt(art,-1612.53,-729.45,.25,1.63,'NALLAGANDLA');
  yield* wetland(art,[
    [[-1599.87,-669.92],[-1598.56,-670.04],[-1596.03,-671.15],[-1595.17,-670.86],[-1593.52,-671.49],[-1589.96,-675.28],[-1587.91,-675.16],[-1585.02,-674.28],[-1584.05,-674.48],[-1580.46,-680.76],[-1580.92,-682.77],[-1580.39,-684.68],[-1582.64,-686.59],[-1582.75,-687.75]],
    [[-1577.55,-690.13],[-1576.98,-690.35],[-1575.9,-691.64],[-1575.74,-692.31],[-1576.23,-694.29],[-1573.89,-697.04],[-1573.37,-699.1],[-1573.11,-702.62],[-1573.54,-703.48],[-1574.63,-703.83],[-1576.61,-703.58]],
    [[-1579.68,-705.6],[-1578.44,-707.18],[-1571.73,-710.68],[-1571.3,-712.55],[-1565.26,-713.3],[-1562.59,-717.83],[-1561.56,-720.45],[-1561.7,-721.9],[-1560.96,-723.21]],
    [[-1559.68,-724.07],[-1558.81,-726.23],[-1557.2,-726.86],[-1553.11,-735.26],[-1551.55,-737.47],[-1551.48,-738.12],[-1557.64,-738.58],[-1559.28,-738.91],[-1560.42,-739.56],[-1561.09,-741.36]],
  ],417);
}

function* gangaram(art:SiteArt){
  const route:Ring=[[-1453.82,-1089.96],[-1454.39,-1086.63],[-1456.31,-1083.48],[-1457.09,-1070.39],
    [-1454.36,-1055.08],[-1452.78,-1050.39],[-1451.8,-1048.66],[-1451.66,-1047.71],
    [-1452.04,-1044.91],[-1451.66,-1042.89],[-1450.73,-1040.15],[-1448.79,-1036.13],
    [-1450.19,-1032.09],[-1450.24,-1030.46],[-1449.8,-1028.82]];
  // Leave the rail open at the stone steps and join the neighbourhood lanes.
  yield* bundWalk(art,route.slice(0,5),1);
  yield* bundWalk(art,route.slice(5),1);
  const landing=yard(art,-1453.57,-1052.73,1.26);
  walk(art,[route[4],route[5]],.45,palePaving,.105);
  walk(art,[landing.at(0,0),landing.at(0,2.38),[-1457.19,-1051.58],[-1458.43,-1052.35],[-1458.43,-1056.37]],.35);
  for(let i=0;i<5;i++){
    const v=-.29-i*.145,y=landing.grade(0,v);
    landing.box(0,v,2.74-i*.11,.157,.28-.031*i,y-.096,'#b4a589');
  }
  for(const s of [-1,1]){
    const x=s*1.4;
    art.beam(landing.point(x,-.17,landing.grade(x,-.17)+.33),landing.point(x,-.92,landing.grade(x,-.92)+.18),.029,'#6d756a');
    for(const v of [-.17,-.92])landing.box(x,v,.031,.031,v<-.5?.18:.33,landing.grade(x,v),'#6d756a');
  }
  plantedVerge(art,[[-1459.1,-1075.22],[-1459.12,-1070.33],[-1457.96,-1064.24]],1.47);
  plantedVerge(art,[[-1457.14,-1060.22],[-1456.42,-1056.08],[-1455.58,-1053.61]],1.28);
  plantedVerge(art,[[-1454.18,-1049.52],[-1454.24,-1045.11],[-1453.17,-1040.63],[-1451.62,-1036.71]],1.64);
  plantedVerge(art,[[-1451.81,-1035.17],[-1452.49,-1031.21],[-1452.22,-1028.76]],1.41);
  shadeGazebo(art,-1457.67,-1062.18,.63,'#9d7458');
  walk(art,[[-1455.64,-1062.3],[-1457.24,-1062.19]],.33);
  signAt(art,-1456.54,-1050.77,-.31,1.58,'GANGARAM');
  yield* wetland(art,[
    [[-1392.9,-1041.32],[-1393.44,-1043.66],[-1395.72,-1045.74],[-1395.75,-1046.25],[-1395.66,-1046.99],[-1395.06,-1047.73],[-1394.1,-1047.9],[-1392.27,-1047.25],[-1390.08,-1047.36],[-1389.34,-1047.81],[-1388.31,-1055.1],[-1388.83,-1056.56],[-1389.91,-1057.87],[-1391.67,-1059.01],[-1394.72,-1059.55],[-1396.89,-1059.49],[-1398,-1058.09],[-1395.49,-1056.7],[-1395.26,-1056.27],[-1395.55,-1054.85],[-1395.92,-1054.08],[-1396.83,-1053.59],[-1398.91,-1053.2],[-1400.31,-1053.37],[-1403.7,-1054.93],[-1408.94,-1056.7],[-1414.41,-1062.94]],
    [[-1421.87,-1078.2],[-1422.84,-1079.2],[-1427.14,-1080.65],[-1427.88,-1080.51],[-1429.5,-1079.14],[-1430.36,-1078.88],[-1435.34,-1079.94],[-1438.3,-1079.02],[-1441.12,-1079],[-1444.94,-1080.25],[-1445.11,-1080.99],[-1444.6,-1081.73],[-1441.52,-1083.95],[-1439.83,-1084.73],[-1437.65,-1084.66]],
    [[-1426.31,-1106.02],[-1426.48,-1106.87],[-1427.25,-1107.53],[-1431.41,-1107.67],[-1433.38,-1106.33],[-1436.11,-1105.71],[-1438.56,-1106.67],[-1441.47,-1108.84],[-1442.32,-1108.84],[-1443.35,-1107.98],[-1447.68,-1101.78],[-1452.29,-1097.39],[-1452.69,-1096.48]],
  ],721);
}

function* foxBund(art:SiteArt){
  // The pump-house bridge and sluice have their own close-up model.
  const west:Ring=[[9,-1313.94],[13.65,-1311.57],[22,-1308.22],[32.78,-1303.96],[39.79,-1301.17],
    [45.74,-1298.31],[52.74,-1295.56],[54.51,-1294.78]];
  const east:Ring=[[70,-1288.29],[73.79,-1286.75],[78.79,-1284.79],[84.7,-1282.32],[93.14,-1277.18]];
  yield* bundWalk(art,west,1,true);
  yield* bundWalk(art,east,1,true);
  for(const [x,z] of [[19,-1309.4],[34,-1303.46],[49,-1297.03],[76,-1285.88],[88,-1280.3]]){
    const q=yard(art,x,z,.41);
    art.grade(q.rectangle(0,.45,1.45,.59),.08,'#b1a78c');
    bench(art,...q.at(0,.56),.41);
    poleLight(art,...q.at(-.55,.51),.49);
  }
  // Plant the landward side of the existing bund road.
  plantedVerge(art,[[13,-1310.55],[26,-1304.82],[37,-1299.96],[48,-1295.03],[53,-1292.81]],.88);
  plantedVerge(art,[[72,-1284.32],[79,-1281.1],[88,-1277.05]],.79);
  walk(art,[west[6],[53.18,-1294.1]],.29,pathClay);
  walk(art,[east[0],[70.45,-1287.09]],.29,pathClay);
  yield* wetland(art,[
    [[-41.6,-1408.1],[-38.12,-1403.54],[-38.52,-1400.01],[-37.61,-1397.62],[-35.9,-1395.74],[-31,-1393.97],[-29.52,-1393.01],[-28.66,-1391.87],[-27.64,-1387.48],[-27.3,-1380.54],[-24.33,-1376.09],[-23.99,-1374.73],[-22.74,-1373.36],[-20.23,-1371.6],[-19.09,-1369.03],[-18.41,-1364.36]],
    [[-20.46,-1358.04],[-21.09,-1350.98],[-20.86,-1346.6],[-22.11,-1341.87],[-27.75,-1341.07],[-28.55,-1340.16],[-28.55,-1339.59],[-26.33,-1337.71],[-24.22,-1334.87],[-22.63,-1333.78],[-19.26,-1332.76],[-17.27,-1331.39],[-15.68,-1329.86],[-14.08,-1326.55],[-11.92,-1324.73]],
    [[65.28,-1417.49],[63.63,-1415.61],[52.18,-1371.6],[29.5,-1366.19],[13.38,-1375.47],[13.15,-1376.15],[13.38,-1377.06],[16.86,-1383.61]],
    [[16.91,-1384.75],[16.4,-1385.66],[11.95,-1387.54],[7.68,-1390.9],[5.8,-1395.97],[-3.71,-1402.8],[-5.19,-1405.76],[-6.45,-1410.49],[-7.98,-1412.31],[-11.12,-1413.22],[-23.48,-1414.19],[-28.27,-1415.04]],
  ],534);
}

export const westLandscapeBuilders: Record<WestLandscapeKey,(art:SiteArt)=>Generator> = {
  'west-landscape:fox':foxBund,
  'west-landscape:nallagandla':nallagandla,
  'west-landscape:gangaram':gangaram,
  'west-landscape:talab':talab,
  'west-landscape:rukn':rukn,
  'west-landscape:hills':hills,
  'west-landscape:malkam':malkam,
};

