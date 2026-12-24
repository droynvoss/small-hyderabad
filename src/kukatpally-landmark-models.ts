import { hospitalBadge } from './hospital-signs';
import { edgeFacing, facadeMark, poleLight, roofEdge, walls, word } from './hitec-facade';
import { doorOn, gable, yard } from './heritage-district-kit';
import { roadSurfaceLift } from './map-geometry';
import { frame, middle, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { KukatpallyLandmarkKey } from './kukatpally-landmark-places';
import survey from './kukatpally-landmark-survey.json';

const plans=survey as unknown as {
  idl:{walks:Ring[]}; temple:{grounds:Ring;parts:Ring[]}; bazaar:{grounds:Ring;parts:Ring[]};
  theatre:{parts:Ring[];groundFront:Ring;canopy:Ring}; park:{grounds:Ring}; amber:{walks:Ring[]};
  jagad:{parts:Ring[];walks:Ring[]}; ramdev:{parts:Ring[];walks:Ring[]}; usha:{parts:Ring[];walks:Ring[]};
};

type PathSample={point:MapPoint;turn:number};
function samples(line:Ring,spacing:number):PathSample[] {
  const result:PathSample[]=[];
  let remaining=spacing/2;
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i],dx=u-x,dz=v-z;
    const length=Math.hypot(dx,dz),turn=Math.atan2(dz,dx);
    while(remaining<length){
      result.push({point:[x+dx*remaining/length,z+dz*remaining/length],turn});
      remaining+=spacing;
    }
    remaining-=length;
  }
  return result;
}

function rail(art:SiteArt,line:Ring,color:string,height=.25) {
  const points:Point3[]=line.map(([x,z])=>[x,art.floor(x,z)+height,z]);
  for(let i=1;i<points.length;i++)art.beam(points[i-1],points[i],.026,color);
  for(const {point:[x,z]} of samples(line,.48))art.cylinder(x,z,.015,height,art.floor(x,z),color,6);
}

function bench(art:SiteArt,x:number,z:number,turn:number,color='#8e6852') {
  const s=yard(art,x,z,turn);
  const y=s.grade(0,0);
  for(const u of [-.14,.14])s.box(u,0,.045,.09,.08,y,'#59615a');
  s.box(0,0,.38,.106,.023,y+.082,color);
  s.box(0,-.043,.37,.022,.056,y+.112,color);
}

function footing(art:SiteArt,p:Ring,h:number,wall:string,roof:string) {
  const y=art.floor(...middle(p))+.042,low=Math.min(y,...p.map(v=>art.floor(...v)))-.055;
  art.prism(p,low,y-low,'#9f9688');
  art.prism(p,y,h,wall,roof);
  return {y,faces:walls(art,p)};
}

function cart(art:SiteArt,x:number,z:number,turn:number,color:string) {
  const s=yard(art,x,z,turn);
  const y=s.grade(0,0);
  s.box(0,0,.43,.22,.095,y+.048,'#694f40');
  s.box(0,0,.46,.235,.031,y+.142,'#c9aa83');
  for(const u of [-.174,.174])for(const v of [-.095,.095])s.box(u,v,.019,.019,.225,y+.163,'#656359');
  for(let i=0;i<7;i++)s.box((i-3)*.073,0,.073,.278,.022,y+.38,i%2?color:'#ebe0c2');
  art.lamp(x,z,y+.334);
  art.glow(x,z,y+.33,1.2,2.6);
}

function* idl(art:SiteArt) {
  const [walk]=plans.idl.walks;
  art.path(walk,.91,.025,'#b5b4a8');
  art.path(walk,.60,.032,'#c1a68e');
  art.lakeWalk(walk,.032);
  const fence=walk.map(([x,z]):MapPoint=>[x-.33,z+.11]);
  rail(art,fence,'#555e60');
  for(const [i,{point:[x,z],turn}] of samples(walk,1.23).entries()){
    const s=yard(art,x,z,turn);
    const y=art.floor(x,z)+.049;
    art.beam(s.point(0,-.28,y),s.point(0,.28,y),.013,'#aa8e7b');
    if(i%3===1)bench(art,...s.at(0,-.25),turn);
    if(i%4===2)art.tree(...s.at(0,.76),.51,i%2?'#71845e':'#7e8d64');
  }
  for(const [i,{point:[x,z],turn}] of samples(walk,4.1).entries()){
    const s=yard(art,x,z,turn);
    poleLight(art,...s.at(0,-.28),.57);
    if(i>0&&i<6)cart(art,...s.at(.4,.70),turn,['#b67556','#608c80','#d6a55d'][i%3]);
  }
  yield;
  const s=yard(art,-533.85,-819.43,-1.08);
  art.grade(s.rectangle(0,0,2.25,.88),.071,'#bbb5a6');
  const y=s.grade(0,0)+.067;
  for(let i=0;i<4;i++)s.box(0,.46+i*.13,1.28,.139,.034,y-i*.023,'#a8a798');
  for(const u of [-.8,.8]){
    const [x,z]=s.at(u,-.27);
    art.lamp(x,z,art.floor(x,z)+.12);
  }
}

function tower(art:SiteArt,s:ReturnType<typeof yard>,base:number,w:number,d:number,tiers:number) {
  const stone='#75a5a1',shadow='#537e80',milk='#e7cdb3';
  s.box(0,0,w,d,.62,base,shadow);
  const faces=walls(art,s.rectangle(0,0,w,d));
  const face=edgeFacing(faces,-Math.sin(s.turn),Math.cos(s.turn));
  const span=.45/face.length;
  face.panel(.5-span,.5+span,base+.035,base+.56,'#513b37','solid',.038);
  for(const t of [.16,.84])face.ledge(t-.035,t+.035,base+.07,base+.55,.080,stone);
  for(let tier=0;tier<tiers;tier++){
    const bandW=w*(1-tier/(tiers+1.8)),bandD=d*(1-tier/(tiers+2));
    const y=base+.62+tier*.202;
    s.box(0,0,bandW+.079,bandD+.068,.036,y,milk);
    s.box(0,0,bandW,bandD,.127,y+.04,tier%2?'#c48c86':'#7b9c91');
    s.box(0,0,bandW+.045,bandD+.047,.027,y+.166,'#7eaaa5');
    const rows=Math.max(2,6-tier);
    for(const side of [-1,1])for(let i=0;i<rows;i++){
      const u=(i+.5-rows/2)*bandW*.86/rows,v=side*bandD*.512;
      const [x,z]=s.at(u,v);
      art.arch(x,z,y+.056,Math.min(.12,bandW/(rows*2.5)),.098,s.angle,side===1?'#efd0a4':'#b2c9ba',false);
      art.ellipsoid(x,z,y+.111,.026,.045,.03,['#bc7972','#d5a669','#789e91'][(i+tier)%3]);
    }
  }
  const top=base+.62+.202*tiers;
  for(const u of [-.13,0,.13])art.dome(...s.at(u,0),.05,.113,top-.004,'#bb9860');
  const [x,z]=s.at(0,.33);
  art.glow(x,z,base+.29,2.7,8);
}

function* temple(art:SiteArt) {
  const {grounds,parts}=plans.temple;
  art.grade(grounds,.028,'#bcb5a9');
  for(const [i,p] of parts.entries()){
    const f=frame(p),h=i===0?.79:i===2?.53:.35;
    const {y,faces}=footing(art,p,h,i===0?'#88aaa2':'#e0c4ad','#8e9d8d');
    const face=edgeFacing(faces,0,1);
    face.ledge(.08,.92,y+h-.1,y+h-.025,.073,'#d9a3a0');
    doorOn(art,face,.5,y+.035,Math.min(.62,face.length*.35),h*.69,'#9a7770','#75504a','round',i!==0);
    roofEdge(art,p,y+h,'#abc2b4');
    const s=yard(art,f.x,f.z,-f.angle);
    if(i===0)tower(art,yard(art,...s.at(.12,f.d*.44),-f.angle),y+.12,1.38,.78,5);
    else if(i===2)tower(art,yard(art,...s.at(0,0),-f.angle),y+.47,.70,.42,2);
    for(const [x,,z] of [face.point(.22,y,.28),face.point(.78,y,.28)])art.glow(x,z,y+.29,1.7,4);
    yield;
  }
  for(const [x,z] of [[-744.5,-928.7],[-737.3,-925.3],[-739.1,-923.2],[-745.6,-925.2]])art.tree(x,z,.78,'#6f825c');
  const [x,z]=[-740.74,-924.0],y=art.floor(x,z);
  art.cylinder(x,z,.041,.8,y,'#ad8c52',8,.028);
  art.dome(x,z,.06,.1,y+.8,'#be9c55');
}

function* bazaar(art:SiteArt) {
  const {grounds,parts:[p]}=plans.bazaar;
  art.grade(grounds,.034,'#bcb5a7');
  const f=frame(p),s=yard(art,f.x,f.z,-f.angle),y=s.grade(0,0)+.046,top=y+.91;
  const faces=walls(art,p),front=edgeFacing(faces,-1,0);
  art.prism(p,y,.09,'#99968c','#c3b9a8');
  art.prism(p,y+.445,.103,'#d7ccbb','#bdb5a6');
  art.prism(p,top,.088,'#ece2d3','#bcb9ac');
  for(const face of faces){
    for(const level of [y+.106,y+.55]){
      const count=Math.ceil(face.length/.54);
      for(let i=0;i<=count;i++){
        const t=i/count;
        if(face===front&&t>.34&&t<.63)continue;
        face.ledge(t-.034/face.length,t+.034/face.length,level,level+.35,.036,'#e4dac7');
        face.panel(t+.05/count,Math.min(1,t+.86/count),level+.25,level+.325,'#8b8880','solid',-.033);
        if(i<count&&i%2===0)face.panel(t+.21/count,t+.75/count,level+.31,level+.327,'#ffe2a3','lamp',.009);
      }
    }
  }
  for(const t of [.33,.67])front.ledge(t-.023,t+.023,y+.107,top+.09,.079,'#d3bca1');
  front.ledge(.32,.68,top-.10,top+.09,.081,'#e6d9c3');
  front.panel(.35,.65,y+.12,top-.052,'#73776b','solid',-.36);
  for(let i=0;i<4;i++){
    const [a,,b]=front.point(.5,y,.26-i*.061),base=art.floor(a,b);
    art.box(a,b,front.length*.304,.076,.036,base+.025+i*.014,'#a29e97',Math.atan2(front.nx,front.nz));
  }
  front.panel(.34,.66,top-.14,top+.031,'#478578','solid',.105);
  word(front,'RYTHU BAZAAR',.5,top-.045,front.length*.0060,'#f7ecd5',false,.112,'lamp');
  const [x,,z]=front.point(.5,y,.075);
  art.glow(x,z,y+.54,3.2,12);
  for(const t of [.16,.26,.75,.85]){
    const [cx,,cz]=front.point(t,y,.39);
    cart(art,cx,cz,Math.atan2(front.nx,front.nz),t>.5?'#65917e':'#b17765');
  }
  yield;
  for(const side of [-1,1])for(let i=0;i<11;i++){
    const u=(i-5)*.48,v=side*(f.d/2-.17);
    s.box(u,v,.28,.21,.115,y+.09,'#7c6d59');
    for(let j=0;j<3;j++)s.box(u+(j-1)*.081,v,.07,.11,.04,y+.209,['#b27356','#819d5e','#d5a353','#716c69'][(i+j)%4]);
  }
}

function* theatre(art:SiteArt) {
  const {parts:[p],groundFront,canopy}=plans.theatre;
  const h=1.58,{faces,y}=footing(art,p,h,'#72a6a2','#a49f92');
  const front=edgeFacing(faces,-.21,1);
  art.grade(groundFront,.037,'#bdb2a5');
  for(const face of faces){
    if(face.length<.58)continue;
    const count=Math.max(1,Math.round(face.length/.69));
    for(const level of [y+.50,y+.97]){
      face.ledge(0,1,level-.033,level+.018,.079,'#bad5ca');
      for(let i=0;i<count;i++){
        const t=(i+.5)/count;
        doorOn(art,face,t,level+.02,face.length/count*.78,.355,'#aad2c6','#737c75','round');
        face.ledge(i/count-.008,i/count+.016,level,level+.414,.069,'#accebf');
      }
    }
  }
  for(const t of [.20,.42,.64,.84])front.panel(t-.077,t+.077,y+.04,y+.383,'#62675d','metal',.035);
  front.ledge(.015,.985,y+.44,y+.615,.30,'#38575a');
  word(front,'VISWANATH',.5,y+.534,Math.min(.018,front.length*.018),'#f0e1c0',false,.31,'lamp');
  front.ledge(.16,.84,y+.392,y+.433,.37,'#a25445');
  for(const t of [.22,.44,.66,.79]){
    const [x,,z]=front.point(t,y,.24);
    art.lamp(x,z,y+.418);
    art.glow(x,z,y+.42,1.75,5);
  }
  roofEdge(art,p,y+h,'#b9cbbc');
  yield;
  const f=frame(canopy),s=yard(art,f.x,f.z,-f.angle),base=s.grade(0,0);
  art.prism(canopy,base+.34,.084,'#587c8a','#b9b8ae');
  roofEdge(art,canopy,base+.373,'#d2b457',.031);
  const driveway=edgeFacing(walls(art,canopy),-.2,1);
  facadeMark(driveway,'BP',.226,base+.389,.082,.082,.036,'#fff0cd',true,'BHARAT PETROLEUM EMBLEM');
  word(driveway,'BHARAT PETROLEUM',.54,base+.401,Math.min(.008,driveway.length*.009),'#fff6d3',false,.036);
  for(const [u,v] of [[-.73,-.27],[.30,-.27],[-.71,.33],[.32,.33]]){
    const [x,z]=s.at(u,v),ground=s.grade(u,v),h=base+.344-ground;
    s.box(u,v,.067,.062,h,ground,'#aab1ab');
    s.box(u+.09,v,.069,.047,.143,ground+.021,'#51798a');
    art.lamp(x,z,base+.327);
    art.glow(x,z,base+.32,1.35,3.5);
  }
}

function* park(art:SiteArt) {
  const {grounds:p}=plans.park,f=frame(p),s=yard(art,f.x,f.z,-f.angle);
  art.grade(p,.038,'#797e60');
  const walk=[s.at(-f.w*.48,0),s.at(f.w*.48,0)];
  art.path(walk,.31,.043,'#c9b8a1');
  for(let i=0;i<8;i++){
    const u=(i-3.5)*f.w/8,v=f.d*.45,base=s.grade(u,v)+.03;
    s.box(u,v,f.w/8,.092,.17,base,'#b99b81');
    s.box(u,v,f.w/8,.12,.027,base+.17,'#996d55');
    for(const side of [-1,1]){
      const [px,pz]=s.at(u+side*.044,v-.048);
      art.ellipsoid(px,pz,base+.10,.051,.042,.012,i%2?'#ba7652':'#809287',s.angle);
    }
  }
  const y=s.grade(0,0)+.041;
  s.box(.4,-.24,.55,.34,.064,y,'#a35851');
  const butterfly=yard(art,...s.at(.4,-.23),s.turn);
  butterfly.box(0,0,.03,.05,.39,y+.064,'#513f37');
  for(const side of [-1,1]){
    art.surface([[0,.11],[.22,.30],[.31,.425],[.24,.476],[.09,.375],[0,.27]]
      .map(([u,h])=>butterfly.point(side*u,0,y+h)),'#cd783b');
    art.surface([[.04,.21],[.26,.37],[.25,.414],[.12,.362]]
      .map(([u,h])=>butterfly.point(side*u,.008,y+h)),'#eed1a0');
  }
  for(let i=0;i<17;i++){
    const u=(i-8)*f.w/19;
    for(const v of [-f.d*.4,f.d*.39]){
      const [x,z]=s.at(u,v);
      art.ellipsoid(x,z,art.floor(x,z)+.099,.085,.067,.064,['#6f8b5f','#aa796c','#b18f56','#778a63'][i%4]);
    }
  }
  for(const u of [-f.w*.33,f.w*.33]){
    bench(art,...s.at(u,-f.d*.32),s.turn,'#a97156');
    const [x,z]=s.at(u,f.d*.36),low=art.floor(x,z);
    art.cylinder(x,z,.014,.36,low,'#666f64',7,.012);
    art.box(x,z,.037,.037,.024,low+.349,'#dbc299',0,'lamp');
    art.glow(x,z,low+.35,.75,1.35);
  }
  const [x,z]=butterfly.at(0,.15);
  art.glow(x,z,y+.25,.85,2.6);
  yield;
}

function* amber(art:SiteArt) {
  for(const [i,p] of plans.amber.walks.entries()){
    art.path(p,i===1?.42:.29,.029,i===1?'#bdb1a2':'#afac95');
    art.lakeWalk(p,.029);
    for(const [j,{point:[x,z],turn}] of samples(p,3.3).entries()){
      const s=yard(art,x,z,turn),v=i===0?-.22:.22;
      if(i===1&&j%3===0)poleLight(art,...s.at(0,v),.62);
      if(i===1&&j%5===1)bench(art,...s.at(0,v),turn);
      if(j%2===0){
        const [tx,tz]=s.at(0,i===2?-.38:.40);
        art.tree(tx,tz,.45+(j%4)*.09,j%3?'#788868':'#687c61');
      }
    }
    yield;
  }
}

function* jagad(art:SiteArt) {
  const {parts,walks:[stairs]}=plans.jagad;
  for(const [i,p] of parts.entries()){
    const f=frame(p),s=yard(art,f.x,f.z,-f.angle);
    const h=i===0?.56:.37;
    const {y,faces}=footing(art,p,h,i===0?'#e4d8c7':'#cda988','#ac9b8a');
    const face=edgeFacing(faces,1,.40);
    doorOn(art,face,.53,y+.04,Math.min(.72,face.length*.45),h*.78,'#b47353','#624d3e','round',true);
    face.ledge(.02,.98,y+h-.082,y+h,.093,'#b47e5f');
    roofEdge(art,p,y+h,'#e5d3b9');
    const [x,,z]=face.point(.51,y,.39);
    art.glow(x,z,y+.32,2.3,8);
    if(i===0){
      const [gx,gz]=s.at(.5,1.01);
      art.cylinder(gx,gz,.048,.86,art.floor(gx,gz),'#b28b4f',10,.026);
      art.dome(gx,gz,.052,.081,art.floor(gx,gz)+.85,'#ba9954');
    }else{
      art.dome(f.x,f.z,.27,.33,y+h,'#c49877');
    }
  }
  const risers=samples(stairs,.165);
  for(const [i,{point:[x,z],turn}] of risers.entries()){
    const s=yard(art,x,z,turn),y=s.grade(0,0);
    const depth=Math.max(.046,y-Math.min(s.grade(-.089,0),s.grade(.089,0))+.045);
    s.box(0,0,.182,.53,depth,y+.06-depth,i%5===0?'#c4b4a0':'#b3a697');
    if(i%5===0)for(const v of [-.27,.27]){
      const [rx,rz]=s.at(0,v);
      art.cylinder(rx,rz,.017,.21,art.floor(rx,rz)+.04,'#7d7165',7);
    }
    if(i%11===4)poleLight(art,...s.at(0,.36),.32);
  }
  for(const side of [-1,1]){
    const line=risers.map(({point,turn})=>yard(art,...point,turn).at(0,side*.27));
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i];
      art.beam([a[0],art.floor(...a)+.25,a[1]],[b[0],art.floor(...b)+.25,b[1]],.018,'#85756a');
    }
  }
  yield;
  for(const [i,{point,turn}] of samples(stairs,.94).entries()){
    const s=yard(art,...point,turn);
    for(const side of [-1,1]){
      const [x,z]=s.at(0,side*(.70+(i%4)*.29));
      art.rock(x,z,.32+(i%5)*.12,.18+(i%3)*.08,art.floor(x,z)-.012,i%2?'#aa9988':'#b6a38e',turn);
    }
  }
}

function hospital(art:SiteArt,p:Ring,h:number,floors:number,usha=false) {
  const wall=usha?'#d6c7bd':'#e2d7c7',roof=usha?'#abaca0':'#b7b2a3',trim=usha?'#acaa99':'#be846e';
  const {y,faces}=footing(art,p,h,wall,roof);
  roofEdge(art,p,y+h,trim,.065);
  for(const face of faces){
    const cols=Math.max(1,Math.round(face.length/(usha?.47:.46)));
    for(let n=0;n<floors;n++){
      const low=y+(n+.39)*h/floors,step=h/floors;
      if(!usha)face.ledge(0,1,low-.045,low-.012,.025,trim);
      for(let i=0;i<cols;i++){
        const t=(i+.5)/cols,half=Math.min((usha?.057:.085)/face.length,.37/cols);
        const glass=(i+2*n)%5===1?'#ecd3a8':'#687b7b';
        const finish=(i+2*n)%5===1?'lamp':'glass';
        face.panel(t-half,t+half,low,low+step*.55,glass,finish,.018);
        face.ledge(t-half-.02/face.length,t+half+.02/face.length,low-.026,low-.008,.028,roof);
        if(n===floors-1&&usha){
          const [x,,z]=face.point(t,low,.024);
          art.arch(x,z,low+step*.31,half*1.92*face.length,step*.31,Math.atan2(face.nx,face.nz),glass,false,finish);
        }
      }
    }
  }
  return {y,faces};
}

function hospitalEntrance(art:SiteArt,x:number,z:number,turn:number,w:number,glassHeight:number,label:string) {
  const s=yard(art,x,z,turn),y=s.grade(0,0)+.05;
  s.box(0,0,w*.64,.32,glassHeight,y,'#536b6b','glass');
  s.box(0,.26,w,.68,.10,y+.61,'#e2d9c9');
  s.box(0,.25,w*.93,.48,.047,y+.022,'#b1ada1');
  for(const u of [-w*.40,w*.40]){
    s.box(u,.47,.082,.082,.59,y+.023,'#ddd6c8');
    const [x,z]=s.at(u,.33);
    art.lamp(x,z,y+.57);
    art.glow(x,z,y+.56,2.0,7);
  }
  const front=edgeFacing(walls(art,s.rectangle(0,.26,w,.68)),-Math.sin(turn),Math.cos(turn));
  if(label==='RAMDEVRAO')hospitalBadge(front,label,.5,y+.729,w*.94,.236,.026);
  else word(front,label,.5,y+.66,Math.min(.015,w/(label.length*4.6)),'#5a6765',false,.011);
}

function* ramdev(art:SiteArt) {
  const {parts,walks}=plans.ramdev;
  const [main,...buildings]=parts;
  const {y,faces}=hospital(art,main,1.56,5);
  const front=edgeFacing(faces,.74,-.61),[x,,z]=front.point(.52,y,.32);
  hospitalEntrance(art,x,z,Math.atan2(-front.nx,front.nz),1.42,.51,'RAMDEVRAO');
  for(const [i,p] of buildings.entries()){
    const f=frame(p),s=yard(art,f.x,f.z,-f.angle),h=i===0?.64:.33;
    const {y,faces}=footing(art,p,h,i%2?'#cdaf83':'#d3c5a9','#b3afa0');
    const front=edgeFacing(faces,.2,1);
    if(i!==0)gable(art,s,0,0,f.w*.96,f.d*.93,y+h,.14,'#aaa9a0','#96988e',.15);
    for(const t of [.18,.38,.63,.83])front.panel(t-.048,t+.048,y+.082,y+h*.80,'#74817a',t>.5?'lamp':'glass',.022);
    if(i===0||i===2){
      const [u,,v]=front.point(.51,y,.27);
      art.glow(u,v,y+.3,2.0,6);
    }
    yield;
  }
  for(const p of walks){
    art.path(p,.55,.034,'#b6b1a4');
    for(const {point,turn} of samples(p,4.4)){
      const s=yard(art,...point,turn);
      poleLight(art,...s.at(0,.37),.48);
      if(p===walks[0])art.tree(...s.at(.5,1.02),.93,'#6c815d');
    }
  }
}

function* usha(art:SiteArt) {
  const {parts:[p,west],walks}=plans.usha;
  const {y,faces}=hospital(art,p,2.16,6,true);
  hospital(art,west,.52,2,true);
  const front=edgeFacing(faces,-.84,.55);
  word(front,'USHA MULLAPUDI',.5,y+2.19,Math.min(.025,front.length*.013),'#44676d');
  hospitalEntrance(art,-380.7,-1287.73,1.46,1.36,2.12,'CARDIAC CENTRE');
  for(const p of walks){
    art.path(p,.56,.035,'#b9b7a9');
    for(const {point,turn} of samples(p,2.75)){
      const s=yard(art,...point,turn);
      poleLight(art,...s.at(0,.4),.62);
      art.ellipsoid(...s.at(0,-.39),s.grade(0,-.39)+.11,.14,.09,.15,'#708a62');
    }
  }
  yield;
}

const eastbound:Ring=[[-238.29,-706.39],[-228.15,-702.42],[-217.56,-697.89],
  [-201.88,-690.43],[-200,-689.45],[-186.04,-682.14],[-132.36,-655.84]];
const westbound:Ring=[[-239.28,-705.38],[-228.64,-701.25],[-218.18,-696.81],
  [-202.4,-689.12],[-200,-687.92],[-132.24,-654.16]];
function across(line:Ring,x:number) {
  const i=line.findIndex(p=>p[0]>x);
  const [a,b]=line[i-1],[c,d]=line[i];
  return b+(d-b)*(x-a)/(c-a);
}

function* fly(art:SiteArt) {
  // The pavement and vehicle paths are shared with the city roads. The bridge
  // model adds only the supports, light fixtures, and pedestrian access.
  const mid=eastbound.slice(1,-1).map(([x,z]):MapPoint=>[x,(z+across(westbound,x))/2]);
  for(const [i,{point:[x,z],turn}] of samples(mid,2.84).entries()){
    const s=yard(art,x,z,turn),y=s.grade(0,0);
    const deck=(art.floor(x,across(eastbound,x))+art.floor(x,across(westbound,x)))/2+
      .54+roadSurfaceLift({k:'primary'});
    const height=Math.max(.19,deck-y-.14);
    s.box(0,0,.23,.39,.088,y,'#b6b1a4');
    s.box(0,0,.21,.27,height-.04,y+.04,'#a7a9a1');
    s.box(0,0,.27,1.55,.095,deck-.18,'#b6b9b0');
    if(i%2===0){
      art.cylinder(x,z,.023,.65,deck,'#6e7978',8);
      for(const side of [-1,1]){
        art.beam(s.point(0,0,deck+.62),s.point(0,side*.32,deck+.60),.023,'#747b76');
        art.lamp(...s.at(0,side*.32),deck+.60);
      }
      art.glow(x,z,deck+.57,2.7,7);
    }
    if(i%12===11)yield;
  }
}

export const kukatpallyLandmarkBuilders: Record<KukatpallyLandmarkKey,(art:SiteArt)=>Generator> = {
  'kukatpally-landmark:idl':idl,'kukatpally-landmark:temple':temple,'kukatpally-landmark:bazaar':bazaar,
  'kukatpally-landmark:theatre':theatre,'kukatpally-landmark:park':park,'kukatpally-landmark:amber':amber,
  'kukatpally-landmark:jagad':jagad,'kukatpally-landmark:ramdev':ramdev,'kukatpally-landmark:usha':usha,
  'kukatpally-landmark:fly':fly,
};

