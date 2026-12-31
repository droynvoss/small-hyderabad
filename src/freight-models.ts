import { perimeter } from './campus-arrivals';
import { yard } from './heritage-district-kit';
import { facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import type { Ring, SiteArt } from './site-model-kit';
import plans from './freight-plan.json';
import type { FreightKey } from './freight-places';

// Ground outlines use mapped building shells and Esri World Imagery. The
// survey preserves through roads and excludes neighbouring owned footprints.
// Roof profiles, dock equipment and landscaping are illustrative.
type Pad={p:Ring;holes:Ring[]};
type Rect=[number,number,number,number,number];
type Hall=Pad & {kind:string;h:number;front?:number;roof?:Rect};
type District={
  blocks:Hall[];pads:Pad[];drive:Pad[];walls:Ring[];trees:[number,number,number][];
  parking:[number,number,number,number][];gates:[number,number,number][];
  racks:[number,number,number][];
};
const paper='#f4efdf',steel='#485963',navy='#204765',black='#28363b';
const sheets=['#a7b7c0','#d9d5c9','#bdd0d2','#a5b7bc','#d0bda7'];
const leaves=['#598543','#578339','#487553','#88a543','#47764a','#367353'];

// Longitudinal daylight strips follow the pitch, including the caps over
// each end. Only a rectangle wholly inside a measured roof can take a truss.
function shed(art:SiteArt,[x,z,w,d,a]:Rect,y:number,i:number){
  const q=yard(art,x,z,a),bays=Math.min(5,Math.max(1,Math.round(d/2.75)));
  const pitch=d/bays,rise=Math.min(.29,pitch*.145);
  const paint=sheets[i%sheets.length];
  for(let j=0;j<bays;j++){
    const mid=(j+.5)*pitch-d/2;
    for(const side of [-1,1]){
      const edge=mid+side*pitch*.5;
      const point=(u:number,t:number,offset=0)=>q.point(u,mid+(edge-mid)*t,y+rise*(1-t)+offset);
      const sheet=(left:number,right:number,lo:number,hi:number,c:string,offset=0)=>{
        const quad=[point(left,lo,offset),point(left,hi,offset),point(right,hi,offset),point(right,lo,offset)];
        art.surface(side>0?quad:quad.reverse(),c);
      };
      sheet(-w/2,w/2,0,1,side>0?paint:sheets[(i+1)%sheets.length]);
      const sections=Math.min(8,Math.floor(w/.93));
      for(let k=1;k<sections;k++){
        const u=w*(k/sections-.5);
        sheet(u-.014,u+.014,.02,.98,'#929e9e',.009);
        if(k%3===1&&pitch>1.14)sheet(u+.048,u+.235,.19,.78,'#deefeb',.012);
      }
      const u=w*.5*side;
      art.surface([q.point(u,mid-pitch/2,y),q.point(u,mid,y+rise),q.point(u,mid+pitch/2,y)],paint);
    }
    q.box(0,mid,w,.057,.025,y+rise-.012,paper);
  }
}

function teachingWing(art:SiteArt,block:Hall,y:number,top:number,outer:Wall[]){
  const {p,holes,front,h,kind}=block;
  const floors=Math.round(h/.414),step=h/floors;
  roofEdge(art,p,top+.035,paper,.084);
  for(const hole of holes){
    roofEdge(art,hole,top+.032,paper,.074);
    art.grade(hole,.054,'#91b46c');
  }
  for(const f of [...outer,...holes.flatMap(r=>walls(art,r,true))]){
    if(f.length<.31)continue;
    const bays=Math.max(1,Math.round(f.length/.58));
    const entry=front!==undefined&&f===outer[front];
    for(let row=0;row<floors;row++){
      const base=y+row*step;
      if(entry&&row===floors-1&&kind==='main')continue;
      f.ledge(0,1,base+.01,base+.047,.036,row%2?'#d1cbb9':paper);
      for(let j=0;j<bays;j++){
        if(row===0&&entry&&Math.abs(j+.5-bays/2)<1.1)continue;
        f.panel((j+.12)/bays,(j+.88)/bays,base+.104,base+step-.064,navy,'glass');
      }
    }
    if(!entry)continue;
    const half=Math.min(.39,.48/f.length);
    f.panel(.5-half,.5+half,y,y+.31,steel,'glass',.021);
    f.ledge(.5-half*1.2,.5+half*1.2,y+.323,y+.376,.196,'#527e9b');
    if(kind==='main'){
      f.ledge(.01,.99,top-.408,top+.01,.057,'#ffffff');
      facadeMark(f,'CMR Technical Campus',.5,top-.202,2.13,.366,.069,navy,false,'CMRTC');
    }
  }
}

function build(art:SiteArt,block:Hall,i:number){
  const {p,holes,kind,front,h,roof}=block;
  const grades=p.map(v=>art.floor(...v)),low=Math.min(...grades)-.051;
  const y=Math.max(...grades)+.061,top=y+h;
  const school=kind==='college'||kind==='main',klr=kind==='rig'||kind==='line';
  const trim=klr?'#9b3530':['#477888','#4d6870','#42728c','#ab6841'][i%4];
  art.prism(p,low,top-low,school?'#f1e8d1':i%3?'#cfc7ac':'#dadbd0',school?'#c5bda7':sheets[i%5],holes);
  const outer=walls(art,p);
  if(school)return teachingWing(art,block,y,top,outer);
  if(kind==='hut'){
    const f=outer.reduce((a,b)=>a.length>b.length?a:b);
    if(f.length>.43)f.panel(.17,.83,y+.086,y+.29,steel,'glass');
    return;
  }
  if(roof)shed(art,roof,top+.003,i);
  else roofEdge(art,p,top+.025,trim,.052);
  for(const [j,f] of outer.entries()){
    const w=f.length;
    if(w<.45)continue;
    f.panel(0,1,top-.084,top,trim,'metal');
    if(j!==front){
      if(w<1)continue;
      const bays=Math.min(11,Math.ceil(w/1.25));
      for(let k=0;k<bays;k++){
        f.panel((k+.12)/bays,(k+.88)/bays,top-.277,top-.128,'#527587','glass');
        if(k)f.panel(k/bays-.026/w,k/bays+.026/w,y,top-.083,'#b4ae9f');
      }
      continue;
    }
    // Recessed loading doors and a continuous weather hood on the east apron.
    if(kind==='dispatch'||kind==='loop'){
      const count=kind==='dispatch'?7:3;
      f.ledge(.065,.935,y+.538,y+.594,.152,trim);
      f.panel(.05,.95,y+.644,top-.11,'#657779','metal');
      for(let bay=0;bay<count;bay++){
        const center=.5+(bay-(count-1)/2)*(kind==='dispatch'?.93:1.08)/w;
        const lo=center-.349/w,hi=center+.349/w;
        f.panel(lo,hi,y+.025,y+.51,black);
        f.panel(lo+.024/w,hi-.024/w,y+(bay%3===2?.23:.064),y+.493,'#929d9c','metal',.021);
        f.panel(lo,hi,top-.265,top-.136,'#34596c','glass',.023);
        for(const t of [lo,hi]){
          f.ledge(t-.018/w,t+.018/w,y+.02,y+.237,.054,'#efb531');
          f.panel(t-.019/w,t+.019/w,y+.253,y+.506,paper);
        }
      }
      continue;
    }
    const width=Math.min(.74,w*.78),lo=.5-width/(2*w),hi=1-lo;
    const lip=y+Math.min(.48,h*.67);
    f.panel(lo,hi,y,lip,black,'solid',.02);
    f.panel(lo+.022,hi-.022,y+(i%3===1?.13:.016),lip,'#778987','metal',.023);
    for(let k=1;k<5;k++)f.panel(lo+.022,hi-.022,lip-.058*k,lip-.058*k+.012,'#b3bcb9','metal',.026);
    f.ledge(lo-.023,hi+.023,lip+.006,lip+.046,.112,trim);
    for(const t of [lo,hi])f.panel(t-.018/w,t+.018/w,y,lip,'#dca64c','solid',.032);
    if(kind==='rig'){
      f.ledge(.456,.544,lip+.062,top-.024,.055,paper);
      facadeMark(f,'KLR',.5,top-.253,.434,.42,.075,'#ad2c2e',false,'KLR');
    }
  }
}

// Folded drilling mast, hydraulic rails, cab and outriggers on a parked carrier.
function carrier(art:SiteArt,x:number,z:number,turn:number){
  const q=yard(art,x,z,turn),y=q.grade(0,0)+.053;
  q.box(0,0,.33,1.23,.11,y+.066,black);
  q.box(0,.43,.36,.36,.25,y+.128,'#ca4835');
  q.box(0,.455,.365,.319,.096,y+.256,navy);
  q.box(0,-.14,.39,.71,.17,y+.157,'#df9235');
  for(const side of [-1,1]){
    for(const v of [-.44,-.24,.44])q.box(.17*side,v,.07,.139,.134,y,'#353d43');
    q.box(.082*side,.054,.027,1.64,.057,y+.401,steel);
    q.box(.184*side,-.517,.049,.087,.289,y,'#d19c44');
  }
  for(let j=0;j<8;j++)q.box(0,j*.21-.7,.148,.027,.038,y+.413,paper);
}

// A parked counterbalance lift occupies the last pallet position in
// longer marked bays. Keep the tines inside the loading apron.
function forklift(q:ReturnType<typeof yard>){
  const y=q.grade(0,.26)+.058;
  q.box(0,.296,.159,.235,.087,y+.034,'#eda336');
  q.box(0,.363,.167,.092,.04,y+.119,'#d68128');
  q.box(0,.263,.087,.08,.04,y+.119,black);
  q.box(0,.304,.087,.02,.072,y+.122,black);
  for(const side of [-1,1]){
    for(const v of [.206,.359]){
      q.box(side*.078,v,.039,.068,.078,y,black);
      q.box(side*.065,v,.014,.014,.113,y+.12,steel);
    }
    q.box(side*.051,.171,.018,.019,.246,y+.006,black);
    q.box(side*.051,.113,.018,.132,.013,y+.018,steel);
  }
  q.box(0,.17,.133,.021,.024,y+.208,steel);
  q.box(0,.278,.179,.191,.021,y+.23,'#efa632');
}

function grounds(art:SiteArt){
  // The parking aisle joins the entrance road between two banks of cars.
  art.grade([[257.49,-2146.52],[260.56,-2146.61],[259.77,-2142.81],[257.44,-2142.79]],.045,'#a69e8e');
  art.path([[259.34,-2147.82],[259.16,-2146.47],[258.6,-2143.12]],.566,.053,'#868783');
  art.grade([[246.31,-2122.31],[247.07,-2122.31],[247.12,-2121.05],[246.31,-2121.05]],.046,'#a69e8e');
  // Shaded arcade. Two piers frame the approach.
  const lobby=yard(art,251.06,-2146.24,-.039);
  const ground=lobby.grade(0,0)+.06;
  for(const u of [-.52,.52]){
    lobby.box(u,-.24,.066,.075,.33,ground,navy);
    lobby.box(u,-.24,.103,.111,.08,ground,paper);
  }
  lobby.box(0,-.2,1.22,.32,.048,ground+.321,navy);
  for(const [i,[x,z,w,d,a]] of plans.cmr.courts.entries()){
    const q=yard(art,x,z,a*Math.PI/180);
    if(!i){
      art.grade(q.rectangle(0,0,w,d),.04,'#cdb17e');
      art.grade(q.rectangle(0,0,.52,2.38),.054,'#e6cf9e');
      for(const v of [-1,1]){
        art.path([q.at(-.24,v),q.at(.24,v)],.018,.066,paper);
        for(const u of [-.035,0,.035])q.box(u,v,.014,.016,.082,q.grade(u,v)+.056,steel);
      }
      continue;
    }
    const lines=q.rectangle(0,0,w-.26,d-.28);
    art.grade(q.rectangle(0,0,w,d),.051,i===1?'#6998ae':'#b87851');
    art.path([...lines,lines[0]],.023,.067,paper);
    art.path([q.at(.13-w/2,0),q.at(w/2-.13,0)],.021,.067,paper);
    for(const side of [-1,1]){
      const v=side*(d/2-.13);
      if(i===1){
        const base=q.grade(0,v)+.06;
        q.box(0,v,.03,.03,.362,base,steel);
        q.box(0,v,.21,.037,.14,base+.293,paper);
        q.box(0,v-side*.057,.072,.093,.021,base+.301,'#ca5935');
      }else art.path([q.at(.13-w/2,v*.6),q.at(w/2-.13,v*.6)],.016,.069,paper);
    }
  }
  for(const [i,path] of plans.cmr.paths.entries())art.path(path as Ring,i<2?.717:.47,.059,'#d6c6a8');
}

function* district(art:SiteArt,key:keyof typeof plans){
  const site=plans[key] as unknown as District;
  const cmr=key==='cmr';
  for(const [i,{p,holes}] of site.pads.entries()){
    art.grade(p,.027,cmr?'#90a764':i%3?'#c7bdab':'#cfbfa5',holes);
    if(i%4===3)yield;
  }
  if(cmr)grounds(art);
  for(const {p,holes} of site.drive)art.grade(p,.043,'#aca99f',holes);
  yield;
  for(const [i,b] of site.blocks.entries()){
    build(art,b,i);
    if(i%3===2||cmr)yield;
  }
  yield* perimeter(art,site.walls);
  for(const [x,z,a] of site.gates){
    const q=yard(art,x,z,a);
    for(const u of [-.555,.555]){
      const y=q.grade(u,0)+.023;
      q.box(u,0,.154,.192,.47,y,cmr?'#af704b':steel);
      q.box(u,0,.175,.21,.047,y+.47,paper);
      poleLight(art,...q.at(u,0),.81);
    }
    if(cmr)q.box(0,0,1.34,.19,.107,q.grade(0,0)+.54,navy);
  }
  for(const [x,z,a] of site.racks)carrier(art,x,z,a);
  for(const [i,[x,z,a,l]] of site.parking.entries()){
    const q=yard(art,x,z,a);
    if(l===.5&&cmr){
      art.path([q.at(-.15,-.26),q.at(-.15,.26)],.012,.058,paper);
    }
    if(l>.5){
      art.grade(q.rectangle(0,0,.559,l),.046,'#a59988');
      for(const u of [-.254,.254])art.path([q.at(u,-l*.48),q.at(u,l*.48)],.017,.056,'#ebc46f');
    }
    if(!cmr&&l>1&&i%4===2){
      if(l>1.4)forklift(q);
      for(let j=0;j<(l>1.4?2:3);j++){
        const v=l>1.4?j*.286-.455:j*.286-.286,y=q.grade(0,v)+.052;
        q.box(0,v,.31,.241,.037,y,'#875837');
        q.box(0,v,.294,.22,.225,y+.037,'#ce9e63');
        q.box(0,v,.028,.225,.23,y+.037,'#eee0b8');
      }
    }else art.parkVehicle(!cmr&&l>=1?'truck':'car',x,z,q.turn+Math.PI/2,!cmr&&l>=1?Math.min(1.19,l-.09):.421,.067);
    if(i%12===11)yield;
  }
  for(const [i,[x,z,h]] of site.trees.entries()){
    art.tree(x,z,h,leaves[i%leaves.length],false,'canopy',.034);
    if(i%24===23)yield;
  }
}

export const freightBuilders=Object.fromEntries(
  (Object.keys(plans) as (keyof typeof plans)[]).map(key=>[`freight:${key}`,(art:SiteArt)=>district(art,key)]),
) as Record<FreightKey,(art:SiteArt)=>Generator<void>>;
