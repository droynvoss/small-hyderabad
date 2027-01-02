import { gowraTrinity } from './gowra-trinity';
import { venusPlaza } from './greenlands-shops';
import { greenlandsGrounds } from './greenlands-grounds';
import { musarambaghGrounds } from './mall-grounds';
import { musarambaghFront } from './galleria-fronts';
import { compoundGrounds } from './compound-grounds';
import { schoolSign } from './school-signs';
import { schoolDoor, schoolPorch } from './school-courts';
import { hospitalBadge } from './hospital-signs';
import { commercialBlock } from './metro-commercial';
import { stationContextBuilders } from './station-context-models';
import { doorOn, flutedColumn, gable, yard } from './heritage-district-kit';
import { equipment, poleLight, roofEdge, facadeMark, walls, word, type Wall } from './hitec-facade';
import { frame, oval, rectangularPad, type Ring, type SiteArt } from './site-model-kit';
import type { ContextSpec, MetroNearbyKey } from './metro-nearby-places';
import survey from './metro-nearby-survey.json';
import { esicGrounds, esicRoof } from './esic-grounds';
import { genpactCampus } from './uppal-grounds';

const metroNearbySurveys=survey as unknown as ContextSpec[];

const gardens=['#7d9067','#879574','#71875f'];
const warm='#dbc49c',mullion='#b6b7aa';
type Finish='solid'|'glass'|'lamp';
type Profile={wall:string;trim:string;roof:string;glass:string;spacing:number;floor:number};
const profiles:Partial<Record<ContextSpec['style'],Profile>>={
  mall:{wall:'#b3aea3',trim:'#938a7b',roof:'#b1b6aa',glass:'#58757d',spacing:.69,floor:.42},
  office:{wall:'#839394',trim:'#b3b9ae',roof:'#aeb4ae',glass:'#4b6973',spacing:.51,floor:.36},
  cinema:{wall:'#a3988d',trim:'#8f665f',roof:'#adaca3',glass:'#617079',spacing:.56,floor:.42},
  theatre:{wall:'#b59d80',trim:'#8b8272',roof:'#acaa9c',glass:'#5f746f',spacing:.75,floor:.44},
  hotel:{wall:'#bdab96',trim:'#a6a393',roof:'#afafa3',glass:'#5d7980',spacing:.64,floor:.33},
  station:{wall:'#b1aa98',trim:'#738477',roof:'#a7aea6',glass:'#547175',spacing:.48,floor:.40},
  mehfil:{wall:'#b9a087',trim:'#934c45',roof:'#b4ad9e',glass:'#577071',spacing:.45,floor:.37},
  restaurant:{wall:'#a89e8c',trim:'#7f5c4b',roof:'#aaada1',glass:'#526e69',spacing:.48,floor:.33},
  campus:{wall:'#c5bb9e',trim:'#9e9b84',roof:'#aeab9d',glass:'#5e7878',spacing:.62,floor:.38},
  dps:{wall:'#c8b994',trim:'#7f916f',roof:'#b7b7a1',glass:'#5a7677',spacing:.54,floor:.38},
  heritage:{wall:'#dfcbac',trim:'#d0af83',roof:'#b3a68f',glass:'#746753',spacing:.61,floor:.46},
  civic:{wall:'#c1b8a4',trim:'#949e94',roof:'#b2b2a3',glass:'#5c7579',spacing:.50,floor:.35},
  club:{wall:'#b6ab94',trim:'#7d8a71',roof:'#b0ac9b',glass:'#63776e',spacing:.57,floor:.36},
  hospital:{wall:'#c1bbab',trim:'#a4ada3',roof:'#b4b8b0',glass:'#56727e',spacing:.56,floor:.35},
  esi:{wall:'#f6f1e4',trim:'#a0b8c2',roof:'#e2e5df',glass:'#51869a',spacing:.56,floor:.39},
  gandhi:{wall:'#d1bc9f',trim:'#ae7758',roof:'#aeb1a4',glass:'#637a78',spacing:.71,floor:.38},
};

function frontWall(art:SiteArt,p:Ring,spec:ContextSpec,faces=walls(art,p),shape=frame(p)) {
  if(spec.id==='hari-hara-kala-bhavan'||spec.id==='svc-cinemas-chaitanyapuri')return faces[0];
  if(spec.front){
    const dx=spec.front[0]-shape.x,dz=spec.front[1]-shape.z;
    return faces.reduce((best,face)=>face.nx*dx+face.nz*dz+face.length*.052>
      best.nx*dx+best.nz*dz+best.length*.052?face:best);
  }
  return faces.reduce((best,face)=>face.length>best.length?face:best);
}

// Door to gate, in the same direction as the campus drives. Keep these
// two axes here so other metro sites never need the full school layout.
const schoolApproaches:Record<string,Ring>={
  'dps-mahendra-hills':[[559.66,-456.85],[559.27,-457.04]],
  'dps-nacharam':[[955.78,-386.97],[952.32,-378.38]],
};

function facadeWall(face:Wall,index:number,base:number,height:number,profile:Profile,kind:ContextSpec['style'],
  door?:ReturnType<typeof schoolDoor>){
  const bays=Math.max(1,Math.round(face.length/profile.spacing));
  const levels=Math.max(1,Math.round(height/profile.floor));
  const story=(height-.12)/levels;
  for(let floor=0;floor<levels;floor++){
    const y=base+.064+floor*story;
    face.ledge(.014,.986,y+story*.82,y+story*.92,kind==='dps'?.057:.031,profile.trim);
    if((kind==='cinema'||kind==='theatre')&&floor>0)continue;
    for(let bay=0;bay<bays;bay++){
      const a=(bay+.15)/bays,b=(bay+.83)/bays;
      if(!floor&&door&&face===door.side&&a<door.t+door.width*.5/face.length&&b>door.t-door.width*.5/face.length)continue;
      const lit=(bay*13+floor*7+index*3)%13<3;
      const finish:Finish=lit?'lamp':'glass', color=lit?warm:profile.glass;
      face.panel(a,b,y+story*.18,y+story*.74,color,finish,.016);
      if(story>.17&&kind!=='mall')face.panel((a+b)*.5,(a+b)*.5+.026/bays,y+story*.16,y+story*.76,mullion,'solid',.023);
      if((kind==='gandhi'&&bay%3===0)||(kind==='esi'&&bay%4===0))face.ledge(a-.05/bays,a+.13/bays,y,y+story*.97,.067,profile.trim);
    }
  }
}

function lettering(art:SiteArt,front:Wall,spec:ContextSpec,y:number,height:number,profile:Profile){
  const sign=spec.style==='dps'?'DELHI PUBLIC SCHOOL':spec.style==='gandhi'?'GANDHI HOSPITAL':
    spec.style==='esi'?'ESIC MEDICAL COLLEGE':
    spec.id==='nift-hyderabad'?'NIFT':spec.id==='musarambagh-tv-tower'?'DOORDARSHAN':
    spec.name.split(',')[0].replace(/[^ A-Za-z0-9]/g,'').toUpperCase();
  if(spec.style==='mehfil'){
    // The red entrance fascia carries the whole crest and wordmark below.
    return;
  }
  if(spec.id==='next-galleria-musarambagh'){
    musarambaghFront(front,y);
    return;
  }
  if(spec.id==='dmart-lb-nagar'||sign==='CHENNAI SHOPPING MALL'){
    const grocery=spec.id==='dmart-lb-nagar',middle=y+height*.775;
    const width=Math.min(front.length*.74,grocery?1.84:2.19);
    const rise=Math.min(height*.26,width*(grocery?.32:.36));
    const half=(width+.10)/front.length*.5;
    front.ledge(.5-half,.5+half,middle-rise*.54,middle+rise*.54,.096,grocery?'#f3f2de':'#ecd39a');
    facadeMark(front,sign,.5,middle,width,rise,.114,grocery?'#17723b':'#a52624');
    return;
  }
  if(spec.id==='lifestyle-begumpet'){
    // My Home Tycoon has a low retail fascia and a second sign on the
    // right-hand cornice. The upper office floors do not carry the shop name.
    const right=front.textDirection>0?.85:.15;
    for(const [t,h] of [[.5,height*.36],[right,height*.92]]){
      front.ledge(t-.117,t+.117,y+h-.19,y+h+.19,.098,'#ede9df');
      facadeMark(front,'LIFESTYLE',t,y+h,front.length*.216,.326,.113,'#29272a');
    }
    return;
  }
  const top=Math.min(height-.06,Math.max(.30,height*.76));
  front.ledge(.08,.92,y+top-.14,y+top+.064,.036,profile.trim);
  if(spec.style==='esi'){
    const w=Math.min(front.length*.87,4.4),half=w*.5/front.length;
    front.ledge(.5-half,.5+half,y+top-.21,y+top+.13,.104,'#175479');
    facadeMark(front,sign,.5,y+top-.04,w*.95,.264,.122,'#fffef4');
    hospitalBadge(front,'ESIC',.5,y+top-.57,.86,.531,.127);
    return;
  }
  if(spec.id==='indo-us-hospital-malakpet')hospitalBadge(front,sign,.5,y+top-.10,1.62,.585,.119);
  else if(spec.style==='dps')schoolSign(front,sign,y+top-.039,.045,front.length*.84,.32);
  else word(front,sign,.50,y+top-.039,Math.min(.063,front.length*.77/(sign.length*5.7)),'#eee0bd',false,.044,'lamp');
  for(const t of [.20,.78]){
    const [x,,z]=front.point(t,0,.26);
    art.uplight(x,z,Math.min(4.6,front.length),4.1);
  }
}

function entrance(art:SiteArt,front:Wall,floor:number,height:number,profile:Profile,kind:ContextSpec['style']) {
  const [x,,z]=front.point(.50,0,.20);
  const q=yard(art,x,z,Math.atan2(-front.nx,front.nz));
  if(kind==='mehfil'){
    // Keep the awning inside the very shallow footway at the counter.
    front.ledge(.1,.9,floor+.428,floor+.48,.164,profile.trim);
    front.ledge(.12,.88,floor+.454,floor+.467,.17,'#efddb8');
    front.panel(.39,.61,floor-.02,floor+.425,'#263a42','glass',.055);
    for(const t of [.39,.5,.61])front.ledge(t-.005,t+.005,floor-.02,floor+.425,.064,'#e2c3a2');
    return;
  }
  if(kind==='esi'){
    const top=floor+.49;
    front.panel(.39,.61,floor-.13,top,'#25576e','glass',.084);
    for(const t of [.39,.5,.61])front.ledge(t-.004,t+.004,floor-.13,top,.1,'#f8f2d9');
    q.box(0,.14,2.68,.64,.085,top,'#276986');
    q.box(0,.14,2.72,.66,.044,top+.085,'#fef5dc');
    for(const u of [-1.16,1.16]){
      const base=q.grade(u,.37);
      q.box(u,.37,.09,.09,top-base,base,'#fef8e6');
      art.glow(...q.at(u,.34),top-.03,1.4,2.1);
    }
    for(let i=0;i<5;i++){
      const v=i*.116-.048,base=Math.min(q.grade(-.75,v),q.grade(.75,v))-.04;
      const step=floor+(q.grade(0,.53)+.055-floor)*i/5;
      q.box(0,v,1.81,.117,Math.max(.04,step-base),base,'#f0ddbf');
    }
    return;
  }
  const w=Math.min(front.length*.67,kind==='gandhi'?3.0:1.65);
  const y=floor+.09,h=Math.min(.39,height*.55);
  q.box(0,.17,w,.61,.086,y+h,profile.trim);
  q.box(0,.44,w*.92,.047,.029,y+h+.063,'#efddb8','lamp');
  for(const side of [-1,1]){
    q.box(w*.41*side,.37,.058,.058,h,y,profile.wall);
    q.box(w*.37*side,.36,.12,.16,.038,y-.017,'#ada894');
  }
  q.box(0,.28,w*.81,.66,.054,y-.058,'#b8b1a1');
}

// Street elevation treatments stay in the same batched site geometry as
// the other metro neighbours. Face indices follow the surveyed rings.
const fronts:Record<string,[number,string]>={
  'srikara-secunderabad':[1,'SRIKARA HOSPITALS'],
  'archana-arcade':[1,'ARCHANA ARCADE'],
  'ranjit-residency':[3,'HOTEL RANJIT'],
  'railway-officers-rest-house':[0,'OFFICERS REST HOUSE'],
  'amsri-central-court':[29,'AMSRI CENTRAL COURT'],
};

function streetFront(art:SiteArt,id:string,front:Wall,y:number,h:number,profile:Profile){
  const hospital=id==='srikara-secunderabad',hotel=id==='ranjit-residency';
  const arcade=id==='archana-arcade',rest=id==='railway-officers-rest-house';
  const top=y+h-.045,sign=fronts[id][1];
  const width=front.length,glass='#426775',ivory='#eee4cf';
  const fascia=hospital?y+.67:top-.14;
  const edge=hotel?'#934637':arcade?'#305664':hospital?'#a77646':'#7c5146';
  front.ledge(.015,.985,y+.03,y+.50,.018,hospital?'#b58752':profile.trim);
  const bays=hotel?8:arcade?6:4;
  for(let i=0;i<bays;i++){
    const a=(i+.05)/bays,b=(i+.95)/bays;
    front.panel(a,b,y+.09,y+.44,hotel?'#bdc3bd':glass,'glass',.027);
    front.ledge(a,a+.012,y+.04,y+.51,.056,hotel?'#ac4231':ivory);
    if(arcade)front.panel(a,b,y+.35,y+.44,['#ba6639','#326b83','#547a65'][i%3],'solid',.04);
    if(hotel)for(let j=1;j<5;j++)front.panel(a,b,y+.1+.065*j,y+.108+.065*j,'#868988','solid',.038);
  }
  if(hospital){
    for(const [a,b] of [[.05,.29],[.36,.64],[.71,.95]]){
      front.panel(a,b,y+.79,top-.08,'#63949e','glass',.032);
      for(let i=0;i<=4;i++){
        const t=a+(b-a)*i/4;
        front.ledge(t-.006,t+.006,y+.74,top-.035,.058,'#ebe9de');
      }
      front.ledge(a-.01,b+.01,top-.09,top-.025,.094,ivory);
    }
    for(const t of [.016,.975])front.ledge(t,t+.009,y+.47,top,.064,'#62b7b6');
  }else if(hotel){
    for(let i=0;i<8;i++){
      const t=(i+.5)/8;
      for(let j=0;j<3;j++){
        const v=y+.54+j*.319;
        front.panel(t-.027,t+.027,v,v+.142,'#483e39','glass',.018);
        for(let k=0;k<9;k++){
          const a=Math.PI*k/9,b=Math.PI*(k+1)/9;
          art.beam(front.point(t+.029*Math.cos(a),v+.142+.103*Math.sin(a),.044),
            front.point(t+.029*Math.cos(b),v+.142+.103*Math.sin(b),.044),.039,'#dfc395');
        }
      }
      front.ledge(i/8,i/8+.009,y+.51,top,.068,'#dec58f');
    }
  }else{
    const levels=Math.max(2,Math.round((h-.69)/.36));
    for(let i=0;i<levels;i++){
      const v=y+.53+(fascia-y-.6)*i/levels;
      front.panel(.04,.96,v,v+.21,glass,'glass',.024);
      front.ledge(.02,.98,v-.018,v+.018,.102,ivory);
      for(const dh of [.061,.117])front.panel(.02,.98,v+dh,v+dh+.013,ivory,'solid',.092);
      for(let k=1;k<6;k++)front.ledge(k/6-.009,k/6+.009,v,v+.25,.094,profile.wall);
    }
    if(rest)front.ledge(.39,.61,y+.47,top-.20,.12,'#585d60');
  }
  front.ledge(.05,.95,fascia-.078,fascia+.071,.11,edge);
  if(hospital){
    hospitalBadge(front,sign,.5,top-.31,width*.8,Math.min(.54,width*.209),.149);
    word(front,'EMERGENCY',.5,fascia,.021,ivory,false,.119,'lamp');
  }else word(front,sign,.5,fascia,Math.min(.021,width*.84/(sign.length*4)),ivory,false,.119,'lamp');
  // Recesses on the station frontage leave little room for projecting awnings.
  const reach=arcade?.23:hotel?.28:rest?.46:hospital?.54:.15;
  front.ledge(.357,.643,y+.437,y+.485,reach,edge);
  front.panel(.39,.61,y+.08,y+.43,'#263e4a','glass',.082);
  front.ledge(.49,.51,y+.08,y+.42,.092,ivory);
  for(const t of [.37,.63])art.beam(front.point(t,y-.04,reach-.03),front.point(t,y+.44,reach-.03),.039,ivory);
  for(let n=0;n<3;n++)front.ledge(.36,.64,y+.035*n,y+.035*(n+1),reach*(1-n*.22),'#a6a298');
  for(const t of [.15,.85]){
    const [x,,z]=front.point(t,0,.148);
    art.uplight(x,z,1.8,2.8);
  }
}

function stationRoof(art:SiteArt,id:string,front:Wall,top:number){
  // Keep rooftop services on the actual wings, clear of the central court.
  if(id==='amsri-central-court'){
    for(const [x,z,a] of [[454,-342,-.67],[455.94,-340.23,-.67],[457.86,-338.82,-.67],
        [459.55,-341.04,.9],[460.95,-342.25,.9]]){
      art.box(x,z,.58,.47,.23,top,'#d8b6a1',a);
      art.box(x,z,.64,.51,.04,top+.23,'#e0d5bc',a);
      art.cylinder(x,z,.123,.18,top+.27,'#697373',10);
    }
    return;
  }
  if(id==='archana-arcade'){
    for(const t of [.24,.73]){
      const [x,,z]=front.point(t,top,-.62);
      art.box(x,z,.96,.72,.20,top,'#b9ad94',.282);
      art.box(x,z,1.04,.77,.04,top+.20,'#818f99',.282);
    }
    for(let i=0;i<7;i++){
      const [x,,z]=front.point(.075,top,-1.3-i*.4);
      art.box(x,z,.26,.29,.105,top,'#c9c6b9',.282);
      art.cylinder(x,z,.082,.018,top+.106,'#505a61',10);
    }
  }
  if(id==='railway-officers-rest-house'){
    art.box(431.22,-392.37,.46,.53,.21,top,'#b3ad97',-.234);
    for(const x of [430.42,430.74])art.cylinder(x,-392.72,.115,.204,top,'#637278',12);
  }
  if(id==='srikara-secunderabad'){
    const [x,,z]=front.point(.5,0,-.54);
    art.box(x,z,1.53,.57,.12,top,'#d0d4ca',-.46);
    for(let i=0;i<4;i++){
      const [u,,v]=front.point(.37+i*.086,0,-.54);
      art.cylinder(u,v,.122,.026,top+.12,'#596368',12);
    }
  }
}

function stationGardens(art:SiteArt,id:string){
  if(id==='archana-arcade'){
    for(const [x,z] of [[435.36,-338.38],[438.28,-339.08],[439.92,-332.55],[436.42,-331.98]]){
      art.tree(x,z,.62,'#618454');
    }
    art.path([[436.84,-338.05],[436.64,-338.83],[436.14,-339.31]],.28,.114,'#bbaf9a');
  }
  if(id==='srikara-secunderabad'){
    for(const x of [330.29,330.58,330.87,331.16,332.73,333.02,333.31,333.60]){
      const z=-43.71+(x-330.29)*.496;
      art.rock(x,z,.108,.103,art.floor(x,z)+.088,'#5c8140');
    }
  }
  if(id==='railway-officers-rest-house'){
    art.path([[431.35,-393.3],[431.85,-394.22],[432.95,-394.79],[433.17,-395.85]],.34,.101,'#b1a491');
    for(const p of [[[430.33,-393.55],[431.45,-394.78],[432.46,-395.23]],[[433.76,-395.26],[435.3,-395.03],[435.29,-393.54]]]){
      for(let i=1;i<p.length;i++){
        const [x,z]=p[i-1],[u,v]=p[i];
        art.beam([x,art.floor(x,z)+.103,z],[u,art.floor(u,v)+.103,v],.21,'#c3b495',.065);
      }
    }
    for(const [x,z] of [[430.74,-393.54],[431.06,-393.99],[431.62,-394.48],[433.54,-394.65],[434.4,-394.38],[434.97,-393.93]]){
      art.tree(x,z,.65+Math.abs(x%1)*.39,'#537550');
    }
  }
  if(id==='amsri-central-court'){
    for(const [x,z] of [[451.62,-340.21],[453.8,-338.61],[455.43,-337.42],[457.64,-336.34],[459.29,-337.11],[461.14,-339.44]]){
      art.tree(x,z,.81,'#547c54');
    }
  }
}

function renderBlock(art:SiteArt,spec:ContextSpec,index:number) {
  const {p,h}=spec.parts[index],f=frame(p);
  // At ESIC the grade changes by more than a storey along the long
  // wings. Carry the foundation down without burying the front doors.
  const ground=spec.style==='esi'?p.map(([x,z])=>art.floor(x,z)):undefined;
  const y=ground?Math.max(...ground)+.045:art.floor(f.x,f.z);
  const custom=index===0?fronts[spec.id]:undefined;
  const faces=walls(art,p),drive=index===0&&schoolApproaches[spec.id];
  const door=drive?schoolDoor(faces,drive):undefined;
  const front=door?.side??(custom?faces[custom[0]]:frontWall(art,p,spec,faces,f));
  const base=y-.042,height=Math.max(.36,h);
  const hall=spec.id==='hari-hara-kala-bhavan'&&index===0;
  const bawarchi=spec.id==='bawarchi-rtc-cross-roads';
  const profile={...profiles[spec.style]??profiles.civic!};
  if(spec.palette&&(!bawarchi||index===0)){[profile.wall,profile.trim]=spec.palette;}
  const footing=ground?Math.min(...ground)-.12:base;
  art.prism(p,footing,height+(base-footing),profile.wall,profile.roof);
  roofEdge(art,p,base+height,profile.trim,.063);
  for(const [side,face] of faces.entries()){
    if((custom||hall||spec.id==='next-galleria-musarambagh'||bawarchi&&index===0)&&face===front)continue;
    if(spec.id==='amsri-central-court'&&face.length>1){
      for(let floor=0;floor<8;floor++){
        const low=base+.09+floor*.353;
        const bays=Math.max(2,Math.round(face.length/.46));
        for(let i=0;i<bays;i++){
          const a=(i+.14)/bays,b=(i+.86)/bays;
          face.panel(a,b,low,low+.243,'#544947','glass',.015);
          face.panel(a,a+.19/bays,low,low+.243,'#cebfb2','solid',.021);
          face.ledge(a,b,low-.016,low+.055,.065,profile.trim);
          face.panel(a,b,low+.088,low+.106,'#f3dfca','solid',.062);
        }
      }
    }else facadeWall(face,side,base,height,profile,spec.style,door);
  }
  if(spec.id==='railway-recruitment-board'){
    // The short projecting bay is already against the approach road.
    // Recess the entry in the adjacent wing instead of extending a porch.
    const wing=faces[0];
    wing.panel(.018,.982,y+.215,y+.39,'#f8f0d8','solid',.032);
    facadeMark(wing,'RAILWAY RECRUITMENT BOARD',.5,y+.306,wing.length*.88,.121,.048,'#233d60',false,null);
    wing.ledge(.31,.69,y+.013,y+.209,.036,'#44493d');
    for(let i=0;i<16;i++)wing.ledge(.32+i*.023,.325+i*.023,y+.019,y+.209,.049,'#afa68d');
  }else if(spec.id==='musheerabad-police-station'){
    // The nameboard spans a freestanding gate below the elevated metro.
    const [x,,z]=front.point(.5,0,.51);
    const gate=yard(art,x,z,Math.atan2(-front.nx,front.nz));
    const lintel=walls(art,gate.rectangle(0,0,1.01,.048))[2];
    front.panel(.32,.68,y+.01,y+.349,'#243644','glass',.038);
    front.ledge(.294,.706,y+.35,y+.38,.115,'#fff2df');
    for(const u of [-.411,.411]){
      gate.box(u,0,.081,.085,.433,y-.017,'#8b8885');
      gate.box(u,0,.093,.094,.044,y+.405,'#eee7d9');
    }
    lintel.ledge(0,1,y+.444,y+.598,.019,'#242637');
    lintel.ledge(0,1,y+.44,y+.459,.021,'#b72e32');
    facadeMark(lintel,'ముషీరాబాద్ పోలీస్ స్టేషన్',.5,y+.564,.58,.05,.027,'#ffffff',false,null);
    facadeMark(lintel,'MUSHEERABAD POLICE STATION',.5,y+.497,.931,.059,.027,'#ffffff',false,null);
  }else if(spec.id==='sr-nagar-police-station'){
    front.ledge(.006,.994,y,y+height,.06,'#657d94');
    for(let i=0;i<8;i++)for(let j=0;j<5;j++){
      const a=.314+i*.084,h=y+.052+j*.246;
      front.panel(a,a+.081,h,h+.24,j%2?'#436584':'#486b88','glass',.067);
    }
    front.ledge(.507,.801,y+.017,y+.405,.077,'#1b323f');
    front.ledge(.457,.856,y+.401,y+.455,.228,'#dbcdbb');
    for(const t of [.457,.824])front.ledge(t,t+.032,y+.017,y+.417,.221,'#ded9cb');
    for(const [name,h] of [['SR NAGAR',.926],['POLICE STATION',.833]] as const)
      facadeMark(front,name,.157,y+h,.628,.081,.079,'#fff9ed',false,null);
    for(let i=0;i<11;i++)front.ledge(.346+i*.06,.36+i*.06,y+1.244,y+1.284,.203,'#363f48');
  }else if(hall){
    // The auditorium opens onto the long northern edge facing the main road.
    const cream='#edd7a1',bronze='#8a5338';
    front.panel(0,1,base,base+height,cream);
    front.panel(.19,.81,y+.03,y+.52,'#304654','glass',.022);
    front.panel(.14,.86,y+.61,y+1.13,'#465c60','glass',.026);
    for(let i=0;i<=18;i++){
      const t=.14+.04*i;
      front.ledge(t-.002,t+.002,y+.6,y+1.15,.064,cream);
      if(i>=2&&i<=16&&i%2===0)front.ledge(t-.006,t+.006,y,y+.53,.136,cream);
    }
    for(const t of [.02,.88]){
      front.ledge(t,t+.10,y+.05,y+1.39,.092,bronze);
      for(let j=1;j<6;j++)front.ledge(t+.017*j,t+.017*j+.005,y+.08,y+1.36,.116,'#ca9062');
    }
    front.ledge(.13,.87,y+.914,y+.942,.061,cream);
    front.ledge(.115,.885,y+1.14,y+1.44,.114,bronze);
    word(front,'HARI HARA KALA BHAVAN',.50,y+1.291,.041,'#fff1cd',false,.127);
    front.ledge(.145,.855,y+.516,y+.594,.378,cream);
    front.ledge(.194,.806,y-.037,y+.034,.31,'#bca88e');
  }else if(custom){
    streetFront(art,spec.id,front,y,height,profile);
    stationRoof(art,spec.id,front,base+height);
    stationGardens(art,spec.id);
  }else if(index===0){
    if(!bawarchi)lettering(art,front,spec,y,height,profile);
    if(door){
      // The gate at Mahendra Hills is less than half a map unit from
      // the wall. Seat the landing on the drive and leave both jambs free.
      const [x,,z]=front.point(door.t,0,door.depth);
      const sill=Math.max(y+.04,art.floor(x,z)+.075);
      schoolPorch(art,door,{porch:'verandah',paint:[profile.wall,profile.trim,'#36574d']},sill,base+height,'');
    }else if(!drive)entrance(art,front,y,height,profile,spec.style);
  }
  if(bawarchi&&index===0){
    front.panel(.05,.95,y+.52,y+.735,profile.glass,'glass',.024);
    front.panel(.05,.95,y+1.06,y+1.19,profile.glass,'glass',.024);
    for(let i=1;i<8;i++)front.ledge(i/8-.005,i/8+.005,y+.52,y+1.19,.033,profile.trim);
    front.ledge(.02,.98,y+.744,y+1.024,.116,'#712923');
    front.panel(.035,.965,y+.989,y+1.005,'#eac989','lamp',.12);
    word(front,'BAWARCHI',.50,y+.865,.042,'#ffdf91',false,.123,'lamp');
    for(let i=0;i<8;i++){
      const a=i/8;
      front.panel(a+.009,a+.116,y+.073,y+.428,'#233439','glass',.053);
      front.panel(a+.015,a+.11,y+.304,y+.39,'#f3cb80','window-light',.057);
      front.ledge(a,a+.012,y+.05,y+.47,.08,'#d3b392');
    }
  }
  if(spec.style==='mehfil'&&index===0){
    front.panel(.084,.914,y+.15,y+.53,'#533d36','glass',.021);
    const height=Math.min(.36,front.length*.209);
    front.ledge(.045,.955,y+.535,y+.585+height,.112,'#8b3034');
    facadeMark(front,'MEHFIL',.5,y+.56+height/2,front.length*.84,height,.125,'#fffbf4');
    for(const t of [.16,.31,.70,.85])front.panel(t-.048,t+.067,y+.18,y+.36,'#d0ad7c','lamp',.034);
  }
  if(spec.style==='gandhi'&&index>0){
    const wordMark=index===1?'OP BLOCK':'GANDHI MEDICAL COLLEGE';
    word(front,wordMark,.50,y+.66,Math.min(.051,front.length/(wordMark.length*6.3)),'#e4dbc8',false,.032,'lamp');
  }
  if(spec.style==='mall'&&index===0&&spec.id!=='next-galleria-musarambagh'){
    const [x,,z]=front.point(.73,y,.041);
    const q=yard(art,x,z,Math.atan2(-front.nx,front.nz));
    q.box(0,0,Math.min(.68,front.length*.22),.12,.33,y+.34,'#a17d6c');
    q.box(0,.07,Math.min(.59,front.length*.19),.028,.21,y+.397,'#d0b18a','lamp');
  }
  if(spec.style==='esi'){esicRoof(art,index,base+height);return;}
  if(spec.id==='svc-cinemas-chaitanyapuri'){
    // The centre of the bounding rectangle is beside a cutout in this roof.
    const [x,,z]=front.point(.5,0,-1.18);
    equipment(art,frame(rectangularPad(x,z,1,.5,f.angle)),0,0,.86,.43,y+height-.02,.136);
    return;
  }
  if(f.w>1.46&&f.d>.83&&spec.style!=='heritage'&&spec.id!=='amsri-central-court'&&spec.id!=='railway-officers-rest-house'){
    equipment(art,f,f.w*.12,-f.d*.15,Math.min(1.31,f.w*.33),Math.min(.61,f.d*.37),y+height-.020,.136);
  }
}

function archResearch(art:SiteArt,spec:ContextSpec,index:number){
  const {p,h}=spec.parts[index],f=frame(p),y=art.floor(f.x,f.z)-.025;
  art.prism(p,y,h,'#d4d4c4','#b4b9aa');
  roofEdge(art,p,y+h,'#e0e0cf',.073);
  for(const face of walls(art,p)){
    if(face.length<.75)continue;
    const n=Math.max(2,Math.round(face.length/.62));
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,[x,,z]=face.point((i+.13)/n,y,.085),w=Math.min(.36,face.length/n*.69);
      flutedColumn(art,x,z,y+.051,h*.77,.038,'#dedecf');
      for(const floor of [.12,.53])doorOn(art,face,t,y+h*floor,w,h*.28,'#e1dfcd','#597377','round',i%3===0);
    }
    face.ledge(.018,.982,y+h*.47,y+h*.49,.090,'#deded1');
  }
  if(index===0){
    const front=frontWall(art,p,spec);
    const [x,,z]=front.point(.50,y,.50);
    const q=yard(art,x,z,Math.atan2(-front.nx,front.nz));
    q.box(0,.21,.92,.065,.34,y+.29,'#7b896b');
    word(walls(art,q.rectangle(0,.21,.92,.066))[2],'CSIR NGRI',.50,y+.51,.020,'#eee4c8',false,.020,'lamp');
    for(const side of [-1,1]){
      art.tree(...q.at(side*.86,.53),.69,'#839073');
      art.uplight(...q.at(side*.52,.37),3.0,5);
    }
  }
}

function* religious(art:SiteArt,spec:ContextSpec) {
  yield* compoundGrounds(art,spec.id);
  const {p,h}=spec.parts[0],f=frame(p),y=art.floor(f.x,f.z)-.032,q=yard(art,f.x,f.z,-f.angle);
  const church=spec.style==='church',mosque=spec.style==='mosque';
  const body=church?'#b4a287':mosque?'#d2c7ac':'#c3a378';
  art.prism(p,y,h,body,church?'#826d61':'#b9ab92');
  roofEdge(art,p,y+h,'#d8c4a0',.048);
  if(church)gable(art,q,0,0,f.w*.89,f.d*.88,y+h,.27,'#836d69','#77645e');
  if(mosque)art.dome(f.x,f.z,Math.min(f.w,f.d)*.24,.38,y+h,'#b7c0a6');
  if(!mosque&&!church){
    for(let i=0;i<6;i++){
      const w=Math.min(f.w*.79,1.65)*(1-i*.123),d=Math.min(f.d*.72,1.07)*(1-i*.115);
      q.box(0,0,w,d,.115,y+h+i*.121,i%2?'#b59371':'#d0b795');
      q.box(0,0,w+.037,d+.029,.028,y+h+i*.121+.090,'#977b66');
      for(let j=0;j<3;j++)art.ellipsoid(...q.at((j-1)*w*.30,d*.51),y+h+i*.121+.051,.041,.057,.025,'#b8a58b');
    }
  }
  for(const face of walls(art,p).filter(face=>face.length>.53)){
    doorOn(art,face,.50,y+.072,Math.min(face.length*.47,.52),Math.min(h*.71,.42),'#d8c5a4','#685b50',mosque?'pointed':'round',true);
  }
  if(church||spec.id==='ramalingeswara-swamy-kukatpally'){
    // Narrow side gardens leave room for clipped shrubs, not full crowns.
    const points=church?[[12.65,11.04],[12.94,11.12],[13.23,11.2],[13.52,11.28],
      [13.81,11.36],[14.1,11.44],[14.39,11.52],[14.68,11.6],[14.97,11.68]]:
      [[-555.86,-892.586],[-555.57,-892.59],[-555.28,-892.59],[-554.99,-892.6]];
    for(const [x,z] of points)art.ellipsoid(x,z,art.floor(x,z)+.124,.108,.119,.105,'#3d7846');
  }
  if(!mosque){
    for(const face of walls(art,p)){
      const count=2*Math.max(1,Math.floor(face.length/1.14));
      face.ledge(0,1,y+.072,y+.13,.044,'#ac8763');
      face.ledge(0,1,y+h-.11,y+h-.066,.066,church?'#fbefd7':'#b06746');
      face.ledge(0,1,y+h-.055,y+h,.089,'#f5d99b');
      for(let i=0;i<count;i++){
        const t=(i+.5)/count;
        if(Math.abs(t-.5)*face.length<.38)continue;
        const [a,,b]=face.point(t,y,.054);
        art.cylinder(a,b,.049,h-.2,y+.121,church?'#eee1c3':'#efca88',8);
        const d=.079/face.length;
        face.ledge(t-d,t+d,y+h-.194,y+h-.109,.116,'#f3dbac');
        face.ledge(t-d,t+d,y+.125,y+.209,.109,'#d5ae7b');
        if(face.length>2.2)face.panel(t-d*.73,t+d*.73,y+.241,y+h-.22,'#825842','solid',.009);
      }
    }
  }
  if(spec.id==='peddamma-temple'){
    // Stepped corner shrines and the painted bands of the mandapam.
    for(const side of [-1,1])for(const v of [-.89,.89]){
      const u=side*2.35;
      for(let i=0;i<3;i++){
        const a=.61-i*.125;
        q.box(u,v,a,a,.109,y+h+i*.11,i===1?'#bb734c':'#efc081');
      }
      art.dome(...q.at(u,v),.176,.158,y+h+.316,'#df9a4d',false);
      art.ellipsoid(...q.at(u,v),y+h+.506,.036,.077,.036,'#f1c460');
    }
    for(const side of [-1,1]){
      q.box(0,side*1.272,5.52,.092,.103,y+h,'#cc8e56');
      for(let i=-8;i<=8;i++)q.box(i*.315,side*1.272,.11,.108,.081,y+h+.098,'#ebca87');
    }
    // Freestanding east entrance. Leave the central arch open for the approach.
    const x=-634.70,z=-285.15,base=art.floor(x,z)+.064;
    for(const side of [-1,1]){
      const v=z+side*.415;
      art.box(x,v,.67,.25,.64,base,'#cf9657');
      for(const t of [-.21,0,.21])art.cylinder(x+t,v+.12*side,.044,.55,base+.05,'#f7d688',8);
    }
    for(let i=0;i<7;i++){
      const w=.91-i*.081,d=1.19-i*.096,h=base+.63+i*.145;
      art.box(x,z,w,d,.13,h,i%2?'#e7bb73':'#f4ca8a');
      art.box(x,z,w+.087,d+.084,.04,h+.104,'#b86b49');
      for(const side of [-1,1])for(const t of [-.36,-.18,0,.18,.36])
        art.ellipsoid(x+w*.505*side,z+t*d,h+.064,.04,.056,.037,t===0?'#45867e':'#ffdc93');
    }
    for(let i=-2;i<=2;i++)art.ellipsoid(x,z+i*.122,base+1.708,.05,.086,.048,'#c48a32');
    art.glow(x,z,base+.54,1.7,2.4);
  }
  const front=frontWall(art,p,spec);
  for(const t of [.25,.75]){
    const [x,,z]=front.point(t,y,.30);
    art.uplight(x,z,2.1,4.4);
  }
}

function grounds(art:SiteArt,spec:ContextSpec) {
  const p=spec.grounds!,f=frame(spec.pitch??p),q=yard(art,f.x,f.z,-f.angle),y=q.grade(0,0);
  if(spec.style==='dps'||spec.style==='hockey'){
    art.grade(p,.06,'#929d75');
    const w=f.w*(spec.pitch?1:.78),d=f.d*(spec.pitch?1:.69);
    art.grade(spec.pitch??q.rectangle(0,0,w,d),.072,spec.style==='hockey'?'#6f9b9e':'#81956a');
    for(const side of [-1,1]){
      art.path([q.at(-w*.5,side*d*.5),q.at(w*.5,side*d*.5)],.032,.087,'#d9d6c0');
      art.path([q.at(side*w*.5,-d*.5),q.at(side*w*.5,d*.5)],.030,.087,'#d9d6c0');
      art.path([q.at(side*w*.30,-d*.49),q.at(side*w*.30,d*.49)],.027,.087,'#d9d6c0');
      poleLight(art,...q.at(side*w*.56,d*.48),.84);
    }
    art.path([q.at(0,-d*.5),q.at(0,d*.5)],.032,.087,'#d9d6c0');
    return;
  }
  art.grade(p,.078,'#88956d');
  const path=oval(f.x,f.z,f.w*.35,f.d*.32,20,f.angle);
  path.push(path[0]);
  art.path(path,.29,.096,'#c0b398');
  for(const [index,[x,z]] of path.entries()){
    if(index%2===0)art.tree(x,z,.62+(index%5)*.10,gardens[index%gardens.length]);
    if(index%6===2)poleLight(art,x,z,.58);
  }
  q.box(.1,0,.62,.33,.044,y+.062,'#b1a789');
}

function tower(art:SiteArt,spec:ContextSpec){
  const f=frame(spec.parts[0].p),q=yard(art,f.x,f.z,-f.angle),base=art.floor(f.x,f.z);
  const levels=Array.from({length:13},(_,i)=>({y:base+i*.92,r:1.05*(1-i*.056)}));
  const shade='#93746c',steel='#a6a7a0';
  for(let i=0;i<levels.length-1;i++){
    const a=levels[i],b=levels[i+1],color=i%3===1?steel:shade;
    const ends=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(let n=0;n<4;n++){
      const [x,z]=ends[n],[u,v]=ends[(n+1)%4];
      const start=q.point(x*a.r,z*a.r,a.y);
      art.beam(start,q.point(x*b.r,z*b.r,b.y),.056,color);
      art.beam(start,q.point(u*b.r,v*b.r,b.y),.034,color);
      art.beam(start,q.point(u*a.r,v*a.r,a.y),.039,color);
    }
  }
  const tip=levels.at(-1)!.y;
  q.box(0,0,.93,.93,.086,tip,steel);
  art.cylinder(f.x,f.z,.043,2.36,tip,steel,9,.024);
  art.box(f.x,f.z,.08,.08,.069,tip+2.35,'#b36f58',0,'accent-lamp');
  art.uplight(f.x+1.09,f.z+.22,3.7,4.2);
}

function arena(art:SiteArt,spec:ContextSpec){
  const p=spec.parts[0]?.p??spec.grounds!,f=frame(p),q=yard(art,f.x,f.z,-f.angle),base=art.floor(f.x,f.z);
  const w=f.w*.92,d=f.d*.88;
  art.prism(p,base-.02,1.50,'#b6afa0','#b0b8b1');
  gable(art,q,0,0,w,d,base+1.48,.48,'#a9b6af','#9ba8a0');
  const front=frontWall(art,p,spec);
  for(let i=0;i<9;i++){
    const t=(i+.5)/9;
    front.panel(t-.031,t+.035,base+.38,base+.82,'#879a98',i%3===0?'lamp':'glass',.031);
  }
  word(front,'KOTLA INDOOR STADIUM',.50,base+1.03,.043,'#ddd2b9',false,.036,'lamp');
  entrance(art,front,base,1.50,profiles.civic!,'arena');
  art.uplight(...q.at(w*.3,d*.51),3.2,4.7);
}

function* cityOne(art:SiteArt,spec:ContextSpec) {
  const {p,h}=spec.parts[0],f=frame(p),q=yard(art,f.x,f.z,.41);
  const y=q.grade(0,0)+.085;
  art.grade(q.rectangle(.52,.045,7.24,3.23),.063,'#b6b2a9');
  q.box(0,0,5.43,2.31,.55,y-.065,'#304653','glass');
  for(const side of [-1,1]){
    for(let j=0;j<7;j++){
      const u=j*.94-2.82;
      q.box(u,side*1.29,.14,.14,.54,y-.04,'#d4cfc0');
      q.box(u,side*1.29,.16,.16,.13,y-.04,'#474747');
    }
    q.box(side*2.82,0,.14,.14,.54,y-.04,'#d4cfc0');
  }
  const door=walls(art,q.rectangle(0,0,5.43,2.31))[1];
  for(let j=0;j<6;j++)door.panel(j/6+.012,(j+1)/6-.012,y+.03,y+.397,'#91afbf','window-light');
  q.box(2.827,0,.62,1.28,.043,y+.426,'#e5e1d3');
  // The recessed terrace separates the two blue curtain walls.
  q.box(0,0,5.51,2.39,.36,y+2.37,'#263944');
  for(let j=0;j<=10;j++)for(const v of [-1.32,1.32])q.box((j-5)*.58,v,.060,.061,.36,y+2.37,'#becacb');
  for(const [start,levels] of [[.48,5],[2.73,3]]){
    const top=start+levels*.38;
    q.box(0,0,6,2.85,top-start,y+start,'#385768');
    for(const [i,face] of walls(art,q.rectangle(0,0,6,2.85)).entries()){
      const bays=i%2?16:34;
      for(let j=0;j<bays;j++){
        const a=j/bays,b=(j+1)/bays;
        face.panel(a+.0008,b-.0008,y+start,y+top,['#7299ad','#769cae','#7195a9','#739aac'][(j*7+i)%4],'glass');
        const level=(j*7+i*3)%levels,z=y+start+level*.38;
        if((j+i)%5===2)face.panel(a+.001,b-.001,z+.067,z+.32,'#92b3c2','window-light',.015);
        if((j*5+i)%13===3)face.panel(a+.002,b-.002,z+.186,z+.318,'#385161','glass',.018);
      }
      for(let j=0;j<levels;j++)face.panel(0,1,y+start+j*.38,y+start+j*.38+.016,'#aec2ca','metal',.019);
      face.ledge(0,1,y+top-.036,y+top,.031,'#d2dad9');
      yield;
    }
  }
  q.box(0,0,6,2.85,.07,y+h-.07,'#bebdb6');
  q.box(-.39,-.04,1.61,.98,.317,y+h,'#dad5c7');
  for(const v of [-.893,.893])for(let j=0;j<12;j++)q.box((j-5.5)*.46,v,.441,.62,.053,y+h,'#344d5e','glass');
  for(const u of [-2.01,1.59,2.31])q.box(u,0,.61,1.013,.095,y+h,'#536875','glass');
  q.box(3.81,0,.265,1.68,.184,y-.04,'#384148');
  word(walls(art,q.rectangle(3.81,0,.265,1.68))[1],'SITA CITY ONE',.5,y+.063,.026,'#f4f4ee',false,.02,'lamp');
  q.box(3.4,-1.184,.37,.394,.296,y,'#46626b','glass');
  q.box(3.4,-1.184,.439,.462,.046,y+.296,'#f1ecdb');
  for(const u of [-2.57,-1.77,1.59,2.48])art.tree(...q.at(u,1.752),.79,'#5c764a',true);
  art.glow(...q.at(3.01,0),y+.33,1.48,3);
}

// The MG Road shop occupies its own shallow street block ahead of the
// recessed Jade Arcade wing. Set the glazing back to leave a clear pavement.
function* jadeSweetShop(art:SiteArt,spec:ContextSpec){
  const {p,h}=spec.parts[0],faces=walls(art,p),front=faces[0];
  const y=art.floor(243.34,-408.87)+.072;
  const base=Math.min(...p.map(([x,z])=>art.floor(x,z)),y)-.117;
  const cream='#fff4da',wine='#841e31',bronze='#c19b60';
  art.prism(p,base,y-base+h,'#dac8b1','#c7c1ad');
  roofEdge(art,p,y+h+.02,'#b7a993',.04);
  for(const [i,face] of faces.entries()){
    const count=i%2?3:9;
    for(let row=0;row<3;row++){
      const low=y+.637+.303*row;
      for(let j=0;j<count;j++){
        face.panel((j+.062)/count,(j+.938)/count,low,low+.226,
          (row+j)%3?'#40616c':'#536f78','glass',.017);
      }
      face.ledge(.006,.994,low+.232,low+.272,.037,'#eddec4');
    }
  }
  yield;
  const at=(t:number,v:number):Ring[number]=>{
    const [x,,z]=front.point(t,y,v);return [x,z];
  };
  art.grade([at(.01,.014),at(.99,.014),at(.99,.441),at(.01,.441)],.043,'#cbbfab');
  front.panel(.015,.985,y+.02,y+.324,'#253f48','glass',.019);
  front.ledge(.015,.985,y+.316,y+.618,.066,wine);
  front.ledge(.379,.621,y+.32,y+.614,.073,cream);
  facadeMark(front,'DADU’S',.5,y+.467,.706,.292,.084,wine);
  for(const r of [.331,.596])for(const [a,b] of [[.021,.375],[.625,.979]]){
    front.panel(a,b,y+r,y+r+.008,bronze,'metal',.07);
  }
  for(const side of [-1,1]){
    const door=.5+side*.028;
    front.panel(door-.026,door+.026,y+.012,y+.297,'#45605d','glass',.033);
    front.ledge(door-.002,door+.002,y+.086,y+.191,.056,bronze);
    for(const t of [.062,.232,.465]){
      const u=.5+side*t;
      front.ledge(u-.006,u+.006,y+.014,y+.315,.057,'#9b7041');
    }
    for(let j=0;j<2;j++){
      const mid=.5+side*(.15+j*.196);
      front.panel(mid-.069,mid+.069,y+.033,y+.129,'#996749','solid',.027);
      front.panel(mid-.069,mid+.069,y+.241,y+.259,'#fce3a2','window-light',.033);
      for(let k=-2;k<=2;k++){
        const u=mid+k*.027;
        front.panel(u-.012,u+.012,y+.133,y+.17+(k%2?.008:0),k%2?'#e2b363':'#f5dca9','solid',.035);
      }
    }
    const [x,z]=at(.5+side*.444,.202);
    art.cylinder(x,z,.077,.082,art.floor(x,z)+.045,'#a46e50',8,.091);
    art.cylinder(x,z,.11,.127,art.floor(x,z)+.127,'#467343',7,.057);
  }
  for(let j=0;j<3;j++){
    const [x,z]=at(.5,.078+j*.042);
    art.box(x,z,.552,.045,.059-j*.017,art.floor(x,z)+.042,'#867e70',3.113);
  }
  for(let i=0;i<4;i++)art.parkVehicle('scooter',...at(.134+i*.046,.26),3.06,.205,.048);
  art.passengerWalk(front.point(.61,y-.027,.275),front.point(.862,y-.027,.275),1,'stand');
  art.glow(...at(.5,.125),y+.3,1.46,3.1);
  art.box(242.46,-408.04,.572,.318,.171,y+h,'#d4c6ac',3.113);
  art.cylinder(244.39,-408.032,.121,.192,y+h,'#45525c',10);
}

function* render(art:SiteArt,spec:ContextSpec) {
  if(spec.id==='gowra-trinity'){yield* gowraTrinity(art,spec.parts[0].p);return;}
  if(spec.id==='venus-plaza-begumpet'){
    const {p,h}=spec.parts[0];
    venusPlaza(art,p.map(([x,z])=>[77.31+(x-77.31)*.914,-440.02+(z+440.02)*.89]),h);
    yield;
    greenlandsGrounds(art,'venus');
    return;
  }
  if(spec.id==='dadus-jade-arcade'){yield* jadeSweetShop(art,spec);return;}
  if(spec.style==='esi')yield* esicGrounds(art);
  if(spec.id==='genpact-uppal'){yield* genpactCampus(art,spec.parts);return;}
  if(spec.id==='next-galleria-musarambagh')yield* musarambaghGrounds(art,spec.parts[0].p);
  if(spec.id==='sita-city-one'){yield* cityOne(art,spec);return;}
  if(spec.style==='tower'){tower(art,spec);return;}
  if(spec.style==='arena'){arena(art,spec);return;}
  if(spec.grounds){grounds(art,spec);yield;}
  if(spec.style==='temple'||spec.style==='mosque'||spec.style==='church'){yield* religious(art,spec);return;}
  for(let i=0;i<spec.parts.length;i++){
    const part=spec.parts[i];
    if(part.street)commercialBlock(art,part.p,part.h,part.street);
    else if(spec.style==='ngri')archResearch(art,spec,i);
    else renderBlock(art,spec,i);
    yield;
  }
}

export const metroNearbyBuilders={...stationContextBuilders,...Object.fromEntries(metroNearbySurveys.map(spec=>[
  `metro-nearby:${spec.id}`,(art:SiteArt)=>render(art,spec),
]))} as Record<MetroNearbyKey,(art:SiteArt)=>Generator>;
