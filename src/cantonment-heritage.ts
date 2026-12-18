import { stoneWalk } from './alwal-scenery';
import { doorOn, gable, openArch, wideSteps, yard } from './heritage-district-kit';
import { roofEdge, walls, word } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import outlines from './cantonment-layout.json';
import { picketClubGrounds } from './secunderabad-club-grounds';

const slate='#59665e',amber='#e3bb83';
const baseAt=(art:SiteArt,p:Ring)=>Math.min(...p.map(at=>art.floor(...at)))-.065;

function block(art:SiteArt,p:Ring,h:number,paint:string,cap=paint) {
  const f=frame(p),y=art.floor(f.x,f.z)+.035,base=baseAt(art,p);
  art.prism(p,base,y+h-base,paint,cap);
  return {f,y,s:yard(art,f.x,f.z,-f.angle)};
}

function masonry(art:SiteArt,p:Ring,y:number,height:number,color:string) {
  for(let h=.12;h<height;h+=.17)roofEdge(art,p,y+h,color,.023);
}

export function* trimulgherryJail(art:SiteArt) {
  const [p]=outlines.jail as Ring[],q=yard(art,489.86,-727.75);
  const white='#f1e6ce',brick='#984b3c',stone='#ab9983',iron='#394853';
  const outer:Ring=[[-6.44,-5.99],[1.29,-5.99],[1.77,-5.16],[6.65,-5.16],[6.65,5.68],
    [5.48,5.68],[5.27,5.24],[3.42,5.24],[3.19,5.68],[-6.44,5.68]];
  art.grade(outer.map(([x,z])=>q.at(x,z)),.034,'#8b9e6a');
  // Follow each change of slope with a stone plinth, rendered wall and coping.
  const wallPath:Ring=[[-.7,5.68],outer[9],...outer.slice(0,9),[.22,5.68]];
  for(let j=1;j<wallPath.length;j++){
    const [x,z]=wallPath[j-1],[a,b]=wallPath[j],count=Math.ceil(Math.hypot(a-x,b-z)/.94);
    for(let i=0;i<count;i++){
      const u=x+(a-x)*i/count,v=z+(b-z)*i/count,dx=(a-x)/count,dz=(b-z)/count;
      const h=q.grade(u,v),end=q.grade(u+dx,v+dz);
      for(const [offset,height,width,paint] of [[.083,.202,.176,stone],[.321,.321,.121,'#d8c7a8'],[.498,.054,.149,brick],[.535,.034,.159,white]] as const){
        art.beam(q.point(u,v,h+offset),q.point(u+dx,v+dz,end+offset),height,paint,width);
      }
      q.box(u,v,.174,.174,.584,h,stone);
      q.box(u,v,.211,.211,.052,h+.563,white);
    }
    if(count>6)yield;
  }
  const gate=yard(art,...q.at(-.24,5.68)),h=q.grade(-.24,5.68)+.039;
  openArch(art,gate,1.337,.697,h,.703,1.076,.325,white,brick);
  for(const s of [-1,1]){
    gate.box(.662*s,0,.346,.45,1.208,h-.041,white);
    gate.box(.662*s,0,.391,.49,.056,h+1.107,brick);
    for(let j=0;j<2;j++)gate.box(.662*s,.23,.062,.029,.261,h+.212+j*.49,iron);
    art.uplight(...gate.at(s*.766,.264),1.27,2.63);
  }
  for(let j=-5;j<=5;j++)gate.box(.148*j,0,.085,.355,.142,h+(Math.abs(j)>3?1.16:1.132),white);
  gate.box(0,.184,1.067,.051,.147,h+.762,'#323736');
  const plaque=walls(art,gate.rectangle(0,.184,1.067,.051))[2];
  word(plaque,'MILITARY REFORMATORY',.5,h+.833,.012,white,false,.012,'lamp');
  word(walls(art,gate.rectangle(0,0,1.337,.325))[2],'1858',.5,h+.992,.019,brick);
  for(let j=-5;j<=5;j++)gate.box(.062*j,0,.018,.027,.488,h,iron);
  for(const y of [.098,.42])gate.box(0,0,.686,.034,.024,h+y,iron);
  stoneWalk(art,[gate.at(0,.433),gate.at(0,-.483)],.71,true);

  const y=Math.max(...p.map(pt=>art.floor(...pt)))+.097;
  const base=baseAt(art,p);
  art.prism(p,base,y-base,stone);
  art.prism(p,y,.868,white,'#a48163');
  for(const face of walls(art,p)){
    const bays=face.length>2?10:2;
    for(let level=0;level<2;level++){
      const floor=y+level*.418;
      face.ledge(0,1,floor,floor+.042,.066,brick);
      for(let j=0;j<bays;j++){
        const t=(j+.5)/bays;
        doorOn(art,face,t,floor+.067,.333,.333,stone,iron,'pointed');
        for(const a of [-.063,0,.063]){
          const at=t+a/face.length;
          face.panel(at-.006/face.length,at+.006/face.length,floor+.095,floor+.293,'#798383','metal',.069);
        }
        if(level)face.ledge(j/bays,(j+1)/bays,floor+.054,floor+.13,.076,white);
      }
    }
    face.ledge(0,1,y+.835,y+.884,.074,white);
    if(bays>2)yield;
  }
  for(let i=0;i<4;i++){
    const wing=yard(art,...q.at(0,0),-.013+i*Math.PI/2);
    gable(art,wing,2.747,0,4.054,i===0||i===3?1.38:1.17,y+.885,.24,'#a6664f','#834f40',.114);
    for(const side of [-1,1]){
      stoneWalk(art,[wing.at(1.036,side*1.037),wing.at(4.83,side*1.037)],.24);
      art.uplight(...wing.at(3.51,side*.837),1.55,2.22);
    }
    stoneWalk(art,[wing.at(4.992,-1.034),wing.at(4.992,1.034)],.24);
    yield;
  }
  // The central lookout rises above all four galleries.
  const tower=q.rectangle(0,0,1.643,1.643);
  art.prism(tower,y,1.786,white,'#917967');
  for(const face of walls(art,tower)){
    for(let i=0;i<3;i++)doorOn(art,face,.274+i*.226,y+1.135,.285,.447,brick,iron,'pointed');
    for(const t of [1.078,1.616,1.758])face.ledge(0,1,y+t,y+t+.051,.051,brick);
    for(let i=0;i<6;i++)face.ledge(i/6,(i+.53)/6,y+1.792,y+1.941,.086,white);
  }
  for(const u of [-.782,.782])for(const v of [-.782,.782]){
    if(v>0)art.uplight(...q.at(u*1.41,v*1.41),1.84,2.24);
    art.cylinder(...q.at(u,v),.167,1.969,y,'#d9c6ac',8);
    art.cylinder(...q.at(u,v),.195,.089,y+1.911,brick,8);
    for(let j=0;j<6;j++)q.box(u+.134*Math.cos(j*Math.PI/3),v+.134*Math.sin(j*Math.PI/3),.078,.078,.11,y+2,white);
  }
  yield;
  // Rebuild the ancillary buildings on their mapped foundations.
  for(const [x,z,w,d] of [[-4.315,-5.137,1.17,.752],[4.915,-4.24,2.465,.859],
    [-3.46,2.138,1.312,1.046],[-5.208,2.341,1.132,1.276],[-2.994,3.351,.911,.537],[5.43,2.86,.826,2.258]]){
    const b=yard(art,...q.at(x,z),d>w?Math.PI/2:0),l=Math.max(w,d),r=Math.min(w,d);
    const outline=b.rectangle(0,0,l,r),g=b.grade(0,0),low=baseAt(art,outline);
    art.prism(outline,low,g+.396-low,'#dbcfb7');
    gable(art,b,0,0,l+.078,r+.085,g+.4,.154,'#a15c46','#874937',.119);
    for(const face of walls(art,outline)){
      const n=Math.ceil(face.length/.421);
      for(let j=0;j<n;j++)face.panel((j+.217)/n,(j+.783)/n,g+.134,g+.325,iron,'glass');
    }
  }
  for(const [i,[x,z]] of [[-5.58,-4.42],[-5.51,-3.39],[-5.88,-1.86],[-4.28,-1.92],[-3.41,-3.57],[-1.98,-4.74],
    [2.47,-4.28],[3.26,-3.4],[5.72,-2.731],[4.22,-2.02],[2.32,-2.36],[-5.76,4.61],[-4.54,4.794],
    [-2.21,4.49],[2.07,4.38],[3.23,4.385],[4.11,2.87],[2.56,1.91]].entries()){
    art.tree(...q.at(x,z),.95+.127*(i%4),i%2?'#487242':'#66864e');
  }
}

export function* secunderabadClub(art:SiteArt) {
  yield* picketClubGrounds(art);
  const rows=outlines.club as Ring[];
  const names=new Set([3,4,5,10,11,15,16]);
  for(const [i,p] of rows.entries()){
    const tall=names.has(i),h=tall?.86:.52;
    const {f,y,s}=block(art,p,h,'#c2b7a4','#ad7963');
    masonry(art,p,y,h,tall?'#b5a38c':'#b4a491');
    if(i===16){
      gable(art,yard(art,346.37,-527.43,Math.PI/2),0,0,3.65,1.39,y+h,.256,'#a87058','#925e4d',.14);
      gable(art,yard(art,344.98,-527.19),0,0,2.07,2.25,y+h,.303,'#b27656','#9d5f46',.16);
      gable(art,yard(art,346.77,-525.07,Math.PI/2),0,0,1.36,1.02,y+h,.173,'#ac6953','#9e5846');
    }else if(p.length>7)roofEdge(art,p,y+h+.01,'#e4cdaa',.063);
    else gable(art,s,0,0,f.w+.096,f.d+.10,y+h,.12+Math.min(f.d*.11,.27),'#a87058','#925e4d',Math.min(.14,f.w*.13));
    for(const edge of walls(art,p)){
      if(edge.length<.31)continue;
      const bays=Math.max(1,Math.floor(edge.length/.48));
      for(let n=0;n<bays;n++){
        const t=(n+.5)/bays,u=.25/bays;
        edge.panel(t-u,t+u,y+.16,y+.46,slate,'glass',.025);
        edge.ledge(t-u-.02,t+u+.02,y+.125,y+.165,.051,'#d4c9ae');
        if(n%2===0)edge.panel(t-u*.76,t+u*.83,y+.185,y+.449,amber,'window-light',.03);
        if(tall){
          edge.panel(t-u*.88,t+u*.88,y+.59,y+.75,'#66796b','glass',.018);
          edge.ledge(t-u,t+u,y+.554,y+.594,.039,'#d5c7ab');
        }
      }
    }
    yield;
  }
  const port=yard(art,346.91,-530.17,Math.PI/2),y=art.floor(...port.at(0,0));
  const frontage=port.rectangle(0,0,1.54,.38);
  art.prism(frontage,y+.87,.09,'#e2d4b9');
  for(const u of [-.64,.64]){
    port.box(u,.09,.24,.34,.78,y+.095,'#b7ad99');
    port.box(u,.09,.29,.39,.11,y+.83,'#cfbfa5');
    for(let n=1;n<=5;n++)port.box(u,.268,.23,.017,.015,y+n*.143,'#9e917d');
  }
  port.box(0,-.11,1.16,.08,.66,y+.16,'#625e51');
  for(let k=-2;k<=2;k++){
    port.box(k*.201,-.054,.174,.028,.39,y+.214,k%2?'#c4a07e':'#d6bb94','window-light');
    port.box(k*.222,-.026,.026,.028,.66,y+.16,'#556958');
  }
  wideSteps(art,port,0,.66,1.27,.13,.53,y-.024,'#a5816c',7);
  for(const a of [-.64,.64])
    art.beam(port.point(a,.66,y+.21),port.point(a,.20,y+.34),.028,'#9c8769');
  art.lamp(...port.at(0,.24),y+.84);
  art.uplight(...port.at(0,.71),2.2,4.0);
  gable(art,port,0,0,1.68,.53,y+.96,.22,'#ae6246','#96583f');
  const veranda=yard(art,343.89,-527.2,1.612),level=veranda.grade(0,0);
  veranda.box(0,.084,2.24,.32,.14,level-.02,'#bcab8b');
  veranda.box(0,.084,2.32,.37,.068,level+.672,'#f3e5c4');
  for(let i=-3;i<=3;i++){
    const u=i*.35;
    veranda.box(u,.212,.054,.065,.557,level+.12,'#efdfc1');
    veranda.box(u,.212,.095,.097,.075,level+.59,'#e4cbab');
    if(i!==0)veranda.box(u-Math.sign(i)*.175,.216,.31,.035,.036,level+.29,'#f6e5be');
  }
}

