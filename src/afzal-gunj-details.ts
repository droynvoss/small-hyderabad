import { doorOn, openArch, wideSteps, yard } from './heritage-district-kit';
import { boundaryPier, hospitalIron, ironBoundary } from './landmark-boundary-kit';
import { edgeFacing, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const stone='#ab9e8b', dress='#c9b89b', pale='#d9ccb0', roof='#b0aa98';
const dark='#62675e', recess='#827967';

function cornice(face:Wall,height:number) {
  face.ledge(0,1,height-.062,height-.026,.091,dress);
  face.ledge(0,1,height-.019,height+.039,.115,pale);
}

function jali(face:Wall,t:number,y:number,w:number,h:number) {
  const u=w*.5/face.length;
  face.panel(t-u,t+u,y,y+h,recess,'solid',.052);
  for(let row=0;row<3;row++)for(let i=0;i<3;i++){
    const a=t+u*(i*.59-.71),b=a+u*.27,c=y+h*(.10+row*.29);
    face.panel(a,b,c,c+h*.125,pale,'solid',.059);
  }
}

function* wardFaces(art:SiteArt,outline:Ring,y:number,h:number,levels:number,masonry=false,inward=false) {
  for(const [side,face] of walls(art,outline,inward).entries()){
    if(face.length<.29)continue;
    face.ledge(0,1,y+.06,y+.132,.082,'#a49680');
    cornice(face,y+h);
    const bays=Math.max(1,Math.round(face.length/(masonry?.62:.58))), row=(h-.18)/levels;
    for(let floor=0;floor<levels;floor++){
      const base=y+.151+floor*row;
      if(floor>0)face.ledge(0,1,base-.060,base-.026,.063,dress);
      for(let j=0;j<bays;j++){
        const t=(j+.5)/bays, aw=Math.min(.36,face.length*.76/bays);
        doorOn(art,face,t,base+.019,aw,row*.69,dress,dark,floor===2?'pointed':'round',(j+2*floor+side)%7===2);
        if(masonry&&floor===1&&j%3===1){
          face.ledge(t-.28/bays,t+.28/bays,base-.025,base+.009,.115,pale);
          jali(face,t,base-.017,aw*.91,.060);
        }
        if(masonry&&floor===0&&j>0){
          const a=j/bays;
          face.ledge(a-.035/bays,a+.035/bays,y+.138,y+h-.089,.055,'#b9aa90');
        }
      }
      yield;
    }
  }
}

export function* osmaniaHospital(art:SiteArt,outline:Ring,eastWard?:Ring) {
  const f=frame(outline);
  const q=yard(art,92.53,361.16,-.296);
  const y=art.floor(f.x,f.z)+.018,h=1.48,top=y+h;
  const courts=[
    q.rectangle(-4.81,-.03,4.34,2.52),
    q.rectangle(.03,-.79,3.59,1.13),
    q.rectangle(4.81,-.03,4.25,2.54),
  ];
  art.prism(outline,y-.14,h+.14,stone,roof,courts);
  yield* wardFaces(art,outline,y,h,3,true);
  for(const court of courts){
    art.grade(court,.045,'#a4a180');
    roofEdge(art,court,top-.023,'#bdb096',.097);
    const bounds=frame(court);
    if(bounds.d>1.5){
      art.path([bounds.at(-bounds.w*.43,0),bounds.at(bounds.w*.43,0)],.30,.060,'#b3a78e');
      for(const u of [-.33,.33])art.tree(...bounds.at(u*bounds.w,.49),.54,'#718361');
    }
    yield* wardFaces(art,court,y,h,2,false,true);
  }
  for(const [u,v] of [[-7.15,2.44],[-3.55,2.63],[3.50,2.63],[7.15,2.44]]){
    const porch=q.rectangle(u,v,.87,.68);
    art.prism(porch,y+.026,h+.095,'#b0a28c','#b9ad97');
    const face=edgeFacing(walls(art,porch),.294,.958);
    for(const floor of [0,1,2])doorOn(art,face,.51,y+.145+floor*.413,.36,.305,pale,dark,floor===2?'pointed':'round',floor===1);
    cornice(face,top+.081);
    q.box(u,v,.52,.46,.077,top+.104,dress);
    yield;
  }
  const centreBase=q.rectangle(0,2.33,3.29,1.82);
  art.prism(centreBase,y-.055,h+.27,'#ada18d',roof);
  const gate=edgeFacing(walls(art,centreBase),.294,.958);
  const [gx,,gz]=gate.point(.50,y,.12),portal=yard(art,gx,gz,q.turn);
  openArch(art,portal,1.52,1.06,y+.025,.92,1.13,.29,dress,pale);
  doorOn(art,gate,.50,y+.069,.92,.87,dress,'#565b51','pointed');
  for(const t of [.15,.85]){
    doorOn(art,gate,t,y+.20,.26,.54,pale,dark,'pointed');
    doorOn(art,gate,t,y+.985,.31,.37,dress,dark,'round');
  }
  jali(gate,.50,y+1.174,.88,.199);
  cornice(gate,y+1.61);
  word(gate,'OSMANIA GENERAL HOSPITAL',.50,y+1.434,.018,'#685d4e',false,.086);
  const walk=portal.at(0,.79),base=Math.min(y,art.floor(...walk)+.031);
  wideSteps(art,portal,0,.6,1.42,y-base+.087,.40,base,'#b5a689',4);

  const tower=q.rectangle(0,1.23,2.18,2.01);
  art.prism(tower,top-.077,.56,'#af9e82','#c4b49a');
  for(const face of walls(art,tower)){
    cornice(face,top+.453);
    for(const t of [.24,.50,.76])doorOn(art,face,t,top+.065,.19,.295,pale,'#656356','pointed');
  }
  const [tx,tz]=q.at(0,1.20);
  art.cylinder(tx,tz,.94,.115,top+.455,'#c7b99f',16);
  art.cylinder(tx,tz,.79,.282,top+.564,'#ac9b80',16,.77);
  art.cylinder(tx,tz,.86,.053,top+.805,pale,16);
  art.dome(tx,tz,.795,.80,top+.849,'#b5a386',true);
  art.cylinder(tx,tz,.036,.173,top+1.618,'#9e8762',10,.010);
  yield;
  for(const [u,v,scale] of [[-7.23,2.13,1],[7.18,2.10,1],[-7.30,-2.06,.77],[7.02,-2.08,.77],[-1.13,1.76,.48],[1.13,1.76,.48]]){
    const [x,z]=q.at(u,v),b=top+.036;
    art.cylinder(x,z,.476*scale,.090,b,dress,8);
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4;
      art.cylinder(x+Math.cos(angle)*.333*scale,z+Math.sin(angle)*.333*scale,.054*scale,.27*scale,b+.078,pale,7);
    }
    art.cylinder(x,z,.467*scale,.075,b+.075+.27*scale,dress,12);
    art.dome(x,z,.40*scale,.42*scale,b+.136+.27*scale,'#aa987b');
    art.cylinder(x,z,.037*scale,.13*scale,b+.117+.70*scale,'#a28560',8,.006);
    yield;
  }
  if(eastWard){
    const eastern=frame(eastWard), base=art.floor(eastern.x,eastern.z)+.019;
    art.prism(eastWard,base-.08,.97,'#b6aa96','#a8a594');
    yield* wardFaces(art,eastWard,base,.89,2);
  }
  const lawn:Ring=[[89.18,368.42],[92.51,367.44],[94.31,368.97],[95.19,371.53],[90.95,372.74]];
  const eastLawn:Ring=[[97.34,368.05],[98.02,366.55],[100.92,365.86],[103.20,365.99],
    [104.82,367.98],[98.36,370.57]];
  for(const court of [lawn,eastLawn]){
    art.grade(court,.044,'#88936a');
    art.path([...court,court[0]],.102,.076,'#a89f83');
    yield;
  }
  art.path([walk,[92.44,365.87],[92.52,366.87]],.34,.065,'#b8ab91');
  const westGate:MapPoint=[95.94,371.68],eastGate:MapPoint=[97.60,371.20];
  yield* ironBoundary(art,[
    [[76.31,372.24],[76.62,374.70],[77.34,376.48],[77.98,376.31]],
    [[79.01,376.05],[79.19,375.99],[83.21,374.84],[89.91,373.24],westGate],
    [eastGate,[103.10,369.04],[105.60,367.86],[108.35,366.21],[109.32,365.51],
      [110.99,363.80],[111.57,362.82],[111.55,361.24]],
  ],hospitalIron);
  for(const post of [westGate,eastGate])boundaryPier(art,post,-.295,.43,'#c7baa0','#ddd3ba');
  yield* ironBoundary(art,[[westGate,[95.69,371.22]],[eastGate,[97.42,370.71]]],
    {...hospitalIron,plinth:0,height:.34,postPitch:.49});
  for(const [x,z] of [[89.68,368.82],[92.54,369.08],[94.96,369.11],[98.18,370.61],[98.98,368.73],[103.00,367.29]]){
    poleLight(art,x,z,.46);
    art.tree(x-.37,z+.21,.74,'#6d815b');
  }
  for(const t of [.24,.50,.77]){
    const [x,,z]=gate.point(t,y,.67);
    art.uplight(x,z,3.5,6);
  }
}

export function* riverWall(art:SiteArt,path:MapPoint[],height:number) {
  for(const [i,b] of path.slice(1).entries()){
    const a=path[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const count=Math.ceil(length/.87);
    const at=(t:number):MapPoint=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    for(let j=0;j<count;j++){
      const p=at(j/count),q=at((j+1)/count),pY=art.floor(...p),qY=art.floor(...q);
      art.beam([p[0],pY+height*.33,p[1]],[q[0],qY+height*.33,q[1]],.14,
        ['#9f9583','#a59b8a','#a39885'][(i+j)%3],height);
      art.beam([p[0],pY+height*.82,p[1]],[q[0],qY+height*.82,q[1]],.171,'#c1b399',.049);
    }
    yield;
  }
}
