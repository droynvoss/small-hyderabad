import { gable, yard } from './heritage-district-kit';
import { walls, word } from './hitec-facade';
import type { Point3, Ring, SiteArt } from './site-model-kit';
import type { GardenDistrictKey } from './district-garden-places';
import plots from './saket-plots.json';
import perimeter from './saket-walls.json';
import canopy from './saket-canopy.json';
import grove from './kudikunta-grove.json';

const leaves=['#476f47','#769748','#3f694e','#668b43','#789654','#557e52'];
const plaster=['#eee1c6','#cbd8d5','#efcdb1','#ead8c2','#efdfbf','#d6d9b8','#e5c5b3'];
const cream='#fff2da',iron='#48585b',stone='#b2a893';

function* planting(art:SiteArt,trees:number[][]){
  for(const [i,[x,z,h]] of trees.entries()){
    art.tree(x,z,h,leaves[i%leaves.length],i%17===5);
    if(i%14===13)yield;
  }
}

// The survey stores the inscribed plot and street-facing turn, in local map units.
// Keep balconies, roof projections and compound gates inside the same rectangle.
function villa(art:SiteArt,[x,z,w,d,turn,levels]:number[],i:number){
  const q=yard(art,x,z,turn),ground=q.grade(0,0);
  const small=w<.43||d<.45;
  const floors=small?1:levels,base=ground+.061,roof=base+.301*floors;
  const body=plaster[i%plaster.length],trim=['#9b6652','#706659','#8d714d','#617d79'][i%4];
  const a=w*.425,front=.233*d;
  const lot=q.rectangle(0,0,w,d).map(p=>art.floor(...p));
  const low=Math.min(...lot)-.026;
  q.box(0,0,w,d,base-low,low,'#c8bca6');
  q.box(0,-.09*d,a*2,d*.646,roof-base,base,body);
  const face=(u:number,v:number,b:number,h:number,y:number,color:string)=>{
    art.surface([q.point(u-b/2,v,y),q.point(u+b/2,v,y),q.point(u+b/2,v,y+h),q.point(u-b/2,v,y+h)],color);
  };
  for(let j=0;j<floors;j++){
    const y=base+.301*j;
    face(.155*w,front+.005,.182*w,.224,y,j?iron:'#795643');
    for(let k=0;k<2;k++)face((-.295+k*.16)*w,front+.005,.123*w,.132,y+.094,
      (i+j+k)%3?'#42565c':'#597077');
    for(const side of [-1,1])for(const v of [-.28,.022]){
      const u=side*(a+.004);
      art.surface([q.point(u,(v+.073*side)*d,y+.09),q.point(u,(v-.073*side)*d,y+.09),
        q.point(u,(v-.073*side)*d,y+.218),q.point(u,(v+.073*side)*d,y+.218)],iron);
    }
    for(const side of [-1,1])face(side*w*.211,-.413*d-.005,w*.168,.114,y+.102,iron);
    if(!small){
      const reach=i%2?.74:.48;
      q.box(.04*w,front+.068*d,w*reach,.163*d,.027,y+.265,cream);
      if(j)q.box(.04*w,front+.137*d,w*reach,.022,.081,y-.012,trim);
    }
  }
  q.box(0,-.09*d,w*.91,d*.695,.039,roof,cream);
  if(i%5===1&&!small)gable(art,q,0,-.09*d,w*.91,d*.695,roof+.04,.128,'#b56d50','#99533d',w*.23);
  else {
    q.box(0,-.09*d,w*.842,d*.62,.012,roof+.039,'#b6aea0');
    if(!small){
      q.box(-.19*w,-.24*d,w*.33,d*.264,.177,roof+.05,body);
      if(i%3)art.cylinder(...q.at(.189*w,-.202*d),.075,.098,roof+.05,'#4b5351',8);
    }
  }
  if(small)return;
  q.box(.331*w,front+.082*d,.05,.062,roof-base,base,trim);
  q.box(-.215*w,.458*d,w*.536,.033,.102,base,body);
  q.box(.425*w,.458*d,w*.111,.033,.102,base,body);
  if(i%4!==0)q.box(.215*w,.458*d,w*.3,.02,.086,base,iron);
  if(d>1.15&&w>.98&&i%6===0)art.parkVehicle('scooter',...q.at(-.223*w,d*.34),turn,.186,.066);
}

function* township(art:SiteArt){
  for(const [i,p] of plots.entries()){
    villa(art,p,i);
    if(i%6===5)yield;
  }
  // Leave openings at intersecting streets and follow each change in slope.
  for(const [x,z,x1,z1] of perimeter){
    const n=Math.ceil(Math.hypot(x1-x,z1-z)/1.22);
    const pos=(i:number,h:number):Point3=>{
      const u=x+(x1-x)*i/n,v=z+(z1-z)*i/n;
      return [u,art.floor(u,v)+h,v];
    };
    for(let j=0;j<n;j++){
      art.surface([pos(j,.017),pos(j+1,.017),pos(j+1,.218),pos(j,.218)],'#d7bc91');
      art.beam(pos(j,.22),pos(j+1,.22),.058,cream);
      art.beam(pos(j,.014),pos(j,.246),.083,stone);
    }
    yield;
  }
  const q=yard(art,1191.41,-986.64,-.016),y=q.grade(0,0);
  for(const side of [-1,1]){
    q.box(.736*side,0,.148,.225,.763,y,'#9c6042');
    q.box(.736*side,0,.194,.261,.073,y+.73,cream);
    q.box(.736*side,.119,.058,.036,.55,y+.082,cream);
    art.lamp(...q.at(.736*side,0),y+.835);
  }
  q.box(0,0,1.38,.185,.186,y+.588,'#374d43');
  q.box(0,0,1.73,.268,.039,y+.769,cream);
  word(walls(art,q.rectangle(0,0,1.38,.185))[2],'SAKET',.5,y+.681,.024,cream,false,.005,'lamp');
  q.box(-1.11,0,.426,.317,.314,y,'#d7b88e');
  q.box(-1.11,.159,.36,.019,.137,y+.128,iron);
  gable(art,q,-1.11,0,.48,.38,y+.311,.081,'#b76e52','#99533d',.105);
  yield;
  yield* planting(art,canopy);
}

// Follow the existing water polygon. The fourth side of the walking loop
// narrows between the shoreline and the Masjid Banda residential road.
const shore:Ring=[
  [-1274.2,-682],[-1274.03,-681.03],[-1272.89,-680.75],[-1270.95,-680.86],[-1264.97,-678.24],
  [-1263.57,-677.97],[-1261.73,-679.72],[-1252.78,-693.39],[-1253.29,-696.24],
  [-1258.21,-699.23],[-1258.48,-699.89],[-1257.17,-703.65],[-1257.3,-704.84],
  [-1258.99,-705.53],[-1260.59,-705.7],[-1261.56,-705.7],[-1262.24,-705.24],
  [-1263.32,-698.92],[-1263.83,-697.72],[-1271.3,-687.01],
];
function* lakefront(art:SiteArt){
  const walk:Point3[]=[],n=shore.length;
  const turns=shore.map(([x,z],i)=>{
    const [u,v]=shore[(i+1)%n];
    return Math.atan2(v-z,u-x);
  });
  const offset=(i:number,gap:number):Ring[number]=>{
    const a=turns[(i+n-1)%n],b=turns[i],k=gap/(1+Math.cos(a-b));
    return [shore[i][0]-k*(Math.sin(a)+Math.sin(b)),shore[i][1]+k*(Math.cos(a)+Math.cos(b))];
  };
  const track=shore.map((_,i)=>offset(i,i===18?.095:i===16?.15:.219));
  art.path([...track,track[0]],.251,.071,'#dfcfaa');
  art.path([...track,track[0]],.197,.076,'#b88260');
  art.path([...shore,shore[0]],.134,.069,'#998c78');
  art.path([track[16],[-1262.92,-704.73]],.237,.078,'#dec39a');
  art.path([track[1],[-1275.04,-681.26]],.233,.078,'#dec39a');
  for(const [i,[x,z]] of shore.entries()){
    const next=(i+1)%n,[x1,z1]=shore[next],a=turns[i],len=Math.hypot(x1-x,z1-z);
    const q=yard(art,x,z,a),steps=Math.ceil(len/.52);
    const rail=(u:number):Point3=>q.point(u,.023,q.grade(u,.023)+.176);
    for(let j=0;j<steps;j++){
      const t=j/steps,u=t*len,[sx,sz]=q.at(u,.023);
      const px=track[i][0]*(1-t)+track[next][0]*t,pz=track[i][1]*(1-t)+track[next][1]*t;
      walk.push([px,art.floor(px,pz)+.079,pz]);
      art.cylinder(sx,sz,.017,.142,art.floor(sx,sz)+.047,iron,6);
      art.beam(rail(u),rail((j+1)*len/steps),.015,iron);
      if(len>2&&i!==18&&j%6===2){
        const y=q.grade(u,.043);
        q.box(u,.043,.034,.034,.405,y+.061,iron);
        q.box(u,.043,.074,.074,.06,y+.458,cream,'lamp');
        q.box(u,.043,.095,.095,.021,y+.516,iron);
        art.glow(...q.at(u,.043),y+.503,1.46,1.25);
      }
      if((i===3||i===6||i===8||i===11)&&j%5===3){
        const y=q.grade(u,.431);
        q.box(u,.431,.283,.083,.022,y+.116,'#946441');
        q.box(u,.472,.283,.017,.068,y+.131,'#875831');
        for(const side of [-1,1])q.box(u+side*.109,.431,.029,.086,.091,y+.026,iron);
      }
      if(i>=9&&i<=15||i===2||i===4||i===7||i===19){
        for(let k=0;k<4;k++){
          const v=-.132-.103*(1+Math.sin(i+j*3+k*6.8)),along=u+k*.077;
          const [tx,tz]=q.at(along,v);
          art.cylinder(tx,tz,.071,.132+.061*Math.cos(i+j+k),art.floor(tx,tz)+.021,
            ['#779143','#5f793f','#94a551'][k%3],5,.018);
        }
      }
    }
    yield;
  }
  art.passengerLink([...walk,walk[0]]);
  // Low planted rafts and a few wading birds leave the middle of the lake open.
  for(const [i,[x,z]] of [[-1260,-703.4],[-1260.7,-702.9],[-1260.6,-703.6],[-1259.7,-702.8],[-1271.4,-681.8]].entries()){
    const q=yard(art,x,z,-.25),y=q.grade(0,0);
    q.box(0,0,.52,.342,.046,y+.063,'#716445');
    for(let k=0;k<12;k++)art.rock(...q.at(k%4*.123-.183,Math.floor(k/4)*.113-.116),
      .092,.081+.037*Math.sin(k+i),y+.147,leaves[k%6]);
    yield;
  }
  for(const [x,z] of [[-1261,-703.14],[-1261.12,-703.24],[-1271.52,-681.75],[-1259.82,-702.73]]){
    const y=art.floor(x,z)+.203;
    art.rock(x,z,.041,.024,y,cream);
    art.beam([x+.025,y,z],[x+.032,y+.061,z],.015,cream);
    art.beam([x+.032,y+.061,z],[x+.064,y+.058,z],.009,'#e3a64a');
  }
  yield* planting(art,grove);
}

export const gardenDistrictBuilders:Record<GardenDistrictKey,(art:SiteArt)=>Generator<void>>={
  'garden-district:saket':township,
  'garden-district:kudi':lakefront,
};
