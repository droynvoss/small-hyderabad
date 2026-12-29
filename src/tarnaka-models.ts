import survey from './tarnaka-survey.json';
import { buildFrontage } from './landmark-boundaries';
import { facadeMark, poleLight } from './hitec-facade';
import { block, curtain, roof } from './streetscape-model-kit';
import { oval, rectangularPad, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const boundary={masonry:'#b69780',cap:'#dfceae',iron:'#435d56',base:.105,rail:.104,pitch:.74};
const shades=['#4d7444','#46633c','#739450','#356655'];
const classrooms={band:'punched' as const,pitch:.405,colors:['#537479','#415461','#718584'],frame:'#9c806b'};

function grove(art:SiteArt,points:Ring){
  for(const [i,[x,z]] of points.entries())art.tree(x,z,.88+i%5*.109,shades[i%4],false);
}

export function* nutritionGrounds(art:SiteArt){
  // The west and east openings terminate at the two circular drives.
  const rims:Ring[]=[
    [[663.08,-260.31],[660.87,-261.32],[658.11,-257.21],[655.07,-254.02],[649.6,-248.56],[649.98,-247.86]],
    [[651.25,-245.56],[655.7,-241.77],[662.37,-239.49],[669.99,-236.91]],
    [[671.34,-236.91],[681.76,-236.36],[685.52,-240.28],[687.31,-245.67],[685.62,-249.68],[680.04,-252.39]],
    [[678.81,-253.02],[669.06,-257.75]],
    [[667.81,-258.24],[664.37,-259.88]],
  ];
  yield* buildFrontage(art,rims,boundary);
  for(const [i,{p,h}] of survey.annexes.entries()){
    const wing=block(art,{p:p as Ring,h},i<6?'#cfaa93':'#e4d4b7','#c7bdb3',[.38,-.92]);
    yield* curtain(wing,Math.round(h/.39),classrooms,.087,.096);
    roof(art,wing,'#d4bb9d',false);
    yield;
  }
  // Preserve the service lanes between the labs and the staff housing.
  for(const bed of [
    [[658.73,-246.61],[659.58,-249.74],[661.12,-249.24],[661.44,-245.43]],
    [[662.05,-259.23],[662.45,-257.89],[660.27,-256.41],[659.71,-256.92]],
    [[671.39,-243.07],[672.39,-243.78],[674.72,-242.82],[672.78,-241.64],[671.64,-240.11]],
    [[678.44,-248.33],[679.34,-250.27],[679.58,-246.04],[678.72,-245.37]],
    [[678.91,-241.63],[681.46,-245.47],[682.61,-243.01],[680.15,-239.27]],
    [[673.52,-255.15],[678.3,-252.84],[677.16,-252.12],[673.03,-254.23]],
  ] as Ring[])art.grade(bed,.028,'#7c9a5a');
  grove(art,[[659.1,-246.88],[660.2,-246.33],[660.9,-247.55],[659.72,-248.37],[660.91,-257.05],[661.67,-258.46],
    [656.74,-245.65],[655.68,-246.54],[656.86,-244.38],[658.21,-244.51],[662.23,-245.52],[665.89,-243.14],
    [667.06,-242.44],[668.31,-241.81],[666.43,-240.13],[668.53,-239.08],[672.08,-242.9],[673.39,-243.02],
    [672.38,-241.69],[671.8,-240.4],[678.78,-247.96],[678.88,-246.67],[679.95,-241.65],[681.09,-243.16],
    [681.79,-244.03],[682.51,-241.68],[681.56,-240.6],[680.16,-240.2],[678.5,-239.45],[677.95,-237.91],
    [676.64,-238.44],[674.39,-254.4],[675.62,-253.87],[676.91,-253.18],[682.41,-248.9],[684.37,-249.09]]);
  for(const [x,z] of [[666.32,-244.39],[670.45,-244.49],[672.91,-245.24],[678.04,-249.64],[671.22,-239.95]] as Ring)
    poleLight(art,x,z,.64);
  for(let i=0;i<6;i++){
    const x=665.11+i*.27,z=-243.72+i*.084;
    art.parkVehicle('car',x,z,-.30,.397,.072,['#dcd7cb','#375775','#914536'][i%3]);
  }
}

function* railwayCollege(art:SiteArt){
  // Shared diagonal edge with the west side of NIN. Leave the crossing
  // open to the street and the cut-in at the north gate.
  yield* buildFrontage(art,[
    [[654.4,-266.58],[653.34,-267.39],[645.91,-259.32],[654.09,-251.57],[655.23,-252.76]],
    [[656.46,-254.11],[657.79,-255.86],[660.48,-261.89],[658.58,-262.85]],
    [[657.32,-263.5],[655.74,-264.75]],
  ],boundary);
  const campus=(x:number,z:number,w:number,d:number,a:number)=>rectangularPad(x,z,w,d,a);
  art.grade([[647.27,-259.25],[653.95,-266.03],[659.92,-262.06],[654.33,-253.91]],.026,'#7d9659');
  art.grade([[649.53,-259.12],[654.07,-264.31],[658.84,-261.47],[654.39,-254.98]],.041,'#c4a276');
  art.path([[658.51,-264.83],[657.94,-263.13],[657.31,-262.88]],.42,.053,'#bda98c');
  art.path([[655.05,-265.72],[657.04,-264.19],[658.43,-263.16],[657.93,-262.19]],.345,.054,'#bda98c');
  art.path([[655.05,-265.72],[654.04,-265.67],[653.14,-264.83],[648.58,-259.88],[653.44,-255.28]],.245,.057,'#d2be9e');
  for(const [i,[x,z,w,d,a,h]] of [
    [651.58,-263.93,5.36,.817,.808,1.13],
    [650.52,-256.71,8.51,.897,-.754,.88],
    [655.92,-260.39,2.32,1.24,.866,.62],
  ].entries()){
    const wing=block(art,{p:campus(x,z,w,d,a),h},i===1?'#e1d2b6':'#e3c29a','#c3bab0',i===1?[.68,-.73]:[.73,.68]);
    yield* curtain(wing,i===0?3:i===1?2:1,classrooms,.084,.136);
    roof(art,wing,'#eee0bd',false);
    if(i===0){
      const wall=wing.front;
      wall.panel(.295,.705,wing.top-.19,wing.top-.018,'#293d56','solid',.052);
      facadeMark(wall,'RAILWAY DEGREE COLLEGE',.5,wing.top-.10,1.99,.12,.061,'#fff4d7',false,null);
      wall.ledge(.405,.595,wing.grade+.298,wing.grade+.33,.195,'#c49e75');
      wall.panel(.446,.554,wing.grade,wing.grade+.294,'#434544','glass',.04);
    }
    yield;
  }
  const angle=-.755,c=Math.cos(angle),s=Math.sin(angle);
  const court=(u:number,v:number):MapPoint=>[651.01+u*c+v*s,-260.36-u*s+v*c];
  const paint=(u:number,v:number,w:number,d:number,offset=.068,color='#e6e0c6')=>
    art.grade(campus(...court(u,v),w,d,angle),offset,color);
  paint(0,0,2.89,1.61,.053,'#678297');
  paint(0,0,.015,1.5);
  art.grade(oval(...court(0,0),.182,.182,16),.07,'#d7d3bd');
  art.grade(oval(...court(0,0),.165,.165,16),.078,'#678297');
  for(const side of [-1,1]){
    paint(0,side*.749,2.81,.017);
    paint(side*1.4,0,.018,1.5);
    paint(side*1.104,0,.56,.49,.065,'#b67961');
    const [x,z]=court(side*1.437,0),y=art.floor(x,z);
    art.box(x,z,.037,.043,.37,y+.053,'#5e6466',angle);
    art.box(...court(side*1.39,0),.02,.195,.127,y+.336,'#e5ddc9',angle);
  }
  grove(art,[[647.13,-259.48],[648.05,-260.39],[648.97,-261.44],[650.66,-257.7],[653.22,-255.56],
    [654.24,-254.55],[655.16,-255.71],[656.52,-256.82],[657.54,-258.82],[658.34,-260.09],[659.46,-261.87]]);
  for(const [x,z] of [[654.11,-265.21],[657.27,-262.95],[652.67,-256.32]] as Ring)poleLight(art,x,z,.61);
}

type Shop=typeof survey.shops[keyof typeof survey.shops];
function* shopfront(art:SiteArt,shop:Shop){
  const {p,dir,n,paint,caption}=shop;
  const cinema=caption==='ARADHANA',bank=caption.endsWith('BANK');
  for(const [i,outline] of p.entries()){
    const h=cinema?1.27:n*.36+.08;
    const outer=block(art,{p:outline as Ring,h},cinema?'#dcc4a7':'#e1d9cb','#d2cbc0',dir as MapPoint);
    const {front,grade,top}=outer;
    if(!cinema)yield* curtain(outer,n-1,{band:bank?'ribbon':'punched',pitch:.38,colors:['#3b5969','#487583'],frame:'#958a77'},.44,.094);
    roof(art,outer,'#eee3d2',!cinema);
    for(const face of outer.faces)if(face.length>.38){
      face.panel(.031,.969,grade+.035,grade+.295,'#244653','glass',.018);
      const bays=Math.ceil(face.length/.31);
      for(let j=1;j<bays;j++)face.panel((j-.04)/bays,(j+.04)/bays,grade+.021,grade+.306,'#c1bfb2','metal',.032);
    }
    if(cinema){
      front.panel(.04,.96,grade+.48,top-.096,'#683439','solid',.039);
      for(let j=0;j<9;j++)front.ledge(.066+j*.106,.079+j*.106,grade+.48,top-.083,.055,'#d2ab74');
    }
    front.ledge(.017,.983,grade+.286,grade+.316,.081,'#aca598');
    front.panel(.018,.982,grade+.316,grade+.472,paint,'solid',.047);
    if(!i)facadeMark(front,caption,.5,grade+.395,Math.min(front.length*.89,1.66),.132,.062,caption==='RATNADEEP'?'#232d39':'#fff8ec',true);
    front.panel(.395,.605,grade+.008,grade+.272,'#18323f','glass',.038);
    front.panel(.495,.505,grade+.008,grade+.272,'#999e9a','metal',.045);
    yield;
  }
}

export const tarnakaBuilders={
  'tarnaka:college':railwayCollege,
  ...Object.fromEntries(Object.entries(survey.shops).map(([id,shop])=>['tarnaka:'+id,(art:SiteArt)=>shopfront(art,shop)])),
};
