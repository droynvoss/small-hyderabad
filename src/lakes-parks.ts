import { project, seededRandom } from './geo.mjs';
import { poleLight } from './hitec-facade';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { along, bench, litWalk, railings, signAt, walk } from './southeast-art';
import type { MapPoint } from './transit-data';

const sage=['#677853','#788758','#87915c','#588060','#536f56','#788950'];
const granite=['#a09682','#b9aa93','#8e887b','#b1a58f'];
const paving='#c7bba5';
const path='#b8a78a';

export function trace([west,south,east,north]:[number,number,number,number],width:number,height:number) {
  return (x:number,y:number)=>project(west+(east-west)*x/width,north-(north-south)*y/height) as MapPoint;
}

const gandipet=trace([78.3139,17.3799,78.3182,17.3837],1250,1120);
export const kothwal=trace([78.3702,17.3115,78.3766,17.3202],1120,1522);
const ring=(at:(x:number,z:number)=>MapPoint,xy:number[][]):Ring=>xy.map(([x,z])=>at(x,z));
const close=(points:Ring):Ring=>[...points,points[0]];
const crown=(art:SiteArt,[x,z]:MapPoint,seed:number,h=.7)=>art.tree(x,z,h,sage[seed%sage.length],seed%13===5);

function shadedPavilion(art:SiteArt,[x,z]:MapPoint,r:number,roof:string,heading=0) {
  const y=art.floor(x,z)+.13;
  art.cylinder(x,z,r,.085,y-.085,'#9e927e',6);
  art.cylinder(x,z,r*.96,.06,y,'#c0b19c',6);
  for(const [u,v] of oval(x,z,r*.76,r*.76,6,heading)){
    art.cylinder(u,v,.045,.66,y,'#e0ceb1',6,.034);
    art.cylinder(u,v,.057,.052,y+.6,'#c3a984',6);
  }
  art.cylinder(x,z,r*1.13,.075,y+.65,roof,6);
  art.cylinder(x,z,r*1.13,.27,y+.724,roof,6,.12*r);
  art.cylinder(x,z,r*.116,.07,y+.995,'#9b805e',6,.02*r);
  art.box(x,z,.16,.16,.025,y+.63,'#f8d08c',0,'lamp');
}

function floralBed(art:SiteArt,[x,z]:MapPoint,r:number,spin:number,count=14) {
  const flowers=['#ba6557','#d99561','#d9b45f','#c99783','#bc7e89'];
  art.grade(oval(x,z,r,r*.8,16,spin),.113,'#71834e');
  for(let i=0;i<count;i++){
    const a=i/count*Math.PI*2+spin;
    const u=x+Math.cos(a)*r*.77,v=z+Math.sin(a)*r*.60;
    const bloom=.06+r*.07;
    art.ellipsoid(u,v,art.floor(u,v)+.19,bloom,.11,bloom,flowers[i%flowers.length],a);
  }
}

function plaza(art:SiteArt,[x,z]:MapPoint,r:number,color=paving) {
  art.grade(oval(x,z,r,r,42),.10,color);
  art.path(close(oval(x,z,r*.97,r*.97,42)),.08,.126,'#a49e86');
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    const at=(d:number):MapPoint=>[x+Math.cos(a)*d,z+Math.sin(a)*d];
    art.path([at(r*.12),at(r*.95)],.06,.129,'#888977');
  }
}

function amphitheatre(art:SiteArt,[x,z]:MapPoint,r:number,turn:number,spread:number,rows:number) {
  const base=art.floor(x,z)+.12;
  const step=.079;
  const stageR=r*.39;
  for(let row=0;row<rows;row++){
    const inner=stageR+(r-stageR)*row/rows,outer=stageR+(r-stageR)*(row+1)/rows-.022;
    const y=base+step*(row+1),n=43;
    for(let i=0;i<n;i++){
      const a=turn-spread*.5+i/n*spread,b=turn-spread*.5+(i+1)/n*spread;
      const p=(q:number,v:number,h:number):Point3=>[x+Math.cos(q)*v,h,z+Math.sin(q)*v];
      art.surface([p(a,inner,y),p(a,outer,y),p(b,outer,y),p(b,inner,y)],row%2?'#ada088':'#b9ab91');
      art.surface([p(a,inner,y-step),p(a,inner,y),p(b,inner,y),p(b,inner,y-step)],'#8c8070');
      if(i===0||i===n-1)art.surface([p(i===0?a:b,inner,base),p(i===0?a:b,inner,y),
        p(i===0?a:b,outer,y),p(i===0?a:b,outer,base)],'#9f9178');
    }
  }
  const floor=oval(x,z,stageR*.94,stageR*.94,34);
  art.prism(floor,base-.12,.135,'#9d9a85','#c3baa2');
  for(let i=0;i<=5;i++){
    const a=turn-spread*.5+i/5*spread;
    art.box(x+Math.cos(a)*r*.98,z+Math.sin(a)*r*.98,.15,.15,.033,base+step*rows+.08,'#e9d1a1',0,'lamp');
  }
}

function gardenWalk(art:SiteArt,line:Ring,wide:number,striped=false) {
  walk(art,line,wide,path,.113);
  if(striped)along(line,.27,([x,z],angle,i)=>{
    if(i%2===0)art.box(x,z,.102,wide-.06,.012,art.floor(x,z)+.138,'#827d72',-angle);
  });
}

function gardenArchway(art:SiteArt,line:Ring) {
  along(line,1.02,([x,z],heading,i)=>{
    const y=art.floor(x,z)+.13,angle=Math.PI/2-heading;
    const n=[-Math.sin(heading),Math.cos(heading)];
    art.arch(x,z,y,1.13,1.04,angle,'#d5c8b4',false);
    for(const side of [-1,1])art.box(x+side*.58*n[0],z+side*.58*n[1],.15,.16,.23,y-.07,'#b5a792',angle);
    if(i%3===0)art.box(x,z,.13,.12,.032,y+.61,'#ffdb9e',0,'lamp');
  });
}

function theatreSculpture(art:SiteArt,[x,z]:MapPoint){
  const y=art.floor(x,z)+.15,metal='#a79981';
  art.cylinder(x,z,.27,.089,y-.05,'#888376',12);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,c=Math.cos(a),s=Math.sin(a);
    const upright:Point3=[x+c*.15,y+1.11,z+s*.15];
    const tip:Point3=[x+c*(.84+i%2*.10),y+1.28+i%2*.12,z+s*(.84+i%2*.10)];
    art.beam([x+c*.26,y,z+s*.26],upright,.04,metal);
    art.beam(upright,tip,.035,metal);
    art.beam([x+c*.18,y+.65,z+s*.18],[x+c*.65,y+1.02,z+s*.65],.029,'#c0b096');
    if(i%2===0)art.box(x+c*.38,z+s*.38,.061,.053,.032,y+.044,'#fbd292',a,'lamp');
  }
  art.glow(x,z,y+.42,4.3,4.6);
}

function *gandipetPromenade(art:SiteArt){
  const shore=ring(gandipet,[[464,307],[435,294],[395,292],[361,314],[339,348],[339,387],[359,420],
    [394,442],[430,446],[461,431],[483,407]]);
  const events=ring(gandipet,[[364,326],[386,308],[426,317],[450,338],[483,360],[488,380],
    [469,417],[435,435],[393,427],[367,411],[355,386]]);
  art.grade(events,.124,'#c3b096');
  gardenWalk(art,shore,.24);
  railings(art,shore,.26,'#72766d');
  const dais=ring(gandipet,[[354,333],[365,320],[378,311],[394,308],[396,321],[385,338],[369,345]]);
  art.grade(dais,.18,'#a5ab9d');
  shadedPavilion(art,gandipet(378,326),.70,'#858a7b',.46);
  for(const [i,[x,z]] of [[381,371],[402,354],[433,349],[432,390],[448,407],[395,403]].entries()){
    const p=gandipet(x,z);
    art.grade(oval(...p,.52,.23,14,-.8),.146,i%2?'#828f57':'#8c9c62');
    if(i%2===0)crown(art,p,i,.94);
  }
  litWalk(art,shore,1.9,.12);
  yield;

  const north=ring(gandipet,[[814,450],[801,416],[781,389],[755,354],[720,329],[674,306],
    [625,288],[581,278],[549,282]]);
  art.path(north,.76,.133,'#b8a78b');
  art.path(north,.62,.140,'#cebea2');
  for(const side of [-1,1])along(north,.42,([x,z],heading,i)=>{
    const u=x-Math.sin(heading)*side*.35,v=z+Math.cos(heading)*side*.35;
    art.ellipsoid(u,v,art.floor(u,v)+.148,.18,.17,.145,i%3?'#839951':'#92a55e');
  });
  litWalk(art,north,2.3,.28);

  const south=ring(gandipet,[[480,695],[496,718],[513,742],[532,752],[552,730],[568,692],[577,656],[567,641]]);
  gardenWalk(art,south,.38);
  railings(art,south.slice(0,5),.22,'#828070');
  const rim=ring(gandipet,[[604,659],[642,659],[677,674],[710,695],[742,715],[766,738],[776,761]]);
  gardenWalk(art,rim,.39);
  litWalk(art,rim,2.2,.26);
  for(const [index,[x,z]] of [[495,731],[567,772],[620,775],[649,758],[703,753],[746,741],[779,717]].entries()){
    const p=gandipet(x,z);
    crown(art,p,index,.96+index%3*.22);
    floralBed(art,gandipet(x+13,z-16),.35,index*.8,8);
  }
  yield;

  const plazaSteps=ring(gandipet,[[834,726],[822,708],[803,695],[778,694],[753,688],[710,668]]);
  gardenWalk(art,plazaSteps,.68);
  for(let i=0;i<5;i++){
    const p=gandipet(810-i*8,700-i*3),y=art.floor(...p);
    art.box(...p,.22,.59,.036,y+.135,'#b7aa92',.16);
  }
  floralBed(art,gandipet(754,681),.65,.12,14);
  shadedPavilion(art,gandipet(669,645),.69,'#877c66',.65);
  litWalk(art,plazaSteps,1.66,-.34);
  yield;
}

export function* gandipetPark(art:SiteArt) {
  const ground=ring(gandipet,[[323,302],[474,242],[591,254],[716,270],[793,319],[828,396],
    [863,447],[953,478],[975,562],[920,629],[835,623],[798,676],[783,780],[686,841],
    [553,799],[437,710],[350,665],[273,555],[282,418]]);
  art.grade(ground,.072,'#798756');
  const entry=ring(gandipet,[[846,795],[837,739],[840,674],[856,615],[859,540],[790,540]]);
  const cross=ring(gandipet,[[768,538],[677,536],[566,541],[527,514],[486,466],[453,441]]);
  const loop=ring(gandipet,[[766,512],[770,463],[803,415],[787,374],[751,329],[701,300],[640,276],
    [580,267],[535,286],[478,305],[429,344],[457,416],[537,512],[558,547],[568,600],
    [566,652],[545,706],[527,748],[488,706],[460,640],[452,592],[466,544],[497,484]]);
  const fork=ring(gandipet,[[783,691],[702,653],[654,627],[605,598],[565,638]]);
  gardenWalk(art,entry,.83);
  gardenWalk(art,cross,.83,true);
  gardenWalk(art,loop,.42);
  gardenWalk(art,fork,.36);
  yield;

  plaza(art,gandipet(772,539),2.18,'#a4a196');
  plaza(art,gandipet(565,538),.95,'#a7a78b');
  plaza(art,gandipet(416,376),2.8,'#bdab91');
  const amp=gandipet(857,537);
  amphitheatre(art,amp,3.83,.03,3.15,11);
  theatreSculpture(art,amp);
  for(const [x,z,turn] of [[814,484,.3],[814,589,-.2]]){
    const p=gandipet(x,z),y=art.floor(...p);
    art.box(...p,1.25,.55,.065,y+.031,'#c4b9ac',turn);
    for(let i=0;i<4;i++){
      const foot:MapPoint=[p[0]+(i-1.5)*.26,p[1]-.19];
      const top:MapPoint=[foot[0]+.1,p[1]+.16];
      art.beam([foot[0],y+.05,foot[1]],[top[0],y+.63,top[1]],.045,'#b7ab95');
      art.beam([top[0],y+.63,top[1]],[p[0]+(i-1.5)*.27,y+.44,p[1]+.43],.045,'#b7ab95');
    }
  }
  amphitheatre(art,gandipet(525,302),1.61,-.55,4.55,6);
  gardenArchway(art,ring(gandipet,[[549,528],[520,507],[492,482],[468,451],[451,431]]));
  gardenArchway(art,ring(gandipet,[[823,593],[806,568],[802,542],[805,518],[820,487],[840,475]]));
  yield;

  for(const [xx,yy,r] of [[376,326,.89],[451,589,.71],[537,718,.49],[704,444,.58],[646,357,.47]])
    shadedPavilion(art,gandipet(xx,yy),r,'#8d8c75',.8);
  const play=ring(gandipet,[[538,377],[566,376],[578,359],[605,374],[616,388],[640,399],
    [669,381],[683,392],[672,417],[669,433],[653,442],[635,427],[618,436],[590,426],[565,435],[541,413]]);
  art.grade(play,.123,'#c7836b');
  const [px,pz]=gandipet(608,403),py=art.floor(px,pz)+.15;
  for(const [dx,dz,h] of [[-.6,0,.46],[.25,.13,.62],[.72,-.23,.48]]){
    art.box(px+dx,pz+dz,.30,.32,.054,py+h,'#ca9861');
    for(const side of [-1,1])art.box(px+dx+side*.14,pz+dz-.11,.033,.032,h,py,'#788992');
    art.beam([px+dx,py+h,pz+dz+.13],[px+dx,py+.063,pz+dz+.59],.14,'#c9aa64',.025);
  }
  for(const [i,q] of [[598,558],[618,575],[646,569],[675,550],[548,569],[522,585],[473,652],[496,681],[421,426],[397,416]].entries())
    floralBed(art,gandipet(...q as [number,number]),.26+(i%3)*.09,.9*i,9);
  yield;
  for(const [i,point] of [[487,324],[516,344],[579,312],[640,318],[683,335],[709,369],[743,390],
    [720,422],[683,453],[641,454],[600,460],[558,441],[541,419],[497,410],[390,445],[367,463],
    [356,495],[382,535],[418,547],[415,587],[433,629],[461,658],[508,641],[526,655],
    [539,620],[588,660],[615,671],[633,704],[601,726],[574,721],[553,763],[610,781],
    [672,790],[716,765],[742,751],[711,720],[758,710],[753,637],[700,629],[701,607],
    [832,626],[820,684],[773,766],[863,426],[875,395],[873,370]].entries())
    crown(art,gandipet(...point as [number,number]),i,.62+i%4*.16);
  for(const line of [entry,cross,loop]){
    litWalk(art,line,2.5,.43);
    along(line,3,([x,z],angle,i)=>{
      if(i%3===1)bench(art,x+Math.sin(angle)*.46,z-Math.cos(angle)*.46,angle);
    });
  }
  yield* gandipetPromenade(art);
  const [gx,gz]=gandipet(820,748);
  signAt(art,gx,gz,1.72,1.58,'GANDIPET PARK','#64705c');
}

function boardwalk(art:SiteArt,line:Ring) {
  const height=(x:number,z:number)=>art.floor(x,z)+.51;
  const timber='#a06d4f',rail='#4d5350';
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[u,v]=line[i];
    const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.52)),bearing=Math.atan2(v-z,u-x);
    const dx=Math.sin(bearing)*.24,dz=-Math.cos(bearing)*.24;
    for(let j=0;j<n;j++){
      const a=j/n,b=(j+1)/n;
      const p=(f:number,side:number,h:number):Point3=>{
        const xx=x+(u-x)*f,zz=z+(v-z)*f;
        return [xx+dx*side,height(xx,zz)+h,zz+dz*side];
      };
      art.surface([p(a,-1,0),p(a,1,0),p(b,1,0),p(b,-1,0)],j%3===1?'#ad7754':timber);
      for(const side of [-1,1]){
        const top=p(a,side,.23),base=p(a,side,-.035);
        art.beam(top,p(b,side,.23),.026,rail);
        art.beam(p(a,side,.105),p(b,side,.105),.018,rail);
        art.beam(base,top,.029,rail);
        if(j%3===0)art.beam([base[0],art.floor(base[0],base[2])-.08,base[2]],base,.107,'#8c8478');
      }
      if(j%7===0){
        const [lx,ly,lz]=p(a,1,.18);
        art.box(lx,lz,.055,.055,.04,ly,'#f3cc91',0,'lamp');
      }
    }
  }
}

function aviary(art:SiteArt,edges:Ring,entry:MapPoint) {
  const center:MapPoint=[edges.reduce((n,p)=>n+p[0],0)/edges.length,
    edges.reduce((n,p)=>n+p[1],0)/edges.length];
  const [cx,cz]=center,cap=art.floor(cx,cz)+2.22;
  art.grade(edges,.077,'#738551');
  const ridge:Point3=[cx,cap+.87,cz];
  const upper=(x:number,z:number):Point3=>[x,cap-.41+Math.cos((z-cz)*.12)*.27,z];
  along(close(edges),1.02,([x,z],_,i)=>{
    if(Math.hypot(x-entry[0],z-entry[1])<.55)return;
    const top=upper(x,z);
    art.beam([x,art.floor(x,z)+.086,z],top,.036,'#646c60');
    if(i%2===0)art.beam(top,ridge,.033,'#778475');
  });
  for(let i=0;i<edges.length;i++){
    const [a,b]=[edges[i],edges[(i+1)%edges.length]];
    for(const f of [.08,.20,.32,.44,.56,.68,.80,.90]){
      const p=(at:MapPoint):Point3=>{
        const [x,z]=at,[u,y,v]=upper(x,z);
        return [u+(cx-u)*f,y+(ridge[1]-y)*f,v+(cz-v)*f];
      };
      art.beam(p(a),p(b),f===0?.062:.033,f===0?'#707b69':'#6b806e');
    }
    const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.28);
    for(let j=0;j<count;j++){
      const x=a[0]+(b[0]-a[0])*j/count,z=a[1]+(b[1]-a[1])*j/count;
      if(Math.hypot(x-entry[0],z-entry[1])<.56)continue;
      art.beam([x,art.floor(x,z)+.083,z],upper(x,z),.012,'#687865');
    }
  }
}

export const aviaryPerches=[[696,343,.68],[737,278,-.49],[783,412,.98],[805,268,1.44],[770,484,-1.26]] as const;

function aviaryHabitat(art:SiteArt) {
  for(const [u,v,rx,rz] of [[707,414,.79,.46],[788,309,.56,.77]]){
    const [x,z]=kothwal(u,v);
    art.grade(oval(x,z,rx+.14,rz+.13,24),.085,'#9a9674');
    art.water(oval(x,z,rx,rz,24),.098,'#54847c');
    for(const offset of [-.29,.32])art.rock(x+offset,z+.30,.19,.11,art.floor(x+offset,z+.30)+.066,'#a49880');
  }
  for(const [i,[u,v]] of aviaryPerches.entries()){
    const [x,z]=kothwal(u,v),y=art.floor(x,z);
    art.tree(x+.41,z-.25,.59,sage[i]);
    art.beam([x-.21,y+.086,z],[x-.16,y+.62,z],.052,'#89785f');
    art.beam([x-.21,y+.60,z],[x+.24,y+.66,z+.06],.035,'#89785f');
  }
}

export function* himayatPark(art:SiteArt) {
  const gate=kothwal(518,757),junction=kothwal(625,771);
  const walkRoute=ring(kothwal,[[377,981],[426,988],[448,963],[437,920],[430,867],[448,819],[474,778],[518,757],
    [563,769],[625,771],[669,787],[733,777],[790,765],[847,765],[903,764],[906,830],[908,894],
    [897,958],[892,1012],[905,1058],[943,1099],[941,1135],[901,1159],[864,1171],[844,1193],
    [855,1256],[876,1309],[912,1357],[950,1374],[973,1343],[972,1306],[925,1276]]);
  const upperRoute=ring(kothwal,[[625,771],[603,721],[604,671],[613,605],[589,577],[531,568],[470,556],
    [419,526],[367,508],[325,476],[331,446],[370,422],[421,388],[473,376],[509,385],[543,404],[586,414],
    [626,417],[652,389],[666,350],[685,312],[704,279],[747,244],[792,227],[828,223],[858,246]]);
  const gardenRoute=ring(kothwal,[[608,416],[653,452],[708,481],[778,518],[828,516],[857,489],[883,450],
    [891,400],[884,350],[871,288],[859,247]]);
  const raised=ring(kothwal,[[298,587],[286,538],[288,472],[290,416],[312,373],[374,350],[436,347],[517,337],
    [575,328],[615,330],[639,290],[652,264],[704,222],[761,197],[814,203],[863,219],[878,264],
    [899,307],[905,357],[923,396],[918,440],[907,475],[876,523],[878,576],[893,625],[901,671],
    [913,718],[927,754],[923,811],[942,850],[947,898],[955,940],[929,991],[919,1034],[880,1014],
    [827,990],[795,966],[779,889],[756,833],[700,805],[629,784],[582,749],[557,685],[549,613],
    [501,636],[441,644],[380,630],[334,613],[298,587]]);
  for(const line of [walkRoute,upperRoute,gardenRoute])gardenWalk(art,line,.58);
  for(const [x,z,r] of [[625,771,1.36],[607,417,1.13],[898,979,1.04],[414,759,2.55]])
    plaza(art,kothwal(x,z),r);
  yield;
  boardwalk(art,raised);
  yield;

  const cage=ring(kothwal,[[565,455],[605,435],[632,404],[651,366],[672,311],[709,263],[755,232],
    [808,220],[846,233],[860,260],[856,321],[848,361],[851,429],[841,474],[827,506],
    [786,519],[748,516],[710,505],[661,492],[604,485],[573,477]]);
  const door=kothwal(596,440);
  aviary(art,cage,door);
  const entrance=[kothwal(567,423),kothwal(583,430),door,kothwal(617,453),kothwal(661,464)];
  gardenWalk(art,entrance,.62);
  yield;
  aviaryHabitat(art);
  const [ax,az]=kothwal(576,438);
  signAt(art,ax,az,.12,1.15,'DECCAN BIRDS AVIARY','#606d58');
  yield;

  const recreational=ring(kothwal,[[384,730],[404,708],[433,707],[463,732],[470,761],[460,785],[443,803],[421,819],[398,808],[384,779]]);
  art.grade(recreational,.129,'#97958b');
  amphitheatre(art,kothwal(423,756),2.7,Math.PI*.87,3.70,7);
  for(const [x,z,r] of [[522,432,.55],[645,669,.67],[648,711,.53],[836,833,.54],[628,783,.63],[938,1265,.55]])
    shadedPavilion(art,kothwal(x,z),r,'#9c7055',.31);
  for(const [i,[u,v]] of [[463,448],[495,464],[466,484],[409,446],[487,508],[426,493],[372,464],[396,513],
   [674,565],[704,572],[644,581],[688,599],[665,621],[721,581],[854,675],[876,704],[854,735],
   [855,1211],[878,1237],[902,1275],[910,1299],[931,1337]].entries()){
    floralBed(art,kothwal(u,v),.55+(i%4)*.08,.7*i,10);
  }
  const rockRings:Ring[]=[
    ring(kothwal,[[317,543],[364,520],[410,532],[451,562],[476,590],[441,617],[403,623],[354,606],[321,586]]),
    ring(kothwal,[[462,877],[548,851],[586,884],[622,914],[646,967],[681,1025],[709,1090],[635,1132],
      [552,1141],[493,1111],[467,1051],[454,1008],[447,941]]),
    ring(kothwal,[[743,985],[807,994],[856,1021],[867,1084],[859,1119],[827,1151],[772,1124],[740,1086]]),
  ];
  const rockPool=ring(kothwal,[[644,1277],[634,1244],[625,1216],[638,1187],[661,1176],[681,1180],
    [699,1164],[709,1141],[728,1141],[742,1153],[740,1168],[725,1185],[720,1207],[735,1229],
    [751,1247],[760,1278],[775,1297],[768,1315],[737,1322],[704,1306],[680,1306],[653,1305]]);
  art.water(rockPool,.082,'#4f7268');
  along(close(rockPool),.52,([x,z],angle,i)=>{
    const y=art.floor(x,z);
    if(i%3!==1)art.rock(x,z,.21+i%3*.095,.15+(i%5)*.064,y-.065,granite[i%granite.length],angle);
  });
  const rand=seededRandom(7935);
  for(const rocks of rockRings){
    art.grade(rocks,.093,'#9d937f');
    along(close(rocks),1.44,([x,z],angle,i)=>{
      const r=.32+rand()*.48;
      art.rock(x,z,r,r*(.32+rand()*.44),art.floor(x,z)+.04,granite[i%granite.length],angle+rand());
    });
  }
  yield;
  for(const [i,[u,v]] of [[345,429],[380,403],[421,424],[434,477],[416,509],[464,528],[526,504],[569,510],
    [500,543],[543,582],[515,617],[456,619],[377,585],[554,566],[577,602],[565,635],[578,686],
    [555,721],[577,738],[699,635],[757,647],[777,686],[731,717],[716,736],[840,691],[873,730],
    [829,595],[863,611],[874,650],[879,804],[862,833],[878,882],[859,918],[833,944],[810,934],
    [648,856],[649,935],[691,914],[749,963],[877,1219],[922,1358],[911,1388]].entries())
    crown(art,kothwal(u,v),i,.78+i%6*.15);
  for(const line of [walkRoute,upperRoute,gardenRoute]){
    litWalk(art,line,3.2,-.49);
    along(line,4.2,([x,z],angle,i)=>{
      if(i%3===1)bench(art,x-Math.sin(angle)*.46,z+Math.cos(angle)*.46,angle);
    });
  }
  poleLight(art,...gate,.75);
  poleLight(art,...junction,.73);
  signAt(art,...kothwal(479,774),1.79,2.13,'ECO HILL PARK','#606d58');
  railings(art,ring(kothwal,[[396,843],[410,864],[420,888],[418,918],[415,944]]),.18,'#766f61');
}
