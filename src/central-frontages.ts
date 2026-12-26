import { compoundWall, gardenTree } from './alwal-scenery';
import { equipment, facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { parkingSpaces } from './landmark-parking';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import survey from './central-frontages-survey.json';

export type FrontageKey=keyof typeof survey;
export function isFrontage(key:string):key is FrontageKey {
  return Object.hasOwn(survey,key);
}

// Entrance edge, floors, shell, trim, clear approach depth, doorway fraction.
// The service roads around Mantra Mall, Fortune 9 and Spencer’s remain live.
const sites={
  mantra:         [1,6,'#b99167','#633d28',.76,.43],
  pizzaAttapur:   [1,3,'#ded6c4','#03698d',1.58,.57],
  fortuneNine:    [4,10,'#bbc6c5','#4d6a79',.74,.62],
  greenlandsLab:  [2,4,'#e2ddd1','#66527c',.49,.5],
  centralPlaza:   [3,4,'#e1d2be','#963c31',1.11,.46],
  spectra:        [3,6,'#f2f0e7','#627581',.96,.48],
  toyotaBasheer:  [2,4,'#d0d2cd','#b82633',.81,.57],
  dmartHyderguda: [1,3,'#e9e1d5','#116440',1.04,.42],
  malakpetDigital:[5,3,'#dedcd5','#c42b32',.68,.625],
  spencerAttapur: [3,1,'#d8c9ab','#e9832e',2.05,.5],
} satisfies Record<FrontageKey,[number,number,string,string,number,number]>;

function plan(w:Wall,t:number,d:number):Ring[number] {
  const [x,,z]=w.point(t,0,d);
  return [x,z];
}

function ribbon(w:Wall,y:number,h:number,floors:number,paint:string,glazed=false) {
  const count=Math.max(1,Math.round(w.length/(glazed?.408:.51))),step=h/floors;
  for(let row=0;row<floors;row++){
    const base=y+row*step;
    for(let j=0;j<count;j++){
      const gap=glazed?.021:.145,a=(j+gap)/count,b=(j+1-gap)/count;
      w.panel(a,b,base+.13*step,base+step*(glazed?.95:.81),
        ['#3b5b70','#517287','#618091'][(j+row)%3],'glass',.011);
      if((row*3+j*5)%11===1)w.panel(a,b,base+.15*step,base+step*.77,'#f5c692','window-light',.015);
    }
    w.ledge(.002,.998,base,base+.037,.031,paint);
  }
}

function court(art:SiteArt,key:FrontageKey,w:Wall,y:number) {
  const [,,paint,trim,depth,t]=sites[key],angle=Math.atan2(w.nx,w.nz);
  const p=(s:number,d:number)=>plan(w,s,d);
  // One existing kiosk occupies the last corner of the Central Plaza apron.
  const end=key==='centralPlaza'?.823:.98;
  const off=.045,gate=Math.min(.19,.31/w.length),door=.198/w.length;
  const roof=key==='fortuneNine'?.601:key==='spectra'?.578:Math.min(.377,depth*.59);
  const top=key==='mantra'||key==='fortuneNine'?.54:.355;
  art.grade([p(.02,0),p(end,0),p(end,depth),p(.02,depth)],.083,'#b2a899');
  art.path([p(t,.012),p(t,depth+.028)],gate*1.94*w.length,.099,'#e1d5bd');
  for(let d=.22;d<depth-.035;d+=.226)
    art.path([p(t-gate*.95,d),p(t+gate*.95,d)],.009,.104,'#ab9d8a');
  w.panel(t-door,t+door,y+.018,y+top,'#223e50','glass',.042);
  for(const s of [t-door,t,t+door])w.ledge(s-.012/w.length,s+.012/w.length,y+.018,y+top,.057,'#c6c9c3');
  for(const s of [t-.022/w.length,t+.022/w.length])
    w.ledge(s-.005/w.length,s+.005/w.length,y+.111,y+.215,.064,'#d8b785');
  const awning=key==='fortuneNine'?.285/w.length:gate*1.16;
  w.ledge(t-awning,t+awning,y+top,y+top+.041,roof,trim);
  w.panel(t-awning*.945,t+awning*.945,y+top+.007,y+top+.016,'#ffdda4','lamp',roof+.004);
  art.glow(...p(t,roof*.76),y+top-.033,1.3,2.5);
  if(roof>.43)for(const s of [t-awning*.89,t+awning*.89]){
    const [x,z]=p(s,roof-.062),ground=art.floor(x,z);
    art.cylinder(x,z,.032,y+top-ground,ground,'#a9b4b5',8);
  }

  for(const side of [0,1]){
    const edge=side?end-off:.02+off,sign=side?-1:1;
    const spot=edge+sign*.113/w.length;
    // Shops have low planter edges and a clear path to the pavement.
    const stop=key==='spencerAttapur'?.69:depth-.12;
    if(stop>.44)compoundWall(art,[p(edge,.13),p(edge,stop)],.152,paint);
    const [x,z]=p(spot,stop*.66),floor=art.floor(x,z)+.086;
    art.box(x,z,.182,.147,.077,floor,'#a78264',angle);
    art.rock(x,z,.095,.101,floor+.118,'#658749',side,'canopy');
    if(stop>.56&&key!=='fortuneNine'){
      gardenTree(art,...p(spot,.215),.49,42+side,key==='spectra'?'palm':'flower');
    }
    if(key!=='spencerAttapur'){
      const limit=t-sign*gate-sign*.056/w.length;
      art.path([p(edge,depth-.065),p(limit,depth-.065)],.056,.111,'#e4d8bf');
      const [u,v]=p(limit,depth-.106);
      art.cylinder(u,v,.023,.195,art.floor(u,v)+.07,'#666c6b',8);
    }
  }
  if(key==='spencerAttapur'){
    for(const a of [.044,.67]){
      parkingSpaces(art,p(a,.81),p(a+.285,.81),3,1,.095);
      poleLight(art,...p(a+.15,.65),.65);
    }
    // Pedestrian path to the loop, south of the existing gatehouse.
    art.path([p(.5,1.56),p(.222,1.94),p(.215,2.80)],.323,.104,'#daccb3');
  }
}

function mall(art:SiteArt,faces:Wall[],y:number,h:number) {
  const f=faces[1];
  // Broad copper screen with a raised central portal and exposed glass above.
  for(const i of [0,1,2,6]){
    const w=faces[i];
    w.ledge(0,1,y+.59,y+h-.61,.049,'#aa7646');
    for(let j=0,n=Math.round(w.length/.147);j<n;j++)
      w.ledge((j+.14)/n,(j+.39)/n,y+.60,y+h-.63,.079,j%3?'#bf945d':'#91613d');
    w.ledge(0,1,y+h-.64,y+h-.587,.102,'#6e452c');
    w.panel(.003,.997,y+h-.582,y+h-.076,'#385d74','glass',.052);
    for(let j=0,n=Math.round(w.length/.35);j<n;j++)
      w.ledge(j/n,(j+.07)/n,y+h-.596,y+h-.043,.085,'#504a45');
  }
  f.ledge(.198,.671,y+.61,y+3.108,.11,'#3d4852');
  ribbonInset(f,.212,.659,y+.65,y+3.071,.121,6);
  for(const t of [.168,.672])f.ledge(t,t+.032,y+.04,y+3.216,.165,'#74432c');
  f.ledge(.166,.706,y+3.093,y+3.246,.17,'#5a382b');
  f.ledge(.167,.707,y+.727,y+1.105,.151,'#563325');
  facadeMark(f,'MANTRA MALL',.437,y+.915,1.967,.239,.166,'#ffe2a3');
  f.ledge(.27,.902,y+2.271,y+3.008,.154,'#1e345a');
  facadeMark(f,'CINEPOLIS',.586,y+2.631,2.54,.593,.17,'#fff6e6');
  const side=faces[0];
  side.ledge(.043,.957,y+2.09,y+2.574,.115,'#183461');
  facadeMark(side,'CINEPOLIS',.5,y+2.328,1.475,.352,.128,'#fff7e3');
  for(const [i,depth] of [[0,.361],[2,.701],[3,.254],[4,.36]]){
    const w=faces[i],p=(t:number,d:number)=>plan(w,t,d);
    art.grade([p(.014,0),p(.986,0),p(.986,depth),p(.014,depth)],.072,'#baab96');
    if(i===2)parkingSpaces(art,p(.05,.127),p(.934,.127),8,1,.095);
    else for(const t of [.126,.852])gardenTree(art,...p(t,.16),.51,56+i,'palm');
  }
}

function ribbonInset(face:Wall,a:number,b:number,low:number,high:number,d:number,n:number) {
  for(let j=0;j<n;j++){
    const u=a+(b-a)*j/n,v=a+(b-a)*(j+1)/n;
    face.panel(u,v,low,high,j%2?'#54758a':'#486578','glass',d);
    face.ledge(u,u+.016/face.length,low,high,d+.013,'#a5b5bc');
  }
}

function fortune(art:SiteArt,faces:Wall[],y:number,h:number) {
  // A service loop traces the sawtooth south wall. The narrow return beside
  // the lobby and the separate southeast drive both stay open.
  const entry=faces[4],wing=faces[6];
  ribbonInset(entry,.125,.911,y+.058,y+h-.277,.061,7);
  for(let j=1;j<10;j++)entry.ledge(.124,.913,y+h*j/10,y+h*j/10+.027,.083,'#b3c7c9');
  entry.ledge(.209,.864,y+.686,y+1.052,.096,'#284257');
  facadeMark(entry,'FORTUNE 9',.535,y+.867,1.594,.209,.111,'#ffe6b4');
  wing.ledge(.061,.939,y+h-.993,y+h-.14,.094,'#f9f5e7');
  facadeMark(wing,'ADP',.5,y+h-.573,1.672,.674,.106,'#c6212a');
  for(const i of [2,6,9]){
    const w=faces[i];
    for(const u of [0,.944])w.ledge(u,u+.056,y+.03,y+h,.083,'#d8ddda');
    const p=(s:number,d:number)=>plan(w,s,d);
    const depth=i===2?.304:i===6?.565:.601;
    art.grade([p(.048,0),p(.952,0),p(.952,depth),p(.048,depth)],.077,'#91a06f');
    for(const s of [.153,.482,.83])gardenTree(art,...p(s,depth*.58),.733,91+i,'palm');
  }
  const side=faces[9];
  side.ledge(.217,.783,y+2.146,y+2.91,.096,'#edece3');
  facadeMark(side,'ADP',.5,y+2.531,1.471,.62,.107,'#bc282a');
  const east=faces[7],p=(s:number,d:number)=>plan(east,s,d);
  art.grade([p(.027,.025),p(.955,.025),p(.955,1.042),p(.027,1.042)],.079,'#92918b');
  parkingSpaces(art,p(.06,.11),p(.938,.11),5,1,.092);
}

export function* centralFrontage(art:SiteArt,key:FrontageKey,height:number) {
  const [edge,floors,paint,trim]=sites[key];
  const shape=survey[key] as Ring,f=frame(shape),faces=walls(art,shape),front=faces[edge];
  const y=art.floor(f.x,f.z)+.072,top=y+height;
  const base=Math.min(...shape.map(p=>art.floor(...p)),y)-.14;
  art.prism(shape,base,top-base,paint,'#bfbcb1');
  roofEdge(art,shape,top+.032,paint,.057);
  const count=key==='fortuneNine'?4:key==='mantra'?2:1;
  for(let j=0;j<count;j++){
    const u=(j-(count-1)*.5)*1.025;
    equipment(art,f,u,key==='fortuneNine'?-.522:0,Math.min(.687,f.w*.33),.355,top+.015,.132);
  }
  yield;
  for(const [i,w] of faces.entries()){
    if(key==='mantra'&&[3,4,5].includes(i)){
      w.panel(.014,.986,y+.064,y+1.083,'#435a67','glass');
      const n=Math.round(w.length/.297);
      for(let j=0;j<n;j++)w.ledge((j+.25)/n,(j+.499)/n,y+1.1,top-.123,.047,j%4?'#926547':'#c3915f');
    }else if(key==='spencerAttapur'&&w!==front){
      w.ledge(0,1,y+.725,y+.916,.049,trim);
      for(let j=0;j<10;j++)w.ledge((j+.35)/10,(j+.54)/10,y+.023,y+.697,.031,'#bcad95');
    }else if(key==='fortuneNine'){
      ribbon(w,y+.054,height-.133,floors,'#d1dcdb',true);
    }else if(w!==front){
      ribbon(w,y+.031,height-.098,floors,paint,key==='malakpetDigital'||key==='toyotaBasheer');
    }
    if(i%2===0)yield;
  }
  if(key!=='fortuneNine')ribbonInset(front,.013,.987,y+.017,y+(key==='mantra'?.595:.391),.023,Math.round(front.length/.247));
  const band=(a:number,b:number,lo:number,hi:number,c:string,d=.067)=>front.ledge(a,b,y+lo,y+hi,d,c);
  const sign=(s:string,t:number,v:number,width:number,size:number,ink:string,logo?:string)=>
    facadeMark(front,s,t,y+v,width,size,.099,ink,true,logo);
  if(key==='mantra')mall(art,faces,y,height);
  else if(key==='fortuneNine')fortune(art,faces,y,height);
  else if(key==='pizzaAttapur'){
    ribbon(front,y+.726,height-.762,2,'#d2bca2');
    band(.013,.987,.406,.703,'#f5f3e8');
    band(.011,.989,.685,.732,trim,.08);
    sign('DOMINOS PIZZA',.5,.545,1.185,.246,'#066486');
    for(let i=0;i<13;i++)band(i/13,(i+1)/13,.365,.404,i%2?'#d84742':'#efe8ce',.119);
    for(const t of [.041,.932])band(t,t+.032,.04,.341,trim);
  }else if(key==='greenlandsLab'){
    ribbon(front,y+.393,height-.428,3,'#cbcec8',true);
    for(const t of [.008,.873])band(t,t+.119,.013,height-.027,paint);
    band(.003,.997,1.079,1.512,'#faf6e9',.082);
    sign('DR REDDYS',.5,1.296,1.691,.363,trim,'DR REDDYS FTO 3');
    for(let i=0;i<8;i++)band(.036+i*.117,.082+i*.117,.431,.463,trim,.091);
  }else if(key==='centralPlaza'){
    ribbon(front,y+.718,height-.759,3,paint);
    band(.015,.985,.399,.749,'#124936');
    sign('RATNADEEP',.5,.572,1.556,.314,'#fff8ee');
    for(const t of [.051,.881])band(t,t+.063,.769,height-.031,trim);
    for(const v of [.395,.736])band(.013,.987,v,v+.025,'#2a744a',.085);
  }else if(key==='spectra'){
    ribbon(front,y+.453,height-.522,5,paint,true);
    for(const t of [0,.86])band(t,t+.14,.019,height,trim);
    for(let i=1;i<6;i++)band(.058,.942,i*.451,i*.451+.057,paint,.074);
    band(.169,.831,1.867,2.721,'#fffdf6',.091);
    sign('APOLLO SPECTRA',.5,2.293,1.263,.815,'#016b7d');
    const side=faces[0];
    side.ledge(.024,.396,y+1.776,y+2.731,.077,'#f7f7ec');
    facadeMark(side,'APOLLO SPECTRA',.21,y+2.254,1.451,.9,.09,'#00657b');
    const p=(t:number,d:number)=>plan(side,t,d);
    art.grade([p(.014,0),p(.986,0),p(.986,.67),p(.014,.67)],.075,'#b3afa4');
    parkingSpaces(art,p(.246,.103),p(.864,.103),9,1,.09);
    for(const t of [.12,.923])gardenTree(art,...p(t,.36),.678,161,'palm');
  }else if(key==='toyotaBasheer'){
    ribbonInset(front,.017,.983,y+.449,top-.077,.029,6);
    for(const t of [.024,.922])band(t,t+.054,.01,height-.049,'#d9ded9');
    for(const v of [.44,.817,1.195])band(.012,.988,v,v+.036,'#c0c3bd');
    band(.007,.993,.842,1.486,'#f8f8ef',.079);
    band(.008,.992,.806,.85,trim,.089);
    sign('TOYOTA',.5,1.169,1.464,.551,'#bf202d');
    const side=faces[1],p=(t:number,d:number)=>plan(side,t,d);
    art.grade([p(.04,0),p(.96,0),p(.96,.575),p(.04,.575)],.076,'#b9b3a5');
    compoundWall(art,[p(.04,.102),p(.04,.423),p(.93,.423)],.149,'#c8c5b6');
    for(const s of [.163,.391,.619,.847])gardenTree(art,...p(s,.222),.494,151,'palm');
  }else if(key==='dmartHyderguda'){
    band(.005,.995,.41,height-.04,'#e6ded1');
    for(let j=0;j<15;j++)band((j+.29)/15,(j+.57)/15,.434,height-.035,'#d6c8b4',.082);
    for(const v of [.421,1.359])band(0,1,v,v+.093,trim,.096);
    band(.049,.951,.656,1.256,'#fffcef',.09);
    sign('DMART',.5,.963,1.805,.475,'#116440');
    for(const t of [.044,.886])band(t,t+.066,.026,.413,trim);
  }else if(key==='malakpetDigital'){
    ribbon(front,y+.437,height-.477,2,'#848f93',true);
    band(.008,.992,.482,1.133,'#fffaf1');
    for(const v of [.421,1.124])band(0,1,v,v+.061,trim,.081);
    sign('RELIANCE DIGITAL',.5,.794,2.873,.547,'#bc2733');
    const road=faces[4];
    road.ledge(.006,.994,y+.47,y+.825,.05,'#fff9ef');
    facadeMark(road,'RELIANCE DIGITAL',.5,y+.648,.904,.26,.064,'#bc2733');
    const p=(s:number,d:number)=>plan(road,s,d);
    art.path([p(.53,.041),p(.53,1.046)],.426,.087,'#d3baa1');
    for(const t of [.082,.87])gardenTree(art,...p(t,.558),.482,73,'palm');
  }else{
    band(.008,.992,.399,.991,'#273448');
    for(const v of [.396,.983])band(.002,.998,v,v+.059,trim,.081);
    sign("SPENCER'S",.5,.721,2.356,.473,'#fff6e4');
    for(let j=0;j<10;j++){
      if(j===4||j===5)continue;
      front.panel((j+.121)/10,(j+.879)/10,y+.067,y+.283,j%2?'#f6cc7a':'#efe0be','window-light',.041);
    }
  }
  yield;
  court(art,key,front,y);
}
