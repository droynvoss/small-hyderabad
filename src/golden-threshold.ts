import { doorOn, flutedColumn, wideSteps, yard, openArch } from './heritage-district-kit';
import { edgeFacing, roofEdge, walls, word } from './hitec-facade';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const core:Ring=[[96.64,185.08],[98.19,185.30],[97.83,188.01],[96.17,187.78],[96.37,186.68],[96.05,186.63],[96.23,185.74],[96.54,185.78]];
// The stone-and-iron frontage is visible from Abids South 2nd Street.
// The larger gate opens onto the court at the north end of the parcel.
const westWall:Ring=[[94.60,183.04],[94.28,184.14],[93.88,185.78],[93.53,187.41],[93.53,188.06],[94.42,188.35]];
const rearWall:Ring=[[94.42,188.35],[95.55,189.05],[97.42,189.43],[98.10,189.31],[99.33,183.74]];
const northWest:Ring=[[94.60,183.04],[96.01,183.31],[96.60,183.43]];
const northEast:Ring=[[97.40,183.58],[99.33,183.74]];
const stepsStart:[number,number]=[95.97,186.67];
const stone='#a49c8d', cap='#c1b7a5', iron='#304239', warm='#e5dcc6', trim='#faf2de';
const door='#68584a', roof='#b9a998', earth='#aea38c';

function boundary(art:SiteArt,run:Ring,rail:boolean) {
  for(let i=1;i<run.length;i++){
    const a=run[i-1],b=run[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]), count=Math.ceil(len/.67);
    for(let k=0;k<count;k++){
      const x=a[0]+(b[0]-a[0])*(k+.5)/count,z=a[1]+(b[1]-a[1])*(k+.5)/count;
      const s=yard(art,x,z,angle),base=art.floor(x,z)-.08,h=rail?.30:.47,span=len/count;
      s.box(0,0,span+.016,.13,h,base,stone,'granite');
      for(let course=1;course<3;course++){
        s.box(0,0,span,.136,.009,base+h*course/3,'#827e73');
        for(const u of (course===1?[-.24,.19]:[-.06,.36]))s.box(span*u,0,.009,.137,h*.29,base+h*(course-1)/3,cap);
      }
      s.box(0,0,span+.016,.161,.026,base+h,cap);
      if(!rail)continue;
      s.box(-span/2,0,.109,.159,.28,base+h,stone,'granite');
      s.box(-span/2,0,.134,.182,.039,base+h+.277,cap);
      s.box(0,0,span,.017,.018,base+h+.22,iron,'metal');
      s.box(0,0,span,.018,.014,base+h+.064,iron,'metal');
      for(let j=1;j<8;j++)s.box(span*(j/8-.5),0,.010,.011,.24,base+h+.027,iron,'metal');
    }
  }
}

export function* buildGoldenThreshold(art:SiteArt) {
  const court=yard(art,96.95,186.53,.181);
  const y=art.floor(...court.at(0,0))+.15;
  const veranda=yard(art,96.18,186.63,1.748);
  const outline=veranda.rectangle(0,0,2.34,.63);
  art.grade([[94.5,184.31],[98.72,184.54],[98.33,187.9],[96.95,188.93],[94.18,187.76]],.029,'#a29d81');
  art.grade(oval(97.08,184.20,.66,.54,24),.039,'#bdb293');
  art.path([[97.03,183.22],[96.96,183.50],[96.95,184.10],[96.63,184.68],[95.8,185.31],stepsStart],.39,.048,'#c5ba9f');
  art.path([[95.71,185.13],[95.59,186.39],[95.56,187.55],[96.41,188.01],[97.88,188.21]],.36,.045,'#b3a789');

  art.prism(core,y-.165,.97,warm,roof,[],'lime-plaster');
  roofEdge(art,core,y+.823,trim,.041);
  roofEdge(art,core,y+.750,'#b5a58f',.033);
  art.prism(outline,y-.15,.16,'#cabca2','#dfd4bd');
  art.prism(outline,y+.629,.105,warm,'#c2b299',[],'lime-plaster');
  roofEdge(art,outline,y+.765,trim,.049);
  for(const f of walls(art,core)){
    if(f.length<.33)continue;
    const n=Math.max(1,Math.floor(f.length/.46));
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      doorOn(art,f,t,y+.097,.198,.421,trim,f.nx<-.3?'#756a51':door,'pointed');
      f.ledge(t-.081,t+.081,y+.083,y+.105,.038,'#baa891');
    }
  }
  for(const u of [-1.17,-.72,-.24,.24,.72,1.17]){
    const [x,z]=veranda.at(u,.245);
    flutedColumn(art,x,z,y,.558,.029,trim,'#f7edda');
    veranda.box(u,.245,.082,.081,.066,y+.042,trim);
  }
  for(const [i,u] of [-.96,-.48,0,.48,.96].entries()){
    const [x,z]=veranda.at(u,.245);
    const edge=yard(art,x,z,veranda.turn);
    openArch(art,edge,.435,.337,y+.016,.524,.608,.075,warm,trim);
    if(i===2)continue;
    edge.box(0,-.005,.304,.023,.016,y+.161,'#e4d7bf');
    for(let k=-3;k<=3;k++)edge.box(k*.039,-.005,.015,.017,.140,y+.024,'#ecdfc6');
  }
  const westSteps=yard(art,...veranda.at(0,.48),veranda.turn);
  wideSteps(art,westSteps,0,.10,.71,.16,.27,y-.16,'#cabea8',6);
  const rear=court.rectangle(0,1.15,1.98,.47);
  art.prism(rear,y-.10,.545,warm,roof,[],'lime-plaster');
  roofEdge(art,rear,y+.456,trim,.052);
  for(const u of [-.54,.54]){
    court.box(u,.46,.452,.355,.052,y+.816,trim);
    court.box(u,.46,.378,.286,.023,y+.866,'#d5c8af');
  }
  yield;

  for(const edge of [westWall,northWest,northEast])boundary(art,edge,true);
  boundary(art,rearWall,false);
  const gate=yard(art,97,183.5,.18),g=art.floor(...gate.at(0,0));
  for(const u of [-.42,.42]){
    gate.box(u,0,.146,.167,.56,g,stone,'granite');
    gate.box(u,0,.185,.20,.050,g+.56,cap);
    gate.box(u*.94,.21,.392,.022,.016,g+.348,iron,'metal');
    gate.box(u*.94,.36,.392,.022,.013,g+.172,iron,'metal');
    for(let i=0;i<7;i++)gate.box(u*.96+(i-3)*.049,.21+(i-3)*Math.sign(u)*.046,.014,.014,.37,g+.045,iron,'metal');
  }
  const board=walls(art,gate.rectangle(.88,.072,.59,.047));
  gate.box(.88,.072,.59,.047,.155,g+.26,'#355247');
  word(edgeFacing(board,.18,-1),'GOLDEN THRESHOLD',.5,g+.34,.0082,'#f5ead5',false,.004);

  for(const [x,z,h] of [[94.73,184.99,1.46],[94.53,186.07,1.78],[95.34,187.88,1.34],[98.45,184.91,1.46],[97.76,188.72,1.4]] as const)
    art.tree(x,z,h,'#657746',false);
  for(const [x,z] of [[95.88,185.52],[95.57,186.07],[95.45,187.24],[97.82,184.61],[97.36,184.95]] as MapPoint[]){
    const h=art.floor(x,z);
    art.cylinder(x,z,.077,.09,h,'#ac7357',9,.062);
    art.ellipsoid(x,z,h+.137,.093,.091,.079,'#75844f');
  }
  art.uplight(...veranda.at(-.73,.49),2.7,5);
  art.uplight(...veranda.at(.71,.49),2.7,5);
  yield;
}
