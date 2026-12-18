import { gardenTree } from './alwal-scenery';
import { estateGate, estateWall } from './estate-boundary';
import { doorOn, flutedColumn, gable, yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import data from './club-grounds-survey.json';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const clubGrounds=data as unknown as {
  picket:Grounds & {courts:Ring[];pools:Ring[];cricket:Ring;pitch:Ring};
  deccan:Grounds & {buildings:{p:Ring;h:number;roof:string}[];yard:Ring;court:Ring;pool:Ring};
};
type Grounds={walls:Ring[];gates:Ring[];drives:Ring[];gardens:Ring[];trees:Ring};

function* plantedGround(art:SiteArt,survey:Grounds,index:number) {
  art.grade(survey.walls.flat(),.022,'#869370');
  for(const [i,bed] of survey.gardens.entries())art.grade(bed,.034,i%2?'#728657':'#829769');
  for(const [i,drive] of survey.drives.entries()){
    const width=i?.29:.56;
    art.path(drive,width,.078,'#d3c6ac');
    art.path(drive,width-.061,.09,i?'#b59c82':'#85837b');
    yield;
  }
  for(const border of survey.walls){
    for(let j=0;j<border.length-1;j+=4){
      estateWall(art,border.slice(j,j+5));
      yield;
    }
  }
  for(const [i,gate] of survey.gates.entries())
    estateGate(art,gate,i===0?(survey===clubGrounds.picket?'SECUNDERABAD CLUB':'DECCAN CLUB'):undefined);

  // These positions leave the courts, approaches and clubhouse roofs clear.
  for(const [i,[x,z]] of survey.trees.entries()){
    const h=.83+(i%5)*.155;
    if(i%7===2)art.tree(x,z,h,'#6d895a',true);
    else if(i%4===0)gardenTree(art,x,z,h,37+index+i);
    else art.tree(x,z,h,i%3?'#4d7448':'#648652',false,'canopy');
    if(i%8===7)yield;
  }
}

function terraceTable(art:SiteArt,x:number,z:number,shade:string) {
  const y=art.floor(x,z)+.08;
  art.cylinder(x,z,.106,.037,y+.105,'#e7d5aa',10);
  art.cylinder(x,z,.016,.352,y,'#786652',6);
  art.cylinder(x,z,.233,.094,y+.34,shade,10,.035);
  for(const dir of [-1,1]){
    art.box(x+.158*dir,z,.085,.107,.068,y,'#88684c');
    art.box(x+.194*dir,z,.017,.107,.129,y,'#987753');
  }
}

function fountain(art:SiteArt,x:number,z:number,r:number) {
  const y=art.floor(x,z)+.069;
  art.cylinder(x,z,r,.092,y-.05,'#ded1b4',20);
  art.cylinder(x,z,r*.86,.018,y+.042,'#609ba1',20);
  art.cylinder(x,z,r*.14,.24,y,'#cfbf9d',10,r*.10);
  art.cylinder(x,z,r*.15,.082,y+.22,'#e3d6b9',12,r*.41);
  art.cylinder(x,z,.021,.091,y+.30,'#a2d6da',6);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    art.beam([x,y+.354,z],[x+r*.57*Math.cos(a),y+.065,z+r*.57*Math.sin(a)],.012,'#adced1');
  }
}

function reproject([a,b,c,d]:Ring,u:number,v:number):MapPoint {
  return [
    (a[0]+(b[0]-a[0])*u)*(1-v)+(d[0]+(c[0]-d[0])*u)*v,
    (a[1]+(b[1]-a[1])*u)*(1-v)+(d[1]+(c[1]-d[1])*u)*v,
  ];
}
function inset(p:Ring,x:number,z:number):Ring {
  return [reproject(p,x,z),reproject(p,1-x,z),reproject(p,1-x,1-z),reproject(p,x,1-z)];
}

function court(art:SiteArt,p:Ring,base:string,play:string,divider=true) {
  art.grade(p,.055,base);
  const inner=inset(p,.11,.092);
  art.grade(inner,.063,play);
  const white='#dedbc1';
  art.path([...inner,inner[0]],.019,.077,white);
  for(const u of [.18,.82])art.path([reproject(inner,u,0),reproject(inner,u,1)],.011,.078,white);
  for(const v of [.24,.5,.76])art.path([reproject(inner,0,v),reproject(inner,1,v)],.013,.078,white);
  art.path([reproject(inner,.5,.24),reproject(inner,.5,.76)],.012,.078,white);
  if(divider){
    const a=reproject(p,.055,.5),b=reproject(p,.945,.5);
    const y=art.floor(...a),end=art.floor(...b);
    art.beam([a[0],y+.166,a[1]],[b[0],end+.166,b[1]],.014,'#cbc7a9');
    art.beam([a[0],y+.080,a[1]],[b[0],end+.080,b[1]],.015,'#515c55');
    for(const [x,z] of [a,b])art.cylinder(x,z,.018,.158,art.floor(x,z)+.052,'#677565',6);
  }
}

function pool(art:SiteArt,p:Ring) {
  art.grade(p,.066,'#c5bcaa');
  const water=inset(p,.108,.068);
  art.water(water,.079,'#4b96a9');
  art.path([...water,water[0]],.040,.083,'#dad8c7');
  for(const u of [.29,.50,.71])art.path([reproject(water,u,.06),reproject(water,u,.94)],.013,.081,'#83bac5');
  for(const v of [.21,.77]){
    const [x,z]=reproject(p,.087,v),y=art.floor(x,z)+.074;
    for(const side of [-.027,.027])art.cylinder(x,z+side,.012,.095,y,'#b2bebb',6);
  }
}

export function* picketClubGrounds(art:SiteArt) {
  const survey=clubGrounds.picket;
  yield* plantedGround(art,survey,17);
  for(const [i,area] of survey.courts.entries()){
    court(art,area,i<2?'#486981':'#9b6250',i<2?'#51758b':'#698969');
    if(i<6){
      const [x,z]=area[0];
      poleLight(art,x-.055,z-.075,1.08);
    }
    yield;
  }
  for(const area of survey.pools)pool(art,area);
  // Stone landings join the narrower footpaths to the edges of the facilities.
  for(const [x,z] of [[352.06,-526.54],[346.39,-540.23],[345.54,-537.31],
    [361.39,-531.6],[348.40,-518.54]] as Ring)art.grade(oval(x,z,.259,.244,12),.074,'#c8b89d');
  art.grade([[345.29,-538.71],[349.39,-538.71],[348.85,-534.18],[347.27,-534.18],[347.14,-535.54],[345.32,-535.56]],.049,'#d0bda3');
  const pavilion=yard(art,348.42,-537.82,.056),base=pavilion.grade(0,0);
  pavilion.box(0,0,1.78,.78,.52,base,'#dbcdae');
  for(let i=-2;i<=2;i++){
    pavilion.box(i*.335,.393,.247,.018,.317,base+.103,'#47656a','glass');
    pavilion.box(i*.335,.51,.041,.041,.47,base+.05,'#f0e4c7');
  }
  gable(art,pavilion,0,.037,1.90,1.072,base+.52,.188,'#ab694e','#864d3e',.18);
  const ground=survey.cricket;
  art.grade(ground,.039,'#849557');
  const edge:Ring=ground.map(([x,z])=>[361+(x-361)*.91,-537+(z+537)*.91]);
  art.path([...edge,edge[0]],.025,.061,'#e6dec1');
  const strip=inset(survey.pitch,.31,.07);
  art.grade(strip,.055,'#c2a875');
  for(const v of [.06,.94]){
    art.path([reproject(strip,0,v),reproject(strip,1,v)],.023,.067,'#eee3bf');
    for(const u of [.41,.5,.59]){
      const [x,z]=reproject(strip,u,v);
      art.cylinder(x,z,.009,.081,art.floor(x,z)+.062,'#f6e2b8',5);
    }
  }
  yield;
  const stand=yard(art,357.78,-531.98,.47),y=stand.grade(0,0);
  for(let i=0;i<4;i++)stand.box(0,.08*i,1.66,.085,.117+.072*i,y,'#c5b799');
  for(const u of [-.79,0,.79])stand.box(u,.25,.047,.047,.71,y,'#546558');
  stand.box(0,.068,1.83,.53,.064,y+.695,'#576e63');
  for(const p of [[357.3,-535.58],[359.4,-541.76],[365.18,-539.81],[363.19,-534.11]] as Ring)
    poleLight(art,...p,1.36);

  // West lawn and poolside dining.
  art.grade(oval(340.1,-529.62,1.49,1.6),.052,'#638151');
  const walk=oval(340.1,-529.62,1.23,1.36);
  art.path([...walk,walk[0]],.174,.065,'#c8b396');
  art.path([[341.32,-529.62],[342.74,-529.62]],.193,.07,'#c8b396');
  fountain(art,340.1,-529.62,.55);
  for(const z of [-531.72,-527.55]){
    for(const x of [339.54,340.14,340.74])terraceTable(art,x,z,'#eee2bd');
    poleLight(art,341.38,z,.59);
  }
  for(const z of [-537.83,-537.2,-536.57])terraceTable(art,347.24,z,'#416963');
  for(const p of [[342.85,-532.39],[342.08,-529.88],[342.32,-527.26],[339.83,-525.35],[344.52,-530.62]] as Ring)
    poleLight(art,...p,.61);
}

export function* deccanClub(art:SiteArt) {
  const survey=clubGrounds.deccan;
  yield* plantedGround(art,survey,77);
  art.grade(survey.yard,.053,'#b9977e');
  art.grade([[458.42,-437.84],[460.36,-437.91],[460.41,-435.52],[458.43,-435.5]],.058,'#d2bf9d');
  pool(art,survey.pool);
  art.grade(oval(458.68,-440.04,.24,.24,12),.073,'#d4c6ab');
  for(const z of [-437.24,-436.03])terraceTable(art,458.64,z,'#f3dfb7');
  const hall=survey.court;
  court(art,hall,'#bf925f','#587e75');
  const roof=art.floor(...reproject(hall,.5,.5))+.767;
  for(const v of [0,.25,.5,.75,1]){
    const [x,z]=reproject(hall,0,v),[ex,ez]=reproject(hall,1,v);
    for(const [a,b] of [[x,z],[ex,ez]]){
      const y=art.floor(a,b);
      art.cylinder(a,b,.036,roof-y,y,'#d5d2bb',6);
    }
    art.beam([x,roof,z],[ex,roof,ez],.045,'#6b766d');
  }
  const f=frame(hall);
  gable(art,yard(art,f.x,f.z,-f.angle),0,0,f.w+.12,f.d+.12,roof,.185,'#68847d','#506d69');
  yield;
  for(const [i,part] of survey.buildings.entries()){
    const center=frame(part.p),y=art.floor(center.x,center.z);
    const base=Math.min(...part.p.map(p=>art.floor(...p)))-.085,top=y+part.h;
    const trim='#f0e9d6',faces=walls(art,part.p),front=edgeFacing(faces,-.48,.88);
    art.prism(part.p,base,top-base,'#d5cdb8',i===1?'#b7a995':part.roof);
    roofEdge(art,part.p,top-.049,trim,.066);
    for(const face of faces){
      if(face.length<.27)continue;
      const bays=Math.max(1,Math.round(face.length/(i===1?.39:.34)));
      const floors=i===0?2:1;
      for(let level=0;level<floors;level++){
        const sill=y+.116+level*.387;
        face.ledge(0,1,sill-.057,sill,.038,'#aa9780');
        for(let j=0;j<bays;j++){
          const t=(j+.5)/bays,entry=i===1&&face===front&&j===Math.floor(bays/2);
          doorOn(art,face,t,sill,face.length/bays*.74,i===1?.402:.284,trim,entry?'#664632':'#476061','round',j%3===0&&!entry);
          const [x,,z]=face.point((j+.032)/bays,sill,.052);
          if(i===1)flutedColumn(art,x,z,sill-.05,.478,.031,trim);
        }
      }
      if(i===1){
        for(let j=0;j<bays*3;j++){
          const t=(j+.5)/(bays*3);
          face.ledge(t-.065/bays,t+.065/bays,top,top+.105,.037,trim);
        }
        face.ledge(0,1,top+.104,top+.141,.054,trim);
      }
    }
    if(i===1){
      const [x,,z]=front.point(.5,y),q=yard(art,x,z,Math.atan2(-front.nx,front.nz));
      q.box(0,.134,.78,.281,.058,y+.063,'#d1bea2');
      q.box(0,.107,.77,.24,.051,y+.518,trim);
      q.box(0,.124,.71,.209,.117,y+.57,'#335653');
      word(front,'DECCAN CLUB',.5,y+.63,.014,'#f8dfaa',false,.237,'lamp');
      for(const side of [-1,1])flutedColumn(art,...q.at(side*.335,.186),y+.071,.45,.038,trim);
      art.uplight(...q.at(0,.39),1.21,2.1);
    }
    yield;
  }
  art.grade(oval(457.22,-439.07,.69,.665),.059,'#d2b899');
  fountain(art,457.22,-439.07,.34);
  for(const z of [-440.25,-439.67,-439.09])terraceTable(art,455.77,z,'#865644');
  for(const p of [[454.98,-439.09],[455.8,-441],[457.84,-440.68],[458.18,-438.17],[458.2,-436.7]] as Ring)
    poleLight(art,...p,.539);
}
