import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { openArch, yard } from './heritage-district-kit';
import { parkedCar } from './saidabad-art';
import { frame, middle, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import survey from './gachibowli-sports-grounds.json';

type Area={p:Ring;holes:Ring[]};
const grounds=survey as unknown as {
  office:Area;amenity:Area;gate:[MapPoint,MapPoint];entrance:Ring[];links:Ring[];
  lots:(Area&{marked:boolean})[];planting:Area[];rows:[number,Ring][];
  trees:[number,number,number,number][];
};

const stone='#e3d5bb',gold='#b99457',asphalt='#797c70';
const foliage=['#486d48','#5a7b4d','#6b8655'];
const carColors=['#a2aca9','#cecec4','#6a818c','#a18979','#54615d'];

function *mainGate(art:SiteArt){
  for(const [i,lane] of grounds.entrance.entries()){
    art.path(lane,i===0?.75:.64,.061,'#b9ae95');
    art.path(lane,i===0?.64:.54,.074,asphalt);
  }
  for(const [i,link] of grounds.links.entries())art.path(link,i===0?.63:.48,.072,asphalt);
  const [a,b]=grounds.gate;
  const turn=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const q=yard(art,(a[0]+b[0])/2,(a[1]+b[1])/2,turn);
  const y=Math.min(q.grade(-1,0),q.grade(1,0))-.035;
  openArch(art,q,1.91,1.38,y,.96,1.26,.22,stone,gold);
  const front=edgeFacing(walls(art,q.rectangle(0,0,1.91,.22)),Math.sin(turn),-Math.cos(turn));
  word(front,'SPORTS AUTHORITY OF TELANGANA STATE',.5,y+1.177,.0115,'#644f3c',false,.016);
  for(const side of [-1,1]){
    q.box(side*.829,0,.268,.268,.056,y+.42,'#cab792');
    q.box(side*.829,0,.268,.268,.056,y+.89,'#cab792');
    q.box(side*.81,-.134,.079,.035,.073,y+.64,'#edd7a4','lamp');
    const [x,z]=q.at(side*.81,-.18);
    art.glow(x,z,y+.69,2.8,3.1);
  }
  const checkpoint=yard(art,...q.at(0,.80),turn);
  const low=checkpoint.grade(0,0)+.015;
  checkpoint.box(0,0,1.27,.43,.059,low+.40,'#626c66','metal');
  for(const u of [-.58,.58])for(const v of [-.17,.17])
    checkpoint.box(u,v,.040,.047,.41,low,'#6b6e63');
  checkpoint.box(-.49,0,.207,.30,.34,low,'#b8ac90');
  checkpoint.box(-.49,-.159,.161,.027,.102,low+.17,'#597578','glass');
  checkpoint.box(0,-.12,.88,.032,.023,low+.381,'#ebd8aa','lamp');
  art.glow(...checkpoint.at(0,-.1),low+.38,2.6,3.2);
  yield;
}

function *authorityBuildings(art:SiteArt){
  const {p}=grounds.office;
  const center=middle(p),f=frame(p),low=Math.min(...p.map(v=>art.floor(...v)))-.038;
  const y=art.floor(...center)+.065,roof=y+.59;
  art.prism(p,low,roof-low,'#c8ab95','#b2aa96',[],'lime-plaster');
  roofEdge(art,p,roof+.023,'#c9bda5',.075);
  for(const face of walls(art,p)){
    face.ledge(0,1,y+.055,y+.115,.026,'#ae917e');
    face.ledge(0,1,y+.303,y+.376,.034,'#e0c9af');
    face.ledge(0,1,roof-.071,roof-.025,.034,'#ddd4bb');
    const bays=Math.round(face.length/.33);
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays,w=.34/bays;
      for(const floor of [.145,.400])
        face.panel(t-w,t+w,y+floor,y+floor+.119,(i%5===2?'#728a84':'#5f7776'),'glass');
      if(i%3===1)face.panel(t-w*.63,t+w*.63,y+.420,y+.495,'#ded0a6','window-light',.014);
    }
    yield;
  }
  const front=edgeFacing(walls(art,p),.6,-1);
  front.ledge(.35,.66,y+.265,y+.308,.25,'#d7c5a8');
  front.panel(.447,.553,y+.045,y+.251,'#445c58','glass',.020);
  for(const t of [.38,.63]){
    const [x,,z]=front.point(t,y,.225);
    art.cylinder(x,z,.024,y+.267-art.floor(x,z),art.floor(x,z),'#d3c0a2',8);
    art.glow(x,z,y+.239,2.2,2.8);
  }
  for(const v of [-.31,.31])art.box(...f.at(v,0),.26,.35,.095,roof,'#ada794',f.angle);
  yield;

  const booth=grounds.amenity.p,f2=frame(booth),base=Math.min(...booth.map(v=>art.floor(...v)))-.025;
  const top=art.floor(f2.x,f2.z)+.29;
  art.prism(booth,base,top-base,'#c5bda6','#708b98');
  roofEdge(art,booth,top+.012,'#84989e',.045);
  for(const edge of walls(art,booth))if(edge.length>.34)
    edge.panel(.20,.81,top-.21,top-.105,'#6b7e78','glass');
  yield;
}

function *parkingAndTrees(art:SiteArt){
  for(const {p,holes,marked} of grounds.lots){
    art.grade(p,.033,marked?'#88897b':'#a59a84',holes);
    if(!marked)art.path([...p,p[0]],.061,.039,'#998b74');
    yield;
  }
  for(const [i,[turn,stalls]] of grounds.rows.entries()){
    for(const [j,[x,z]] of stalls.entries()){
      const q=yard(art,x,z,turn);
      art.path([q.at(-.142,-.205),q.at(-.142,.218)],.017,.063,'#cbc6ae');
      if((i*31+j*19)%14<2)parkedCar(art,x,z,turn+Math.PI/2,carColors[(j+i)%carColors.length]);
    }
    const [x,z]=stalls[Math.floor(stalls.length/2)];
    const q=yard(art,x,z,turn);
    poleLight(art,...q.at(0,.34),.72);
    yield;
  }
  for(const {p,holes} of grounds.planting){
    art.grade(p,.04,'#758364',holes);
    yield;
  }
  for(const [i,[x,z,height,tint]] of grounds.trees.entries()){
    if(i<31){
      const low=art.floor(x,z)+.032;
      art.cylinder(x,z,.248,.026,low,'#b1aa92',10);
      art.cylinder(x,z,.218,.014,low+.026,'#78825e',10);
    }
    art.tree(x,z,height,foliage[tint],false,'canopy');
    if(i%14===13)yield;
  }
}

export function *sportsAuthorityGrounds(art:SiteArt){
  yield* mainGate(art);
  yield* authorityBuildings(art);
  yield* parkingAndTrees(art);
}
