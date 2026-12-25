import { perimeter } from './campus-arrivals';
import { parking } from './campus-landscape';
import { edgeFacing, equipment, facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { frame, pointAlong, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { AnandbaghKey } from './anandbagh-places';
import survey from './anandbagh-survey.json';

type Block=[kind:string,height:number,bays:number,outline:Ring];
type Plot={ring:Ring;walls:Ring[];trees:Ring;green:Ring[];buildings:Block[]};
const cream='#f6f1df',red='#cf202b',blue='#005980';

// Preserve the taper of the mapped corners across all the ridges. A bounding
// rectangle would push the front of the long roofs out onto the truck lanes.
function pitched(art:SiteArt,ring:Ring,n:number,y:number,blueSteel:boolean){
  const [a,b,c,d]=ring;
  const point=(u:number,v:number,h=0):Point3=>{
    const [x,z]=pointAlong(pointAlong(a,b,u),pointAlong(d,c,u),v);
    return [x,y+h,z];
  };
  const light=blueSteel?'#a6c5cf':'#dddacf',shade=blueSteel?'#819ea9':'#b7b9ae';
  for(let i=0;i<n;i++){
    const v=(i+.5)/n,rise=n>2?.078:.128;
    const left=point(0,v,rise),right=point(1,v,rise);
    art.surface([point(0,i/n),point(1,i/n),right,left],light);
    art.surface([left,right,point(1,(i+1)/n),point(0,(i+1)/n)],shade);
    art.surface([point(0,i/n),left,point(0,(i+1)/n)],light);
    art.surface([point(1,i/n),right,point(1,(i+1)/n)],light);
    art.beam(left,right,.032,cream);
    for(let j=1;j<9;j++){
      const u=j/9;
      art.beam(point(u,i/n),point(u,v,rise),.014,shade);
      if(j%3===2)art.beam(point(u-.04,v,rise+.011),point(u+.04,v,rise+.011),.063,'#697f83');
    }
  }
}

function board(face:Wall,kind:string,t:number,y:number,w:number){
  const cola=kind==='coke',ion=kind==='ion';
  const h=ion?.39:cola?.44:.49;
  const half=w/(2*face.length);
  face.ledge(t-half,t+half,y-h/2,y+h/2,.072,cola?red:'#fffdf6');
  const at=(u:number)=>t+u*face.textDirection/face.length;
  if(cola)facadeMark(face,'COCA COLA',t,y,w*.9,h*.9,.084,'#ffffff');
  else if(ion){
    facadeMark(face,'TCS',at(-w*.32),y,w*.23,h*.76,.084,blue);
    facadeMark(face,'iON Digital Zone',at(w*.127),y,w*.66,h*.62,.084,'#1a527a',true,null);
  }else{
    const edge=at(-w*.237),end=at(w*.499);
    face.panel(Math.min(edge,end),Math.max(edge,end),y-h/2,y+h/2,'#005783','solid',.081);
    facadeMark(face,'JUBILANT FOODWORKS',at(-w*.367),y,.56,.406,.094,blue);
    facadeMark(face,'DOMINOS PIZZA',at(w*.131),y,w*.704,.444,.094,'#ffffff');
  }
}

function building(art:SiteArt,[kind,height,n,p]:Block){
  const grade=p.map(v=>art.floor(...v));
  const y=Math.max(...grade)+.036,base=Math.min(...grade)-.055,top=y+height;
  const coke=kind==='coke',food=kind==='food',ion=kind==='ion';
  const shed=coke||food||kind==='store',office=ion||kind==='office';
  const accent=coke?red:food||ion?blue:'#858f90';
  art.prism(p,base,top-base,office?'#d2cabb':'#cccfc8',kind==='link'?'#947365':'#bdbbb2');
  const faces=walls(art,p),front=edgeFacing(faces,...(food?[.93,.39]:coke?[.46,-.89]:[-.42,.91]) as [number,number]);
  if(p.length===4&&(shed||kind==='hall'))pitched(art,p,n,top,coke||kind==='hall');
  else roofEdge(art,p,top+.01,cream,.043);
  if(food){
    const f=frame(p);
    for(const u of [-2.9,-2.15,-1.4])equipment(art,f,u,0,.56,.46,top+.125,.143);
  }
  for(const face of faces){
    if(face.length<.41)continue;
    if(shed||office)face.panel(0,1,top-.11,top-.02,accent,'solid',.022);
    if(office){
      const bays=Math.max(1,Math.floor(face.length/.44));
      for(let i=0;i<bays;i++){
        const a=(i+.1)/bays,b=(i+.9)/bays;
        face.panel(a,b,y+.095,y+.365,i%5?'#53717a':'#bcb5a1',i%5?'glass':'lamp');
        if(face!==front||!ion)face.panel(a,b,top-.358,top-.16,'#577683','glass');
      }
      face.ledge(.04,.96,y+.38,y+.424,.105,cream);
    }
    if(shed&&face.length>1){
      const bays=Math.max(1,Math.floor(face.length/.89));
      for(let i=0;i<bays;i++){
        const a=(i+.18)/bays,b=(i+.82)/bays;
        face.panel(i/bays,(i+.043)/bays,y,top-.11,'#a1a6a0');
        if(front===face){
          face.panel(a,b,y,y+.46,'#3e4b50','metal');
          face.panel(a+.036/bays,b-.036/bays,y+.04,y+.438,'#8c999d','metal',.022);
          for(let k=1;k<=4;k++)face.panel(a,b,y+.084*k,y+.084*k+.012,'#637478','metal',.03);
          face.ledge(a,b,y+.46,y+.496,.147,accent);
        }else face.panel(a,b,y+.43,y+.59,'#647e85','glass');
      }
    }
    if(front===face&&(food||coke||ion))board(face,kind,.5,top-.277,Math.min(food?2.65:ion?2.96:1.63,face.length*.84));
    if(food&&face.nz<-.8)board(face,kind,.5,top-.297,2.53);
  }
}

function entrance(art:SiteArt,x:number,z:number,angle:number,kind:string){
  const q=yard(art,x,z,angle),y=Math.max(q.grade(-.68,0),q.grade(.68,0))+.61;
  for(const u of [-.68,.68]){
    const base=q.grade(u,0)-.03;
    q.box(u,0,.11,.21,y-base,base,'#c3bcac');
    q.box(u,0,.125,.22,.059,y-.09,'#ffdd98','lamp');
  }
  const p=q.rectangle(0,0,1.67,.28);
  art.prism(p,y,.18,kind==='coke'?red:blue,cream);
  for(const face of walls(art,p))if(face.length>1)
    facadeMark(face,kind==='coke'?'COCA COLA':kind==='ion'?'iON Digital Zone':'Jubilant FoodWorks',
      .5,y+.09,1.45,.148,.015,'#ffffff',true,kind==='coke'?'COCA COLA':null);
  art.glow(x,z,y,1.53,1.5);
}

function* district(art:SiteArt,key:'food'|'coke'|'ion'){
  const plan=survey[key] as unknown as Plot;
  art.grade(plan.ring,.017,key==='ion'?'#b9af96':'#aaa89a');
  for(const g of plan.green)art.grade(g,.031,'#829257');
  for(const record of plan.buildings){building(art,record);yield;}
  yield* perimeter(art,plan.walls);
  if(key==='coke'){
    entrance(art,955.825,-550.36,-1.068,'coke');
    const lane=yard(art,974.72,-539.98,.47);
    for(let i=-5;i<=5;i++)if(i!==3)
      art.parkVehicle('truck',...lane.at(.69*i,0),.47,.61,.068,i%3?red:'#b54c37');
    const stacks=yard(art,979.18,-532.38,.46);
    for(let i=0;i<5;i++)for(let j=0;j<7;j++){
      if(i===2||j===4)continue;
      const u=(i-2)*.44,v=(j-3)*.407;
      const base=stacks.grade(u,v)+.016,h=.18+((i+j)%3)*.047;
      stacks.box(u,v,.402,.366,h,base,(i+j)%3?'#ae2b27':'#cd4434');
      stacks.box(u,v,.416,.376,.026,base+h,'#e0533d');
    }
    poleLight(art,973.16,-544.04);
  }else if(key==='food'){
    entrance(art,977.04,-559.63,.41,'food');
    const lane=yard(art,974.32,-555.16,-1.179);
    for(let i=-2;i<=2;i++)if(i!==1)
      art.parkVehicle('truck',...lane.at(.79*i,0),.395,.81,.064,'#fafafa');
  }else{
    entrance(art,984.12,-561.71,.405,'ion');
    parking(art,984.72,-570.35,.464,14,true);
    parking(art,983.6,-567.61,.464,9);
    poleLight(art,985.4,-566.91);
  }
  for(const [i,[x,z]] of plan.trees.entries()){
    art.tree(x,z,.576+(i%5)*.071,['#436743','#617d48','#416851','#78914e'][i%4],false,'canopy');
    if(i%16===15)yield;
  }
}
export const anandbaghBuilders:Record<AnandbaghKey,(art:SiteArt)=>Generator<void>>={
  'anandbagh:coke':art=>district(art,'coke'),
  'anandbagh:food':art=>district(art,'food'),
  'anandbagh:ion':art=>district(art,'ion'),
};
