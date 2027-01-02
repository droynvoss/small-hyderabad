import { pointInPolygon } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { edgeFacing, equipment, facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { hospitalBadge } from './hospital-signs';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import { along, walk } from './southeast-art';
import survey from './health-city-survey.json';
import type { Block, Survey } from './west-campus-layout';

const ivory='#eee9d9',silver='#c6cfcd',blue='#46748a',ink='#23476a',red='#bd493b';
function shell(art:SiteArt,{p,f,holes}:Block,paint:string){
  const plan=frame(p),base=art.floor(plan.x,plan.z)+.071,top=base+f*.39;
  const foot=Math.min(base-.22,...p.map(([x,z])=>art.floor(x,z)-.08));
  art.prism(p,foot,top-foot,paint,'#bdb9ac',holes);
  roofEdge(art,p,top,ivory,.067);
  for(const hole of holes??[])roofEdge(art,hole,top,silver,.052);
  return {plan,base,top,faces:walls(art,p)};
}

function wards(face:Wall,base:number,floors:number,light:boolean){
  if(face.length<.4)return;
  const count=Math.max(1,Math.round(face.length/.47));
  for(let i=0;i<floors;i++){
    const y=base+i*.39;
    for(let j=0;j<count;j++){
      const a=(j+.18)/count,b=(j+.82)/count;
      face.panel(a,b,y+.111,y+.311,light?'#70949c':'#537589','glass');
      if((j*3+i*7)%11<2)face.panel(a,b,y+.13,y+.3,'#ffe7b8','window-light',.018);
    }
    if(face.length>1.2)face.panel(.01,.99,y+.319,y+.355,ivory,'solid',.026);
  }
}

function curtain(face:Wall,a:number,b:number,base:number,top:number){
  const n=Math.max(2,Math.round((b-a)*face.length/.285)),w=.011/face.length;
  face.panel(a,b,base,top,blue,'glass',.031);
  for(let j=0;j<=n;j++){
    const t=a+(b-a)*j/n;
    face.panel(t-w,t+w,base,top,silver,'metal',.052);
    if(j<n&&j%4===1)face.panel(t+w,t+(b-a)/n-w,base,top,'#6294a3','glass',.041);
  }
  for(let y=base+.35;y<top-.025;y+=.39)
    face.panel(a,b,y,y+.023,silver,'metal',.056);
}

function portico(face:Wall,a:number,b:number,y:number,depth:number,caption:string,paint=ink){
  const {art,length}=face,mid=(a+b)*.5;
  const [x,,z]=face.point(mid,0);
  const q=yard(art,x,z,-Math.atan2(face.nx,face.nz)),w=(b-a)*length;
  art.grade(q.rectangle(0,depth*.5,w+.06,depth+.08),.074,'#c6bfae');
  curtain(face,a,b,y,y+.411);
  for(const s of [-1,1]){
    const u=s*w*.435,ground=q.grade(u,depth-.061);
    q.box(u,depth-.061,.082,.086,Math.max(.1,y+.43-ground),ground,ivory);
    q.box(s*w*.135,.071,w*.24,.029,.279,y+.018,'#9ac2c4','glass');
    q.box(s*w*.135,.088,w*.24,.014,.028,y+.14,ivory);
  }
  face.ledge(a,b,y+.392,y+.444,depth+.021,ivory);
  face.ledge(a,b,y+.444,y+.579,depth,paint);
  facadeMark(face,caption,mid,y+.511,w*.935,.102,depth+.012,'#fff9ed',true,null);
  art.glow(...q.at(0,depth-.052),y+.35,1.95,5);
}

function sign(face:Wall,logo:string,name:string,level:number,w:number,h:number,paint:string){
  const half=w*.5/face.length,dir=face.textDirection/face.length;
  face.ledge(.5-half,.5+half,level-h*.5,level+h*.5,.148,paint);
  hospitalBadge(face,logo,.5-dir*(w-h)*.49,level,h*.91,h*.91,.159);
  facadeMark(face,name,.5+dir*h*.51,level,w-h*1.16,h*.64,.166,ivory,true,null);
}

// Narayana's paired red returns flank a tall blue curtain wall. The white
// piers continue below the name board on both sides of the drop-off.
function narayana(face:Wall,y:number,top:number){
  curtain(face,.014,.986,y+.03,top+.04);
  for(const [a,b] of [[.016,.151],[.198,.28],[.72,.802],[.849,.984]]){
    face.ledge(a,b,y+.421,top+.151,.096,red);
    for(let i=1;i<7;i++){
      const h=y+.42+i*(top+.15-y-.42)/7;
      face.panel(a,b,h,h+.01,'#9f453d','metal',.102);
    }
    for(const t of [a,b])face.ledge(t-.005,t+.005,y+.04,top+.12,.121,ivory);
  }
  for(const t of [.315,.685])face.ledge(t-.017,t+.017,y,top+.128,.129,ivory);
  face.ledge(.282,.718,top-.044,top+.161,.132,ivory);
  sign(face,'MRNH','MALLA REDDY NARAYANA',y+.896,3.83,.42,'#283f88');
  portico(face,.303,.697,y,.652,'MULTISPECIALITY HOSPITAL');
  portico(face,.746,.985,y,.54,'EMERGENCY','#ac3836');
  for(const t of [.5,.863]){
    const [x,,z]=face.point(t,0,.82);
    const apron=yard(face.art,x,z,-Math.atan2(face.nx,face.nz));
    face.art.grade(apron.rectangle(0,0,t===.5?2.61:1.57,.655),.072,'#bfb9a8');
    for(const side of [-1,1])poleLight(face.art,...apron.at(side*(t===.5?1.39:.83),-.124),.55);
  }
  for(const t of [.058,.144]){
    const [x,,z]=face.point(t,0,.444);
    const q=yard(face.art,x,z,-Math.atan2(face.nx,face.nz)),g=q.grade(0,0);
    q.box(0,0,.207,.452,.188,g+.062,ivory);
    q.box(0,.18,.213,.102,.088,g+.14,blue,'glass');
    q.box(0,0,.213,.458,.028,g+.121,'#e2833c');
    for(const s of [-1,1]){
      q.box(s*.061,.12,.071,.048,.029,g+.25,s===1?red:blue,'lamp');
      for(const axle of [-.14,.14])q.box(s*.102,axle,.028,.071,.071,g+.027,'#3a4247');
    }
  }
}

function registration(face:Wall,y:number,top:number){
  curtain(face,.012,.988,y,top);
  for(const t of [.045,.187,.813,.955])face.ledge(t-.019,t+.019,y,top+.059,.094,ivory);
  face.ledge(0,1,top-.06,top+.06,.14,silver);
  sign(face,'MRIMS','MALLA REDDY HOSPITAL',top-.264,face.length*.97,.346,ink);
  portico(face,.097,.903,y,.826,'CENTRAL REGISTRATION');
}

function maternity(face:Wall,y:number,top:number){
  curtain(face,.01,.99,y+.036,top-.058);
  for(let i=0;i<=10;i++){
    const t=.015+i*.097;
    face.ledge(t-.009,t+.009,y,top+.038,.078,i%5===0?'#bc8170':ivory);
  }
  for(let i=1;i<5;i++)face.ledge(.008,.992,y+i*.39-.03,y+i*.39+.028,.088,ivory);
  face.ledge(.005,.995,top-.052,top+.078,.121,ivory);
  face.ledge(.227,.773,y+.673,y+1.027,.131,'#426c7b');
  facadeMark(face,'MALLA REDDY MOTHER & CHILD CARE',.5,y+.85,face.length*.51,.246,.143,ivory,true,null);
  portico(face,.392,.608,y,.29,'MOTHER & CHILD CARE','#995b61');
}

function annex(art:SiteArt,block:Block,kind:string){
  const {plan,base,top,faces}=shell(art,block,kind==='solar'?'#d9c3a4':'#dacfb9');
  if(kind==='dome'){
    const radius=Math.min(plan.w,plan.d)*.384;
    art.cylinder(plan.x,plan.z,radius,.107,top,'#658a9e',32);
    art.dome(plan.x,plan.z,radius,.83,top+.105,'#89acbc',false);
    portico(edgeFacing(faces,0,1),.34,.66,base,.347,'AUDITORIUM');
    return;
  }
  for(const face of faces)wards(face,base,block.f,kind==='solar');
  if(block.f<2)return;
  for(let u=-plan.w*.5+.45;u<plan.w*.5-.33;u+=kind==='solar'?.81:2.2){
    for(let v=-plan.d*.5+.38;v<plan.d*.5-.24;v+=kind==='solar'?.55:1.86){
      const corners=[plan.at(u-.39,v-.258),plan.at(u+.39,v-.258),plan.at(u+.39,v+.258),plan.at(u-.39,v+.258)];
      if(!corners.every(([x,z])=>pointInPolygon(x,z,block.p)))continue;
      if(kind!=='solar'){equipment(art,plan,u,v,.58,.39,top,.114);continue;}
      art.box(...plan.at(u,v),.745,.475,.036,top+.019,'#426276',plan.angle,'metal');
      for(const d of [-.18,0,.18])art.box(...plan.at(u+d,v),.012,.472,.01,top+.055,'#8ca8ae',plan.angle);
    }
  }
}

export function* hospital(art:SiteArt,id:string,s:Survey){
  const [main,...other]=s.blocks;
  const orange=id==='malla-reddy-narayana-hospital',child=id==='malla-reddy-mother-child-care';
  const {faces,base,top,plan}=shell(art,main,orange?'#ce7159':child?'#e2d7c6':'#d1baa4');
  const front=child?edgeFacing(faces,.76,-.65):edgeFacing(faces,1,.19);
  for(const face of faces)if(face!==front)wards(face,base,main.f,!orange);
  if(orange)narayana(front,base,top);
  else if(child)maternity(front,base,top);
  else registration(front,base,top);
  for(const u of [-.24,0,.24]){
    const x=plan.w*u;
    if([plan.at(x-.4,-.3),plan.at(x+.4,-.3),plan.at(x+.4,.3),plan.at(x-.4,.3)].every(
      ([a,b])=>pointInPolygon(a,b,main.p)&&!main.holes?.some(hole=>pointInPolygon(a,b,hole))))
      equipment(art,plan,x,0,.74,.55,top,.153);
  }
  yield;
  for(const block of other){
    annex(art,block,'wing');
    yield;
  }
}

function* parking(art:SiteArt){
  for(const lot of survey.parking){
    const bus=lot.kind==='bus',step=bus?.49:.266,depth=bus?.82:.392;
    for(const [outline,...holes] of lot.surface as Ring[][])art.grade(outline,.05,bus?'#ac9b82':'#969891',holes);
    for(const [row,line] of (lot.rows as Ring[]).entries()){
      along(line,step,([x,z],turn,i)=>{
        const bay=yard(art,x,z,turn);
        art.path([bay.at(step*.5,-depth*.48),bay.at(step*.5,depth*.48)],.014,.063,ivory);
        if((i+row*3)%7===2)return;
        if(bus)art.parkBus(x,bay.grade(0,0)+.057,z,turn+Math.PI/2,'school',.67);
        else art.parkVehicle('car',x,z,turn+Math.PI*(i%2?.5:-.5),.374,.054,
          ['#ebedeb','#637a89','#cbc6ba','#934f47','#9babb2','#e7e1d2'][(i+row*3)%6]);
      });
      yield;
    }
  }
}

function gate(art:SiteArt){
  // This portal replaces the solid tile footprint across both carriageways.
  const q=yard(art,-328.13,-1562.11,-1.38),y=q.grade(0,0);
  for(const s of [-1,1]){
    const ground=q.grade(s*1.062,0);
    q.box(s*1.062,0,.192,.365,y+.69-ground,ground,'#b37454');
    q.box(s*1.062,0,.225,.393,.074,y+.551,ivory);
    art.lamp(...q.at(s*1.062,.223),y+.557);
  }
  q.box(0,0,2.39,.34,.19,y+.603,ink);
  q.box(0,0,2.43,.365,.028,y+.795,ivory);
  const front=edgeFacing(walls(art,q.rectangle(0,0,2.39,.34)),1,.19);
  facadeMark(front,'MALLA REDDY HEALTH CITY',.5,y+.696,2.22,.14,.018,ivory,true,null);
  const median=yard(art,-333.81,-1563.18,.176);
  art.grade(median.rectangle(0,0,6.08,.354),.066,'#818e56');
  for(let j=-4;j<=4;j++)art.tree(...median.at(j*.647,0),j%2?.28:.446,'#6f874d');
}

// Covered pedestrian spine between the two car parks. Each roof bay
// follows the local grade, keeping the columns anchored along the slope.
function shelteredWalk(art:SiteArt){
  const q=yard(art,-335.93,-1566.49,-1.424);
  const pitch=9.76/15;
  art.grade(q.rectangle(4.88,0,9.76,.44),.078,'#d9cbb4');
  for(let j=0;j<=15;j++){
    const u=j*pitch,y=q.grade(u,0);
    for(const v of [-.156,.156])q.box(u,v,.028,.03,.371,y+.069,blue);
    q.box(u,0,.044,.383,.035,y+.432,ink);
    if(j%3===0)art.lamp(...q.at(u,0),y+.41);
    if(j===15)break;
    for(const side of [-1,1]){
      const a=u+pitch;
      art.surface([q.point(u,0,y+.502),q.point(u,.219*side,y+.453),
        q.point(a,.219*side,q.grade(a,0)+.453),q.point(a,0,q.grade(a,0)+.502)],side>0?'#ebeadf':'#acc8d2');
    }
  }
}

function grounds(art:SiteArt){
  shelteredWalk(art);
  // The north practice ground is bounded by the two service lanes, just
  // above the cricket oval. Leave the apron in front of the dome open.
  const practice:Ring=[[-354.29,-1589.72],[-350.41,-1588.96],[-349.26,-1588.19],
    [-348.25,-1585.97],[-348.51,-1581.36],[-355.57,-1582.02]];
  art.grade(practice,.048,'#859661');
  art.path([...practice,practice[0]],.129,.061,'#beab86');
  for(const at of [practice[0],practice[2],practice[4],practice[5]])poleLight(art,...at,.81);

  const island=oval(-338.34,-1562.36,.465,1.22,26,-.179);
  art.grade(island,.068,'#84975c');
  art.path([...island,island[0]],.043,.08,'#d4ceba');
  for(const n of [-2,-1,0,1,2])art.tree(-338.34-n*.065,-1562.36+n*.357,.28+Math.abs(n)*.058,'#637c48');
  for(const at of [[-340.08,-1561.01],[-339.55,-1563.79]] as Ring)poleLight(art,...at,.55);

  const field=oval(-351.19,-1574.62,5.92,5.49,44);
  art.grade(field,.052,'#829365');
  art.grade(oval(-351.19,-1574.62,5.61,5.18,44),.059,'#768b5c');
  art.path([...field,field[0]],.185,.067,'#b4a07d');
  const pitch=yard(art,-351.19,-1574.62,.19);
  art.grade(pitch.rectangle(0,0,.43,2.22),.071,'#b8a37c');
  for(const end of [-.96,.96]){
    art.path([pitch.at(-.21,end),pitch.at(.21,end)],.022,.086,ivory);
    for(const u of [-.036,0,.036])pitch.box(u,end,.014,.014,.097,pitch.grade(u,end)+.075,ivory);
  }
  const courts=yard(art,-358.14,-1554.43,.126);
  for(const u of [-1.01,0,1.01]){
    const ring=courts.rectangle(u,0,.87,1.54);
    art.grade(ring,.061,'#987665');
    art.path([...ring,ring[0]],.018,.077,ivory);
    art.path([courts.at(u-.425,0),courts.at(u+.425,0)],.018,.081,ivory);
  }
  const court=yard(art,-354.39,-1564.08,.148),clay=court.rectangle(0,0,5.12,4.5);
  art.grade(clay,.061,'#b68968');
  for(const u of [-1.22,1.22]){
    const lines=court.rectangle(u,0,1.85,3.36);
    art.path([...lines,lines[0]],.024,.075,ivory);
    art.path([court.at(u-.924,0),court.at(u+.924,0)],.021,.076,ivory);
    for(const side of [-1,1])poleLight(art,...court.at(u,side*1.952),.83);
  }
}

export function* healthCity(art:SiteArt){
  for(const line of survey.boundary as Ring[]){
    if(import.meta.env.SSR)art.audit?.boundaries.push(line);
    for(let j=1;j<line.length;j++){
      const [x,z]=line[j-1],[a,b]=line[j],length=Math.hypot(a-x,b-z);
      const n=Math.max(1,Math.ceil(length/1.35));
      let y=art.floor(x,z),u=x,v=z;
      for(let i=1;i<=n;i++){
        const px=x+(a-x)*i/n,pz=z+(b-z)*i/n,h=art.floor(px,pz);
        const angle=-Math.atan2(b-z,a-x),midX=(u+px)*.5,midZ=(v+pz)*.5;
        art.box(midX,midZ,length/n+.01,.087,.25+Math.abs(y-h)*.5,Math.min(y,h),'#d0c6b3',angle);
        art.box(midX,midZ,length/n+.016,.106,.032,(y+h)*.5+.25,'#a96b55',angle);
        art.box(px,pz,.119,.119,.294,h,'#ad826d');
        u=px;v=pz;y=h;
      }
    }
    yield;
  }
  gate(art);
  for(const line of survey.drives as Ring[])walk(art,line,.449,'#888b86',.068);
  grounds(art);
  yield;
  for(const [i,[x,z]] of survey.trees.entries()){
    art.tree(x,z,.47+i%7*.065,['#788a58','#627e51','#8c995f','#59795a'][i%4],i%17===0);
    if(i%28===0)yield;
  }
  yield* parking(art);
  for(const block of survey.blocks){
    annex(art,{p:block.p as Ring,f:block.f},block.kind);
    yield;
  }
}
