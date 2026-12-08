import { pointInPolygon, seededRandom } from './geo.mjs';
import { addDistrictTree } from './district-tree-art';
import { openArch, gable, yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { kondapurWell, kumandanWell } from './new-landmark-places';

const stone=['#a4977e','#b2a28a','#978a73','#b8aa90','#998c7a'];
const retaining={masonry:'#a39780',cap:'#bcb094',iron:'#57614f',base:.15,rail:0,pitch:.91};

export function* mushroomRock(art:SiteArt) {
  const x=-1335.51,z=-402.14,y=art.floor(x,z),q=yard(art,x,z,.36);
  // Broad upper boulder with an overhanging lip and weathered faces.
  const slabs=[
    {h:-.05,r:1.08,s:.83,u:-.04},
    {h:.24,r:1.13,s:.81,u:-.08},
    {h:.58,r:.61,s:.68,u:.09},
    {h:.88,r:.42,s:.64,u:.14},
    {h:1.02,r:.91,s:.63,u:-.12},
    {h:1.22,r:1.27,s:.67,u:-.24},
    {h:1.47,r:1.47,s:.71,u:-.31},
    {h:1.66,r:1.24,s:.74,u:-.37},
    {h:1.78,r:.80,s:.66,u:-.24},
  ];
  const contour=[1,.94,1.06,1.07,.92,1.075,1.00,.95,1.04,.91,1.03,1.045];
  const levels=slabs.map(({h,r,s,u},n)=>contour.map((scale,i)=>{
    const a=i*Math.PI/6;
    return q.point(u+Math.cos(a)*r*scale,Math.sin(a)*r*s*scale+n*.018,
      y+h+Math.sin(i*2+n*.45)*.087+(n>3?Math.cos(a)*.097:0));
  }));
  for(let l=1;l<levels.length;l++){
    for(let i=0;i<contour.length;i++){
      const j=(i+1)%contour.length;
      const a=levels[l-1][i],b=levels[l-1][j],c=levels[l][j],d=levels[l][i];
      art.surface([a,b,c],stone[(i+l)%stone.length],'granite');
      art.surface([a,c,d],stone[(i+l+1)%stone.length],'granite');
    }
    yield;
  }
  art.surface(levels.at(-1)!,'#b8a88b','granite');
  art.grade(oval(x,z,2.29,1.85,18,q.angle),.036,'#9c9579');
  const random=seededRandom(805);
  for(let i=0;i<26;i++){
    const a=i*.84,r=1.72+random()*2.42,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;
    art.rock(px,pz,.13+random()*.52,.16+random()*.31,art.floor(px,pz)-.04,stone[i%stone.length],a,'granite');
  }

  for(const [i,[u,v]] of [[-2.50,3.10],[3.31,2.98],[-3.05,-2.87],[2.46,-3.18]].entries())
    addDistrictTree(art,...q.at(u,v),.67+i*.098,i%2,52+i,'raidurg');

  // Smaller rock faces are on dry ground above the existing mapped shorelines.
  for(const bank of [
    {path:[[-1469.46,-512.25],[-1466.33,-511.69],[-1463.71,-512.17]],seed:819},
    {path:[[-1401.26,-472.8],[-1398.9,-473.2],[-1397.4,-472.45]],seed:829},
  ]){
    const noise=seededRandom(bank.seed);
    for(const [px,pz] of bank.path){
      for(let i=0;i<9;i++){
        const u=px+(noise()-.5)*2.43,v=pz+(noise()-.5)*1.86;
        art.rock(u,v,.34+noise()*.70,.26+noise()*.68,art.floor(u,v)-.065,
          stone[i%stone.length],noise()*6,'granite');
      }
      yield;
    }
  }
}

function grave(art:SiteArt,x:number,z:number,angle:number,i:number,restored=false){
  const q=yard(art,x,z,angle),y=q.grade(0,0);
  const cap=restored?'#e7ded0':stone[i%stone.length];
  q.box(0,0,.225,.389,.062,y+.027,'#9c927f');
  q.box(0,0,.190,.346,.060,y+.083,cap);
  q.box(0,0,.126,.276,.039,y+.142,cap);
  if(i%4!==2)q.box(0,-.145,.091,.039,.104,y+.109,cap);
}

export function* dairah(art:SiteArt) {
  // Drainage channels and surrounding homes remain outside the mapped cemetery boundary.
  const boundary:Ring=[[128.79,586.36],[130.3,588.63],[131.72,589.14],[131.16,593.17],
    [133.53,593.93],[133.53,596.4],[135.32,596.74],[135.25,601.9],[136.76,602.56],
    [135.85,608.81],[142.49,612.67],[144.83,604.17],[143.92,602.1],[145.58,591.61],
    [148.78,580.16],[147.15,579.48],[145.92,573.26],[144.67,572.34],[141.15,573.7],
    [136.56,573.45],[136.51,572.09],[133.43,574.71],[130,580.36]];
  art.grade(boundary,.040,'#a19e7b');
  const gate=yard(art,148.04,579.85,.39),grade=gate.grade(0,0)+.045;
  openArch(art,gate,1.46,.94,grade-.043,.67,.84,.37,'#c5b89c','#ded1b9');
  const wall=edgeFacing(walls(art,gate.rectangle(0,0,1.46,.37)),1,0);
  word(wall,'DAIRA MIR MOMIN',.50,grade+.775,.018,'#695e4c');
  // Use the property edges; the western back plots are irregular and the gate is a deliberate gap.
  const trace:Ring=[gate.at(-.71,0),...boundary.slice(15),...boundary.slice(0,15),gate.at(.71,0)];
  yield* buildFrontage(art,[trace],{...retaining,base:.201,masonry:'#a2977e'});
  const main:Ring=[[141.58,572.95],[141.67,574.63],[140.55,578.69],[139.37,582.38],
    [138.88,588.63],[139.04,595.32],[139.74,600.21],[139.1,606.32]];
  const cross:Ring=[[132.13,584.91],[135.59,585.53],[139.11,586.27],[144.30,586.74]];
  const approach:Ring=[[151.20,579.32],[149.33,579.30],[148.04,579.85],[144.01,581.60],[139.45,582.41]];
  for(const path of [main,cross,approach]){art.path(path,.44,.065,'#b8a486');art.path(path,.322,.075,'#c7b496');}
  const north=yard(art,140.63,577.04,.20),level=north.grade(0,0);
  north.box(0,0,1.16,.87,.101,level+.039,'#c8b993');
  north.box(0,0,.62,.40,.18,level+.128,'#b4a483');
  north.box(0,0,.65,.43,.061,level+.288,'#d3c7ac');
  const singer=yard(art,137.85,574.40,.15);
  art.grade(singer.rectangle(0,0,1.12,.97),.058,'#b6a68a');
  grave(art,...singer.at(0,0),singer.turn,2,true);
  yield* buildFrontage(art,[[singer.at(-.55,.45),singer.at(-.55,-.40),singer.at(.55,-.40),singer.at(.55,.45)]],
    {...retaining,base:.044,rail:.16,pitch:.53,picketSpacing:.067});
  const random=seededRandom(411);
  for(let j=0;j<18;j++){
    const z=575.77+j*1.85;
    for(let i=0;i<16;i++){
      const x=131.46+i*1.02+(random()-.5)*.25;
      if(!pointInPolygon(x,z,boundary)||Math.abs(x-139.1)<.87||Math.abs(z-586.05)<.58||
        x>139.3&&Math.abs(z-(582.41-(x-139.45)*.16))<.54||random()<.29)continue;
      grave(art,x,z,.14+(random()-.5)*.18,i+j);
    }
    yield;
  }
  for(const [i,[x,z]] of [[136.52,577.8],[143.12,580.91],[134.48,583.23],[144.22,591.4],
    [137.1,592.23],[138.06,599.65],[140.53,608.47]].entries())
    addDistrictTree(art,x,z,.87+i%3*.18,i%2,22+i,'oldCity');
}

export function* kumandanBaoli(art:SiteArt) {
  const {center,angle,length,width}=kumandanWell,q=yard(art,...center,angle);
  const ring=q.rectangle(0,0,length,width),edge=q.rectangle(0,0,length+.18,width+.18);
  const top=Math.max(...edge.map(p=>art.floor(...p)))+.08;
  // Survey report measures the exposed excavation at 18 by 120 feet.
  art.prism(edge,top-.99,.99,'#998b72','#b0a28a',[ring],'granite');
  art.prism(ring,top-.98,.075,'#8f7c63','#8f7c63');
  for(const side of [-1,1]){
    for(let row=0;row<6;row++){
      const h=top-.82+row*.144;
      for(let i=0;i<19;i++){
        const u=-length*.467+i*length*.052;
        q.box(u,side*(width*.5-.009),length*.048,.021,.126,h,stone[(i+row*3)%stone.length]);
      }
      yield;
    }
  }
  for(let i=0;i<18;i++){
    const h=.045+(17-i)*.046;
    q.box(-length*.495+(i+.5)*.076,0,.079,width*.948,h,top-.87,stone[(i+1)%stone.length]);
  }
  for(const v of [-.19,.14]){
    const [x,z]=q.at(1.33,v);
    art.rock(x,z,.11,.17,top-.85,'#a08e74',v,'granite');
  }
  roofEdge(art,edge,top+.012,'#b8aa90',.046);
  yield* buildFrontage(art,[[q.at(-length/2-.16,-.54),q.at(length/2+.19,-.54),q.at(length/2+.19,.54),
    q.at(-length/2-.20,.54)]],{...retaining,base:.07,rail:.21,pitch:.67});
  art.grade(q.rectangle(-2.26,-.06,.79,1.17),.038,'#ab9b81');
  art.path([[-339.0,223.32],q.at(-2.74,-.20),q.at(-2.38,-.02),q.at(-length*.5-.06,0)],.49,.063,'#b8aa90');
}

export function* kondapurStepwell(art:SiteArt) {
  const {center,angle,radius}=kondapurWell,q=yard(art,...center,angle);
  const [x,z]=center,base=q.grade(0,0)-.726,top=Math.max(...oval(x,z,radius+0.10,radius+0.10,12).map(p=>art.floor(...p)))+.096;
  const outer=oval(x,z,radius+.12,radius+.12,36),inner=oval(x,z,radius-.032,radius-.032,36);
  art.prism(outer,base,top-base,'#9c8874','#c2ad90',[inner],'granite');
  art.water(oval(x,z,radius-.078,radius-.078,32),0,'#567e78',[],base+.115);
  const joints=Array.from({length:32},(_,i)=>Math.PI*2*i/32);
  for(let row=0;row<7;row++){
    for(const [i,a] of joints.entries()){
      const p=a+(row%2)*.095,r=radius-.047;
      const px=x+Math.cos(p)*r,pz=z+Math.sin(p)*r;
      art.box(px,pz,.142,.023,.085,base+.12+row*.091,stone[(row+i)%stone.length],
        Math.atan2(-Math.cos(p),-Math.sin(p)));
    }
    yield;
  }
  roofEdge(art,outer,top,'#c1af94',.074);
  for(let row=0;row<7;row++){
    const reach=1.85-row*.134,level=top-.040-row*.066;
    const pt=(a:number,r:number,h:number)=>q.point(Math.cos(a)*r,Math.sin(a)*r,h);
    for(let i=0;i<16;i++){
      const a=Math.PI*(.249+i*.031),b=Math.PI*(.249+(i+1)*.031);
      const face=[pt(a,reach,level),pt(b,reach,level),pt(b,reach-.137,level),pt(a,reach-.137,level)];
      art.surface(face,stone[(row+i)%stone.length],'granite');
      art.surface([face[3],face[2],pt(b,reach-.137,level-.066),pt(a,reach-.137,level-.066)],'#a2927c','granite');
    }
    yield;
  }
  const park=q.rectangle(-.08,.12,2.96,4.10);
  art.grade(park,.026,'#8a976b',[outer]);
  art.path([[-1161.16,-725.40],q.at(.38,2.75),q.at(.52,2.07),q.at(.45,1.69)],.45,.061,'#b6a689');
  art.path([q.at(-1.36,.35),q.at(-1.16,.24),q.at(-.9,.14)],.19,.067,'#8e9c70');
  for(const [i,[u,v]] of [[-1.24,-.95],[1.13,-1.0],[-1.26,1.2],[1.12,1.42]].entries()){
    addDistrictTree(art,...q.at(u,v),.76+i*.135,i%2,26+i,'oldCity');
    poleLight(art,...q.at(u*.89,v*.89),.38);
  }
  yield* buildFrontage(art,[
    [q.at(.79,2.13),q.at(1.35,2.13),q.at(1.35,-1.89),q.at(-1.55,-1.89),q.at(-1.55,2.13),q.at(.20,2.13)],
  ],{...retaining,base:.076,rail:.175,pitch:.72,picketSpacing:.087});
}

export function* hasmathpetCairns(art:SiteArt) {
  const q=yard(art,253.91,-827.74,.24),y=q.grade(0,0);
  const plot=q.rectangle(0,.10,3.86,3.23);
  art.grade(plot,.041,'#a1977c');
  // The present shelter covers the exposed stones. Show the surviving excavation
  // and the shelter without reconstructing complete prehistoric tombs.
  const random=seededRandom(1750);
  for(let i=0;i<27;i++){
    const th=4.87*i/26,r=.78+random()*.30;
    const [x,z]=q.at(Math.cos(th)*r,Math.sin(th)*r);
    art.rock(x,z,.075+random()*.13,.12+random()*.18,art.floor(x,z)-.053,stone[i%stone.length],th,'granite');
  }
  for(let i=0;i<12;i++){
    const u=(random()-.50)*2.12,v=(random()-.50)*1.7;
    if(Math.hypot(u,v)<.63)continue;
    const [x,z]=q.at(u,v);
    art.rock(x,z,.064+random()*.11,.11+random()*.16,art.floor(x,z)-.026,stone[(i+2)%stone.length],i,'granite');
  }
  for(const u of [-1.23,0,1.23])for(const v of [-.91,.91]){
    const ground=q.grade(u,v);
    q.box(u,v,.13,.13,.064,ground,'#a59178');
    q.box(u,v,.054,.054,y+.51-ground,ground+.056,'#696d60','metal');
  }
  gable(art,q,0,0,2.72,2.07,y+.552,.134,'#746b5b','#635e52',.43);
  art.path([[253.40,-829.93],q.at(-.72,-1.52),q.at(-.56,-1.02)],.38,.064,'#b1a283');
  yield* buildFrontage(art,[[q.at(-.39,-1.50),q.at(1.89,-1.50),q.at(1.91,1.64),
    q.at(-1.89,1.72),q.at(-1.79,-1.48),q.at(-.99,-1.48)]],{...retaining,base:.06,rail:.18,picketSpacing:.105});
}
