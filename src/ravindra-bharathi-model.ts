import { addDistrictTree } from './district-tree-art';
import { yard } from './heritage-district-kit';
import { edgeFacing, poleLight, walls, type Wall } from './hitec-facade';
import { auditoriumCourt, auditoriumWalk } from './lakdikapul-layout';
import { auditoriumIron, boundaryPier, ironBoundary } from './landmark-boundary-kit';
import { buildFrontage } from './landmark-boundaries';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import { block, bollard, lettering, roof } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';

const plaster='#d6cbb6', white='#dfd6c4', copper='#956a50';
const reliefs:[number,number][][][]=[
  [
    [[-.006,.932],[-.027,1.061],[-.024,1.152],[.005,1.193],[.014,1.291],[.010,1.378],[-.002,1.416],[-.018,1.404],[-.025,1.356],[-.008,1.310],[.014,1.298]],
    [[-.008,1.325],[-.019,1.265],[-.032,1.244],[-.044,1.304],[-.035,1.387],[-.024,1.447]],
    [[.012,1.274],[.034,1.223],[.038,1.155],[.023,1.102]],
    [[.009,1.216],[.025,1.133],[.040,1.063],[.029,.958],[.012,.942]],
    [[-.021,1.156],[-.005,1.101],[.008,1.028],[.008,.947]],
    [[-.031,1.191],[-.039,1.120],[-.034,1.047],[-.016,.985]],
    [[-.048,1.264],[-.050,1.344],[-.038,1.422],[-.028,1.456],[-.018,1.446]],
    [[.030,1.155],[.044,1.116],[.038,1.080],[.028,1.073]],
  ],
  [
    [[-.029,.952],[-.011,1.020],[-.017,1.102],[-.009,1.193],[.016,1.248],[.015,1.332],[.007,1.384],[-.010,1.377],[-.022,1.336],[-.011,1.289],[.010,1.279]],
    [[-.005,1.292],[-.032,1.265],[-.037,1.214],[-.023,1.168],[-.007,1.173]],
    [[.008,1.282],[.025,1.232],[.044,1.238],[.046,1.304],[.033,1.342],[.026,1.321]],
    [[-.011,1.207],[.006,1.151],[.030,1.119],[.038,1.054],[.032,.998],[.017,.946]],
    [[.032,1.108],[.047,1.074],[.044,1.017],[.032,.982]],
    [[.002,1.126],[-.011,1.073],[-.020,.988],[-.015,.956]],
    [[-.031,1.110],[-.042,1.058],[-.036,1.018],[-.018,.987]],
    [[.029,1.338],[.045,1.376],[.052,1.334],[.046,1.293]],
  ],
];

function copperPanels(art:SiteArt,face:Wall,y:number) {
  for(const [i,t] of [.126,.884].entries()){
    face.ledge(t-.073,t+.071,y+.849,y+1.610,.193,plaster);
    face.panel(t-.058,t+.056,y+.904,y+1.516,'#cdbda2','solid',.197);
    for(const [j,line] of reliefs[i].entries()){
      for(const [k,[b,low]] of line.slice(1).entries()){
        const [a,high]=line[k];
        art.beam(face.point(t+a,y+high,.208),face.point(t+b,y+low,.208),j%3===0?.013:.008,
          j%3===1?'#a67e5c':copper);
      }
    }
  }
}

function frontage(art:SiteArt,face:Wall,y:number) {
  face.ledge(.04,.96,y+.716,y+1.735,.185,white);
  for(let i=0;i<7;i++){
    const a=.208+i*.087,b=a+.066;
    face.panel(a-.004,b+.004,y+.854,y+1.663,'#7d7c70','solid',.198);
    face.panel(a,b,y+.87,y+1.647,['#4a575b','#505e5e','#536264'][i%3],'glass',.203);
    for(const t of [a+.003,b-.003])face.ledge(t-.003,t+.003,y+.858,y+1.659,.214,'#535a57');
    for(const h of [1.057,1.447])face.panel(a,b,y+h,y+h+.009,'#767668','solid',.208);
    if(i%2)face.panel(a+.005,b-.005,y+.897,y+1.011,'#e0ae77','window-light',.208);
  }
  copperPanels(art,face,y);
  face.ledge(.044,.958,y+.712,y+.785,.245,'#d3c7ae');
  face.ledge(.063,.937,y+.621,y+.697,.315,'#d2c5aa');
  lettering(face,'RAVINDRA BHARATHI',y+.762,'#4c5354',.033,.50,.252,false);
  face.ledge(.18,.82,y+.152,y+.602,.064,'#715746');
  for(let i=0;i<5;i++){
    const t=.212+i*.115, b=t+.107;
    const outer=i===0||i===4;
    face.panel(t,b,y+.183,y+.567,outer?'#84715a':'#67584c','solid',.076);
    if(outer){
      for(let row=0;row<9;row++)for(let col=0;col<6;col++){
        const a=t+.008+col*.015;
        face.panel(a,a+.008,y+.207+row*.036,y+.221+row*.036,'#c3a987','solid',.085);
      }
    }else{
      for(let c=0;c<3;c++){
        const a=t+.009+c*.030;
        face.panel(a,a+.023,y+.255,y+.547,'#65726a','glass',.084);
        face.panel(a+.002,a+.021,y+.449,y+.529,'#dcb279','window-light',.087);
        face.ledge(a+.008,a+.013,y+.197,y+.248,.092,'#b3a07d');
      }
    }
  }
  for(let step=0;step<7;step++){
    const depth=.086+step*.093,elevation=y+.153-step*.023;
    face.ledge(.196-step*.012,.817+step*.012,elevation,elevation+.025,depth,step<2?'#946e5a':'#a6a092');
    face.ledge(.199-step*.012,.814+step*.012,elevation+.020,elevation+.026,depth+.011,'#beb6a3');
  }
  for(const side of [-1,1]){
    const a=side<0?.106:.822,b=side<0?.174:.890;
    face.ledge(a,b,y+.05,y+.15,.38,'#a17c66');
    face.ledge(a,b,y+.149,y+.171,.395,'#cbb192');
  }
  for(const t of [.18,.38,.62,.82]){
    const [x,,z]=face.point(t,0,.266);
    art.box(x,z,.064,.067,.022,y+.625,'#e1bb8a',0,'lamp');
    art.glow(x,z,y+.485,1.95,3.4);
  }
}

function* forecourt(art:SiteArt) {
  art.grade(auditoriumCourt,.065,'#99958b');
  art.grade(auditoriumWalk,.077,'#b5ae9c');
  const forecourtJoints:Ring[]=[
    [[22.24,21.18],[23.37,21.33],[24.70,21.56],[25.99,21.67]],
    [[22.48,21.54],[23.62,21.70],[24.82,21.94],[26.11,22.06]],
    [[22.74,21.92],[23.85,22.08],[25.07,22.34],[25.93,22.45]],
  ];
  for(const line of forecourtJoints)art.path(line,.014,.086,'#a69f90');
  const [x,z]=[24.16,19.54],y=art.floor(x,z),q=yard(art,x,z,.47);
  // The approach panorama shows blue sloping tiles on a low polygonal basin.
  const rim=oval(x,z,.76,.58,14,-.47),wet=oval(x,z,.62,.46,14,-.47);
  art.prism(rim,y+.031,.112,'#b49a7c','#c4b09a',[wet]);
  art.water(wet,0,'#4481a0',[],y+.098);
  const poolRings=[
    oval(x,z,.57,.414,14,-.47),
    oval(x,z,.37,.280,14,-.47),
    oval(x,z,.18,.142,14,-.47),
  ];
  for(let i=0;i<poolRings.length-1;i++){
    const inner=poolRings[i+1],outer=poolRings[i];
    for(const [j,p] of outer.entries()){
      const c=(j+1)%outer.length,low=y+.10+i*.136,high=low+.136;
      const vertex=([a,b]:MapPoint,h:number):[number,number,number]=>[a,h,b];
      art.surface([vertex(p,low),vertex(outer[c],low),vertex(inner[c],high),vertex(inner[j],high)],
        ['#599ab1','#69a5b8','#538fac'][(j+i)%3]);
      art.beam(vertex(p,low+.005),vertex(inner[j],high+.005),.012,'#8db7bf');
    }
  }
  art.cylinder(x,z,.18,.058,y+.353,'#779fa8',14,.139);
  art.cylinder(x,z,.025,.075,y+.406,'#aea994',10,.010);
  for(const [a,b] of [[-.43,0],[.43,0],[0,.37]])art.glow(...q.at(a,b),y+.19,.88,.66);
  yield;
  const beds:Ring[]=[
    [[20.69,21.51],[21.38,20.47],[22.91,19.87],[22.76,20.30],[21.49,21.56],[21.27,22.30]],
    [[24.40,18.58],[25.62,18.12],[26.2,18.60],[25.63,19.21],[24.94,19.02]],
  ];
  for(const [i,bed] of beds.entries()){
    art.grade(bed,.09,'#7c8964');
    art.path([...bed,bed[0]],.075,.116,'#a99d82');
    const [x,z]=bed[i];
    for(let plant=0;plant<6;plant++){
      const a=x+.11*plant,b=z-.062*plant;
      art.rock(a,b,.078,.095,art.floor(a,b)+.07,plant%2?'#6a815b':'#748d62',plant*.87);
    }
    yield;
  }
  for(const [i,[a,b]] of ([[21.22,21.72],[26.48,19.17],[25.90,17.93],[26.64,20.75],[22.13,21.63]] as MapPoint[]).entries())
    addDistrictTree(art,a,b,.66+i%3*.17,i===2?2:0,i+25,'oldCity');
  for(const [a,b] of [[22.08,22.38],[25.85,20.06],[26.72,22.36]] as MapPoint[])poleLight(art,a,b,.55);
  for(const [a,b] of [[22.45,22.78],[23.33,23.04],[25.64,23.19],[26.33,23.06]])bollard(art,a,b);
  const kiosk=yard(art,25.94,21.93,-.027),ky=kiosk.grade(0,0);
  kiosk.box(0,0,.52,.38,.33,ky+.048,'#b5a98f');
  kiosk.box(0,0,.65,.47,.053,ky+.35,'#7a8376');
  kiosk.box(0,-.196,.31,.013,.156,ky+.171,'#556d6b','glass');
  for(const u of [-.227,.227])kiosk.box(u,-.209,.072,.081,.057,ky+.278,'#c9a675','lamp');
  // The opened gate is inset from NH 65, facing the same driveway as the auditorium steps.
  const west:MapPoint=[23.73,23.42],east:MapPoint=[25.30,23.62];
  yield* ironBoundary(art,[
    [[16.63,22.46],[17.86,22.62],[17.95,22.40],[20.31,22.65],[20.46,22.95],[21.25,23.10],west],
    [east,[26.87,23.82],[27.77,23.24],[28.25,22.72],[28.58,21.96],[28.58,21.06],[28.01,19.62],[27.81,18.18],[27.32,17.34]],
  ],auditoriumIron);
  // The quieter sides use masonry around the shared boundary. The backstage
  // drive leaves a break where it meets the lane on the east side.
  yield* buildFrontage(art,[
    [[16.63,22.46],[17.34,21.23],[17.43,20.09]],
    [[16.84,18.63],[17.05,17.62],[17.06,17.39],[17.43,16.74],[17.71,15.60],[17.91,14.71],
      [18.50,13.99],[20.47,13.80],[22.18,13.33],[23.34,13.58]],
    [[24.26,13.96],[25.06,14.04],[25.71,14.76],[26.34,15.61],[26.69,16.07]],
  ],{masonry:'#aa8d79',cap:'#c7b49e',iron:'#5b6560',base:.248,rail:0,pitch:1.24});
  for(const [i,piers] of [[west,[23.87,23.02]],[east,[25.28,23.17]]].entries()){
    const [pier,tip]=piers as MapPoint[];
    boundaryPier(art,pier,.12,.43,'#a87061','#d2c1aa');
    yield* ironBoundary(art,[[pier,tip]],{...auditoriumIron,plinth:0,height:.32,postPitch:.39});
    if(i===0)art.path([[24.71,23.79],[24.39,22.77],[23.43,21.87]],.41,.066,'#a99e8b');
  }
  for(const [a,b] of [[21.92,22.08],[25.70,20.94]]){
    const seat=yard(art,a,b,.33),low=seat.grade(0,0);
    seat.box(0,0,.42,.125,.048,low+.113,'#a4896b');
    for(const u of [-.141,.141])seat.box(u,0,.038,.083,.12,low,'#817b6a','metal');
  }
}

export function* ravindraBharathi(art:SiteArt,outline:Ring) {
  const building=block(art,{p:outline,h:1.88},'#c7bcaa','#b4afa0',[.65,.76]);
  const {front,grade:y,top}=building;
  roof(art,building,'#d2c8b6',false);
  const core=yard(art,20.45,16.58,.738);
  core.box(.03,-.54,4.08,2.28,.113,top+.045,'#c4c1b2');
  core.box(-.22,-.29,3.33,1.62,.09,top+.15,'#a9a59a');
  for(const u of [-1.34,.98]){
    core.box(u,-.36,.24,.80,.158,top+.237,'#b5b4a8');
    for(let i=0;i<5;i++)core.box(u,-.66+.135*i,.20,.032,.016,top+.397,'#8d9087','metal');
  }
  frontage(art,front,y);
  yield;
  for(const wall of building.faces.filter(candidate=>candidate!==front)){
    const n=Math.max(3,Math.round(wall.length/.39));
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      wall.ledge(t-.36/n,t+.36/n,y+.14,y+.611,.048,'#d0c6b0');
      wall.panel(t-.22/n,t+.21/n,y+.37,y+.568,'#6e7c75','glass',.051);
      if(i%3!==0)wall.panel(t-.18/n,t+.17/n,y+.393,y+.480,'#d6b081','window-light',.055);
      wall.panel(t-.032/n,t+.032/n,y+.361,y+.568,'#b8b19e','solid',.058);
    }
    const [x,,z]=wall.point(.5,0,.38);
    art.uplight(x,z,1.5,1.8);
    yield;
  }
  yield* forecourt(art);
}
