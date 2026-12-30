import { basketball, football, volleyball } from './college-courts';
import { facadeMark, poleLight, walls } from './hitec-facade';
import { yard, type Yard } from './heritage-district-kit';
import { keshavBuildings } from './keshav-buildings';
import { oval, type Ring, type SiteArt } from './site-model-kit';

const stone='#e3cba4',iron='#375458',brick='#aa5a3b',paint='#fcf0cc',path='#ebd5b0';

// One perimeter for the educational society. The two corner gates interrupt
// both wall segments at the corner. The eastern driveway stays on the road mesh.
function perimeter(art:SiteArt,ring:Ring){
  const gate=(q:Yard,t:number,w:number,name:string)=>{
    const base=q.grade(t,0)+.042;
    for(const side of [-1,1]){
      const x=t+side*w*.5;
      q.box(x,0,.118,.157,.555,base,brick);
      q.box(x,0,.14,.18,.044,base+.52,stone);
      q.box(x,0,.092,.108,.026,base+.566,'#ffdf96','lamp');
    }
    if(!name)return;
    q.box(t,0,w+.18,.165,.133,base+.437,stone);
    q.box(t,0,w+.21,.178,.029,base+.572,brick);
    const panel=walls(art,q.rectangle(t,0,w+.19,.17))[0];
    facadeMark(panel,name,.5,base+.506,w-.048,.081,.009,'#652b27',false);
  };
  for(const [i,[x,z]] of ring.entries()){
    const [a,b]=ring[(i+1)%ring.length],dx=a-x,dz=b-z,d=Math.hypot(dx,dz);
    const q=yard(art,x,z,Math.atan2(dz,dx));
    const start=i===0||i===14?.419:0,end=i===13||i===ring.length-1?d-.419:d;
    const run=(s:number,e:number)=>{
      const count=Math.ceil((e-s)/.878),w=(e-s)/count;
      for(let j=0;j<count;j++){
        const u=s+(j+.5)*w,y=q.grade(u,0);
        q.box(u,0,w,.052,.142,y,stone);
        q.box(u,0,w,.063,.022,y+.134,brick);
        q.box(u-w/2,0,.07,.077,.217,y,brick);
        if(i>=24||i===10||i===14||i===15){
          q.box(u,0,w,.016,.015,y+.211,iron);
          for(let r=1;r<=6;r++)q.box(u-w*.5+r*w/7,0,.011,.016,.062,y+.154,iron);
        }
      }
    };
    if(i===18){gate(q,d/2,d,'KMIT');continue;}
    if(i===10){
      run(0,.725);run(1.96,d);
      gate(q,1.342,1.235,'KESHAV MEMORIAL');
    }else run(start,end);
  }
  gate(yard(art,...ring[0],-1.33),0,.836,'');
  gate(yard(art,...ring[14],.231),0,.84,'');
}

function sharedCourt(art:SiteArt){
  // KMICS green campus survey, plate 7. The law wing and the PG block
  // enclose a court with a specimen tree and separate planted beds.
  // https://www.kmics.ac.in/i/2024/ssr/c7/7.1.2-%287%29%20Green%20campus%20initiatives.pdf#page=7
  const garden=yard(art,274.038,74.476,.278);
  const planter=(u:number,v:number,w:number,d:number)=>{
    art.grade(garden.rectangle(u,v,w,d),.063,'#f1e2be');
    art.grade(garden.rectangle(u,v,w-.063,d-.063),.072,'#79a450');
    const n=Math.max(1,Math.floor(w/.269));
    for(let i=0;i<n;i++){
      const [x,z]=garden.at(u+w*((i+.5)/n-.5),v);
      art.ellipsoid(x,z,art.floor(x,z)+.145,.102,.083,.099,i%2?'#548745':'#7d9943');
    }
  };
  for(const u of [-1.187,.974])for(const v of [1.532,2.199])planter(u,v,1.14,.365);
  planter(.366,-1.335,1.988,.195);
  planter(-1.805,-.036,.269,1.733);
  planter(1.961,-.215,.257,1.896);
  art.grade(oval(...garden.at(0,0),.552,.552,12),.055,'#a87d5b');
  art.grade(oval(...garden.at(0,0),.46,.46,12),.062,'#84a657');
  art.tree(...garden.at(0,0),1.52,'#397749',false,'canopy',.042);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    const [x,z]=garden.at(.495*Math.cos(a),.495*Math.sin(a));
    art.box(x,z,.361,.075,.092,art.floor(x,z)+.057,stone,Math.PI/2-a-garden.turn);
  }
  const canteen=yard(art,272.382,71.249,.253);
  const base=canteen.grade(0,0);
  canteen.box(0,0,.924,.725,.352,base,stone);
  canteen.box(0,0,.988,.809,.052,base+.343,brick);
  for(let i=-1;i<=1;i++){
    canteen.box(i*.263,.366,.224,.025,.177,base+.129,iron,'glass');
    canteen.box(i*.263,.421,.24,.128,.024,base+.116,'#ecd6af');
  }
  canteen.box(0,.47,.932,.238,.026,base+.309,'#396c60');
  const stand=yard(art,264.807,82.628,.139);
  const ground=stand.grade(0,0);
  stand.box(0,0,3.391,.825,.052,ground+.048,stone);
  for(let j=-3;j<=3;j++)for(const dir of [-1,1])
    stand.box(j*.534,dir*.364,.045,.044,.383,ground+.094,iron);
  stand.box(0,0,3.473,.89,.053,ground+.47,'#a0adaa');
  for(let i=-9;i<=9;i++)stand.box(i*.18,0,.015,.89,.012,ground+.522,'#d7dcd1');
  for(let j=-5;j<=5;j++)art.parkVehicle('scooter',...stand.at(j*.25,0),stand.angle,.19,.103);
}

const walks:[number,Ring][]=[
  [0.478,[[262.2,83.27],[262.65,83.37],[266.89,84.498],[269.03,84.851],[270.89,85.196],[271.132,85.498],[271.29,85.87],[271.53,86.081],[273.54,86.28],[274.318,86.162],[274.925,85.543],[275.536,83.87],[276.743,81.443],[277.427,80.19],[277.843,78.72],[277.617,77.332],[277.763,77.02]]],
  [0.264,[[262.744,83.404],[261.265,91.696],[269.738,93.63],[271.609,86.09]]],
  [0.237,[[266.85,84.48],[265.053,92.609]]],
  [0.254,[[263.69,83.632],[263.82,83.043]]],
  [0.223,[[269.048,84.85],[269.069,83.998]]],
  [0.173,[[269.32,81.24],[269.29,82.102],[269.066,82.609],[267.011,82.365],[266.713,83.606],[266.703,84.446]]],
  [0.332,[[273.538,86.243],[273.43,87.38]]],
  [0.284,[[275.555,83.824],[277.238,83.625],[279.844,84.175],[280.2,84.32]]],
  [0.283,[[274.731,85.747],[275.953,85.593],[277.189,85.986]]],
  [0.205,[[282.796,86.442],[283.021,85.442],[283.797,82.049],[283.511,81.988]]],
  [0.31,[[274.794,69.49],[274.473,70.482],[273.794,72.74],[272.92,75.978],[275.886,76.851],[276.459,77.215],[277.559,77.745]]],
  [0.163,[[272.34,71.69],[272.913,71.9],[273.987,72.103]]],
  [0.22,[[273.76,72.88],[275.368,73.337],[275.476,72.921]]],
  [0.217,[[272.167,74.467],[273.27,74.75]]],
  [0.287,[[274.049,76.841],[274.193,76.351]]],
  [0.226,[[275.401,73.179],[275.861,73.439],[275.28,75.42],[275.02,76.614]]],
];

const trees:Ring=[
  [274.515,85.23],[275.11,83.825],[275.396,82.774],[275.742,81.636],[276.341,80.61],
  [276.88,81.985],[276.77,82.92],[276.99,84.08],[277.675,84.09],[278.71,84.21],
  [280.75,84.91],[282.31,85.96],[282.36,86.703],[282.22,87.608],[281.758,88.122],
  [275.462,86.568],[276.42,86.329],[276.767,87.623],[275.782,87.449],[274.82,86.774],
  [274.267,87.436],[272.6,86.896],[271.773,86.821],[266.745,92.601],[265.729,92.368],
  [261.998,90.337],[262.399,88.772],[262.692,87.663],[262.906,86.16],[263.155,84.876],
  [264.581,84.57],[265.532,84.9],[266.471,85.197],[267.746,85.124],[268.42,85.342],
  [269.947,85.465],[270.776,85.894],[270.015,81.99],[270.527,80.215],[270.015,80.533],
  [272.235,75.769],[272.982,76.423],[273.312,76.645],[274.817,76.051],[276.406,77.572],
  [275.941,74.668],[276.456,73.539],[274.09,70.047],[276.46,70.864],[283.82,83.11],

];

export function* keshavCampus(art:SiteArt,boundary:Ring,parts:{p:Ring;holes?:Ring[];h:number}[]){
  art.grade(boundary,.044,'#d4c6aa',parts.map(p=>p.p));
  for(const part of parts)for(const hole of part.holes??[])art.grade(hole,.044,'#9ca775');
  perimeter(art,boundary);
  yield;
  for(const [i,[width,route]] of walks.entries()){
    art.path(route,width,i===0?.052:.055,i===0?'#b69378':path);
    if(i===0||i===1||i===10||i===7){
      const traffic=art.pedestrianRoutes??=[];
      traffic.push({path:route,offset:.058,count:i===0?8:i===7?2:4,closed:false,
        speed:.121,passing:.038,fixedPace:true});
    }
  }
  // A paved apron joins the two walks around the Patel plinth.
  const plaza=yard(art,271.85,85.311,.274);
  art.grade(plaza.rectangle(0,0,1.74,.855),.057,'#e6ceae');
  for(const side of [-1,1]){
    const x=side*.741;
    plaza.box(x,0,.142,.419,.099,plaza.grade(x,0)+.042,brick);
    for(let j=-1;j<=1;j++){
      const [u,v]=plaza.at(x,j*.134);
      art.ellipsoid(u,v,art.floor(u,v)+.155,.091,.079,.083,'#5b813b');
    }
  }
  basketball(art,yard(art,264.968,86.882,.21));
  volleyball(art,yard(art,264.181,90.364,.21));
  football(art,yard(art,268.286,89.233,.235));
  yield;
  sharedCourt(art);
  yield* keshavBuildings(art,parts);
  for(const [i,[x,z]] of trees.entries()){
    const tall=i<23||i>=40;
    art.grade(oval(x,z,.137,.137,8),.054,i%2?'#888956':'#729545');
    art.tree(x,z,(tall?.944:.685)+.088*(i*3%5),['#488348','#397356','#759440','#599157'][i%4],false,'canopy',.045);
    if(i%14===13)yield;
  }
  for(const [x,z] of [[263.37,84.013],[266.365,84.802],[270.04,84.713],[273.949,85.876],[275.024,84.399],
    [277.247,81.272],[276.314,76.891],[274.599,77.084],[273.392,73.168],[278.166,83.539],[283.395,84.838]])
    poleLight(art,x,z,.465);
}
