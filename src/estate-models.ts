import type { EstateKey } from './estate-places';
import { gate, perimeter, shuttleBay } from './campus-arrivals';
import { garden, parking, promenade } from './campus-landscape';
import { yard } from './heritage-district-kit';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word } from './hitec-facade';
import { along, bench, railings } from './southeast-art';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import plans from './estate-plans.json';

// Colours, storeys and plantings are approximations. Coordinates are in 10 m map units.
// Keep the courtyard rings open all the way through the roof and base.
const skins={
  lab:['#ded8bf','#6b8782','#40665e'], academy:['#d3ba9c','#506f79','#935540'],
  admin:['#d7b798','#597d80','#914e3d'], training:['#d9c6aa','#647b79','#a2694d'],
  hostel:['#c7ac8e','#687474','#99583e'], shed:['#c0c1b4','#576668','#6b8287'],
  office:['#a8aaa2','#46718a','#395868'], sports:['#d0c7ae','#487573','#517570'],
};
type Wing={panels?:Ring[];p:Ring;holes:Ring[];core:[number,number,number];levels:number;h:number;
  style:keyof typeof skins;front:MapPoint;title:string};
type Plan={
  pool?:Ring;lawns:Ring[][];blocks:Wing[];walls:Ring[];gates:[number,number,number,number,string][];
  walks:Ring[];bays:[number,number,number,number,number][];trees:Ring;
  furniture:[number,number,number,number][];bank:Ring[];rail:Ring[];
  gardens:[number,number,number,number,number][];
};
const cream='#eee2cb';
function* wing(art:SiteArt,{p,holes,core,levels,h,style,front,title,panels}:Wing){
  const [stone,glass,accent]=panels?['#e7e4d9','#45616c','#8b513f']:skins[style],office=style==='office',lab=style==='lab';
  const ground=p.map(([x,z])=>art.floor(x,z));
  const low=Math.min(...ground)-.05,y=Math.max(...ground)+.09,top=y+h,step=h/levels;
  art.prism(p,low,y-low,'#948c7d','#b8b09d',holes);
  art.prism(p,y,h,stone,style==='shed'?accent:'#c4bfae',holes);
  const outer=walls(art,p),main=edgeFacing(outer,...front);
  const faces=[...outer,...holes.flatMap(r=>walls(art,r,true))];
  for(const [i,f] of faces.entries()){
    if(f.length<.26)continue;
    const count=Math.ceil(f.length/(office?.47:.56));
    for(let j=0;j<levels;j++){
      const base=y+j*step;
      if(f.length>.6)f.ledge(.008,.992,base+step*.89,base+step*.98,office?.053:.037,office?stone:cream);
      for(let k=0;k<count;k++){
        const gap=office?.036:style==='hostel'?.21:.135;
        const from=(k+gap)/count,to=(k+1-gap)/count;
        const lit=(i*5+j*7+k*3)%17===2;
        f.panel(from,to,base+step*(office?.09:.25),base+step*.81,lit?'#ffc580':glass,lit?'window-light':'glass',.014);
        if(!office&&count>1)f.panel(from,to,base+step*.18,base+step*.24,accent,'solid',.018);
      }
    }
    if(f.length>1.25)for(let k=1;k<count;k+=office?3:2){
      const hw=.021/f.length;
      f.ledge(k/count-hw,k/count+hw,y+.01,top,office?.092:.064,lab?accent:cream);
    }
    if(i%6===5)yield;
  }
  roofEdge(art,p,top+.026,cream,.055);
  for(const hole of holes)roofEdge(art,hole,top+.026,cream,.055);
  const [x,z,r]=core;
  if(panels){
    for(const row of panels)art.prism(row,top+.01,.054,'#a6aaa5','#425864',[],'metal');
    for(const hole of holes){
      art.grade(hole,.046,'#769450');
      art.path([...hole,hole[0]],.171,.061,'#d2c29f');
    }
  }else if(style!=='shed'){
    const q=yard(art,x,z,Math.atan2(main.nz,main.nx)+Math.PI/2);
    equipment(art,frame(q.rectangle(0,0,r*1.32,r*.84)),0,0,r*1.32,r*.84,top+.005,.16);
  }
  if(style==='academy'){
    const f=frame(p);
    // Two daylight strips flank the maintenance spine of the long training block.
    for(const side of [-1,1])for(let i=-2;i<=2;i++){
      const [a,b]=f.at(i*f.w*.166,side*f.d*.245);
      art.box(a,b,f.w*.144,f.d*.15,.052,top+.006,cream,f.angle);
      art.box(a,b,f.w*.137,f.d*.139,.024,top+.058,'#718a91',f.angle,'glass');
    }
  }
  if(title){
    const width=Math.min(1.6,main.length*.84),d=width*.5/main.length;
    main.ledge(.5-d,.5+d,y+.42,y+.49,.29,cream);
    main.panel(.5-d*.54,.5+d*.54,y,y+.41,'#2d5156','glass',.083);
    main.ledge(.5-d,.5+d,top-.23,top+.035,.086,accent);
    word(main,title,.5,top-.095,Math.min(.033,width/(title.length*4.7)),cream,false,.096,'lamp');
    for(const t of [.5-d*.88,.5+d*.88]){
      const [a,,b]=main.point(t,y,.218),base=art.floor(a,b);
      art.box(a,b,.055,.055,y+.43-base,base,cream);
    }
    const [a,,b]=main.point(.5,y,.17);
    art.glow(a,b,y+.36,1.7,1.7);
  }
  yield;
}

function* shoreline(art:SiteArt,plan:Plan){
  // A narrow, terrain-following revetment on the dry side of the existing water mesh.
  for(const line of plan.bank){
    art.path(line,.32,.035,'#929478');
    along(line,.57,([x,z],a,i)=>{
      const y=art.floor(x,z);
      art.rock(x,z,.11+i%3*.019,.118,y+.015,i%3?'#8d896f':'#a5997f',a);
      if(i%3===1)for(let k=-1;k<=1;k++){
        const u=x+.052*k*Math.cos(a),v=z+.052*k*Math.sin(a);
        art.beam([u,y+.038,v],[u+.042*k,y+.18+.03*k,v+.04],.024,'#788548');
      }
    });
    yield;
  }
  for(const line of plan.rail){
    railings(art,line,.146,'#536962');
    yield;
  }
}

function playingField(art:SiteArt,x:number,z:number,turn:number,w:number,d:number){
  const q=yard(art,x,z,turn);
  art.grade(q.rectangle(0,0,w,d),.054,'#53765b');
  const p=q.rectangle(0,0,w-.22,d-.22);
  art.path([...p,p[0]],.024,.068,cream);
  art.path([q.at(0,-d/2+.11),q.at(0,d/2-.11)],.025,.068,cream);
  const circle=oval(x,z,.32,.32,20);
  art.path([...circle,circle[0]],.019,.069,cream);
  for(const u of [w/2-.11,.11-w/2]){
    const y=q.grade(u,0);
    for(const v of [-.3,.3])q.box(u,v,.025,.025,.28,y+.05,cream);
    q.box(u,0,.025,.63,.025,y+.33,cream);
  }
}

// The academic court has curved terracotta tiers facing the lawn.
// https://www.manage.gov.in/pgdmabm/Recruiters%27%20Guide%20-%202023-24.pdf
function manageGrounds(art:SiteArt,pool:Ring){
  const q=yard(art,-554.77,1074.63,-.27);
  const y=q.grade(0,0)+.059;
  const arc=(radius:number)=>Array.from({length:19},(_,j)=>{
    const a=(j/18-.5)*Math.PI;
    return q.at(radius*Math.cos(a),radius*Math.sin(a));
  });
  for(let i=0;i<5;i++){
    const r=.41+i*.101;
    art.prism([...arc(r+.1),...arc(r).reverse()],y-.06,.101+i*.041,'#9a493e',i%2?'#d79780':'#c47d66');
  }
  for(const u of [-1.16,1.55]){
    const [x,z]=q.at(u,.04);
    const grade=art.floor(x,z);
    art.cylinder(x,z,.172,.137,grade+.049,'#a85e44',12,.21);
    art.cylinder(x,z,.221,.036,grade+.186,'#d89c74',12);
    art.rock(x,z,.186,.192,grade+.227,'#568344',u);
  }
  const base=Math.max(...pool.map(p=>art.floor(...p)))+.075;
  const foot=Math.min(...pool.map(p=>art.floor(...p)))-.026;
  art.prism(pool,foot,base-foot,'#bcb29c','#e7dfcc');
  const [a,b,c,d]=pool;
  const at=(u:number,v:number,h=0):[number,number,number]=>{
    const coord=(i:number)=>((1-u)*a[i]+u*d[i])*(1-v)+((1-u)*b[i]+u*c[i])*v;
    return [coord(0),base+.008+h,coord(1)];
  };
  art.surface([at(.046,.074),at(.046,.926),at(.954,.926),at(.954,.074)],'#41a5b5','glass');
  for(const v of [.29,.5,.71]){
    art.beam(at(.05,v,.007),at(.95,v,.007),.011,'#f6e8c9');
    for(const u of [.09,.91])art.beam(at(u,v,.009),at(u+(u<.5?.082:-.082),v,.009),.015,'#bd5140');
  }
  for(const v of [.168,.383,.62,.837]){
    art.beam(at(.04,v,.017),at(.04,v,.092),.037,'#dbd8cb');
    art.beam(at(.04,v-.035,.096),at(.04,v+.035,.096),.057,'#f5eee1');
  }
}

export function* buildEstate(art:SiteArt,key:keyof typeof plans){
  const plan=plans[key] as unknown as Plan;
  for(const [i,[outline,...holes]] of plan.lawns.entries()){
    art.grade(outline,.019,i%3===0?'#829c62':'#899e6b',holes);
    if(i%5===4)yield;
  }
  for(const part of plan.blocks)yield* wing(art,part);
  if(plan.pool)manageGrounds(art,plan.pool);
  yield* perimeter(art,plan.walls);
  for(const row of plan.gates)gate(art,...row);
  for(const [x,z,a,n,kind] of plan.bays){
    if(kind===2)shuttleBay(art,x,z,a,n);
    else parking(art,x,z,a,n,kind===1);
    yield;
  }
  for(const [x,z,a,w,d] of plan.gardens){
    if(key==='infosys'&&d>2.9)playingField(art,x,z,a,w,d);
    else garden(art,x,z,a,w,d,Math.max(2,Math.floor(w/1.04)));
  }
  yield* shoreline(art,plan);
  for(const path of plan.walks)promenade(art,path);
  for(const [x,z,a,kind] of plan.furniture){
    if(kind===0)poleLight(art,x,z,.51);
    else if(kind===1){
      art.grade(yard(art,x,z,a).rectangle(0,0,.36,.2),.101,'#bfac92');
      bench(art,x,z,a);
    }else art.rock(x,z,.124,.136,art.floor(x,z)+.043,'#67854a',a);
  }
  const foliage=['#426d4a','#789554','#497656','#678744','#546f46'];
  for(const [i,[x,z]] of plan.trees.entries()){
    const height=.7+(i*7%11)*.018;
    art.grade(oval(x,z,.31,.28,8),.026,'#829762');
    if(i%3===1){
      const a=i*2.4,u=x+.214*Math.cos(a),v=z+.214*Math.sin(a);
      art.rock(u,v,.108,.136,art.floor(u,v)+.062,i%5?'#607f46':'#b26553',a);
    }
    art.tree(x,z,height,foliage[i%5],!plan.bank.length&&i%13===4,'canopy');
    if(i%20===19)yield;
  }
}

export const estateBuilders:Record<EstateKey,(art:SiteArt)=>Generator>={
  'estate:nac':art=>buildEstate(art,'nac'),
  'estate:niper':art=>buildEstate(art,'niper'),
  'estate:manage':art=>buildEstate(art,'manage'),
  'estate:gopan':art=>buildEstate(art,'gopan'),
  'estate:hatim':art=>buildEstate(art,'hatim'),
};

