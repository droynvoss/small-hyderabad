import { yard, type Yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const stone='#d0c7b2',ivory='#e2dfd0',path='#b8b6a5',green='#4c7144',glass='#54747a';
const grass='#678650',asphalt='#7c8781';

function rounded(q:Yard,u:number,v:number,w:number,d:number,r:number):Ring {
  const corners=[[w/2-r,d/2-r],[-w/2+r,d/2-r],[-w/2+r,-d/2+r],[w/2-r,-d/2+r]];
  return corners.flatMap(([x,z],i)=>Array.from({length:6},(_,j)=>{
    const a=(i+j/5)*Math.PI/2;
    return q.at(u+x+r*Math.cos(a),v+z+r*Math.sin(a));
  }));
}

function walk(art:SiteArt,q:Yard,points:MapPoint[],w=.27,color=path) {
  art.path(points.map(([u,v])=>q.at(u,v)),w,.095,color);
}

function clippedGarden(art:SiteArt,q:Yard,u:number,v:number,w:number,d:number,seed:number) {
  art.grade(rounded(q,u,v,w,d,Math.min(w,d)*.26),.091,green);
  for(let i=0;i<Math.ceil(w/.55);i++){
    const a=u+Math.min(w*.42,-w*.42+i*.49),b=v+Math.sin(i*2.15+seed)*d*.24;
    const [x,z]=q.at(a,b),r=Math.min(w*.22,d*.41,.12+Math.abs(Math.sin(i+seed))*.13);
    art.rock(x,z,r,.09+r*.37,art.floor(x,z)+.095,['#436e45','#54794a','#748c4d','#587c4e'][(i+seed)%4]);
    if(i%3===0)art.rock(x+.041,z,r*.56,.058,art.floor(x,z)+.19,seed%2?'#ad6576':'#cfa77c');
  }
}

function campusWall(art:SiteArt,a:MapPoint,b:MapPoint,ivy=false) {
  const dx=b[0]-a[0],dz=b[1]-a[1],pieces=Math.ceil(Math.hypot(dx,dz)/.74);
  for(let i=0;i<pieces;i++){
    const x=a[0]+dx*i/pieces,z=a[1]+dz*i/pieces,u=x+dx/pieces,v=z+dz/pieces;
    const y=art.floor(x,z),h=art.floor(u,v);
    art.beam([x,y+.135,z],[u,h+.135,v],.26,'#b4a48a',.106);
    art.beam([x,y+.273,z],[u,h+.273,v],.045,'#d7c8a9',.135);
    art.beam([x,y+.407,z],[u,h+.407,v],.026,'#535c53',.027);
    for(let j=0;j<5;j++){
      const t=j/5,level=y+(h-y)*t;
      art.box(x+(u-x)*t,z+(v-z)*t,.018,.021,.14,level+.279,'#58635a');
    }
    if(ivy&&i%4===1)art.rock(x,z,.145,.30,y+.076,'#597247',i*.54,'canopy');
  }
}

function court(art:SiteArt,q:Yard,u:number,v:number,w:number,d:number,kind:'tennis'|'basketball'|'football') {
  const outer=q.rectangle(u,v,w,d),inside=q.rectangle(u,v,w*.86,d*.86);
  const sport=kind==='tennis'?'#71885b':kind==='basketball'?'#9b6e61':'#49774d';
  art.grade(outer,.081,'#7a8c69');
  art.grade(q.rectangle(u,v,w*.95,d*.94),.088,sport);
  art.path([...inside,inside[0]],.026,.105,'#e2dcbf');
  walk(art,q,[[u-w*.43,v],[u+w*.43,v]],.028,'#e4dfc5');
  if(kind==='tennis'){
    for(const side of [-1,1]){
      walk(art,q,[[u-w*.31,v+side*d*.24],[u+w*.31,v+side*d*.24]],.022,'#d9dbc3');
      walk(art,q,[[u+side*w*.31,v-d*.43],[u+side*w*.31,v+d*.43]],.022,'#d9dbc3');
      q.box(u+side*w*.44,v,.035,.036,.105,q.grade(u+side*w*.44,v)+.095,'#687473');
    }
    const y=q.grade(u,v)+.159;
    art.beam(q.point(u-w*.43,v,y),q.point(u+w*.43,v,y),.026,'#72837c');
  }else{
    const ring=oval(...q.at(u,v),w*.13,w*.13,24);
    art.path([...ring,ring[0]],.024,.104,'#dedcc1');
    for(const s of [-1,1]){
      const mark=q.rectangle(u,v+s*d*.328,w*.34,d*.18);
      art.path([...mark,mark[0]],.022,.104,'#dedcc1');
      const z=v+s*d*.46,y=q.grade(u,z)+.095;
      if(kind==='football'){
        for(const x of [u-w*.12,u+w*.12])q.box(x,z,.031,.031,.151,y,'#dbd6c0');
        q.box(u,z,w*.24,.03,.031,y+.139,'#dbd6c0');
      }else{
        q.box(u,z,.041,.045,.22,y,'#686e65');
        q.box(u,z-s*.035,.20,.024,.09,y+.175,'#dbd6c0');
      }
    }
  }
}

function roomFacade(art:SiteArt,ring:Ring,y:number,h:number,floors:number,base:string,trim:string,dense=false) {
  art.prism(ring,y-.11,h+.11,base,trim);
  const faces=walls(art,ring);
  for(const face of faces){
    const count=Math.max(1,Math.round(face.length/(dense?.41:.55)));
    for(let level=0;level<floors;level++){
      const bottom=y+h*level/floors,step=h/floors;
      for(let i=0;i<count;i++){
        const lit=(i*7+level*3)%13<3;
        const a=(i+(dense?.075:.19))/count,b=(i+(dense?.925:.79))/count;
        face.panel(a,b,bottom+step*.24,bottom+step*.82,'#b0b4aa','metal',.018);
        face.panel(a+.016/count,b-.016/count,bottom+step*.29,bottom+step*.76,
          i%3?'#536f73':'#5f7d7e','glass',.023);
        if(lit)face.panel(a+.025/count,b-.025/count,bottom+step*.31,bottom+step*.74,'#d9bc81','window-light',.024);
        if(count>4)face.panel((a+b)*.5-.012/count,(a+b)*.5+.012/count,
          bottom+step*.29,bottom+step*.76,'#a7aaa0','metal',.028);
      }
      if(dense)face.ledge(.002,.998,bottom+step*.88,bottom+step*.96,.073,trim);
    }
  }
  roofEdge(art,ring,y+h+.033,trim,.052);
  return faces;
}

function roofPlant(art:SiteArt,q:Yard,u:number,v:number,w:number,d:number,y:number) {
  q.box(u,v,w+.17,d+.17,.049,y,'#adb1a8');
  q.box(u,v,w,d,.125,y+.041,'#929d99','metal');
  for(const x of [-w*.26,w*.25]){
    const [a,b]=q.at(u+x,v);
    art.cylinder(a,b,Math.min(w*.16,d*.34),.026,y+.171,'#737e7b',10);
  }
}

export function* amityAerocity(art:SiteArt) {
  const q=yard(art,-269.40,1781.31,-.006),y=q.grade(0,0),roof=y+2.57;
  const first=rounded(q,-2.46,0,5.58,7.36,.49),second=rounded(q,2.78,.04,4.62,7.37,.44);
  art.grade(q.rectangle(-.12,3.84,9.97,1.76),.075,path);
  roomFacade(art,first,y,2.57,6,'#d6d7cb','#dfded1',true);
  roomFacade(art,second,y,2.57,6,'#ced2c7','#e4e0d1',true);
  const bridge=q.rectangle(.32,.03,2.02,7.27);
  art.prism(bridge,y+1.92,.66,'#acb6ad',ivory);
  const front=walls(art,bridge)[2];
  front.panel(.02,.98,y+2.06,y+2.38,glass,'glass',.029);
  for(let i=0;i<11;i++)
    front.panel((i+.13)/11,(i+.29)/11,y+2.06,y+2.39,'#dddacd','metal',.039);
  q.box(.40,3.57,2.12,.32,.115,y+2.47,'#e6e0d1');
  q.box(.38,1.18,.63,3.90,.052,roof+.055,'#697c77','glass');
  for(let i=0;i<16;i++)q.box(.38,-.59+i*.233,.68,.028,.049,roof+.068,'#c0c1b3');
  const face=edgeFacing(walls(art,first),0,1);
  word(face,'AMITY',.52,y+2.68,.092,'#eee9d8',false,.048,'lamp');
  for(const [u,v] of [[-2.34,.42],[-3.81,-2.24],[1.81,-1.36],[3.69,1.41]])roofPlant(art,q,u,v,.78,.41,roof+.040);
  const plazaY=q.grade(.25,3.93)+.10;
  for(let i=0;i<4;i++)q.box(.24,3.78+i*.08,2.17,.13,.045,plazaY+i*.021,'#cbc2ac');
  for(const u of [-2.54,2.43]){
    clippedGarden(art,q,u,4.41,3.92,.37,Math.round(u+6));
    for(const v of [3.77,4.92])if(u<0||v>4)art.tree(...q.at(u+1.13,v),.81,'#5e7a43',true,'canopy');
  }
  yield;

  const rear=yard(art,-271.30,1765.13,-.007),base=rear.grade(0,0);
  const dorm=rear.rectangle(0,-1.81,6.48,2.76),lab=rear.rectangle(.04,1.76,6.55,2.20);
  for(const ring of [dorm,lab]){
    const faces=roomFacade(art,ring,base,2.22,5,'#afbab9','#d0cdc0',true);
    for(const f of faces){
      for(let i=1;i<Math.ceil(f.length/.30);i++){
        const t=i/Math.ceil(f.length/.30);
        f.panel(t-.008,t+.008,base+.10,base+2.17,
          ['#c1c5bb','#4d6269','#a66e54','#ad9580'][i%4],'metal',.079);
      }
    }
  }
  const atrium=rear.rectangle(-2.62,0,1.14,2.43);
  art.prism(atrium,base-.06,2.06,'#627c7c','#adb6b2');
  for(let i=0;i<4;i++)rear.box(-2.63,-.04,1.17,2.40,.055,base+.37+i*.41,'#aa7159');
  for(const u of [-1.57,1.67])for(const v of [-1.74,1.74])roofPlant(art,rear,u,v,.74,.44,base+2.23);
  const annex=rear.rectangle(-6.83,-.97,3.75,4.05);
  roomFacade(art,annex,rear.grade(-6.83,-.97),1.16,3,'#d1cebf','#c8c6b6');
  for(let i=0;i<5;i++)rear.box(-8.36+i*.61,1.43,.32,.74,.09,rear.grade(-8.36+i*.61,1.43)+.08,'#63826a');

  art.grade(rear.rectangle(-.10,7.62,7.84,6.88),.078,'#7e8c5f');
  for(const side of [-1,1])walk(art,rear,[[-3.92,7.62-side*3.44],[3.81,7.62+side*3.44]],.24);
  walk(art,rear,[[-12.95,4.41],[-5.05,4.41],[4.31,4.41],[4.31,11.47]],.55);
  walk(art,rear,[[-5.12,-4.35],[-5.12,22.00],[12.00,22.00]],.52);
  court(art,rear,-12.23,8.21,4.08,3.95,'tennis');
  court(art,rear,-7.76,8.19,4.19,3.95,'basketball');
  court(art,rear,-10.00,12.07,8.48,3.22,'football');
  art.grade(rear.rectangle(-9.8,18.18,8.51,8.55),.063,'#778858');
  for(const u of [-13.70,-5.54])for(let n=0;n<9;n++){
    const v=6.03+n*1.8;
    if(n%2===0)art.tree(...rear.at(u,v),.56+n*.018,'#557c4b',false,'canopy');
    if(n%3===0)poleLight(art,...rear.at(u+.38,v),.63);
  }
  yield;

  const fence:MapPoint[]=[[-285,1788.50],[-285.01,1760.91],[-264.02,1760.43],[-256.11,1760.54],[-256.22,1788.07]];
  for(let i=1;i<fence.length;i++)campusWall(art,fence[i-1],fence[i],i===1);
  for(const [a,b] of [[-285,-275.54],[-272.70,-260.02],[-257.49,-256.22]]){
    campusWall(art,[a,1788.56],[b,1788.47],true);
    const center=(a+b)*.5;
    clippedGarden(art,q,center+269.40,6.58,b-a-.17,.43,5);
  }
  for(const [x,w] of [[-274.13,2.77],[-258.80,2.41]]){
    const gate=yard(art,x,1788.11),ground=gate.grade(0,0);
    art.grade(gate.rectangle(0,1.72,w+.42,4.02),.080,path);
    for(const u of [-w*.43,w*.43]){
      gate.box(u,0,.074,.083,.63,ground+.05,'#969e91');
      art.surface([gate.point(u-.45,-.56,ground+.60),gate.point(u+.50,-.56,ground+.55),
        gate.point(u+.50,.51,ground+.52),gate.point(u-.43,.56,ground+.71)],ivory);
      gate.box(u,-.64,.49,.50,.26,ground+.071,stone);
    }
    walk(art,gate,[[0,-2.10],[0,3.47]],w*.71);
  }
  art.grade([[-264.14,1761.6],[-256.4,1761.18],[-256.35,1786.3],[-260.1,1785.3],[-263.3,1777.2],
    [-264.77,1771.03]],.028,'#a39a7b');
  art.path([[-263.4,1761.17],[-264.7,1766.89],[-264.27,1775.22],[-260.35,1778.49],[-259.0,1782.12],[-258.85,1786.82]],.43,.071,'#b9aa8a');
  for(let i=0;i<27;i++){
    const x=-263.1+(i%5)*1.28,z=1762.52+Math.floor(i/5)*2.40+.24*Math.sin(i*5.06);
    if(i%4===2)art.tree(x,z,.43+(i%7)*.036,'#688151',false,'canopy');
    else art.rock(x,z,.22+(i%4)*.05,.095,art.floor(x,z)+.071,i%3?'#808358':'#968f6e',i);
  }
  for(const [u,v] of [[-2.93,5.24],[2.22,5.33],[-3.01,6.43],[3.56,6.1]])poleLight(art,...q.at(u,v),.40);
  for(let i=0;i<11;i++)clippedGarden(art,q,-4.93+i*.92,5.86,.74,.48,i);
}

function hotelBoundary(art:SiteArt,q:Yard,a:MapPoint,b:MapPoint,ornamental:boolean) {
  const du=b[0]-a[0],dv=b[1]-a[1],length=Math.hypot(du,dv),bays=Math.ceil(length/.88);
  const along=(t:number,y:number)=>q.point(a[0]+du*t,a[1]+dv*t,q.grade(a[0]+du*t,a[1]+dv*t)+y);
  const plinth=ornamental?.13:.28,top=ornamental?.35:.40;
  for(let i=0;i<bays;i++){
    const t=i/bays,end=(i+1)/bays;
    art.beam(along(t,plinth*.5),along(end,plinth*.5),plinth,'#9a8a72',.13);
    art.beam(along(t,plinth+.016),along(end,plinth+.016),.036,'#c6b69b',.16);
    art.beam(along(t,top),along(end,top),.025,ornamental?'#5e6557':'#a9957a',ornamental?.025:.13);
    const [x,y,z]=along(t,0);
    art.box(x,z,.18,.17,top+.045,y,'#a7957a',q.angle);
    art.box(x,z,.21,.20,.044,y+top+.036,'#d4c1a3',q.angle);
    if(ornamental)for(let j=1;j<8;j++){
      const [x,y,z]=along((i+j/8)/bays,plinth+.025);
      art.box(x,z,.013,.015,top-plinth-.024,y,'#545e54');
    }
  }
}

function novotelApproach(art:SiteArt,q:Yard) {
  // Follow the planted plot edges on the orthophoto. The public arrival drive
  // enters from its east junction and the smaller service entry faces north.
  for(const [a,b,ornamental] of [
    [[-11.54,-4.97],[-10.99,8.36],false],
    [[-10.99,8.36],[-10.25,9.12],true],
    [[-10.25,9.12],[7.95,8.89],true],
    [[7.95,8.89],[8.76,8.61],true],
    [[8.76,8.61],[8.80,4.79],true],
    [[8.64,3.11],[8.08,-5.83],false],
    [[8.08,-5.83],[-6.93,-5.43],false],
    [[-8.27,-5.37],[-11.09,-5.25],false],
    [[-11.09,-5.25],[-11.54,-4.97],false],
  ] satisfies [MapPoint,MapPoint,boolean][])hotelBoundary(art,q,a,b,ornamental);

  const gate=yard(art,...q.at(8.74,3.95),q.turn),ground=gate.grade(0,0);
  const brick='#8b5d4e',warmStone='#b8a68a';
  for(const side of [-1,1]){
    const v=side*.83,y=gate.grade(0,v);
    gate.box(0,v,.32,.30,.69,y,brick);
    gate.box(.075,v+.045*side,.29,.26,.743,y,'#a87862');
    gate.box(0,v,.35,.32,.051,y+.65,warmStone);
    for(const u of [-.072,.164])gate.box(u,v,.020,.307,.50,y+.13,'#815549');
    gate.box(-.16,v+.28*side,.31,.55,.21,y,'#aa8a73');
  }
  for(const u of [-.10,.095])gate.box(u,0,.088,1.81,.082,ground+.644,brick);
  for(let i=0;i<10;i++){
    gate.box(0,-.75+i*.165,.286,.053,.041,ground+.728,'#a87862');
    if(i%3===1){
      const v=-.75+i*.165;
      gate.box(0,v,.043,.036,.022,ground+.63,'#f6e2b8','lamp');
      const [x,z]=gate.at(0,v);
      art.glow(x,z,ground+.59,1.2,4.4);
    }
  }
  const sign=gate.rectangle(.31,1.29,.13,.66),signY=gate.grade(.31,1.29);
  art.prism(sign,signY+.045,.46,'#264b66','#c5bba3');
  const face=edgeFacing(walls(art,sign),Math.cos(q.turn),Math.sin(q.turn));
  word(face,'NOVOTEL',.5,signY+.336,.019,'#f0e6ca',false,.022,'lamp');
  word(face,'AIRPORT',.5,signY+.242,.019,'#e9e3cf');
  gate.box(.24,1.29,.28,.73,.048,signY,'#c1b39c');

  // The terrazzo arrival strip follows the mapped service road and widens
  // into a drop-off court in front of the canopy.
  walk(art,q,[[.84,4.74],[4.55,4.39],[8.56,3.99],[9.48,3.90]],.97,'#a6a398');
  art.grade([q.at(.79,3.55),q.at(4.31,3.25),q.at(5.33,3.72),q.at(5.20,4.96),q.at(.83,5.35)],
    .094,'#b7ae98');
  for(const u of [1.31,2.06,2.81,3.56,4.31]){
    const v=4.80-(u-1.31)*.102;
    q.box(u,v,.03,.32,.009,q.grade(u,v)+.10,'#d7d1bb');
  }
  for(let i=0;i<7;i++){
    const u=5.40+i*.08;
    q.box(u,4.24,.034,.61,.010,q.grade(u,4.24)+.108,'#dcd7c6');
  }
  for(const [u,v] of [[6.45,4.95],[7.25,2.96],[.78,4.04],[-4.30,5.63]]){
    art.uplight(...q.at(u,v),1.46,4.7);
    clippedGarden(art,q,u,v,.65,.33,Math.round(u)+8);
  }
}

function* airportConventionCentre(art:SiteArt) {
  const q=yard(art,-115.985,1796.895,-.491),y=q.grade(0,0);
  const hall=q.rectangle(-.69,0,8.76,6.71),roof=y+1.12;
  const frontage=q.rectangle(4.38,0,1.39,6.71),frontTop=y+.98;
  const cladding='#d0d4cb',parapet='#e1e1d5';
  art.prism(hall,y-.06,1.18,cladding,'#a8b4b2');
  roofEdge(art,hall,roof+.042,parapet,.11);
  for(const face of walls(art,hall)){
    const bays=Math.ceil(face.length/.47);
    for(let j=1;j<bays;j++)face.panel(j/bays-.017/bays,j/bays+.017/bays,y+.035,roof-.08,'#abb4ab','metal',.015);
  }
  art.prism(frontage,y-.05,1.03,cladding,'#b9c3be');
  roofEdge(art,frontage,frontTop+.035,parapet,.065);
  const face=walls(art,frontage)[1];
  face.panel(.14,.86,y+.08,y+.59,'#3e565d','glass',.027);
  face.panel(.15,.85,y+.67,y+.87,'#486169','glass',.027);
  for(let i=0;i<14;i++){
    const t=.15+i*.7/13;
    face.panel(t-.002,t+.002,y+.084,y+.875,'#a9b5b0','metal',.039);
    if(i%4===1)face.panel(t+.006,t+.038,y+.16,y+.57,'#d3b786','window-light',.028);
  }
  q.box(5.18,0,.87,4.97,.091,y+.582,parapet);
  for(const v of [-2.26,-.80,.76,2.25]){
    const bottom=q.grade(5.49,v);
    q.box(5.49,v,.071,.073,Math.max(.07,y+.582-bottom),bottom,'#7d8e8d');
    art.uplight(...q.at(5.52,v),1.3,4.2);
  }
  walk(art,q,[[5.49,-3.18],[5.50,3.28]],.48,'#aaa99c');
  yield;

  // Parallel PV runs and the north plant strip are visible in the 2026 image.
  for(let row=0;row<6;row++){
    const v=-1.87+row*.854;
    const rail=q.grade(0,0)+1.165;
    for(let column=0;column<25;column++){
      if(column===11||column===19)continue;
      const u=-4.63+column*.325;
      q.box(u,v,.309,.717,.028,rail,(row+column)%6===0?'#415c61':'#365057','metal');
      q.box(u,v-.348,.309,.016,.011,rail+.027,'#82928e');
      q.box(u-.153,v,.013,.703,.010,rail+.027,'#7b918c');
    }
  }
  for(let i=0;i<9;i++)roofPlant(art,q,-4.52+i*.92,-2.72,.43,.42,roof+.023);
  const canopy=yard(art,-114.365,1801.005,-.474),canopyBase=canopy.grade(0,0);
  art.prism(canopy.rectangle(0,0,5.52,1.72),canopyBase-.035,.43,'#a6b3ad','#b8bab0');
  const south=walls(art,canopy.rectangle(0,0,5.52,1.72))[2];
  south.panel(.10,.92,canopyBase+.12,canopyBase+.28,'#78918b','glass',.020);
}

export function* novotelAirport(art:SiteArt) {
  const q=yard(art,-110.65,1809.85,-.414),y=q.grade(0,0);
  art.grade(q.rectangle(.08,.49,12.14,9.56),.070,path);
  const wings=[[-.06,-2.64,9.54,1.81],[-4.70,.42,1.96,8.03],[4.55,-.14,2.16,7.44]];
  for(const [index,[u,v,w,d]] of wings.entries()){
    const ring=q.rectangle(u,v,w,d),height=index===1?1.65:1.82;
    const faces=roomFacade(art,ring,y,height,5,'#ccc3a9','#c3c0b2');
    const front=edgeFacing(faces,Math.sin(.414),Math.cos(.414));
    for(const face of faces)face.ledge(0,1,y+height-.16,y+height-.021,.073,'#936e5e');
    const intervals=Math.floor((w+d)/1.61);
    for(let n=0;n<intervals;n++){
      const a=w>d?u-w*.41+n*w*.83/intervals:u,b=w>d?v:v-d*.43+n*d*.83/intervals;
      roofPlant(art,q,a,b,.32,.46,y+height+.041);
    }
    if(index===0)word(front,'NOVOTEL',.51,y+height+.12,.076,'#f6f0db',false,.061,'lamp');
    yield;
  }
  q.box(1.67,.36,2.77,2.02,.59,y+.013,'#c5bba4');
  for(let i=0;i<11;i++){
    q.box(.40+i*.247,1.386,.19,.030,.36,y+.118,'#557577','glass');
    if(i%3===1)q.box(.40+i*.247,1.405,.13,.011,.214,y+.17,'#d3b181','window-light');
  }
  q.box(2.18,3.17,3.89,.82,.086,y+.465,'#819b93','metal');
  for(const u of [.48,1.72,2.98,3.91])q.box(u,3.51,.14,.15,.48,y+.029,'#a07b65');
  for(const u of [1.38,2.13,2.89])art.uplight(...q.at(u,3.14),2.0,8.4);

  const pool=q.rectangle(-2.16,.22,2.97,1.69);
  art.grade(q.rectangle(-2.16,.22,3.39,2.25),.132,'#dcd1b4');
  art.water(pool,.141,'#3e90a9');
  for(let i=0;i<11;i++){
    const u=-3.44+i*.251,v=.23+(i%2?.045:-.15);
    walk(art,q,[[u,v],[u+.12,v-.018]],.014,'#73b2b7');
    const base=q.grade(u,1.51)+.15;
    q.box(u,1.54,.124,.286,.036,base,'#e1dfcd');
    q.box(u,1.44,.124,.055,.065,base+.026,'#efeadc');
  }
  for(const u of [-3.58,-2.15,-.71]){
    const [x,z]=q.at(u,2.15),ground=art.floor(x,z)+.11;
    art.cylinder(x,z,.019,.265,ground,'#7b7467',7);
    art.cylinder(x,z,.204,.084,ground+.216,'#ded6be',10,.039);
  }
  const awning=q.rectangle(-2.27,2.08,3.92,.45);
  art.prism(awning,y+.48,.058,'#81a29e','#9eaba0');
  for(const u of [-4.10,-2.28,-.46])q.box(u,2.24,.045,.049,.49,y+.045,'#657b75');
  yield;
  novotelApproach(art,q);
  art.grade([q.at(-5.33,5.87),q.at(7.90,4.99),q.at(8.03,8.58),q.at(-5.24,8.67)],.084,'#55784c');
  walk(art,q,[[.68,5.07],[.67,8.62]],.27,'#c4bba3');
  walk(art,q,[[-5.1,8.58],[7.85,8.58]],.16,'#9f9e7e');
  for(let i=0;i<23;i++){
    const u=-5.06+i*.57,v=8.15+.15*Math.sin(i*2.78);
    art.tree(...q.at(u,v),.51+.19*Math.abs(Math.cos(i)),i%2?'#4b714b':'#5f7544',i%5===0,'canopy');
    if(i%3===1)clippedGarden(art,q,u,8.43,.48,.30,i);
  }
  court(art,q,-9.57,.90,3.59,2.03,'basketball');
  court(art,q,-8.34,4.54,2.33,3.14,'tennis');
  art.grade(q.rectangle(-9.15,7.66,3.23,2.62),.085,'#a49d7b');
  for(const u of [-9.93,-8.45])for(const v of [7.03,8.27]){
    const garden=q.rectangle(u,v,1.24,1.01);
    art.grade(garden,.096,'#8a805d');
    clippedGarden(art,q,u,v,.94,.72,Math.round(10+u+v));
  }
  walk(art,q,[[-10.65,7.65],[-7.60,7.65],[-7.25,7.18],[-5.17,7.18]],.17);
  walk(art,q,[[-9.19,6.43],[-9.19,8.86]],.15);
  for(const v of [-4.04,6.90])for(let i=0;i<19;i++){
    const u=-4.91+i*.54,along=v+.11*Math.sin(i*2.24);
    art.tree(...q.at(u,along),.74+.22*Math.abs(Math.cos(i)),i%2?'#466f41':'#5d7d4a',i%4===0,'canopy');
    if(i%3===0)clippedGarden(art,q,u,along-.25,.43,.28,i);
  }
  for(const u of [-6.03,5.91])for(let i=0;i<15;i++){
    const v=-3.50+i*.66;
    if(i%3!==1)art.tree(...q.at(u,v),1.00+.23*Math.cos(i*7),'#4c7043',i%4===0,'canopy');
  }
  for(const u of [-3.5,-.40,2.17,4.21])poleLight(art,...q.at(u,4.37),.62);
  yield* airportConventionCentre(art);
}

function factory(art:SiteArt,q:Yard,w:number,d:number,h:number,finish:string,seam:string) {
  const y=q.grade(0,0),p=q.rectangle(0,0,w,d);
  art.prism(p,y-.095,h+.095,'#bbc1b8',finish);
  const top=y+h;
  roofEdge(art,p,top+.055,seam,.082);
  for(let x=-w*.5+.15;x<w*.5-.14;x+=.27)
    q.box(x,0,.024,d-.12,.027,top+.008,seam,'metal');
  for(const f of walls(art,p)){
    f.panel(.015,.985,y+h*.61,y+h*.74,'#879795','glass',.020);
    f.ledge(.008,.992,y+h*.78,y+h*.83,.084,'#b6bdb1');
    const columns=Math.max(2,Math.floor(f.length/.31));
    for(let i=0;i<columns;i++){
      const t=(i+.5)/columns;
      f.panel(t-.025/columns,t+.025/columns,y+.08,y+h*.97,'#9aa69f','metal',.016);
    }
  }
  for(const v of [-d*.37,d*.37])for(const u of [-w*.30,w*.04,w*.27])
    roofPlant(art,q,u,v,Math.min(.77,w*.12),.32,top+.04);
  return {y,top,p};
}

function factoryYard(art:SiteArt,q:Yard,w:number,d:number,v:number,n:number) {
  art.grade(q.rectangle(0,v,w,d),.076,asphalt);
  for(let i=0;i<n;i++){
    const u=(i+.5-n/2)*(w-.4)/n;
    walk(art,q,[[u,v-d*.4],[u,v+d*.4]],.023,'#ceccb5');
    if(i%4===0)poleLight(art,...q.at(u,v-d*.46),.63);
  }
}
function safLogo(art:SiteArt,q:Yard,u:number,v:number) {
  const sign=q.rectangle(u,v,1.62,.16),y=q.grade(u,v);
  art.prism(sign,y+.07,.36,'#d2d3c7','#dddcd0');
  word(walls(art,sign)[2],'SAFRAN',.5,y+.272,.046,'#284f88');
}

export function* safranAircraftEngines(art:SiteArt) {
  const q=yard(art,-87.03,1854.72,-.006);
  const {top}=factory(art,q,12.83,8.26,1.64,'#dad6c3','#c7c7b8');
  const roofSign=yard(art,-86.99,1854.45);
  for(const [i,strokes] of [['011','110','011'],['010','101','111'],['111','110','100'],
    ['110','111','101'],['010','101','111'],['101','111','101']].entries()){
    for(const [row,pixels] of strokes.entries())for(const [col,pixel] of [...pixels].entries()){
      if(pixel==='1')roofSign.box(-2.77+i*.75+col*.172,-.28+row*.19,.172,.19,.013,top+.045,'#91a2a0');
    }
  }
  art.grade(q.rectangle(-7.05,.06,1.06,10.81),.066,asphalt);
  art.grade(q.rectangle(-.1,5.23,13.13,1.24),.077,grass);
  const office=q.rectangle(-3.82,4.46,4.84,1.87),y=q.grade(-3.82,4.46);
  const front=roomFacade(art,office,y,1.48,4,'#888d81','#b5aca1',true)[2];
  for(let i=0;i<29;i++){
    const t=(i+.5)/29;
    front.ledge(t-.008,t+.008,y+.16,y+1.48,.104,i%5?'#946858':'#78584e');
  }
  front.ledge(.41,.84,y+.49,y+.55,.52,'#c4c6bb');
  for(let i=0;i<13;i++)clippedGarden(art,q,-5.83+i*.91,6.34,.71,.43,i);
  factoryYard(art,q,12.25,1.17,7.16,23);
  for(let i=0;i<35;i++)q.box(-6.02+i*.35,10.52,.32,1.69,.047,q.grade(-6.02+i*.35,10.52)+.16,'#526a73','metal');
  safLogo(art,q,4.35,6.04);
  for(const u of [3.80,4.36,4.92]){
    const y=q.grade(u,6.58);
    q.box(u,6.58,.023,.025,.64,y,'#bdc4ba');
    q.box(u+.085,6.58,.17,.018,.087,y+.49,u===4.36?'#cbb987':'#d5d8c5');
  }
  yield;
}

export function* safranElectrical(art:SiteArt) {
  const q=yard(art,-61.06,1860.31,-.011),{y}=factory(art,q,6.73,6.85,1.31,'#c4c9bf','#afb8b0');
  const portal=q.rectangle(.06,3.45,5.52,1.02);
  const elevation=q.grade(.06,3.45);
  art.prism(portal,elevation+.04,.96,'#4c5959','#828a81');
  const face=walls(art,portal)[2];
  face.panel(.21,.81,elevation+.13,elevation+.72,'#5b7475','glass',.022);
  for(const a of [.12,.25,.39,.64,.76,.91])face.ledge(a-.018,a+.013,elevation+.11,elevation+.95,.12,'#a59173');
  word(face,'SAFRAN',.51,elevation+.810,.049,'#e1dfd0',false,.12,'lamp');
  for(const x of [-3.50,3.28]){
    clippedGarden(art,q,x,3.27,.76,1.31,x<0?2:4);
    art.tree(...q.at(x,3.58),.57,'#637e45',false,'canopy');
  }
  for(let i=0;i<4;i++){
    const v=-2.68+i*1.40;
    q.box(3.72,v,.65,.63,.32,y+.078,'#a8ada4','metal');
  }
  factoryYard(art,q,5.72,1.15,4.82,10);
  yield;
}

export function* safranMro(art:SiteArt) {
  const q=yard(art,-97.04,1888.48,-.012);
  const {y,top,p}=factory(art,q,15.97,17.20,2.22,'#d4d1c0','#bfc5b8');
  const west=edgeFacing(walls(art,p),-1,0);
  for(let i=0;i<10;i++){
    const z=(i+.5)/10;
    west.panel(z-.038,z+.040,y+.105,y+1.47,'#74827d','metal',.028);
    for(let j=0;j<7;j++)west.panel(z-.037,z+.039,y+.21+j*.164,y+.228+j*.164,'#9da8a2','metal',.036);
    west.ledge(z-.042,z+.043,y+1.51,y+1.61,.31,'#b2b6ab');
  }
  for(const u of [-6.89,-.55,6.31])q.box(u,0,.204,16.67,.060,top+.035,'#a7b0a8','glass');
  const expansion=q.rectangle(2.71,10.67,10.73,4.48);
  art.prism(expansion,y-.054,1.08,'#b6c0b8','#c4cbc0');
  for(const u of [5.93,6.61]){
    const [x,z]=q.at(u,12.12);
    art.cylinder(x,z,.284,.43,art.floor(x,z)+.10,'#c8ccc0',12,.26,'metal');
  }
  yield;
  const lobby=q.rectangle(1.79,-9.89,10.77,2.19),ground=q.grade(1.79,-9.89);
  const f=roomFacade(art,lobby,ground,1.37,3,'#d3cebd','#c1c6b9',true)[0];
  word(f,'SAFRAN',.58,ground+1.47,.083,'#365977',false,.06,'lamp');
  factoryYard(art,q,13.21,3.82,-14.72,25);
  for(const z of [-15.91,-14.40,-13.00])for(let n=0;n<26;n++){
    const u=-6.91+n*.54;
    q.box(u,z,.52,1.09,.058,q.grade(u,z)+.198,n%3?'#607681':'#536b76','metal');
  }
  for(let i=0;i<21;i++){
    const v=-10.57+i*1.12;
    clippedGarden(art,q,9.04,v,.41,.62,i);
    if(i%3===0)art.tree(...q.at(9.08,v),.62,'#4d754b',false,'canopy');
  }
  walk(art,q,[[-9.38,-17.74],[-9.38,-8.50],[-9.38,12.36]],.82,asphalt);
  walk(art,q,[[-9.38,-12.10],[8.78,-12.10]],.72,asphalt);
  safLogo(art,q,-7.28,-17.64);
  yield;
}
