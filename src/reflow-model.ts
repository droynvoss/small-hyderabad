import { apronBend, apronCorner, chaiPoint, reflowPoint, reflowTurn as turn } from './lumbini-layout';
import type { MapPoint } from './transit-data';
import type { Point3, SiteArt } from './site-model-kit';

// Both fronts look west across the parking area. Local u goes south
// along the pavement, v out towards the Secretariat, in metres.
const c=Math.cos(turn),s=Math.sin(turn);
const local=([x,z]:MapPoint)=>(u:number,v:number):MapPoint=>[x+(s*u-c*v)/10,z+(c*u+s*v)/10];
const walk=local(reflowPoint),tea=local(chaiPoint);
const shell='#202f3d',rib='#314051',orange='#ed6527',steel='#bec9c9',white='#fff8e7';

function frontage(art:SiteArt,at:typeof walk,ground:number){
  const pt=(u:number,v:number,h:number):Point3=>{
    const [a,b]=at(u,v);
    return [a,ground+h/10,b];
  };
  const box=(u:number,v:number,h:number,w:number,d:number,height:number,color:string,
    finish:Parameters<SiteArt['box']>[8]='solid')=>
    art.box(...at(u,v),d/10,w/10,height/10,ground+h/10,color,turn,finish);
  const round=(u:number,v:number,h:number,r:number,height:number,color:string,top=r)=>
    art.cylinder(...at(u,v),r/10,height/10,ground+h/10,color,12,top/10);
  const sign=(caption:string,u:number,v:number,h:number,w:number,height:number,color:string,backing:string,logo:string|null=null)=>{
    (art.signs??=[]).push({caption,logo,color,backing,lit:true,
      a:pt(u-w/2,v,h),b:pt(u+w/2,v,h),c:pt(u-w/2,v,h+height)});
  };
  return {pt,box,round,sign};
}

// A continuous apron between the parking bays and the park entrance.
// The two buildings share a level pad. The ends follow the slope down
// to the parking court. Batch the paving courses by colour.
function apronLevel(art:SiteArt){
  return Math.max(...[-8,0,9,19].flatMap(u=>[-3,11].map(v=>art.floor(...walk(u,v)))))+.084;
}

export function parkingWalk(art:SiteArt){
  const ground=apronLevel(art);
  // Cross sections run from the park rail to the parking bays. Follow
  // the curve around the garden corner, then meet the inset drive squarely.
  const rows:[number,MapPoint,MapPoint][]=[
    [-26,apronBend,apronCorner],
    [-12,walk(-12,-3),walk(-12,11)],
    [26,walk(26,-3),walk(26,11)],
    [38,[74.10,-53.60],[72.77,-53.42]],
    [45,[74.29,-52.90],[72.99,-52.79]],
    [50,[74.49,-52.41],[73.13,-52.32]],
    [54,[74.67,-52.02],[73.25,-51.95]],
    [57,[74.86,-51.74],[73.43,-51.72]],
    [59,[75.05,-51.56],[73.61,-51.56]],
    [61,[75.05,-51.36],[73.74,-51.36]],
    [63,[75.05,-51.16],[73.78,-51.16]],
    [74,[75.05,-50.06],[73.78,-50.06]],
    [80,[74.77,-49.42],[73.78,-49.42]],
  ];
  // Sample both edges once per course. The tile, border and band faces
  // share vertices, so no large backing quad can cut through a sloped row.
  const section=(u:number)=>{
    const i=Math.max(1,rows.findIndex(([at])=>at>=u));
    const [a,near,far]=rows[i-1],[b,nextNear,nextFar]=rows[i];
    const f=(u-a)/(b-a);
    const x=near[0]+f*(nextNear[0]-near[0]),z=near[1]+f*(nextNear[1]-near[1]);
    const dx=far[0]+f*(nextFar[0]-far[0])-x,dz=far[1]+f*(nextFar[1]-far[1])-z;
    const slope=Math.min(1,Math.max(0,(-8-u)/18,(u-19)/19));
    const vertex=(t:number):Point3=>{
      const px=x+dx*t,pz=z+dz*t;
      const y=slope?ground+slope*(art.floor(px,pz)+.084-ground):ground;
      return [px,y,pz];
    };
    return columns.map(vertex);
  };
  const columns=[0,.016,.049,...Array.from({length:11},(_,j)=>(.9+j*1.22)/14),.951,.984,1];
  const palette=['#b6a699','#c7bcaa','#bb9a83','#a88270','#ad9987','#d6c9af'];
  const paving=palette.map(()=>[] as Point3[][]);
  let start=section(rows[0][0]);
  const course=(u:number,end:number,band:boolean)=>{
    const finish=section(end);
    for(let j=0;j<columns.length-1;j++){
      const side=Math.min(j,columns.length-2-j);
      const field=(u+j*3+28)%7;
      const index=side<3?(j<3&&u>=59&&u<74?0:side===1?3:5)
        :band?3:field<4?1:field===4?2:4;
      paving[index].push([start[j],start[j+1],finish[j+1],finish[j]]);
    }
    start=finish;
  };
  for(let u=rows[0][0];u<rows[rows.length-1][0];u++){
    if(u%5===0)course(u,u+.18,true);
    course(u,u+1,false);
  }
  paving.forEach((faces,i)=>art.surfaces(faces,palette[i],'ground'));
}

export function* buildReflow(art:SiteArt){
  const ground=apronLevel(art);
  const {pt,box,round,sign}=frontage(art,walk,ground);
  // 40 ft high cube with rolled edges, ribbed steel, and cargo door locks.
  box(0,0,0,12.2,2.44,2.9,shell);
  for(const h of [0,2.78])box(0,0,h,12.24,2.48,.12,orange);
  for(let i=0;i<49;i++){
    const u=(i-24)*.248;
    for(const side of [-1,1]){
      if(side===1?(Math.abs(u+4.03)<.54||Math.abs(u+2.11)<.54):Math.abs(u+4.96)<.54)continue;
      box(u,side*1.231,.12,.092,.035,2.66,rib,'ground');
    }
  }
  box(0,0,2.89,12.13,2.38,.034,shell);
  for(const v of [-.9,-.31,.31,.9]){
    box(6.147,v,.1,.06,.05,2.7,steel);
    for(const h of [.29,1.18,2.48])box(6.185,v,h,.04,.15,.06,'#8b9b9e');
  }
  for(const v of [-1.16,1.16])for(const h of [.25,1.26,2.51])box(6.13,v,h,.09,.14,.085,steel);
  box(6.11,0,.12,.025,.05,2.66,'#111a20');
  for(const u of [-4.03,-2.11,-4.96]){
    const s=u===-4.96?-1:1;
    box(u,s*1.236,.1,1.03,.063,2.3,'#121d27');
    box(u,s*1.274,.11,.93,.045,2.19,'#eeeadd','floodlit');
    box(u+.34,s*1.309,1,.042,.034,.35,steel);
    for(let i=0;i<4;i++)box(u,s*1.3,.29+i*.047,.49,.014,.022,'#959f9e');
    if(s<0)continue;
    round(u,1.319,1.84,.062,.12,shell);
    box(u,1.309,1.59,.096,.025,.23,shell);
    if(u===-4.03)box(u,1.312,1.59,.19,.026,.09,shell);
  }
  box(-1.33,1.31,.05,.054,.06,2.77,white);
  art.beam(pt(-1.33,1.31,.38),pt(-1.33,1.59,.38),.006,white);
  box(-1.33,1.59,.02,.065,.065,.39,white);
  for(let j=0;j<11;j++)box(-6.11,j*.21-1.05,.12,.04,.073,2.66,rib,'ground');
  for(const u of [-5.21,-3.3,-2.91]){
    box(u,1.265,2.31,.29,.045,.29,orange);
    sign(u===-5.21?'♿':u===-3.3?'♂':'♀',u,1.3,2.35,.22,.21,white,orange);
  }
  for(const side of [-1,1]){
    box(2.48,side*1.27,1.87,.87,.07,.73,'#141f28');
    for(let i=0;i<9;i++)box(2.48,side*1.32,1.92+i*.074,.82,.032,.031,rib);
    for(const u of [-.96,.56])box(u,side*1.25,.035,.32,.033,.061,shell);
  }
  sign('ReFlow',.83,1.3,1.97,1.68,.45,'#ff7621',shell);
  box(.83,1.27,1.74,1.44,.05,.21,'#13181c');
  sign('WATER SYSTEMS',.83,1.31,1.78,1.21,.14,white,shell);
  for(const u of [-.28,1.94]){
    art.taperedRod(pt(u,1.29,2.05),pt(u,1.35,2.05),.023,.023,u<0?'#508362':'#286394',20);
    art.taperedRod(pt(u,1.35,2.05),pt(u,1.365,2.05),.021,.021,white,20);
  }
  sign('HYDERABAD',-.28,1.38,2.01,.34,.08,'#397453',white);
  sign('hmda',1.94,1.38,1.966,.37,.18,shell,white,'HMDA');
  for(const u of [.13,.66]){
    box(u,1.26,1.02,.26,.04,.36,'#eee9d6');
    for(let j=0;j<3;j++)box(u,1.288,1.1+j*.08,.175,.018,.024,'#798285');
  }
  yield;

  // Paired tilted four-panel racks on separate feet, with a ribbed tank.
  for(const mid of [-3.78,3.78]){
    const height=(v:number)=>3.46-v*.29;
    for(let j=-2;j<=2;j++){
      const u=mid+j;
      for(const v of [-.88,.88])box(u,v,2.92,.04,.04,height(v)-2.92,steel);
      art.beam(pt(u,-1.05,height(-1.05)),pt(u,1.05,height(1.05)),.0045,steel);
    }
    const panel=(u:number,v:number)=>pt(u,v,height(v));
    art.surface([panel(mid-2,-1.05),panel(mid-2,1.05),panel(mid+2,1.05),panel(mid+2,-1.05)],'#1a3857');
    for(let j=-4;j<=4;j++){
      const v=j*.26;
      art.beam(panel(mid-2,v),panel(mid+2,v),Math.abs(j)===4?.004:.0017,Math.abs(j)===4?steel:'#516888');
    }
  }
  round(-.54,-.29,2.92,.49,1.02,'#e3ddca');
  for(let i=0;i<5;i++)round(-.54,-.29,3+i*.19,.51,.045,white);
  round(-.54,-.29,3.94,.5,.12,white,.26);
  round(-.54,-.29,4.06,.205,.055,'#ccc8b7');

  for(const [u,w] of [[-3.78,4.97],[4.54,2.88]]){
    const left=u-w/2,right=u+w/2;
    art.surface([pt(left,1.24,2.85),pt(left,2.34,2.57),pt(right,2.34,2.57),pt(right,1.24,2.85)],'#92cfa0');
    box(u,2.34,2.5,w,.055,.08,'#67a477');
    for(const end of [left,right]){
      art.beam(pt(end,1.24,2.85),pt(end,2.34,2.57),.004,orange);
      art.beam(pt(end,1.24,2.21),pt(end,2.34,2.57),.0036,orange);
    }
    for(let i=.11;i<w;i+=.21)box(left+i,2.35,2.458,.047,.045,.05,white,'lamp');
    art.glowAt(pt(u,1.93,2.44),.65,.52);
  }
  // Illuminated sanitation diagram and the three-sided orange guard rail.
  box(4.55,1.3,.69,2.45,.15,1.67,'#101a20');
  box(4.55,1.39,.75,2.33,.039,1.54,'#e8f4ef','floodlit');
  sign('THE FUTURE OF',4.11,1.42,2.172,1.12,.088,'#a45a48',white);
  sign('Water is treated on site and used again',4.55,1.42,.84,2.02,.114,shell,white);
  sign('PUBLIC SANITATION',4.55,1.42,1.98,2.03,.195,'#c54730',white);
  box(4.55,1.422,1.09,2.33,.027,.71,'#164761');
  for(let j=0;j<5;j++){
    box(3.63+j*.46,1.45,1.32,.31,.022,.30,['#efae47','#83c477','#4bb2db','#f49636','#53cae8'][j],'floodlit');
    box(3.63+j*.46,1.45,1.18,.25,.02,.04,white);
  }
  for(const u of [3.21,5.89]){
    box(u,2.38,0,.058,.055,.81,orange);
    for(const h of [.24,.79])box(u,1.83,h,.052,1.15,.054,orange);
  }
  for(const h of [.24,.79])box(4.55,2.38,h,2.73,.055,.055,orange);
  yield;

  chaiAdda(art,ground);
}

// The kiosk has its own mapped pin, south and slightly west of ReFlow.
// Counter and lightbox reference https://maps.app.goo.gl/THQY3Y23aYERCuD59
function chaiAdda(art:SiteArt,ground:number){
  const {pt,box,round,sign}=frontage(art,tea,ground);
  const wood='#492f29',trim='#16714c',ink='#121d25',cyan='#62e4fb';
  box(0,-1.12,0,4.72,.14,2.88,wood);
  box(0,.15,2.83,4.96,2.74,.13,ink);
  for(const side of [-1,1]){
    const u=side*2.31;
    box(u,0,0,.12,2.22,2.84,wood);
    art.beam(pt(u,1.08,.04),pt(u,1.53,2.81),.008,orange);
    box(u*.96,1.08,.91,.056,.09,1.53,trim);
  }
  box(0,1.49,2.81,4.89,.08,.068,orange);
  box(0,1.54,2.814,4.72,.026,.032,'#ffe3b4','lamp');
  for(let i=-2;i<=2;i++)box(i*.91,1.28,2.796,.16,.16,.036,white,'lamp');
  box(0,1.28,2.96,4.63,.16,.61,ink);
  sign('HYDERABADI CHAI ADDA',0,1.37,3.035,4.53,.452,cyan,ink);
  box(0,1.03,.01,4.52,.24,.97,wood);
  for(let i=-27;i<=27;i++)box(i*.081,1.16,.01,.032,.025,.96,'#32272a');
  box(0,1.02,.979,4.54,.59,.072,trim);
  box(0,1.04,1.051,4.49,.534,.026,steel);
  box(0,1.49,.002,4.59,.66,.067,'#ae714f');
  // Backlit circular medallion and the illustrated menu strip.
  art.taperedRod(pt(0,1.176,.53),pt(0,1.211,.53),.036,.036,cyan,24);
  sign('Chai',0,1.22,.368,.619,.325,'#bf4828',cyan);
  sign('ADDA',0,1.22,.262,.23,.081,ink,cyan);
  box(0,1.02,2.08,4.46,.086,.58,'#ede0c4','floodlit');
  for(let i=-2;i<=2;i++){
    const u=i*.88;
    art.taperedRod(pt(u-.245,1.07,2.36),pt(u-.245,1.09,2.36),.015,.015,
      ['#6e3d27','#3e6b78','#a9552e','#ce8a3d','#734330'][i+2],12);
    for(let j=0;j<5;j++)box(u+.13,1.071,2.515-j*.07,.36-(j%2)*.07,.018,.022,j?'#977e6a':wood);
  }
  art.glowAt(pt(0,1.48,2.51),.82,.63);
  for(const h of [1.18,1.88]){
    box(0,-.66,h,3.97,.49,.068,'#a86b49');
    for(let i=-5;i<=5;i++)round(i*.32,-.62,h+.07,.115,.27,[white,'#dc8f36','#a75138'][(i+6)%3]);
  }
  for(const u of [-1.52,-1.08,-.64]){
    round(u,1,1.08,.178,.49,steel);
    round(u,1,1.57,.185,.04,white,.12);
    round(u,1,1.61,.045,.043,ink);
    box(u,1.22,1.18,.052,.13,.06,ink);
  }
  for(const u of [1.14,1.52,1.89]){
    round(u,1,1.08,.137,.32,'#dbab66');
    round(u,1,1.4,.15,.035,'#b73e27');
  }
  for(const u of [.12,.35,.58]){
    round(u,1.18,1.08,.067,.14,white,.087);
    round(u,1.18,1.22,.073,.01,'#954d25');
  }

  function person(u:number,v:number,shirt:string,forward:number){
    const skin='#b87b59';
    for(const s of [-1,1]){
      box(u+s*.108,v,0,.147,.19,.81,'#34455a');
      box(u+s*.108,v+.04*forward,0,.159,.28,.1,'#373338');
      art.beam(pt(u+s*.215,v,1.29),pt(u+s*.257,v+.08*forward,.96),.012,shirt);
      art.beam(pt(u+s*.257,v+.08*forward,.96),pt(u+s*.14,v+.36*forward,1.17),.009,skin);
    }
    box(u,v,.74,.414,.262,.64,shirt);
    round(u,v,1.36,.116,.14,skin);
    round(u,v,1.45,.139,.22,skin,.155);
    round(u,v,1.65,.158,.11,'#322b2a',.119);
  }
  person(-.18,.39,'#e6c484',1);
  person(-.76,1.99,'#428886',-1);
  person(.85,2.04,'#d55e3b',-1);
  person(1.86,2.38,'#596890',1);
  round(1.99,2.75,1.16,.054,.125,white,.075);
  art.pedestrianRoutes=[
    {path:[walk(-6.32,3.58),walk(6.28,3.58),tea(-2.1,3.29),tea(-.07,2.55)],count:3,speed:.103,offset:.002,level:ground,passing:.05},
    {path:[tea(4,3.35),tea(3.03,1.96),tea(1.54,1.98)],count:1,speed:.078,offset:.002,level:ground},
  ];
}
