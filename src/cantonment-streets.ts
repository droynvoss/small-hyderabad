import { compoundWall, gardenTree, plantedBed, stoneWalk } from './alwal-scenery';
import { gable, yard, type Yard } from './heritage-district-kit';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word } from './hitec-facade';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import outlines from './cantonment-layout.json';

const colors=['#ad5e44','#6e8286','#aa805b','#6a8270','#a69579','#806960'];
const fruit=['#b86443','#dab156','#887957','#77945e','#c48050'];
const ivory='#dfdcd0',blue='#658da0';
const glass='#52666b';

export const lalWalk:Ring=[[499.30,-824.85],[502.58,-824.47],[506.16,-824.56],[507.69,-824.53],[509.47,-824.64],[512.52,-824.33],[515.22,-824.13],[518.17,-824.08]];
export const marketWalk:Ring=[[529.72,-1124.63],[530.22,-1126.97],[531.26,-1129.31],[532.27,-1130.85],[533.31,-1131.52]];
export const schoolWalk:Ring=[[397.48,-1269.01],[396.50,-1269.23],[395.17,-1269.50],[394.61,-1270.46],[394.62,-1271.14]];
export const karkhanaWalk:Ring=[[378.32,-615.82],[378.30,-614.62],[378.31,-613.7],[378.23,-612.92],[377.87,-611.26]];

function lowest(art:SiteArt,p:Ring){return Math.min(...p.map(at=>art.floor(...at)))-.075;}

function shop(art:SiteArt,p:Ring,i:number,area:'lal'|'karkhana') {
  const f=frame(p),y=art.floor(f.x,f.z)+.045,base=lowest(art,p);
  const east=area==='karkhana',north=f.z>(-824.5);
  const tall=east?i%4!==0:i%7===2;
  const h=tall?.86:.52;
  const facade=colors[i%colors.length];
  art.prism(p,base,y+h-base,i%3===2?'#cbc3ae':'#c3b8a4',i%3===2?'#aaa090':'#b09c83');
  roofEdge(art,p,y+h+.017,i%4===1?'#bcb5a5':'#9f9787',.045);
  const face=edgeFacing(walls(art,p),east?-1:0,east?0:north?-1:1);
  const bays=Math.max(1,Math.floor(face.length/(east?.57:.44))),n=.36/bays;
  const lip=area==='lal'?.080:.043;
  for(let a=0;a<bays;a++){
    const t=(a+.50)/bays;
    face.panel(t-n,t+n,y+.023,y+.265,glass,'glass',.018);
    if((a+i)%4!==2)face.panel(t-n*.82,t+n*.82,y+.038,y+.246,'#c9a676','window-light',.025);
    face.ledge(t-n*1.15,t+n*1.15,y+.247,y+.309,lip,facade);
    face.ledge(t-n*1.19,t+n*1.19,y+.296,y+.339,.025,'#898172');
    face.panel(t-n,t+n,y+.362,y+.429,facade,'solid',.025);
    face.panel(t-.011/face.length,t+.011/face.length,y+.028,y+.255,'#a9a48c','solid',.042);
    if(tall){
      face.panel(t-n*.84,t+n*.84,y+.531,y+.706,'#718486','glass',.021);
      face.ledge(t-n,t+n,y+.49,y+.523,.052,'#afaa96');
    }
  }
  const signs=east?['TVS','DTDC','MEDICAL HALL','A TO Z BAZAR']:['UNIFORMS','TAILORS','FLOWERS','PRODUCE'];
  if(face.length>.47&&(east?i%3!==0:i%4===2)){
    const sign=signs[i%signs.length];
    if(sign==='DTDC')face.ledge(.21,.79,y+.349,y+.446,.031,'#f1eee4');
    word(face,sign,.5,y+.397,Math.min(.011,face.length/(sign.length*5.5)),'#f3e7ce',false,.039);
  }
  if(i%4===0&&f.w>.58)equipment(art,f,0,0,.21,.17,y+h,.10);
}

function stall(art:SiteArt,s:Yard,u:number,v:number,i:number,flower=false) {
  const y=s.grade(u,v)+.03;
  s.box(u,v,.44,.24,.10,y,'#ad9373');
  s.box(u,v,.47,.265,.04,y+.12,'#c9a981');
  for(const dx of [-.21,.21])for(const dz of [-.11,.11])
    s.box(u+dx,v+dz,.025,.026,.35,y,'#786f5c');
  if(i%3!==1)s.box(u,v,.51,.30,.035,y+.35,colors[i%colors.length]);
  for(let j=0;j<4;j++){
    s.box(u+(j-1.5)*.093,v,.081,.134,.032,y+.154,'#8f7258');
    for(let b=0;b<3;b++){
      const [x,z]=s.at(u+(j-1.5)*.093+(b-1)*.022,v+(b%2-.5)*.05);
      art.rock(x,z,.017+(b%2)*.012,.024,y+.188,flower?['#e0aa60','#d69455','#d6c6a1'][(b+j)%3]:fruit[(i+j)%fruit.length]);
    }
  }
  if(i%2===0)art.lamp(...s.at(u,v-.097),y+.303);
}

export function* lalBazaar(art:SiteArt) {
  for(const [i,p] of (outlines.lal as Ring[]).entries()){
    shop(art,p,i,'lal');
    if(i%4===0)yield;
  }
  art.path(lalWalk,.15,.056,'#b6a792');
  for(const [i,x] of [498.61,500.06,501.73,505.38,507.21,511.39,514.45,515.48].entries()){
    const s=yard(art,x,-823.95+(x-507)*.047,.038);
    stall(art,s,0,0,i,i%3===0);
    if(i%2===0)poleLight(art,x,-823.70+(x-507)*.047,.48);
  }
  for(const [x,z] of [[496.8,-824.08],[504.9,-823.59],[513.2,-823.68],[519.11,-823.6]] as Ring)
    gardenTree(art,x,z,.71,47+Math.round(x));
}

function marketShed(art:SiteArt,s:Yard,u:number,v:number,w:number,d:number,i:number) {
  const y=s.grade(u,v)+.07,p=s.rectangle(u,v,w,d);
  art.grade(p,.053,i%2?'#beb19b':'#aaa18d');
  const h=.47;
  gable(art,s,u,v,w+.12,d+.095,y+h,.156,i===1?'#5e807b':'#688b80','#4c706b');
  const count=Math.round(w/.71);
  for(const side of [-1,1])for(let n=0;n<=count;n++){
    const x=u+(n/count-.5)*w;
    s.box(x,v+side*(d*.5-.054),.035,.04,h-.01,y,'#707a73');
    if(n%2===0)art.lamp(...s.at(x,v+side*d*.29),y+h-.039);
    if(n<count&&side===-1)stall(art,s,x+w/count*.5,v+.05,n+i);
  }
}

export function* rythuBazaar(art:SiteArt) {
  const s=yard(art,532.42,-1128.97,-.98);
  art.grade(s.rectangle(0,-.25,6.35,3.6),.037,'#b7a58c');
  for(const [i,v] of [-1.25,-.17,.92].entries()){
    marketShed(art,s,-.64,v,3.95,.54,i);
    yield;
  }
  stoneWalk(art,marketWalk,.24);
  const e=yard(art,534.36,-1127.83,-.98),y=e.grade(0,0);
  const sign=e.rectangle(0,0,1.08,.115);
  for(const u of [-.49,.49])e.box(u,0,.078,.09,.58,y,'#b7b0a0');
  art.prism(sign,y+.41,.22,'#687f69','#87927a');
  for(const wall of walls(art,sign)){
    if(wall.length<1)continue;
    word(wall,'RYTHU BAZAAR',.5,y+.52,.018,'#e7dfca',false,.031,'lamp');
  }
  const loading=yard(art,531.12,-1127.31,-.98),h=loading.grade(0,0);
  loading.box(0,0,.27,.64,.15,h+.08,'#b3a58b');
  loading.box(0,.26,.276,.25,.219,h+.065,'#a2825e');
  loading.box(0,.313,.234,.055,.08,h+.175,'#5f7273');
  for(const x of [-.134,.134])for(const z of [-.19,.24])
    art.cylinder(...loading.at(x,z),.046,.08,h+.025,'#555a56',10);
  for(const [i,[x,z]] of ([[530.48,-1131.08],[532.7,-1132.01],[529.87,-1127.35]] as Ring).entries())
    poleLight(art,x,z,.52+i*.035);
  for(const [x,z] of [[533.22,-1132.64],[531.61,-1131.85],[529.21,-1127.24]] as Ring)
    gardenTree(art,x,z,.79,62+Math.round(x));
}

function shelter(art:SiteArt,x:number,z:number,turn:number) {
  const s=yard(art,x,z,turn),y=s.grade(0,0)+.05;
  s.box(0,0,1.17,.29,.052,y,'#c3b7a0');
  for(const u of [-.50,0,.50])s.box(u,-.10,.025,.027,.42,y+.042,'#617777');
  s.box(0,-.115,1.11,.022,.21,y+.113,'#7d8991','glass');
  s.box(0,-.069,.85,.092,.039,y+.136,'#9d8c78');
  s.box(0,0,1.22,.34,.05,y+.447,'#829995');
  art.lamp(x,z,y+.447);
}

function templeArch(art:SiteArt) {
  const s=yard(art,374.76,-613.49,Math.PI/2-.09),y=s.grade(0,0),trim='#d8cfae',body='#c7a374';
  const width=.78,depth=.12,jamb=.12;
  for(const u of [-width*.5,width*.5]){
    s.box(u,0,jamb,depth+.045,.65,y,body);
    for(const v of [.05,.14,.52,.60])s.box(u,0,.174,.201,.035,y+v,trim);
    s.box(u,0,.109,.122,.085,y+.72,body);
    art.dome(...s.at(u,0),.065,.072,y+.805,trim);
  }
  for(let i=0;i<12;i++){
    const t=Math.PI*i/12,q=Math.PI*(i+1)/12;
    const a=(angle:number,r:number,v:number)=>s.point(Math.cos(angle)*r,v,y+.39+Math.sin(angle)*r);
    const inner=width*.5-jamb*.48,outer=inner+.13;
    for(const face of [-depth*.5,depth*.5])
      art.surface([a(t,inner,face),a(q,inner,face),a(q,outer,face),a(t,outer,face)],i%2?body:trim);
    art.surface([a(t,outer,-depth*.5),a(q,outer,-depth*.5),a(q,outer,depth*.5),a(t,outer,depth*.5)],body);
    art.surface([a(t,inner,-depth*.5),a(t,inner,depth*.5),a(q,inner,depth*.5),a(q,inner,-depth*.5)],trim);
  }
  s.box(0,0,.57,.17,.067,y+.87,trim);
  for(const [i,u] of [-.19,-.10,0,.10,.19].entries())
    art.dome(...s.at(u,0),.034,i===2?.08:.049,y+.935,'#c69b66');
  art.lamp(...s.at(-.28,.098),y+.51);
  art.lamp(...s.at(.28,.098),y+.51);
}

export function* karkhana(art:SiteArt) {
  for(const [i,p] of (outlines.karkhana as Ring[]).entries()){
    shop(art,p,i,'karkhana');
    if(i%4===0)yield;
  }
  templeArch(art);
  art.path(karkhanaWalk,.15,.064,'#c2b298');
  shelter(art,376.13,-615.76,Math.PI/2+.10);
  shelter(art,378.27,-611.89,Math.PI/2-.10);
  for(const [x,z] of [[376.09,-618.32],[378.19,-616.93],[378.18,-609.45]] as Ring)
    poleLight(art,x,z,.71);
}

function classroom(art:SiteArt,s:Yard,u:number,v:number,w:number,d:number,floors:number,main=false) {
  const outline=s.rectangle(u,v,w,d),y=s.grade(u,v)+.04,h=.36*floors+.092;
  const base=lowest(art,outline);
  art.prism(outline,base,y+h-base,ivory,'#c1c5bd');
  roofEdge(art,outline,y+h-.030,'#e2e1d1',.073);
  if(main)gable(art,s,u,v,w+.07,d+.11,y+h,.235,blue,'#537489',.15);
  for(const edge of walls(art,outline)){
    const bays=Math.max(2,Math.round(edge.length/.52));
    for(let f=0;f<floors;f++){
      const height=y+.145+f*.36;
      for(let j=0;j<bays;j++){
        const t=(j+.5)/bays,d=.28/bays;
        edge.panel(t-d,t+d,height,height+.141,'#5b7d84','glass',.031);
        if((f*5+j)%4===1)edge.panel(t-d*.84,t+d*.84,height+.015,height+.134,'#d8b47d','window-light',.036);
        edge.panel(t-.012/bays,t+.012/bays,height,height+.141,'#c1ced0','solid',.046);
        edge.ledge(t-d-.01,t+d+.01,height-.04,height-.011,.062,'#c8c4b4');
      }
    }
  }
  return {outline,y,h};
}

export function* stMichaels(art:SiteArt) {
  const s=yard(art,392.02,-1271.05,.17);
  const {outline,y,h}=classroom(art,s,-1.24,.08,2.69,3.45,3,true);
  classroom(art,s,2.62,-1.30,1.91,1.03,2);
  const face=edgeFacing(walls(art,outline),1,.16);
  face.ledge(.18,.78,y+.45,y+.49,.36,'#d0d0c4');
  face.panel(.35,.63,y+.073,y+.451,'#486169','glass',.061);
  word(face,'ST MICHAELS SCHOOL',.50,y+h-.109,.016,'#4e6e78',false,.041);
  for(const v of [-.32,.46])s.box(.44,v,.10,.115,.34,y+.07,'#d4d2c6');
  yield;
  const court=yard(art,395.12,-1269.54,.17),sports=court.rectangle(0,0,2.30,2.06);
  art.grade(sports,.044,'#ab887f');
  art.path([...sports,sports[0]],.033,.05,'#d4c8ac');
  art.path([court.at(0,-1.03),court.at(0,1.03)],.025,.052,'#ded1b4');
  const ring=oval(...court.at(0,0),.30,.30,20);
  art.path([...ring,ring[0]],.018,.056,'#ded1b4');
  stoneWalk(art,schoolWalk,.22);
  const gate=yard(art,397.10,-1268.89,.16+Math.PI/2);
  const gy=gate.grade(0,0);
  for(const u of [-.44,.44])gate.box(u,0,.14,.18,.50,gy,'#c4c4b8');
  gate.box(0,0,1.02,.18,.065,gy+.48,'#62838b');
  compoundWall(art,[[389.1,-1272.95],[392.41,-1272.96],[395.87,-1272.5]],.19,'#c3bcaa');
  for(const [i,[x,z]] of ([[389.43,-1268.35],[391.24,-1268.60],[396.21,-1271.70],[396.62,-1268.11]] as Ring).entries()){
    plantedBed(art,x,z,.21,.27,78+i);
    if(i%2===0)gardenTree(art,x,z,.78+i*.10,90+i);
    else poleLight(art,x,z,.52);
  }
}

