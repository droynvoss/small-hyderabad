import { type Ring, type SiteArt, middle } from './site-model-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { doorOn, flutedColumn, openArch, yard } from './heritage-district-kit';
import { along, bench, railings } from './southeast-art';
import type { PrecinctKey } from './precinct-places';
import { aparnaOne } from './aparna-one-model';
import { precinctBoundary, precinctGround, precinctSurvey } from './precinct-parcels';

const lime='#e5dac3', sandstone='#b8a78c', stone='#a09987', rock='#999180';
const reed='#748663', darkGreen='#607a58', hedge='#59794d', metal='#7e8175';
const brick='#a65545', cream='#f0dfbb', gold='#cfa267';

function shrubs(art:SiteArt,line:Ring,spacing=.31,color=hedge) {
  along(line,spacing,([x,z],_,i)=>{
    art.ellipsoid(x,z,art.floor(x,z)+.076,.15+(i%3)*.018,.095+(i%4)*.013,.135,color,i*.42);
  });
}

function block(art:SiteArt,ring:Ring,height:number,color:string,roof:string) {
  const [x,z]=middle(ring),y=art.floor(x,z)+.03;
  art.prism(ring,y-.18,height+.18,color,roof);
  roofEdge(art,ring,y+height,roof,.035);
  return y;
}

function entranceSteps(q:ReturnType<typeof yard>,width:number,outer:number,inner:number,y:number,rise:number,count:number,color:string) {
  const run=(inner-outer)/count;
  for(let i=0;i<count;i++)q.box(0,outer+(i+.5)*run,width,run+.003,rise*(i+1)/count,y,color);
}

function shaikMosque(art:SiteArt,ring:Ring) {
  const [x,z]=middle(ring),q=yard(art,x,z,1.57);
  const y=q.grade(0,0)+.052;
  q.box(0,0,1.425,1.09,.108,y-.065,stone,'granite');
  q.box(0,.269,1.237,.422,.67,y+.043,sandstone,'lime-plaster');
  for(const u of [-.431,0,.431]){
    const bay=yard(art,...q.at(u,-.31),q.turn);
    openArch(art,bay,.432,.292,y+.04,u===0?.554:.475,.678,.191,'#cbbca0',lime);
    q.box(u,-.40,.101,.044,.035,y+(u===0?.592:.531),'#c4ae90');
    art.ellipsoid(...q.at(u,-.416),y+.595,.035,.030,.013,'#b9a684',q.angle);
  }
  q.box(0,0,1.33,.953,.08,y+.73,'#c9bda3','lime-plaster');
  q.box(0,-.46,1.36,.042,.13,y+.81,lime);
  for(const u of [-.49,-.33,-.17,0,.17,.33,.49]){
    q.box(u,-.46,.066,.059,.071,y+.94,lime);
    q.box(u,-.461,.044,.061,.031,y+1.008,'#c6b899');
  }
  art.cylinder(...q.at(0,.123),.21,.092,y+.806,'#d1c5aa',20);
  art.dome(...q.at(0,.123),.206,.237,y+.895,lime);
  art.cylinder(...q.at(0,.123),.012,.079,y+1.12,'#8e7959',8,.005);
  for(const side of [-1,1]){
    const tower=q.at(side*.624,-.345);
    q.box(side*.624,-.345,.203,.199,.339,y+.035,'#c6b697','lime-plaster');
    art.cylinder(...tower,.091,.73,y+.36,'#d2c4a6',16,.067,'lime-plaster');
    art.cylinder(...tower,.064,.276,y+1.09,'#d6c9ad',16,.052,'lime-plaster');
    for(const [level,radius] of [[.927,.115],[1.22,.101]]){
      art.cylinder(...tower,radius,.052,y+level-.04,'#c9b99b',16);
      art.cylinder(...tower,radius*.92,.018,y+level+.011,lime,16);
      for(let k=0;k<10;k++){
        const angle=k*Math.PI/5,r=radius*.83;
        art.cylinder(tower[0]+Math.cos(angle)*r,tower[1]+Math.sin(angle)*r,.008,.036,y+level+.029,'#bcae90',6);
      }
    }
    art.dome(...tower,.077,.134,y+1.37,lime);
    art.cylinder(...tower,.01,.069,y+1.493,'#a28b67',8,.004);
    art.uplight(...q.at(side*.60,-.68),1.8,3.5);
  }
  entranceSteps(q,.65,-.77,-.52,y-.032,.087,3,'#b5a38b');
}

function* shaikpet(art:SiteArt) {
  precinctGround(art,'shaik','#a99d7c');
  yield* precinctBoundary(art,'shaik',.27,'#a5a091','#757d74');
  art.path([[-733.60,-15.59],[-732.64,-15.73],[-731.75,-15.88],[-729.22,-15.61]],.44,.067,'#b5a487');
  const gate=yard(art,-732.65,-15.74,1.27),gateY=gate.grade(0,0);
  for(const side of [-1,1]){
    gate.box(side*.41,0,.145,.18,.41,gateY,'#b0aaa0');
    gate.box(side*.41,0,.174,.203,.045,gateY+.376,'#c8c4b8');
    railings(art,[gate.at(side*.32,.01),gate.at(side*.032,.04+side*.035)],.28,metal);
  }
  const q=yard(art,-728.21,-14.72,1.505);
  const y=q.grade(0,0)+.10;
  q.box(0,0,10.31,1.31,.14,y-.14,'#a7987f','granite');
  q.box(0,-.37,10.11,.49,.87,y-.04,'#a89a83','lime-plaster');
  q.box(0,0,10.18,1.24,.10,y+.84,'#c6b99e');
  q.box(0,.605,10.20,.095,.11,y+.93,'#b3a589');
  for(let i=0;i<19;i++){
    const u=(i-9)*.528;
    const cell=yard(art,...q.at(u,.403),q.turn);
    openArch(art,cell,.529,.385,y,.49,.76,.24,i%4===0?'#aa9d83':'#b6a88c','#d0c2a4');
    q.box(u,.22,.058,.88,.57,y,'#b8ab8f');
    q.box(u,.56,.117,.17,.097,y+.94,'#c3b492');
    if(i%5===0)yield;
  }
  for(const [index,{p}] of precinctSurvey.shaik.buildings.entries()){
    if(index===0)continue;
    if(index===2){shaikMosque(art,p);yield;continue;}
    const [x,z]=middle(p),base=block(art,p,index===3?.31:.61,'#c7bba0','#d9d0b6');
    if(index===3)continue;
    const face=edgeFacing(walls(art,p),-1,.12);
    for(const t of [.23,.5,.77])doorOn(art,face,t,base+.048,.195,.34,lime,'#746c5c','pointed');
    art.cylinder(x,z,.35,.15,base+.59,'#b4a587',20);
    art.dome(x,z,.35,.34,base+.74,'#c6b99e');
    art.uplight(x-.61,z,2.2,4.5);
    yield;
  }
  art.path([[-729.46,-19.06],[-729.70,-16.13],[-729.55,-12.68],[-729.13,-9.67]],.32,.065,'#baa98d');
  for(const patch of [
    [[-731.34,-20.45],[-729.03,-20.75],[-729.13,-19.35],[-729.87,-18.67],[-731.69,-18.68]],
    [[-731.03,-13.95],[-729.71,-13.08],[-729.63,-11.66],[-730.24,-10.35],[-731.12,-12.06]],
    [[-726.47,-12.65],[-724.78,-12.90],[-724.79,-10.54],[-725.45,-9.45],[-726.78,-9.74]],
  ] as Ring[])art.grade(patch,.076,'#889270');
  for(const clump of [
    [[-731.61,-20.21],[-730.36,-20.70],[-729.11,-19.52]],
    [[-731.35,-13.16],[-730.87,-12.50],[-730.43,-10.90]],
    [[-726.64,-11.36],[-725.86,-10.88],[-725.34,-9.72]],
  ] as Ring[])shrubs(art,clump,.37,reed);
  for(const [x,z] of [[-730.9,-17.4],[-731.1,-19.9],[-730.45,-11.1],[-725.8,-18.2],[-725.46,-11.45],[-732.56,-19.7]]){
    art.tree(x,z,.75,reed);
    art.rock(x+.25,z+.06,.143,.14,art.floor(x+.25,z+.06),rock);
  }
}

function museumRoof(art:SiteArt,q:ReturnType<typeof yard>,y:number) {
  // Four shallow shells rise from the middle of the roof toward its outer corners.
  for(let quadrant=0;quadrant<4;quadrant++){
    const s=yard(art,...q.at(0,0),q.turn+quadrant*Math.PI/2);
    const shell=(u:number,v:number)=>{
      const width=.55+.74*u;
      return s.point(.21+1.79*u,v*width,y+.17+.33*u+.14*(1-v*v)*Math.sin(u*Math.PI*.9));
    };
    for(let i=0;i<7;i++)for(let j=0;j<8;j++){
      const a=i/7,b=(i+1)/7,c=j/4-1,d=(j+1)/4-1;
      art.surface([shell(a,c),shell(b,c),shell(b,d),shell(a,d)],j===0||j===7?'#d7d9d5':'#eeeae0');
    }
    for(const v of [-1,1])for(let i=0;i<7;i++){
      art.beam(shell(i/7,v),shell((i+1)/7,v),.045,'#c1c6c3');
    }
  }
  art.cylinder(...q.at(0,0),.232,.14,y+.12,'#6d7776',18);
}

function* bapu(art:SiteArt) {
  precinctGround(art,'bapu','#8b9c77');
  yield* precinctBoundary(art,'bapu',.27,'#c2b79d','#6d7567');
  const q=yard(art,-548.07,361.45,.15),y=q.grade(0,0)+.075;
  q.box(0,0,4.02,3.18,.178,y-.10,'#b5a48b');
  q.box(0,0,3.78,2.93,.59,y+.075,'#e1d8c7');
  q.box(0,0,3.92,3.03,.10,y+.66,'#bfc5c0');
  museumRoof(art, q, y+.69);
  const front=edgeFacing(walls(art,q.rectangle(0,0,3.79,2.94)),0,-1);
  for(let i=0;i<9;i++){
    const t=.08+i*.105;
    front.panel(t,t+.075,y+.184,y+.58,'#556a68','glass',.018);
    front.ledge(t-.012,t-.003,y+.12,y+.635,.042,'#b8b09e');
  }
  front.ledge(.33,.67,y+.585,y+.655,.36,'#c4c5b9');
  word(front,'BAPU GHAT',.5,y+.614,.021,'#6a6658');
  entranceSteps(q,1.15,-1.93,-1.59,y-.08,.153,4,'#c4b8a3');
  // Keep the north-south drive open between the two gate pairs.
  art.path([[-550.87,358.94],[-548.49,359.04],[-545.48,359.5],[-544.87,360.17],[-544.96,362.49],[-546.12,363.58],[-548.12,364.4]],.33,.063,'#c9b99a');
  art.path([[-548.49,359.04],q.at(0,-1.9)],.95,.068,'#d8ceb5');
  art.path([[-551.73,361.69],[-550.67,361.84],[-550.41,363.61],[-548.12,364.4]],.31,.062,'#beac8b');
  for(const [x,z] of [[-557.5,358.6],[-557.7,360.5],[-557.27,362.42],[-554.82,363.65],[-552.05,358.03],
    [-549.04,358.17],[-545.91,358.42],[-544.11,359.25],[-543.49,360.56],[-543.36,362.27],[-543.95,364.87],
    [-544.83,366.41],[-545.27,367.17],[-548.15,366.46],[-548.92,367.05],[-549.84,366.44],[-550.95,366.12],
    [-551.94,365.63],[-551.79,364.87],[-551.11,364.36],[-549.96,365.52],[-545.73,365.25]]){
    art.tree(x,z,.83+.35*Math.abs(Math.sin(x*7+z)),Math.sin(x*z)>0?'#527846':'#78944d');
  }
  shrubs(art,[[-549.41,358.16],[-547.29,358.22],[-544.55,358.94]]);
  shrubs(art,[[-544.28,363.88],[-544.82,365.56],[-545.73,366.86]]);
  yield;
  const carpark:Ring=[[-557.03,358.43],[-551.33,358.20],[-552.05,360.52],[-556.90,361.15]];
  art.grade(carpark,.059,'#a5a295');
  art.path([[-552.31,359.69],[-551.65,359.55],[-551.18,359.42]],.52,.062,'#a5a295');
  for(let i=0;i<12;i++){
    const x=-556.79+i*.337,z=358.79-(i*.015);
    art.path([[x,z],[x+.056,z+.62]],.017,.064,'#d6d3c4');
    if(i%3!==2)art.parkVehicle('car',x+.162,z+.30,.04,.41,.073,['#ede9df','#7a8387','#183246','#c8c8ba'][i%4]);
  }
  shrubs(art,[[-556.89,361.43],[-554.37,361.1],[-553.31,360.93]]);
  const memorial=yard(art,-546.84,364.61,.13),base=memorial.grade(0,0)+.037;
  memorial.box(0,0,1.18,.91,.091,base,'#c8b69f');
  memorial.box(0,0,.58,.40,.143,base+.087,'#b79d80');
  memorial.box(0,0,.48,.30,.035,base+.221,'#67685f');
  art.path([[-548.09,363.04],[-548.12,364.40],[-547.45,364.58],[-546.98,365.65]],.3,.069,'#c5b79e');
  const baoli=yard(art,-547.04,366.40,.17),low=baoli.grade(0,0)+.06;
  baoli.box(0,0,1.45,1.18,.076,low,'#a48b73');
  for(let i=0;i<5;i++){
    const w=1.40-i*.189,d=1.12-i*.152,h=low+.40-i*.075;
    art.prism(baoli.rectangle(0,0,w,d),low+.055,h-low-.055,'#a69277','#b4a08a',[baoli.rectangle(0,0,w-.16,d-.135)]);
  }
  baoli.box(0,0,.45,.34,.027,low+.083,'#667b69');
  for(const [x,z] of [[-549.81,358.46],[-554.23,362.28],[-544.47,363.26],[-548.10,365.03],[-549.76,363.27],[-556.9,362.62]]){
    art.tree(x,z,.92,reed);
    bench(art,x+.22,z+.10,.15);
  }
  for(const [x,z] of [[-554.12,359.51],[-549.66,358.85],[-546.97,364.1]])poleLight(art,x,z,.54);
}

function* lalDarwaza(art:SiteArt) {
  precinctGround(art,'lal','#aa9781');
  yield* precinctBoundary(art,'lal',.31,'#a86e5d');
  const q=yard(art,110.155,651.43,.925),y=q.grade(0,0)+.14;
  q.box(0,.48,1.62,.925,.75,y-.12,brick);
  q.box(0,.48,1.65,.94,.085,y+.63,'#c7b4a0');
  q.box(0,.48,1.62,.91,.071,y+.72,'#c6a588');
  q.box(0,.013,1.67,.062,.142,y-.132,'#635f56');
  q.box(0,-.029,1.72,.067,.039,y-.002,'#948578');
  const facade=edgeFacing(walls(art,q.rectangle(0,.48,1.62,.925)),.79,-.60);
  for(const v of [-.765,-.47,.47,.765]){
    flutedColumn(art,...q.at(v,-.038),y+.013,.633,.041,brick,cream);
  }
  for(const t of [.18,.82])doorOn(art,facade,t,y+.12,.32,.398,'#d1a375','#766457','pointed');
  doorOn(art,facade,.5,y+.008,.62,.61,cream,'#99713d','round',true);
  facade.ledge(.39,.61,y+.10,y+.12,.081,gold);
  for(const v of [-.22,-.107,.107,.22]){
    q.box(v,-.063,.026,.018,.392,y+.087,gold);
    q.box(v,-.087,.064,.038,.051,y+.34,'#d8af6d');
  }
  q.box(0,-.008,1.75,.115,.048,y+.625,cream);
  q.box(0,-.008,1.75,.115,.039,y+.745,cream);
  for(let i=0;i<23;i++){
    const x=(i-11)*.073;
    q.box(x,-.052,.024,.071,.112,y+.646,i%4===0?gold:cream);
    if(i%3===0)art.dome(...q.at(x,-.053),.031,.037,y+.78,cream);
  }
  const crown=yard(art,...q.at(0,-.013),q.turn);
  openArch(art,crown,.66,.50,y+.764,.29,.36,.11,'#bd7156',cream);
  art.dome(...q.at(0,-.021),.091,.132,y+1.105,'#c3a06a');
  for(const [i,u] of [-.19,-.10,0,.10,.19].entries()){
    const h=i===2?.144:.094;
    art.ellipsoid(...q.at(u,-.09),y+.835,.041,h,.035,['#778b71','#c28f67','#c6a363','#ba6b53','#748286'][i]);
    art.ellipsoid(...q.at(u,-.11),y+.906+(i===2?.05:0),.025,.033,.021,'#dbb487');
  }
  entranceSteps(q,.63,-.18,-.031,y-.119,.112,3,'#747066');
  word(facade,'MAHANKALI',.5,y+.683,.013,'#a17845',false,.08);
  art.uplight(...q.at(0,-.13),1.5,3.7);
  yield;
  const hall=yard(art,...q.at(-.03,.81),q.turn);
  hall.box(0,0,1.57,.58,.33,y+.776,'#ba9275');
  hall.box(0,0,1.57,.64,.062,y+1.10,'#d1b8a0');
  for(const u of [-.51,0,.51])hall.box(u,-.306,.31,.035,.13,y+.88,'#8d8070', 'glass');
}

function* premamati(art:SiteArt) {
  precinctGround(art,'prema','#a39a79');
  yield* precinctBoundary(art,'prema',.24,'#a9987d','#858271');
  const q=yard(art,-905.78,283.02,Math.PI/2+.066),y=q.grade(0,0)+.16;
  q.box(0,.43,3.63,2.64,.23,y-.21,'#b5a78f','granite');
  q.box(0,.39,3.47,2.54,.063,y+.015,'#c3b49b');
  q.box(0,1.02,3.17,.39,.87,y+.06,'#b1a183','lime-plaster');
  for(const side of [-1,1])q.box(side*1.54,.68,.16,1.11,.85,y+.06,sandstone,'lime-plaster');
  for(let i=-2;i<=2;i++){
    const center=i*.623;
    const bay=yard(art,...q.at(center,-.159),q.turn);
    openArch(art,bay,.628,.474,y+.057,.63,.797,.29,sandstone,lime);
    q.box(center,.05,.042,.28,.041,y+.052,'#b99d78');
    q.box(center,-.323,.188,.042,.034,y+.765,'#ccbb9d');
    yield;
  }
  q.box(0,.392,3.23,1.53,.085,y+.94,lime);
  q.box(0,-.41,3.29,.09,.12,y+1.016,'#baa98c');
  for(let i=0;i<21;i++){
    const u=(i-10)*.152;
    q.box(u,-.418,.092,.09,.070,y+1.124,i%2?sandstone:lime);
  }
  for(const u of [-1.55,1.55])for(const v of [-.397,1.115]){
    art.cylinder(...q.at(u,v),.079,.26,y+1.03,lime,10);
    art.dome(...q.at(u,v),.103,.14,y+1.28,sandstone);
  }
  entranceSteps(q,1.4,-1.27,-.89,y-.193,.23,5,'#b2a28c');
  art.path([[-904.38,283.02],[-903.74,283.31],[-903.37,283.92],[-902.76,284.23]],.31,.064,'#b7a485');
  for(const [x,z] of [[-903.58,283.55],[-903.51,284.39]]){
    art.box(x,z,.127,.137,.29,art.floor(x,z),'#b2a487');
  }
  for(const [i,[x,z]] of [[-907.66,281.42],[-907.58,284.55],[-903.55,282.14]].entries()){
    art.rock(x,z,.22,.15,art.floor(x,z),rock,i*.7);
    art.tree(x-.07,z+.13,.66,darkGreen);
  }
}

function* moulaKaman(art:SiteArt) {
  // The opening straddles the western lane. Its inner faces sit behind the kerbs.
  const q=yard(art,989.14,-623.63,.243);
  const y=Math.max(q.grade(-.61,0),q.grade(.61,0))+.015;
  const opening=1.35,w=1.64,h=.86;
  const kiosk:Ring=[[988.22,-623.37],[988.24,-623.94],[988.08,-624.07],[987.94,-623.44]];
  const kioskY=block(art,kiosk,.31,'#a99b83','#bbb3a0');
  const frontage=edgeFacing(walls(art,kiosk),.97,.14);
  frontage.panel(.20,.81,kioskY+.039,kioskY+.244,'#7d8277','metal');
  openArch(art,q,w,opening,y,.67,h,.32,'#c9baa1','#e6dbc7');
  q.box(0,0,1.84,.465,.056,y+.891,'#c6b79d');
  q.box(0,0,1.72,.411,.096,y+.94,'#e0d4bc');
  q.box(0,0,1.68,.367,.078,y+1.035,'#c4baa1');
  for(const side of [-1,1]){
    q.box(side*.762,0,.137,.39,.039,y+.18,'#bdaa90');
    q.box(side*.762,0,.143,.409,.041,y+.44,'#dccdb4');
    q.box(side*.748,0,.159,.423,.042,y+.688,'#e2d6bd');
    const front=edgeFacing(walls(art,q.rectangle(0,0,1.75,.44)),.20,-.98);
    doorOn(art,front,.5+side*.26,y+.958,.183,.129,'#cbb799','#8d7a63','round');
    for(const step of [-.058,0,.058]){
      q.box(side*.44+step,-.215,.011,.026,.088,y+.973,'#b29d82');
    }
    const p=q.at(side*.752,-.256);
    art.uplight(...p,1.7,2.8);
  }
  for(const v of [-.219,.219])for(let i=0;i<13;i++){
    q.box((i-6)*.121,v,.041,.021,.035,y+1.035,'#a99d87');
  }
  railings(art,[q.at(-.868,-.301),q.at(-.868,.27)],.135,'#ae9c73');
  railings(art,[q.at(.865,-.27),q.at(.865,.28)],.135,'#ae9c73');
  yield;
}

function* tribalMuseum(art:SiteArt) {
  precinctGround(art,'tribal','#9e987b');
  yield* precinctBoundary(art,'tribal',.20,'#c3ad7a','#6b7662');
  for(const [index,{p}] of precinctSurvey.tribal.buildings.entries()){
    const main=index===0,admin=index===2;
    const h=main?.81:admin?.69:.34,color=main?'#ad6251':admin?'#c7a388':'#bc9c77';
    const y=block(art,p,h,color,main?'#b99681':'#bbb29b');
    const faces=walls(art,p);
    for(const face of faces){
      if(face.length<.5)continue;
      face.ledge(.045,.955,y+.02,y+.082,.037,'#a88466');
      face.ledge(.02,.98,y+h-.086,y+h-.051,.056,cream);
      const bays=Math.max(2,Math.floor(face.length/.42));
      for(let i=0;i<bays;i++){
        const t=(i+.5)/bays,half=.32/bays;
        if(admin)face.panel(t-half,t+half,y+.31,y+.54,'#6e7771','glass');
        else if(main){
          const [x,,z]=face.point(t,y,.026);
          art.arch(x,z,y+.286,.204,.294,Math.atan2(face.nx,face.nz),'#d7b597');
          face.panel(t-half*.61,t+half*.61,y+.318,y+.476,'#77675c','glass',.034);
          const a=face.point(t-half*.62,y,.041),b=face.point(t,y,.043),c=face.point(t+half*.62,y,.041);
          art.beam([a[0],y+.632,a[2]],[b[0],y+.574,b[2]],.013,cream);
          art.beam([b[0],y+.574,b[2]],[c[0],y+.632,c[2]],.013,cream);
        }
      }
    }
    if(main){
      const front=edgeFacing(faces,-1,0);
      const [x,,z]=front.point(.54,y,.012),entrance=yard(art,x,z,Math.PI/2+.071);
      openArch(art,entrance,.77,.59,y+.02,.44,.53,.081,'#9e7663','#709080');
      front.ledge(.34,.74,y+.50,y+.548,.121,'#6f8a76');
      word(front,'TRIBAL MUSEUM',.54,y+.527,.016,'#ece0c6',false,.127);
      art.uplight(x-.30,z,2.7,7);
      art.path([[x-.09,z],[-163.31,z]],.22,.061,'#c6b69a');
    }
    yield;
  }
  for(const [x,z] of [[-164.87,17.73],[-164.83,19.42],[-164.85,22.64],[-160.31,24.97],[-162.23,24.99],[-163.54,24.08]]){
    art.tree(x,z,.87,reed,x<-164);
  }
  shrubs(art,[[-163.22,24.92],[-161.35,25.11],[-160.50,25.21]]);
  for(const [x,z] of [[-163.91,19.12],[-163.69,24.32]])poleLight(art,x,z,.42);
}

export const precinctBuilders:Record<PrecinctKey,(art:SiteArt)=>Generator<void>>={
  'precinct:shaik':shaikpet,
  'precinct:aparna':aparnaOne,
  'precinct:bapu':bapu,
  'precinct:lal':lalDarwaza,
  'precinct:prema':premamati,
  'precinct:moula':moulaKaman,
  'precinct:tribal':tribalMuseum,
};
