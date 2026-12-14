import { compoundWall, gardenTree, shrub } from './alwal-scenery';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing, roofEdge, walls, word } from './hitec-facade';
import type { MapPoint } from './transit-data';
import survey from './banjara-civic-landscape.json';

type Grounds = {center:MapPoint;woodland:Ring[];lawns:Ring[];rock:Ring;streetEdges:Ring[]};
type Exterior = Grounds & {block:{p:Ring;h:number};roofParts:Ring[]};
const data=survey as unknown as {ashok:Exterior;clubhouse:Exterior;quarters:Grounds};

function* landscape(art:SiteArt,ground:Grounds,seed:number,forest:boolean) {
  const random=seededRandom(seed);
  const tones=['#647c53','#728457','#70865f','#59734e'];
  for(const [i,lawn] of ground.lawns.entries())art.grade(lawn,.028,i%2?'#829361':'#8a9969');
  for(const [i,grove] of ground.woodland.entries()){
    art.grade(grove,.021,i%2?'#778365':'#708162');
    const xs=grove.map(([x])=>x),zs=grove.map(([,z])=>z);
    const left=Math.min(...xs),top=Math.min(...zs),w=Math.max(...xs)-left,d=Math.max(...zs)-top;
    const canopy:Ring=[];
    const count=Math.round(w*d*(forest?1.18:2.2));
    for(let n=0;n<count;n++){
      const x=left+random()*w,z=top+random()*d;
      if(!pointInPolygon(x,z,grove)||canopy.some(([a,b])=>Math.hypot(x-a,z-b)<.59))continue;
      canopy.push([x,z]);
      if(n%6===0)gardenTree(art,x,z,.82+random()*.48,seed+n);
      else if(n%5===0)shrub(art,x,z,.14+random()*.13,seed+n);
      else art.tree(x,z,.70+random()*.51,tones[n%tones.length]);
      if(canopy.length%17===0)yield;
    }
    yield;
  }
  for(const [i,[x,z]] of ground.rock.entries()){
    const height=art.floor(x,z),radius=.26+(i%3)*.17;
    art.rock(x,z,radius,radius*.42,height+.008,'#a29b87',i*.47);
    art.rock(x+radius*.42,z+radius*.45,radius*.60,radius*.36,height+.022,'#938d79',i*.8);
  }
  for(const edge of ground.streetEdges){
    for(let i=0;i<edge.length-1;i+=4){
      compoundWall(art,edge.slice(i,i+5),.19,'#a39982');
      yield;
    }
  }
}

function* exterior(art:SiteArt,key:'ashok'|'clubhouse') {
  const entry=data[key],isClub=key==='clubhouse';
  yield* landscape(art,entry,isClub?379:478,false);
  const {p,h}=entry.block,f=frame(p),cornerHeights=p.map(at=>art.floor(...at));
  const y=isClub?Math.max(...cornerHeights)+.075:art.floor(f.x,f.z),roof=y+h;
  const base=Math.min(...cornerHeights)-.15;
  const trim=isClub?'#c9c0ad':'#e1d5be';
  art.prism(p,base,roof-base,isClub?'#bdb09a':'#d4c5ab',isClub?'#a9a496':'#c3bdab');
  roofEdge(art,p,roof+.013,trim,.061);
  for(const [i,wing] of entry.roofParts.entries()){
    const h=isClub?.072:.158;
    const top=roof+h;
    art.prism(wing,roof-.011,h+.011,isClub?'#a4a092':'#d2c8b4',i%2?'#b8b0a1':'#c1baa9');
    roofEdge(art,wing,top+.015,trim,.043);
  }
  if(isClub){
    const [x,z]=entry.center;
    art.grade(oval(x-.56,z-1.26,.52,.35,22),.056,'#8b9691');
    art.grade([[-253.59,-82.02],[-252.81,-83.63],[-252.42,-83.46],[-250.28,-81.87],[-250.32,-81.62]],.042,'#adac9f');
    const boundaries:Ring[]=[
      [[-253.81,-82.41],[-253.75,-83.54],[-253.14,-84.64],[-251.83,-85.64],[-249.96,-85.94],[-247.73,-85.78],[-245.78,-85.19],[-245.35,-84.39],[-245.52,-83.60],[-246.9,-82.36],[-248.40,-81.66],[-250.29,-81.55]],
      [[-251.22,-81.62],[-252.44,-81.68],[-253.26,-81.94]],
    ];
    for(const edge of boundaries)compoundWall(art,edge,.18,'#a39a85');
    art.path([[-251,-81.29],[-250.97,-81.68],[-250.85,-82.27],[-251.38,-82.88]],.29,.071,'#c0b6a2');
    const front=edgeFacing(walls(art,p),-.45,.85);
    front.panel(.36,.66,y+.012,y+.34,'#596c64','glass',.058);
    front.ledge(.31,.70,y+.35,y+.429,.131,trim);
    word(front,'CLUB HOUSE',.51,y+.392,Math.min(.017,front.length*.28/44),'#ebdac2',false,.141,'lamp');
    const [a,,b]=front.point(.50,y,.121);
    art.glow(a,b,y+.38,2.7,6.4);
  }
  for(const [i,face] of walls(art,p).entries()){
    if(face.length<.31)continue;
    const rows=isClub?1:2,count=Math.max(1,Math.floor(face.length/.34));
    const w=1/count,level=(h-.099)/rows;
    for(let j=0;j<rows;j++){
      const floor=y+.063+j*level;
      face.ledge(.01,.99,floor-.024,floor+.001,.047,isClub?'#a39983':'#b7a78d');
      for(let n=0;n<count;n++){
        const start=(n+.21)*w,end=(n+.79)*w;
        const low=floor+level*.19,high=floor+level*.74;
        face.panel(start,end,low,high,'#64716b','glass',.027);
        face.ledge(start-.015*w,end+.015*w,low-.024,low+.006,.047,trim);
        face.ledge(start-.016*w,end+.016*w,high+.004,high+.031,.067,trim);
        const mid=(start+end)*.50;
        face.panel(mid-.027*w,mid+.027*w,low,high,'#b3b49f','solid',.043);
        if((i+n+j)%5===0)face.panel(start+.06*w,end-.02*w,low+.033,high-.034,'#c1a679','window-light',.042);
      }
    }
    yield;
  }
}

export function* ashokVihar(art:SiteArt) { yield* exterior(art,'ashok'); }
export function* ministersClubhouse(art:SiteArt) { yield* exterior(art,'clubhouse'); }
export function* ministersGrounds(art:SiteArt) { yield* landscape(art,data.quarters,739,true); }

