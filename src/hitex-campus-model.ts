import { frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { yard, type Yard } from './heritage-district-kit';
import { smoothRoad } from './road-layout.mjs';
import { conventionOutline, dockRoad, forecourtLoop, guestApproach, hallRoad, hotelOutline,
  mainPool, poolCenter, poolDeck, precinctRoad } from './hitex-campus-survey';

const limestone='#cdc4b5',sandstone='#aa8a72',stone='#a79e8e',asphalt='#92968d';
const blueGlass='#678594',deepGlass='#536e7a',trim='#788482',warmGlass='#b5a184';
const foliage=['#718467','#6d815b','#788b68','#687e56'];

function frontYard(art:SiteArt,face:Wall,t=.5) {
  const [x,,z]=face.point(t,0);
  return yard(art,x,z,Math.atan2(-face.nx,face.nz));
}

function window(face:Wall,a:number,b:number,low:number,high:number,lit:boolean,depth=.045) {
  const sill=.019;
  face.panel(a-.008,b+.008,low-sill,high+.020,'#817f72','solid',depth-.010);
  face.panel(a,b,low,high,lit?warmGlass:blueGlass,lit?'lamp':'glass',depth);
  face.panel((a+b)/2-.002,(a+b)/2+.002,low,high,lit?'#a58f71':'#a5aaa1','solid',depth+.006);
  face.ledge(a-.006,b+.006,low-sill,low-.009,depth+.043,'#c1b8aa');
}

function shelteredDropoff(art:SiteArt,q:Yard,width:number,reach:number,deck:number,glazed:boolean) {
  q.box(0,reach*.48,width,reach,.084,deck,'#7d918f',glazed?'glass':'metal');
  q.box(0,reach-.032,width+.045,.075,.102,deck-.028,'#bfc4b9','metal');
  for(const side of [-1,1]){
    const u=side*width*.42,ground=q.grade(u,reach*.87);
    q.box(u,reach*.87,.147,.164,deck-ground,ground,'#a4a79c');
    art.beam(q.point(u,reach*.87,deck-.38),q.point(u,reach*.44,deck),.070,'#929d99');
    q.box(u*.62,reach*.63,.22,.052,.022,deck-.029,'#ebcca0','lamp');
    art.glow(...q.at(u*.62,reach*.67),deck-.18,3.85,4.1);
  }
  const count=Math.max(5,Math.round(width/.34));
  for(let i=0;i<=count;i++){
    const u=width*(i/count-.5);
    art.beam(q.point(u,.035,deck+.083),q.point(u,reach,deck+.083),.027,trim);
  }
  for(const v of [.12,reach*.43,reach*.72])
    art.beam(q.point(-width/2,v,deck+.083),q.point(width/2,v,deck+.083),.027,trim);
}

function* conventionCentre(art:SiteArt) {
  const q=yard(art,-972.78,-763.67,.326);
  const y=q.grade(6.7,5.7),top=y+1.93;
  const faces=walls(art,conventionOutline),west=edgeFacing(faces,-1,-.24),south=edgeFacing(faces,-.27,1);
  const east=edgeFacing(faces,1,.33);
  art.prism(conventionOutline,y-.55,top-y+.55,limestone,'#c4c2b3');
  roofEdge(art,conventionOutline,top+.027,'#9fa49b',.091);
  for(const [index,face] of faces.entries()){
    const n=Math.max(1,Math.round(face.length/.43));
    face.ledge(0,1,y+.47,y+.533,.064,'#797f78');
    face.ledge(0,1,top-.205,top-.146,.075,'#a7aba2');
    for(let i=0;i<n;i++){
      const a=(i+.050)/n,b=(i+.94)/n;
      if(face===west||face===south){
        const pier=i%9===0||face===west&&i<3;
        if(pier){
          face.ledge(a,b,y-.20,top-.212,.13,index%2?sandstone:'#b29a86');
          for(let tier=0;tier<9;tier++)
            face.panel(a,b,y-.12+tier*.203,y-.107+tier*.203,'#907966','solid',.136);
        }else{
          const lit=i%4!==3;
          face.panel(a,b,y+.090,y+.442,lit?warmGlass:deepGlass,lit?'lamp':'glass',.026);
          face.panel(a,b,y+.600,y+1.29,lit?'#b09d86':blueGlass,lit?'lamp':'glass',.030);
          face.panel(a,b,y+1.336,top-.234,blueGlass,'glass',.030);
          face.ledge(a,a+.018/n,y+.04,top-.19,.066,'#8a958e');
          face.panel(a,b,y+.895,y+.923,trim,'solid',.071);
        }
      }else if(face===east&&i>1&&i<n-2){
        face.panel(a,b,y-.058,y+.597,i%3===0?'#6f7773':'#92988f','metal',.037);
        for(let line=0;line<5;line++)
          face.panel(a,b,y+.035+line*.102,y+.050+line*.102,'#a5aba2','solid',.047);
        if(i%3===2)face.ledge(a,b,y+.72,y+.768,.23,'#8c9693');
      }else{
        face.panel(a,b,y+.16,top-.295,i%3===0?'#b7ad9e':'#c8beac','solid',.019);
        if(i%4===0)face.panel(a,b,y+1.435,y+1.541,'#7e8a84','metal',.026);
      }
    }
    yield;
  }

  // Three arrays of blue photovoltaic panels are visible on the current hall roof.
  for(const [group,[x,width]] of [[2.47,1.80],[5.64,2.86],[10.5,2.08]].entries()){
    for(let column=0;column<Math.round(width/.34);column++)for(let row=0;row<(group===0&&column<2?6:13);row++){
      const u=x-width/2+column*.34,v=1.14+row*.675;
      q.box(u,v,.307,.629,.025,top+.035,(row+column)%5===0?'#526c7d':'#445a69','glass');
      q.box(u,v,.291,.015,.012,top+.058,'#788d97','metal');
    }
    yield;
  }
  const roof=frame(conventionOutline);
  for(const [u,v] of [[-4.64,-1.85],[-2.87,2.63],[1.08,2.74],[5.30,2.84]]){
    equipment(art,roof,u,v,.63,.44,top+.015,.15);
  }
  const gate=frontYard(art,west,.29);
  shelteredDropoff(art,gate,3.36,1.17,y+1.54,true);
  for(let i=0;i<3;i++){
    const v=1.16+i*.113;
    art.grade(gate.rectangle(0,v,3.55+i*.20,.117),.108-i*.023,'#c0b7a8');
  }
  const tower=frontYard(art,west,.60);
  tower.box(0,.076,1.67,.25,2.05,y-.125,sandstone);
  const sign=edgeFacing(walls(art,tower.rectangle(0,.076,1.67,.25)),west.nx,west.nz);
  for(let i=0;i<5;i++){
    const u=(i-2)*.047,levels=3-Math.abs(i-2);
    for(let j=0;j<levels;j++)tower.box(u,.209,.036,.022,.035,y+1.59+(j-(levels-1)/2)*.046,'#d6c28f','lamp');
  }
  word(sign,'HYDERABAD',.5,y+1.38,.033,'#f3e5ce',false,.026,'lamp');
  word(sign,'INTERNATIONAL',.5,y+1.21,.028,'#f3e5ce',false,.026,'lamp');
  word(sign,'CONVENTION CENTRE',.5,y+1.05,.021,'#f3e5ce',false,.026,'lamp');
  art.uplight(...tower.at(0,.47),3.8,4.0);
  for(const t of [.13,.49,.82]){
    const [x,,z]=south.point(t,y,.55);
    art.glow(x,z,y+.91,4.0,3.8);
  }
}

function* novotel(art:SiteArt) {
  const y=art.floor(-980.12,-753.98),top=y+2.58;
  const faces=walls(art,hotelOutline);
  const north=edgeFacing(faces,-.23,-1),garden=faces[3];
  art.prism(hotelOutline,y-.54,top-y+.54,'#c5bdae','#b7b3a6');
  roofEdge(art,hotelOutline,top+.023,'#d1c7b8',.090);
  for(const [index,face] of faces.entries()){
    const bays=Math.max(2,Math.round(face.length/.361)),gap=face.length>3&&index!==3;
    for(let i=0;i<bays;i++){
      const a=(i+.16)/bays,b=(i+.81)/bays;
      const stair=gap&&i===Math.floor(bays*.52);
      if(stair){
        face.panel(a,b,y+.47,top-.18,'#7f8882','glass',.027);
        for(let step=0;step<5;step++)
          face.panel(a,b,y+.55+step*.345,y+.573+step*.345,'#aba799','solid',.035);
      }else for(let level=0;level<6;level++){
        const low=y+.485+level*.328;
        window(face,a,b,low,low+.198,(i*7+level*11+index*3)%13<7);
      }
      if(i%3!==2){
        face.panel(a,b,y+.015,y+.36,i%4===1?warmGlass:deepGlass,i%4===1?'lamp':'glass',.023);
        face.ledge(a-.015/bays,a+.015/bays,y-.10,y+.381,.077,stone);
      }
    }
    face.ledge(0,1,y+.407,y+.438,.077,'#b7aea0');
    yield;
  }
  for(const [x,z,wide,orientation] of [[-984.34,-752.35,.71,-.48],[-982.61,-753.27,.47,-.48],[-977.69,-751.34,1.02,-Math.PI/2]]){
    const panel=yard(art,x,z,orientation);
    panel.box(0,0,wide,.52,.15,top,'#a4a69b','metal');
    for(let i=0;i<4;i++)panel.box(0,(i-1.5)*.092,wide*.85,.042,.023,top+.151,'#788585','metal');
  }
  for(const face of [north,garden]){
    const signBase=top+.029,center=face===north?.62:.50;
    const cell=Math.min(.059,face.length*.61/27),half=cell*15/face.length;
    face.ledge(center-half,center+half,signBase,signBase+.288,.052,'#8a958e');
    word(face,'NOVOTEL',center,signBase+.145,cell,'#f5eae0',false,.065,'lamp');
  }
  const gate=frontYard(art,north,.50);
  shelteredDropoff(art,gate,2.26,.89,y+.61,false);
  art.grade(gate.rectangle(0,.61,2.72,1.26),.074,'#b9ab99');
  for(const u of [-1.36,-1.04,.93,1.24]){
    const p=gate.at(u,1.0),ground=art.floor(...p);
    art.cylinder(...p,.023,.69,ground,'#9b9e93',7);
    gate.box(u+.084,1.0,.168,.020,.088,ground+.51,u<0?'#a66b73':'#678780');
  }
  const link=yard(art,-975.98,-752.39,.31),linkBase=link.grade(0,0);
  link.box(0,0,2.68,.88,.66,linkBase-.10,'#ad9d88');
  link.box(0,0,2.73,.91,.082,linkBase+.566,'#b2b1a3','metal');
  const linkFaces=walls(art,link.rectangle(0,0,2.68,.88));
  for(const face of [linkFaces[0],linkFaces[2]])for(let i=0;i<8;i++){
    face.panel((i+.085)/8,(i+.925)/8,linkBase+.04,linkBase+.491,i%3===1?deepGlass:warmGlass,
      i%3===1?'glass':'lamp',.019);
  }
  art.glow(...link.at(0,-.50),linkBase+.36,2.4,3.3);
  yield* poolside(art);
}

function* poolside(art:SiteArt) {
  art.grade(poolDeck,.032,'#bdac97');
  art.grade(mainPool,.063,'#559896');
  art.path([...mainPool,mainPool[0]],.112,.068,'#d2c5ae');
  const kidPool=oval(-985.08,-750.85,.30,.34,24);
  art.grade(kidPool,.062,'#70aaa2');
  art.path([...kidPool,kidPool[0]],.079,.068,'#d4c7b5');
  const q=yard(art,...poolCenter,.16);
  for(let i=0;i<6;i++){
    const v=.49+i*.105;
    art.path([q.at(-.72+i*.108,v),q.at(-.23+i*.104,v+.045)],.018,.067,'#74aaa5');
  }
  for(const [i,p] of [[-985.36,-749.51],[-982.02,-751.48],[-981.62,-751.18],[-981.39,-750.95]].entries()){
    const [x,z]=p,y=art.floor(x,z);
    art.rock(x,z,.32+i*.028,.33+i*.035,y+.068,i%2?'#af9679':'#998c75',i*.7);
  }
  const seats=yard(art,-984.07,-748.98,.16);
  for(let i=0;i<8;i++){
    const u=(i-3.5)*.257,y=seats.grade(u,0)+.048;
    seats.box(u,0,.146,.301,.049,y,'#8c7860');
    seats.box(u,.003,.121,.266,.035,y+.05,'#ded3b9');
    seats.box(u,-.11,.123,.067,.046,y+.078,i%3===1?'#65969a':'#e5d9be');
    if(i%3===1){
      const [x,z]=seats.at(u,.12);
      art.cylinder(x,z,.017,.39,y,'#a88f6c',6);
      art.cylinder(x,z,.217,.107,y+.354,'#ded6c3',9,.027);
      art.lamp(x,z,y+.056);
    }
  }
  for(const p of [[-985.56,-750.02],[-985.41,-748.91],[-983.45,-748.38],[-981.57,-749.17],[-982.39,-751.85]]){
    art.tree(p[0],p[1],1.02,'#6e8b63',true);
  }
  for(const [x,z] of [[-984.76,-749.72],[-982.88,-750.01],[-982.37,-751.01]]){
    const y=art.floor(x,z);
    art.box(x,z,.091,.080,.024,y+.072,'#829ebe',0,'accent-lamp');
    art.glow(x,z,y+.18,1.16,1.43);
  }
  yield;
}

function parkedCar(art:SiteArt,q:Yard,u:number,v:number,color:string) {
  const y=q.grade(u,v)+.102;
  q.box(u,v,.169,.373,.092,y,'#585c56');
  q.box(u,v,.170,.351,.065,y+.040,color);
  q.box(u,v-.018,.140,.190,.064,y+.097,'#6e8185','glass');
  q.box(u,v-.164,.09,.025,.018,y+.075,'#c6bcaa');
}

function* parking(art:SiteArt,q:Yard,width:number,rows:number) {
  const n=Math.floor(width/.293);
  for(let row=0;row<rows;row++){
    const v=(row-(rows-1)/2)*1.14;
    art.grade(q.rectangle(0,v,width+.20,.65),.071,'#9f9f93');
    art.path([q.at(-width/2,v+.27),q.at(width/2,v+.27)],.027,.106,'#d3cdb6');
    for(let i=0;i<=n;i++){
      const u=width*(i/n-.5);
      art.path([q.at(u,v-.276),q.at(u,v+.27)],.017,.107,'#d3cdb6');
      if(i<n&&(i*11+row*7)%9<5)parkedCar(art,q,u+width/n*.51,v-.005,
        ['#bfc5b9','#76878c','#aaa099','#a67f73','#67776e'][(i+row)%5]);
    }
    poleLight(art,...q.at(row%2===0?-width*.53:width*.53,v+.27),.84);
    yield;
  }
}

function plantedIsland(art:SiteArt,outline:Ring) {
  art.grade(outline,.127,'#b2a48f');
  const [x,z]=middle(outline),inner=outline.map(([a,b])=>[x+(a-x)*.88,z+(b-z)*.85] as [number,number]);
  art.grade(inner,.142,'#788663');
}

function* campusGrounds(art:SiteArt) {
  for(const [points,width] of [[guestApproach,.65],[precinctRoad,.65],[hallRoad,.78],[dockRoad,.62],[forecourtLoop,.62]] as const){
    const smooth=smoothRoad(points,width);
    art.path(smooth,width+.24,.075,'#b5b3a5');
    art.path(smooth,width,.093,asphalt);
  }
  const loop=yard(art,-978.06,-757.34,.287);
  for(const [u,v,width,depth] of [[1.32,-1.13,3.14,.64],[-.02,1.32,3.53,.64],[-2.36,.66,1.34,.74]]){
    art.grade(loop.rectangle(u,v,width,depth),.068,'#ae9b8b');
    for(let i=0;i<Math.round(width/.22);i++){
      const x=u-width/2+i*.22;
      art.path([loop.at(x,v-depth*.48),loop.at(x,v+depth*.48)],.014,.070,'#bdae9e');
    }
    art.path([loop.at(u-width/2,v),loop.at(u+width/2,v)],.014,.070,'#bdae9e');
  }
  plantedIsland(art,oval(...loop.at(0,0),2.11,.68,26,loop.angle));
  const islands=[[-986.59,-760.18,.64],[-980.65,-758.26,.41]] as const;
  for(const [x,z,r] of islands){
    plantedIsland(art,oval(x,z,r,r,20));
    art.tree(x,z,r*1.12+.25,'#748860',false);
  }
  for(const [i,u] of [-1.68,-1.17,-.63,-.05,.56,1.12,1.68].entries()){
    const p=loop.at(u,i%2===0?-.15:.16);
    art.tree(...p,.72+(i%3)*.12,foliage[i%4],i%2===0);
  }
  yield* parking(art,yard(art,-980.32,-761.13,.27),6.70,3);
  yield* parking(art,yard(art,-984.44,-756.66,.30),4.34,2);

  const guestGate=yard(art,-988.13,-758.83,-.71),guestY=guestGate.grade(0,0);
  guestGate.box(0,0,.47,.31,.39,guestY,'#ac9e8b');
  guestGate.box(0,0,.53,.38,.059,guestY+.39,'#8e9891','metal');
  guestGate.box(0,-.164,.30,.023,.176,guestY+.13,warmGlass,'lamp');
  art.glow(...guestGate.at(0,-.24),guestY+.31,1.65,2.1);

  const approach=yard(art,-973.46,-747.28,.29);
  art.grade(approach.rectangle(0,0,1.62,1.12),.079,'#b5a897');
  const gateY=approach.grade(0,0);
  approach.box(.46,-.27,.39,.52,.44,gateY,'#b9ae98');
  approach.box(.46,-.27,.47,.60,.095,gateY+.44,'#8e9890','metal');
  approach.box(.452,.004,.28,.021,.19,gateY+.159,warmGlass,'lamp');
  for(let i=0;i<5;i++){
    const offset=(i-2)*.157;
    art.path([approach.at(offset,-.16),approach.at(offset,.25)],.053,.109,'#cfc8b8');
  }
  const dock=yard(art,-959.51,-753.9,.32);
  for(const [i,v] of [-2.40,-1.10,.23,1.55].entries()){
    const x=.54+i*.027,y=dock.grade(x,v)+.105;
    dock.box(x,v,.26,.59,.245,y,'#a9aa9e','metal');
    dock.box(x,v+.343,.241,.21,.189,y,'#838f89');
    dock.box(x,v+.451,.203,.022,.081,y+.104,blueGlass,'glass');
  }
  for(const [x,z] of [[-989.09,-758.15],[-984.22,-759.29],[-975.53,-758.44],[-975.62,-746.98],
    [-973.85,-744.83],[-970.19,-749.16],[-965.67,-748.29],[-961.02,-747.22],[-955.01,-748.65]] as const){
    poleLight(art,x,z,.81);
  }
  yield;

  const lawn:Ring=[[-981.93,-748.65],[-980.79,-749.51],[-978.91,-748.79],[-976.64,-748.33],
    [-976.46,-747.20],[-977.82,-746.49],[-979.70,-746.94],[-981.21,-747.75]];
  const garden:Ring=[[-991.78,-752.35],[-990.37,-754.04],[-988.86,-752.82],[-987.31,-751.95],
    [-986.05,-749.66],[-988.10,-748.15],[-990.31,-748.43],[-992.22,-750.46]];
  art.grade(lawn,.028,'#85936f');
  art.grade(garden,.028,'#81916f');
  const footpaths:Ring[]=[
    [[-992.33,-752.24],[-990.63,-751.09],[-989.20,-750.12],[-987.70,-750.06],[-985.90,-749.30],[-984.70,-748.81]],
    [[-981.98,-748.49],[-980.9,-748.05],[-978.92,-747.57],[-977.18,-747.74],[-975.50,-748.37]],
    [[-976.75,-747.77],[-975.91,-746.66],[-975.32,-745.37],[-974.70,-744.30],[-973.63,-743.69]],
  ];
  for(const path of footpaths)art.path(smoothRoad(path,.36),.22,.053,'#bdaf96');
  for(const [i,[x,z]] of [[-990.22,-752.04],[-988.67,-751.05],[-987.84,-748.92],[-990.21,-749.03],
    [-988.74,-752.13],[-986.73,-749.33],[-981.84,-747.53],[-980.54,-747.35],[-979.42,-747.13],
    [-978.1,-747.33],[-977.02,-746.96],[-976.23,-746.53],[-975.81,-745.48],[-975.03,-744.74],
    [-984.30,-747.82],[-983.54,-747.76],[-985.14,-747.93],[-987.00,-748.51],[-989.33,-748.43]].entries()){
    art.tree(x,z,.69+(i%4)*.15,foliage[i%4],i%3===0);
    if(i%3===1)art.uplight(x+.30,z-.09,2.3,2.2);
  }
}

export const campusVenueBuilders={
  'venue:hicc':conventionCentre,
  'venue:novotel':novotel,
  'venue:hitexGrounds':campusGrounds,
};
