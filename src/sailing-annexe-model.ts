import { addDistrictTree } from './district-tree-art';
import { edgeFacing, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { flutedColumn, gable, yard, type Yard } from './heritage-district-kit';
import { buildFrontage } from './landmark-boundaries';
import { parkedCar } from './saidabad-art';
import { frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { lakeLevelAt } from './infrastructure-paths';
import { clubArrival, launchArm, northernPier, sailingBerths, sailingBuildings as survey, sailingCourses } from './sailing-annexe-layout';

const plaster='#dfd9c6',trim='#f0e6d0',slate='#655e54',redTile='#a86651';
const asphalt='#898881',paving='#c4b9a6',iron='#485c54';
const finish={masonry:'#a79b87',cap:'#c9bea7',iron,base:.13,rail:.115,pitch:1.09,picketSpacing:.051};

function anchor(art:SiteArt,ring:Ring){
  const f=frame(ring);
  return yard(art,f.x,f.z,-f.angle);
}

function foundation(art:SiteArt,ring:Ring,base:number,raise:number,wall:string,roof=wall){
  const foot=Math.min(base,...ring.map(p=>art.floor(...p)))-.07;
  art.prism(ring,foot,base+raise-foot,wall,roof);
}

function windowBay(face:Wall,u:number,w:number,y:number,h:number,lit:boolean){
  const a=u-w/2,b=u+w/2;
  face.panel(a-.011,b+.011,y-.029,y+h+.027,'#9f9684','solid',.028);
  face.panel(a,b,y,y+h,'#5a7779','glass',.035);
  face.panel(u-.005,u+.005,y,y+h,'#c5b9a3','metal',.043);
  face.ledge(a-.018,b+.018,y-.035,y-.010,.052,plaster);
  if(lit)face.panel(a+.006,b-.006,y+.016,y+h-.016,'#ead0a7','window-light',.046);
}

function arches(art:SiteArt,q:Yard,y:number,v:number,length:number,bays:number,depth:number){
  const run=length/bays, spring=y+.30, crown=spring+.159, top=crown+.089;
  for(let n=0;n<=bays;n++){
    const u=-length/2+run*n;
    flutedColumn(art,...q.at(u,v),y,.36,.040,plaster,trim);
  }
  for(let n=0;n<bays;n++){
    const x=-length/2+run*(n+.5),radius=(run-.085)/2;
    const curve=(i:number,off:number)=>{
      const turn=Math.PI*i/10;
      return q.point(x-Math.cos(turn)*radius,v+off,spring+Math.sin(turn)*(crown-spring));
    };
    for(let i=0;i<10;i++){
      const a=curve(i,0),b=curve(i+1,0),c=curve(i,depth),d=curve(i+1,depth);
      art.surfaces([[a,b,[b[0],top,b[2]],[a[0],top,a[2]]],
        [d,c,[c[0],top,c[2]],[d[0],top,d[2]]],[a,c,d,b]],plaster);
    }
    q.box(x+run*.5,v+depth*.5,.089,depth,top-spring,spring,plaster);
    if(n%2===0){
      const [x,z]=q.at(-length/2+run*(n+.5),v-.16);
      art.box(x,z,.064,.052,.031,top-.14,'#f0d7a4',0,'lamp');
      art.glow(x,z,top-.14,1.6,4.75);
    }
  }
  q.box(0,v+depth*.52,length+.12,depth+.038,.036,top,trim);
  return top;
}

function seating(art:SiteArt,x:number,z:number,y:number,turn:number,dining=false){
  const q=yard(art,x,z,turn);
  if(dining){
    art.cylinder(x,z,.035,.112,y,'#86745e',8);
    art.cylinder(x,z,.132,.027,y+.107,'#d8c5a5',10);
    for(const [u,v] of [[-.20,0],[.20,0],[0,-.20],[0,.20]]){
      const [a,b]=q.at(u,v);
      const rotation=Math.atan2(u,v)-turn;
      art.box(a,b,.091,.095,.040,y+.058,'#cfbd9f',rotation);
      art.box(a,b,.065,.068,.057,y,'#ae9b7f',rotation);
      const [i,j]=q.at(u*1.16,v*1.16);
      art.box(i,j,.084,.026,.073,y+.076,'#e5d5bb',rotation);
    }
  }else{
    q.box(0,0,.39,.118,.045,y+.060,'#a58562');
    q.box(0,-.055,.40,.022,.066,y+.091,'#9f7e5b');
    for(const u of [-.15,.15])q.box(u,0,.030,.085,.065,y,'#66665e');
  }
}

function glowBollard(art:SiteArt,x:number,z:number){
  const y=art.floor(x,z)+.04;
  art.cylinder(x,z,.028,.13,y,'#536056',8);
  art.cylinder(x,z,.035,.025,y+.124,'#e6cfac',8,undefined,'lamp');
  art.glow(x,z,y+.126,1.35,2.8);
}

function* clubhouse(art:SiteArt){
  const {outline,h}=survey.club,q=anchor(art,outline);
  const {w,d}=frame(outline);
  const y=q.grade(0,0)+.07;
  const core=q.rectangle(0,-.205,w-.08,d-.4);
  foundation(art,core,y,h,plaster,'#a89a82');
  const front=edgeFacing(walls(art,core),-Math.sin(q.turn),Math.cos(q.turn));
  const veranda=d*.49,balcony=y+.656;
  q.box(0,veranda-.16,w+.04,.50,.100,y-.096,'#ad8470');
  q.box(0,veranda+.125,w+.08,.077,.035,y-.095,'#c4a18b');
  const low=arches(art,q,y,veranda,w-.16,7,.07);
  for(const t of [.11,.23,.36,.49,.62,.75,.88]){
    windowBay(front,t,.075,y+.11,.365,true);
    windowBay(front,t,.065,y+.78,.258,Math.round(t*100)%3!==1);
    q.box((t-.5)*w,veranda-.08,.043,.101,.217,balcony,'#e1d6be');
  }
  q.box(0,veranda-.17,w+.1,.48,.064,low-.018,'#c4aa8a');
  art.beam(q.point(-w*.51,veranda+.047,balcony+.22),q.point(w*.51,veranda+.047,balcony+.22),.027,iron);
  for(let i=0;i<=31;i++){
    const at=q.at((i/31-.5)*w,veranda+.048);
    art.box(...at,.013,.016,.184,balcony+.031,iron,q.angle);
  }
  for(const face of walls(art,core)){
    if(face.nx===front.nx&&face.nz===front.nz)continue;
    for(const level of [.13,.75]){
      const count=Math.max(2,Math.round(face.length/.48));
      for(let i=0;i<count;i++)windowBay(face,(i+.5)/count,.55/count,y+level,.24,(i+count)%4===0);
    }
    face.ledge(0,1,y+.57,y+.633,.042,trim);
  }
  gable(art,q,0,-.06,w+.19,d+.19,y+h,.255,'#746859',redTile,.31);
  for(const u of [-1.35,-.85,-.26,.34,.91,1.43])seating(art,...q.at(u,veranda-.12),y+.01,q.turn,true);
  word(front,'SAILING ANNEXE',.50,y+.618,.031,'#695746',false,.041);
  yield;
}

function* watersideRooms(art:SiteArt){
  const lawn=yard(art,210.18,-233.04,.80),y=lawn.grade(0,0)+.07;
  const room=lawn.rectangle(-.28,-.11,2.52,1.36);
  foundation(art,room,y,.535,plaster,'#baa991');
  const lakeside=edgeFacing(walls(art,room),-.73,.68);
  for(const t of [.15,.32,.49,.66,.83])windowBay(lakeside,t,.103,y+.10,.385,true);
  const deck=lawn.rectangle(-.28,.69,2.58,.51);
  foundation(art,deck,y-.035,.065,'#ab8a72');
  const eave=arches(art,lawn,y+.02,.88,2.57,5,.066);
  gable(art,lawn,-.28,.045,2.80,1.81,eave+.011,.24,redTile,'#895443',.31);
  for(const u of [-1.0,-.36,.27,.90])seating(art,...lawn.at(u,.68),y+.033,lawn.turn,true);

  const glass=survey.glazedPavilion.outline,b=anchor(art,glass),by=b.grade(0,0)+.08;
  foundation(art,glass,by,.114,'#aa9b83','#bcab89');
  const {w,d}=frame(glass);
  b.box(0,0,w+.08,d+.07,.073,by+.56,'#514d44');
  for(const face of walls(art,glass)){
    const count=Math.max(1,Math.round(face.length/.34));
    for(let i=0;i<count;i++){
      const a=i/count,v=(i+1)/count;
      face.panel(a+.013,v-.015,by+.12,by+.55,'#84a39d','glass',.013);
      const [x,,z]=face.point(a,by);
      art.box(x,z,.017,.017,.435,by+.12,iron);
      if(i%2===0)face.panel(a+.055/count,v-.064/count,by+.29,by+.395,'#d6bea0','window-light',.021);
    }
  }
  art.glow(...b.point(0,0,by+.366),1.7,5.2);
  yield;

  const {outline,h}=survey.hall,q=anchor(art,outline),base=q.grade(0,0)+.04;
  foundation(art,outline,base,h,'#c5bca8','#a4a097');
  roofEdge(art,outline,base+h+.023,'#c9c1af',.049);
  for(const [i,face] of walls(art,outline).entries()){
    const count=Math.round(face.length/.37);
    for(let n=0;n<count;n++){
      windowBay(face,(n+.5)/count,.67/count,base+.15,.46,(i+n)%4!==0);
    }
    face.ledge(.028,.975,base+.56,base+.625,.098,plaster);
  }
  q.box(0,.05,2.32,2.17,.063,base+h,'#86857f');
  for(const u of [-1.01,-.77,-.52,-.26,0,.26,.52,.77,1.01]){
    q.box(u,.05,.019,2.12,.027,base+h+.06,'#a3a098');
  }
  yield;
}

function* supportBuildings(art:SiteArt){
  const blocks=[survey.gardenBlock,survey.gardenAnnex,survey.gardenStore,survey.slipHouse,survey.headlandShelter,
    survey.headlandStore,survey.headlandShed,survey.kitchen,survey.kitchenLink,survey.serviceRoom,
    survey.approachHouse,survey.approachUtility,survey.waterfrontPump,survey.waterfrontKiosk];
  for(const [i,{outline,h}] of blocks.entries()){
    const p=middle(outline),y=art.floor(...p)+.04;
    const wall=i===3?'#d6d0be':i===8?'#b0a690':'#c8beaa';
    foundation(art,outline,y,h,wall,i===5?'#ab765f':'#a39c8d');
    for(const face of walls(art,outline)){
      if(face.length<.42)continue;
      const n=Math.max(1,Math.floor(face.length/.45));
      for(let j=0;j<n;j++)windowBay(face,(j+.5)/n,.64/n,y+.079,h*.44,(j+i)%5===1);
      face.ledge(0,1,y+h-.031,y+h+.012,.025,wall);
    }
    if(i===3||i===4||i===6){
      const f=frame(outline),q=anchor(art,outline);
      gable(art,q,0,0,f.w+.065,f.d+.055,y+h,.123,i===3?'#9aaa99':redTile,slate,.12);
    }
    if(i%4===3)yield;
  }
}

function* streetEntrance(art:SiteArt){
  art.path(clubArrival,.67,.091,asphalt);
  const entryWalk:Ring=[[225.71,-227.91],[223.73,-228.31],[222.10,-228.57],[220.98,-228.10]];
  art.path(entryWalk,.23,.104,paving);
  const plaza:Ring=[[219.14,-229.66],[220.14,-229.33],[221.17,-228.53],[222.83,-227.49],
    [223.52,-227.09],[222.81,-226.55],[221.16,-226.64],[219.63,-227.38],[218.99,-228.13]];
  art.grade(plaza,.077,'#b4aa9a');
  const q=yard(art,225.23,-227.21,-1.30),y=q.grade(0,0)+.045;
  for(const u of [-.56,.56]){
    q.box(u,0,.16,.16,.385,y,'#aa8c76');
    q.box(u,0,.198,.198,.065,y+.375,trim);
    art.lamp(...q.at(u,0),y+.426);
  }
  q.box(0,0,1.27,.16,.144,y+.428,'#dad7c6');
  const sign=edgeFacing(walls(art,q.rectangle(0,0,1.27,.16)),1,.12);
  word(sign,'SECUNDERABAD',.5,y+.520,.019,'#455c5b',false,.016);
  word(sign,'SAILING CLUB',.5,y+.467,.017,'#455c5b',false,.016);
  art.glow(...q.point(0,.02,y+.398),2.4,6.2);
  const booth=survey.entryBooth.outline;
  const a=art.floor(...middle(booth))+.06;
  foundation(art,booth,a,.28,'#d9d0ba','#a7a497');
  const shelter=survey.gateCanopy.outline,b=anchor(art,shelter),g=b.grade(0,0);
  const {w,d}=frame(shelter);
  b.box(0,0,w,d,.057,g+.32,'#a58c75');
  for(const u of [-w*.42,w*.42])b.box(u,0,.045,.045,.34,g-.018,'#a39a87');
  art.glow(...b.point(0,0,g+.27),1.52,4.4);

  const drive=yard(art,220.36,-227.58,.60);
  for(let i=0;i<6;i++){
    const u=i*.284-.71;
    art.path([drive.at(u,-.225),drive.at(u,.225)],.016,.10,'#e3daca');
    if(i===1||i===3||i===5)parkedCar(art,...drive.at(u+.123,0),drive.angle+Math.PI/2,['#c9ccc5','#6d888c','#a17c6e'][i%3]);
  }
  const gardenRun:Ring=[[224.28,-227.04],[223.89,-226.41],[222.93,-224.50],[219.69,-223.44],
    [217.28,-223.52],[214.39,-224.84],[213.60,-226.71]];
  const roadFence:Ring=[[225.17,-227.97],[226.07,-230.39],[227.21,-234.06],[227.84,-235.71]];
  yield* buildFrontage(art,[gardenRun,roadFence,
    [[227.84,-235.71],[226.74,-235.88],[225.06,-235.54],[221.89,-236.44],[218.05,-237.43],
      [215.12,-239.03],[213.77,-239.06]]],
    {...finish,masonry:'#a48673',cap:'#c6af99',base:.18,rail:.099});
  yield* buildFrontage(art,[[[224.08,-222.05],[224.23,-223.68]],[[224.90,-226.24],[225.04,-226.76]]],finish);
  for(const point of [[225.63,-227.32],[222.55,-226.77],[219.59,-228.47],[217.58,-230.27]] as Ring){
    poleLight(art,...point,.55);
  }
}

function* waterfront(art:SiteArt){
  const water=art.floor(...lakeLevelAt())+.12;
  const paths:Ring[]=[
    [[219.88,-228.4],[218.71,-228.24],[217.4,-228.25],[216.25,-229.08],[215.32,-230.46]],
    [[214.23,-231.19],[212.68,-230.98],[211.45,-231.40],[210.92,-230.87],[209.60,-231.30],[208.70,-232.42],[208.11,-233.48]],
    [[207.07,-232.7],[206.95,-234.23],[206.81,-235.84],[205.68,-236.48],[203.08,-236.87],[200.13,-236.86]],
    [[209.62,-228.98],[208.85,-229.40],[207.84,-230.87],[207.07,-232.7]],
    [[214.02,-227.59],[212.42,-228.72],[211.07,-229.10],[209.62,-228.98]],
    [[207.96,-238.99],[207.23,-238.24],[206.58,-237.84],[205.68,-236.48]],
    [[207.96,-238.99],[207.06,-240.17],[206.4,-241.75],[205.05,-242.45]],
    [[218.52,-229.74],[217.7,-231.35],[219.06,-232.34],[219.24,-233.19],[219.43,-234.43],[217.90,-234.87],[215.81,-235.88],[213.48,-236.89]],
  ];
  for(const [i,path] of paths.entries()){
    art.path(path,i===6?.45:.32,.078,i===6?'#b6a894':paving);
  }
  art.path(launchArm,.57,.091,'#baaf99');
  art.path(launchArm,.37,.105,'#d0c3a7');

  const northPad:Ring=[[204.04,-241.18],[205.10,-243.37],[206.13,-243.13],[208.08,-247.92],
    [210.00,-247.20],[207.83,-242.04],[206.85,-239.86]];
  art.grade(northPad,.057,'#b5a490');
  art.path([[208.72,-247.06],[207.41,-243.67],[206.65,-242.13],[205.05,-242.45]],.55,.071,'#bcae9a');
  art.path([[208.17,-247.17],[206.67,-243.24]],.025,.084,'#cfc1a7');
  const dock=northernPier.map(([x,z],i):Point3=>[x,i===0?Math.max(art.floor(x,z)+.034,water+.105):water+.093,z]);
  for(let i=1;i<dock.length;i++){
    const a=dock[i-1],b=dock[i];
    art.beam(a,b,.61,'#ab9e87',.108);
    const d=Math.hypot(b[0]-a[0],b[2]-a[2]),count=Math.ceil(d/.16);
    const angle=Math.atan2(b[0]-a[0],b[2]-a[2]);
    for(let n=0;n<count;n++){
      const t=(n+.5)/count,x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t;
      art.box(x,z,.64,d/count-.008,.022,a[1]+(b[1]-a[1])*t+.050,n%5===0?'#9c8e78':'#c5b49b',angle);
    }
    for(const [x,z] of [[a[0],a[2]],[b[0],b[2]]]){
      art.cylinder(x,z,.039,.24,water-.07,'#949081',8);
    }
  }

  const rockEdge:Ring=[[208.33,-228.28],[207.29,-227.04],[206.42,-226.13],[205.20,-224.91],
    [204.75,-223.13],[204.99,-221.44],[205.28,-220.95],[205.55,-221.22],[205.40,-222.65],[206.01,-224.23],
    [206.71,-225.46],[207.28,-226.25],[208.41,-227.52],[209.6,-228.39]];
  const lakeside:Ring=[[198.23,-236.12],[198.31,-234.79],[201.10,-235.52],[201.85,-236.39],[203.55,-236.41],
    [204.19,-234.86],[205.32,-233.13],[205.77,-231.56],[207.82,-229.62]];
  for(const contour of [rockEdge,lakeside]){
    for(let i=1;i<contour.length;i++){
      const [x,z]=contour[i-1],[a,b]=contour[i],count=Math.ceil(Math.hypot(a-x,b-z)/.34);
      for(let n=0;n<count;n++){
        const t=(n+.5)/count,k=x+(a-x)*t,l=z+(b-z)*t;
        const h=art.floor(k,l),stoneSize=.104+((n*5+i)%7)*.012;
        art.rock(k,l,stoneSize,.10+(i+n)%3*.035,Math.max(water-.105,h-.135),
          ['#969282','#898675','#a8a18a'][(n+i)%3],n*.76+i);
      }
    }
  }

  const [launchX,launchZ]=launchArm[2];
  const launch=yard(art,launchX,launchZ,-.60);
  const from=launch.point(0,-.37,art.floor(...launch.at(0,-.37))+.11),to=launch.point(0,.72,water+.026);
  const rampLeft=launch.point(-.31,-.37,from[1]),rampRight=launch.point(.31,-.37,from[1]);
  const rampEndRight=launch.point(.31,.72,to[1]),rampEndLeft=launch.point(-.31,.72,to[1]);
  art.surface([rampLeft,rampRight,rampEndRight,rampEndLeft],'#b6ac97','ground');
  for(const u of [-.34,.34]){
    art.beam(launch.point(u,-.39,from[1]+.023),launch.point(u,.72,to[1]+.023),.047,'#cebea5');
  }
  art.moored('sunUp',()=>{
    for(const [i,[x,z]] of sailingBerths.entries()){
      const q=yard(art,x,z,-.48);
      const y=water+.021;
      art.ellipsoid(x,z,y,.20,.057,.081,'#d9d8c8',q.angle);
      art.ellipsoid(x,z,y+.033,.147,.028,.052,['#a26b57','#547d91','#79a69b'][i],q.angle);
      q.box(-.025,0,.037,.144,.023,y+.061,'#bfb8a2');
      q.box(.06,0,.011,.011,.232,y+.063,'#c2c8bd','metal');
      const [u,v]=q.at(-.22,.067);
      art.beam([u,y+.013,v],[u-.097,water+.052,v-.24],.007,'#a39b86');
    }
  });
  for(const [i,[x,z]] of sailingCourses.flatMap((course,n)=>n===0?[course[1],course[3],course[6]]:[course[0],course[3],course[7]]).entries()){
    art.cylinder(x,z,.057,.099,water-.016,i%2===1?'#c58c46':'#bc694d',10,.039);
    art.cylinder(x,z,.020,.042,water+.077,'#e4b067',8,.017);
  }
  yield;

  yield* buildFrontage(art,[
    [[205.88,-232.96],[206.24,-231.73],[207.56,-230.45],[208.16,-229.81]],
    [[214.15,-225.07],[215.64,-224.36],[217.47,-223.83],[219.43,-223.79]],
    [[198.65,-235.24],[200.03,-235.59],[201.12,-235.89]],
  ],{...finish,base:.062,rail:.14,pitch:.79,picketSpacing:.043});
  for(const [x,z] of [[207.83,-233.15],[208.51,-231.56],[208.97,-230.04],[210.81,-229.44],
    [212.05,-229.48],[215.16,-226.21],[217.68,-225.17],[205.67,-223.97],
    [205.13,-222.66],[205.23,-221.43],[198.95,-236.08],[201.81,-236.28],
    [206.29,-241.58],[208.06,-239.02],[207.12,-237.94],[205.46,-236.63],[213.50,-236.20],[216.11,-234.94]] as Ring){
    glowBollard(art,x,z);
  }
}

const groves:Ring[]=[
  [[198.48,-238.68],[198.46,-239.43],[202.16,-240.58],[204.04,-241.62],[205.28,-241.33],[205.37,-239.65],
    [203.73,-237.77],[201.12,-237.64],[199.58,-237.86]],
  [[205.21,-246.06],[206.32,-248.12],[207.96,-248.34],[207.88,-247.68],[206.65,-244.73],[205.57,-243.63]],
  [[207.60,-244.29],[210.55,-247.10],[213.67,-246.78],[215.88,-244.93],[217.78,-242.36],[219.93,-242.59],
    [224.59,-241.28],[228.25,-240.22],[227.74,-237.42],[225.74,-236.88],[221.81,-237.32],
    [218.93,-237.76],[216.00,-238.38],[214.86,-239.41],[214.15,-242.87],[211.89,-242.93],[209.30,-241.08]],
  [[212.61,-230.33],[214.31,-230.03],[216.49,-229.86],[219.19,-228.92],[219.09,-227.82],[220.29,-227.15],
    [221.17,-226.66],[222.13,-226.41],[224.20,-226.59],[223.74,-225.33],[221.01,-224.03],[218.93,-223.72],
    [217.01,-224.00],[215.19,-224.81],[214.55,-225.99],[214.42,-227.16],[212.92,-228.49]],
  // Follow the outer kerb and stop short of the Saidani courtyard and well.
  [[231.68,-237.55],[233.22,-240.55],[234.1,-240.06],[234.53,-240.83],
    [236.85,-239.66],[237.60,-240.88],
    [239.65,-238.83],[242.14,-236.71],[245.15,-235.06],[244.80,-228.61],[241.71,-228.43],
    [237.47,-229.16],[234.34,-229.72],[230.68,-230.70]],
  [[228.41,-226.76],[231.52,-226.17],[231.07,-225.03],[230.83,-223.56],[230.38,-221.85],
    [228.75,-219.53],[226.45,-220.92],[226.89,-224.52]],
];

function* landscape(art:SiteArt){
  const lawns:Ring[]=[
    [[205.71,-235.71],[206.78,-235.86],[208.20,-235.10],[208.72,-234.14],[208.57,-233.19],
      [209.58,-231.88],[210.67,-231.38],[209.70,-230.26],[208.30,-230.77],[207.25,-231.44],[206.01,-233.02]],
    [[211.37,-231.09],[213.15,-231.05],[214.30,-230.73],[215.62,-230.38],[215.51,-229.75],[213.81,-229.57],
      [212.39,-229.86],[211.26,-230.38]],
    [[211.25,-236.00],[211.67,-235.42],[212.33,-234.42],[214.04,-233.79],[214.16,-234.51],[212.97,-235.25],[212.51,-236.18]],
  ];
  for(const [i,lawn] of lawns.entries())art.grade(lawn,.066,['#68874f','#729054','#637d4c'][i]);
  for(const [i,grove] of groves.entries()){
    art.grade(grove,.037,i<4?'#647b53':'#637956');
  }
  const trees:[number,number,number,number][]=[
    [199.15,-235.69,.96,0],[198.92,-238.43,1.18,0],[200.34,-239.75,1.37,0],[201.68,-239.80,1.40,0],
    [202.96,-239.40,1.14,1],[203.65,-239.98,1.40,0],[204.73,-239.06,1.12,1],[205.07,-237.84,1.20,0],
    [203.40,-237.71,.88,1],[200.61,-237.21,.97,0],[201.21,-235.89,.74,2],[202.39,-236.93,1.11,0],
    [204.15,-236.82,.76,2],[204.18,-234.94,.81,2],[205.48,-233.97,.93,2],[205.71,-232.94,.88,2],
    [206.57,-231.92,1.14,0],[207.55,-230.67,1.15,2],[208.37,-230.06,1.33,0],[210.05,-229.22,1.38,0],
    [208.96,-229.57,.77,2],[205.41,-225.60,.87,0],[205.01,-223.64,.71,1],[205.12,-221.82,.65,0],
    [207.58,-234.99,1.70,0],[208.36,-232.67,1.66,0],[209.64,-231.08,1.70,0],[211.22,-231.19,.91,2],
    [210.89,-233.87,.71,2],[212.06,-233.73,1.27,0],[213.20,-233.22,1.35,0],[213.69,-231.31,1.28,0],
    [214.63,-230.32,.83,2],[215.33,-229.76,.81,2],[216.71,-230.17,1.03,0],
    [217.42,-231.45,1.34,0],[217.92,-232.64,.79,2],[217.83,-233.46,1.31,0],[215.93,-235.07,1.27,0],
    [214.72,-233.94,.89,2],[212.51,-235.11,.83,2],[213.85,-235.96,1.37,0],[214.60,-236.96,1.40,1],
    [208.04,-236.26,.98,0],[207.73,-237.20,1.22,1],[206.92,-238.57,1.16,0],
    [207.05,-239.81,1.24,0],[205.05,-240.74,1.19,0],[209.04,-241.90,1.24,0],[209.82,-242.82,1.34,1],
    [210.77,-243.68,1.42,0],[212.03,-243.41,1.38,1],[212.90,-244.11,1.63,0],[213.76,-243.17,1.33,0],
    [208.93,-244.08,1.10,0],[210.36,-245.72,1.24,1],[211.45,-247.49,1.69,0],[213.12,-246.95,1.43,0],
    [214.35,-246.06,1.48,1],[215.44,-244.56,1.28,0],[216.83,-244.09,1.43,0],[218.09,-243.95,1.18,1],
    [217.78,-242.84,1.15,0],[216.84,-241.32,1.44,0],[215.99,-240.07,1.49,0],[216.60,-239.03,1.47,1],
    [218.14,-240.27,1.29,0],[219.54,-241.52,1.37,0],[221.24,-241.01,1.04,1],[223.25,-240.54,1.17,0],
    [224.90,-239.98,1.46,1],[226.83,-239.39,1.65,0],[227.49,-238.06,1.28,1],[226.20,-236.95,1.19,0],
    [219.73,-236.42,1.19,1],[221.18,-236.90,1.14,0],[223.11,-236.24,1.42,1],[224.80,-235.54,1.04,0],
    [221.66,-234.42,1.12,0],[224.83,-233.40,1.23,0],[226.64,-232.79,1.33,0],[225.83,-230.10,1.19,0],
    [223.74,-228.52,1.52,0],[222.07,-228.64,1.04,0],[221.21,-229.62,.97,1],[218.95,-230.06,1.30,0],
    [218.99,-225.98,1.50,0],[221.06,-225.11,1.37,1],[222.11,-225.33,1.13,2],[222.91,-224.75,1.02,0],
    [220.13,-224.35,1.21,0],[217.95,-224.47,1.39,0],[216.75,-225.18,1.14,1],[215.57,-225.87,1.26,0],
    [217.52,-226.65,1.26,0],[216.95,-228.29,1.13,0],[215.59,-228.97,1.31,0],[214.18,-228.9,1.26,1],
    [212.88,-228.81,.94,2],[213.98,-226.81,1.13,0],[224.17,-225.54,1.15,0],[224.27,-224.58,1.08,0],
    [227.69,-225.37,1.15,0],[228.21,-222.28,1.40,0],[228.87,-220.35,1.31,1],[230.03,-222.07,1.14,0],
    [229.63,-224.43,1.25,1],[230.52,-225.60,1.52,0],
    [199.35,-239.62,1.34,1],[207.64,-247.42,1.11,0],[206.47,-245.81,1.21,0],[207.55,-245.11,1.29,0],[206.0,-244.41,0.98,1],
    [206.12,-243.15,1.02,0],[209.0,-247.73,1.02,0],[214.65,-247.17,1.22,0],[209.64,-246.84,1.35,1],[210.98,-246.5,1.19,0],
    [216.0,-246.84,1.02,0],[215.83,-245.83,1.16,0],[217.08,-246.02,1.15,1],[227.94,-245.61,1.39,0],[209.71,-244.96,1.34,0],
    [213.83,-245.14,1.14,0],[217.64,-245.17,0.98,1],[219.04,-244.47,1.3,0],[219.02,-243.34,1.23,0],[221.05,-243.65,1.37,0],
    [222.13,-243.17,1.31,1],[211.38,-242.59,0.98,0],[212.76,-242.55,1.22,0],[215.3,-242.78,1.34,0],[228.23,-242.83,1.03,1],
    [211.07,-241.54,0.94,0],[214.59,-242.04,1.39,0],[221.17,-242.09,1.13,0],[222.38,-241.94,1.18,1],[209.75,-239.96,1.14,0],
    [210.96,-240.48,0.92,0],[213.45,-239.23,1.05,0],[219.88,-239.16,0.99,1],[224.29,-239.19,1.14,0],[209.17,-238.7,1.16,0],
    [213.91,-238.35,0.92,0],[214.99,-238.35,1.31,1],[225.41,-238.47,1.38,0],[208.82,-237.61,1.16,0],[227.97,-236.76,0.94,0],
    [222.43,-232.58,1.02,1],[223.55,-232.68,1.13,0],[219.87,-232.33,0.97,0],[221.04,-232.37,1.43,0],[224.63,-232.07,1.34,1],
    [220.32,-231.27,0.96,0],[223.63,-230.73,1.43,0],[216.3,-226.65,1.12,0],[218.66,-227.04,1.38,1],[214.59,-224.79,1.2,0],
    [215.96,-224.31,1.32,0],[237.86,-239.45,1.35,0],[235.01,-239.77,0.98,1],[238.06,-240.28,1.42,0],[233.15,-238.72,1.43,0],
    [234.95,-238.56,1.11,0],[233.9,-237.71,1.22,1],[231.78,-236.55,1.16,0],[232.3,-233.95,1.29,0],[234.75,-234.0,0.97,0],
    [237.06,-233.9,1.22,1],[233.84,-232.61,1.26,0],[236.39,-232.46,1.23,0],[231.8,-231.83,1.15,0],[235.55,-231.62,1.31,1],
    [231.66,-229.78,1.1,0],[233.14,-229.97,1.26,0],[234.18,-229.79,1.29,0],[228.84,-225.49,1.12,1],[228.07,-224.33,1.02,0],
    [227.36,-223.31,1.35,0],[228.02,-221.06,1.15,0],[229.05,-221.42,1.19,1],[230.36,-221.07,0.92,0],
  ];
  for(const [i,[x,z,h,kind]] of trees.entries()){
    addDistrictTree(art,x,z,h,kind,i,'waterfront');
    if(i%19===18)yield;
  }
  // Mature canopy continues into the wooded grounds across the road. Gaps
  // in the surveyed tree cover remain open.
  const cemeteryTrees:Ring=[
    [231.38,-233.59],[232.09,-235.13],[233.75,-236.29],[234.87,-236.55],[236.29,-236.85],[237.89,-236.12],
    [239.02,-234.78],[240.08,-233.21],[241.48,-232.72],[243.22,-231.44],[244.28,-230.32],[242.79,-229.38],
    [240.71,-229.36],[238.88,-230.26],[237.15,-231.11],[235.85,-230.31],[234.31,-231.20],[232.83,-231.64],
    [232.00,-230.81],[233.31,-233.85],[234.38,-235.34],[236.05,-235.05],[237.78,-234.70],[238.73,-232.84],
    [240.59,-230.91],[242.20,-233.32],[243.48,-234.43],[241.20,-235.50],[234.14,-239.36],
    [235.85,-239.41],[236.89,-238.16],[238.51,-238.31],[239.38,-237.46],
  ];
  for(const [i,[x,z]] of cemeteryTrees.entries())addDistrictTree(art,x,z,1.1+(i*7%11)*.06,i%5===1?1:0,i+129,'waterfront');
  for(const [x,z] of [[206.82,-232.21],[209.31,-230.56],[211.23,-230.10],[213.43,-230.31],[213.28,-235.41],
    [215.40,-229.37],[217.78,-227.63],[219.72,-226.70],[199.29,-236.00],[201.05,-236.15]] as Ring){
    const y=art.floor(x,z)+.071;
    seating(art,x,z,y,.42);
    art.glow(x,z,y+.118,1.65,3.9);
  }
  for(const [x,z] of [[207.54,-235.12],[207.31,-234.57],[207.09,-234.05],[207.39,-233.48],[207.70,-233.11],
    [209.07,-231.81],[209.44,-231.43],[211.57,-230.68],[212.24,-230.41],[212.81,-230.02],[214.59,-229.92],
    [215.02,-229.58],[216.70,-229.44],[217.2,-229.18],[220.38,-229.14],[222.93,-226.69],[224.22,-226.91]] as Ring){
    const y=art.floor(x,z)+.066;
    art.prism(oval(x,z,.19,.11,12,.42),y,.048,'#b4a792','#74684e');
    art.ellipsoid(x,z,y+.118,.155,.077,.081,'#567947',.42);
    art.ellipsoid(x+.054,z,y+.169,.043,.034,.031,'#ae7860');
    art.ellipsoid(x-.056,z-.023,y+.165,.036,.031,.032,'#c99768');
  }
  for(const [x,z] of [[208.36,-232.67],[209.64,-231.08],[207.58,-234.99],[217.42,-231.45],[223.74,-228.52]] as Ring){
    art.uplight(x,z,2.25,5.1);
  }
}

export function* buildSailingAnnexe(art:SiteArt){
  yield* streetEntrance(art);
  yield* landscape(art);
  yield* clubhouse(art);
  yield* watersideRooms(art);
  yield* supportBuildings(art);
  yield* waterfront(art);
}
