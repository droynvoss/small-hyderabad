import { flutedColumn, openArch, yard, type Yard } from './heritage-district-kit';
import { poleLight } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import type { Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const hillDrive:Ring=[[84.45,13.96],[85.22,13.97],[86.05,14.20],[86.76,14.91],[87.66,15.77],
  [88.78,16.48],[90.25,17.17],[91.68,17.94],[92.65,18.38],[93.54,18.85]];

const falakGate:MapPoint=[-17.70,815.23];
const falakLowDrive:Ring=[[-24.03,812.29],[-21.97,811.93],[-19.59,812.44],[-18.61,814.72],falakGate,
  [-13.9,816.76],[-12.41,817.2],[-11.24,818.4],[-8.43,818.74],[-2.33,818.49],[-1.12,819.23],
  [1.76,820.5],[5.05,821.31],[7.67,821.01],[9.56,820.47],[12.81,819.23],[14.27,818.65],
  [16.32,818.23],[21.63,818.18],[22.08,818.15]];
const falakUpperDrive:Ring=[[7.67,821.01],[8.67,818.82],[10.12,816.29],[11.17,815.14],
  [13.47,813.52],[16.23,811.40],[17.66,811.03],[22.45,810.92],[26.90,810.82],[29.98,810.75]];
const falakEastDrive:Ring=[[38.58,787.87],[22.8,787.76],[21.09,788.65],[17.12,793.06],
  [13.32,796.36],[10.43,796.90],[8.77,796.95],[5.66,795.76],[.66,791.58],[-.55,790.96],
  [-4.77,789.47],[-6.25,789.24],[-7.55,789.58],[-8.55,790.19],[-10.13,791.87],
  [-10.93,793.12],[-11.24,794.25],[-11.18,795.53],[-10.45,796.75],[-7.71,798.60],[-7.1,800],
  [-6.91,804.15],[-7.05,805.89],[-7.63,807.27],[-8.82,808.63],[-10.66,809.64],[-12.74,810.44],
  [-13.39,812.04],[-13.42,813.70],[-13.39,814.33],[-13.24,815.61],[-12.69,816.46],[-12.41,817.20]];

export const hillEntrance= {center:[94.51,19.20] as MapPoint,turn:1.98};

function approachSteps(art:SiteArt,s:Yard,foot:number,landing:number,width:number,deck:number,stone:string) {
  const length=foot-landing;
  const base=s.grade(0,foot)+.119;
  const count=Math.max(3,Math.ceil(length/.12),Math.ceil((deck-base)/.035));
  for(let i=0;i<count;i++){
    const v=foot-(i+.5)*length/count, rise=(i+1)/count;
    const floor=Math.min(s.grade(0,v),s.grade(-width/2,v),s.grade(width/2,v))-.046;
    const top=base+(deck-base)*rise;
    if(top>floor)s.box(0,v,width,length/count+.012,top-floor,floor,stone);
  }
  // Narrow raised copings keep both sides aligned with the first and last treads.
  for(const side of [-1,1]){
    const u=side*(width/2+.032);
    art.beam(s.point(u,foot,base+.045),s.point(u,landing,deck+.045),.078,stone);
  }
}

export function* hillFortApproach(art:SiteArt,deck:number) {
  const porch=yard(art,...hillEntrance.center,hillEntrance.turn),foot=porch.at(0,.99);
  const drive=[...hillDrive,foot,porch.at(0,.81)];
  art.path(drive,.82,.076,'#aaa18d');
  art.path(drive,.63,.119,'#baab91');
  art.grade([porch.at(-.95,1.42),porch.at(.80,1.39),porch.at(.84,.55),porch.at(-.91,.55)],
    .121,'#b7a58b');
  approachSteps(art,porch,.95,.31,.93,deck,'#b9aa90');

  // The street panorama shows a surviving pointed doorway next to the closed blue works gate.
  const gate=yard(art,86.76,14.91,-.81),y=gate.grade(0,0);
  const masonry='#b2aa95',coping='#c3b9a2',blue='#668ba0';
  // Both ends of the hillside boundary meet the stone doorway and works gate.
  const boundary:Ring=[gate.at(-.85,0),[85.48,15.79],[84.42,16.32],[83.65,17.19],
    [83.39,18.33],[83.44,19.82],[84.0,20.30],[84.70,20.93],[85.37,21.30],
    [86.20,21.64],[87.10,22.05],[88.40,22.78],[91.13,23.20],[92.53,23.65],
    [93.75,24.85],[95.72,25.45],[97.53,25.74],[100.33,25.85],[102.85,25.63],
    [104.61,25.13],[105.10,23.83],[105.31,21.87],[104.51,20.24],[103.66,18.96],
    [102.28,17.42],[101.58,16.33],[100.03,15.11],[99.04,14.16],[98.16,13.65],
    [96.28,12.97],[94.48,12.55],[92.66,12.01],[90.69,11.78],[88.40,11.58],
    [87.36,11.72],[87.00,12.58],[86.94,13.32],gate.at(.34,0)];
  yield* buildFrontage(art,[boundary],{masonry:'#a79b83',cap:coping,base:.36,rail:0,pitch:1.2,iron:'#5d635a'});
  const old=yard(art,...gate.at(-.63,0),gate.turn);
  openArch(art,old,.49,.23,y+.031,.42,.53,.21,masonry,coping);
  old.box(0,-.066,.218,.024,.26,y+.038,'#807b69');
  old.box(0,0,.58,.25,.041,y+.567,coping);
  for(const u of [-.34,.34]){
    gate.box(u,0,.077,.11,.54,y,'#7b929c');
    gate.box(u,0,.11,.133,.049,y+.54,coping);
  }
  gate.box(0,0,.64,.033,.41,y+.095,blue);
  for(let i=0;i<16;i++){
    const u=(i-7.5)*.039;
    gate.box(u,.019,.013,.014,.41,y+.095,i%3===0?'#87a3af':'#7699a8');
  }
  gate.box(0,.030,.016,.013,.41,y+.095,'#597684');
  gate.box(-.09,.029,.148,.012,.083,y+.37,'#c4ba9f');
  // The small roof behind the gate is separate from the drive.
  const lodge=yard(art,87.42,15.15,-.93),ground=lodge.grade(0,0);
  lodge.box(0,0,.29,.26,.22,ground-.035,'#b3a189');
  lodge.box(0,0,.35,.30,.046,ground+.183,'#8a8070');
  yield* buildFrontage(art,[[[88.43,16.78],[89.77,17.54],[91.38,18.23],[92.58,18.83]]],
    {masonry:'#9b886f',cap:'#b3a185',base:.17,rail:0,pitch:1.34,iron:'#5d635a'});
}

export function* falaknumaApproach(art:SiteArt,x:number,z:number,deck:number,compound:Ring) {
  const road='#a49f94',edge='#b4aa96',stone='#d3c3a5',cream='#eee0c7';
  for(const path of [falakLowDrive,falakUpperDrive,falakEastDrive]){
    art.path(path,.78,.093,edge);
    art.path(path,.62,.121,road);
    yield;
  }
  art.grade([[23.65,810.43],[29.95,810.41],[30.15,811.30],[28.40,811.57],[25.33,811.58],[23.58,811.25]],
    .131,'#c3b9a5');
  art.path([[x,810.79],[x,z-1.21]],1.50,.137,stone);
  const entry=yard(art,x,z,Math.PI);
  approachSteps(art,entry,1.23,.33,2.27,deck,stone);
  // Two terraced returns at the ends of the formal carriage court.
  for(const side of [-1,1]){
    const u=x+side*1.19;
    for(const nz of [z-1.24,z-.43]){
      const y=art.floor(u,nz)+.126;
      art.box(u,nz,.14,.14,.20,y,'#c2b398');
      art.box(u,nz,.18,.18,.039,y+.20,cream);
    }
  }
  for(const [a,b] of [[9.79,816.86],[12.48,814.56],[15.78,811.28],[19.78,811.34],[22.97,811.31],[30.17,810.45]]){
    poleLight(art,a,b,.58);
  }

  const gate=yard(art,...falakGate,-1.20),y=gate.grade(0,0)+.077;
  openArch(art,gate,1.37,.78,y,.70,.88,.28,'#ddd1b8',cream);
  gate.box(0,0,1.48,.35,.081,y+.884,cream);
  gate.box(0,0,1.46,.30,.046,y+.966,stone);
  for(const side of [-1,1]){
    for(const u of [side*.533,side*.661]){
      const [a,b]=gate.at(u,.186);
      flutedColumn(art,a,b,y+.016,.79,.042,cream,'#dac9a9');
    }
    gate.box(side*.57,0,.27,.32,.070,y+1.02,cream);
    gate.box(side*.70,-.003,.067,.34,.24,y+.96,stone);
    for(let i=0;i<5;i++){
      gate.box(side*(.39+i*.064),.126,.030,.041,.129,y+1.04,'#cdbda1');
    }
    gate.box(side*.54,.126,.365,.050,.035,y+1.17,cream);
    const [a,b]=gate.at(side*.53,.26);
    art.glow(a,b,y+.54,2.4,7.4);
  }
  gate.box(0,.137,.44,.055,.068,y+.989,cream);
  yield* buildFalaknumaBoundary(art,gate,compound);
}

// The tiled survey follows the enclosure rather than the wider heritage precinct.
function* buildFalaknumaBoundary(art:SiteArt,gate:Yard,compound:Ring) {
  const mainGate=compound.findIndex(([x,z])=>x===-17.694&&z===815.244);
  const upperGate=compound.findIndex(([x,z])=>x===-13.417&&z===813.696);
  const northWestJamb:MapPoint=[-13.94,813.69],northEastJamb:MapPoint=[-12.88,813.70];
  // Follow the outside of the service wings where a roof and the survey line share an edge.
  const edge=compound.map(([x,z]):MapPoint=>{
    if(z>=793.373&&z<=793.375)return [x,792.98];
    if(x>=.14&&x<=.36&&z>=793&&z<803.3)return [.50,z];
    if(z===815.826||z===815.809)return [x,815.99];
    if(z===820.113)return [34.28,820.16];
    if(z===820.084)return [33.82,820.17];
    return [x,z];
  });
  const southTie:MapPoint=gate.at(-1.22,.12),northTie:MapPoint=gate.at(1.12,.06);
  const shortRun:Ring=[northTie,...edge.slice(mainGate+2,upperGate),northWestJamb];
  const outerRun:Ring=[northEastJamb,...edge.slice(upperGate+1),...edge.slice(0,mainGate),southTie];
  yield* buildFrontage(art,[shortRun,outerRun],
    {masonry:'#a69b84',cap:'#c6b69a',base:.34,rail:0,pitch:1.54,iron:'#646b5e'});
  yield* buildFrontage(art,[[southTie,gate.at(-.665,0)],[gate.at(.665,0),northTie]],
    {masonry:'#bbae96',cap:'#eee0c7',base:.27,rail:.16,pitch:.54,iron:'#6b7162',picketSpacing:.063});
  for(const [x,z] of [northWestJamb,northEastJamb]){
    const y=art.floor(x,z);
    art.box(x,z,.145,.158,.37,y-.025,'#bbae94');
    art.box(x,z,.18,.19,.042,y+.344,'#d2c1a1');
  }
}
