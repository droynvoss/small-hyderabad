import { nexityFront } from './nexity-fronts';
import { nexityBay } from './nexity-shops';
import type { MapPoint } from './transit-data';
import { facadeMark, poleLight, walls, word, type Wall } from './hitec-facade';
import { yard } from './heritage-district-kit';
import type { Point3, Ring, SiteArt } from './site-model-kit';
import { loftAngle, loftCenter, loftSize, type RaidurgVenueKey } from './raidurg-venue-places';
import { octaveWaterCourt } from './knowledge-water-court';

const elixir:Ring=[[-879.18,-310.63],[-876.04,-314.55],[-876.36,-314.80],[-876.07,-315.16],[-877.58,-316.39],[-881.01,-312.12]];
const tower30=nexityBay('nandos').outline;
const paving='#bdb6a6';
const stone='#a6a39a';
const dark='#52615c';
const warm='#f1d49c';

function seat(art:SiteArt,x:number,z:number,y:number,angle:number,w=.61) {
  const f=yard(art,x,z,-angle);
  for(const u of [-w*.32,w*.32])art.box(...f.at(u,0),.06,.17,.095,y,dark,angle,'metal');
  for(const v of [-.064,0,.064])art.box(...f.at(0,v),w,.053,.034,y+.095,'#977b61',angle);
}

function table(art:SiteArt,x:number,z:number,y:number,angle:number,canopy?:string) {
  const f=yard(art,x,z,-angle);
  art.cylinder(x,z,.023,.154,y,dark,7);
  art.cylinder(x,z,.135,.024,y+.154,'#ad9071',12);
  for(const u of [-.2,.2]) {
    art.box(...f.at(u,0),.115,.118,.083,y,'#777570',angle);
    art.box(...f.at(u*1.23,0),.023,.118,.095,y+.064,'#777570',angle);
  }
  if(canopy) {
    art.cylinder(x,z,.012,.34,y+.16,dark,7);
    art.cylinder(x,z,.235,.081,y+.50,canopy,8,.028);
  }
}

function raisedBed(art:SiteArt,x:number,z:number,y:number,angle:number,w:number,d:number,tint='#5c744e') {
  art.box(x,z,w,d,.098,y,stone,angle);
  art.box(x,z,w-.066,d-.066,.027,y+.085,tint,angle,'canopy');
}

function wash(art:SiteArt,x:number,z:number,y:number,range=1.7) {
  art.box(x,z,.105,.072,.036,y,warm,0,'lamp');
  art.glow(x,z,y+.04,range,3.65);
}

function approach(art:SiteArt,points:Ring,w:number) {
  art.path(points,w,.032,stone);
  art.path(points,w-.11,.039,paving);
}

function fascia(face:Wall,a:number,b:number,y:number,name:string,accent:string,base:string,cell:number) {
  face.ledge(a,b,y-.018,y+.19,.071,base);
  word(face,name,(a+b)/2,y+.087,cell,accent,false,.084,'lamp');
  face.panel(a+.014,b-.014,y+.003,y+.015,accent,'lamp',.074);
}

function* quorum(art:SiteArt) {
  const face=walls(art,elixir)[0];
  const y=art.floor(-877.92,-313.47);
  for(const [floor,base,caption] of [[4,2.08,'DISTRICT 150'],[5,2.55,'THE QUORUM'],[6,2.99,'']] as const) {
    const a=.30,b=.935;
    face.ledge(a,b,y+base-.08,y+base+.035,.077,'#6e6c60');
    for(let bay=0;bay<9;bay++) {
      const u=a+(b-a)*bay/9,v=a+(b-a)*(bay+1)/9;
      face.panel(u+.004,v-.004,y+base+.04,y+base+.295,['#52656a','#697773','#4d5c60'][bay%3],'glass',.052);
      face.panel(u+.025,v-.013,y+base+.05,y+base+.166,['#b89165','#937756','#ad8362'][bay%3],'window-light',.060);
      if(bay%3===0) {
        // Recess the light under the sill. A projecting bulb hides the sign
        // one floor below when the camera looks down at the facade.
        const [x,,z]=face.point((u+v)*.5,0,.079);
        art.glow(x,z,y+base-.046,1.33,3.65);
      }
    }
    if(caption)fascia(face,.565,b,y+base+.143,caption,floor===4?'#d5c4a6':'#e5cf9d','#484942',.025);
  }
  yield;
}

// Tower 10's courtyard frontage wraps the corner. Use the tower's own
// plan and grade so the corner glazing meets both sides.
// https://rmz-static.s3.dualstack.ap-south-1.amazonaws.com/chills_386730a290.webp
function* chilis(art:SiteArt) {
  const {outline:tower,start:a,end:b,at:entry}=nexityBay('chilis');
  const [front,side]=walls(art,tower);
  const y=art.floor(...entry(.674,.08));
  const trim='#181d21',woodChair='#5d4936',white='#fffdfa';
  const angle=Math.atan2(front.nx,front.nz);
  const at=(t:number,d:number):MapPoint=>{
    const [x,,z]=front.point(t,0,d);
    return [x,z];
  };
  function windows(wall:Wall,left:number,right:number,bays:number) {
    wall.ledge(left,right,y-.015,y+.716,.046,trim);
    for(let i=0;i<bays;i++){
      const u=left+(right-left)*i/bays,v=left+(right-left)*(i+1)/bays;
      const glass=i%3===0?'#946e4c':'#866a4b';
      wall.panel(u+.0016,v-.0016,y+.035,y+.466,glass,'glass',.053);
      wall.panel(u+.002,v-.002,y+.128,y+.405,i%4===1?'#d09d63':'#b58551','window-light',.057);
      wall.panel(u+.0016,v-.0016,y+.185,y+.212,'#e1d6b8','solid',.061);
    }
    wall.ledge(left,right,y+.466,y+.708,.079,trim);
    wall.ledge(left,right,y+.709,y+.747,.122,'#848782');
    for(let i=0;i<bays;i+=2){
      const t=left+(right-left)*(i+.5)/bays;
      wall.panel(t-.002,t+.002,y+.706,y+.717,white,'lamp',.125);
    }
  }
  windows(front,a,b,14);
  windows(side,0,.238,8);
  facadeMark(side,'chili’s',.094,y+.589,.51,.159,.086,white,true,'CHILIS WORDMARK');
  facadeMark(side,"CHILI'S",.202,y+.589,.21,.21,.086,white,true,"CHILI'S");
  facadeMark(front,'చిల్లీస్',.921,y+.61,.589,.149,.086,white,true,null);
  facadeMark(front,'chili’s',.785,y+.61,.59,.155,.086,white,true,'CHILIS WORDMARK');
  facadeMark(front,'Chili’s pepper',.674,y+.61,.216,.154,.086,white,true,'CHILIS PEPPER');
  for(const t of [.641,.674,.707])front.ledge(t-.003,t+.003,y+.031,y+.462,.071,'#892929');
  front.ledge(.637,.711,y+.418,y+.46,.074,'#892929');
  for(const t of [.668,.68])front.ledge(t-.001,t+.001,y+.117,y+.238,.083,'#d5c3a5');
  yield;
  art.grade([at(a,.004),at(1,.004),at(1,.416),at(a,.416)],.04,'#b6b4a9');
  // Leave the approach beneath the pepper free of tables and planters.
  for(const t of [.606,.761,.853,.94]){
    const [x,z]=at(t,.225),ground=art.floor(x,z)+.044;
    art.cylinder(x,z,.019,.116,ground,trim,8);
    art.cylinder(x,z,.096,.017,ground+.115,'#a8764d',10);
    for(const sign of [-1,1]){
      const pos=at(t+sign*.019,.225);
      art.box(...pos,.081,.106,.072,ground,woodChair,angle);
      art.box(...at(t+sign*.024,.225),.017,.106,.097,ground+.04,woodChair,angle);
    }
    if(t!==.761){
      art.cylinder(x,z,.009,.148,ground+.128,trim,6);
      art.cylinder(x,z,.172,.042,ground+.272,'#f1ecdd',8,.031);
      art.cylinder(x,z,.042,.016,ground+.314,white,8,.012);
    }
    for(const s of [-1,1]){
      const [px,pz]=at(t+s*.012,.363),base=art.floor(px,pz)+.044;
      art.box(px,pz,.175,.074,.086,base,'#28312d',angle);
      art.rock(px,pz,.085,.086,base+.075,s===1?'#496640':'#53743f',t+s);
    }
  }
  const stand=at(.72,.343),base=art.floor(...stand)+.045;
  art.box(...stand,.106,.07,.181,base,'#875c3b',angle);
  art.box(...stand,.128,.089,.016,base+.181,'#523720',angle);
  for(const t of [.767,.874,.942])art.glow(...at(t,.125),y+.47,.86,1.58);
}


const loftBrick=['#a36951','#ad7157','#9d654e'];
const loftSteel='#454747';
const loftGlass=['#41585e','#597479','#4c656a','#698182'];

function loftFrame(art:SiteArt) {
  const f=yard(art,...loftCenter,loftAngle);
  const outline=f.rectangle(0,0,...loftSize);
  return {f,outline,faces:walls(art,outline),y:art.floor(...loftCenter)};
}

function loftArch(art:SiteArt,face:Wall,t:number,w:number,low:number,top:number,index:number) {
  const half=w/(2*face.length),shoulder=top-.12;
  const arch=Array.from({length:9},(_,i)=>{
    const a=Math.PI*i/8;
    return [t-half*Math.cos(a),shoulder+.12*Math.sin(a)] as const;
  });
  const tint=loftGlass[index%loftGlass.length];
  face.panel(t-half,t+half,low,shoulder,tint,'glass',.036);
  art.surface(arch.map(([u,y])=>face.point(u,y,.036)),tint,'glass');
  for(let i=1;i<arch.length;i++) {
    const [a,y]=arch[i-1],[b,z]=arch[i];
    art.beam(face.point(a,y,.040),face.point(b,z,.040),.025,loftSteel);
  }
  for(const edge of [t-half,t+half])face.ledge(edge-.014/face.length,edge+.014/face.length,low,shoulder,.045,loftSteel);
  for(const split of [-.5,0,.5]) {
    const u=t+half*split;
    face.panel(u-.007/face.length,u+.007/face.length,low,shoulder+.12*Math.sqrt(1-split*split),loftSteel,'metal',.049);
  }
  for(let i=1;i<=7;i++) {
    const y=low+(shoulder-low)*i/8,thick=i%3===0?.024:.010;
    face.panel(t-half,t+half,y-thick,y+thick,loftSteel,'metal',.05);
    if((index+i*2)%7===0)face.panel(t-half*.93,t+.34*half,y-thick-.10,y-thick-.015,'#d3ad80','window-light',.047);
  }
}

function loftBalustrade(art:SiteArt,face:Wall,a:number,b:number,low:number,high:number,depth:number) {
  art.beam(face.point(a,high,depth),face.point(b,high,depth),.023,loftSteel);
  const posts=Math.ceil((b-a)*face.length/.093);
  for(let i=0;i<=posts;i++){
    const t=a+(b-a)*i/posts;
    art.beam(face.point(t,low,depth),face.point(t,high,depth),i%5===0?.016:.008,loftSteel);
  }
}

function loftGroundRail(art:SiteArt,points:Ring,height=.24) {
  for(const [index,[x,z]] of points.slice(0,-1).entries()){
    const [u,v]=points[index+1],length=Math.hypot(u-x,v-z);
    const posts=Math.max(1,Math.ceil(length/.115));
    let last:Point3=[x,art.floor(x,z)+height,z];
    for(let i=0;i<=posts;i++){
      const t=i/posts,px=x+(u-x)*t,pz=z+(v-z)*t,ground=art.floor(px,pz);
      const top:Point3=[px,ground+height,pz];
      art.box(px,pz,i%5===0?.031:.017,.024,height-.064,ground+.064,'#8c928a',0,'metal');
      if(i>0){
        art.beam(last,top,.025,'#777d75');
        art.beam([last[0],last[1]-height+.057,last[2]],[px,ground+.057,pz],.077,'#a39f92');
      }
      last=top;
    }
  }
}

function loftGatePier(art:SiteArt,x:number,z:number,angle:number) {
  const y=art.floor(x,z);
  art.box(x,z,.177,.19,.255,y,'#a4a193',angle);
  art.box(x,z,.191,.204,.037,y+.252,'#c4bdac',angle);
  wash(art,x,z,y+.288,1.25);
}

function loftValetCar(art:SiteArt,x:number,z:number,turn:number,color:string) {
  const f=yard(art,x,z,turn),y=art.floor(x,z)+.052;
  f.box(0,0,.418,.181,.073,y+.041,color);
  f.box(.011,0,.219,.157,.062,y+.106,'#587074','glass');
  f.box(.011,0,.153,.139,.016,y+.164,color);
  for(const v of [-.078,.078]){
    for(const u of [-.133,.130])f.box(u,v,.071,.024,.066,y+.026,'#3e403e');
    f.box(.213,v*.74,.009,.038,.018,y+.080,'#e3d6b7');
    f.box(-.213,v*.74,.009,.038,.018,y+.080,'#a36153');
  }
}

function loftArrival(art:SiteArt,f:ReturnType<typeof yard>) {
  art.grade([f.at(-7.17,-2.15),f.at(-6.54,-2.67),f.at(-4.09,-2.18),
    f.at(-4.09,2.15),f.at(-7.10,2.29)],.036,'#b6b0a1');
  const drive:Ring=[f.at(-7.25,-2.65),f.at(-6.50,-2.56),f.at(-5.77,-2.23),f.at(-5.56,-1.88),
    f.at(-5.81,.46),f.at(-6.06,1.37),f.at(-6.51,1.76),f.at(-7.29,1.76)];
  art.path(drive,.70,.045,'#8b908a');
  art.path(drive,.54,.047,'#9a9e95');
  const throughGate:Ring=[f.at(-4.16,-.17),f.at(-5.12,-.17),f.at(-5.57,.18),f.at(-6.83,.20),f.at(-7.28,.20)];
  approach(art,throughGate,.40);
  approach(art,[f.at(-4.20,-1.83),f.at(-4.35,-1.95),[-874.84,-306.13]],.35);
  for(const v of [-.212,-.119,-.026,.067,.16,.253,.346]){
    art.path([f.at(-5.49,v),f.at(-6.18,v)],.035,.051,'#d3b567');
  }
  for(const start of [-2.15,.60,2.18]){
    const end=start===-2.15?-.16:start===.60?1.34:2.42;
    loftGroundRail(art,[f.at(-6.98,start),f.at(-6.98,end)],.285);
    loftGatePier(art,...f.at(-6.98,start),f.angle);
    loftGatePier(art,...f.at(-6.98,end),f.angle);
  }
  // Green retaining edges follow the two levels of the surrounding forecourt.
  for(const [run,edge] of [[[-6.98,2.42],[-4.44,2.42]],[[-4.44,2.42],[3.61,2.45]],
    [[-4.21,-2.44],[3.55,-2.44]],[[3.61,2.45],[3.61,2.12]]] as const){
    loftGroundRail(art,[f.at(run[0],run[1]),f.at(edge[0],edge[1])],.21);
  }
  for(const [u,v] of [[-6.70,-1.72],[-6.65,-.86],[-6.68,.84],[-6.69,2.50],
    [-4.15,-1.68],[-4.36,1.42]]){
    const [x,z]=f.at(u,v),base=art.floor(x,z)+.054;
    raisedBed(art,x,z,base,f.angle,.43,.47,'#617852');
    art.tree(x,z,.55+(u+7)*.07,'#587953',u>-5);
  }
  const layby=f.rectangle(-4.86,-1.22,.67,1.35);
  art.grade(layby,.048,'#666f69');
  for(const v of [-1.80,-1.49,-1.18,-.87,-.56]){
    art.path([f.at(-5.18,v),f.at(-4.54,v)],.024,.057,'#ded8c0');
  }
  for(const [v,color] of [[-1.65,'#b4b6ae'],[-1.04,'#4e5662'],[-.70,'#b9baaf']] as const){
    loftValetCar(art,...f.at(-4.85,v),f.turn,color);
  }
  const [signX,signZ]=f.at(-4.33,-2.15);
  const y=art.floor(signX,signZ);
  const kiosk=yard(art,signX,signZ,f.turn);
  art.prism(kiosk.rectangle(0,0,.30,.26),y+.053,.235,'#878c81','#a6a294');
  const sign=walls(art,kiosk.rectangle(0,0,.31,.27))[3];
  sign.panel(0,1,y+.203,y+.305,'#565952');
  word(sign,'VALET',.5,y+.260,.011,'#ecddbc',false,.020,'lamp');
}

function* loft(art:SiteArt) {
  const {f,outline,faces,y}=loftFrame(art);
  const [length,width]=loftSize;
  const front=faces[3];
  const lowerCore=f.rectangle(.35,0,length-.70,width-.50);
  const terraceBlock=f.rectangle(.30,.02,length-.86,width-.45);
  art.prism(outline,y-.21,.32,'#a49d8e','#b5ab97');
  art.prism(lowerCore,y+.11,.50,'#605650','#a28874');
  art.prism(f.rectangle(.08,0,length-.16,width-.15),y+.61,.63,'#514b45','#605b54');
  art.prism(outline,y+1.24,1.59,loftBrick[0],'#ada99b');
  art.prism(terraceBlock,y+2.83,.53,'#555957','#abab9b');
  art.prism(f.rectangle(.16,.08,length-.25,width-.24),y+3.36,.14,'#535453','#adad9f');
  art.box(...f.at(-.40,-.58),2.23,1.38,.225,y+3.50,'#b7b8ac',f.angle);
  art.box(...f.at(-.06,-.62),.89,.91,.127,y+3.73,'#b9b8a9',f.angle);
  art.box(...f.at(2.14,.12),2.11,2.20,.065,y+3.50,'#b6b0a0',f.angle);
  art.box(...f.at(2.09,.925),1.75,.484,.021,y+3.56,'#579695',f.angle,'glass');
  for(const u of [1.64,2.39])for(const v of [-.52,.101]){
    art.box(...f.at(u,v),.705,.574,.018,y+3.57,'#c6ad85',f.angle);
  }

  const stair=f.rectangle(-3.52,-1.57,.95,.82);
  art.prism(stair,y+.06,3.65,'#3b4142','#545854');
  art.prism(f.rectangle(-3.56,-1.08,.92,.29),y+.08,3.65,loftBrick[2],'#674e44');
  for(const face of walls(art,stair)) {
    for(let i=0;i<=6;i++) {
      const h=y+.09+i*.60;
      face.ledge(0,1,h,h+.044,.048,loftSteel);
      face.panel(.041,.959,h+.053,h+.49,'#485152','glass',.027);
      for(let j=1;j<6;j++)face.panel(j/6-.005,j/6+.005,h+.051,h+.55,'#6c6e67','metal',.034);
    }
  }
  yield;

  for(const [side,face] of faces.entries()) {
    const isLong=side%2===0;
    const first=side===3?.02:.05,last=side===3?.737:side===0?.84:.946;
    const bays=isLong?11:5;
    const band=(last-first)/bays;
    face.ledge(0,1,y+1.215,y+1.265,.062,loftSteel);
    face.ledge(0,1,y+2.795,y+2.847,.058,loftSteel);
    for(let i=0;i<bays;i++) {
      const t=first+(i+.5)*band;
      const w=band*face.length*.71;
      loftArch(art,face,t,w,y+1.31,y+2.735,side*bays+i);
      const start=t-band*.49;
      face.ledge(start,start+.051/face.length,y+1.245,y+2.792,.047,loftBrick[(i+side)%loftBrick.length]);
      if(i%2===0) {
        face.ledge(t-.024,t-.017,y+.134,y+1.20,.049,loftSteel);
        const [x,,z]=face.point(t,0,.24);
        wash(art,x,z,y+.20,1.16);
      }
      if(side===0&&i>=2&&i<=6) {
        for(const base of [1.69,2.15]) {
          face.ledge(t-band*.35,t+band*.35,y+base,y+base+.042,.11,'#777a71');
          loftBalustrade(art,face,t-band*.35,t+band*.35,y+base+.04,y+base+.12,.115);
        }
      }
    }
    if(isLong) {
      for(let i=1;i<13;i++) {
        const t=i/13;
        face.ledge(t-.003,t+.003,y+.105,y+.64,.029,loftSteel);
      }
      loftBalustrade(art,face,.015,.98,y+3.48,y+3.61,.038);
    }
    yield;
  }

  // The signed upper lounge and One8 balcony remain open through the outer frame.
  for(const t of [.047,.277,.530,.740]){
    front.ledge(t-.014,t+.014,y+.10,y+3.43,.076,t===.047?'#676c67':loftSteel);
  }
  front.ledge(.018,.761,y+3.277,y+3.441,.095,'#464848');
  for(const h of [3.295,3.331,3.375,3.413])front.ledge(.018,.761,y+h,y+h+.017,.117,'#62635e');
  word(front,'THE LOFT',.546,y+3.388,.036,'#eee7d8',false,.126,'lamp');
  loftBalustrade(art,front,.023,.748,y+2.845,y+3.00,.083);
  loftBalustrade(art,front,.025,.748,y+.651,y+.786,.104);
  for(const t of [.122,.334,.568,.694]){
    const [x,,z]=front.point(t,0,.092);
    wash(art,x,z,y+3.245,1.22);
  }
  for(const u of [-3.07,-2.52,-1.98]) {
    for(const v of [-1.41,1.37])art.box(...f.at(u,v),.050,.050,.39,y+3.50,loftSteel,f.angle,'metal');
    art.beam(f.point(u,-1.53,y+3.89),f.point(u,1.52,y+3.89),.039,loftSteel);
  }
  for(const v of [-1.47,-.98,-.49,0,.49,.98,1.47]){
    art.beam(f.point(-3.28,v,y+3.894),f.point(-1.81,v,y+3.894),.032,loftSteel);
  }
  for(let i=0;i<9;i++){
    const v=-1.60+i*.39;
    art.path([f.at(-4.71,v),f.at(-4.04,v)],.033,.043,i%2===0?'#8c8d82':'#aaa398');
  }
  loftArrival(art,f);
  for(const side of [-1,1]){
    const path:Ring=[f.at(-4.33,side*2.03),f.at(-2.83,side*2.17),f.at(3.53,side*2.17)];
    approach(art,path,.39);
    for(const u of [-3,-.89,1.22,3.10]){
      const [x,z]=f.at(u,side*2.36),base=art.floor(x,z)+.026;
      raisedBed(art,x,z,base,f.angle,.81,.205);
      if(u!==1.22)art.tree(x,z,.53,'#55754e');
      poleLight(art,...f.at(u+.42,side*2.33),.45);
    }
  }
  yield;
}

function loftGroundFront(art:SiteArt,face:Wall,a:number,b:number,y:number,caption:string,
  accent:string,wood:string,top=.65) {
  face.ledge(a,b,y+.102,y+top,.035,'#41413d');
  const bays=Math.max(3,Math.round((b-a)*face.length/.23));
  for(let i=0;i<bays;i++){
    const l=a+(b-a)*i/bays,r=a+(b-a)*(i+1)/bays;
    face.panel(l+.006,r-.006,y+.142,y+top-.117,loftGlass[i%4],'glass',.045);
    face.panel(l+.011,r-.011,y+.174,y+.242,i%3===0?accent:wood,'window-light',.052);
    face.panel(l+.006,r-.006,y+.257,y+.273,wood,'metal',.056);
  }
  fascia(face,a,b,y+top-.035,caption,accent,wood,.020);
  const [x,,z]=face.point((a+b)*.5,0,.075);
  art.glow(x,z,y+top-.035,1.58,3.65);
}

function* hosa(art:SiteArt) {
  const {f,faces,y}=loftFrame(art);
  loftGroundFront(art,faces[3],.044,.380,y,'HOSA','#d8bb78','#565a43',.54);
  for(const [u,v] of [[-4.16,1.10],[-4.28,.60]])table(art,...f.at(u,v),y+.102,f.angle);
  for(const v of [.43,.94,1.40]) {
    art.box(...f.at(-4.41,v),.095,.155,.041,y+.174,'#708266',f.angle);
  }
  yield;
}

function* fireback(art:SiteArt) {
  const {f,faces,y}=loftFrame(art);
  loftGroundFront(art,faces[0],.51,.706,y,'FIREBACK','#e8ac73','#754943',.56);
  for(const u of [.36,.78,1.21]){
    const [x,z]=f.at(u,-2.06);
    art.cylinder(x,z,.034,.152,y+.105,'#b18e6d',8);
    art.cylinder(x,z,.067,.070,y+.247,'#ae654e',9,.038,'lamp');
  }
  yield;
}

function* barback(art:SiteArt) {
  const {f,faces,y}=loftFrame(art);
  loftGroundFront(art,faces[0],.715,.901,y,'BARBACK','#d8aa62','#683c3d',.56);
  const sign=faces[0];
  for(const t of [.748,.802,.862]){
    const [x,,z]=sign.point(t,0,.075);
    art.glow(x,z,y+.48,1.45,3.65);
  }
  for(const u of [1.98,2.62])table(art,...f.at(u,-2.07),y+.102,f.angle);
  yield;
}

function* one8(art:SiteArt) {
  const {f,faces,y}=loftFrame(art);
  const front=faces[3];
  front.ledge(.052,.33,y+.691,y+1.16,.070,'#5f5246');
  front.panel(.067,.315,y+.70,y+1.135,'#5e6c68','glass',.084);
  word(front,'ONE8 COMMUNE',.207,y+1.079,.022,'#d9b476',false,.094,'lamp');
  for(const v of [.87,1.34]){
    table(art,...f.at(-3.99,v),y+.652,f.angle);
    art.glow(...f.at(-4.04,v),y+1.134,1.49,3.65);
  }
  yield;
}

function* trueBlackLoft(art:SiteArt) {
  const {f,faces,y}=loftFrame(art);
  loftGroundFront(art,faces[2],.42,.673,y,'TRUE BLACK','#d6c7a9','#424441',.554);
  art.grade(f.rectangle(-.34,2.035,1.65,.162),.048,'#9c735e');
  for(const u of [-1.02,-.50,.023]){
    art.box(...f.at(u,2.065),.102,.102,.13,y+.063,'#4b4540',f.angle,'metal');
    art.box(...f.at(u,2.065),.157,.132,.021,y+.189,'#3c3936',f.angle);
    for(const side of [-.107,.107]){
      art.box(...f.at(u+side,2.065),.075,.084,.064,y+.067,'#534d46',f.angle,'metal');
      art.box(...f.at(u+side,2.065),.066,.071,.014,y+.131,'#885845',f.angle);
    }
  }
  yield;
}

function nexityParkingPortal(art:SiteArt,route:Ring) {
  const [x,z]=route[route.length-1],[fromX,fromZ]=route[route.length-2];
  const turn=Math.atan2(z-fromZ,x-fromX);
  const f=yard(art,x,z,turn);
  const y=art.floor(x,z);
  art.path(route,.565,.041,'#92978e');
  art.path([f.at(-.46,0),f.at(-.05,0),f.at(.37,0)],.465,.052,'#626762');
  for(const v of [-.247,.247]){
    const [ax,az]=f.at(-.45,v),[bx,bz]=f.at(.42,v);
    const high=y+.21;
    art.surface([[ax,art.floor(ax,az)+.045,az],[ax,art.floor(ax,az)+.15,az],
      [bx,high,bz],[bx,art.floor(bx,bz)+.046,bz]],'#a29f93');
    art.beam(f.point(-.45,v,art.floor(ax,az)+.15),f.point(.42,v,high),.069,'#b5b2a2');
  }
  art.prism(f.rectangle(.23,0,.54,.65),y+.344,.070,'#646962','#91928a');
  art.box(...f.at(.42,0),.085,.449,.318,y+.039,'#343c3a',f.angle);
  const entrance=walls(art,f.rectangle(.239,0,.55,.65))[3];
  entrance.panel(0,1,y+.337,y+.415,'#5b6159','solid',.014);
  word(entrance,'PARKING',.515,y+.378,.014,'#e8d9b8',false,.022,'lamp');
  for(const edge of [-.23,.23]){
    wash(art,...f.at(.023,edge),y+.305,1.45);
    const [u,v]=f.at(-.51,edge);
    art.box(u,v,.078,.066,.127,art.floor(u,v)+.044,'#77786c',f.angle);
  }
}

function* nexityAccess(art:SiteArt) {
  // Access breaks from the JLL plan aligned to Tower 10 and the current perimeter.
  const grounds:Ring[]=[
    [[-880.43,-287.84],[-880.06,-287.53]],
    [[-879.37,-286.92],[-877.16,-285.13],[-876.62,-284.68]],
    [[-874.14,-282.58],[-870.98,-279.63],[-868.63,-277.40],[-866.9,-277.69]],
    [[-865.72,-278.38],[-864.18,-280.12],[-862.29,-282.35]],
    [[-860.64,-284.27],[-860.48,-284.48]],
    [[-859.61,-285.49],[-858.75,-286.45],[-856.83,-288.81]],
    [[-855.86,-290.05],[-855.39,-289.71]],
  ];
  for(const run of grounds){
    loftGroundRail(art,run,.154);
    art.path(run,.134,.043,'#6e805c');
  }
  nexityParkingPortal(art,[[-880.10,-286.87],[-879.77,-287.18],[-879.47,-287.43],[-879.16,-287.66]]);
  nexityParkingPortal(art,[[-854.72,-289.61],[-855.12,-289.25],[-855.52,-288.98],[-855.94,-288.71]]);
  const gates=[{at:[-875.31,-283.60] as MapPoint,turn:-.821},{at:[-860.80,-282.20] as MapPoint,turn:-2.442}];
  for(const gate of gates) {
    const f=yard(art,...gate.at,gate.turn);
    loftGatePier(art,...f.at(0,-.405),f.angle);
    loftGatePier(art,...f.at(0,.405),f.angle);
    for(let i=0;i<6;i++)art.path([f.at(-.10,-.175+i*.07),f.at(.035,-.175+i*.07)],.030,.116,'#c7ae73');
  }
  yield;
}

// The raised Inorbit Road footway and its two stair flights share the
// surveyed landing centres. Only the outer pavements carry columns.
function spireFootbridge(art:SiteArt) {
  const span=Math.hypot(2.23,2.90),f=yard(art,-853.46,-318.93,Math.atan2(-2.90,2.23));
  const y=Math.max(f.grade(0,0),f.grade(span,0),f.grade(span*.5,0))+.75;
  const steel='#355567',trim='#99afaf',deck='#c1c7c3';
  f.box(span*.5,0,span+.30,.296,.069,y-.069,steel);
  f.box(span*.5,0,span+.30,.273,.012,y,deck);
  for(const side of [-1,1]){
    const z=side*.145,run=side>0?span-.27:span+.292;
    f.box(span*.5,z,run,.018,.022,y+.142,trim);
    f.box(span*.5,z,run,.014,.014,y+.066,steel);
    for(let i=0;i<=14;i++){
      const a=(span-run)*.5+i*run/14;
      f.box(a,z,.016,.017,.15,y,steel);
      if(i<14)art.beam(f.point(a,z,y+(i%2?.14:.01)),f.point(a+run/14,z,y+(i%2?.01:.14)),.012,trim);
    }
  }
  for(const u of [0,span]){
    const edge=u===0?-.145:span+.145;
    for(const lift of [.066,.142])f.box(edge,0,.018,.29,.016,y+lift,steel);
    const low=f.grade(u,0);
    f.box(u,0,.168,.181,y-low-.03,low-.04,steel);
    f.box(u,0,.282,.267,.07,y-.127,trim);
    const end=u===0?2.00:1.977,base=f.grade(u,end)+.065,steps=34;
    const run=(end-.148)/steps,rise=(y+.012-base)/steps;
    for(let i=0;i<steps;i++)f.box(u,.148+run*(i+.5),.266,run+.002,.055,y+.012-(i+1)*rise-.055,deck);
    for(const sign of [-1,1]){
      const a=u+sign*.134;
      for(const lift of [-.034,.135])
        art.beam(f.point(a,.148,y+lift),f.point(a,end,base+lift),lift<0?.034:.016,steel);
      for(let i=0;i<=8;i++)f.box(a,.148+run*steps*i/8,.014,.014,.18,y-.044-(y-base)*i/8,trim);
    }
    f.box(u,.97,.12,.15,(y+base)/2-f.grade(u,.97),f.grade(u,.97)-.014,steel);
    f.box(u,-.135,.019,.019,.355,y,steel);
    f.box(u,-.105,.066,.10,.022,y+.347,trim);
    f.box(u,-.101,.056,.084,.012,y+.335,warm,'lamp');
  }
}

function* spireGrounds(art:SiteArt) {
  spireFootbridge(art);
  yield;
  const f=yard(art,-857.8,-307.6,-.87);
  // Abhra owns the long northwest seam. Only terminal returns meet it.
  const edges:Ring[]=[
    [[-9.57,-4.103],[-9.57,-1.62],[-9.52,2.12],[-8.69,3.95],[-8.19,4.07]],
    [[-7.14,4.10],[-4.88,4.21],[-1.02,4.23],[-.67,4.23]],
    [[1.16,4.16],[2.93,4.16],[3.11,3.89],[3.76,3.88],[4.04,4.18],[7.44,4.13],
      [8.83,4.04],[8.96,3.77],[10.32,3.78],[10.60,4.10],[10.80,4.11],[11.19,3.91]],
    [[10.805,-4.357],[11.17,-4.12],[11.23,-2.78],[11.20,-1.17],[11.27,-.50]],
    [[11.24,.92],[11.20,1.62],[11.19,2.35]],
  ];
  for(const edge of edges) {
    const run=edge.map(([u,v])=>f.at(u,v));
    loftGroundRail(art,run,.205);
    art.path(run,.14,.045,'#918f80');
  }
  const planted:Ring[]=[
    [[-8.62,3.74],[-8.13,3.93],[-7.15,3.95]],
    [[-6.94,4.00],[-3.70,4.02],[-.08,4.03]],
    [[1.09,3.99],[4.15,4.045],[7.26,3.88],[10.46,3.88]],
  ];
  for(const bed of planted){
    const run=bed.map(([u,v])=>f.at(u,v));
    art.path(run,.27,.047,'#626b55');
    art.path(run,.19,.058,'#687d5d');
  }
  for(const [u,v] of [[9.60,-3.72],[9.96,-2.36],[10.37,-1.63],[10.21,1.69],
    [-9.12,-2.02],[-8.99,.86],[-8.11,3.77],[-5.55,4.05],[-3.01,4.09],[2.36,4.01],[5.78,3.99],[8.72,3.87]]){
    const [x,z]=f.at(u,v),y=art.floor(x,z)+.045;
    raisedBed(art,x,z,y,f.angle,.43,.26,'#65785b');
    art.tree(x,z,.49+(Math.abs(u*.17)%1)*.17,'#5a7453');
  }
  for(const [u,v] of [[11.24,-.43],[11.24,1.005],[11.22,2.41],[11.22,3.78],
    [-8.13,4.04],[-7.14,4.07]]){
    loftGatePier(art,...f.at(u,v),f.angle);
  }
  for(const v of [.28,3.09]){
    for(let i=0;i<7;i++){
      art.path([f.at(10.965,v-.195+i*.065),f.at(11.11,v-.195+i*.065)],.032,.116,'#d0b573');
    }
  }
  approach(art,[f.at(-7.66,4.80),f.at(-7.66,4.36),f.at(-7.67,3.69),f.at(-7.53,3.28)],.41);
  approach(art,[f.at(-.31,4.50),f.at(-.33,4.17),f.at(-.27,3.52)],.35);
  yield;

  const parking=f.rectangle(9.12,-1.57,.84,1.90);
  art.grade(parking,.055,'#83867c');
  for(const v of [-2.48,-2.10,-1.72,-1.34,-.96,-.58]){
    art.path([f.at(8.74,v),f.at(9.50,v)],.024,.064,'#d1c7ae');
  }
  for(const [v,color] of [[-2.31,'#c4c5ba'],[-1.55,'#617284'],[-.77,'#b8b7ac']] as const){
    loftValetCar(art,...f.at(9.09,v),f.turn,color);
  }
  for(const [u,v] of [[10.47,-2.95],[11.14,-1.21],[10.86,2.41],[7.95,3.98],
    [4.76,4.06],[-.73,4.11],[-4.62,4.10],[-8.67,3.74]]){
    poleLight(art,...f.at(u,v),.53);
  }
  const [x,z]=f.at(10.42,.99),base=art.floor(x,z);
  const marker=yard(art,x,z,f.turn),board=marker.rectangle(0,0,.068,.55);
  art.prism(board,base+.04,.247,'#777b71','#a8a799');
  const street=walls(art,board)[1];
  word(street,'RMZ SPIRE',.5,base+.187,.012,'#eee1ca',false,.018,'lamp');
  yield;
}

function* prego(art:SiteArt) {
  // This axis shares the Westin hotel's existing pool and lounger deck.
  const f=yard(art,-889.11,-419.14,-1.40);
  const y=art.floor(...f.at(0,0))+.032;
  const deck:Ring=[f.at(-2.20,.421),f.at(2.02,.421),f.at(2.32,.553),f.at(2.25,.811),f.at(-2.39,.815),f.at(-2.94,.178),f.at(-2.57,.115)];
  art.grade(deck,.052,'#976e55');
  for(let i=0;i<29;i++) {
    const u=-2.16+i*.146;
    art.path([f.at(u,.452),f.at(u,.790)],.012,.056,i%3===0?'#a78265':'#88664f');
  }
  const canopy='#e9dfc8';
  const ribs='#777d76';
  for(const u of [-1.84,-1.13,-.42,.29,1.00,1.71]) {
    const y0=art.floor(...f.at(u,.63))+.052;
    const a=u-.299,b=u+.299;
    for(const du of [-.249,.249]) {
      const [x,z]=f.at(u+du,.762);
      const base=art.floor(x,z)+.054;
      art.cylinder(x,z,.015,y0+.485-base,base,ribs,7);
    }
    for(let vStep=0;vStep<6;vStep++){
      const t=vStep/6,next=(vStep+1)/6;
      const pos=(x:number,t:number)=>f.point(x,.423+t*.369,y0+.448+Math.sin(t*Math.PI)*.103+t*.049);
      art.surface([pos(a,t),pos(b,t),pos(b,next),pos(a,next)],canopy);
      for(const x of [a,b])art.beam(pos(x,t),pos(x,next),.009,ribs);
    }
    for(const du of [-.141,.141]) {
      const [x,z]=f.at(u+du,.616);
      art.box(x,z,.158,.112,.017,y0+.106,'#855c40',f.angle);
      art.box(x,z,.046,.046,.105,y0,'#695342',f.angle);
      art.box(...f.at(u+du+.029,.603),.032,.029,.009,y0+.122,'#aa473b',f.angle);
      for(const offset of [-.089,.087]){
        art.box(...f.at(u+du,.616+offset),.081,.067,.063,y0,'#686050',f.angle);
        art.box(...f.at(u+du,.616+offset*1.31),.077,.019,.068,y0+.04,'#766653',f.angle);
      }
    }
    wash(art,...f.at(u,.601),y0+.484,1.46);
  }
  const sign=walls(art,f.rectangle(.29,.413,.50,.026))[0];
  sign.panel(.03,.97,y+.344,y+.454,'#776252');
  word(sign,'PREGO',.5,y+.404,.022,'#ffe0ad',false,.017,'lamp');
  const pavilion=yard(art,...f.at(-2.71,-.20),f.turn);
  const pavilionBase=art.floor(...pavilion.at(0,0))+.055;
  art.prism(pavilion.rectangle(0,0,.66,.60),pavilionBase-.05,.076,'#a59682','#b29374');
  for(const u of [-.265,.265])for(const v of [-.227,.227]) {
    art.cylinder(...pavilion.at(u,v),.021,.45,pavilionBase,ribs,8);
  }
  art.box(...pavilion.at(0,.128),.45,.131,.149,pavilionBase,'#79604b',pavilion.angle);
  for(const v of [-.31,.31]){
    art.surface([pavilion.point(-.37,0,pavilionBase+.597),pavilion.point(.37,0,pavilionBase+.597),
      pavilion.point(.37,v,pavilionBase+.49),pavilion.point(-.37,v,pavilionBase+.49)],'#a19279');
  }
  wash(art,...pavilion.at(0,0),pavilionBase+.45,1.5);
  yield;
}

function* knowledgeParkTerrace(art:SiteArt) {
  const f=yard(art,-909.75,-285.62,-.438);
  const at=f.at;
  const y=art.floor(...at(0,0))+1.14;
  const ground=art.floor(...at(0,0));
  const deck:Ring=[at(-1.21,-.60),at(.55,-.59),at(.60,.18),at(.32,.40),at(-1.34,.49)];
  art.prism(deck,y-.15,.15,'#a19f96','#c7c1b4');
  for(const [u,v] of [[-1.02,-.42],[-1.02,.31],[.35,-.40],[.29,.23]]) {
    const [x,z]=at(u,v);
    const bottom=art.floor(x,z);
    art.box(x,z,.13,.13,y-.15-bottom,bottom,'#a19f96',f.angle);
  }
  for(let i=0;i<4;i++) {
    const v=-.43+i*.136;
    art.box(...at(-.64,v),.889,.149,.030,y+i*.042,'#ad9b85',f.angle);
    art.box(...at(-.64,v-.052),.822,.041,.017,y+i*.042+.027,'#aa805c',f.angle);
  }
  for(let i=1;i<=10;i++) {
    const u=-1.28-i*.117;
    art.box(...at(u,.165),.13,.54,.05+1.14*(1-i/11),ground,'#b5afa0',f.angle);
  }
  approach(art,[at(-2.48,.165),[-912.48,-284.17],[-914.22,-283.87],[-915.68,-283.73]],.50);
  const rail='#777e76';
  for(const [a,b] of [[deck[0],deck[1]],[deck[1],deck[2]],[deck[2],deck[3]],[deck[3],deck[4]],[at(-1.27,-.105),deck[0]]] as const){
    art.beam([a[0],y+.142,a[1]],[b[0],y+.142,b[1]],.026,rail);
    const posts=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.36);
    for(let i=0;i<=posts;i++){
      const t=i/posts;
      art.box(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.026,.026,.14,y,rail);
    }
  }
  for(const [u,v] of [[.383,-.367],[.11,.259]]) {
    raisedBed(art,...at(u,v),y,f.angle,.25,.20);
    wash(art,...at(u,v-.141),y+.047,1.25);
  }
  table(art,...at(.176,-.052),y+.005,f.angle,'#e0cb9d');
  yield;
}

// The main lawn sits inside the polygon of service drives between the
// Loft, the market hall and Tower 30. Keep the middle open for events.
function* nexityGarden(art:SiteArt){
  const f=yard(art,...loftCenter,loftAngle);
  function bed(u:number,v:number,w:number,d:number,r:number,offset:number,tint:string){
    const ring:MapPoint[]=[];
    for(let quadrant=0;quadrant<4;quadrant++){
      const cx=u+(quadrant===0||quadrant===3?1:-1)*(w/2-r);
      const cz=v+(quadrant<2?1:-1)*(d/2-r);
      for(let i=0;i<=4;i++){
        const a=(quadrant+i/4)*Math.PI/2;
        ring.push(f.at(cx+r*Math.cos(a),cz+r*Math.sin(a)));
      }
    }
    art.grade(ring,offset,tint);
  }
  function border(u:number,v:number,w:number,d:number,count:number,seed:number){
    bed(u,v,w,d,.105,.057,'#416837');
    for(let i=0;i<count;i++){
      const k=seed+i*7,s=(i+.5)/count-.5;
      const p=f.at(u+(w-.13)*s,v+.054*Math.cos(k)),h=.059+.031*Math.sin(k*2);
      art.rock(...p,.097+.022*Math.sin(k),h,f.grade(u+(w-.13)*s,v)+.062,
        ['#779a41','#538738','#395f39','#8da64a'][k%4],k);
      if(i%3===0)art.rock(...p,.041,.043,art.floor(...p)+.07+h,k%2?'#d77755':'#eedb85',k+.3);
    }
  }
  bed(7.13,1.92,3.86,4.04,.36,.029,'#aaa597');
  bed(7.13,1.92,3.79,3.97,.33,.032,'#d1c6ae');
  for(const v of [.14,3.7]){
    for(let i=0;i<16;i++)art.path([f.at(5.56+i*.21,v-.16),f.at(5.56+i*.21,v+.16)],.013,.036,'#ada797');
  }
  bed(7.13,1.92,3.17,3.22,.205,.04,'#807f6c');
  bed(7.13,1.92,3.10,3.15,.17,.045,'#698f3b');
  for(let i=0;i<7;i++)art.grade(f.rectangle(5.85+i*.427,1.92,.213,2.99),.048,'#71963f');
  for(const v of [.487,3.35]){
    for(const u of [6.02,8.24])border(u,v,.83,.21,7,Math.round(10*u+v));
  }
  for(const u of [5.71,8.55]){
    for(const v of [.84,3.0])art.tree(...f.at(u,v),u<7 ? .85 : .72,'#417438');
    for(const v of [1.33,2.55]){
      const p=f.at(u,v);
      seat(art,...p,art.floor(...p)+.052,f.angle+Math.PI/2,.58);
    }
    for(const v of [.47,3.36])poleLight(art,...f.at(u,v),.37);
  }
  yield;
  // Soften both sides of the brick building, leaving breaks for the
  // valet route, True Black terrace and paths out to the garden.
  // Leave a walk through the planting from the Spire side and at
  // the corner where the loop drive turns towards the Loft.
  for(const [u,w] of [[6.28,1.09],[8.27,1.22]]){
    bed(u,-.606,w,.67,.26,.034,'#739747');
    border(u,-.766,w-.14,.22,7,Math.round(u*10));
    art.tree(...f.at(u,-.565),.61,'#497c3d');
    poleLight(art,...f.at(u+.31,-.408),.30);
  }
  bed(-.15,-3.52,8.23,1.91,.38,.028,'#659048');
  bed(-.33,-3.88,7.67,.68,.295,.035,'#4d7a3d');
  for(let i=0;i<11;i++){
    const u=-3.88+.735*i;
    art.tree(...f.at(u,-3.93+.19*Math.cos(i*4)),.68+.21*Math.sin(i*.9),i%2?'#497841':'#38663e');
  }
  for(const u of [-3.15,-1.06,1.04,3.05])border(u,-2.78,1.65,.29,12,Math.round(60+u*10));
  for(const [u,w] of [[-3.55,1.42],[.09,2.44],[2.88,1.55]]){
    bed(u,2.945,w,.68,.201,.031,'#699541');
    border(u,3.14,w-.06,.238,Math.ceil(w*6),Math.round(57+u*10));
    for(const side of [-1,1])art.tree(...f.at(u+side*(w/2-.31),2.91),.66+side*.074,'#447441');
  }
  yield;
}

function* nexityArtWalk(art:SiteArt) {
  // The pedestrian court runs from the short return of Tower 10 to Gate 6.
  // Align the granite inlays and seats with the two rows of terrace windows.
  const {outline,at:short}=nexityBay('chilis');
  const long=walls(art,outline)[1];
  const along=(t:number,d:number):MapPoint=>{
    const [x,,z]=long.point(t,0,d);
    return [x,z];
  };
  const yaw=Math.atan2(long.nx,long.nz);
  for(let i=0;i<15;i++){
    const l=i/15,r=(i+1)/15;
    art.grade([along(l,.014),along(r,.014),along(r,2.72),along(l,2.72)],.022,i%2?'#bcb7aa':'#c3bdb1');
    art.grade([along(l,.014),along(l+.002,.014),along(l+.002,2.72),along(l,2.72)],.025,'#928e86');
  }
  for(let i=0;i<11;i++){
    const l=i/11,r=(i+1)/11;
    art.grade([short(l,.01),short(r,.01),short(r,1.91),short(l,1.91)],.022,i%2?'#bcb7aa':'#c3bdb1');
    art.grade([short(l,.03),short(l+.002,.03),short(l+.002,1.88),short(l,1.88)],.025,'#918977');
  }
  const crossYaw=Math.atan2(long.nz,-long.nx);
  for(const d of [.56,1.43])art.path([short(.015,d),short(.996,d)],.027,.029,'#938e80');
  // Offset the benches from the doorway axes of the two shops and lobby.
  for(const t of [.07,.317,.568,.886]){
    const p=short(t,1.07),base=art.floor(...p)+.03;
    raisedBed(art,...p,base,crossYaw,.602,.208);
    for(const shift of [-.034,0,.034]){
      const shrub=short(t+shift,1.07);
      art.rock(...shrub,.108,.119,art.floor(...shrub)+.12,shift?'#598042':'#719748',t+shift);
    }
    seat(art,...short(t,.875),base,crossYaw,.52);
    poleLight(art,...short(t-.067,1.07),.39);
  }
  for(const d of [.87,2.18])art.path([along(.02,d),along(.98,d)],.042,.029,'#77736e');
  for(const f of [.216,.39,.567,.734,.912]){
    const p=along(f,1.52),base=art.floor(...p)+.04;
    raisedBed(art,...p,base,yaw,.588,.238);
    for(const offset of [-.024,0,.024])art.rock(...along(f+offset,1.52),.12,.127,base+.094,'#52763c',f+offset);
    seat(art,...along(f,1.32),base,yaw,.52);
    seat(art,...along(f,1.72),base,yaw,.52);
    poleLight(art,...along(f-.053,1.52),.43);
  }
  yield;
  const front=walls(art,tower30)[0];
  const angle=Math.atan2(front.nx,front.nz);
  const at=(t:number,offset:number):MapPoint=>{
    const [x,,z]=front.point(t,0,offset);
    return [x,z];
  };
  approach(art,[at(.161,1.06),at(.48,1.05),at(.80,.97)],.39);
  approach(art,[at(.498,.42),at(.498,1.05)],.29);
  for(const [t,offset] of [[.19,1.30],[.40,1.33],[.61,1.39],[.75,1.28]]) {
    const [x,z]=at(t,offset),y=art.floor(x,z)+.032;
    raisedBed(art,x,z,y,angle,.31,.18);
    art.tree(x,z,.53,'#597350');
    const [lx,lz]=at(t,offset-.14);
    wash(art,lx,lz,art.floor(lx,lz)+.057,1.22);
  }
  const [x,z]=at(.55,.79);
  const y=art.floor(x,z)+.028;
  art.box(x,z,.30,.28,.063,y,'#777b73',angle);
  const offsets:MapPoint[]=[[0,0],[.040,-.035],[-.043,.015],[.034,.045],[-.04,-.034],[.015,.026],[-.015,.030]];
  offsets.forEach(([u,v],level)=>{
    const face=angle+level*.29;
    art.box(x+u,z+v,.245-level*.009,.228-level*.011,.094,y+.063+level*.085,
      level%2?'#af4d3e':'#b95644',face,'metal');
  });
  seat(art,...at(.712,.71),art.floor(...at(.712,.71))+.041,angle,.35);
  yield;
}

function* mindspaceGarden(art:SiteArt) {
  const walkway:Ring=[[-918.28,-442.23],[-917.75,-440.4],[-917.36,-437.45],[-917.41,-435.21]];
  approach(art,walkway,.51);
  approach(art,[[-917.36,-437.45],[-916.97,-437.11],[-915.9,-436.69]],.40);
  for(const [x,z,angle] of [[-917.67,-441.52,.04],[-917.43,-439.81,.08],[-917.12,-438.69,.16],[-916.92,-435.87,.19]]) {
    const y=art.floor(x,z)+.032;
    raisedBed(art,x,z,y,angle,.46,.32);
    art.tree(x,z,.64,'#547050');
    seat(art,x-.28,z+.29,y,angle,.36);
    poleLight(art,x+.12,z+.38,.43);
  }
  yield;
}

export const raidurgVenueBuilders:Record<RaidurgVenueKey,(art:SiteArt)=>Generator<void>>={
  'raidurg-venue:quorum':quorum,
  'raidurg-venue:chilis':chilis,
  'raidurg-venue:icici':art=>nexityFront(art,'icici'),
  'raidurg-venue:vanlavino':art=>nexityFront(art,'vanlavino'),
  'raidurg-venue:paul':art=>nexityFront(art,'paul'),
  'raidurg-venue:nandos':art=>nexityFront(art,'nandos'),
  'raidurg-venue:radio':art=>nexityFront(art,'radio'),
  'raidurg-venue:daily':art=>nexityFront(art,'daily'),
  'raidurg-venue:koko':art=>nexityFront(art,'koko'),
  'raidurg-venue:pure':art=>nexityFront(art,'pure'),
  'raidurg-venue:loft':loft,
  'raidurg-venue:hosa':hosa,
  'raidurg-venue:fireback':fireback,
  'raidurg-venue:barback':barback,
  'raidurg-venue:one8':one8,
  'raidurg-venue:true-black-loft':trueBlackLoft,
  'raidurg-venue:nexity-marketplace':art=>nexityFront(art,'marketplace'),
  'raidurg-venue:nexity-access':nexityAccess,
  'raidurg-venue:spire-grounds':spireGrounds,
  'raidurg-venue:prego':prego,
  'raidurg-venue:knowledge-city-court':octaveWaterCourt,
  'raidurg-venue:knowledge-park-terrace':knowledgeParkTerrace,
  'raidurg-venue:nexity-art-walk':nexityArtWalk,
  'raidurg-venue:nexity-garden':nexityGarden,
  'raidurg-venue:mindspace-garden':mindspaceGarden,
};
