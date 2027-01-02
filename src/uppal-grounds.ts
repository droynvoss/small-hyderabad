import { grove, parking, promenade } from './campus-landscape';
import { yard } from './heritage-district-kit';
import { poleLight, roofEdge, walls, word } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { oval, type Ring, type SiteArt } from './site-model-kit';

function shelter(art:SiteArt,x:number,z:number,turn:number,w:number,d:number,h:number){
  const q=yard(art,x,z,turn),base=q.grade(0,0);
  q.box(0,0,w,d,h+.06,base-.06,'#d6d0b9');
  q.box(0,0,w+.09,d+.09,.058,base+h,'#687c79');
  for(const side of [-1,1])
    q.box(0,side*d/2,w*.88,.025,h*.44,base+h*.4,'#385761','glass');
}

function crescent(art:SiteArt,p:Ring,h:number,main:boolean){
  const levels=main?4:3,grades=p.map(([x,z])=>art.floor(x,z));
  const bottom=Math.min(...grades)-.07,top=Math.max(...grades)+h;
  art.prism(p,bottom,top-bottom,'#dbd9c7','#c0c2b5');
  roofEdge(art,p,top,'#e7e5d7',.055);
  const faces=walls(art,p);
  for(const face of faces){
    const bays=Math.max(1,Math.round(face.length/.39));
    for(let i=0;i<levels;i++){
      const y=top-(i+1)*h/levels;
      face.panel(.012,.988,y+.062,y+.266,'#395765','glass');
      for(let j=0;j<bays;j++){
        if((i+j)%4===1)face.panel((j+.08)/bays,(j+.92)/bays,y+.073,y+.25,'#627f83','window-light',.018);
        face.panel(j/bays,(j+.07)/bays,y+.045,y+.27,'#ccd4c5','metal',.022);
      }
      face.ledge(0,1,y+.26,y+.297,.058,'#ece6d6');
    }
  }
  const lobby=faces[main?4:0];
  lobby.ledge(.13,.87,top-h+.315,top-h+.37,.28,'#465f63');
  if(main){
    lobby.panel(.17,.83,top-.37,top-.02,'#184455','solid',.069);
    word(lobby,'GENPACT',.5,top-.19,.039,'#f3fcf9',false,.084,'lamp');
  }
  // Split photovoltaic arrays follow the tangent of each roof section.
  const arrays=main?[[879.1,-70.9,-.87,5],[881.5,-73.25,-.58,5],[884,-74.6,-.26,6],
    [887.9,-74.63,.16,6],[890.24,-74.15,.28,5]]:[[878,-61.76,.59,7],[881,-59.76,.59,6],[885.26,-58.32,-.08,9]];
  for(const [x,z,t,n] of arrays){
    const roof=yard(art,x,z,t);
    for(let row=-1;row<=1;row++)for(let col=0;col<n;col++)
      roof.box((col-(n-1)/2)*.354,row*.42,.33,.38,.043,top+.026,'#485e67','metal');
  }
  for(const [x,z] of main?[[886,-75.7],[886,-74.87],[892,-74.42]]:[[883.62,-57.17],[888,-59.6]]){
    art.box(x,z,.52,.57,.186,top,'#e6e2d2');
    art.cylinder(x,z,.194,.046,top+.186,'#636d6e',10);
  }
}

export function* genpactCampus(art:SiteArt,parts:{p:Ring;h:number}[]){
  // Leave the two east entrances and the rear service approach open.
  const outer:Ring=[[893.04,-63.59],[887.74,-52.18],[886.16,-52.05],[872.26,-63.23],[871.37,-64.4],[870.48,-64.43],[870.85,-65.61],
    [873.02,-68.75],[874.41,-69.37],[876.07,-73.07]];
  const back:Ring=[[877.16,-73.12],[879.75,-76.12],[881.37,-76.49],
    [882.53,-76.43],[884.24,-76.59],[885.96,-78.08],[891.18,-77.75],[894.52,-77.68],
    [897.86,-75.16],[895.29,-69.05]];
  const middle:Ring=[[894.82,-67.92],[893.51,-64.72]];
  art.grade([...outer,...back,...middle],.024,'#869667');
  art.grade([[881.94,-67.83],[884.56,-70.12],[890.76,-70.9],[892.96,-69.32],[892.47,-65.93],
    [890.77,-64.02],[884.32,-63.59],[882.64,-64.74]],.034,'#a1a298');
  yield* buildFrontage(art,[outer,back,middle],{base:.173,rail:.112,pitch:1.35,picketSpacing:.16,
    masonry:'#b4af97',cap:'#e0dac6',iron:'#456366'});
  for(const [i,part] of parts.entries()){
    crescent(art,part.p,part.h,i===0);
    yield;
  }
  for(const [x,z] of [[885.46,-70.52],[874.64,-67.88]]){
    art.grade(oval(x,z,.59,.59,18),.073,'#d1c7ab');
    art.grade(oval(x,z,.49,.49,18),.081,'#688543');
    art.tree(x,z,.83,'#557b42',true,'canopy');
  }
  parking(art,888.59,-69.59,-.127,10);
  parking(art,888.94,-67.99,-.127,10);
  parking(art,889.12,-66.43,-.107,10);
  parking(art,889.41,-64.85,-.127,9);
  parking(art,885.48,-66.31,1.46,18,true);
  parking(art,883.86,-66.11,1.35,13,true);
  parking(art,890.76,-60.02,-1.14,9);
  yield;
  shelter(art,893.94,-71.81,.43,1.81,2.57,.67);
  shelter(art,895.63,-75.1,.68,1.21,.89,.39);
  shelter(art,873.29,-65.26,.59,1.89,1.69,.58);
  shelter(art,894.24,-67.63,.42,.47,.42,.34);
  shelter(art,892.56,-63.49,.42,.54,.43,.34);
  shelter(art,887.49,-53.84,.38,.86,.67,.38);
  promenade(art,[[894.64,-69.03],[892.98,-69.06],[891.85,-70.87],[889.26,-71.47],[887.44,-71.81],[886.43,-71.66]]);
  promenade(art,[[875.64,-68.17],[878.75,-67.3],[880.58,-66.92],[882.01,-69.07],[883.78,-70.53],[884.51,-71.15]]);
  promenade(art,[[876.48,-64.84],[879.69,-62.87],[881.76,-61.74],[884.45,-60.87],[886.65,-61.13]]);
  grove(art,[[876.04,-69.43],[876.78,-68.24],[878.92,-68.03],[880.1,-67.24],[881.1,-68.59],
    [882.53,-70.18],[883.77,-71.16],[887.03,-71.37],[889.39,-70.91],[890.95,-69.94]],.65,true);
  grove(art,[[876.57,-71.37],[878.83,-73.95],[880.54,-75.79],[882.17,-75.85],[884.71,-76.8],
    [886.15,-77.43],[887.05,-77.8],[888.76,-77.57],[890.02,-77.11],[892.05,-76.79],[893.64,-76.43],
    [894.6,-76.17],[896.52,-73.47],[895.83,-71.42],[895.17,-70.31],[893.69,-66.75],[893.06,-65.27]]);
  grove(art,[[873.46,-62.86],[874.69,-64.05],[875.6,-65.26],[875.22,-66.37],[876.84,-65.36],[877.89,-66.74],
    [879.3,-65.17],[880.61,-66.17],[881.62,-65.4],[880.21,-64.22],[882.22,-64.28],[884.18,-62.69],
    [887.8,-62.08],[889.01,-62.61],[889.25,-61.8],[890.94,-62.39],[891.9,-62.72],[889.91,-57.31],
    [889.12,-56.28],[888.68,-55.24],[887.12,-55.72],[885.77,-55.22],[884.6,-55.76],[886.22,-53.64]]);
  for(const [x,z] of [[894.53,-69.58],[892.04,-63.46],[890.76,-68.34],[890.42,-65.1],[883.55,-63.71],[877.39,-64.88]])poleLight(art,x,z);
}

function practiceNets(art:SiteArt,x:number,z:number,angle:number){
  const q=yard(art,x,z,angle);
  art.grade(q.rectangle(0,0,2.63,3.56),.042,'#66854e');
  for(const u of [-.84,0,.84]){
    art.grade(q.rectangle(u,0,.49,3.16),.055,'#bbab7f');
    for(const v of [-1,1])art.grade(q.rectangle(u,v,.56,.021),.065,'#f5eee0');
  }
  for(const u of [-1.26,-.42,.42,1.26]){
    for(const v of [-1.73,0,1.73])q.box(u,v,.031,.031,.51,q.grade(u,v),'#435e58');
    for(const v of [-1.73,0]){
      for(let i=1;i<=5;i++){
        const y=.055+.087*i;
        art.beam(q.point(u,v,q.grade(u,v)+y),q.point(u,v+1.73,q.grade(u,v+1.73)+y),.011,'#537364');
      }
    }
  }
}

function entry(art:SiteArt,x:number,z:number,turn:number,width:number){
  const q=yard(art,x,z,turn),base=q.grade(0,0);
  for(const side of [-1,1]){
    const u=side*width*.5;
    q.box(u,0,.15,.26,.61,base-.04,'#e0d1b2');
    q.box(u,0,.18,.28,.071,base+.54,'#a0533a');
    q.box(u,0,.085,.14,.077,base+.61,'#fae3a1','lamp');
  }
  q.box(0,0,width+.1,.24,.097,base+.49,'#b95c39');
  for(const side of [-1,1])q.box(side*(width/2-.12),0,.042,.23,.159,base+.062,'#506466','metal');
}

export function* stadiumGrounds(art:SiteArt){
  // The ring road wraps the bowl, with separate service access from the north-east.
  const west:Ring=[[905.94,2.91],[902.35,2.86],[902.44,-4.16],[900.68,-4.82],[896.45,-4.04]];
  const north:Ring=[[895.99,-4.98],[897.92,-8.16],[897.72,-9.15],[890.76,-19.79],
    [893.54,-20.68],[906.01,-36.09],[914.72,-32.04]];
  const east:Ring=[[914.32,-30.65],[914.26,-29.67],[914.31,-28.27],[914.98,-27.19],[926.3,-21.12],
    [919.64,-9.97]];
  const south:Ring=[[919.01,-8.82],[914.58,-1.39]];
  const corner:Ring=[[914.09,-.38],[912.47,2.99],[908.93,2.92]];
  const ring:Ring=[...west,...north,...east,...south,...corner];
  art.grade(ring,.022,'#839662');
  const plaza:Ring=[[894.38,-20.66],[899.87,-28.54],[905.81,-30.46],[912.74,-29.61],[920.28,-23.81],
    [920.85,-15.6],[917.06,-8.38],[908.45,-3.15],[906.61,-3.15],[898.45,-7.69],[894.34,-13.45]];
  art.grade(plaza,.032,'#b4a993',[oval(907.45,-17.125,11.36,11.36,72)]);
  yield* buildFrontage(art,[west,north,east,south,corner],{base:.184,rail:.116,pitch:1.45,
    masonry:'#b39577',cap:'#e1c6a4',iron:'#506463',picketSpacing:.19});
  entry(art,907.44,2.92,0,2.99);
  entry(art,896.22,-4.51,1.12,1.06);
  entry(art,919.32,-9.4,-1.07,1.31);
  yield;
  // North parking court, east ticket windows and two smaller overflow rows.
  art.grade([[901.56,-30.61],[905.98,-35.58],[912.04,-32.83],[911.46,-30.69]],.034,'#a79d87');
  art.path([[915.03,-31.59],[911.06,-31.84],[903.1,-31.66]],.73,.047,'#868678');
  parking(art,907.52,-30.91,-.02,23);
  parking(art,907.78,-32.61,-.02,21);
  parking(art,907.13,-33.89,.28,10);
  art.grade([[891.78,-19.1],[894.37,-20.33],[894.88,-16.1],[894.1,-15.64]],.035,'#a19e8b');
  art.path([[894.99,-19.11],[893.23,-17.28],[892.73,-17.69]],.48,.048,'#96968b');
  parking(art,893.76,-18.64,-.94,8);
  parking(art,894.04,-16.86,.98,9,true);
  art.grade([[920.28,-19.29],[923.82,-19.42],[921.48,-15.01],[920.28,-15.42]],.037,'#a29b87');
  parking(art,920.81,-17.52,1.58,10);
  parking(art,922.46,-18.12,-1.06,7);
  shelter(art,923.67,-20.49,.49,1.21,.87,.45);
  shelter(art,922.85,-22.16,.49,1.22,.58,.38);
  shelter(art,905.58,-3.48,0,.69,.43,.38);
  shelter(art,909.26,-3.51,0,.69,.43,.38);
  yield;
  practiceNets(art,904.47,-1.18,.057);
  practiceNets(art,910.96,-1.47,-.052);
  promenade(art,[[907.44,2.57],[907.44,-2.47],[907.45,-4.71]]);
  promenade(art,[[906.25,-30.43],[909.48,-30.2],[912.29,-29.68],[913.54,-29.17],[913.56,-30.35],[913.45,-31.67]]);
  promenade(art,[[919.56,-9.49],[918.94,-9.94],[917.62,-8.54],[915.86,-7.17],[913.52,-5.77],[911.44,-5.11]]);
  grove(art,[[906.25,2.01],[906.33,.95],[906.33,-.26],[906.35,-1.52],[906.4,-2.66],
    [908.55,2.01],[908.55,.95],[908.55,-.26],[908.56,-1.52],[908.55,-2.66]],.74,true);
  grove(art,[[903.21,1.78],[904.43,1.72],[905.5,1.35],[910.1,1.44],[911.27,1.57],[912.31,1.87],
    [912.93,.57],[913.61,-.96],[915.25,-2.93],[915.79,-4.38],[916.95,-5.44],[917.76,-6.66],
    [919.35,-11.18],[920.6,-12.53],[920.71,-14.18],[921.55,-20.19],[922.07,-22.91],[920.21,-23.93]]);
  grove(art,[[891.84,-19.65],[893.04,-20.09],[894.25,-20.85],[895.28,-22.26],[896.21,-23.82],
    [897.59,-25.74],[899.19,-27.59],[900.32,-28.95],[901.47,-29.5],[902.82,-30.27],[903.88,-30.25],
    [905.62,-34.91],[906.94,-35.17],[909.13,-34.09],[910.5,-33.59],[912.68,-32.38],[913.8,-32.23],
    [913.97,-30.62],[895.87,-12.27],[897.82,-10.29],[898.43,-7.39],[897.81,-6.1],[899.1,-5.76]]);
  for(const [x,z] of [[903.38,-32.06],[911.49,-31.22],[919.78,-19.6],[920.22,-16.43],[894.47,-19.85],
    [906.52,-3.21],[908.35,-3.21],[906.53,1.42],[908.35,1.42]])poleLight(art,x,z);
}
