import { compoundWall, gardenTree, shrub } from './alwal-scenery';
import { edgeFacing, equipment, facadeMark, roofEdge, walls, word } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';

const sideWalls:Ring[]=[
  [[-352.59,-221.08],[-353.38,-224.39],[-353.42,-225.40],[-353.56,-227.35],[-353.32,-228.73],[-353.48,-229.59],[-353.69,-230.59],[-354.04,-232.93],[-354.04,-233.71],[-353.66,-234.19],[-353.04,-234.23],[-350.66,-234.23]],
  [[-350.66,-234.23],[-350.08,-233.88],[-350.10,-232.82],[-349.82,-230.51],[-349.35,-227.72],[-348.77,-227.22],[-347.76,-226.77],[-346.16,-226.73],[-345.88,-224.92],[-345.47,-222.26]],
  [[-352.59,-221.08],[-352.32,-221.16]],
  [[-347.75,-221.96],[-345.47,-222.26]],
];
const glass=['#557a86','#759aa3','#436a78','#628793','#a8b3ad'];
const accents=['#a15a48','#b28751','#9aa355','#a36e62'];

export function* rainbowBanjara(art:SiteArt,parts:{p:Ring;h?:number}[]) {
  for(const [index,part] of parts.entries()){
    const isMain=index===0;
    const p:Ring=isMain?part.p:part.p.map(([x,z])=>[x,z-.20*Math.max(0,Math.min(1,(z+224)*.60))]);
    const axis=frame(p);
    const y=art.floor(axis.x,axis.z)+.12;
    const min=Math.min(y,...p.map(([x,z])=>art.floor(x,z)));
    const top=y+(isMain?2.58:part.h??1.66);
    art.prism(p,min-.17,top-min+.17,isMain?'#c9c1b2':'#b8b4a7','#aaa599');
    roofEdge(art,p,top+.012,'#c1b4a2',.053);
    const faces=walls(art,p);
    const front=edgeFacing(faces,.25,1);
    for(const [edge,face] of faces.entries()){
      if(face.length<.23)continue;
      const floors=isMain?5:3,baseHeight=isMain?.675:.373;
      const step=(top-y-baseHeight-.11)/floors;
      const cols=Math.max(2,Math.round(face.length/(isMain?.34:.41)));
      if(isMain)face.ledge(.008,.992,top-.095,top-.012,.135,'#5c5751');
      for(let floor=0;floor<floors;floor++){
        const low=y+baseHeight+floor*step,high=low+step-.029;
        face.ledge(.009,.991,low-.018,low+.011,.052,'#b6a89a');
        for(let col=0;col<cols;col++){
          const a=(col+.035)/cols,b=(col+.965)/cols;
          const panel=(col+floor*2+edge)%13;
          const cladding=isMain&&(floor===2&&col%9<6||floor===4&&panel===5);
          if(cladding){
            face.panel(a,b,low,high,accents[(edge+Math.floor(col/Math.max(1,Math.round(cols/3))))%4],'solid',.035);
          }else{
            const column=(floor+col*2+edge)%11===0;
            face.panel(a,b,low,high,column?'#c7bdaf':glass[(edge+floor+col)%glass.length],column?'solid':'glass',.033);
            if(!column&&panel%4===0)face.panel(a+.02/cols,b-.02/cols,low+.04,high-.031,'#d2be98','window-light',.035);
          }
        }
      }
      yield;
    }
    if(isMain){
      front.panel(.12,.91,y+.08,y+.515,'#52717a','glass',.039);
      front.panel(.34,.49,y+.082,y+.499,'#354f56','glass',.046);
      front.ledge(.055,.98,y+.542,y+.685,.52,'#d5cfc1');
      front.ledge(.06,.97,y+.545,y+.577,.50,'#916f57');
      for(const t of [.13,.52,.88]){
        const [x,,z]=front.point(t,y,.423),foot=art.floor(x,z);
        art.box(x,z,.121,.132,Math.max(.1,y+.55-foot),foot,'#d3ccbd',axis.angle);
        art.glow(x,z,y+.51,2.8,6.1);
      }
      front.ledge(.20,.88,top-.526,top-.135,.064,'#cfc4b6');
      facadeMark(front,'RAINBOW',.535,top-.331,1.1,.38,.078,'#644b80');
      const longSide=edgeFacing(faces,.97,.06);
      longSide.ledge(.67,.94,top-.416,top-.116,.081,'#c9c2b4');
      facadeMark(longSide,'RAINBOW',.805,top-.270,1.1,.29,.095,'#63497c');
      equipment(art,axis,.10,-.24,.64,.31,top,.12);
    }
  }
  for(const edge of sideWalls){
    compoundWall(art,edge,.18,'#b9af9b');
    yield;
  }
  const plaque:Ring=[[-351.08,-221.38],[-349.27,-221.78]];
  compoundWall(art,plaque,.17,'#b7aa93');
  const [a,b]=plaque,signFace=walls(art,[a,b,[b[0],b[1]-.08],[a[0],a[1]-.08]]);
  const face=edgeFacing(signFace,.17,1);
  const ground=art.floor((a[0]+b[0])/2,(a[1]+b[1])/2);
  word(face,'RAINBOW CHILDRENS HOSPITAL',.50,ground+.237,.021,'#605073',false,.066);
  art.path([[-351.20,-220.88],[-351.32,-221.33],[-351.44,-221.91]],.74,.04,'#b7b2a6');
  art.path([[-352.47,-220.78],[-349.65,-221.35],[-345.78,-222.12]],.20,.033,'#bcae99');
  for(const [i,[x,z]] of [[-352.71,-221.66],[-348.88,-221.95],[-346.92,-222.52]].entries()){
    gardenTree(art,x,z,i===1?.74:.42,655+i*39);
    shrub(art,x+.17,z-.13,.117,100+i);
  }
}
