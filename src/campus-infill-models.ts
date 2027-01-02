import { myscapeFrontage, yooResidence } from './myscape-road-models';
import { schoolBeds, schoolCourts, schoolDoor, schoolDrive, schoolElevation, schoolGate, schoolPorch, type School } from './school-courts';
import { schoolSign } from './school-signs';
import { skytechCourt } from './office-courts';
import { compoundGrounds } from './compound-grounds';
import type { CitySite } from './city-site-places';
import { buildFrontage } from './landmark-boundaries';
import { edgeFacing, facadeMark, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { parkedCar } from './saidabad-art';
import { yard } from './heritage-district-kit';
import { frame, oval, type SiteArt, type Ring } from './site-model-kit';
import type { MapPoint } from './transit-data';
import layouts from './campus-infill-layouts.json';

type Block=[Ring,Ring[],number,[number,number,number]];
type Court=['cricket'|'field'|'court'|'track'|'bus'|'pool',number,number,number,number,number];
type Plan={blocks?:Block[];neighbours?:Block[];face:MapPoint;walls?:Ring[];beds?:[Ring,Ring[]][];
  lawns?:[Ring,Ring[]][];walks?:Ring[];courtTrees?:Ring;
  driveWidth?:number;paths?:Ring[];gate?:Ring;courts?:Court[];trees?:Ring;lights?:Ring;style:string};
const plans=layouts as unknown as Record<string,Plan>;
const pale='#e8dfc9',glass='#476372',gold='#ffe6a9';
const colours:Record<string,string[]>={
  kv:['#e4cdb0','#984d39','#4d6880'],dps:['#e4d9bc','#51775f','#36574d'],
  school:['#d6c39f','#ab7158','#606960'],high:['#dfd7c9','#966e5d','#655b54'],
  etern:['#e0d5c7','#86766a','#71534b'],jasmine:['#dcc6a5','#8d6250','#785444'],
  residence:['#e6daca','#937964','#4a514e'],sky:['#77959e','#c0c5bd','#274955'],
  nvidia:['#abc0c3','#80b731','#36474a'],weave:['#809ca2','#c3ad89','#374a54'],
};
const schools=[['#dfd0ad','#97715a','#5a5b63'],['#e2d9c5','#536e88','#375573'],
  ['#d8be98','#994e40','#5c493b'],['#e2d3c0','#65837a','#375f56']];
function sign(plate:Wall,text:string,y:number,depth:number,paint:string){
  if(!text||plate.length<.54)return;
  if(schoolSign(plate,text,y,depth,Math.min(plate.length*.92,3.58),.275))return;
  text=text.slice(0,29);
  const cell=Math.min(text==='NVIDIA'?.056:.032,plate.length*.82/(4*text.length)),h=Math.max(.068,cell*3.7);
  plate.ledge(.04,.96,y-h,y+h,depth,paint);
  word(plate,text,.5,y,cell,gold,false,depth+.006,'lamp');
}

// All dimensions share the Road No. 1 alignment, from the centre of the west office.
const nvidiaYard=(art:SiteArt)=>yard(art,-1293.58,-123.1,.486);

function nvidiaRoof(art:SiteArt,west:boolean,roof:number){
  const q=nvidiaYard(art);
  if(west){
    // Leave a cross-shaped service aisle and stepped cutouts between the panel banks.
    for(const side of [-1,1])for(const end of [-1,1]){
      for(const [i,length] of [1.9,1.84,1.18,.94].entries()){
        const z=end*(1.87-i*.425);
        const x=side*(2.02-length/2);
        q.box(x,z,length,.368,.036,roof+.024,'#314e64','roof-glazing');
        for(let j=1;j<length/.22;j++)q.box(side*(2.02-j*.22),z,.011,.368,.012,roof+.06,'#617780');
      }
      q.box(side*.51,end*.67,.55,.62,.095,roof+.012,'#bcb7ad');
      q.box(side*.51,end*.67,.58,.66,.026,roof+.107,pale);
      q.box(side*2.68,end*.71,.32,.51,.083,roof+.016,'#85888a');
      for(const t of [-.14,.14])art.cylinder(...q.at(side*2.68,end*.71+t),.098,.022,roof+.1,'#424e55',10);
    }
  }else{
    const axis=9.91;
    const curve=Array.from({length:23},(_,i)=>q.at(axis-1.47*Math.sin(i*Math.PI/22),.31-1.47*Math.cos(i*Math.PI/22)));
    roofEdge(art,[...curve,q.at(axis,-1.16)],roof+.039,'#d6d3c8',.04);
    q.box(10.98,.31,1.83,3.18,.064,roof+.01,'#a9a9a3');
    for(const side of [-1,1]){
      q.box(11.39,.31+side*1.04,.93,.89,.132,roof+.076,'#bdbbb0');
      q.box(11.39,.31+side*1.04,.8,.78,.029,roof+.208,'#8f9594');
    }
    q.box(10.64,.31,.62,2.86,.14,roof+.076,'#939798');
    q.box(10.64,.31,.51,2.83,.027,roof+.216,'#435e6a','roof-glazing');
    art.cylinder(...q.at(10.68,.31),.414,.062,roof+.243,'#708c93',18);
  }
}

function nvidiaCourt(art:SiteArt){
  const q=nvidiaYard(art);
  const path=(pts:Ring,width:number,offset:number,color:string)=>art.path(pts.map(([u,v])=>q.at(u,v)),width,offset,color);
  function pavilion(u:number,v:number,w:number,d:number,h:number){
    const y=q.grade(u,v);
    q.box(u,v,w,d,h+.07,y-.043,'#cdc1a8');
    q.box(u,v,w+.018,d+.018,h*.38,y+h*.39,'#3a535d','glass');
    q.box(u,v,w+.083,d+.083,.046,y+h+.027,pale);
    q.box(u,v,w-.08,d-.08,.024,y+h+.073,'#969a99');
    return y+h+.097;
  }
  // The service roads already form two separate throats into the campus.
  art.grade(q.rectangle(5.05,-1.89,2.18,1.93),.056,'#b59078');
  const island=q.at(5.05,-1.88);
  art.grade(oval(...island,.373,.373,24),.072,'#dfd2b7');
  art.grade(oval(...island,.314,.314,24),.082,'#6b8a50');
  art.tree(...island,.754,'#407151',false,'canopy');
  pavilion(5.05,-3.11,.42,.51,.31);
  for(const x of [3.77,6.46]){
    const y=q.grade(x,-3.62);
    q.box(x,-3.62,.146,.173,.48,y,'#666964');
    q.box(x,-3.62,.17,.192,.054,y+.48,gold,'lamp');
    art.glow(...q.at(x,-3.62),y+.5,1.4,2.6);
  }
  path([[4.21,-1.76],[3.68,-1.76],[3.68,0],[3.28,0]],.289,.068,'#cdbfa6');
  path([[5.76,-1.37],[6.21,-.76],[7.89,-.76],[8.16,-.43],[8.16,.31],[8.48,.31]],.279,.07,'#d9c8ae');
  const canopy=pavilion(4.98,.115,1.55,1.55,.42);
  q.box(4.98,.4,1.41,.82,.032,canopy,'#56666d','roof-glazing');
  for(let i=0;i<5;i++)q.box(4.38+i*.3,.4,.021,.82,.017,canopy+.032,pale);
  pavilion(4.07,2.24,1.12,.63,.28);
  for(let i=0;i<6;i++)q.box(4.87+i*.312,2.41,.25,.57,.223,q.grade(4.87+i*.312,2.41),'#858680');
  art.grade(q.rectangle(6.98,.47,1.85,1.96),.054,'#898b84');
  for(let i=0;i<=6;i++)path([[6.11+i*.288,-.435],[6.11+i*.288,.12]],.018,.074,pale);
  for(const i of [0,1,3,5])parkedCar(art,...q.at(6.254+i*.288,-.17),q.turn+Math.PI/2,[pale,'#586778','#b7644e','#d8d8cf'][i%4]);
  for(let i=0;i<4;i++)art.tree(...q.at(6.25+i*.42,1.27),.5,'#557943',false,'canopy');
  const plant=pavilion(10.96,2.51,2.19,.716,.263);
  for(let i=0;i<6;i++){
    q.box(10.13+i*.33,2.51,.272,.494,.096,plant,'#737978');
    for(const z of [2.41,2.61])art.cylinder(...q.at(10.13+i*.33,z),.091,.029,plant+.098,'#34434a',10);
  }
}

function* facade(art:SiteArt,[p,holes,levels,[x,z,inset]]:Block,plan:Plan,caption:string,paint:string[],school?:School,mainDrive?:Ring,approach?:Ring){
  const [skin,trim,band]=paint;
  const ground=p.map(([a,b])=>art.floor(a,b)),low=Math.min(...ground)-.055;
  const base=Math.max(...ground)+.044;
  const {style,face}=plan,office=['nvidia','weave','sky'].includes(style),high=levels>=10;
  const pitch=office?.39:high?.319:.351,roof=base+pitch*levels;
  const sides=walls(art,p);
  const door=mainDrive?schoolDoor(sides,mainDrive,plan.driveWidth?plan.driveWidth*1.21:undefined):undefined;
  const entry=door?.side??edgeFacing(sides,face[0]-x,face[1]-z);
  art.prism(p,low,base-low,band,'#aeab97',holes);
  art.prism(p,base,roof-base,skin,office?'#979d9c':'#bdb6a6',holes,'architectural');
  roofEdge(art,p,roof+.023,pale,.047);
  for(const hole of holes)roofEdge(art,hole,roof+.019,trim,.04);
  let strips=0;
  for(const side of [...sides,...holes.flatMap(hole=>walls(art,hole,true))]){
    if(side.length<.17)continue;
    const count=Math.max(1,Math.round(side.length/(office?.52:high?.63:.42)));
    const front=side===entry;
    if(office){
      side.panel(0,1,base,roof,style==='nvidia'?'#3d6574':'#476773','glass');
      for(let i=1;i<count;i++){
        const t=i/count,dx=.014/side.length;
        side.panel(t-dx,t+dx,base,roof,i%4===0?trim:'#779196','metal',.035);
      }
    }
    for(let j=0;j<levels;j++){
      const y=base+j*pitch;
      const rail=high&&!office&&side.length>1.06;
      if(rail||office||!high){
        if(high&&!rail)side.panel(0,1,y,y+.052,j%5===0?trim:'#394f57','metal',.025);
        else side.ledge(0,1,y,y+.037,rail?.074:.035,j===0?trim:pale);
      }
      if(school&&front&&side.length>.58)schoolElevation(side,school,count,y,pitch,j);
      for(let i=0;i<count;i++){
        const a=(i+.13)/count,b=(i+.87)/count;
        if(front&&door&&j===0&&a<door.t+door.width*.5/side.length&&b>door.t-door.width*.5/side.length)continue;
        const lobby=!school&&front&&j===0&&Math.abs((i+.5)/count-.5)<=.501/count;
        const lit=(i*23+j*11+Math.round(x*7)+Math.floor(j/3))%7===0||lobby;
        const sill=y+(lobby?.018:pitch*(rail?.18:.266));
        if(office&&!lit&&(i+j%3)%3===0)side.panel(i/count,(i+1)/count,y+.06,y+pitch-.014,'#547a87','glass',.017);
        if(school&&lit)side.panel(a,b,sill,y+pitch*.84,glass,'glass',.019);
        if(!office||lit)side.panel(a,b,sill,y+pitch*.84,lit?'#dfbb85':glass,lit?'window-light':'glass',.022);
        if(!high&&!office){
          side.panel((a+b)/2-.016/count,(a+b)/2+.016/count,sill,y+pitch*.84,trim,'metal',.026);
          side.ledge(a,b,y+pitch*.84,y+pitch*.91,.059,trim);
        }
        if(rail)side.panel(a,b,y+.05,y+.126,'#787f7b','metal',.072);
      }
      if(++strips%40===0)yield;
    }
    if(high&&!office&&side.length>.48){
      side.ledge(.012,.082,base,roof+.062,.061,trim);
      if(side.length>2.6)side.ledge(.92,.99,base,roof+.062,.061,band);
    }
    if(office&&side.length>1.3){
      side.ledge(0,1,roof-.094,roof+.045,.055,trim);
      if(style==='sky'){
        if(side.length>6){
          side.ledge(.466,.534,base,roof+.049,.079,'#afb9b9');
          for(let k=1;k<levels;k++)side.ledge(.395,.605,base+k*pitch-.018,base+k*pitch+.032,.14,pale);
          if(side.nx<0){
            // The eagle and full name stand above the long parapet.
            const text=.5+.21*side.textDirection;
            side.ledge(.475,.525,roof+.015,roof+.51,.045,'#344754');
            side.ledge(text-.18,text+.18,roof+.015,roof+.423,.041,'#344754');
            facadeMark(side,'PRESTIGE',.5,roof+.263,side.length*.046,.444,.06,gold);
            facadeMark(side,'PRESTIGE SKYTECH',text,roof+.22,side.length*.34,.298,.058,'#f5f3ea');
          }
        }
        for(const t of [.08,.9])side.ledge(t,t+.022,base,roof+.075,.077,pale);
        for(let j=5;j<levels;j+=5)side.ledge(0,1,base+j*pitch-.025,base+j*pitch+.074,.06,trim);
      }
      if(style==='weave')for(let i=0;i<count;i+=2)side.ledge(i/count,(i+.18)/count,base,roof,.096,trim);
    }
  }
  if(school&&door){
    // Choose the wall from the survey, but tie the paving to the actual bend.
    if(approach)door.approach=approach;
    schoolPorch(art,door,school,base,roof,caption);
  }else if(!school&&entry.length>.68){
    const w=Math.min(.43,.66/entry.length);
    entry.ledge(.5-w,.5+w,base+.303,base+.35,.154,band);
    entry.panel(.5-w,.5+w,base+.285,base+.303,gold,'lamp',.148);
    const [a,,b]=entry.point(.5,base,.18);
    art.glow(a,b,base+.3,1.82,3.7);
    if(caption&&style==='weave'){
      entry.ledge(.10,.46,base+.088,base+.306,.181,band);
      facadeMark(entry,'WEAVE',.28,base+.195,entry.length*.31,.155,.192,pale);
    }else if(caption&&style!=='sky'&&style!=='nvidia')sign(entry,caption,levels>1?roof-.103:base+.39,.183,band);
    if(style==='nvidia'&&caption){
      const north=edgeFacing(sides,.46,-.89);
      sign(north,'NVIDIA',roof-.195,.078,band);
      north.ledge(.12,.88,roof-.44,roof-.4,.081,'#91bd3d');
    }
  }
  // The roof core has a clearance radius measured inside the outline, excluding courtyards.
  if(style==='nvidia'){
    nvidiaRoof(art,!!caption,roof);
  }else if(style==='sky'){
    // Each long roof has a service spine alongside the darker panel banks.
    const [a,b,c]=p;
    const q=yard(art,(a[0]+c[0])/2,(a[1]+c[1])/2,Math.atan2(c[1]-b[1],c[0]-b[0]));
    for(let i=-2;i<=2;i++){
      q.box(i*1.89,-.93,1.81,1.56,.034,roof+.02,'#384f57','roof-glazing');
      for(let j=0;j<5;j++)q.box(i*1.89,-1.57+j*.32,1.81,.019,.016,roof+.055,'#748789');
      q.box(i*1.89,.64,1.55,1.23,.151,roof+.012,'#878e8d');
      q.box(i*1.89,.64,1.62,1.31,.031,roof+.163,pale);
      for(const offset of [-.46,0,.46])q.box(i*1.89+offset,.64,.32,.79,.078,roof+.194,'#67767a');
    }
  }else if(inset>.23){
    const r=Math.min(inset,1.18),a=frame(p).angle;
    art.box(x,z,r*1.05,r*.69,high?.29:.124,roof+.009,trim,a);
    art.box(x,z,r*1.13,r*.76,.033,roof+(high?.30:.14),pale,a);
    if(r>.42)for(const s of [-1,1]){
      const q=yard(art,x,z,-a);
      q.box(0,r*.579*s,r*1.16,r*.26,.035,roof+.037,'#455b68','roof-glazing');
    }
  }
  yield;
}

function athletic(art:SiteArt,[type,x,z,w,d,degrees]:Court) {
  const q=yard(art,x,z,degrees*Math.PI/180),base=q.grade(0,0)+.08;
  if(type==='bus'){art.parkBus(x,base-.052,z,degrees*Math.PI/180,'school',.84);return;}
  if(type==='pool'){
    art.grade(q.rectangle(0,0,w,d),.075,pale);
    art.grade(q.rectangle(0,0,w-.16,d-.16),.084,'#4198ac');
    for(let i=-1;i<2;i++)art.path([q.at(-w*.44,i*d*.23),q.at(w*.44,i*d*.23)],.018,.093,'#c2e1de');
    return;
  }
  const round=type==='track'||type==='cricket',basket=type==='court';
  const loop=(s:number)=>oval(x,z,w*.5*s,d*.5*s,40,q.angle);
  const line=(pts:Ring,closed=false)=>art.path(closed?[...pts,pts[0]]:pts,.025,.102,'#e4deca');
  art.grade(round?loop(1):q.rectangle(0,0,w,d),.072,type==='track'?'#b1765c':basket?'#a96b57':'#769559');
  if(type==='cricket'){
    line(loop(.958),true);
    art.grade(q.rectangle(0,0,Math.min(w*.47,2.3),.36),.09,'#c4a97a');
  }else if(type==='track'){
    for(const n of [.95,.89,.83])line(loop(n),true);
    art.grade(loop(.79),.086,'#809b62');
  }else{
    line(q.rectangle(0,0,w*.928,d*.89),true);
    line([q.at(0,-d*.445),q.at(0,d*.445)]);
    line(oval(x,z,d*.125,d*.125,20),true);
    for(const s of [-1,1]){
      line(q.rectangle(s*w*.389,0,.15*w,d*.41),true);
      const u=s*w*.464,y=q.grade(u,0)+.095,h=basket?.36:.237;
      if(basket){
        q.box(u,0,.027,.027,h,y,'#52676c');
        q.box(u,0,.021,.18,.12,y+h-.077,pale);
        const [a,b]=q.at(u-s*.054,0);
        art.cylinder(a,b,.036,.012,y+h-.066,'#cb582e',10);
      }else{
        for(const b of [-.37,.37])q.box(u,b,.022,.022,h,y,pale);
        q.box(u,0,.026,.76,.023,y+h,pale);
      }
    }
  }
}

// An oblique run to the centre of a gate can pass straight through a
// jamb. Turn clear of the posts, preserving both surveyed endpoints.
export function gateApproach(path:Ring,gate:Ring,width:number,folded:boolean){
  const [[a,b],[p,q]]=gate;
  const x=(a+p)/2,z=(b+q)/2,w=Math.hypot(p-a,q-b);
  const joint=path.findIndex(([u,v])=>Math.hypot(u-x,v-z)<.15);
  if(w<.3||joint<=0||joint===path.length-1)return {path,width};
  const dx=(p-a)/w,dz=(q-b)/w;
  const normal=([u,v]:MapPoint)=>(v-z)*dx-(u-x)*dz;
  const street=Math.sign(normal(path[joint+1]));
  // Folded leaves project .116 inwards on either side of the opening.
  if(folded)width=Math.min(width,w-.265);
  const apron=(i:number):Ring=>{
    const point=path[joint+i],side=street*i;
    const along=Math.abs((point[0]-x)*dx+(point[1]-z)*dz),away=side*normal(point);
    const clearance=width*.5+(folded?.155:.095);
    if(along<.05||away*w*.5>=Math.hypot(along,away)*clearance)return [];
    // Allow a deeper turn where the road runs parallel to the wall.
    const extra=1.25*Math.max(0,.3-Math.max(0,away));
    const depth=side*Math.min(Math.max(.24,.75*along),width*.5+.12+extra);
    return [[x-dz*depth,z+dx*depth]];
  };
  const before=apron(-1),after=apron(1);
  if(!before.length&&!after.length)return {path,width};
  // Omit the middle joint if a short mitre would fold the inner edge.
  const short=[...before,...after].some(point=>Math.abs(normal(point))<=width*.6);
  const middle:Ring=short?[]:[[x,z]];
  return {path:[...path.slice(0,joint),...before,...middle,...after,...path.slice(joint+1)],width};
}

export function* campusDetails(art:SiteArt,site:CitySite){
  if(site.id==='yoo-hyderabad')return yield* yooResidence(art);
  if(site.id==='district-one-myscape-road')return yield* myscapeFrontage(art);
  const source=plans[site.id];
  const school=schoolCourts[site.id];
  const plan=source.paths?.length&&school?{...source,paths:[schoolDrive(site.id,source.paths[0]),...source.paths.slice(1)],
    driveWidth:site.id==='zphs-kukatpally'?.31:source.driveWidth}:source;
  const {style}=plan;
  if(plan.blocks)yield* compoundGrounds(art,site.id);
  const paint=school?.paint??colours[style]??schools[Math.abs(Math.round(site.center[0]))%schools.length];
  const title=style==='nvidia'?'NVIDIA':(site.labelText||site.name).toUpperCase().replace(/[^A-Z0-9 -]/g,'').trim();
  for(const [ring,holes] of plan.lawns??[])if(ring.length>=3)art.grade(ring,.031,style==='kv'||style==='dps'?'#9eae74':'#899f67',holes);
  for(const path of plan.walks??[])art.path(path,.147,.057,'#cfbfa4');
  for(const [ring,holes] of plan.beds??[])if(ring.length>=3)art.grade(ring,.049,'#809960',holes);
  const masonry=site.id==='kv-tirumalagiri'?paint[1]:school?.paint[0]??'#b4a893';
  if(plan.walls)yield* buildFrontage(art,plan.walls,{base:.163,rail:.102,cap:pale,masonry,
    iron:paint[2],pitch:1.52,picketSpacing:.144});
  const main=plan.paths?.[0],driveWidth=plan.driveWidth??.441;
  const approach=main&&plan.gate?gateApproach(main,plan.gate,driveWidth,!!school):undefined;
  for(const run of plan.paths??[]){
    const path=run===main&&approach?approach.path:run;
    const width=run===main&&approach?approach.width:driveWidth;
    art.path(path,width,.066,'#a59885');
    art.path(path,width*.85,.078,'#d4c4a6');
  }
  if(plan.gate){
    const [[x,z],[a,b]]=plan.gate,q=yard(art,(x+a)/2,(z+b)/2,Math.atan2(b-z,a-x)),w=Math.hypot(b-z,a-x);
    const y=Math.max(q.grade(w/2,0),q.grade(-w/2,0))+.425;
    for(const u of [-w/2,w/2]){
      q.box(u,0,.129,.147,y-q.grade(u,0),q.grade(u,0),paint[1]);
      q.box(u,0,.15,.166,.036,y,pale);
    }
    q.box(0,0,w+.12,.098,.105,y,paint[2]);
    q.box(0,0,w-.12,.055,.013,y-.015,gold,'lamp');
    if(school)schoolGate(art,q,w,y,school);
    const legend=site.id==='prestige-high-fields'?'PRESTIGE HIGH FIELDS':site.id==='the-secunderabad-public-school'?'SPS':title.split(' ').slice(0,2).join(' ');
    // Put the name on the street side of the gate, clear of the campus blocks.
    const gateFaces=walls(art,q.rectangle(0,0,w+.12,.102)).filter(s=>s.length>.46);
    if(gateFaces.length){
      const f=edgeFacing(gateFaces,(x+a)/2-site.center[0],(z+b)/2-site.center[1]);
      if(style==='kv'||style==='dps'){
        // The end caps project .083 from the centreline, past the .051
        // face of the beam. Seat the nameplate clear of both capitals.
        schoolSign(f,style==='kv'?'KENDRIYA VIDYALAYA':'DELHI PUBLIC SCHOOL',y+.052,.041,w+.12,.124);
      }else if(school){
        if(school.gate){
          const gateName=site.id==='keyes-high-school'?'KEYES EDUCATION SOCIETY':title;
          word(f,gateName,.5,y+.052,Math.min(.012,w*.89/(4*gateName.length)),pale,false,.008);
        }
      }else if(legend)word(f,legend,.5,y+.052,Math.min(.015,w*.89/(4*legend.length)),gold,false,.008,'lamp');
    }
    art.glow((x+a)/2,(z+b)/2,y,1.48,3.5);
  }
  for(const [i,part] of (plan.blocks??[]).entries()){
    const caption=!site.key.startsWith('campus-infill:')?'':i===0&&!['high','etern','jasmine'].includes(style)?title:'';
    yield* facade(art,part,plan,caption,paint,school,school&&i===0?main:undefined,approach?.path);
  }
  // The residential blocks across the road share the Shaikpet tile,
  // but have independent street-facing entrances and no school branding.
  for(const [i,block] of (plan.neighbours??[]).entries()){
    const face:MapPoint=i<2?[-671,-44]:[-671,-25];
    yield* facade(art,block,{style:'residence',face},'',i%2?colours.residence:colours.high);
  }
  if(site.id==='little-flower-high-school'){
    // Solar runs on the west and north wings, coloured canopy over the
    // court, seen from Chirag Ali Lane (17.39372, 78.47475).
    const roof=Math.max(...plan.blocks![0][0].map(([x,z])=>art.floor(x,z)))+.044+.351*3;
    for(const [x,z,n,angle] of [[101.08,122.06,8,.062],[101.6,128.65,4,.074],[105.85,126.46,3,.086]]){
      for(let i=0;i<n;i++){
        const side=n===8;
        const cx=x+i*(side?.427:.025),cz=z+i*(side?-.027:.357);
        art.box(cx,cz,side?.408:.67,side?.54:.336,.033,roof+.024,'#324f67',angle);
      }
    }
    const court=yard(art,103.15,126.08,-.082);
    for(const x of [-.72,.72])for(let i=-2;i<=2;i++)
      court.box(x,i*.83,.032,.032,.441,court.grade(x,i*.83),'#e9d7b0');
    const y=court.grade(0,0)+.451;
    for(let i=0;i<9;i++)court.box((i-4)*.167,0,.165,3.83,.038,y+.012*(4-Math.abs(i-4)),i<2||i>6?'#b95e50':'#438688');
  }
  if(style==='sky')yield* skytechCourt(art);
  if(style==='nvidia')nvidiaCourt(art);
  for(const surface of plan.courts??[])athletic(art,surface);
  const planting=plan.blocks&&!plan.walls?[]:plan.trees??[];
  if(school&&plan.paths?.length){
    const edges=(plan.blocks??[]).map(([p])=>[...p,p[0]]);
    schoolBeds(art,school,planting,[...edges,...plan.walls??[],...plan.walks??[]],approach?.path??plan.paths[0],approach?.width??driveWidth);
    yield;
  }
  for(const [i,[x,z]]of [...planting,...plan.courtTrees??[]].entries()){
    art.tree(x,z,.625+(i*19%31)*.013,['#567e52','#437157','#698c50','#70844a'][i%4],school?.palms?i%4===1:i%16===5,'canopy');
    if(i%18===0)yield;
  }
  for(const [i,[x,z]] of (plan.lights??[]).entries()){
    poleLight(art,x,z,.47);
    if(i%3===0)art.glow(x,z,art.floor(x,z)+.48,1.35,2.24);
  }
}
