import { yard, type Yard } from './heritage-district-kit';
import { poleLight, walls, word } from './hitec-facade';
import { auto, motorbike } from './parked-two-and-three-wheelers';
import type { SiteArt, Ring } from './site-model-kit';
import type { ShrineDistrictKey } from './district-shrine-places';

const lime='#f5e7cb',stone='#b09d84',red='#b44d38',gold='#e4ae42',amber='#ec8a37';
const jade='#54897b',blue='#648da7',rose='#d97b73',dark='#59463b',green='#557951';

// Receding cornices with projecting niches, corner pots and a lotus crown.
function* vimana(art:SiteArt,q:Yard,y:number,w:number,levels:number,colors:string[]){
  const rise=w*.224;
  for(let i=0;i<levels;i++){
    const width=w*(1-.56*i/levels),h=y+i*rise,c=colors[i%colors.length];
    q.box(0,0,width,width,rise*.21,h,c);
    q.box(0,0,width*.94,width*.94,rise*.11,h+rise*.21,gold);
    q.box(0,0,width*.77,width*.77,rise*.69,h+rise*.32,lime,'lime-plaster');
    for(let j=0;j<4;j++){
      const s=yard(art,...q.at(0,0),q.turn+j*Math.PI/2);
      s.box(0,width*.399,width*.31,width*.09,rise*.70,h+.31*rise,c);
      art.arch(...s.at(0,width*.449),h+.34*rise,width*.225,rise*.59,s.angle,dark);
      art.arch(...s.at(0,width*.455),h+.34*rise,width*.12,rise*.433,s.angle,gold);
      for(const u of [-.29,.29])s.box(u*width,.395*width,width*.066,.066*width,.63*rise,h+.32*rise,colors[(i+1)%colors.length]);
      art.cylinder(...s.at(.405*width,.405*width),width*.064,rise*.34,h+.32*rise,stone,6,width*.047);
      art.dome(...s.at(.405*width,.405*width),width*.055,rise*.251,h+.657*rise,gold,false);
    }
    yield;
  }
  const top=y+rise*levels,p=q.at(0,0);
  art.cylinder(...p,w*.33,w*.064,top,stone,8,w*.307);
  art.cylinder(...p,w*.311,w*.041,top+w*.063,gold,12);
  art.dome(...p,w*.302,w*.245,top+w*.104,colors[0],false);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    art.arch(...q.at(.305*w*Math.cos(a),.305*w*Math.sin(a)),top+.088*w,.099*w,.105*w,Math.PI/2-a,lime);
  }
  art.profile(...p,top+w*.336,[[.087*w,0],[.065*w,.052*w],[.092*w,.089*w],[.071*w,.138*w],[.023*w,.17*w],[0,.232*w]],gold,10,'gold');
}

function pillar(q:Yard,u:number,v:number,y:number,h:number,c:string){
  q.box(u,v,.073,.073,h,y,lime,'lime-plaster');
  q.box(u,v,.112,.11,.075,y,c);
  q.box(u,v,.096,.095,.031,y+.074,gold);
  q.box(u,v,.113,.114,.035,y+h-.075,c);
  q.box(u,v,.149,.137,.044,y+h-.042,stone);
}

function steps(q:Yard,u:number,edge:number,w:number,top:number,n:number){
  const bottom=q.grade(u,edge+.04*n)+.055;
  for(let i=0;i<n;i++){
    const h=(top-bottom)*(n-i)/n;
    q.box(u,edge+.02+.04*i,w,.042,h+.082,bottom-.082,i%2?'#c4af90':'#dac4a5');
  }
}

function shop(art:SiteArt,q:Yard,w:number,d:number,h:number,paint:string,trim:string,title:string) {
  const y=q.grade(0,0),v=d/2;
  q.box(0,0,w,d,h+.18,y-.18,paint,'architectural');
  q.box(0,0,w+.026,d+.026,.042,y+h,lime);
  for(const side of [-1,1]){
    q.box(0,side*(v-.02),w,.04,.073,y+h+.04,paint);
    q.box(side*(w/2-.02),0,.04,d,.073,y+h+.04,paint);
  }
  const count=Math.max(2,Math.ceil(w/.43)),bay=w/count;
  for(let i=0;i<count;i++){
    const x=-w*.5+bay*(i+.5);
    q.box(x,v,bay-.036,.02,.258,y+.047,i%2?'#52646a':'#554d45','glass');
    if(h>.6){
      q.box(x,v,bay-.105,.024,.156,y+.501,'#536a70','glass');
      q.box(x,v+.016,.014,.019,.156,y+.501,lime);
      q.box(x,v+.026,bay-.068,.089,.022,y+.656,lime);
    }
    for(let j=0;j<2;j++){
      const a=x+(j-1)*bay*.5,b=a+bay*.5;
      art.surface([q.point(a,v,y+.307),q.point(b,v,y+.307),q.point(b,v+.099,y+.259),
        q.point(a,v+.099,y+.259)],j?lime:trim);
    }
  }
  q.box(0,v+.027,w,.059,.123,y+.306,trim);
  word(walls(art,q.rectangle(0,v+.027,w,.059))[2],title,.5,y+.367,Math.min(.015,.214*w/title.length),lime,false,.006,'lamp');
  if(h>.6)art.cylinder(...q.at(-w*.26,-d*.27),.086,.16,y+h+.042,'#565955',10);
}

function offeringStand(art:SiteArt,q:Yard){
  const y=q.grade(0,0)+.05;
  q.box(0,0,.393,.164,.105,y,'#87634b');
  q.box(0,0,.411,.185,.019,y+.104,lime);
  for(const s of [-1,1])q.box(s*.175,-.07,.019,.019,.261,y,dark);
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.071;
    q.box(x,0,.072,.268,.024,y+.259,i%2?gold:red);
    for(const v of [-.04,.038])art.rock(...q.at(x,v),.039,.043,y+.123,[amber,rose,gold][i%3]);
  }
}

function* maisamma(art:SiteArt) {
  // Long west sanctum and east porch share an island with a curved northern kerb.
  const pad:Ring=[[1275.39,-174.41],[1276.08,-174.55],[1278.38,-174.88],
    [1278.34,-173.41],[1275.36,-173.38],[1275.32,-173.60]];
  art.grade(pad,.089,'#d4c0a1');
  art.path([...pad,pad[0]],.074,.099,stone);
  const q=yard(art,1276.87,-173.958,.016),y=q.grade(0,0)+.209;
  q.box(-.135,0,2.62,.946,.278,y-.278,stone,'granite');
  q.box(-.135,0,2.652,.962,.044,y-.044,lime);
  q.box(-.932,0,.913,.812,.518,y,'#e9b86b','lime-plaster');
  for(const sign of [-1,1]){
    for(let i=0;i<6;i++)pillar(q,-.478+i*.313,sign*.388,y,.515,red);
    for(const x of [-1.22,-.92,-.62]){
      q.box(x,sign*.413,.222,.036,.37,y+.059,red);
      art.arch(...q.at(x,sign*.435),y+.065,.164,.324,q.angle,lime);
      art.arch(...q.at(x,sign*.441),y+.071,.111,.25,q.angle,jade);
    }
    q.box(-.587,sign*.448,1.62,.035,.112,y,red);
    for(let i=0;i<11;i++)q.box(-1.334+i*.151,sign*.45,.069,.04,.112,y,lime);
  }
  q.box(-.182,0,2.55,.934,.058,y+.508,red);
  q.box(-.182,0,2.59,.963,.048,y+.563,gold);
  q.box(-.182,0,2.535,.929,.03,y+.608,lime);
  yield* vimana(art,yard(art,...q.at(-.962,0),q.turn),y+.638,.826,3,[red,jade,amber]);
  const front=yard(art,...q.at(.951,0),q.turn-Math.PI/2);
  steps(front,0,.222,.649,y,6);
  front.box(0,.143,.908,.065,.142,y+.485,red);
  word(walls(art,front.rectangle(0,.143,.908,.065))[2],'MAISAMMA',.5,y+.553,.017,lime,false,.006,'lamp');
  yield* vimana(art,front,y+.638,.527,2,[jade,rose]);
  for(const sign of [-1,1]){
    const p=q.at(1.23,sign*.409);
    art.cylinder(...p,.016,.957,q.grade(1.23,sign*.409)+.093,gold,8);
    art.flag(q.point(1.23,sign*.409,q.grade(1.23,sign*.409)+1.054),.242,.158,3,'pennant',amber);
    art.uplight(...q.at(.784,.481*sign),1.45,3.3);
  }
  // Bonalu bunting hangs between the built edges, clear of passing vehicles.
  for(const sign of [-1,1]){
    const at=(t:number)=>q.point(-1.32+t*2.384,sign*.454,y+.811-.134*Math.sin(t*Math.PI));
    for(const t of [0,1])q.box(-1.32+t*2.384,sign*.454,.016,.016,.22,y+.618,dark);
    for(let i=0;i<21;i++){
      const a=at(i/21),b=at((i+1)/21),c=at((i+.5)/21);
      art.beam(a,b,.006,dark);
      c[1]-=.076;
      art.surface([a,b,c],[red,amber,jade,gold][i%4]);
    }
  }
  art.passengerWalk(q.point(-.38,0,y),q.point(.92,0,y),3,'stand');
  yield;
  shop(art,yard(art,1274.041,-173.894,-1.466),1.124,.719,.839,'#e1cbaf',jade,'MEDICAL');
  shop(art,yard(art,1277.78,-171.846,3.177),1.278,1.279,.794,'#d1b295',blue,'GENERAL STORES');
  shop(art,yard(art,1275.41,-172.26,3.122),.625,.422,.445,'#d1c3a9',red,'TEA');
  offeringStand(art,yard(art,1276.46,-172.416,3.14));
  yield;
  shop(art,yard(art,1279.681,-173.91,.029),.932,.968,.443,'#e3d1af','#997141','FRUIT');
  art.grade([[1275.78,-172.644],[1277.08,-172.648],[1277.07,-171.457],[1275.70,-171.65]],.046,'#bdaf93');
  // Rough grass and the tree line begin behind the north approach.
  const verge:Ring=[[1275.15,-175.94],[1274.48,-177.42],[1275.54,-178.32],[1277.23,-178.48],
    [1279.35,-177.94],[1280.38,-177.25],[1279.51,-176.44],[1277.05,-175.91]];
  art.grade(verge,.025,'#9d9e74');
  for(const [x,z,h] of [[1275.05,-177.21,.65],[1275.85,-177.52,.98],[1276.09,-177.02,.73],
    [1277.52,-177.54,.84],[1278.19,-177.35,1.18],[1278.64,-177.65,.89],[1279.48,-177.21,.918]]){
    art.tree(x,z,h,h>.9?green:'#78905f');
    art.rock(x+.213,z+.217,.178,.15,art.floor(x+.213,z+.217)+.032,'#a59b7a');
  }
  art.path([[1275.15,-175.46],[1277.14,-175.771],[1278.788,-176.063],[1279.91,-176.42]],.131,.067,'#bca282');
  art.tree(1276.89,-171.89,.957,green);
  art.tree(1279.386,-174.82,.74,'#7a965d');
  art.tree(1274.26,-175.03,.63,green);
  for(let i=0;i<3;i++)motorbike(art,[1275.956+i*.154,-172.105],.43,i===1?red:dark,.066);
  auto(art,yard(art,1275.92,-172.478,1.61),0,0,1,.055);
  poleLight(art,1275.926,-174.477,.796);
  poleLight(art,1278.28,-174.747,.818);
  art.passengerWalk([1276.08,art.floor(1276.08,-172.59)+.054,-172.59],[1276.983,art.floor(1276.983,-172.59)+.054,-172.59],2,'stand');
}

function* enclosure(art:SiteArt,edge:Ring){
  for(let i=1;i<edge.length;i++){
    const [x,z]=edge[i-1],[u,v]=edge[i],len=Math.hypot(u-x,v-z);
    const s=yard(art,x,z,Math.atan2(v-z,u-x)),n=Math.ceil(len/.59),width=len/n;
    for(let j=0;j<n;j++){
      const a=(j+.5)*width,y=s.grade(a,0);
      s.box(a,0,width+.01,.057,.286,y-.058,lime,'lime-plaster');
      s.box(a,0,width+.015,.075,.029,y+.222,stone);
      for(const dx of [-.25,.25])s.box(a+width*dx,0,width*.225,.06,.254,y-.032,red);
      s.box(j*width,0,.084,.084,.328,s.grade(j*width,0)-.05,stone);
    }
    yield;
  }
}

function* panchayatana(art:SiteArt){
  const q=yard(art,-1362.665,-1139.094,.136),y=q.grade(0,0)+.334;
  // The outer walk slopes down to the south. The roof and platform stay level.
  const edge:Ring=[q.at(1.53,-2.956),q.at(2.836,-2.956),q.at(2.836,-1.495),q.at(3.131,-1.495),q.at(3.131,2.045),q.at(1.274,2.045),
    q.at(.367,2.718),q.at(-2.295,2.718),q.at(-2.295,-2.956),q.at(.594,-2.956)];
  art.grade(edge,.044,'#cab999');
  yield* enclosure(art,edge);
  const gate=yard(art,...q.at(1.062,-2.956),q.turn+Math.PI);
  const threshold=gate.grade(0,0)+.036;
  art.path([q.at(1.06,-3.512),q.at(1.06,-1.398),q.at(1.53,-.85),q.at(1.612,.62)],.527,.067,'#c4b8a6');
  for(const sign of [-1,1]){
    pillar(gate,sign*.424,0,threshold,.56,red);
    gate.box(sign*.424,0,.171,.208,.161,threshold-.081,stone);
    gate.box(sign*.391,-.147,.025,.275,.304,threshold+.012,'#725d50','metal');
  }
  gate.box(0,0,1.073,.295,.071,threshold+.559,gold);
  gate.box(0,0,1.101,.315,.042,threshold+.626,red);
  gate.box(0,0,.816,.269,.045,threshold+.665,lime);
  for(const u of [-.298,-.151,0,.151,.298])art.dome(...gate.at(u,0),.059,u===0?.097:.072,threshold+.71,gold);
  yield;
  q.box(0,0,2.347,2.148,.731,y-.731,stone,'granite');
  q.box(0,0,2.391,2.192,.06,y-.063,lime);
  q.box(0,0,1.898,1.709,.551,y,'#d4c5a9','lime-plaster');
  for(let i=0;i<4;i++){
    const s=yard(art,...q.at(0,0),q.turn+i*Math.PI/2);
    const face=i%2?.95:.855;
    for(let j=-3;j<=3;j++){
      const u=j*(i%2?.25:.291);
      pillar(s,u,face+.136,y,.556,'#bc9671');
      art.arch(...s.at(u,face+.004),y,.21,.412,s.angle,j===0?dark:'#9e886c');
      s.box(u,face+.011,j===0?.175:.118,.021,j===0?.314:.238,y+(j===0?0:.046),j===0?'#483934':'#796249');
    }
    if(i===2)steps(s,0,1.098,.639,y,4);
    if(i===3)steps(s,0,1.196,.741,y,8);
    yield;
  }
  q.box(0,0,2.347,2.142,.067,y+.546,'#bfa281');
  q.box(0,0,2.379,2.18,.041,y+.611,lime);
  q.box(0,0,2.328,2.122,.036,y+.651,'#ded1b4');
  for(const sign of [-1,1]){
    q.box(sign*1.132,0,.043,2.115,.063,y+.686,lime);
    q.box(0,sign*1.037,2.308,.043,.063,y+.686,lime);
  }
  // The five visible towers share one slab. Smaller shrines occupy all four corners.
  const cream=['#d2b486','#a37e5c',lime];
  yield* vimana(art,q,y+.686,.947,4,cream);
  for(const u of [-.776,.776])for(const v of [-.691,.691]){
    yield* vimana(art,yard(art,...q.at(u,v),q.turn),y+.686,.563,3,cream);
  }
  for(const v of [-.65,.65])art.uplight(...q.at(1.302,v),2.48,5.3);
  const mast=q.at(1.792,.115),low=art.floor(...mast)+.068;
  art.cylinder(...mast,.098,.12,low,stone,8);
  art.cylinder(...mast,.026,1.121,low+.118,gold,12,.016,'gold');
  for(const h of [.159,.312,.975,1.114,1.202])art.cylinder(...mast,.044,.031,low+h,gold,12,.044,'gold');
  art.flag([mast[0],low+1.215,mast[1]],.264,.151,.832,'pennant',amber);
  yield;
  // East service range, north outbuildings and sheltered parking along the lane.
  const shed=yard(art,...q.at(2.428,-.024),q.turn);
  for(const u of [-.301,.301])for(const v of [-1.253,-.634,0,.634,1.253]){
    const bottom=shed.grade(u,v);
    shed.box(u,v,.05,.052,y+.37-bottom,bottom,'#817b6f','metal');
  }
  shed.box(0,0,.748,2.736,.038,y+.36,'#9197a3','metal');
  for(let i=-9;i<=9;i++)shed.box(0,i*.141,.742,.017,.016,y+.397,'#bab8b1','metal');
  for(let i=0;i<7;i++)motorbike(art,shed.at(.016,-.905+i*.287),q.turn+1.432,[dark,red,blue][i%3],.081);
  yield;
  shop(art,yard(art,...q.at(-.385,-1.94),q.turn),.798,.704,.47,'#efd6ad',red,'PRASADAM');
  shop(art,yard(art,...q.at(-1.355,-1.957),q.turn),.768,.744,.422,'#d3bd95',jade,'FLOWERS');
  offeringStand(art,yard(art,...q.at(.386,-2.447),q.turn));
  art.grade([q.at(-2.293,-2.906),q.at(-2.733,-2.906),q.at(-2.733,2.67),q.at(-2.293,2.67)],.063,'#baa986');
  for(const [u,v,h] of [[-1.73,-.761,1.215],[-1.799,.012,.694],[-1.66,1.16,1.28],[-.654,2.049,.916],
    [1.003,1.712,.847],[2.572,-2.227,1.06],[.184,2.006,.796],[-2.486,1.55,.833]]){
    const p=q.at(u,v);
    art.tree(...p,h,v>1?green:'#708951');
    for(const dx of [-.109,.128]){
      const [x,z]=q.at(u+dx,v+.024);
      art.ellipsoid(x,z,art.floor(x,z)+.117,.153,.136,.15,'#7c9759');
    }
  }
  for(const u of [-.511,.538])poleLight(art,...q.at(u,1.426),.634);
  poleLight(art,...q.at(1.776,-2.571),.761);
  const at=(u:number,v:number)=>q.point(u,v,q.grade(u,v)+.074);
  art.passengerWalk(at(1.052,-2.793),at(1.059,-1.517),4,'stand');
  art.passengerWalk(at(1.633,-.802),at(1.628,.76),3,'stand');
  art.passengerWalk(at(-1.183,1.521),at(.432,1.527),2,'stand');
}

export const shrineDistrictBuilders:Record<ShrineDistrictKey,(art:SiteArt)=>Generator<void>>={
  'shrine-district:maisamma':maisamma,
  'shrine-district:panchayatana':panchayatana,
};

