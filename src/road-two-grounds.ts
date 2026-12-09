import { addDistrictTree } from './district-tree-art';
import { poleLight, walls, edgeFacing, word } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { ironBoundary } from './landmark-boundary-kit';
import type { Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const lightStone='#c2baa7';
// Parcel edges follow the street survey, with breaks for active driveways.
const trustBoundary:Ring[]=[
  [[-418.96,-205.86],[-417.31,-212.72],[-414.67,-212.18],[-410.56,-211.10],
    [-410.52,-209.33],[-410.74,-209.14],[-410.58,-207.07],[-410.50,-205.75],
    [-410.46,-203.84]],
  [[-411.30,-203.98],[-413.04,-204.35]],
  [[-415.67,-205.03],[-418.96,-205.86]],
];
// The adjoining buildings form the west edge where the drive narrows.
const labBoundary:Ring[]=[
  [[-402.12,-206.68],[-405.07,-205.68],[-408.36,-204.49],[-408.76,-204.56],
    [-408.90,-204.84]],
  [[-409.34,-209.34],[-409.25,-209.50],[-409.52,-209.81]],
  [[-409.12,-210.87],[-409.18,-212.19],[-409.38,-214.57],[-409.42,-215.44],
    [-403.15,-215.92],[-402.32,-215.84],[-402.16,-215.28],[-401.83,-213.23],
    [-401.77,-210.68]],
  [[-401.66,-209.66],[-401.12,-208.16],[-400.88,-206.34]],
];
const cinemaBoundary:Ring[]=[
  [[-398.44,-204.20],[-398.56,-203.70],[-398.47,-202.57],[-398.33,-201.39],
    [-398.29,-200.82]],
  [[-397.65,-199.59],[-395.92,-199.69],[-392.38,-200.06],[-391.62,-200.30]],
  [[-390.86,-201.67],[-390.94,-203.57],[-390.77,-205.08],[-390.38,-206.07]],
];
// The hotel fence stops at the shared service drive instead of wrapping the neighboring tower.
const hotelBoundary:Ring[]=[
  [[-379.03,-215.28],[-379.26,-217.11],[-379.57,-219.29],[-379.59,-220.10],
    [-379.62,-221.00],[-379.94,-223.29],[-380.15,-224.37],[-381.94,-224.40],
    [-382.26,-225.10],[-382.12,-226.21],[-379.87,-226.29],[-376.50,-226.08],
    [-374.88,-226.06],[-373.92,-225.99]],
  [[-378.64,-214.39],[-377.83,-214.52],[-376.33,-214.78],[-375.09,-215.10],
    [-374.18,-215.32]],
  [[-373.35,-215.53],[-371.76,-215.87],[-371.55,-215.93]],
  [[-370.66,-216.08],[-371.03,-217.70],[-372.73,-225.92],[-373.06,-226.49]],
];

function plantedEdge(art:SiteArt,points:[number,number,number][],seed:number){
  for(const [i,[x,z,height]] of points.entries())addDistrictTree(art,x,z,height,i%4===0?1:0,seed+i,'oldCity');
}

function* paving(art:SiteArt,outline:Ring,color='#aca898'){
  art.grade(outline,.088,color);
  yield;
}

function entryPosts(art:SiteArt,points:MapPoint[],color:string){
  for(const [x,z] of points){
    const y=art.floor(x,z);
    art.box(x,z,.124,.135,.248,y-.017,color);
    art.box(x,z,.149,.155,.026,y+.219,lightStone);
  }
}

export function* buildTrustGrounds(art:SiteArt){
  // Break the retaining wall at the pedestrian stairs and at the separate side drive.
  yield* ironBoundary(art,trustBoundary,{wall:'#a99b82',cap:'#c9bfa4',metal:'#62594a',
    plinth:.161,height:.309,post:'#afa38b',postPitch:.81,picketPitch:.075});
  entryPosts(art,[[-410.46,-203.84],[-411.30,-203.98],[-413.04,-204.35],[-415.67,-205.03]],'#ad9e82');
  yield* paving(art,[[-415.61,-205.00],[-413.11,-204.35],[-413.16,-204.15],
    [-414.58,-204.50],[-415.55,-204.76]],'#c3b9a4');
  yield* paving(art,[[-411.3,-203.92],[-410.48,-203.75],[-410.53,-204.28],
    [-410.71,-205.32],[-411.34,-205.56],[-411.60,-204.82]]);
  art.path([[-411.3,-204.30],[-411.85,-204.54],[-412.91,-204.77],[-413.62,-204.99]],.22,.098,'#c6bba4');
  art.grade([[-418.22,-205.99],[-415.91,-205.42],[-416.26,-206.42],[-417.98,-206.84]],.087,'#88915f');
  art.grade([[-412.98,-204.62],[-411.77,-204.39],[-411.69,-205],[-412.68,-205.33]],.087,'#8b9361');
  art.grade([[-414.13,-210.37],[-410.88,-209.49],[-410.60,-210.42],[-413.92,-211.34]],.089,'#9c7b5e');
  const court=yard(art,-412.41,-210.43,.269);
  for(const u of [-1.38,0,1.38]){
    art.path([court.at(u,-.368),court.at(u,.368)],.019,.102,'#ddd4b9');
  }
  art.path([court.at(-1.38,0),court.at(1.38,0)],.018,.102,'#ddd4b9');
  plantedEdge(art,[[-418.0,-205.91,1.10],[-417.20,-205.62,1.06],[-416.51,-205.38,.92],
    [-415.75,-205.11,1.14],[-412.85,-204.67,.88],[-411.9,-204.49,.85],[-411.21,-207.38,.81]],91);
  for(const [x,z] of [[-412.11,-204.50],[-415.84,-205.36],[-411.19,-205.45]])
    poleLight(art,x,z,.48);
}

export function* buildLabsGrounds(art:SiteArt){
  yield* ironBoundary(art,labBoundary,{wall:'#a59e8e',cap:'#bcb29e',metal:'#7a7a70',
    plinth:.228,height:.264,post:'#aaa08d',postPitch:.86,picketPitch:.137});
  entryPosts(art,[[-402.12,-206.68],[-400.88,-206.34]],'#aaa392');
  const arrival=yard(art,-401.77,-206.52,-.30);
  const base=arrival.grade(0,0);
  arrival.box(-.27,-.35,.12,.12,.231,base,lightStone);
  arrival.box(-.24,-.37,.5,.022,.073,base+.175,'#939d99','metal');
  for(const u of [-.46,.52]){
    const ground=arrival.grade(u,-.15);
    arrival.box(u,-.15,.025,.44,.150,ground,'#727f81','metal');
  }
  // The loop surrounds the lawn and palm row seen from the lab entrance.
  art.grade([[-408.50,-209.44],[-404.90,-209.73],[-404.79,-207.59],[-405.19,-206.94],
    [-405.94,-206.50],[-407.28,-206.52],[-408.12,-207.05],[-408.49,-207.93]],.085,'#839354');
  for(const [i,x] of [-408.17,-407.69,-407.17,-406.63,-406.10,-405.57,-405.15].entries()){
    addDistrictTree(art,x,-209.28-(i*.044),.86+(i%3)*.19,2,i+60,'oldCity');
    const z=-209.21-i*.044,y=art.floor(x,z);
    art.box(x,z,.14,.13,.033,y+.09,'#a4a18d');
  }
  art.path([[-408.54,-210.10],[-406.54,-210.31],[-404.71,-210.44]],.188,.099,'#c7beaa');
  art.path([[-406.48,-210.29],[-406.39,-209.94],[-406.22,-209.65]],.142,.096,'#bdb5a1');
  plantedEdge(art,[[-409.37,-213.41,1.03],[-409.38,-211.29,.88],[-407.79,-215.30,1.24],
    [-405.20,-215.45,.91],[-402.65,-213.67,1.07],[-402.54,-209.79,.83],[-407.80,-206.30,.97]],133);
  for(const [x,z] of [[-406.31,-210.04],[-405.13,-207.16],[-402.89,-209.07]])
    poleLight(art,x,z,.40);
}

export function* buildCinemaGrounds(art:SiteArt){
  yield* ironBoundary(art,cinemaBoundary,{wall:'#9a9588',cap:'#b8b1a0',metal:'#797d75',
    plinth:.104,height:.202,post:'#a29c8c',postPitch:.73,picketPitch:.081});
  // The upper concourse connects to the pavement between the two parking approaches.
  art.grade([[-398.68,-203.95],[-397.94,-204.24],[-393.65,-205.92],[-392.8,-206.42],
    [-392.55,-206.08],[-393.05,-205.57],[-398.37,-203.56]],.093,'#aeaaa0');
  yield* ironBoundary(art,[[[-398.60,-204.07],[-397.78,-204.40],[-396.83,-204.78]],
    [[-395.92,-205.14],[-394.35,-205.73],[-393.71,-205.96]]],
    {wall:'#9b998e',cap:'#b1afa3',metal:'#8c9185',plinth:.037,height:.137,picketPitch:.081});
  entryPosts(art,[[-398.47,-204.29],[-390.38,-206.07]],'#b0a797');
  for(const [x,z] of [[-398.6,-203.53],[-395.2,-205.04],[-391.97,-206.11],[-391.58,-201.28]])
    poleLight(art,x,z,.41);
  for(const [x,z] of [[-398.46,-202.36],[-392.22,-201.04],[-392.09,-201.66]]){
    const y=art.floor(x,z);
    art.box(x,z,.137,.14,.085,y+.076,'#777d76');
    art.box(x,z,.142,.151,.024,y+.152,lightStone);
  }
}

export function* buildHyattGrounds(art:SiteArt){
  yield* ironBoundary(art,[hotelBoundary[0],hotelBoundary[3]],{wall:'#656767',cap:'#a19d91',metal:'#646966',
    plinth:.152,height:.246,post:'#99968b',postPitch:.84,picketPitch:.081});
  yield* ironBoundary(art,hotelBoundary.slice(1,3),{wall:'#535958',cap:'#99998e',metal:'#646966',
    plinth:.247,height:.274,post:'#777d76',postPitch:.96,picketPitch:.25});
  entryPosts(art,[[-379.03,-215.28],[-378.64,-214.39],[-374.18,-215.32],[-373.35,-215.53],
    [-371.55,-215.93],[-370.66,-216.08]],'#b8b4a8');
  const sign=yard(art,-374.52,-215.54,-.218);
  const base=sign.grade(0,0);
  const board=sign.rectangle(0,0,.51,.145);
  art.prism(board,base+.088,.181,'#535957','#a3a096');
  const face=edgeFacing(walls(art,board),.2,.97);
  word(face,'PARK HYATT',.50,base+.19,.010,'#d9ceb5',false,.008,'lamp');
  const [lightX,lightZ]=sign.at(0,.12);
  art.uplight(lightX,lightZ,1.2,3.4);

  for(const [x,z,w,d,angle] of [
    [-378.92,-215.25,.58,.31,.21],[-377.86,-215.12,.81,.32,.20],
    [-375.63,-215.64,.81,.38,.20],[-374.78,-215.92,.62,.33,.20],
    [-372.53,-216.71,.52,.56,.22],
  ]){
    const y=art.floor(x,z)+.096;
    art.box(x,z,w,d,.081,y,'#77786b',angle);
    art.box(x,z,w-.063,d-.061,.013,y+.081,'#6d764c',angle);
    art.ellipsoid(x,z,y+.11,w*.34,.059,d*.35,'#6f8150',angle);
  }
  plantedEdge(art,[[-378.92,-215.27,.98],[-377.86,-215.25,1.12],[-376.64,-215.36,1.15],
    [-375.72,-215.66,1.23],[-374.88,-215.88,1.09],[-372.38,-217.02,1.1],
    [-381.97,-224.61,.93],[-378.63,-226.11,.79],[-373.0,-219.16,1.03]],173);
  const arrival=yard(art,-375.97,-215.66,-.166);
  art.grade(arrival.rectangle(0,0,4.02,.72),.086,'#a6a499');
  for(const u of [-1.41,-1.02,1.02,1.41]){
    const [x,z]=arrival.at(u,.11);
    poleLight(art,x,z,.44);
  }
  yield;
}
