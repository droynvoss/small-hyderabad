import { buildFrontage } from './landmark-boundaries';
import { walls, word, type Wall } from './hitec-facade';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

// Each mall already has a mapped perimeter road. Measure out from a surveyed
// wall to the lane centre so the last turn meets it without a second road.
function apron(face:Wall,t:number){
  return (side:number,out:number):MapPoint=>{
    const [x,,z]=face.point(t+side/face.length,0,out);
    return [x,z];
  };
}

function garage(face:Wall,t:number,road:number,exit=false){
  const art=face.art,at=apron(face,t),rim=Math.max(.125,road-.235);
  const y=art.floor(...at(0,.1)),half=.315/face.length;
  const trim=exit?'#464e54':'#264662';
  // Only the visible section descends. The rest is behind the building face.
  const level=(u:number,v:number)=>art.floor(...at(u,v))+.112-.23*Math.max(0,rim-v);
  const p=(u:number,v:number,lift=0):Point3=>{
    const [x,z]=at(u,v);
    return [x,level(u,v)+lift,z];
  };
  const run=.082;
  art.path([at(0,rim),at(0,road+.025)],.49,.115,'#737879');
  art.surface([p(-.26,run),p(.26,run),p(.26,rim),p(-.26,rim)],'#525a61','ground');
  for(const s of [-1,1]){
    const u=s*.26;
    const top=(v:number):Point3=>{
      const [x,z]=at(u,v);
      return [x,art.floor(x,z)+.202,z];
    };
    art.surface([p(u,run),p(u,rim),top(rim),top(run)],'#bcb6a7');
    art.beam(top(run),top(rim),.047,'#e6decb');
    art.beam(p(u*.81,run,.01),p(u*.81,rim,.01),.019,'#e2b951');
    const a=t+s*half;
    face.ledge(a-.036/face.length,a+.036/face.length,y-.23,y+.462,.121,'#c7c4b9');
    for(const h of [.14,.242])face.panel(a-.036/face.length,a+.036/face.length,y+h,y+h+.045,'#edae3a','solid',.125);
  }
  const d=exit?1:-1,mid=road-.08;
  for(const s of [-1,1])art.beam(p(s*.102,mid-.088*d,.02),p(0,mid+.088*d,.02),.03,'#fff0cc');
  face.panel(t-half,t+half,y-.27,y+.44,'#17242e','solid',.087);
  face.ledge(t-half*1.15,t+half*1.15,y+.43,y+.593,.165,trim);
  face.panel(t-half*.78,t+half*.78,y+.405,y+.426,'#ffdfa2','lamp',.103);
  word(face,exit?'P EXIT':'P IN',t,y+.515,.022,'#ffefcf',false,.176,'lamp');
}

function planting(art:SiteArt,spots:number[][]){
  for(const [i,[x,z,h]] of spots.entries()){
    const radius=Math.min(.205,h*.242);
    const bed=oval(x,z,radius,radius,10);
    art.grade(bed,.075,'#83965d');
    art.path([...bed,bed[0]],.029,.084,'#dad0b9');
    art.tree(x,z,h,['#517749','#78944f','#477552'][i%3],false,'canopy',.072);
    art.rock(x+radius*.5,z,radius*.55,.115,art.floor(x,z)+.074,'#6d874c',.85,'canopy');
  }
}

function* railing(art:SiteArt,runs:Ring[]){
  yield* buildFrontage(art,runs,{base:.17,rail:.125,pitch:1.18,picketSpacing:.115,
    masonry:'#b1aba0',cap:'#dfdacb',iron:'#344548'});
}

function walk(face:Wall,t:number,depth:number){
  const at=apron(face,t);
  face.art.path([at(0,.08),at(0,depth)],.33,.067,'#cabfae');
  for(let i=-2;i<=2;i++)
    face.art.path([at(i*.101,depth-.24),at(i*.101,depth+.24)],.048,.132,'#ece2cf');
}

export function* dslGrounds(art:SiteArt,ring:Ring){
  const west=walls(art,ring)[1];
  // Two short links to the west road line up with the breaks in the fence.
  garage(west,.863,.535);
  garage(west,.258,.35,true);
  walk(west,.468,.415);
  yield* railing(art,[
    [[952.66,50.23],[952.65,53.12]],
    [[952.65,54.02],[952.65,55.42]],
    [[952.64,56.68],[952.61,60.22]],
    [[953.84,63.48],[958.57,63.55]],
    [[959.42,50.32],[959.45,53.74],[962.51,53.81]],
    [[963.62,54.63],[963.53,63.95]],
  ]);
  planting(art,[[952.81,51.22,.44],[952.79,52.46,.41],[952.75,54.67,.35],
    [953.305,58.41,.32],[953.29,59.42,.33],
    [954.46,63.37,.57],[955.66,63.41,.58],[957.62,63.43,.59],[959.72,52.83,.75]]);
}

export function* premiaGrounds(art:SiteArt,ring:Ring){
  // The front lane is flush against the shop windows. Use the wider
  // return around the south corner for both parking mouths.
  const faces=walls(art,ring),south=faces[3],front=faces[7],at=apron(front,0);
  garage(south,.215,.73,true);
  garage(south,.738,.63);
  walk(front,.73,.36);
  yield* railing(art,[
    [at(.12,1.1),at(2.82,1.1),at(5.88,1.16)],
    [at(6.89,1.16),at(8.51,1.17)],
    [[-99.48,-171.4],[-100.58,-171.36],[-102.96,-171.75],[-106.28,-172.55],[-110.43,-178.96]],
    [[-109.83,-180.27],[-104.86,-183.6]],
  ]);
  planting(art,[[.72,.78],[1.86,.83],[3.23,.86],[4.45,.9],[5.46,.89],[7.53,.91],[8.28,.93]]
    .map(([u,v],i)=>[...at(u,v),i%3===0?.61:.45]));
  planting(art,[[-100.37,-171.12,.67],[-102.19,-171.39,.69],[-104.93,-171.81,.74],[-106.57,-172.27,.79]]);
}

export function* musarambaghGrounds(art:SiteArt,ring:Ring){
  const front=walls(art,ring)[0],at=apron(front,0);
  garage(front,.101,.99);
  garage(front,.896,1.18,true);
  walk(front,.5,1.08);
  yield* railing(art,[
    [at(.09,1.46),at(.63,1.46)],
    [at(1.6,1.5),at(5.14,1.58)],
    [at(6.05,1.58),at(9.54,1.59)],
    [at(10.55,1.62),at(11.13,1.62)],
    [[467.04,372.97],[467.56,373.28],[478.13,376.77],[478.62,376.65]],
  ]);
  // Broad street trees on the metro side and smaller beds inside the drive.
  planting(art,[.32,1.99,3.21,4.48,6.69,7.98,9.04].map((u,i)=>
    [...at(u,1.71),.76+(i%3)*.1]));
  planting(art,[.35,1.92,3.15,7.96,9.23,10.79].map(u=>[...at(u,.44),.49]));
  planting(art,[[468.04,373.68,.8],[469.46,374.14,.72],[473.66,375.52,.89],[477.34,376.8,.79]]);
}

export function* punjaguttaGrounds(art:SiteArt,ring:Ring){
  const faces=walls(art,ring),front=faces[22],at=apron(front,0);
  // Recess just north of the metro footbridge. Leave the station stairs
  // and the transverse vehicle access opposite the main road unobstructed.
  garage(faces[21],.48,.91);
  garage(faces[20],.845,1.17,true);
  walk(front,.815,.41);
  yield* railing(art,[
    [at(.62,1.22),at(4.97,1.18)],
    [at(5.98,1.17),at(7.76,1.16),[-159.76,-275.11]],
    [[-161.98,-266.41],[-160.69,-264.05],[-159.17,-262.15],[-158.29,-260.88],[-157.04,-258.17]],
    [[-155.68,-257.71],[-151.64,-258.21]],
  ]);
  planting(art,[1.01,2.11,3.43,4.63,6.54,7.65].map((u,i)=>[...at(u,1.55),i===5?1.08:.53+i%2*.18]));
  planting(art,[[-161.23,-270.09,.7],[-161.02,-268.76,.81],[-162.03,-267.35,.6],[-159.84,-262.33,.78],[-157.96,-259.43,.84]]);
}

export function* amrGrounds(art:SiteArt,front:Wall){
  // Retain the curved drop-off loop and both of its junctions on Moula Ali Road.
  const at=apron(front,0);
  garage(front,.16,1.16,true);
  garage(front,.804,1.14);
  walk(front,.435,.93);
  const court:Ring=[[1018.27,-647.05],[1018.84,-649.94],[1019.31,-650.39],
    [1020.16,-650.37],[1020.83,-650.13],[1021.9,-649.25],[1019.24,-645.78]];
  art.grade(court,.047,'#c9bda7');
  art.path([...court,court[0]],.055,.079,'#e5d5ba');
  yield* railing(art,[
    [[1019.09,-645.85],[1019.62,-646.53],[1021.46,-648.96]],
    [[1017.68,-645.89],[1017.54,-645.01],[1016.57,-645.19]],
    [[1021.44,-650.63],[1020.36,-651.24],[1018.84,-651.31],[1017.97,-651.8]],
    [[1015.82,-652.29],[1012.68,-652.82],[1008.08,-653.59],[1007.36,-649.02]],
  ]);
  planting(art,[[1018.76,-647.27,.7],[1019.55,-647.22,.62],[1020.37,-648.34,.77],
    [1021.05,-649.28,.62],[1019.72,-650.09,.54],[1017.1,-645.06,.6],
    [1018.58,-651.63,.64],[1010.25,-653.52,.77],[1011.62,-653.3,.73]]);
  for(const u of [2.09,3.82]){
    const [x,z]=at(u,.46),y=art.floor(x,z);
    art.cylinder(x,z,.018,.399,y,'#585c59',7);
    art.lamp(x,z,y+.399);
  }
}
