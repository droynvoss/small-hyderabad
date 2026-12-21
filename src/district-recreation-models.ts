import { practice, trainingCarts, walkers } from './district-activity';
import { yard, type Yard } from './heritage-district-kit';
import { poleLight, walls, word, roofEdge } from './hitec-facade';
import { along, bench, greens, litWalk, walk } from './southeast-art';
import { motorbike } from './parked-two-and-three-wheelers';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { RecreationDistrictKey } from './district-recreation-places';

const cream='#f0e4c7',chalk='#fff4d7',iron='#425e59',red='#c45337',blue='#3f7492',gold='#e5a946';
const closed=(p:Ring):Ring=>[...p,p[0]];
const local=(q:Yard,p:Ring):Ring=>p.map(([u,v])=>q.at(u,v));

function gateway(art:SiteArt,a:MapPoint,b:MapPoint,name:string){
  const q=yard(art,(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[1]-a[1],b[0]-a[0]));
  const w=Math.hypot(b[0]-a[0],b[1]-a[1]),y=q.grade(0,0);
  for(const side of [-1,1]){
    const u=side*w/2;
    q.box(u,0,.091,.098,.444,y-.036,cream);
    q.box(u,0,.121,.113,.045,y+.372,gold);
    art.lamp(...q.at(u,0),y+.427);
  }
  q.box(0,0,w,.065,.132,y+.374,iron);
  const faces=walls(art,q.rectangle(0,0,w,.065));
  for(const i of [0,2])word(faces[i],name,.5,y+.44,Math.min(.018,w/(4.8*name.length)),chalk,false,.007,'lamp');
}

// End the boundary at each jamb, keeping the walking and driving routes open.
function* fence(art:SiteArt,line:Ring,high=.236){
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i];
    const q=yard(art,x,z,Math.atan2(v-z,u-x)),length=Math.hypot(u-x,v-z);
    const n=Math.ceil(length/.73),step=length/n;
    for(let j=0;j<n;j++){
      const d=step*j,y=q.grade(d,0),next=q.grade(d+step,0);
      q.box(d+step/2,0,step+.014,.057,.142+Math.abs(y-next),Math.min(y,next)-.022,'#bca884');
      q.box(d,0,.063,.066,high+.072,y-.018,cream);
      for(const h of [.125,high+.029])art.beam(q.point(d,0,y+h),q.point(d+step,0,next+h),.016,iron);
      const bars=Math.ceil(step/.113);
      for(let k=1;k<bars;k++)q.box(d+step*k/bars,0,.012,.012,high-.086,y+.123+(next-y)*k/bars,iron);
    }
    if(i%2===0||n>6)yield;
  }
}

function trees(art:SiteArt,points:Ring,height:number){
  for(const [i,[x,z]] of points.entries()){
    const h=height*(.82+.055*(i*7%6));
    art.tree(x,z,h,greens[i%5],false,'canopy');
    if(i%3!==1)art.rock(x-.176*h,z+.124*h,.242*h,.312*h,art.floor(x,z)+.489*h,greens[(i+1)%5],i+.56,'canopy');
    art.rock(x+.13*h,z-.09*h,.244*h,.346*h,art.floor(x,z)+.56*h,greens[(i+3)%5],i,'canopy');
  }
}

function netCourt(art:SiteArt,q:Yard,game:ReturnType<typeof practice>,tennis=false){
  const w=tennis?1.09:.61,d=tennis?2.378:1.34,back=tennis?.64:.198;
  art.grade(q.rectangle(0,0,w+.274,d+.321),.091,tennis?'#5886a4':'#609480');
  const stroke=(p:Ring)=>art.path(p,.013,.104,chalk);
  stroke(closed(q.rectangle(0,0,w,d)));
  stroke([q.at(0,-back),q.at(0,back)]);
  for(const s of [-1,1]){
    const u=(tennis?.41:.259)*s;
    stroke([q.at(u,-d/2),q.at(u,d/2)]);
    stroke([q.at(-w/2,back*s),q.at(w/2,back*s)]);
    const x=s*(w/2+.057);
    q.box(x,0,.019,.019,.163,q.grade(x,0)+.094,iron);
  }
  for(let i=0;i<5;i++)q.box(0,0,w+.134,.006,.009,q.grade(0,0)+.162+i*.022,i===4?cream:iron);
  game.rally(q,d*.336,w*.266);
}

function building(art:SiteArt,q:Yard,w:number,d:number,h:number,color:string,caption:string){
  const ground=q.grade(0,0),top=ground+h;
  q.box(0,0,w,d,h+.122,ground-.122,color,'architectural');
  const outline=q.rectangle(0,0,w,d);
  roofEdge(art,outline,top+.014,cream,.054);
  for(const [index,face] of walls(art,outline).entries()){
    const n=Math.ceil(face.length/.37);
    for(let i=0;i<n;i++){
      const a=(i+.133)/n,b=(i+.867)/n;
      face.panel(a,b,top-.221,top-.086,'#526c76','glass');
      if((i+index)%4===2)face.panel(a,b,top-.21,top-.093,'#ffce83','window-light',.015);
      face.ledge(a-.01,b+.01,top-.082,top-.052,.044,cream);
    }
    if(index%2)continue;
    face.panel(.401,.599,ground+.042,ground+.333,'#44565d','glass',.021);
    face.ledge(.341,.659,ground+.326,ground+.356,.122,cream);
    if(caption){
      face.ledge(.16,.84,ground+.362,ground+.504,.025,blue);
      word(face,caption,.5,ground+.433,Math.min(.021,.15*w/caption.length),chalk,false,.029,'lamp');
    }
  }
  return top;
}

function* stadium(art:SiteArt){
  // Local axes follow the sideline and the two service drives, not grid north.
  const q=yard(art,-1493,-929,.575);
  const at=q.at,sub=(x:number,z:number,turn=0)=>yard(art,...at(x,z),q.turn+turn);
  const rim=local(q,[[-8.76,-6.24],[-8.71,7.93],[-8.14,8.59],[-5.17,9.686],
    [-2.75,10.65],[2.29,11.38],[5.77,9.15],[10.32,3.14],[10.68,-1.78],[9.48,-8.41],
    [4.92,-10.02],[-.44,-9.81],[-5.07,-8.47],[-8.76,-7.47]]);
  art.grade(rim,.032,'#889562');
  yield* fence(art,rim);
  gateway(art,rim[0],rim.at(-1)!,'PJR STADIUM');
  const game=practice(art);
  const ground=sub(-4.077,3.083);
  art.grade(ground.rectangle(0,0,7.99,10.294),.068,'#d4b284');
  const boundary=oval(...ground.at(0,0),3.499,4.699,58,ground.angle);
  art.path(closed(boundary),.021,.081,'#efce9c');
  const track=local(ground,[[-3.827,-4.5],[-3.52,-4.95],[3.54,-4.95],[3.826,-4.56],
    [3.826,4.513],[3.52,4.96],[-3.48,4.96],[-3.827,4.55]]);
  walk(art,closed(track),.229,'#bd8965',.089);
  litWalk(art,closed(track),2.919,-.181);
  art.grade(ground.rectangle(0,0,.415,2.41),.093,'#e5c690');
  for(const s of [-1,1]){
    for(const line of [.88,1.011])art.path([ground.at(-.216,s*line),ground.at(.216,s*line)],.017,.103,chalk);
    for(const u of [-.021,0,.021])ground.box(u,s*1.006,.009,.009,.081,ground.grade(u,s*1.006)+.105,cream);
  }
  for(const [u,v] of [[.27,-1.127],[.011,1.29],[2.63,1.465],[-1.73,3.128],[1.19,-3.28],
      [-2.38,-1.83],[2.23,-1.46],[-2.74,.56],[.124,-1.817],[.26,3.77]]){
    game.athlete(ground,u,v,blue,Math.abs(v)<1.3&&Math.abs(u)<.5?.073:.239,.077);
  }
  game.athlete(ground,-.051,.823,red,.073,.108);
  game.athlete(ground,-.243,-.882,red,.074,.108);
  yield;
  // Open concrete terraces with two stairs, facing the field.
  for(let i=0;i<9;i++){
    const u=.203+.102*i;
    for(let row=0;row<3;row++){
      const v=1.961+row*2.477,y=q.grade(u,v);
      q.box(u,v,.105,2.269,.148+i*.053,y-.045,'#a59e8e');
      q.box(u,v,.108,2.27,.019,y+.102+i*.053,cream);
      if(row<2)q.box(u,v+1.24,.105,.218,.168+i*.053,y-.045,'#acac9c');
      if(i%3!==1){
        for(let n=0;n<8;n++){
          const pos=v-.934+n*.266;
          q.box(u,pos,.078,.185,.03,y+.12+i*.053,row%2?blue:red);
          q.box(u+.035,pos,.014,.185,.097,y+.143+i*.053,row%2?blue:red);
        }
      }
    }
    if(i%3===0)yield;
  }
  const admin=sub(-3.648,-3.571);
  const roof=building(art,admin,5.052,1.236,.771,'#c2b699','PJR STADIUM');
  admin.box(0,0,4.874,.759,.094,roof,'#949c90');
  for(let i=0;i<6;i++)admin.box(-1.94+.747*i,0,.631,.51,.027,roof+.09,'#637988','metal');
  walk(art,[at(-3.64,-2.93),at(-3.64,-1.89)],.46);
  walk(art,[at(-3.64,-4.168),at(-3.64,-5.22)],.44);
  const hall=sub(2.811,-2.554);
  const top=building(art,hall,4.042,4.081,1.068,'#c9c9ae','BADMINTON');
  const shell=(u:number,v:number)=>hall.point(u,v,top+.385*(1-u*u/4.333));
  for(let j=0;j<16;j++){
    const a=-2.081+j*.26,b=a+.26;
    art.surface([shell(a,-2.099),shell(a,2.099),shell(b,2.099),shell(b,-2.099)],j<4?'#8eabb5':'#d5dcd8','metal');
    for(const side of [-1,1]){
      const v=side*2.042;
      art.surface([shell(a,v),shell(b,v),hall.point(b,v,top),hall.point(a,v,top)],'#b3c6c3');
    }
    for(let k=-3;k<=3;k++)art.beam(shell(a,k*.641),shell(b,k*.641),.013,'#a8b7b9');
    if(j%5===0)yield;
  }
  for(const s of [-1,1]){
    hall.box(0,s*2.216,1.5,.362,.052,top-.551,blue);
    art.uplight(...hall.at(.787,2.279*s),2.21,3.8);
  }
  building(art,sub(3.318,3.578),1.986,1.257,.533,'#cfba96','');
  // Northeast training grounds and two blue hard courts.
  for(const u of [6.392,7.873]){
    const court=sub(u,-6.868,-.205);
    netCourt(art,court,game,true);
    yield* fence(art,closed(court.rectangle(0,0,1.393,2.95)),.35);
  }
  const clay=sub(2.835,-7.851);
  art.grade(clay.rectangle(0,0,4.053,2.404),.092,'#c49362');
  for(const s of [-1,1]){
    const net=sub(2.835+s*.941,-7.851,Math.PI/2);
    art.path(closed(net.rectangle(0,0,.872,1.776)),.018,.105,chalk);
    net.box(0,0,.978,.011,.077,net.grade(0,0)+.265,'#77776c');
    for(const end of [-1,1]){
      net.box(end*.48,0,.022,.022,.259,net.grade(end*.48,0)+.095,iron);
    }
    game.rally(net,.57,.205);
  }
  yield;
  const basket=sub(-1.35,9.126,Math.PI/2);
  art.grade(basket.rectangle(0,0,1.623,3.193),.08,'#809388');
  art.path(closed(basket.rectangle(0,0,1.486,2.797)),.019,.106,chalk);
  art.path([basket.at(-.733,0),basket.at(.733,0)],.018,.108,chalk);
  art.path(closed(oval(...basket.at(0,0),.177,.177,20)),.014,.11,chalk);
  for(const s of [-1,1]){
    const y=basket.grade(0,s*1.41);
    basket.box(0,s*1.426,.024,.023,.424,y,iron);
    basket.box(0,s*1.384,.187,.021,.114,y+.386,cream);
    basket.box(0,s*1.336,.068,.064,.015,y+.398,red);
    art.path(closed(basket.rectangle(0,1.111*s,.48,.57)),.014,.111,chalk);
    for(const u of [-.24,.219])game.athlete(basket,u,s*.792,u>0?red:blue,.135,.11,1.69);
  }
  const rink=sub(7.217,.603,-.861);
  const loop:Ring=[];
  for(const side of [-1,1])for(let i=0;i<=12;i++){
    const t=(i/12-.5)*Math.PI;
    loop.push(rink.at(side*(1.588+.774*Math.cos(t)),side*.774*Math.sin(t)));
  }
  art.grade(loop,.079,'#cbcbb9');
  art.path(closed(loop),.058,.101,red);
  walkers(art,[
    {path:track,count:14,speed:.273,offset:.097,closed:true,fixedPace:true},
    {path:loop.map(([x,z])=>[x*.82+at(7.217,.603)[0]*.18,z*.82+at(7.217,.603)[1]*.18]),
      count:5,speed:.413,offset:.084,closed:true,fixedPace:true},
    {path:[at(3.37,.741),at(3.37,2.831)],count:2,speed:.117,offset:.082},
    {path:[at(-3.64,-4.28),at(-3.64,-5.16)],count:1,speed:.105,offset:.138},
    ...[1,4,7].map(i=>({path:local(q,[[.203+.102*i,.945],[.203+.102*i,7.897]]),
      count:1,speed:.084+i*.007,offset:.134+i*.053})),
  ]);
  for(const [u,v] of [[5.973,3.087],[8.946,-1.76],[.478,8.91],[5.754,-8.173]])poleLight(art,...at(u,v),1.104);
  for(const route of [
    [[1.99,3.52],[2.36,3.52]],[[3.37,.68],[3.37,2.93]],[[4.19,3.59],[4.875,3.548],[5.754,2.459]],
    [[5.746,-1.299],[7.327,-3.572],[7.282,-5.482]],[[.826,-5.724],[.826,-6.557]],
    [[-1.993,8.106],[-1.998,8.453]],[[1.39,7.055],[1.348,9.253],[.173,9.232]],
    [[-1.526,-4.122],[-1.526,-5.282]],
  ] as Ring[])walk(art,local(q,route),.197,'#cbb18e',.074);
  art.grade(q.rectangle(-4.475,-4.716,4.75,.679),.059,'#b0a48c');
  for(let i=0;i<16;i++)art.path([at(-6.781+i*.294,-4.998),at(-6.781+i*.294,-4.486)],.018,.076,cream);
  for(const [u,v] of [[-6.85,-3.97],[-.877,-4.774],[1.897,4.818],[5.914,-3.813],[3.97,2.01],[2.193,7.471]])poleLight(art,...at(u,v),.523);
  for(const planted of [
    [[-7.813,-7.961],[-5.069,-8.25],[-1.389,-9.236]],[[2.938,8.543],[4.773,7.518],[6.534,5.105],[8.427,3.287]],
    [[8.645,-4.583],[8.954,-2.991]],[[3.236,5.66],[4.766,5.862],[5.763,4.546]],
    [[-2.41,-6.536],[-1.157,-6.579],[-.72,-7.686]],
  ] as Ring[]){
    const grove:Ring=[];
    along(local(q,planted),.968,(point,heading,i)=>grove.push([point[0]+Math.sin(i*3)*.168,point[1]+Math.cos(heading)*.084]));
    trees(art,grove,1.182);
    yield;
  }
  for(let i=0;i<7;i++)motorbike(art,at(-6.418+i*.188,-4.719),q.turn+.36,i%2?red:iron,.046);
  for(const line of [
    [[-8.46,-5.76],[-8.41,7.618]],[[-7.976,8.411],[-3.578,9.799]],
    [[-7.613,-2.49],[-4.513,-2.493]],[[-2.859,-2.433],[-.73,-2.467]],
    [[2.67,9.838],[6.188,6.097],[9.689,2.915]],[[9.531,1.714],[9.297,-7.717]],
    [[1.955,4.745],[4.77,4.844]],[[5.024,2.956],[3.913,1.114]],[[2.385,6.22],[2.414,9.075]],
  ] as Ring[]){
    const lane:Ring=[];
    along(local(q,line),.833,p=>lane.push(p));
    trees(art,lane,1.016);
    yield;
  }
}

function trafficSignal(art:SiteArt,q:Yard,u:number,v:number,turn:number,go:boolean){
  const post=yard(art,...q.at(u,v),turn),y=post.grade(0,0)+.097;
  post.box(0,0,.019,.019,.251,y,iron);
  post.box(0,0,.065,.052,.154,y+.187,'#364346');
  for(let i=0;i<3;i++){
    const bright=go?i===0:i===2;
    art.cylinder(...post.at(0,.037),.01,.021,y+.211+i*.051,iron,7);
    post.box(0,.034,.034,.017,.032,y+.198+i*.051,bright?(go?'#4dc876':'#ef4836'):'#646652',bright?'lamp':'solid');
    post.box(0,.04,.052,.051,.009,y+.231+i*.051,iron);
  }
}

function* trafficPark(art:SiteArt){
  // OSM way 253460280. The teaching block occupies the short arm of
  // the L. The training road is internal, separated from the highway.
  const rim:Ring=[[986.855,489.4],[986.457,489.4],[986.034,483.909],[989.995,483.768],
    [990.008,485.341],[988.18,485.347],[988.071,489.4],[987.5,489.4]];
  art.grade(rim,.063,'#8fa16c');
  yield* fence(art,rim);
  gateway(art,rim[0],rim.at(-1)!,'TRAFFIC PARK');
  walk(art,[[987.177,489.706],[987.177,488.84]],.327);
  building(art,yard(art,989.211,484.367,-.021),1.372,.926,.741,'#c9b68e','ROAD SAFETY');
  building(art,yard(art,986.582,484.378,-.047),.409,.56,.339,'#dec48d','');
  walk(art,[[986.597,484.657],[986.631,485.074],[987.463,485.086],[989.223,485.072],[989.223,484.816]],.212);
  const q=yard(art,987.143,487.239,-.048);
  const loop=local(q,[[-.604,-1.281],[-.604,1.272],[-.487,1.491],[-.283,1.607],[.316,1.607],
    [.542,1.486],[.629,1.269],[.629,-1.262],[.552,-1.493],[.312,-1.631],[-.247,-1.631],[-.48,-1.532]]);
  const road=(line:Ring)=>{
    art.path(line,.283,.084,cream);
    art.path(line,.237,.097,'#586564');
    along(line,.214,([x,z],t)=>{
      const p=yard(art,x,z,t);
      art.path([p.at(-.049,0),p.at(.049,0)],.013,.104,chalk);
    });
  };
  road(closed(loop));
  road([q.at(-.607,-.168),q.at(.63,-.168)]);
  road([q.at(0,-1.629),q.at(0,1.606)]);
  for(const side of [-1,1]){
    for(let i=-2;i<=2;i++){
      art.path([q.at(i*.039,-.168+side*.213),q.at(i*.039,-.168+side*.327)],.02,.116,chalk);
    }
    trafficSignal(art,q,side*.173,-.168+side*.19,side===1?0:Math.PI/2,side===1);
    for(const v of [-.96,.738]){
      const patch=q.at(side*.31,v);
      art.grade(oval(...patch,.134,.357,16,q.angle),.112,'#689254');
      art.rock(...patch,.115,.077,art.floor(...patch)+.129,'#4c7546');
    }
    const sign=yard(art,...q.at(-.292*side,1.116*side),side*.9),base=sign.grade(0,0)+.072;
    sign.box(0,0,.011,.011,.159,base,iron);
    if(side===1){
      sign.box(0,0,.102,.039,.091,base+.15,red);
      word(walls(art,sign.rectangle(0,0,.102,.039))[2],'STOP',.5,base+.196,.005,cream,false,.005);
    }else{
      art.surface([sign.point(-.065,0,base+.155),sign.point(0,0,base+.267),sign.point(.065,0,base+.155)],gold);
      sign.box(0,0,.018,.014,.051,base+.169,iron);
    }
  }
  yield;
  trainingCarts(art,loop);
  walkers(art,[
    {path:[[986.694,485.074],[989.203,485.072]],count:3,speed:.098,offset:.134},
    {path:[[987.177,489.57],[987.177,489.061]],count:1,speed:.086,offset:.134},
  ]);
  trees(art,[[987.153,484.379],[987.847,484.453],[988.277,484.432],[986.366,485.567],[986.548,489.081],[987.903,488.962]],.833);
  for(const [x,z] of [[986.763,485.363],[988.366,485.211],[987.873,489.213]])poleLight(art,x,z,.448);
}

function playArea(art:SiteArt,q:Yard){
  art.grade(q.rectangle(0,0,1.84,1.065),.087,'#dabb83');
  // Double swings with braced legs and suspended seats.
  const y=q.grade(-.4,0)+.095;
  for(const x of [-.825,-.066])for(const side of [-1,1]){
    art.beam(q.point(x,.194*side,y),q.point(x,0,y+.319),.022,blue);
  }
  q.box(-.447,0,.81,.025,.027,y+.302,gold);
  for(const x of [-.636,-.254]){
    for(const side of [-1,1])art.beam(q.point(x+.056*side,0,y+.301),q.point(x+.056*side,.05,y+.067),.006,iron);
    q.box(x,.05,.136,.084,.016,y+.059,red);
  }
  const top=q.grade(.436,-.293)+.343;
  for(const u of [.335,.537]){
    art.beam(q.point(u,-.432,y),q.point(u,-.212,top),.016,iron);
    if(u===.335)for(let i=0;i<5;i++)q.box(.436,-.429+i*.047,.207,.019,.013,y+.05*i,gold);
    art.beam(q.point(u,-.212,top+.032),q.point(u,.314,y+.056),.024,gold);
  }
  art.surface([q.point(.331,-.219,top),q.point(.541,-.219,top),
    q.point(.541,.33,y+.022),q.point(.331,.33,y+.022)],red);
}

function* padmarao(art:SiteArt){
  // The main park at Walker Town is west of the smaller neighbourhood
  // garden. Follow the two sloping road edges instead of boxing the block.
  const rim:Ring=[[446.069,-228.432],[446.045,-231.592],[452.141,-230.724],
    [452.321,-224.185],[446.126,-224.509],[446.071,-227.623]];
  art.grade(rim,.069,'#8fa869');
  yield* fence(art,rim);
  gateway(art,rim[0],rim.at(-1)!,'PADMARAO PARK');
  const loop:Ring=[[446.763,-228.03],[446.765,-230.224],[447.183,-230.786],[447.853,-230.88],
    [450.983,-230.361],[451.574,-229.818],[451.761,-225.651],[451.38,-224.993],
    [450.659,-224.792],[447.116,-225.054],[446.708,-225.492]];
  walk(art,closed(loop),.248,'#caab7c');
  litWalk(art,closed(loop),2.236,-.234);
  const circle=oval(448.387,-228.001,.825,.779,32);
  walk(art,closed(circle),.245,'#d7b98a');
  for(const line of [
    [[445.943,-228.04],[447.577,-228.001]],[[448.427,-228.77],[448.465,-230.774]],
    [[449.207,-228.001],[450.555,-228.399],[451.635,-228.352]],
    [[448.375,-227.22],[448.555,-226.245],[449.887,-225.379],[450.064,-224.838]],
  ] as Ring[])walk(art,line,.184,'#cbaf89',.136);
  art.grade(oval(448.387,-228.001,.633,.602,24),.106,'#637f4d');
  trees(art,[[448.386,-228.007]],1.275);
  along(closed(oval(448.387,-228.001,.569,.528,24)),.108,([x,z],_,i)=>{
    art.rock(x,z,.074,.079,art.floor(x,z)+.103,i%4===0?'#df9955':'#4d743e');
  });
  building(art,yard(art,446.357,-229.146,Math.PI/2),.761,.284,.317,'#ad9374','');
  netCourt(art,yard(art,450.461,-229.391,Math.PI/2),practice(art));
  playArea(art,yard(art,450.365,-226.454,-.073));
  yield;
  // The exercise loop has paired air walkers and shoulder wheels.
  const gym=yard(art,447.538,-226.318,.093);
  art.grade(gym.rectangle(0,0,.89,1.539),.096,'#c9ae85');
  for(let i=0;i<3;i++){
    const v=(i-1)*.481,y=gym.grade(0,v)+.096;
    gym.box(0,v,.027,.027,.234,y,iron);
    for(const s of [-1,1]){
      gym.box(s*.121,v,.245,.019,.02,y+.196,blue);
      const tip=gym.at(s*.208,v);
      if(i===2)art.cylinder(...tip,.073,.017,y+.21,gold,11);
      else{
        art.beam(gym.point(s*.208,v,y+.197),gym.point(s*.193,v+s*.06,y+.034),.017,blue);
        gym.box(s*.191,v+s*.061,.07,.115,.015,y+.026,gold);
      }
    }
  }
  for(const [x,z,t] of [[447.073,-228.631,1.57],[449.455,-227.5,.942],[450.187,-225.182,0],[447.642,-230.521,0]])bench(art,x,z,t);
  for(const grove of [
    [[446.281,-230.207],[446.487,-231.122],[447.263,-231.163],[448.417,-230.999],[449.614,-230.853],[450.72,-230.58],[451.651,-230.411]],
    [[446.364,-227.099],[446.342,-226.253],[446.371,-225.012],[447.668,-224.772],[448.727,-224.752],[449.727,-224.586],[451.345,-224.498]],
    [[447.482,-229.332],[447.648,-229.969],[449.067,-229.979],[449.203,-228.907],[449.006,-226.856],[448.193,-225.651]],
    [[451.932,-229.605],[452.016,-228.627],[451.995,-227.354],[451.995,-226.137],[452.031,-225.166],[450.767,-227.549]],
  ] as Ring[]){trees(art,grove,1.105);yield;}
  for(const bed of [
    [[447.311,-228.723],[447.084,-229.655],[447.563,-230.22]],
    [[448.882,-229.081],[448.806,-229.904],[449.128,-230.302]],
    [[449.545,-227.625],[450.616,-227.739],[451.203,-227.664]],
    [[448.083,-226.541],[448.282,-225.659],[449.113,-225.351]],
  ] as Ring[]){
    along(bed,.108,([x,z],_,i)=>art.rock(x,z,.092,.124,art.floor(x,z)+.105,i%6===1?'#d88657':'#508048',i,'canopy'));
  }
  const garden:Ring=[[462.811,-230.593],[464.607,-227.627],[460.922,-226.733],
    [460.288,-231.071],[462.207,-231.591],[462.522,-231.112]];
  art.grade(garden,.071,'#8ba16d');
  yield* fence(art,garden,.186);
  gateway(art,garden[0],garden.at(-1)!,'PARK');
  const path:Ring=[[462.395,-230.694],[463.943,-227.861],[461.225,-227.178],[460.734,-230.717],[462.041,-231.098]];
  walk(art,closed(path),.17);
  walk(art,[path[0],[462.842,-230.942]],.192);
  building(art,yard(art,461.434,-229.351,-.171),.538,.931,.352,'#c6a575','');
  trees(art,[[461.477,-230.368],[462.25,-229.681],[462.825,-228.886],[463.603,-227.635],[461.614,-227.667]],.89);
  bench(art,462.296,-228.041,-.21);
  walkers(art,[
    {path:loop,count:11,speed:.129,offset:.139,closed:true,fixedPace:true},
    {path:circle,count:3,speed:.112,offset:.139,closed:true,fixedPace:true},
    {path,count:4,speed:.117,offset:.136,closed:true,fixedPace:true},
  ]);
}

export const recreationDistrictBuilders:Record<RecreationDistrictKey,(art:SiteArt)=>Generator<void>>={
  'recreation-district:pjr':stadium,
  'recreation-district:traffic':trafficPark,
  'recreation-district:padmarao':padmarao,
};
