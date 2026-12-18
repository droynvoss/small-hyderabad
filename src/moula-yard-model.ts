import { railHeadLift } from './rail-electrification';
import type { MapPoint } from './transit-data';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { yard } from './heritage-district-kit';
import survey from './moula-rail-survey.json';

type Stock='army'|'diesel'|'demu'|'mmts'|'goods';
type Shed='main'|'workshop'|'service';

function* stabledStock(art:SiteArt,[start,end]:Ring,kind:Stock,count:number,siding:boolean) {
  const army=kind==='army',diesel=kind==='diesel',goods=kind==='goods',blue=kind==='demu';
  const dx=end[0]-start[0],dz=end[1]-start[1],d=Math.hypot(dx,dz);
  const s=yard(art,start[0],start[1],Math.atan2(-dx,dz));
  const length=Math.min(goods?1.24:1.89,(d-.12)/count-.075),spacing=length+.075;
  const color=army?'#304b37':diesel?'#284b67':goods?'#81634f':blue?'#4d7195':'#e0dbcb';
  const stripe=army?'#aeaa70':diesel?'#cd9b59':blue?'#d5cba8':'#806185';
  if(siding){
    art.path([start,end],.36,.025,'#8c8271');
    for(const u of [-.085,.085])art.path([s.at(u,0),s.at(u,d)],.019,.051,'#64645d');
    for(let along=.12;along<d;along+=.26)
      s.box(0,along,.27,.035,.029,s.grade(0,along)+.027,'#a19a87');
  }
  for(let car=0;car<count;car++){
    if(army&&car&&car%4===0)yield;
    const at=length/2+.063+car*spacing,base=s.grade(0,at)+(army?railHeadLift:0);
    s.box(0,at,.26,length-.025,.047,base+.075,'#4c4b46');
    for(const bogie of [-.32,.32]){
      s.box(0,at+bogie*length,.27,.28,.073,base+.018,'#494944');
      for(const side of [-1,1])s.box(side*.132,at+bogie*length,.035,.19,.059,base+.020,'#4b4842');
    }
    const cab=diesel||!army&&!goods&&(car===0||car===count-1);
    const height=goods?.23:.265;
    s.box(0,at,.289,length,height,base+.114,color);
    s.box(0,at,.259,length-.015,.042,base+.114+height,goods?'#7a6658':army?'#657061':'#a1a29b');
    if(goods){
      for(const side of [-1,1])for(let j=0;j<6;j++)s.box(side*.147,at+(j-2.5)*length*.153,.014,.019,.22,base+.12,'#9b7860');
      continue;
    }
    for(const side of [-1,1]){
      s.box(side*.147,at,.012,length-.025,.044,base+.17,stripe);
      const panes=diesel?3:8;
      for(let j=0;j<panes;j++)s.box(side*.15,at+(j-(panes-1)*.5)*length/(panes+.8),.011,.079,.072,base+.273,diesel?'#626e69':'#44575d');
    }
    if(army){
      s.box(0,at,.15,length-.08,.016,base+.421,'#788071');
      for(const v of [-.52,0,.52])s.box(0,at+v,.118,.093,.025,base+.436,'#465644');
      for(const end of [-1,1]){
        const door=at+end*(length*.5-.11);
        for(const side of [-1,1]){
          s.box(.151*side,door,.014,.138,.232,base+.117,'#203927');
          s.box(.16*side,door,.012,.083,.073,base+.269,'#728383','glass');
        }
        s.box(0,at+end*(length*.5+.016),.109,.032,.207,base+.127,'#323732');
      }
    }
    if(cab){
      const ends=diesel?[-1]:[car===0?-1:1];
      for(const face of ends){
        s.box(0,at+face*(length/2+.005),.275,.022,.169,base+.156,'#c7ad67');
        for(const u of [-.069,.069])s.box(u,at+face*(length/2+.022),.094,.018,.068,base+.266,'#3c535e');
      }
    }
  }
}

function workshop(art:SiteArt,ring:Ring,type:Shed,emu:boolean) {
  const f=frame(ring),y=art.floor(f.x,f.z);
  const roof=emu?'#9bafa9':'#a5aca2',wall='#c5c1ab',steel='#75827e';
  const h=type==='service'?.49:.86;
  const faces=walls(art,ring);
  if(type==='service'){
    art.prism(ring,y-.12,h+.12,wall,roof,[],'architectural');
    for(const face of faces)face.panel(.14,.86,y+.21,y+.38,'#708181','glass',.032);
    return;
  }
  const max=faces.reduce((length,face)=>Math.max(length,face.length),0);
  for(const face of faces) {
    face.ledge(0,1,y+h-.138,y+h+.060,.044,roof);
    if(face.length>max*.59) {
      face.ledge(0,1,y-.12,y+.28,.046,wall);
      for(let v=.08;v<.95;v+=.10){
        face.panel(v,v+.062,y+.35,y+.64,'#536a6c','glass',.042);
        face.panel(v+.011,v+.055,y+.38,y+.53,'#e2c58d','window-light',.049);
      }
    }
    const bays=Math.max(2,Math.round(face.length/.60));
    for(let i=0;i<=bays;i++){
      const t=.025+.95*i/bays;
      const [x,,z]=face.point(t,y,-.025),base=art.floor(x,z);
      art.box(x,z,.078,.078,y+h-base,base,steel,f.angle);
    }
  }
  art.surface(ring.map(([x,z])=>[x,y+h,z]),roof,'metal');
  const s=yard(art,f.x,f.z,-f.angle);
  for(let u=-f.w*.47;u<f.w*.47;u+=.36) {
    const [ax,az]=s.at(u,-f.d*.40),[bx,bz]=s.at(u,f.d*.40);
    art.beam([ax,y+h+.022,az],[bx,y+h+.022,bz],.038,'#b8bcb0');
  }
  const last=edgeFacing(faces,emu?-.29:.06,emu?.92:1);
  const [x,,z]=last.point(.5,y,.12);
  word(last,emu?'EMU CAR SHED':'DIESEL LOCO SHED',.50,y+h-.034,.019,'#e9e0ca',false,.047);
  art.glow(x,z,y+.62,2.6,6.6);
}

function* yardModel(art:SiteArt,key:'diesel'|'emu') {
  const section=survey[key];
  art.grade(section.paving as Ring,.021,'#a39c86');
  for(const border of section.boundary as Ring[]){
    for(let i=1;i<border.length;i++){
      const [x,z]=border[i-1],[a,b]=border[i];
      const count=Math.ceil(Math.hypot(a-x,b-z)/.68);
      for(let j=0;j<count;j++){
        const bx=x+(a-x)*j/count,bz=z+(b-z)*j/count;
        const ex=x+(a-x)*(j+1)/count,ez=z+(b-z)*(j+1)/count;
        const y=art.floor(bx,bz),top=art.floor(ex,ez);
        art.beam([bx,y+.087,bz],[ex,top+.087,ez],.13,'#a19c84');
        art.beam([bx,y+.286,bz],[ex,top+.286,ez],.024,'#65736b');
        art.beam([bx,y+.177,bz],[ex,top+.177,ez],.013,'#7b8174');
        art.box(bx,bz,.064,.064,.318,y,'#677060');
        for(const t of [.27,.53,.79]){
          const u=bx+(ex-bx)*t,v=bz+(ez-bz)*t;
          art.box(u,v,.013,.013,.20,art.floor(u,v)+.096,'#747d71');
        }
        if(i===border.length-1&&j===count-1)art.box(ex,ez,.084,.084,.335,top,'#677060');
      }
    }
    yield;
  }
  yield;
  for(const [type,ring] of section.sheds as unknown as [Shed,Ring][]){
    workshop(art,ring,type,key==='emu');
    yield;
  }
  for(const [track,kind,count,siding] of section.stock as unknown as [Ring,Stock,number,boolean][]){
    yield* stabledStock(art,track,kind,count,siding);
    yield;
  }
  for(const p of section.lights as MapPoint[])poleLight(art,...p,.85);
}


// The yard's north end is the origin. The parallel loading road is on the
// east side. Use the surveyed rail endpoints, including the turnout taper.
function* cantonmentSiding(art:SiteArt) {
  const q=yard(art,590.64,-682.8,-.366);
  const sidings:[MapPoint,MapPoint,number,number][]=[
    [[590.64,-682.8],[605.44,-644.15],4,14],
    [[592.24,-683.4],[608.18,-642.2],20,11],
    [[593.56,-684.05],[610.74,-637.75],1.8,6],
  ];
  for(const [a,b,from,count] of sidings){
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    const at=(v:number):MapPoint=>[a[0]+dx*v/len,a[1]+dz*v/len];
    yield* stabledStock(art,[at(from),at(from+count*2)],'army',count,false);
    yield;
  }

  // Keep columns behind the overhead gantry feet and leave the switches clear.
  // Share the same cross-section between deck, warning line and retaining
  // faces so a sloping slab can't poke through a separate draped surface.
  const section=(v:number,u:number,h=.25)=>q.point(u,v,q.grade(4.53,v)+h);
  for(let v=1;v<38;v++){
    const band=(a:number,b:number,color:string)=>art.surface([
      section(v,a),section(v+1,a),section(v+1,b),section(v,b)],color);
    const coping=v%2?'#faf0d7':'#ad5245';
    band(3.545,3.6,coping);
    band(3.6,3.64,'#aa9e88');
    band(3.64,3.69,'#e2c25a');
    band(3.69,5.515,'#b8aa92');
    for(const u of [3.545,5.515])art.surface([section(v,u,-.07),section(v+1,u,-.07),
      section(v+1,u),section(v,u)],u<4?coping:'#8e826e');
  }
  for(const v of [1,38])art.surface([section(v,3.545,-.07),section(v,5.515,-.07),
    section(v,5.515),section(v,3.545)],'#8e826e');
  for(const [start,end] of [[4,12],[16,25],[30,35]]){
    const mid=(start+end)/2;
    for(let v=start+.5;v<end;v+=2){
      const y=q.grade(4.55,v);
      q.box(4.55,v,.056,.075,.54,y+.224,'#495955');
      q.box(4.55,v,1.18,.064,.05,y+.713,'#6f7973');
      for(const side of [-1,1]){
        art.beam(q.point(4.55,v,y+.50),q.point(4.55+side*.47,v,y+.73),.037,'#626b67');
        q.box(4.55+side*.37,v,.25,.047,.023,y+.697,'#ffe2a7','lamp');
      }
      art.glow(...q.at(4.55,v),y+.64,1.46,2.2);
      q.box(4.75,v,.135,.5,.05,y+.313,'#705744');
      for(const d of [-.2,.2])q.box(4.75,v+d,.105,.047,.082,y+.244,'#55554a');
    }
    for(let v=start;v<end;v++){
      const y=q.grade(4.55,v+.5);
      q.box(4.55,v+.5,1.28,1,.078,y+.737,'#677f83');
      q.box(4.55,v+.5,.083,1,.025,y+.814,'#b5c1b9');
      q.box(3.91,v+.5,.034,1,.055,y+.74,'#ece0c3');
    }
    art.path([q.at(5.5,mid),q.at(mid>29?7.54:6.73,mid)],.48,.06,'#b9a989');
    for(let j=0;j<4;j++)q.box(5.565+j*.101,mid,.102,.49,.28-.05*j,q.grade(4.53,mid)-.05,'#c9baa1');
    yield;
  }
  for(const v of [2,14,27,37])poleLight(art,...q.at(5.27,v),.95);
  for(const v of [2.4,13.2,26.1,36.2]){
    const y=q.grade(4.7,v);
    for(const u of [4.32,5.08])q.box(u,v,.038,.043,.47,y+.24,'#4a514d');
    q.box(4.7,v,.86,.058,.175,y+.604,'#dfb74f');
    for(const face of walls(art,q.rectangle(4.7,v,.86,.058)))if(face.length>.8)
      word(face,'1',.5,y+.693,.024,'#313b32');
  }
}

export const moulaYardBuilders={
  'cantonment-siding':cantonmentSiding,
  'moula-diesel-yard':(art:SiteArt)=>yardModel(art,'diesel'),
  'moula-emu-yard':(art:SiteArt)=>yardModel(art,'emu'),
};

