import { drawChiragLane, drawHollywood, drawOrient } from './abids-south';
import {abidsFront} from './abids-art';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { doorOn, yard } from './heritage-district-kit';
import { bench, railings, signAt } from './southeast-art';
import { parkedCar } from './saidabad-art';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import { siteExcavator } from './tower-crane';
import { seededRandom } from './geo.mjs';
import survey from './city-life-survey.json';
import { campusGrounds, observatoryWalk, type Grounds } from './city-life-grounds';
import { courtyard, masabFront } from './city-life-courts';
import { streetScene, parkingTower } from './city-life-streets';

type Block=[kind:string,height:number,plan:Ring,front:MapPoint,holes:Ring[],caption:string];
export type Arcade=[start:MapPoint,end:MapPoint,side:number,depth:number];
type Plan=Grounds & {greens?:Ring[];trees?:Ring;lamps?:Ring;walls?:Ring[];lawns?:Ring[];blocks?:Block[];paths?:Ring[];
  pitch?:Ring;pond?:Ring;shore?:Ring;arcades?:Arcade[]};
export const plans=survey as unknown as Record<string,Plan>;
const cream='#e2d9c5',stone='#afa18a',glass='#446474';

const hillSites=new Set(['vidyaranya-high-school','aranya-bhavan','pattabhi-bhavan','taramandal-complex','anmol-continental']);

// The uphill plinth can be several floors above the pavement on Kala Pahad.
// Keep the floor lines level and stop each window column at the local grade.
function hillFront(art:SiteArt,face:ReturnType<typeof walls>[number],base:number,bays:number,entry:boolean){
  const [x,,z]=face.point(.5,base,.062),door=art.floor(x,z)+.052;
  const opening=entry&&face.length>.95&&base-door>.35;
  for(let i=0;i<bays;i++){
    const t=(i+.5)/bays,[a,,b]=face.point(t,base,.045);
    const ground=art.floor(a,b)+.05;
    for(let y=base-.355,j=0;y>=ground-.042;y-=.355,j++){
      if(opening&&Math.abs(t-.5)*face.length<.49&&y<door+.362)continue;
      const lit=(i+3*j)%5===2;
      face.panel(t-.327/bays,t+.327/bays,y+.076,y+.276,lit?'#d6b38c':glass,lit?'window-light':'glass',.019);
      face.ledge(t-.35/bays,t+.35/bays,y+.276,y+.298,.039,stone);
    }
  }
  if(opening){
    const w=.41/face.length;
    face.panel(.5-w,.5+w,door,door+.31,glass,'glass',.027);
    for(const u of [-w,0,w])face.panel(.5+u-.009,.5+u+.009,door,door+.31,cream,'metal',.038);
    face.ledge(.5-w,.5+w,door+.31,door+.35,.139,cream);
    art.glow(x,z,door+.27,1.15,2.6);
  }
  return opening;
}

function* building(art:SiteArt,[kind,h,p,front,holes,label]:Block,id:string,index:number){
  const hillside=hillSites.has(id),bazaar=id==='abids-sunday-book-bazaar';
  let streetDoor=false;
  const f=frame(p),faces=walls(art,p);
  const rowShop=bazaar&&kind==='shop';
  // Opposite rows look across Abids Road, even where a deep side wall is longer.
  const score=(face:typeof faces[number])=>(index<5?-1:1)*face.nx+.01*face.length;
  const entry=rowShop?faces.reduce((a,b)=>score(b)>score(a)?b:a):edgeFacing(faces,front[0]-f.x,front[1]-f.z);
  if(rowShop&&index===0)h=1.08;
  if(rowShop&&index===12)h=1.12;
  const levels=p.map(q=>art.floor(...q)),low=Math.min(...levels)-.08,base=Math.max(...levels)+.062;
  const mint=kind==='mint',hall=kind==='hall',shop=kind==='shop',residence=kind==='hostel';
  const farm=kind==='farm',college=kind==='college'||kind==='ashram';
  const rows=mint||farm?1:hall?2:Math.max(1,Math.round(h/.37));
  const skin=({college:'#bc8a69',ashram:'#e1a67b',pavilion:'#c7ac83',faculty:'#d1c39e',annex:'#b4ac97',farm:'#b69b82',hostel:'#c4ac91',academic:'#c7bda7',hospital:'#e0cfb1',club:'#ccc6ad',mint:'#b88d70',hall:'#bb785c',shop:'#b3aaa0'} as Record<string,string>)[kind];
  art.prism(p,low,base-low,'#978c79',stone,holes);
  art.prism(p,base,h,skin,mint?'#8c8379':'#bcb9aa',holes,'architectural');
  roofEdge(art,p,base+h+.012,cream,.055);
  for(const face of [...faces,...holes.flatMap(hole=>walls(art,hole,true))]){
    if(face.length<.24||(rowShop&&face===entry))continue;
    const bays=Math.max(1,Math.round(face.length/(mint?.56:farm?.91:shop?.63:.46)));
    if(hillside&&hillFront(art,face,base,bays,face===entry))streetDoor=true;
    for(let j=0;j<rows;j++){
      const y=base+j*h/rows,dy=h/rows;
      if(!mint)face.ledge(0,1,y,y+.037,.043,cream);
      for(let k=0;k<bays;k++){
        const t=(k+.5)/bays,w=(shop?.45:residence?.28:.355)/bays;
        const main=!streetDoor&&face===entry&&!j&&Math.abs(t-.5)<=.5/bays+.001;
        const lit=(j*7+k+Math.round(f.x))%4===0;
        if(college&&face===entry&&face.length/bays>.3){
          const [x,,z]=face.point(t,y,.027),direction=Math.atan2(face.nx,face.nz);
          art.arch(x,z,y+.036,face.length/bays*.81,dy*.84,direction,cream,false);
          const [a,,b]=face.point(t,y,.043);
          art.arch(a,b,y+.042,face.length/bays*.67,dy*.69,direction,lit?'#d6ad79':glass,false,lit?'lamp':'glass');
        }else if(mint){
          const [x,,z]=face.point(t,y,.022);
          const heading=Math.atan2(face.nx,face.nz),width=face.length/bays;
          art.arch(x,z,y+.07,width*.78,h*.8,heading,cream,false);
          const [u,,v]=face.point(t,y,.029);
          art.arch(u,v,y+.071,width*.62,h*.72,heading,glass,false,'glass');
          face.panel(t-.012,t+.012,y+.08,y+h*.62,cream,'solid',.034);
        }else{
          const sill=y+(main||shop?.038:.109);
          face.panel(t-w,t+w,sill,y+dy*.84,glass,'glass',.016);
          if(lit)face.panel(t-w,t+w,sill,y+dy*.84,'#bba784','window-light',.021);
          if(main||shop||hall)face.panel(t-.016/bays,t+.016/bays,y+.04,y+dy*.84,cream,'metal',.025);
          face.ledge(t-w,t+w,y+dy*.84,y+dy*.84+.022,residence?.084:.048,cream);
          if(hall||residence&&k%3===0||kind==='faculty'&&k%2===0)face.ledge(t-w,t-w+.035/bays,y,y+dy,.068,hall?'#e9c494':'#a5735e');
        }
      }
    }
    yield;
  }
  const width=Math.min(2.45,entry.length*.86),top=base+h;
  if(label&&!rowShop){
    const low=hall?base+.52:top-.218;
    entry.ledge(.045,.955,low,low+.198,.084,shop?'#9e4343':hall?'#633d36':'#47616c');
    word(entry,label,.5,low+.097,Math.min(.026,entry.length*.82/(4*label.length)),'#ffe4b2',false,.09,'lamp');
  }
  if(shop&&bazaar){
    abidsFront(entry,index,base,h);
  }else if(!streetDoor&&entry.length>.95){
    const w=width*.45/entry.length;
    entry.ledge(.5-w,.5+w,base+.324,base+.374,hall?.34:.12,cream);
    const [x,,z]=entry.point(.5,base,.22);
    art.uplight(x,z,2.1,3.5);
  }
  if(mint||hall){
    // Ridge runs along the long axis of each workshop.
    const d=f.d*.46,w=f.w*.475;
    for(const side of [-1,1]){
      const a=f.at(-w,d*side),b=f.at(w,d*side),c=f.at(w,0),e=f.at(-w,0);
      const ridge=top+(hall?.21:.14);
      art.surface([[a[0],top+.04,a[1]],[b[0],top+.04,b[1]],[c[0],ridge,c[1]],[e[0],ridge,e[1]]],hall?'#b5b0a1':'#867f76');
      art.surface([[e[0],ridge,e[1]],[a[0],top+.04,a[1]],[e[0],top+.04,e[1]]],skin);
      art.surface([[c[0],ridge,c[1]],[b[0],top+.04,b[1]],[c[0],top+.04,c[1]]],skin);
    }
  }else if(farm&&p.length===4&&f.d>1.15){
    for(let i=-2;i<=2;i++){
      art.box(...f.at(i*f.w*.17,0),f.w*.159,f.d*.73,.041,top+.018,'#79928a',f.angle,'roof-glazing');
    }
  }else if(rowShop){
    if(p.length===4&&f.d>1.1){
      art.box(...f.at(f.w*.22,0),.39,.294,.142,top,'#c5bca9',f.angle);
      art.box(...f.at(f.w*.22,0),.425,.326,.027,top+.142,cream,f.angle);
    }
  }else if(p.length===4&&f.d>1.1){
    for(let i=-1;i<=1;i++)art.box(...f.at(i*.24*f.w,0),f.w*.19,.38,.043,top+.018,'#405564',f.angle,'roof-glazing');
  }
}

function* amruthaCastle(art:SiteArt){
  const p:Ring=[[39.56,-29.04],[41.84,-29.04],[41.84,-26.35],[42.05,-25.94],
    [41.86,-24.18],[41.29,-23.75],[39.57,-24.18],[39.57,-26.72],[39.41,-27.36]];
  const levels=p.map(q=>art.floor(...q)),foot=Math.min(...levels)-.08,roof=Math.max(...levels)+2.28;
  const y=Math.max(art.floor(40.7,-29.11)+.084,foot+.07),rows=Math.max(5,Math.round((roof-y-.12)/.406));
  const ochre='#b88962',sand='#e0c092';
  art.prism(p,foot,roof-foot,ochre,'#ccaa82',[],'architectural');
  const faces=walls(art,p);
  for(const face of faces){
    face.ledge(0,1,roof-.08,roof+.04,.058,sand);
    const n=Math.floor(face.length/.34);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,[x,,z]=face.point(t,roof,.01);
      art.box(x,z,.157,.094,.127,roof+.035,sand,Math.atan2(face.nx,face.nz));
      for(let j=0;j<rows;j++){
        if(face===faces[0]&&j<2&&Math.abs(t-.5)<.35)continue;
        const [x,,z]=face.point(t,y,.018);
        const sill=y+.13+j*(roof-y-.12)/rows;
        if(sill<art.floor(x,z)+.03)continue;
        art.arch(x,z,sill,.165,.262,Math.atan2(face.nx,face.nz),'#374951',false,(i+j)%5?'glass':'lamp');
      }
    }
    yield;
  }
  for(const [i,[x,z,r]] of [[39.59,-28.94,.305],[41.78,-28.94,.305],[41.65,-24.26,.34],[40.78,-25.11,.61],[41.84,-26.56,.215]].entries()){
    const top=roof+(i===3?.57:i%2?.37:.24),floor=art.floor(x,z)-.094;
    art.cylinder(x,z,r,top-floor,floor,ochre,16);
    for(const h of [top-.22,top-.07,top])art.cylinder(x,z,r+.032,.056,h,sand,16);
    art.cylinder(x,z,r+.061,r*1.63,top+.048,'#694838',16,.017);
    art.cylinder(x,z,.023,.13,top+r*1.63,'#be944c',8,.008,'gold');
    for(let n=0;n<8;n++){
      const a=n*Math.PI/4;
      art.arch(x+Math.sin(a)*(r+.01),z+Math.cos(a)*(r+.01),top-.51,.102,.208,a,'#464544',true,'glass');
    }
    art.uplight(x,z-.33,1.94,4.1);
  }
  art.box(40.7,-29.15,.86,.24,.082,y-.103,sand);
  art.box(40.7,-29.1,.79,.15,.03,y-.022,sand);
  doorOn(art,faces[0],.5,y,.69,.59,sand,'#46332c','round',true);
  faces[0].ledge(.16,.84,y+.58,y+.756,.059,'#704431');
  word(faces[0],'AMRUTHA CASTLE',.5,y+.656,.023,'#ffe2a7',false,.068,'lamp');
  art.box(40.91,-27.92,.94,1.48,.064,roof,sand);
  art.box(40.91,-27.92,.77,1.29,.017,roof+.065,'#4da7ab',0,'glass');
  for(let i=0;i<4;i++)art.box(40.12,-28.41+i*.31,.38,.18,.078,roof,'#ede4ca');
}

function court(art:SiteArt,x:number,z:number,angle:number,basket:boolean){
  const q=yard(art,x,z,angle),w=.79,d=1.42;
  art.grade(q.rectangle(0,0,1.88,3.28),.103,'#688476');
  const outline=q.rectangle(0,0,w*2,d*2);
  art.grade(outline,.112,basket?'#ad7162':'#617998');
  art.path([...outline,outline[0]],.022,.125,cream);
  art.path([q.at(-w,0),q.at(w,0)],.02,.13,cream);
  for(const side of [-1,1]){
    const p=q.at(basket?0:side*w,basket?side*1.53:0),y=art.floor(...p);
    art.cylinder(...p,.017,basket?.48:.24,y+.1,'#5a5d5c',7);
    if(basket){
      q.box(0,side*1.5,.21,.03,.14,y+.47,cream);
      const key=q.rectangle(0,side*1.15,.55,.51);
      art.path([...key,key[0]],.02,.13,cream);
      const hoop=oval(...q.at(0,side*1.39),.058,.058,10);
      hoop.forEach(([u,v],i)=>art.beam([u,y+.47,v],[hoop[(i+1)%10][0],y+.47,hoop[(i+1)%10][1]],.011,'#c75637'));
    }else art.path([q.at(-w*.7,side*.77),q.at(w*.7,side*.77)],.02,.13,cream);
  }
  if(!basket)q.box(0,0,1.6,.018,.136,q.grade(0,0)+.14,'#dedbc8');
}

function grounds(art:SiteArt,id:string,plan:Plan){
  if(id==='jntuh'){
    court(art,-791.76,-958.64,.15,false);
    court(art,-789.83,-958.32,.15,true);
    const pitch=oval(-792.92,-973.71,5.64,6.01,44);
    art.path([...pitch,pitch[0]],.045,.104,'#e3d7b3');
    art.path([[-793,-974.96],[-792.85,-972.6]],.38,.103,'#c2aa7f');
    for(const x of [-796.36,-789.62])poleLight(art,x,-966.23,1.35);
    signAt(art,-762.87,-1022.06,.56,2.52,'JNTUH','#3d6579');
    art.path([[-761.27,-1020.3],[-760.43,-1021.74]],.64,.097,'#8e8a80');
    for(const p of [[-761.92,-1020.83],[-760.81,-1020.16]] as Ring){
      art.box(...p,.2,.26,.62,art.floor(...p),stone,-.56);
      art.lamp(...p,art.floor(...p)+.61);
    }
  }else if(id==='gandhi-hospital'){
    signAt(art,393.46,-214.42,1.51,1.48,'GANDHI HOSPITAL','#436872');
    for(let i=0;i<6;i++){
      const x=405.52+i*.5,z=-208.68+i*.061;
      parkedCar(art,x,z,1.69,['#dbd5c4','#6f8793','#bd8269'][i%3]);
    }
    const q=yard(art,396,-207.67,.1);
    art.grade(q.rectangle(0,0,2.36,.84),.083,'#b7a992');
    const y=q.grade(0,0);
    for(const u of [-1,0,1])for(const v of [-.29,.29])q.box(u,v,.045,.045,.48,y,cream);
    q.box(0,0,2.33,.83,.062,y+.48,'#688e90');
    for(const u of [-.67,.6])bench(art,...q.at(u,0),.1);
    art.glow(396,-207.67,y+.39,2.9,6);
  }else if(id==='gymkhana-grounds'){
    const edge=plan.pitch!;
    art.path(edge,.049,.153,'#ede2be');
    const cricket=yard(art,265.8,-445.12,.055);
    for(const u of [-.53,0,.53])art.grade(cricket.rectangle(u,0,.44,2.51),.134,u?'#91825b':'#bdab78');
    for(const side of [-1,1]){
      art.path([cricket.at(-.29,side*.91),cricket.at(.29,side*.91)],.018,.15,cream);
      for(const i of [-1,0,1])art.cylinder(...cricket.at(i*.032,side*1.02),.009,.1,cricket.grade(0,side*1.02)+.13,cream,5);
    }
    for(let i=0;i<=5;i++){
      const x=271.35+i*.51;
      railings(art,[[x,-451],[x,-448.03]],.45,'#566764');
      if(i<5)art.path([[x+.25,-451],[x+.25,-447.72]],.41,.127,i%2?'#ab9b75':'#8e9b6a');
    }
    railings(art,[[271.35,-451],[273.9,-451]],.45);
    for(let i=0;i<4;i++)bench(art,261.69+i*.63,-451+i*-.18,.28);
    const track=oval(255.1,-443,3.48,6.77,52,.143);
    art.path([...track,track[0]],.54,.104,'#b68565');
    art.path([[246.2,-445.35],[246.5,-437.47]],3.97,.098,'#bfa47f');
  }else if(id==='chacha-nehru-park'){
    art.path([...plan.pond!,plan.pond![0]],.092,.124,'#c2ac8b');
    const p=yard(art,-161.5,44.56,.06);
    art.grade(p.rectangle(0,0,2.67,1.85),.076,'#c8a379');
    for(const i of [-1,0,1]){
      const u=i*.59;
      for(const s of [-1,1])art.beam(p.point(u,.28*s,p.grade(u,.28*s)+.076),p.point(u,0,p.grade(u,0)+.42),.027,'#4f797c');
      if(i!==1){
        p.box(u+.29,0,.59,.034,.032,p.grade(u,0)+.418,'#d7a144');
        for(const v of [.21,.37])p.box(u+v,0,.01,.01,.224,p.grade(u,0)+.19,cream);
        p.box(u+.29,0,.21,.1,.025,p.grade(u,0)+.188,'#be5344');
      }
    }
    signAt(art,-155.98,26.31,Math.PI,2.11,'CHACHA NEHRU PARK','#466349');
    for(const x of [-154.88,-153.11]){
      const y=art.floor(x,25.98);
      art.cylinder(x,25.98,.19,.47,y,stone);
      art.cylinder(x,25.98,.22,.05,y+.47,cream);
    }
    for(const [x,z] of [[-155.42,39.24],[-163.63,45.78],[-157.9,49.32],[-156.25,32.3]])bench(art,x,z,1.27);
  }else if(id==='nacharam-pedda-cheruvu'){
    const edge=plan.shore!;
    for(let i=0;i<edge.length;i++){
      const [x,z]=edge[i],[u,v]=edge[(i+1)%edge.length];
      if(i%3===0)continue;
      for(let j=0;j<10;j++){
        const a=x+(u-x)*j/10,b=z+(v-z)*j/10;
        art.rock(a,b,.12+j%3*.035,.145,art.floor(a,b)-.036,j%2?'#858863':'#667a54',j,'canopy');
      }
    }
    art.grade(oval(891,-332.26,1.78,.83,18,.08),.068,'#b3936c');
    siteExcavator(art,891,-332.27,.21,.079);
    for(let i=0;i<7;i++){
      const x=889.92+i*.095,z=-332.54+Math.sin(i*3)*.3;
      art.rock(x,z,.21,.25,art.floor(x,z)+.035,'#ab8159',i);
    }
    poleLight(art,892.31,-332.73,.84);
  }
}

export function* buildNeighbourhood(art:SiteArt,site:CitySite){
  if(site.key==='city-life:karimabad')return yield* drawChiragLane(art);
  if(site.key==='city-life:orient-estate')return yield* drawOrient(art);
  if(site.key==='city-life:hollywood')return yield* drawHollywood(art);
  const plan=plans[site.id];
  for(const [i,p] of (plan.lawns??[]).entries())
    art.grade(p,.068+i*.018,site.id==='gandhi-hospital'?'#bfaa86':site.id==='jntuh'?'#bfa578':i?'#79985c':'#879d68',plan.pond?[plan.pond]:[]);
  for(const green of plan.greens??[])art.grade(green,.017,site.id==='abids-sunday-book-bazaar'?'#669450':site.id==='rail-nilayam'?'#558953':'#829361');
  if(site.id==='amrutha-castle')yield* amruthaCastle(art);
  if(site.id==='prasads-multiplex'){
    for(const [start,end] of [[[6.4,-93.09],[6.95,-95.03]],[[4.09,-84.32],[3.48,-82.35]]] as [MapPoint,MapPoint][]){
      const [x,z]=start,[a,b]=end,turn=Math.atan2(b-z,a-x);
      const q=yard(art,(x+a)/2,(z+b)/2,turn);
      for(const side of [-1,1]){
        const u=side*(Math.hypot(a-x,b-z)/2-.21);
        q.box(u,0,.37,.061,.231,q.grade(u,0)+.19,'#34576a');
        q.box(u,0,.26,.073,.033,q.grade(u,0)+.30,'#fbcc78','lamp');
      }
    }
  }
  const rural=site.id==='indira-park';
  if(site.id==='icrisat-campus'&&plan.walls){
    yield* buildFrontage(art,plan.walls,{masonry:'#a0886f',cap:cream,iron:'#5d6354',base:.245,rail:0,pitch:2.38});
  }else if(plan.walls)yield* buildFrontage(art,plan.walls,{
    masonry:site.id==='saifabad-mint-museum'?'#ad7d5f':stone,cap:cream,iron:'#475c55',
    base:plan.greens?.length ? .196 : .145,rail:.133,pitch:rural?2.3:1.45,picketSpacing:rural?.21:.09,
  });
  for(const [index,row] of (plan.blocks??[]).entries()){
    if(site.id==='cafe-555-masab-tank'||site.id==='hotel-br-classic')yield* masabFront(art,site.id,row[2],row[1]);
    else yield* building(art,row,site.id,index);
  }
  for(const path of plan.paths??[]){
    art.path(path,.329,.101,'#a8997f');
    art.path(path,.272,.114,'#cab997');
    yield;
  }
  const rand=seededRandom(185);
  const treeHeight=site.id==='rail-nilayam'?1.06:site.id==='icrisat-campus'?1.16:site.id==='gandhi-hospital'?.94:.76;
  for(const [i,[x,z]] of (plan.trees??[]).entries()){
    if(site.id==='mir-alam-tank'&&i%5===0){
      art.rock(x,z,.29+rand()*.41,.36+rand()*.29,art.floor(x,z)-.07,'#968873',i);
    }else art.tree(x,z,treeHeight+rand()*.65,['#516e4d','#708854','#597a55','#436954','#6f804a'][i%5],i%17===0,'canopy');
    if(i%24===0)yield;
  }
  for(const [x,z] of plan.lamps??[])poleLight(art,x,z,.6);
  yield* campusGrounds(art,plan);
  if(site.id==='nizamia-observatory')observatoryWalk(art);
  grounds(art,site.id,plan);
  courtyard(art,site.id);
  if(site.id==='nampally-smart-parking')parkingTower(art);
  yield* streetScene(art,site.id,plan.arcades);
}
