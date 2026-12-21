import * as T from 'three';
import { neighbourhoodHours } from './city-life-clock';
import { estateGate, estateWall } from './estate-boundary';
import { flutedColumn, gable, wideSteps, yard, type Yard } from './heritage-district-kit';
import { poleLight, roofEdge, walls, word } from './hitec-facade';
import type { MarketLaneKey } from './lane-market-places';
import { applySiteCoverage } from './site-detail-fade';
import { type Ring, type SiteArt } from './site-model-kit';
import { along, railings } from './southeast-art';

const ivory='#eee7d6',iron='#475057',gold='#e3ae45',vermilion='#ad4537';
const cloth=['#b05445','#318b86','#e0a642','#5d7fa4','#9b5863','#e7d5a4','#788847'];

function promenade(art:SiteArt,q:Yard,from:number,to:number,v:number,n:number){
  const point=(u:number)=>q.point(u,v,q.grade(u,v)+.081);
  art.passengerWalk(point(from),point(to),n,'stand');
}

// Low relief above the 70 mm ticket canopy. The central dancer sits inside a wheel.
function dancers(art:SiteArt,q:Yard,v:number,y:number){
  const white='#faf6e9';
  for(const side of [-1,1])art.ellipsoid(...q.at(side*.94,v),y+.78,.161,.217,.024,ivory,q.angle);
  q.box(0,v,1.46,.077,.071,y+.536,white);
  for(let i=-2;i<=2;i++){
    const k=i===0?1.19:1,sign=i%2===0?1:-1;
    const p=(a:number,h:number)=>q.point(.278*i+sign*a*k,v+.028,y+.61+h*k);
    art.rock(...q.at(.278*i,v+.025),.032,.035,y+.61+.191*k,white);
    art.beam(p(0,.18),p(-.016,.075),.048,white);
    for(const side of [-1,1]){
      const elbow=p(side*.068,.138+side*.027);
      art.beam(p(0,.15),elbow,.018,white);
      art.beam(elbow,p(side*.095,.156+side*.06),.016,white);
      const knee=p(side*.049,.044);
      art.beam(p(-.014,.077),knee,.024,white);
      art.beam(knee,p(side*.023,-.032+side*.014),.021,white);
    }
  }
  const rim=(i:number)=>q.point(.155*Math.sin(i*Math.PI/10),v+.008,y+.77+.155*Math.cos(i*Math.PI/10));
  for(let i=0;i<20;i++)art.beam(rim(i),rim(i+1),.015,ivory);
}

function* auditorium(art:SiteArt,q:Yard,large:boolean){
  const w=large?2.73:2.48,d=large?3.62:3.51,v=d/2,y=q.grade(0,v)+.067;
  const stone=large?'#888780':'#bba68d',sheet=large?'#e3ded1':'#898e8b';
  q.box(0,0,w,d,1.508,y-.238,stone,'lime-plaster');
  // The two shallow metal roofs have north–south ridges and different finishes.
  gable(art,yard(art,...q.at(0,-.145),q.turn+Math.PI/2),0,0,d-.23,w+.04,y+1.27,.228,sheet,large?'#c4beb1':'#717978');
  for(const s of [-1,1]){
    const edge=s*(w/2+.153);
    q.box(edge,.442,.312,d-.884,1.055,y-.25,'#b4afa3');
    roofEdge(art,q.rectangle(edge,.442,.31,d-.884),y+.814,ivory,.036);
    for(let row=0;row<2;row++)for(let i=0;i<7;i++)
      q.box(edge+s*.159,-.678+i*.349,.018,.25,.156,y+.128+row*.396,'#4c5d64','glass');
    q.box(edge+.024*s,v-.106,.246,.225,1.16,y-.232,'#bab5a9');
    for(let i=0;i<3;i++)q.box(edge,v+.011,.184,.015,.094,y+.166+.27*i,iron,'glass');
  }
  yield;
  q.box(0,v-.09,w+.02,.205,1.418,y,large?'#64656a':'#9c7566');
  q.box(0,v+.024,w,.032,.365,y,'#323d43','glass');
  for(let i=-6;i<=6;i++){
    q.box(i*.198,v+.056,.017,.029,.33,y,ivory);
    if(Math.abs(i)>=4){
      q.box(i*.198-.086*Math.sign(i),v+.048,.136,.014,.222,y+.058,cloth[(i+6)%7]);
      q.box(i*.198-.086*Math.sign(i),v+.06,.12,.01,.023,y+.075,ivory);
    }
  }
  for(let i=-4;i<=4;i++){
    const a=w/9,u=i*a;
    art.arch(...q.at(u,v+.019),y+1.025,a-.019,.33,q.angle,'#34404b',false,'glass');
    q.box(u-a/2,v+.066,.024,.116,.265,y+1.023,ivory);
    const hood=(j:number)=>q.point(u+a*(j/8-.5),v+.134,y+1.284+.098*Math.sin(j*Math.PI/8));
    for(let j=0;j<8;j++){
      const p=hood(j),r=hood(j+1);
      art.surface([p,r,q.point(u+a*((j+1)/8-.5),v,r[1]),q.point(u+a*(j/8-.5),v,p[1])],ivory);
      art.beam(p,r,.015,ivory);
    }
  }
  if(large)dancers(art,q,v+.047,y);
  else for(let i=-2;i<=2;i++){
    q.box(i*.44,v+.034,.397,.046,.457,y+.508,ivory);
    q.box(i*.44,v+.066,.361,.025,.411,y+.53,cloth[i+2]);
    art.ellipsoid(...q.at(i*.44,v+.084),y+.771,.084,.097,.01,'#e3b278',q.angle);
    q.box(i*.44,v+.089,.284,.013,.043,y+.583,ivory);
  }
  for(const side of [-1,1])q.box(side*.578,v+.29,.107,.091,.369,y,ivory);
  q.box(0,v+.206,1.41,.434,.139,y+.355,iron);
  word(walls(art,q.rectangle(0,v+.206,1.41,.434))[2],large?'SREE RAMANA 70MM':'SREE RAMANA 35MM',.5,y+.425,.016,ivory,false,.007,'lamp');
  art.glow(...q.at(0,v+.453),y+.32,2.1,4);
  yield;
}

function* ramana(art:SiteArt){
  const edge:Ring=[[532.64,137.64],[535.55,136.77],[537.46,136.96],[540.81,137.18],[542.30,142.93]];
  const entry:Ring=[[539.70,143.33],[540.78,143.16]],exit:Ring=[[535.48,144.02],[536.46,143.87]];
  art.grade([...edge,entry[1],entry[0],exit[1],exit[0],[534.27,144.21]],.05,'#b9a990');
  estateWall(art,[exit[0],[534.27,144.21],...edge,entry[1]]);
  estateWall(art,[exit[1],entry[0]],true);
  for(const gate of [entry,exit])estateGate(art,gate);
  art.path([[535.94,144.35],[535.86,142.29],[540.12,141.74],[540.30,143.55]],.63,.066,'#aaa398');
  yield* auditorium(art,yard(art,539.24,139.29,-.206),true);
  yield* auditorium(art,yard(art,535.02,139.07,-.247),false);
  const forecourt=yard(art,537.8,142.81,-.161);
  for(let i=0;i<15;i++)art.parkVehicle('scooter',...forecourt.at(-1.12+i*.149,.27),forecourt.turn+1.36,.201);
  for(let i=0;i<4;i++)art.parkVehicle('car',...forecourt.at(3.19+i*.244,-.185),forecourt.turn+Math.PI/2,.405);
  promenade(art,forecourt,-2.44,2.77,-.32,8);
  for(const [x,z,h] of [[534.48,142.64,1.15],[534.65,143.39,.85],[536.98,143.39,.77],[538.58,143.23,.86],[537.23,137.37,.84],[540.73,137.51,.91],[541.98,142.51,.86]]){
    art.tree(x,z,h,'#617e52');
  }
  for(const [x,z] of [[534.7,143.91],[538.91,143.32],[541.82,142.94]])poleLight(art,x,z);
}

function* mahankali(art:SiteArt){
  const q=yard(art,578.22,141.47,-.037),y=q.grade(0,0)+.145;
  const boundary:Ring=[[577.87,144.36],[577.59,144.36],[577.43,140.74],[578.99,140.57],
    [578.70,143.45],[579.14,144.34],[578.65,144.35]];
  art.grade(boundary,.062,'#c4ad8e');
  estateWall(art,boundary);
  estateGate(art,[boundary[0],boundary[6]]);
  art.path([[578.25,142.39],[578.27,144.20],[578.18,145.22],[577.49,145.54]],.43,.078,'#d8bc95');
  q.box(0,0,1.095,1.37,.189,y-.189,'#a39180','granite');
  wideSteps(art,q,0,.869,.61,.084,.206,y-.084,ivory,4);
  q.box(0,-.265,.94,.781,.48,y,'#e1b16a','lime-plaster');
  for(const s of [-1,1]){
    for(const v of [-.54,-.222,.107,.357,.596])flutedColumn(art,...q.at(s*.451,v),y,.441,.042,ivory,vermilion);
    flutedColumn(art,...q.at(s*.232,.596),y,.441,.034,'#84afab',gold);
  }
  art.arch(...q.at(0,.134),y,.382,.394,q.angle,vermilion,false);
  art.arch(...q.at(0,.142),y,.286,.352,q.angle,'#563734',false);
  for(const [i,paint] of [vermilion,ivory,'#4e8e87',gold].entries()){
    q.box(0,0,1.06+i*.038,1.36+i*.028,.039,y+.425+i*.039,paint);
  }
  yield;
  // Painted shrine tower and flower swags over the open pillared mandapa.
  const top=q.at(0,-.252);
  for(let j=0;j<3;j++){
    const size=.699-.132*j,b=y+.581+.16*j;
    q.box(0,-.252,size,size,.115,b,'#db9878');
    for(let k=0;k<4;k++){
      const face=yard(art,...top,q.turn+Math.PI*.5*k);
      for(const i of [-1,0,1]){
        const u=i*size*.309,v=size*.5+.011;
        art.arch(...face.at(u,v),b,.097,.116,face.angle,'#63908c',false);
        face.box(u,v+.011,.045,.027,.06,b+.017,ivory);
        art.rock(...face.at(u,v+.015),.021,.026,b+.077,gold);
      }
    }
    q.box(0,-.252,size+.067,size+.067,.029,b+.114,vermilion);
    q.box(0,-.252,size+.014,size+.014,.018,b+.142,gold);
    yield;
  }
  art.dome(...top,.189,.17,y+1.058,'#d78659',false);
  art.profile(...top,y+1.225,[[.061,0],[.034,.036],[.054,.07],[.013,.12],[0,.168]],gold,10,'gold');
  for(let i=-2;i<=2;i++){
    const u=i*.218;
    art.arch(...q.at(u,.64),y+.58,.226,.197,q.angle,vermilion,false);
    art.arch(...q.at(u,.649),y+.58,.173,.167,q.angle,'#699a99',false);
    art.rock(...q.at(u,.679),.059,.073,y+.6,i%2?ivory:'#e6a063');
    art.rock(...q.at(u,.681),.035,.042,y+.678,ivory);
    art.cylinder(...q.at(u,.679),.036,.064,y+.697,gold,6,.003,'gold');
    for(let j=0;j<9;j++){
      const p=q.at(u+(j-4)*.024,.735);
      art.rock(...p,.019,.022,y+.507-.106*Math.sin(j*Math.PI/8),j%3?'#f2af29':'#dc652a');
    }
  }
  for(const side of [-1,1]){
    const [x,z]=q.at(.41*side,1.19),base=art.floor(x,z)+.07;
    art.cylinder(x,z,.066,.079,base,'#bc9867',8);
    art.cylinder(x,z,.018,.523,base+.076,gold,8,.013,'gold');
    for(let i=0;i<4;i++)art.cylinder(x,z,.019,.031,base+.246+.091*i,gold,10,.059,'gold');
    art.uplight(...q.at(.493*side,.896),1.7,4);
  }
  art.tree(578.77,143.88,.785,'#628157');
  art.tree(577.84,143.57,.81,'#708858');
  railings(art,[[578.04,142.54],[578.07,143.92]],.098);
  art.passengerWalk([578.222,art.floor(578.222,142.59)+.094,142.59],
    [578.25,art.floor(578.25,143.713)+.094,143.713],3,'stand');
}

// A vending counter with open crates under a sloping tarpaulin.
function produce(art:SiteArt,q:Yard,i:number){
  const y=q.grade(0,0)+.076;
  q.box(0,0,.386,.169,.082,y,'#a0835c');
  for(const s of [-1,1])q.box(s*.182,-.089,.014,.014,.276,y,iron);
  const edge=(u:number,d:number)=>q.point(u,d,y+.259-d*.24);
  art.surface([edge(-.206,-.14),edge(.206,-.14),edge(.206,.131),edge(-.206,.131)],cloth[i%7]);
  q.box(0,.132,.411,.01,.029,y+.2,cloth[i%7]);
  for(let j=0;j<3;j++){
    const u=(j-1)*.125;
    q.box(u,0,.118,.146,.048,y+.082,['#965438','#54847c','#be9e4b'][(j+i)%3]);
    for(let k=0;k<6;k++)art.rock(...q.at(u+(k%3-1)*.035,k<3?-.029:.03),.025,.026,y+.133,
      ['#cb462e','#7a983a','#efb13c','#a24c62','#518440','#d78836'][(i+j)%6],k);
  }
}

function* shapur(art:SiteArt){
  // Stagger the shophouses along the bend. Leave the cross street and the northern junction open.
  const lane=yard(art,-196.10,-1221.71,1.235);
  const north=yard(art,-196.10,-1221.71,1.449);
  for(const [side,street,start,end] of [[1,north,-2.23,-.18],[-1,north,-2.23,-.22],[1,lane,.08,4.17],[-1,lane,.15,1.12]] as const){
    const row=yard(art,...street.at((start+end)*.5,side*.318),street.turn+(side<0?Math.PI:0));
    const length=end-start;
    art.grade(row.rectangle(0,.25,length,.56),.059,'#b3a48f');
    promenade(art,row,-length*.44,length*.44,.081,Math.ceil(length*1.45));
    const count=Math.floor(length/.465),pitch=length/count;
    for(let i=0;i<count;i++){
      const n=i+(side===1?2:5);
      const u=(i+.5-count*.5)*pitch,shop=yard(art,...row.at(u,.39),row.turn);
      // The rear plot lines step around existing homes on the west.
      const depth=side===-1?.9:street===north?(i<3?.54:1.41):i<2?1.22:i<6?.99:.72;
      const height=[.379,.709,.691,1.014,.388,.671,.39][n%7];
      const y=shop.grade(0,0)+.069,paint=['#d4b795','#c1b999','#d6cdb8','#bdada0'][n%4];
      shop.box(0,depth/2,pitch-.008,depth,height+.21,y-.21,paint,'lime-plaster');
      shop.box(0,-.007,pitch-.068,.021,.261,y,'#43474a','glass');
      shop.box(0,-.034,pitch-.026,.057,.079,y+.256,cloth[(n+3)%7]);
      word(walls(art,shop.rectangle(0,-.034,pitch-.026,.057))[0],['FRUIT','SRI','SABZI','FRESH'][n%4],.5,y+.297,.009,ivory,false,.008,'lamp');
      for(let h=.36;h<height-.12;h+=.32){
        shop.box(0,-.019,pitch-.13,.046,.155,y+h+.061,'#59696d','glass');
        shop.box(0,-.047,.018,.016,.168,y+h+.055,ivory);
        shop.box(0,-.071,pitch,.154,.027,y+h,ivory);
        shop.box(0,-.137,pitch,.018,.084,y+h+.024,paint);
      }
      if(height<.4){
        shop.box(0,depth/2,pitch,depth,.026,y+height,n%2?'#618ca6':'#759598','metal');
      }else{
        roofEdge(art,shop.rectangle(0,depth/2,pitch-.033,depth-.032),y+height+.019,ivory,.042);
        if(i%2===0)art.cylinder(...shop.at(.053,depth*.69),.099,.135,y+height,iron,12);
      }
      produce(art,yard(art,...row.at(u,.237),row.turn),n);
      if(i%3===0)art.glow(...row.at(u,.26),y+.22,1.27,1.4);
      yield;
    }
  }
  for(let i=0;i<6;i++)art.parkVehicle('scooter',...lane.at(2.17+i*.29,-.493),lane.angle+.32,.192);
  art.tree(-197.32,-1223.96,.65,'#697f50');
  for(const u of [2.05,3.73])art.tree(...lane.at(u,-.849),.68,'#637f54');
  for(const p of [north.at(-2.32,-.45),lane.at(1.12,-.46),lane.at(4.09,-.39)])poleLight(art,...p,.474);
}

// Permanent roadside booths remain open when the Sunday tarps are packed away.
function booth(art:SiteArt,q:Yard,n:number){
  const y=q.grade(0,0)+.079;
  q.box(0,.033,.455,.247,.281,y-.04,'#bdad8c');
  q.box(0,-.095,.394,.026,.154,y+.088,iron);
  q.box(0,-.142,.431,.135,.107,y,'#9b734f');
  q.box(0,-.019,.506,.393,.028,y+.244,cloth[n%7]);
  q.box(0,-.212,.504,.023,.053,y+.201,cloth[n%7]);
  for(let i=-2;i<=2;i++)q.box(i*.095,-.025,.041,.378,.006,y+.271,ivory);
  for(const side of [-1,1])q.box(.21*side,-.183,.014,.014,.209,y,iron);
  word(walls(art,q.rectangle(0,-.212,.504,.023))[0],['TEA','SNACKS','REPAIRS','TOOLS'][n%4],.5,y+.227,.008,ivory,false,.005);
  promenade(art,q,-.167,.167,.254,1);
  for(let i=0;i<5;i++){
    q.box(-.152+i*.076,-.143,.062,.085,.057,y+.107,cloth[(n+i)%7]);
    q.box(-.152+i*.076,-.19,.036,.009,.019,y+.134,ivory);
  }
  art.glow(...q.at(0,-.188),y+.205,1.13,1.58);
}

// The long industrial shed behind the north pavement has a blue sheet roof
// with weathered end bays. Its mapped footprint also has two rear extensions.
function* workshops(art:SiteArt){
  const q=yard(art,-297.40,-582.22,.0718),count=14;
  for(let i=0;i<count;i++){
    const u=i-6.5,y=q.grade(u,0)+.059;
    const steel=i<4||i===13?'#a17a61':'#4277a2';
    const light=i<4||i===13?'#b79472':'#618eb6';
    q.box(u,-1.136,1,2.272,1.15,y-.4,'#b5afa1');
    q.box(u,-.006,.78,.035,.045,y+.551,ivory);
    q.box(u,.009,.71,.024,.502,y,iron);
    for(let j=0;j<10;j++)q.box(u,.024,.686,.017,.039,y+.013+.048*j,'#797e78');
    q.box(u,-.005,.728,.04,.095,y+.611,'#526462','glass');
    for(let k=-2;k<=2;k++)q.box(u+.132*k,.018,.016,.024,.096,y+.61,'#bbb296');
    q.box(u,.017,1,.12,.043,y+.739,light);
    gable(art,q,u,-1.135,1.005,2.293,y+.749,.207,light,steel);
    if(i===0||i===1||i===10||i===11){
      q.box(u,-2.455,.986,.401,.869,y-.27,'#b7af9e');
      q.box(u,-2.455,.997,.429,.037,y+.599,steel);
    }
    if(i%4===0)yield;
  }
}

function* erragadda(art:SiteArt){
  yield* workshops(art);
  // Follow the two separate carriageways. Keep the ramp at the western junction clear.
  const pitches:Yard[]=[];
  const south:Ring=[[-300.72,-580.193],[-292.14,-578.93],[-290.71,-578.87]];
  const north:Ring=[[-300.76,-582.25],[-294.01,-581.265],[-290.71,-580.884]];
  for(const [side,route] of [south,north].entries()){
    art.path(route,side?.311:.584,.069,'#bba98d');
    along(route,.609,([x,z],turn,i)=>{
      const q=yard(art,x,z,turn+(side?Math.PI:0));
      if(!side&&[0,2,5,8,9,12,13,15].includes(i))booth(art,q,i);
      else if(side===1&&i%6===0)art.tree(x,z,.67,'#60805a');
      else pitches.push(q);
    });
    yield;
  }
  const walk=yard(art,-300.84,-579.84,.146);
  promenade(art,walk,0,9.86,0,11);
  for(let i=0;i<4;i++){
    const pos=walk.at([2.78,4.92,6.31,9.16][i],.14);
    art.tree(...pos,.49+.027*i,i%2?'#6a8257':'#627850');
    poleLight(art,...walk.at(1.25+i*2.73,.127),.51);
  }
  for(const u of [1.9,2.18,4.47,4.73,6.93,7.22])art.parkVehicle('scooter',...walk.at(u,.14),1.409,.18);
  yield;
  // One instanced draw for the weekly extension. Position it relative to the
  // site's origin and share the same fade mask as the permanent frontage.
  art.addMachine((model,coverage)=>{
    const material=new T.MeshStandardMaterial({roughness:.87});
    applySiteCoverage(material,coverage,true);
    const stalls=new T.InstancedMesh(new T.BoxGeometry(),material,pitches.length*32);
    stalls.name='erragadda-sunday-stalls';
    const pose=new T.Object3D(),tint=new T.Color();
    let count=0;
    for(const [i,q] of pitches.entries()){
      const floor=q.grade(0,0)+.076;
      function box(u:number,v:number,h:number,w:number,d:number,height:number,color:string){
        const [x,z]=q.at(u,v);
        pose.position.set(x-model.position.x,floor+h+height/2,z-model.position.z);
        pose.rotation.y=q.angle;
        pose.scale.set(w,height,d);
        pose.updateMatrix();
        stalls.setMatrixAt(count,pose.matrix);
        stalls.setColorAt(count++,tint.set(color));
      }
      box(0,0,0,.525,.246,.014,cloth[(i+3)%7]);
      if(i%4===0){
        // A rail of hanging shirts, with a short sleeve on each side.
        for(const s of [-1,1])box(s*.218,.036,0,.014,.013,.219,iron);
        box(0,.036,.214,.459,.014,.014,iron);
        for(let j=0;j<5;j++){
          const u=(j-2)*.081,shade=cloth[(i+j)%7];
          box(u,.036,.088,.059,.034,.121,shade);
          box(u,.036,.154,.082,.031,.037,shade);
        }
      }else if(i%4===1){
        // Small appliances and radios, each with a grille and dial.
        for(let j=0;j<4;j++){
          const u=(j-1.5)*.124;
          box(u,0,.014,.111,.117,.098,iron);
          box(u-.017,-.061,.031,.056,.009,.052,'#998675');
          box(u+.032,-.061,.067,.019,.009,.023,ivory);
          box(u,.005,.112,.071,.014,.011,iron);
        }
      }else{
        for(let j=0;j<10;j++){
          const u=(j%5-2)*.096,v=j<5?-.057:.057,h=.025+.015*((i+j)%3);
          box(u,v,.014,.087,.103,h,i%4===2?cloth[(i+j)%7]:'#9da6a6');
          box(u,v,.014+h,.071,.077,.009,i%4===2?ivory:iron);
        }
      }
      if(i%3===0){
        for(const side of [-1,1])box(side*.247,.089,0,.011,.011,.286,iron);
        box(0,.008,.281,.559,.292,.018,cloth[i%7]);
        box(0,-.134,.25,.559,.013,.036,cloth[i%7]);
      }
    }
    stalls.count=count;
    model.add(stalls);
    let minute=-1;
    const update=()=>{
      const now=Date.now(),stamp=Math.floor(now/60000);
      if(stamp===minute)return;
      minute=stamp;
      stalls.visible=neighbourhoodHours(now).books;
    };
    update();
    return update;
  });
}

export const marketLaneBuilders:Record<MarketLaneKey,(art:SiteArt)=>Generator<void>>={
  'market-lane:ramana':ramana,
  'market-lane:mahankali':mahankali,
  'market-lane:shapur':shapur,
  'market-lane:erragadda':erragadda,
};
