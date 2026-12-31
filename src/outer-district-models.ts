import type { CitySite } from './city-site-places';
import type { DistrictKey } from './outer-district-places';
import type { MapPoint } from './transit-data';
import type { Ring, SiteArt } from './site-model-kit';
import type { SiteCoverage } from './site-detail-fade';
import { yard } from './heritage-district-kit';
import { buildFrontage } from './landmark-boundaries';
import { block, curtain, lettering, nightEntry } from './streetscape-model-kit';
import { poleLight, roofEdge, walls } from './hitec-facade';
import { space, type Space } from './precinct-grounds';
import { bus } from './bus-models';
import { createPedestrians } from './site-pedestrians';
import plan from './outer-district-plan.json';

type Location = keyof typeof plan;
type Building = { panels?:Ring[]; p:Ring; holes:Ring[]; levels:number; title:string; front:MapPoint; core:[number,number,number] };
type Grounds = {
  boundary:Ring; walls:Ring[]; blocks:Building[]; lanes:{p:Ring;width:number}[];
  features:Space[]; trees:[number,number,number][];
};
// Map units, east and south. The water polygons and public streets remain owned by the base map.
const survey=plan as unknown as Record<Location,Grounds>;
const paint={
  singapore:['#e6d8be','#b27858'],nmrec:['#e0d3b2','#944f3b'],nird:['#e1cfac','#a55839'],
  incois:['#e1e5de','#487a87'],mist:['#e4d2b5','#98563f'],drk:['#e6d9bf','#ad6245'],
  nrcm:['#d6c5a1','#844a35'],bandlaguda:['#cfbfa0','#975546'],hakimpet:['#cac3ad','#3c736d'],
  shamshabad:['#e7deca','#406b77'],
};
function* building(art:SiteArt,key:keyof typeof paint,part:Building,i:number){
  const {p,holes,levels,title,front,core:[x,z,r]}=part;
  const gandhi=key==='nird'&&title==='MAHATMA GANDHI BLOCK';
  const auditorium=key==='nird'&&title==='VIKAS AUDITORIUM';
  const [wall,trim]=gandhi?['#f4dfa0','#384744']:auditorium?['#cfaa88','#884831']:paint[key];
  const flat=key==='singapore',ocean=key==='incois';
  const cottage=key==='nird'&&levels===1;
  const shed=key==='bandlaguda'||key==='hakimpet';
  const h=.23+levels*(flat?.32:shed?.51:.39);
  const outer=block(art,{p,h,holes},wall,cottage?i%3?'#b07655':'#876055':shed?'#9da8a6':'#c6c2b4',front);
  const {grade,top,faces,front:face,axis}=outer;
  const q=yard(art,x,z,-axis.angle);
  if(!cottage)roofEdge(art,p,top+.034,'#eee6d2',.064);
  if(!flat&&!auditorium&&levels>1){
    yield* curtain(outer,levels-1,{band:ocean?'ribbon':'punched',colors:['#385563','#5b7478','#34494d'],frame:wall,pitch:.49},.485,.104);
  }
  for(const f of faces){
    if(f.length<.32)continue;
    if(auditorium&&f!==face){
      f.ledge(.01,.99,top-.114,top-.048,.063,'#e8d7bc');
      const n=Math.ceil(f.length/.4);
      for(let i=0;i<n;i++){
        const t=(i+.5)/n;
        f.ledge(t-.058/n,t+.058/n,grade+.08,top-.12,.046,trim);
        f.panel(t+.098/n,t+.38/n,top-.39,top-.18,'#344d50','glass');
      }
      continue;
    }
    if(shed){
      const bays=Math.max(1,Math.floor(f.length/.67));
      for(let j=0;j<bays;j++){
        const a=(j+.08)/bays,b=(j+.92)/bays;
        f.panel(a,b,grade+.07,top-.16,j%3?'#435456':'#6c7772','metal',.017);
        f.ledge(a,b,top-.17,top-.13,.08,trim);
      }
      continue;
    }
    f.panel(.063,.937,grade+.11,grade+.408,'#3b5151','glass',.018);
    if(cottage){
      if(f===face)f.ledge(.14,.86,grade+.397,grade+.44,.12,'#eed7af');
      continue;
    }
    if(flat&&levels>1){
      // Recessed window stacks and paired projecting balconies on the long elevations.
      const count=Math.max(1,Math.floor(f.length/.69));
      for(let j=0;j<count;j++){
        const a=(j+.12)/count,b=(j+.88)/count;
        f.panel(a,b,grade+.54,top-.103,j%3?'#47636b':'#385359','glass',.016);
        if(j%3===1)f.panel(a,b,grade+.59,grade+.78,'#ffd998','window-light',.021);
      }
      for(let j=0;j<levels-1;j++){
        const y=grade+.49+j*.32;
        f.panel(0,1,y,y+.093,wall,'solid',.027);
        if(f.length>2.6)for(const a of [.11,.63]){
          f.ledge(a,a+.26,y,y+.052,.107,trim);
          f.panel(a,a+.26,y+.053,y+.129,'#d9cdb9','metal',.103);
        }
      }
    }else if(f.length>1.44){
      const count=Math.ceil(f.length/.88);
      for(let j=1;j<count;j++)f.ledge(j/count-.009,j/count+.009,grade+.07,top-.02,.052,trim);
      f.ledge(.01,.99,grade+.414,grade+.46,.085,trim);
    }
  }
  for(const hole of holes){
    roofEdge(art,hole,top+.034,'#e9deca',.064);
    for(const f of walls(art,hole)){
      for(let j=0;j<levels;j++){
        const y=grade+.14+j*.39;
        f.panel(.04,.96,y,y+.218,'#3d6069','glass',.022);
      }
    }
    art.grade(hole,.057,'#89a067');
    const cx=hole.reduce((sum,p)=>sum+p[0],0)/hole.length;
    const cz=hole.reduce((sum,p)=>sum+p[1],0)/hole.length;
    art.tree(cx,cz,1.04,'#59834b',true);
    poleLight(art,cx+.44,cz,.3);
  }
  // The central glazed bay, cream wings and landscaped roundabout are
  // visible in NIRDPR’s own photographs of Mahatma Gandhi Block.
  // https://nirdpr.org.in/NIRD_Docs/newsletters/jan17.pdf
  if(gandhi){
    face.ledge(.305,.695,grade+.028,top+.097,.096,'#f6ebcc');
    face.panel(.329,.671,grade+.038,top+.065,'#233f48','glass',.105);
    for(const t of [.33,.413,.5,.587,.67])
      face.panel(t-.004,t+.004,grade+.044,top+.069,'#a8b6ae','metal',.118);
    const [cx,,cz]=face.point(.5,0,.121),entry=yard(art,cx,cz,Math.atan2(-face.nx,face.nz));
    const floor=entry.grade(0,0);
    for(let i=0;i<3;i++)
      entry.box(0,.28-i*.08,1.49-i*.107,.145,.036+i*.033,floor+.014,'#d6b58c');
    for(const side of [-1,1]){
      const [a,b]=entry.at(side*1.093,.271);
      art.tree(a,b,.77,'#467544',true,'canopy');
    }
    const plaza=yard(art,-657.42,1028.22,.61),base=plaza.grade(0,0);
    art.grade(plaza.rectangle(0,0,.93,.92),.054,'#b4684a');
    art.cylinder(-657.42,1028.22,.339,.083,base+.041,'#e6ddbe',18);
    plaza.box(0,0,.304,.303,.235,base+.123,'#4d5851');
    art.cylinder(-657.42,1028.22,.097,.171,base+.358,'#96704a',12,.064);
    art.ellipsoid(-657.42,1028.22,base+.553,.049,.058,.054,'#aa8156');
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5;
      art.ellipsoid(...plaza.at(.29*Math.cos(a),.29*Math.sin(a)),base+.15,.078,.069,.07,j%3?'#49723b':'#d68a42');
    }
  }
  if(title){
    const y=nightEntry(art,face,trim,gandhi?.39:auditorium?.36:.25,.57);
    if(gandhi){
      face.panel(.397,.603,y+.109,y+.37,'#557986','glass',.125);
      for(const t of [.398,.5,.602])face.panel(t-.004,t+.004,y+.11,y+.37,'#e7dec4','metal',.135);
    }
    const projection=title==='DRK'?.45:.215;
    face.ledge(.04,.96,y+.48,y+.676,projection,trim);
    lettering(face,title,y+.576,'#fff5d5',.032,.5,projection+.008);
    const [a,,b]=face.point(.5,0,.17);
    art.glow(a,b,y+.41,1.4,1.6);
  }
  if(ocean&&title){
    art.cylinder(x,z,.73,.17,top,'#839599',24);
    for(let j=0;j<8;j++){
      const radius=(n:number)=>.68*Math.sqrt(1-(n/8)**2);
      art.cylinder(x,z,radius(j),.085,top+.17+.085*j,'#eef2eb',24,radius(j+1));
    }
  }else if(part.panels){
    for(const p of part.panels)art.prism(p,top+.012,.056,'#a7afaa','#3c5362',[],'metal');
  }else if(auditorium){
    for(let j=-2;j<=2;j++){
      const u=j*.168*axis.w;
      art.box(...axis.at(u,0),.048,axis.d*.88,.057,top+.012,'#cac2b4',axis.angle);
    }
  }else if(!cottage&&r>.31){
    const size=Math.min(r,1.21);
    q.box(0,0,size*.88,size*.83,.14,top,'#ada894');
    if(flat)for(const u of [-.22,.22])art.cylinder(...q.at(u*size,0),.125*size,.173,top+.14,'#596163',8);
    else for(let j=-1;j<=1;j++)q.box(j*.26*size,0,.235*size,.69*size,.047,top+.14,'#415666','glass');
  }
  yield;
}

function amenity(art:SiteArt,f:Space){
  const {at:[x,z],turn,w,d,kind}=f;
  const q=yard(art,x,z,turn);
  if(kind==='fleet'){
    const n=Math.floor(w/.427);
    for(let j=0;j<n;j++){
      const u=(j+.5)*w/n-w/2;
      art.path([q.at(u-.2,-d*.47),q.at(u-.2,d*.47)],.018,.084,'#eae0c4');
      art.path([q.at(u-.2,-d*.47),q.at(u+.2,-d*.47)],.018,.084,'#eae0c4');
      if(j%6!==4)bus(art,...q.at(u,0),turn+Math.PI/2,j,q.grade(u,0)+.092);
    }
  }else if(kind==='shelter'||kind==='seat'){
    const y=q.grade(0,0)+.043;
    for(const s of [-1,1])q.box(s*w*.41,0,.034,.061,.084,y,'#65564a');
    q.box(0,0,w,.096,.031,y+.067,'#976943');
    q.box(0,-.05,w,.018,.112,y+.09,'#825a42');
    if(kind==='seat')poleLight(art,...q.at(.36,0),.45);
    else{
      for(const u of [-.44,0,.44])q.box(w*u,-.085,.037,.05,.43,y,'#58686a');
      q.box(0,0,w,d,.047,y+.43,'#3f7c87');
      q.box(0,.12,w,.054,.02,y+.408,'#ffeac3','lamp');
      art.glow(x,z,y+.39,1.77,1.23);
    }
  }else space(art,f);
}

function* district(art:SiteArt,key:Location){
  const {boundary,lanes,features,trees,walls:edges,blocks}=survey[key];
  const depot=key==='bandlaguda'||key==='hakimpet'||key==='shamshabad';
  if(boundary.length)art.grade(boundary,.021,depot?'#98958b':key==='singapore'?'#a4a879':'#899c68');
  yield* buildFrontage(art,edges,{masonry:depot?'#ac8671':'#b5a588',cap:'#ded5bc',iron:'#415853',
    base:depot?.183:.148,rail:.081,pitch:1.37,picketSpacing:.24});
  for(const run of edges)for(const [x,z] of [run[0],run[run.length-1]]){
    const y=art.floor(x,z);
    art.box(x,z,.14,.14,.32,y,'#9f8c71');
    art.box(x,z,.163,.163,.035,y+.32,'#f3e0b5',0,'lamp');
  }
  for(const {p,width} of lanes){
    art.path(p,width+.074,.034,'#bfb495');
    art.path(p,width,.044,width<.35?'#d2be9d':'#797e7c');
  }
  for(const feature of features){
    amenity(art,feature);
    yield;
  }
  if(key!=='palle'&&key!=='kuntloor'){
    for(const [i,part] of blocks.entries())yield* building(art,key,part,i);
  }
  for(const [i,[x,z,h]] of trees.entries()){
    art.tree(x,z,h,['#456943','#547655','#71934f','#577845','#849455'][i%5],i%19===2);
    if(i%13===0){
      if(boundary.length)poleLight(art,x+.156,z,depot?.59:.41);
      yield;
    }
  }
}

export function districtActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  const data=survey[site.key.slice('outlying:'.length) as Location];
  const routes=data.lanes.filter(l=>l.width<.35&&l.p.length>2).slice(0,4)
    .map(({p})=>({path:p,count:3,offset:.058,speed:.116}));
  if(routes.length)return createPedestrians(art,site.center,coverage,routes);
}

export const districtBuilders=Object.fromEntries((Object.keys(survey) as Location[])
  .map(key=>['outlying:'+key,(art:SiteArt)=>district(art,key)])) as Record<DistrictKey,(art:SiteArt)=>Generator>;
