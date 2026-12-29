import { facadeMark, namedMark, type Wall } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import type { NeighbourKey } from './churrolto-neighbours-places';
import type { Ring, SiteArt } from './site-model-kit';
import { block, glazedLevel, nightEntry, roof } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';

const ivory='#f4e9d4',iron='#433f3f',brick='#a6563f',gold='#ffbc62',postRed='#bf2d30';
function at(w:Wall,t:number,d:number):MapPoint{
  const [x,,z]=w.point(t,0,d);
  return [x,z];
}

// Retain the street-facing edge of each tile, including the narrow lift
// block in front of Jyothi Prime. The finishes are illustrative.
function shell(art:SiteArt,p:Ring,h:number,levels:number,edge:number,wall:string,trim:string){
  const house=block(art,{p,h},wall,'#a39788',[0,1]);
  const {grade,top,faces}=house;
  const street=faces[edge];
  const dy=(h-.55)/(levels-1);
  for(const w of faces){
    glazedLevel(w,0,grade+.036,grade+.371,{pitch:.29,band:'curtain',frame:trim,colors:['#67787a','#506264']});
    for(let i=0;i<levels-1;i++){
      const low=grade+.514+dy*i;
      glazedLevel(w,i,low,low+dy,{pitch:.39,band:w===street?'ribbon':'punched',
        frame:wall,colors:['#485f64','#647f88','#729092','#527079']});
      w.ledge(.005,.995,low+dy-.028,low+dy,.038,trim);
    }
  }
  roof(art,house,trim,true);
  return {street,grade,top};
}

function* gate(art:SiteArt,w:Wall,d:number,trim:string){
  const q=(t:number)=>at(w,t,d);
  art.grade([at(w,.01,.01),at(w,.99,.01),q(.99),q(.01)],.049,'#c7bca6');
  art.path([at(w,.5,.01),q(.5)],.346,.071,'#928479');
  if(d>.46){
    yield* buildFrontage(art,[[q(.02),q(.264)],[q(.736),q(.98)]],{
      masonry:trim,cap:ivory,iron,base:.114,rail:.088,pitch:.59,picketSpacing:.062});
    for(const t of [.11,.89]){
      const p=at(w,t,d*.51);
      art.tree(...p,.61,'#638752');
    }
  }
  return nightEntry(art,w,trim,Math.min(.304,d*.78),.366);
}

function* merchant(art:SiteArt){
  const {street:w,grade,top}=shell(art,[[-189.13,-171.43],[-191.08,-171.87],[-191.53,-169.91],[-189.58,-169.47]],
    2.53,7,2,'#e5d6bb','#594640');
  const y=yield* gate(art,w,.798,iron);
  for(const t of [.019,.291,.709,.981]){
    w.ledge(t-.015,t+.015,grade+.018,top,.065,ivory);
    w.panel(t-.006,t+.006,grade+.556,top-.15,gold,'lamp',.072);
  }
  for(const t of [.145,.855]){
    w.ledge(t-.106,t+.106,y+.038,y+.075,.12,'#795441');
    for(const i of [-1,1]){
      const p=at(w,t+i*.048,.085);
      art.cylinder(...p,.075,.17,y+.077,i===1?'#973637':'#c28b35',8,.034);
      art.cylinder(...p,.033,.054,y+.241,ivory,9);
    }
  }
  w.ledge(.199,.801,y+.362,y+.603,.324,ivory);
  facadeMark(w,'ORIGINS',.5,y+.486,.83,.211,.334,iron);
  w.ledge(.18,.82,top-.195,top,.073,iron);
  facadeMark(w,'MERCHANT TOWERS',.5,top-.099,1.13,.122,.083,ivory,true,null);
}

function* bhooma(art:SiteArt){
  const {street:w,top}=shell(art,[[-180.9,-176.56],[-182.23,-176.61],[-182.3,-174.73],[-180.97,-174.68]],
    1.68,4,0,'#e6d4b3',brick);
  const y=yield* gate(art,w,.649,brick);
  for(const t of [.07,.93]){
    w.ledge(t-.041,t+.041,y+.028,top,.087,brick);
    for(let i=0;i<5;i++)w.ledge(t-.045,t+.045,y+.61+.21*i,y+.649+.21*i,.105,ivory);
  }
  w.ledge(.165,.835,y+.378,y+.499,.317,iron);
  facadeMark(w,'KARVY & CO',.5,y+.436,.79,.086,.326,ivory,true,null);
  w.ledge(.111,.889,top-.188,top,.081,ivory);
  facadeMark(w,'BHOOMA PLAZA',.5,top-.097,.894,.113,.091,iron,true,null);
}

function* post(art:SiteArt){
  const {street:w,top}=shell(art,[[-172.99,-169],[-175.42,-169.31],[-175.57,-168.11],[-173.14,-167.8]],
    .88,2,2,'#e8d7af',postRed);
  const y=yield* gate(art,w,.235,postRed);
  w.ledge(.016,.984,y+.335,y+.539,.199,postRed);
  namedMark(w,'POST EMBLEM','BANJARA HILLS  500034',.5,y+.439,2.14,.175,.21,ivory,1.63);
  for(const t of [.034,.26,.74,.966])w.ledge(t-.013,t+.013,y+.009,top,.052,ivory);
  for(const t of [.126,.192]){
    const p=at(w,t,.138),base=art.floor(...p)+.051;
    art.cylinder(...p,.043,.141,base,postRed,10);
    art.cylinder(...p,.051,.02,base+.141,iron,10);
    art.cylinder(...p,.045,.032,base+.16,postRed,10,.013);
  }
}

function* jyothi(art:SiteArt){
  const {street:w,grade,top}=shell(art,[[-167.4,-163.95],[-167.28,-165.2],[-171.71,-165.62],[-171.83,-164.37]],
    2.3,6,1,'#c0c5bc','#465053');
  const tower=block(art,{p:[[-168.08,-165.6],[-168.05,-166.04],[-168.89,-166.1],[-168.92,-165.66]],h:1.77},
    '#ddc9ac','#a99583',[0,-1]);
  const lift=tower.faces[1];
  roof(art,tower,iron,false);
  const y=yield* gate(art,lift,.31,iron);
  lift.ledge(.055,.945,y+.376,y+.519,.251,iron);
  facadeMark(lift,'JYOTHI PRIME',.5,y+.443,.704,.087,.261,ivory,true,null);
  for(let i=0;i<4;i++){
    const a=y+.57+.291*i;
    lift.panel(.14,.86,a,a+.13,'#556b6e','glass',.016);
    lift.ledge(.092,.908,a+.138,a+.178,.094,ivory);
  }
  for(const t of [.039,.34,.66,.961])w.ledge(t-.009,t+.009,grade+.02,top,.071,ivory);
  w.ledge(.366,.634,top-.34,top+.013,.093,'#6a4536');
  facadeMark(w,'CHARAKA',.5,top-.161,1.1,.327,.104,ivory);
}

export const neighbourBuilders:Record<NeighbourKey,(art:SiteArt)=>Generator<void>>={
  'churrolto-neighbour:origins':merchant,
  'churrolto-neighbour:bhooma':bhooma,
  'churrolto-neighbour:post':post,
  'churrolto-neighbour:jyothi':jyothi,
};
