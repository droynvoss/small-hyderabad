import { yard } from './heritage-district-kit';
import { poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { exterior, middle, oval, type Ring, type SiteArt } from './site-model-kit';

type Building = {p:Ring;holes?:Ring[]};
const stone='#c49b82', coping='#d4b89f', pavers='#c4b8a2', lawn='#788f61';
const angle=-.154;
const glazing=['#4b656b','#647e7f','#536d72'];

function academicWindows(face:Wall,level:number,index:number,inner:boolean) {
  if(face.length<.39)return;
  const offset=inner?-1:1;
  const bays=Math.max(1,Math.round(face.length/.43));
  for(let storey=0;storey<4;storey++){
    const y=level+.21+storey*.435;
    face.ledge(.015,.985,y-.045,y-.02,.05*offset,coping);
    for(let bay=0;bay<bays;bay++){
      const centre=(bay+.5)/bays,half=Math.min(.102/face.length,.31/bays);
      face.panel(centre-half,centre+half,y,y+.23,glazing[(bay+storey)%3], 'glass',.023*offset);
      if((index+storey*5+bay*3)%7<3)
        face.panel(centre-half*.77,centre+half*.77,y+.027,y+.204,'#dbad75','lamp',.031*offset);
    }
  }
}

function coveredLink(art:SiteArt,from:[number,number],to:[number,number],deckY:number) {
  const width=.57;
  const turn=Math.atan2(to[0]-from[0],to[1]-from[1]);
  const link=yard(art,(from[0]+to[0])/2,(from[1]+to[1])/2,-turn);
  const length=Math.hypot(to[0]-from[0],to[1]-from[1]);
  link.box(0,0,width,length,.085,deckY,stone);
  link.box(0,0,width+.06,length,.075,deckY+.40,coping);
  for(const side of [-1,1]){
    link.box(side*.26,0,.055,length,.04,deckY+.21,'#876f5f');
    for(const distance of [-length*.35,0,length*.35]){
      link.box(side*.26,distance,.045,.075,.33,deckY+.08,stone);
    }
  }
  const [x,z]=link.at(0,0);
  art.glow(x,z,deckY+.37,1.05,2.4);
}

function godrejPorch(art:SiteArt,front:Wall,base:number) {
  const [x,,z]=front.point(.5,base);
  const heading=Math.atan2(front.nx,front.nz);
  const porch=yard(art,x,z,-heading);
  const width=front.length*.96, bay=width/3;
  porch.box(0,.14,width,.41,.10,base+.012,pavers);
  for(let pier=0;pier<4;pier++){
    const u=(pier-1.5)*bay;
    porch.box(u,.23,.106,.34,.82,base+.064,stone);
    porch.box(u,.27,.146,.29,.05,base+.068,coping);
  }
  porch.box(0,.20,width+.11,.48,.16,base+.79,stone);
  porch.box(0,.07,width+.13,.23,.095,base+1.43,coping);
  front.panel(.04,.96,base+.99,base+1.32,'#526666','glass',.022);
  for(let bay=1;bay<8;bay++){
    const t=bay/8;
    front.ledge(t-.014,t+.014,base+.95,base+1.35,.082,stone);
  }
  front.panel(.085,.915,base+.14,base+.79,'#635855','glass',.024);
  for(const u of [-bay,0,bay]){
    porch.box(u,.128,bay*.59,.035,.52,base+.14,'#536667','glass');
    porch.box(u,.153,bay*.54,.026,.12,base+.64,'#d6a876','lamp');
    art.glow(...porch.at(u,.31),base+.74,1.35,2.25);
  }
  word(front,'ISB',.5,base+1.68,.038,'#584b46',false,.036);

  const apron=oval(-1317.63,-334.66,1.01,.99,24,heading);
  art.grade(apron,.129,pavers);
  art.path([porch.at(0,.35),[-1317.63,-334.66],[-1313.61,-334.18]],1.03,.131,pavers);
  const island=oval(-1317.63,-334.66,.36,.31,24,heading);
  art.grade(island,.152,'#b79073');
  art.grade(oval(-1317.63,-334.66,.295,.24,24,heading),.168,lawn);
  const [ix,iz]=[-1317.63,-334.66];
  const floor=art.floor(ix,iz)+.16;
  art.cylinder(ix,iz,.029,1.30,floor,'#e2dccb',8,.014);
  art.flag([ix,floor+1.28,iz],.46,.30,heading,'india');
  for(let row=0;row<7;row++)for(const u of [-.39,-.13,.13,.39]){
    const start=porch.at(u,.44+row*.22),end=porch.at(u+.047,.44+row*.22);
    art.path([start,end],.046,.137,'#968a79');
  }
  for(const side of [-1,1]){
    const start=porch.at(side*.73,.47),end=porch.at(side*.78,1.93);
    art.path([start,end],.27,.061,'#769162');
    for(let i=0;i<6;i++){
      const [hx,hz]=porch.at(side*.73,.55+i*.246);
      art.rock(hx,hz,.105,.108,art.floor(hx,hz),'#587748',i);
    }
    art.uplight(...porch.at(side*.78,.65),2.25,4);
  }
}

export function* drawIsbAcademic(art:SiteArt,[wings,atrium,...annexes]:Building[]) {
  const outline=exterior(wings.p);
  const level=art.floor(...middle(outline));
  const base=Math.min(level,...outline.map(point=>art.floor(...point)))-.065;
  const top=level+2.08;
  art.prism(outline,base,top-base,stone,'#cfbfaa',wings.holes);
  roofEdge(art,outline,top,coping,.065);
  const faces=walls(art,outline);
  const front=faces.find(face=>face.point(.5,level)[0]>-1320.45&&face.nx>.9);
  if(front){
    const [x,,z]=front.point(.5,0);
    godrejPorch(art,front,art.floor(x,z));
  }
  for(const [index,face] of faces.entries()){
    if(face!==front)academicWindows(face,level,index,false);
    yield;
  }
  const courtyard=wings.holes?.[0];
  if(courtyard){
    roofEdge(art,courtyard,top,coping,.042);
    for(const [index,face] of walls(art,courtyard).entries()){
      academicWindows(face,level,index,true);
    }
  }

  const core=yard(art,-1328.48,-336.45,-angle);
  const crownY=level+3.28;
  const rotunda=oval(-1328.48,-336.45,1.96,1.96,36);
  art.prism(atrium.p,level-.12,2.22,stone,'#ad927c');
  art.prism(rotunda,level+1.36,1.91,stone,'#9e9481');
  roofEdge(art,rotunda,crownY,coping,.077);
  for(const [index,face] of walls(art,rotunda).entries()){
    for(const offset of [.18,.62,1.08,1.54]){
      face.panel(.15,.86,level+1.36+offset,level+1.58+offset,glazing[index%3],'glass',.026);
      if(index%3===0)face.panel(.24,.76,level+1.39+offset,level+1.54+offset,'#dfb878','lamp',.031);
    }
  }
  // A sloping radial crown around the blue-green central skylight.
  art.profile(-1328.48,-336.45,crownY,[[1.94,0],[1.41,.20],[.86,.30]],'#a39d89',36,'metal');
  art.dome(-1328.48,-336.45,.89,.17,crownY+.29,'#668282',false);
  for(let spoke=0;spoke<24;spoke++){
    const a=spoke*Math.PI/12;
    const start=core.at(1.93*Math.cos(a),1.93*Math.sin(a));
    const finish=core.at(.85*Math.cos(a),.85*Math.sin(a));
    art.beam([start[0],crownY+.024,start[1]],[finish[0],crownY+.334,finish[1]],.021,'#ded2b8');
    const hub=core.at(0,0);
    art.beam([finish[0],crownY+.35,finish[1]],[hub[0],crownY+.47,hub[1]],.011,'#a4b3a4');
  }
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
    coveredLink(art,core.at(1.74*u,1.74*v),core.at(3.19*u,3.19*v),level+1.23);
    // Only pave the exposed court between the rotunda and the wings.
    const walk:Ring=[core.at(2.5*u,2.5*v),core.at(2.98*u,(v<0?2.82:2.98)*v)];
    art.path(walk,.42,.072,pavers);
  }
  for(const u of [-1,1])for(const v of [-1,1]){
    const [tx,tz]=core.at(u*2.43,v*2.40);
    art.grade(oval(tx,tz,.52,.46,16,angle),.063,lawn);
    art.tree(tx,tz,.56,'#647e53');
    const [lx,lz]=core.at(u*2.64,v*1.49);
    poleLight(art,lx,lz,.39);
  }
  yield;

  // Offset the rooftop lanterns onto the four measured corner roofs.
  for(const [x,z] of [[-1332.06,-340.86],[-1324.08,-339.66],[-1333.30,-333.28],[-1325.35,-332.07]]){
    art.cylinder(x,z,.40,.047,top,'#baac92',20);
    for(let i=0;i<8;i++){
      const at=i*Math.PI/4;
      art.cylinder(x+Math.cos(at)*.33,z+Math.sin(at)*.33,.039,.36,top+.04,stone,6);
    }
    const ring=oval(x,z,.421,.421,24),hole=oval(x,z,.295,.295,24);
    art.prism(ring,top+.37,.071,coping,coping,[hole]);
    art.glow(x,z,top+.18,.85,1.55);
  }
  const arrays=[[-1332.25,-339.89,1.42,.39],[-1328.00,-340.60,1.66,.43],
    [-1328.00,-341.24,1.25,.33],[-1323.89,-340.29,.78,.42],
    [-1321.89,-334.63,2.84,.36],[-1321.91,-335.22,2.71,.34],[-1322.26,-334.18,2.00,.31],
    [-1333.12,-334.36,1.51,.40],[-1329.10,-332.65,1.20,.37],[-1324.82,-332.49,1.24,.37]];
  for(const [x,z,width,depth] of arrays)solarRow(art,x,z,width,depth,top+.042,angle);
  for(const annex of annexes){
    const y=art.floor(...middle(annex.p));
    art.prism(annex.p,y-.03,.54,'#b3a389','#a79784');
    roofEdge(art,annex.p,y+.51,coping,.045);
  }
}

export function solarRow(art:SiteArt,x:number,z:number,width:number,depth:number,y:number,heading:number) {
  const table=yard(art,x,z,-heading);
  const panels=Math.max(1,Math.floor(width/.145));
  const pitch=width/panels;
  for(let i=0;i<panels;i++){
    table.box((i+.5)*pitch-width/2,0,pitch-.015,depth,.019,y,'#424f54','metal');
  }
}

