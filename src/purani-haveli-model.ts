import { archedWing, flutedColumn, gable, openArch, yard, type Yard } from './heritage-district-kit';
import { buildFrontage } from './landmark-boundaries';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import type { MapPoint } from './transit-data';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import survey from './purani-haveli-survey.json';

const lime='#e4decc', ivory='#ece4ce', sand='#bca98a', shade='#a69b87';
const iron='#575747', timber='#6f5640', roof='#b0a897';

type PalacePart={p:Ring;h:number};
const galleries=survey.galleries as unknown as {outline:Ring;height:number}[];

const westCourts:Ring[]=[
  [[180.42,444.82],[182.63,445.02],[182.48,447.03],[180.23,446.84]],
  [[180.03,448.52],[182.19,448.73],[182.02,450.72],[179.84,450.52]],
];
const eastCourts:Ring[]=[
  [[192.88,442.10],[195.17,442.31],[195.06,444.05],[192.72,443.89]],
  [[192.55,445.51],[194.92,445.72],[194.73,447.80],[192.39,447.58]],
  [[192.23,449.08],[194.56,449.30],[194.37,451.52],[192.03,451.30]],
];

function parapet(s:Yard,z:number,w:number,y:number) {
  s.box(0,z,w,.042,.034,y,lime);
  s.box(0,z,w,.062,.027,y+.107,ivory);
  const n=Math.ceil(w/.105);
  for(let i=0;i<=n;i++){
    const u=w*(i/n-.5);
    s.box(u,z,i%6===0?.054:.023,.041,.113,y+.02,ivory);
  }
}

function* quadrangles(art:SiteArt,part:PalacePart,holes:Ring[],court:MapPoint) {
  const f=frame(part.p), y=art.floor(f.x,f.z),h=part.h;
  art.prism(part.p,y-.22,h+.22,lime,roof,holes,'lime-plaster');
  roofEdge(art,part.p,y+h+.030,ivory,.069);
  const front=edgeFacing(walls(art,part.p),court[0]-f.x,court[1]-f.z);
  for(const face of walls(art,part.p)){
    if(face.length<.6)continue;
    face.ledge(.01,.99,y+.104,y+.167,.039,shade);
    face.ledge(0,1,y+.57,y+.626,.068,ivory);
    face.ledge(0,1,y+h-.122,y+h-.061,.091,ivory);
    const count=Math.ceil(face.length/.67);
    for(let i=0;i<count;i++){
      const t=(i+.5)/count;
      const [x,,z]=face.point(t,y,.018), turn=Math.atan2(face.nx,face.nz);
      const w=Math.min(face.length/count*.64,.43);
      art.arch(x,z,y+.16,w,.37,turn,ivory,false);
      art.arch(x+face.nx*.018,z+face.nz*.018,y+.181,w*.79,.31,turn,timber,false);
      art.arch(x,z,y+.7,w*.87,.36,turn,ivory,false);
      art.arch(x+face.nx*.021,z+face.nz*.021,y+.72,w*.68,.305,turn,'#586964',false,'glass');
      if(face.nx*front.nx+face.nz*front.nz>.97){
        const [a,,b]=face.point((i+.10)/count,y,.095);
        flutedColumn(art,a,b,y+.146,.438,.031,ivory);
        if(i%5===1)art.uplight(x+face.nx*.36,z+face.nz*.36,2.5,5.2);
      }
    }
    yield;
  }
  for(const ring of holes){
    const s=frame(ring);
    art.grade(ring,.098,'#b4aa8f');
    art.grade(oval(s.x,s.z,.54,.50,18),.115,'#71805a');
    art.tree(s.x,s.z,.54,'#5f744d');
    roofEdge(art,ring,y+h+.037,'#ccc2aa',.056);
    for(const face of walls(art,ring,true)){
      face.ledge(0,1,y+.54,y+.593,.043,ivory);
      for(const t of [.24,.5,.76]){
        face.panel(t-.086,t+.086,y+.747,y+1.005,'#5d675e','glass');
      }
    }
    yield;
  }
}

function* entrance(art:SiteArt,s:Yard,width:number,primary:boolean) {
  const grade=Math.max(...s.rectangle(0,0,width,.66).map(point=>art.floor(...point)));
  const y=Math.max(s.grade(0,0),grade)+.058, h=primary?1.18:.89;
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const v=side*(.23+i*.16);
      const bottom=Math.min(s.grade(0,v),s.grade(-width*.25,v),s.grade(width*.25,v))-.062;
      const surface=Math.max(s.grade(0,v)+.039,y+.016-i*.024);
      s.box(0,v,width*.60,.166,surface-bottom,bottom,'#bdaf97');
    }
  }
  openArch(art,s,width,width*.53,y,h*.76,h,.60,lime,ivory);
  for(const side of [-1,1]){
    for(const u of [.32,.45]){
      flutedColumn(art,...s.at(side*width*u,.34),y+.074,h*.86,.044,lime,ivory);
    }
    s.box(side*width*.38,.06,width*.195,.65,.172,y+h-.08,lime,'lime-plaster');
    s.box(side*width*.39,.14,.28,.43,.055,y+h+.115,ivory);
  }
  const face=edgeFacing(walls(art,s.rectangle(0,0,width,.60)),0,1);
  face.ledge(0,1,y+h-.037,y+h+.009,.109,ivory);
  if(primary){
    parapet(s, .31,width*.97,y+h+.067);
    word(face,'PURANI HAVELI',.50,y+h*.914,.014,'#71624d',false,.045);
  }
  for(const u of [-width*.44,width*.44])art.uplight(...s.at(u,.58),2.6,6);
  yield;
}

export function* buildPuraniHaveli(art:SiteArt,parts:PalacePart[],grounds:Ring) {
  const [east,west,main]=parts;
  const [cx,cz]=[187.76,446.9];
  art.grade(grounds,.070,'#bca887');
  yield* quadrangles(art,east,eastCourts,[cx,cz]);
  yield* quadrangles(art,west,westCourts,[cx,cz]);
  for(const {outline,height} of galleries){
    archedWing(art,outline,art.floor(...outline[0]),height,'#dbd3be',ivory,1,'#aaa79a');
    yield;
  }

  const f=frame(main.p), y=art.floor(f.x,f.z);
  archedWing(art,main.p,y,main.h,lime,ivory,2,roof);
  const visor=yard(art,187.73,446.68,.092);
  for(let i=0;i<5;i++){
    const u=(i-2)*.71;
    const porch=yard(art,...visor.at(u,0),visor.turn);
    openArch(art,porch,.72,.47,y+.10,.36,.48,.26,lime,ivory);
    flutedColumn(art,...porch.at(-.352,-.16),y+.089,.482,.041,ivory);
  }
  visor.box(0,.09,3.60,.65,.060,y+.585,ivory);
  parapet(visor,-.245,3.58,y+.649);
  visor.box(0,-.06,1.14,.46,.108,y+.717,lime,'lime-plaster');
  gable(art,visor,0,-.062,1.31,.61,y+.825,.133,'#967c65','#8f715d',.062);
  for(const u of [-1.42,0,1.42])art.uplight(...visor.at(u,-.60),3.3,7);
  yield;

  // Preserve the long dirt court and link both end gates to the palace wing entrances.
  const paths:Ring[]=[
    [[190.44,426.25],[189.96,427.55],[189.52,430.72],[189.19,433.55],[189.09,438.11],[188.53,441.55],[187.51,443.53],[187.50,444.82],[187.79,445.68],[187.69,446.43]],
    [[186.14,429.1],[186.07,433.04],[185.60,438.98],[185.0,443.04],[184.42,447.40],[184.1,451.06],[186.86,452.74],[187.73,453.09]],
    [[192.03,429.33],[191.24,435.47],[190.97,440.72],[190.35,444.59],[190.19,448.96],[189.92,451.90],[187.73,453.09]],
    [[184.33,448.77],[185.4,448.88]],
    [[190.24,445.55],[191.9,445.71]],
  ];
  for(const path of paths)art.path(path,.32,.100,'#c1b294');
  // Low stone platform visible north of Masarrat Mahal.
  const platform=yard(art,188.37,444.42,.096);
  const py=platform.grade(0,0);
  platform.box(0,0,1.23,.67,.105,py+.04,'#a89f8a','architectural');
  platform.box(0,0,1.09,.55,.032,py+.145,'#c0b59e','architectural');
  for(const [x,z] of [[186.21,434.94],[185.78,439.83],[184.51,443.62],[183.88,449.35],
    [191.02,438.70],[190.43,443.65],[190.60,449.78],[189.22,452.2]] as MapPoint[])poleLight(art,x,z,.51);
  yield;

  for(const [x,z,h] of [[186.81,428.44,1.26],[191.32,429.60,1.36],[186.15,432.57,1.44],
    [190.40,434.58,1.54],[186.17,437.63,1.58],[190.53,438.90,1.29],[184.97,441.82,1.41],
    [189.88,444.96,1.43],[184.82,446.63,1.47],[184.0,451.94,1.38],[190.71,451.85,1.37]]){
    art.grade(oval(x,z,.52,.46,12),.084,'#7c8860');
    art.tree(x,z,h,'#516d44');
  }
  yield* entrance(art,yard(art,190.16,426.94,.085),2.28,true);
  yield* entrance(art,yard(art,188.12,453.36,.093),2.12,false);
  const stone={masonry:'#b6ac94',cap:'#d7cbb0',iron,base:.46,rail:0,pitch:1.16};
  // The galleries flank the inner court. Follow the street setbacks around both outer wings.
  const southGate=8; // Last pier on the west run, at the south arch.
  yield* buildFrontage(art,[grounds.slice(0,southGate+1),grounds.slice(southGate+1)],stone);
  art.path([[188.12,453.36],[187.96,454.89],[187.99,456.11]],.36,.097,sand);
}
