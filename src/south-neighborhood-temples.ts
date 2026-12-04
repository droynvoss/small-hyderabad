import { doorOn, flutedColumn, wideSteps, yard, type Yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { type Point3, type Ring, type SiteArt } from './site-model-kit';
import { along, litWalk, railings, visitors, walk } from './southeast-art';

const granite='#9b8a73',moulding='#b29e80',darkStone='#756b59';

function cornices(q:Yard,u:number,v:number,w:number,d:number,y:number,colors:string[]){
  colors.forEach((color,i)=>q.box(u,v,w-i*.06,d-i*.046,.045,y+i*.044,color));
}

function oldShrine(art:SiteArt,q:Yard,u:number,v:number,y:number,width:number,depth:number){
  q.box(u,v,width,depth,.64,y,granite);
  const front=edgeFacing(walls(art,q.rectangle(u,v,width,depth)),-Math.sin(q.turn),Math.cos(q.turn));
  doorOn(art,front,.50,y+.014,width*.42,.46,moulding,'#4e4a40','pointed');
  cornices(q,u,v,width+.13,depth+.13,y+.61,[darkStone,moulding,granite]);
  for(let i=0;i<6;i++){
    const w=width*(.84-i*.103),d=depth*(.81-i*.097),level=y+.74+i*.083;
    q.box(u,v,w,d,.077,level,i%2?'#a2947b':'#ad997f');
    q.box(u,v,w-.10,d-.10,.028,level+.038,'#8e7e68');
    for(const dx of [-.29,0,.29])
      q.box(u+w*dx,v+d*.5,.07,.035,.038,level+.012,moulding);
  }
  art.dome(...q.at(u,v),width*.13,.144,y+1.23,'#bdab90',false);
  art.cylinder(...q.at(u,v),.026,.116,y+1.351,'#b89654',9,.009);
}

export function* keshavagiri(art:SiteArt){
  const q=yard(art,150.23,903.38,-1.40);
  const summit=q.grade(0,0)+.68;
  const face=q.rectangle(0,-.13,3.23,3.18);
  const bedrock=[
    [148.43,901.23,.62,.46],[148.28,902.81,.63,.48],[148.86,903.67,.78,.58],
    [148.57,904.96,.70,.47],[149.08,905.71,.73,.55],[149.89,906.11,.77,.62],
    [150.94,905.91,.77,.63],[151.91,905.2,.68,.52],[152.17,904.57,.54,.38],
    [149.85,901.07,.72,.59],[150.55,901.29,.61,.48],[151.5,901.67,.64,.37],
    [152.06,902.55,.52,.32],[152.27,903.58,.48,.31],[149.48,904.77,.88,.61],
  ];
  for(const [i,[x,z,r,h]] of bedrock.entries()){
    const ground=art.floor(x,z);
    art.rock(x,z,r,h,ground+.09,['#9c8e79','#ad9c86','#8e8171','#a2957d'][i%4],i*.71);
    art.rock(x+r*.38,z+r*.15,r*.58,h*.70,ground+h*.27,'#ac9c83',i*.89);
  }
  art.prism(face,Math.min(...face.map(p=>art.floor(...p)))-.08,
    summit-Math.min(...face.map(p=>art.floor(...p)))+.08,darkStone,'#b7a78c');
  roofEdge(art,face,summit-.076,moulding,.080);

  const hall=yard(art,...q.at(0,.24),q.turn);
  hall.box(0,0,2.11,1.72,.115,summit,granite);
  hall.box(0,0,1.96,1.57,.062,summit+.106,moulding);
  for(let row=0;row<4;row++)for(let col=0;col<7;col++){
    const u=(col-3)*.282,v=(row-1.5)*.405;
    flutedColumn(art,...hall.at(u,v),summit+.160,.55,.052,granite,moulding);
    hall.box(u,v,.138,.125,.051,summit+.670,moulding);
  }
  hall.box(0,0,2.03,1.61,.084,summit+.71,'#a79377');
  cornices(hall,0,0,2.17,1.74,summit+.79,[darkStone,moulding,'#bea98e']);
  for(let i=0;i<10;i++){
    hall.box((i-4.5)*.197,.872,.092,.064,.072,summit+.813,granite);
  }
  oldShrine(art,q,0,-.89,summit,1.13,.75);
  oldShrine(art,q,-1.50,-.56,summit-.10,.69,.68);
  oldShrine(art,q,1.21,-1.04,summit-.10,.62,.59);
  yield;

  const approach:Ring=[[153.00,905.27],[152.61,904.99],[152.18,904.70],[151.97,904.29],[151.76,903.58]];
  const lower=art.floor(...approach[0])+.114,upper=summit+.145;
  const length=approach.slice(1).reduce((total,[x,z],i)=>total+Math.hypot(x-approach[i][0],z-approach[i][1]),0);
  let walked=0,previous:Point3[]=[];
  for(let i=1;i<approach.length;i++){
    const [x,z]=approach[i-1],[u,v]=approach[i],dx=u-x,dz=v-z,dist=Math.hypot(dx,dz),heading=Math.atan2(dz,dx);
    const count=Math.ceil(dist/.087);
    for(let n=0;n<count;n++){
      const t=(n+.5)/count;
      const step=yard(art,x+dx*t,z+dz*t,heading+Math.PI/2);
      const ground=step.grade(0,0)-.025,top=Math.max(ground+.135,lower+(upper-lower)*(walked+dist*t)/length);
      step.box(0,0,.42,dist/count+.014,top-ground,ground,granite);
      step.box(0,0,.435,dist/count+.015,.019,top,moulding);
      const posts=[-.235,.235].map(side=>step.point(side,0,top+.196));
      if(n%3===0||n===count-1){
        for(const [px,py,pz] of posts)art.cylinder(px,pz,.015,.195,py-.195,'#656b5f',6,.014);
      }
      if(previous.length)for(let side=0;side<2;side++)art.beam(previous[side],posts[side],.017,'#747467');
      previous=posts;
    }
    walked+=dist;
  }
  for(const [x,z] of [[152.27,904.66],[149.68,903.53],[150.11,905.30],[152.81,905.25]] as Ring)
    art.uplight(x,z,2.7,6);
  for(const u of [-.74,.74])art.glow(...hall.at(u,.55),summit+.40,1.88,2.1);
  for(const [x,z] of [[148.57,905.62],[151.47,901.16],[152.48,904.59]] as Ring)art.tree(x,z,.59,'#667750');
  visitors(art,[[152.79,905.63],[153.26,905.83]]);
}

export function* peeliDargah(art:SiteArt){
  const q=yard(art,143.60,1016.59,1.74),white='#e1d7be',gold='#be9c59',trim='#f1e0bb';
  const base=q.grade(0,0)+.10;
  const shrine=q.rectangle(.10,-.18,1.4,1.53);
  art.prism(shrine,Math.min(...shrine.map(p=>art.floor(...p)))-.055,.64,white,'#c8bba0');
  const front=edgeFacing(walls(art,shrine),-Math.sin(q.turn),Math.cos(q.turn));
  for(const f of walls(art,shrine)){
    f.ledge(0,1,base+.43,base+.493,.042,trim);
    for(const t of [.18,.5,.82])doorOn(art,f,t,base+.051,.22,.34,'#c9b796','#65665a','scallop');
  }
  doorOn(art,front,.5,base+.015,.35,.4,'#cab791','#5b5346','scallop');
  const [dx,dz]=q.at(.1,-.18);
  art.cylinder(dx,dz,.52,.148,base+.493,'#bb9e65',24,.48);
  art.dome(dx,dz,.465,.61,base+.64,'#c7ac6e');
  art.profile(dx,dz,base+1.236,[[.048,0],[.04,.036],[.035,.059],[.021,.113],[.005,.16]],gold,10);
  for(let n=0;n<10;n++){
    const th=n*Math.PI/5;
    for(let i=0;i<9;i++){
      const phi=.12+i*.147,r=.466*Math.cos(phi),h=.64+Math.sin(phi)*.602;
      art.box(dx+Math.cos(th)*r,dz+Math.sin(th)*r,.023,.023,.022,base+h,'#f9d685',0,'lamp');
    }
  }
  art.glow(dx,dz,base+.88,2.45,4.2);
  yield;

  const gate=yard(art,141.84,1016.76,1.74),gy=gate.grade(0,0)+.09;
  for(const u of [-.43,.43]){
    gate.box(u,0,.23,.24,.67,gy,white);
    gate.box(u,0,.30,.32,.041,gy+.653,trim);
  }
  const rim:Point3[]=[];
  for(let i=0;i<=24;i++){
    const a=Math.PI*i/24,r=.315*(1+.061*Math.cos(a*9)),u=r*Math.cos(a);
    const y=gy+.419+r*Math.sin(a)*.89;
    rim.push(gate.point(u,.136,y));
    gate.box(u,0,.042,.25,Math.max(.032,gy+.69-y),y,white);
  }
  for(let i=1;i<rim.length;i++)art.beam(rim[i-1],rim[i],.031,trim,.047);
  gate.box(0,0,1.1,.31,.055,gy+.69,white);
  gate.box(0,0,1.12,.33,.034,gy+.749,trim);
  for(let i=0;i<11;i++){
    const u=(i-5)*.093;
    gate.box(u,.146,.063,.075,.091,gy+.769,white);
    const [x,z]=gate.at(u,.171);
    art.rock(x,z,.035,.034,gy+.851,white,.38);
  }
  for(const u of [-.46,.46])for(const v of [-.091,.091]){
    const [x,z]=gate.at(u,v);
    art.cylinder(x,z,.049,.313,gy+.787,white,8,.037);
    art.cylinder(x,z,.062,.035,gy+1.086,trim,8);
    art.dome(x,z,.054,.079,gy+1.121,gold);
    art.cylinder(x,z,.012,.067,gy+1.194,gold,7,.004);
  }
  for(let i=0;i<15;i++){
    const u=(i-7)*.042;
    if(Math.abs(u)<.045)continue;
    const top=.36+Math.sqrt(Math.max(0,1-(u/.31)**2))*.093;
    gate.box(u,.035,.013,.026,top,gy,'#9e7e43','metal');
    if(i%2===0)art.rock(...gate.at(u,.049),.024,.025,gy+.256,gold,.78);
  }
  gate.box(0,.166,.47,.026,.119,gy+.512,'#4c473b');
  const plaque=edgeFacing(walls(art,gate.rectangle(0,.166,.47,.026)),-Math.sin(gate.turn),Math.cos(gate.turn));
  word(plaque,'ASHIQ-E-KHWAJA',.5,gy+.58,.008,'#edd594',false,.015,'lamp');
  walk(art,[[141.18,1016.76],[141.88,1016.74],[142.67,1016.71]],.56,'#b8a994');
  art.glow(...gate.at(.19,.27),gy+.4,1.9,3.1);
  for(let i=0;i<4;i++){
    const shop=yard(art,141.38-i*.25,1013.60+i*.57,1.97),y=shop.grade(0,0)+.065;
    const colors=['#aa9878','#b8ab8a','#a89b80','#c4ad85'];
    const trim=['#738075','#867a62','#6f8a82','#a48662'][i];
    shop.box(0,0,.57,.47,.304,y,colors[i]);
    shop.box(0,.245,.44,.028,.208,y+.014,'#4c5b53');
    shop.box(0,.273,.55,.23,.043,y+.245,trim);
    shop.box(0,.254,.48,.032,.056,y+.291,colors[(i+1)%4]);
    for(const side of [-1,1])shop.box(side*.24,.278,.026,.023,.245,y+.01,trim);
    const [sx,sz]=shop.at(.12,.264);
    art.glow(sx,sz,y+.23,.68,1.35);
  }
  visitors(art,[[141.38,1016.83],[141.86,1017.06],[142.34,1016.81]]);
}

const ornament=['#28738c','#b38348','#ae6659','#65957f','#dcab64'];

export function* jillelaguda(art:SiteArt){
  const q=yard(art,651.33,805.99,-1.47),y=q.grade(0,0)+.035;
  const front=.47,base=y+.19;
  const white='#dbd5c1',blue='#3d799f',maroon='#935748',gold='#d8a849';
  q.box(0,0,2.25,1.11,.195,y,white);
  q.box(0,-.30,2.16,.48,.49,base,white);
  q.box(0,.05,2.20,1.12,.094,base+.48,white);
  cornices(q,0,.05,2.31,1.15,base+.572,[maroon,blue,'#b4b889']);
  for(const u of [-1.04,-.84,-.63,-.37,.37,.63,.84,1.04]){
    flutedColumn(art,...q.at(u,front),base,.507,.035,blue,gold);
    q.box(u,front,.095,.089,.04,base+.17,maroon);
    q.box(u,.6,.034,.038,.13,base+.68,'#5e998c');
  }
  q.box(0,.6,2.28,.028,.032,base+.803,blue);
  for(let i=0;i<24;i++){
    const u=(i-11.5)*.094;
    q.box(u,.595,.022,.026,.102,base+.704,i%4===1?gold:blue);
  }
  const entry=edgeFacing(walls(art,q.rectangle(0,-.30,2.16,.48)),-Math.sin(q.turn),Math.cos(q.turn));
  doorOn(art,entry,.5,base+.008,.50,.43,gold,'#55493d','round',true);
  wideSteps(art,q,0,1.06,.61,.185,.50,y,gold,9);
  for(const u of [-.326,.326])art.beam(q.point(u,1.15,y+.055),q.point(u,.59,base+.063),.038,blue);
  const tower=yard(art,...q.at(0,.238),q.turn);
  for(let level=0;level<5;level++){
    const w=1.04-level*.133,d=.63-level*.077,b=base+.656+level*.184;
    tower.box(0,0,w,d,.151,b,ornament[level]);
    cornices(tower,0,0,w+.068,d+.062,b+.122,[blue,maroon,gold]);
    for(const face of walls(art,tower.rectangle(0,0,w,d))){
      const n=Math.max(2,Math.floor(face.length/.15));
      for(let i=0;i<n;i++){
        const t=(i+.5)/n,c=ornament[(i+level)%ornament.length];
        doorOn(art,face,t,b+.018,.103,.10,'#c7a46e','#6b7163','round');
        const [x,py,z]=face.point(t,b+.058,.101);
        art.cylinder(x,z,.026,.061,py-.042,c,7,.020);
        art.ellipsoid(x,z,py+.033,.018,.021,.018,'#d6ad73');
      }
    }
    yield;
  }
  const crown=base+1.545;
  tower.box(0,0,.45,.36,.076,crown,maroon);
  for(const u of [-.174,0,.174]){
    art.dome(...tower.at(u,0),.042,.071,crown+.075,gold);
    art.cylinder(...tower.at(u,0),.012,.057,crown+.141,gold,7,.003);
  }
  const court:Ring=[[651.90,805.50],[653.79,806.98],[654.13,807.49],[653.58,808.29],[652.14,808.18],[651.84,807.24]];
  art.grade(court,.079,'#ac9b7f');
  walk(art,[[648.79,804.80],[649.70,804.73],[650.81,804.92],[652.24,805.86],[652.53,806.24]],.31,'#bfaf93');
  const enclosure:Ring=[[649.63,805.20],[650.41,805.29],[650.70,805.63]];
  along(enclosure,.56,([x,z])=>art.box(x,z,.071,.073,.19,art.floor(x,z)+.061,white));
  art.path(enclosure,.095,.133,'#9f9e8c');
  railings(art,enclosure,.145,'#7e826a');
  litWalk(art,[[652.56,807.14],[653.64,807.95]],.71,.25);
  art.uplight(...q.at(-.57,.70),2.6,6);
  art.uplight(...q.at(.57,.70),2.6,6);
  art.glow(...q.at(0,.59),base+.36,1.93,3.4);
  art.tree(654.36,805.13,.66,'#69825a',true);
  art.tree(654.16,807.67,.77,'#647953');
  visitors(art,[[651.68,805.28],[652.84,806.60],[652.21,807.96]]);
}
