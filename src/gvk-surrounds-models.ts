import { edgeFacing, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { GvkSurroundsKey } from './gvk-surrounds-places';

const hyatt:Ring=[
  [-184.73,-160.1],[-184.16,-163.41],[-184.47,-164.14],[-185.85,-164.58],[-186.76,-160.56],
  [-187.48,-159.33],[-187.6,-158.66],[-187.45,-158],[-187.06,-157.44],[-186.48,-157.08],
  [-185.81,-156.96],[-185.15,-157.11],[-184.59,-157.51],[-184.23,-158.08],[-184.12,-158.75],
  [-184.27,-159.41],[-184.66,-159.97],[-184.95,-160.15],
];
const deccan:Ring=[
  [-152.73,-143.88],[-152.82,-139.76],[-147.08,-139.7],[-147.08,-143.42],[-147.29,-147.25],
  [-149.86,-152.65],[-152.08,-158.28],[-158.26,-156.88],[-157.44,-153.07],[-156.33,-146.07],
];
const lamakaan:Ring=[[-187.55,-179.2],[-188.67,-179.21],[-188.67,-178.18],[-188.05,-178.17],[-188.05,-178.65],[-187.55,-178.64]];
const midTown:Ring=[[-163.06,-184.43],[-165.65,-179.07],[-163.88,-178.1],[-159.67,-177.3],[-157.59,-177.5],[-158.04,-183.49],[-160.55,-183.49]];
const narayanaRao:Ring=[[-169.17,-182.68],[-170.32,-180.82],[-168.24,-179.53],[-167.08,-181.39]];

function entry(art:SiteArt,face:Wall,y:number,left:number,right:number,depth:number,trim:string) {
  face.panel(left,right,y+.075,y+.63,'#738782','glass',.044);
  face.ledge(left-.045,right+.045,y+.62,y+.74,depth,trim);
  face.panel(left,right,y+.634,y+.661,'#e1bc80','lamp',depth+.006);
  for(const t of [left+.025,right-.025]){
    const [x,,z]=face.point(t,y,depth*.82);
    const ground=art.floor(x,z);
    art.cylinder(x,z,.055,y+.64-ground,ground,trim,8);
  }
  art.glow(...face.point((left+right)*.5,y+.59,depth*.7),3,9);
}

function *hyattPlace(art:SiteArt) {
  const f=frame(hyatt),y=art.floor(f.x,f.z),top=y+3.48;
  const faces=walls(art,hyatt),front=edgeFacing(faces,1,-.15);
  art.prism(hyatt,y-.29,3.77,'#8b7769','#9f9a8c');
  const band='#a7826d', glass='#586d71';
  for(const face of faces){
    const bays=Math.max(1,Math.round(face.length/.45));
    for(let level=0;level<6;level++){
      const low=y+.69+level*.405;
      face.ledge(0,1,low-.072,low+.013,.065,band);
      for(let bay=0;bay<bays;bay++){
        const lit=(bay*7+level*3+Math.round(face.length*10))%19<3;
        face.panel((bay+.04)/bays,(bay+.96)/bays,low+.02,low+.265,
          lit?'#d7ac75':bay%4===1?'#66848a':glass,lit?'lamp':'glass',.032);
        if(level===5)face.panel((bay+.08)/bays,(bay+.91)/bays,low+.077,low+.18,'#8d9790','glass',.105);
      }
    }
    if(face.length>.48)face.panel(.08,.92,y+.082,y+.56,'#596a68','glass',.046);
    yield;
  }
  entry(art,front,y,.22,.78,.49,'#9d826f');
  word(front,'HYATT PLACE',.5,y+.815,.052,'#ede0c6',false,.073,'lamp');
  roofEdge(art,hyatt,top+.031,'#a8a49b',.056);
  const [poolX,poolZ]=f.at(-1.30,0);
  art.box(poolX,poolZ,1.79,.66,.053,top,'#cad0be',f.angle);
  art.box(poolX,poolZ,1.66,.55,.019,top+.053,'#6ca7ae',f.angle,'glass');
  const [poolLightX,poolLightZ]=f.at(-1.29,.27);
  art.box(poolLightX,poolLightZ,1.55,.026,.015,top+.067,'#94b9c0',f.angle,'accent-lamp');
  for(const u of [-1.9,-1.45,-1,-.55]){
    art.box(...f.at(u,.57),.22,.11,.055,top,'#ddd4bd',f.angle);
    art.box(...f.at(u,.66),.22,.044,.077,top+.032,'#e9dfca',f.angle);
  }
  const [terraceX,terraceZ]=f.at(.83,-.05);
  art.box(terraceX,terraceZ,1.64,1.03,.072,top,'#ac8e69',f.angle);
  for(const u of [.39,.92,1.45]){
    const [x,z]=f.at(u,-.05);
    for(const v of [-.45,.45])art.box(...f.at(u,v),.035,.032,.31,top+.07,'#8a6d50',f.angle);
    art.box(x,z,.033,.95,.036,top+.378,'#8a6d50',f.angle);
    art.glow(x,z,top+.19,2.1,6);
  }
  equipment(art,f,2.34,-.19,.91,.72,top,.21);
  for(const t of [.15,.88]){
    const [x,,z]=front.point(t,y,.38);
    art.tree(x,z,.62,'#6d8a63',true);
    art.uplight(x,z,3.5,9);
  }
}

function *tajDeccan(art:SiteArt) {
  const f=frame(deccan),y=art.floor(f.x,f.z),top=y+3;
  const faces=walls(art,deccan),front=edgeFacing(faces,-1,.08);
  const cream='#d1cbb9',silk='#e3ddcd';
  art.prism(deccan,y-.35,3.35,cream,'#bcb9aa');
  for(const face of faces){
    const bays=Math.max(2,Math.round(face.length/.64));
    const band=y+.765;
    face.ledge(0,1,band-.043,band+.027,.065,silk);
    for(let level=0;level<5;level++){
      const low=band+.08+level*.385;
      for(let bay=0;bay<bays;bay++){
        const start=(bay+.19)/bays,end=(bay+.81)/bays;
        const lit=(bay*11+level*5+Math.round(face.length))%23<5;
        face.panel(start,end,low-.018,low+.275,'#ece4d1','solid',.032);
        face.panel(start+.05/bays,end-.05/bays,low+.015,low+.236,lit?'#e0b780':'#697a7c',lit?'lamp':'glass',.047);
        face.ledge(start-.025/bays,end+.025/bays,low-.036,low+.004,.082,'#b6b2a4');
      }
    }
    face.ledge(0,1,top-.16,top-.095,.077,silk);
    yield;
  }
  entry(art,front,y,.29,.72,.92,'#bfbbae');
  front.ledge(.27,.74,y+.737,y+.81,.95,silk);
  word(front,'TAJ DECCAN',.5,y+.86,.058,'#775b4a',false,.078);
  roofEdge(art,deccan,top+.046,'#d3ccbb',.095);
  equipment(art,f,-1.4,-1.1,1.21,.85,top,.26);
  equipment(art,f,3,.65,1.5,.75,top);
  const approach:Ring=[[-161.05,-149.55],[-159.68,-149.81],[-158.51,-150.63],[-158.39,-152.16],[-158.82,-153.80]];
  art.path(approach,.71,.072,'#a4a49b');
  art.path([[-161.18,-149.17],[-159.62,-149.38],[-158.07,-150.39]],.18,.080,'#c7bbaa');
  const [fx,,fz]=front.point(.55,y,1.68),ground=art.floor(fx,fz);
  art.grade(oval(fx,fz,.75,.56,20),.061,'#b5ab94');
  art.grade(oval(fx,fz,.61,.43,20),.068,'#78a4a6');
  for(const [radius,base] of [[.26,.13],[.18,.26],[.105,.36]]){
    art.profile(fx,fz,ground+base,[[0,0],[radius*.44,0],[radius,.065],[radius*.94,.09],[0,.09]],'#d1c5af',16);
  }
  art.cylinder(fx,fz,.044,.45,ground,'#c9bb9e',9);
  art.uplight(fx+.58,fz,3.3,10);
  const poolX=-155.38,poolZ=-141.89;
  art.grade(oval(poolX,poolZ,1.86,1.14,24,.17),.059,'#b6af99');
  art.grade(oval(poolX,poolZ,1.44,.82,24,.17),.069,'#6fb1b8');
  for(const [x,z] of [[-156.88,-142.86],[-153.97,-141.02],[-159.17,-150.84],[-158.51,-154.94],[-159.7,-148.05]]){
    art.tree(x,z,.83,'#6a835d',true);
    art.uplight(x,z,3.2,9);
  }
  for(const [x,z] of [[-157.1,-144],[-156.25,-140.64],[-154.6,-140.5],[-159.09,-152.41],[-159.42,-155.14]])poleLight(art,x,z,.42);
}

function *lamakaanModel(art:SiteArt) {
  const f=frame(lamakaan),y=art.floor(f.x,f.z),top=y+.72;
  const front=edgeFacing(walls(art,lamakaan),.87,.48);
  art.prism(lamakaan,y-.20,.92,'#c8c4ad','#a8a391');
  roofEdge(art,lamakaan,top+.027,'#d9d2bc',.044);
  front.ledge(.06,.94,y+.385,y+.433,.173,'#a8826f');
  front.ledge(.06,.94,y+.561,y+.582,.165,'#796b60');
  const angle=Math.atan2(front.nx,front.nz);
  for(let n=0;n<6;n++){
    const [x,,z]=front.point((n+.65)/6,y,.154);
    art.box(x,z,.019,.021,.143,y+.426,'#8c7162');
  }
  for(const t of [.19,.5,.81]){
    const [x,,z]=front.point(t,y,.017);
    art.arch(x,z,y+.083,.185,.25,angle,'#656b60');
    art.arch(x+front.nx*.007,z+front.nz*.007,y+.104,.128,.199,angle,'#dab177',true,'lamp');
  }
  const yard:Ring=[[-187.96,-179.02],[-186.63,-179.01],[-186.28,-178.12],[-187.60,-177.94],[-188.13,-178.18]];
  art.grade(yard,.075,'#a6997e');
  art.rock(-186.70,-178.98,.24,.26,art.floor(-186.70,-178.98),'#89816e',.48);
  art.tree(-186.85,-177.98,.84,'#638158');
  art.tree(-188.01,-178.04,.69,'#6e865e');
  for(const [x,z] of [[-187.08,-178.67],[-187.04,-178.38],[-186.71,-178.52]]){
    const h=art.floor(x,z)+.074;
    art.cylinder(x,z,.028,.11,h,'#74695b',6);
    art.cylinder(x,z,.104,.025,h+.11,'#ac9373',8);
    for(const sign of [-1,1])art.box(x+sign*.14,z,.078,.072,.083,h,'#777963');
  }
  const gate:Ring=[[-186.48,-178.22],[-186.64,-178.82],[-186.59,-178.83],[-186.43,-178.23]];
  const wall=edgeFacing(walls(art,gate),1,0);
  const [gx,,gz]=wall.point(.5,y),ground=art.floor(gx,gz);
  art.prism(gate,ground-.018,.245,'#d7d5c5');
  word(wall,'LAMAKAAN',.51,ground+.144,.014,'#4c5149',false,.013);
  for(const t of [0,1]){
    const [x,,z]=wall.point(t,y);
    const ground=art.floor(x,z);
    art.box(x,z,.104,.104,.32,ground,'#90816c');
    art.lamp(x,z,ground+.32);
  }
  art.glow(-187.62,-178.34,y+.27,2.3,7);
  yield;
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
  'gvk-surrounds:taj-deccan':tajDeccan,
  'gvk-surrounds:lamakaan':lamakaanModel,
  'gvk-surrounds:mid-town':midTownPlaza,
};
