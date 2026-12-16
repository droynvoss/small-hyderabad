import * as T from 'three';
import {sitePart} from './site-props';
import { warningLights } from './crane-rig';
import { bus } from './bus-models';
import { uppalYardExit } from './east-bus-routes';
import type { CitySite } from './city-site-places';
import { corridorAlignment, corridorSiteIds, corridorSlices } from './east-corridor-places';
import survey from './east-bus-survey.json';
import street from './east-street-survey.json';
import { yard } from './heritage-district-kit';
import { poleLight, walls } from './hitec-facade';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { frame, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { block, glazedLevel, lettering, roof } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';

const concrete='#b7b3a5', curb='#cbc1a9', steel='#788784',warm='#eed1a1';

function stop(art:SiteArt,[x,z]:MapPoint,turn:number,label:string,width=1.7) {
  const q=yard(art,x,z,turn),y=q.grade(0,0),depth=.39;
  art.grade(q.rectangle(0,0,width+.22,depth+.21),.071,'#b9af99');
  const ends=[-.46*width,.46*width];
  for(const u of ends)for(const v of [-.145,.143])q.box(u,v,.03,.032,.417,y+.076,steel,'metal');
  q.box(0,0,width,depth,.062,y+.491,'#728786','metal');
  q.box(0,.147,width*.90,.021,.309,y+.164,'#899b93','glass');
  q.box(0,.133,width*.67,.133,.028,y+.196,'#9b9485');
  q.box(0,-.191,width,.023,.089,y+.459,'#537372');
  lettering(walls(art,q.rectangle(0,-.202,width,.013))[0],label,y+.501,'#f1e4ca',.016,.5,.014);
  q.box(0,-.101,width*.83,.024,.015,y+.483,warm,'lamp');
}

export function* busYard(art:SiteArt,key:'uppal'|'cheng') {
  const data=survey[key],name=key==='uppal'?'UPPAL DEPOT':'CHENGICHERLA DEPOT',f=frame(data.shed as Ring);
  art.grade(data.yard as Ring,.032,'#a8a08e');
  const spine=key==='uppal'?[...[...uppalYardExit.slice(0,6)].reverse(),[1320.49,9.15],[1321.95,9.89],
    [1323.80,9.43],[1325.29,9.20]] as Ring:data.spine as Ring;
  art.path(spine,1.05,.069,'#94918a');
  const wall=block(art,{p:data.office as Ring,h:.54},'#c6bfae','#b4b7ad',[-1,-.1]);
  roof(art,wall,'#b4b9ad',true);
  for(const face of wall.faces)for(let i=0;i<6;i++){
    const u=.075+i*.15;
    face.panel(u,u+.08,wall.grade+.19,wall.grade+.34,'#617876','glass');
    if(i%3===0)face.panel(u+.009,u+.069,wall.grade+.204,wall.grade+.317,warm,'window-light',.014);
  }
  const q=yard(art,f.x,f.z,-f.angle),y=q.grade(0,0),h=.90;
  const front=key==='uppal'?1:-1;
  art.grade(q.rectangle(0,0,f.w,f.d),.081,'#a29d8e');
  q.box(0,front*f.d*.49,f.w,.087,h,y+.068,'#c1beae');
  q.box(0,0,f.w+.12,f.d+.17,.087,y+h,'#9faea6','metal');
  for(let i=0;i<=Math.floor(f.w/.20);i++){
    const u=-f.w*.48+i*.19;
    art.beam(q.point(u,-f.d*.50,y+h+.071),q.point(u,f.d*.50,y+h+.114),.014,'#aeb9aa');
  }
  const bays=key==='uppal'?5:3;
  const faces=walls(art,q.rectangle(0,-front*f.d*.515,f.w,.026));
  const sign=front===1?faces[0]:faces.at(-1)!;
  q.box(0,-front*f.d*.508,f.w+.02,.077,.131,y+h-.095,'#607971');
  lettering(sign,name,y+h-.012,'#eee4ca',.025,.5,.055);
  for(let i=0;i<=bays;i++){
    const u=(i/bays-.5)*f.w;
    q.box(u,-front*f.d*.484,.11,.113,h-.085,y+.077,curb);
    q.box(u,-front*f.d*.489,.117,.12,.088,y+.128,'#c8a56f');
    if(i===bays)continue;
    const x=u+f.w/(2*bays);
    for(const s of [-1,1])q.box(x+s*.225,-front*f.d*.40,.024,.55,.019,y+.092,'#d9c59a');
    q.box(x,-front*f.d*.39,.38,.06,.026,y+h-.091,warm,'lamp');
    if(i%2===0){
      const p=q.at(x,-front*f.d*.19);
      bus(art,...p,-f.angle-front*Math.PI/2,(i+1)%4,y+.086);
      art.glow(...p,y+.73,1.66,2.3);
    }
  }
  yield;
  const stopFrame=frame(data.shelter as Ring);
  stop(art,[stopFrame.x,stopFrame.z],-stopFrame.angle,name,stopFrame.w);
  const gate=yard(art,...data.gate as MapPoint,key==='uppal'?-.24:-.01),g=gate.grade(0,0);
  for(const u of [-.52,.52]){
    gate.box(u,0,.14,.15,.601,g+.031,concrete);
    gate.box(u,0,.161,.169,.055,g+.619,'#a4ac9f');
    gate.box(u,-.082,.097,.016,.092,g+.442,'#6a8279');
  }
  gate.box(0,0,1.14,.10,.176,g+.622,'#6a817a');
  art.path(key==='uppal'?[[1318.35,-1.02],[1318.03,-2.18],[1317.46,-2.94]]:
    [[1545.3,-152.82],[1545.95,-150.53],[1545.98,-149.18]],.74,.084,'#9b988c');
  lettering(walls(art,gate.rectangle(0,-.05,1.12,.028))[0],name,g+.723,'#eadcc0',.021,.5,.016);
  art.glow(...gate.at(0,.2),g+.587,1.75,2.8);
  const ring=data.yard as Ring;
  for(let i=1;i<ring.length;i++){
    const [a,b]=[ring[i-1],ring[i]],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.43);
    for(let j=0;j<n;j++){
      const p=(t:number,h:number):Point3=>{
        const x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t);
        return [x,art.floor(x,z)+h,z];
      };
      const [x,,z]=p((j+.5)/n,.1);
      if(Math.hypot(x-data.gate[0],z-data.gate[1])<1.21)continue;
      art.beam(p(j/n,.093),p((j+1)/n,.093),.15,'#b4ac96',.092);
      art.beam(p(j/n,.293),p((j+1)/n,.293),.018,'#778578');
      art.beam(p(j/n,.156),p(j/n,.301),.023,'#778578');
    }
    yield;
  }
  if(key==='uppal')for(const p of [[1317.64,.35],[1329.49,11.22],[1322.45,13.37]] as Ring)poleLight(art,...p,.87);
  else for(const p of [[1547.58,-153.52],[1546.39,-162.69],[1537.46,-156.59]] as Ring)poleLight(art,...p,.87);
  const apron=key==='uppal'?yard(art,1324.82,11.75,-.22):yard(art,1546.83,-157.05,1.48);
  for(let i=0;i<5;i++){
    const u=-1.11+i*.43,h=apron.grade(u,0);
    apron.box(u-.193,0,.021,1.21,.011,h+.057,'#cfb981');
    apron.box(u,-.561,.36,.059,.044,h+.056,'#a5a28c');
    if(i%2===0)bus(art,...apron.at(u,.084),apron.turn-Math.PI/2,i%4,h+.08);
  }
  const service=key==='uppal'?yard(art,1318.47,12.28,1.31):yard(art,1547.37,-162.89,1.50),base=service.grade(0,0);
  service.box(0,0,.83,.54,.27,base+.04,'#a4a48d');
  service.box(0,0,.94,.64,.055,base+.31,'#8a988f','metal');
  for(const u of [-.17,.16]){
    service.box(u,-.275,.19,.017,.18,base+.122,'#718278','metal');
    service.box(u,.29,.25,.039,.018,base+.276,warm,'lamp');
  }
  for(let i=0;i<4;i++)art.cylinder(...service.at(.56+i*.092,.13),.037,.13,base+.046,i%2?'#957359':'#6c776c',7);
}

export function* kaman(art:SiteArt,site:CitySite) {
  const bod=site.id==='boduppal-kaman',label=bod?'BODUPPAL':'PEERZADIGUDA';
  const stops:Ring=bod?[[1293.15,5.42],[1298.40,.28]]:[[1240.52,42.95],[1245.78,32.08]];
  for(const [i,p] of stops.entries()){
    stop(art,p,bod?-.31:-.78,label+' STOP',1.35);
    const q=yard(art,...p,bod?-.31:-.78),h=q.grade(0,0);
    q.box(.92,.08,.034,.041,.43,h+.065,steel);
    q.box(.92,.08,.135,.041,.09,h+.416,'#758e89');
    for(const u of [-1.01,-1.24])q.box(u,.09,.056,.055,.105,h+.071,curb);
    const spot=q.at(i===0?1.32:-1.39,.24);
    poleLight(art,...spot,.66);
    yield;
  }
}

function alignment(x:number):MapPoint {
  const i=Math.max(1,corridorAlignment.findIndex(([u])=>u>=x));
  const [a,b]=corridorAlignment[i-1],[c,d]=corridorAlignment[i];
  return [x,T.MathUtils.lerp(b,d,T.MathUtils.clamp((x-a)/(c-a),0,1))];
}

function bearing(x:number) {
  const a=alignment(x-.2),b=alignment(x+.2);
  return Math.atan2(b[1]-a[1],.4);
}

function deckHeight(x:number){
  return 1.93-.58*T.MathUtils.smoothstep(x,1566,1604);
}

const craneAnchors:Ring=[[1231.09,40.72],[1424.05,-40.24],[1541.55,-86.4]];

function* frontage(art:SiteArt,slice:number) {
  const glass=['#738c8b','#5f7c80','#87978d','#576b6f'];
  for(const [i,b] of street.frontages.entries()){
    if(b.slice!==slice)continue;
    const paint=['#c2b9a7','#d3c9b5','#aba998','#c6bda9'][i%4];
    const body=block(art,{p:b.p as Ring,h:b.h},paint,'#bbb9ac',b.face as MapPoint);
    roof(art,body,'#c3c0af');
    const {front,grade:y,top}=body;
    const dealership=b.sign==='HYUNDAI';
    const color=dealership?'#536d7c':i%3===0?'#80927d':'#927e64';
    front.ledge(.02,.98,y+.34,y+.405,.16,color);
    front.panel(.018,.982,y+.421,y+.536,color,'solid',.056);
    if(b.sign)lettering(front,b.sign,y+.488,'#f0e4cb',.024,.5,.062);
    if(top-y>.65){
      for(const face of body.faces)glazedLevel(face,0,y+.546,top-.031,{
        band:dealership?'curtain':'punched',pitch:dealership?.49:.41,colors:glass,frame:paint,
      });
    }
    const count=Math.min(13,Math.max(3,Math.round(front.length/.39)));
    for(let n=0;n<count;n++){
      const a=(n+.08)/count,b=(n+.90)/count;
      const closed=!dealership&&n%4===0;
      front.panel(a,b,y+.095,y+.333,closed?'#777f75':glass[n%4],'glass',.025);
      if(closed)for(let j=0;j<5;j++)front.panel(a,b,y+.112+j*.042,y+.117+j*.042,'#a2a294','metal',.035);
      else if(n%2===0)front.panel(a+.012/count,b-.015/count,y+.169,y+.28,warm,'window-light',.036);
    }
    const [x,,z]=front.point(.50,y+.38,.13);
    art.glow(x,z,y+.39,1.2,1.7);
    yield;
  }
}

export function* highwayWorks(art:SiteArt,site:CitySite) {
  const slice=corridorSiteIds.indexOf(site.id),[start,end]=corridorSlices[slice];
  for(const [x,z,turn,capped,offset] of street.supports){
      if(x<start||x>=end)continue;
      const q=yard(art,x,z,turn),y=q.grade(0,0),h=deckHeight(x);
      q.box(0,0,.33,.23,.095,y+.048,'#9f9e90');
      q.box(0,0,.208,.167,capped?h-.30:h*.67,y+.11,concrete);
      if(capped){
        const width=.846+Math.abs(offset);
        q.box(0,-offset*.5,.333,width,.174,y+h-.215,'#bab8a9');
        for(const s of [-1,1])q.box(0,-offset*.5+s*.314,.155,.085,.059,y+h-.055,'#898d83');
      }else{
        for(const w of [-.067,.067])for(const v of [-.065,.065]){
          q.box(w,v,.014,.015,.34,y+h*.67,'#8f7359','metal');
        }
        q.box(0,0,.158,.159,.017,y+h*.67+.20,'#9c8061');
      }
      if(x<1439&&Math.abs(offset)<.32){
        q.box(.19,0,.15,.09,.113,y+.061,'#b59b6a');
        q.box(.19,0,.08,.094,.057,y+.119,'#d0b384');
      }
    yield;
  }
  for(const [from,to] of [[1443,1510.3],[1511.3,1538.2],[1539.04,1565.2],[1567.1,1603.9]]){
    const a=Math.max(start,from),b=Math.min(end,to);
    if(b<=a)continue;
    const n=Math.ceil((b-a)/1.61);
    for(let i=0;i<n;i++){
      const x=T.MathUtils.lerp(a,b,i/n),next=T.MathUtils.lerp(a,b,(i+1)/n),p=alignment(x),q=alignment(next);
      const t=Math.atan2(q[1]-p[1],q[0]-p[0]),y=art.floor(...p)+deckHeight(x),h=art.floor(...q)+deckHeight(next);
      const point=([x,z]:MapPoint,v:number,h:number):Point3=>[x-Math.sin(t)*v,h,z+Math.cos(t)*v];
      art.surface([point(p,-.53,y),point(p,.53,y),point(q,.53,h),point(q,-.53,h)],i%3?'#aaa99c':'#afac9e');
      for(const s of [-1,1]){
        art.beam(point(p,.47*s,y-.077),point(q,.47*s,h-.077),.234,'#aba99c',.086);
        art.beam(point(p,.532*s,y+.081),point(q,.532*s,h+.081),.125,'#c2bbaa',.069);
        art.beam(point(p,.532*s,y+.148),point(q,.532*s,h+.148),.027,'#d0c4ad');
      }
      if(i%4===0)art.beam(point(p,-.44,y+.006),point(p,.44,y+.006),.013,'#8f9187');
    }
    yield;
  }
  for(const [x,z] of craneAnchors)if(x>=start&&x<end){
    const q=yard(art,x,z,bearing(x)),y=q.grade(0,0);
    art.cylinder(x,z,.127,.157,y+.24,'#545957',10);
    art.box(x,z,.19,.11,.037,y+.39,'#ffeecc',bearing(x),'floodlight');
    art.glow(x,z,y+.66,3.71,5.68);
    art.addMachine((model,coverage)=>mobileCrane(model,x,z,y+.33,coverage));
  }
  yield* frontage(art,slice);
}

function mobileCrane(model:T.Group,x:number,z:number,y:number,coverage:SiteCoverage){
  const pivot=new T.Group(),length=1.6;
  const carrier=new T.Group();
  carrier.position.set(x,y-.25,z).sub(model.position);
  model.add(carrier);
  void sitePart(carrier,'Carrier',.58,[0,0,0],Math.PI/2+bearing(x),coverage)
    .catch(()=>{carrier.visible=false;});
  pivot.name='mobile-crane';
  pivot.position.set(x,y,z).sub(model.position);
  model.add(pivot);
  const yellow=new T.MeshStandardMaterial({color:'#b7a16a',roughness:.83});
  const dark=new T.MeshStandardMaterial({color:'#636c61',roughness:.82});
  for(const material of [yellow,dark])applySiteCoverage(material,coverage,true);
  const shaft=new T.Mesh(new T.BoxGeometry(.086,length,.071),yellow);
  shaft.position.set(0,length*.5,0);
  const arm=new T.Group();
  arm.rotation.z=-.48;
  arm.add(shaft);
  const extension=new T.Mesh(new T.BoxGeometry(.049,.51,.046),yellow);
  extension.position.y=length+.225;
  arm.add(extension);pivot.add(arm);
  const cable=new T.Mesh(new T.CylinderGeometry(.007,.007,1,5),dark);
  const hook=new T.Mesh(new T.BoxGeometry(.057,.066,.048),dark);
  pivot.add(cable,hook);
  const tip=new T.Vector3(0,length+.49,0).applyEuler(arm.rotation);
  const markers=warningLights(pivot,[[tip.x,tip.y+.029,0]],coverage);
  const angle=bearing(x);
  return (time:number,night:boolean)=>{
    markers.visible=night;
    pivot.rotation.y=angle+.49*Math.sin(time*.094+x);
    const h=.6+.26*Math.sin(time*.183+z);
    cable.scale.y=h;
    cable.position.set(tip.x,tip.y-h*.5,0);
    hook.position.set(tip.x,tip.y-h-.028,0);
  };
}
