
import { yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import survey from './uoh-west-survey.json';

const plaster='#dfddce', shade='#b9bab3', red='#b45e4c', glass='#6d8186', amber='#ddc79d';

function ringSector(x:number,z:number,inner:number,outer:number,start:number,end:number,steps:number):Ring {
  const arc=(radius:number)=>Array.from({length:steps+1},(_,i):MapPoint=>{
    const angle=start+(end-start)*i/steps;
    return [x+Math.cos(angle)*radius,z+Math.sin(angle)*radius];
  });
  return [...arc(outer),...arc(inner).reverse()];
}
function wallBands(art:SiteArt,p:Ring,y:number,floors:number){
  for(const wall of walls(art,p)){
    if(wall.length<.36)continue;
    const bays=Math.max(2,Math.round(wall.length/.50));
    for(let level=0;level<floors;level++){
      const a=y+.11+level*.345,b=a+.147;
      wall.panel(.02,.98,a,b,glass,'glass',.025);
      for(let n=0;n<bays;n++){
        const t=(n+.5)/bays,k=.10/bays;
        wall.panel(t-k,t+k,a-.013,b+.009,level%2===0?plaster:shade,'solid',.03);
        if((n+level*3)%5===1)wall.panel(t+k,t+3*k,a+.012,b-.02,amber,'window-light',.037);
      }
      wall.panel(.013,.987,b+.015,b+.062,plaster);
    }
  }
}
function roofBlock(art:SiteArt,p:Ring,floors:number,paint=plaster){
  const f=frame(p),y=art.floor(f.x,f.z)+.10;
  const height=floors*.34+.045;
  const base=Math.min(...p.map(point=>art.floor(...point)))-.075;
  art.prism(p,base,y+height-base,paint,'#b3ada1');
  wallBands(art,p,y,floors);
  roofEdge(art,p,y+height-.027,shade,.055);
  return {f,y,height};
}

export function* idrc(art:SiteArt){
  const x=-1512.84,z=-579.52,y=art.floor(x,z)+.11;
  const perimeter=survey.idrc as Ring;
  const arcCuts=[-.08,.46,1.12,1.94,2.74,3.56,4.32,5.28,Math.PI*2-.08];
  const radial=oval(x,z,9.38,9.34,52);
  art.grade(radial,.037,'#b7ad99');
  const lawn=oval(x,z,6.71,6.71,42);
  art.grade(lawn,.059,'#82906e');
  const outerPath=oval(x,z,9.12,9.02,52);
  art.path([...outerPath,outerPath[0]],.23,.076,'#bbbaa9');
  for(let i=0;i<arcCuts.length-1;i++){
    const bend=arcCuts[i],next=arcCuts[i+1];
    const outer=i===6?9.28:i===4?9.31:8.87;
    const panel=ringSector(x,z,6.89,outer,bend+.016,next-.016,6);
    const f=roofBlock(art,panel,3,i%4===2?'#d8d8ce':plaster);
    const [a,b]=f.f.at(0,0);
    art.box(a,b,.37,.52,.134,f.y+f.height,'#aaa699',f.f.angle);
    poleLight(art,x+9.11*Math.cos(bend+.2),z+9.11*Math.sin(bend+.2),.57);
    yield;
  }
  const q=yard(art,x,z,-.54);
  art.grade(oval(x,z,3.18,3.03,25),.082,'#8d976e');
  for(const axis of [-1,1]){
    for(const block of [q.rectangle(0,axis*3.03,5.06,2.00),q.rectangle(axis*3.03,0,1.60,3.95)]){
      roofBlock(art,block,3);
      yield;
    }
    for(const across of [-1,1]){
      q.box(axis*2.40,across*2.07,.68,.86,1.08,y,red);
      art.lamp(...q.at(axis*1.98,across*2.14),y+.68);
      art.tree(...q.at(axis*4.12,across*3.28),.84,'#78835d');
    }
    for(const strip of [[q.at(axis*4.0,0),q.at(axis*6.8,0)],[q.at(0,axis*4.0),q.at(0,axis*6.8)]] as Ring[]){
      art.path(strip,.44,.087,'#c2baab');
      for(const [x,z] of strip)art.lamp(x,z,art.floor(x,z)+.12);
    }
  }
  const facade=edgeFacing(walls(art,perimeter),.16,1);
  word(facade,'IDC',.5,y+.96,.066,'#eee7d4',false,.08,'lamp');
}

export function* amphitheatre(art:SiteArt){
  const x=-1538.33,z=-536.86,q=yard(art,x,z,.16);
  const y=art.floor(x,z)+.11;
  art.grade(oval(x,z,2.47,2.40,40),.053,'#a99d88');
  art.cylinder(x,z,1.16,.105,y-.075,'#c0b5a1',32);
  const start=-.14,end=Math.PI+.14;
  for(let i=0;i<10;i++){
    const radius=1.14+i*.124,base=y+i*.057;
    const seat=ringSector(x,z,radius,radius+.122,start,end,25);
    art.prism(seat,y-.045,base+.10-y,'#928d81',i%2===0?'#b7ad98':'#aca493');
    if(i%4===3)yield;
  }
  for(const turn of [.35,Math.PI/2,Math.PI-.35]){
    for(let i=0;i<10;i++){
      const radius=1.16+i*.124,a=x+radius*Math.cos(turn),b=z+radius*Math.sin(turn);
      art.box(a,b,.186,.17,.057,y+i*.057+.056,'#cbbda8',-turn);
    }
  }
  const back=ringSector(x,z,2.31,2.40,start,end,33);
  art.prism(back,y+.41,.25,'#b6a789','#d1c3a8');
  q.box(0,-1.42,1.68,.71,.15,y-.015,'#a89d89');
  q.box(0,-1.73,1.73,.122,.52,y+.08,'#b1a48b');
  for(const side of [-1,1]){
    q.box(side*.72,-1.5,.087,.10,.36,y+.132,'#726e62');
    art.lamp(...q.at(side*.8,-1.63),y+.32);
    poleLight(art,...q.at(side*2.40,.1),.61);
  }
  art.path([q.at(1.92,-1.26),q.at(2.58,-1.88),q.at(3.34,-1.94)],.27,.077,'#bfb39d');
  for(const footprint of survey.amenities as Ring[])roofBlock(art,footprint,2);
  yield;
}

