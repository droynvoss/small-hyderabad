import type { CitySite } from './city-site-places';
import { pointInPolygon,seededRandom } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { poleLight,walls } from './hitec-facade';
import { depotWashPath } from './infrastructure-paths';
import { metroDepotDispatch } from './metro-depot-motion';
import { blueGrade,blueReturn,blueSiding,depotCurve } from './metro-depot-routes';
import { depotRails,depotShed,parkedTrain,solarRows } from './metro-depot-kit';
import type { SiteCoverage } from './site-detail-fade';
import { frame,type Point3,type Ring,type SiteArt } from './site-model-kit';
import { block,glazedLevel,lettering,roof } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';
import survey from './uppal-depot-survey.json';
import { uppalControl,uppalGateway,uppalWorkshop } from './uppal-depot-architecture';

const concrete='#b9b8a8',rail='#5d6e67',warm='#ead6a8';
const look={band:'punched',colors:['#697f81','#6f8889','#51696b'],frame:'#b9bdb3',pitch:.43} as const;

function* depotBuilding(art:SiteArt,ring:Ring,h:number,label?:string,tone='#c8c4b6'){
  const building=block(art,{p:ring,h},tone,'#a6ad9e',[.11,.99]);
  const {front,grade:y,top}=building;
  roof(art,building,'#bbc1b4',true);
  const glass={...look,colors:[...look.colors],band:label?'ribbon' as const:look.band};
  for(const face of building.faces){
    glazedLevel(face,0,y+.12,Math.min(top-.046,y+.46),glass);
    if(h>.80)glazedLevel(face,1,y+.52,top-.065,glass);
  }
  if(label){
    front.ledge(.08,.92,y+.425,y+.495,.165,'#7c9692');
    front.panel(.118,.878,y+.492,y+.590,'#617c7a','solid',.076);
    lettering(front,label,y+.542,'#eee4ca',.021,.50,.088);
    for(const t of [.16,.84]){
      const [x,,z]=front.point(t,y+.39,.12);
      art.glow(x,z,y+.40,1.9,2.5);
    }
  }
  yield;
}

function* fence(art:SiteArt,outline:Ring) {
  for(let i=0;i<outline.length;i++){
    const [a,b]=[outline[i],outline[(i+1)%outline.length]];
    const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.68);
    const point=(t:number,h:number):Point3=>{
      const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
      return [x,art.floor(x,z)+h,z];
    };
    for(let j=0;j<count;j++){
      const t=j/count,next=(j+1)/count,[x,,z]=point((t+next)/2,0);
      if(Math.hypot(x-survey.gate[0],z-survey.gate[1])<2.1||x>989.1&&z>151&&z<169)continue;
      art.beam(point(t,.060),point(next,.060),.098,'#aaa386',.104);
      art.beam(point(t,.385),point(next,.385),.025,'#7f8a7b');
      art.beam(point(t,.16),point(next,.16),.016,'#879184');
      art.beam(point(t,.077),point(t,.421),.037,rail);
    }
    yield;
  }
}

function overhead(art:SiteArt,path:Ring,height:(x:number,z:number)=>number,arm=1.35) {
  const line=depotCurve(art,path,height);
  const length=line.getLength();
  let previous:Point3|undefined;
  for(let d=2;d<length-1;d+=5.35){
    const center=line.getPointAt(d/length),axis=line.getTangentAt(d/length);
    const {x,z}=center,q=yard(art,x,z,Math.atan2(axis.z,axis.x));
    const top=art.floor(x,z)+height(x,z)+.65;
    for(const side of [-1,1]){
      const base=q.grade(0,side*arm*.52);
      q.box(0,side*arm*.52,.117,.101,.076,base+.04,concrete);
      art.beam(q.point(0,side*arm*.52,base+.11),q.point(0,side*arm*.52,top),.045,'#869189');
      art.beam(q.point(0,side*arm*.52,top-.176),q.point(0,side*arm*.23,top),.024,'#7a8b7d');
    }
    art.beam(q.point(0,-arm*.555,top),q.point(0,arm*.555,top),.027,rail);
    art.beam(q.point(0,0,top),q.point(0,0,top-.15),.014,rail);
    const span:Point3=[x,top-.14,z];
    if(previous)art.beam(previous,span,.009,'#677970');
    previous=span;
  }
}

function stock(art:SiteArt,x:number,z:number,len:number,turn=0) {
  const q=yard(art,x,z,turn);
  for(let row=0;row<3;row++){
    for(let i=0;i<len;i++){
      if((row+i*3)%7===1)continue;
      const u=i*.29,v=row*.64,y=q.grade(u,v);
      for(const a of [0,.06])q.box(u,v,.17,.498,.041,y+.05+a,i%3===2?'#969886':'#bdb8a3');
      q.box(u+.012,v,.018,.53,.012,y+.15,'#928d77');
    }
  }
}

function* uppalDepot(art:SiteArt) {
  const stabling=frame(survey.stabling as Ring);
  art.grade(survey.limits as Ring,.019,'#a9a394');
  for(const path of survey.roads)art.path(path as Ring,.65,.075,'#93948b');
  art.grade(survey.green as Ring,.035,'#788565');
  art.grade(survey.parking as Ring,.049,'#b1a98f');
  yield* uppalWorkshop(art,survey.workshop as Ring);
  yield* depotShed(art,stabling,4,.89,'STABLING','#9aaea9');
  yield* depotBuilding(art,survey.wing as Ring,1.06,'INSPECTION');
  yield* uppalControl(art,survey.control as Ring);
  yield* depotBuilding(art,survey.operations as Ring,1.28,'DEPOT OFFICES','#cac8bb');
  for(const [i,ring] of survey.service.entries())yield* depotBuilding(art,ring as Ring,i>4?.55:.78);
  const wash=frame(survey.wash as Ring),w=yard(art,wash.x,wash.z,-wash.angle),wy=w.grade(0,0);
  art.grade(survey.wash as Ring,.052,'#87958a');
  for(const s of [-1,1])for(let i=0;i<7;i++){
    const u=(i-3)*wash.w*.139,v=s*wash.d*.43;
    w.box(u,v,.068,.062,.77,wy+.056,'#b2bcb1');
    w.box(u+.084,v*.71,.087,.078,.50,wy+.21,i%3===0?'#4c827c':'#658d84','metal');
    w.box(u,v*.53,.095,.063,.025,wy+.79,warm,'lamp');
    art.beam(w.point(u,v,wy+.823),w.point(u,v*.41,wy+.947),.034,'#8c9d91');
  }
  w.box(0,0,wash.w+.089,wash.d+.102,.067,wy+.901,'#849fa0','metal');
  lettering(walls(art,w.rectangle(wash.w*.47,0,.17,wash.d))[1],'TRAIN WASH',wy+.825,'#e3e2ce',.015,.5,.063);
  for(const side of [-1,1]){
    const p=w.at(side*wash.w*.25,0);
    art.glow(...p,wy+.72,2.0,2.95);
  }
  yield;
}

function* uppalYard(art:SiteArt) {
  const track=(line:Ring,height:(x:number,z:number)=>number=()=>.125)=>depotCurve(art,line,height);
  for(const [i,line] of (survey.sidings as Ring[]).entries()){
    if(i===8||i===0||line.some(([x,z])=>x>979&&z<163))continue;
    yield* depotRails(art,track(line));
  }
  yield* depotRails(art,track(blueSiding,blueGrade),(x,z)=>x>984&&blueGrade(x,z)>.42);
  yield* depotRails(art,track(blueReturn.slice(0,6),()=>1.55),()=>true);
  yield* depotRails(art,track(survey.testTrack as Ring));
  yield* depotRails(art,track(depotWashPath));
  overhead(art,blueSiding.slice(2,12),blueGrade,1.08);
  overhead(art,survey.testTrack as Ring,()=>.125,1.07);
  for(const [i,[x,z]] of ([[946.63,177.81],[945.40,184.25],[944.12,191.0]] as Ring).entries()){
    const q=yard(art,x,z,1.74),y=q.grade(0,0);
    q.box(0,0,.133,.128,.073,y+.034,concrete);
    q.box(0,0,.039,.042,.479,y+.10,rail);
    q.box(0,0,.097,.119,.182,y+.499,'#59655d');
    q.box(.049,0,.012,.046,.037,y+.617,i===1?'#b6715f':'#99b38b','accent-lamp');
    q.box(-.19,.07,.20,.152,.217,y+.046,'#89958c');
  }
  const workshop=frame(survey.workshop as Ring),stabling=frame(survey.stabling as Ring);
  for(const bay of [0,2,5])parkedTrain(art,workshop,bay,7,workshop.w*.47+(bay===2?.86:-.44));
  parkedTrain(art,stabling,1,4,stabling.w*.44);
  for(const ring of survey.solar){solarRows(art,ring as Ring);yield;}
  const pad=frame(survey.power as Ring),q=yard(art,pad.x,pad.z,-pad.angle);
  art.grade(survey.power as Ring,.051,'#a6a79a');
  for(let r=0;r<4;r++)for(let j=0;j<7;j++){
    const u=(j-3)*1.61,v=(r-1.5)*1.38,y=q.grade(u,v);
    q.box(u,v,.48,.37,.25,y+.049,'#7f8b80','metal');
    for(const side of [-1,1]){
      q.box(u+side*.219,v,.065,.41,.232,y+.091,'#91948a');
      const p=q.at(u+side*.106,v-.13);
      art.cylinder(...p,.052,.16,y+.285,'#9b9077',7,.029);
    }
    if(j%3===1)art.beam(q.point(u-.34,v,y+.42),q.point(u+.38,v+.08,y+.42),.017,rail);
  }
  const parking=frame(survey.parking as Ring),s=yard(art,parking.x,parking.z,-parking.angle);
  for(const side of [-1,1])for(let i=0;i<17;i++){
    const u=(i-8)*.53,v=side*2.8,y=s.grade(u,v);
    s.box(u-.263,v,.018,.74,.013,y+.064,'#d4c7a2');
    if((i+side+2)%4===1)continue;
    const p=['#bbc4bc','#d6c9b0','#858d90','#9eaa9d'][i%4];
    s.box(u,v,.188,.477,.119,y+.076,p);
    s.box(u,v-.027,.166,.237,.052,y+.179,'#60777b','glass');
    s.box(u,v-.041,.153,.119,.025,y+.221,p);
  }
  stock(art,958.32,199.5,12,1.42);
  stock(art,945.66,207.16,11,-.025);
  const gate=yard(art,...survey.gate as MapPoint,1.69),base=gate.grade(0,0);
  uppalGateway(art,survey.gate as MapPoint);
  gate.box(-1.55,.75,.53,.48,.42,base+.042,'#bdbbab');
  gate.box(-1.55,.75,.57,.54,.047,base+.465,'#889c93','metal');
  gate.box(-1.55,.501,.32,.016,.15,base+.231,'#647e81','glass');
  yield* fence(art,survey.limits as Ring);
  for(const p of [[981.31,150.1],[985.8,150.38],[978.65,161.59],[991.11,161.23],[939.9,165.47],
    [933.26,183.39],[936.88,190.51],[945.88,202.04],[957.6,207.72],[922.15,191.54]] as Ring)poleLight(art,...p,.94);
  const rng=seededRandom(8814);
  for(let i=0;i<95;i++){
    const x=952+rng()*17,z=155+rng()*25;
    if(!pointInPolygon(x,z,survey.green)||pointInPolygon(x,z,survey.pond))continue;
    art.tree(x,z,.56+rng()*.79,i%3===0?'#728464':'#657959');
    if(i%10===0)yield;
  }
  art.water(survey.pond as Ring,.039,'#537d6e');
}

export function* buildUppalDepot(art:SiteArt) {
  yield* uppalDepot(art);
  yield* uppalYard(art);
}

export function createUppalDepotActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  return metroDepotDispatch(site,art,coverage,'metro-blue');
}
