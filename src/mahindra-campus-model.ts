import { edgeFacing, facadeMark, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { gable, yard, type Yard } from './heritage-district-kit';
import footprintHeights from './mahindra-campus-footprints.json';
import survey from './mahindra-campus-survey.json';
import pavement from './mahindra-pavement.json';
import { mahindraEntranceClearances, mahindraOfficeFence, mahindraPerimeter, mahindraWestGates } from './mahindra-campus-roads';
import { ecoleCentraleEntrance, ecoleCentralePorticoShift, mahindraTrackCenter } from './mahindra-campus-entrance';
import { exterior, frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import { pointInPolygon, seededRandom } from './geo.mjs';
import type { MapPoint } from './transit-data';

const ivory='#f4efe4', concrete='#d7cfc1', brick='#a9614e', brickDark='#925643';
const granite='#817e73', glass='#647f7e', asphalt='#777a71', grass='#7b9667';
const palette={
  engineering:{wall:brick,roof:'#c1b7aa',band:ivory,pane:glass,width:.66,floors:2},
  technology:{wall:'#cbc5b8',roof:'#b5b3a5',band:'#efece0',pane:'#77898a',width:.53,floors:7},
  it:{wall:'#d8d3c7',roof:'#c3bcac',band:'#e6e2d8',pane:'#53727e',width:.57,floors:4},
  library:{wall:'#b9bcb1',roof:'#c3bdad',band:'#e6e4d8',pane:'#4f6665',width:.68,floors:1},
  garage:{wall:'#aaa89d',roof:'#89887f',band:'#c2bfb2',pane:'#6d7771',width:1,floors:3},
  health:{wall:'#d2c9b9',roof:'#b8b29e',band:'#e7e1d4',pane:'#758783',width:.46,floors:2},
  hostel:{wall:'#c5bcac',roof:'#b3aa9d',band:'#dbd3c3',pane:'#6a7877',width:.39,floors:9},
  dining:{wall:'#b9ae9d',roof:'#718266',band:'#aab3a4',pane:'#748481',width:.73,floors:2},
  convention:{wall:'#cbc0ab',roof:'#bcb09d',band:'#e2dac9',pane:'#667775',width:.66,floors:2},
  academic:{wall:'#d2c6b2',roof:'#a9a99d',band:'#eee8d9',pane:'#71878a',width:.67,floors:3},
  courtyard:{wall:'#bdb5a4',roof:'#a9a99e',band:'#e5decf',pane:'#738588',width:.62,floors:4},
  annex:{wall:'#af9983',roof:'#a7a194',band:'#d8ccb4',pane:'#728582',width:.71,floors:3},
  residence:{wall:'#cbbdad',roof:'#b7b0a2',band:'#e0d4bd',pane:'#758184',width:.52,floors:3},
  pavilion:{wall:'#b6a590',roof:'#876e60',band:'#d3c6b5',pane:'#697c78',width:.57,floors:1},
  amenity:{wall:'#a6a198',roof:'#b4b2a4',band:'#d9d3c5',pane:'#687b76',width:.76,floors:2},
};
type BuildingKind=keyof typeof palette;
type SurveyBuilding={id:keyof typeof footprintHeights;p:Ring;holes?:Ring[];kind:BuildingKind;part?:string};
type Building=SurveyBuilding&{height:number};
const structures=(survey.structures as SurveyBuilding[]).map(building=>({
  ...building,height:footprintHeights[building.id],
}));

const approachRegions=survey.approachClearance as Ring[];
const pavedAreas=[...pavement.drive,...pavement.concrete,...pavement.courtyard];
const studioMess=structures.find(building=>building.part==='studio-mess')!;

function campusAreas(areas:readonly {p:Ring;holes?:Ring[]}[]) {
  const polygons=areas.map(({p,holes=[]})=>({
    p,holes,left:Math.min(...p.map(([x])=>x)),right:Math.max(...p.map(([x])=>x)),
    north:Math.min(...p.map(([,z])=>z)),south:Math.max(...p.map(([,z])=>z)),
  }));
  return (x:number,z:number)=>polygons.some(({p,holes,left,right,north,south})=>
    x>=left&&x<=right&&z>=north&&z<=south&&pointInPolygon(x,z,p)&&!holes.some(hole=>pointInPolygon(x,z,hole)));
}

const inCampusPaving=campusAreas(pavedAreas as {p:Ring;holes:Ring[]}[]);
const inCampusPlantingClearance=campusAreas([
  ...structures,...pavedAreas as {p:Ring;holes:Ring[]}[],...pavement.walk as {p:Ring;holes:Ring[]}[],
  ...[...approachRegions,...survey.courts as Ring[],...survey.northCages as Ring[],survey.football as Ring].map(p=>({p})),
]);

function ringPath(art:SiteArt,ring:Ring,width:number,level:number,color:string) {
  art.path([...exterior(ring),ring[0]],width,level,color);
}

function porticoAxis(face:Wall) {
  const a=face.point(0,0),b=face.point(1,0);
  const frontRight=(b[0]-a[0])*face.nz-(b[2]-a[2])*face.nx;
  // Anchor to the surveyed door, even when the portico projection is
  // removed from the wall outline and built separately with columns.
  const [x,z]=ecoleCentraleEntrance.center;
  const station=((x-a[0])*(b[0]-a[0])+(z-a[2])*(b[2]-a[2]))/face.length;
  return (station+Math.sign(frontRight)*ecoleCentralePorticoShift)/face.length;
}

function mass(art:SiteArt,plan:Ring,holes:Ring[],base:number,height:number,kind:BuildingKind,seed:number,floors?:number,foundation=true) {
  const profile=palette[kind];
  const levels=floors??profile.floors, course=height/levels, top=base+height;
  if(foundation){
    const bottom=Math.min(...plan.map(([x,z])=>art.floor(x,z)),base)-.065;
    art.prism(plan,bottom,base-bottom,kind==='engineering'||kind==='residence'?brickDark:granite,profile.band,holes);
  }
  art.prism(plan,base,height,profile.wall,profile.roof,holes);
  if(kind!=='library')roofEdge(art,plan,top,profile.band,kind==='engineering'?.12:.056);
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
      if(kind==='engineering'||kind==='academic'||kind==='courtyard'||kind==='technology'||kind==='it'){
        face.ledge(0,1,datum+course*.83,datum+course*.97,.036,profile.band);
      }
      for(let col=0;col<bays;col++){
        const bay=(col+.5)/bays, inset=(kind==='hostel'?.25:.35)/bays;
        if(face===front)continue;
        const choice=(seed+side*13+row*17+col*7)%19;
        const upper=datum+course*(kind==='hostel'?.71:.79);
        const lower=datum+course*(row===0?.35:.24);
        const on=choice===4||choice===12||choice===16;
        face.panel(bay-inset-.035/bays,bay+inset+.035/bays,lower-.031,upper+.027,
          kind==='hostel'?'#75716e':profile.band,'solid',.016);
        face.panel(bay-inset,bay+inset,lower,upper,on?'#c3ab84':choice%3===0?'#536c6c':profile.pane,on?'lamp':'glass',.022);
        if(kind==='hostel'){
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

function stoneWall(s:Yard,start:number,end:number,v:number,height:number) {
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
  stoneWall(gate,-2.43,-.79,0,.23);
  stoneWall(gate,.79,2.33,0,.23);
  const sign=gate.rectangle(-1.48,-.08,1.20,.155);
  art.prism(sign,y+.07,.148,'#716e62');
  const signFront=edgeFacing(walls(art,sign),-1,0);
  signFront.panel(.035,.97,y+.10,y+.217,'#e3ded2','solid',.017);
  facadeMark(signFront,'MAHINDRA UNIVERSITY',.51,y+.16,.144,.098,.024,'#8d403e',false);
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
  const {front:mainFace}=mass(art,b.p,b.holes??[],base,b.height,'engineering',2);
  if(!mainFace)return;
  const [cx,,cz]=mainFace.point(porticoAxis(mainFace),base);

  const portico=yard(art,cx,cz,-ecoleCentraleEntrance.angle);
  const w=1.89, landing=base+.085, cornice=base+b.height*.80;
  const crest=cornice+.165, peak=crest+.37, projection=.71;
  const frontBand=base+b.height*.40;
  mainFace.ledge(0,1,base+b.height*.79,base+b.height,.060,ivory);
  mainFace.ledge(0,1,frontBand,frontBand+.027,.076,ivory);
  mainFace.ledge(0,1,frontBand+.185,frontBand+.209,.070,ivory);
  const front=edgeFacing(walls(art,portico.rectangle(0,-.065,2.15,.12)),mainFace.nx,mainFace.nz);
  const sideWall=edgeFacing(walls(art,portico.rectangle(-1.55,-.05,1.03,.14)),front.nx,front.nz);
  sideWall.ledge(0,1,base+.055,base+b.height*.79,.02,brick);
  facadeMark(sideWall,'Mahindra University',.5,landing+.445,.808,.205,.037,'#fffaf1',false,'MU WALL');
  const axis=.5;

  const forecourt=portico.rectangle(0,1.03,2.25,1.94);
  art.grade(forecourt,.075,'#b7ae9e');
  art.path([portico.at(0,1.96),portico.at(-.055,2.11),portico.at(-.15,2.29)],.48,.088,'#baaa94');
  for(const u of [-.96,.96]){
    const edge=portico.rectangle(u,1.85,.27,.43);
    art.grade(edge,.091,'#8a995f');
    art.path([...edge,edge[0]],.04,.099,'#a2967c');
  }
  const backOfStair=projection+.14, stepDepth=.094;
  for(let i=0;i<7;i++){
    portico.box(0,backOfStair+i*stepDepth,w+.21,stepDepth+.012,.212-i*.027,landing-.201,'#857c70');
    portico.box(0,backOfStair+i*stepDepth+.043,w+.21,.019,.012,landing+.011-i*.027,'#d7cbb7');
  }
  portico.box(0,.400,w+.23,.866,.073,landing-.058,'#c3b7a6');
  front.ledge(axis-1.03/front.length,axis+1.03/front.length,landing,landing+.77,.046,ivory);
  for(const [lo,hi] of [[-.87,-.54],[-.45,.45],[.54,.87]]){
    front.panel(axis+lo/front.length,axis+hi/front.length,landing+.025,landing+.70,'#506b70','glass',.052);
    front.ledge(axis+lo/front.length,axis+hi/front.length,landing+.37,landing+.395,.068,'#cbc6b8');
    front.ledge(axis+(lo+hi-.027)/2/front.length,axis+(lo+hi+.027)/2/front.length,
      landing+.032,landing+.70,.067,'#a49989');
  }
  front.panel(axis-.265/front.length,axis+.265/front.length,landing+.034,landing+.243,'#b49974','lamp',.058);
  front.ledge(axis-.34/front.length,axis+.34/front.length,landing+.261,landing+.304,.075,ivory);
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
  art.surface([left,right,top],'#f5efe5');
  for(const side of [-1,1]){
    const e=portico.point(side*w/2,.797,crest);
    art.surface([e,portico.point(side*w/2,-.052,crest),portico.point(0,-.052,peak),top],'#b3a99b');
    for(const line of [0,.042])art.beam(portico.point(side*w/2,.810,crest-line),
      portico.point(0,.810,peak-line),line===0?.030:.016,line===0?'#f7f0e3':'#bbb1a0');
  }
  const sign=edgeFacing(walls(art,portico.rectangle(0,.78,w,.073)),front.nx,front.nz);
  facadeMark(sign,'MAHINDRA UNIVERSITY',.5,crest+.174,.318,.318,.008,'#363237',false);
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


function solarRoof(art:SiteArt,b:Building,top:number,coverage:number) {
  const roof=frame(b.p);
  const onRoof=(x:number,z:number)=>pointInPolygon(x,z,b.p)&&!b.holes?.some(h=>pointInPolygon(x,z,h));
  for(let u=-roof.w/2+.43;u<roof.w/2-.20;u+=.54){
    for(let v=-roof.d/2+.31;v<roof.d/2-.20;v+=.41){
      const col=Math.floor((u+roof.w/2)/.54),row=Math.floor((v+roof.d/2)/.41);
      if(row%5===0||col%8===0||(row*7+col*3)%13>coverage)continue;
      if(![-.25,.25].every(dx=>[-.17,.17].every(dz=>onRoof(...roof.at(u+dx,v+dz)))))continue;
      const point=roof.at(u,v);
      art.box(...point,.49,.32,.036,top+.044,'#54646e',roof.angle,'metal');
      art.box(...point,.013,.304,.008,top+.081,'#78888d',roof.angle,'metal');
    }
  }
}

function technologyCentre(art:SiteArt,b:Building,seed:number) {
  const base=art.floor(...middle(b.p))+.080, top=base+b.height;
  const academic=b.part==='it-1'||b.part==='it-2';
  const {faces}=mass(art,b.p,b.holes??[],base,b.height,academic?'it':'technology',seed,
    academic?4:Math.round(b.height/.47));
  solarRoof(art,b,top,academic?8:10);
  if(!academic){
    if(b.part!=='tech-main')return;
    // Office doors open on the internal loop, behind the southern compound wall.
    const front=edgeFacing(faces,-1,0);
    const y=base+.08;
    front.panel(.36,.63,y,y+.28,'#4f696d','glass',.044);
    front.ledge(.31,.68,y+.29,y+.34,.19,'#d5d0c3');
    word(front,'TECH MAHINDRA',.50,y+.316,.014,'#515c5b',false,.20);
    return;
  }
  const blockOne=b.part==='it-1';
  const [a,c,inside]:MapPoint[]=blockOne
    ?[[-310.71,-1852.53],[-311.0,-1848.74],[-308.98,-1850.92]]
    :[[-312.30,-1847.40],[-315.79,-1847.62],[-313.85,-1845.78]];
  const length=Math.hypot(c[0]-a[0],c[1]-a[1]),width=length*.5;
  const entry=yard(art,(a[0]+c[0])*.5,(a[1]+c[1])*.5,Math.atan2(c[1]-a[1],c[0]-a[0]));
  const silver='#b5baba',rim='#d4d5ce',window='#365363',dark='#58737b';
  const bays=12, recess=(u:number)=>-.49*(1-(u/width)**2);
  const across=Array.from({length:bays+1},(_,i)=>-width+length*i/bays);
  const curved=across.map(u=>entry.at(u,recess(u)));
  const vestibule=[...curved,inside];
  art.prism(vestibule,base,b.height-.034,window,'#bdb9ae');
  const band=top-.045, lower=base+.112;
  for(const [i,u] of across.slice(0,-1).entries()){
    const next=across[i+1];
    const glass=(x:number,y:number)=>entry.point(x,recess(x)+.025,y);
    art.surface([glass(u,lower),glass(next,lower),glass(next,band),glass(u,band)],i%4===0?dark:window,'glass');
    for(const share of [.27,.49,.70,.89]){
      const y=lower+(band-lower)*share;
      art.beam(glass(u,y),glass(next,y),.017,'#596d73');
    }
    art.beam(glass(u,lower),glass(u,band),.021,'#718388');
    const cornice=(x:number,y:number)=>entry.point(x,recess(x)+.42,y);
    art.surface([cornice(u,band-.16),cornice(next,band-.16),cornice(next,band+.002),cornice(u,band+.002)],silver);
    art.surface([cornice(u,band+.002),cornice(next,band+.002),glass(next,band+.002),glass(u,band+.002)],rim);
    art.beam(cornice(u,band-.16),cornice(u,band),.016,'#8a9392');
  }
  const y=base+.132,ground=entry.grade(0,1.02)+.068;
  const doorFloor=Math.max(y,ground+.038);
  for(const side of [-1,1]){
    const col=side*width*.68,v=recess(col)+.38;
    const p=entry.at(col,v),foot=art.floor(...p)+.085;
    art.cylinder(...p,.069,Math.max(.11,band-.16-foot),foot,'#d5d7d0',12,.053);
    const jamb=side*.365;
    entry.box(jamb,recess(jamb)+.066,.063,.055,.239,doorFloor,'#819698');
    const plant=entry.at(side*width*.86,.31);
    if(!inCampusPaving(...plant))art.tree(...plant,.75,'#758964',true);
  }
  const center=entry.rectangle(0,-.07,1.19,.76);
  art.prism(center,Math.min(doorFloor-.06,entry.grade(0,.30)),.18,'#b4ae9f','#c4bcb1');
  entry.box(0,recess(0)+.084,.69,.063,.235,doorFloor+.009,'#465f61','glass');
  entry.box(0,recess(0)+.120,.024,.027,.225,doorFloor+.009,'#91a29f');
  entry.box(0,recess(0)+.30,.97,.49,.073,doorFloor+.257,'#c3c5bc');
  for(let i=0;i<5;i++){
    const v=.35+i*.123,bottom=entry.grade(0,v)+.036,level=doorFloor-i*.026;
    entry.box(0,v,1.23,.135,Math.max(.024,level-bottom),bottom,'#c3b5a2');
  }
  const ramp=(u:number,v:number)=>entry.point(u,v,Math.max(entry.grade(u,v)+.088,doorFloor-(v-.19)*.19));
  art.surface([ramp(.62,.20),ramp(.93,.20),ramp(.93,1.09),ramp(.62,1.09)],'#c1b8ab');
  const first=ramp(.94,.20),last=ramp(.94,1.09);
  art.beam([first[0],first[1]+.105,first[2]],[last[0],last[1]+.105,last[2]],.019,'#707d7b');
  art.path([entry.at(0,.88),entry.at(0,1.22)],1.16,.107,'#beb7a9');
  art.glow(...entry.at(0,.09),doorFloor+.21,1.9,6);
}

function libraryWingDoors(art:SiteArt,faces:Wall[],base:number) {
  for(const front of faces.filter(face=>face.nx<-.92&&face.length>2.85&&face.point(.5,base)[0]<-304.64)){
    const [x,,z]=front.point(.5,base);
    const entry=yard(art,x,z,-Math.atan2(front.nx,front.nz));
    const floor=Math.max(base+.055,entry.grade(0,.52)+.128);
    const half=.475/front.length;
    front.panel(.5-half,.5+half,floor,floor+.267,'#4b696d','glass',.068);
    for(const u of [-.48,0,.48])entry.box(u,.078,.025,.045,.273,floor,'#bec5bd');
    for(const u of [-.072,.072])entry.box(u,.103,.028,.043,.055,floor+.105,'#d9ded1');
    front.ledge(.5-half-.019,.5+half+.019,floor+.27,floor+.302,.147,'#e2ded1');
    for(let i=0;i<4;i++){
      const v=.21+i*.163,y=floor-i*.036,bottom=Math.min(y-.025,entry.grade(0,v)+.035);
      entry.box(0,v,1.18,.175,y-bottom,bottom,'#c0b7a5');
    }
    art.path([entry.at(0,.76),entry.at(0,.96)],.56,.117,'#c6baa7');
    art.glow(...entry.at(0,.23),floor+.225,1.35,3.7);
  }
}

function library(art:SiteArt,b:Building) {
  const base=art.floor(...middle(b.p))+.078,top=base+.48;
  const holes=b.holes??[];
  const {faces}=mass(art,b.p,holes,base,.46,'library',7,1);
  roofEdge(art,b.p,top,'#f0eee5',.172);
  for(const face of faces){
    if(face.length<.46)continue;
    face.ledge(.04,.96,base+.061,base+.108,.029,'#a6a396');
  }
  solarRoof(art,b,top+.014,7);
  libraryWingDoors(art,faces,base);
  const entry=yard(art,-303.82,-1875.46,Math.PI/2);
  const grade=entry.grade(0,1.63)+.072, floor=Math.max(grade+.19,base+.033);
  const awning=floor+.34;
  entry.box(0,.13,1.62,.38,.33,floor-.012,'#bdbeb1');
  entry.box(0,.33,1.26,.066,.243,floor+.015,'#496361','glass');
  const canopy=entry.rectangle(0,.55,1.82,1.06);
  art.prism(canopy,awning,.107,'#f2eadc');
  gable(art,entry,0,.55,1.74,.99,awning+.107,.21,'#ae6557','#9c584c',.78);
  for(const side of [-1,1]){
    entry.box(side*.66,.80,.104,.12,awning-floor,floor,'#dedacd');
    entry.box(side*.64,.39,.033,.046,.23,floor+.025,'#b0b1a6');
    entry.box(side*1.03,1.0,.38,1.16,.059,grade-.018,'#a5a18e');
    for(let i=0;i<6;i++){
      const p=entry.at(side*1.03,.49+i*.18);
      art.rock(...p,.103,.079,art.floor(...p)+.082,i%3?'#637b54':'#bea358',i);
    }
    const palm=entry.at(side*1.22,.73);
    art.tree(...palm,.82,'#6d8356',true);
  }
  entry.box(0,.66,1.45,.83,.073,floor-.069,'#c8bcab');
  const sideRamp=-.75;
  const rampPoint=(u:number,v:number)=>entry.point(u,v,Math.max(entry.grade(u,v)+.074,floor-(v-1.01)*.23));
  art.surface([rampPoint(sideRamp-.15,1.01),rampPoint(sideRamp+.15,1.01),
    rampPoint(sideRamp+.15,1.86),rampPoint(sideRamp-.15,1.86)],'#c8beb1');
  for(let i=0;i<5;i++){
    const v=1.035+i*.126,y=floor-i*.033,ground=Math.min(y-.028,entry.grade(.15,v)+.032);
    entry.box(.155,v,1.06,.135,y-ground,ground,'#b9a995');
    entry.box(.155,v+.058,1.06,.025,.013,y,'#ded3c4');
  }
  for(const u of [sideRamp-.16,sideRamp+.16]){
    const a=rampPoint(u,1.01),b=rampPoint(u,1.86);
    art.beam([a[0],a[1]+.11,a[2]],[b[0],b[1]+.11,b[2]],.019,'#818b87');
  }
  art.grade(entry.rectangle(0,1.94,1.41,.50),.112,'#cbbfae');
  art.glow(...entry.at(0,.78),awning-.02,2.1,6.6);
}

function hostel(art:SiteArt,b:Building,seed:number) {
  const studio=b.part==='studio-apartments';
  const base=studio?art.floor(...middle(studioMess.p))+.075+studioMess.height:art.floor(...middle(b.p))+.075;
  const floors=Math.round(b.height/.31);
  const {faces}=mass(art,b.p,b.holes??[],base,b.height,'hostel',seed,floors,!studio);
  const top=base+b.height;
  const roof=frame(b.p);
  for(let u=-roof.w/2+.65;u<roof.w/2-.52;u+=1.25){
    for(let v=-roof.d/2+.67;v<roof.d/2-.55;v+=1.41){
      if(![-.29,.29].every(dx=>[-.21,.21].every(dz=>pointInPolygon(...roof.at(u+dx,v+dz),b.p))))continue;
      equipment(art,roof,u,v,.53,.37,top,.090);
    }
  }
  for(const [i,face] of faces.entries()){
    if(face.length<1.20)continue;
    face.ledge(.06,.94,base+.235,base+.283,.052,'#ddd4c6');
    for(let u=.45;u<face.length-.38;u+=1.03){
      const t=u/face.length;
      face.panel(t-.053/face.length,t+.053/face.length,base+.28,top-.12,
        i%3?'#b0a599':'#948a7f','solid',.046);
    }
  }
  if(studio)return;
  const front=edgeFacing(faces.filter(face=>face.length>1.12),...(
    b.part==='phase-3'?[1,0]:b.part==='phase-1'?[0,-1]:b.part==='phase-2'?[0,1]:[-.4,.6]) as MapPoint);
  const [x,,z]=front.point(.53,base);
  const entry=yard(art,x,z,-Math.atan2(front.nx,front.nz));
  front.panel(.44,.62,base+.036,base+.257,'#525a52','glass',.069);
  entry.box(0,.175,.77,.40,.053,base+.30,'#d0c4b2');
  art.glow(...entry.at(0,.23),base+.26,1.4,4.2);
}

function campusDining(art:SiteArt,b:Building) {
  const base=art.floor(...middle(b.p))+.075;
  const top=base+b.height;
  const {faces}=mass(art,b.p,[],base,b.height,'dining',11,2);
  art.prism(b.p,top-.015,.038,'#b9baa7','#657d63');
  for(const face of faces){
    for(let row=0;row<2;row++){
      const y=base+.11+row*b.height/2;
      face.ledge(.04,.96,y-.037,y-.014,.095,'#777f73');
      const bays=Math.round(face.length/.58);
      for(let i=0;i<bays;i++){
        const t=(i+.5)/bays;
        face.panel(t-.34/bays,t+.34/bays,y,y+.144,'#c3a979','lamp',.058);
      }
    }
  }
  const front=edgeFacing(faces,0,1);
  word(front,'STUDIO APARTMENTS',.50,base+.325,.012,'#ded7c0',false,.093);
  word(front,'MESS',.50,base+.281,.009,'#e4dac6',false,.093);
  const [x,,z]=front.point(.5,base,.22);
  art.glow(x,z,base+.32,2.8,7);
}

function conventionCentre(art:SiteArt,b:Building) {
  const base=art.floor(...middle(b.p))+.074,top=base+b.height;
  const {faces}=mass(art,b.p,[],base,b.height,'convention',7,2);
  if(b.part==='convention-entry'){
    const entry=yard(art,-320.04,-1881.46);
    for(const side of [-1,1]){
      const corner=entry.point(side*1.44,.59,top+.083);
      art.beam(entry.point(0,-1.55,top+.139),corner,.089,'#e6e0d2');
      art.beam(corner,entry.point(side*1.44,1.04,base+.11),.075,'#e5dfd0');
    }
    const sign=edgeFacing(faces,0,-1);
    word(sign,'CONVENTION CENTRE',.50,base+.43,.012,'#ece3d0');
    return;
  }
  const hall=yard(art,-320.03,-1878);
  gable(art,hall,0,0,3.27,3.42,top+.026,.21,'#b9b3a3','#aaa594',.26);
  for(const side of [-1,1]){
    for(const v of [-1.35,.39]){
      const roof=yard(art,...hall.at(side*1.89,v));
      gable(art,roof,0,0,.91,.91,top+.029,.23,'#a86f56','#8f6050',.38);
    }
  }
  const gym=edgeFacing(faces,0,1);
  word(gym,'MAHINDRA GYM',.50,base+.63,.012,'#e1dcd1');
  art.glow(...hall.at(0,1.70),base+.47,2.4,6.8);
}

function oldResidence(art:SiteArt,b:Building,i:number) {
  const base=art.floor(...middle(b.p))+.077, top=base+b.height;
  const {faces}=mass(art,b.p,b.holes??[],base,b.height,'residence',i);
  const roof=frame(b.p);
  if(b.p.length<15)return;
  const core=roof.at(0,0);
  if(pointInPolygon(...core,b.p)){
    art.box(...core,.67,.95,.125,top+.023,'#beae9b',roof.angle);
    art.box(...core,.50,.77,.038,top+.147,'#827b6e',roof.angle);
  }
  for(const side of [-1,1]){
    for(const v of [-.62,.68]){
      const spot=roof.at(side*.76,v);
      if(!pointInPolygon(...spot,b.p))continue;
      art.box(...spot,.51,.52,.10,top+.016,'#8f8e81',roof.angle);
    }
  }
  const front=edgeFacing(faces,0,1);
  front.ledge(.27,.73,base+.27,base+.33,.24,'#cbbcac');
  front.panel(.36,.64,base+.052,base+.254,'#797368','glass',.053);
  const [x,,z]=front.point(.5,base,.16);
  art.glow(x,z,base+.31,1.32,3.6);
}

function fieldAndTrack(art:SiteArt) {
  const field=yard(art,...mahindraTrackCenter,.269);
  const capsule=(r:number):Ring=>[0,1].flatMap(side=>Array.from({length:25},(_,i)=>{
    const angle=Math.PI*(side+i/24);
    return field.at(r*Math.cos(angle),r*Math.sin(angle)+(side?-4.26:4.26));
  }));
  const trackWidth=3.82, turfWidth=3.09;
  art.grade(capsule(trackWidth+.18),.077,'#c7bfaa');
  art.grade(capsule(trackWidth),.086,'#a76e60');
  art.grade(capsule(turfWidth),.091,'#7d9b5c');
  for(let lane=0;lane<=6;lane++){
    ringPath(art,capsule(turfWidth+(trackWidth-turfWidth)*lane/6),.027,.112,'#e6d8bf');
  }
  const halfPitch=5.92,halfWidth=2.49;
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
    art.path([field.at(3.13,side*2.55),field.at(3.79,side*2.55)],.039,.119,ivory);
    for(const u of [-4.01,4.03]){
      const location=field.at(u,side*2.87), y=art.floor(...location);
      art.cylinder(...location,.059,1.68,y,'#aaa799',8,.030);
      field.box(u,side*2.87,.50,.08,.12,y+1.65,'#8c8980');
      field.box(u,side*2.87,.43,.082,.065,y+1.675,'#e5d1ad','lamp');
      art.glow(...location,y+1.70,4.3,15);
    }
  }
  const fence=capsule(trackWidth+.12);
  // A gate on the east straight continues the Engineering Block crossing into the track.
  const gateFrom=field.at(trackWidth+.12,2.29),gateTo=field.at(trackWidth+.12,2.91);
  fence.push(gateFrom,gateTo);
  for(let i=0;i<fence.length;i++){
    const [x,z]=fence[i],[nx,nz]=fence[(i+1)%fence.length];
    if(i===fence.length-2){
      for(const [gx,gz] of [gateFrom,gateTo]){
        const y=art.floor(gx,gz)+.094;
        art.beam([gx,y,gz],[gx,y+.29,gz],.051,'#51685b');
      }
      continue;
    }
    const y=art.floor(x,z)+.097, ny=art.floor(nx,nz)+.097;
    art.beam([x,y+.245,z],[nx,ny+.245,nz],.026,'#687e6d');
    art.beam([x,y,z],[nx,ny,nz],.034,'#a7a691');
    if(i%2===0)art.beam([x,y,z],[x,y+.255,z],.026,'#5f7661');
  }
  for(let i=0;i<15;i++){
    const u=6.20+(i%4)*.46,v=-4.5+i*.54;
    const [x,z]=field.at(u,v),size=.10+(i*7%11)*.031;
    if(pointInPolygon(x,z,approachRegions[1])||inCampusPaving(x,z))continue;
    art.rock(x,z,size,size*.69,art.floor(x,z)+.021,i%3===0?'#a8a291':'#8c8a7d',i*1.64);
  }
}

function courtsAndPool(art:SiteArt) {
  ballCourts(art,(survey.courts as Ring[]).slice(0,2),true);
  const track=yard(art,...mahindraTrackCenter,.269);
  const stands=yard(art,...track.at(-4.33,1.6),.269+Math.PI/2);
  const foot=stands.grade(0,0)-.025;
  for(let row=0;row<4;row++)stands.box(0,-.31+row*.15,2.56,.18,.12+row*.069,foot,'#b7a68f');
  art.grade(stands.rectangle(0,.08,2.80,.98),.077,'#9d9382');
  const pool=yard(art,-319.98,-1874.42,-.06);
  art.grade(oval(...pool.at(0,0),1.97,1.39,28),.121,'#ba9a7b');
  art.grade(pool.rectangle(0,0,2.49,1.46),.123,'#c0a68a');
  art.grade(oval(...pool.at(.64,.90),.25,.24,22),.131,'#7b9fa4');
  art.grade(pool.rectangle(0,0,1.92,.85),.131,'#79a6a7');
  ringPath(art,pool.rectangle(0,0,1.94,.87),.039,.136,'#d3d5c8');
  for(let i=-2;i<=2;i++)art.path([pool.at(-.90,i*.142),pool.at(.90,i*.142)],.023,.139,'#a5cbc3');
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const x=side*.94,z=(i-1)*.21;
      pool.box(x,z,.15,.105,.048,pool.grade(x,z)+.137,ivory);
    }
  }
}

function* campusWall(art:SiteArt,outline:Ring,office=false) {
  const segmentCount=outline.length-(office?1:0);
  for(let i=0;i<segmentCount;i++){
    const [x,z]=outline[i],[nx,nz]=outline[(i+1)%outline.length];
    const length=Math.hypot(nx-x,nz-z),count=Math.max(1,Math.ceil(length/.87));
    const wall=office?'#878476':'#77796e',coping='#a5a090',rails='#68766e';
    const walled=office||x<-324||z>-1831;
    for(let j=0;j<count;j++){
      const point=(t:number):MapPoint=>[x+(nx-x)*(j+t)/count,z+(nz-z)*(j+t)/count];
      const a=point(0),b=point(1),mid=point(.5);
      if(mahindraWestGates.some(([gx,gz,half])=>Math.hypot(mid[0]-gx,mid[1]-gz)<half))continue;
      const gradeA=art.floor(...a),gradeB=art.floor(...b);
      const base=(p:MapPoint,y:number,h:number):[number,number,number]=>[p[0],y+h,p[1]];
      art.beam(base(a,gradeA,.067),base(b,gradeB,.067),.158,wall,.138);
      if(walled)art.beam(base(a,gradeA,.195),base(b,gradeB,.195),.123,i%3===0?'#838173':wall,.116);
      art.beam(base(a,gradeA,.263),base(b,gradeB,.263),.063,walled?coping:rails);
      if(!walled){
        art.beam(base(a,gradeA,.171),base(b,gradeB,.171),.020,rails);
        art.beam(base(a,gradeA,.067),base(a,gradeA,.294),.046,rails);
      }else if(j%2===0)art.box(...a,.23,.22,.30,gradeA-.014,'#929081');
    }
    if(!office&&i%3===2)art.box(x,z,.135,.137,.068,art.floor(x,z)+.283,'#bea98b',0,'lamp');
    yield;
  }
}

function officeEntrance(art:SiteArt) {
  const [x,z,half]=mahindraWestGates[1],entry=yard(art,x,z,Math.PI/2);
  const y=entry.grade(0,0);
  for(const side of [-1,1]){
    entry.box(side*(half+.13),0,.15,.23,.48,y,'#a3a092');
    entry.box(side*(half+.13),0,.19,.25,.036,y+.48,'#c5bba7');
    entry.box(side*.42,-.30,.048,.051,.18,y,'#6d6b5d');
    entry.box(side*.20,-.31,.50,.038,.028,y+.16,'#bca680');
  }
  const sign=edgeFacing(walls(art,entry.rectangle(1.13,-.065,.71,.14)), -1,0);
  sign.ledge(.02,.98,y+.19,y+.36,.014,'#5f655b');
  word(sign,'TECH MAHINDRA',.50,y+.257,.010,'#dfd5bd');
}

function ballCourts(art:SiteArt,outlines:Ring[],tennis:boolean) {
  const fenceEdges=new Set<string>(),fenceCorners=new Set<string>();
  for(const [index,outline] of outlines.entries())ballCourt(art,outline,index,tennis,fenceEdges,fenceCorners);
}

function ballCourt(art:SiteArt,outline:Ring,index:number,tennis:boolean,fenceEdges:Set<string>,fenceCorners:Set<string>) {
  const f=frame(outline);
  const court=yard(art,f.x,f.z,-f.angle+(f.w>f.d?Math.PI/2:0));
  const w=Math.min(f.w,f.d)*.87,d=Math.max(f.w,f.d)*.90;
  const line='#e3dec7',skin=tennis?'#5f787a':index===0?'#676b7a':'#926c61';
  art.grade(outline,.123,tennis?'#719177':'#879482');
  art.grade(court.rectangle(0,0,w,d),.129,skin);
  ringPath(art,court.rectangle(0,0,w,d),.019,.134,line);
  art.path([court.at(-w/2,0),court.at(w/2,0)],.017,.136,line);
  if(tennis){
    for(const u of [-w*.36,w*.36])art.path([court.at(u,-d/2),court.at(u,d/2)],.016,.136,line);
    for(const v of [-d*.267,d*.267])art.path([court.at(-w*.36,v),court.at(w*.36,v)],.016,.136,line);
    art.path([court.at(0,-d*.267),court.at(0,d*.267)],.016,.136,line);
    for(const side of [-1,1]){
      const [x,z]=court.at(side*w*.51,0),y=art.floor(x,z)+.124;
      art.cylinder(x,z,.021,.146,y,'#4d625a',8);
    }
    const net=(u:number,h:number)=>court.point(u,0,court.grade(u,0)+h);
    art.beam(net(-w*.51,.252),net(w*.51,.252),.018,'#dad8c7');
    art.surface([net(-w*.5,.13),net(w*.5,.13),net(w*.5,.246),net(-w*.5,.246)],'#687870');
  }else{
    for(const side of [-1,1]){
      art.grade(court.rectangle(0,side*d*.375,w*.36,d*.25),.132,'#ae7f69');
      const arc=Array.from({length:19},(_,i)=>court.at(w*.37*Math.cos(i*Math.PI/18),
        side*(d*.47-w*.345*Math.sin(i*Math.PI/18))));
      art.path(arc,.020,.136,line);
      const base=court.grade(0,side*d*.53)+.134;
      court.box(0,side*d*.53,.037,.038,.34,base,'#dadbd1');
      court.box(0,side*d*.479,.18,.022,.098,base+.255,'#dfd9c8');
      const hoop=court.at(0,side*d*.443);
      art.cylinder(...hoop,.046,.013,base+.251,'#af7c60',11,.046);
    }
    ringPath(art,oval(...court.at(0,0),w*.13,w*.13,20),.020,.136,line);
  }
  const fence=exterior(outline);
  for(const [i,a] of fence.entries()){
    const b=fence[(i+1)%fence.length];
    const edge=[a.join(','),b.join(',')].sort().join('|');
    if(fenceEdges.has(edge))continue;
    fenceEdges.add(edge);
    const g=art.floor(...a)+.128,h=art.floor(...b)+.128;
    art.beam([a[0],g+.28,a[1]],[b[0],h+.28,b[1]],.024,'#596f64');
    const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.58);
    const corner=a.join(',');
    const start=fenceCorners.has(corner)?1:0;
    fenceCorners.add(corner);
    for(let j=start;j<count;j++){
      const x=a[0]+(b[0]-a[0])*j/count,z=a[1]+(b[1]-a[1])*j/count;
      art.cylinder(x,z,.018,.277,art.floor(x,z)+.128,'#596f64',7);
    }
  }
}

function northRecreation(art:SiteArt) {
  const pitch=survey.football as Ring, grass='#517e4d';
  art.grade(pitch,.094,grass);
  const field=yard(art,-333.71,-1889.18,.02),w=7.60,d=9.20;
  art.grade(field.rectangle(0,0,w,d),.109,'#577f4d');
  for(let row=0;row<8;row++){
    if(row%2)art.grade(field.rectangle(0,-d/2+(row+.5)*d/8,w,d/8),.112,'#608653');
  }
  const white='#dce1cd';
  ringPath(art,field.rectangle(0,0,w,d),.032,.120,white);
  ringPath(art,oval(...field.at(0,0),.74,.74,30),.032,.120,white);
  art.path([field.at(-w/2,0),field.at(w/2,0)],.030,.120,white);
  for(const side of [-1,1]){
    for(const [reach,half] of [[1.38,1.78],[.52,.75]]){
      const line=side*d/2;
      art.path([field.at(-half,line),field.at(-half,line-side*reach),
        field.at(half,line-side*reach),field.at(half,line)],.028,.120,white);
    }
    const end=side*d/2,y=field.grade(0,end)+.117;
    for(const u of [-.36,.36]){
      field.box(u,end,.030,.026,.246,y,white);
      art.beam(field.point(u,end,y+.235),field.point(u,end+side*.23,y),.017,white);
    }
    field.box(0,end,.75,.024,.025,y+.24,white);
    for(let u=-.33;u<=.34;u+=.082)art.beam(field.point(u,end,y+.23),field.point(u,end+side*.22,y+.025),.010,'#b7c6b7');
  }
  ballCourts(art,survey.northCages as Ring[],false);
  const access:Ring=[[-327.23,-1884.18],[-326.25,-1883.66],[-324.92,-1884.22],[-322.99,-1883.58],[-321.65,-1883.76],[-320.08,-1884.13],[-318.35,-1883.70]];
  art.path(access,.53,.099,'#a99e88');
  art.path([access[5],[-320.04,-1882.92]],.45,.105,'#baaf9b');
  for(const [x,z] of [[-326.48,-1884.00],[-323.09,-1883.84],[-321.17,-1884.33],[-318.46,-1883.95]]){
    poleLight(art,x,z,.44);
  }
}

function parkingCourt(art:SiteArt,x:number,z:number,w:number,d:number,angle:number,stalls:number) {
  const lot=yard(art,x,z,angle);
  const boundary=lot.rectangle(0,0,w,d);
  art.grade(boundary,.107,'#929084');
  ringPath(art,boundary,.061,.116,'#c3b7a0');
  const carColors=['#e2dfd5','#7e8584','#a2786b','#b4b9aa','#729092','#646b70'];
  for(const side of [-1,1])for(let i=0;i<stalls;i++){
    const step=(d-.38)/stalls,v=-d/2+.19+i*step;
    const u=side*(w*.5-.26);
    art.path([lot.at(u-side*.23,v),lot.at(u+side*.20,v)],.018,.119,'#ded6be');
    if((i*5+side+8)%7>3)continue;
    const base=lot.grade(u,v+.48*step)+.117;
    const color=carColors[(i+side+carColors.length)%carColors.length];
    lot.box(u,v+.48*step,.396,.165,.086,base,color);
    lot.box(u-.03,v+.48*step,.187,.147,.058,base+.077,'#677d7b');
    lot.box(u-.03,v+.48*step,.101,.144,.027,base+.110,color);
  }
  for(const side of [-1,1])poleLight(art,...lot.at(w/2+.12,side*d*.36),.52);
}

function parkingDeck(art:SiteArt,b:Building) {
  const f=frame(b.p);
  const garage=yard(art,f.x,f.z,-f.angle+(f.w>f.d?Math.PI/2:0));
  const width=Math.min(f.w,f.d),depth=Math.max(f.w,f.d);
  const base=garage.grade(0,-depth*.45)+.069, storey=.342,top=base+3*storey;
  const light='#d7b991',slab='#b6b3a8',shadow='#878882',mark='#ede4cd';
  const rampSide=width*.36,rampRun=2.26;
  const cut=garage.rectangle(rampSide,0,width*.22,rampRun+.07);
  const grade=garage.grade(0,0);
  art.prism(b.p,Math.min(grade-.32,base-.13),Math.max(.13,base-(grade-.32)),shadow);
  const cars=['#af766d','#a4ab9c','#dfdad0','#748d97','#a79578','#717e81'];
  for(let level=0;level<=3;level++){
    const y=base+level*storey;
    art.prism(b.p,y-.056,.056,slab,level===3?'#85857a':'#99988e',level>0?[cut]:[]);
    for(const side of [-1,1]){
      const x=side*(width*.50-.016), parking=side*width*.29;
      for(let j=0;j<=6;j++){
        const v=-depth*.46+j*depth*.152;
        if(level<3)garage.box(x,v,.116,.128,storey,y,shadow);
        if(level>0&&j<6){
          const next=v+depth*.152;
          art.beam(garage.point(x,v,y+.108),garage.point(x,next,y+.108),.024,'#626d67');
          garage.box(x,v,.061,.061,.13,y,slab);
        }
        if(side===1&&Math.abs(v)<rampRun*.62)continue;
        garage.box(parking,v,.42,.018,.010,y+.005,mark);
        if((j*5+level*3+side+7)%7<2)continue;
        const color=cars[(j+level+side+cars.length)%cars.length];
        garage.box(parking,v+.202,.39,.162,.082,y+.012,color);
        garage.box(parking-.032,v+.202,.172,.14,.044,y+.088,'#647678');
        garage.box(parking-.031,v+.202,.104,.137,.022,y+.122,color);
      }
      if(level<3){
        garage.box(x,0,.063,depth*.955,.061,y+.265,slab);
        garage.box(x-side*.025,0,.023,depth*.91,.024,y+.250,light,'lamp');
      }
    }
    for(const end of [-1,1]){
      const v=end*depth*.481;
      for(const u of [-width*.45,0,width*.45]){
        if(level<3)garage.box(u,v,.127,.118,storey,y,shadow);
        if(level===3)garage.box(u,v,.086,.08,.14,y,slab);
      }
      if(level>0)garage.box(0,v,width*.92,.061,.084,y,slab);
    }
    if(level<3){
      const direction=level%2?1:-1;
      const near=direction*rampRun*.5,far=-near;
      const a=garage.point(rampSide-.36,near,y),b=garage.point(rampSide+.36,near,y);
      const c=garage.point(rampSide+.36,far,y+storey),d=garage.point(rampSide-.36,far,y+storey);
      art.surface([d,c,b,a],'#a3a198');
      for(const [p,q] of [[a,d],[b,c]]){
        art.beam([p[0],p[1]+.08,p[2]],[q[0],q[1]+.08,q[2]],.033,slab);
        art.beam(p,q,.054,shadow);
      }
      const [x,z]=garage.at(-width*.18,0);
      art.glow(x,z,y+.22,1.19,3.1);
    }
  }
  garage.box(-width*.34,depth*.40,.47,.63,.26,top,'#aaa79c');
  garage.box(-width*.34,depth*.40,.51,.67,.052,top+.255,'#c8c4b5');
  const north=edgeFacing(walls(art,b.p),0,-1);
  word(north,'PARKING',.45,base+.48,.014,'#ece4d0',false,.035);
}

function healthCenter(art:SiteArt,b:Building) {
  const base=art.floor(...middle(b.p))+.064;
  const {faces}=mass(art,b.p,[],base,b.height,'health',2,2);
  const front=edgeFacing(faces,0,1);
  const [x,,z]=front.point(.54,base);
  const entry=yard(art,x,z,-Math.atan2(front.nx,front.nz));
  entry.box(0,.20,.79,.44,.058,base+.25,'#e5decb');
  front.panel(.40,.67,base+.035,base+.20,'#56726e','glass',.044);
  art.path([entry.at(0,.34),entry.at(0,.76)],.52,.096,'#c4b6a3');
  const fascia=edgeFacing(walls(art,entry.rectangle(0,.20,.79,.44)),front.nx,front.nz);
  word(fascia,'HEALTH CENTER',.50,base+.273,.008,'#4f5d55');
  art.glow(...entry.at(0,.28),base+.24,1.5,3.0);
}

function campusApproaches(art:SiteArt) {
  const {library,engineering,garage}=survey.approachPaths as {library:Ring;engineering:Ring;garage:Ring};
  const widths={library:.39,engineering:.51,garage:.66};
  for(const [name,lines] of Object.entries(survey.pedestrianPaving) as ['library'|'engineering',Ring[]][]){
    for(const path of lines)art.path(path,widths[name],.118,'#c6baa7');
  }
  for(const [a,b] of survey.crosswalks as [MapPoint,MapPoint][]){
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]),steps=Math.max(2,Math.round(length/.077));
    const ux=(b[0]-a[0])/length,uz=(b[1]-a[1])/length;
    for(let i=0;i<steps;i++){
      const t=(i+.5)/steps,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
      art.path([[x-.16*uz,z+.16*ux],[x+.16*uz,z-.16*ux]],.026,.119,'#ded5c0');
    }
  }
  art.path(garage,widths.garage,.104,asphalt);
  for(const path of [library,engineering]){
    for(let i=3;i<path.length-1;i+=4){
      const [x,z]=path[i],b=path[i+1],len=Math.hypot(b[0]-x,b[1]-z);
      const fixture:MapPoint=[x+(b[1]-z)/len*.29,z-(b[0]-x)/len*.29];
      if(!inCampusPaving(...fixture))poleLight(art,...fixture,.43);
    }
  }
}

function itCourtyard(art:SiteArt) {
  const [x,z]=survey.itFountain as MapPoint,base=art.floor(x,z)+.110;
  art.grade(oval(x,z,.80,.80,36),.112,'#627750');
  art.cylinder(x,z,.57,.066,base,'#c3bbaa',24);
  art.cylinder(x,z,.513,.031,base+.055,'#598c93',24);
  art.cylinder(x,z,.066,.128,base+.061,'#c9c6b7',12,.038);
  for(let i=0;i<30;i++){
    const angle=Math.PI*2*i/30,r=.67+(i%3)*.028;
    const a=x+Math.cos(angle)*r,b=z+Math.sin(angle)*r,y=art.floor(a,b)+.116;
    art.rock(a,b,.087,.073,y,'#668157',angle);
    art.rock(a,b,.036,.043,y+.061,i%4===3?'#e0bf64':'#ca8c55',angle);
  }
  art.uplight(x,z,1.4,4);
}

function officeAndHostelGrounds(art:SiteArt) {
  parkingCourt(art,-344.48,-1846.62,4.03,4.76,-.04,12);
  art.path([[-347.55,-1845.68],[-346.74,-1845.70],[-346.32,-1845.83]],.43,.104,'#918d81');
  const walks:Ring[]=[
    [[-299.40,-1840.54],[-298.61,-1839.1],[-295.94,-1838.46],[-291.07,-1837.72]],
    [[-295.09,-1856.68],[-294.82,-1855.50],[-293.98,-1854.75],[-292.79,-1854.72]],
  ];
  for(const path of walks)art.path(path,.28,.113,'#c5bda9');
  for(const [x,z,len,angle] of [[-292.1,-1835.35,1.03,0],[-293.22,-1855.08,1.43,.62],[-332.58,-1813.64,1.43,.01]]){
    const court=yard(art,x,z,angle);
    art.grade(oval(x,z,len,len*.66,24,angle),.105,'#778f5f');
    for(const u of [-.49,.38]){
      const [tx,tz]=court.at(u,.12);
      if(!inCampusPaving(tx,tz))art.tree(tx,tz,.63,'#657e54');
      court.box(u,.46,.23,.11,.081,court.grade(u,.46)+.107,'#9f8f74');
    }
  }
}

function* campusLandscape(art:SiteArt) {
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
    if(inCampusPaving(x,z))continue;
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
    if(!inCampusPaving(x,z))poleLight(art,x,z,.49);
  }

  // Mature canopy between the academic courtyards, residences, athletics field and south lake walk.
  const groves:[number,number,number,number,number][]=[
    [-338.94,-1896.49,6.03,1.79,20],[-340.22,-1880.14,5.18,3.83,36],
    [-335.30,-1882.23,4.02,2.48,16],[-339.64,-1871.44,7.03,5.32,47],
    [-343.80,-1888.65,2.41,3.66,12],[-326.93,-1890.10,.86,4.86,13],
    [-327.00,-1878.38,1.53,4.31,15],[-323.42,-1877.56,.84,4.49,12],
    [-316.39,-1878.22,2.31,5.20,19],[-317.94,-1867.29,4.14,4.22,18],
    [-331.66,-1867.29,5.08,4.14,26],[-305.45,-1876.88,3.60,7.02,23],
    [-301.12,-1863.54,5.32,2.41,18],[-292.22,-1867.52,4.27,2.50,11],
    [-291.96,-1854.58,2.69,1.76,8],[-294.38,-1834.66,1.94,2.54,11],
    [-290.50,-1830.79,2.46,1.47,9],

    [-339.30,-1824.76,6.99,2.39,11],
    [-332.77,-1818.61,4.13,5.58,15],
    [-327.50,-1824.99,3.32,3.08,8],
    [-323.03,-1817.59,3.67,3.53,11],
    [-320.62,-1827.04,2.64,6.83,13],
    [-318.91,-1832.97,2.64,3.19,10],
    [-315.12,-1833.88,5.96,2.51,12],
    [-309.16,-1831.26,3.44,3.64,12],
    [-305.27,-1828.30,2.86,3.53,9],
    [-309.74,-1817.25,3.44,1.94,9],
    [-301.03,-1820.89,2.06,3.64,10],
    [-304.69,-1813.49,4.93,1.25,9],
    [-313.63,-1812.35,3.44,1.25,8],
    [-315.93,-1838.77,5.04,2.28,11],
    [-309.85,-1843.10,3.55,4.21,10],
    [-304.69,-1842.99,3.32,3.53,10],
    [-298.74,-1838.89,1.95,3.30,9],
    [-320.74,-1849.82,3.67,4.90,11],
    [-314.09,-1855.29,4.35,2.28,10],
    [-307.90,-1855.52,3.90,2.39,8],
    [-301.26,-1851.99,2.41,2.73,6],
  ];
  const canopyColors:Record<number,string>={0:'#687953',1:'#647751',2:'#6c7d52',3:'#6d7b54',4:'#75845a',
    5:'#677d52',6:'#718359',7:'#5c7350',8:'#6b7a52',9:'#667a50',10:'#6b7d54',11:'#657c51'};
  const occupied=(x:number,z:number)=>{
    const dx=x-mahindraTrackCenter[0],dz=z-mahindraTrackCenter[1];
    const u=dx*Math.cos(.269)+dz*Math.sin(.269),v=-dx*Math.sin(.269)+dz*Math.cos(.269);
    const trackClearance=Math.hypot(u,Math.max(0,Math.abs(v)-4.26))<4.19;
    return trackClearance||mahindraEntranceClearances.some(([left,top,right,bottom])=>
      x>left&&x<right&&z>top&&z<bottom)
      ||(Math.abs(x+344.48)<2.24&&Math.abs(z+1846.62)<2.59)
      ||(Math.abs(x+319.98)<2.04&&Math.abs(z+1874.42)<1.49)
      ||inCampusPlantingClearance(x,z);
  };
  const random=seededRandom(78435500),tones=['#7a915a','#58794e','#6c8554','#81965c','#57754f'];
  const made:Ring=[];
  for(const [i,[x,z,width,depth,count]] of groves.entries()){
    for(let j=0;j<count;j++){
      const angle=j*2.399+i,range=Math.sqrt((j+.75)/count);
      const tx=x+Math.cos(angle)*width*range,tz=z+Math.sin(angle)*depth*range;
      const wooded=i<12;
      const h=wooded?.72+random()*.96:.52+random()*.62;
      if(!pointInPolygon(tx,tz,mahindraPerimeter)||made.some(([x,z])=>Math.hypot(x-tx,z-tz)<.62))continue;
      if([[0,0],[-.43,0],[.43,0],[0,-.43],[0,.43]].some(([u,v])=>occupied(tx+u,tz+v)))continue;
      made.push([tx,tz]);
      const tone=wooded?canopyColors[i]:tones[(i+j)%tones.length];
      art.tree(tx,tz,h,tone,!wooded&&j===2&&i%5===0);
      if(wooded||j%3===0){
        const [sx,sz]=[tx+.23,tz-.19],base=art.floor(sx,sz);
        art.rock(sx,sz,wooded?.25:.16,wooded?.22:.10,base+.044,tones[j%tones.length],angle);
      }
    }
    yield;
  }
  const soil=['#647a56','#6d8058','#6e855c','#637855'];
  for(const {p,holes,tone} of survey.woodland as {p:Ring;holes:Ring[];tone:number}[]){
    art.grade(p,.028,soil[tone],holes);
    const zone=frame(p),fits=(x:number,z:number)=>pointInPolygon(x,z,p)&&!holes.some(h=>pointInPolygon(x,z,h));
    const tries=Math.min(115,Math.ceil(zone.w*zone.d*1.26));
    for(let j=0;j<tries;j++){
      const [x,z]=zone.at((random()-.5)*zone.w,(random()-.5)*zone.d);
      if(!fits(x,z)||occupied(x,z)||made.some(([u,v])=>Math.hypot(x-u,z-v)<.72))continue;
      const h=.70+random()*.68;
      made.push([x,z]);
      art.tree(x,z,h,tones[(j+tone)%tones.length]);
      if(j%3===0)art.rock(x+.22,z-.13,.18,.13,art.floor(x+.22,z-.13)+.033,'#738258',j);
    }
    yield;
  }

}

export function* buildMahindraCampus(art:SiteArt) {
  universityGate(art);
  yield;
  for(const [i,building] of structures.entries()){
    if(building.kind==='engineering')mainBuilding(art,building);
    else if(building.kind==='library'||building.part==='cb-block')library(art,building);
    else if(building.kind==='garage')parkingDeck(art,building);
    else if(building.kind==='health')healthCenter(art,building);
    else if(building.kind==='technology')technologyCentre(art,building,i);
    else if(building.kind==='hostel')hostel(art,building,i);
    else if(building.kind==='dining')campusDining(art,building);
    else if(building.kind==='convention')conventionCentre(art,building);
    else if(building.kind==='residence')oldResidence(art,building,i);
    else {
      const base=art.floor(...middle(building.p))+.073;
      mass(art,building.p,building.holes??[],base,building.height,building.kind,i*7);
      if(building.part==='nursery'){
        const f=frame(building.p),yardSite=yard(art,f.x,f.z,-f.angle);
        gable(art,yardSite,0,0,f.w*.982,f.d*.994,base+building.height+.014,.11,'#7c876d','#63745d');
        for(let u=-f.w*.4;u<=f.w*.42;u+=.33)yardSite.box(u,0,.018,f.d*.98,.017,base+building.height+.025,'#94a382');
      }
      if(building.part==='snooker'){
        const roof=frame(building.p);
        const pavilion=yard(art,roof.x,roof.z,-roof.angle);
        gable(art,pavilion,0,0,roof.w*.944,roof.d*.90,base+building.height+.014,.14,'#829379','#6a7d67');
        const front=edgeFacing(walls(art,building.p),1,.2);
        word(front,'SNOOKER',.50,base+.30,.013,'#eee3c9');
      }
    }
    yield;
  }
  for(const [areas,offset,color] of [
    [pavement.edge,.083,'#b9ae9b'],[pavement.drive,.087,asphalt],[pavement.walk,.084,'#c7b79e'],
    [pavement.concrete,.089,'#aaa99f'],[pavement.courtyard,.108,'#c3bdb1'],
  ] as const){
    for(const {p,holes} of areas as {p:Ring;holes:Ring[]}[])art.grade(p,offset,color,holes);
    yield;
  }
  fieldAndTrack(art);
  yield;
  courtsAndPool(art);
  northRecreation(art);
  yield;
  officeAndHostelGrounds(art);
  campusApproaches(art);
  itCourtyard(art);
  yield;
  yield* campusWall(art,mahindraPerimeter);
  yield* campusWall(art,mahindraOfficeFence,true);
  officeEntrance(art);
  yield* campusLandscape(art);
}
