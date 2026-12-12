import { buildFrontage } from './landmark-boundaries';
import { doorOn, yard } from './heritage-district-kit';
import { equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import { addDistrictTree } from './district-tree-art';
import { parkedCar } from './saidabad-art';
import type { MapPoint } from './transit-data';
import type { MetroNearbyKey } from './metro-nearby-places';
import survey from './station-context-details.json';

type Form = 'commercial'|'residential'|'shop'|'railAnnex'|'hotel';
type Block = {p:Ring;h:number;kind:Form;front:MapPoint;offset:number};
type Segment = {p:Ring;width:number};
type Landscape = {walks:Segment[];edgings:Ring[];planting:[number,number,number][];bays?:[number,number,number][]};
const buildings=survey as unknown as Record<string,Block[]>;

const finishes:Record<Form,{walls:string[];cap:string;roof:string;glass:string;floor:number;bay:number}>={
  commercial:{walls:['#d2cbc0','#c3c4b9','#b1b8b2'],cap:'#d9d4c6',roof:'#b9b7a5',glass:'#4e6874',floor:.35,bay:.54},
  residential:{walls:['#d1c1a3','#c5c0a7','#c8b6aa'],cap:'#e0d2b5',roof:'#b1aa96',glass:'#647479',floor:.32,bay:.45},
  shop:{walls:['#bcb4a1','#c9b79e','#afa796'],cap:'#d7c5a9',roof:'#aaa28c',glass:'#566969',floor:.30,bay:.43},
  hotel:{walls:['#cdbb9d','#cdc1aa','#c5b191'],cap:'#e1d3b7',roof:'#b19a83',glass:'#637484',floor:.39,bay:.44},
  railAnnex:{walls:['#d2c2a3','#c5bca7','#c9c0a8'],cap:'#e2d5ba',roof:'#a9a695',glass:'#67736e',floor:.37,bay:.47},
};
const trim='#b3a38a';
const fascia=['#526869','#875d51','#82775e','#617580'];

function faceTowards(faces:Wall[],from:MapPoint,to:MapPoint) {
  const dx=to[0]-from[0],dz=to[1]-from[1];
  const score=(f:Wall)=>(f.nx*dx+f.nz*dz)*Math.min(f.length,.9);
  return faces.reduce((a,b)=>score(a)>score(b)?a:b);
}
function facade(art:SiteArt,b:Block,index:number) {
  const f=frame(b.p),y=art.floor(f.x,f.z),cfg=finishes[b.kind];
  const color=cfg.walls[index%cfg.walls.length];
  art.prism(b.p,y-.22,b.h+.22,color,cfg.roof,[],'architectural');
  roofEdge(art,b.p,y+b.h+.025,cfg.cap,.067);
  const faces=walls(art,b.p);
  const front=faceTowards(faces,[f.x,f.z],b.front);
  const rows=Math.max(1,Math.floor(b.h/cfg.floor));
  const story=b.h/rows;
  for(const [side,face] of faces.entries()){
    const bays=Math.max(1,Math.round(face.length/cfg.bay));
    const isFront=face===front;
    for(let row=0;row<rows;row++){
      const floor=y+row*story;
      if(b.kind!=='shop'||row>0)face.ledge(.02,.98,floor+story*.88,floor+story*.99,.039,cfg.cap);
      for(let i=0;i<bays;i++){
        const a=(i+.17)/bays,c=(i+.84)/bays,t=(a+c)/2;
        const lit=(index+row*3+i*2+side)%11<=2;
        const commercial=b.kind==='commercial';
        if(row===0&&isFront&&(b.kind==='shop'||commercial||i===Math.floor(bays/2))) {
          face.panel(a,c,floor+.015,floor+story*.73,'#65716e','glass',.025);
          face.ledge(a-.045/bays,c+.045/bays,floor+story*.77,floor+story*.91,.089,fascia[(index+i)%4]);
          face.panel(t-.037/bays,t+.037/bays,floor+.02,floor+story*.71,cfg.cap,'solid',.036);
          if(lit)face.panel(a+.06/bays,c-.06/bays,floor+.061,floor+story*.66,'#cfaa80','lamp',.038);
        }else {
          const shade=lit?'#cca874':cfg.glass;
          if(b.kind==='railAnnex'&&story>.32&&isFront&&row===0&&face.length>.48){
            doorOn(art,face,t,floor+story*.18,Math.min(.28,face.length/bays*.69),story*.63,cfg.cap,shade,'round',lit);
          }else{
            face.panel(a,c,floor+story*.27,floor+story*.82,cfg.cap,'solid',.02);
            face.panel(a+.043/bays,c-.043/bays,floor+story*.32,floor+story*.78,shade,lit?'lamp':'glass',.027);
            face.panel(t-.016/bays,t+.016/bays,floor+story*.3,floor+story*.79,cfg.cap,'solid',.036);
          }
          if(b.kind==='residential'&&isFront&&row>0&&bays>=2&&i%2===0){
            face.ledge(a,c,floor+story*.23,floor+story*.30,.095,cfg.cap);
            face.ledge(a,c,floor+story*.32,floor+story*.43,.10,'#6d786e');
          }
        }
      }
    }
    if(b.kind==='commercial')for(let i=0;i<=bays;i++){
      const center=i/bays;
      face.ledge(Math.max(0,center-.036/bays),Math.min(1,center+.036/bays),y+.045,y+b.h+.028,.046,cfg.cap);
    }
  }
  if(b.kind==='hotel'){
    front.ledge(.025,.975,y+.19,y+.27,.09,'#796f63');
    front.panel(.02,.98,y+.10,y+.25,'#4c4e43','solid',.102);
    word(front,'TOURIST PLAZA',.48,y+.182,.021,'#f1dbb4',false,.112,'lamp');
    for(const face of faces.filter(face=>face.length>1.1)){
      face.panel(.04,.19,y+.3,y+b.h-.095,'#638793','glass',.055);
      for(let level=1;level<rows;level++)
        face.ledge(.04,.19,y+level*story,y+level*story+.014,.06,'#9ea7a2');
    }
  }
  if(f.w>.85&&f.d>.61){
    const top=y+b.h;
    art.box(...f.at(0,0),Math.min(.45,f.w*.30),Math.min(.42,f.d*.27),.17,top,cfg.cap,f.angle);
    if(b.kind==='commercial') equipment(art,f,f.w*.16,-f.d*.19,Math.min(.73,f.w*.23),Math.min(.61,f.d*.38),top,.17);
    else for(const u of [-.15,.15]){
      const p=f.at(u,0);
      art.cylinder(...p,.061,.07,top+.17,'#68716d',8);
    }
  }
  if(front.length>.38&&b.offset>.50&&b.kind!=='residential'){
    const width=Math.min(front.length*.83,2.76);
    const [x,,z]=front.point(.52,y,.092);
    const s=yard(art,x,z,Math.atan2(-front.nx,front.nz));
    art.grade(s.rectangle(0,.08,width,.28),.090,'#b8ae96');
    for(const u of [-width*.41,width*.41]){
      if(b.kind==='commercial')s.box(u,.13,.055,.055,.31,y,'#b6ae95');
      s.box(u,.025,.044,.039,.024,y+.28,'#e0ba85','lamp');
    }
    if(index%4===0)art.glow(x,z,y+.24,1.75,2.3);
  }
}

const begumpet:Landscape={
  walks:[
    {p:[[-79.89,-352.41],[-77.2,-351.6],[-76.39,-352.64]],width:.23},
    {p:[[-75.98,-365.72],[-75.84,-364.56],[-74.89,-364.31],[-72.91,-363.73]],width:.23},
    {p:[[-78.82,-370.87],[-77.30,-370.61],[-75.42,-369.84]],width:.19},
    {p:[[-78.06,-348.64],[-76.06,-347.87],[-74.33,-347.23]],width:.21},
  ],
  edgings:[
    [[-86.49,-351.38],[-84.15,-350.74],[-82.10,-350.17]],
    [[-80.72,-354.39],[-78.88,-353.92],[-77.36,-353.55]],
    [[-75.0,-367.3],[-74.34,-367.13],[-73.65,-366.94]],
  ],
  planting:[[-86.55,-351.53,.88],[-84.93,-351.11,.89],[-81.29,-349.96,.92],[-79.27,-350.64,.79],
    [-77.40,-352.98,.78],[-79.25,-353.82,.87],[-79.23,-355.37,.60],[-78.27,-356.16,.74],[-77.98,-370.52,.85],
    [-73.72,-368.06,.85],[-71.29,-367.05,.82],[-74.2,-364.54,.81],[-74.36,-363.6,.95],[-73.22,-364.14,.88],
    [-76.70,-377.09,.78],[-75.41,-376.76,.81],[-74.40,-377.68,.76]],
  bays:[[-83.0,-349.46,.33],[-82.50,-349.31,.33],[-76.19,-351.40,.36],[-73.73,-365.92,.25]],
};
const kacheguda:Landscape={
  walks:[
    {p:[[353.68,173.05],[355.89,172.33],[357.02,171.91],[358.53,170.94]],width:.22},
    {p:[[359.58,169.62],[360.31,169.51],[361.22,169.26],[362.69,167.94]],width:.23},
    {p:[[361.88,167.17],[361.47,166.11],[361.36,164.75],[361.85,164.23]],width:.20},
    {p:[[363.79,166.97],[365.24,165.74],[366.55,164.29],[367.16,163.82]],width:.19},
  ],
  edgings:[
    [[356.64,170.08],[357.99,168.68]], [[361.48,166.42],[362.19,167.10],[363.08,166.31]],
    [[360.46,162.69],[361.76,161.88],[363.14,161.03]], [[351.48,171.87],[353.29,172.01]],
  ],
  planting:[[358.37,167.98,.80],[359.33,167.24,.83],[360.26,166.39,.93],[361.69,166.40,.74],
    [360.92,162.39,.92],[362.18,161.34,1.02],[363.36,160.7,.96],[366.11,163.35,1.01],[367.18,162.69,.94],
    [355.38,165.54,.91],[356.06,164.77,.94],[353.51,164.77,.83],[355.39,170.81,.73],[350.98,172.24,.81]],
  bays:[[357.82,170.47,-.49],[358.13,169.4,-.56],[361.35,166.98,-.65],[364.22,166.20,-.69]],
};

function* surroundings(art:SiteArt,spec:Landscape){
  for(const {p,width} of spec.walks){
    art.path(p,width+.054,.096,'#9a907f');
    art.path(p,width,.103,'#b6ad98');
    for(const v of [p[0],p.at(-1)!]){
      const [x,z]=v;
      const f=oval(x,z,.081,.072,9);
      art.grade(f,.105,'#b9af96',[],'floodlit');
    }
    const [a,b]=p;
    poleLight(art,a[0]+(b[1]-a[1])*.11,a[1]-(b[0]-a[0])*.11,.49);
    yield;
  }
  yield* buildFrontage(art,spec.edgings,{masonry:'#a59985',cap:trim,iron:'#596658',base:.11,rail:.15,pitch:.76,picketSpacing:.104});
  for(const [i,[x,z,h]] of spec.planting.entries()){
    art.grade(oval(x,z,.18,.17,12),.095,'#78805f');
    addDistrictTree(art,x,z,h,i%7===0?2:0,73+i,'oldCity');
  }
  for(const [i,[x,z,turn]] of (spec.bays??[]).entries()){
    const s=yard(art,x,z,turn);
    art.grade(s.rectangle(0,0,.51,.25),.078,'#909087');
    art.path([s.at(-.25,.13),s.at(-.25,-.13),s.at(.25,-.13),s.at(.25,.13)],.013,.104,'#d6cdb6');
    if(i!==1)parkedCar(art,x,z,turn,['#d5d3c6','#7e8f94','#945f52','#676b70'][i]);
  }
}

export const stationContextBuilders=Object.fromEntries(Object.entries(buildings).map(([id,blocks])=>[
  `metro-nearby:${id}`,function*(art:SiteArt){
    for(const [index,b] of blocks.entries()){
      facade(art,b,index);
      yield;
    }
    if(id!=='hotel-tourist-plaza-kacheguda')yield* surroundings(art,id==='kacheguda-station-road'?kacheguda:begumpet);
  },
])) as Record<MetroNearbyKey,(art:SiteArt)=>Generator>;

