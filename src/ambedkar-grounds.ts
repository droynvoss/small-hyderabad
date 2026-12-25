import { pointInPolygon, seededRandom } from './geo.mjs';
import type { Yard } from './heritage-district-kit';
import { buildFrontage } from './landmark-boundaries';
import { oval, type Ring, type SiteArt } from './site-model-kit';

// The memorial occupies the strip between the NTR Marg service lane and the
// garden railway. The garden fence meets these corners, without a second wall.
export const westJoin:Ring[number]=[19.55,-88.41],eastJoin:Ring[number]=[37.85,-99.45];
const north:Ring=[[20.18,-101.86],[25.13,-100.55],[26.83,-100.1],[34.71,-99.61],[35.99,-99.55],eastJoin];
const perimeter:Ring=[...north,[37.85,-92.93],[35.38,-92.04],[33.52,-90.58],
  [31.15,-90.41],[29.33,-90.03],[27.91,-89.17],[26.45,-88.81],[25.08,-88.57],
  [23.42,-87.84],[21.87,-87.52],westJoin,[19.69,-95.02]];

function clearOf(x:number,z:number,points:Ring,r:number){
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i],dx=c-a,dz=d-b;
    const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
    if((x-a-dx*t)**2+(z-b-dz*t)**2<r*r)return false;
  }
  return true;
}

export function* memorialGardens(art:SiteArt,s:Yard){
  const stone='#dec6a4',gold='#edcf97',iron='#39595b';
  const [cx,cz]=s.at(0,0);
  art.grade(perimeter,.027,'#99b877');
  yield* buildFrontage(art,[[north[2],north[3]],[...perimeter.slice(4),north[0],north[1]]],
    {masonry:'#c5916f',cap:stone,iron,base:.102,rail:.16,pitch:.85,picketSpacing:.065});

  // Align the main opening with the sculpture, and the secondary entrance
  // with the east promenade. Both thresholds extend to the service pavement.
  for(const [a,b] of [[north[1],north[2]],[north[3],north[4]]]){
    for(const [x,z] of [a,b]){
      const h=art.floor(x,z);
      art.box(x,z,.19,.19,.46,h,'#b77d58');
      art.box(x,z,.23,.23,.054,h+.46,stone);
      art.cylinder(x,z,.061,.062,h+.514,gold,8,.049,'lamp');
    }
  }
  const paths:{line:Ring;width:number}[]=[];
  function walk(line:Ring,width=.34){
    paths.push({line,width});
    art.path(line,width,.043+paths.length*.0015,'#dac5a3');
  }
  walk([s.at(0,8.53),s.at(0,7.06)],1.31);
  walk([[35.35,-99.94],[35.35,-93.52],[32.72,-91.55],[30.24,-91.55],[29.31,-91.94]],.57);
  walk([[35.35,-95.45],[32.66,-95.45],[30.88,-95.36],s.at(-1.24,2.96)],.51);
  walk([[35.35,-98.58],[32.12,-98.58],[30.62,-97.46],s.at(-1.73,5.22)]);
  walk([[32.66,-95.45],[32.12,-96.48],[32.12,-98.58]]);
  walk([[32.66,-95.45],[32.66,-93.42],[31.47,-91.55]]);
  walk([s.at(1.25,2.94),[21.42,-94.81],[20.85,-93.51],[20.85,-90.26],
    [21.8,-89.37],[23.37,-89.37],[24.37,-90.12]],.46);
  walk([[21.42,-94.81],[21.42,-98.51],[22.26,-99.36],[23.44,-99.36],s.at(1.78,6.33)]);
  walk([[21.42,-96.69],s.at(1.78,4.11)]);
  art.grade(oval(cx,cz,3.35,3.31,64),.063,'#c9ad88');
  art.grade(oval(cx,cz,3.22,3.18,64),.068,stone);
  art.grade(s.rectangle(0,5.11,3.97,4.6),.072,stone);
  // Three shallow fountain trays with inlaid rims. The water and highlights
  // share the paving batch so these small basins need no separate lake pass.
  for(const v of [4.08,5.12,6.16]){
    art.grade(s.rectangle(0,v,.99,.96),.080,'#ad7959');
    art.grade(s.rectangle(0,v,.89,.86),.086,'#82c5c4');
    art.grade(s.rectangle(0,v,.74,.70),.092,'#53a1b1');
    const [x,z]=s.at(0,v),h=art.floor(x,z);
    art.cylinder(x,z,.122,.029,h+.097,'#a6dfd7',12,.15);
    art.cylinder(x,z,.045,.162,h+.119,'#d5f4e9',7,.014);
  }
  for(const side of [-1,1]){
    const u=side*1.47;
    art.grade(s.rectangle(u,5.12,.13,3.26),.082,'#bf8c67');
    for(const v of [3.68,4.2,4.72,5.24,5.76,6.28,6.8])
      art.grade(s.rectangle(u,v,.37,.27),.088,'#f1dbb7');
    for(const v of [3.97,5.13,6.29]){
      const bed=side*.85;
      art.grade(s.rectangle(bed,v,.51,1.04),.082,'#628246');
      for(let k=-2;k<=2;k++){
        const [x,z]=s.at(bed,v+k*.185);
        art.rock(x,z,.163,.114,art.floor(x,z)+.11,k%2?'#81a539':'#648435',.42,'canopy');
        art.rock(x+.058*side,z,.082,.061,art.floor(x,z)+.231,k%2?'#ffaf43':'#da5760',0,'canopy');
      }
    }
  }
  yield;
  // Low planting follows the circular podium, leaving each radial walk open.
  const borders:Ring[]=[];
  for(const [start,end] of [[-2.52,-2.23],[-.72,-.29],[-.15,.01],[2.55,3.57]]){
    const arc:Ring=[];
    for(let j=0;j<=12;j++){
      const a=start+(end-start)*j/12;
      arc.push([cx+3.61*Math.cos(a),cz+3.61*Math.sin(a)]);
    }
    borders.push(arc);
    art.path(arc,.32,.041,'#6c903e');
    for(const [j,[x,z]] of arc.entries()){
      art.rock(x,z,.179,.144,art.floor(x,z)+.095,j%2?'#62843c':'#789842',j,'canopy');
      if(j%2===0)art.rock(x,z,.119,.073,art.floor(x,z)+.238,j%4?'#f59253':'#e8c05b',j,'canopy');
    }
  }
  // Keep a low rockery and paired palms beside the entrance vista.
  const occupied:{x:number;z:number;r:number}[]=[];
  for(const side of [-1,1])for(const v of side>0?[4.95,5.75]:[4.16,6.04]){
    const [x,z]=s.at(side*2.37,v);
    art.tree(x,z,.71,'#618645',true,'canopy');
    occupied.push({x,z,r:.36});
  }
  for(const [x,z,angle] of [[22.01,-93.23,.32],[30.97,-93.5,-.49],[33.98,-96.82,.19]]){
    art.grade(oval(x,z,.69,.47,16),.037,'#799958');
    for(let i=0;i<5;i++){
      const a=i*2.4+angle;
      art.rock(x+Math.cos(a)*i*.109,z+Math.sin(a)*i*.069,.28-i*.024,.31-i*.04,
        art.floor(x,z)+.068,['#a18b76','#c2a384','#977767'][i%3],a);
    }
    occupied.push({x,z,r:.62});
  }
  for(const [x,z,angle] of [[21.25,-91.55,1.57],[21.83,-97.58,1.57],[31.16,-95.93,0],
    [34.16,-95.91,0],[35.92,-96.72,1.57],[30.85,-92.08,0]]){
    const y=art.floor(x,z);
    art.box(x,z,.39,.114,.04,y+.093,'#9c5942',angle);
    for(const end of [-.14,.14])art.box(x+Math.cos(angle)*end,z-Math.sin(angle)*end,.045,.102,.08,y+.018,iron,angle);
    occupied.push({x,z,r:.23});
  }
  yield;

  // Stable, one-time packing. Test the full crown against the railings,
  // paths, beds and lights instead of only keeping trunks off the paving.
  const random=seededRandom(140423),edge=[...perimeter,perimeter[0]];
  const greens=['#396d50','#547a3f','#687f39','#396c50','#657f37','#3c7348'];
  for(let i=0;i<1750;i++){
    if(i%192===0)yield;
    const x=19.55+random()*18.3,z=-101.86+random()*14.34;
    const height=i<490?.78+random()*.59:.41+random()*.42,r=height*.44;
    if(!pointInPolygon(x,z,perimeter)||Math.hypot(x-cx,z-cz)<3.57+r||
      (x>23.44-r&&x<28.91+r&&z<-95.28)||!clearOf(x,z,edge,r+.11)||
      paths.some(({line,width})=>!clearOf(x,z,line,width/2+r+.074))||
      borders.some(arc=>!clearOf(x,z,arc,r+.19))||
      occupied.some(p=>(p.x-x)**2+(p.z-z)**2<(p.r+r)**2))continue;
    occupied.push({x,z,r});
    const tint=greens[i%greens.length];
    art.tree(x,z,height,tint,false,'canopy');
    if(height>.72){
      const y=art.floor(x,z);
      for(let k=0;k<3;k++){
        const a=i*2.4+k*2.094;
        art.rock(x+r*.48*Math.cos(a),z+r*.48*Math.sin(a),r*.51,height*.23,
          y+height*(.58+k*.084),k===2?'#61803c':tint,a,'canopy');
      }
    }
    art.grade(oval(x,z,r*.95,r*.81,8),.034,'#79964f');
  }
}
