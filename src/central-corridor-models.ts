import { compoundWall, gardenTree } from './alwal-scenery';
import { equipment, facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { parkingSpaces } from './landmark-parking';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import survey from './central-corridor-survey.json';
import { centralFrontage, isFrontage, type FrontageKey } from './central-frontages';

import { northParade, inNorthParade, type NorthParadeKey } from './north-parade-models';
import { begumpetRow, inBegumpetRow, type BegumpetKey } from './begumpet-row-models';

import { greenlandsBlock, inGreenlands, type GreenlandsKey } from './greenlands-models';

export type CentralKey=GreenlandsKey|keyof typeof survey|FrontageKey|BegumpetKey|NorthParadeKey;

export function centralSite(k:string):k is CentralKey {
  return inGreenlands(k)||Object.hasOwn(survey,k)||isFrontage(k)||inBegumpetRow(k)||inNorthParade(k);
}

// Forecourt depths stop at the near edge of each approach road. The western
// annex at Katriya occupies the last third of the frontage.
const sites={
  jamun:     [0,.746,'#f3e4cb','#8a563c',2],
  hashi:     [3,.811,'#d1b08c','#423931',4],
  star92:    [0,.842,'#b3865e','#283b36',1],
  countryOven:[2,.276,'#e7daca','#ad2f36',2],
  joyalukkas:[1,.416,'#eee9de','#aa2437',3],
  digitalPJ: [1,.596,'#d3d6d5','#b52734',4],
  rbiHyd:    [3,.721,'#e6dcc5','#938267',7],
  ghmcHQ:    [2,1.09,'#e0edf0','#648aa8',7],
  induDeluxe:[3,.186,'#dfd7bf','#275172',2],
  shahOld:   [3,.739,'#f2e7d5','#872e2a',4],

  katriya:   [0,1.32,'#ede8da','#baa78b',8],
  sakshi:    [1,1.01,'#71888d','#334653',9],
  tvfive:    [1,.535,'#505157','#af3636',5],
  satyam:    [1,.258,'#c9c4bb','#7f4b3a',5],
  tarakarama:[0,.322,'#e9dbc0','#733e31',2],
  abode:     [3,.922,'#efece1','#aa997b',4],
  aazebo:    [3,1.119,'#ad8156','#382723',3],
  mcube:     [1,.935,'#5d5759','#25282c',3],
  kamat:     [3,.247,'#efc9ab','#a9522e',3],
  asha:      [0,.864,'#e7dbbd','#a73935',3],
} satisfies Record<keyof typeof survey,[number,number,string,string,number]>;

function at(face:Wall,t:number,d:number):Ring[number] {
  const [x,,z]=face.point(t,0,d);
  return [x,z];
}

function windows(face:Wall,y:number,top:number,n:number,color:string,glazed:boolean) {
  const bays=Math.max(2,Math.round(face.length/(glazed?.465:.505)));
  const floor=(top-y)/n;
  for(let level=0;level<n;level++){
    const sill=y+level*floor;
    for(let i=0;i<bays;i++){
      const a=(i+(glazed?.028:.19))/bays,b=(i+(glazed?.972:.81))/bays;
      face.panel(a,b,sill+floor*.12,sill+floor*(glazed?.925:.74),
        ['#416376','#547686','#395967'][(level+i)%3],'glass',.013);
      if((level*5+i*3)%9===1)
        face.panel(a,b,sill+floor*.18,sill+floor*.7,'#efc192','window-light',.016);
    }
    face.ledge(.006,.994,sill,sill+.028,.028,color);
  }
  if(glazed)for(let i=1;i<bays;i++)face.ledge((i-.03)/bays,(i+.03)/bays,y,top,.032,color);
}

// Street elevation from the opening-day photographs and later tenant signs.
// All distances are measured from the wall along Satyam Theatre Road.
function* satyamFront(art:SiteArt,face:Wall,y:number) {
  const pos=(t:number,d:number)=>at(face,t,d);
  const angle=Math.atan2(face.nx,face.nz);
  const ledge=(a:number,b:number,l:number,h:number,d:number,c:string)=>face.ledge(a,b,y+l,y+h,d,c);
  const sign=(s:string,t:number,h:number,w:number,size:number,c:string,d=.128)=>facadeMark(face,s,t,y+h,w,size,d,c);
  const lit=(a:number,b:number,l:number,h:number,c:string,d:number)=>face.panel(a,b,y+l,y+h,c,'lamp',d);
  const beam=(a:number,l:number,b:number,h:number,d:number,w:number,c:string)=>
    art.beam(face.point(a,y+l,d),face.point(b,y+h,d),w,c);
  const copper='#b76b50',cream='#ebe7db',black='#252731',gold='#efca76';
  ledge(0,1,.018,3.304,.032,'#4d525e');
  ledge(0,.357,.047,3.304,.063,copper);
  ledge(.747,1,1.693,3.304,.064,copper);
  ledge(.347,.751,3.214,3.304,.067,copper);
  for(let j=0;j<3;j++)lit(.751,.998,1.947+j*.347,1.958+j*.347,'#e1bd81',.073);
  lit(.352,.997,3.20,3.215,'#efce88',.076);
  // Glass shopfront with a projecting bay on each side of the dark portal.
  for(const [a,b] of [[.041,.326],[.615,.985],[.355,.589]]){
    for(let j=0;j<6;j++){
      const t=a+(b-a)*j/6;
      face.panel(t,t+(b-a)*.162,y+.045,y+1.322,'#526d7e','glass',.071);
      if(j%2===0)face.panel(t,t+(b-a)*.16,y+.207,y+.483,'#ecb37a','window-light',.074);
    }
    ledge(a,b,.586,.668,.091,cream);
    ledge(a,b,1.015,1.076,.089,cream);
  }
  for(const [a,b,n] of [[.001,.341,7],[.54,.999,10]]){
    face.panel(a,b,y+1.375,y+1.686,'#227499','glass',.104);
    ledge(a,b,1.309,1.389,.14,cream);
    ledge(a,b,1.68,1.757,.141,cream);
    lit(a,b,1.672,1.681,'#ffeacb',.145);
    for(let j=0;j<n;j++){
      const u=a+j*(b-a)/n,v=a+(j+1)*(b-a)/n;
      beam(u,1.391,v,1.671,.117,.009,cream);
      if(j%2)beam(v,1.391,u,1.671,.119,.01,cream);
    }
  }
  for(const t of [.316,.594])ledge(t,t+.025,.038,1.087,.133,black);
  ledge(.312,.623,1.032,1.248,.145,black);
  ledge(.623,1,.931,1.026,.142,'#9b513a');
  sign('ASIAN',.373,1.142,.278,.082,gold,.156);
  sign('SATYAM',.463,1.142,.448,.087,cream,.156);
  sign('MALL',.565,1.142,.308,.087,'#ff7969',.156);
  sign('ASIAN BUILDERS & DEVELOPERS',.81,.977,1.488,.063,'#ffdd99',.154);
  ledge(.324,.611,.902,.946,.275,'#767986');
  for(let j=0;j<8;j++){
    const t=.338+.036*j;
    ledge(t,t+.004,.946,.971,.272,'#dbdbc9');
  }
  for(const t of [.345,.399,.458,.517,.575])ledge(t,t+.006,.034,.559,.102,'#ceb58e');
  yield;
  // Copper screen and circular Asian mark beside the three interlocked As.
  ledge(.765,.986,2.78,3.139,.089,black);
  const ring=(t:number,h:number,rx:number,ry:number,d:number,w:number,color:string)=>{
    for(let j=0;j<18;j++){
      const a=Math.PI*j/9,b=a+Math.PI/9;
      beam(t+rx*Math.cos(a),h+ry*Math.sin(a),t+rx*Math.cos(b),h+ry*Math.sin(b),d,w,color);
    }
  };
  ring(.811,2.964,.033,.118,.105,.022,gold);
  ring(.816,2.962,.024,.112,.109,.017,gold);
  for(let j=0;j<3;j++){
    const t=.864+j*.04;
    beam(t-.019,2.928,t,3.083,.106,.013,gold);
    beam(t,3.083,t+.021,2.928,.106,.013,gold);
  }
  beam(.842,2.964,.972,3.012,.106,.012,gold);
  sign('CINEMAS',.905,2.864,.438,.045,cream);
  ledge(.86,.898,2.644,2.756,.098,'#c22236');
  sign('book',.832,2.701,.215,.082,cream);
  sign('my',.879,2.701,.132,.082,cream);
  sign('show',.93,2.701,.246,.082,cream);
  // Two-column film lightbox and neighbouring retail signs.
  ledge(.018,.336,1.763,3.169,.087,cream);
  for(let j=0;j<6;j++){
    const t=.027+j%2*.155,h=1.791+.452*Math.floor(j/2);
    const tint=['#8a5444','#435b72','#454047','#496a72','#415461','#23252b'][j];
    ledge(t,t+.143,h,h+.424,.1,tint);
    if(j===5){
      sign('FOOD COURT',t+.071,h+.259,.548,.079,cream);
      sign('3RD FLOOR',t+.071,h+.137,.493,.064,gold);
    }else{
      for(let k=0;k<3;k++){
        const s=t+.026+k*.044;
        ledge(s-.015,s+.015,h+.091,h+.203+.045*(k%2),.108,['#293642','#c18d61','#4a3936'][k]);
        ledge(s-.009,s+.009,h+.207+.045*(k%2),h+.278+.045*(k%2),.109,'#d4ad81');
      }
      lit(t+.018,t+.123,h+.056,h+.073,'#e4c290',.118);
    }
  }
  sign('STYLE UNION',.425,2.787,.529,.122,'#fffcf1');
  ledge(.494,.611,2.692,2.88,.093,'#eceef0');
  sign('MAX',.553,2.787,.474,.182,'#e8eaf1');
  ledge(.617,.739,2.692,2.88,.093,'#fff9f2');
  sign('EasyBuy',.678,2.787,.513,.138,'#d22627');
  sign('FOREVER BEAUTY',.422,2.393,.487,.062,cream);
  sign('INTUNE',.561,2.516,.405,.086,'#ffe482');
  sign('ASIAN CINEMAS',.442,1.633,.618,.205,cream);
  yield;
  art.grade([pos(.004,.01),pos(.996,.01),pos(.996,1.34),pos(.004,1.34)],.075,'#bab2a5');
  art.path([pos(.468,.025),pos(.468,2.171)],.711,.096,'#e3dac1');
  for(let i=0;i<3;i++){
    const d=.128+.048*i;
    art.box(...pos(.468,d),.855,.048,.021,y+.047-i*.011,'#e9e0d4',angle);
  }
  // The transverse driveway stays clear behind a street-side fence and gate.
  const fencePoint=(t:number,h:number):[number,number,number]=>{
    const [x,z]=pos(t,1.321);
    return [x,art.floor(x,z)+h,z];
  };
  for(const [a,b] of [[.04,.369],[.568,.965]]){
    const n=Math.round((b-a)*face.length/.065);
    for(const t of [a,b]){
      const [x,z]=pos(t,1.321);
      art.box(x,z,.103,.119,.345,art.floor(x,z)+.077,black,angle);
    }
    for(const h of [.124,.31])art.beam(fencePoint(a,h),fencePoint(b,h),.024,black);
    for(let j=1;j<n;j++){
      const t=a+j*(b-a)/n;
      art.beam(fencePoint(t,.079),fencePoint(t,.346),.012,black);
    }
    for(let j=0;j<6;j++){
      const [x,z]=pos(a+(j+.5)*(b-a)/6,1.16);
      art.rock(x,z,.115,.111,art.floor(x,z)+.108,j%2?'#446834':'#608447',j,'canopy');
    }
    for(const t of [a+.06,b-.06])gardenTree(art,...pos(t,1.131),.62,Math.round(t*292),t>.88?'palm':'shade');
  }
  for(const t of [.369,.568])art.glow(...pos(t,.167),y+.796,1.346,3.312);
}

export function* centralCorridor(art:SiteArt,key:CentralKey,height:number) {
  if(inNorthParade(key))return yield* northParade(art,key,height);
  if(inGreenlands(key))return yield* greenlandsBlock(art,key,height);
  if(inBegumpetRow(key))return yield* begumpetRow(art,key,height);
  if(isFrontage(key))return yield* centralFrontage(art,key,height);
  const [edge,depth,paint,accent,levels]=sites[key];
  const outline=survey[key] as Ring,f=frame(outline),faces=walls(art,outline),front=faces[edge];
  const y=art.floor(f.x,f.z)+.067,top=y+height,base=Math.min(...outline.map(p=>art.floor(...p)),y)-.135;
  const pos=(t:number,d:number)=>at(front,t,d);
  const angle=Math.atan2(front.nx,front.nz),end=key==='katriya'?.649:1;
  const hotel=key==='katriya'||key==='abode',cinema=key==='satyam'||key==='tarakarama'||key==='mcube';
  const glass=key==='sakshi'||key==='tvfive'||key==='satyam';
  art.prism(outline,base,top-base,paint,'#c5c1b8');
  roofEdge(art,outline,top+.024,paint,.049);
  const units=key==='jamun'?0:f.w>4.5?2:1;
  for(let j=0;j<units;j++)equipment(art,f,(j-(units-1)*.5)*.78,.028,Math.min(f.w*.36,.68),.4,top+.015,.133);
  for(const [idx,face] of faces.entries()){
    if(face===front)continue;
    if(cinema&&idx===(edge+2)%4){
      for(let j=0;j<5;j++)face.ledge(.06+j*.191,.105+j*.191,y,top,.051,accent);
    }else if(cinema&&face.length>4.7){
      const bays=Math.round(face.length/.305);
      face.panel(0,1,y+.104,y+.47,'#4c6670','glass');
      for(let j=0;j<bays;j++){
        face.ledge((j+.22)/bays,(j+.46)/bays,y+.47,top-.066,.039,j%5===0?'#b49a77':accent);
        if(j%3===1)face.panel((j+.54)/bays,(j+.61)/bays,y+.53,top-.14,'#f6c489','lamp',.03);
      }
      face.ledge(0,1,y+.445,y+.486,.066,'#908774');
    }else windows(face,y+.044,top-.057,levels,glass?'#a3acac':paint,glass);
    if(idx%2===0)yield;
  }
  if(key==='satyam')return yield* satyamFront(art,front,y);
  // A glazed lobby with paired doors, transom, canopy and illuminated soffit.
  const canopy=hotel?.417:.35,mid=key==='katriya'?.38:.5;
  const half=Math.min(.17,.247/front.length),reach=key==='hashi'?.243:Math.min(depth*.62,.795);
  if(key!=='hashi'){
    const bays=Math.max(5,2*Math.round(front.length/.75)+1);
    for(let j=0;j<bays;j++){
      front.panel((j+.043)/bays,(j+.957)/bays,y+.023,y+canopy,'#345564','glass',.018);
      if(j%2)front.panel((j+.12)/bays,(j+.88)/bays,y+.06,y+canopy-.052,'#e2b678','window-light',.021);
    }
    for(const t of [mid-half,mid,mid+half])front.ledge(t-.01,t+.01,y+.01,y+canopy-.01,.04,'#a9b1aa');
    front.ledge(mid-half*1.49,mid+half*1.49,y+canopy,y+canopy+.04,reach,hotel?'#f1e7d7':accent);
    front.panel(mid-half*1.35,mid+half*1.35,y+canopy+.008,y+canopy+.018,'#ffda90','lamp',reach+.003);
  }
  art.glow(...pos(mid,reach*.8),y+canopy-.047,1.09,2.7);
  if(reach>.4)for(const t of [mid-half*1.34,mid+half*1.34]){
    const [x,z]=pos(t,reach-.06),low=art.floor(x,z);
    art.cylinder(x,z,.043,y+canopy-low,low,'#dfd6be',8,.037);
    art.cylinder(x,z,.055,.054,y+canopy-.054,'#bdb092',8);
  }
  const band=(a:number,b:number,lo:number,hi:number,tint:string,d=.069)=>front.ledge(a,b,y+lo,y+hi,d,tint);
  const sign=(name:string,t:number,h:number,w:number,size:number,ink='#fff1cd',d=.085)=>
    facadeMark(front,name,t,y+h,w,size,d,ink);
  if(key==='jamun'){
    // Each edge of the irregular veranda roof slopes up to the same ridge.
    const ridge=(v:number):[number,number,number]=>[f.x+Math.cos(f.angle)*v,top+.291,f.z-Math.sin(f.angle)*v];
    for(const face of faces){
      const a=face.point(0,top+.016),b=face.point(1,top+.016);
      const end=([x,,z]:typeof a)=>Math.sign((x-f.x)*Math.cos(f.angle)-(z-f.z)*Math.sin(f.angle))*(f.w*.5-1.042);
      const u=end(a),v=end(b);
      art.surface(u===v?[a,b,ridge(u)]:[a,b,ridge(v),ridge(u)],'#a45a41','architectural');
      art.beam(a,ridge(u),.036,'#955035');
      face.ledge(0,1,top-.054,top+.016,.048,'#f5e8cc');
    }
    art.beam(ridge(-f.w*.5+1.042),ridge(f.w*.5-1.042),.048,'#8b513b');
    for(const face of [front,faces[5]]){
      face.panel(.037,.963,y+.449,top-.082,'#604839','glass',.024);
      const count=Math.ceil(face.length/.362);
      for(let i=0;i<=count;i++)face.ledge(i*.935/count+.012,i*.935/count+.042,y+.443,top-.05,.073,'#fff2da');
      face.ledge(.016,.984,y+.403,y+.46,.215,'#e3cca3');
    }
    const veranda=faces[5];
    art.grade([at(veranda,0,0),at(veranda,1,0),at(veranda,1,.671),at(veranda,0,.671)],.078,'#9aab68');
    for(const t of [.148,.47,.806]){
      const [x,z]=at(veranda,t,.128);
      art.cylinder(x,z,.043,.478,y-.017,'#f1e4ca',9);
      gardenTree(art,...at(veranda,t,.425),.504,Math.round(71*t),t>.5?'palm':'flower');
    }
    for(let i=0;i<6;i++){
      const [x,z]=at(veranda,(i+.5)/6,.578);
      art.rock(x,z,.121,.123,art.floor(x,z)+.128,i%2?'#4e7838':'#699247',i,'canopy');
    }
    band(.115,.885,.556,.799,'#422f2c',.096);
    sign('JAMUN',mid,.674,.827,.154,'#ffdc97',.114);
    for(const t of [.127,.875]){
      const [x,z]=pos(t,.189);
      art.cylinder(x,z,.041,.413,y,'#fcf0d8',8);
    }
  }else if(key==='hashi'){
    // The charcoal shopfront and saffron badge occupy the ground floor.
    // Keep the entrance recessed under the projecting gold lip.
    windows(front,y+.726,top-.045,3,'#ddd8cd',true);
    band(.003,.997,.031,.685,'#29292a',.074);
    band(.015,.985,.644,.694,'#e5aa32',.171);
    band(.015,.985,.696,.724,'#393733',.149);
    front.panel(.097,.608,y+.046,y+.551,'#314247','glass',.087);
    for(const t of [.095,.264,.442,.607])band(t,t+.012,.035,.56,'#191e23',.104);
    band(.078,.624,.543,.585,'#1e2223',.136);
    band(.131,.234,.321,.335,'#ffcf74',.093);
    band(.652,.983,.041,.637,'#262626',.108);
    facadeMark(front,'HASHI',.814,y+.368,.508,.508,.119,'#e5aa32');
    for(let i=0;i<9;i++)band(.03+i*.115,.039+i*.115,.719,.82,'#383638',.143);
    band(.029,.962,.813,.831,'#363738',.15);
    for(const t of [.178,.521]){
      const [x,z]=pos(t,.121);
      art.cylinder(x,z,.037,.089,y+.405,'#f6c577',10,.032,'lamp');
      art.cylinder(x,z,.006,.049,y+.494,'#493822',6);
    }
  }else if(key==='star92'){
    band(.006,.994,.386,.644,'#273631');
    band(.015,.246,.394,.639,'#fff7e6',.084);
    facadeMark(front,'STARBUCKS',.131,y+.516,.222,.222,.093,'#147457');
    sign('STARBUCKS COFFEE',.607,.517,1.111,.095);
    for(let j=0;j<8;j++)band(.05+j*.121,.069+j*.121,.024,.342,'#67482f',.043);
    for(const t of [.218,.782]){
      const [x,z]=pos(t,.408),base=art.floor(x,z)+.097;
      art.cylinder(x,z,.015,.107,base,'#372f26',6);
      art.cylinder(x,z,.094,.017,base+.107,'#8a613c',9);
      for(const s of [-.137,.137])art.box(...pos(t,.408+s),.101,.083,.082,base,'#573f36',angle);
    }
  }else if(key==='countryOven'){
    band(.018,.982,.461,height-.029,'#f9f1df');
    sign('COUNTRY OVEN',.5,.734,1.101,.481,'#ab2431');
    band(.018,.982,.353,.442,'#a1222f',.129);
    sign('CAKES AND BAKES',.5,.397,1.12,.068,'#ffeacd',.141);
    for(let j=0;j<5;j++)band(.069+j*.193,.106+j*.193,.064,.311,'#c49a6a',.039);
  }else if(key==='joyalukkas'||key==='digitalPJ'){
    const joy=key==='joyalukkas';
    windows(front,y+.437,top-.047,levels-1,'#c6d4cd',true);
    for(const a of [.023,.889])band(a,a+.087,.049,height-.031,accent,.071);
    const signY=joy?.793:1.569;
    band(.015,.985,signY-.236,signY+.237,joy?'#f5f1e4':'#fff6ee',.086);
    sign(joy?'JOYALUKKAS':'RELIANCE DIGITAL',.5,signY,front.length*.896,.407,'#a81631',.104);
    if(!joy)band(.004,.996,.446,.526,'#b91f2f');
    for(const t of [.186,.28,.731,.822]){
      band(t-.042,t+.042,.061,.151,'#896951');
      front.panel(t-.032,t+.032,y+.154,y+.264,joy?'#ffd981':'#8ebde9','window-light',.084);
    }
  }else if(key==='rbiHyd'||key==='ghmcHQ'){
    const bank=key==='rbiHyd';
    windows(front,y+.59,top-.109,levels-1,bank?'#d5cdb8':'#a3bcca',false);
    const count=bank?10:14;
    for(let j=0;j<=count;j++){
      const t=.014+.972*j/count;
      band(t-.011,t+.011,.563,height-.046,j%3?paint:accent,.075);
    }
    band(0,1,height-.11,height-.031,accent,.099);
    band(.298,.702,.023,1.151,bank?'#44515b':'#546d82',.069);
    for(let j=0;j<9;j++)band(.301+j*.048,.308+j*.048,.032,.571,'#dedcc9',.088);
    band(.279,.721,.515,.574,paint,.433);
    for(const t of [.3,.351,.649,.7]){
      art.box(...pos(t,.346),.095,.121,.511,y,paint,angle);
    }
    if(bank){
      band(.306,.694,.602,1.126,'#f7f6ee',.084);
      sign('RESERVE BANK OF INDIA',mid,.856,2.063,.474,'#151b21',.1);
    }else{
      band(.286,.714,.645,1.097,'#f8f7ee',.084);
      sign('GHMC',.334,.871,.658,.363,'#235d8b',.1);
      sign('GREATER HYDERABAD',.533,.957,2.981,.161,'#1f4968',.1);
      sign('MUNICIPAL CORPORATION',.533,.778,2.991,.153,'#1f4968',.1);
    }
    for(const t of [.21,.79]){
      for(const d of [.15,.396])gardenTree(art,...pos(t,d),.67,d>.3?209:41,'palm');
    }
  }else if(key==='induDeluxe'||key==='shahOld'){
    const shah=key==='shahOld';
    windows(front,y+.673,top-.035,shah?3:1,'#e6d6c5',false);
    band(.005,.995,.387,.659,shah?'#f2e5cc':'#214564');
    if(shah){
      facadeMark(front,'SG',.121,y+.521,.232,.222,.081,'#18653b',true,'SHAH GHOUSE EMBLEM');
      sign('SHAH GHOUSE',.578,.525,1.302,.167,'#942b32');
      for(const t of [.04,.916])band(t,t+.044,.052,height-.021,'#863634',.091);
    }else sign('INDU DELUXE',.5,.527,1.774,.176);
    band(.014,.986,.329,.361,accent,.119);
  }else if(hotel){
    windows(front,y+.5,top-.055,levels-1,paint,false);
    if(key==='katriya'){
      band(.301,.459,.562,height-.075,'#3f6574',.045);
      for(let j=0;j<5;j++)band(.309+j*.035,.313+j*.035,.562,height-.075,'#cbd6cd',.053);
      for(let j=1;j<8;j++)band(.301,.459,.504+j*.362,.528+j*.362,'#cbd6cd',.057);
      band(.198,.562,.473,.861,'#eae0c9');
      sign('KATRIYA',mid,.665,1.73,.361,'#154985');
      for(const t of [.248,.512])band(t-.018,t+.018,.866,height-.067,'#dfdbcd',.063);
    }else{
      for(const t of [.117,.864])band(t-.044,t+.044,.502,height-.072,'#b3916d',.062);
      band(.369,.631,.475,.898,'#423a39');
      sign('ABODE',mid,.688,1.029,.344);
    }
  }else if(key==='sakshi'||key==='tvfive'){
    windows(front,y+.428,top-.044,levels-1,'#adb8bb',true);
    if(key==='sakshi'){
      for(let i=0;i<7;i++)band((i+.05)/7,(i+.139)/7,.47,height-.059,'#bcc5c8',.061);
      band(.198,.802,.416,.961,'#f5f1e8');
      sign('SAKSHI',mid,.691,1.38,.474,'#174284');
    }else{
      band(.014,.986,height-.602,height-.05,'#ecece4');
      sign('TV5 NEWS',mid,height-.32,2.14,.46,'#0c3264');
      for(const a of [.056,.912])band(a,a+.032,.407,height-.649,'#a63a3a');
    }
  }else if(key==='mcube'){
    for(let j=0;j<23;j++){
      const c=['#d37a4c','#747797','#c5aa6d','#86536f','#69958d'][j%5];
      band((j+.12)/23,(j+.575)/23,.437,height-.043,c,.052);
    }
    band(.062,.938,.713,1.276,accent);
    sign('ASIAN CINEMAS',.292,.984,1.09,.396);
    sign('M CUBE',.716,.983,.977,.211);
  }else if(key==='tarakarama'){
    for(const a of [.021,.787]){
      band(a,a+.192,.432,height-.066,accent,.04);
      for(let j=0;j<4;j++)for(const v of [0,1,2]){
        const t=a+.019+j*.041;
        band(t,t+.032,.493+v*.247,.675+v*.247,(j+v)%2?'#a46647':'#c19973',.054);
      }
    }
    band(.219,.781,.432,height-.052,'#50372d');
    sign('ASIAN CINEMAS',mid,1.018,1.026,.345);
    sign('TARAKARAMA',mid,.656,1.325,.153);
  }else if(key==='aazebo'){
    for(const t of [.179,.5,.821])art.arch(...pos(t,.022),y+.482,.315,.389,angle,'#392821',false,'architectural');
    band(.01,.99,.935,1.249,'#352620');
    sign('AAZEBO',mid,1.102,1.01,.192,'#f5cc76');
    for(const t of [.012,.327,.651,.963])band(t,t+.025,.437,1.278,'#d6b778');
  }else if(key==='asha'){
    windows(front,y+.461,top-.056,2,paint,false);
    for(const t of [.04,.893])band(t,t+.069,.461,height-.012,accent,.053);
    band(.034,.966,.411,.867,'#fcfaf3');
    sign('ASHA HOSPITAL',mid,.641,1.725,.38,'#243761');
  }else{
    windows(front,y+.466,top-.05,2,paint,false);
    band(.074,.926,.463,.865,'#f6deba');
    sign('KAMAT',.354,.691,1.102,.215,'#b54b24');
    sign('HOTEL',.705,.691,1.073,.215,'#24407b');
    band(.119,.881,.353,.475,'#553123',.112);
    sign('VEGETARIAN',mid,.414,1.052,.101,'#ffefcd',.123);
  }
  yield;
  art.grade([pos(0,0),pos(end,0),pos(end,depth),pos(0,depth)],.092,'#bda995');
  const publicOffice=key==='rbiHyd'||key==='ghmcHQ';
  const gate=publicOffice?.135:half*1.29;
  // The approach lane runs diagonally past Katriya, well beyond the garden.
  const curbByVenue:Partial<Record<CentralKey,number>>={
    katriya:2.067,tarakarama:.583,kamat:.291,hashi:1.566,rbiHyd:1.027,
    ghmcHQ:1.379,induDeluxe:.235,shahOld:.953,
  };
  const curb=curbByVenue[key]??depth+.171;
  art.path([pos(mid,.036),pos(mid,curb)],Math.min(.615,front.length*.321),.102,'#d5c6b1');
  if(depth>.47){
    for(const t of [0,end]){
      const s=t===0?1:-1;
      const bound=t+s*.103/front.length;
      const margin=key==='shahOld'&&!t?depth-.242:depth-.059;
      compoundWall(art,[pos(bound,.13),pos(bound,margin),pos(t===0?mid-gate:mid+gate,margin)],.159,paint);
      const n=Math.max(1,Math.floor((Math.abs(t-mid)-gate)*front.length/.164));
      for(let j=0;j<n;j++){
        const u=t+s*(.166/front.length+(j+.5)*(Math.abs(t-mid)-gate-.203/front.length)/n);
        const [x,z]=pos(u,margin-.151);
        art.rock(x,z,.085,.099,art.floor(x,z)+.137,j%2?'#497544':'#5b8745',j,'canopy');
      }
      if(front.length>1.8&&key!=='shahOld')gardenTree(art,...pos(t+s*.091,.234),.543,t?137:121,hotel?'palm':'flower');
    }
  }else for(const t of [.057,.94]){
    const [x,z]=pos(t,.133),low=art.floor(x,z)+.095;
    art.box(x,z,.174,.131,.075,low,'#967258',angle);
    art.rock(x,z,.081,.103,low+.113,'#57853c',t,'canopy');
  }
  if(key==='ghmcHQ'){
    for(const start of [.106,.702])parkingSpaces(art,pos(start,.157),pos(start+.089,.157),3,1,.114);
  }
  if(key==='katriya'||key==='abode'){
    parkingSpaces(art,pos(.127,.053),pos(mid-gate-.049,.053),key==='katriya'?2:3,1,.11);
    if(key==='abode')parkingSpaces(art,pos(.631,.053),pos(.87,.053),4,1,.11);
  }
}
