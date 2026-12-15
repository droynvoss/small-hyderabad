import { pointInPolygon, seededRandom } from './geo.mjs';
import { walls, word } from './hitec-facade';
import { createStoredKingfisherGeometry } from './observed-aircraft';
import { kingfisherCenter, kingfisherHeading, type RaidurgDevelopmentKey } from './raidurg-development-places';
import { frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { deckLight, siteExcavator, towerCrane, workFloodlights } from './tower-crane';
import type { MapPoint } from './transit-data';

const worksite:Ring=[
  [-931.4,-378.3],[-927.8,-378.2],[-924.9,-376.3],[-918.8,-371.1],[-914.4,-367.2],[-915.1,-361.9],
  [-921.7,-354.4],[-927.1,-348.5],[-931.75,-348.85],[-937.8,-354.45],[-937.0,-359.45],
  [-939.9,-362.5],[-940.5,-370.05],[-935.02,-375.75],
];
const podiumNorth:Ring=[
  [-932.9,-373.7],[-930.6,-375.25],[-928.1,-374.74],[-925.4,-372.66],[-923.25,-370.68],[-922.56,-369.28],
  [-923.05,-367.89],[-925.08,-366.58],[-928.53,-367.44],[-931.3,-368.6],[-933.44,-370.16],[-934.22,-371.85],
];
const podiumWest:Ring=[
  [-938.75,-366.7],[-937.26,-368.4],[-935.65,-368.52],[-933.85,-367.63],[-930.37,-364.36],[-929.32,-362.84],
  [-929.99,-361.22],[-931.6,-359.45],[-933.27,-357.46],[-935.16,-357.49],[-936.91,-359.2],[-937.74,-361.62],
  [-938.95,-363.95],
];
const foundation:Ring=[
  [-931.0,-358.3],[-928.67,-360.99],[-925.64,-359.96],[-922.9,-357.45],[-924.61,-354.24],
  [-928.66,-350.35],[-931.05,-351.90],[-934.43,-354.29],
];
const excavation:Ring=[
  [-924.45,-366.5],[-922.1,-367.48],[-919.51,-368.87],[-916.33,-366.12],[-917.18,-361.82],
  [-921.99,-357.08],[-923.12,-359.6],[-925.70,-361.42],
];

function fence(art:SiteArt,a:MapPoint,b:MapPoint,height:number,barriers=false){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const count=Math.max(2,Math.ceil(length/.35));
  const colors=barriers?['#b9c0b4','#c7cbc0','#b4bcb1']:['#b3bab2','#a3ada5','#c2c6ba'];
  const nx=(b[1]-a[1])/length,nz=(a[0]-b[0])/length;
  const point=(t:number,h:number,offset=0):Point3=>{
    const x=a[0]+(b[0]-a[0])*t+nx*offset,z=a[1]+(b[1]-a[1])*t+nz*offset;
    return [x,art.floor(x,z)+h,z];
  };
  for(let i=0;i<count;i++){
    const l=i/count,r=(i+1)/count;
    art.surface([point(l,.025),point(r,.025),point(r,height),point(l,height)],colors[i%3],'metal');
    if(i%2===0)art.beam(point(l,.015),point(l,height+.018),.023,'#87938c');
    for(const v of [.26,.52,.78]){
      const k=(i+v)/count,j=k+.009/length;
      art.surface([point(k,.04,.009),point(j,.04,.009),point(j,height-.009,.009),point(k,height-.009,.009)],'#a4afa7','metal');
    }
    if(barriers&&i%3!==2){
      const [x,y,z]=point((l+r)/2,.014);
      art.box(x,z,length/count*.98,.12,.12,y,i%2?'#d8a26d':'#c28859',-Math.atan2(b[1]-a[1],b[0]-a[0]));
    }
  }
  art.beam(point(0,height),point(1,height),.022,'#9aa69e');
}

function benchCut(art:SiteArt,outline:Ring){
  const [cx,cz]=middle(outline);
  const lower=outline.map(([x,z])=>[cx+(x-cx)*.91,cz+(z-cz)*.91] as MapPoint);
  art.grade(lower,-.275,'#aa8d6d');
  for(let i=0;i<outline.length;i++){
    const j=(i+1)%outline.length,a=outline[i],b=outline[j],c=lower[j],d=lower[i];
    const top=(p:MapPoint):Point3=>[p[0],art.floor(...p)+.067,p[1]];
    const low=(p:MapPoint):Point3=>[p[0],art.floor(...p)-.274,p[1]];
    art.surface([top(a),top(b),low(c),low(d)],i%2?'#9b8064':'#b29676');
    art.beam(top(a),top(b),.024,'#bba183');
  }
}

function* shell(art:SiteArt,outline:Ring,levels:number,west=false){
  const axis=frame(outline),faces=walls(art,outline);
  const floor=art.floor(axis.x,axis.z)+.10;
  const pitch=.412,thick=.101;
  const tint=west?'#bdb4a5':'#b9b2a3';
  const grid=faces.flatMap(face=>{
    const count=Math.max(1,Math.ceil(face.length/1.05));
    return Array.from({length:count},(_,i)=>face.point((i+.14)/count,0,-.15));
  });
  for(const [x,,z] of grid){
    const base=art.floor(x,z);
    art.box(x,z,.164,.157,floor+levels*pitch-base,base-.045,'#b9ae9d',axis.angle);
  }
  for(let level=0;level<levels;level++){
    const y=floor+level*pitch;
    art.prism(outline,y,thick,tint,level===levels-1?'#c3b6a0':'#a9a497');
    for(const [i,face] of faces.entries()){
      if(face.length<.42)continue;
      face.ledge(.017,.983,y+.015,y+.092,.043,i%4?'#b39b87':'#b48773');
      if(level===levels-1&&Math.abs(face.nx)>.18&&i%5!==2){
        const top=y+.29;
        face.panel(.025,.975,y-.27,top,i%4===0?'#53776a':'#416c5f','solid',.103);
        for(const h of [y-.235,y+.055,top])face.ledge(.018,.982,h,h+.029,.112,'#6b8c78');
        const posts=Math.ceil(face.length/.48);
        for(let k=0;k<posts;k++){
          const t=(k+.5)/posts;
          art.beam(face.point(t,y-.28,.115),face.point(t,top+.012,.115),.018,'#34584f');
        }
      }else if(i%3!==1&&level>0){
        const color=i%3===0?'#785e4f':'#65695d';
        face.ledge(.02,.98,y-.15,y-.125,.057,color);
        for(let k=0;k<Math.ceil(face.length/.72);k++){
          const t=k/Math.max(1,Math.ceil(face.length/.72));
          art.beam(face.point(t,y-.265,.052),face.point(t,y-.095,.052),.025,color);
        }
      }
    }
    yield;
  }
  const y=floor+(levels-1)*pitch+thick;
  const random=seededRandom(west?37221:37222);
  for(let i=0;i<75;i++){
    const u=(random()-.5)*axis.w*.95,v=(random()-.5)*axis.d*.94;
    const [x,z]=axis.at(u,v);
    if(!pointInPolygon(x,z,outline))continue;
    const color=i%3===0?'#8e6252':'#a97960';
    if(i%4===0){
      art.box(x,z,.52,.57,.024,y+.004,color,axis.angle);
      for(let k=0;k<4;k++){
        const [a,b]=axis.at(u-.16+k*.11,v);
        art.box(a,b,.019,.54,.018,y+.04,'#755e53',axis.angle);
      }
    }else{
      const rise=.08+(i%4)*.043;
      art.box(x,z,.19,.21,.075,y,'#b0a290',axis.angle);
      for(const side of [-1,1]){
        const [a,b]=axis.at(u+side*.048,v);
        art.cylinder(a,b,.013,rise,y+.071,'#7d6153',5);
      }
    }
  }
  for(const [u,v] of [[-.06,.04],[.16,.13]]){
    const [x,z]=axis.at(u*axis.w,v*axis.d);
    if(!pointInPolygon(x,z,outline))continue;
    art.box(x,z,.86,1.06,.28,y,'#b7aea0',axis.angle);
    deckLight(art,x,z,y+.28,axis.angle);
    for(const side of [-1,1]){
      const [a,b]=axis.at(u*axis.w+side*.32,v*axis.d);
      art.box(a,b,.071,.84,.19,y+.28,'#a99b89',axis.angle);
    }
  }
  yield;
}

function* mall(art:SiteArt){
  art.grade(worksite,.067,'#bca486',[excavation]);
  benchCut(art,excavation);
  const access:Ring=[[-928.5,-349.3],[-929.13,-352.4],[-926.94,-355.39],[-924.92,-357.17]];
  art.path(access,.72,.089,'#a99377');
  art.path(access,.44,.094,'#baaa8f');
  const approach=walls(art,worksite)[7];
  for(const t of [.12,.88]){
    const [x,,z]=approach.point(t,0,-.11),y=art.floor(x,z);
    art.box(x,z,.29,.26,.455,y,'#919c96',.71,'metal');
    art.lamp(x,z,y+.45);
  }
  const gate=access[1],base=art.floor(...gate);
  art.box(gate[0]-.53,gate[1]-.20,.36,.51,.27,base,'#aeb6aa',.73,'metal');
  art.box(gate[0]-.53,gate[1]-.20,.42,.56,.055,base+.265,'#718983',.73,'metal');
  // Keep the temporary blocks behind the hoarding, clear of the junction and ramp shoulder.
  const [cx,cz]=middle(worksite);
  const hoarding:Ring=worksite.map(([x,z])=>[cx+(x-cx)*.973,cz+(z-cz)*.973]);
  for(let i=0;i<hoarding.length;i++){
    if(i===7)continue;
    fence(art,hoarding[i],hoarding[(i+1)%hoarding.length],.284,true);
    if(i%3===2)yield;
  }
  yield* shell(art,podiumNorth,5);
  yield* shell(art,podiumWest,5,true);
  yield* shell(art,foundation,2);
  towerCrane(art,-934.36,-374.4,5.27,-.22,'#d3aa57',5.45);
  towerCrane(art,-935.32,-355.27,5.83,.75,'#b77462',4.58,.39);
  const pad:MapPoint=[-927.04,-363.21];
  siteExcavator(art,...pad,.23,.08);
  for(const [x,z] of [[-927.91,-364.85],[-926.21,-359.95],[-922.43,-369.67]])
    workFloodlights(art,x,z,art.floor(x,z)+.07);
  const random=seededRandom(76574);
  for(let i=0;i<42;i++){
    const x=-929+random()*7,z=-367+random()*12;
    if([podiumNorth,podiumWest,foundation,excavation].some(poly=>pointInPolygon(x,z,poly)))continue;
    if(!pointInPolygon(x,z,worksite)||Math.hypot(x-pad[0],z-pad[1])<1.29)continue;
    const y=art.floor(x,z)+.08;
    const c=i%4===0?'#898278':'#9f7058';
    for(let j=0;j<4;j++)art.box(x+j*.047,z+i%3*.022,.035,.32,.046,y,c,.73);
  }
  for(const [x,z] of [[-928.65,-375.94],[-918.34,-365.12],[-937.1,-371.61],[-931.37,-352.98]]){
    const y=art.floor(x,z)+.07;
    art.cylinder(x,z,.025,.64,y,'#656c63',7);
    art.lamp(x,z,y+.63);
  }
  for(const [x,z] of [[-930.44,-376.01],[-929.88,-375.65],[-929.34,-375.29]]){
    const y=art.floor(x,z)+.071;
    art.cylinder(x,z,.111,.72,y,'#b16e53',10,.106);
    art.cylinder(x,z,.124,.055,y+.70,'#839288',10,.091);
  }
}

const aircraftLot:Ring=[[-915.72,-313.8],[-908.88,-307.89],[-910.0,-304.94],[-913.05,-304.5],[-914.96,-305.25]];
const cabins:Ring[]=[
  [[-913.80,-306.49],[-912.78,-306.43],[-912.78,-305.96],[-913.80,-306.02]],
  [[-914.10,-305.54],[-913.46,-305.64],[-913.36,-304.96],[-913.99,-304.86]],
  [[-913.36,-304.96],[-913.42,-305.4],[-911.86,-305.64],[-911.8,-305.20]],
];

function* kingfisher(art:SiteArt){
  art.grade(aircraftLot,.062,'#8e8c6e');
  const [cx,cz]=kingfisherCenter;
  const angle=kingfisherHeading,c=Math.cos(angle),s=Math.sin(angle);
  const ground=art.floor(cx,cz),y=ground+.292;
  const at=(u:number,v:number):MapPoint=>[cx+u*c+v*s,cz-u*s+v*c];
  const on=(u:number,h:number,v:number):Point3=>[cx+u*c+v*s,y+h,cz-u*s+v*c];
  const patches:Ring=[[-915.25,-309.38],[-914.79,-307.76],[-913.32,-306.36],[-911.56,-306.57],[-910.96,-307.49]];
  art.path(patches,.48,.074,'#a29177');
  fence(art,aircraftLot[0],aircraftLot[1],.235);
  fence(art,aircraftLot[4],aircraftLot[0],.235);
  for(const [u,v] of [[0,.83],[-.135,-.36],[.135,-.36]]){
    const [x,z]=at(u,v),base=art.floor(x,z);
    art.box(x,z,.23,.31,Math.max(.044,y-.103-base),base+.029,'#a9a08d',angle);
    art.box(x,z,.165,.245,.029,y-.08,'#776656',angle);
  }
  const plane=createStoredKingfisherGeometry().rotateY(angle).translate(cx,y,cz);
  art.coloredGeometry(plane);
  const liverySide:Ring=[at(-.147,.154),at(.147,.154),at(.147,.906),at(-.147,.906)];
  for(const side of walls(art,liverySide).filter(face=>face.length>.7)){
    word(side,'KINGFISHER',.50,y+.020,.018,'#ad6056',false,.004);
  }
  for(const side of [-1,1]){
    const insignia=Array.from({length:18},(_,i)=>{
      const theta=i*Math.PI/9;
      return on(side*.0158,.419+Math.sin(theta)*.067,-1.025+Math.cos(theta)*.051);
    });
    art.surface(insignia,'#ded7bc');
  }
  yield;
  for(const [i,outline] of cabins.entries()){
    const axis=frame(outline),base=Math.min(...outline.map(p=>art.floor(...p)))+.041;
    art.prism(outline,base,i===0?.27:.22,'#9a9f91',i===0?'#588b9c':'#b5baaf');
    if(i===0){
      for(let row=0;row<5;row++){
        const [x,z]=axis.at((row/5-.4)*axis.w,0);
        art.box(x,z,.018,axis.d,.028,base+.265,'#739ba1',axis.angle,'metal');
      }
    }
  }
  const random=seededRandom(72619);
  for(const [x,z,scrub] of [[-914.83,-310.38,1],[-914.13,-306.84,1],[-910.6,-307.92,1],[-911.43,-309.46,0],[-912.02,-306.91,0]]){
    art.grade(oval(x,z,.42,.31,11,angle),.078,scrub?'#78815c':'#a6987f');
    for(let i=0;i<9;i++){
      const a=x+(random()-.5)*.63,b=z+(random()-.5)*.48;
      const shade=scrub?(i%2?'#5e7653':'#73845e'):(i%2?'#b9b09a':'#928a79');
      art.rock(a,b,.04+random()*.077,.043+random()*.082,art.floor(a,b)+.085,shade,i);
    }
  }
  for(let n=0;n<96;n++){
    const x=cx+(random()-.5)*6.0,z=cz+(random()-.5)*7.6,p=[x,z] as MapPoint;
    if(!pointInPolygon(x,z,aircraftLot)||cabins.some(poly=>pointInPolygon(x,z,poly)))continue;
    const distance=Math.hypot(x-cx,z-cz);
    if(distance<1.36)continue;
    const base=art.floor(...p)+.069;
    const color=n%3===0?'#a8a28f':n%3===1?'#697c59':'#536b4c';
    art.rock(x,z,.088+random()*.107,.07+random()*.104,base,color,random()*6);
  }
  for(const [x,z] of [[-914.79,-308.74],[-911.11,-306.56],[-915.31,-309.89],[-910.63,-308.63],[-914.43,-306.5]]){
    art.rock(x,z,.22,.19,art.floor(x,z)+.075,'#657954',x*.4);
  }
}

export const raidurgDevelopmentBuilders:Record<RaidurgDevelopmentKey,(art:SiteArt)=>Generator<void>>={
  'raidurg-development:mall':mall,
  'raidurg-development:kingfisher':kingfisher,
};
