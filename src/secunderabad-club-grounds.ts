import { compoundWall, gardenTree, stoneWalk } from './alwal-scenery';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import data from './club-grounds-survey.json';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const clubGrounds=data as unknown as {
  picket:Grounds & {courts:Ring[];pools:Ring[];cricket:Ring;pitch:Ring};
  deccan:Grounds & {buildings:{p:Ring;h:number;roof:string}[];yard:Ring;court:Ring;canopy:Ring};
};
type Grounds={walls:Ring[];gates:Ring[];drives:Ring[];gardens:Ring[];trees:Ring};

function gate(art:SiteArt,[a,b]:Ring) {
  const turn=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const q=yard(art,(a[0]+b[0])/2,(a[1]+b[1])/2,turn),width=Math.hypot(a[0]-b[0],a[1]-b[1]);
  for(const sign of [-1,1]){
    const x=sign*width/2,y=q.grade(x,0);
    q.box(x,0,.21,.205,.51,y-.04,'#c3b89f');
    q.box(x,0,.258,.246,.055,y+.43,'#dfd1b5');
    q.box(x,sign*.25,.045,.52,.254,y+.042,'#5e685c');
    const [u,v]=q.at(x,0);
    art.lamp(u,v,y+.524);
  }
}

function* plantedGround(art:SiteArt,survey:Grounds,index:number) {
  for(const [i,drive] of survey.drives.entries()){
    art.path(drive,i? .29:.56,.046,i?'#b7ad99':'#85877d');
    yield;
  }
  for(const [i,border] of survey.walls.entries()){
    for(let j=0;j<border.length-1;j+=4){
      compoundWall(art,border.slice(j,j+5),.225,i?'#b2aa95':'#b0aa99');
      yield;
    }
  }
  for(const g of survey.gates)gate(art,g);
  const random=seededRandom(index+111),canopy:Ring=[];
  for(const [i,bed] of survey.gardens.entries()){
    art.grade(bed,.024,i%2?'#6e8058':'#74885e');
    const xs=bed.map(([x])=>x),zs=bed.map(([,z])=>z);
    const left=Math.min(...xs),top=Math.min(...zs),w=Math.max(...xs)-left,d=Math.max(...zs)-top;
    const count=Math.ceil(w*d*(index<30?.86:1.64));
    for(let j=0;j<count;j++){
      const x=left+w*random(),z=top+d*random();
      if(!pointInPolygon(x,z,bed)||survey.trees.some(([u,v])=>Math.hypot(x-u,z-v)<.51)
        ||canopy.some(([u,v])=>Math.hypot(x-u,z-v)<.54))continue;
      canopy.push([x,z]);
      if(j%5===0)gardenTree(art,x,z,.78+random()*.34,index+j);
      else art.tree(x,z,.64+random()*.43,j%2?'#5e7a4f':'#6b8559');
    }
    yield;
  }
  for(const [i,[x,z]] of survey.trees.entries()){
    const h=.75+(i%5)*.135;
    if(i%5===2)art.tree(x,z,h,'#6d895a',true);
    else gardenTree(art,x,z,h,37+index+i);
    if(i%11===5)poleLight(art,x+.22,z+.13,.62);
    if(i%8===7)yield;
  }
}

function reproject([a,b,c,d]:Ring,u:number,v:number):MapPoint {
  return [
    (a[0]+(b[0]-a[0])*u)*(1-v)+(d[0]+(c[0]-d[0])*u)*v,
    (a[1]+(b[1]-a[1])*u)*(1-v)+(d[1]+(c[1]-d[1])*u)*v,
  ];
}
function inset(p:Ring,x:number,z:number):Ring {
  return [reproject(p,x,z),reproject(p,1-x,z),reproject(p,1-x,1-z),reproject(p,x,1-z)];
}

function court(art:SiteArt,p:Ring,base:string,play:string,divider=true) {
  art.grade(p,.055,base);
  const inner=inset(p,.11,.092);
  art.grade(inner,.063,play);
  const white='#dedbc1';
  art.path([...inner,inner[0]],.019,.077,white);
  for(const u of [.18,.82])art.path([reproject(inner,u,0),reproject(inner,u,1)],.011,.078,white);
  for(const v of [.24,.5,.76])art.path([reproject(inner,0,v),reproject(inner,1,v)],.013,.078,white);
  art.path([reproject(inner,.5,.24),reproject(inner,.5,.76)],.012,.078,white);
  if(divider){
    const a=reproject(p,.055,.5),b=reproject(p,.945,.5);
    const y=art.floor(...a),end=art.floor(...b);
    art.beam([a[0],y+.166,a[1]],[b[0],end+.166,b[1]],.014,'#cbc7a9');
    art.beam([a[0],y+.080,a[1]],[b[0],end+.080,b[1]],.015,'#515c55');
    for(const [x,z] of [a,b])art.cylinder(x,z,.018,.158,art.floor(x,z)+.052,'#677565',6);
  }
}

function pool(art:SiteArt,p:Ring) {
  art.grade(p,.066,'#c5bcaa');
  const water=inset(p,.108,.068);
  art.water(water,.079,'#4b96a9');
  art.path([...water,water[0]],.040,.083,'#dad8c7');
  for(const u of [.29,.50,.71])art.path([reproject(water,u,.06),reproject(water,u,.94)],.013,.081,'#83bac5');
  for(const v of [.21,.77]){
    const [x,z]=reproject(p,.087,v),y=art.floor(x,z)+.074;
    for(const side of [-.027,.027])art.cylinder(x,z+side,.012,.095,y,'#b2bebb',6);
  }
}

export function* picketClubGrounds(art:SiteArt) {
  const survey=clubGrounds.picket;
  yield* plantedGround(art,survey,17);
  for(const [i,area] of survey.courts.entries()){
    court(art,area,i<2?'#486981':'#9b6250',i<2?'#51758b':'#698969');
    if(i<6){
      const [x,z]=area[0];
      poleLight(art,x-.055,z-.075,1.08);
    }
    yield;
  }
  for(const area of survey.pools)pool(art,area);
  art.grade(survey.cricket,.039,'#a69871');
  art.grade(survey.pitch,.053,'#887d63');
  for(const i of [0,1])art.path([survey.pitch[i*2],survey.pitch[i*2+1]],.029,.062,'#d2c6a2');
}

export function* deccanClub(art:SiteArt) {
  const survey=clubGrounds.deccan;
  yield* plantedGround(art,survey,77);
  art.grade(survey.yard,.053,'#a68974');
  art.path([survey.yard[0],survey.yard[1],survey.yard[2]],.088,.061,'#c3ad94');
  court(art,survey.court,'#88765b','#6c856b');
  for(const [i,part] of survey.buildings.entries()){
    const f=frame(part.p),y=art.floor(f.x,f.z),base=Math.min(...part.p.map(p=>art.floor(...p)))-.085;
    const color=i===1?'#bb9980':i===2?'#7f8c7c':'#c5b7a1';
    const top=y+part.h;
    art.prism(part.p,base,top-base,color,part.roof);
    roofEdge(art,part.p,top+.018,i<2?'#d7c8ac':'#89928a',.048);
    const faces=walls(art,part.p),front=edgeFacing(faces,-.85,-.36);
    for(const face of faces){
      if(face.length<.27)continue;
      const bays=Math.max(1,Math.round(face.length/.24));
      for(let j=0;j<bays;j++){
        const a=(j+.16)/bays,b=(j+.89)/bays;
        face.panel(a,b,y+.16,y+Math.min(part.h*.68,.45),'#55696a','glass',.025);
        face.ledge(a,b,y+.143,y+.168,.051,'#d1c4aa');
        if((i+j)%3===0)face.panel(a+.012,b-.012,y+.19,y+.26,'#bfa684','window-light',.031);
      }
    }
    if(i===1){
      const [x,,z]=front.point(.53,y,.067),q=yard(art,x,z,Math.atan2(-front.nx,front.nz));
      const entry=q.at(0,.28);
      stoneWalk(art,[[x,z],entry],.45);
      q.box(0,.11,.72,.22,.048,y+.49,'#a47558');
      word(front,'DECCAN CLUB',.55,y+.54,Math.min(.033,front.length*.020),'#e4d6b6',false,.062,'lamp');
      art.uplight(...entry,1.21,2.1);
    }
    yield;
  }
  const [a,b,c,d]=survey.canopy;
  for(const u of [.09,.28,.50,.72,.92]){
    const corners=[reproject([a,b,c,d],u-.075,.07),reproject([a,b,c,d],u+.075,.07),
      reproject([a,b,c,d],u+.075,.93),reproject([a,b,c,d],u-.075,.93)];
    const y=art.floor(...reproject(survey.canopy,.5,.5))+.58;
    art.surface(corners.map(([x,z])=>[x,y,z]),'#526360','metal');
    for(const v of [.1,.91]){
      const [x,z]=reproject(survey.canopy,u,v),ground=art.floor(x,z);
      art.cylinder(x,z,.034,Math.max(.07,y-ground),ground,'#687574',6);
    }
  }
}

