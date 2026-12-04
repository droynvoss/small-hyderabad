import type { CitySite } from './city-site-places';
import { addDistrictTree } from './district-tree-art';
import { doorOn, yard } from './heritage-district-kit';
import { poleLight, walls, type Wall } from './hitec-facade';
import { auditoriumWalk, bridgeEdges, eastWalks, lakdikapulBridgeLift, mmtsApproach, westWalks } from './lakdikapul-layout';
import { roadSurfaceLift } from './map-geometry';
import survey from './lakdikapul-survey.json';
import { createPedestrians } from './site-pedestrians';
import type { SiteCoverage } from './site-detail-fade';
import { type Point3, type Ring, type SiteArt } from './site-model-kit';
import { block, bollard, curtain, footpath, lettering, nightEntry, porchStrip, roof, type StreetscapePart } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';

const paving='#bab6a8',steel='#8c9492',warm='#f3cd94';
const glass=['#637b82','#586e76','#7d9191','#51656d'];
const part=(p:{p:number[][];h:number}):StreetscapePart=>({p:p.p as Ring,h:p.h});

function railing(art:SiteArt,[a,b]:Ring,y=.23,bars=.18){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const point=(t:number,h:number):Point3=>{
    const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
    return [x,art.floor(x,z)+h,z];
  };
  for(const h of [y,.106])art.beam(point(0,h),point(1,h),.019,steel);
  const count=Math.ceil(length/bars);
  for(let i=0;i<=count;i++)art.beam(point(i/count,.085),point(i/count,y),i%5===0?.023:.009,steel);
}

function* bridgeParapets(art:SiteArt){
  const grade=roadSurfaceLift({k:'trunk'});
  for(const edge of bridgeEdges){
    for(let j=1;j<edge.length;j++){
      const [a,b]=[edge[j-1],edge[j]],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
      const point=(t:number,h:number):Point3=>{
        const x=a[0]+dx*t,z=a[1]+dz*t;
        return [x,art.floor(x,z)+lakdikapulBridgeLift(x,z)+grade+h,z];
      };
      const count=Math.ceil(length/.16);
      for(let n=0;n<count;n++){
        const t=n/count,end=(n+1)/count;
        art.beam(point(t,-.055),point(end,-.055),.15,'#a8aaa1',.15);
        art.beam(point(t,.032),point(end,.032),.099,n%5<2?'#bdac75':'#bfc1b7',.09);
        art.beam(point(t,.266),point(end,.266),.018,steel);
        art.beam(point(t,.087),point(t,.268),n%4===0?.017:.009,steel);
      }
    }
    yield;
  }
}

function sidewalk(art:SiteArt,path:Ring) {
  footpath(art,path,paving);
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1];
    const length=Math.hypot(dx,dz), count=Math.floor(length/.52);
    for(let n=1;n<=count;n++){
      const t=n/(count+1),x=a[0]+dx*t,z=a[1]+dz*t;
      art.path([[x-.088*dz/length,z+.088*dx/length],[x+.088*dz/length,z-.088*dx/length]],.008,.095,'#a39f92');
    }
  }
}

function busShelter(art:SiteArt,[x,z]:MapPoint,angle:number){
  const s=yard(art,x,z,angle),base=s.grade(0,0),blue='#687d8c';
  art.grade(s.rectangle(0,0,1.36,.44),.082,paving);
  for(const u of [-.51,.51])for(const v of [-.13,.12])
    s.box(u,v,.032,.031,.46,base+.08,steel,'metal');
  s.box(0,0,1.24,.44,.058,base+.526,blue);
  s.box(0,.133,1,.027,.31,base+.18,'#8e9b9c','glass');
  s.box(0,.096,.72,.109,.038,base+.18,'#676d6a');
  s.box(0,-.224,.97,.026,.09,base+.462,blue);
  const face=walls(art,s.rectangle(0,-.225,.96,.03))[0];
  lettering(face,'BUS STOP',base+.510,'#f5efdb',.018,.5,.022);
  s.box(0,-.105,.83,.039,.013,base+.524,warm,'lamp');
}

function stores(art:SiteArt,face:Wall,y:number,signs:string[],tones:string[]){
  const n=signs.length;
  for(let bay=0;bay<n;bay++){
    const l=.035+bay*.93/n,r=.035+(bay+1)*.93/n;
    const a=l+.012,b=r-.010,center=(a+b)/2,paint=tones[bay%tones.length];
    face.ledge(l,l+.010,y+.04,y+.462,.04,'#b5aa96');
    face.panel(a,b,y+.10,y+.375,bay%4===1?'#797e7a':'#424d49','glass');
    if(bay%4===1){
      for(let s=0;s<8;s++)face.panel(a,b,y+.111+s*.028,y+.117+s*.028,'#626e69','metal',.033);
    }else{
      face.ledge(a,b,y+.13,y+.185,.075,'#aa937c');
      for(const t of [a,center,b])face.ledge(t-.004,t+.004,y+.13,y+.374,.032,'#8e8d7e');
      face.panel(a+.01,b-.012,y+.272,y+.35,'#dec29a','window-light',.028);
    }
    face.ledge(a-.007,b+.007,y+.372,y+.394,.10,paint);
    face.panel(a,b,y+.40,y+.506,paint,'solid',.043);
    lettering(face,signs[bay],y+.463,'#eee2c6',.013,center,.053);
  }
}

function* street(art:SiteArt,key:'west'|'east') {
  const west=key==='west',walks=west?westWalks:eastWalks;
  for(const [i,p] of survey[key].entries()){
    const building=block(art,part(p),i===1?'#cfcbbe':'#bdb7a8','#bdbbb3',west?[-.64,.78]:[.30,.95]);
    const {front,grade,top}=building;
    roof(art,building,'#b4b2a8');
    const row=west?(i===0?['TRAVELS','TICKETS','PARCEL']:i===1?['PLAZA','PHARMACY','TEA']:['TRAVEL','TOURS']):
      i===1?['KALA BHAVAN']:['CAFE','STORES','OFFICES'];
    stores(art,front,grade,row,west?['#786951','#8c8050','#647d82']:['#8d6f58','#737d65','#6d7e83']);
    if(top-grade>1)yield* curtain(building,2,{band:'punched',pitch:.37,frame:'#b0aca0',colors:glass},.59,.16);
    else{
      for(let n=0;n<8;n++){
        const t=.08+n*.12;
        front.panel(t,t+.07,grade+.56,grade+.69,'#56635e','glass');
        front.ledge(t-.007,t+.076,grade+.545,grade+.564,.05,'#aaa69a');
      }
    }
    yield;
  }
  if(west){
    sidewalk(art,mmtsApproach);
    yield* bridgeParapets(art);
    railing(art,[[-13.24,11.87],[-11.10,10.03]],.27,.095);
    busShelter(art,[-2.65,8.01],.84);
  }else{
    busShelter(art,[10.92,21.15],.44);
    for(const p of [[16.56,22.74],[25.35,26.94],[34.50,31.68],[40.61,37.55],[45.34,43.92]] as Ring)poleLight(art,...p,.68);
  }
  for(const path of walks){sidewalk(art,path);yield;}
}

function* hotel(art:SiteArt,key:'court'|'ashoka'|'federation'){
  const court=key==='court',federation=key==='federation';
  const outer=block(art,part(survey[key][0]),court?'#dfdcd2':federation?'#d0c4b0':'#cfc5b0','#bebbb0',[-.72,.70]);
  const {front,grade:y,top}=outer;
  roof(art,outer,'#cec8bd');
  if(federation)yield* curtain(outer,3,{band:'ribbon',pitch:.39,frame:'#bfb9ac',colors:glass},.57,.15);
  if(federation){
    front.ledge(.19,.81,y+.61,top-.07,.082,'#7d9093');
    for(let level=0;level<3;level++){
      const h=y+.635+level*.326;
      for(let column=0;column<11;column++){
        const t=.21+column*.053;
        front.panel(t,t+.046,h,h+.255,glass[(column+level)%4],'glass',.093);
        if((column+level*3)%5===0)front.panel(t+.004,t+.042,h+.025,h+.192,warm,'window-light',.099);
      }
    }
    front.ledge(.19,.81,y+.43,y+.56,.11,'#647c83');
  }else if(court){
    for(const face of outer.faces){
      const street=face===front,count=Math.ceil(face.length/.56);
      if(street){
        for(let i=0;i<18;i++){
          const h=y+.51+i*.075;
          face.panel(.012,.986,h,h+.009,'#c5c3ba','solid',.033);
        }
        face.ledge(.015,.984,top-.475,top-.415,.12,'#dedbd0');
        face.ledge(.20,.67,y+.947,y+1.446,.11,'#e1ded1');
      }
      for(let n=0;n<count;n++){
        const t=(n+.51)/count,half=.28/count;
        for(const [row,h] of [y+.62,y+1.024,y+1.69].entries()){
          const proud=street&&row===1&&t>.20&&t<.67,depth=proud?.12:.041;
          const high=h+(row===2?.145:.215);
          face.panel(t-half,t+half,h,high,glass[(n+row)%4],'glass',depth);
          face.ledge(t-half-.006,t+half+.004,h-.024,h,depth+.02,'#c6c7bc');
          for(const split of [-.41,.37])face.panel(t+half*split,t+half*split+.006,h,high,'#c5c6b9','metal',depth+.012);
          if((n+row)%4===1)face.panel(t-half+.009,t+half-.012,h+.022,high-.015,warm,'window-light',depth+.006);
        }
      }
      if(street){
        const t=.43,arc=(i:number,height:number):Point3=>{
          const theta=i*Math.PI/12;
          return front.point(t+.061*Math.cos(theta),height,.022+.205*Math.sin(theta));
        };
        for(let i=0;i<12;i++){
          art.surface([arc(i,y+.55),arc(i+1,y+.55),arc(i+1,y+.967),arc(i,y+.967)],'#dedbd2');
          if(i<2||i>9)continue;
          art.surface([arc(i,y+.74),arc(i+1,y+.74),arc(i+1,y+.923),arc(i,y+.923)]
            .map(([x,h,z]):Point3=>[x+front.nx*.007,h,z+front.nz*.007]),i%3===1?'#748993':'#526c79','glass');
          art.beam(arc(i,y+.74),arc(i,y+.923),.013,'#d1cfc3');
        }
        art.surface(Array.from({length:13},(_,i)=>arc(12-i,y+.55)),'#ccc7b9');
        lettering(front,'THE CENTRAL COURT',top-.342,'#324d63',.024,.505,.056);
      }
      yield;
    }
  }else{
    for(const face of outer.faces){
      const n=Math.max(1,Math.floor(face.length/.405)),low=y+.64,high=top-.20;
      for(let bay=0;bay<n;bay++){
        const t=(bay+.5)/n,w=.90*face.length/n;
        doorOn(art,face,t,low,w,high-low,'#b8ad96','#c6bca7','round');
        face.ledge(t-.46/n,t-.40/n,low-.025,high-.20,.08,'#c1b398');
        for(const [i,h] of [y+.77,y+1.17,y+1.57].entries()){
          const half=.285/n;
          face.panel(t-half,t+half,h,h+.159,i===0?'#557181':'#4c6b80','glass',.082);
          face.ledge(t-half-.005,t+half+.005,h-.01,h+.007,.10,'#d1cab9');
          face.panel(t-.005,t+.006,h,h+.155,'#9fa7a4','metal',.098);
          if((i+bay*3)%5<=1)face.panel(t-half+.008,t+half-.008,h+.022,h+.146,warm,'window-light',.090);
        }
      }
      face.ledge(.012,.986,top-.13,top-.07,.063,'#d5cbb6');
      yield;
    }
    front.ledge(.26,.74,y+.411,y+.565,.24,'#b8af9e');
    lettering(front,'BEST WESTERN ASHOKA',y+.503,'#f1ead7',.021,.50,.252);
  }
  nightEntry(art,front,court?'#d2d0c4':'#b0a797',court?.27:.20,.43,'#6f8588');
  if(federation)lettering(front,'FEDERATION HOUSE',y+.51,'#eee2cd',.022,.503,.126);
  porchStrip(art,front,.08,.92,.015,federation?.32:.19,paving);
}

function* club(art:SiteArt) {
  for(const [index,p] of survey.club.entries()){
    const {faces,front,grade:y,top}=block(art,part(p),index===0?'#d8d5c7':'#d0c5af','#ad9f89',[-1,.06]);
    for(const face of faces){
      const n=Math.max(1,Math.floor(face.length/.49));
      for(let i=0;i<n;i++){
        const t=(i+.5)/n,width=Math.min(.35,.72*face.length/n);
        doorOn(art,face,t,y+.155,width,.42,'#e0dac5','#626760','round',i%3===1);
        if(index===0){
          doorOn(art,face,t,y+.685,width*.80,.28,'#e0dac5','#637772','round',i%3===0);
          for(let spindle=0;spindle<4;spindle++){
            const c=t+width*(spindle/3-.5)/face.length;
            face.ledge(c-.005,c+.005,y+.175,y+.263,.086,'#e0dac5');
          }
          if(i%3!==1)face.panel(t-width*.42/face.length,t+width*.42/face.length,y+.262,y+.51,'#aea99b','solid',.077);
        }
        face.ledge(t-.48/n,t-.43/n,y+.12,y+.56,.095,'#c9b898');
      }
      face.ledge(0,1,top-.025,top+.049,.062,'#e3d2b3');
      if(index===0)face.ledge(0,1,y+.61,y+.667,.077,'#e0d0b4');
    }
    if(index===0){
      porchStrip(art,front,.06,.95,.015,.26,'#b7ae9b');
      const [a,,b]=front.point(.31,0,.37);
      const approach=yard(art,a,b,Math.atan2(-front.nx,front.nz)),base=approach.grade(0,0);
      for(let step=0;step<5;step++)
        approach.box(0,-.28+step*.048,.53,.053,.032*(step+1),base+.062,'#9b9788');
      const [x,,z]=front.point(.75,0,.44);
      const p=yard(art,x,z,Math.atan2(front.nx,-front.nz)),grade=p.grade(0,0),stone='#8e8b7b';
      for(const u of [-.31,.31])for(const v of [-.27,.27]){
        p.box(u,v,.135,.135,.61,grade+.064,stone);
        for(let row=0;row<8;row++)p.box(u,v,.14,.14,.011,grade+.087+row*.067,'#aaa596');
      }
      for(const face of walls(art,p.rectangle(0,0,.72,.66))){
        for(let i=0;i<9;i++){
          const s=i/9,t=(i+1)/9;
          const crown=(u:number)=>grade+.43+.35*Math.sqrt(Math.max(0,1-((u-.5)*2)**2));
          art.surface([face.point(s,crown(s)),face.point(t,crown(t)),face.point(t,grade+.89),face.point(s,grade+.89)],
            i%3===0?'#9c9787':stone);
        }
      }
      p.box(0,0,.80,.75,.076,grade+.872,'#a4a091');
      p.box(0,0,.71,.67,.053,grade+.946,'#8e8979');
      p.box(0,0,.22,.070,.016,grade+.862,warm,'lamp');
      art.glow(x,z,grade+.73,1.1,1.25);
    }
    yield;
  }
  const q=yard(art,34.24,23.73,-1.28),y=q.grade(0,0),trim='#d3bd98';
  art.grade(q.rectangle(0,.44,1.43,1.18),.069,'#b6ad9d');
  for(const u of [-.62,.62]){
    q.box(u,0,.27,.37,.68,y,trim);
    q.box(u,0,.36,.43,.063,y+.66,'#e0cbaa');
  }
  const arch=walls(art,q.rectangle(0,0,1.44,.18))[0];
  const upper=(t:number)=>y+.53+.26*Math.sqrt(Math.max(0,1-((t-.5)/.36)**2));
  for(let i=0;i<14;i++){
    const a=.14+i*.72/14,b=a+.72/14;
    art.surface([arch.point(a,upper(a),.055),arch.point(b,upper(b),.055),
      arch.point(b,upper(b)+.14,.055),arch.point(a,upper(a)+.14,.055)],i%2===0?trim:'#ddc8a7');
    art.beam(arch.point(a,upper(a)+.085,.037),arch.point(b,upper(b)+.085,.037),.14,trim,.19);
  }
  q.box(0,0,.77,.28,.075,y+.933,trim);
  lettering(arch,'NIZAM CLUB',y+.968,'#625845',.023,.5,.105,false);
  for(const [x,z] of [[34.75,23.23],[35.8,24.82],[36.13,25.54],[38.59,27.40]] as Ring)poleLight(art,x,z,.55);
  for(const [i,[x,z]] of ([[34.22,21.93],[35.72,25.65],[38.11,22.35]] as Ring).entries())
    addDistrictTree(art,x,z,.72+i*.09,i%2,i+16,'oldCity');
}

export const lakdikapulBuilders={
  'lakdikapul:west':(art:SiteArt)=>street(art,'west'),
  'lakdikapul:east':(art:SiteArt)=>street(art,'east'),
  'lakdikapul:court':(art:SiteArt)=>hotel(art,'court'),
  'lakdikapul:ashoka':(art:SiteArt)=>hotel(art,'ashoka'),
  'lakdikapul:federation':(art:SiteArt)=>hotel(art,'federation'),
  'lakdikapul:club':club,
};

export function createLakdikapulActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  if(site.id!=='lakdikapul-east-street')return;
  return createPedestrians(art,site.center,coverage,[
    {path:auditoriumWalk,count:5,speed:.24,offset:.03},
    {path:eastWalks[2],count:3,speed:.22,offset:.018},
  ]);
}
