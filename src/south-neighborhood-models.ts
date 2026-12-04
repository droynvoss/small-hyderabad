import type { CitySite } from './city-site-places';
import { createPedestrians, type PedestrianRoute } from './site-pedestrians';
import type { SiteCoverage } from './site-detail-fade';
import { yard } from './heritage-district-kit';
import { poleLight } from './hitec-facade';
import { type Ring, type SiteArt } from './site-model-kit';
import { along, bench, greens, litWalk, railings, signAt, visitors, walk } from './southeast-art';
import { barkasMaidan, barkasSchool, chandrayanguttaJunction } from './south-neighborhood-streets';
import { jillelaguda, keshavagiri, peeliDargah } from './south-neighborhood-temples';

const riprap=['#928c79','#9e9881','#a9a087','#827f6f'];

function bank(art:SiteArt,trail:Ring,waterSide:number,width:number,lit=true){
  walk(art,trail,width,'#b4a68c',.128);
  along(trail,.69,([x,z],heading,i)=>{
    const a=x-Math.sin(heading)*waterSide*(width*.52+.18);
    const b=z+Math.cos(heading)*waterSide*(width*.52+.18);
    art.rock(a,b,.11+(i%4)*.025,.083+(i%3)*.016,art.floor(a,b)+.052,riprap[i%4],i*2.40);
  });
  if(!lit)return;
  litWalk(art,trail,3.7,-waterSide*(width*.54+.055));
  along(trail,6.25,([x,z],heading,i)=>{
    if(i%2===0)bench(art,x+Math.sin(heading)*waterSide*width*.4,z-Math.cos(heading)*waterSide*width*.4,heading);
  });
}

function plantedEdge(art:SiteArt,edge:Ring) {
  along(edge,1.11,([x,z],angle,i)=>{
    if(i%3===0)art.tree(x,z,.50+(i%4)*.08,greens[i%5],i%7===0);
    else art.rock(x,z,.14+(i%3)*.07,.12+(i%4)*.033,art.floor(x,z)+.06,greens[i%5],angle+i);
  });
}

function spillway(art:SiteArt,x:number,z:number,angle:number,width:number){
  const q=yard(art,x,z,angle),y=q.grade(0,0)+.067;
  for(const side of [-1,1]){
    q.box(side*width*.45,0,.106,.63,.227,y,'#9d9682');
    q.box(side*width*.45,0,.133,.65,.034,y+.224,'#bbb29b');
  }
  q.box(0,-.19,width,.124,.095,y+.083,'#a79f8d');
  for(let i=1;i<8;i++)q.box((i/8-.5)*width,-.13,.018,.026,.095,y+.013,'#767a69','metal');
  for(const v of [-.066,.026])q.box(0,v,width*.80,.024,.024,y+.073,'#777567','metal');
}

function* pedda(art:SiteArt){
  const west:Ring=[[651.14,995.45],[656.02,994.08],[664.75,989.65],[672.42,985.76],
    [677.20,982.70],[681.98,979.59],[686.26,975.23],[690.01,971.45],[694.14,968.86]];
  const eastern:Ring=[[698.44,974.59],[701.55,976.81],[702.83,978.63],[703.49,983.07],
    [704.68,990.43],[705.49,996.57],[706.75,1003.39]];
  bank(art,west,1,.44);
  yield;
  bank(art,eastern,1,.43);
  const ghat:Ring=[[698.04,970.52],[701.15,970.08],[704.12,971.08],[704.46,974.24],[702.64,975.46],[700.27,973.99]];
  art.grade(ghat,.091,'#b1a38a');
  walk(art,[[699.70,971.37],[702.43,971.42],[703.07,973.20],[702.25,974.54]],.40,'#c0ad93');
  for(let row=0;row<5;row++){
    const a:Ring=[[699.68+row*.25,973.84+row*.15],[700.75+row*.25,974.63+row*.15]];
    art.path(a,.122,.147-row*.013,row%2===1?'#a59984':'#b4a78f');
  }
  poleLight(art,702.57,972.11,.52);
  poleLight(art,700.26,971.36,.50);
  signAt(art,701.05,971.30,-.33,.86,'BALARAM GHAT');
  plantedEdge(art,[[700.44,970.57],[702.58,970.41],[704.03,971.48]]);
  visitors(art,[[699.72,972.16],[702.16,973.29],[703.55,977.94]]);
}

function* mantrala(art:SiteArt){
  const shivaji:Ring=[[629.63,903.07],[627.85,903.89],[623.78,903.66],[620.29,904.29],
    [617.56,906.24],[615.26,910.51],[613.87,911.75],[613.59,916.28],[613.86,918.89],[616.42,921.03],[616.97,923.04]];
  const north:Ring=[[610.27,882.83],[613.44,883.30],[616.19,886.11],[616.61,888.10],
    [619.39,889.20],[623.47,891.81],[627.79,894.95],[629.56,896.14]];
  bank(art,shivaji,1,.39);
  bank(art,north,1,.32,false);
  yield;
  plantedEdge(art,[[618.83,906.15],[618.14,908.13],[615.95,911.22],[614.86,913.14],[614.69,916.1]]);
  railings(art,[[627.80,903.38],[623.78,903.24],[620.08,903.98],[617.32,906.17]],.18,'#828478');
  spillway(art,616.37,927.74,.49,.66);
  spillway(art,608.12,881.14,-.31,.57);
  poleLight(art,616.78,926.47,.51);
  visitors(art,[[625.08,903.72],[618.15,905.89],[614.36,911.05],[614.12,918.92]]);
}

function* chandana(art:SiteArt){
  const bund:Ring=[[639.88,763.70],[639.15,765.33],[638.72,767.51],[637.18,769.73],
    [635.38,773.15],[633.35,776.21],[626.03,783.82],[621.15,789.36],[617.46,792.75],[614.39,795.32]];
  bank(art,bund,1,.44);
  railings(art,[[639.50,764.22],[638.58,767.13],[637.15,769.22],[636.11,771.50]],.18,'#777f6c');
  yield;
  const access:Ring=[[638.72,767.51],[639.72,767.72],[641.18,767.18],[643.62,767.01]];
  walk(art,access,.39,'#b6a58b');
  litWalk(art,access,2.25,.25);
  plantedEdge(art,[[639.96,769.23],[638.30,771.35],[636.32,774.15],[634.09,777.36],[629.77,782.63]]);
  const pullout:Ring=[[638.58,767.86],[639.66,767.63],[640.76,768.09],[639.56,769.42],[637.97,769.15]];
  art.grade(pullout,.091,'#aa9c83');
  bench(art,640.03,768.35,.65);
  signAt(art,640.38,767.86,.67,1.03,'CHANDANA CHERUVU');
  spillway(art,614.98,794.96,.78,.63);
  visitors(art,[[639.73,767.32],[637.60,769.03],[635.83,772.75],[626.31,783.61]]);
}

const promenadeWalks:Partial<Record<CitySite['key'],PedestrianRoute[]>>={
  'south-neighborhood:maidan':[
    {path:[[175.15,977.54],[176.28,977.42],[177.38,977.40]],count:3,speed:.127,offset:.124},
    {path:[[175.90,969.98],[176.55,969.56],[177.15,969.84],[176.83,970.33]],count:3,speed:.18,offset:.071,closed:true},
  ],
  'south-neighborhood:pedda':[
    {path:[[702.85,978.77],[703.42,982.90],[704.05,986.60],[704.59,989.96]],count:2,speed:.129,offset:.129},
  ],
  'south-neighborhood:chandana':[
    {path:[[635.56,772.82],[633.56,776.06],[630.81,778.86],[627.21,782.58]],count:2,speed:.133,offset:.129},
  ],
};

export function southNeighborhoodActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage) {
  const routes=promenadeWalks[site.key];
  if(routes)return createPedestrians(art,site.center,coverage,routes);
}

export const southNeighborhoodBuilders={
  'south-neighborhood:keshavagiri':keshavagiri,
  'south-neighborhood:maidan':barkasMaidan,
  'south-neighborhood:dargah':peeliDargah,
  'south-neighborhood:school':barkasSchool,
  'south-neighborhood:junction':chandrayanguttaJunction,
  'south-neighborhood:pedda':pedda,
  'south-neighborhood:mantrala':mantrala,
  'south-neighborhood:chandana':chandana,
  'south-neighborhood:jillelaguda':jillelaguda,
};
