import survey from './mceme-survey.json';
import { gable, yard } from './heritage-district-kit';
import { edgeFacing, poleLight, walls } from './hitec-facade';
import { type Point3, type Ring, type SiteArt } from './site-model-kit';
import { along, greens } from './southeast-art';
import { block, curtain, lettering, nightEntry, roof } from './streetscape-model-kit';

const cream='#d6cbb2';
const redTile='#a0715a';
const brick='#a3705d';
const glass=['#526569','#677978','#596c71'];
const paint={
  tile:{wall:'#c7bb9d',roof:'#a77861',trim:'#a48d73'},
  light:{wall:'#cec6ad',roof:'#bab6a5',trim:'#b6ab92'},
  shed:{wall:'#aaa995',roof:'#92938b',trim:'#b5afa1'},
};
type Style=keyof typeof paint;

export function* campusGrounds(art:SiteArt){
  for(const [i,part] of survey.precinct.entries()){
    const tone=paint[part.kind as Style];
    const b=block(art,{p:part.p as Ring,h:part.h},tone.wall,tone.roof,[0,1]);
    roof(art,b,tone.trim,false);
    yield* curtain(b,part.h>.80?2:1,{band:part.kind==='shed'?'ribbon':'punched',pitch:.48,colors:glass,frame:tone.trim},.082,.111);
    if(part.kind==='tile'&&b.axis.w/b.axis.d>1.7&&b.axis.d>.42){
      const a=yard(art,b.axis.x,b.axis.z,-b.axis.angle);
      gable(art,a,0,0,b.axis.w*.95,b.axis.d*.89,b.top+.014,.16,tone.roof,redTile,.12);
    }
    if(i%3===0)yield;
  }

  const clearings:Ring[]=[
    [[470.1,-945.6],[477.9,-947.4],[483.4,-942.0],[481.8,-935.0],[475.1,-929.5],[468.5,-936.9]],
    [[449.0,-925.4],[456.4,-927.3],[468.1,-928.4],[476.4,-921.2],[468.8,-917.7],[460.3,-921.1],[451.0,-920.5],[446.9,-923.0]],
    [[457.6,-913.9],[467.6,-916.2],[475.4,-913.4],[481.7,-908.2],[478.1,-901.6],[468.5,-903.0],[462.0,-907.1]],
    [[454.9,-886.5],[463.6,-891.0],[475.5,-891.2],[481.3,-884.9],[488.0,-875.1],[484.6,-869.1],[474.6,-871.7],[467.6,-874.7],[460.0,-875.3]],
    [[435.4,-874.6],[444.7,-876.1],[453.3,-872.4],[460.6,-867.4],[456.8,-859.8],[449.1,-854.3],[444.4,-850.8],[438.4,-857.8],[433.9,-865.2]],
    [[451.1,-849.5],[458.0,-853.1],[469.5,-853.8],[479.9,-856.5],[484.4,-848.7],[483.1,-839.3],[476.2,-836.9],[465.5,-839.1],[454.0,-839.9],[447.7,-845.4]],
    [[503.8,-918.8],[512.6,-917.0],[517.3,-911.9],[515.7,-899.5],[510.7,-894.0],[503.6,-893.6],[500.7,-900.1]],
  ];
  for(const [i,ring] of clearings.entries()){
    art.grade(ring,.015,['#849061','#898e65','#7f8b64'][i%3]);
    yield;
  }

  for(const [section,grove] of survey.trees.entries()){
    for(const [i,[x,z]] of grove.entries()){
      const size=.83+((i*7+section*13)%12)*.063;
      art.tree(x,z,size,greens[(section+i*3)%greens.length],i%17===11);
    }
    yield;
  }

  yield* campusFrontage(art);
  const walks=survey.paths as Ring[];
  for(const [i,walk] of walks.entries()){
    art.path(walk,.225,.095,'#b2ab93');
    along(walk,2.6,([x,z],_,j)=>poleLight(art,x,z,.37+(i+j)%3*.075));
    yield;
  }
}

const wallFinishes={
  dark:{body:'#4e5d59',base:'#626c60',cap:'#838a7c',piers:'#5b6860',height:.263},
  stone:{body:'#b2a889',base:'#96937d',cap:'#c2b49a',piers:'#a1977d',height:.234},
  sport:{body:'#a29b83',base:'#868b78',cap:'#b5a98d',piers:'#9b937d',height:.189},
};
type WallFinish=keyof typeof wallFinishes;

function wallRun(art:SiteArt,[a,b]:Ring,kind:WallFinish){
  const finish=wallFinishes[kind];
  const dx=b[0]-a[0],dz=b[1]-a[1];
  const length=Math.hypot(dx,dz);
  const turn=Math.atan2(dz,dx);
  const run=Math.max(1,Math.ceil(length/1.12));
  const point=(t:number,height:number):Point3=>{
    const x=a[0]+dx*t,z=a[1]+dz*t;
    return [x,art.floor(x,z)+height,z];
  };
  const slab=(start:number,end:number,width:number,low:number,high:number,color:string)=>{
    const xOff=dz/length*width/2,zOff=-dx/length*width/2;
    const edge=(t:number,side:number,h:number):Point3=>{
      const [x,y,z]=point(t,h);
      return [x+xOff*side,y,z+zOff*side];
    };
    const upper=([
      edge(start,-1,high),edge(end,-1,high),edge(end,1,high),edge(start,1,high),
    ] as const);
    art.surface([edge(start,-1,low),edge(end,-1,low),upper[1],upper[0]],color);
    art.surface([edge(end,1,low),edge(start,1,low),upper[3],upper[2]],color);
    art.surface([...upper],color);
  };
  for(let i=0;i<run;i++){
    const begin=i/run,end=(i+1)/run;
    slab(begin,end,.104,-.037,.063,finish.base);
    slab(begin,end,.076,.063,finish.height,finish.body);
    slab(begin,end,.105,finish.height,finish.height+.029,finish.cap);
  }
  const bays=Math.max(1,Math.ceil(length/2.26));
  for(let bay=0;bay<=bays;bay++){
    const [x,y,z]=point(bay/bays,-.026);
    const q=yard(art,x,z,turn);
    q.box(0,0,.125,.125,finish.height+.097,y,finish.piers);
    q.box(0,0,.145,.145,.034,y+finish.height+.084,finish.cap);
  }
}

function campusSign(art:SiteArt,x:number,z:number,turn:number,title:string,width:number,secondary?:string){
  const q=yard(art,x,z,turn);
  const grade=q.grade(0,0);
  const finish=wallFinishes.dark;
  q.box(0,0,width+.12,.119,.092,grade-.023,finish.base);
  q.box(0,0,width,.096,.315,grade+.045,'#455450');
  q.box(0,0,width+.07,.143,.025,grade+.347,finish.cap);
  const f=edgeFacing(walls(art,q.rectangle(0,0,width,.096)),Math.sin(turn),-Math.cos(turn));
  lettering(f,title,grade+(secondary?.246:.198),'#e1d9c4',secondary?.037:.032,.5,.011);
  if(secondary)lettering(f,secondary,grade+.103,'#d9cdb0',.013,.5,.012,false);
  for(const side of [-1,1]){
    const [sx,sz]=q.at(side*width*.33,-.14);
    art.glow(sx,sz,art.floor(sx,sz)+.15,1.35,1.6);
  }
}

function* campusFrontage(art:SiteArt){
  for(const row of survey.frontage){
    for(const path of row.p)wallRun(art,path as Ring,row.kind as WallFinish);
    yield;
  }
  campusSign(art,492.65,-894.58,1.745,'MCEME',1.22,'MILITARY COLLEGE');
}

function fieldPaint(art:SiteArt,a:ReturnType<typeof yard>){
  const corners:Ring=[
    [-3.29,-6.41],[2.79,-6.46],[3.77,-5.66],[4.02,4.01],
    [3.32,5.92],[2.43,6.62],[-2.84,6.70],[-3.86,5.74],[-4.10,-5.03],
  ].map(([u,v])=>a.at(u,v));
  art.grade(corners,.067,'#aa9573');
  const turf=a.rectangle(-.07,-.02,6.32,10.05);
  art.grade(turf,.080,'#828d61');
  for(let i=0;i<6;i++)art.grade(a.rectangle(-.07,(i-2.5)*1.66,6.19,1.49),.087,i%2?'#8e966a':'#79895c');
  art.path([...corners,corners[0]],.041,.109,'#d0bb91');
  art.path([...turf,turf[0]],.018,.108,'#e3d3a7');
  art.path([a.at(-3.2,0),a.at(3.09,0)],.019,.116,'#d7c7a3');
  const centre=Array.from({length:24},(_,i)=>a.at(.58*Math.cos(i*Math.PI/12),.58*Math.sin(i*Math.PI/12)));
  art.path([...centre,centre[0]],.018,.113,'#d7c7a3');
  for(const v of [-4.96,4.92]){
    const g=a.grade(0,v)+.088;
    for(const u of [-.36,.36])a.box(u,v,.027,.033,.30,g,'#ddd2b5');
    a.box(0,v,.745,.034,.026,g+.29,'#ddd2b5');
  }
}

function pavilion(art:SiteArt,q:ReturnType<typeof yard>,width:number){
  const y=q.grade(0,0);
  for(let i=0;i<4;i++)q.box(0,.13*i,width,.149,.085+.065*i,y,'#c7bb9c');
  for(const u of [-.44,-.15,.15,.44]){
    q.box(width*u,.37,.039,.044,.61,y,'#787e77');
    q.box(width*u,-.09,.033,.041,.60,y,'#a29b87');
  }
  q.box(0,.15,width+.11,.58,.066,y+.59,'#8f7b67');
  q.box(0,-.143,width+.09,.031,.064,y+.605,'#a87967');
  q.box(0,.09,width*.91,.35,.021,y+.573,'#c5ad89');
  for(const u of [-.29,.26])art.glow(...q.at(width*u,.02),y+.53,1.6,1.8);
}

export function* doccaStadium(art:SiteArt){
  const a=yard(art,491.6,-928.34,.30);
  fieldPaint(art,a);
  campusSign(art,485.18,-925.48,-1.24,'DOCCA STADIUM',1.59);
  for(const [i,p] of survey.mcemeDocca.entries()){
    const b=block(art,{p:p as Ring,h:i===3?.33:.31},cream,'#a49781',[-1,0]);
    const q=yard(art,b.axis.x,b.axis.z,-b.axis.angle);
    if(i<4)pavilion(art,q,b.axis.w);
    else yield* curtain(b,1,{band:'punched',colors:glass,frame:'#cbbc9f'},.06,.065);
    yield;
  }

  const court=yard(art,...a.at(-4.88,3.27),a.turn);
  const edge=court.rectangle(0,0,1.19,2.18);
  art.grade(edge,.088,'#8c9474');
  art.path([...edge,edge[0]],.018,.111,'#d9c8a3');
  art.path([court.at(-.59,0),court.at(.59,0)],.015,.113,'#d9c8a3');
  for(const v of [-.93,.93]){
    const [x,z]=court.at(0,v);
    const y=art.floor(x,z)+.086;
    art.cylinder(x,z,.018,.28,y,'#7d7b67',6);
    court.box(0,v,.21,.029,.104,y+.26,'#d9d0b4');
  }
  const walk:Ring=[[485.8,-926.94],[485.52,-928.34],[486.53,-930.71],[487.92,-933.98],[488.86,-936.03]];
  art.path(walk,.21,.105,'#bfb094');
  along(walk,2.4,([x,z])=>poleLight(art,x,z,.45));
}

export function* manoranjanTheatre(art:SiteArt){
  const [outline,annex]=survey.mcemeTheatre;
  const b=block(art,{p:outline as Ring,h:.46},'#ae9b84','#ad7f67',[.16,1]);
  const a=yard(art,b.axis.x,b.axis.z,-b.axis.angle);
  const y=b.grade;
  const frontage=nightEntry(art,b.front,'#c7b091',.30,.27,'#687b75');
  b.front.ledge(.03,.97,y+.272,y+.312,.057,brick);
  b.front.ledge(.18,.52,y+.431,y+.665,.05,'#b09a80');
  lettering(b.front,'MANORANJAN',y+.483,'#964f48',.025,.35,.064,true);
  for(const t of [.247,.449]){
    b.front.panel(t-.036,t+.036,y+.521,y+.645,'#637476','glass',.059);
    b.front.ledge(t-.046,t+.046,y+.510,y+.533,.075,'#cab597');
  }
  const [ex,,ez]=b.front.point(.35,0,.20);
  art.glow(ex,ez,frontage+.50,1.35,2.2);

  const stage=yard(art,...a.at(1.29,-.31),a.turn);
  stage.box(0,0,.14,.94,.58,y+.053,'#77736d');
  stage.box(-.079,0,.023,.79,.432,y+.125,'#d4d6ca','glass');
  for(let row=0;row<7;row++){
    for(const v of [-.376,0,.37]){
      const u=-1.42+row*.24;
      a.box(u,v,.056,.32,.056,y+.486,'#536a83');
      a.box(u-.028,v,.021,.32,.049,y+.531,'#607793');
    }
  }

  const awningHeight=y+.794;
  for(const u of [-1.78,-.65,.44,1.71]){
    for(const v of [-.72,.70])a.box(u,v,.051,.048,.41,y+.437,'#736f63');
    a.box(u,0,.048,1.53,.071,awningHeight,'#777b75');
    art.glow(...a.at(u,0),awningHeight-.036,1.9,2);
    a.box(u,0,.026,.30,.023,awningHeight-.018,'#dfd4aa','lamp');
  }
  gable(art,a,0,-.10,3.94,1.68,awningHeight+.065,.237,'#aa7662','#8c685b',.2);
  yield;
  const rear=block(art,{p:annex as Ring,h:.62},cream,'#a58d79',[.16,1]);
  roof(art,rear,'#c1ac91',false);
  yield* curtain(rear,1,{band:'punched',pitch:.31,colors:glass,frame:'#cbbda3'},.074,.073);
  const walk:Ring=[[514.00,-884.73],[515.33,-884.47],[518.05,-883.84]];
  art.path(walk,.21,.115,'#bbae96');
  along(walk,1.44,([x,z])=>poleLight(art,x,z,.46));
}
