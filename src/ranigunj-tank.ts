import { buildFrontage } from './landmark-boundaries';
import { walls, poleLight, roofEdge, facadeMark, type Wall } from './hitec-facade';
import { oval, type Ring, type SiteArt } from './site-model-kit';

const ivory='#e1dfd1', rust='#974638', slate='#586675', glass='#34576a', cap='#ccc8b8';
const civic:Ring=[[232.32,-253.94],[235.36,-252.63],[232.92,-247.44],[231.59,-247.99]];
const north:Ring=[[233.52,-264.35],[237.91,-262.83],[237.39,-261.36],[236.2,-261.52],[236.08,-261.38],[232.98,-262.28]];
const wing:Ring=[[234.93,-260.68],[236.65,-260.43],[236.14,-257.10],[234.41,-257.37]];
const shelter:Ring=[[232.55,-258.41],[233.94,-258.18],[233.34,-254.71],[232.09,-254.92]];

function shell(art:SiteArt,p:Ring,height:number,color:string,roof:string){
  const {low,high}=art.gradeRange(p),base=high+.074,top=base+height;
  art.prism(p,low-.08,base-low+.08,'#a59e90',cap);
  art.prism(p,base,height,color,roof);
  roofEdge(art,p,top+.016,ivory,.048);
  return {base,top,sides:walls(art,p)};
}

function entrance(face:Wall,t:number,y:number,w:number){
  const {art,length}=face,r=w/length;
  face.panel(t-r,t+r,y,y+.318,'#23384a','glass',.036);
  for(const i of [-1,0,1])face.panel(t+i*r-.009/length,t+i*r+.009/length,y,y+.31,cap,'metal',.043);
  face.ledge(t-r*1.22,t+r*1.22,y+.303,y+.344,.179,ivory);
  for(let j=0;j<3;j++){
    const [x,,z]=face.point(t,y,.052*(j+.5)),g=art.floor(x,z);
    const top=y+(g+.05-y)*(j+1)/4;
    art.box(x,z,w*2.2,.053,top-g+.052,g-.052,cap,Math.atan2(face.nx,face.nz));
  }
}

// West elevation on PVNR Marg. The blue core and OUT bay share the
// podium grid. The long opposite face follows the bend in MG Road.
function* bhavan(art:SiteArt){
  const {base,top,sides}=shell(art,civic,2.95,ivory,'#999384');
  for(const [side,f] of sides.entries()){
    const count=[8,15,4,15][side];
    const long=side%2===1;
    f.ledge(0,1,base+.336,base+.442,.063,rust);
    f.ledge(0,1,top-.081,top,.067,ivory);
    for(let j=0;j<count;j++){
      const a=(j+.06)/count,b=(j+.94)/count;
      f.panel(a,b,base+.024,base+.336,'#36414a','glass');
      if(long&&j===6){
        f.ledge(a-.005,b+.005,base+.01,top+.049,.098,rust);
        f.panel(a+.003,b-.003,base+.125,top-.027,'#397694','glass',.102);
        for(let k=1;k<8;k++)f.panel(a+.003,b-.003,base+.41+.31*k,base+.425+.31*k,ivory,'metal',.106);
        continue;
      }
      f.ledge(j/count,(j+.087)/count,base,top-.045,.067,ivory);
      for(let k=0;k<8;k++){
        const y=base+.473+k*.306;
        f.panel(a,b,y,y+.216,(k*3+j*7)%17===4?'#ebc791':k%3===1?glass:'#3d515b',
          (k*3+j*7)%17===4?'window-light':'glass',.016);
        f.panel(a,b,y+.117,y+.13,'#9aaba9','metal',.022);
        f.panel((a+b)/2-.005,(a+b)/2+.005,y,y+.215,'#a6aba5','metal',.024);
        if((j*3+k*11+side)%7===0){
          f.ledge(a,a+.118/f.length,y-.018,y+.062,.082,'#d8d4c5');
          f.panel(a+.012/f.length,a+.106/f.length,y,y+.044,slate,'metal',.085);
        }
      }
    }
    if(long){
      for(let i=1;i<=8;i++)f.ledge(.001,.999,base+.416+i*.306,base+.441+i*.306,.036,cap);
      entrance(f,.294,base,.25);
    }
    yield;
  }
  const west=sides[3];
  west.panel(.483,.595,base-.022,base+.312,'#202431','solid',.079);
  west.ledge(.476,.603,base+.303,base+.449,.107,rust);
  facadeMark(west,'OUT',.54,base+.374,.237,.081,.115,ivory,false,null);
  for(const t of [.473,.602]){
    const [x,,z]=west.point(t,0,.179),y=art.floor(x,z)+.042;
    art.cylinder(x,z,.019,.138,y,'#31343b',8);
    art.cylinder(x,z,.02,.052,y+.074,'#efad3d',8);
  }
  for(const [x,z,w,d,h] of [[233.36,-252.2,1.26,.57,.23],[232.67,-249.98,1.1,.52,.277],[232.39,-248.92,.55,.41,.18]]){
    art.box(x,z,w,d,h,top,'#bcb6a9',-.21);
    art.box(x,z,w+.041,d+.04,.022,top+h,ivory,-.21);
  }
  for(const [x,z] of [[234.12,-251.74],[232.66,-250.65],[232.39,-248.48]]){
    art.cylinder(x,z,.111,.159,top,slate,10);
    art.cylinder(x,z,.119,.025,top+.159,'#74808a',10);
  }
}

function* offices(art:SiteArt){
  const {base,top,sides}=shell(art,north,1.589,'#a6b4bb','#c3c1b4');
  for(const [i,f] of sides.entries()){
    if(f.length<.42)continue;
    const bays=Math.ceil(f.length/.39);
    f.panel(.02,.98,base,base+.347,'#263844','glass',.013);
    for(let k=0;k<=bays;k++)f.ledge(Math.max(0,k/bays-.012),Math.min(1,k/bays+.012),base,base+.342,.054,cap);
    for(let j=0;j<4;j++){
      const bottom=base+.366+j*.301;
      f.panel(.02,.98,bottom,bottom+.216,j===2?'#2d5f79':'#22495f','glass',.018);
      f.ledge(.001,.999,bottom-.051,bottom+.01,.048,'#b8c1c3');
      for(let k=1;k<bays;k++)f.panel(k/bays-.003,k/bays+.003,bottom,bottom+.216,'#b9c5ca','metal',.025);
    }
    if(i===5)entrance(f,.27,base,.19);
  }
  art.box(236.93,-262.16,.68,.68,.27,top,'#a9aba5',-.32);
  for(let j=0;j<3;j++)art.box(234.05+j*.48,-263.69+j*.164,.369,.244,.085,top,'#8f948e',-.32);
  yield;
  const annex=shell(art,wing,1.071,'#ddd3bb','#d0cfc1');
  for(const [i,f] of annex.sides.entries()){
    const n=Math.max(3,Math.round(f.length/.464));
    for(let j=0;j<n;j++)for(let k=0;k<3;k++){
      const y=annex.base+.082+k*.329;
      f.panel((j+.14)/n,(j+.86)/n,y,y+.209,glass,'glass',.017);
      f.ledge((j+.07)/n,(j+.93)/n,y+.204,y+.235,i===1?.122:.048,ivory);
    }
    if(i===1)entrance(f,.48,annex.base,.175);
  }
  art.box(235.27,-257.68,.68,.62,.211,annex.top,cap,-.166);
  const carport=shell(art,shelter,.36,'#cdc4ae','#e1dad0');
  for(let i=0;i<8;i++){
    carport.sides[3].panel((i+.12)/8,(i+.91)/8,carport.base,carport.base+.302,'#435258','metal');
    art.beam(carport.sides[3].point(i/8,carport.top+.015),carport.sides[1].point(1-i/8,carport.top+.015),.025,cap);
  }
  art.box(233.39,-258.91,1.26,.72,.386,art.floor(233.39,-258.91),'#879aa6',-.143);
  art.box(233.39,-258.91,1.31,.75,.046,art.floor(233.39,-258.91)+.386,'#467593',-.143);
  const basin=oval(236.89,-255.87,.929,.929,28),level=art.gradeRange(basin).high+.148;
  art.prism(basin,level-.33,.33,'#8b8575','#605d52');
  roofEdge(art,basin,level+.019,'#9b9788',.051);
}

function* build(art:SiteArt){
  const grounds:Ring=[[231.17,-246.65],[231.08,-251.91],[231.66,-253.04],[232.04,-258.34],[232.77,-264.83],
    [241.19,-261.86],[233.13,-246.27]];
  art.grade(grounds,.038,'#b5ad9e');
  art.grade([[237.6,-261.42],[239.83,-260.69],[236.14,-253.69],[233.49,-254.45],
    [234.32,-256.93],[236.31,-256.61]],.045,'#87925e');
  art.path([[230.97,-251.35],[231.72,-251.33],[231.61,-250.96]],.37,.052,'#77797a');
  art.path([[235.83,-251.63],[235.44,-251.79],[233.31,-247.37],[232.09,-246.95],[230.9,-247.45]],.385,.051,'#8e8d89');
  yield* bhavan(art);
  yield* offices(art);
  yield* buildFrontage(art,[
    [[231.14,-247.01],[231.17,-246.65],[233.13,-246.27],[235.57,-250.99]],
    [[235.99,-251.8],[241.19,-261.86],[233.26,-264.66]],
    [[232.27,-261.45],[232.04,-258.34],[231.84,-255.49]],
    [[231.79,-254.51],[231.66,-253.04],[231.08,-251.91],[231.09,-251.76]],
    [[231.11,-250.98],[231.14,-248.08]],
  ],{masonry:'#a59883',cap:'#e8dcca',iron:'#4c5960',base:.085,rail:.112,pitch:1.28,picketSpacing:.081});
  for(const [x,z] of [[231.52,-249.8],[231.59,-250.52],[231.98,-253.21],[233.13,-247.0],
    [235.49,-252.05],[235.14,-251.32],[234.81,-250.64],[234.49,-249.95]]){
    art.parkVehicle('car',x,z,x<232?.02:-.48,.393,.06,'#eeeae3');
  }
  for(const [x,z] of [[232.64,-261.55],[232.93,-261.41],[233.24,-261.28],[233.55,-261.18]])
    art.parkVehicle('car',x,z,1.29,.416,.065,x>233?'#344b56':'#c5cabe');
  for(const [x,z] of [[231.81,-252.55],[233.47,-247.84],[231.42,-248.48],[232.92,-263.2]])art.tree(x,z,.89,'#6a8b46',true);
  for(const [i,[x,z]] of ([[232.39,-246.75],[235.62,-253.37],[234.26,-254.99],[234.69,-255.47],
    [236.11,-254.21],[236.56,-254.61],[238.28,-257.04],[238.93,-258.21],[239.66,-259.83],
    [238.75,-260.51],[238.22,-259.39],[237.07,-257.78],[237.29,-260.38],[232.38,-259.86],
    [233.59,-260.19],[234.17,-260.86],[235.15,-256.51],[234.64,-256.15]] as Ring).entries())
    art.tree(x,z,.88+i%4*.13,['#57834e','#577442','#708f46'][i%3],false,'canopy');
  for(const [x,z] of [[231.34,-251.81],[235.86,-252.37],[233.51,-247.16],[232.51,-259.47]])
    poleLight(art,x,z,.562);
}

export const builders:Record<string,(art:SiteArt)=>Generator<void>>={'ranigunj:tank-buddha':build};
