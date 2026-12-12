import { archedWing, yard } from './heritage-district-kit';
import { addDistrictTree } from './district-tree-art';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import survey from './nampally-garden-venues.json';

const plaster='#d6bdb6', cornice='#e6cab4', paving='#bcb096';
const hallRing=survey.trophyHall.outline as Ring;

function* balBhavan(art:SiteArt) {
  const f=frame(hallRing),y=art.floor(f.x,f.z),h=1.03;
  archedWing(art,hallRing,y,h,plaster,cornice,1,'#ad9d91');
  const face=edgeFacing(walls(art,hallRing),0,-1);
  const [x,,z]=face.point(.54,y,.05);
  const entry=yard(art,x,z,Math.atan2(-face.nx,face.nz));
  const core=entry.rectangle(0,.083,1.13,.267);
  art.prism(core,y-.095,1.30,plaster,plaster,[],'lime-plaster');
  const main=edgeFacing(walls(art,core),face.nx,face.nz);
  const [a,,b]=main.point(.5,y,.025);
  const angle=Math.atan2(main.nx,main.nz);
  art.arch(a,b,y+.146,.79,.91,angle,'#b79782');
  art.arch(a+main.nx*.009,b+main.nz*.009,y+.163,.719,.877,angle,'#d7bbaf');
  main.ledge(.30,.70,y+.124,y+.68,.063,'#b58b53');
  main.panel(.344,.656,y+.163,y+.632,'#796e58','solid',.074);
  for(const side of [-1,1]){
    const t=.5+side*.077;
    main.panel(t-.062,t+.062,y+.220,y+.381,'#8c8068','solid',.081);
    main.panel(t-.062,t+.062,y+.436,y+.597,'#92866f','solid',.081);
  }
  main.ledge(.47,.54,y+.753,y+.832,.091,'#aa884e');
  main.ledge(.39,.61,y+.746,y+.779,.081,'#ac8549');
  for(const wall of walls(art,hallRing)){
    if(wall.length<.5)continue;
    const n=Math.ceil(wall.length/.27);
    wall.ledge(0,1,y+h+.002,y+h+.059,.080,cornice);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      wall.ledge(t-.065/n,t+.065/n,y+h-.138,y+h-.023,.067,cornice);
    }
  }
  entry.box(0,.14,1.22,.348,.058,y+1.206,cornice);
  entry.box(0,.216,.96,.069,.107,y+1.258,'#d0b8ae');
  const name=edgeFacing(walls(art,entry.rectangle(0,.216,.96,.069)),face.nx,face.nz);
  word(name,'BAL BHAVAN',.5,y+1.314,.016,'#843e40',false,.022);
  art.grade(entry.rectangle(0,.48,1.62,.66),.134,paving);
  art.uplight(...entry.at(-.50,.58),2.6,5.5);
  art.uplight(...entry.at(.50,.58),2.6,5.5);
  yield;
}

function* lalithaKalaThoranam(art:SiteArt) {
  const s=yard(art,46.58,106.02,.050);
  const y=s.grade(0,0), width=5.18;
  art.grade(s.rectangle(0,-.82,width+1.04,4.22),.088,'#b9a583');
  art.grade(s.rectangle(0,-.841,width-.58,3.36),.107,'#8b8c5c');
  s.box(0,1.31,width,1.25,.161,y+.045,'#ac9b83','architectural');
  s.box(0,1.84,width+.06,.16,.57,y+.204,'#ad7862','lime-plaster');
  const facade=edgeFacing(walls(art,s.rectangle(0,1.84,width+.06,.16)),0,-1);
  for(const t of [.12,.30,.5,.70,.88]){
    const [x,,z]=facade.point(t,y,.021);
    art.arch(x,z,y+.260,.42,.404,Math.atan2(facade.nx,facade.nz),'#d7beab');
  }
  s.box(0,1.66,width+.10,.48,.088,y+.769,'#e2d6bf','architectural');
  for(const u of [-2.11,2.11]){
    s.box(u,1.20,.44,1.53,.52,y+.186,'#c6ae95','lime-plaster');
    s.box(u,1.20,.54,1.64,.082,y+.695,'#988a76','architectural');
  }
  for(let i=0;i<5;i++)s.box(0,1.76,1.07-.159*i,.56-.065*i,.061,y+.859+i*.060,'#dfd4c0');
  s.box(0,1.76,.16,.20,.094,y+1.150,'#cebb98');
  for(let row=0;row<9;row++){
    const v=-2.25+row*.241;
    for(const u of [-1.17,1.17]){
      const q=s.grade(u,v)+.117;
      s.box(u,v,1.91,.074,.044,q,'#bab3a0');
      s.box(u,v-.038,1.91,.023,.078,q+.021,'#cec5b1');
    }
    if(row%4===0)yield;
  }
  for(const u of [-2.49,2.49]){
    art.path([s.at(u,-2.71),s.at(u,.56)],.224,.128,paving);
    poleLight(art,...s.at(u,-1.8),.56);
    art.uplight(...s.at(u,.61),3.3,6.4);
  }
  art.path([s.at(0,-2.83),s.at(0,.59)],.29,.131,'#c7bca1');
  art.path([[46.51,103.41],s.at(0,-2.83)],.39,.131,paving);
}

export function* publicGardenVenues(art:SiteArt) {
  yield* balBhavan(art);
  yield* lalithaKalaThoranam(art);
  // Short spurs meet the existing path around the central lawn and the museum court.
  for(const path of [
    [[46.20,75.00],[46.10,75.77],[44.09,76.0],[44.0,76.4]],
    [[46.10,75.77],[47.41,76.62],[47.80,77.69]],
    [[47.82,85.2],[47.12,86.73],[46.36,88.16],[45.67,90.1],[45.2,92.6],[45.15,95.47]],
    [[46.17,96.94],[46.05,98.83],[47.44,100.4],[48.71,102.12]],
    [[55.24,91.51],[54.62,92.37],[53.72,94.31],[52.97,96.89]],
  ] as Ring[]){
    art.path(path,.32,.102,'#a79e86');
    art.path(path,.265,.112,paving);
  }
  for(const [i,[x,z]] of [[48.67,80.60],[47.79,82.30],[47.44,85.12],[46.62,88.95],
    [46.36,90.71],[47.27,96.13],[49.83,97.53],[52.64,96.02],[54.72,91.87],
    [55.81,88.25],[56.05,85.81],[55.82,84.90],[51.32,81.18],[50.66,82.23]].entries()){
    // Riparian planting follows the observed fringe and leaves the existing pond trail open.
    const y=art.floor(x,z);
    for(let k=0;k<7;k++){
      const theta=(i*2+k)*2.4;
      const u=x+.13*Math.cos(theta),v=z+.12*Math.sin(theta);
      art.beam([u,y+.065,v],[u+.072*Math.cos(theta),y+.28+(k%3)*.043,v+.049],.014,k%2?'#78865a':'#607446');
    }
    if(i%4===1)addDistrictTree(art,x-.32,z+.02,.58,1,40+i,'oldCity');
  }
  for(const [x,z] of [[45.89,76.3],[46.19,94.6],[46.71,99.7],[53.43,95.21]])poleLight(art,x,z,.52);
  for(const z of [103.19,103.65])for(const x of [44.68,48.4]){
    const y=art.floor(x,z)+.076;
    art.box(x,z,.21,.20,.064,y,'#a08f6d');
    art.rock(x,z,.13,.19,y+.055,'#60744a',z);
  }
}

