import { clock, doorOn, yard, type Yard } from './heritage-district-kit';
import { poleLight, walls, word } from './hitec-facade';
import { exterior, type Ring, type SiteArt } from './site-model-kit';

const limestone='#dfd2b5',shadow='#756451',sandstone='#bb9f7b',steel='#43585b';

export function* fatehClockTower(art:SiteArt,footprint:Ring){
  const x=64.265,z=55.035,s=yard(art,x,z,.196),y=s.grade(0,0);
  art.grade(s.rectangle(0,0,.89,.99),.053,'#bbaf98');
  art.prism(footprint,y-.08,.567,sandstone);
  for(const [h,w,d] of [[.053,.648,.755],[.105,.597,.712],[.472,.632,.748],
    [.519,.591,.694],[.665,.522,.545],[1.016,.511,.539],[1.366,.554,.58],[1.418,.667,.68]]){
    s.box(0,0,w,d,.049,y+h,limestone);
  }
  const shaft=s.rectangle(0,0,.458,.492);
  art.prism(shaft,y+.477,.962,sandstone,limestone);
  for(const f of walls(art,s.rectangle(0,0,.511,.657))){
    doorOn(art,f,.5,y+.116,.264,.325,limestone,shadow,'pointed');
    for(const t of [.06,.87])f.ledge(t,t+.07,y+.108,y+.478,.024,limestone);
    for(let j=0;j<=8;j++)f.ledge(j*.12,j*.12+.036,y+.53,y+.664,.018,limestone);
  }
  for(const f of walls(art,shaft)){
    f.panel(.226,.774,y+.723,y+.956,shadow,'solid',.012);
    for(let i=0;i<7;i++)f.ledge(.218,.782,y+.733+.03*i,y+.745+.03*i,.027,'#958772');
    for(const t of [.006,.892])f.ledge(t,t+.102,y+.69,y+1.366,.016,limestone);
    clock(art,f,.5,y+1.213,.16,.023);
  }
  yield;
  for(const f of walls(art,s.rectangle(0,0,.603,.619))){
    for(let j=0;j<=10;j++)f.ledge(j*.097,j*.097+.029,y+1.46,y+1.57,.022,limestone);
    f.ledge(0,1,y+1.565,y+1.593,.033,sandstone);
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,b=a+Math.PI/8;
    const [u,v]=s.at(.235*Math.sin(a),.235*Math.cos(a));
    art.cylinder(u,v,.033,.351,y+1.465,limestone,8);
    art.cylinder(u,v,.046,.043,y+1.723,sandstone,8);
    art.arch(...s.at(.217*Math.sin(b),.217*Math.cos(b)),y+1.692,.161,.118,b-s.turn,limestone,false);
  }
  art.profile(x,z,y+1.783,[[.289,0],[.295,.052],[.314,.066],[.31,.086],[0,.086]],limestone,8);
  art.profile(x,z,y+1.865,[[.324,0],[.231,.056],[.033,.337],[0,.359]],'#57554d',8);
  art.cylinder(x,z,.012,.173,y+2.183,shadow,6);
  s.box(.016,0,.137,.013,.024,y+2.31,shadow);
  art.uplight(...s.at(-.38,0),1.32,3.4);
}

function court(art:SiteArt,s:Yard,y:number){
  const blue='#477b9a',line='#e8e8d8';
  s.box(0,0,1.098,2.377,.008,y,blue,'floodlit');
  for(const side of [-1,1]){
    for(const x of [.4115,.549])s.box(side*x,0,.012,2.39,.005,y+.009,line);
    s.box(0,side*1.188,1.105,.014,.005,y+.009,line);
    s.box(0,side*.64,.83,.012,.005,y+.009,line);
    s.box(0,side*1.157,.012,.056,.005,y+.009,line);
    art.cylinder(...s.at(side*.642,0),.011,.118,y,steel,6);
    art.beam(s.point(0,0,y+.099),s.point(side*.642,0,y+.115),.012,line);
  }
  s.box(0,0,.011,1.28,.005,y+.009,line);
  for(let i=0;i<3;i++)s.box(0,0,1.28,.008,.012,y+.025+i*.024,steel);
  for(let i=-10;i<=10;i++)s.box(i*.058,0,.006,.008,.084,y+.015,steel);
}

function screen(art:SiteArt,q:Yard,grade:number,a:number,b:number,v:number,along=false){
  const point=(u:number,h:number)=>along?q.point(v,u,h):q.point(u,v,h);
  const n=Math.ceil((b-a)/.66);
  for(let i=0;i<=n;i++){
    const u=a+(b-a)*i/n,[x,,z]=point(u,0);
    art.cylinder(x,z,.014,.401,grade+.13,steel,6);
  }
  for(const h of [.19,.32,.52])art.beam(point(a,grade+h),point(b,grade+h),.011,steel);
}

export function* tennisComplex(art:SiteArt,arena:{p:Ring;holes?:Ring[]}){
  const s=yard(art,73.18,61.42,-.039),y=s.grade(0,0);
  const seats=exterior(arena.p),inner=exterior(arena.holes![0]);
  // Match the octagonal grandstand to the measured rectangular court opening.
  const rim:Ring=[inner[0],inner[3],inner[3],inner[2],inner[2],inner[1],inner[1],inner[0]];
  const row=(t:number):Ring=>seats.map(([x,z],i)=>[
    x*t+rim[i][0]*(1-t),z*t+rim[i][1]*(1-t)]);
  const floor=Math.max(...seats.map(p=>art.floor(...p)),y)+.12;
  art.prism(seats,Math.min(...seats.map(p=>art.floor(...p)))-.06,
    floor-Math.min(...seats.map(p=>art.floor(...p)))+.06,'#acb39d','#759787');
  const centre=yard(art,72.87,61.59,-.039);
  court(art,centre,floor+.005);
  for(const side of [-1,1]){
    centre.box(side*1.28,0,.105,.65,.084,floor,'#e6e1d1');
    centre.box(side*1.34,0,.035,.65,.148,floor,steel);
    centre.box(0,side*2.15,3.02,.04,.214,floor,'#305967');
  }
  for(let i=0;i<10;i++){
    const start=i/10;
    art.prism(row(start+.1),floor+i*.105,.107,'#bbb6a7',i%3===1?'#577e91':'#7693a3',[i?row(start):inner]);
    if(i%3===0)yield;
  }
  for(const [i,f] of walls(art,seats).entries()){
    const top=floor+1.05;
    f.panel(0,1,floor,top,'#d5c9b2');
    f.ledge(0,1,top-.156,top-.103,.034,'#65808b');
    const n=Math.ceil(f.length/.56);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n;
      f.panel(t-.29/n,t+.29/n,floor+.52,floor+.771,'#45606c','glass',.018);
      f.ledge(j/n,j/n+.056/n,floor-.033,top,.041,'#e9dec8');
    }
    if(i===0||i===3||i===6){
      f.panel(.31,.69,floor-.04,floor+.43,'#394e58','glass',.03);
      f.ledge(.29,.71,floor+.43,floor+.49,.105,limestone);
      f.ledge(.20,.80,floor+.595,floor+.842,.052,'#214c60');
      word(f,'SATS TENNIS COMPLEX',.5,floor+.718,.032,'#fff8e3',false,.062);
    }
    if(i%2===1){
      const [x,,z]=f.point(.5,0,-.12);
      art.cylinder(x,z,.035,1.16,top,steel,8);
      f.panel(.34,.66,top+1.05,top+1.222,'#ebebda','lamp',-.12);
    }
    yield;
  }
  const q=yard(art,74.925,52.49,.155);
  const slab=q.rectangle(0,0,5.91,7.44);
  // The stadium apron follows the hillside. Clear its upper edge across
  // the whole practice area, including the rise between corner samples.
  const heights=slab.map(p=>art.floor(...p));
  for(let i=-3;i<=3;i++)for(let j=-4;j<=4;j++)heights.push(q.grade(i*.98,j*.93));
  const base=Math.min(...heights)-.02,grade=Math.max(...heights);
  art.prism(slab,base,grade+.134-base,'#adad9c','#779981');
  for(const u of [-1.92,0,1.92]){
    for(const v of [-1.82,1.82])court(art,yard(art,...q.at(u,v),q.turn),grade+.135);
    yield;
  }
  for(const u of [-2.92,-.96,.96,2.92]){
    screen(art,q,grade,-3.66,-.26,u,true);
    screen(art,q,grade,.26,3.66,u,true);
  }
  for(const v of [-3.66,3.66]){
    screen(art,q,grade,-2.92,2.92,v);
    for(const u of [-2.9,0,2.9])poleLight(art,...q.at(u,v),grade-q.grade(u,v)+.92);
  }
  art.path([q.at(2.96,0),[79.21,53.18],[79.54,53.28]],.29,.118,'#cabb9e');
  art.path([[71.38,55.45],[73.12,56.31],[75.2,56.65],[77.22,56.93],[77.84,56.87]],.235,.117,'#cabb9e');
  art.path([[73.41,65.84],[73.46,67.66]],.41,.118,'#cabb9e');
}

