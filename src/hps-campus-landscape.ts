import { addDistrictTree } from './district-tree-art';
import { yard, type Yard } from './heritage-district-kit';
import { poleLight } from './hitec-facade';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

type Garden = {
  lawn:Ring;
  path:Ring;
  beds:Ring[];
  seats?:[x:number,z:number,turn:number][];
};

const forecourts:Garden[]=[
  {
    lawn:[[-92.10,-442.35],[-91.46,-443.93],[-90.51,-444.15],[-90.06,-442.48],[-90.12,-440.76],[-91.86,-440.82]],
    path:[[-91.21,-443.87],[-91.06,-442.94],[-91.16,-442.08],[-90.85,-441.1],[-90.73,-440.77]],
    beds:[
      [[-91.98,-441.68],[-91.64,-441.64],[-91.54,-442.30],[-91.85,-442.49]],
      [[-90.76,-442.82],[-90.42,-442.88],[-90.33,-441.79],[-90.59,-441.62]],
    ],
    seats:[[-91.59,-441.44,1.27],[-90.55,-443.01,1.16]],
  },
  {
    lawn:[[-64.4,-440.63],[-64.69,-439.92],[-63.99,-438.81],[-62.42,-439.59],[-62.32,-440.15],[-63.37,-441.13]],
    path:[[-64.22,-440.47],[-63.65,-440.13],[-63.14,-439.75],[-62.87,-439.42]],
    beds:[
      [[-64.25,-439.82],[-63.93,-439.73],[-63.67,-439.20],[-63.94,-439.06]],
      [[-63.76,-440.57],[-63.56,-440.82],[-62.75,-440.31],[-62.90,-440.04]],
    ],
  },
  {
    lawn:[[-49.10,-443.88],[-48.30,-443.30],[-47.47,-442.27],[-46.19,-443.21],[-46.34,-443.65],[-47.14,-443.11],[-48.38,-444.40]],
    path:[[-49.23,-443.81],[-48.76,-443.75],[-48.40,-443.40],[-47.72,-442.89],[-46.46,-443.53]],
    beds:[
      [[-48.13,-443.39],[-47.76,-442.98],[-47.27,-443.25],[-47.62,-443.63]],
    ],
    seats:[[-47.39,-443.18,-.57]],
  },
];

const connectors:Ring[]=[
  [[-93.76,-438.52],[-93.54,-437.98],[-93.39,-437.20],[-92.46,-436.76],[-91.39,-436.77]],
  [[-94.04,-438.52],[-94.27,-437.63],[-93.93,-436.33],[-93.52,-435.19],[-92.92,-433.61]],
  [[-90.70,-422.85],[-90.96,-422.71],[-91.62,-423.04],[-92.91,-424.01]],
  [[-90.05,-450.79],[-89.26,-451.17],[-88.52,-451.54],[-88.21,-451.82],[-88.10,-452.14]],
  [[-82.94,-450.47],[-82.14,-450.66],[-81.89,-450.99]],
  [[-61.14,-444.82],[-61.92,-444.41],[-62.69,-444.02],[-63.44,-443.98]],
  [[-97.34,-459.98],[-96.98,-460.78],[-97.28,-461.88],[-97.88,-462.68],[-98.48,-461.94]],
  [[-106.99,-465.21],[-107.10,-466.45],[-106.58,-467.49],[-105.62,-469.26],[-104.57,-470.52],[-103.62,-470.70]],
];

function seat(art:SiteArt,x:number,z:number,heading:number){
  const s=yard(art,x,z,heading),y=s.grade(0,0)+.08;
  for(const u of [-.12,.12])s.box(u,0,.031,.07,.08,y,'#866c52');
  s.box(0,0,.34,.11,.034,y+.080,'#956f50');
  s.box(0,-.042,.34,.022,.077,y+.108,'#a07c5a');
}

function bedding(art:SiteArt,bed:Ring,i:number) {
  art.grade(bed,.102,'#a19174');
  const [a,b,c,d]=bed;
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const count=Math.max(2,Math.floor(length/.128));
  for(let j=0;j<count;j++){
    const f=(j+.5)/count;
    const x=(a[0]+d[0]+(b[0]+c[0]-a[0]-d[0])*f)*.5;
    const z=(a[1]+d[1]+(b[1]+c[1]-a[1]-d[1])*f)*.5;
    const y=art.floor(x,z)+.1;
    art.rock(x,z,.082,.073,y,j%3===0?'#788e53':'#5c724f',i+j);
    if(j%2===0)art.rock(x,z,.030,.041,y+.061,i%2===0?'#d1a869':'#ae8274',i);
  }
}

function walkway(art:SiteArt,path:Ring,width:number,edged:boolean) {
  art.path(path,width+.05,.079,'#a39680');
  art.path(path,width,.087,edged?'#b7ad96':'#b1a385');
}

// Paved forecourts traced at Shaheen, the academic quadrangle and the northeast pool approach.
const courts:Ring[]=[
  [[-58.75,-442.54],[-57.91,-442.11],[-57.29,-442.78],[-58.06,-443.31]],
  [[-49.09,-443.73],[-48.55,-443.21],[-48.17,-443.51],[-48.66,-444.08]],
  [[-95.08,-423.79],[-94.57,-423.92],[-94.13,-423.14],[-94.65,-423.00]],
];
const pitchVerge:Ring[]=[
  [[-85.08,-426.4],[-85.71,-425.9],[-85.91,-424.96],[-85.63,-424.10]],
  [[-86.60,-423.7],[-86.25,-422.82],[-85.47,-421.53],[-84.90,-420.29]],
  [[-65.55,-425.03],[-64.48,-424.69],[-63.19,-424.92],[-62.03,-425.55]],
];

function forecourtPaving(art:SiteArt,ring:Ring) {
  art.grade(ring,.083,'#b0a38c');
  const f=frame(ring), s=yard(art,f.x,f.z,-f.angle);
  const inner=s.rectangle(0,0,f.w*.89,f.d*.87);
  art.grade(inner,.094,'#c5b9a0');
  // Wider forecourts show a small-scale grid of stone joints.
  const count=Math.floor(f.w/.36);
  for(let i=1;i<count;i++){
    const u=(i/count-.5)*f.w*.88;
    art.path([s.at(u,-f.d*.43),s.at(u,f.d*.43)],.012,.097,'#99917e');
  }
  art.path([s.at(-f.w*.435,0),s.at(f.w*.435,0)],.013,.098,'#99917e');
}

const lawnTrees:[number,number,number,number][]=[
  [-91.69,-442.93,.85,0],[-90.47,-443.34,.71,2],
  [-63.85,-440.19,.77,2],[-62.85,-440.45,.89,0],
  [-47.66,-442.51,.79,0],[-49.13,-443.65,.72,2],
];

// All paving shares Shaheen's axis. Keep the loop, the two arcades and
// the practice ground clear, including the stretch below the front steps.
export function shaheenForecourt(art:SiteArt,s:Yard) {
  const apron:Ring=[s.at(-4.18,.49),s.at(-2.67,.49),s.at(-2.67,1.45),s.at(2.67,1.45),
    s.at(2.67,.49),s.at(4.18,.49),s.at(4.18,2.19),s.at(3.95,2.45),
    s.at(-3.95,2.45),s.at(-4.18,2.19)];
  art.grade(apron,.071,'#b2a189');
  art.grade(s.rectangle(0,2.27,2.78,.355),.082,'#e0cfb2');
  for(let i=-4;i<=4;i++)art.path([s.at(i*.29,2.13),s.at(i*.29,2.43)],.014,.088,'#ac9681');
  for(const side of [-1,1]){
    const at=(u:number,v:number)=>s.at(side*u,v);
    art.grade([at(2.64,.52),at(3.84,.52),at(4.12,.82),at(4.12,2.14),at(3.9,2.37),at(2.64,2.37)],.078,'#d4c2a6');
    for(let i=0;i<6;i++)art.path([at(2.66,.83+i*.265),at(4.1,.83+i*.265)],.013,.084,'#ad987d');
    for(const u of [2.82,3.36,3.90]){
      art.grade(s.rectangle(side*u,.2,.425,.7),.073,'#cab99d');
      art.path([at(u,.56),at(u,2.35)],.015,.086,'#a4907a');
    }
    const bed=[at(1.48,1.7),at(2.53,1.7),at(2.53,2.13),at(2.37,2.27),at(1.48,2.27)];
    art.grade(bed,.089,'#72874d');
    art.path([...bed,bed[0]],.042,.098,'#e0ccae');
    bedding(art,[at(1.54,1.77),at(2.46,1.77),at(2.46,1.91),at(1.54,1.91)],side);
    art.uplight(...at(1.63,2.09),4,7);
    poleLight(art,...at(2.32,2.09),.47);
    // Clipped borders flank a single entrance to the practice ground.
    const end=side<0?4.49:6.39;
    const verge=[at(.55,3.13),at(end-.24,3.13),at(end,3.29),at(end-.12,3.56),at(.55,3.56)];
    art.grade(verge,.063,'#859953');
    art.path([...verge,verge[0]],.033,.075,'#c8b994');
    for(let i=0;i<3;i++){
      const u=.96+i*(end-1.62)*.5;
      seat(art,...at(u,3.35),s.turn);
      art.rock(...at(u+.32,3.34),.102,.118,s.grade(side*(u+.32),3.34)+.055,'#507444');
    }
    const palm=at(end-.24,3.34);
    art.tree(...palm,.96,'#587947',true);
  }
  art.grade(s.rectangle(0,3.44,.79,.78),.068,'#c9b899');
  const island=s.at(-5.19,-.20);
  for(const [r,h,color] of [[1.02,.054,'#cab99b'],[.94,.062,'#849659'],[.53,.078,'#ac8764']] as const)
    art.grade(oval(...island,r,r,36),h,color);
  art.tree(...island,1.44,'#577640',true);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,x=island[0]+.46*Math.cos(a),z=island[1]+.46*Math.sin(a);
    art.rock(x,z,.086,.087,art.floor(x,z)+.076,i%4?'#607d40':'#dd874d',a);
  }
  // The quadrangle follows the two wings, leaving a walk to the doorway.
  const court=[s.at(-3.48,-3.13),s.at(-2.35,-4.69),s.at(2.28,-4.69),s.at(3.69,-3.10),
    s.at(2.68,-2.75),s.at(-2.54,-2.75)];
  art.grade(court,.064,'#8a9d5c');
  art.path([...court,court[0]],.16,.074,'#c7b79a');
  art.path([s.at(0,-5.08),s.at(0,-2.55)],.32,.083,'#c7b79a');
  for(const side of [-1,1]){
    seat(art,...s.at(side*1.62,-4.44),s.turn);
    addDistrictTree(art,...s.at(side*2.52,-3.53),1.05,0,12,'oldCity');
  }
}

export const hpsLandscapeClearings=forecourts.map(g=>g.lawn);
export const hpsLandscapeWalks=[...connectors,...forecourts.map(g=>g.path)];

export function* hpsLandscape(art:SiteArt) {
  for(const ring of courts){
    forecourtPaving(art,ring);
    yield;
  }
  for(const edge of pitchVerge){
    art.path(edge,.33,.046,'#77804d');
    art.path(edge,.055,.086,'#c1b495');
    for(let i=1;i<edge.length;i++){
      const [a,b]=[edge[i-1],edge[i]];
      const [x,z]=[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
      art.rock(x,z,.17,.13,art.floor(x,z),'#687a4d',i*.74);
    }
    yield;
  }
  for(const [i,g] of forecourts.entries()){
    art.grade(g.lawn,.065,i%2?'#839359':'#7e9057');
    walkway(art,g.path,.23,true);
    for(const bed of g.beds)bedding(art,bed,i);
    for(const props of g.seats??[])seat(art,...props);
    const entrance=g.lawn[0];
    poleLight(art,...entrance,.44);
    art.grade(oval(...entrance,.14,.13,12),.117,'#a39477',[],'floodlit');
    yield;
  }
  for(const route of connectors){
    walkway(art,route,.235,false);
    yield;
  }
  for(const [i,[x,z,h,kind]] of lawnTrees.entries())addDistrictTree(art,x,z,h,kind,13+i,'oldCity');
}

export function hpsVerandah(art:SiteArt,front:MapPoint,turn:number,w:number,h:number) {
  const s=yard(art,...front,turn),y=s.grade(0,0);
  const depth=.42;
  art.grade(s.rectangle(0,depth*.44,w,depth),.08,'#c1b398');
  s.box(0,depth*.51,w+.09,depth+.068,.052,y+h*.8,'#c7b89b');
  s.box(0,depth*.72,w+.06,.06,.039,y+h*.85,'#a38566');
  const count=Math.max(2,Math.floor(w/.47)+1);
  for(let i=0;i<count;i++){
    const u=(i/(count-1)-.5)*(w-.11),v=depth*.86;
    s.box(u,v,.056,.056,h*.80,y,'#d2c5a9');
    s.box(u,v,.077,.077,.036,y+.039,'#ab9e88');
    if(i%2===0&&i<count-1)s.box(u+.14,v-.073,.048,.043,.027,y+h*.792,'#f0c498','lamp');
  }
}

