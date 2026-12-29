import { pointInPolygon, project, seededRandom } from './geo.mjs';
import { facadeMark, poleLight, walls } from './hitec-facade';
import { distanceToWalk } from './lower-tank-bund-paths';
import { oval, rectangularPad, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { block, curtain, roof } from './streetscape-model-kit';
import { fence } from './waterfront-grounds';
import { bundMonument } from './tank-bund-monuments';

const stone='#c7b698', ivory='#eee7d7', rail='#47655e';
const clubWalk:Ring=[[91.52,-56.74],[92.14,-56.94],[93.46,-57.005],[93.82,-57.25]];
const landing:Ring=[clubWalk[2],[94.06,-56.37],[94.59,-55.44],[94.85,-54.31],[95.48,-53.58],[96.54,-53.58]];

// Plant against the actual bank, with room for a crown beside each
// building and a narrower clearance for trunks alongside the promenade.
function* grove(art:SiteArt,bank:Ring,paths:Ring[],exclusions:Ring[],seed:number){
  const random=seededRandom(seed),xs=bank.map(p=>p[0]),zs=bank.map(p=>p[1]);
  const edge=[...bank,bank[0]],margins=exclusions.map(p=>[...p,p[0]]);
  const planted:Ring=[];
  const foliage=['#335f4b','#45754e','#397059','#538157','#3b654e','#487c62'];
  const right=Math.max(...xs),bottom=Math.max(...zs),left=Math.min(...xs);
  for(let v=Math.min(...zs);v<bottom;v+=.43){
    for(let u=left;u<right;u+=.45){
      const x=u+random()*.42,z=v+random()*.4,h=.77+random()*.78;
      if(!pointInPolygon(x,z,bank)||distanceToWalk(x,z,edge)<.16||
        paths.some(p=>distanceToWalk(x,z,p)<.3)||
        margins.some(p=>pointInPolygon(x,z,p)||distanceToWalk(x,z,p)<h*.42)||
        planted.some(([a,b])=>(x-a)**2+(z-b)**2<.15))continue;
      art.tree(x,z,h,foliage[Math.floor(random()*foliage.length)]);
      planted.push([x,z]);
    }
    yield;
  }
}

function walk(art:SiteArt,path:Ring,w=.25){
  art.path(path,w+.048,.073,'#9a927a');
  art.path(path,w,.087,stone);
}

function clubhouse(art:SiteArt){
  // The curved bow looks out onto the lake. The portico, stair tower
  // and name fascia face the dining lawn on the opposite elevation.
  const y=art.floor(93.77,-57.91)+.09;
  const outline:Ring=[[92.96,-57.32],[92.96,-58.24],[93.2,-58.58],[93.56,-58.78],
    [93.84,-58.78],[94.17,-58.61],[94.53,-58.2],[94.68,-57.86],[94.68,-57.32]];
  const base=Math.min(...outline.map(p=>art.floor(...p)))-.05;
  art.prism(outline,base,y+1.05-base,ivory,'#b2ada0');
  const faces=walls(art,outline);
  for(let level=0;level<3;level++){
    const a=y+level*.34;
    for(const wall of faces){
      const n=Math.max(1,Math.round(wall.length/.22));
      for(let i=0;i<n;i++)wall.panel((i+.043)/n,(i+.957)/n,a+.044,a+.288,
        (i+level)%3?'#416173':'#567988','glass');
      wall.ledge(0,1,a+.28,a+.323,.064,ivory);
    }
  }
  // Projecting decks with continuous rails around both rounded ends.
  for(const [cx,cz,r,start] of [[93.75,-58.23,.65,Math.PI/2],[93.92,-57.57,.61,-Math.PI/2]]){
    for(const level of [.33,.67]){
      const a=y+level;
      art.cylinder(cx,cz,r,.037,a-.044,ivory,32);
      const at=(i:number,h:number):Point3=>[cx+r*Math.sin(start+i*Math.PI/16),a+h,cz+r*Math.cos(start+i*Math.PI/16)];
      for(let i=0;i<16;i++){
        if(i%2===0)art.beam(at(i,0),at(i,.106),.014,ivory);
        for(const h of [.048,.098])art.beam(at(i,h),at(i+1,h),.012,ivory);
      }
    }
  }
  art.cylinder(93.03,-57.45,.258,1.27,y-.12,'#dedbce',24);
  for(const a of [.17,.51,.85]){
    art.cylinder(93.03,-57.45,.261,.088,y+a,'#597681',24,.261,'glass');
    art.cylinder(93.03,-57.45,.275,.021,y+a+.085,ivory,24);
  }
  art.cylinder(93.03,-57.45,.282,.043,y+1.14,ivory,24);
  art.cylinder(93.03,-57.45,.226,.017,y+1.184,'#b8b6aa',24);
  for(let i=0;i<5;i++)art.box(94.39+i*.068,-57.27,.032,.136,.97,y+.06,ivory);
  const fascia=rectangularPad(93.96,-57.27,1.42,.192);
  art.prism(fascia,y+1.003,.168,ivory);
  facadeMark(walls(art,fascia)[2],'The Hyderabad Boat Club',.5,y+1.087,1.32,.103,.012,'#174781',false);
  art.box(93.96,-57.27,1.48,.237,.031,y+1.17,'#59616a');
  art.box(93.67,-58.04,.46,.38,.124,y+1.05,'#dad5c7');
  art.box(93.67,-58.04,.504,.418,.032,y+1.174,ivory);
  art.box(93.83,-57.28,.46,.1,.26,y,'#203d4b',0,'glass');
  for(const u of [93.59,93.83,94.07])art.box(u,-57.205,.026,.035,.27,y,ivory);
  for(const u of [93.53,94.13])art.cylinder(u,-57.024,.024,.315,y,'#ede1ca',10);
  art.box(93.83,-57.14,.71,.38,.04,y+.276,'#a78d68');
  art.box(93.83,-57.015,.52,.02,.019,y+.255,'#ffd29b',0,'lamp');
  art.glow(93.83,-57.006,y+.26,1.6,2.1);
}

export function* buildBoatClub(art:SiteArt){
  const lawn:Ring=[[91.85,-57.39],[92.82,-58.78],[93.46,-59.25],[94.15,-59.14],[95.37,-57.52],
    [95.72,-55],[96.86,-53.3],[96.29,-52.99],[96.39,-51.98],[96.01,-50.14],
    [95.55,-47.98],[94.09,-47.72],[93.63,-49.31],[92.62,-54.82]];
  art.grade(lawn,.047,'#527c4e');
  walk(art,clubWalk,.33);walk(art,landing);
  art.lakeWalk(landing,.087);
  clubhouse(art);
  yield;
  // Outdoor dining between the verandah and the waterfront.
  const terrace=rectangularPad(94.72,-56.61,.96,.82);
  walk(art,[[94.06,-56.37],[94.31,-56.58]],.18);
  art.grade(terrace,.069,'#bcaa91');
  for(const x of [94.53,94.94])for(const z of [-56.81,-56.41]){
    const y=art.floor(x,z)+.07;
    art.cylinder(x,z,.018,.092,y,rail,6);
    art.cylinder(x,z,.092,.016,y+.089,ivory,12);
    for(const s of [-1,1]){
      art.box(x+s*.137,z,.064,.077,.066,y,'#957356');
      art.box(x+s*.166,z,.016,.077,.064,y+.064,rail);
    }
  }
  for(const [x,z] of [[94.14,-56.82],[95.17,-56.15],[95.55,-53.78]] as Ring)poleLight(art,x,z,.42);
  const [lakeX,lakeZ]=project(78.4756,17.4228);
  const level=Math.max(art.floor(lakeX,lakeZ)+.12,art.floor(98,-53.58)-.02)+.126;
  const start=art.floor(...landing[5])+.087;
  art.beam([96.52,start-.035,-53.58],[97.94,level-.035,-53.58],.07,'#a9957e',.252);
  art.box(98,-53.58,.33,.94,.076,level-.076,'#9d9788');
  for(const s of [-1,1]){
    art.beam([96.56,start+.124,-53.58+s*.116],[97.88,level+.124,-53.58+s*.116],.013,rail);
    for(let j=0;j<=4;j++)art.cylinder(96.56+j*.33,-53.58+s*.116,.014,.139,start+(level-start)*j/4-.01,rail,6);
    for(const x of [97.88,98.12])art.cylinder(x,-53.58+s*.406,.026,.42,level-.32,rail,8);
  }
  yield* grove(art,lawn,[clubWalk,landing,[[94.78,-50.42],[93.79,-50.84],[92.84,-50.75]]],
    [rectangularPad(93.84,-58.06,2.09,1.97),terrace,rectangularPad(92.89,-55.87,.45,1.56,.13),
     rectangularPad(94.78,-50.42,.9,.62,-.12)],2618);
}

const lane:Ring=[[92.91,-38.15],[92.58,-39.56],[92.65,-41.58],[93.91,-41.82],
  [93.98,-44.64],[94.13,-45.31],[93.48,-45.93],[92.97,-46.04]];
const gardens:Ring=[[92.24,-37.79],[92.46,-42.96],[93.48,-47.53],[95.67,-47.7],
  [96.61,-46.59],[97.57,-45.11],[98.51,-44.4],[99.09,-43.03],[101.95,-40.56],[103.16,-40.04],
  [102.2,-39.41],[97.56,-38.43]];
export function* buildBundGardens(art:SiteArt){
  art.grade(gardens,.046,'#577f4d');
  const court=rectangularPad(93.61,-39.07,1.98,1.72,.15);
  const plaza=rectangularPad(96.18,-39.54,1.7,1.96,.15);
  for(const p of [court,plaza])art.grade(p,.068,'#c7bda8');
  const cross:Ring=[[93.8,-39.58],[94.96,-39.69],[95.64,-39.79]];
  const side:Ring=[lane[3],[94.95,-41.98],[95.18,-42.79]];
  const lobby:Ring=[[94.23,-40.46],[94.28,-39.63]];
  const wing:Ring=[[93.25,-42.1],[93.29,-41.71]];
  const back:Ring=[lane[5],[94.64,-45.3],[94.64,-45.99]];
  for(const p of [lane,cross,side,back,lobby,wing])walk(art,p);
  art.lakeWalk(lane,.087);
  // Continuous paving outside both openings, returning into the side lane.
  art.grade([[92.2,-37.72],[96.73,-38.41],[96.79,-38.035],[92.25,-37.35]],.078,'#c7bda8');
  for(const [x,z] of [[93.56,-37.84],[96.19,-38.26]] as Ring)
    art.grade(rectangularPad(x,z,.54,.58,.15),.083,'#c7bda8');
  const entry:Ring=[[92.25,-37.81],[92.46,-42.94],[93.02,-45.75]];
  fence(art,entry);
  fence(art,[[93.19,-46.35],...gardens.slice(2),[96.51,-38.3]]);
  fence(art,[[95.87,-38.19],[93.92,-37.93]]);
  fence(art,[[93.22,-37.86],entry[0]]);
  yield;
  for(const [x,z] of [[93.22,-37.86],[93.92,-37.93],[95.87,-38.19],[96.51,-38.3]] as Ring){
    const y=art.floor(x,z);
    art.box(x,z,.118,.118,.337,y,ivory,.15);
    art.box(x,z,.146,.146,.034,y+.337,'#908878',.15);
  }
  const keep=[court,plaza];
  // Low buildings follow the service lane. All four elevations get
  // window reveals. The two longer blocks have shaded access galleries.
  for(const [x,z,w,d,turn,h] of [
    [94.27,-40.89,1.88,.84,.11,.47],[93.2,-42.96,.76,1.68,.06,.72],
    [95.18,-43.52,1.61,1.51,.095,.84],[94.64,-46.59,1.56,1.27,.16,.52],
  ]){
    const p=rectangularPad(x,z,w,d,turn);
    const b=block(art,{p,h},h>.7?'#d8c6ac':'#d6d2bf','#aeac9d',[0,1]);
    yield* curtain(b,h>.7?2:1,{band:'punched',pitch:.28,colors:['#536d76','#45606b'],frame:ivory},.12,.06);
    const a=b.grade+.072;
    b.front.panel(.41,.59,a,a+.232,'#254652','glass',.033);
    b.front.ledge(.14,.86,a+.239,a+.265,.141,ivory);
    for(const t of [.17,.83]){
      const [u,,v]=b.front.point(t,0,.118);
      art.box(u,v,.031,.031,.264,a-.024,ivory,turn);
    }
    roof(art,b,'#ebe2d1',h>.8);
    if(h<.6){
      // Clay coping, sunshades and recessed roof vents on the low wings.
      for(const wall of b.faces)wall.ledge(.012,.988,b.top-.039,b.top-.006,.045,'#ae7855');
      for(let i=-1;i<=1;i++)art.box(x+i*.25*Math.cos(turn),z-i*.25*Math.sin(turn),
        .195,.236,.026,b.top+.01,'#86979a',turn);
    }else{
      for(const t of [.06,.94])b.front.ledge(t-.024,t+.024,a,b.top,.04,ivory);
      b.front.ledge(.04,.96,a+.299,a+.333,.073,'#b9ab94');
    }
    keep.push(p);
    yield;
  }
  for(const [x,z] of [[94.93,-38.98],[95.15,-40.15],[94.16,-43.17],[96.42,-41.62],[94.35,-45.65]] as Ring){
    const y=art.floor(x,z);
    art.cylinder(x,z,.107,.096,y+.045,'#b69d76',10,.126);
    art.rock(x,z,.151,.119,y+.161,'#507746',x,'canopy');
    for(const side of [-1,1])art.rock(x+.05*side,z,.034,.021,y+.27,'#da9666',z);
  }
  bundMonument(art,'papanna',93.61,-39.07,.15);
  bundMonument(art,'bapuji',96.18,-39.54,.15);
  for(const [x,z] of [[92.45,-38.17],[94.71,-38.5],[95.19,-38.49],[97.04,-38.88],[94.34,-44.72]] as Ring)
    poleLight(art,x,z,.52);
  yield* grove(art,gardens,[lane,cross,side,back,lobby,wing],keep,3915);
}

// The road sweeps around the point. The water walk follows the other
// edge of the garden, returning to the same forecourt at both ends.
const point:Ring=[[104.86,-40.89],[103.99,-41.33],[103.8,-42.23],[101.4,-45.08],[100.51,-46.9],
  [100.55,-47.81],[101.94,-47.58],[104.27,-48.95],[107.62,-49.58],[108.77,-50.17],
  [112.66,-53.35],[111.06,-50.4],[107.45,-44.54],[106.11,-42.01]];
const promenade:Ring=[[106.18,-42.92],[105.15,-42.79],[104.01,-43.55],[102.47,-45.13],[101.62,-46.63],
  [101.59,-47.04],[102.28,-47.12],[104.51,-48.45],[107.71,-49.07],[108.99,-49.7],[111.11,-51.57],[112.1,-52.55],[112.83,-53.32]];
const memorialX=107.66,memorialZ=-46.66,bearing=1.01;
function arc(radius:number):Ring{
  return Array.from({length:21},(_,i)=>{
    const t=bearing+Math.PI+(i-10)*.146;
    return [memorialX+Math.sin(t)*radius,memorialZ+Math.cos(t)*radius];
  });
}

export function* buildVenkatswamyGarden(art:SiteArt){
  const outer=arc(2.03),inner=arc(1.43);
  const loop:Ring=[...promenade.slice(0,9),[108.12,-48.86],...outer,[105.75,-43.46],promenade[0]];
  art.grade(point,.045,'#557f4e');
  art.grade([...outer,...inner.slice().reverse()],.061,'#7b985c');
  art.grade([...inner,[107.68,-45.07],[108.92,-47.12]],.069,'#c8baa3');
  walk(art,promenade,.32);
  walk(art,loop.slice(8));
  art.lakeWalk(loop,.087);
  // A single open forecourt joins both ends of the seat to the sidewalk.
  art.grade([[106.78,-45.53],[107.59,-44.69],[109.12,-47.20],[108.3,-47.93]],.071,'#c8baa3');
  walk(art,[outer[0],[108.79,-47.88],[108.52,-47.31]]);
  walk(art,[outer[20],[106.94,-44.77],[107.4,-45.19]]);
  const link:Ring=[promenade[5],[103.25,-46.52],[104.65,-46.39],outer[15]];
  walk(art,link);
  fence(art,point.slice(0,11));
  fence(art,[[112.12,-52.14],point[11],[108.98,-47.29]]);
  fence(art,[[107.49,-44.77],point[13],point[0]]);
  for(const [x,z] of [[107.49,-44.77],[108.98,-47.29],[112.12,-52.14],[112.66,-53.35]] as Ring){
    const y=art.floor(x,z);
    art.box(x,z,.118,.118,.324,y,ivory);
    art.box(x,z,.14,.14,.035,y+.316,'#968875');
  }
  for(let i=1;i<inner.length;i++){
    const [x,z]=inner[i-1],[u,v]=inner[i];
    const y=art.floor(x,z),h=art.floor(u,v);
    art.beam([x,y+.122,z],[u,h+.122,v],.115,'#94856b');
    art.beam([x,y+.19,z],[u,h+.19,v],.041,ivory,.041);
    if(i%2===0)art.rock(x,z,.088,.044,y+.21,i%4?'#b4564b':'#e5be69',i);
  }
  bundMonument(art,'kaka',memorialX,memorialZ,bearing);
  for(const i of [1,4,7,9]){
    const [x,z]=promenade[i];
    poleLight(art,x+.24,z-.16,.49);
  }
  yield;
  yield* grove(art,point,[loop,link,promenade],[oval(memorialX,memorialZ,2,2)],5242);
}
