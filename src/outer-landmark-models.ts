import { fortGrandLandscape } from './fort-grand-roads';
import { chute, racers } from './escape-activity';
import { parkFence, shade } from './water-park-art';
export { escapeActivity } from './escape-activity';
import { seededRandom } from './geo.mjs';
import { type Ring, type SiteArt, type Point3 } from './site-model-kit';
import { yard, cross, wideSteps } from './heritage-district-kit';
import { walls, word, poleLight } from './hitec-facade';
import { compoundWall, gardenTree, shrub } from './alwal-scenery';
import { parkedCar } from './saidabad-art';
import survey from './outer-landmark-survey.json';
import type { OuterKey } from './outer-landmark-places';

const stone='#e9dfc8',ink='#384e54',paving='#c5baaa',silver='#bbc6c8';
const canopy=['#4b6f45','#5b814d','#74965a','#688a49','#3e6843'];
const cars=['#e7e3d9','#566272','#974638','#d1cdbf','#587179'];

function site(art:SiteArt,key:string){
  const {origin,turn,wall}=survey.find(s=>s.key===key)!;
  const q=yard(art,origin[0],origin[1],turn);
  const local=(points:number[][])=>points.map(([u,v])=>q.at(u,v));
  const ground=(points:number[][],color:string,h=.055)=>art.grade(local(points),h,color);
  const walk=(points:number[][],width:number,color=paving,h=.088)=>art.path(local(points),width,h,color);
  const plant=(u:number,v:number,h:number,i:number,palm=false)=>gardenTree(art,...q.at(u,v),h,97+i,palm?'palm':i%9?'shade':'flower');
  return {q,local,ground,walk,plant,wall};
}
function rail(art:SiteArt,path:Ring,color:string,h=.235,step=1.3){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(u-x,v-z)/step);
    let a:Point3=[x,art.floor(x,z),z];
    for(let j=1;j<=n;j++){
      const b=x+(u-x)*j/n,c=z+(v-z)*j/n,y=art.floor(b,c);
      for(const lift of [.094,h])art.beam([a[0],a[1]+lift,a[2]],[b,y+lift,c],.026,color);
      art.box(a[0],a[2],.052,.052,h+.045,a[1],color);
      a=[b,y,c];
    }
  }
  art.box(path.at(-1)![0],path.at(-1)![1],.052,.052,h+.045,art.floor(...path.at(-1)!),color);
}

function* church(art:SiteArt){
  const {q,local,walk,ground,wall,plant}=site(art,'loyola');
  const white='#edeee8',blue='#74bccf',trim='#387897',y=q.grade(0,0)+.093;
  ground(wall,'#86a36c');
  walk([[0,3.33],[0,1.19]],.798,'#cdbda5');
  // Pair of low blue return walls follows the bend in the Loyola drive.
  rail(art,local(wall),trim,.194,.41);
  for(const u of [-.46,.46]){
    const base=q.grade(u,2.23);
    q.box(u,2.23,.145,.16,.339,base,white);
    q.box(u,2.23,.171,.186,.045,base+.339,blue);
    cross(art,q,u,2.315,base+.101,.196,trim);
  }
  q.box(0,-.59,1.36,2.99,.88,y-.106,white);
  q.box(0,-1.69,1.41,.83,.067,y+.776,'#b8b6a6');
  const roof=yard(art,...q.at(0,-.144),q.turn+Math.PI/2);
  for(const s of [-1,1]){
    const a=roof.point(-1.18,0,y+1.275),b=roof.point(1.18,0,y+1.275);
    const face=[a,b,roof.point(1.18,.766*s,y+.795),roof.point(-1.18,.766*s,y+.795)];
    art.surface(s===1?face.reverse():face,s===1?'#a65745':'#bd6c54');
    for(let j=0;j<17;j++){
      const u=j*.145-1.16;
      art.beam(roof.point(u,0,y+1.283),roof.point(u,.767*s,y+.804),.012,'#cc8466');
    }
    q.box(s*.685,-.54,.063,2.99,.087,y+.71,blue);
    for(let j=0;j<6;j++){
      const v=-1.895+j*.478;
      q.box(s*.693,v,.062,.058,.71,y,blue);
      const [x,z]=q.at(s*.702,v+.199);
      art.arch(x,z,y+.207,.202,.39,q.angle+s*Math.PI/2,trim);
      art.arch(...q.at(s*.709,v+.199),y+.227,.154,.32,q.angle+s*Math.PI/2,'#9ebdc4',true,'window-light');
    }
  }
  yield;
  q.box(0,.949,1.49,.138,.866,y-.018,white);
  art.surface([q.point(-.745,1.016,y+.844),q.point(.745,1.016,y+.844),q.point(0,1.016,y+1.61)],white);
  for(const side of [-1,1]){
    art.beam(q.point(0,1.02,y+1.61),q.point(side*.756,1.02,y+.844),.038,blue);
    q.box(side*.319,1.127,.081,.244,.97,y+.203,blue);
    q.box(side*.545,1.042,.354,.118,.057,y+.608,blue);
    q.box(side*.502,1.047,.121,.026,.114,y+.373,ink);
    for(let j=0;j<5;j++)shrub(art,...q.at(side*.656,1.37+j*.132),.085,j,true);
  }
  q.box(0,1.15,.66,.272,.19,y-.007,stone);
  q.box(0,1.034,.437,.041,.36,y+.185,'#694338');
  q.box(0,1.105,.761,.343,.066,y+.59,blue);
  q.box(0,1.126,.833,.326,.057,y+1.132,blue);
  art.arch(...q.at(0,1.036),y+.65,.435,.458,q.angle,trim);
  art.arch(...q.at(0,1.047),y+.657,.301,.375,q.angle,'#7898aa',true,'glass');
  art.cylinder(...q.at(0,1.103),.048,.179,y+.661,stone,9,.026);
  art.ellipsoid(...q.at(0,1.103),y+.87,.037,.045,.032,white);
  cross(art,q,0,1.068,y+1.237,.247,trim);
  wideSteps(art,q,0,1.747,.646,.188,.479,y-.008,stone,7);
  for(const side of [-1,1]){
    art.beam(q.point(.338*side,1.774,y+.105),q.point(.338*side,1.26,y+.297),.017,silver);
    art.uplight(...q.at(.388*side,1.32),1.17,2.5);
  }
  word(walls(art,q.rectangle(0,1.105,.761,.343))[2],'ST FRANCIS XAVIER',.5,y+.623,.009,ink);
  for(let i=0;i<8;i++)plant(-2.1+i%2*.692,-2.25+Math.floor(i/2)*.774,.923+(i%3)*.19,i);
  for(let j=0;j<4;j++)plant(1.239,-2.37+.769*j,1.25+.12*(j%2),j+15);
  for(const u of [-.894,.13,.89])plant(u,-2.431,.92,41);
}

function* arena(art:SiteArt){
  const {q,ground,local,walk,wall,plant}=site(art,'arena');
  const y=q.grade(0,0)+.104;
  ground(wall,'#86926c');
  art.grade(q.rectangle(-.26,-6.68,12.54,5.68),.068,'#91a266');
  walk([[-5.53,4.04],[-5.53,-3.94],[5.54,-3.94],[5.54,4.04],[-5.53,4.04]],.717);
  art.grade(q.rectangle(6.146,0,2.135,8.91),.078,paving);
  compoundWall(art,local(wall),.227,'#a5a69b');
  q.box(-.65,0,8.82,6.72,1.382,y-.106,'#c9cecc');
  q.box(-.65,0,8.96,6.79,.088,y+1.276,'#e4e3d7');
  for(const s of [-1,1]){
    for(let j=0;j<30;j++)q.box(-4.968+j*.296,s*3.368,.021,.041,1.245,y,'#a3b1b3');
    for(let j=0;j<5;j++)q.box(-4.15+j*1.65,s*3.4,.58,.068,.468,y,'#78868a');
  }
  for(let row=0;row<7;row++){
    for(let j=0;j<13;j++){
      q.box(-4.627+j*.643,-1.853+row*.768,.605,.717,.043,y+1.365,(row+j)%4?'#304c63':'#395975','metal');
    }
    if(row%2===0)yield;
  }
  for(let j=0;j<9;j++){
    const u=-4.486+j*.951;
    q.box(u,-2.748,.789,.689,.172,y+1.366,'#a0a7a6');
    for(const side of [-1,1])art.cylinder(...q.at(u+.19*side,-2.74),.149,.028,y+1.543,'#565e61',9);
  }
  // East-facing foyer and the folded white entrance hood.
  q.box(4.33,0,1.366,6.55,1.16,y-.085,'#577985','glass');
  const front=walls(art,q.rectangle(4.33,0,1.366,6.55))[1];
  for(let j=0;j<24;j++){
    front.panel(j/24+.002,(j+1)/24-.002,y+.052,y+.886,j%5===1?'#bdd3d4':'#7596a1',j%5===1?'window-light':'glass');
    q.box(5.04,-3.26+j*.272,.06,.021,1.041,y,silver);
  }
  for(const h of [.397,.851,1.02])q.box(5.05,0,.082,6.57,.036,y+h,stone);
  q.box(4.76,0,1.94,6.81,.248,y+1.014,'#f1eee4');
  word(walls(art,q.rectangle(4.76,0,1.94,6.81))[1],'GMR ARENA',.5,y+1.15,.043,'#25558a');
  for(const v of [-3.15,-1.85,1.85,3.15]){
    art.beam(q.point(5.18,v,y),q.point(5.665,v,y+1.031),.079,'#e9e7dc');
    art.beam(q.point(5.18,v,y),q.point(5.18,v,y+1.031),.061,silver);
    art.glow(...q.at(5.4,v),y+.963,2.57,4);
  }
  q.box(5.31,0,.608,2.262,.046,y+.435,'#96b6ba','glass');
  walk([[5.47,0],[7.59,0]],1.46,'#b9b9ab',.083);
  for(let j=0;j<9;j++)q.box(6.127+j*.155,0,.071,1.293,.016,q.grade(6.127+j*.155,0)+.089,'#ede9db');
  const lot=[[9.5,.75],[9.5,6],[23.5,6],[23.5,-2.5],[9.5,-2.5],[9.5,-.75]];
  ground(lot,'#949896');rail(art,local(lot),'#78817d');
  walk([[8.18,0],[10.37,0],[10.37,4.65],[22.46,4.65]],.751,'#828782');
  for(let i=0;i<3;i++){
    for(let j=0;j<23;j++){
      const u=11.23+j*.516,v=-1.718+i*2.24;
      walk([[u,v],[u,v+.56]],.015,'#e6e2d8');
      if((j*7+i)%5<2)parkedCar(art,...q.at(u+.258,v+.28),q.turn+Math.PI/2,cars[(i+j)%5]);
    }
    yield;
  }
  for(let j=0;j<31;j++)plant(-7.87+j*.48,5.94,1.06+.195*(j%3),j);
  for(let j=0;j<18;j++)plant(-7.51,-7.91+j*.739,1.16+(j%4)*.137,41+j);
  for(const s of [-1,1])for(let j=0;j<8;j++)plant(6.93,s*(1.55+j*.633),.836,j,true);
}

function* escapePark(art:SiteArt){
  const {q,ground,local,walk,wall,plant}=site(art,'escape');
  const y=q.grade(0,0)+.122;
  ground(wall,'#86a363');parkFence(art,local(wall));
  art.grade(q.rectangle(.777,.35,11.17,4.86),.079,'#d9c7a5');
  walk([[4.73,-3.34],[4.73,-1.7],[5.79,.69],[5.84,1.39]],.94,'#ccbaa5');
  const ticket=q.grade(5,-2.89);
  q.box(4.75,-3.034,1.954,.153,.287,ticket+.827,'#157689');
  word(walls(art,q.rectangle(4.75,-3.034,1.954,.153))[0],'ESCAPE',.5,ticket+.97,.045,'#ffdc65',false,.017,'lamp');
  for(const u of [4.07,5.42]){
    q.box(u,-2.637,.057,.751,.068,ticket+.189,'#398488');
    for(const v of [-2.863,-2.316])q.box(u,v,.045,.049,.216,ticket+.058,stone);
  }
  for(const u of [5.764,6.878])q.box(u,-2.746,.042,.047,.454,ticket+.027,'#ae623b');
  for(let i=0;i<7;i++)q.box(5.824+i*.165,-2.758,.163,.307,.041,ticket+.394,i%2?stone:'#d8753d');
  q.box(6.24,-2.35,1.09,.72,.392,ticket+.03,stone);
  q.box(6.24,-2.713,.869,.042,.223,ticket+.164,'#326073','glass');
  q.box(6.24,-2.35,1.29,.96,.056,ticket+.418,'#c06542');
  const pool=(u:number,v:number,w:number,d:number)=>{
    art.grade(q.rectangle(u,v,w+.166,d+.166),.107,'#e7deba');
    art.water(q.rectangle(u,v,w,d),.123,'#49bbd4');
  };
  pool(.391,-1.543,6.15,.832);
  pool(.287,.193,5.88,1.362);
  pool(4.07,.404,1.428,3.441);
  pool(-1.185,1.876,3.89,1.387);
  // Sculpted waterfall at the head of the wave pool.
  const falls=q.grade(4.072,2.316)+.106;
  for(let j=0;j<13;j++){
    const a=(j-6)*.12;
    art.rock(...q.at(4.07+a,2.346),.177,.39+.28*Math.cos(a*3),falls+.203,'#91785f',j);
  }
  art.ellipsoid(...q.at(4.07,2.177),falls+.483,.308,.392,.189,'#b99160');
  for(const s of [-1,1])art.ellipsoid(...q.at(4.07+s*.114,2.008),falls+.53,.062,.036,.021,ink);
  for(let i=0;i<6;i++)art.taperedRod(q.point(3.979+i*.036,2.006,falls+.357),q.point(3.965+i*.041,1.83,falls),.021,.029,'#ccebea');
  yield;
  // Tall shared slide tower and two separate flights of stairs.
  for(const u of [-3.65,-2.91])for(const v of [-1.97,-.337]){
    q.box(u,v,.064,.066,1.964,y,'#e07839');
  }
  for(let j=0;j<4;j++){
    q.box(-3.28,-1.14,.971,1.85,.058,y+.386+j*.412,'#d2caba');
    for(let k=0;k<9;k++)q.box(-3.97,-1.74+(j%2?8-k:k)*.142,.358,.156,.046,y+j*.412+k*.047,silver);
  }
  q.box(-3.29,-1.14,1.142,2.08,.077,y+1.958,'#438998');
  for(let j=0;j<4;j++){
    const v=j%2?-.6:-1.74;
    art.beam(q.point(-4.14,v,y+.139+j*.412),q.point(-4.14,-2.34-v,y+.51+j*.412),.024,stone);
    for(const side of [-1,1])q.box(-4.14,-1.17+.57*side,.026,.026,.546,y+j*.412,stone);
    q.box(-3.735,-2.34-v,.14,.205,.045,y+.394+j*.412,silver);
  }
  const slide=(line:number[][],palette:string[],radius=.105)=>{
    for(let j=1;j<line.length;j++){
      const [u,v,h]=line[j-1],[x,z,t]=line[j],a=q.point(u,v,y+h),b=q.point(x,z,y+t);
      art.taperedRod(a,b,radius,radius,palette[(j-1)%palette.length],10);
      if(j<line.length-1)art.ellipsoid(b[0],b[2],b[1],radius,radius,radius,palette[j%palette.length]);
      if(j%5===1&&t>.42)q.box(x,z,.046,.046,t,y,'#e79949');
    }
  };
  const spiral=(cx:number,cz:number,r:number,sign:number)=>Array.from({length:24},(_,i)=>{
    const a=Math.PI+sign*i*.326;
    return [cx+r*Math.cos(a),cz+r*Math.sin(a),1.459-i*.042];
  });
  slide([[-3.27,-2.04,1.684],[-3.28,-2.43,1.57],[-2.45,-2.47,1.5],...spiral(-1.33,-2.406,.436,1),[-.32,-1.992,.243],[.14,-1.57,.089]],['#f4bb32','#fdf0be']);
  slide([[-3.22,-.28,1.686],[-3.22,.889,1.56],...spiral(-1.93,1.27,.543,-1),[-.61,.673,.092]],['#c8b322','#2e8865']);
  slide([[-2.992,-.28,1.231],[-2.94,2.154,1.055],[-2.33,2.422,.94],[-.986,2.353,.8],[-.28,1.375,.674],[.033,1.302,.61],[.424,1.487,.431],[.484,1.99,.086]],['#308676']);
  // Open flumes with raised sidewalls, crossheads and shared steel bents.
  for(const [i,v] of racers.entries()){
    const color=i<2?'#358cb4':'#e99d2e';
    const channel=(j:number,offset:number,h:number)=>{
      const {u,h:level}=chute(j/24);
      return q.point(u,v+offset,y+level+h);
    };
    for(let j=0;j<24;j++){
      art.surface([channel(j,-.079,0),channel(j,.079,0),channel(j+1,.079,0),channel(j+1,-.079,0)],i%2?'#a7e5ee':'#e2f2eb');
      for(const s of [-1,1]){
        const a=s*.079,b=s*.139;
        art.surface([channel(j,a,0),channel(j,b,.099),channel(j+1,b,.099),channel(j+1,a,0)],color);
        art.surface([channel(j,b,.099),channel(j,b,-.03),channel(j+1,b,-.03),channel(j+1,b,.099)],i%2?stone:color);
      }
      if(j%5===3&&i%2===0){
        const {u,h}=chute(j/24);
        q.box(u,v+.2,.065,.719,.05,y+h-.055,silver);
        if(h>.13)q.box(u,v+.2,.065,.064,h-.057,y,'#cd8334');
      }
    }
    const u=2.948;
    for(const s of [-1,1])q.box(u,v+s*.067,.022,.019,.127,y,'#bcccca');
    q.box(u,v,.025,.154,.02,y+.119,'#bcccca');
  }
  for(const u of [-3.66,-2.92]){
    for(let j=0;j<3;j++){
      const low=y+.457+j*.412;
      for(const s of [-1,1])art.beam(q.point(u,-1.18+s*.728,low),q.point(u,-1.18-s*.728,low+.348),.025,'#cb7539');
    }
  }
  yield;
  for(let j=0;j<7;j++)shade(art,...q.at(6.941,-1.365+j*.61),q.angle,j);
  // Pool ladders, a lifeguard stand and a small deck with changing cubicles.
  for(const v of [-.42,.39,1.31])for(const s of [-1,1]){
    art.beam(q.point(4.708,v+s*.076,y+.122),q.point(4.89,v+s*.076,y+.122),.017,silver);
    for(const u of [4.708,4.89])q.box(u,v+s*.076,.017,.017,.155,y-.031,silver);
  }
  for(const s of [-1,1]){
    art.beam(q.point(5.052,2.51+s*.147,y),q.point(5.115,2.51+s*.124,y+.406),.023,stone);
    art.beam(q.point(5.415,2.51+s*.147,y),q.point(5.29,2.51+s*.124,y+.406),.023,stone);
    q.box(5.285,2.51+s*.12,.025,.022,.328,y+.389,stone);
  }
  q.box(5.199,2.51,.338,.321,.048,y+.392,'#e9b43a');
  q.box(5.186,2.51,.399,.402,.043,y+.689,'#c9583b');
  q.box(5.198,2.51,.114,.126,.149,y+.441,'#ce462a');
  art.ellipsoid(...q.at(5.19,2.51),y+.621,.04,.045,.04,'#ad7559');
  q.box(-4.858,1.238,.531,2.25,.347,y-.069,'#dbcca7');
  q.box(-4.858,1.238,.691,2.39,.055,y+.268,'#328089');
  for(let j=0;j<6;j++)q.box(-4.584,.31+j*.368,.038,.267,.241,y-.048,j%2?'#337181':'#bb773d');
  for(let j=0;j<4;j++){
    const u=1.261+j*.442;
    q.box(u,1.86,.339,.196,.081,y-.034,'#aa7252');
    q.box(u,1.941,.339,.032,.098,y+.041,'#b47b51');
  }
  for(const u of [1.04,2.827])q.box(u,1.88,.04,.044,.41,y-.025,stone);
  for(let j=0;j<8;j++)q.box(1.147+j*.223,1.88,.217,.434,.026,y+.372,j%2?stone:'#e5ac41');
  for(let j=0;j<16;j++){
    const u=-6.039+(j%2)*.93,v=-2.46+Math.floor(j/2)*.607;
    if(u< -5.6||v< -.53)plant(u,v,.949+(j%4)*.137,j);
  }
  for(let j=0;j<9;j++)plant(.478+j*.385,-2.569,.75,j+24,true);
  for(let j=0;j<12;j++)plant(7.668,-1.412+j*.37,.882,j+25,true);
  for(let j=0;j<9;j++){
    const u=-4.44+j*1.312;
    if(u>-3.36&&Math.abs(u-4.07)>.72)poleLight(art,...q.at(u,2.817),.76);
  }
  for(let j=0;j<2;j++)for(let k=0;k<4;k++)art.glow(...q.at(-3+k*3,-1.34+j*3),y+.568,3.73,3.85);
  // Ticket forecourt, set back from Fort Grand Road. The western drive serves
  // the adjoining event venue separately from the water park.
  ground([[3.82,-3.389],[7.21,-3.389],[7.52,-3.08],[3.83,-3.08]],'#cdbda5',.081);
  for(const u of [3.63,7.27])poleLight(art,...q.at(u,-3.22),.76);
  for(const u of [3.32,3.56,6.10,6.34,6.58]){
    q.box(u,-3.231,.039,.039,.093,q.grade(u,-3.231)+.065,ink);
  }
  // The water and road surfaces stay in the regional map at all zoom levels.
  const {inlet,bend,stream,channel,tail,lanes}=fortGrandLandscape;
  const reaches=[inlet,bend,stream,channel];
  for(const [u,v] of [[-61.3,-79.8],[-61.9,-82],[-62.3,-85.4],[-60.5,-86.8],[-59.7,-84.2],
    [-58.8,-82.7],[-56.6,-81.4],[-63.3,-67.1],[-63.9,-64.8],[-67.2,-63.6],[-69.4,-66.5],
    [-68.7,-70.9],[-62.4,-71.7],[-62.1,-74.4],[-67.4,-78.6],[-68.5,-81.5]]){
    art.tree(...q.at(u,v),1.19+.35*Math.sin(u*4),canopy[2]);
    shrub(art,...q.at(u+.28,v-.27),.27,3);
  }
  for(const [u,v,angle,half] of [[-28.66,-58.15,-.49,.275],[-20.936,-53.54,-1.524,.414]]){
    const bridge=yard(art,...q.at(u,v),q.turn+angle);
    for(const side of [-1,1]){
      const a=side*half;
      art.path([bridge.at(-1.37,a),bridge.at(1.37,a)],.153,.115,'#c2ba9e');
      for(let j=0;j<12;j++){
        const t=(j-5.5)*.22;
        bridge.box(t,a,.22,.071,.108,bridge.grade(t,a)+.112,j%2?'#e5dcc9':'#485253');
      }
    }
  }
  for(const side of [-1,1]){
    const v=-3.74+side*.411;
    walk([[10.12,v],[12.63,v]],.142,'#beb8a3',.123);
    for(let j=0;j<=10;j++){
      const u=10.125+j*.248;
      q.box(u,v,.244,.068,.104,q.grade(u,v)+.122,j%2?'#efe6c8':'#414847');
    }
  }
  // Tree-lined turnout on the northern approach to the ticket gate.
  ground([[-6.77,-6.47],[-1.12,-6.47],[-1.12,-4.21],[-6.77,-4.21]],'#bcaf99');
  walk([[-6.39,-3.74],[-6.39,-4.74],[-6.16,-4.97],[-1.95,-4.97],[-1.59,-4.74],[-1.59,-3.74]],.556,'#978e80');
  for(let j=0;j<=13;j++){
    const u=-6.09+j*.306;
    walk([[u,-6.14],[u,-5.52]],.016,'#e1dccc');
    if(j<13&&j%3)parkedCar(art,...q.at(u+.153,-5.812),q.turn+Math.PI/2,cars[j%5]);
  }
  for(const u of [-6.27,-1.63])poleLight(art,...q.at(u,-6.18),.69);
  for(let j=0;j<9;j++)plant(-6+j*.48,-4.297,.56,j);
  for(let j=0;j<14;j++)plant(-6.18+j*.67,4.41,.95,j,true);
  yield;
  // Off-road drop-off and parking reached from the west, with the aisle
  // kept clear all the way through to the return lane.
  ground([[-14.55,11.36],[-8.31,11.34],[-8.39,20.12],[-14.57,20.08]],'#b29f83');
  walk([[-7.71,12.24],[-13.48,12.24],[-13.48,19.26],[-7.73,19.26]],.64,'#948875');
  for(let j=0;j<15;j++){
    const v=12.94+j*.389;
    walk([[-13.04,v],[-12.39,v]],.019,'#eadcb9');
    walk([[-9.28,v],[-8.61,v]],.019,'#eadcb9');
    if(j%4!==0)parkedCar(art,...q.at(-12.713,v+.194),q.turn,cars[j%5]);
    if(j%3===1)parkedCar(art,...q.at(-8.94,v+.194),q.turn+Math.PI,cars[(j+2)%5]);
  }
  yield;
  // Discontinuous farm plots, small buildings and planted verges around
  // the approaches. Keep the two road mouths and the bridge visible.
  const random=seededRandom(77402);
  for(const [u,v,w,d] of [[-18.85,7.32,6.03,7.07],[-17.54,-6.91,7.81,4.37],
    [-2.22,-8.1,7.68,2.71],[19.52,9.16,4.82,10.32],[25.94,9.2,5.53,10.45],
    [31.87,9.2,3.67,10.42],[21.06,20.21,12.21,5.6],[-20.4,15.37,8.25,5.36],
    [.5,29.12,11.05,3.59]]){
    art.grade(q.rectangle(u,v,w,d),.034,['#849258','#928c63','#809657','#879969'][Math.floor(random()*4)]);
  }
  for(const [u,v,w,d] of [[-10.3,5.81,2.84,1.684],[-9.89,8.1,2.22,1.36],[-13.67,-6.08,1.77,1.52],
    [2.3,-7.06,1.29,2.42],[-5.41,-8.23,1.95,1.28],[32.2,.87,1.6,2.2],
    [24.2,13.24,1.25,1.91],[31.28,25.45,2.49,1.13],[21.23,29.17,1.81,1.61]]){
    const base=q.grade(u,v)+.021;
    q.box(u,v,w,d,.395,base,stone);
    q.box(u,v,w+.071,d+.078,.056,base+.395,random()<.5?'#a36647':'#b6b7a7');
    for(const s of [-1,1])q.box(u+s*w*.247,v+d*.5,w*.256,.028,.154,base+.138,'#415760','glass');
    q.box(u,v+d*.5,.15,.04,.27,base,'#805949');
  }
  yield;
  const crossings=[
    [[-20.62,-60.08],[-25.93,-60.07],[-33.38,-56.1]],
    [[-22.58,-19.11],[-20.62,-60.08],[-20.17,-66.38]],
    [[-33.38,-56.1],[-36.26,-61.36],[-43.15,-68.55],[-50.68,-70.78],[-59.58,-75.44]],
  ];
  for(const line of [...reaches,tail]){
    const spacing=line===channel?1.07:.96;
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[a,b]=line[i],n=Math.ceil(Math.hypot(x-a,z-b)/spacing);
      for(let j=0;j<n;j++)for(const side of [-1,1]){
        const offset=side*(1.08+random()*.681)/Math.hypot(a-x,b-z);
        const u=x+(a-x)*j/n+(b-z)*offset,v=z+(b-z)*j/n-(a-x)*offset;
        if(Math.abs(v+3.74)<1.49||lanes.some(l=>nearPath(u,v,l,.87)))continue;
        if(v< -83.4||crossings.some(l=>nearPath(u,v,l,1.04))||nearPath(u,v,line,.94))continue;
        if(u<7.27&&v>4.08&&v<25.8)continue;
        if(line===tail){
          const scale=Math.max(0,(143.91-v)/34.35);
          if(random()<scale)art.tree(...q.at(u,v),.65+scale*.81,canopy[j%5]);
          else shrub(art,...q.at(u,v),.11+scale*.2,j);
        }else art.tree(...q.at(u,v),.834+random()*1.1,canopy[j%5]);
      }
    }
    yield;
  }
  // Shelter belts either side of the farm tracks; break them at junctions.
  for(const [x,z,a,b] of [[-21.61,-16.71,-21.53,-5.18],[-15.94,4.11,-16.33,25.91],
    [-14.61,27.44,-8.91,27.64],[-6.79,28.23,-6.67,44.61],[13.33,-5.27,30.72,-5.11],
    [32.76,-2.34,33.27,14.91],[37.33,17.36,45.61,22.79],[-21.19,35.67,-20.63,53.9]]){
    const count=Math.ceil(Math.hypot(x-a,z-b)/.94);
    for(let j=0;j<count;j++){
      const u=x+(a-x)*j/count,v=z+(b-z)*j/count;
      if(lanes.some(l=>nearPath(u,v,l,.89))||(u>30&&v<2.75))continue;
      art.tree(...q.at(u,v),1.04+random()*.69,canopy[j%5]);
    }
    yield;
  }
  for(let j=0;j<170;j++){
    const u=-21.31+random()*54.6,v=-16.7+random()*45.69;
    if(reaches.some(line=>nearPath(u,v,line,1.02)))continue;
    if(Math.abs(v+3.74)<1.45||Math.abs(u+7.71)<1.38||lanes.some(l=>nearPath(u,v,l,1.07)))continue;
    if((u<9.91&&u> -15.52&&v> -9.86)||(u>30&&v> -2.2)||(u>22&&v>10)||(u> -7&&v< -10))continue;
    if((v< -5&&u< -8&&u> -15)||(u>28&&v<2))continue;
    art.tree(...q.at(u,v),1.05+random()*.741,canopy[j%5]);
  }
  for(let i=0;i<13;i++){
    const u=-20.74+i*2.39;
    if(Math.abs(u+7.64)>.98&&Math.abs(u-6.21)>1.1&&(u< -7||u> -1.02))poleLight(art,...q.at(u,-4.32),.724);
  }
  for(let j=1;j<10;j++){
    const v=4.41+j*2.05;
    if(Math.abs(v-10.45)>.67)plant(-6.93,v,.94,j,true);
  }

}

function nearPath(x:number,z:number,path:number[][],r:number){
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],u=path[i][0]-a,v=path[i][1]-b;
    const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
    if((x-a-t*u)**2+(z-b-t*v)**2<r*r)return true;
  }
  return false;
}

export const outerBuilders={
  'outer:loyola':church,'outer:arena':arena,'outer:escape':escapePark,
} satisfies Record<OuterKey,(art:SiteArt)=>Generator>;
