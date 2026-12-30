import { facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { flutedColumn, gable, openArch, wideSteps, yard } from './heritage-district-kit';
import { exterior, type Point3, type Ring, type SiteArt } from './site-model-kit';

type Part={p:Ring;holes?:Ring[];h:number};
const cream='#fff1dc',stone='#e9deca',tile='#b95139',glass='#30505b';
const hallWall='#faf1e1',iron='#534842';
// Same order as the KMIT footprint survey. Heights come from the footprint
// index. Storey counts and trim colours are estimates from the campus photos.
// https://www.collegebatch.com/1719-keshav-memorial-institute-of-technology-campus-tour-hyderabad
const elevations:[levels:number,entry:number,render:string,band:string][]=[
  [4,3,'#f4ebd6','#d6793b'],[2,10,hallWall,'#a34434'],
  [3,0,'#f9efdf','#ba5347'],[3,2,'#fff2da','#b95246'],
  [1,2,'#ead7b9','#99523e'],[3,0,'#eadbc3','#a65e4c'],
  [5,7,'#f1deba','#aa5346'],[5,2,'#f8eedc','#d9753c'],
];

export function doorway(f:Wall,t:number,base:number,run:number,accent:string,caption?:string){
  const [x,,z]=f.point(t,base);
  const art=f.art,port=yard(art,x,z,Math.atan2(-f.nx,f.nz));
  const width=Math.min(f.length*.8,caption?1.39:.822),half=width/f.length*.394;
  const floor=port.grade(0,run)+.05;
  const sill=Math.max(base+.042,floor+.045);
  port.box(0,run*.29,width,.58*run,sill-Math.min(floor,base)+.06,Math.min(floor,base)-.06,'#b4a389');
  wideSteps(art,port,0,run-.021,width*.90,sill-floor,run*.46,floor,'#cebc9e',4);
  f.panel(t-half,t+half,sill,sill+.257,glass,'glass',.036);
  for(const r of [-1,0,1]){
    const pos=t+r*half;
    f.ledge(pos-.012/f.length,pos+.012/f.length,sill,sill+.26,.046,cream);
  }
  const span=width*.54/f.length;
  f.ledge(t-span,t+span,sill+.258,sill+.309,run*.89,accent);
  if(caption){
    f.ledge(t-span,t+span,sill+.309,sill+.447,run*.89,cream);
    facadeMark(f,caption,t,sill+.381,width*.906,.093,run*.89+.014,'#803329',false,null);
    for(const side of [-1,1])port.box(width*.444*side,run*.435,.068,.069,.258,sill,cream);
  }
}

// Lifesize cast facing the auditorium. The long coat, shoulder cloth and
// dhoti share section rings so the silhouette stays continuous at this scale.
function patel(art:SiteArt){
  const cast=yard(art,271.70,85.57,Math.PI+.274);
  const ground=cast.grade(0,0)+.051;
  const bronze='#765337',edge='#96653a';
  cast.box(0,0,.35,.32,.059,ground,'#bbac97');
  cast.box(0,0,.207,.189,.181,ground+.059,'#514e4a');
  cast.box(0,0,.239,.223,.032,ground+.24,'#877966');
  cast.box(0,.096,.127,.009,.084,ground+.113,'#b69d68');
  const y=ground+.273;
  let previous:Point3[]=[];
  // [height, half-width, half-depth, centre depth] in ten-metre world units.
  for(const [h,w,d,c] of [
    [.005,.025,.016,0],[.051,.032,.023,.003],[.075,.035,.023,0],
    [.079,.043,.026,-.004],[.134,.034,.024,-.002],[.165,.043,.026,0],
    [.173,.026,.019,0],[.18,.011,.011,0],[.186,.013,.017,.003],
    [.202,.016,.018,.003],[.214,.012,.013,.002],[.219,.002,.002,.002],
  ]){
    const row=Array.from({length:10},(_,i)=>{
      const a=i*Math.PI/5;
      return cast.point(Math.sin(a)*w,Math.cos(a)*d+c,y+h);
    });
    if(previous.length)art.surfaces(row.map((p,i)=>[previous[i],previous[(i+1)%10],row[(i+1)%10],p]),bronze);
    previous=row;
  }
  for(const side of [-1,1]){
    const shoulder=cast.point(side*.036,.002,y+.16),elbow=cast.point(side*.044,.009,y+.118);
    art.beam(shoulder,elbow,.019,bronze);
    art.beam(elbow,cast.point(side*.035,.021,y+.082),.014,bronze);
    art.beam(cast.point(side*.015,-.011,y+.005),cast.point(side*.015,.026,y+.005),.014,bronze);
  }
  art.beam(cast.point(-.026,.017,y+.168),cast.point(-.018,.026,y+.076),.013,edge);
  art.uplight(...cast.at(0,.229),1.7,4);
}

// Front of the auditorium sits at the end of the short stepped projection,
// rather than on either of the longer flanks of the T-shaped hall.
// https://media.collegedekho.com/media/img/institute/crawled_images/1_QnPT8vb.png
function patelPortico(art:SiteArt,base:number){
  const porch=yard(art,272.045,84.345,.274);
  const floor=porch.grade(0,.67)+.05,landing=Math.max(base+.092,floor+.108);
  const lower=Math.min(floor,base)-.08;
  porch.box(0,.084,1.90,.678,landing-lower,lower,'#b7a995');
  wideSteps(art,porch,0,.664,1.727,landing-floor,.278,floor,'#827970',6);
  porch.box(0,-.101,1.83,.216,.608,landing,hallWall);
  for(const side of [-1,0,1]){
    porch.box(side*.55,.012,.436,.038,.352,landing,glass,'glass');
    porch.box(side*.55,.037,.021,.024,.35,landing,cream);
    porch.box(side*.55,.035,.442,.021,.023,landing+.286,cream);
    porch.box(side*.55,.034,.44,.018,.033,landing+.405,'#ffdfa1','lamp');
  }
  for(const u of [-.807,-.275,.275,.807]){
    flutedColumn(art,...porch.at(u,.34),landing,.554,.064,hallWall,stone);
  }
  porch.box(0,.078,2.028,.806,.066,landing+.553,stone);
  porch.box(0,.078,2.037,.821,.023,landing+.619,tile);
  const fascia=porch.rectangle(0,.012,1.985,.882);
  art.prism(fascia,landing+.642,.176,hallWall,'#d4ccbe');
  const sign=walls(art,fascia)[2];
  facadeMark(sign,'SARDAR PATEL AUDITORIUM',.5,landing+.736,1.857,.119,.018,'#7e3527',false,null);
  porch.box(0,.012,2.036,.91,.035,landing+.816,stone);
  for(const s of [-1,1]){
    for(const h of [0,.09,.18]){
      const x=s*.894;
      art.cylinder(...porch.at(x,.448+h),.042,.072,landing-.398*h,'#aa6340',8,.054);
      art.ellipsoid(...porch.at(x,.448+h),landing+.09-.398*h,.063,.062,.066,'#4a7639');
    }
    art.uplight(...porch.at(s*.816,.62),2.2,6);
  }
  patel(art);
}

// North end of the same building, facing the degree college quadrangle.
// https://images.shiksha.com/mediadata/images/1759311241phprgig3q.jpeg
function degreeEntrance(f:Wall,base:number){
  const art=f.art,[x,,z]=f.point(.5,base);
  const q=yard(art,x,z,Math.atan2(-f.nx,f.nz));
  const low=q.grade(0,.41)+.049,landing=Math.max(base+.04,low+.079);
  q.box(0,.111,1.37,.277,landing-low+.055,low-.055,'#c8b999');
  wideSteps(art,q,0,.414,1.312,landing-low,.183,low,'#bfa997',5);
  f.panel(.08,.92,landing,landing+.391,glass,'glass',.025);
  for(const t of [.35,.65])f.ledge(t-.014,t+.014,landing,landing+.399,.048,stone);
  const arch=yard(art,...q.at(0,.168),q.turn);
  openArch(art,arch,1.305,.886,landing,.443,.681,.147,hallWall,'#c47862');
  for(const sign of [-1,1]){
    flutedColumn(art,...q.at(sign*.526,.263),landing,.576,.046,cream);
    art.cylinder(...q.at(sign*.597,.389),.065,.078,low,'#aa5740',9,.079);
    art.ellipsoid(...q.at(sign*.597,.389),low+.101,.081,.087,.086,'#5b853a');
  }
  q.box(0,.102,1.453,.413,.037,landing+.746,'#b76a4c');
  const fascia=walls(art,arch.rectangle(0,0,1.305,.147))[2];
  facadeMark(fascia,'केशव मेमोरियल महाविद्यालय',.5,landing+.588,1.212,.119,.017,'#793d2d',false,null);
}

export function teachingBays(f:Wall,base:number,top:number,levels:number,accent:string,veranda:boolean,doorAt?:number){
  const count=Math.max(1,Math.round(f.length/(veranda?.465:.372))),rise=(top-base)/levels;
  for(let floor=0;floor<levels;floor++){
    const low=base+rise*floor,high=low+rise;
    for(let i=0;i<count;i++){
      const center=(i+.5)/count;
      if(!floor&&doorAt!=null&&Math.abs(doorAt-center)*f.length<.346)continue;
      const trim=veranda?.057:.168;
      const a=(i+trim)/count,b=(i+1-trim)/count;
      const sill=low+rise*(veranda?.106:.258),head=high-rise*.17;
      f.panel(a,b,sill,head,veranda?'#504e46':glass,'glass');
      if((floor*5+i)%7===2)f.panel(a+.03/count,b-.03/count,sill+.009,head-.008,'#ffd195','window-light',.016);
      if(veranda){
        f.panel(i/count,(i+.12)/count,low,high,accent,'solid',.022);
      }else{
        f.panel(center-.016/count,center+.016/count,sill,head,cream,'solid',.018);
      }
    }
    if(veranda&&floor){
      f.ledge(0,1,low,low+.058,.058,cream);
      f.ledge(0,1,low+.077,low+.092,.06,iron);
    }
    f.ledge(0,1,high-.025,high,veranda?.059:.03,accent);
  }
}

// Rooftop stair heads sit in solid portions of each wing. The centroid
// falls into the inner court on the two eastern blocks and is not usable.
const plant:[number,number][]=[
  [273.79,88.54],[273.5,79.11],[271.08,76.23],[275.32,71.96],
  [269.07,83.43],[268.52,81.32],[280.4,88.06],[279.25,81.87],
];
function roof(art:SiteArt,index:number,part:Part,top:number){
  const [x,z]=plant[index];
  if(index===2){
    const law=yard(art,271.665,74.328,-1.293);
    gable(art,law,0,0,4.995,.899,top,.141,'#bc6949','#974d3a',.154);
    return;
  }
  if(index===4){
    const a=part.p[0],b=part.p[1];
    const shed=yard(art,(a[0]+b[0])*.5-.064,(a[1]+b[1])*.5+.514,Math.atan2(a[1]-b[1],a[0]-b[0]));
    gable(art,shed,0,0,Math.hypot(a[0]-b[0],a[1]-b[1])+.033,1.09,top,.123,'#c47554','#995046',.21);
    return;
  }
  roofEdge(art,part.p,top+.024,stone,.053);
  for(const hole of part.holes??[])roofEdge(art,hole,top+.025,cream,.053);
  const q=yard(art,x,z,index===5?.333:.278);
  if(index===1){
    // Raised roof over the auditorium, inside its long north-south axis.
    q.box(0,1.558,2.432,3.541,.079,top,'#b7b09e');
    for(let j=-4;j<=4;j++)q.box(j*.274,1.558,.019,3.531,.022,top+.079,'#cfc7b5');
  }
  if(index===1||index===3){
    const rack=index===1?yard(art,273.998,78.621,.278):yard(art,275.392,72.425,.278);
    const count=index===1?13:4;
    rack.box(0,0,count*.373,.378,.037,top,'#9eabad');
    for(let j=0;j<count;j++){
      const u=(j-(count-1)/2)*.373;
      for(const v of [-.09,.09])rack.box(u,v,.358,.169,.018,top+.037,'#324f65');
    }
  }
  q.box(0,0,.429,.357,.176,top,cream);
  q.box(0,0,.469,.397,.028,top+.176,'#c9bda9');
  if(index!==1)art.cylinder(...q.at(-.087,.043),.085,.109,top+.204,'#454c4d',10);
  if(index===7||index===6){
    for(const side of [-1,1]){
      const p=q.at(side*.399,-.11);
      art.box(...p,.244,.287,.088,top,'#bbb4a6',q.angle);
      art.cylinder(...p,.089,.018,top+.088,'#515a58',12);
    }
  }
}

// KMICS plan, page 7. The law and postgraduate wings enclose the north court.
// https://www.kmics.ac.in/i/2024/ssr/c7/7.1.2-%287%29%20Green%20campus%20initiatives.pdf
export function* keshavBuildings(art:SiteArt,parts:readonly Part[]){
  for(const [index,part] of parts.entries()){
    const [levels,entry,body,band]=elevations[index];
    const faces=walls(art,part.p),front=faces[entry];
    const t=index===4?(269.07-part.p[2][0])/(part.p[3][0]-part.p[2][0]):.5;
    const [x,,z]=front.point(t,0);
    const base=art.floor(x,z)+.075,top=base+part.h-.075;
    const bottom=Math.min(base,...exterior(part.p).map(([a,b])=>art.floor(a,b)))-.072;
    art.prism(part.p,bottom,base-bottom,'#b6a88f',stone,part.holes);
    art.prism(part.p,base,top-base,body,index===4?'#9d5643':'#d5caba',part.holes);
    for(const [n,f] of faces.entries()){
      if(f.length<.185)continue;
      if(index===1){
        if(n>=4&&n<=14||n>=19)continue;
        const hall=n===3||n===15;
        teachingBays(f,base,top,hall?2:3,band,n===0||n===18);
        if(hall){
          const bays=Math.round(f.length/.46);
          for(let j=0;j<=bays;j++){
            const center=j/bays;
            f.ledge(Math.max(0,center-.009),Math.min(1,center+.009),base,top,.061,stone);
          }
        }
      }else{
        const main=n===entry,sideDoor=index===7&&n===3;
        const gallery=index===0&&n>=5||main&&index!==4||sideDoor;
        teachingBays(f,base,top,levels,band,gallery,main?t:sideDoor?.5:undefined);
      }
    }
    yield;
    for(const hole of part.holes??[]){
      for(const f of walls(art,hole,true))teachingBays(f,base,top,levels,band,true);
    }
    roof(art,index,part,top);
    if(index===1){
      patelPortico(art,base);
      degreeEntrance(faces[22],base);
    }else{
      const run=[.428,0,.314,.345,.302,.307,.405,.353][index];
      const title=index===0?'KMIT':index===2?'LAW COLLEGE':index===3?'PG BLOCK':undefined;
      doorway(front,t,base,run,band,title);
      if(index===7)doorway(faces[3],.5,base,.397,band,'KMIT');
    }
    yield;
  }
}
