import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { doorOn, openArch, yard } from './heritage-district-kit';
import { exterior, frame, oval, type Ring, type SiteArt } from './site-model-kit';
import { pointInPolygon, seededRandom } from './geo.mjs';
import type { MapPoint } from './transit-data';

type VillageSurvey={boundary?:Ring;ponds?:Ring[];parts:{p:Ring;at:MapPoint;h?:number}[]};
const paper='#e7cbae',stucco='#bf805e',terracotta='#96604a',brick='#9c5643',iron='#59644c';
const craftPaint=['#b75c44','#cc9f55','#687a77','#82728b','#5d7870','#d3b483','#a67350'];
const gateCenter:MapPoint=[-907.81,-529.20];
// The first points follow the northwest curb of the mapped service road.
const pavedRoute:Ring=[[-903.55,-529.87],[-904.70,-528.97],[-905.76,-528.36],[-906.64,-528.61],gateCenter,[-909.15,-529.83],[-911.70,-529.63],
  [-915.20,-527.89],[-918.75,-524.77],[-920.98,-523.09],[-924.12,-520.76]];
const museumRoute:Ring=[[-924.12,-520.76],[-926.85,-519.56],[-929.72,-521.44],[-931.72,-524.21],
  [-933.01,-526.02],[-934.06,-529.54],[-934.00,-532.42],[-934.96,-534.43]];
const southLoop:Ring=[[-924.12,-520.76],[-923.76,-518.38],[-924.16,-515.90],[-925.37,-513.67],
  [-927.95,-512.15],[-928.57,-507.29],[-930.10,-503.10],[-932.21,-504.23],[-934.11,-507.16],[-934.29,-510.87]];
const lawn:Ring=[[-918.84,-532.95],[-917.18,-534.03],[-914.53,-534.11],[-912.12,-532.55],[-911.58,-530.98],
  [-913.58,-528.82],[-915.81,-528.68],[-917.97,-529.73],[-919.35,-531.38]];

function rider(art:SiteArt,s:ReturnType<typeof yard>,u:number,v:number,y:number) {
  s.box(u,v,.55,.57,.095,y,'#786058');
  s.box(u,v,.43,.45,.135,y+.095,'#aa745b');
  const point=(du:number,dv:number,h:number)=>s.point(u+du,v+dv,y+h);
  art.ellipsoid(...s.at(u,v),y+.485,.153,.109,.214,brick,s.angle);
  art.taperedRod(point(0,.05,.49),point(0,.20,.70),.101,.062,brick,9);
  art.ellipsoid(...s.at(u,v+.214),y+.70,.083,.089,.11,brick,s.angle);
  art.ellipsoid(...s.at(u,v+.279),y+.67,.061,.063,.076,'#a65d45',s.angle);
  for(const side of [-1,1]){
    art.taperedRod(point(.064*side,.191,.730),point(.064*side,.21,.815),.026,.011,brick,6);
    for(const back of [-1,1]){
      const depth=back*.109;
      art.taperedRod(point(side*.09,depth,.48),point(side*.096,depth+.038,.27),.043,.027,brick,8);
      s.box(u+side*.095,v+depth+.046,.074,.075,.032,y+.23,'#7f4937');
    }
    art.taperedRod(point(side*.024,.015,.61),point(side*.087,.022,.515),.034,.024,'#d29b63',7);
    art.taperedRod(point(side*.082,.071,.770),point(side*.045,.174,.660),.025,.018,'#b97b54',7);
  }
  art.taperedRod(point(0,-.157,.506),point(0,-.234,.296),.039,.022,brick,7);
  s.box(u,v+.014,.173,.144,.039,y+.59,'#d19b58');
  art.taperedRod(point(0,.006,.6),point(0,.045,.81),.052,.065,'#d6a458',9);
  art.ellipsoid(...s.at(u,v+.051),y+.854,.048,.060,.050,'#a76949',s.angle);
  art.ellipsoid(...s.at(u,v+.053),y+.901,.054,.027,.052,'#d8a663',s.angle);
}

function entryGate(art:SiteArt) {
  const s=yard(art,...gateCenter,-.895), y=s.grade(0,0);
  openArch(art,s,1.78,1.05,y,.785,1.12,.23,brick,paper);
  s.box(0,-.01,1.99,.38,.084,y+1.105,terracotta);
  s.box(0,-.045,1.84,.35,.06,y+1.188,brick);
  for(const side of [-1,1]){
    s.box(side*1.08,-.05,.39,.52,.731,y,stucco);
    s.box(side*1.08,-.05,.48,.65,.050,y+.728,terracotta);
    s.box(side*1.08,.253,.33,.035,.385,y+.179,'#a65a48');
    s.box(side*1.08,.28,.104,.032,.21,y+.216,paper);
    rider(art,s,side*1.19,.53,y);
    for(let j=0;j<4;j++){
      const p=s.point(side*(.55+j*.071),.136,y+.884);
      art.surface([[p[0]-.024,p[1]-.028,p[2]-.028],[p[0]+.024,p[1]-.028,p[2]+.028],
        [p[0],p[1]+.028,p[2]]],paper);
    }
  }
  const roofFront=edgeFacing(walls(art,s.rectangle(0,0,1.9,.298)),.78,.62);
  roofFront.ledge(.22,.78,y+.991,y+1.083,.014,'#476753');
  word(roofFront,'SHILPARAMAM',.5,y+1.035,.012,paper,false,.022);
  for(const u of [-.38,0,.38]){
    s.box(u,-.011,.128,.2,.105,y+1.245,stucco);
    s.box(u,0,.138,.22,.031,y+1.348,paper);
  }
  art.grade(s.rectangle(0,.99,3.1,1.56),.037,'#a99c84');
  for(let j=0;j<8;j++)for(let i=-8;i<=8;i++){
    if((i+j)%2===0)art.grade(s.rectangle(i*.17,.32+j*.181,.157,.165),.044,'#c7b9a0');
  }
  const ticket=edgeFacing(walls(art,s.rectangle(1.55,-.35,.66,.52)),.78,.62);
  s.box(1.55,-.35,.66,.52,.49,y,stucco);
  s.box(1.55,-.35,.73,.62,.064,y+.49,terracotta);
  ticket.panel(.14,.81,y+.19,y+.38,'#423e31','solid',.018);
  word(ticket,'TICKETS',.5,y+.43,.009,paper,false,.026);
  for(const u of [-.8,.8])art.uplight(...s.at(u,.65),2.9,7);
}

function perimeter(art:SiteArt,outline:Ring) {
  const boundary=exterior(outline);
  const gate=yard(art,...gateCenter,-.895);
  // Break the southeast frontage at the gate and tie the runs to its flanks.
  const runs:Ring=[...boundary.slice(17),...boundary.slice(0,15),[-911.08,-524.10],gate.at(-1.34,-.12)];
  const parts:Ring[]=[runs,[gate.at(1.34,-.12),[-906.58,-531.82],boundary[17]]];
  for(const line of parts)for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i];
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]), count=Math.ceil(len/.74);
    const street=a[0]>-914||b[0]>-914;
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const height=street?.225:.19;
    for(let j=0;j<count;j++){
      const t=(j+.5)/count,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
      const y=art.floor(x,z)-.11,f=yard(art,x,z,angle),span=len/count;
      f.box(0,0,span+.035,.11,height+.11,y,'#a6795c');
      f.box(0,0,span+.031,.137,.028,y+.105+height,'#bb946d');
      f.box(-span/2,0,.081,.143,.077,y+.12+height,'#b87957');
      if(street){
        const face=edgeFacing(walls(art,f.rectangle(0,0,span,.115)),.7,.7);
        const h=y+height+.047;
        art.surface([face.point(.12,h,.005),face.point(.5,h-.082,.005),
          face.point(.87,h,.005),face.point(.5,h+.062,.005)],'#cfad88');
      }
    }
  }

}

function stall(art:SiteArt,part:VillageSurvey['parts'][number],i:number) {
  const p=exterior(part.p),f=frame(p);
  const y=art.floor(...part.at)-.04,h=Math.min(.71,Math.max(.35,part.h??.44));
  const isHut=f.w*f.d<2.25,roof=craftPaint[i%6===2?1:0];
  const wall=i%3===0?'#d9bb91':'#cdb294';
  art.prism(p,y,h,wall,terracotta,[],'lime-plaster');
  const s=yard(art,f.x,f.z,-f.angle);
  const ridge=h+(isHut?.15:.085),overhang=isHut?.11:.075;
  const width=f.w*.51+overhang,depth=f.d*.5+overhang,point=(u:number,v:number,e:number)=>s.point(u,v,y+e);
  for(const side of [-1,1]){
    art.surface([point(-width,side*depth,h-.018),point(width,side*depth,h-.018),
      point(width,0,ridge),point(-width,0,ridge)],side<0?terracotta:roof,'architectural');
    art.beam(point(-width,side*depth,h-.018),point(width,side*depth,h-.018),.025,'#805846');
    if(f.w>.6){
      const count=Math.min(18,Math.ceil(f.w/.13));
      for(let row=1;row<3;row++){
        const v=side*depth*row/3, e=ridge+(h-.018-ridge)*row/3+.007;
        art.beam(point(-width,v,e),point(width,v,e),.013,'#a96a50');
      }
      for(let k=1;k<count;k++){
        const u=-width+k*width*2/count;
        art.beam(point(u,side*depth,h-.009),point(u,0,ridge+.006),.009,'#965b45');
      }
    }
  }
  art.beam(point(-width,0,ridge+.012),point(width,0,ridge+.012),.025,'#b97c59');
  const courtyard:MapPoint=part.at[0]<-926?[-925.7,-522]:[-918,-525.5];
  const face=edgeFacing(walls(art,p),courtyard[0]-part.at[0],courtyard[1]-part.at[1]);
  const bays=Math.max(1,Math.min(12,Math.round(face.length/.47)));
  for(let j=0;j<bays;j++){
    const t=(j+.5)/bays,pad=.41/bays, tone=craftPaint[(i+j)%craftPaint.length];
    face.panel(t-pad,t+pad,y+.079,y+h-.065,'#605243','solid',.009);
    face.ledge(t-pad,t+pad,y+.11,y+.145,.078,'#a78054');
    face.ledge(t-pad,t+pad,y+h-.075,y+h-.044,.118,tone);
    const [x,,z]=face.point(t,y,.11);
    const angle=Math.atan2(face.nx,face.nz);
    if((i+j)%3===1){
      for(const offset of [-.065,.055]){
        const [u,,v]=face.point(t+offset/face.length,y,.075);
        art.cylinder(u,v,.035,.064,y+.150,offset>0?'#a66848':'#bb9865',8,.026);
      }
    }else{
      for(let k=0;k<3;k++){
        const u=t+(k-1)*.083/face.length;
        face.panel(u-.028/face.length,u+.029/face.length,y+h-.272,y+h-.100,
          craftPaint[(i+j+k+2)%craftPaint.length],'solid',.058+k*.009);
        face.panel(u-.028/face.length,u+.029/face.length,y+h-.241,y+h-.229,paper,'solid',.061+k*.009);
      }
      art.box(x,z,Math.min(.34,face.length*.74/bays),.038,.03,y+.119,'#c8a470',angle);
    }
    if(j===0||j===bays-1){
      const [u,,v]=face.point(t-pad,y,.132);
      art.box(u,v,.025,.025,h-.09,y+.02,'#856143');
    }
  }
}

function openAirTheatre(art:SiteArt) {
  const [x,z]=[-924.36,-530.77], angle=.38;
  const s=yard(art,x,z,angle),base=s.grade(0,0);
  art.cylinder(x,z,.76,.088,base-.022,'#cbbca1',32);
  art.cylinder(x,z,.67,.017,base+.068,'#d8cab3',32);
  for(let sector=0;sector<4;sector++)for(let row=0;row<6;row++){
    const r=1.15+row*.164, inner=r-.125, lo=-1.22+sector*.62,hi=lo+.49;
    const arc=(radius:number,theta:number)=>s.at(Math.cos(theta)*radius,Math.sin(theta)*radius);
    const outer=Array.from({length:6},(_,i)=>arc(r,lo+(hi-lo)*i/5));
    const inside=Array.from({length:6},(_,i)=>arc(inner,hi-(hi-lo)*i/5));
    art.grade(outer.concat(inside),.07+row*.041,row%3===0?'#b2a58c':'#c8baa1');
    for(let i=1;i<outer.length;i++)art.beam([outer[i-1][0],art.floor(...outer[i-1])+.078+row*.041,outer[i-1][1]],
      [outer[i][0],art.floor(...outer[i])+.078+row*.041,outer[i][1]],.024,'#968875');
  }
  for(const theta of [-.93,.51]){
    const [a,b]=s.at(-.89,theta);poleLight(art,a,b,.56);
  }
}


// The adjacent Night Bazaar is an open parking deck with raised pavilions.
// The Overture outline covers the whole deck as a single building.
function* nightBazaar(art:SiteArt) {
  const deck:Ring=[[-923.579,-553.127],[-923.005,-554.029],[-910.038,-536.863],[-912.109,-535.928],
    [-922.814,-537.197],[-923.515,-543.375],[-923.993,-547.249]];
  const wings:Ring[]=[
    [[-923.451,-546.18],[-921.731,-545.78],[-921.285,-544.31],[-920.393,-543.709],[-921.062,-542.473],
      [-921.635,-541.405],[-922.751,-542.273],[-923.42,-544.177]],
    [[-920.871,-542.974],[-920.361,-544.076],[-919.501,-544.511],[-917.812,-544.377],[-917.844,-543.108],
      [-918.991,-542.707],[-919.596,-542.106],[-920.17,-541.238],[-920.998,-541.605]],
    [[-917.621,-544.41],[-916.538,-544.644],[-915.455,-543.542],[-914.786,-542.24],[-915.646,-541.405],
      [-916.092,-542.206],[-917.462,-543.075]],
    [[-915.072,-541.572],[-914.053,-541.505],[-913.193,-541.037],[-912.46,-539.935],[-913.702,-539.368],
      [-914.308,-540.169],[-915.168,-540.436]],
    [[-923.738,-550.255],[-923.292,-550.956],[-922.751,-551.023],[-922.751,-550.288],[-922.305,-549.52],
      [-921.699,-549.153],[-922.209,-548.385],[-923.037,-548.952]],
    [[-922.241,-548.017],[-921.253,-547.95],[-920.234,-548.485],[-919.501,-547.95],[-918.354,-546.949],
      [-919.023,-546.548],[-920.361,-546.18],[-921.827,-546.314],[-921.922,-547.049]],
    [[-923.165,-552.559],[-922.305,-552.893],[-921.253,-552.092],[-921.476,-551.424],[-922.336,-550.989],
      [-923.069,-551.591]],
  ];
  art.grade(deck,.064,'#b7ae9b');
  art.path([...deck,deck[0]],.104,.085,'#c9baa4');
  for(const [x,z,r] of [[-917.494,-540.971,1.91],[-921.444,-549.219,1.16]]){
    const y=art.floor(x,z);
    art.grade(oval(x,z,r,r*.96,32),.083,'#afa795');
    art.path([...oval(x,z,r,r*.96,32),[x+r,z]],.06,.097,'#948d77');
    art.cylinder(x,z,.21,.065,y+.088,'#ab8d6c',16);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,u=Math.cos(a),v=Math.sin(a);
      art.path([[x+u*.23,z+v*.23],[x+u*r*.98,z+v*r*.94]],.023,.097,'#c3b6a1');
    }
  }
  for(const [i,wing] of wings.entries()){
    const f=frame(wing),y=art.floor(f.x,f.z)+.068,height=i===6?.39:.29;
    art.prism(wing,y-.10,height+.10,'#b89476',i===1||i===5?'#a98871':'#c4b69e',[],'architectural');
    const edges=walls(art,wing);
    for(const side of edges){
      side.ledge(0,1,y+height-.026,y+height+.011,.044,'#ddd0b7');
      if(side.length<.56)continue;
      const count=Math.ceil(side.length/.36);
      for(let mo=0;mo<count;mo++){
        const t=(mo+.5)/count,w=.35/count;
        side.panel(t-w,t+w,y+.062,y+height-.083,mo%3===1?'#766f5e':'#898272','solid',.013);
      }
    }
    yield;
  }
  art.path([[-913.08,-536.81],[-913.32,-537.84],[-915.4,-538.27],[-917.42,-539.04]],.58,.078,'#c7b39a');
  for(const p of [[-911.75,-538.05],[-919.4,-537.83],[-914.88,-540.05],[-922.8,-547.99]] as MapPoint[])poleLight(art,...p,.51);
}

export function* buildShilparamam(art:SiteArt,data:VillageSurvey) {
  const random=seededRandom(452819);
  for(const [path,width,color] of [[pavedRoute,.54,'#beac8d'],[museumRoute,.39,'#ad9c7f'],[southLoop,.43,'#b5a180'],
    [[[-912.31,-530.29],[-914.28,-532.95],[-918.24,-533.5],[-922,-532.34],[-924.3,-531.63]],.36,'#b69f7f'],
    [[[-920.42,-524.62],[-922.74,-525.42],[-926.25,-526.05],[-929.95,-525.65],[-931.36,-523.95]],.32,'#b3a282']] as [Ring,number,string][]){
    art.path(path,width,.047,color);
  }
  art.grade(lawn,.028,'#75894d');
  art.path([...lawn,lawn[0]],.144,.051,'#c3ad8c');
  entryGate(art);
  if(data.boundary)perimeter(art,data.boundary);
  yield* nightBazaar(art);
  yield;
  for(const [i,part] of data.parts.entries()){
    const dx=part.at[0]-gateCenter[0],dz=part.at[1]-gateCenter[1];
    const lane=.625*dx-.781*dz,front=.781*dx+.625*dz;
    if((Math.abs(lane)<1.26&&front>-.56&&front<2.35)||
      Math.hypot(part.at[0]+924.36,part.at[1]+530.77)<1.22)continue;
    stall(art,part,i);
    if(i%3===0)yield;
  }
  openAirTheatre(art);
  const openStone:Ring[]=[
    [[-938.4,-529],[-937.44,-527.91],[-937.62,-525.12],[-938.47,-524.73]],
    [[-935.38,-524.99],[-933.98,-524.04],[-934.49,-522.98],[-935.51,-523.89]],
    [[-935.22,-515.23],[-933.85,-514.14],[-932.83,-512.81],[-934.37,-511.78],[-935.84,-512.62]],
    [[-934.86,-508.12],[-933.42,-506.95],[-935.27,-505.39],[-936.56,-507.45]],
  ];
  const rocks=['#8a8173','#9e9180','#a19481','#8b816e','#b2a492'];
  for(const [i,zone] of openStone.entries()){
    art.grade(zone,.025,'#9b8e74');
    const bounds=frame(zone);
    for(let j=0;j<40;j++){
      const p=bounds.at((random()-.5)*bounds.w,(random()-.5)*bounds.d);
      if(!pointInPolygon(...p,zone)||data.ponds?.some(pond=>pointInPolygon(...p,pond)))continue;
      const r=.15+random()*.45;
      art.rock(...p,r,r*(.53+random()*.55),art.floor(...p)-.014,rocks[(j+i)%rocks.length],random()*6.28,'granite');
    }
    yield;
  }
  for(const pond of data.ponds??[]){
    const ring=exterior(pond);
    art.path([...ring,ring[0]],.125,.039,'#8e846e');
  }
  const groves:Ring[]=[
    [[-938,-534.5],[-934,-533],[-932.17,-529],[-934.11,-525.8],[-938.47,-527]],
    [[-938.2,-522.4],[-937.29,-515.4],[-934.78,-513.8],[-931,-516.5],[-930.2,-521.5],[-933.8,-522.13]],
    [[-936.69,-512.31],[-932.97,-509.63],[-928.8,-512.08],[-926.08,-516.47],[-930.69,-516.9]],
    [[-935.42,-506.86],[-932.43,-500.91],[-928.65,-502.02],[-926.81,-507.2],[-926.06,-510.12],[-929.82,-507.7]],
    [[-929.9,-528.3],[-928.9,-523.62],[-925.6,-521.02],[-925.7,-526.73]],
    [[-921.1,-535.1],[-920.2,-532],[-917.5,-534.33],[-911.2,-532.21],[-912.2,-534.32]],
    [[-932.1,-518.3],[-928.7,-518.4],[-927.8,-515.1],[-929.1,-512.4],[-931.0,-515.4]],
    [[-922.8,-513.6],[-921.8,-509.8],[-924.5,-505.8],[-926.2,-506.3],[-926.7,-511.0]],
    [[-937.0,-515.3],[-936.1,-511.8],[-936.8,-508.6],[-937.1,-505.0],[-938.0,-509.4]],
  ];
  const shades=['#577145','#5e7648','#647d4b','#768450','#4f6745'];
  for(const zone of groves){
    const bounds=frame(zone),trees:MapPoint[]=[];
    for(let j=0;j<155&&trees.length<27;j++){
      const p=bounds.at((random()-.5)*bounds.w,(random()-.5)*bounds.d);
      if(!pointInPolygon(...p,zone)||data.ponds?.some(pond=>pointInPolygon(...p,pond))||
        openStone.some(stone=>pointInPolygon(...p,stone))||
        data.parts.some(({at})=>Math.hypot(p[0]-at[0],p[1]-at[1])<.94)||
        trees.some(([x,z])=>Math.hypot(p[0]-x,p[1]-z)<.46))continue;
      trees.push(p);
      art.tree(...p,.59+random()*.87,shades[j%shades.length],j%13===0);
    }
    yield;
  }
  for(const [i,p] of [[-909.1,-530.2],[-914.45,-527.86],[-920.12,-522.54],[-923.72,-519.9],
    [-927.26,-520.60],[-932.29,-524.75],[-929.32,-512.92],[-932.37,-506.34]].entries()){
    poleLight(art,p[0],p[1],.46);
    if(i%2===0)art.uplight(p[0],p[1],2.25,4);
  }
}
