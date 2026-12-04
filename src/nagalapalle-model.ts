import type { Group } from 'three';
import { edgeFacing, poleLight, walls, word, type Wall } from './hitec-facade';
import { type Point3, type Ring, type SiteArt } from './site-model-kit';
import { block, lettering, nightEntry } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';

const stationCenter:MapPoint=[-2499.6,-617.3];
const angle=.413;
const cos=Math.cos(angle),sin=Math.sin(angle);
const at=(u:number,v:number):MapPoint=>[-2500+u*cos+v*sin,-618-u*sin+v*cos];
const box=(u:number,v:number,length:number,width:number):Ring=>[
  at(u-length/2,v-width/2),at(u+length/2,v-width/2),at(u+length/2,v+width/2),at(u-length/2,v+width/2),
];
const hall=box(5.3,4.85,3.45,.96);
const northShelter=box(3.15,.08,3.12,.72);
const railTone='#55534e';
const metal='#757c76';
const trainTrack=1.26;
const northSpur:Ring=[[-61.52,-3.54],[-55.03,-2.31],[-51.71,-2.07],[-26.76,-1.96],[-19.48,-1.88],
  [3.52,-1.85],[18.49,-1.82],[21.49,-1.53],[25.37,-.65]];
const northLoop:Ring=[[-63.88,-3.22],[-56.59,-1.63],[-52.61,-.94],[-46.85,-1.19],[-43.59,-1.41],
  [-26.76,-1.45],[3.44,-1.29],[18.81,-1.30],[21.93,-1.14],[25.37,-.65],[28.13,.04],[33.79,1.31],[41.4,2.11]];
const throughLimits=[-63,63] as const;
const stationScripts=[
  [
    '..........................................................####....',
    '................................................#........##.###...',
    '.........................#.....................###.......##.##.#..',
    '........................##.................#..###.........###..##.',
    '...................##..###................######................#.',
    '....................#####..................####.................##',
    '.....................###....................##..........####....##',
    '.###############....####......####.##...........##.....###.##...##',
    '.......##....####..##..##....###.######..........##...####.##...##',
    '........##...####.##....##..####.##..###..........##..##.###....##',
    '.###.....##.......##....##..##.###....##...###.....##.##.......##.',
    '##..#....##.......##....##..##........##..##..#....##.##.......##.',
    '##...#...##.......##....##..###.......##..##..##...##..##....###..',
    '###..#...##.......##....##...###....###...###########....#####....',
    '.##...####.........##..##......######......###..####..............',
    '..........................................................##.##...',
    '.........................................................#..#..#..',
    '.........................................................#.....#..',
  ],
  [
    '..........................................................####...',
    '.........................................................##..##..',
    '.........................................................##..##..',
    '.........................................................##...##.',
    '..........................................................#...##.',
    '#################################################################',
    '.......##..##...##...##.........##..##...##...............##..##.',
    '.......##..##...##...##...########..##...##...##############..##.',
    '.......##..##...##...##..##.###.##..##...##..##.###.##.##.##..##.',
    '.########..##..###...##..##..##.##..##...##..##..##.##.##.##..##.',
    '.###...##..##..###...##..##..#..##..##...##..##..#..##.##.##..##.',
    '..##...##..##...##...##..###....##...######..###.....##...##..##.',
    '.......##..##........##...###...##.......##...###....###..##..##.',
    '.......##..##........##....###..##.......##....###....###.##..##.',
    '.......##..##........##.....##..##.......##.....##.....##.##..##.',
  ],
];

function terrainPoint(art:SiteArt,u:number,v:number,lift:number):Point3 {
  const [x,z]=at(u,v);
  return [x,art.floor(x,z)+lift,z];
}

function throughTrackOffset(u:number,v:number){
  const west=Math.max(0,-43-u)/20;
  const east=Math.max(0,u-34)/29;
  return v-west*west*2.16+east*east*2.35;
}

function track(art:SiteArt,path:Ring){
  const route=(side=0):Ring=>path.map(([u,v])=>at(u,v+side));
  art.path(route(),.50,.039,'#84817a');
  art.path(route(),.365,.047,'#66645f');
  for(let i=1;i<path.length;i++){
    const [ua,va]=path[i-1],[ub,vb]=path[i];
    const a=at(ua,va),b=at(ub,vb);
    const heading=-Math.atan2(b[1]-a[1],b[0]-a[0]);
    const count=Math.max(1,Math.round((ub-ua)/.455));
    for(let n=0;n<count;n++){
      const t=(n+.5)/count,x=a[0]+t*(b[0]-a[0]),z=a[1]+t*(b[1]-a[1]);
      art.box(x,z,.071,.247,.03,art.floor(x,z)+.052,(n+i)%5===0?'#a29b8a':'#8a867b',heading);
    }
  }
  for(const d of [-.081,.081]){
    art.path(route(d),.041,.086,railTone);
    art.path(route(d),.024,.096,'#b5b6ad');
  }
}

function scriptRow(face:Wall,rows:string[],top:number){
  const columns=rows[0].length,cell=.0073, magnitude=cell/face.length;
  for(const [r,row] of rows.entries()){
    for(const run of row.matchAll(/#+/g)){
      const a=(run.index-columns*.5)*magnitude*face.textDirection+.5;
      const b=(run.index+run[0].length-columns*.5)*magnitude*face.textDirection+.5;
      face.panel(Math.min(a,b),Math.max(a,b),top-(r+1)*cell,top-r*cell,'#38392d','solid',.010);
    }
  }
}

function nameboard(art:SiteArt,u:number,v:number){
  const [x,z]=at(u,v),y=art.floor(x,z)+.22;
  const plaque=box(u,v,.93,.048);
  const corners=[[-.47,.24],[-.40,.183],[.40,.183],[.47,.24],[.47,.621],[.40,.677],[-.40,.677],[-.47,.621]];
  for(const side of [-1,1]){
    art.surface(corners.map(([dx,h]):Point3=>{
      const [x,z]=at(u+dx,v+side*.031);
      return [x,y+h,z];
    }),'#d6b34b');
  }
  for(const s of [-.51,.51]){
    const [a,b]=at(u+s,v);
    art.cylinder(a,b,.029,.522,y,'#ddd6c3',7);
    art.beam([a,y+.51,b],terrainPoint(art,u+s*.85,v,.52+.22),.041,'#d2cbb7');
  }
  for(const f of walls(art,plaque).filter(f=>f.length>.8)){
    scriptRow(f,stationScripts[0],y+.647);
    scriptRow(f,stationScripts[1],y+.498);
    lettering(f,'NAGALAPALLI',y+.260,'#38392d',.019,.5,.010,false);
  }
  art.uplight(x+sin*.29,z+cos*.29,1.18,3.1);
}

function platform(art:SiteArt,from:number,to:number,v:number,width:number,trackSide:number){
  const ramp=1.25;
  const shape=box((from+to)*.5,v,to-from,width);
  art.grade(shape,.145,'#c2b9a6');
  const edge=v+trackSide*width*.5;
  art.path([at(from,edge-trackSide*.045),at(to,edge-trackSide*.045)],.073,.156,'#e7d6a8');
  art.path([at(from,edge-trackSide*.158),at(to,edge-trackSide*.158)],.143,.151,'#ad7866');
  for(let u=from;u<to;u+=1.7){
    const b=Math.min(to,u+1.7),a1=terrainPoint(art,u,edge,.006),b1=terrainPoint(art,b,edge,.006);
    const a2=terrainPoint(art,u,edge,.146),b2=terrainPoint(art,b,edge,.146);
    art.surface([a1,b1,b2,a2],'#9c6251');
  }
  for(const [u,side] of [[from,-1],[to,1]]){
    const a=u+side*ramp;
    art.surface([
      terrainPoint(art,u,v-width*.5,.145),terrainPoint(art,a,v-width*.37,.03),
      terrainPoint(art,a,v+width*.37,.03),terrainPoint(art,u,v+width*.5,.145),
    ],'#b6ad9b');
  }
}

function seat(art:SiteArt,u:number,v:number){
  const [x,z]=at(u,v), y=art.floor(x,z)+.14;
  for(const a of [-.23,.23])art.box(...at(u+a,v),.053,.17,.079,y,'#78776b',angle);
  art.box(x,z,.57,.184,.04,y+.072,'#a86856',angle);
  art.box(...at(u,v+.077),.57,.045,.101,y+.102,'#a86856',angle);
}

function stairRun(art:SiteArt,u:number,v:number,high:number,side:number){
  const long=2.73,steps=20;
  const base=art.floor(...at(u+side*long,v))+.15;
  const width=.36;
  for(let i=0;i<steps;i++){
    const x=u+side*(i+.5)*long/steps, y=high+(base-high)*(i+1)/steps;
    art.box(...at(x,v),long/steps+.008,width,.049,y,'#a5a7a3',angle);
  }
  for(const edge of [-1,1]){
    const a=at(u,v+edge*width*.47),b=at(u+side*long,v+edge*width*.47);
    for(const [y,z] of [[high-.10,base-.025],[high+.20,base+.19]]){
      art.beam([a[0],y,a[1]],[b[0],z,b[1]],.036,metal);
    }
    for(let i=0;i<4;i++){
      const t=i*.29,[x,z]=at(u+side*t*long,v+edge*width*.47);
      const y=high+(base-high)*t;
      art.box(x,z,.028,.028,.221,y,metal,angle);
    }
  }
}

function footbridge(art:SiteArt){
  const u=-.9, back=-3.14, front=4.08;
  const [x,z]=at(u,.3),top=art.floor(x,z)+.895;
  art.prism(box(u,(back+front)*.5,.481,front-back),top-.078,.105,'#a9aca8','#b2b5ae');
  for(const edge of [-.236,.236]){
    for(const y of [top+.105,top+.284]){
      const a=at(u+edge,back),b=at(u+edge,front);
      art.beam([a[0],y,a[1]],[b[0],y,b[1]],.035,metal);
    }
    for(let v=back+.11;v<front;v+=.39){
      const [x,z]=at(u+edge,v);
      art.box(x,z,.033,.028,.286,top,metal,angle);
    }
  }
  for(const v of [-2.97,.06,3.99]){
    for(const du of [-.132,.132]){
      const [x,z]=at(u+du,v),ground=art.floor(x,z);
      art.box(x,z,.115,.125,top-ground,ground,'#777e7b',angle);
    }
  }
  stairRun(art,u,.06,top,-1);
  stairRun(art,u,3.99,top,1);
  stairRun(art,u,-2.97,top,-1);
  const [a,b]=at(u,3.78);
  art.lamp(a,b,top+.057);
}

function shelter(art:SiteArt,u:number,v:number,length:number,depth:number){
  const [x,z]=at(u,v),y=art.floor(x,z)+.145, top=y+.363;
  for(const side of [-1,1]){
    const project=(a:number,b:number,h:number):Point3=>{const [x,z]=at(u+a,v+b);return [x,h,z];};
    art.surface([project(-length/2,0,top+.15),project(length/2,0,top+.15),
      project(length/2,side*depth/2,top),project(-length/2,side*depth/2,top)],side===1?'#859ca5':'#9eb0b3');
    for(let i=0;i<8;i++){
      const a=(i/7-.5)*length;
      art.beam(project(a,0,top+.159),project(a,side*depth/2,top+.009),.014,'#748a92');
    }
    for(const a of [-.42,0,.42]){
      const [x,z]=at(u+a*length,v+side*depth*.32);
      art.box(x,z,.041,.041,top-art.floor(x,z),art.floor(x,z),'#797e76',angle);
      if(side===1)art.lamp(x,z,top-.043);
    }
  }
}

export function* buildNagalapalle(art:SiteArt){
  const span=[throughLimits[0],-57,-51,-44,-27,0,22,34,41,48,55,throughLimits[1]];
  const throughTracks=[trainTrack,2.22].map(v=>span.map((u):MapPoint=>[u,throughTrackOffset(u,v)]));
  const loopSwitch:MapPoint=[48,throughTrackOffset(48,2.22)];
  for(const path of [...throughTracks,northSpur,[...northLoop,loopSwitch]]){
    track(art,path);
    yield;
  }
  platform(art,-18.03,28.4,3.81,1.03,-1);
  platform(art,-25.8,25.1,.03,1.24,1);
  const southWall:Ring=[at(-16.8,4.30),at(-2.62,4.30)],eastWall:Ring=[at(7.1,4.30),at(26.45,4.30)];
  for(const section of [southWall,eastWall]){
    const [a,b]=section, du=Math.hypot(a[0]-b[0],a[1]-b[1]), n=Math.floor(du/.61);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
      const y=art.floor(x,z)+.11;
      art.box(x,z,.56,.092,.206,y,'#d7caad',angle);
      art.box(x+.245*cos,z-.245*sin,.087,.111,.253,y,'#ac7360',angle);
      for(const v of [-.046,.046]){
        const cx=x+v*sin,cz=z+v*cos;
        art.surface([[cx-.28*cos,y+.201,cz+.28*sin],[cx,y+.272,cz],
          [cx+.28*cos,y+.201,cz-.28*sin]],'#dfd4bb');
        for(const u of [-.048,0,.048]){
          const faceV=v>0?.049:-.049;
          art.box(x+u*cos+faceV*sin,z-u*sin+faceV*cos,.027,.012,.047,y+.168,'#a79d83',angle);
        }
      }
    }
  }
  yield;
  const room=block(art,{p:hall,h:.49},'#cbbb9b','#b5aa95',[-sin,-cos]);
  const y=nightEntry(art,room.front,'#afa89a',.28,.66,'#697d81');
  const roof=box(5.3,4.83,3.62,1.06);
  art.prism(roof,room.top-.012,.079,'#7b8583','#a3a9a2');
  for(const f of room.faces.filter(f=>f.length>2)){
    for(const t of [.145,.83]){
      f.panel(t-.062,t+.062,y+.19,y+.367,'#59676a','glass');
      if(t===.83)f.panel(t-.045,t+.045,y+.212,y+.343,'#d8b279','window-light',.021);
    }
  }
  const stationSign=edgeFacing(walls(art,box(5.3,5.399,1.60,.053)),sin,cos);
  art.prism(box(5.3,5.399,1.60,.053),room.top-.117,.177,'#6c807e');
  word(stationSign,'NAGALAPALLI',.5,room.top-.029,.027,'#e3d9ad',false,.033,'lamp');
  shelter(art,3.15,.08,3.12,.72);
  shelter(art,-2,3.85,1.83,.75);
  footbridge(art);
  yield;
  for(const v of [.49,4.08]){
    for(const u of [-15.8,-7.6,9.4,17.2]){
      poleLight(art,...at(u,v),.681);
      seat(art,u+.63,v-.14);
    }
    nameboard(art,v>1?-10.45:18.1,v-.14);
  }
  for(const side of [-1,1]){
    for(const u of [-25.4,-15.5,-7.24,7.14,16.67,25.8]){
      const v=side>0?2.83:-2.08;
      const [x,z]=at(u,v),y=art.floor(x,z), t=y+.90;
      art.box(x,z,.050,.054,.89,y,'#767e79',angle);
      const [a,b]=at(u,v-side*.76);
      const [c,d]=at(u,v-side*.29);
      art.beam([x,t-.11,z],[a,t-.11,b],.025,metal);
      art.beam([x,t+.025,z],[c,t-.11,d],.02,metal);
    }
    for(const v of side>0?[1.26,2.22]:[-1.84,-1.28]){
      for(let u=-28;u<28;u+=9.4){
        art.beam(terrainPoint(art,u,v,.786),terrainPoint(art,u+9.4,v,.786),.012,'#6a6e65');
      }
    }
  }
  const route:Ring=[at(8.2,4.8),at(8.5,5.5),at(8.85,6.12),at(8.92,7.12),[-2488.6,-612.82]];
  art.path(route,.66,.074,'#ada397');
  art.grade(box(11.6,5.41,3.25,1.32),.062,'#b1a899');
  art.path([at(6.62,4.67),at(7.27,4.69),at(8.55,5.29)],.319,.152,'#c8c0ad');
  for(const u of [7.4,8.3]){
    const p=terrainPoint(art,u,4.96,.16),q=terrainPoint(art,u+.8,5.28,.11);
    for(const h of [.122,.212])art.beam([p[0],p[1]+h,p[2]],[q[0],q[1]+h,q[2]],.023,metal);
  }
  for(const u of [6.56,10.15,12.27])poleLight(art,...at(u,5.68),.66);
}

export const nagalapalleArtwork={
  id:'nagalapalle-railway-station',center:stationCenter,near:92,far:170,radius:67,
  masks:[hall,northShelter,box(-2,3.85,1.83,.75)],build:buildNagalapalle,
};

const trainStart=at(0,trainTrack);

function* buildLocalTrain(art:SiteArt){
  const y=art.floor(...trainStart)+.10;
  const cream='#d2cbb2',blue='#6f8293',yellow='#d7bb66',trim='#514b42';
  for(let car=0;car<6;car++){
    const u=(car-2.5)*1.91;
    art.prism(box(u,trainTrack,1.82,.29),y+.087,.26,cream,'#a9aaa1');
    art.prism(box(u,trainTrack,1.80,.305),y+.071,.073,blue);
    art.prism(box(u+(car===0?-.79:car===5?.79:0),trainTrack,car===0||car===5?.236:1.76,.284),
      y+.145,.032,car===0||car===5?yellow:blue);
    art.box(...at(u,trainTrack),1.80,.266,.037,y+.339,'#a5aaa4',angle);
    const body=walls(art,box(u,trainTrack,1.82,.29));
    for(const face of body.filter(face=>face.length>1)){
      for(let bay=0;bay<6;bay++){
        const l=(bay+.2)/6,r=(bay+.81)/6;
        face.panel(l,r,y+.224,y+.286,bay%3===0?'#647c88':'#4b6575','glass',.017);
        if((bay+car)%4===0)face.panel(l+.015,r-.015,y+.234,y+.276,'#c6b68f','window-light',.021);
      }
      for(const s of [.114,.86]){
        face.panel(s-.023,s+.023,y+.102,y+.315,'#73919a','metal',.009);
        face.panel(s-.016,s+.016,y+.215,y+.288,'#4d6370','glass',.022);
      }
    }
    for(const end of [-.62,.62])for(const side of [-1,1])
      art.box(...at(u+end,trainTrack+side*.118),.233,.067,.081,y-.003,trim,angle);
    art.box(...at(u+.94,trainTrack),.11,.11,.081,y+.082,trim,angle);
    if(car%2===1){
      art.box(...at(u+.27,trainTrack),.25,.165,.057,y+.369,'#848c88',angle);
      art.beam(terrainPoint(art,u+.19,trainTrack,.444),terrainPoint(art,u+.32,trainTrack,.717),.018,'#777d78');
      art.beam(terrainPoint(art,u+.32,trainTrack,.717),terrainPoint(art,u+.43,trainTrack,.45),.018,'#777d78');
    }
    if(car===0||car===5){
      const end=car===0?-1:1,face=edgeFacing(body,cos*end,-sin*end);
      face.panel(.02,.98,y+.146,y+.345,yellow,'solid',.024);
      for(const a of [.115,.53])face.panel(a,a+.34,y+.244,y+.314,'#527082','glass',.033);
      for(const a of [.189,.813])face.panel(a-.068,a+.068,y+.178,y+.214,end===1?'#fff1cd':'#9f5548',
        end===1?'lamp':'solid',.035);
    }
    if(car%2===1)yield;
  }
}

function trainPosition(seconds:number) {
  const t=seconds%91;
  if(t<31)return -51+56*(1-(1-t/31)**2);
  if(t<40)return 5;
  if(t<75)return 5+46*((t-40)/35)**2;
  return 51;
}

export const nagalapalleTrainArtwork={
  id:'nagalapalle-local-train',isTrain:true,center:stationCenter,near:53,far:88,radius:63,build:buildLocalTrain,
  animate(model:Group,seconds:number,elevation:(x:number,z:number)=>number){
    const u=seconds===0?5:trainPosition(Math.max(0,seconds-(model.userData.simulationStart??=seconds)));
    const [x,z]=at(u,throughTrackOffset(u,trainTrack));
    const slope=(throughTrackOffset(u+.08,trainTrack)-throughTrackOffset(u-.08,trainTrack))/.16;
    const turn=-Math.atan(slope);
    const tx=trainStart[0]-stationCenter[0],tz=trainStart[1]-stationCenter[1];
    model.position.set(x-tx*Math.cos(turn)-tz*Math.sin(turn),elevation(x,z)-elevation(...trainStart),
      z+tx*Math.sin(turn)-tz*Math.cos(turn));
    model.rotation.y=turn;
    const width=Math.max(0,Math.min(1,(51-Math.abs(u))/8));
    return width*width*(3-2*width);
  },
};
