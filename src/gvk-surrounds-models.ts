import { addDistrictTree } from './district-tree-art';
import { buildFrontage } from './landmark-boundaries';
import { parkedCar } from './saidabad-art';
import { edgeFacing, facadeMark, equipment, roofEdge, walls, word } from './hitec-facade';
import { frame, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { GvkSurroundsKey } from './gvk-surrounds-places';

const hyatt:Ring=[
  [-184.73,-160.1],[-184.16,-163.41],[-184.47,-164.14],[-185.85,-164.58],[-186.76,-160.56],
  [-187.48,-159.33],[-187.6,-158.66],[-187.45,-158],[-187.06,-157.44],[-186.48,-157.08],
  [-185.81,-156.96],[-185.15,-157.11],[-184.59,-157.51],[-184.23,-158.08],[-184.12,-158.75],
  [-184.27,-159.41],[-184.66,-159.97],[-184.95,-160.15],
];
const lamakaan:Ring=[[-187.55,-179.2],[-188.67,-179.21],[-188.67,-178.18],[-188.05,-178.17],[-188.05,-178.65],[-187.55,-178.64]];
const midTown:Ring=[[-163.06,-184.43],[-165.65,-179.07],[-163.88,-178.1],[-159.67,-177.3],[-157.59,-177.5],[-158.04,-183.49],[-160.55,-183.49]];
const narayanaRao:Ring=[[-169.17,-182.68],[-170.32,-180.82],[-168.24,-179.53],[-167.08,-181.39]];

function* hyattPlace(art:SiteArt) {
  const f=frame(hyatt),y=art.floor(f.x,f.z),top=y+3.48;
  const faces=walls(art,hyatt),front=edgeFacing(faces,1,-.15);
  const band='#aa8872', shadow='#6f5f53', trim='#c2a48b';
  const entryRing:Ring=[[-184.46,-160.27],[-184.12,-162.43],[-183.80,-162.34],[-183.91,-161.27],[-184.09,-160.21]];
  art.prism(hyatt,y-.29,3.77,'#8e7868','#a29a8b');
  for(const [edge,face] of faces.entries()){
    const bays=Math.max(1,Math.round(face.length/.35));
    const visible=face.nx>.15||face.nz>.4;
    for(let level=0;level<6;level++){
      const low=y+.62+level*.412;
      face.ledge(0,1,low-.034,low+.052,.065,band);
      face.panel(.008,.992,low+.013,low+.031,trim,'solid',.070);
      face.panel(.012,.988,low+.073,low+.331,shadow,'solid',.025);
      for(let bay=0;bay<bays;bay++){
        const a=(bay+.055)/bays,b=(bay+.945)/bays;
        const glass=['#5d7378','#617b81','#6a7f80','#52676c'][(bay+level+edge)%4];
        face.panel(a,b,low+.075,low+.315,glass,'glass',.035);
        face.panel(a,b,low+.125,low+.14,'#9b8e7f','metal',.048);
        face.panel((a+b)/2-.008,(a+b)/2+.008,low+.076,low+.313,'#8c8072','metal',.050);
        if ((bay*7+level*5+edge)%11<2)face.panel(a+.012,b-.012,low+.096,low+.309,'#d3b086','window-light',.051);
      }
      if(visible&&level===5){
        face.ledge(.04,.96,low+.062,low+.114,.115,band);
        face.panel(.06,.94,low+.115,low+.218,'#879c96','glass',.109);
      }
    }
    if(face.length>.48)face.panel(.085,.92,y+.085,y+.50,'#526260','glass',.038);
    yield;
  }

  const lobbyFloor=y+.037;
  art.grade([[-184.79,-160.17],[-183.45,-160.01],[-183.26,-162.97],[-184.21,-163.30]],.090,'#a8a198');
  art.prism(entryRing,lobbyFloor+.615,.108,'#866952','#a88d72');
  front.panel(.15,.87,lobbyFloor+.039,lobbyFloor+.615,'#667e80','glass',.073);
  for(const u of [.17,.31,.46,.55,.71,.87]){
    front.panel(u-.008,u+.008,lobbyFloor+.037,lobbyFloor+.611,'#c0b1a1','metal',.079);
  }
  for(const [x,z] of [[-183.93,-162.18],[-184.12,-160.42]] as Ring){
    const grade=art.floor(x,z);
    art.box(x,z,.071,.070,lobbyFloor+.615-grade,grade,'#816859');
    art.box(x,z,.14,.10,.024,lobbyFloor+.585,'#f4d39b',0,'lamp');
    art.glow(x,z,lobbyFloor+.565,2.7,7.5);
  }
  front.ledge(.421,.599,y+.643,y+1.118,.084,'#504940');
  facadeMark(front,'HYATT PLACE',.51,y+.882,front.length*.16,.424,.096,'#eee9dc');
  const approach:Ring=[[-184.96,-166.84],[-185.20,-165.42],[-184.43,-165.01],[-183.86,-164.50],
    [-183.60,-163.93],[-183.49,-162.68],[-183.54,-161.40],[-183.71,-160.11],[-183.94,-158.58],[-184.60,-157.04],[-185.31,-156.43]];
  art.path(approach,.62,.124,'#8a8884');
  art.path([[-184.23,-163.03],[-183.98,-162.64],[-184.11,-161.09],[-184.39,-160.13]],.19,.150,'#c6bbb0');
  art.path([[-184.96,-166.84],[-184.66,-166.28],[-184.45,-165.43],[-184.05,-164.64]],.19,.105,'#b4a89b');
  art.grade([[-184.25,-157.09],[-183.62,-157.00],[-182.98,-158.91],[-183.48,-159.65]],.105,'#748359');
  for(const [x,z,s] of [[-182.93,-160.06,.82],[-183.15,-161.22,.60],[-183.19,-162.48,.78],
    [-183.38,-163.78,.68],[-183.73,-164.61,.75],[-183.75,-157.58,.86],[-184.68,-156.61,.60]]){
    addDistrictTree(art,x,z,s,2,Math.round(-z*13),'oldCity');
    art.uplight(x,z,2.1,5.5);
  }
  yield* buildFrontage(art,[
    [[-184.67,-165.07],[-183.71,-164.71],[-183.30,-164.13],[-183.02,-162.91]],
    [[-182.97,-162.75],[-182.92,-161.3],[-183.13,-159.55],[-183.43,-158.34],[-183.86,-157.19]],
    [[-185.81,-156.32],[-187.48,-156.78],[-188.02,-157.49],[-188.25,-158.26],[-188.34,-159.23]],
  ],{masonry:'#9b8b78',cap:'#c0b29d',iron:'#56605b',base:.13,rail:.071,pitch:.70});
  // Recessed parcel-side entrance to the basement parking.
  const garage:Ring=[[-184.63,-164.23],[-185.69,-164.62],[-185.62,-164.80],[-184.58,-164.45]];
  const parkingFace=edgeFacing(walls(art,garage),.37,-1),gy=art.floor(-185.13,-164.49);
  art.prism(garage,gy-.03,.43,'#766a61','#9d8d80');
  parkingFace.panel(.17,.84,gy+.021,gy+.34,'#3a4241','solid',.024);
  parkingFace.ledge(.09,.92,gy+.34,gy+.395,.12,'#b2a191');
  word(parkingFace,'P',.5,gy+.366,.012,'#f3e8d2',false,.125,'lamp');
  art.path([[-184.93,-165.29],[-185.18,-164.68]],.39,.151,'#9d9388');
  parkedCar(art,-183.68,-161.86,1.59,'#d9dfdf');

  roofEdge(art,hyatt,top+.033,'#b1a193',.067);
  // The pool follows the narrow roof wing, with the loungers on its street side.
  const poolTurn=-.21,cos=Math.cos(poolTurn),sin=Math.sin(poolTurn);
  const poolAt=(u:number,v:number):[number,number]=>[-185.37+u*cos+v*sin,-162.56-u*sin+v*cos];
  art.box(...poolAt(0,0),1.52,2.56,.035,top,'#b5ac9d',poolTurn);
  art.box(...poolAt(-.035,0),.90,2.32,.055,top+.035,'#d4cec0',poolTurn);
  art.box(...poolAt(-.035,0),.67,2.09,.019,top+.090,'#5b9fa9',poolTurn,'glass');
  for(const v of [-.8,-.3,.2,.7]){
    art.box(...poolAt(.57,v),.22,.113,.043,top+.035,'#efe6d6',poolTurn);
    art.box(...poolAt(.641,v),.077,.105,.041,top+.078,'#7eacac',poolTurn);
  }
  art.box(...poolAt(.012,1.49),.54,.36,.189,top,'#a4604d',poolTurn);
  art.box(...poolAt(.012,1.49),.57,.40,.045,top+.189,'#c68770',poolTurn);
  const deck=oval(-185.82,-158.72,1.35,1.30,35);
  art.prism(deck,top,.049,'#aa8e6d','#b19b7c');
  const rail=walls(art,deck);
  for(const face of rail){
    face.panel(0,1,top+.061,top+.229,'#93aaa6','glass',.012);
    face.ledge(0,1,top+.229,top+.244,.022,'#bea999');
  }
  for(const [x,z] of [[-186.46,-158.80],[-185.25,-158.63],[-185.86,-157.88],[-185.40,-159.42]] as Ring){
    art.cylinder(x,z,.11,.085,top+.061,'#b0a297',12);
    art.cylinder(x,z,.14,.022,top+.149,'#d4bf9e',12);
    for(const dx of [-.19,.19])art.box(x+dx,z,.092,.105,.081,top+.053,'#547d85');
    art.box(x,z+.28,.24,.072,.077,top+.054,'#787b56');
    art.glow(x,z,top+.20,1.6,3.4);
  }
  const bar:Ring=[[-186.18,-160.29],[-185.27,-160.04],[-185.33,-159.79],[-186.25,-160.03]];
  art.prism(bar,top+.05,.18,'#887059','#ac8b67');
  const barFace=edgeFacing(walls(art,bar),.3,1);
  word(barFace,'ZING',.51,top+.172,.022,'#f4dfbc',false,.020,'lamp');
  for(const point of [[-185.08,-159.65],[-185.22,-157.77],[-186.69,-158.25],[-186.59,-159.58]] as Ring){
    art.box(...point,.30,.135,.071,top+.04,'#9d896f');
    art.ellipsoid(point[0],point[1],top+.162,.148,.092,.086,'#536b4c');
  }
}

function* lamakaanModel(art:SiteArt) {
  const f=frame(lamakaan),y=art.floor(f.x,f.z),top=y+.69;
  const courtyard:Ring=[[-187.91,-180.00],[-186.71,-179.87],[-186.54,-179.46],[-186.55,-178.69],
    [-186.2,-178.34],[-186.31,-177.82],[-188.18,-177.92],[-188.84,-178.23],[-188.85,-179.41]];
  art.grade(courtyard,.095,'#a7a291');
  art.prism(lamakaan,y-.17,.86,'#d2cbb7','#b6b2a5');
  roofEdge(art,lamakaan,top+.037,'#e0d5bb',.042);
  const faces=walls(art,lamakaan);
  const south=edgeFacing(faces,0,1),east=edgeFacing(faces,1,0);
  for(const face of faces){
    const bays=Math.max(1,Math.round(face.length/.24));
    for(let i=0;i<bays;i++){
      const a=(i+.12)/bays,b=(i+.82)/bays;
      face.ledge(a-.018,b+.018,y+.245,y+.266,.028,'#af9f88');
      face.panel(a,b,y+.265,y+.465,'#636e65','glass',.021);
      const seam=(a+b)*.5;
      face.panel(seam-.008,seam+.008,y+.263,y+.465,'#877867','metal',.024);
      if(i%3===1)face.panel(a+.015,b-.015,y+.279,y+.451,'#d4b78e','window-light',.027);
    }
    face.ledge(.015,.985,y+.155,y+.176,.028,'#a68f78');
  }
  south.ledge(.05,.97,y+.343,y+.383,.24,'#8d735e');
  south.ledge(.05,.97,y+.556,y+.577,.241,'#5e5548');
  for(let n=0;n<10;n++){
    const [x,,z]=south.point((n+.2)/10,y,.224);
    art.box(x,z,.016,.016,.177,y+.380,'#665846');
  }
  const roof=walls(art,[[-187.98,-178.75],[-187.47,-178.75],[-187.47,-178.08],[-187.98,-178.08]]);
  const cafe=edgeFacing(roof,0,1);
  cafe.panel(.10,.90,y+.12,y+.292,'#82654e','solid',.025);
  cafe.ledge(.06,.94,y+.291,y+.319,.065,'#bda37a');
  cafe.ledge(.04,.96,y+.394,y+.431,.084,'#d1c190');
  word(cafe,'CHAI',.48,y+.410,.010,'#463d32',false,.091);
  word(east,'LAMAKAAN',.53,y+.605,.016,'#765a44',false,.029);
  const [cx,,cz]=cafe.point(.50,y,.15);
  art.glow(cx,cz,y+.41,2.5,7);
  yield;

  const stage:Ring=[[-187.83,-178.37],[-187.22,-178.36],[-187.03,-178.14],[-187.23,-177.96],[-187.82,-177.99],[-187.96,-178.17]];
  art.grade(stage,.160,'#847970');
  art.path([[-187.84,-178.38],[-187.31,-178.40],[-187.01,-178.25]],.036,.176,'#a49684');
  art.rock(-187.56,-178.105,.33,.32,art.floor(-187.56,-178.105)+.12,'#8d8373',.52);
  art.rock(-187.81,-178.07,.135,.091,art.floor(-187.81,-178.07)+.12,'#a59a86',-.22);
  for(const z of [-178.52,-178.67,-178.82]){
    for(const x of [-187.80,-187.66,-187.52,-187.31,-187.17,-187.03]){
      const h=art.floor(x,z)+.101;
      art.box(x,z,.081,.081,.045,h+.047,'#857362');
      art.box(x,z-.033,.081,.021,.072,h+.066,'#8b7b69');
      for(const sign of [-1,1])art.box(x+sign*.029,z,.012,.052,.047,h,'#514d44');
    }
  }
  const veranda:Ring=[[-188.18,-179.43],[-187.29,-179.58],[-187.15,-179.20],[-187.91,-179.10]];
  const verandaY=y+.42;
  const awning:Point3[]=veranda.map(([x,z],n)=>[x,verandaY+(n<2?.05:0),z]);
  art.surface(awning,'#85856b','canopy');
  art.surface([...awning].reverse(),'#aaa27a','canopy');
  for (const [i,[x,z]] of veranda.entries()) {
    const [a,b]=veranda[(i+1)%veranda.length];
    art.beam([x,verandaY+.014,z],[a,verandaY+.014,b],.022,'#534c3e');
    const base=art.floor(x,z)+.10;
    art.box(x,z,.025,.025,verandaY-base,base,'#655b47');
    art.glow(x,z,verandaY-.028,1.55,4.5);
  }
  for(const [x,z] of [[-187.91,-179.31],[-187.62,-179.35],[-187.37,-179.37]] as Ring){
    const h=art.floor(x,z)+.10;
    art.cylinder(x,z,.021,.11,h,'#656049',8);
    art.cylinder(x,z,.085,.021,h+.106,'#ae8d64',12);
    for(const dx of [-.13,.13])art.box(x+dx,z,.065,.064,.067,h,'#75695a');
  }
  art.path([[-186.26,-179.99],[-186.50,-179.75],[-186.65,-179.31],[-186.69,-179.04],[-186.59,-178.70]],.19,.129,'#c7bfb0');
  art.path([[-186.26,-179.99],[-186.37,-180.05],[-186.54,-180.084]],.16,.091,'#b6ad9e');
  const boundaries:Ring[]=[
    [[-186.54,-179.68],[-186.57,-179.39],[-186.52,-178.82],[-186.17,-178.41],[-186.25,-177.76],[-187.96,-177.80]],
    [[-187.96,-177.80],[-188.81,-178.12],[-188.92,-179.49],[-187.96,-180.06],[-186.88,-179.99],[-186.67,-179.87]],
  ];
  yield* buildFrontage(art,boundaries,{masonry:'#b6b09e',cap:'#d0c7af',iron:'#5b594e',base:.22,rail:0,pitch:.72});
  const sign:Ring=[[-186.85,-179.98],[-186.66,-179.87],[-186.69,-179.84],[-186.88,-179.94]];
  const street=edgeFacing(walls(art,sign),.6,-1),sy=art.floor(-186.77,-179.91);
  street.panel(.04,.98,sy+.132,sy+.264,'#4f5147','solid',.024);
  word(street,'LAMAKAAN',.50,sy+.217,.0060,'#e0d1af',false,.029);
  word(street,'EVENTS',.50,sy+.170,.0054,'#d0c6ab',false,.029);
  for(const [x,z,s] of [[-188.65,-177.99,.86],[-188.72,-179.72,.79],[-187.94,-179.77,.75],
    [-186.31,-178.60,.69],[-186.83,-178.08,.61]]){
    addDistrictTree(art,x,z,s,0,Math.round(-x*19),'oldCity');
  }
  const cable:Point3[]=[];
  for(let i=0;i<7;i++){
    const x=-187.99+i*.22,z=-178.47+i*.03,b=art.floor(x,z)+.49-.051*Math.sin(i*Math.PI/6);
    cable.push([x,b,z]);
    art.box(x,z,.036,.036,.028,b-.043,'#f8d893',0,'lamp');
    if(i%2===0)art.glow(x,z,b-.08,1.08,3.8);
  }
  for(let i=1;i<cable.length;i++)art.beam(cable[i-1],cable[i],.007,'#655745');
}

function *midTownPlaza(art:SiteArt) {
  const f=frame(midTown),y=art.floor(f.x,f.z),top=y+3.75;
  const faces=walls(art,midTown),front=edgeFacing(faces,-.95,-.32);
  const white='#d6d4c7',trim='#bec0b6';
  art.prism(midTown,y-.30,4.05,white,'#b1b3a8');
  for(const face of faces){
    const bays=Math.max(2,Math.round(face.length/.55));
    for(let level=0;level<6;level++){
      const h=y+.825+level*.42;
      face.panel(.08,.92,h,h+.307,'#58737c','glass',.038);
      for(let bay=1;bay<bays;bay++){
        const t=.08+.84*bay/bays;
        face.panel(t-.007,t+.007,h,h+.307,trim,'solid',.063);
        if((bay+level*7+Math.round(face.length*5))%14<2)face.panel(t+.009,t+.84/bays-.013,h+.044,h+.254,'#cfb286','lamp',.048);
      }
      face.ledge(.065,.935,h-.061,h-.015,.081,white);
    }
    yield;
  }
  const arrow=Math.atan2(front.nx,front.nz);
  front.ledge(.069,.93,y+.681,y+.765,.23,'#a5a59a');
  for(const [i,color] of ['#b8b19f','#8c7663','#8a9283','#ac9e85'].entries()){
    const start=.08+i*.211;
    front.panel(start,start+.181,y+.093,y+.501,'#6b807e','glass',.088);
    front.panel(start,start+.181,y+.526,y+.657,color,'solid',.095);
    front.panel(start+.027,start+.157,y+.621,y+.643,'#dfc190','lamp',.106);
  }
  front.ledge(.09,.91,top-.32,top-.104,.113,white);
  word(front,'MID TOWN',.57,top-.214,.040,'#a45460',false,.124,'lamp');
  equipment(art,f,.8,.3,1.45,.82,top);
  roofEdge(art,midTown,top+.036,trim,.074);
  for(const p of [.16,.5,.84]){
    const [x,,z]=front.point(p,y,.40),ground=art.floor(x,z);
    art.box(x,z,.18,.14,.082,ground,trim,arrow);
    art.rock(x,z,.108,.13,ground+.085,'#708763',p*7);
    art.uplight(x,z,2.6,7);
  }

  const clinic=frame(narayanaRao),base=art.floor(clinic.x,clinic.z),clinicTop=base+2.9;
  art.prism(narayanaRao,base-.23,3.13,'#c1baa7','#a29f91');
  const clinicWalls=walls(art,narayanaRao);
  const clinicFront=edgeFacing(clinicWalls,-.78,.52);
  for(const face of clinicWalls)for(let level=0;level<6;level++){
    const low=base+.43+level*.372;
    for(let bay=0;bay<4;bay++){
      const lit=(level+bay*3)%11<2;
      face.panel((bay+.17)/4,(bay+.86)/4,low,low+.215,lit?'#d3ba89':'#6d8081',lit?'lamp':'glass',.018);
    }
    face.ledge(.04,.96,low-.054,low-.013,.052,'#aead9b');
  }
  clinicFront.panel(.18,.83,base+.077,base+.40,'#6c8281','glass',.04);
  clinicFront.ledge(.13,.86,base+.408,base+.515,.22,'#919a8b');
  word(clinicFront,'ITMR',.50,base+.463,.030,'#e6dbca',false,.23,'lamp');
  const [x,,z]=clinicFront.point(.5,base,.29);
  art.uplight(x,z,2.7,7);
  roofEdge(art,narayanaRao,clinicTop+.019,trim,.052);
}

export const gvkSurroundsBuilders:Record<GvkSurroundsKey,(art:SiteArt)=>Generator>={
  'gvk-surrounds:hyatt-place':hyattPlace,
  'gvk-surrounds:lamakaan':lamakaanModel,
  'gvk-surrounds:mid-town':midTownPlaza,
};
