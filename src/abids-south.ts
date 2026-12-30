import {ucoMark} from './uco-mark';
import {facadeMark,roofEdge,walls,type Wall} from './hitec-facade';
import type {SiteArt,Ring} from './site-model-kit';
import type {MapPoint} from './transit-data';

// Local axes follow the entrance drive rather than the old parcel polygon.
// Keep both arms of the internal lane and the lane to the west unobstructed.
const turn=.18;
const lane=(u:number,v:number):MapPoint=>[99.65+u*Math.cos(turn)-v*Math.sin(turn),156.82+u*Math.sin(turn)+v*Math.cos(turn)];
const street=(x:number,z:number):MapPoint=>[x,z];
type Axis=typeof lane;
const ivory='#f8eddb',slate='#414b50',teal='#2d5863',glass='#194454',ochre='#c89865';
function rect(at:Axis,x:number,z:number,r:number,b:number){
  return [at(x,z),at(r,z),at(r,b),at(x,b)];
}
function building(art:SiteArt,ring:Ring,h:number,color:string,roof='#dacbb7'){
  const y=art.floor(...ring[0]),top=y+h;
  art.prism(ring,y-.06,h+.06,color,roof);
  roofEdge(art,ring,top+.022,ivory,.05);
  return {y,top,faces:walls(art,ring)};
}
function bays(f:Wall,y:number,floors:number,count:number,rise:number){
  for(let j=0;j<floors;j++){
    const b=y+j*rise;
    for(let i=0;i<count;i++){
      f.panel((i+.16)/count,(i+.84)/count,b+.105,b+rise-.062,teal,'glass');
      if((i+3*j)%5===1)f.panel((i+.16)/count,(i+.84)/count,b+.105,b+rise-.062,'#ffd69e','window-light',.017);
      f.panel((i+.49)/count,(i+.51)/count,b+.105,b+rise-.062,ivory,'solid',.014);
    }
    f.ledge(0,1,b+rise-.036,b+rise,.036,ivory);
  }
}
function display(f:Wall,y:number,n:number){
  for(let i=0;i<n;i++){
    const left=(i+.04)/n,right=(i+.96)/n;
    f.panel(left,right,y+.036,y+.356,glass,'glass');
    if(i===Math.floor(n/2))continue;
    f.panel(left,right,y+.065,y+.13,'#b97951','solid',.017);
    f.panel(left,right,y+.28,y+.292,'#f8d392','lamp',.017);
  }
  f.ledge(.01,.99,y+.013,y+.035,.092,'#d9c4a5');
}
function sign(f:Wall,text:string,y:number,color:string,ink:string,t=.5,w=.96,h=.18,logo?:string|null){
  f.ledge(t-w/2,t+w/2,y-h/2,y+h/2,.063,color);
  facadeMark(f,text,t,y,w*f.length*.91,h*.84,.072,ink,true,logo);
}
function fence(art:SiteArt,a:MapPoint,b:MapPoint,iron=false){
  const x=art.floor(...a),z=art.floor(...b),n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/(iron?.109:1.17));
  const line=(h:number,w:number,color:string,depth:number)=>{
    const steps=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.6));
    for(let i=0;i<steps;i++){
      const t=(i+.5)/steps;
      art.box(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.hypot(a[0]-b[0],a[1]-b[1])/steps,w,depth,
        x+(z-x)*t+h-depth*.5,color,Math.atan2(a[1]-b[1],b[0]-a[0]),'solid');
    }
  };
  line(iron?.049:.103,.052,'#c8b598',iron?.113:.219);
  line(.216,.06,iron?slate:ivory,.029);
  for(let i=0;i<n;i++){
    const t=i/n,r=iron?.018:.075;
    art.box(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,r,r,.245,x+(z-x)*t,iron?slate:ivory,-turn);
  }
}
function apartment(art:SiteArt,u:number,v:number,r:number,b:number,tint:string,n:number,east:boolean){
  const {faces,y,top}=building(art,rect(lane,u,v,r,b),n*.31,tint);
  const front=east?1:3;
  for(const [i,f] of faces.entries()){
    const count=Math.max(2,Math.round(f.length/.49));
    bays(f,y,n,count,.31);
    if(i!==front)continue;
    for(let j=1;j<n;j++){
      const base=y+j*.31;
      f.ledge(.025,.975,base,base+.025,.126,ivory);
      f.panel(.025,.975,base+.026,base+.088,tint,'solid',.12);
      f.panel(.025,.975,base+.089,base+.104,ivory,'solid',.122);
      for(let k=0;k<=count;k+=2)f.ledge(.03+.9*k/count,.054+.9*k/count,base+.104,base+.31,.118,ivory);
    }
    f.panel(.41,.59,y+.02,y+.253,slate,'solid',.041);
    f.ledge(.36,.64,y+.252,y+.281,.148,'#896d56');
  }
  art.box(...lane(u+.34,v+.36),.48,.45,.22,top,tint,-turn);
  for(let i=0;i<2;i++)art.cylinder(...lane(r-.27,b-.28-i*.26),.109,.171,top,slate,10);
  for(let i=0;i<3;i++)art.box(...lane((u+r)/2,(v+b)*.5+i*.135),.51,.123,.031,top+.012,'#42606c',-turn);
}

export function* drawChiragLane(art:SiteArt){
  // Recess the north-east corner where the street bends. The entrance and
  // prayer hall are the only breaks in the perimeter facing the public road.
  const corners=[lane(-.21,-.56),lane(-.21,-2.7),lane(-.48,-4.14),lane(-7.94,-4.14),
    lane(-7.94,10.47),lane(-.21,10.47),lane(-.21,9.29),lane(-.21,8.06),lane(-.21,.56)];
  for(let i=1;i<corners.length;i++)if(i!==7)fence(art,corners[i-1],corners[i],i===6||i===8);
  for(const [u,v,r,b] of [[-7.9,-4.1,-4.73,-.43],[-7.9,.5,-5.09,5.89],[-3.72,-4.07,-.57,-.49],[-3.66,.48,-.27,5.89]]){
    art.grade(rect(lane,u,v,r,b),.036,'#d9c9ae');
  }
  apartment(art,-7.75,-3.87,-5.91,-.79,'#bdcc88',5,true);
  apartment(art,-7.68,.82,-6.33,3.04,'#dfb59a',4,true);
  apartment(art,-7.68,3.33,-6.39,5.69,'#f0d397',4,true);
  yield;
  apartment(art,-3.26,-3.93,-1.64,-.94,'#ebc992',4,false);
  apartment(art,-3.23,.91,-1.71,2.74,'#b1caad',4,false);
  apartment(art,-3.32,3.09,-1.53,5.57,'#e5b6a5',4,false);
  for(const [u,v,n] of [[-5.46,-3.24,8],[-5.75,1.11,13],[-3.596,1.08,7]]){
    for(let i=0;i<n;i++){
      const z=v+i*.33;
      art.path([lane(u-.26,z),lane(u+.26,z)],.011,.052,ivory);
      if(i%5!==3&&i<n-1)art.parkVehicle('car',...lane(u,z+.161),turn+(i%2)*Math.PI,.423,.057);
    }
  }
  for(const [u,v] of [[-5.31,-.75],[-5.62,.77],[-5.94,5.55],[-3.72,4.96],[-3.54,-3.55],[-1.29,.88],[-1.31,-.92]]){
    art.tree(...lane(u,v),.81,'#548044',false,'canopy');
  }
  yield;
  // Shade the court margins while leaving the parking strips and
  // east-west thoroughfare clear.
  for(const u of [-7.36,-6.48,-5.51,-3.29,-2.53,-1.86]){
    const x=u< -4?u:u+.11;
    art.grade(rect(lane,x-.28,5.975,x+.28,6.315),.053,'#91a15c');
    art.tree(...lane(x,6.14),.69+(u+8)*.052,'#557f42',false,'canopy');
  }
  for(const z of [-2.85,-1.89,1.3,2.11,3.55,4.78]){
    art.tree(...lane(-5.04,z),.68,'#688e4d',false,'canopy');
  }
  // Retain the separate apartment to the west, set back from the wall.
  apartment(art,-9.62,-.16,-8.25,1.98,'#d9b690',5,true);
  // The bakery and fruit shop open directly to the lane outside the gates.
  for(const [v,b,title,bg] of [[-3.66,-2.14,'ALFA BAKERY','#885031'],[-2.04,-.66,'GENERAL STORE','#476a55'],
    [.72,3.47,'','#b68d69'],[3.57,5.01,'SHAHNAWAZ FRUITS','#256249'],[5.09,5.91,'GUJARAT HOUSE','#876e58']] as const){
    const {faces,y}=building(art,rect(lane,-1.18,v,-.35,b),1.18,v>3?'#d79d93':'#e9d6ae');
    const f=faces[1];
    display(f,y,4);bays(f,y+.56,2,4,.31);
    if(title)sign(f,title,y+.455,bg,ivory,.5,.99,.177,null);
    f.ledge(0,1,y+.332,y+.357,.136,bg);
    if(v>3&&v<5)for(let i=0;i<5;i++){
      art.box(...lane(-.166,v+.18+i*.226),.124,.207,.092,y+.037,'#934830',-turn);
      art.box(...lane(-.166,v+.18+i*.226),.112,.201,.021,y+.129,i%2?'#a0ad3a':'#f39821',-turn);
    }
  }
  const y=art.floor(...lane(-.14,0));
  for(const side of [-1,1]){
    art.box(...lane(-.2,side*.567),.136,.118,.617,y,'#af8963',-turn);
    art.box(...lane(-.68,side*.536),.853,.027,.26,y,slate,-turn);
  }
  const beam=rect(lane,-.263,-.612,-.129,.612);
  art.prism(beam,y+.508,.181,ivory);
  facadeMark(walls(art,beam)[1],'KARIMABAD CO-OPERATIVE HOUSING SOCIETY',.5,y+.598,1.18,.147,.008,'#a42e23',false,null);
  yield;
  // White Jamatkhana with a separate screened court, paired domes and solar roof.
  const court=rect(lane,-7.89,6.04,-.24,10.42);
  art.grade(court,.042,'#e6d9bf');
  for(const v of [8.06,9.29]){
    const p=lane(-.21,v),g=art.floor(...p);
    art.box(...p,.155,.155,.42,g,slate,-turn);
    art.cylinder(...p,.098,.092,g+.42,ivory,8,.047);
  }
  for(const [a,b] of [[6.26,7.89],[9.47,10.22]]){
    art.grade(rect(lane,-2.49,a,-.36,b),.061,'#80a057');
    for(let i=0;i<3;i++)art.tree(...lane(-.72-i*.68,(a+b)*.5),.9+i*.12,'#426942',false,'canopy');
  }
  for(const offset of [-.25,.25]){
    art.path([lane(-2.58,8.36+offset),lane(-1.1,8.67+offset),lane(-.24,8.67+offset)],.02,.058,'#bc9c73');
  }
  const hall=building(art,rect(lane,-7.54,6.42,-3.14,10.06),1.46,'#f2ebdd','#fef8e8');
  for(const f of hall.faces){
    const n=9;
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      f.panel(t-.033,t+.033,hall.y+.163,hall.top-.185,teal,'glass');
      f.ledge(t-.047,t-.033,hall.y+.088,hall.top-.094,.086,ivory);
    }
    f.ledge(0,1,hall.top-.12,hall.top,.12,ivory);
  }
  for(const v of [7.51,8.96]){
    const p=lane(-3.74,v);
    art.cylinder(...p,.37,.138,hall.top,ivory,16);
    art.dome(...p,.339,.244,hall.top+.138,'#fff8ef',false);
  }
  for(let i=0;i<6;i++)for(let k=0;k<3;k++)
    art.box(...lane(-6.78+k*.864,7.01+i*.467),.821,.411,.028,hall.top+.022,'#506578',-turn,'metal');
  const entry=hall.faces[1];
  entry.panel(.391,.609,hall.y+.134,hall.y+.482,'#4d3930','solid',.094);
  entry.ledge(.282,.718,hall.y+.48,hall.y+.543,.48,ivory);
  for(let i=0;i<4;i++)art.box(...lane(-3.01+i*.094,8.26),.096,1.51,.12-i*.026,hall.y+.042,'#d1bca2',-turn);
  for(const v of [7.59,8.91])art.cylinder(...lane(-2.74,v),.042,.444,hall.y+.047,ivory,8);
}

// Lettering is drawn on the shared sign sheet, never as another wall plane.
function hollywood(g:CanvasRenderingContext2D,w:number){
  g.scale(w/8,1);
  g.lineWidth=.055;g.strokeStyle='#48464a';g.fillStyle='#fffdf4';
  g.font='900 .96px Arial';g.textAlign='left';
  g.strokeText('Hollywood',.04,.8,4.2);g.fillText('Hollywood',.04,.8,4.2);
  g.fillRect(.06,.85,1.36,.059);g.fillRect(1.95,.85,2.29,.059);
  g.fillStyle='#af251e';g.font='900 .65px Georgia';g.fillText('FOOTWEAR',4.36,.79,3.57);
}
function clock(g:CanvasRenderingContext2D,w:number){
  g.translate(w/2,0);g.strokeStyle=g.fillStyle='#302f31';g.lineWidth=.044;
  g.beginPath();g.arc(0,.315,.264,.1,Math.PI*2-.15);g.stroke();
  g.beginPath();g.moveTo(.07,.15);g.lineTo(-.11,.31);g.lineTo(.09,.48);g.stroke();
  g.font='bold .37px Georgia';g.textAlign='center';g.fillText('K W C',0,.949,w*.97);
}
export function* drawHollywood(art:SiteArt){
  // The building turns into Tilak Road. Keep the windbreak and shop steps
  // behind the bend, well off the through carriageway.
  const outline:Ring=[[121.23,163.88],[126.04,163.88],[126.04,164.94],[126.85,164.94],
    [126.85,168.12],[121.89,168.12],[121.55,167.96],[121.36,167.66]];
  const {y,top,faces}=building(art,outline,1.38,'#ccbca5');
  const f=faces[7];
  display(f,y,13);
  f.panel(0,1,y+.357,top,'#cfbfaa');
  f.ledge(.348,.559,y+.386,y+.92,.078,'#614939');
  f.panel(.352,.554,y+.03,y+.756,'#29272a','solid',.081);
  sign(f,'ESTD 1946',y+.835,'#6f5242','#fff2b2',.452,.205,.145,null);
  sign(f,'Hollywood Footwear',y+.527,'#bfae96',ivory,.778,.44,.266,null);
  art.signs!.at(-1)!.paintMark=hollywood;
  f.ledge(.56,.997,y+.355,y+.389,.114,'#ad3026');
  // Upper row of seasonal panels, a single dark frame and pale sunshade.
  f.panel(.35,1,y+.941,y+1.18,slate);
  for(let i=0;i<10;i++){
    const u=.36+i*.063;
    f.panel(u,u+.056,y+.956,y+1.16,[ivory,'#b29f87','#9caeaf','#ac7a6e'][i%4],'solid',.018);
    f.panel(u+.008,u+.048,y+.991,y+1.04,i%2?teal:'#745545','solid',.021);
  }
  for(const b of [.55,.831])f.ledge(.005,.345,y+b,y+b+.08,.048,slate);
  sign(f,'KAMAL WATCH CO.',y+.458,'#e4d4b8','#302d28',.175,.337,.18);
  sign(f,'KWC',y+1.141,'#e6d8c3',slate,.177,.172,.408,null);
  art.signs!.at(-1)!.paintMark=clock;
  for(const t of [.046,.299]){
    f.ledge(t-.042,t+.042,y+.945,y+1.348,.042,'#56473b');
    f.panel(t-.037,t+.037,y+.969,y+1.326,'#f2e6d0','solid',.05);
  }
  yield;
  for(const i of [4,5,6]){
    const wall=faces[i];
    display(wall,y,Math.max(1,Math.floor(wall.length/.36)));
    wall.ledge(0,1,y+.367,y+.407,.044,'#ae3023');
    bays(wall,y+.414,2,Math.max(1,Math.floor(wall.length/.46)),.471);
  }
  for(const [x,z,n] of [[123,164.42,5],[125.91,167.24,3]]){
    for(let i=0;i<n;i++)for(let j=0;j<3;j++)
      art.box(x+(i-(n-1)/2)*.506,z+j*.201,.481,.184,.037,top+.012,'#354b5b',0,'metal');
  }
  art.box(124.16,167.19,3.19,1.51,.116,top,'#adb5b3');
  for(let i=0;i<10;i++)art.box(124.16,166.52+i*.147,3.19,.027,.015,top+.116,'#dae0db');
  for(let i=0;i<4;i++)art.parkVehicle('scooter',120.95,164.51+i*.222,.35,.185);
}

export function* drawOrient(art:SiteArt){
  // Keep the mapped service lane open from the street to the back court.
  const north=building(art,rect(street,112.34,166.13,118.73,166.91),1.07,'#d0b493');
  const south=building(art,rect(street,112.34,167.74,118.83,169.78),1.09,'#dcc9b1');
  const rear=building(art,rect(street,112.32,166.99,114.29,167.66),1.05,'#c4ac95');
  display(rear.faces[1],rear.y,3);
  for(const [block,i] of [[north,2],[south,0]] as const){
    display(block.faces[i],block.y,18);
    bays(block.faces[i],block.y+.386,2,12,.331);
    bays(block.faces[3],block.y,3,4,.337);
  }
  const y=north.y;
  const bridge=rect(street,117.57,166.91,118.73,167.74);
  art.prism(bridge,y+.591,.457,'#dbccb7');
  const arch=walls(art,bridge)[1];
  sign(arch,'ORIENT ESTATE',y+.697,'#1d407e',ivory,.5,1,.181,null);
  arch.panel(.063,.937,y+.811,y+.965,slate,'glass');
  const sf=north.faces[1],vf=south.faces[1];
  display(sf,y,3);
  sign(sf,'Samsonite',y+.432,'#1f2022','#ffffff',.5,.99,.17);
  sf.panel(.026,.974,y+.521,y+.837,teal,'glass');
  sign(sf,'LUMOS',y+.967,ivory,'#26695d',.5,.96,.242);
  display(vf,south.y,7);bays(vf,south.y+.57,1,5,.479);
  sign(vf,'OCEAN LUGGAGE MALL',south.y+.72,'#b12429',ivory,.24,.48,.183,null);
  sign(vf,'VIP',south.y+.444,'#fff5e6','#750405',.24,.47,.174);
  vf.panel(.49,.993,south.y+.039,south.y+.8,'#875d45','solid',.053);
  for(let i=0;i<14;i++)vf.panel(.49,.993,south.y+.09+i*.05,south.y+.099+i*.05,'#694e40','solid',.057);
  for(let i=0;i<6;i++){
    const z=167.86+.126*i,h=.105+.032*(i%3),base=art.floor(118.994,z)+.051;
    art.box(118.994,z,.067,.109,h,base,['#287982','#d34737','#d39a27'][i%3]);
    art.box(118.994,z,.027,.054,.024,base+h,slate);
  }
  yield;
  const bank=building(art,[[112.34,164.65],[116.4,165.04],[116.4,165.99],[112.34,165.99]],1.143,'#d3c2aa');
  const f=bank.faces[0];
  display(f,bank.y,13);bays(f,bank.y+.377,2,9,.367);
  sign(f,'UCO BANK',bank.y+.69,'#ffed05','#00609e',.414,.393,.298,null);
  art.signs!.at(-1)!.paintMark=ucoMark;
  for(let i=0;i<6;i++)art.box(113.8+i*.41,165.58,.389,.296,.041,bank.top,'#455e6b',-.091,'metal');
  const corner=building(art,[[116.61,165.06],[118.68,165.26],[118.68,166.03],[116.61,166.03]],.939,'#c6ad92');
  for(const f of corner.faces.slice(0,2)){
    display(f,corner.y,Math.ceil(f.length/.31));bays(f,corner.y+.398,1,Math.ceil(f.length/.42),.53);
  }
  for(let i=0;i<3;i++){
    art.box(113.16+i*1.713,168.94,.86,.738,.215,south.top,'#baa689');
    art.cylinder(113.86+i*1.713,168.94,.126,.183,south.top,slate,9);
  }
}
