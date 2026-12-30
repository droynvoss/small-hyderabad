import { basketball, football, volleyball } from './college-courts';
import { yard } from './heritage-district-kit';
import { compoundWall, stoneWalk } from './alwal-scenery';
import { loyolaWalk } from './alwal-walks';
import { edgeFacing, namedMark, poleLight, walls } from './hitec-facade';
import { frame, oval, rectangularPad, type Ring, type SiteArt } from './site-model-kit';
import raw from './loyola-grounds.json';

// OSM way 740791606, corrected to the road edges and roof outlines in
// Esri World Imagery. The church retains its own model and forecourt.
// Sports: loyolaacademy.edu.in/department-of-physical-education/
const grounds=raw as {
  yards:Ring[]; walls:Ring[]; gates:[number,number,number][];
  walks:Ring[]; auxiliary:Ring[]; orchard:number; trees:Ring;
};

function portal(art:SiteArt,index:number){
  const [x,z,a]=grounds.gates[index],site=yard(art,x,z,-a),y=art.floor(x,z);
  const main=index===1,span=main?1.4:1.14;
  for(const side of [-1,1]){
    const u=side*span/2,h=site.grade(u,0);
    site.box(u,0,.21,.23,y+.65-h,h,'#b58b70');
    site.box(u,0,.25,.27,.07,y+.61,'#f0e3c9');
    site.box(u,0,.16,.18,.074,y+.675,'#dbbe84','lamp');
  }
  if(index<2){
    const arch=site.rectangle(0,0,span+.1,.18);
    art.prism(arch,y+.64,.19,'#1c4862','#e5dbbc');
    const front=edgeFacing(walls(art,arch),Math.sin(a),Math.cos(a));
    namedMark(front,'LOYOLA CREST','LOYOLA ACADEMY',.5,y+.737,span-.16,.145,.012,'#fff6d8');
  }
}

function athletics(art:SiteArt){
  const field=yard(art,232.56,-1154.54,-.178);
  const track=(radius:number):Ring=>Array.from({length:50},(_,i)=>{
    const a=(i%25)/24*Math.PI+(i<25?0:Math.PI);
    return field.at(radius*Math.cos(a),(i<25?3.61:-3.61)+radius*Math.sin(a));
  });
  art.grade(track(4.74),.028,'#b29369');
  art.grade(track(3.65),.037,'#81935e');
  for(const radius of [3.69,3.94,4.19,4.44,4.69]){
    const lane=track(radius);
    art.path([...lane,lane[0]],.014,.046,'#e4cca2');
  }
  football(art,field,4.93,7.57,'#c5ad80');
  const q=yard(art,247.69,-1152.28,-.30);
  const pitch=oval(247.69,-1152.28,5.4,7.67,64,.30);
  art.grade(pitch,.035,'#b29467');
  const rope=oval(247.69,-1152.28,4.93,7.19,64,.30);
  art.path([...rope,rope[0]],.025,.045,'#f4dbad');
  art.grade(q.rectangle(0,0,.86,2.67),.047,'#b8aa82');
  art.grade(q.rectangle(0,0,.34,2.32),.051,'#d2c49c');
  for(const sign of [-1,1]){
    const v=1.005*sign;
    art.path([q.at(-.22,v),q.at(.22,v)],.014,.056,'#fff0cd');
    for(let i=-1;i<=1;i++)q.box(.012*i,v,.007,.008,.075,q.grade(0,v)+.05,'#e9ddca');
  }
  const row=yard(art,240.96,-1143.53,.32);
  for(let i=0;i<5;i++){
    row.box(0,-.88-i*.15,2.95,.16,.45-i*.071,row.grade(0,-.88-i*.15),'#d9cbaf');
  }
}

function solar(art:SiteArt,ring:Ring,height:number,starts:number[],count:number){
  const body=frame(ring),y=art.floor(body.x,body.z)+height+.025;
  for(const v of starts)for(let i=0;i<count;i++){
    const u=(i-(count-1)*.5)*(body.w-.46)/count;
    if(body.w>12&&Math.abs(u)<1.16)continue;
    art.box(...body.at(u,v),(body.w-.46)/count-.047,.39,.036,y,'#30536a',body.angle);
  }
}

export function* loyolaCampus(art:SiteArt,blocks:Ring[],academic:(
  art:SiteArt,ring:Ring,height:number,name:string,style:'college'|'library',roof:string
)=>void){
  const [farm,college]=grounds.yards;
  art.grade(farm,.009,'#9ca56d');
  art.grade(college,.009,'#91a565');
  // Keep the public road and internal service drives in the road layer.
  // Only the short missing apron at the south gate is needed.
  art.path([[205.84,-1088.64],[206.3,-1087.79]],.41,.032,'#898575');
  for(const wall of grounds.walls){
    compoundWall(art,wall,.227,'#c4b69c');
    yield;
  }
  for(let i=0;i<grounds.gates.length;i++)portal(art,i);
  for(const walk of grounds.walks)stoneWalk(art,walk,.234);
  stoneWalk(art,loyolaWalk,.29);
  const heights=[1.49,1.36,1.18,.91,.71,1.15,1.47,1.14,1.04,.63,.91,.92];
  const roofs=['#b8b8ac','#d4cbb0','#b7c0ad','#729c81','#b9d0aa','#a6ac9a',
    '#d8cec1','#729981','#d8c9b4','#8eb795','#dbd8c5','#88ae96'];
  for(const [i,ring] of blocks.entries()){
    const h=heights[i];
    academic(art,ring,h,i===0?'LOYOLA ACADEMY':i===1?'LIBRARY':'',i===1?'library':'college',roofs[i]);
    if(i===0){
      const main=frame(ring),y=art.floor(main.x,main.z)+h+.022;
      const roof=yard(art,214.33,-1113.86,-.54);
      for(let j=-3;j<=3;j++)roof.box(j*.76,0,.71,.67,.042,y,'#365369');
      const back=yard(art,212.35,-1117.36,-.54);
      for(let j=-2;j<=2;j++)for(const v of [-.34,.34])back.box(j*.93,v,.88,.62,.042,y,'#375769');
    }
    if(i===6){
      solar(art,ring,h,[-.47,.11],14);
      const f=frame(ring),y=art.floor(f.x,f.z);
      const [x,z]=f.at(0,.95);
      art.cylinder(x,z,.76,h+.055,y,'#e9ceaa',24);
      art.cylinder(x,z,.78,.11,y+h+.045,'#b65244',24,.71);
      for(const n of [1,2,3])art.cylinder(x,z,.77,.16,y+.34*n,'#56787d',24);
      art.grade(oval(227.43,-1140.21,1.35,1.35),.042,'#c3ac90');
    }
    if(i===8)solar(art,ring,h,[.37],10);
    yield;
  }
  for(const [i,p] of grounds.auxiliary.entries()){
    const h=[.94,.46,1.54,.44,.53,.72][i];
    academic(art,p,h,'','college',['#7b9c6e','#d7d5c4','#84aa96','#acac97','#bab29d','#e2dcce'][i]);
    yield;
  }
  // Paired hard courts and the three adjoining clay courts south of the hall.
  art.grade(rectangularPad(211.73,-1125.18,7.37,8.26,.077),.035,'#cc9d71');
  for(let i=-1;i<=1;i++)volleyball(art,yard(art,211.49+i*2.07,-1127.38-i*.16,-.077));
  for(const i of [-1,1])basketball(art,yard(art,211.85+i*1.505,-1123.465-i*.115,-.077),2.26,3.6,true);
  for(const [x,z] of [[208.1,-1128.62],[214.89,-1129.04],[208.73,-1121.56],[215.29,-1122.04]])poleLight(art,x,z,.85);
  art.grade(rectangularPad(205.05,-1123.3,3.65,10.46,.284),.033,'#c7aa78');
  yield;
  athletics(art);
  yield;
  // The west plots and eastern orchard are separated by a rough access lane.
  const beds=yard(art,226.62,-1180.36,.20);
  for(let row=0;row<7;row++)for(let col=0;col<3;col++){
    const x=(col-1)*3.5,z=(row-3)*3.11;
    art.grade(beds.rectangle(x,z,3.34,2.95),.025,['#7b9752','#a18b5d','#8f9f60','#aa975f'][(row+col)%4]);
    for(let i=-3;i<=3;i++)art.path([beds.at(x+i*.44,z-1.44),beds.at(x+i*.44,z+1.44)],.065,.032,'#b6a36b');
  }
  // Nursery plots and the cleared earthworks just west of the track.
  const nursery=yard(art,220.9,-1157.8,.254);
  art.grade(nursery.rectangle(0,0,9.12,12.46),.026,'#aa996f');
  for(let row=0;row<3;row++)for(let col=0;col<2;col++){
    const x=(col-.5)*4.1,z=(row-1)*3.85;
    art.grade(nursery.rectangle(x,z,3.8,3.45),.035,['#bca67b','#9e9862','#ae8757','#76884c','#ad946a','#978354'][row*2+col]);
  }
  const teachingGarden=yard(art,230.86,-1136.48,.29);
  for(const x of [-1,1])art.grade(teachingGarden.rectangle(x,.15,1.76,3.39),.036,'#b5926d');
  const apron=yard(art,221.3,-1102.31,-.52);
  art.grade(apron.rectangle(0,0,2.45,1.57),.025,'#c4b598');
  // The paved link between the library court and the footway.
  art.grade(oval(221.94,-1124.42,.81,.70),.036,'#d0bd99');
  art.path([[222.02,-1125.21],[221.94,-1124.42],[221.78,-1123.25]],.24,.041,'#d6c7ac');
  const colors=['#547e48','#578b63','#779756','#42795a','#79934a','#3d7252'];
  for(const [i,[x,z]] of grounds.trees.entries()){
    // Maintain rows of younger trees north of the playing fields. Mature
    // rain trees shade the lower campus and the Suchitra road frontage.
    const h=(i<grounds.orchard?1.38:z<-1162?1.72:1.95)+((i*37)%13)*.055;
    art.tree(x,z,h,colors[(i*11)%colors.length],i>=grounds.orchard&&i%17===0);
    if(i%16===15)yield;
  }
}
