import { oval, type Ring, type SiteArt } from './site-model-kit';
import { buildFrontage } from './landmark-boundaries';
import { doorOn, flutedColumn, yard, wideSteps, motorbike } from './heritage-district-kit';
import { facadeMark, poleLight, roofEdge, walls } from './hitec-facade';
import { block, curtain, gate, nightEntry, roof } from './streetscape-model-kit';
import { parking } from './waterfront-grounds';
import type { MapPoint } from './transit-data';

const ivory='#ede8d7',limestone='#d6c7b3',slate='#485a61',paving='#bfae99',sage='#758c4c';

function* enclosure(art:SiteArt,runs:Ring[],color=limestone){
  yield* buildFrontage(art,runs,{base:.12,rail:.105,pitch:.77,picketSpacing:.093,masonry:color,cap:ivory,iron:slate});
}

function planting(art:SiteArt,trees:Ring){
  for(const [i,[x,z]] of trees.entries()){
    art.grade(oval(x,z,.183,.19,9),.075,sage);
    art.tree(x,z,.54+.105*(i%4),['#648343','#43805d','#809345'][i%3],i%4===1);
  }
}

type Residence={
  ring:Ring;wall:Ring;approach:Ring;direction:MapPoint;trees:Ring;
  height:number;floors:number;stone:string;accent:string;bank?:boolean;
};

function* residence(art:SiteArt,plan:Residence){
  const {ring,wall,approach,direction,trees,height,floors,stone,accent,bank}=plan;
  art.grade(wall,.035,'#c7bcab');
  yield* enclosure(art,[wall],stone);
  const house=block(art,{p:ring,h:height},stone,'#c0b9aa',direction);
  const {front,grade,top}=house;
  const [x,,z]=front.point(.5,0,.025);
  art.path([...approach,[x,z]],.51,.067,paving);
  art.lamp(...wall[0],art.floor(...wall[0])+.27);
  planting(art,trees);
  const stilt=.36;
  yield* curtain(house,floors,{band:'punched',colors:['#3b5c64','#65787d','#355263'],frame:stone,pitch:.46},stilt,.085);
  const rise=(height-stilt-.085)/floors;
  for(const face of house.faces){
    if(face.length<.73)continue;
    const bays=Math.max(2,Math.round(face.length/.57));
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays;
      if(face===front&&Math.abs(t-.5)<.35)continue;
      face.panel((i+.11)/bays,(i+.89)/bays,grade+.044,grade+.316,slate,'glass');
    }
    if(face!==front&&face.length<2.6)continue;
    for(let level=0;level<floors;level++){
      if(bank&&level===0&&face===front)continue;
      const y=grade+stilt+level*rise;
      const n=Math.max(1,Math.round(face.length/1.65));
      for(let i=0;i<n;i++){
        const l=(i+.19)/n,r=(i+.81)/n;
        face.ledge(l,r,y,y+.033,.102,ivory);
        face.ledge(l,r,y+.032,y+.084,.099,accent);
        for(const d of [.09,.129])art.beam(face.point(l,y+d,.099),face.point(r,y+d,.099),.011,slate);
        for(const j of [l,(l+r)/2,r])art.beam(face.point(j,y+.078,.099),face.point(j,y+.135,.099),.012,slate);
      }
    }
    face.ledge(.002,.998,top-.082,top-.032,.074,ivory);
  }
  nightEntry(art,front,accent,.206,.34);
  if(bank){
    front.ledge(.04,.96,grade+.505,grade+.71,.134,'#18548c');
    facadeMark(front,'SBI',.5,grade+.605,.69,.17,.145,ivory,true,'SBI');
    for(const [i,u] of [.14,.22,.30].entries()){
      const [a,,b]=front.point(u,0,.33);
      motorbike(art,[a,b],-.22,i===1?'#953d35':slate);
    }
  }
  roof(art,house,ivory);
  yield;
}

// Two apartment courts follow the lane behind Katriya. Their gates open east.
function* aditya(art:SiteArt){
  yield* residence(art,{
    ring:[[-52.93,-223.24],[-49.21,-222.76],[-49.66,-220.76],[-53.29,-221.41]],
    wall:[[-48.74,-222.12],[-48.56,-223.26],[-53.49,-223.88],[-53.94,-221.24],[-49.04,-220.39],[-48.93,-221.19]],
    approach:[[-48.25,-221.48],[-48.95,-221.63]],direction:[1,.2],trees:[[-53.52,-221.7],[-49.08,-222.87],[-49.39,-220.62]],
    stone:'#e6d8b7',accent:'#b07652',height:1.61,floors:4,
  });
}

function* shreya(art:SiteArt){
  yield* residence(art,{
    ring:[[-53.31,-220.12],[-49.7,-219.48],[-50.11,-216.69],[-53.6,-217.22]],
    wall:[[-49.13,-218.57],[-49.07,-220.26],[-53.88,-221.09],[-54.34,-216.86],[-49.37,-216.26],[-49.24,-217.71]],
    approach:[[-48.66,-218.13],[-49.4,-218.13]],direction:[1,.14],trees:[[-49.5,-216.61],[-53.95,-217.3],[-53.59,-220.51]],
    stone:'#e3d3c8',accent:'#936451',height:1.95,floors:5,
  });
}

function* lake(art:SiteArt){
  yield* residence(art,{
    ring:[[.31,-363.12],[.93,-363.17],[3.67,-356.39],[3.73,-354.58],[.31,-354.6]],
    wall:[[2.61,-360.09],[1.16,-363.88],[.086,-363.91],[.086,-354.05],[4.74,-354.38],[4.17,-355.93],[2.96,-359.12]],
    approach:[[3.21,-359.61],[2.73,-359.52]],direction:[1,-.4],trees:[[.95,-363.49],[4.24,-354.68]],
    stone:'#e0dbcb',accent:'#8b6852',height:2.62,floors:7,
  });
  parking(art,4.09,-355.32,Math.PI/2,2);
}

function* amrutha(art:SiteArt){
  yield* residence(art,{
    ring:[[-79.98,-222.94],[-77.83,-223.86],[-76.67,-223.79],[-75.57,-223.42],[-76.09,-222.17],[-75.47,-219.87],[-78.05,-218.74]],
    wall:[[-79.74,-220.99],[-80.57,-223.16],[-77.96,-224.23],[-75.58,-224.14],[-75.19,-223.2],[-75.67,-222.19],[-74.99,-219.54],[-78.26,-218.11],[-79.36,-220.1]],
    approach:[[-80.52,-220.28],[-79.51,-220.54]],direction:[-1,.41],trees:[[-78.16,-218.46],[-77.15,-218.93],[-75.3,-219.71],[-76.91,-224.04]],
    stone:'#e5dfd4',accent:'#9a6549',height:2.64,floors:7,
  });
}

function* bank(art:SiteArt){
  yield* residence(art,{
    ring:[[-52.32,-207.48],[-49.65,-206.82],[-50.16,-204.79],[-52.86,-205.41]],
    wall:[[-51.21,-204.58],[-49.97,-204.31],[-49.34,-207],[-52.54,-207.77],[-53.15,-204.97],[-52.06,-204.74]],
    approach:[[-51.73,-204.08],[-51.66,-204.67]],direction:[-.22,1],trees:[[-52.91,-205.19],[-50.11,-204.58]],
    stone:'#d9c7ab',accent:'#39648c',height:2.17,floors:5,bank:true,
  });
}

function* care(art:SiteArt){
  const p:Ring=[[-31.89,-204],[-30.41,-203.64],[-31.38,-201.12],[-32.52,-201.42]];
  const garage=block(art,{p,h:.94},'#e4e0d3','#a59f94',[-.27,1]);
  const {grade:y,front}=garage;
  const forecourt:Ring=[[-32.69,-200.5],[-32.49,-201.52],[-31.37,-201.21],[-31.47,-200.22]];
  art.grade(forecourt,.053,'#aaa499');
  for(const t of [.27,.73]){
    front.panel(t-.20,t+.20,y+.04,y+.59,'#23404c','glass');
    for(const f of [-.18,0,.18])front.panel(t+f-.01,t+f+.01,y+.05,y+.59,slate,'metal',.024);
  }
  front.ledge(0,1,y+.57,y+.61,.133,'#c62923');
  front.panel(.008,.992,y+.61,y+.899,ivory,'solid',.02);
  facadeMark(front,'3M',.793,y+.756,.35,.196,.034,'#d12b20',false,null);
  facadeMark(front,'Car Care',.362,y+.75,.58,.114,.034,'#2b3335',false,null);
  const sec=garage.faces.find(face=>face.nx<-.8);
  sec?.panel(.04,.96,y+.43,y+.66,'#547786','glass');
  roof(art,garage,slate);
  parking(art,-32.23,-200.95,.26,1);
  yield;
}

// Raj Bhavan Road frontage. The long narrow polygons on the axis of the
// portico form a planted divider between two drives, not a pair of sheds.
const estate:Ring=[
  [-33.25,-162.64],[-30.94,-171.43],[-34.13,-172.01],[-44.63,-173.37],
  [-46.02,-171.85],[-47.03,-171.65],[-50.24,-170.94],[-54.93,-171.06],
  [-56.37,-167.98],[-59.67,-167.77],[-59.88,-164.47],[-59.72,-156.58],
  [-58.84,-153.28],[-51.61,-152.62],[-51.2,-151.51],[-43.19,-151.45],
  [-36.35,-151.05],[-33.44,-161.65],
];
const wings: [Ring,number][]=[
  // Northern court, annex and solar canopy.
  [[[-53.41,-170.09],[-50.38,-169.96],[-50.48,-168.12],[-53.48,-168.21]],1.16],
  [[[-59.23,-167.21],[-57.33,-167.15],[-57.28,-166.57],[-56.78,-166.52],[-56.82,-165.82],[-59.29,-165.87]],.58],
  [[[-49.78,-166.37],[-47.99,-166.31],[-48.09,-164.98],[-49.84,-165.03]],.49],
  [[[-45.38,-168.94],[-44.26,-168.94],[-44.22,-166.26],[-45.31,-166.24]],.49],
  // East pavilion and two smaller garden buildings.
  [[[-38.26,-164.08],[-37.85,-167.28],[-36.97,-167.29],[-36.79,-168.64],[-35.92,-168.52],[-36.23,-165.11],[-35.37,-164.98],[-35.44,-164.53],[-36.19,-164.63],[-36.23,-163.87]],.71],
  [[[-50.31,-153.39],[-49.08,-153.36],[-49.15,-151.98],[-50.36,-152.02]],.48],
  [[[-46.91,-152.81],[-45.41,-152.7],[-45.46,-151.92],[-46.97,-152.03]],.37],
  [[[-45.89,-171.29],[-45.21,-171.42],[-44.99,-170.23],[-45.68,-170.1]],.47],
];
function* grounds(art:SiteArt){
  const chalk='#f1e9d8',bronze='#98734c',green='#40684a';
  art.grade(estate,.016,'#749457');
  const main=yard(art,-33.94,-160.17,.059);
  // Split the outer wall at each road. Keep the service lanes supplied by
  // the road tile intact up to the junctions.
  yield* enclosure(art,[
    [estate[0],...estate.slice(1,5),[-47.22,-171.61]],
    [[-48.33,-171.36],...estate.slice(6,10),[-59.83,-165.32]],
    [[-59.88,-164.32],...estate.slice(11,17),[-34.3,-159.05],main.at(0,1.07)],
    [main.at(0,-1.07),estate[17]],
  ],chalk);
  gate(art,estate[17],estate[0],slate);
  gate(art,[-47.22,-171.61],[-48.33,-171.36],slate);
  gate(art,[-59.83,-165.32],[-59.88,-164.32],slate);
  art.grade(main.rectangle(.435,0,1.03,2.15),.038,'#c4ac8e');
  art.grade(main.rectangle(-9.762,0,2.61,1.908),.045,'#cfb99c');
  for(const s of [-1,1]){
    gate(art,main.at(0,s*.336),main.at(0,s*1.07),slate,false);
    const drive:Ring=[main.at(1.01,s*.68),main.at(-.34,s*.68),main.at(-1.25,s*.62),main.at(-7.91,s*.62),main.at(-9.08,s*.443),[-44.91,-160.57]];
    art.path(drive,.784,.051,'#cfb99c');
    const [x,z]=main.at(-.15,s*1.314);
    const y=art.floor(x,z);
    main.box(-.15,s*1.314,.514,.455,.342,y,chalk);
    main.box(-.15,s*1.314,.576,.499,.056,y+.341,'#c6b4a1');
    main.box(.119,s*1.314,.026,.212,.247,y,'#76564a');
    for(let j=0;j<8;j++){
      const [u,v]=main.at(-1.35-j*1.027,1.325*s);
      const b=art.floor(u,v);
      art.cylinder(u,v,.027,.38,b,'#755437',7);
      art.ellipsoid(u,v,b+.535,.161,.394,.165,green);
    }
  }
  const y=main.grade(0,0);
  main.box(0,0,.17,.608,.592,y,'#514c46');
  main.box(.095,0,.032,.535,.535,y+.014,chalk);
  const panel=walls(art,main.rectangle(.124,0,.04,.402))[1];
  main.box(.124,0,.04,.402,.402,y+.052,'#222f32');
  facadeMark(panel,'LOK BHAVAN',.5,y+.273,.352,.055,.009,chalk,true,null);
  main.box(.153,0,.02,.064,.076,y+.341,bronze);
  const strip=main.rectangle(-4.71,0,7.56,.406);
  art.grade(strip,.059,chalk);
  art.grade(main.rectangle(-4.71,0,7.47,.309),.069,'#52773e');
  for(let i=0;i<23;i++){
    const [x,z]=main.at(-1.24-.311*i,0);
    art.ellipsoid(x,z,art.floor(x,z)+.125,.152,.082,.131,i%3?'#77994d':'#b99544');
  }
  for(const j of [1,3,5,7])poleLight(art,...main.at(-j,-1.128),.514);
  // Narrow garden links and the forecourt off the existing northern drive.
  art.path([[-47.62,-154.46],[-47.66,-153.27],[-46.23,-153.17],[-46.23,-152.74]],.186,.066,paving);
  art.path([[-49.72,-153.83],[-49.72,-153.28]],.29,.067,paving);
  art.path([[-42.46,-159.27],[-42.42,-156.17],[-42.32,-155.46]],.157,.064,paving);
  art.path([[-37.08,-163.98],[-37.16,-162.91]],.28,.068,paving);
  art.path([[-50.36,-169.34],[-49.19,-169.26]],.29,.057,paving);
  art.path([[-45.3,-167.36],[-46.64,-167.41]],.271,.057,paving);
  art.path([[-46.76,-170.36],[-45.72,-170.57]],.209,.055,paving);
  const water=main.grade(-8.34,5.85);
  main.box(-8.34,5.85,1.01,1.39,.088,water,'#bcac8b');
  main.box(-8.34,5.85,.84,1.21,.022,water+.089,'#557e7c');
  for(const [i,[p,h]] of wings.entries()){
    const house=block(art,{p,h},i===4?'#eee2cb':'#dcd1b8','#ccc3b5',i===0?[1,0]:[0,1]);
    const {grade,top}=house;
    for(const f of house.faces){
      if(f.length<.61)continue;
      const n=Math.floor(f.length/.348),floors=Math.max(1,Math.round(h/.368));
      for(let k=0;k<floors;k++){
        const b=grade+k*h/floors;
        f.ledge(0,1,b+h/floors-.049,b+h/floors-.013,.035,chalk);
        for(let j=0;j<n;j++)f.panel((j+.19)/n,(j+.81)/n,b+.088,b+h/floors-.098,slate,'glass');
      }
    }
    roofEdge(art,p,top+.036,chalk,.04);
    if(i===4||i===0)nightEntry(art,house.front,bronze,.13,.36);
    if(i===0||i===1)for(let k=0;k<3;k++)for(let j=0;j<(i?4:7);j++){
      art.box((i?-59:-53.08)+.377*j,(i?-166.88:-169.53)+.318*k,.348,.281,.04,top,'#3f556a',-.04);
    }
    yield;
  }
  // The roadside canopy continues right up to the garden wall.
  for(const [i,[x,z]] of ([
    [-35.67,-158.03],[-35.83,-156.92],[-36.32,-155.81],[-36.51,-154.48],[-36.94,-153.23],
    [-37.74,-151.99],[-38.98,-152.26],[-40.18,-152.18],[-41.34,-152.56],[-42.16,-153.14],
    [-43.47,-152.44],[-44.62,-152.18],[-37.19,-155.19],[-37.51,-156.35],[-36.74,-157.58],
    [-43.99,-165.62],[-43.12,-166.18],[-42.36,-166.91],[-41.99,-168.09],[-40.97,-168.88],
    [-39.64,-169.69],[-38.24,-170.51],[-36.98,-171.12],[-35.92,-171.29],[-34.66,-170.96],
    [-32.31,-170.14],[-32.72,-169.08],[-33.09,-167.96],[-33.46,-166.93],[-33.73,-165.87],
    [-34.21,-164.58],[-34.92,-163.76],[-41.27,-165.94],[-40.38,-166.27],[-39.28,-165.47],
    [-51.03,-165.27],[-50.58,-166.46],[-54.52,-165.01],[-54.39,-168.05],[-54.36,-169.43],
    [-52.74,-170.62],[-51.63,-170.45],[-55.55,-169.74],[-57.06,-167.62],[-57.84,-163.73],
    [-55.56,-157.53],[-55.41,-156.27],[-55.22,-155.38],[-56.06,-153.88],[-57.93,-154.01],
  ] as Ring).entries()){
    art.tree(x,z,1.065+(i*3%5)*.113,['#386e42','#528048','#327755','#568f46'][i%4],false,'canopy');
    if(i%12===11)yield;
  }
  // Dense canopy on the west and south edges, with clear sight lines
  // down the central lawn, the gate avenue and both service drives.
  for(const [x,z,n,m] of [
    [-59.16,-163.81,3,8],[-57.98,-155.5,4,2],[-55.68,-166.59,5,2],
    [-43.66,-158.31,6,2],[-41.08,-156.11,4,4],[-44.55,-154.35,3,2],
    [-43.16,-171.23,3,3],[-35.17,-169.95,2,3],
  ]){
    for(let a=0;a<n;a++)for(let b=0;b<m;b++){
      const i=a*11+b,u=x+a*1.03+.216*Math.sin(i*2.2),v=z+b*1.04+.213*Math.cos(i*3.7);
      if(u> -42&&v< -164)continue;
      if((u> -37.61&&v> -157.9)||(u< -56.3&&u> -57.56&&v< -162.49))continue;
      art.tree(u,v,1.044+.178*(i%4),['#437346','#366845','#62904d','#557e3f'][i%4],false,'canopy');
    }
    yield;
  }
}

// The southern bow of the principal wing, the west gallery and garden
// pavilion occupy separate parts of the survey. Keep the lane to the east open.
function* lok(art:SiteArt){
  yield* grounds(art);
  const q=yard(art,-47.75,-161.01,.041);
  const white='#f7f1e1',cream='#e5d7c0',trim='#c3ad95';
  const lawn:Ring=[[-55.01,-164.15],[-50.23,-164.08],[-49.99,-164.69],[-47.79,-164.51],[-47.55,-163.31],[-45.2,-162.91],
    [-45.92,-157.67],[-44.65,-154.07],[-48.83,-153.86],[-49.14,-153.69],[-54.35,-153.6],[-55.77,-158.86]];
  art.grade(lawn,.031,'#71944c');
  // Garden coping stops on either side of the eastern drive.
  const edge:Ring=[[-45.71,-158.16],...lawn.slice(7),...lawn.slice(0,6),[-45.58,-159.59]];
  art.path(edge,.107,.068,trim);
  for(const [i,[x,z]] of ([
    [-54.63,-163.13],[-54.86,-162.06],[-54.94,-160.48],[-54.11,-159.43],
    [-54.44,-158.62],[-54.25,-156.72],[-53.39,-154.79],[-52.94,-154.29],
    [-50.41,-164.97],[-47.41,-162.88],[-46.23,-162.94],
    [-45.46,-154.78],[-46.11,-154.26],[-47.29,-154.38],[-48.01,-154.41],
  ] as Ring).entries())art.tree(x,z,.97+(i%4)*.108,['#377352','#4c843e','#618e40'][i%3],false,'canopy');
  art.path([[-45.18,-158.98],[-45.74,-158.34],[-46.59,-157.82],[-48.62,-157.83],[-49.72,-158.31],[-51.69,-158.46],[-52.92,-159.28],[-53.11,-162.54]],.507,.074,paving);
  art.path([[-47.6,-157.91],[-47.63,-158.95]],1.22,.081,'#cbbba7');
  for(const x of [-48.85,-46.37]){
    art.path([[x,-157.59],[x,-154.51]],.201,.062,'#cbb996');
    for(let i=0;i<7;i++){
      const u=x+(x< -48?-.22:.22),v=-157.24+.397*i;
      art.cylinder(u,v,.132,.147,art.floor(u,v)+.031,i%3?'#508240':'#c89238',8,.084);
    }
  }
  const pool=art.floor(-47.61,-155.87);
  art.cylinder(-47.61,-155.87,.711,.117,pool,cream,28);
  art.cylinder(-47.61,-155.87,.626,.012,pool+.118,'#609495',28);
  for(let i=0;i<14;i++){
    const t=i*Math.PI/7;
    art.beam([-47.61,pool+.12,-155.87],[-47.61+.27*Math.cos(t),pool+.31+.16*(i%2),-155.87+.27*Math.sin(t)],.026,'#9d8664');
  }
  planting(art,[[-54.62,-161.18],[-55.18,-159.15],[-53.89,-157.4],[-53.41,-155.16],[-54.32,-155.94],[-45.7,-156.42],[-45.44,-155.34],[-48.49,-154.27],[-50.83,-161.04]]);
  yield;
  const wings:Ring[]=[q.rectangle(0,0,4.04,3.05),q.rectangle(-4.38,-1.99,4.72,1.08),q.rectangle(-1.2,-2.4,1.64,1.75),
    [[-52.26,-157.25],[-49.62,-157.16],[-49.72,-153.77],[-52.31,-153.84]]];
  for(const [i,p] of wings.entries()){
    const height=[1.54,.72,1.15,.92][i],building=block(art,{p,h:height},cream,ivory,[0,1]);
    const {grade,top}=building;
    for(const face of building.faces){
      const n=Math.max(2,Math.round(face.length/.535));
      face.ledge(0,1,top-.145,top-.092,.072,white);
      face.ledge(0,1,grade+.063,grade+.108,.05,trim);
      for(let j=0;j<n;j++){
        const t=(j+.5)/n;
        if(!i&&face.nz>.9&&Math.abs(t-.5)<.23)continue;
        if(i===1&&face.nx>.9)continue;
        doorOn(art,face,t,grade+.138,.31,.422,white,slate,'round',j===1);
        if(i===0){
          face.panel(t-.142/face.length,t+.142/face.length,grade+.834,grade+1.22,slate,'glass');
          face.ledge(t-.163/face.length,t+.163/face.length,grade+1.228,grade+1.272,.071,white);
          const [cx,,cz]=face.point(j/n,0,.025);
          flutedColumn(art,cx,cz,grade+.11,1.29,.047,white,trim);
        }
      }
    }
    roofEdge(art,p,top+.055,white,.093);
    if(i===0){
      const bow:Ring=Array.from({length:17},(_,k)=>q.at(.99*Math.cos(k*Math.PI/16),1.51+.68*Math.sin(k*Math.PI/16)));
      const y=grade+.144;
      art.prism(bow,grade-.056,.2,trim,ivory);
      art.prism(bow,y+1.152,.115,white,ivory);
      for(const k of [1,4,6,10,12,15])flutedColumn(art,...bow[k],y,1.152,.063,white,limestone);
      doorOn(art,building.front,.5,y,.64,.667,white,'#58453e','round');
      wideSteps(art,q,0,2.575,.86,.106,.491,grade+.041,ivory,6);
      art.cylinder(...q.at(0,1.61),.012,.89,top-.11,slate,8);
      for(const [j,color] of ['#e38437',white,'#468053'].entries()){
        q.box(.21,1.61,.42,.012,.092,top+.67-j*.092,color);
      }
    }
    yield;
  }
}

export const builders:Record<string,(art:SiteArt)=>Generator<void>>={
  'sagar:west-lok':lok,'sagar:west-lake':lake,'sagar:west-sbi':bank,
  'sagar:west-aditya':aditya,'sagar:west-shreya':shreya,
  'sagar:west-amrutha':amrutha,'sagar:west-care':care,
};
