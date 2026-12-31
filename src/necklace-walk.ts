import { necklaceWalks, type WalkName } from './necklace-walk-layout';
import { yard } from './heritage-district-kit';
import { oval, type Point3, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const paving=.101,iron='#2c423e';
type Bank='north'|'south'|'west';
const sections:Record<Bank,WalkName[]>={
  north:['east','park','bridge'],
  west:['jalavihar','entrance','lakePark','gardens','west','plaza','rotary'],
  south:['ghat'],
};

// Half-widths tighten by the ticket windows, gate piers and the inlet.
function width(name:WalkName,i:number){
  if(name==='park')return i>=5&&i<=8?.142:i>=17&&i<=19?.151:.21;
  if(name==='bridge')return i>=2&&i<=4?.126:i>=13?.16:.238;
  if(name==='gardens')return i<8?.145:i>=13?.18:.258;
  if(name==='east')return i>15?.158:.251;
  if(name==='ghat')return .209;
  if(name==='west')return i>=16?.178:.256;
  if(name==='plaza'||name==='rotary')return .233;
  return .164;
}

// Shared mitres keep the contrasting granite bands continuous around bends.
function* pavingRun(art:SiteArt,name:WalkName,bank:Bank){
  const garden=bank==='north',memorial=bank==='south';
  const border=garden?'#9a5545':memorial?'#a4876a':'#a8765b';
  const stone=garden?'#dbc7a4':memorial?'#e0d2bc':'#d0bda2';
  const joint=garden?'#99664c':memorial?'#706866':'#805954';
  let chain=0;
  const path=necklaceWalks[name];
  const normal=(a:MapPoint,b:MapPoint):MapPoint=>{
    const d=Math.hypot(b[0]-a[0],b[1]-a[1]);
    return [(b[1]-a[1])/d,(a[0]-b[0])/d];
  };
  const stations=path.map(([x,z],i)=>{
    const a=normal(path[Math.max(0,i-1)],path[Math.max(1,i)]);
    const b=normal(path[Math.min(path.length-2,i)],path[Math.min(path.length-1,i+1)]);
    const scale=width(name,i)/(1+a[0]*b[0]+a[1]*b[1]);
    return (s:number):MapPoint=>[x+(a[0]+b[0])*scale*s,z+(a[1]+b[1])*scale*s];
  });
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i];
    const strip=(lo:number,hi:number,color:string)=>art.grade([a(lo),a(hi),b(hi),b(lo)],paving,color);
    strip(-1,-.8,border);
    strip(-.8,.69,stone);
    strip(.69,.78,joint);
    strip(.78,1,'#e5d4b2');
    // Keep the rhythm through curves. Interpolate the same cross-sections
    // as the paving so even the narrowest gate has no overhanging stones.
    const start=a(0),end=b(0),length=Math.hypot(end[0]-start[0],end[1]-start[1]);
    const tile=(s:number,lateral:number):Point3=>{
      const [x,z]=a(lateral),[u,v]=b(lateral);
      const px=x+(u-x)*s/length,pz=z+(v-z)*s/length;
      return [px,art.floor(px,pz)+paving+.004,pz];
    };
    const accents:Point3[][]=[];
    const pitch=garden?.66:memorial?1.34:1.68;
    for(let s=pitch-chain%pitch;s<length-.072;s+=pitch){
      if(s<.072)continue;
      if(garden){
        accents.push([tile(s-.023,-.99),tile(s-.023,-.51),tile(s+.023,-.51),tile(s+.023,-.99)]);
      }else{
        for(const side of [-1,1]){
          const t=side*.53-.05;
          accents.push([tile(s-.059,t),tile(s,t+.15),tile(s+.059,t),tile(s,t-.15)]);
        }
        if(memorial)accents.push([tile(s-.013,-.42),tile(s-.013,.32),tile(s+.013,.32),tile(s+.013,-.42)]);
      }
    }
    if(accents.length)art.surfaces(accents,garden?'#f3d396':joint,'ground');
    chain+=length;
    if(i%6===0)yield;
  }
}

// Each point lies in a wider verge, outside the through lane. Positive v
// faces the road. The seat backs face away from the water.
const bays:Record<Bank,number[][]>={
  north:[
    [227.82,-285.77,-2.35],[225.94,-287.66,-2.35],[224.02,-289.56,-2.41],
    [222.04,-291.34,-2.41],[220.05,-293.13,-2.41],[218.07,-294.91,-2.41],
    [216.08,-296.7,-2.41],[214.1,-298.49,-2.41],[212.23,-300.28,-2.25],
    [210.56,-302.36,-2.25],[208.89,-304.45,-2.25],[206.75,-306.21,-2.51],
    [204.59,-307.78,-2.51],[202.43,-309.35,-2.51],[200.16,-310.97,-2.78],
    [197.66,-311.9,-2.78],[195.16,-312.84,-2.78],[192.66,-313.78,-2.78],
    [190.16,-314.72,-2.78],[187.66,-315.66,-2.78],[185,-316.36,-2.99],
    [182.36,-316.76,-2.99],[180.03,-317.8,-2.85],[177.48,-318.58,-2.85],
    [174.92,-319.36,-2.85],[172.37,-320.13,-2.85],[169.81,-320.91,-2.85],
    [167.34,-321.79,-2.76],[164.76,-322.68,-2.9],[162.31,-323.42,-2.68],
    [154.59,-325.14,-2.89],[151.99,-325.83,-2.82],[146.91,-327.5,-2.82],
    [81.69,-353.54,-2.6],[79.41,-354.93,-2.6],[77.12,-356.12,-2.78],
    [74.63,-357.07,-2.78],[72.13,-358.01,-2.78],[69.68,-359.17,-2.7],
    [67.27,-360.32,-2.7],[64.95,-361.39,-2.93],[62.41,-361.6,3.12],
    [59.83,-361.31,2.96],[43.99,-358.09,2.94],[33.65,-355.56,2.87],
    [31.16,-354.81,2.73],[28.71,-353.75,2.73],[26.39,-352.57,2.61],
    [22.05,-349.56,2.49],[20.21,-347.73,2.33],[18.5,-345.73,2.25],
    [16.82,-343.66,2.25],[15.27,-341.53,2.17],[13.77,-339.32,2.17],
    [12.34,-337.12,2.08],[9.75,-332.45,2.08],[8.46,-330.11,2.08],[7.16,-327.78,2.08],
  ],
  west:[
    [-27.76,-260.41,1.53],[-27.65,-257.74,1.53],[-27.55,-255.08,1.53],
    [-26.54,-252.44,1.53],[-26.49,-249.76,1.55],[-25.36,-237.87,.83],
    [-21.64,-231.01,1.28],[-20.81,-228.47,1.28],[-20.05,-225.91,1.28],
    [-19.28,-223.35,1.28],[-18.52,-220.79,1.28],[-17.54,-218.41,1.09],
    [-16.22,-216.25,.83],[-14.31,-214.5,.66],[-12.21,-212.83,.68],
    [-9.86,-211.92,.36],[-7.37,-210.98,.36],[-4.87,-209.93,.46],
    [-2.59,-208.36,.7],[-.55,-206.63,.7],[.33,-203.89,1],
    [4.96,-177.25,1.4],[5.42,-174.62,1.4],[5.87,-171.98,1.4],
    [6.4,-169.35,1.35],[7.87,-166.94,1.35],[6.43,-146.08,2.67],
    [6.62,-143.31,1.56],[6.37,-140.5,1],[9.67,-136.22,.82],
    [11.41,-134.27,.95],[13,-132.12,.92],[14.36,-129.92,1.09],
    [15.25,-127.5,1.27],[15.88,-125,1.46],[15.73,-122.5,1.79],
  ],
  south:[[16.07,-110.6,1.22],[17.91,-108.92,.45],[20.35,-108.16,.23],
    [22.74,-106.67,.23],[25.34,-106.05,.23],[30.75,-106.03,.12],
    [33.33,-104.94,.05],[59.65,-100.95,.48],[62.02,-99.64,.57]],
};

function seat(art:SiteArt,x:number,z:number,turn:number){
  const q=yard(art,x,z,turn),y=q.grade(0,0)+paving;
  art.grade(q.rectangle(0,0,.62,.34),paving,'#c4b69e');
  for(const u of [-.134,.134]){
    q.box(u,0,.035,.114,.072,y,iron);
    q.box(u,.056,.017,.016,.126,y,iron);
  }
  for(const v of [-.046,0,.046])q.box(0,v,.39,.039,.018,y+.062,'#985931');
  for(const h of [.088,.123])q.box(0,.048,.39,.018,.031,y+h,'#bb7952');
}

export function* necklacePaving(art:SiteArt,bank:Bank){
  for(const name of sections[bank]){
    yield* pavingRun(art,name,bank);
    // Cover changes in camber and direction at joins between separately
    // streamed sections. Service drives keep their original paving.
    if(name==='park'||name==='gardens'||name==='west'||name==='ghat'){
      const [x,z]=necklaceWalks[name][0];
      art.grade(oval(x,z,width(name,0),width(name,0),12),paving+.004,'#dacbae');
    }
  }
  for(const [i,[x,z,angle]] of bays[bank].entries()){
    if(i%4===1)seat(art,x,z,angle);
    else{
      const h=art.floor(x,z)+.073;
      art.grade(oval(x,z,.184,.184,8,angle),.071,'#cab79a');
      art.cylinder(x,z,.148,.052,h,'#8e7861',8,.16);
      art.cylinder(x,z,.133,.019,h+.046,'#638449',8);
      // Keep the flowering ground cover inside the octagonal planter.
      if(i%3!==0)for(let j=0;j<5;j++){
        const t=angle+1.257*j,u=x+.091*Math.cos(t),v=z+.091*Math.sin(t);
        art.ellipsoid(u,v,h+.078,.042,.038,.042,j%2?'#659b36':'#84ae3c');
        if(j%2)art.ellipsoid(u,v,h+.117,.021,.016,.021,bank==='north'?'#e87577':'#ffbf40');
      }
      art.tree(x,z,.81+.13*(i%5),['#508253','#77934d','#447a5b'][i%3],i%4!==3,'canopy',.101);
    }
    if(i%6===5)yield;
  }
  // Freestanding lamps on stretches with no lake railing.
  if(bank==='north')for(const [x,z] of [[164.76,-322.97],[148.74,-327.21],[121,-329.68],
    [113.82,-331.36],[93.48,-345.27],[86.12,-350.65],[76,-356.54],[68.42,-359.81],
    [60.85,-361.51],[32.62,-355.36],[23.12,-350.56],[14.43,-340.48],[9.12,-331.27]]){
    necklaceLamp(art,x,z,art.floor(x,z));
  }
}

export function necklaceLamp(art:SiteArt,x:number,z:number,h:number){
  const gold='#b18d52';
  art.cylinder(x,z,.025,.497,h+.068,iron,7,.014);
  art.cylinder(x,z,.043,.112,h+.077,iron,8,.03);
  for(const y of [.186,.51])art.cylinder(x,z,.03,.016,h+y,gold,8);
  art.cylinder(x,z,.035,.091,h+.541,'#ffe7ba',8,.062,'lamp');
  art.cylinder(x,z,.078,.052,h+.632,iron,8,.013);
  art.cylinder(x,z,.017,.044,h+.684,gold,6,.003);
  art.glow(x,z,h+.58,3.1,4.8);
}
