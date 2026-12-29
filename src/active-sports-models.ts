import { fnf } from './fnf-arena';
import { yard, type Yard } from './heritage-district-kit';
import { edgeFacing, roofEdge, walls, word } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { ActiveSportsKey } from './active-sports-places';

const chalk='#fff1cd',steel='#425254';
const close=(p:Ring):Ring=>[...p,p[0]];

function* grounds(art:SiteArt,line:Ring,sign:string,trees:Ring){
  yield* buildFrontage(art,[line],{base:.164,rail:.145,masonry:'#aca795',cap:'#e2d5b8',
    iron:steel,pitch:1.55,picketSpacing:.148});
  const [x,z]=line[0],[u,v]=line.at(-1)!,w=Math.hypot(x-u,z-v);
  const q=yard(art,(x+u)/2,(z+v)/2,Math.atan2(v-z,u-x)),y=q.grade(0,0);
  for(const s of [-1,1])q.box(w*s/2,0,.082,.102,.54,y-.02,steel);
  q.box(0,0,w+.12,.09,.159,y+.41,steel);
  art.glow(...q.at(0,0),y+.386,1.47,2.35);
  for(const face of walls(art,q.rectangle(0,0,w+.12,.09)))if(face.length>w)
    word(face,sign,.5,y+.49,Math.min(.024,w/(sign.length*4.5)),chalk,false,.009,'lamp');
  for(const [i,[a,b]] of trees.entries()){
    art.tree(a,b,.49+(i*7%11)*.032,['#58783c','#69864c','#38684c'][i%3],false,'canopy');
    art.rock(a+.09,b,.142,.148,art.floor(a,b)+.056,'#779359',i,'canopy');
  }
}

function light(art:SiteArt,x:number,z:number,h=1.15){
  const y=art.floor(x,z);
  art.cylinder(x,z,.024,h,y,steel,6,.017);
  art.box(x,z,.233,.078,.114,y+h,steel);
  for(let n=-1;n<=1;n++)art.box(x+n*.068,z,.055,.087,.071,y+h+.02,'#fff2d6',0,'floodlight');
  art.glow(x,z,y+h,3.45,5.5);
}

function hall(art:SiteArt,p:Ring,h:number,title:string,color:string,normal:MapPoint){
  const y=art.floor(...p[0]),top=y+h,base=Math.min(...p.map(pt=>art.floor(...pt)))-.12;
  art.prism(p,base,top-base,color,'#babbb7');
  roofEdge(art,p,top+.027,chalk,.055);
  const faces=walls(art,p),front=edgeFacing(faces,...normal);
  for(const face of faces){
    const bays=Math.ceil(face.length/.376);
    for(let k=0;k<bays;k++){
      const a=k/bays,b=(k+1)/bays;
      face.ledge(a,a+.065/bays,y,top,.026,steel);
      face.panel(a+.12/bays,b-.12/bays,top-.225,top-.089,'#587480','glass',.018);
      face.panel(a+.13/bays,b-.13/bays,top-.201,top-.108,'#f3d598','window-light',.023);
    }
  }
  front.panel(.29,.71,y+.035,y+.46,'#294756','glass',.043);
  front.ledge(.24,.76,y+.42,y+.476,.14,chalk);
  front.ledge(.065,.935,y+.492,y+.728,.073,steel);
  word(front,title,.5,y+.607,Math.min(.035,front.length*.19/title.length),chalk,false,.085,'lamp');
  const [x,,z]=front.point(.5,0,.18);
  art.glow(x,z,y+.394,1.97,3.25);
  return top;
}

// Posts, side netting and upper tension cables on the practice lanes.
function nets(art:SiteArt,q:Yard,w:number,d:number,n:number,h=.44){
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5);
    for(const z of [-d/2,0,d/2])q.box(x,z,.021,.021,h,q.grade(x,z)+.08,steel);
    for(const k of [.14,.49,.98])for(const s of [-1,1])
      art.beam(q.point(x,0,q.grade(x,0)+.08+k*h),q.point(x,s*d/2,q.grade(x,s*d/2)+.08+k*h),.009,steel);
  }
  for(const z of [-d/2,d/2])for(let k=1;k<=4;k++)
    art.beam(q.point(-w/2,z,q.grade(-w/2,z)+.08+h*k/4),q.point(w/2,z,q.grade(w/2,z)+.08+h*k/4),.01,steel);
}

function wicket(art:SiteArt,q:Yard,d:number){
  art.grade(q.rectangle(0,0,.32,d),.111,'#be9d6b');
  for(const s of [-1,1]){
    const z=s*(d/2-.15);
    art.path([q.at(-.158,z),q.at(.158,z)],.012,.123,chalk);
    for(let i=-1;i<=1;i++)q.box(.018*i,z,.009,.009,.088,q.grade(0,z)+.12,chalk);
  }
}

function* rio(art:SiteArt){
  const q=yard(art,1159.34,-983.46,-.445);
  art.grade(q.rectangle(0,0,2.78,1.62),.08,'#558552',[],'floodlit');
  art.path(close(q.rectangle(0,0,2.56,1.405)),.017,.105,chalk);
  art.path([q.at(0,-.7),q.at(0,.7)],.015,.105,chalk);
  art.path(close(oval(1159.34,-983.46,.229,.229,20)),.015,.105,chalk);
  nets(art,yard(art,1159.34,-983.46,q.turn+Math.PI/2),1.62,2.78,1,.615);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      q.box(s*1.27,t*.219,.022,.022,.234,q.grade(s*1.27,t*.219)+.083,chalk);
      light(art,...q.at(s*1.32,t*.741),.982);
    }
    q.box(s*1.27,0,.022,.46,.022,q.grade(s*1.27,0)+.302,chalk);
  }
  yield* grounds(art,[q.at(-1.45,-.362),q.at(-1.45,-.86),q.at(1.43,-.86),q.at(1.43,.86),
    q.at(-1.45,.86),q.at(-1.45,.362)],'RIO SPORTS',[[1157.92,-984.23],[1158.97,-984.51],[1158.89,-981.84]]);
}

function* smash(art:SiteArt){
  const q=yard(art,782.2,-732.85,.046);
  art.grade(q.rectangle(0,0,1.87,2.06),.087,'#568984',[],'floodlit');
  for(const u of [-.445,.445]){
    art.grade(q.rectangle(u,0,.609,1.342),.101,'#426994',[],'floodlit');
    art.path(close(q.rectangle(u,0,.609,1.342)),.012,.118,chalk);
    for(const s of [-1,1]){
      art.path([q.at(u-.305,s*.213),q.at(u+.305,s*.213)],.012,.119,chalk);
      art.path([q.at(u,s*.213),q.at(u,s*.67)],.012,.119,chalk);
      light(art,...q.at(u*1.91,s*.90),.76);
    }
    nets(art,yard(art,...q.at(u,0),Math.PI/2+q.turn),.019,.722,1,.13);
  }
  yield* grounds(art,[q.at(-.36,-1.02),q.at(-.944,-1.02),q.at(-.944,1.03),q.at(.94,1.03),
    q.at(.94,-1.02),q.at(.36,-1.02)],'SMASH & CO',[[781.12,-733.96],[781.09,-733.3],[781.89,-734.16]]);
  art.path([q.at(0,-1.06),q.at(0,-1.686)],.443,.101,'#baaf9f');
}

function* bmr(art:SiteArt){
  const site:Ring=[[-935.44,384.84],[-939.1,384.77],[-937.62,370.66],[-934.09,371.09],
    [-926.48,370.75],[-926.45,372.52],[-920.27,373],[-920.59,376.76],[-925.06,376.19],
    [-925.57,380.53],[-927.02,381.84],[-931.30,384.09],[-934.34,384.59]];
  art.grade(site,.073,'#b29772');
  const grass:Ring=[[-937.37,372.27],[-936.2,371.73],[-930.04,371.59],[-927.92,372.64],
    [-926.47,374.55],[-926.17,378.88],[-927.17,381.26],[-932.1,383.68],[-936.19,383.68],[-938.14,382.38]];
  art.grade(grass,.085,'#6a914e');
  art.path(close(grass),.032,.1,chalk);
  const q=yard(art,-932.15,377.51,.078);
  art.grade(q.rectangle(0,0,.98,3.12),.099,'#a49c69');
  wicket(art,q,2.31);
  for(const z of [-5.35,5.58])q.box(0,z,1.81,.046,.462,q.grade(0,z)+.096,'#edece3');
  const netsEnd=yard(art,-922.18,374.69,.078);
  nets(art,netsEnd,1.96,2.83,5);
  for(let i=-2;i<=2;i++)wicket(art,yard(art,...netsEnd.at(.392*i,0),.078),2.62);
  yield* grounds(art,site,'BMR CRICKET',[[-937.61,371.41],[-936.55,371.22],[-935.39,371.36],[-929.83,371.29],
    [-927.14,371.52],[-926.6,372.61],[-925.45,373.12],[-925.36,374.02],[-925.41,375.4],[-925.83,380.08]]);
  art.path([[-934.89,384.74],[-934.83,385.36],[-932.46,385.59]],.46,.087,'#948678');
}

function* iqbal(art:SiteArt){
  const q=yard(art,875.14,-1064.85,.218);
  const edge=[q.at(-4.75,-.487),q.at(-4.75,-1.03),q.at(4.91,-1.03),q.at(4.91,1.06),
    q.at(-4.75,1.06),q.at(-4.75,.449)];
  art.grade(edge,.077,'#b78d64');
  const a=q.at(3.18,0);
  nets(art,yard(art,...a,q.turn+Math.PI/2),1.9,3.18,5);
  for(let i=-2;i<=2;i++)wicket(art,yard(art,...q.at(3.18,i*.38),q.turn+Math.PI/2),2.73);
  yield* grounds(art,edge,'IQBAL CRICKET',[q.at(-4.47,-.8),q.at(-2.64,.78),q.at(-.85,.82),q.at(.9,.89)]);
}

function* suchitra(art:SiteArt){
  const roof=hall(art,[[94.35,-1073.32],[92.25,-1073.35],[92.18,-1068.08],[94.28,-1068.05]],1.18,'SUCHITRA BADMINTON','#9c5647',[0,1]);
  const q=yard(art,93.257,-1070.701,.013);
  for(let i=-2;i<=2;i++)for(let k=-5;k<=5;k++){
    q.box(i*.362,k*.428,.327,.398,.043,roof+.038,'#35465b','glass');
    q.box(i*.362,k*.428,.009,.398,.006,roof+.082,'#8da1a5');
  }
  yield* grounds(art,[[93.26,-1067.62],[92.07,-1067.62],[92.11,-1073.61],[94.32,-1073.6],[94.37,-1067.62],[94.18,-1067.62]],'SBA',[[92.44,-1067.82],[92.91,-1067.86]]);
}

function* galaxy(art:SiteArt){
  hall(art,[[33.14,772.59],[31.62,772.61],[31.52,775.47],[34.42,775.26],[34.2,774.08],[33.15,774.11]],1.08,'GALAXY SPORTS','#556d82',[1,.05]);
  art.grade([[33.16,772.67],[34.46,772.59],[34.73,773.93],[33.19,774.08]],.065,'#c6b6a2');
  yield* grounds(art,[[34.56,772.82],[34.46,772.59],[33.23,772.67],[33.23,772.51],[34.62,772.48],[34.87,773.97],[34.75,773.97],[34.69,773.72]],'GALAXY',[[34.36,773.82],[33.98,773.88]]);
}

export const activeSportsBuilders:Record<ActiveSportsKey,(art:SiteArt)=>Generator<void>>={
  'active-sports:fnf':fnf,'active-sports:rio':rio,'active-sports:smash':smash,
  'active-sports:suchitra':suchitra,'active-sports:galaxy':galaxy,'active-sports:bmr':bmr,
  'active-sports:iqbal':iqbal,
};
