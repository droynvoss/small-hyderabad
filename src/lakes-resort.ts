import { project, seededRandom } from './geo.mjs';
import { gable, yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { trace } from './lakes-parks';
import { frame, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { along, bench, litWalk, railings, signAt, walk } from './southeast-art';
import type { MapPoint } from './transit-data';
import survey from './gandipet-resort-survey.json';

const aerial=trace([78.3137,17.3869,78.3193,17.3921],1500,1393);
const path=(points:number[][]):Ring=>points.map(([x,z])=>aerial(x,z));
const ground=survey.grounds as Ring;
const minarBase=survey.minar as Ring;
const towerShaft=survey.service.find(site=>site.id===965955932)!.p as Ring;
const lowBuildings=survey.service.filter(site=>site.id!==965955932&&site.id!==966236049);
const lawns=[
  path([[433,448],[490,452],[567,458],[608,470],[602,538],[580,574],[546,607],
    [484,590],[457,565],[447,515]]),
  path([[423,715],[488,692],[558,711],[615,738],[638,776],[624,835],[567,862],
    [516,841],[473,824],[453,783]]),
  path([[698,556],[745,532],[798,517],[833,527],[825,565],[788,603],[758,597],[725,586]]),
];
const additionalVillas=[
  path([[672,478],[675,463],[691,468],[698,481],[681,494],[671,489]]),
  path([[766,477],[797,475],[800,494],[770,501]]),
  path([[808,476],[840,475],[845,494],[812,497]]),
  path([[852,477],[879,490],[873,508],[845,495]]),
  path([[906,506],[925,491],[935,503],[918,523]]),
];
const poolPaths=survey.pools.map(pool=>pool.p as Ring);
const canopy=['#527457','#758754','#608357','#6a895b','#527c62','#829465'];

export const golkondaResortMasks:Ring[]=[...survey.villas.map(site=>site.p as Ring),
  ...lowBuildings.map(site=>site.p as Ring),...additionalVillas];
export const golkondaMinarMasks:Ring[]=[minarBase,towerShaft];

function lowBuilding(art:SiteArt,p:Ring,height:number,style:'villa'|'hall'|'terrace',seed:number) {
  const f=frame(p),q=yard(art,f.x,f.z,-f.angle);
  const y=art.floor(f.x,f.z)+.072;
  const colors=style==='villa'
    ?['#d5bf9d','#ad755c','#c18970','#6e827f']
    :style==='hall'?['#d1c6b2','#a6a497','#cfbf9e','#798d96']
    :['#c4ae91','#a68268','#d0b59c','#78928e'];
  art.prism(p,y-.10,height+.10,colors[0],colors[1]);
  const roof=y+height;
  const h=.30;
  for(const face of walls(art,p)){
    if(face.length<.25)continue;
    const n=Math.max(1,Math.ceil(face.length*(style==='villa'?1.6:1.8)));
    face.panel(.01,.99,y+.036,y+.103,'#aca489');
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,span=.27/n,base=y+.155;
      face.panel(t-span,t+span,base,Math.min(roof-.06,base+h),colors[3],'glass',.022);
      face.panel(t-.024/n,t+.024/n,base,Math.min(roof-.06,base+h),colors[2],'solid',.031);
      face.panel(t-span*.86,t+span*.86,base+.02,Math.min(roof-.07,base+h-.021),'#d6ba89','window-light',.035);
      if((i+seed)%2===1)face.ledge(t-span,t+span,base+.235,base+.27,.105,colors[2]);
    }
    face.ledge(0,1,roof-.045,roof+.018,.067,colors[2]);
  }
  if(style==='villa'){
    gable(art,q,0,0,f.w*.97,f.d*.97,roof+.01,.27,colors[1],colors[2]);
    const step=q.at(0,f.d*.50+.10);
    art.box(...step,Math.min(.60,f.w*.52),.176,.055,y-.038,'#b1a287',q.angle);
  }
  else {
    roofEdge(art,p,roof+.072,colors[2],.061);
    if(style==='hall'&&Math.max(f.w,f.d)>2.9){
      const nx=Math.max(3,Math.floor(f.w/.38)),nz=Math.max(2,Math.floor(f.d/.62));
      for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){
        q.box((a+.5)/nx*f.w*.79-f.w*.395,(b+.5)/nz*f.d*.74-f.d*.37,
          f.w*.734/nx,f.d*.68/nz,.027,roof+.047,b%2?'#677d87':'#566d79','glass');
      }
    }
  }
}

function sunshade(art:SiteArt,[x,z]:MapPoint,turn:number,index:number) {
  const q=yard(art,x,z,turn),y=q.grade(0,0)+.126;
  const fabric=index%2?'#cebe9f':'#dfd1b7';
  art.cylinder(x,z,.025,.34,y,'#9b8770',7,.014);
  art.cylinder(x,z,.194,.079,y+.31,fabric,8,.020);
  for(const side of [-1,1]){
    q.box(side*.16,-.22,.108,.233,.050,y,'#978367');
    q.box(side*.16,-.22,.097,.214,.023,y+.049,'#e2d9bd');
    q.box(side*.16,-.30,.095,.046,.084,y+.048,'#d7c9a4');
  }
}

function landscapedPool(art:SiteArt,p:Ring,index:number) {
  const c='#7da7ab';
  art.grade(p,.099,c);
  art.water(p,.126,c);
  const line=[...p,p[0]];
  art.path(line,.121,.132,'#d2c5a8');
  const f=frame(p);
  along(line,.84,([x,z],angle,n)=>{
    if(n%3!==1||Math.hypot(x-f.x,z-f.z)<.3||index===0)return;
    const [dx,dz]=[x-f.x,z-f.z],length=Math.hypot(dx,dz);
    sunshade(art,[x+.34*dx/length,z+.34*dz/length],angle,n);
  });
}

export function* golkondaResort(art:SiteArt) {
  art.grade(ground,.059,'#798756');
  for(const lawn of lawns)art.grade(lawn,.082,'#829359');
  const driveway=path([[270,484],[282,517],[313,544],[334,553],[376,552],[413,545],[429,530],
    [417,510],[391,510],[365,523],[357,551],[368,580],[399,598],[440,610],[507,615],[562,635],[619,657]]);
  const garland=path([[627,576],[652,553],[678,522],[708,496],[740,491],[778,494],[815,500],[850,510],
    [889,531],[927,561],[950,592],[946,624],[926,650],[906,673],[886,689]]);
  const gardenLoop=path([[408,685],[446,698],[479,717],[505,733],[487,749],[470,772],[476,802],
    [499,825],[538,851],[577,861],[611,843],[644,800],[661,766],[683,747],[713,730],[747,740],[781,765],
    [811,797],[835,813]]);
  const poolWalk=path([[634,705],[651,683],[680,652],[707,621],[744,591],[761,565],[748,550],[735,532]]);
  const gardenFork=path([[678,725],[668,759],[675,808],[701,844],[736,867],[757,904]]);
  walk(art,driveway,.49,'#a9a293',.117);
  for(const route of [garland,gardenLoop,poolWalk,gardenFork])walk(art,route,.29,'#b0a589',.119);
  const paths=[driveway,garland,gardenLoop,poolWalk,gardenFork];
  for(const line of paths)litWalk(art,line,2.42,-.33);
  yield;

  for(const [i,site] of survey.villas.entries()){
    lowBuilding(art,site.p as Ring,site.name.includes('Club')?.59:.43,'villa',i);
    if(i%4===3)yield;
  }
  for(const [i,p] of additionalVillas.entries()){
    const h=i===3?.52:.43;
    lowBuilding(art,p,h,'villa',i+5);
  }
  for(const [i,site] of lowBuildings.entries()){
    const h=site.id===356273001?1.56:site.id===356011586?.81:site.id===356229281?.64:.40;
    const kind=site.id===356273001||site.id===356011586?'hall':site.name.includes('Bar')?'villa':'terrace';
    lowBuilding(art,site.p as Ring,h,kind,i);
    if(i%4===3)yield;
  }
  yield;

  for(const [i,p] of poolPaths.entries())landscapedPool(art,p,i);
  const court=path([[800,869],[835,887],[801,936],[776,924]]);
  const f=frame(court),q=yard(art,f.x,f.z,-f.angle);
  art.grade(court,.104,'#858b65');
  const t=q.rectangle(0,0,f.w*.82,f.d*.87);
  art.path([...t,t[0]],.034,.127,'#d4c8a8');
  art.path([q.at(-f.w*.41,0),q.at(f.w*.41,0)],.037,.128,'#d4c8a8');
  railings(art,[...court,court[0]],.31,'#84917d');
  yield;

  const greens=seededRandom(875);
  for(const [i,[x,z]] of [[437,505],[449,484],[485,451],[511,446],[549,452],[584,463],[605,480],[613,510],
    [607,535],[600,556],[582,569],[491,581],[479,594],[446,610],[415,623],[406,642],[442,668],
    [472,653],[513,669],[559,677],[593,691],[622,731],[613,759],[618,799],[595,823],[562,830],
    [517,814],[497,786],[507,762],[551,743],[579,723],[636,699],[721,744],[744,719],[759,690],
    [772,649],[781,618],[744,573],[802,564],[859,555],[873,581],[897,597],[902,626],[893,648],
    [769,790],[788,819],[834,829],[830,861],[770,830],[728,819],[700,789],[688,814],[713,860],
    [707,886],[684,881],[655,852],[636,874],[608,900],[594,924],[610,948],[636,968],[669,970]].entries()){
    art.tree(...aerial(x,z),.65+greens()*.64,canopy[i%canopy.length],i%6===1);
  }
  for(const line of [gardenLoop,garland]){
    along(line,2.86,([x,z],angle,i)=>{
      if(i%3===0)bench(art,x+Math.sin(angle)*.32,z-Math.cos(angle)*.32,angle);
    });
  }
  const entry=aerial(373,643),arrival=aerial(374,567);
  poleLight(art,...arrival,.64);
  poleLight(art,...aerial(347,563),.64);
  const [ax,az]=aerial(399,531);
  art.grade(oval(ax,az,.63,.42,24,.28),.131,'#7c8856');
  const island=oval(ax,az,.64,.43,24,.28);
  art.path([...island,island[0]],.066,.142,'#c7baa1');
  art.tree(ax,az,.84,'#748957',true);
  for(const side of [-1,1]){
    const x=ax+side*.38;
    art.box(x,az,.066,.097,.065,art.floor(x,az)+.147,'#efc791',0,'lamp');
  }
  signAt(art,...entry,.92,1.53,'THE GOLKONDA RESORT','#657c67');
  const parking=path([[321,543],[346,552],[361,585],[332,589]]);
  art.grade(parking,.108,'#a5a39b');
  const deck=yard(art,...aerial(348,581),.33);
  for(let i=-2;i<=2;i++)art.path([deck.at(i*.194,0),deck.at(i*.194,-.36)],.021,.126,'#d9d4bc');
  for(const line of survey.wall as Ring[]){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[u,v]=line[i];
      const steps=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.44));
      const vertex=(t:number,h:number):Point3=>{
        const a=x+(u-x)*t,b=z+(v-z)*t;
        return [a,art.floor(a,b)+h,b];
      };
      for(let j=0;j<steps;j++){
        const a=j/steps,b=(j+1)/steps;
        art.surface([vertex(a,-.035),vertex(b,-.035),vertex(b,.218),vertex(a,.218)],j%3?'#9b987b':'#a9a489');
        art.beam(vertex(a,.222),vertex(b,.222),.049,'#beb49a');
      }
    }
  }
}

export function* golkondaMinar(art:SiteArt) {
  const [x,z]=project(78.316208,17.388643);
  const q=yard(art,x,z,.61);
  const land=q.grade(0,0)+.078,deck=land+3.05;
  const cream='#b6ae9d',grain='#a39b89',glass='#82999f',red='#975846';
  art.grade(minarBase,.093,'#aa9d88');
  q.box(0,0,.674,.599,3.05,land-.046,cream);
  for(const side of [-1,1]){
    q.box(.25*side,.246,.16,.195,3.063,land-.047,'#beafa0');
    q.box(.25*side,-.241,.16,.205,3.063,land-.047,'#a9a398');
    q.box(.32*side,0,.067,.098,2.82,land+.16,grain);
  }
  for(const [v,side] of [[.307,1],[-.307,-1]]){
    q.box(0,v,.130,.021,2.88,land+.091,glass,'glass');
    q.box(0,v+.016*side,.112,.009,2.47,land+.333,'#d9bc8c','window-light');
    for(let floor=1;floor<10;floor++)
      q.box(0,v+.025*side,.144,.021,.023,land+floor*.297,grain);
  }
  const chamfer=(w:number,d:number,t:number):Ring=>[
    q.at(-w,-d+t),q.at(-w+t,-d),q.at(w-t,-d),q.at(w,-d+t),
    q.at(w,d-t),q.at(w-t,d),q.at(-w+t,d),q.at(-w,d-t),
  ];
  const soffit=chamfer(1.20,.94,.24),lobby=chamfer(1.15,.90,.22),eave=chamfer(1.24,.985,.24);
  art.prism(soffit,deck-.175,.17,'#a39e90','#c2bcac');
  art.prism(lobby,deck-.017,.363,grain,cream);
  const facades=walls(art,lobby);
  for(const wall of facades){
    wall.panel(.023,.977,deck+.03,deck+.321,glass,'glass',.020);
    wall.panel(.03,.97,deck+.034,deck+.294,'#e4c69c','window-light',.030);
    const mullions=Math.max(3,Math.ceil(wall.length/.24));
    for(let i=0;i<=mullions;i++){
      const p=i/mullions,h=.017/wall.length;
      wall.ledge(p-h,p+h,deck+.015,deck+.347,.041,'#c8c1b0');
    }
    wall.ledge(0,1,deck-.025,deck+.025,.042,'#b0a99b');
    wall.ledge(0,1,deck+.303,deck+.356,.062,'#c3b7a7');
  }
  yield;

  art.prism(eave,deck+.344,.064,'#79665d','#a06a53');
  const top=deck+.735,ridge=[q.point(-.53,0,top),q.point(.54,0,top)];
  for(let i=0;i<eave.length;i++){
    const a=eave[i],b=eave[(i+1)%eave.length],A:Point3=[a[0],deck+.407,a[1]],B:Point3=[b[0],deck+.407,b[1]];
    const tile=i%2?'#945744':red;
    if(i===1||i===5)art.surface([A,B,i===1?ridge[1]:ridge[0],i===1?ridge[0]:ridge[1]],tile);
    else art.surface([A,B,i<4?ridge[i===0?0:1]:ridge[i===4?1:0]],tile);
    art.beam(A,B,.028,'#ae735d');
  }
  art.beam(ridge[0],ridge[1],.044,'#b1816c');
  art.box(x,z,.074,.074,.08,top,'#85746c');
  art.box(x,z,.049,.049,.030,top+.077,'#d07061',0,'lamp');
  for(const side of [-1,1]){
    const [a,b]=q.at(side*.38,.46);
    art.uplight(a,b,3.95,10);
  }
  const terrace=q.rectangle(0,.45,1.79,.84);
  art.grade(terrace,.121,'#b4a68d');
  const facade=edgeFacing(walls(art,q.rectangle(0,.81,1.23,.09)),0,1);
  art.prism(q.rectangle(0,.81,1.23,.09),land+.1,.28,'#9f8c71','#b5a07f');
  word(facade,'JEWEL OF NIZAM',.5,land+.275,.017,'#ead7ab',false,.020,'lamp');
  const walkup:Ring=[q.at(-.54,.89),q.at(-.61,1.22),q.at(-.45,1.53),q.at(-.09,1.83)];
  walk(art,walkup,.49,'#b7a58a',.13);
  for(let i=0;i<4;i++){
    const p=q.at(-.61+i*.06,1.22+i*.123);
    art.box(...p,.44,.17,.061,art.floor(...p)+.094,'#c6b598',.61);
  }
  railings(art,[q.at(-.83,1.14),q.at(-.68,1.56),q.at(-.31,1.85)],.22,'#817c68');
  for(const p of [q.at(-.89,.90),q.at(.77,.91)])poleLight(art,...p,.44);
}
