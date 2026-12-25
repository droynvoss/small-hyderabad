import { edgeFacing, facadeMark, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';

// Surveyed Overture footprints, checked against the mall roofs in satellite imagery.
const amr:Ring=[[1008.31,-653.20],[1007.29,-647.17],[1016.58,-645.60],[1017.60,-651.63]];
const ccpl:Ring=[[768.21,-580.79],[762.20,-582.79],[760.91,-579.13],[766.86,-577.08]];

function podium(art:SiteArt,outline:Ring,height:number,stone:string,roof:string) {
  const f=frame(outline);
  const ground=Math.min(...outline.map(p=>art.floor(...p)))-.12;
  const y=art.floor(f.x,f.z)+.09;
  art.prism(outline,ground,y-ground,'#a4a398','#bcb7a7');
  art.prism(outline,y,height,stone,roof);
  roofEdge(art,outline,y+height+.034,stone,.088);
  return {f,y};
}

function glazing(face:Wall,a:number,b:number,y:number,height:number,glass:string) {
  face.panel(a,b,y,y+height,glass,'glass',.026);
  const count=Math.ceil((b-a)*face.length/.25);
  for(let i=0;i<=count;i++){
    const t=a+(b-a)*i/count,half=.012/face.length;
    face.panel(t-half,t+half,y,y+height,'#777f7d','solid',.045);
  }
  face.ledge(a,b,y-.026,y+.016,.085,'#a5a5a0');
}

export function* amrPlanet(art:SiteArt) {
  const {f,y}=podium(art,amr,3.02,'#b9b7aa','#a9a496');
  const faces=walls(art,amr),front=edgeFacing(faces,1,0);
  for(const face of faces){
    const isFront=face===front;
    for(let level=0;level<(isFront?4:3);level++){
      const low=y+.11+level*.54;
      if(isFront||level===0&&face.nz>.6)glazing(face,.045,.955,low,level===0?.44:.29,'#596c76');
      else for(let i=0,n=Math.round(face.length/.48);i<n;i++){
        const t=(i+.5)/n;
        face.panel(t-.15/n,t+.15/n,low+.04,low+.177,'#586063','glass');
      }
      face.ledge(0,1,low+.45,low+.50,.079,'#a19e90');
    }
    face.ledge(0,1,y+2.76,y+3.07,.064,isFront?'#41494b':'#a3a094');
    yield;
  }
  for(let i=0;i<44;i++){
    const t=(i+.5)/44;
    front.ledge(t-.003,t+.003,y+2.785,y+3.05,.085,'#657072');
  }
  for(const [t,a,b] of [[.18,.06,.30],[.49,.37,.61],[.80,.70,.94]]){
    front.ledge(a,b,y+2.08,y+2.69,.12,'#b4b4a8');
    front.panel(a+.015,b-.015,y+2.13,y+2.64,'#d1c9b4','solid',.146);
    front.ledge(t-.09,t+.09,y+1.91,y+1.998,.14,'#61696b');
  }
  front.ledge(.04,.51,y+.56,y+.88,.18,'#354b61');
  word(front,'AMR PLANET',.266,y+.723,.029,'#e2e9e6',false,.196,'lamp');
  word(front,'LIFESTYLE',.49,y+2.39,.032,'#586468',false,.160);
  facadeMark(front,'MOVIEMAX',.80,y+2.39,front.length*.18,.394,.160,'#9a3e3d');
  front.ledge(.105,.91,y+.517,y+.58,.45,'#686d69');

  const roof=y+3.02;
  for(const [u,v,w,d] of [[-3.1,1.37,1.7,1.38],[3.35,-1.64,1.05,1.03],[3.15,1.45,1.41,.93]])
    equipment(art,f,u,v,w,d,roof,.154);
  for(let i=0;i<11;i++)art.box(...f.at(3.82,-2.43+i*.46),.62,.022,.065,roof+.045,'#92968c',f.angle);
  art.box(...f.at(3.82,0),.023,4.64,.083,roof+.03,'#979b90',f.angle);
  yield;

  // The frontage opens onto Moula Ali Road. Keep both curb cuts clear.
  const plaza:Ring=[[1017.58,-651.60],[1021.91,-649.23],[1018.48,-645.56],[1017.56,-643.99],[1016.56,-645.59]];
  art.grade(plaza,.043,'#b6aea0');
  art.path([[1017.31,-649.95],[1018.34,-649.27],[1019.43,-647.98],[1018.03,-645.35]],.40,.057,'#ccc1af');
  art.path([[1017.46,-645.18],[1017.90,-644.38],[1018.22,-643.98]],.47,.055,'#aaa69a');
  art.path([[1019.64,-648.43],[1020.52,-648.83],[1021.29,-648.74]],.51,.053,'#aaa69a');
  for(const [x,z,a,b] of [[1019.62,-647.37,.30,.61],[1018.77,-646.44,.23,.52],[1018.03,-650.46,.31,.46]]){
    const ring=oval(x,z,a,b,12,-.57);
    art.grade(ring,.076,'#6c7d5d');
    art.path([...ring,ring[0]],.053,.085,'#c5bcaa');
    art.rock(x,z,a*.86,.15,art.floor(x,z)+.077,'#647958',.7,'canopy');
  }
  for(const [x,z] of [[1018.02,-650.06],[1018.64,-646.05]])poleLight(art,x,z,.50);
}

export function* ccplRamachandra(art:SiteArt) {
  const {f,y}=podium(art,ccpl,1.55,'#a9a39b','#777976');
  const faces=walls(art,ccpl),front=edgeFacing(faces,-.30,1),corner=edgeFacing(faces,-1,0);
  for(const face of faces){
    if(face===front||face===corner){
      glazing(face,.055,.945,y+.07,.61,'#536873');
      face.ledge(.01,.99,y+.716,y+.89,.112,'#c08b5b');
      glazing(face,.06,.94,y+.935,.224,'#666f74');
    }else for(let i=0,n=Math.round(face.length/.31);i<n;i++){
      const t=(i+.5)/n;
      face.panel(t-.125/n,t+.125/n,y+.33,y+.46,'#5c6564','glass');
    }
    face.ledge(0,1,y+1.47,y+1.55,.073,'#c2b7a7');
    yield;
  }
  // Malkajgiri Road. The lower storefront is independent of the cinema box.
  corner.ledge(.28,.976,y+.545,y+.937,.139,'#df6227');
  facadeMark(corner,"spencer's",.527,y+.743,1.29,.253,.154,'#fffdfa');
  corner.ledge(.055,.277,y+.545,y+.937,.134,'#562d22');
  facadeMark(corner,'KRITUNGA',.166,y+.756,.759,.119,.15,'#fff7db');
  const cinema:Ring=[f.at(-3.17,.04),f.at(3.14,.04),f.at(3.14,1.82),f.at(-3.17,1.82)];
  art.prism(cinema,y+1.54,.78,'#665c63','#777274');
  // Run the short end from the viewer’s left to right.
  const cinemaFaces=walls(art,cinema.slice().reverse());
  const cinemaFront=edgeFacing(cinemaFaces,front.nx,front.nz);
  cinemaFront.ledge(.012,.988,y+1.555,y+2.285,.095,'#74646b');
  for(const [a,b,h,c] of [[.025,.15,.35,'#b9a18f'],[.17,.36,.19,'#aa704f'],[.43,.63,.11,'#a08b71'],
    [.70,.81,.21,'#697578'],[.82,.978,.34,'#ad7350']] as const){
    cinemaFront.ledge(a,b,y+1.605,y+1.605+h,.107,c);
  }
  // The cinema entrance and its signs face Malkajgiri Road at the short end.
  const cinemaStreet=edgeFacing(cinemaFaces,corner.nx,corner.nz);
  cinemaStreet.ledge(.01,.99,y+1.56,y+2.30,.10,'#a46442');
  for(let i=0;i<4;i++)cinemaStreet.panel(.024,.98,y+2.054+i*.058,y+2.099+i*.058,
    ['#775448','#af8267','#705044','#ce8c5c'][i],'solid',.11);
  cinemaStreet.ledge(.015,.702,y+1.601,y+2.035,.128,'#e6d8bf');
  cinemaStreet.panel(.036,.683,y+1.643,y+1.993,'#232537','solid',.141);
  facadeMark(cinemaStreet,'CINEPOLIS',.417,y+1.812,.878,.204,.157,'#fffaf0');
  // Five golden blades of the legacy cinema emblem to the left of the letters.
  for(let i=0;i<5;i++){
    const blade=(a:number,r:number)=>{
      const theta=i*2*Math.PI/5+a;
      return cinemaStreet.point(.11+Math.sin(theta)*r/cinemaStreet.length,y+1.817+Math.cos(theta)*r,.158);
    };
    art.surface([blade(0,.026),blade(-.28,.12),blade(.29,.112),blade(.48,.049)],'#ffbf27','lamp');
  }
  cinemaStreet.ledge(.703,.984,y+1.601,y+2.035,.128,'#efe8db');
  facadeMark(cinemaStreet,'RAMACHANDRA',.844,y+1.891,.462,.072,.145,'#282930');
  facadeMark(cinemaStreet,'CCPL',.844,y+1.738,.298,.098,.145,'#185a90');
  for(let i=0;i<3;i++){
    const t=.13+i*.046;
    front.ledge(t-.018,t+.018,y+.13,y+.62,.073,'#bfb7ac');
    front.panel(t-.014,t+.014,y+.197,y+.54,['#758c95','#9e675d','#bfaa80'][i],'solid',.089);
  }
  equipment(art,f,-1.78,-1.06,1.61,.53,y+1.55,.13);
  equipment(art,f,1.81,-1.17,1.02,.47,y+1.55,.15);
  yield;

  const walk:Ring=[[760.83,-579.16],[766.91,-577.05],[766.71,-576.57],[760.62,-578.69]];
  art.grade(walk,.056,'#b8b1a6');
  art.path([[760.74,-578.77],[762.39,-578.20],[765.45,-577.17],[766.74,-576.72]],.062,.068,'#d0c6b3');
  art.path([[760.92,-581.00],[761.47,-580.82],[760.80,-578.99]],.59,.046,'#aeaaa0');
  art.path([[766.74,-577.20],[767.09,-578.13],[767.45,-579.14]],.34,.049,'#a39f97');
}
