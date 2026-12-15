import type { StationBuilder } from './rail-station-models';

type Pair=[number,number];
type Vertex=[number,number,number];
const stone='#bdb8a8',asphalt='#757775',kerb='#e2ddc9',blue='#53778d',iron='#555f5f';

function strip(b:StationBuilder,a:Pair,c:Pair,width:number,lift:number,color:string){
  const dx=c[0]-a[0],dz=c[1]-a[1],scale=width*.5/Math.hypot(dx,dz);
  const edge=([x,z]:Pair,side:number):Vertex=>[x+dz*scale*side,b.ground(x,z)+lift,z-dx*scale*side];
  b.polygon([edge(a,1),edge(c,1),edge(c,-1),edge(a,-1)],color);
}

function wall(b:StationBuilder,path:Pair[],tint?:string){
  const height=tint?.235:.19;
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],length=Math.hypot(u-x,v-z);
    const n=Math.ceil(length/(tint?.29:1.25));
    const point=(j:number,h:number):Vertex=>{
      const a=x+(u-x)*j/n,c=z+(v-z)*j/n;
      return [a,b.ground(a,c)+h,c];
    };
    for(let j=0;j<n;j++){
      b.polygon([point(j,.024),point(j+1,.024),point(j+1,height+.083),point(j,height+.083)],
        tint?(j%2?tint:'#e3e0d3'):'#988e7e');
      if(!tint||j%3===0)b.beam(point(j,.028),point(j,height+.115),tint?.023:.067,tint?iron:stone);
      if(tint)b.beam(point(j+.5,.09),point(j+.5,height+.08),.012,j%2?tint:stone);
    }
    b.beam(point(0,height+.084),point(n,height+.084),tint?.024:.056,tint?iron:stone);
  }
}

function lamp(b:StationBuilder,x:number,z:number){
  const y=b.ground(x,z);
  b.box(x,z,.034,.034,.57,y+.065,iron);
  b.box(x,z,.105,.107,.038,y+.643,iron);
  b.lamp(x,z,y+.62,.092,.085,'gold');
  b.lightCourt(x,z,y+.55,2.8,3.6);
}

function tree(b:StationBuilder,x:number,z:number,r:number){
  const y=b.ground(x,z);
  b.box(x,z,.095,.095,.86*r,y+.045,'#695642');
  const tilt=Math.sin(x*71+z*3);
  b.crown(x,z,y+.11+r*1.14,r,[ '#346039','#446935','#2c593e','#567640','#396740'][Math.abs(Math.round(z*63+x*31))%5]);
  b.crown(x+.45*r*tilt,z+.34*r,y+.11+r*1.53,r*.64,tilt<0?'#4a773e':'#628140');
}

function westGrounds(b:StationBuilder){
  // Shankar Mandal Road, the east station stairs and the diagonal viaduct
  // define three sides of the burial ground. Leave a gate on the road.
  const yard:Pair[]=[[13.88,-24.32],[19.56,-24.32],[19.34,-20.51],[18.52,-16.99],[16.36,-19.02],[13.88,-21.85]];
  b.polygon(yard.map(([x,z])=>[x,b.ground(x,z)+.045,z]),'#9a966e');
  wall(b,[[13.88,-23.16],...yard,[13.88,-22.61]]);
  strip(b,[13.71,-22.89],[19.31,-22.89],.33,.069,'#c4b392');
  strip(b,[16.98,-24.24],[16.98,-19.03],.23,.074,'#c7b998');
  const trees:Pair[]=[[14.6,-23.66],[16.22,-21.46],[18.62,-23.62],[17.7,-19.22],[18.65,-20.38]];
  for(let i=0;i<15;i++)for(let j=0;j<19;j++){
    const x=14.18+i*.345,z=-24+j*.33;
    if(z>Math.min(-22.15+(x-13.88)*1.08,-17.6-(x-18.35)*3.87)||
      Math.abs(z+22.89)<.30||Math.abs(x-16.98)<.28||trees.some(([u,v])=>Math.hypot(x-u,z-v)<.46)||(i*7+j*3)%13===0)continue;
    const y=b.ground(x,z)+.066;
    b.box(x,z,.238,.146,.054,y,(i+j)%3?stone:'#d5cec0');
    b.box(x+.092,z,.035,.126,.106,y+.052,(i+2*j)%3?'#cfcab9':'#888374');
  }
  trees.forEach(([x,z],i)=>tree(b,x,z,.43+i%3*.075));
  // Mixed crowns and understory on each side of the station. Keep the
  // staircase landings, the existing access lane and track centre open.
  const grove=(x:number,z:number,width:number,length:number,ok:(x:number,z:number)=>boolean)=>{
    for(let i=0;i<width;i++)for(let j=0;j<length;j++){
      const a=x+i+.20*Math.sin(8*i+13*j),c=z+j+.21*Math.cos(5*i+j*9);
      if(ok(a,c))tree(b,a,c,.45+.26*(.5+.5*Math.sin(a*53+c*7)));
    }
  };
  grove(20.3,-42.3,11,16,(x,z)=>x<25.6-(z+28)*.43&&x>22.63+(z+27)*.25&&
    (z<-32.7||x<23.15)&&x<27.4-(z+35)*.46&&z>-41.7+.28*(x-24));
  grove(14.45,-40.15,6,16,(x,z)=>x<17.95+(z+31)*.23&&x>14.12&&
    (z<-36.2||z>-28.11||z<-31.2&&z>-33.55)&&z<-25.43&&
    (z>-37.9||x>16.7));
  grove(14.65,-35.56,3,8,(x,z)=>x<16.58&&z>-35.34&&z<-28.41&&
    (z<-34.65||z>-32.93)&&(z<-30.78||z>-29.51));
  grove(21.34,-43.51,6,8,(x,z)=>z<-37.6&&x>21.55&&x<26.42&&(z<-41.45||x>23.4));
  for(const [x,z] of [[14.58,-33.09],[15.22,-33.02],[15.66,-32.97],[14.44,-32.27],
    [14.35,-31.48],[15.08,-30.8],[14.49,-30.52],[15.6,-30.57],[14.63,-29.61]])tree(b,x,z,.36);
  for(const [x,z] of [[16.33,-31.39],[16.1,-32.2],[16.55,-33.08],[15.32,-32.24],[15.23,-31.44],
    [17.15,-31.55],[17.17,-32.41],[17.31,-30.74],[17.51,-29.63],[17.26,-28.53],
    [16.83,-30.96],[16.23,-29.65],[16.01,-28.6]])tree(b,x,z,.42);
  for(const [x,z] of [[11.72,-34.01],[12.1,-32.9],[12.12,-25],[11.93,-24.32],[12.49,-23.14],
    [15.13,-25.52],[16.47,-26.01],[17.93,-25.56],[19.2,-25.81],[19.3,-24.97]])tree(b,x,z,.43);
}

function fuelStop(b:StationBuilder){
  // Behind Alpha Hotel the forecourt tapers north between the viaduct
  // and the bus approach. Keep the road side open along the whole plot.
  const plot:Pair[]=[[24.45,-16.72],[25.22,-19.08],[26.03,-18.94],
    [27.62,-17.88],[28.82,-17.28],[28.79,-16.99],[26.95,-16.82]];
  const roof:Pair[]=[[24.82,-17.05],[25.41,-18.82],[25.97,-18.76],
    [27.72,-17.72],[27.69,-17.25],[26.16,-17.09]];
  const y=b.ground(26,-17.8),blueHP='#1552a5',red='#df362f',white='#faf7ed';
  b.polygon(plot.map(([x,z])=>[x,b.ground(x,z)+.079,z]),'#bcb8ab');
  const surface=(h:number):Vertex[]=>roof.map(([x,z])=>[x,y+h,z]);
  const layers=[surface(.71),surface(.756),surface(.84),surface(.88)];
  b.polygon(layers[0],white);
  b.polygon(layers[3],'#a5afba');
  for(let i=0;i<roof.length;i++){
    const j=(i+1)%roof.length;
    for(const [k,color] of [red,blueHP,white].entries()){
      const a=layers[k],c=layers[k+1];
      b.polygon([a[i],a[j],c[j],c[i]],color);
    }
  }
  for(let i=0;i<10;i++){
    const x=25.48+i*.226;
    b.box(x,-17.57-.04*i,.024,1.02-.078*i,.021,y+.88,'#c7cbd1');
  }
  // Pump islands, hanging hoses and a low service bay by the narrow end.
  for(const [x,z] of [[25.48,-17.63],[26.57,-17.51]]){
    const base=b.ground(x,z)+.081;
    b.box(x,z-.22,.104,.112,y+.71-base,base,white);
    b.box(x,z,.32,.45,.046,base,kerb);
    b.box(x,z,.204,.17,.19,base+.046,blueHP);
    b.box(x,z,.218,.195,.125,base+.236,white);
    b.glass(x,z+.10,.135,.017,.064,base+.268,'#203740');
    b.box(x,z,.225,.21,.029,base+.361,red);
    for(const s of [-1,1]){
      const hose:Vertex=[x+s*.176,base+.105,z+.043];
      b.beam([x+s*.10,base+.315,z],hose,.019,iron);
      b.beam(hose,[x+s*.09,base+.246,z+.084],.018,iron);
      b.box(x+s*.129,z+.18,.032,.032,.129,base+.043,red);
    }
    b.lamp(x,z+.14,y+.68,.32,.097,'gold');
  }
  b.box(27.96,-17.366,.68,.32,.379,y+.06,white);
  b.glass(27.96,-17.20,.52,.024,.162,y+.217,'#4a6d77');
  b.box(27.96,-17.366,.731,.37,.058,y+.432,blueHP);
  b.box(27.96,-17.366,.738,.38,.052,y+.49,white);
  b.lightCourt(26,-17.63,y+.63,3.1,5);
  const px=27.57,pz=-17.067;
  const base=b.ground(px,pz)+.075;
  b.box(px,pz,.081,.08,y+1.04-base,base,blueHP);
  b.box(px,pz,.52,.128,.59,y+1.10,blueHP);
  b.box(px,pz,.52,.129,.067,y+1.035,red);
  // White medallion and red HP monogram on both faces of the roadside pylon.
  for(const s of [-1,1]){
    const badge=(u:number,v:number):Vertex=>[px+s*u,y+1.397+v,pz+s*.069];
    b.polygon(Array.from({length:24},(_,i)=>badge(.226*Math.cos(i*Math.PI/12),.226*Math.sin(i*Math.PI/12))),white);
    for(const [dx,dy,w,h] of [[-.143,0,.04,.198],[-.041,0,.04,.198],[-.092,0,.075,.04],
      [.035,0,.04,.198],[.102,.08,.105,.038],[.102,-.009,.105,.038],[.141,.036,.039,.067]]){
      b.box(px+s*dx,pz+s*.078,w,.012,h,y+1.397+dy-h/2,red);
    }
  }
}

function platformOne(b:StationBuilder){
  const apron:Pair[]=[[15.36,-13.98],[16.71,-15.14],[19.96,-15.13],[22.92,-13.57],[19.30,-6.10],
    [17.13,-4.30],[15.31,-5.55]];
  b.polygon(apron.map(([x,z])=>[x,b.ground(x,z)+.081,z]),asphalt);
  for(let j=0;j<7;j++){
    const z=-12.59+j*.92;
    for(const x of [16.39,18.70])b.paving(x,z,x+.027,z+.52,'#e8d2a0',.102);
    strip(b,[19.45,z],[19.45,z+.41],.031,.105,kerb);
  }
  for(const z of [-13.14,-6.38]){
    for(let i=0;i<7;i++)b.paving(16.52+i*.305,z,16.65+i*.305,z+.28,'#d9d7c8',.108);
  }
  for(const x of [14.46,17.53,20.18])for(const at of [-11.84,-9.67,-7.50])
    b.lightCourt(x,at,.61+b.ground(x,at),3.2,4.8);
  b.polygon([[19.86,-13.89],[20.03,-15.58],[21.70,-16.02],[23.50,-14.53],
    [23.99,-13.99],[23.95,-13.21],[22.74,-13.24],[22.04,-12.75]].map(([x,z])=>[x,b.ground(x,z)+.103,z]),asphalt);
  for(const z of [-12.62,-11.83,-11.04,-10.25,-9.46]){
    const x=20.53-(z+11)*.31;
    strip(b,[x,z],[x-.14,z+.42],.026,.116,kerb);
  }
  for(const [a,c] of [
    [[17.18,-14.27],[17.15,-15.44]],[[20.8,-14.34],[20.73,-15.52]],
    [[16.04,-5.74],[16.04,-3.76]],[[18.41,-5.84],[18.73,-3.46]],
  ] as [Pair,Pair][])strip(b,a,c,.64,.098,asphalt);
  for(const x of [16.62,17.55,18.48]){
    b.paving(x-.097,-12.87,x+.097,-6.67,'#b7b5a7',.116);
    for(let j=0;j<6;j++)b.paving(x+.17,-12.76+1.19*j,x+.72,-12.73+1.19*j,kerb,.107);
    if(x===17.55)continue;
    for(let i=0;i<3;i++){
      const z=-11.98+i*2.13,y=b.ground(x,z);
      for(const at of [z-.72,z+.72])b.box(x,at,.035,.04,.335,y+.111,iron);
      b.box(x,z,.30,1.95,.051,y+.441,i%2?blue:'#819b9d');
      b.box(x,z,.112,1.21,.053,y+.158,stone);
      b.lamp(x,z,y+.415,.065,.62,'gold');
    }
  }
  // Flare the west exit into Station Road and carry the east slip up to the main road.
  strip(b,[17.03,-14.91],[17.86,-15.48],.74,.106,asphalt);
  strip(b,[18.73,-3.46],[18.15,-1.56],.64,.106,asphalt);
  // Angled curb serving the airport and city bus queue on Regimental Bazaar Road.
  strip(b,[22.72,-13.42],[19.36,-6.55],.33,.12,stone);
  for(const [x,z] of [[22.00,-11.81],[21.07,-9.97],[20.17,-8.15],[16.71,-4.49]]){
    const y=b.ground(x,z);
    b.box(x,z,.03,.035,.42,y+.11,iron);
    b.box(x,z,.18,.052,.151,y+.477,blue);
    b.box(x,z,.128,.055,.071,y+.517,kerb);
  }
  wall(b,[[14.36,-13.58],[14.22,-11.02],[14.29,-8.23],[15.53,-8.23]],blue);
  wall(b,[[15.53,-8.23],[15.53,-12.98],[14.98,-13.63]],'#aa5549');
  wall(b,[[12.91,-18.30],[13.03,-14.83],[12.94,-10.33]],blue);
  wall(b,[[13.34,-3.54],[13.41,-2.59],[13.47,-1.16]],'#a0473b');
  wall(b,[[13.48,.42],[13.49,8.93],[13.15,10.16]],blue);
  wall(b,[[10.7,-26.92],[10.7,-21.16]]);
  wall(b,[[10.7,-19.18],[10.7,-11.07]],'#a6554b');
  for(const [a,c] of [[-4.54,-3.66],[-1.19,.43]]){
    b.paving(13.24,a,14.17,c,'#bbb6aa',.123);
    for(const at of [a,c])b.box(13.53,at,.105,.105,.51,b.ground(13.53,at)+.10,iron);
    b.box(13.53,(a+c)/2,.63,c-a+.13,.074,b.ground(13.53,a)+.61,kerb);
  }
  for(const [x,z] of [[16.77,-13.28],[18.37,-13.27],[18.24,-6.56],[15.13,-6.46],[13.62,3.04]])lamp(b,x,z);
  for(const [x,z] of [[15.7,-17.36],[16.55,-16.74],[14.73,-16.73],[14.31,-17.55],[12.25,-15.15],
    [12.31,-16.21],[12.54,-13.96],[11.59,-11.33],[17.84,-4.05],[17.35,-3.87],[17.91,-4.67],
    [17.43,-4.73],[14.14,4.65],[14.08,5.57],[14.03,6.15]])tree(b,x,z,.36);
}

export function buildJunctionGrounds(b:StationBuilder){
  westGrounds(b);
  fuelStop(b);
  platformOne(b);
  wall(b,[[-1.83,-27.91],[-1.8,-20.76],[-1.82,-14.28],[-1.83,-10.16]],blue);
  wall(b,[[-8.84,-1.1],[-8.88,5.33],[-8.89,12.36],[-8.86,19.73],[-8.7,23.65]],'#ac5546');
  wall(b,[[-1.75,14.43],[-1.75,20.94],[-3.22,21.00]],blue);
  for(const [x,z] of [[-2.54,-11.56],[-2.34,-12.32],[-3.23,-11.58],[-3.52,-4.42],[-4.45,-4.69],
    [-2.15,15.2],[-2.12,16.14],[-2.11,17.16],[-2.1,18.31],[-2.3,19.83],[-2.35,20.52]])tree(b,x,z,.32);
  for(const z of [-1.94,2.38,5.28,9.85,13.57,20.48])lamp(b,-7.01,z);
}
