import { perimeter } from './campus-arrivals';
import { yard } from './heritage-district-kit';
import { facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import type { Ring, SiteArt } from './site-model-kit';
import type { YamjalBeltKey } from './yamjal-belt-places';
import plans from './yamjal-belt-plans.json';

// Surveyed outlines grouped by road-bounded plot. Gates, roof profiles,
// loading equipment and vegetation are illustrative, as are infill around
// the named points and the internal divisions between adjoining plots.
type Roof=[number,number,number,number,number];
type Hall={p:Ring;court?:Ring;h:number;front:number;roof?:Roof;main?:boolean};
type Plot={
  p:Ring;drive:Ring;w:number;gate:[number,number,number,number];fence:Ring;
  blocks:Hall[];trees:[number,number,number][];bays:[number,number,number,number][];
};
const paper='#f7f3dc',ink='#283c47',trim=['#aa4a39','#31748d','#3e6973','#4d617b','#617967'];
const leaves=['#477f3b','#467548','#628947','#4e8a57','#80a048'];
const cladding=['#d0d9dd','#e6dac6','#c9cfcb','#b7cbd2','#e1e1d5'];

// Repeated gable pairs with translucent roof bands. Only drawn on
// rectangular shells so the eaves cannot span an adjoining street.
function trusses(art:SiteArt,[x,z,w,d,a]:Roof,top:number,i:number){
  const q=yard(art,x,z,a),n=Math.max(1,Math.min(5,Math.round(d/3.1)));
  const pitch=d/n,rise=Math.min(.29,pitch*.14),half=w/2;
  const light=cladding[i%5],shade=cladding[(i+2)%5];
  for(let bay=0;bay<n;bay++){
    const v=(bay+.5)*pitch-d/2;
    for(const side of [-1,1]){
      const pt=(u:number,t:number,bias=0)=>q.point(u,v+side*t*pitch*.5,top+rise*(1-t)+bias);
      const sheet=(left:number,right:number,lo:number,hi:number,c:string,bias=0)=>{
        const panel=[pt(left,lo,bias),pt(left,hi,bias),pt(right,hi,bias),pt(right,lo,bias)];
        art.surface(side>0?panel:panel.reverse(),c);
      };
      sheet(-half,half,0,1,side>0?light:shade);
      const runs=Math.min(7,Math.floor(w/1.5));
      for(let k=1;k<runs;k++){
        const u=w*(k/runs-.5);
        sheet(u-.019,u+.019,.02,.98,'#93a6ac',.007);
        if(k%2)sheet(u+.08,u+.286,.24,.71,'#e9f6ec',.009);
      }
      const u=side*half;
      art.surface([q.point(u,v-pitch/2,top),q.point(u,v,top+rise),q.point(u,v+pitch/2,top)],light);
    }
    q.box(0,v,w,.067,.025,top+rise-.012,paper);
  }
}

function entrance(f:Wall,key:string,y:number,top:number){
  const cafe=key==='ahoy',school=key==='brookfield';
  const head=y+(cafe?.31:school?.29:.43);
  for(let bay=0;bay<6;bay++){
    f.panel((bay+.1)/6,(bay+.9)/6,y+.018,head,bay===3?'#163442':'#376071','glass');
  }
  f.ledge(.042,.958,head,head+.032,.168,cafe?'#b87a47':ink);
  if(school){
    f.ledge(.26,.74,head+.045,head+.16,.059,'#164b6b');
    facadeMark(f,'BROOKFIELD',.5,head+.105,Math.min(f.length*.4,1.02),.085,.079,paper,false);
  }else if(cafe){
    f.ledge(.09,.91,head+.048,top-.03,.04,'#513324');
    facadeMark(f,'AHOY RESTO',.5,top-.102,.83,.105,.063,paper);
  }else{
    f.ledge(.072,.928,top-.285,top-.032,.052,'#ffffff');
    facadeMark(f,'DELHIVERY',.5,top-.159,1.075,.181,.071,ink,false,'DELHIVERY');
  }
}

function block(art:SiteArt,b:Hall,key:string,s:number){
  const {low,high}=art.gradeRange(b.p),y=high+.046,top=y+b.h,tint=trim[s%5];
  const school=key==='brookfield'&&b.h>.95,cafe=key==='ahoy';
  art.prism(b.p,low-.034,top-low+.034,cafe?'#975e38':school?'#f1d5a5':cladding[s%5],'#bfc6c5',b.court?[b.court]:[]);
  if(b.roof)trusses(art,b.roof,top,s);
  else if(b.h>.49)roofEdge(art,b.p,top+.029,cafe?'#66482c':paper,.055);
  if(b.court)roofEdge(art,b.court,top+.023,paper,.05);
  const faces=walls(art,b.p);
  if(b.court)faces.push(...walls(art,b.court,true));
  for(const [i,f] of faces.entries()){
    const w=f.length;
    if(w<.32)continue;
    if(school){
      const count=Math.max(1,Math.round(w/.49)),levels=Math.round(b.h/.4);
      for(let floor=0;floor<levels;floor++){
        if(!floor&&b.main&&i===b.front)continue;
        const base=y+floor*b.h/levels;
        f.ledge(0,1,base+.315,base+.349,.045,paper);
        for(let k=0;k<count;k++){
          f.panel((k+.14)/count,(k+.86)/count,base+.092,base+.30,'#31546a','glass');
        }
      }
    }
    if(b.main&&i===b.front){
      entrance(f,key,y,top);
      continue;
    }
    if(school)continue;
    if(cafe){
      const count=Math.ceil(w/.36);
      for(let k=0;k<count;k++)f.panel((k+.12)/count,(k+.88)/count,y+.105,top-.12,'#293f42','glass');
      continue;
    }
    if(b.h<.52){
      if(i===b.front){
        f.panel(.24,.76,y+.014,top-.057,ink);
        f.ledge(.19,.81,top-.06,top-.038,.049,tint);
      }else if(w>.54){
        f.panel(.19,.81,y+b.h*.47,top-.046,'#416271','glass');
        f.panel(.486,.514,y+b.h*.47,top-.046,ink,'metal',.017);
      }
      continue;
    }
    f.panel(0,1,top-.082,top,tint);
    f.panel(0,1,y,y+.054,'#8f9087');
    // Tie the end cladding to the ridge, with downpipes along long returns.
    const span=Math.ceil(w/1.46);
    for(let j=1;j<span&&i!==b.front;j++){
      const t=j/span;
      f.ledge(t-.012/w,t+.012/w,y+.033,top-.054,.027,'#85959a');
    }
    if(b.roof&&i===b.front)f.ledge(.008,.992,top-.069,top-.034,.047,paper);
    if(i!==b.front){
      const windows=Math.min(10,Math.ceil(w/1.14));
      for(let bay=0;bay<windows;bay++)f.panel((bay+.11)/windows,(bay+.89)/windows,top-.226,top-.117,'#527989','glass');
      continue;
    }
    const docks=Math.min(8,Math.max(1,Math.floor(w/1.3))),head=y+Math.min(.48,b.h*.62);
    f.ledge(.056,.944,head,head+.048,.118,tint);
    for(let k=0;k<docks;k++){
      const mid=(k+.5)/docks,half=Math.min(.33/docks,.367/w),a=mid-half,c=mid+half;
      f.panel(a,c,y+.01,head,ink);
      const bottom=y+((s+k)%3?.04:.155);
      f.panel(a+.022/w,c-.022/w,bottom,head,'#788b94','metal',.019);
      for(let j=1;j<=3;j++){
        const band=bottom+j*(head-bottom)/4;
        f.panel(a+.022/w,c-.022/w,band,band+.013,'#b6c2bf','metal',.023);
      }
      for(const t of [a,c])f.ledge(t-.021/w,t+.021/w,y,y+.17,.048,'#f0bd48');
    }
  }
}

function* district(art:SiteArt,key:keyof typeof plans){
  const plots=plans[key] as unknown as Plot[];
  for(const plot of plots){
    const {p,drive,w,fence,gate:[x,z,turn,half]}=plot;
    const academy=key==='brookfield';
    art.grade(p,.031,academy?'#95ad6e':key==='ahoy'?'#cfb38e':'#c2b7a4');
    art.path(drive,w,.049,'#8d8780');
    if(academy){
      art.path([[318.375,-1825.76],[318.53,-1826.14],[320.42,-1826.25],[320.776,-1826.73]],.325,.048,'#e5cba2');
      const field=yard(art,317.34,-1828.99,.201);
      // Rounded running track to the west of the open-court classroom block.
      const lane:Ring=[];
      for(const s of [1,-1])for(let i=0;i<=12;i++){
        const a=i*Math.PI/12;
        lane.push(field.at(s*1.17*Math.cos(a),s*(.76+1.17*Math.sin(a))));
      }
      art.grade(lane,.045,'#ae7f59');
      art.grade(lane.map(([x,z])=>[317.34+(x-317.34)*.8,-1828.99+(z+1828.99)*.86]),.055,'#a3b263');
      for(const scale of [.91,.96]){
        const line:Ring=lane.map(([x,z])=>[317.34+(x-317.34)*scale,-1828.99+(z+1828.99)*scale]);
        art.path([...line,line[0]],.013,.063,'#fbe5c8');
      }
    }else if(key==='delhivery'){
      art.path([[516.393,-2019.173],[515.62,-2020.136]],.37,.048,'#a3a297');
    }
    yield;
    const seed=Math.abs(Math.round(x+z));
    for(const [i,b] of plot.blocks.entries()){
      block(art,b,key,seed+i);
      if(i%3===2||b.roof)yield;
    }
    yield* perimeter(art,[fence],ink);
    const q=yard(art,x,z,turn);
    for(const u of [-half,half]){
      const ground=q.grade(u,0)+.027;
      q.box(u,0,.125,.133,.38,ground,academy?'#bd6847':ink);
      q.box(u,0,.143,.145,.034,ground+.38,paper);
      q.box(u,0,.062,.064,.052,ground+.414,'#fff2b4','lamp');
    }
    if(key!=='ahoy')poleLight(art,...q.at(half+.15,0),.86);
    for(const [i,[a,b,heading,l]] of plot.bays.entries()){
      const dock=yard(art,a,b,heading),truck=l>1;
      const width=truck?.51:.312;
      art.grade(dock.rectangle(0,0,l,width),.045,'#a49e8d');
      for(const side of [-width/2,width/2]){
        art.path([dock.at(-l*.48,side),dock.at(l*.48,side)],.015,.056,truck?'#f3cb73':paper);
      }
      if(truck&&(seed+i)%4===2){
        for(const offset of [-.375,0,.375]){
          const base=dock.grade(offset,0)+.052;
          dock.box(offset,0,.322,.29,.044,base,'#7c5f49');
          dock.box(offset,0,.285,.25,.226,base+.044,'#c8955c');
          dock.box(offset,0,.02,.256,.232,base+.044,paper);
        }
      }else art.parkVehicle(truck?'truck':'car',a,b,heading,truck?1.028:.422,.071);
    }
    for(const [i,[a,b,h]] of plot.trees.entries()){
      art.tree(a,b,h,leaves[(i+seed)%leaves.length],false,'canopy',.037);
      if(i%16===15)yield;
    }
  }
}

export const yamjalBeltBuilders=Object.fromEntries(
  (Object.keys(plans) as (keyof typeof plans)[]).map(key=>[`yamjal-belt:${key}`,(art:SiteArt)=>district(art,key)]),
) as Record<YamjalBeltKey,(art:SiteArt)=>Generator<void>>;
