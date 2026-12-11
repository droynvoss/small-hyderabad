import { poleLight, walls, word } from './hitec-facade';
import { knowledgeCityRestaurants } from './hitec-campus-places';
import { yard, type Yard } from './heritage-district-kit';
import { type Point3, type SiteArt } from './site-model-kit';

const limestone='#c3c2b4',concrete='#ababa0',grass='#617651',hedge='#637e50';
const slate='#5e6864',steel='#596762',shade='#d4d8cc',wood='#9e8565';
const flags=['#bcb9ab','#a6aaa0','#ccc7b9','#9aa19a'];

function plantedBed(art:SiteArt,f:Yard,u:number,v:number,w:number,d:number,tree=false) {
  const y=f.grade(u,v)+.035;
  f.box(u,v,w,d,.062,y,limestone);
  f.box(u,v,w-.067,d-.061,.030,y+.051,grass,'canopy');
  const rows=Math.ceil(w/.34);
  for(let i=0;i<rows;i++){
    const a=u+w*.78*((i+.5)/rows-.5);
    const [x,z]=f.at(a,v);
    art.ellipsoid(x,z,y+.115,.112,.084,Math.min(.145,d*.32),i%2?hedge:'#82955a',f.angle);
  }
  if(tree){
    art.tree(...f.at(u,v),.52,grass);
    art.uplight(...f.at(u+.16,v),1.3,2.2);
  }
}

function bench(f:Yard,u:number,v:number,width=.50) {
  const y=f.grade(u,v)+.032;
  f.box(u,v,width,.15,.055,y+.074,wood);
  for(const end of [-.34,.34])f.box(u+width*end,v,.043,.113,.086,y,slate);
  f.box(u,v-.08,width,.041,.078,y+.119,wood);
}

function plaza(art:SiteArt,f:Yard,w:number,d:number) {
  art.grade(f.rectangle(0,0,w,d),.031,concrete);
  const cols=Math.ceil(w/.48),rows=Math.ceil(d/.39);
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const u=w*((col+.5)/cols-.5),v=d*((row+.5)/rows-.5);
    art.grade(f.rectangle(u,v,w/cols-.014,d/rows-.011),.035,flags[(row*5+col*3+(row+col)%3)%flags.length]);
  }
  for(const v of [-d*.47,d*.47]){
    art.path([f.at(-w*.49,v),f.at(w*.49,v)],.041,.041,'#7f8780');
  }
}

function lawnBand(art:SiteArt,f:Yard,u:number,v:number,w:number,d:number) {
  art.grade(f.rectangle(u,v,w+.04,d+.04),.043,'#929984');
  art.grade(f.rectangle(u,v,w,d),.052,grass);
  for(const side of [-1,1]){
    const z=v+side*d*.40;
    art.path([f.at(u-w*.46,z),f.at(u+w*.46,z)],.118,.057,side<0?'#7a8e59':'#456649');
  }
}

function membraneWalk(art:SiteArt,f:Yard,u:number,v:number,width:number,length:number,bays:number) {
  const soffit=f.grade(u,v)+.54,interval=length/bays;
  const station=(i:number)=>v-length*.5+interval*i;
  const center=(i:number)=>f.point(u,station(i),soffit+.17+(i%2)*.034);
  const edge=(i:number,side:number)=>f.point(u+side*width*.50,station(i),soffit+(i%2)*.071);
  for(let i=0;i<bays;i++){
    const near=center(i),far=center(i+1);
    for(const side of [-1,1]){
      const a=edge(i,side),b=edge(i+1,side);
      const section=[near,a,b,far] as Point3[];
      if(side<0)section.reverse();
      art.surface(section,side<0?shade:'#c5cec5','canopy');
      art.surface([...section].reverse(),'#c1cac2','canopy');
      art.beam(a,b,.022,steel);
      art.beam(near,b,.016,steel);
      art.beam(near,a,.017,steel);
    }
    art.beam(near,far,.023,steel);
    if(i%2===0||i===bays-1){
      const z=station(i)+interval*.22,post=f.point(u,z,soffit-.12);
      const base=f.grade(u,z);
      f.box(u,z,.13,.13,.043,base+.035,'#8a9386');
      art.beam(f.point(u,z,base+.058),post,.038,steel);
      for(const side of [-1,1])art.beam(post,edge(i,side),.021,steel);
      art.beam(post,center(i+1),.021,steel);
      art.glow(...f.at(u,z),soffit-.045,1.25,1.75);
    }
  }
}

function fabricCanopy(art:SiteArt,f:Yard,u:number,v:number,ru:number,rv:number) {
  const c=.069+f.grade(u,v),stem=f.point(u,v,c+.37);
  const apex=f.point(u,v,c+.71);
  const edge=(i:number):Point3=>{
    const a=Math.PI*i/3;
    return f.point(u+Math.cos(a)*ru,v+Math.sin(a)*rv,c+.59+(i%2)*.055);
  };
  f.box(u,v,.108,.11,.082,c-.045,slate);
  art.beam(f.point(u,v,c),stem,.038,steel);
  art.beam(stem,apex,.026,steel);
  for(let i=0;i<6;i++){
    const a=edge(i),b=edge(i+1);
    art.surface([apex,b,a],i%2?shade:'#c2cbc2','canopy');
    art.surface([apex,a,b],i%2?'#bdc5be':'#bbc4c1','canopy');
    art.beam(a,b,.021,steel);
    art.beam(stem,a,.016,steel);
    art.beam([apex[0],apex[1]-.019,apex[2]],a,.011,'#87938c');
  }
  art.glow(...f.at(u,v),c+.53,1.33,1.7);
}

export function* octaveWaterCourt(art:SiteArt) {
  // The water garden follows the long axis between Octave and Magma.
  const f=yard(art,-878.99,-322.58,-.884);
  plaza(art,yard(art,...f.at(-.32,-.16),f.turn),7.35,3.42);
  art.grade(f.rectangle(0,0,4.93,1.50),.050,'#748080');
  art.water(f.rectangle(0,0,4.79,1.38),.059,'#428494');
  for(const u of [-1.71,-.01,1.68]){
    for(const v of [-.43,.43]){
      const y=f.grade(u,v)+.064;
      f.box(u,v,1.05,.40,.046,y,'#48545a');
      f.box(u,v,.85,.29,.023,y+.043,'#778789');
      f.box(u,v,.67,.18,.036,y+.065,'#555e60');
      art.cylinder(...f.at(u+.32,v*.68),.009,.102,y,'#d5e4df',7,.016);
    }
  }
  for(const u of [-1.10,.98]){
    f.box(u,0,.38,.34,.037,f.grade(u,0)+.059,'#dee0d2');
    f.box(u,0,.26,.23,.034,f.grade(u,0)+.087,'#677b59','canopy');
    art.tree(...f.at(u,0),.43,grass);
  }
  for(const side of [-1,1]){
    const lawnCenter=side<0?-1.31:1.24;
    lawnBand(art,f,-.20,lawnCenter,5.74,side<0?.59:.42);
    art.path([f.at(-2.72,side*.89),f.at(2.72,side*.89)],.16,.050,'#d0ccb9');
    for(const u of [-2.22,-1.18,-.17,.84,1.91]){
      plantedBed(art,f,u,side*1.245,.61,.34,(u>.6&&side<0)||(u<-.6&&side>0));
      if(Math.abs(u)<2)bench(f,u,side*.99,.45);
    }
  }
  for(const u of [-2.99,2.98]){
    art.path([f.at(u,-1.38),f.at(u,1.38)],.30,.047,'#c8c6b5');
    for(const v of [-.95,.95])poleLight(art,...f.at(u,v),.45);
  }
  const endGarden=yard(art,...f.at(-3.45,0),f.turn+Math.PI/2);
  for(const v of [-.22,.22])lawnBand(art,endGarden,0,v,1.92,.32);
  plantedBed(art,endGarden,-.59,.08,.56,.37,true);
  plantedBed(art,endGarden,.58,-.08,.55,.36,true);
  art.path([endGarden.at(-1.00,0),endGarden.at(1.00,0)],.21,.062,limestone);
  const covered=yard(art,...f.at(.20,1.00),.686);
  membraneWalk(art,covered,0,0,.74,5.18,7);
  for(const v of [-.37,.30,.91])fabricCanopy(art,f,2.94,v,.43,.34);
  yield;
}

function* argusCourt(art:SiteArt) {
  const f=yard(art,-903.73,-314.89,.698);
  plaza(art,f,3.18,4.04);
  membraneWalk(art,f,-.87,-.21,.95,3.36,6);
  for(const u of [-1.08,-.40,.28])fabricCanopy(art,f,u,1.94,.39,.38);
  // The paved entrance terrace continues beyond the canopy between planted lawns.
  plaza(art,yard(art,...f.at(-.07,2.76),f.turn),3.02,1.48);
  const terrace=yard(art,...f.at(0,2.88),f.turn+Math.PI/2);
  for(const v of [-.90,.92]){
    lawnBand(art,terrace,.14,v,1.22,.74);
    plantedBed(art,terrace,.33,v,.56,.42,true);
    bench(terrace,-.20,v+(v<0?.29:-.29),.46);
  }
  art.path([f.at(-.08,1.83),f.at(-.08,3.64)],.33,.052,limestone);
  for(const v of [-1.17,.16,1.34]){
    lawnBand(art,f,.27,v,.84,.86);
    plantedBed(art,f,.28,v,.48,.47,v<.2);
    bench(f,.26,v+.37,.54);
    plantedBed(art,f,1.26,v,.43,.69,true);
    bench(f,1.21,v+.36,.47);
  }
  for(const v of [-1.66,-1.02,-.32,.38,1.06,1.72])plantedBed(art,f,-1.39,v,.26,.49);
  for(const u of [-1.20,.92])poleLight(art,...f.at(u,1.79),.44);
  art.path([f.at(-.08,3.61),[-906.57,-312.70],[-906.88,-312.46]],.30,.051,limestone);
  yield;
}

function* orwellCourt(art:SiteArt) {
  const f=yard(art,-890.77,-305.9,-.884);
  plaza(art,f,3.7,4.27);
  for(const [u,v] of [[-1.21,-.58],[-.35,-.63],[.52,-.61],[1.30,-.55],[1.14,.45],
    [.29,.46],[-.58,.56],[-1.29,.53]])fabricCanopy(art,f,u,v,.53,.40);
  for(const u of [-1.15,-.38,.42,1.18]){
    plantedBed(art,f,u,.14,.57,.29,u%1>.1);
    plantedBed(art,f,u,1.57,.51,.48,u<0);
    plantedBed(art,f,u,-1.58,.51,.48,u>0);
    bench(f,u,-.26,.38);
  }
  for(const [u,v] of [[-1.49,.84],[1.47,.76]])poleLight(art,...f.at(u,v),.45);
  yield;
}

function* novaAndOpelGrounds(art:SiteArt) {
  const street=yard(art,-883.24,-341.75,.698);
  art.grade(street.rectangle(0,0,5.60,1.02),.025,'#76876a');
  art.path([street.at(-2.80,.26),street.at(-.18,.29),street.at(2.80,.26)],.27,.040,limestone);
  for(const u of [-2.28,-1.41,-.52,.39,1.25,2.15]){
    plantedBed(art,street,u,-.22,.68,.41,true);
    if(u<1.3)bench(street,u,.06,.38);
  }
  const nova=yard(art,-892.42,-329.29,-.884);
  plaza(art,nova,3.4,1.23);
  lawnBand(art,nova,0,-.39,3.05,.44);
  for(const u of [-1.17,-.40,.38,1.16]){
    plantedBed(art,nova,u,-.39,.61,.33,true);
    bench(nova,u,.32,.45);
  }
  art.path([[-894.27,-330.27],[-893.65,-329.92],[-892.36,-328.82],[-891.40,-327.57]],.32,.051,limestone);
  art.path([[-891.76,-330.23],[-892.06,-329.84],[-892.72,-329.43]],.25,.047,limestone);
  const opel=yard(art,-894.10,-325.50,-.884);
  plaza(art,opel,1.63,1.36);
  plantedBed(art,opel,-.55,.11,.35,.64,true);
  plantedBed(art,opel,.52,.11,.35,.64,true);
  for(const u of [-.53,.50])bench(opel,u,-.43,.35);
  art.water(opel.rectangle(0,.15,.32,.51),.055,'#497d89');
  art.path([[-894.43,-325.01],[-893.84,-324.52],[-893.09,-323.93]],.31,.045,limestone);
  poleLight(art,...opel.at(.54,.51),.50);
  const south=yard(art,-897.14,-320.02,.698);
  plaza(art,south,3.26,1.37);
  lawnBand(art,south,0,-.42,2.96,.39);
  for(const u of [-1.18,-.39,.39,1.18]){
    plantedBed(art,south,u,-.44,.58,.34,true);
    bench(south,u,.38,.48);
  }
  for(const u of [-.63,.61])fabricCanopy(art,south,u,.16,.54,.45);
  yield;
}

function* innovationsApproach(art:SiteArt) {
  const hub=yard(art,-914.64,-317.91,-.884);
  for(const [u,v] of [[-.63,-.47],[0,-.50],[.63,-.43]]){
    plantedBed(art,hub,u,v,.48,.33,true);
    bench(hub,u,v+.24,.38);
  }
  art.path([[-915.21,-318.78],[-914.57,-318.18],[-913.47,-317.45]],.39,.049,limestone);
  for(const [x,z] of [[-914.69,-318.04],[-913.74,-317.51]])poleLight(art,x,z,.55);
  const works=yard(art,-922.19,-335.75,.698);
  plaza(art,works,3.81,.74);
  for(const u of [-1.34,-.49,.32,1.16]){
    bench(works,u,.035,.39);
    plantedBed(art,works,u,-.22,.41,.24,false);
  }
  art.path([works.at(1.7,.10),[-920.10,-334.15],[-919.35,-333.27]],.31,.049,limestone);
  yield;
}

export function* knowledgeCourtyards(art:SiteArt) {
  yield* argusCourt(art);
  yield* orwellCourt(art);
  yield* novaAndOpelGrounds(art);
  yield* innovationsApproach(art);
  for(const shop of knowledgeCityRestaurants){
    const f=yard(art,...shop.center,-shop.angle);
    const ground=art.floor(...f.at(0,0))+.029;
    const y=ground+(shop.base??0);
    const storefront=f.rectangle(0,.07,shop.width,.126);
    art.prism(storefront,y,.46,shop.color,shop.color);
    const face=walls(art,storefront)[2];
    face.panel(.06,.94,y+.04,y+.313,'#465259','glass');
    for(const t of [.23,.49,.74]){
      face.panel(t-.009,t+.009,y+.04,y+.319,shop.trim,'metal',.017);
    }
    face.panel(.09,.91,y+.089,y+.251,shop.trim,'window-light',.016);
    face.ledge(.02,.98,y+.339,y+.434,.061,shop.color);
    word(face,shop.sign,.50,y+.382,Math.min(.027,shop.width/(shop.sign.length*4.5)),shop.trim,false,.068,'lamp');
    if(shop.base){
      f.box(0,.21,shop.width+.24,.39,shop.base,ground,'#a7a59b');
      f.box(0,.43,shop.width+.19,.098,shop.base*.69,ground,'#aaa89e');
      f.box(0,.52,shop.width+.14,.086,shop.base*.36,ground,'#b7b1a0');
    }else{
      art.grade(f.rectangle(0,.23,shop.width+.062,.25),.036,limestone);
    }
    art.glow(...f.at(0,.18),y+.33,1.1,1.45);
    yield;
  }
}
