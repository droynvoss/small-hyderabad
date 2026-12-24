import { edgeFacing, facadeMark, poleLight, roofEdge, walls } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { buildFrontage } from './landmark-boundaries';
import { parkedCar } from './saidabad-art';
import { oval, type Ring, type SiteArt } from './site-model-kit';

const chalk='#eee9d9',steel='#334c4a';
function pitch(art:SiteArt,x:number,z:number,w:number,d:number,angle:number,kind:'turf'|'hoops'|'racket'){
  const q=yard(art,x,z,angle),turf=kind==='turf',hoops=kind==='hoops';
  const paint=(u:number,v:number,width:number,depth:number,color:string,h=.081)=>
    art.grade(q.rectangle(u,v,width,depth),h,color);
  const line=(a:number,b:number,c:number,e:number)=>art.path([q.at(a,b),q.at(c,e)],.023,.101,chalk);
  paint(0,0,w,d,turf?'#347459':hoops?'#455a74':'#387771',.068);
  if(turf)for(let i=0;i<10;i+=2)paint(w*((i+.5)/10-.5),0,w*.1,d,'#407f5a');
  const a=w*.45,b=d*.45;
  for(const s of [-1,1]){
    line(-a,s*b,a,s*b);line(s*a,-b,s*a,b);
    if(turf){
      const v=d*.218;
      for(const k of [-1,1]){
        line(s*a,v*k,s*a*.69,v*k);
        q.box(s*a,v*k*.54,.025,.025,.269,q.grade(s*a,v*k*.54)+.066,chalk);
      }
      q.box(s*a,0,.025,v*1.12,.026,q.grade(s*a,0)+.338,chalk);
      line(s*a*.69,-v,s*a*.69,v);
    }else if(hoops){
      paint(0,s*b*.77,w*.29,b*.46,'#bd6f4a');
      const h=q.grade(0,s*b);
      q.box(0,s*b,.038,.04,.424,h+.064,steel);
      q.box(0,s*b*.947,.218,.028,.135,h+.396,chalk);
      art.cylinder(...q.at(0,s*b*.89),.057,.017,h+.425,'#d38039',9);
      art.path(Array.from({length:19},(_,i)=>q.at(a*.83*Math.cos(i*Math.PI/18),s*b*(1-.65*Math.sin(i*Math.PI/18)))),.019,.102,chalk);
    }else{
      paint(0,s*b*.61,a*1.96,b*.73,'#48618b');
      line(-a,s*b*.24,a,s*b*.24);line(0,s*b*.24,0,s*b);
    }
  }
  if(turf||hoops){
    line(turf?0:-a,turf?-b:0,turf?0:a,turf?b:0);
    const r=Math.min(w,d)*.13;
    art.path(oval(x,z,r,r,24),.022,.102,chalk);
  }else q.box(0,0,w,.014,.128,q.grade(0,0)+.07,steel);
  // Open mesh fences and suspension cables keep the playing surface visible.
  const high=turf?.73:.396;
  const ring=q.rectangle(0,0,w,d);
  for(let i=0;i<4;i++){
    const [u,v]=ring[i],[m,n]=ring[(i+1)%4],steps=Math.ceil(Math.hypot(m-u,n-v)/.81);
    for(let j=0;j<steps;j++){
      const a=u+(m-u)*j/steps,b=v+(n-v)*j/steps,c=u+(m-u)*(j+1)/steps,e=v+(n-v)*(j+1)/steps;
      const y=art.floor(a,b),end=art.floor(c,e);
      art.cylinder(a,b,.016,high,y+.054,steel,5);
      for(const h of [.14,high+.05])art.beam([a,y+h,b],[c,end+h,e],.012,steel);
      if(turf)art.beam([a,y+.14,b],[c,end+high,e],.009,'#577466');
    }
    if(turf)poleLight(art,u,v,1.15);
  }
}

export function* league(art:SiteArt){
  // The open ends straddle the parking branch of the east service lane.
  // Fill and fence share every corner, including the bend past the big pitch.
  const aisle:Ring=[[-1355.42,-112.19],[-1352.26,-118.57],[-1349.57,-124.26],
    [-1348.74,-129.22],[-1349.40,-131.33],[-1353.07,-133.16],[-1355.58,-129.66],
    [-1363.49,-111.78],[-1357.56,-108.70],[-1356.07,-110.96]];
  art.grade(aisle,.037,'#ae9e83');
  yield* buildFrontage(art,[aisle],{base:.093,rail:.135,masonry:'#968571',cap:'#d3b791',iron:steel,pitch:1.7,picketSpacing:.24});
  // Preserve the service lane along the eastern edge and the open south parking gate.
  art.grade([[-1363.17,-111.82],[-1362.25,-113.91],[-1359.24,-113.90],[-1355.59,-112.13],[-1357.63,-108.94]],.05,'#969189');
  const lotFrame=yard(art,-1358.55,-110.73,.46);
  for(let i=0;i<6;i++){
    lotFrame.box(-1.17+i*.35,0,.015,.52,.009,lotFrame.grade(-1.17+i*.35,0)+.068,chalk);
    if(i!==1&&i<5)parkedCar(art,...lotFrame.at(-.995+i*.35,0),.46,['#585958',chalk,'#a86952',chalk,'#485f81'][i]);
  }
  pitch(art,-1352.67,-126.44,5.51,3.61,-.118,'turf');
  pitch(art,-1358.59,-117.06,2.79,3.00,-.112,'turf');
  pitch(art,-1356.08,-117.15,1.77,3.01,-.111,'hoops');
  for(const [x,z] of [[-1353.89,-129.75],[-1351.33,-130.88]])pitch(art,x,z,1.04,1.55,.41,'racket');
  yield;
  // Stepped club roof around the outdoor dining courtyard.
  const p:Ring=[[-1356.54,-123.26],[-1352.82,-123.74],[-1352.33,-119.21],[-1354.36,-119.06],[-1354.85,-121.77],[-1356.39,-121.62]];
  const y=Math.max(...p.map(([x,z])=>art.floor(x,z)))+.068;
  art.prism(p,y-.19,1.02,'#795443','#cfc6b4');
  roofEdge(art,p,y+.853,steel,.046);
  for(const wall of walls(art,p)){
    wall.panel(.045,.955,y+.114,y+.61,'#39535b','glass',.017);
    wall.ledge(.02,.98,y+.586,y+.672,.105,'#74523b');
    const n=Math.ceil(wall.length/.295);
    for(let i=1;i<n;i++)wall.panel(i/n-.004,i/n+.004,y+.082,y+.603,'#ab875e','solid',.036);
  }
  const face=edgeFacing(walls(art,p),0,1);
  face.ledge(.06,.94,y+.604,y+.914,.156,steel);
  facadeMark(face,'THE LEAGUE',.5-face.textDirection*.317,y+.76,.24,.261,.166,chalk);
  facadeMark(face,'THE LEAGUE',.5+face.textDirection*.085,y+.76,1.02,.152,.165,chalk,true,null);
  const roof=yard(art,-1353.65,-121.05,-.106);
  for(const v of [-1.23,-.53,.17]){
    roof.box(0,v,.62,.49,.092,y+.84,'#9c9b92');
    art.cylinder(...roof.at(0,v),.155,.027,y+.932,steel,12);
  }
  const patio=yard(art,-1356.32,-120.35,-.097);
  art.grade(patio.rectangle(0,0,2.26,2.25),.068,'#8c9b57');
  for(const u of [-.65,.42])for(const v of [-.51,.43]){
    const [x,z]=patio.at(u,v),h=art.floor(x,z);
    art.cylinder(x,z,.19,.12,h+.07,'#927356',8);
    art.cylinder(x,z,.018,.391,h+.19,steel,6);
    art.cylinder(x,z,.31,.113,h+.57,'#ece0c3',8,.041);
  }
  const port=yard(art,-1354.23,-118.42,.187);
  const base=port.grade(0,0);
  for(const s of [-1,1])port.box(s*.766,0,.061,.068,.54,base+.051,steel);
  port.box(0,0,1.72,.93,.068,base+.586,'#f0e4c9');
  for(const [x,z,w,d] of [[-1358.33,-120.34,.83,1.97],[-1361.04,-115.29,.58,.88],[-1355.73,-114.74,.71,.48]]){
    const q=yard(art,x,z,.21);
    q.box(0,0,w,d,.454,q.grade(0,0)-.033,'#916b50');
    q.box(0,0,w+.062,d+.062,.056,q.grade(0,0)+.42,'#e1d5bc');
  }
  for(const [x,z] of [[-1353.05,-129.28],[-1353.36,-131.42],[-1358.18,-121.97],[-1357.33,-123.01],[-1356.81,-124.26],[-1356.14,-125.52],[-1359.44,-119.28],[-1360.44,-114.19],[-1356.37,-114.08],[-1358.07,-109.68],[-1351.42,-122.82]]){
    art.tree(x,z,.74,'#47723e',false,'canopy');
  }
  yield;
}
