import { edgeFacing, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { yard, type Yard } from './heritage-district-kit';
import footprintHeights from './mahindra-campus-footprints.json';
import survey from './mahindra-campus-survey.json';
import pavement from './mahindra-pavement.json';
import { ecoleCentraleEntrance, mahindraTrackCenter } from './mahindra-campus-entrance';
import { exterior, frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import { pointInPolygon } from './geo.mjs';
import type { MapPoint } from './transit-data';

const ivory='#f4efe4', concrete='#d7cfc1', brick='#a9614e', brickDark='#925643';
const granite='#817e73', glass='#647f7e', asphalt='#777a71', grass='#7b9667';
const palette={
  engineering:{wall:brick,roof:'#c1b7aa',band:ivory,pane:glass,width:.66,floors:2},
  technology:{wall:'#cbc5b8',roof:'#b5b3a5',band:'#efece0',pane:'#77898a',width:.53,floors:7},
  hive:{wall:'#918984',roof:'#aea79a',band:'#a4a096',pane:'#697674',width:.38,floors:12},
  academic:{wall:'#d2c6b2',roof:'#a9a99d',band:'#eee8d9',pane:'#71878a',width:.67,floors:3},
  courtyard:{wall:'#bdb5a4',roof:'#a9a99e',band:'#e5decf',pane:'#738588',width:.62,floors:4},
  annex:{wall:'#af9983',roof:'#a7a194',band:'#d8ccb4',pane:'#728582',width:.71,floors:3},
  residence:{wall:'#cbbdad',roof:'#b7b0a2',band:'#e0d4bd',pane:'#758184',width:.52,floors:3},
  pavilion:{wall:'#b6a590',roof:'#876e60',band:'#d3c6b5',pane:'#697c78',width:.57,floors:1},
  amenity:{wall:'#a6a198',roof:'#b4b2a4',band:'#d9d3c5',pane:'#687b76',width:.76,floors:2},
};
type BuildingKind=keyof typeof palette;
type SurveyBuilding={id:keyof typeof footprintHeights;p:Ring;holes?:Ring[];kind:BuildingKind};
type Building=SurveyBuilding&{height:number};
const structures=(survey.structures as SurveyBuilding[]).map(building=>({
  ...building,height:footprintHeights[building.id],
}));

function ringPath(art:SiteArt,ring:Ring,width:number,level:number,color:string) {
  art.path([...exterior(ring),ring[0]],width,level,color);
}

function mass(art:SiteArt,plan:Ring,holes:Ring[],base:number,height:number,kind:BuildingKind,seed:number,floors?:number,foundation=true) {
  const profile=palette[kind];
  const levels=floors??profile.floors, course=height/levels, top=base+height;
  if(foundation){
    const bottom=Math.min(...plan.map(([x,z])=>art.floor(x,z)),base)-.065;
    art.prism(plan,bottom,base-bottom,kind==='hive'?granite:brickDark,profile.band,holes);
  }
  art.prism(plan,base,height,profile.wall,profile.roof,holes);
  roofEdge(art,plan,top,profile.band,kind==='engineering'?.12:.056);
  for(const hole of holes)roofEdge(art,hole,top,profile.band,.043);
  const faces=walls(art,plan);
  const entranceDistance=(wall:Wall)=>{
    const [x,,z]=wall.point(.5,0), [ex,ez]=ecoleCentraleEntrance.center;
    return Math.hypot(x-ex,z-ez);
  };
  const front=kind==='engineering'?faces.reduce((best,wall)=>entranceDistance(wall)<entranceDistance(best)?wall:best):undefined;
  for(const [side,face] of faces.entries()){
    if(face.length<.25)continue;
    const bays=Math.max(1,Math.round(face.length/profile.width));
    for(let row=0;row<levels;row++){
      const datum=base+row*course;
      if(kind==='engineering'||kind==='academic'||kind==='courtyard'||kind==='technology'){
        face.ledge(0,1,datum+course*.83,datum+course*.97,.036,profile.band);
      }
      for(let col=0;col<bays;col++){
        const bay=(col+.5)/bays, inset=(kind==='hive'?.25:.35)/bays;
        if(face===front&&Math.abs(bay-.50)*face.length<.94)continue;
        const choice=(seed+side*13+row*17+col*7)%19;
        const upper=datum+course*(kind==='hive'?.71:.79);
        const lower=datum+course*(row===0?.35:.24);
        const on=choice===4||choice===12||choice===16;
        face.panel(bay-inset-.035/bays,bay+inset+.035/bays,lower-.031,upper+.027,
          kind==='hive'?'#75716e':profile.band,'solid',.016);
        face.panel(bay-inset,bay+inset,lower,upper,on?'#c3ab84':choice%3===0?'#536c6c':profile.pane,on?'lamp':'glass',.022);
        if(kind==='hive'){
          const pixel=['#b2aca0','#9e9a8e','#a6a091','#8b8880','#aea79e'][choice%5];
          const start=(col+.06)/bays,end=bay-inset-.045/bays;
          if(choice%4===0)face.ledge(start,end,datum+.027,datum+course*.91,.041,pixel);
          else face.panel(start,end,datum+.027,datum+course*.91,pixel,'solid',.028);
        }else if((kind==='engineering'||kind==='academic')&&face.length/bays>.42){
          face.panel(bay-.021,bay+.021,lower,upper,profile.band,'solid',.031);
          face.ledge(bay-inset-.046/bays,bay+inset+.046/bays,lower-.048,lower-.015,.060,profile.band);
        }
      }
    }
  }
  return {faces,front};
}

function stoneWall(art:SiteArt,s:Yard,start:number,end:number,v:number,height:number) {
  const pieces=Math.ceil((end-start)/.26);
  const tones=['#817d71','#888577','#77786f','#999588','#8a8575','#89877e'];
  for(let i=0;i<pieces;i++){
    const u=start+(end-start)*(i+.5)/pieces,y=s.grade(u,v);
    s.box(u,v,(end-start)/pieces+.01,.225,height,y,granite);
    for(let k=0;k<2;k++){
      const size=(end-start)/pieces;
      s.box(u+(k?-.045:.025),v+.122,size*.66,.033,.071,y+.042+k*.098,tones[(i*7+k*5)%tones.length]);
    }
    s.box(u,v,(end-start)/pieces+.013,.27,.047,y+height-.012,'#a09a89');
  }
}

function universityGate(art:SiteArt) {
  // Satyam Street, April 2026 Street View. The public approach ends at the west limit of this model.
  const gate=yard(art,-347.40,-1843.47,Math.PI*.44);
  const y=gate.grade(0,0);
  for(const depth of [0,-.31]){
    for(const side of [-1,1]){
      gate.box(.65*side,depth,.13,.16,.71,y,ivory);
      gate.box(.65*side,depth,.18,.19,.09,y,concrete);
    }
    gate.box(0,depth,1.43,.21,.13,y+.67,ivory);
    gate.box(0,depth+.008,1.15,.082,.027,y+.666,'#bfb29b','lamp');
  }
  stoneWall(art,gate,-2.43,-.79,0,.23);
  stoneWall(art,gate,.79,2.33,0,.23);
  const sign=gate.rectangle(-1.48,-.08,1.20,.155);
  art.prism(sign,y+.07,.148,'#716e62');
  const signFront=edgeFacing(walls(art,sign),-1,0);
  signFront.panel(.035,.97,y+.10,y+.217,'#e3ded2','solid',.017);
  word(signFront,'MAHINDRA',.51,y+.173,.013,'#8d403e');
  for(const side of [-1,1]){
    const island=gate.at(side*.86,-.38),base=art.floor(...island);
    art.cylinder(...island,.21,.035,base,concrete,12);
    art.cylinder(...island,.176,.065,base+.026,'#6c8b58',12,.161);
    art.uplight(...gate.at(side*.95,-.64),1.55,4.7);
  }
  for(let i=0;i<11;i++){
    const u=-1.93+i*.325;
    if(Math.abs(u)<.77)continue;
    const [x,z]=gate.at(u,-.55);
    gate.box(u,-.55,.27,.08,.047,art.floor(x,z)+.024,i%2?'#e3ded0':'#424741');
  }
}

function mainBuilding(art:SiteArt,b:Building) {
  const [x,z]=middle(b.p);
  const base=art.floor(x,z)+.11;
  const {front}=mass(art,b.p,b.holes??[],base,b.height,'engineering',2);
  if(!front)return;
  const [cx,,cz]=front.point(.50,base);
  const portico=yard(art,cx,cz,-ecoleCentraleEntrance.angle);
  const w=1.99, landing=base+.085, cornice=base+b.height*.80;
  const crest=cornice+.165, peak=crest+.37, projection=.71;
  const frontBand=base+b.height*.40;
  front.ledge(0,1,base+b.height*.79,base+b.height,.060,ivory);
  front.ledge(0,1,frontBand,frontBand+.027,.076,ivory);
  front.ledge(0,1,frontBand+.185,frontBand+.209,.070,ivory);

  const forecourt=portico.rectangle(0,1.03,2.25,1.94);
  art.grade(forecourt,.075,'#b7ae9e');
  art.path([portico.at(0,1.96),portico.at(0,2.19)],.32,.075,'#b7ae9e');
  const backOfStair=projection+.14, stepDepth=.094;
  for(let i=0;i<7;i++){
    portico.box(0,backOfStair+i*stepDepth,w+.21,stepDepth+.012,.212-i*.027,landing-.201,'#857c70');
    portico.box(0,backOfStair+i*stepDepth+.043,w+.21,.019,.012,landing+.011-i*.027,'#d7cbb7');
  }
  portico.box(0,.400,w+.23,.866,.073,landing-.058,'#c3b7a6');
  front.ledge(.50-1.03/front.length,.50+1.03/front.length,landing,landing+.77,.046,ivory);
  for(const [lo,hi] of [[-.87,-.54],[-.45,.45],[.54,.87]]){
    front.panel(.50+lo/front.length,.50+hi/front.length,landing+.025,landing+.70,'#506b70','glass',.052);
    front.ledge(.50+lo/front.length,.50+hi/front.length,landing+.37,landing+.395,.068,'#cbc6b8');
    front.ledge(.50+(lo+hi-.027)/2/front.length,.50+(lo+hi+.027)/2/front.length,
      landing+.032,landing+.70,.067,'#a49989');
  }
  front.panel(.50-.265/front.length,.50+.265/front.length,landing+.034,landing+.243,'#b49974','lamp',.058);
  front.ledge(.50-.34/front.length,.50+.34/front.length,landing+.261,landing+.304,.075,ivory);
  for(const u of [-.85,.85]){
    const columnBase=landing+.035;
    portico.box(u,projection,.26,.25,.055,landing,'#514b45');
    portico.box(u,projection,.216,.200,.033,landing+.055,ivory);
    art.cylinder(...portico.at(u,projection),.085,cornice-columnBase-.064,columnBase+.040,ivory,18,.074);
    portico.box(u,projection,.205,.185,.046,cornice-.053,ivory);
    portico.box(u,projection,.246,.225,.032,cornice-.016,ivory);
  }
  portico.box(0,.352,w,.825,.155,cornice,ivory);
  portico.box(0,.356,w+.105,.886,.036,crest-.035,ivory);
  for(let i=-6;i<=6;i++)portico.box(i*.137,.785,.071,.026,.043,cornice+.065,'#e0d6c8');

  const left=portico.point(-w/2,.797,crest),right=portico.point(w/2,.797,crest);
  const top=portico.point(0,.797,peak);
  art.surface([left,top,right],'#f5efe5');
  for(const side of [-1,1]){
    const e=portico.point(side*w/2,.797,crest);
    art.surface([e,portico.point(side*w/2,-.052,crest),portico.point(0,-.052,peak),top],'#b3a99b');
    for(const line of [0,.042])art.beam(portico.point(side*w/2,.810,crest-line),
      portico.point(0,.810,peak-line),line===0?.030:.016,line===0?'#f7f0e3':'#bbb1a0');
  }
  portico.box(0,.816,.093,.019,.063,crest+.216,'#b33d3d');
  art.surface([portico.point(-.074,.829,crest+.266),portico.point(-.021,.829,crest+.275),
    portico.point(-.027,.829,crest+.258),portico.point(-.084,.829,crest+.221)],'#b33d3d');
  const sign=edgeFacing(walls(art,portico.rectangle(0,.78,w,.073)),front.nx,front.nz);
  word(sign,'MAHINDRA',.50,crest+.166,.017,'#3a3734',false,.008);
  word(sign,'UNIVERSITY',.50,crest+.095,.010,'#3a3734',false,.008);
  for(const side of [-1,1]){
    const u=side*1.09;
    const begin=portico.point(u,.80,landing+.12),end=portico.point(u,1.64,landing-.063);
    art.beam(begin,end,.024,'#626861');
    for(let n=0;n<4;n++){
      const v=.80+n*.28, y=landing+.12-n*.061;
      art.beam(portico.point(u,v,y-.14),portico.point(u,v,y),.017,'#626861');
    }
    for(let i=0;i<4;i++){
      const shrub=portico.at(side*1.33,.63+i*.23);
      art.rock(...shrub,.148,.16,art.floor(...shrub)+.053,i%2?'#5f7753':'#7f8b60',i+side);
    }
    art.uplight(...portico.at(side*1.22,1.65),2.7,8);
  }
  art.glow(...portico.at(0,.62),cornice-.075,1.95,7.6);

  // The visible solar arrays follow the curved roof and leave the central courtyard clear.
  const roofY=base+b.height;
  for(const [rx,rz,across,depth,heading] of [
    [-312.10,-1822.75,5,4,.40],[-304.05,-1823.40,6,5,-.09],[-304.16,-1819.88,5,3,.34],
    [-312.55,-1819.21,5,5,-.27],[-308.70,-1815.34,7,4,.12],[-305.21,-1816.04,5,4,-.34],
  ]){
    const solar=yard(art,rx,rz,heading);
    for(let row=0;row<depth;row++)for(let col=0;col<across;col++){
      const u=(col-(across-1)/2)*.28,v=(row-(depth-1)/2)*.25,p=solar.at(u,v);
      if(pointInPolygon(...p,b.p)&&!b.holes?.some(hole=>pointInPolygon(...p,hole)))
        solar.box(u,v,.257,.217,.039,roofY+.016,(row+col)%3?'#738385':'#82908b','metal');
    }
  }
  for(const hole of b.holes??[]){
    const [hx,hz]=middle(hole);
    const inner=exterior(hole).map(([u,v])=>[hx+(u-hx)*.78,hz+(v-hz)*.78] as MapPoint);
    art.grade(hole,.047,'#bbb4a2');
    art.grade(inner,.056,grass);
    ringPath(art,inner,.056,.070,'#9f9b7d');
    for(const [u,v] of inner.filter((_,i)=>i%3===0)){
      art.tree(u,v,.45,'#738a58');
    }
  }
}


function technologyCentre(art:SiteArt,b:Building) {
  // The broad block west of the sports ground is one continuous building.
  const y=art.floor(...middle(b.p))+.075;
  mass(art,b.p,b.holes??[],y,b.height,'technology',2,7);
  const top=y+b.height;
  roofEdge(art,b.p,top+.071,'#e2dbcc',.075);
  const roof=frame(b.p);
  for(const [u,v,w,d] of [[-3.71,-1.05,2.23,1.52],[-.92,-1.42,2.01,1.39],[1.29,2.45,1.41,2.11]]){
    equipment(art,roof,u,v,w,d,top,.118);
  }
  const front=edgeFacing(walls(art,b.p),0,1);
  const [x,,z]=front.point(.53,y);
  const canopy=yard(art,x,z,-Math.atan2(front.nx,front.nz));
  canopy.box(0,.23,1.82,.69,.072,y+.33,'#dbd6c9');
  for(const side of [-1,1])canopy.box(side*.77,.48,.072,.072,.36,y-.019,'#c8c4b9');
  art.glow(...canopy.at(0,.37),y+.285,1.7,5.7);
}

function hive(art:SiteArt,b:Building,seed:number) {
  const base=art.floor(...middle(b.p))+.075, podium=.42;
  mass(art,b.p,[],base,podium,'hive',seed,1);
  const [x,z]=middle(b.p),lower=(b.height-podium)*.56;
  const upper=exterior(b.p).map(([u,v]):MapPoint=>[x+(u-x)*.95+.085,z+(v-z)*.96-.13]);
  mass(art,b.p,[],base+podium,lower,'hive',seed,6,false);
  const {faces}=mass(art,upper,[],base+podium+lower,b.height-podium-lower,'hive',seed+3,6,false);
  const face=edgeFacing(faces,-1,0), opening=base+podium+lower+.26;
  face.ledge(.24,.70,opening-.048,opening+.48,.060,'#a7a294');
  face.panel(.27,.68,opening,opening+.39,'#4e5753','glass',.066);
  face.ledge(.26,.69,opening+.388,opening+.440,.071,'#a55c46');
  face.panel(.31,.63,opening+.021,opening+.075,'#c3a686','lamp',.077);
}

function fieldAndTrack(art:SiteArt) {
  const field=yard(art,...mahindraTrackCenter,.219);
  const capsule=(r:number):Ring=>[0,1].flatMap(side=>Array.from({length:25},(_,i)=>{
    const angle=Math.PI*(side+i/24);
    return field.at(r*Math.cos(angle),r*Math.sin(angle)+(side?-3.66:3.66));
  }));
  const trackWidth=4.04, turfWidth=3.26;
  art.grade(capsule(trackWidth+.18),.077,'#c7bfaa');
  art.grade(capsule(trackWidth),.086,'#a76e60');
  art.grade(capsule(turfWidth),.091,'#7d9b5c');
  for(let lane=0;lane<=6;lane++){
    ringPath(art,capsule(turfWidth+(trackWidth-turfWidth)*lane/6),.027,.112,'#e6d8bf');
  }
  const halfPitch=5.63,halfWidth=2.55;
  ringPath(art,field.rectangle(0,0,halfWidth*2,halfPitch*2),.037,.113,'#f0e9d4');
  art.path([field.at(-halfWidth,0),field.at(halfWidth,0)],.037,.113,'#f0e9d4');
  ringPath(art,oval(...field.at(0,0),.82,.82,38,field.angle),.036,.113,'#eee5cc');
  for(const side of [-1,1]){
    const line=halfPitch*side, far=(halfPitch-1.56)*side;
    for(const [half,reach] of [[1.55,1.56],[.76,.57]]){
      art.path([field.at(-half,line),field.at(-half,line-side*reach),field.at(half,line-side*reach),field.at(half,line)],.033,.113,'#efe8d0');
    }
    const arc=Array.from({length:15},(_,i)=>{
      const k=Math.PI*i/14;
      return field.at(.74*Math.cos(k),far-side*.43*Math.sin(k));
    });
    art.path(arc,.033,.114,'#efe8d0');
    const [x,z]=field.at(0,line), y=art.floor(x,z)+.12;
    const point=(u:number,v:number,h:number)=>field.point(u,line+side*v,y+h);
    const net='#e3e5d5';
    for(const u of [-.36,.36]){
      art.beam(point(u,0,0),point(u,0,.246),.025,ivory);
      art.beam(point(u,0,.246),point(u,.21,0),.014,net);
    }
    art.beam(point(-.36,0,.246),point(.36,0,.246),.026,ivory);
    art.beam(point(-.36,.21,0),point(.36,.21,0),.018,net);
    for(let i=-3;i<=3;i++){
      const u=i*.091;
      art.beam(point(u,0,.246),point(u,.21,0),.009,net);
    }
    art.path([field.at(3.31,side*2.55),field.at(4.02,side*2.55)],.039,.119,ivory);
    for(const u of [-4.22,4.25]){
      const location=field.at(u,side*2.87), y=art.floor(...location);
      art.cylinder(...location,.059,1.68,y,'#aaa799',8,.030);
      field.box(u,side*2.87,.50,.08,.12,y+1.65,'#8c8980');
      field.box(u,side*2.87,.43,.082,.065,y+1.675,'#e5d1ad','lamp');
      art.glow(...location,y+1.70,4.3,15);
    }
  }
  const fence=capsule(trackWidth+.12);
  for(let i=0;i<fence.length;i++){
    const [x,z]=fence[i],[nx,nz]=fence[(i+1)%fence.length];
    const y=art.floor(x,z)+.097, ny=art.floor(nx,nz)+.097;
    art.beam([x,y+.245,z],[nx,ny+.245,nz],.026,'#687e6d');
    art.beam([x,y,z],[nx,ny,nz],.034,'#a7a691');
    if(i%2===0)art.beam([x,y,z],[x,y+.255,z],.026,'#5f7661');
  }
  for(let i=0;i<21;i++){
    const u=4.46+(i%4)*.46,v=-4.7+i*.53;
    const [x,z]=field.at(u,v),size=.10+(i*7%11)*.031;
    art.rock(x,z,size,size*.69,art.floor(x,z)+.021,i%3===0?'#a8a291':'#8c8a7d',i*1.64);
  }
}

function courtsAndPool(art:SiteArt) {
  for(const [i,outline] of (survey.courts as Ring[]).entries()){
    const f=frame(outline);
    art.grade(outline,.082,i<2?'#849888':'#ad8874');
    const s=yard(art,f.x,f.z,-f.angle);
    const w=f.w*.84,d=f.d*.79,line='#e5ddc6';
    ringPath(art,s.rectangle(0,0,w,d),.024,.106,line);
    if(w>d){
      art.path([f.at(0,-d*.5),f.at(0,d*.5)],.025,.106,line);
      if(i<2){
        const [a,b]=[f.at(0,-d*.56),f.at(0,d*.56)],y=art.floor(...a)+.15;
        art.beam([a[0],y,a[1]],[b[0],art.floor(...b)+.15,b[1]],.025,'#6e7765');
        for(const [x,z] of [a,b])art.cylinder(x,z,.025,.171,art.floor(x,z),'#676f64',6);
      }
    }else{
      art.path([f.at(-w*.5,0),f.at(w*.5,0)],.025,.106,line);
    }
    ringPath(art,outline,.062,.103,'#b3ae97');
  }
  const pool=yard(art,-319.98,-1873.91,-.06);
  art.grade(pool.rectangle(0,0,2.49,1.46),.061,'#c1baa8');
  art.grade(pool.rectangle(0,0,1.92,.85),.071,'#79a6a7');
  ringPath(art,pool.rectangle(0,0,1.94,.87),.039,.077,'#d3d5c8');
  for(let i=-2;i<=2;i++)art.path([pool.at(-.90,i*.142),pool.at(.90,i*.142)],.023,.081,'#a5cbc3');
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const x=side*.94,z=(i-1)*.21;
      pool.box(x,z,.15,.105,.048,pool.grade(x,z)+.065,ivory);
    }
  }
}

function entranceParking(art:SiteArt) {
  const lot=yard(art,-343.14,-1833.08,.035);
  const edge=lot.rectangle(0,0,2.15,11.15);
  art.grade(edge,.053,'#afa997');
  ringPath(art,edge,.080,.076,'#c5bda9');
  const carColors=['#d8d7cd','#888e86','#a38a73','#c8cbba','#7c8f8b','#9d6c60'];
  for(const side of [-1,1])for(let i=0;i<13;i++){
    const v=-4.41+i*.68;
    art.path([lot.at(side*.56,v-.29),lot.at(side*.99,v-.29)],.025,.083,'#e2d5b8');
    if((i*5+side+8)%7>3)continue;
    const u=side*.78,base=lot.grade(u,v)+.056;
    const color=carColors[(i+side+carColors.length)%carColors.length];
    lot.box(u,v,.36,.172,.084,base,color);
    lot.box(u+.022,v,.185,.150,.049,base+.074,'#788684');
    lot.box(u+.022,v,.108,.145,.033,base+.104,color);
  }
  for(const v of [-4.65,-.12,4.51])poleLight(art,...lot.at(1.12,v),.55);
}

function campusLandscape(art:SiteArt) {
  const islands=[[-321.565,-1839.79,.66],[-319.10,-1855.12,1.10],[-341.58,-1841.19,.48]];
  for(const [x,z,r] of islands){
    art.grade(oval(x,z,r,r,28),.075,'#b1ab99');
    art.grade(oval(x,z,r*.84,r*.84,24),.081,'#79925d');
    art.tree(x,z,r*1.55,'#6b8858',r<1);
  }
  const palms:Ring=[[-346.5,-1842.22],[-344.4,-1840.18],[-340.15,-1839.6],[-338.46,-1840.05],
    [-335.89,-1840.1],[-333.32,-1840.02],[-330.85,-1839.9],[-328.31,-1839.8],
    [-314.80,-1834.62],[-312.99,-1833.17],[-309.98,-1832.52],[-308.41,-1827.07],
    [-306.58,-1826.85],[-305.19,-1827.31],[-321.33,-1872.37],[-319.83,-1872.83],
    [-318.38,-1873.52],[-318.68,-1875.08],[-319.89,-1875.43]];
  for(const [i,[x,z]] of palms.entries()){
    const y=art.floor(x,z);
    art.cylinder(x,z,.24,.058,y+.018,'#b1a68b',10);
    art.cylinder(x,z,.21,.112,y+.051,'#638256',10,.188);
    art.tree(x,z,.68+(i%4)*.11,i%3===0?'#81945c':'#688657',true);
    if(i%2===0){
      art.cylinder(x+.34,z+.28,.029,.27,art.floor(x+.34,z+.28),'#676f63',7);
      art.lamp(x+.34,z+.28,y+.28);
    }
  }
  for(const [x,z] of [[-342.87,-1842.35],[-339.40,-1856.94],[-326.37,-1840.65],[-319.60,-1846.82],
    [-318.88,-1853.60],[-314.11,-1856.75],[-311.76,-1860.50],[-306.99,-1868.30],
    [-299.10,-1857.67],[-296.79,-1851.89],[-299.18,-1838.83],[-297.57,-1832.91],
    [-306.46,-1828.18],[-314.51,-1826.53],[-321.24,-1824.78],[-333.58,-1823.23],
    [-340.56,-1819.42],[-313.50,-1811.08],[-338.56,-1810.14],[-331.89,-1873.40]]){
    poleLight(art,x,z,.49);
  }
}

export function* buildMahindraCampus(art:SiteArt) {
  universityGate(art);
  yield;
  for(const [i,building] of structures.entries()){
    if(building.kind==='engineering')mainBuilding(art,building);
    else if(building.kind==='hive')hive(art,building,i);
    else if(building.kind==='technology')technologyCentre(art,building);
    else {
      const base=art.floor(...middle(building.p))+.073;
      mass(art,building.p,building.holes??[],base,building.height,building.kind,i*7);
      if(building.kind==='academic'&&building.p.length<25){
        const roof=frame(building.p),top=base+building.height;
        for(const side of [-1,1]){
          const point=roof.at(side*.68,-.30);
          art.box(...point,.64,.38,.10,top+.011,'#a8ab9d',roof.angle);
          art.box(...point,.59,.31,.031,top+.10,'#798684',roof.angle,'metal');
        }
      }
    }
    yield;
  }
  for(const [areas,offset,color] of [
    [pavement.edge,.083,'#b9ae9b'],[pavement.drive,.087,asphalt],[pavement.walk,.084,'#c7b79e'],
  ] as const){
    for(const {p,holes} of areas as {p:Ring;holes:Ring[]}[])art.grade(p,offset,color,holes);
    yield;
  }
  fieldAndTrack(art);
  yield;
  courtsAndPool(art);
  entranceParking(art);
  campusLandscape(art);
}

