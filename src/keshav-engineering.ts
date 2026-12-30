import { gable, yard } from './heritage-district-kit';
import { poleLight, roofEdge, walls } from './hitec-facade';
import { doorway, teachingBays } from './keshav-buildings';
import { basketball, football } from './college-courts';
import type { Ring, SiteArt } from './site-model-kit';
import { engineeringGrounds } from './kmit-grounds';

const shell='#fbefdb', iron='#3e555a', red='#ac4936', sand='#e4cb9f', drive='#927e71';

// The main porticos face one another across the playing fields. The mapped
// administration footprint is part of the long northern block. Keep a
// genuine light well in the older southern wing.
// https://www.openstreetmap.org/way/1545717984
// https://www.openstreetmap.org/way/1546117809
function* teachingBlock(art:SiteArt,north:boolean){
  const q=north?yard(art,1672.99,89.988,-.006):yard(art,1666.1,105.789,Math.PI-.022);
  const w=north?11.05:9.2,d=north?3.02:3.09;
  const ring=q.rectangle(0,0,w,d);
  const courts=north?[q.rectangle(-2.03,-.33,.678,1.34),q.rectangle(2.21,-.33,.68,1.34)]
    :[q.rectangle(2.03,-.02,1.2,1.75)];
  const front=walls(art,ring),levels=north?2:3;
  const t=north?.471:.43;
  const base=q.grade((.5-t)*w,d/2)+.065,top=base+levels*.453+.064;
  const floor=Math.min(base-.12,...ring.map(([x,z])=>art.floor(x,z)-.08));
  art.prism(ring,floor,top-floor,shell,'#d8ccb7',courts);
  roofEdge(art,ring,top+.037,shell,.06);
  for(const [index,wall] of front.entries()){
    teachingBays(wall,base,top,levels,index===2?red:'#ceae8d',index===2,index===2?t:undefined);
    if(index===2){
      doorway(wall,t,base,.388,red,north?'KMEC':'NGIT');
      for(let i=0;i<=12;i++){
        const u=w*(i/12-.5);
        if(Math.abs(u-(.5-t)*w)<.83)continue;
        q.box(u,d/2+.045,.066,.109,top-base,base,shell);
      }
    }
    yield;
  }
  for(const h of courts){
    art.grade(h,.055,'#7d984c');
    roofEdge(art,h,top+.028,shell,.041);
    for(const edge of walls(art,h,true))teachingBays(edge,base,top,levels,'#e5caa3',false);
  }
  for(const u of north?[-3.98,.12,4.41]:[-2.03,3.49]){
    const [x,z]=q.at(u,0);
    gable(art,yard(art,x,z,q.turn+Math.PI/2),0,0,d-.069,1.74,top,.193,'#c96b4c','#a44936',.15);
  }
  for(const u of north?[-2.69,1.4]:[-.437,.487]){
    q.box(u,-.859,.41,.574,.192,top,shell);
    q.box(u,-.859,.467,.637,.039,top+.192,'#b0a692');
    art.cylinder(...q.at(u,.571),.101,.133,top,'#465961',10);
  }
}

function commons(art:SiteArt){
  const cafe:Ring=[[1678.7,101.66],[1677.08,101.72],[1677.31,104.6],[1679.27,104.75],
    [1679.22,103.82],[1679.33,103.3],[1678.91,103.09],[1678.72,102.6]];
  const base=art.floor(1677.19,103.08)+.058;
  art.prism(cafe,base-.129,.651,'#ecd2ab','#ece6db');
  roofEdge(art,cafe,base+.549,shell,.042);
  for(const [i,f] of walls(art,cafe).entries()){
    if(f.length<.48)continue;
    teachingBays(f,base,base+.522,1,'#8f5439',i===1,i===1?.47:undefined);
    if(i===1)doorway(f,.47,base,.285,'#6a5339');
  }
  const shed=yard(art,1676.611,105.92,-.011);
  const deck=shed.grade(0,0)+.059;
  shed.box(0,0,1.563,1.541,.531,deck-.111,'#dbc4a2');
  gable(art,shed,0,0,1.616,1.596,deck+.416,.168,'#c47456','#a75440');
  for(const x of [-.369,.369]){
    shed.box(x,-.776,.543,.029,.352,deck,iron);
    for(let i=1;i<7;i++)shed.box(x,-.795,.53,.012,.012,deck+.046*i,'#81918f');
  }
  const terrace=yard(art,1678.385,105.887);
  art.grade(terrace.rectangle(0,0,1.48,1.856),.055,'#d6ae85');
  for(const i of [-1,1])for(const j of [-1,0,1]){
    const x=.339*i,z=.567*j,y=terrace.grade(x,z)+.061;
    art.cylinder(...terrace.at(x,z),.022,.075,y,iron,6);
    art.cylinder(...terrace.at(x,z),.113,.026,y+.075,shell,10);
    for(const dir of [-1,1])terrace.box(x+.162*dir,z,.071,.211,.059,y,red);
  }
}

function boundary(art:SiteArt){
  // The unclosed segment is the shared street entrance. Perimeter follows
  // OSM 1546120336–38 and the western access lane in the aerial survey.
  for(let i=1;i<engineeringGrounds.length;i++){
    const [x,z]=engineeringGrounds[i-1],[a,b]=engineeringGrounds[i];
    const q=yard(art,x,z,Math.atan2(b-z,a-x));
    const length=Math.hypot(b-z,a-x),n=Math.ceil(length/.847),w=length/n;
    for(let j=0;j<n;j++){
      const u=(j+.5)*w,low=q.grade(u,0);
      q.box(u,0,w,.048,.16,low,'#cfad84');
      q.box(u,0,w,.062,.025,low+.156,shell);
      q.box(j*w,0,.083,.081,.221,low,red);
    }
  }
  const entry=yard(art,1672.58,107.48);
  for(const side of [-1,1]){
    const x=.71*side,y=entry.grade(x,0);
    entry.box(x,0,.153,.17,.508,y,shell);
    entry.box(x,0,.199,.195,.066,y+.508,red);
    entry.box(x,0,.089,.093,.056,y+.574,'#f9dd8b','lamp');
    entry.box(x-side*.092,-.312,.033,.586,.274,y+.056,iron);
  }
  entry.box(1.175,-.378,.646,.554,.416,entry.grade(1.175,-.378),shell);
  entry.box(1.175,-.378,.71,.622,.051,entry.grade(1.175,-.378)+.416,red);
  entry.box(1.175,-.092,.467,.021,.135,entry.grade(1.175,-.378)+.18,iron,'glass');
}

const motorLoop:Ring=[[1672.3,108.24],[1672.55,107.47],[1673.62,106.56],[1674.85,104.91],
  [1674.97,104.38],[1674.85,103.74],[1674.57,103.25],[1674.1,102.93],[1661.59,103.18],
  [1661.36,102.9],[1661.31,102.13],[1662.705,97.28],[1665.82,92.55],[1666.08,92.27],
  [1666.51,92.11],[1678.56,92.02]];
const loopNorth:Ring=[[1674.92,104.14],[1676.14,103.67],[1676.56,103.06],[1676.62,102.47],
  [1676.5,101.87],[1676.13,101.48],[1675.72,101.37],[1661.41,101.88]];

function* landscape(art:SiteArt){
  art.grade(engineeringGrounds,.037,'#cdb385');
  boundary(art);
  art.grade([[1661.585,102.132],[1675.56,101.653],[1675.948,102.234],[1675.471,103.333],
    [1674.31,102.706],[1661.66,102.931]],.043,'#8d9a4e');
  art.grade([[1664.976,94.71],[1666.8,92.368],[1675.13,92.289],[1675.18,93.836]],.044,'#91a754');
  art.path(motorLoop,.418,.061,drive);
  art.path(loopNorth,.402,.062,drive);
  art.path([[1675.72,101.37],[1675.4,94.09],[1664.79,94.45]],.358,.061,drive);
  art.path([[1676.13,101.48],[1677.41,99.88],[1678.36,97.11],[1678.43,94.56],[1678.56,92.02]],.308,.06,drive);
  art.path([[1661.31,102.13],[1660.83,103.92],[1660.58,106.55]],.337,.06,drive);
  // A turning pad finishes the west lane beside the end wall of NGIT.
  art.grade([[1660.31,106.32],[1661.12,106.35],[1661.09,107.07],[1660.24,107.04]],.059,drive);
  const walks:Ring[]=[
    [[1670.165,94.28],[1670.334,101.573]],
    [[1672.49,107.39],[1671.99,106.26],[1671.72,103.93],[1671.33,103.445],[1665.513,103.556],[1665.47,104.03]],
    [[1673.31,94.16],[1673.309,91.675]],
    [[1676.52,103.18],[1677.06,103.073]],
    [[1676.13,103.673],[1676.61,104.41],[1676.611,105.19]],
    [[1676.61,104.41],[1677.71,105.1]],
  ];
  for(const [i,line] of walks.entries()){
    art.path(line,i===1?.319:.224,.059,sand);
    if(i<4)(art.pedestrianRoutes??=[]).push({path:line,offset:.068,count:[4,6,3,1][i],closed:false,
      speed:.121,passing:.038,fixedPace:true});
  }
  yield;
  basketball(art,yard(art,1668.275,99.598,-.017),1.632,2.925,true);
  football(art,yard(art,1672.136,97.942,-.031),3.13,6.18,'#789748');
  const nets=yard(art,1674.74,96.108,-.023);
  art.grade(nets.rectangle(0,0,.564,2.637),.054,'#477d49');
  art.grade(nets.rectangle(0,0,.216,2.272),.062,'#daa875');
  for(const dir of [-1,1]){
    for(const v of [-1.31,0,1.31])nets.box(dir*.27,v,.019,.019,.368,nets.grade(dir*.27,v)+.053,iron);
    for(let j=1;j<=4;j++)nets.box(dir*.27,0,.012,2.622,.008,nets.grade(dir*.27,0)+.052+.09*j,iron);
    nets.box(0,dir*.948,.219,.022,.009,nets.grade(0,dir*.948)+.069,shell);
  }
  yield;
  const parking=yard(art,1680.24,97.368,.327);
  art.grade(parking.rectangle(0,0,1.885,5.77),.052,'#b79875');
  for(let i=0;i<15;i++){
    const v=i*.293-2.258;
    if(i%5!==0)art.parkVehicle('car',...parking.at(.496,v),parking.turn,.439,.065,['#fcf5dc','#31536c','#959a98','#b9533d'][i%4]);
    art.path([parking.at(.207,v-.147),parking.at(.805,v-.147)],.012,.061,shell);
    if(i<12)art.parkVehicle('scooter',...parking.at(-.547,i*.119-1.09),parking.turn,.196,.062);
  }
  art.path([[1677.94,98.46],[1679.772,98.747]],.374,.059,drive);
  for(const [x,z] of [[1671.43,106.26],[1674.48,104.46],[1676.96,101.89],[1662.12,103.61],
    [1669.35,103.831],[1667.05,92.626],[1674.18,92.593],[1671.04,93.78],[1676.03,99.01]])poleLight(art,x,z,.477);
}

export function* engineeringCampus(art:SiteArt){
  yield* landscape(art);
  yield* teachingBlock(art,true);
  yield* teachingBlock(art,false);
  commons(art);
  yield;
  const rows:[number,number,number,number,number][]=[
    [1662,102.504,1674.93,102.046,16],[1663.08,101.366,1669.79,101.175,8],
    [1666.66,92.843,1672.45,92.826,7],[1666.14,93.928,1672.74,93.61,7],
    [1674.186,93.595,1677.926,93.56,5],[1679.08,88.623,1684.98,88.2,7],
    [1680.94,89.7,1684.432,89.57,5],[1679.29,90.407,1683.27,92.642,6],
    [1681.81,90.125,1680.12,93.35,4],[1662.785,98.51,1662.145,100.661,4],
    [1664.89,97.57,1668.75,97.58,5],[1674.18,97.913,1674.3,100.634,4],
    [1661.18,104.26,1660.918,106.75,4],[1668.3,88.198,1677.07,88.029,10],
    [1682.842,94.02,1680.29,100.158,7],[1679.27,100.692,1677.53,101.024,3],
    [1677.737,107.012,1678.683,106.96,2],[1675.972,94.812,1676.219,100.31,6],
  ];
  let i=0;
  for(const [x,z,a,b,n] of rows){
    for(let j=0;j<n;j++){
      const t=j/(n-1),u=x+t*(a-x)+.087*Math.sin(8*i),v=z+t*(b-z)+.067*Math.cos(19*i);
      art.tree(u,v,.69+.097*(i*7%6),['#507c41','#337053','#639341','#75923a'][i%4],false,'canopy',.044);
      if(++i%14===0)yield;
    }
  }
}
