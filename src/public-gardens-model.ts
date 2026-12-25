import { clearsAdditionalCivicWalks,gardenWalks } from './additional-civic-layout';
import { addDistrictTree } from './district-tree-art';
import { flutedColumn, wideSteps, yard } from './heritage-district-kit';
import { poleLight } from './hitec-facade';
import { publicGardensGate, sideGardenGate } from './nampally-garden-gate';
import { buildFrontage } from './landmark-boundaries';
import { corridorBoundary } from './nampally-layout';
import { publicGardenVenues } from './nampally-garden-venues';
import { createPedestrians } from './site-pedestrians';
import type { SiteCoverage } from './site-detail-fade';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { CitySite } from './city-site-places';

const lawn:Ring=[[36.05,74.58],[46.53,74.20],[46.99,65.01],[36.62,64.69]];
const lakeside:Ring=[[50.62,79.05],[49.75,81.72],[49.05,84.56],[48.33,86.85],
  [47.64,89.55],[46.26,92.06],[47.11,95.68],[48.79,97.2],[51.77,97.07]];
const beds:Ring=[[37.15,67.46],[37.09,70.22],[37.16,73.0],[38.31,73.98],[41.32,73.98],
  [44.34,74.10],[46.25,72.86],[46.68,69.75],[46.92,66.59],[44.70,65.0],[41.76,65.04],
  [38.58,65.01],[47.15,52.77],[49.28,55.46],[51.42,58.19],[47.77,79.21]];

function flowerbed(art:SiteArt,x:number,z:number,i:number){
  const y=art.floor(x,z),angle=i*Math.PI*.38;
  art.grade(oval(x,z,.46,.255,14,angle),.058,'#b0aa87');
  art.grade(oval(x,z,.408,.211,14,angle),.066,'#796d51');
  for(let k=0;k<9;k++){
    const r=.058+((k+i)%3)*.012,a=k*2.40+i;
    const px=x+.33*Math.cos(a),pz=z+.137*Math.sin(a);
    art.rock(px,pz,r,.098,y+.071,k%2===0?'#67804e':'#758958',a);
    if(k%4!==2)art.rock(px,pz,r*.63,.046,y+.135,['#ae716e','#d5b578','#b38b96'][(i+k)%3],a);
  }
}

function bench(art:SiteArt,x:number,z:number,turn:number){
  const q=yard(art,x,z,turn),y=q.grade(0,0)+.021;
  for(const u of [-.175,.175]){
    q.box(u,0,.048,.133,.104,y,'#aeaa98');
    q.box(u,-.061,.033,.033,.124,y+.092,'#727064');
  }
  for(let n=0;n<4;n++){
    q.box(0,(n-1.5)*.027,.458,.023,.020,y+.103,'#99785d');
    q.box(0,-.071,.456,.020,.016,y+.149+n*.021,'#937256');
  }
}

function gazebo(art:SiteArt){
  const [x,z]=[46.03,85.73],y=art.floor(x,z),posts=oval(x,z,.423,.423,8,Math.PI/8);
  const eave=oval(x,z,.61,.61,8,Math.PI/8);
  const gold='#b69957',lace='#dadac2',white='#d5dad0',copper='#8a7761';
  art.cylinder(x,z,.54,.042,y-.012,'#a49a86',24);
  art.cylinder(x,z,.494,.023,y+.028,'#b2a38d',24);
  for(let i=0;i<8;i++){
    const [a,b]=posts[i],[c,d]=posts[(i+1)%8];
    flutedColumn(art,a,b,y+.045,.602,.025,white,gold);
    art.cylinder(a,b,.036,.018,y+.258,gold,8);
    const arch=(t:number):Point3=>[a+(c-a)*t,y+.509+Math.sin(Math.PI*t)*.126,b+(d-b)*t];
    const [left,right]=[eave[i],eave[(i+1)%8]];
    art.surface([[left[0],y+.681,left[1]],[right[0],y+.681,right[1]],[x,y+.710,z]],copper);
    art.surface([[left[0],y+.712,left[1]],[x,y+.737,z],[right[0],y+.712,right[1]]],'#a7ada1','metal');
    art.beam([left[0],y+.692,left[1]],[right[0],y+.692,right[1]],.031,lace);
    for(let n=0;n<7;n++){
      const t=n/7,pt=arch(t),next=arch((n+1)/7);
      art.beam(pt,next,.013,lace);
      art.beam(pt,[next[0],y+.674,next[2]],.010,i%2===0?gold:lace);
      const u=left[0]+(right[0]-left[0])*(n+.5)/7;
      const v=left[1]+(right[1]-left[1])*(n+.5)/7;
      art.profile(u,v,y+.714,[[.013,0],[.018,.015],[.011,.034],[.001,.044]],lace,6);
    }
  }
  art.cylinder(x,z,.013,.628,y+.046,'#a6a491',7);
  art.profile(x,z,y+.737,[[.062,0],[.066,.023],[.039,.044],[.023,.064],[.045,.098],
    [.030,.143],[.015,.160],[.002,.195]],white,10);
  art.glow(x,z,y+.45,2.4,5.4);
}

function mandapam(art:SiteArt){
  const q=yard(art,58.62,75.13,-1.5),y=q.grade(0,0)+.027;
  q.box(0,0,.82,.76,.085,y,'#8d826e');
  q.box(0,0,.756,.70,.051,y+.08,'#b6a98d');
  wideSteps(art,q,0,.487,.49,.126,.30,y,'#a29985',4);
  for(const u of [-.301,.301])for(const v of [-.279,.279]){
    const [x,z]=q.at(u,v);
    q.box(u,v,.125,.129,.133,y+.13,'#595951');
    art.profile(x,z,y+.262,[[.054,0],[.068,.028],[.061,.041],[.042,.055],[.055,.083],
      [.050,.104],[.039,.127],[.059,.151],[.065,.177],[.052,.188]],'#686457',8);
    q.box(u,v,.126,.131,.041,y+.438,'#5f5f55');
  }
  q.box(0,0,.83,.77,.115,y+.461,'#b5ae9c');
  q.box(0,0,.77,.70,.051,y+.560,'#c7bfb0');
  q.box(0,-.12,.60,.372,.054,y+.598,'#b7b1a1');
  q.box(0,-.055,.132,.149,.10,y+.131,'#c2b6a0');
  q.box(0,-.055,.10,.108,.09,y+.231,'#665d4e');
  art.uplight(...q.at(-.42,.51),1.5,3.4);
  art.uplight(...q.at(.42,.50),1.5,3.4);
}

function sculptureGarden(art:SiteArt){
  const court=yard(art,52.66,68.89,-.39);
  art.grade(court.rectangle(0,0,2.15,.74),.047,'#b8ad98');
  for(let i=0;i<6;i++){
    const u=(i-2.5)*.341,v=-.12,y=court.grade(u,v);
    const stone=i%3===0?'#918370':'#7d776c';
    court.box(u,v,.243,.219,.052,y+.050,'#bcb19c');
    court.box(u,v-.027,.115,.046,.18+i%3*.037,y+.101,stone);
    art.ellipsoid(...court.at(u,v+.006),y+.202,.033,.055,.024,'#9d8c75');
    court.box(u,v+.064,.084,.048,.022,y+.102,'#aca490');
  }
  for(const u of [-.66,.67]){
    const q=yard(art,...court.at(u,.63),court.turn+.29),y=q.grade(0,0)+.048;
    q.box(0,0,.29,.52,.075,y,'#9a8d77');
    q.box(0,-.05,.20,.28,.105,y+.075,'#7d7264');
    art.taperedRod(q.point(0,-.19,y+.213),q.point(0,.31,y+.273),.054,.038,'#565951',9);
    for(const v of [-.09,.257])q.box(0,v,.113,.046,.022,y+.216,'#77746a');
    art.uplight(...q.at(.22,.29),1.22,2.65);
  }
}

function fountainBasin(art:SiteArt){
  const x=46.31,z=102.21,y=art.floor(x,z),rim='#b9b19b';
  art.grade(oval(x,z,1.31,1.26,28),.053,'#b7ac95');
  art.profile(x,z,y+.054,[[.84,0],[.86,.036],[.85,.081],[.81,.100],[.75,.100],[.72,.076],[.72,.008]],rim,28);
  art.cylinder(x,z,.727,.012,y+.062,'#a39f86',28);
  art.profile(x,z,y+.063,[[.17,0],[.15,.057],[.11,.111],[.12,.171],[.22,.195],
    [.24,.216],[.20,.231],[.07,.224],[.044,.259],[.013,.284]],'#a9a492',22);
  for(let i=0;i<6;i++){
    const h=2*Math.PI*i/6;
    const a=x+1.13*Math.cos(h),b=z+1.13*Math.sin(h);
    art.box(a,b,.131,.108,.039,art.floor(a,b)+.051,'#828573',-h);
    if(i%2===1)art.uplight(a,b,1.3,3.0);
  }
}

function lakeEdge(art:SiteArt){
  art.path(lakeside,.414,.066,'#a6a394');
  for(let i=0;i<lakeside.length;i++){
    const [x,z]=lakeside[i],y=art.floor(x,z);
    const a=lakeside[Math.max(0,i-1)],b=lakeside[Math.min(lakeside.length-1,i+1)];
    const turn=Math.atan2(b[0]-a[0],b[1]-a[1]);
    if(i%2===0)bench(art,x-.42,z,turn);
    if(i%3===0)poleLight(art,x-.39,z,.58);
    art.rock(x+.42,z,.09,.07,y+.055,'#9a9a82',i);
  }
  for(const [x,z] of [[50.20,82.90],[49.07,87.74],[46.91,91.75],[47.84,95.90],[52.08,95.92],[54.80,91.04],[55.63,86.59]]){
    for(let i=0;i<5;i++){
      const a=x+.13*Math.sin(i*2.4),b=z+.13*Math.cos(i*2.4);
      const y=art.floor(a,b);
      art.beam([a,y+.021,b],[a+Math.sin(i)*.052,y+.16+i*.022,b-.045],.011,i%2?'#8a9663':'#688451');
    }
  }
  const x=54.24,z=83.60,y=art.floor(x,z);
  art.grade(oval(x,z,.82,.66,24),.061,'#969779');
  art.cylinder(x,z,.321,.085,y+.060,'#ada88f',12);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,dx=x+.269*Math.cos(a),dz=z+.269*Math.sin(a);
    art.cylinder(dx,dz,.022,.328,y+.139,'#9c9e86',7);
  }
  art.profile(x,z,y+.45,[[.365,0],[.34,.030],[.23,.075],[.04,.12],[0,.145]],'#899784',12);
}

export function* publicGardens(art:SiteArt){
  publicGardensGate(art);
  sideGardenGate(art);
  // The roadside survey meets the mapped park edge at the two gate openings.
  const [north,front,...roadside]=corridorBoundary;
  const west:Ring=[[33.62,95.94],[31.15,88.85],[34.26,74.44],[34.264,73.84]],
    westNorth:Ring=[[34.331,62.64],[34.36,58.15],[44.20,52.03],
    north.at(-1)!];
  const [museumNorth,museumSouth,...lakesideRuns]=roadside;
  // Leave openings where the auditorium approaches cross the southern fence.
  const south: Ring[] = [
    [...roadside.at(-1)!, [55.15,100.26]],
    [[54.15,100.06],[46.55,98.53]],
    [[45.55,98.33],...west],
    // Jubilee Hall's rear walk, both service drive crossings and main entry.
    [[34.268,73.15],[34.273,72.34]],
    [[34.278,71.45],[34.296,68.59]],
    [[34.305,67.65],[34.324,63.88]],
    westNorth,
  ];
  yield* buildFrontage(art,[[...front,museumNorth[0]],[museumSouth.at(-1)!,[59.99,84.25]],[[60.12,85.17],...lakesideRuns[0]],...south],
    {masonry:'#b7af9a',cap:'#d2c9b1',iron:'#4c5d50',base:.153,rail:.193,pitch:.76});
  // The museum uses the existing Public Gardens wall on Public Garden Road.
  // Street View shows a pale plinth, spaced masonry piers and dark vertical iron here.
  yield* buildFrontage(art,[museumNorth.concat(museumSouth)],
    {masonry:'#afb0a5',cap:'#cdcec3',iron:'#4c5350',base:.101,rail:.246,pitch:.69,picketSpacing:.038});
  yield;
  art.grade(lawn,.032,'#89975f');
  art.grade([[36.52,66.01],[46.53,66.41],[46.36,73.45],[36.56,73.72]],.039,'#939f62');
  for(const [path,width] of gardenWalks){
    art.path(path,width+.087,.052,'#a4a08f');
    art.path(path,width,.066,'#b8ad95');
    yield;
  }

  gazebo(art);
  mandapam(art);
  sculptureGarden(art);
  fountainBasin(art);
  lakeEdge(art);
  yield* publicGardenVenues(art);
  yield;

  for(const [i,[x,z]] of beds.entries())flowerbed(art,x,z,i);
  for(const [i,[x,z]] of ([
    [36.2,65.1],[39.3,64.48],[42.65,64.42],[45.91,64.42],[47.65,66.69],[48.43,71.24],
    [47.51,75.31],[43.82,74.56],[40.91,74.62],[37.2,74.73],[35.98,71.58],
    [45.0,48.95],[48.15,51.2],[47.3,55.63],[52.41,56.65],[50.4,61.06],
    [47.2,83.51],[45.02,84.99],[43.75,88.46],[43.33,92.0],[51.89,98.56],
    [56.83,96.03],[59.47,91.29],[56.09,81.13],[52.46,79.21],[56.25,72.97],
    [35.03,83.20],[37.23,84.54],[39.35,82.35],[39.37,88.88],[36.98,90.42],[41.14,90.91],
    [40.19,94.40],[43.78,95.98],[44.24,98.01],[46.32,95.52],[56.42,89.76],[56.5,93.67],
    [55.04,96.98],[52.88,98.32],[58.86,94.46],[58.49,87.52],[57.24,80.11],[56.25,77.30],
    [51.02,59.44],[47.99,58.3],[48.67,61.82],[51.35,62.11],[36.43,62.04],
  ] as Ring).entries()){
    if(!clearsAdditionalCivicWalks(x,z,.31))continue;
    const palm=i<16&&i%3===0;
    addDistrictTree(art,x,z,palm?1.35+(i%4)*.126:1.11+(i%5)*.127,palm?2:i%3===0?1:0,i+26,'oldCity');
    if(i%5===4)yield;
  }
  for(const [x,z,turn] of [[35.77,68.28,-1.54],[35.74,70.37,-1.54],[39.63,75.19,.06],[43.39,75.17,.03],
    [48.29,67.43,1.54],[47.82,72.21,1.54],[46.21,87.33,-.21],[56.11,92.11,.69],[55.68,99.26,-.20]]){
    bench(art,x,z,turn);
  }
  for(const [x,z] of [[46.53,51.76],[49.37,55.55],[53.72,58.54],[35.38,62.57],[46.10,63.86],
    [35.62,71.23],[39.23,75.23],[48.29,74.07],[43.99,84.43],[47.06,87.28],[56.91,85.2],
    [54.97,94.68],[50.2,97.98],[58.57,99.1]]){
    poleLight(art,x,z,.56);
  }
}

export function createGardenActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  if(site.id!=='public-gardens')return undefined;
  const walk=([0,2,5] as const).map(i=>({path:gardenWalks[i][0],count:i===2?5:3,speed:.126,offset:.069}));
  return {...createPedestrians(art,site.center,coverage,walk),maxSpan:81};
}
