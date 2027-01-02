import { frame, rectangularPad, type Ring, type SiteArt } from './site-model-kit';
import { equipment, facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { builders as james } from './ranigunj-james';
import { builders as moksh } from './ranigunj-moksh';
import { builders as tank } from './ranigunj-tank';

import type { CitySite } from './city-site-places';
import { displayBike, galleryShell } from './motorcycle-gallery';
import { addDealerDisplay } from './dealer-display';
import type { SiteCoverage } from './site-detail-fade';
import type { Group } from 'three';

const soham:Ring=[[242.167,-271.999],[243.901,-271.786],[243.526,-269.081],[241.78,-269.306]];
const hondaSlots=[.403,.549,.827];

export async function addDetails(model:Group,art:SiteArt,coverage:SiteCoverage,signal:AbortSignal,site:CitySite){
  if(site.id!=='fortune-honda-ranigunj')return;
  const f=walls(art,soham)[1],y=art.gradeRange(soham).high+.066;
  addDealerDisplay(model,coverage,signal,'showroom-honda',hondaSlots.map((t,i)=>{
    const [x,,z]=f.point(t,y,-.133);
    return {x,y,z,turn:bikeTurn(f,i),paint:i===1?'#333846':'#cc1b2f'};
  }));
}

function bikeTurn(f:Wall,i:number){
  return Math.atan2(f.nx,f.nz)+(i%2?Math.PI+.42:-.48);
}

// The two shops have separate returns, door leaves, lights and display plinths.
// Keep the full vehicle depth behind the glass, clear of the street parking.
function showroom(f:Wall,y:number,from:number,to:number,door:number,yamaha:boolean){
  const {art}=f,angle=Math.atan2(f.nx,f.nz),accent=yamaha?'#2a4da9':'#c91b2c';
  const box=(t:number,d:number,w:number,depth:number,base:number,h:number,col:string,lit=false)=>{
    const [x,,z]=f.point(t,y,d);
    art.box(x,z,w,depth,h,y+base,col,angle,lit?'lamp':'solid');
  };
  const length=(to-from)*f.length,mid=(from+to)*.5;
  box(mid,-.21,length,.42,-.025,.026,'#c5ced2');
  box(mid,-.21,length,.42,.275,.019,stone);
  box(mid,-.398,length,.019,0,.28,'#bec6ce');
  box(mid,-.385,length,.017,.08,.112,accent);
  for(const t of [from,to])box(t,-.207,.024,.43,0,.29,'#57616c');
  const xDoor=.112/f.length;
  const panes=[from,(from+door-xDoor)*.5,door-xDoor,door,door+xDoor,(door+xDoor+to)*.5,to];
  for(let j=0;j<panes.length;j++){
    const t=panes[j],next=panes[j+1];
    box(t,0,.011,.029,0,.281,steel);
    if(next===undefined)break;
    const a=t+.002,b=next-.002;
    art.surface([f.point(a,y,.005),f.point(b,y,.005),f.point(b,y+.276,.005),f.point(a,y+.276,.005)],'#a7d6e3','roof-glazing');
    const w=(b-a)*f.length,c=(a+b)*.5;
    box(c,-.09,w*.83,.022,.262,.008,'#fff5d6',true);
    if(j===2||j===3)continue;
    box(c,0,w,.026,0,.012,ink);
    box(c,.009,w,.006,.211,.005,'#deeaf3');
  }
  for(const dx of [-.022,.022])box(door+dx/f.length,.021,.009,.014,.091,.066,white);
  box(door,-.091,.216,.174,.001,.005,ink);
  box(door,.041,.27,.084,-.022,.023,stone);
  for(const [i,t] of (yamaha?[.079,.249]:hondaSlots).entries()){
    const [x,,z]=f.point(t,y,-.133);
    box(t,-.133,.269,.207,.001,.015,'#f3ebda',true);
    box(t,-.026,.269,.008,.002,.012,accent);
    if(yamaha)displayBike(art,x,z,y+.016,bikeTurn(f,i),i?'mt15':'r15',i?'#21c9c4':'#244adb');
  }
  const [x,,z]=f.point(door,y);
  art.glow(x,z,y+.108,.436,1.18);
}

const stone='#eee8d9',steel='#8596a0',ink='#25353e',glass='#22475a',white='#fff9ea';
const fence={base:.072,rail:.112,pitch:.62,picketSpacing:.066,masonry:'#888077',iron:'#343b3f',cap:'#e2d7bd'};

// Start at the NW corner. The lake elevations run south to north, the MG Road
// elevations north to south. Follow the slope up to each threshold.
function block(art:SiteArt,p:Ring,levels:number,h:number,color:string,frontIndex=3,lintel=0){
  const {low,high}=art.gradeRange(p),y=high+.05,top=y+h;
  if(lintel)galleryShell(art,p,frontIndex,low-.026,y,y+lintel,top,color,'#c4bbab');
  else art.prism(p,low-.026,top-low+.026,color,'#c4bbab');
  const sides=walls(art,p);
  for(const [index,f] of sides.entries()){
    if(index===frontIndex)continue;
    const bays=Math.max(2,Math.floor(f.length/.418));
    for(let j=0;j<levels;j++){
      const sill=y+(j+.29)*h/levels;
      for(let i=0;i<bays;i++){
        const a=(i+.16)/bays,b=(i+.8)/bays;
        f.panel(a,b,sill,sill+.48*h/levels,(i+2*j+index)%5?glass:'#54717e',(i+j)%4?'glass':'window-light');
        f.panel((a+b)/2-.006,(a+b)/2+.006,sill,sill+.48*h/levels,steel,'metal',.019);
        f.ledge(a-.02/bays,b+.02/bays,sill-.024,sill,.03,stone);
      }
    }
  }
  roofEdge(art,p,top+.025,stone,.064);
  const q=frame(p);
  equipment(art,q,-q.w*.22,0,.324,.245,top,.123);
  art.box(...q.at(q.w*.23,0),.39,.31,.23,top,color,q.angle);
  art.box(...q.at(q.w*.23,0),.422,.335,.029,top+.23,stone,q.angle);
  art.cylinder(...q.at(q.w*.23,0),.098,.132,top+.259,'#384548',10);
  return {front:sides[frontIndex],y,top};
}

function lobby(f:Wall,y:number,start:number,end:number,n:number){
  f.panel(start,end,y,y+.278,'#18374a','glass');
  for(let i=0;i<=n;i++){
    const a=start+(end-start)*i/n;
    f.ledge(a-.006,a+.006,y,y+.29,.023,steel);
  }
  const mid=(end+start)/2;
  for(const t of [mid-.013,mid+.013])f.panel(t-.003,t+.003,y+.08,y+.168,white,'metal',.031);
}

function monument(art:SiteArt,x:number,z:number){
  const p=rectangularPad(x,z,.073,.451,-.2),y=art.floor(x,z);
  art.prism(p,y,.429,stone);
  const w=walls(art,p)[3];
  facadeMark(w,'FERNANDEZ',.5,y+.287,.42,.058,.018,ink);
  for(const dy of [.186,.15,.114])w.panel(.22,.78,y+dy,y+dy+.011,steel);
}

function* clinic(art:SiteArt){
  const plot:Ring=[[234.34,-272.08],[234.61,-273.42],[236.48,-273.065],[238.49,-272.65],
    [239.12,-272.54],[238.7,-270.134],[234.019,-270.837],[234.11,-271.263]];
  art.grade(plot,.033,'#c6bfb0');
  yield* buildFrontage(art,[plot],{...fence,masonry:'#535a5b',base:.148,rail:.046});
  art.path([[233.93,-271.725],[236.966,-271.18]],.749,.042,'#dfd6c6');
  const {front:f,y,top}=block(art,[[237.31,-272.44],[238.79,-272.18],[238.47,-270.33],[236.99,-270.59]],5,1.94,stone);
  lobby(f,y,.125,.875,8);
  f.ledge(.08,.92,y+.29,y+.355,.315,white);
  f.panel(.07,.93,y+.36,top,'#266189','glass');
  for(let i=0;i<=10;i++)f.panel(.084+i*.082,.09+i*.082,y+.36,top,'#8ca7b7','metal',.019);
  for(let j=1;j<=4;j++){
    const v=y+.36+.376*j;
    f.panel(.08,.92,v-.033,v,'#365366','metal',.02);
  }
  for(const a of [0,.82]){
    f.ledge(a,a+.18,y+.335,top+.043,.048,'#556f7b');
    for(let i=0;i<15;i++)f.ledge(a,a+.18,y+.389+i*.106,y+.412+i*.106,.108,'#c3ced0');
  }
  f.ledge(.18,.82,top-.27,top-.034,.048,white);
  facadeMark(f,'FERNANDEZ',.5,top-.15,1.105,.151,.057,ink);
  monument(art,234.39,-272.394);
  // Keep the middle of the approach open for the patient drop-off.
  for(let i=0;i<3;i++){
    const [x,z]=[235.329-.054*i,-272.631+.292*i];
    art.path([[x,z],[x+.506,z+.091]],.011,.046,white);
  }
  for(const t of [.129,.869]){
    const [x,,z]=f.point(t,0,.26);
    const floor=art.floor(x,z);
    art.cylinder(x,z,.028,y+.305-floor,floor,steel,10);
    art.lamp(x,z,y+.28);
  }
  art.passengerWalk([234.638,art.floor(234.638,-271.243)+.045,-271.243],
    [236.735,art.floor(236.735,-270.835)+.045,-270.835],2,'stand');
  for(const [x,z,h] of [[234.96,-273,.781],[236.09,-272.71,.614],[236.63,-270.81,.72],[234.44,-270.961,.47]]){
    art.grade(rectangularPad(x,z,.265,.227,-.18),.05,'#779340');
    art.tree(x,z,h,'#608441',h>.59,'canopy',.042);
  }
  for(const z of [-272.42,-271.015]){
    const x=z< -272?236.742:236.499;
    art.tree(x,z,.457,'#728943',false,'canopy',.035);
  }
  art.parkVehicle('car',235.58,-272.418,.17,.437,.062,'#dbdfdc');
  art.parkVehicle('scooter',235.18,-270.955,.11,.182,.045,'#364150');
  yield;
  block(art,[[239.78,-272.02],[241.29,-271.78],[240.99,-269.92],[239.49,-270.16]],4,1.63,'#dad0b4',-1);
}

function* hotel(art:SiteArt){
  const forecourt:Ring=[[233.965,-270.714],[236.455,-270.24],[236.15,-268.78],[233.68,-269.227]];
  art.grade(forecourt,.032,'#cbb59d');
  yield* buildFrontage(art,[[[233.902,-270.44],forecourt[0],forecourt[1]],
    [forecourt[2],forecourt[3],[233.739,-269.51]]],fence);
  art.path([[233.53,-269.992],[236.34,-269.433]],.686,.041,'#d6c9b9');
  const {front:f,y,top}=block(art,[[236.4,-270.04],[240.13,-269.3],[239.88,-268.04],[236.15,-268.78]],5,1.69,'#c5c3bc');
  lobby(f,y,.09,.91,6);
  f.ledge(.035,.965,y+.29,y+.358,.353,ink);
  f.ledge(.055,.945,y+.358,y+.378,.355,'#bda681');
  f.panel(0,1,y+.38,top,ink);
  for(const a of [0,.915])f.ledge(a,a+.085,y+.04,top+.045,.083,stone);
  for(const a of [.112,.611]){
    for(let i=0;i<3;i++){
      const v=y+.438+.328*i;
      f.panel(a,a+.277,v,v+.238,'#3d535f','glass',.022);
      for(const t of [a,a+.215])f.panel(t,t+.062,v,v+.234,'#854844','window-light',.031);
      f.ledge(a,a+.28,v-.032,v,.048,steel);
    }
  }
  for(const d of [-1,1]){
    art.beam(f.point(.5,y+.959,.04),f.point(.5+d*.078,y+1.109,.04),.023,'#d4d5ce');
    art.beam(f.point(.5+d*.078,y+1.109,.04),f.point(.5+d*.108,y+1.109,.04),.02,'#d4d5ce');
  }
  facadeMark(f,'SEVEN LAKE VIEW',.5,top-.189,.985,.096,.038,white,true,null);
  facadeMark(f,'HOTEL',.5,top-.085,.314,.062,.038,white,true,null);
  const booth=rectangularPad(234.913,-269.24,.46,.19,-.19),base=art.gradeRange(booth).high;
  art.prism(booth,base,.272,'#aa9078');
  walls(art,booth)[0].panel(.1,.9,base+.123,base+.24,glass,'glass');
  art.box(234.913,-269.24,.49,.221,.057,base+.272,'#b45937',-.19);
  art.tree(235.73,-269.06,.437,'#547c42',false,'canopy');
  art.parkVehicle('car',235.24,-270.103,.185,.436,.062,'#537285');
  yield;
  block(art,[[240.64,-269.28],[241.71,-269.13],[241.52,-267.83],[240.45,-267.98]],3,1.13,'#d5c2a4',-1);
}

function* modi(art:SiteArt){
  const perimeter:Ring=[[233.171,-267.35],[233.39,-268.49],[235.62,-268.018],[241.059,-266.654],[240.41,-263.518],
    [235.17,-265.218],[232.954,-265.991],[233.047,-266.48]];
  yield* buildFrontage(art,[perimeter],fence);
  art.grade(perimeter,.029,'#b8af9e');
  art.path([[232.83,-266.974],[235.52,-266.375]],.721,.04,'#d9c9b4');
  const {front:f,y,top}=block(art,[[235.77,-267.94],[240.86,-266.702],[240.31,-263.7],[235.23,-265.41]],4,1.47,'#e5d9bd');
  lobby(f,y,.027,.973,12);
  for(let i=0;i<=6;i++)f.ledge(.015+i*.155,.052+i*.155,y,y+.34,.099,stone);
  for(let j=0;j<3;j++){
    const level=y+.334+j*.327;
    f.ledge(0,1,level,level+.076,.107,stone);
    f.panel(.025,.975,level+.079,level+.327,glass,'glass');
    for(let i=0;i<=16;i++)f.panel(.02+i*.059,.034+i*.059,level+.081,level+.327,steel,'metal',.024);
  }
  f.ledge(0,1,top-.156,top+.04,.115,stone);
  facadeMark(f,'P. M. MODI COMPLEX',.5,top-.058,1.37,.095,.122,'#563f36',false,null);
  for(let i=0;i<=3;i++){
    const x=233.397+.362*i,z=-266.062+.123*i;
    art.path([[x+.064,z-.235],[x-.073,z+.21]],.011,.046,white);
  }
  for(const t of [.328,.643]){
    const [x,,z]=f.point(t,0,.123);
    art.lamp(x,z,y+.308);
  }
  f.ledge(.332,.642,y+.286,y+.336,.237,stone);
  for(let i=0;i<4;i++)art.parkVehicle('scooter',233.625+.218*i,-268.175+.052*i,.37,.181,.045);
  for(let i=0;i<3;i++)art.parkVehicle('car',233.56+.362*i,-265.994+.123*i,1.851,.428,.061);
  for(const [x,z] of [[233.56,-267.71],[234.905,-267.867],[234.877,-265.62]]){
    art.tree(x,z,.684,'#64843b',false,'canopy',.035);
  }
}

function* dealerships(art:SiteArt){
  // Trim the northern wall back from the cross lane and leave room for the
  // service lane at the south end of the two-wheeler forecourt.
  const street:Ring=[[243.944,-271.9],[244.292,-271.85],[243.5,-267.081],[243.18,-267.131]];
  art.grade(street,.03,'#c7bba9');
  const {front:f,y}=block(art,soham,3,1.23,'#e2e1da',1,.286);
  for(const j of [0,1]){
    const low=y+.52+j*.342;
    f.panel(.025,.979,low,low+.198,'#345667','glass');
    for(let i=0;i<15;i++)f.panel(.026+.064*i,.034+.064*i,low,low+.199,steel,'metal',.02);
    for(const i of [2,7,11]){
      const t=.027+.064*i;
      f.ledge(t,t+.043,low-.077,low+.015,.063,stone);
      for(let k=0;k<4;k++)f.panel(t+.005,t+.037,low-.063+k*.018,low-.056+k*.018,steel,'metal',.069);
    }
    f.ledge(0,1,low+.204,low+.258,.05,white);
  }
  showroom(f,y,.014,.321,.164,true);
  showroom(f,y,.343,.912,.68,false);
  f.ledge(.912,1,y,y+.288,.015,stone);
  f.panel(.931,.985,y,y+.288,ink,'glass',.023);
  for(const t of [0,.318,.907,.985])f.ledge(t,t+.015,y,y+.409,.065,stone);
  f.ledge(0,.329,y+.273,y+.456,.075,'#202632');
  facadeMark(f,'YAMAHA',.163,y+.364,.72,.14,.082,'#e52329');
  f.ledge(.337,1,y+.28,y+.461,.078,'#ca1826');
  facadeMark(f,'Fortune Honda',.601,y+.37,1.189,.124,.09,white,true,null);
  facadeMark(f,'HONDA WING',.905,y+.37,.209,.154,.092,white,true,'HONDA WING');
  for(let i=0;i<3;i++)f.ledge(.912,1,y-.049+i*.017,y-.032+i*.017,.136-i*.036,stone);
  for(const t of [.036,.267,.378,.473,.79,.866]){
    const [x,,z]=f.point(t,y,.169);
    if(t<.32)displayBike(art,x,z,art.floor(x,z)+.037,.48,t<.1?'r15':'mt15',t<.1?'#1e40b9':'#2b999b');
    else art.parkVehicle('scooter',x,z,1.263,.188,.041);
  }
  yield;
  const shop=block(art,[[242.11,-269.13],[243.489,-268.908],[243.204,-267.054],[241.82,-267.24]],3,1.19,'#d1b597',1);
  const s=shop.front;
  for(let j=0;j<2;j++){
    const a=shop.y+.426+j*.351;
    for(const t of [.066,.538]){
      s.panel(t,t+.391,a,a+.248,'#564942','glass');
      s.ledge(t,t+.391,a,a+.081,.094,'#d9c4a5');
      s.ledge(t,t+.391,a+.093,a+.112,.096,steel);
    }
  }
  for(const t of [.011,.35,.695]){
    s.panel(t,t+.287,shop.y,shop.y+.262,'#a83e2f');
    for(let j=1;j<8;j++)s.panel(t,t+.287,shop.y+.03*j,shop.y+.03*j+.005,'#793831','metal',.019);
  }
  s.ledge(.025,.974,shop.y+.268,shop.y+.422,.068,'#b71722');
  facadeMark(s,'HAVELLS',.51,shop.y+.347,.82,.132,.077,white,true,'HAVELLS');
  yield;
  block(art,[[241.48,-266.526],[242.981,-266.061],[242.46,-264.26],[240.91,-264.74]],3,1.12,'#d9c4a9',-1);
}

export const builders:Record<string,(art:SiteArt)=>Generator<void>>={
  ...james,...moksh,...tank,
  'ranigunj:clinic':clinic,'ranigunj:hotel':hotel,'ranigunj:modi':modi,'ranigunj:honda':dealerships,
};
