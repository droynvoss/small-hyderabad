import { campusGrounds, doccaStadium, manoranjanTheatre } from './mceme-grounds';
import survey from './mceme-survey.json';
import { yard } from './heritage-district-kit';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { trees } from './saidabad-art';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import { along } from './southeast-art';
import { block, curtain, lettering, nightEntry, roof } from './streetscape-model-kit';

const stucco='#d8d5c5';
const crimson='#a65657';
const windows=['#566d72','#627577','#505d62'];
const north:[number,number]=[.18,-1];

function* headquarters(art:SiteArt){
  for(const [i,part] of survey.blocks.entries()){
    const wall=i<7?stucco:i%2?'#cac1a7':'#beb29b';
    const b=block(art,{p:part.p as Ring,h:part.h},wall,'#a8a99d',north);
    roof(art,b,'#c5bdab',false);
    yield* curtain(b,i===0||i>7?2:1,{band:'punched',pitch:.33,colors:windows,frame:wall},.11,.084);
    for(const f of b.faces){
      if(f.length>1.0){
        f.ledge(.016,.984,b.top-.115,b.top-.073,.053,i<7?crimson:'#b2a088');
        f.ledge(.05,.95,b.grade+.049,b.grade+.105,.037,'#81857b');
      }
    }
    if(i!==0){
      yield;
      continue;
    }
    const f=b.front;
    const y=nightEntry(art,f,'#eeeadd',.51,.64,'#658082');
    const middle=.5,half=.43;
    f.ledge(middle-half,middle+half,y+.409,y+.548,.526,crimson);
    const [x,,z]=f.point(middle,0,.56);
    const q=yard(art,x,z,Math.atan2(f.nz,f.nx)-Math.PI/2);
    q.box(0,0,f.length*.47,.088,.13,y+.55,'#a15b58');
    const plaque=edgeFacing(walls(art,q.rectangle(0,0,f.length*.47,.088)),...north);
    word(plaque,'ANUDESH',.5,y+.613,Math.min(.017,plaque.length/31.5),'#e8ddcb',false,.016,'lamp');
    lettering(f,'MCEME',y+.480,'#f1e8d5',.022,.5,.532);
    for(const d of [.19,.33])f.ledge(.16,.84,y+.055+d*.08,y+.066+d*.08,d,'#9f9789');
    yield;
  }
}

export function* mcemeCampus(art:SiteArt){
  const ovalX=504.72,ovalZ=-873.05,turn=.14;
  const ring=oval(ovalX,ovalZ,6.78,8.52,66,turn);
  const green=oval(ovalX+.73,ovalZ-5.06,4.2,3.52,48,turn);
  art.grade(ring,.052,'#9ca181');
  art.grade(green,.072,'#788c61');
  art.path([...ring,ring[0]],.59,.089,'#96998f');
  art.path([...green,green[0]],.43,.106,'#a5a493');
  art.path([[505.6,-876.63],[505.48,-878.05],[505.35,-879.15]],.17,.119,'#c4b694');
  art.grade(oval(505.35,-879.15,.51,.45,24),.135,'#c3b8a1');
  const entry:Ring=[[504.4,-881.44],[505.0,-882.92],[505.1,-883.23]];
  art.path(entry,.63,.102,'#a8a396');

  const apron=yard(art,503.1,-870.88,.16);
  art.grade(apron.rectangle(.49,.6,6.78,7.34),.075,'#b7a891');
  const walks:Ring[]=[
    [[498.57,-874.98],[498.8,-872.57],[497.92,-870.40]],
    [[510.56,-876.55],[510.35,-873.9],[509.76,-872.23]],
    [[501.1,-861.35],[502.47,-861.07],[504.01,-860.75],[506.46,-860.25]],
  ];
  for(const walk of walks){
    art.path(walk,.17,.108,'#b8aa8e');
    along(walk,1.63,([x,z])=>poleLight(art,x,z,.44));
  }
  for(const grove of [
    [[496.1,-884.12],[495.21,-880.45],[494.53,-876.31]],
    [[492.53,-867.17],[491.77,-864.49],[491.54,-861.66]],
    [[496.61,-861.9],[497.18,-859.83],[496.57,-856.32]],
    [[508.18,-863.21],[508.12,-862.97],[508.06,-862.73],[507.99,-862.49],[507.93,-862.25],[507.87,-862.01],[507.81,-861.78],[507.75,-861.54],[507.69,-861.3],[507.62,-861.06]],
    [[514.34,-873.36],[514.76,-870.6],[513.56,-868.45]],
  ] as Ring[]){
    trees(art,grove,.87,1.22);
    yield;
  }
  yield* headquarters(art);
  yield* campusGrounds(art);
}

export const mcemeBuilders={
  'alwal:mceme':mcemeCampus,
  'alwal:mceme-docca':doccaStadium,
  'alwal:mceme-theatre':manoranjanTheatre,
};
