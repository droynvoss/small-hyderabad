import { seededRandom } from './geo.mjs';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import { yard, wideSteps, type Yard } from './heritage-district-kit';
import { walls, word, poleLight } from './hitec-facade';
import { compoundWall, gardenTree, shrub } from './alwal-scenery';
import { visitors } from './southeast-art';
import { parkedCar } from './saidabad-art';
import layouts from './fringe-layouts.json';
import type { FringeKey } from './fringe-places';

const plaster='#eee6d5', paving='#cabcaa', glass='#446577', leaf=['#48704a','#759653','#5c8348','#426b48','#6e9058'];
type Plot=keyof typeof layouts;
type Campus='sridevi'|'sits'|'nnrg'|'forest';
const facade={
  sridevi:['#efede3','#975448','#496c77','SWEC'],
  sits:['#f4f0e7','#af8156','#345785','SITS'],
  nnrg:['#ebece5','#3666a1','#265479','NNRG'],
  forest:['#dbc79f','#787970','#425c40','TGFA'],
};

function gate(art:SiteArt,q:Yard,u:number,v:number,angle:number,w:number,name:string,color:string,h=.58){
  const b=yard(art,...q.at(u,v),q.turn+angle), y=b.grade(0,0);
  for(const s of [-1,1]){
    const x=s*w*.5;
    b.box(x,0,.119,.16,h+.13,y-.046,plaster);
    b.box(x,0,.16,.21,.056,y+h+.075,color);
    b.box(x,0,.171,.21,.178,y,'#8b8072');
    b.box(x,.085,.068,.025,.15,y+h*.56,'#fcdea4','lamp');
  }
  b.box(0,0,w+.23,.141,.153,y+h,color);
  b.box(0,0,w+.28,.21,.032,y+h+.153,plaster);
  for(const i of [0,2])word(walls(art,b.rectangle(0,0,w+.23,.141))[i],name,.5,y+h+.078,Math.min(.019,w/(4.3*name.length)),plaster);
  art.glow(...b.at(0,0),y+h-.05,1.24,1.7);
}

// Wall breaks at approach roads and walks are baked into the survey.
// Trees are sampled outside the footprints, curb buffers and activity areas.
function* grounds(art:SiteArt,k:Plot,q:Yard){
  const s=layouts[k],local=(p:number[][]):Ring=>p.map(([u,v])=>q.at(u,v));
  for(const pad of s.pads)art.grade(local(pad),.035,k==='hmt'?'#d5bf9e':k==='panch'?'#73945b':'#8ea567');
  for(const edge of s.wall){
    compoundWall(art,local(edge),k==='panch'?.177:.24,k==='fort'?'#ae7550':k==='panch'?'#907557':'#c0b496');
    yield;
  }
  for(const [i,path] of s.paths.entries()){
    const width=k==='panch'?(i?.23:.38):k==='hmt'?.32:k==='forest'?.3:k==='fort'?.58:.47;
    art.path(local(path),width+.065,.066,'#dfcda8');
    art.path(local(path),width,.079,k==='panch'?'#b18e68':k==='fort'?'#cba781':paving);
  }
  // Place visitors along walks, away from gates and road junctions.
  const groups:Ring=[];
  for(const path of s.paths)for(let j=1;j<path.length;j++){
    const [a,b]=path[j-1],[c,d]=path[j];
    if(Math.hypot(c-a,d-b)<1.64||j===1&&k!=='hmt')continue;
    for(const f of [.42,.53])groups.push(q.at(a+f*(c-a),b+f*(d-b)));
  }
  visitors(art,groups);
  const rng=seededRandom(227+s.trees.length);
  for(const [i,[u,v]] of s.trees.entries()){
    const size=(k==='hmt'?.61:k==='forest'?1.64:k==='panch'?1.32:1.01)*(.73+rng()*.53);
    const [x,z]=q.at(u,v);
    if(i%9===0||k==='hmt')gardenTree(art,x,z,size,i,i%3===0&&k!=='forest'?'flower':'shade');
    else art.tree(x,z,size,leaf[i%leaf.length],k==='fort'&&i%6===0);
    if(i%33===0)yield;
  }
}

function* academicBlock(art:SiteArt,base:Yard,k:Campus,block:number[],main:boolean){
  const [u,v,w,d,levels,angle]=block,[paint,trim,band,letters]=facade[k];
  const q=yard(art,...base.at(u,v),base.turn+angle);
  const ring=q.rectangle(0,0,w,d),grades=ring.map(([x,z])=>art.floor(x,z));
  const ground=Math.min(...grades)-.055,y=Math.max(...grades)+.098,floor=.368,h=floor*levels;
  art.prism(ring,ground,y-ground,'#8b8579');
  art.prism(ring,y,h,paint,'#b5b3a6');
  const faces=walls(art,ring);
  for(const [index,face] of faces.entries()){
    const front=main&&index===2,n=Math.max(2,Math.round(face.length/(front?.441:.489)));
    for(let j=0;j<levels;j++){
      const t=y+j*floor;
      face.ledge(0,1,t+.012,t+.051,.033,j===0?trim:paint);
      for(let i=0;i<n;i++){
        const l=(i+.142)/n,r=(i+.858)/n;
        if(front&&Math.abs((i+.5)/n-.5)<.131)continue;
        face.panel(l,r,t+.106,t+.306,glass,'glass');
        face.panel(l,r,t+.257,t+.273,'#a1b1ac','metal',.019);
        face.panel((l+r)/2-.008/n,(l+r)/2+.008/n,t+.106,t+.306,plaster,'solid',.021);
        if((i*5+index+3*j)%7<2)face.panel(l,(l+r)/2,t+.118,t+.25,'#ffda92','window-light',.022);
      }
      if(index%2===0)face.ledge(.005,.995,t+.314,t+.335,.065,paint);
    }
    for(let i=0;i<=n;i+=k==='forest'?1:2)face.ledge(Math.max(0,(i-.084)/n),Math.min(1,(i+.084)/n),y,y+h,.049,trim);
    face.ledge(0,1,y+h-.021,y+h+.064,.049,paint);
    face.panel(0,1,y+h+.012,y+h+.035,band,'solid',.055);
    if(n*levels>24)yield;
  }
  const roof=y+h;
  q.box(-w*.27,0,.46,.45,.224,roof,paint);
  q.box(-w*.27,0,.52,.49,.038,roof+.224,trim);
  if(w>2)for(const dx of [.19,.32]){
    art.cylinder(...q.at(w*dx,-d*.21),.116,.169,roof,'#737974',10);
    art.cylinder(...q.at(w*dx,-d*.21),.119,.028,roof+.169,'#484f4e',10);
  }
  if(!main)return;
  const half=Math.min(1.09,w*.158),edge=d/2;
  q.box(0,edge+.03,half*2,.127,h+.105,y,band);
  for(let i=0;i<5;i++){
    const x=(i-2)*half*.384;
    q.box(x,edge+.103,half*.355,.04,h-.109,y+.029,k==='sridevi'?'#74a2a6':'#5688a0','glass');
    q.box(x,edge+.129,half*.33,.016,.294,y+.047,'#b7b59c','window-light');
  }
  for(let j=1;j<levels;j++)q.box(0,edge+.123,half*1.96,.04,.039,y+j*floor,plaster);
  q.box(0,edge+.186,half*2.46,.426,.074,y+.373,trim);
  for(const sign of [-1,1]){
    q.box(sign*half,edge+.313,.094,.114,.398,y-.012,paint);
    q.box(sign*half,edge+.117,.081,.145,h+.154,y,trim);
    art.uplight(...q.at(sign*half,edge+.43),1.47,2.5);
  }
  q.box(0,edge+.04,half*2.44,.191,.194,y+h-.026,band);
  word(walls(art,q.rectangle(0,edge+.04,half*2.44,.191))[2],letters,.5,y+h+.069,.025,plaster,false,.022,'lamp');
  const low=q.grade(0,edge+.55)+.071;
  wideSteps(art,q,0,edge+.51,half*1.63,Math.max(.06,y-low+.024),.38,low,plaster,5);
}

function garden(art:SiteArt,q:Yard,u:number,v:number,r:number,fountain:boolean){
  const [x,z]=q.at(u,v),y=art.floor(x,z)+.068;
  art.cylinder(x,z,r,.067,y-.04,plaster,32);
  art.cylinder(x,z,r*.94,.031,y+.024,'#679345',32);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    shrub(art,x+Math.cos(a)*r*.78,z+Math.sin(a)*r*.78,r*.098,i,true);
  }
  if(fountain){
    art.cylinder(x,z,r*.56,.131,y,plaster,28);
    art.cylinder(x,z,r*.506,.024,y+.132,'#5598ac',28);
    for(let j=0;j<3;j++)art.cylinder(x,z,.04+j*.017,.1,y+.153+.095*j,'#afdce0',8,.034);
    art.glow(x,z,y+.35,1.14,2.6);
  }else{
    for(let i=-2;i<=2;i++){
      const a=q.at(u+.137*i,v-.125);
      art.cylinder(...a,.008,.68,y,'#b6b8b8',6);
      q.box(u+.137*i+.055,v-.125,.105,.011,.162,y+.51,['#cb7646','#cf4561','#c3a044','#418fa1','#ad5079'][i+2]);
    }
  }
}
function court(art:SiteArt,q:Yard,u:number,v:number,w:number,d:number){
  art.grade(q.rectangle(u,v,w,d),.061,'#b58969');
  const frame=q.rectangle(u,v,w-.19,d-.19);
  art.path([...frame,frame[0]],.019,.084,plaster);
  art.path([q.at(u,v-d*.45),q.at(u,v+d*.45)],.021,.084,plaster);
  const circle=oval(...q.at(u,v),.21,.21,20);
  art.path([...circle,circle[0]],.019,.083,plaster);
  for(const s of [-1,1]){
    const a=u+s*(w*.5-.13),y=q.grade(a,v);
    q.box(a,v,.031,.032,.443,y,glass);
    q.box(a-s*.038,v,.021,.185,.125,y+.375,plaster);
    q.box(a-s*.103,v,.125,.114,.022,y+.346,'#ad543c');
  }
}
function* campus(art:SiteArt,k:Campus){
  const s=layouts[k],q=yard(art,s.origin[0],s.origin[1],s.turn);
  yield* grounds(art,k,q);
  for(const [i,block] of s.blocks.entries()){
    yield* academicBlock(art,q,k,block,i===0);
    yield;
  }
  if(k==='forest'){
    gate(art,q,7.94,-13.6,.58,1.98,'FOREST ACADEMY','#466145',.68);
    art.path([q.at(-4.57,3.58),q.at(-4.2,3.06)],.3,.078,paving);
    garden(art,q,-2.7,2.07,.858,true);
    garden(art,q,.31,2.39,.421,false);
    garden(art,q,-1,5.53,.649,false);
    court(art,q,-18.24,20.15,3.42,1.78);
  }else if(k==='sridevi'){
    garden(art,q,-.53,3.025,.51,false);
    gate(art,q,-.565,3.99,.024,1.54,'SRIDEVI WOMENS COLLEGE',facade[k][2]);
    parking(art,yard(art,...q.at(10.67,-5.96),q.turn-Math.PI/2),0,0,6);
    art.path([q.at(10.19,-5.21),q.at(10.19,-4.1)],.54,.075,'#858681');
    garden(art,q,-.55,-1.3,.86,true);
  }else if(k==='nnrg'){
    gate(art,q,-19.51,-14.49,-1.41,1.01,'NNRG',facade[k][2]);
    court(art,q,-10.04,-11.72,3.48,1.91);
    parking(art,q,-8.43,-6.96,12);
    art.path([q.at(-11,-7.52),q.at(-12.76,-7.52)],.51,.075,'#858681');
    art.path([q.at(-5.86,-7.52),q.at(-3.61,-7.52)],.51,.075,'#858681');
    garden(art,q,-3.8,0,.85,true);
  }else{
    gate(art,q,3.05,9.68,-.058,1.02,'SIDDHARTHA',facade[k][2]);
    garden(art,q,1.52,7.15,.68,false);
  }
}

function parking(art:SiteArt,q:Yard,u:number,v:number,count:number){
  const slots=count*.448;
  art.grade(q.rectangle(u,v,slots+.25,2.02),.057,'#858681');
  for(let i=0;i<=count;i++){
    const x=u-slots/2+i*.448;
    art.path([q.at(x,v-.05),q.at(x,v+.88)],.015,.081,'#f2e6ce');
    if(i<count&&i%5!==1)parkedCar(art,...q.at(x+.224,v+.38),q.turn+Math.PI/2,
      ['#d7d9d2','#4b697d','#813c3e','#ebebdf','#526172'][i%5]);
  }
}

function banquetHall(art:SiteArt,q:Yard){
  const b=yard(art,...q.at(5.052,17.07),q.turn+Math.PI/2);
  const y=b.grade(0,0)+.069;
  b.box(0,0,7.43,1.687,.934,y-.062,'#be8357');
  b.box(0,0,7.55,1.794,.119,y+.87,'#e6cca5');
  b.box(0,0,7.34,1.586,.064,y+.988,'#c8ab88');
  for(let j=0;j<12;j++){
    const x=-3.304+j*.60;
    art.arch(...b.at(x,.861),y+.049,.51,.7,b.angle,'#edd1a8',false);
    art.arch(...b.at(x,.879),y+.052,.406,.623,b.angle,'#534437',false);
    b.box(x,.897,.035,.027,.462,y+.075,'#dbb87d');
    b.box(x,.811,.262,.186,.153,y+.984,'#b6784e');
    if(j%3===1)art.uplight(...b.at(x,1.038),1.31,1.72);
  }
  for(const s of [-1,1]){
    const x=s*3.517;
    art.cylinder(...b.at(x,.741),.27,1.211,y,'#ac6b49',10);
    art.cylinder(...b.at(x,.741),.304,.097,y+1.206,'#ecce9a',10);
    art.ellipsoid(...b.at(x,.741),y+1.303,.244,.191,.244,'#995b3d');
  }
}

function* fort(art:SiteArt){
  const {origin,turn}=layouts.fort,q=yard(art,origin[0],origin[1],turn);
  yield* grounds(art,'fort',q);
  const ochre='#b47b4d',shadow='#70432e',sand='#e1b57a',y=q.grade(0,17.45)+.063;
  banquetHall(art,q);
  gate(art,q,-6.58,10.45,Math.PI/2,1.01,'FORT GRAND',shadow,.762);
  garden(art,q,.15,8.8,.872,true);
  // Long arched backdrop, with round crenellated bastions at each return.
  for(const side of [-1,1]){
    const u=1.91*side;
    q.box(u,17.64,2.76,.89,1.32,y-.14,ochre);
    for(const v of [17.18,18.1]){
      const angle=v<17.5?q.angle+Math.PI:q.angle;
      for(let i=0;i<5;i++){
        const x=u+(i-2)*.51;
        art.arch(...q.at(x,v),y+.085,.386,.824,angle,sand,false);
        art.arch(...q.at(x,v+(v<17.5?-.014:.014)),y+.092,.3,.736,angle,shadow,false);
        q.box(x,v,.245,.12,.157,y+1.173,ochre);
      }
    }
    q.box(u,17.64,2.89,1,.087,y+1.045,sand);
    q.box(side*.563,17.64,.154,.976,1.58,y-.096,ochre);
    const a=q.at(3.085*side,17.64);
    art.cylinder(...a,.559,1.637,y-.164,ochre,16,.468);
    for(const h of [.155,1.27,1.486])art.cylinder(...a,.566,.064,y+h,sand,16);
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6,r=.465;
      art.box(a[0]+Math.cos(t)*r,a[1]+Math.sin(t)*r,.148,.144,.186,y+1.534,ochre,-t);
      if(i%2===0)art.arch(a[0]+Math.cos(t)*.525,a[1]+Math.sin(t)*.525,y+.674,.117,.281,Math.PI/2-t,shadow);
    }
    art.uplight(...q.at(side*2.947,16.845),2.37,4.9);
    yield;
  }
  q.box(0,17.64,1.23,1.09,.522,y+1.125,ochre);
  q.box(0,17.64,1.35,1.17,.079,y+1.64,sand);
  for(let i=-2;i<=2;i++)q.box(i*.243,17.64,.139,.992,.142,y+1.716,ochre);
  word(walls(art,q.rectangle(0,17.64,1.23,1.09))[0],'FORT GRAND',.5,y+1.402,.025,plaster,false,.028,'lamp');
  art.grade(q.rectangle(0,13.71,6.18,5.34),.052,'#66883d');
  art.grade(q.rectangle(0,20.71,6.11,4.1),.05,'#73934a');
  for(const s of [-1,1]){
    // Buffet pavilions along the second lawn.
    const x=s*2.49,low=q.grade(x,20.73)+.068;
    q.box(x,20.73,1.08,3.16,.275,low,'#ac744c');
    for(const sign of [-1,1]){
      for(let i=0;i<5;i++)q.box(x+sign*.42,19.31+i*.71,.043,.047,.612,low,plaster);
      art.surface([q.point(x,19.107,low+.981),q.point(x,22.353,low+.981),
        q.point(x+sign*.595,22.353,low+.59),q.point(x+sign*.595,19.107,low+.59)],plaster);
    }
    for(let i=0;i<8;i++){
      const u=s*(.992+i%2*1.23),v=11.52+Math.floor(i/2)*1.217;
      const floor=q.grade(u,v)+.061;
      art.cylinder(...q.at(u,v),.202,.112,floor,i%3?'#f3dab4':'#ebc4a6',12);
      art.ellipsoid(...q.at(u,v),floor+.152,.067,.058,.066,'#c36768');
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3;
        const b=yard(art,...q.at(u+.299*Math.cos(a),v+.299*Math.sin(a)),q.turn+a-Math.PI/2);
        b.box(0,0,.097,.081,.068,floor,plaster);
        b.box(0,.041,.097,.018,.113,floor,'#d6b88c');
      }
    }
    yield;
    for(let j=0;j<5;j++){
      const v=11.21+j*1.34;
      poleLight(art,...q.at(3.27*s,v),.795);
      const a=q.point(3.27*s,v,q.grade(3.27*s,v)+.736);
      const b=q.point(0,v,q.grade(0,v)+.525);
      art.beam(a,b,.009,shadow);
      for(let i=1;i<=(s===1?8:7);i++)art.cylinder(a[0]+(b[0]-a[0])*i/8,a[2]+(b[2]-a[2])*i/8,.024,.044,a[1]+(b[1]-a[1])*i/8-.034,'#ffce8b',6,.017,'lamp');
    }
  }
  const stage=q.grade(0,22.1)+.065;
  q.box(0,22.27,3.15,.982,.17,stage,sand);
  for(let i=-2;i<=2;i++){
    const x=i*.581;
    art.arch(...q.at(x,22.63),stage+.166,.583,1.08-.123*Math.abs(i),q.angle+Math.PI,'#eab695',false);
    art.arch(...q.at(x,22.61),stage+.166,.463,.956-.123*Math.abs(i),q.angle+Math.PI,plaster,false);
  }
  art.glow(...q.at(0,22.24),stage+.87,2.46,5.3);
}

function* temple(art:SiteArt){
  const {origin}=layouts.hmt,q=yard(art,origin[0],origin[1],-.033);
  yield* grounds(art,'hmt',yard(art,origin[0],origin[1]));
  const saffron='#ce733b',gold='#e6ad44',wine='#964737',base=q.grade(0,0)+.082;
  gate(art,q,.087,1.91,.523,.678,'SAI BABA',wine,.427);
  q.box(0,0,1.83,1.17,.168,base,plaster);
  q.box(0,-.128,1.672,.883,.492,base+.155,'#f2d397');
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)art.arch(...q.at(s*.847,-.382+j*.242),base+.237,.161,.277,q.angle+s*Math.PI/2,wine,false);
    for(let j=0;j<3;j++){
      const u=s*(.263+j*.273);
      q.box(u,.51,.066,.067,.465,base+.17,plaster);
      for(const h of [.164,.539])q.box(u,.51,.089,.089,.085,base+h,saffron);
    }
    art.uplight(...q.at(s*.648,.76),.86,1.58);
  }
  art.arch(...q.at(0,.329),base+.167,.352,.425,q.angle,wine,false);
  art.arch(...q.at(0,.342),base+.172,.271,.36,q.angle,'#f6c975',false,'lamp');
  wideSteps(art,q,0,.947,.537,.165,.396,base,plaster);
  for(let i=0;i<3;i++)q.box(0,0,1.821+i*.054,1.14+i*.041,.047,base+.613+i*.047,[wine,gold,saffron][i]);
  for(let j=-1;j<=1;j++){
    const u=j*.651,r=j===0?.312:.143;
    for(let i=0;i<5;i++){
      const h=base+.75+i*r*.314;
      const a=r*(1-i*.119);
      q.box(u,-.085,a*2.1,a*2.1,r*.123,h,wine);
      q.box(u,-.085,a*1.94,a*1.94,r*.201,h+r*.123,i%2?'#edaf60':plaster);
      for(const s of [-1,1])q.box(u+s*a*.73,-.083+a,.047,.045,r*.271,h,gold);
    }
    const cap=base+.75+1.57*r;
    art.ellipsoid(...q.at(u,-.085),cap+r*.229,r*.555,r*.418,r*.555,saffron);
    art.cylinder(...q.at(u,-.085),r*.167,r*.477,cap+r*.58,gold,8,.006,'gold');
  }
  const mast=q.grade(.54,1.21)+.094;
  art.cylinder(...q.at(.54,1.21),.052,.089,mast,wine);
  art.cylinder(...q.at(.54,1.21),.018,.817,mast+.08,gold,8,.012,'gold');
  art.surface([q.point(.54,1.21,mast+.887),q.point(.54,1.21,mast+.77),q.point(.746,1.21,mast+.835)],saffron);
}

function* panchavati(art:SiteArt){
  const {origin,turn}=layouts.panch,q=yard(art,origin[0],origin[1],turn);
  yield* grounds(art,'panch',q);
  gate(art,q,35.25,-2.55,Math.PI/2,.975,'PANCHAVATI','#3f654b');
  const y=q.grade(36.14,-3.49)+.053;
  q.box(36.14,-3.49,1.078,.642,.446,y,'#bf905f');
  q.box(36.14,-3.153,.653,.026,.202,y+.185,glass,'glass');
  q.box(36.14,-3.107,.75,.121,.04,y+.16,plaster);
  q.box(36.14,-3.49,1.193,.754,.082,y+.443,'#43674d');
  for(const [u,v] of [[43.4,-6.86],[48.5,-4.51]]){
    const h=q.grade(u,v)+.068;
    art.cylinder(...q.at(u,v),.767,.089,h,'#ae936c',8);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      q.box(u+.62*Math.cos(a),v+.62*Math.sin(a),.047,.052,.566,h+.086,'#714c37');
    }
    art.cylinder(...q.at(u,v),.84,.367,h+.62,'#a65a3f',8,.098);
    art.cylinder(...q.at(u,v),.427,.153,h+.088,'#d6b078',8);
    art.glow(...q.at(u,v),h+.525,1.65,1.45);
  }
  // Play clearing just inside the gate.
  art.grade(oval(...q.at(39.28,-1.97),1.236,.81,24),.056,'#d3b67d');
  const low=q.grade(39.2,-2.07)+.061;
  for(const s of [-1,1])for(const r of [-1,1])
    art.beam(q.point(39.2+s*.48,-2.19+r*.215,low),q.point(39.2+s*.48,-2.19,low+.574),.037,'#56758a');
  q.box(39.2,-2.19,1.08,.046,.055,low+.554,'#c95638');
  for(const u of [38.98,39.42]){
    for(const s of [-1,1])q.box(u+s*.108,-2.19,.012,.012,.453,low+.102,glass);
    q.box(u,-2.19,.248,.097,.028,low+.091,'#f5be58');
  }
  for(const [u,v] of [[38.56,-1.68],[39.9,-1.7],[43.36,-6.05],[48.52,-5.37]]){
    q.box(u,v,.492,.129,.112,q.grade(u,v)+.061,'#a27451');
    q.box(u,v+.069,.492,.031,.178,q.grade(u,v)+.064,'#865b3e');
  }
}

export const fringeBuilders={
  'fringe:fort':fort,'fringe:hmt':temple,'fringe:panch':panchavati,
  'fringe:sridevi':(art:SiteArt)=>campus(art,'sridevi'),
  'fringe:forest':(art:SiteArt)=>campus(art,'forest'),
  'fringe:sits':(art:SiteArt)=>campus(art,'sits'),
  'fringe:nnrg':(art:SiteArt)=>campus(art,'nnrg'),
} satisfies Partial<Record<FringeKey,(art:SiteArt)=>Generator>>;
