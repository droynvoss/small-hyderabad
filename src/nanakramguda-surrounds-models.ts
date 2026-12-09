import { edgeFacing, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { exterior, frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import { pointInPolygon } from './geo.mjs';
import { nanakramgudaFootprintIndex, type NanakramgudaSurroundsKey } from './nanakramguda-surrounds-places';
import footprints from './nanakramguda-surrounds-footprints.json';
import { financialDistrictLandmarkBuilders } from './financial-district-landmark-models';

type Location=keyof typeof footprints;
type Part={p:Ring;holes?:Ring[];height:number};
type Front=[east:number,south:number];
type OfficeSkin={
  levels:number; glass:[string,string,string]; stone:string; trim:string; front:Front; sign:string;
  detail:'podium'|'ribbons'|'fins'|'frames'|'recesses'; tenant?:boolean;
};
const survey=footprints as unknown as Record<Location,Omit<Part,'height'>[]>;

function parts(key:Location):Part[] {
  return survey[key].map((part,i)=>({...part,height:nanakramgudaFootprintIndex[key][i][1]}));
}

function point(face:Wall,t:number,offset:number):[number,number] {
  const [x,,z]=face.point(t,0,offset);
  return [x,z];
}

function sign(face:Wall,name:string,y:number,color='#eee3c7',t=.52,depth=.086) {
  word(face,name,t,y,Math.min(.061,face.length*.62/(name.length*4)),color,false,depth,'lamp');
}

function entry(art:SiteArt,face:Wall,y:number,trim:string,position=.5) {
  const half=Math.min(.23,.82/face.length), a=position-half,b=position+half;
  const ground=art.floor(...point(face,position,.60)), landing=Math.max(y,ground+.035);
  const plaza=[point(face,a-.048,.012),point(face,b+.048,.012),point(face,b+.048,.68),point(face,a-.048,.68)];
  art.grade(plaza,.065,'#b7b3a7');
  face.panel(a,b,landing+.014,landing+.38,'#4a6e70','glass',.035);
  face.panel(a+.04,b-.04,landing+.05,landing+.33,'#c8b37f','lamp',.05);
  face.ledge(a-.027,b+.027,landing+.40,landing+.47,.48,trim);
  const steps=Math.ceil((landing-ground)/.067);
  for(let step=0;step<steps;step++){
    const tread=ground+.022+(landing-ground)*(steps-step)/steps;
    face.ledge(a-.026,b+.026,tread-.072,tread,.10+.50*(step+1)/steps,'#b6ae9e');
  }
  for(const t of [a,b]){
    const [x,z]=point(face,t,.39),grade=art.floor(x,z);
    art.cylinder(x,z,.039,Math.max(.12,landing+.44-grade),grade,'#747b75',8);
    art.uplight(...point(face,t,.57),2.9,8);
  }
}

function logo(face:Wall,t:number,y:number) {
  const x=.065/face.length,gap=.012/face.length;
  ['#e36042','#79a74b','#64a5c5','#e3b454'].forEach((color,i)=>{
    const left=t+(i%2)*(x+gap),low=y-Math.floor(i/2)*.077;
    face.panel(left,left+x,low,low+.065,color,'solid',.107);
  });
}

function* office(art:SiteArt,part:Part,skin:OfficeSkin) {
  const {p,height,holes}=part;
  const f=frame(p),y=art.floor(f.x,f.z),top=y+height,step=height/skin.levels;
  const apron=Math.min(y-.10,...exterior(p).map(([x,z])=>art.floor(x,z)-.08));
  art.prism(p,apron,top-apron,skin.stone,'#9fa49b',holes);
  const faces=walls(art,p),front=edgeFacing(faces,...skin.front);
  for(const [i,face] of faces.entries()){
    if(face.length<.40)continue;
    const count=Math.max(2,Math.min(25,Math.round(face.length/.53)));
    const podium=skin.detail==='podium'?7:skin.detail==='recesses'?3:1;
    for(let l=0;l<skin.levels;l++){
      const floor=y+l*step;
      const carDeck=l>0&&l<podium&&skin.detail==='podium';
      if(carDeck){
        face.panel(.012,.988,floor+step*.17,floor+step*.83,'#404d4e','solid',.017);
        for(let row=0;row<3;row++){
          const h=floor+step*(.27+row*.19);
          face.panel(.015,.985,h,h+.026,skin.trim,'metal',.045);
        }
        continue;
      }
      for(let n=0;n<count;n++){
        const recess=skin.detail==='recesses'&&n>=count*.57&&n<=count*.83&&(l>=11&&l<=14||l>=22&&l<=25);
        const lit=!recess&&(n*13+l*7+i*15)%37<2;
        const a=(n+.073)/count,b=(n+.957)/count;
        face.panel(a,b,floor+step*.1,floor+step*(recess?.94:.89),
          recess?'#354c50':lit?'#c5ae82':skin.glass[(n+Math.floor(l/5)+i)%3],lit?'lamp':'glass',.025);
      }
      if(skin.detail==='ribbons'||skin.detail==='recesses'||(skin.detail==='frames'&&l%4===0))
        face.ledge(.0,1,floor+step*.91,floor+step*1.02,skin.detail==='ribbons'?.062:.049,skin.trim);
      else if(skin.detail==='podium'&&l%4===3)face.ledge(0,1,floor+step*.89,floor+step*1.03,.059,skin.trim);
    }
    const spacing=skin.detail==='fins'?1:skin.detail==='frames'?3:4;
    for(let n=spacing;n<count;n+=spacing){
      const width=skin.detail==='fins'?.094:.046;
      face.ledge(n/count-width/face.length,n/count+width/face.length,y+podium*step,top+.06,
        skin.detail==='fins'?.12:.058,skin.trim);
    }
    yield;
  }
  roofEdge(art,p,top+.064,skin.trim);
  equipment(art,f,0,0,Math.min(1.85,f.w*.39),Math.min(.97,f.d*.26),top+.018,.22);
  entry(art,front,y,skin.trim);
  if(skin.detail==='frames'&&front.length>9)entry(art,front,y,skin.trim,.19);
  sign(front,skin.sign,y+(skin.detail==='podium'?2.27:height-.22));
  if(skin.tenant){
    sign(front,'MICROSOFT',top-.80,'#e4e0d6',.68,.11);
    logo(front,.49,top-.78);
  }
  for(const t of [.18,.82]){
    poleLight(art,...point(front,t,.50),.65);
  }
}

const skins:Record<Exclude<Location,'trendset'|'acropolis'|'wipro'>,OfficeSkin>={
  centaurus:{levels:24,glass:['#618494','#708f9b','#5b7b8e'],stone:'#758996',trim:'#adb5ba',front:[.30,.96],sign:'PHOENIX',detail:'podium'},
  sohini:{levels:18,glass:['#59898e','#709c98','#628b89'],stone:'#748d89',trim:'#c3c6b8',front:[.28,-1],sign:'SOHINI TECH PARK',detail:'frames',tenant:true},
  bsrOne:{levels:21,glass:['#617e87','#79979c','#59747f'],stone:'#818d88',trim:'#adb3ac',front:[.39,.93],sign:'BSR TECH PARK',detail:'ribbons'},
  bsrTwo:{levels:22,glass:['#577788','#618493','#6a8c96'],stone:'#77878e',trim:'#afb9b7',front:[.24,-1],sign:'BSR BLOCK 2',detail:'frames'},
  jyothi:{levels:23,glass:['#5e8993','#6895a0','#719da4'],stone:'#6e8990',trim:'#b8c5c1',front:[.1,.99],sign:'JYOTHI TECH PARK',detail:'frames'},
  vamsiram:{levels:32,glass:['#406679','#4f788a','#628a9b'],stone:'#586e76',trim:'#adb7bc',front:[.26,-.96],sign:'VSD TECH PARK',detail:'recesses'},
  kapil:{levels:12,glass:['#5b797c','#608484','#72908e'],stone:'#888479',trim:'#a17e60',front:[1,.25],sign:'KAPIL KAVURI HUB',detail:'fins'},
};

function* apartments(art:SiteArt,part:Part,podium?:number) {
  const highRise=podium!==undefined;
  const {p,height,holes}=part,f=frame(p),y=podium??art.floor(f.x,f.z),top=y+height;
  const levels=highRise?30:10,step=height/levels,stone=highRise?'#c6b7a9':'#dbbcaa',rail=highRise?'#a7b3b4':'#9fa7a3';
  const apron=podium??Math.min(y-.10,...exterior(p).map(([x,z])=>art.floor(x,z)-.08));
  art.prism(p,apron,top-apron,stone,'#b8ae9c',holes);
  const faces=walls(art,p);
  for(const [i,face] of faces.entries()){
    if(face.length<.37)continue;
    const bays=Math.max(1,Math.round(face.length/.59));
    for(let k=0;k<levels;k++){
      const floor=y+k*step;
      for(let n=0;n<bays;n++){
        const a=(n+.085)/bays,b=(n+.89)/bays;
        const balcony=(n+i)%3!==1&&face.length>.7;
        const lit=(n*13+k*7+i*13)%37<3;
        face.panel(a,b,floor+step*.11,floor+step*.87,lit?'#d1b683':balcony?'#526a70':'#6b7979',lit?'lamp':'glass',.019);
        if(balcony){
          const slab=floor+.047;
          face.panel(a,b,floor,slab,'#e1dac8','solid',.116);
          art.surface([face.point(a,slab),face.point(a,slab,.116),face.point(b,slab,.116),face.point(b,slab)],'#e1dac8');
          face.panel(a,b,floor+.06,floor+.13,rail,'glass',.112);
        }
      }
    }
    if(highRise&&face.length>1.75)for(const t of [.035,.965]){
      face.ledge(t-.02,t+.02,y+.05,top+.22,.08,'#e4ded0');
    }
    if(i%4===0)yield;
  }
  roofEdge(art,p,top+.06,'#ded5c0');
  if(highRise)for(const u of [-.28,.28])art.box(...f.at(f.w*u,0),Math.min(.76,f.w*.16),f.d*.39,.38,top,'#b9ab98',f.angle);
  equipment(art,f,0,0,Math.min(.75,f.w*.23),Math.min(.49,f.d*.24),top+.01,.14);
  if(!highRise)entry(art,edgeFacing(faces,0,1),y,'#c5b6a2');
}

function towerSide(ring:Ring,split:number,direction:number):Ring {
  const points=exterior(ring),side:Ring=[];
  for(const [i,point] of points.entries()){
    const [x,z]=point, [u,v]=points[(i+1)%points.length];
    const inside=(x-split)*direction>0;
    if(inside)side.push(point);
    if(inside!==((u-split)*direction>0))side.push([split,z+(v-z)*(split-x)/(u-x)]);
  }
  return side;
}

function* acropolis(art:SiteArt) {
  const {p,height}=parts('acropolis')[0], f=frame(p),y=art.floor(f.x,f.z),deck=y+.56;
  const north=edgeFacing(walls(art,p),0,-1);
  const apron=Math.min(y-.1,...exterior(p).map(([x,z])=>art.floor(x,z)-.08));
  art.prism(p,apron,deck-apron,'#b5a38f','#b9ad97');
  roofEdge(art,p,deck+.024,'#d3cab8');
  for(const [split,direction] of [[-1209.42,-1],[-1208.28,1]]){
    yield* apartments(art,{p:towerSide(p,split,direction),height:height-.56},deck);
  }
  const sky=y+height-.67;
  art.box(-1208.85,-194.47,1.24,.65,.25,sky,'#627675',0,'glass');
  art.box(-1208.85,-194.47,1.30,.72,.064,sky+.25,'#ded6c6');
  art.box(-1208.85,-194.47,1.30,.72,.073,sky-.06,'#ded6c6');
  art.box(-1208.85,-194.86,.96,.018,.055,sky+.075,'#d6bd86',0,'lamp');
  entry(art,north,y,'#c5b6a2');
  sign(north,'ACROPOLIS',y+.64);
  poleLight(art,...point(north,.23,.57),.58);
  poleLight(art,...point(north,.77,.57),.58);
}

function* trendset(art:SiteArt) {
  const estate=parts('trendset');
  for(const part of estate.slice(0,-1))yield* apartments(art,part);
  const clubhouse=estate[estate.length-1];
  const f=frame(clubhouse.p),y=art.floor(f.x,f.z);
  art.prism(clubhouse.p,y-.12,clubhouse.height+.12,'#c8b09c','#9e8d76');
  const front=edgeFacing(walls(art,clubhouse.p),.60,.80);
  front.panel(.12,.86,y+.06,y+.41,'#66817d','glass');
  entry(art,front,y,'#7d8474');
  const garden:Ring=[[-1261.34,-188.11],[-1257.59,-186.64],[-1258.41,-184.62],[-1257.67,-184.39],[-1257.02,-185.82],
    [-1253.97,-184.34],[-1252.8,-185.08],[-1251.36,-188.83],[-1252.27,-189.28],[-1254.04,-189.37],
    [-1254.76,-190.31],[-1256.57,-191.23],[-1257.95,-187.45],[-1261.22,-188.46]];
  art.grade(garden,.046,'#92a16f');
  art.path([[-1255.46,-191.13],[-1259.04,-182.11]],.18,.084,'#c7b8a2');
  art.path([[-1253.26,-190.14],[-1255.68,-184.34]],.18,.084,'#c7b8a2');
  for(const [x,z] of [[-1257.7,-185.87],[-1255.04,-185.92],[-1255.90,-187.41],[-1253.48,-187.86]]){
    art.tree(x,z,.73,'#6d885c',true);
    poleLight(art,x+.28,z-.1,.40);
  }
}

function* wiproWing(art:SiteArt,part:Part,levels:number) {
  const {p,holes,height}=part;
  const f=frame(p),y=art.floor(f.x,f.z),top=y+height;
  const base=Math.min(...p.map(([x,z])=>art.floor(x,z)))-.12;
  art.prism(p,base,top-base,'#b9b19e','#aaa394',holes);
  const storey=height/levels;
  for(const [i,face] of [p,...(holes??[])].flatMap(ring=>walls(art,ring)).entries()){
    if(face.length<.52)continue;
    const bays=Math.max(1,Math.round(face.length/.47));
    for(let l=0;l<levels;l++){
      const floor=y+l*storey;
      face.panel(.025,.975,floor+storey*.24,floor+storey*.86,'#566e71','glass',.023);
      for(let bay=1;bay<bays;bay++){
        const t=bay/bays,width=.019/face.length;
        const lit=(bay*7+l*11+i*3)%17<2;
        if(lit)face.panel(t-.64/bays,t-.08/bays,floor+storey*.28,floor+storey*.79,'#d2b782','lamp',.030);
        face.panel(t-width,t+width,floor+storey*.19,floor+storey*.90,'#a49e90','metal',.042);
      }
      face.ledge(0,1,floor+storey*.87,floor+storey*.98,.054,'#cec3ad');
    }
    if(i%8===0)yield;
  }
  roofEdge(art,p,top+.035,'#c7bdac');
  for(const hole of holes??[]){
    art.grade(hole,.074,'#8d9c77');
    const [x,z]=middle(hole);
    art.tree(x,z,.70,'#73835d',true);
    poleLight(art,x+.30,z-.16,.49);
  }
  for(const [x,z] of exterior(p).filter((_,i)=>i%11===3)){
    const px=x+(f.x-x)*.12,pz=z+(f.z-z)*.12;
    if(pointInPolygon(px,pz,p)&&!holes?.some(ring=>pointInPolygon(px,pz,ring)))
      art.box(px,pz,.26,.24,.11,top+.017,'#bdb5a6',f.angle);
  }
}

function* wiproCurvedBlock(art:SiteArt,part:Part) {
  const {p,height}=part,f=frame(p),y=art.floor(f.x,f.z),top=y+height;
  const base=Math.min(...p.map(([x,z])=>art.floor(x,z)))-.12;
  art.prism(p,base,y+.64-base,'#b7afa1','#c6bcab');
  const w=f.w*.76,d=f.d*.59;
  const back=[f.at(-w*.5,-d*.49),f.at(w*.5,-d*.49)];
  const rim=Array.from({length:21},(_,i)=>{
    const t=i/20;
    return f.at(w*(.5-t),d*(.34+.15*Math.cos(t*Math.PI*3.8)-.08*Math.sin(t*Math.PI*2)));
  });
  const outline:Ring=[...back,...rim];
  const inner:Ring=outline.map(([x,z])=>[f.x+(x-f.x)*.94,f.z+(z-f.z)*.87]);
  const levels=11,step=(height-.63)/levels;
  const faces=walls(art,inner);
  for(let l=0;l<levels;l++){
    const floor=y+.63+l*step;
    art.prism(inner,floor,step,'#5c767b','#849495');
    art.prism(outline,floor+step-.09,.091,'#beb9ac',l===levels-1?'#bbb3a5':'#d5cabb');
    for(const [i,face] of faces.entries()){
      const lit=(i*17+l*7)%29<3;
      if(lit)face.panel(.12,.91,floor+.07,floor+step-.13,'#d3b786','lamp',.014);
      face.panel(.92,.98,floor+.043,floor+step-.073,'#a9a8a0','metal',.019);
    }
    if(l%3===0)yield;
  }
  roofEdge(art,outline,top+.04,'#bfb7a8');
  equipment(art,f,-.30,-.63,2.07,.71,top+.014,.24);
  for(const [x,z] of [f.at(-2.8,1.8),f.at(2.65,1.8)])art.uplight(x,z,4.1,13);
}

function* wipro(art:SiteArt) {
  const [west,north,pavilion,east,curved,service,gate,...annexes]=parts('wipro');
  const grounds:Ring=[
    [-1314.96,-245.3],[-1308.65,-252.0],[-1301.9,-251.5],[-1290.2,-252.5],[-1282.4,-249.65],
    [-1269.64,-244.4],[-1273.7,-233.1],[-1275.44,-224.66],[-1288.51,-222.97],[-1301.6,-229.26],
    [-1314.3,-233.54],[-1315.98,-237.05],
  ];
  art.grade(grounds,.041,'#929c76');
  yield* wiproWing(art,west,5);
  yield* wiproWing(art,north,5);
  yield* wiproWing(art,pavilion,3);
  yield* wiproWing(art,east,8);
  yield* wiproCurvedBlock(art,curved);
  for(const [part,levels] of [[service,2],[gate,1],...annexes.map(p=>[p,1] as const)] as const)yield* wiproWing(art,part,levels);

  const f=frame(west.p),y=art.floor(f.x,f.z);
  const approach=(face:Wall)=>{
    const [x,z]=point(face,.5,0);
    return Math.hypot(x+1310.44,z+242.0);
  };
  const entrance=walls(art,west.p).filter(face=>face.nx<-.35&&face.length>.95)
    .sort((a,b)=>approach(a)-approach(b))[0];
  if(entrance){
    entry(art,entrance,y,'#ded7c6');
    sign(entrance,'WIPRO',y+1.16,'#eee2c9');
  }
  const lodge=edgeFacing(walls(art,gate.p),-1,.18),[gx,gz]=middle(gate.p);
  sign(lodge,'WIPRO',art.floor(gx,gz)+.52);

  const garden:Ring=[[-1304.3,-244.0],[-1301.25,-242.16],[-1294.04,-238.5],[-1286.6,-235.42],[-1287.32,-233.28],
    [-1293.45,-234.67],[-1299.18,-237.73],[-1304.55,-239.7]];
  art.grade(garden,.060,'#7a895f');
  art.path([[-1303.2,-242.45],[-1300,-240.05],[-1294.4,-237.16],[-1288.21,-234.56]],.29,.091,'#c6b9a0');
  const ax=-1289.15,az=-243.60,low=art.floor(ax,az);
  for(let i=0;i<4;i++){
    const arc:Ring=Array.from({length:17},(_,j)=>{
      const angle=.10+j*Math.PI*.99/16,r=.78+i*.19;
      return [ax+Math.cos(angle)*r,az+Math.sin(angle)*r*.71];
    });
    for(let j=1;j<arc.length;j++){
      const [a,b]=arc[j-1],[c,d]=arc[j],rise=low+.12+i*.078;
      art.beam([a,rise,b],[c,rise,d],.19,i%2?'#ab856d':'#b89978',.092);
    }
  }
  art.grade(oval(ax,az-.07,.78,.40,22),.10,'#bab29a');
  for(const [x,z,size] of [
    [-1314.56,-245.9,.87],[-1312.8,-244.2,1.2],[-1311.6,-234.4,1.28],[-1308.4,-233.2,1.14],
    [-1304.67,-232.61,.95],[-1301.86,-239.7,.84],[-1299.87,-238.7,.98],[-1297.59,-237.7,1.12],
    [-1295.64,-235.86,1.00],[-1293,-234.84,.91],[-1290.4,-234.02,1.03],[-1288.23,-235.55,.91],
    [-1280.57,-234.67,.80],[-1276.42,-234.29,1.02],[-1277.79,-246.26,.92],[-1281.48,-247.03,.74],
  ]){
    if([west,north,pavilion,east,curved].some(part=>pointInPolygon(x,z,part.p)))continue;
    art.tree(x,z,size,'#657a56',true);
  }
  for(const [x,z] of [[-1313.53,-243.85],[-1308.63,-233.05],[-1302.15,-241.04],[-1296.2,-238.08],[-1290.1,-235.36],
    [-1290.6,-243.84],[-1287.63,-243.42],[-1285.25,-229.01],[-1275.99,-226.06],[-1283.9,-249.31]]){
    poleLight(art,x,z,.57);
  }
}

export const nanakramgudaSurroundsBuilders:Record<NanakramgudaSurroundsKey,(art:SiteArt)=>Generator>={
  ...financialDistrictLandmarkBuilders,
  'nanakramguda:centaurus':art=>office(art,parts('centaurus')[0],skins.centaurus),
  'nanakramguda:wipro':wipro,
  'nanakramguda:sohini':art=>office(art,parts('sohini')[0],skins.sohini),
  'nanakramguda:bsrOne':art=>office(art,parts('bsrOne')[0],skins.bsrOne),
  'nanakramguda:bsrTwo':art=>office(art,parts('bsrTwo')[0],skins.bsrTwo),
  'nanakramguda:jyothi':art=>office(art,parts('jyothi')[0],skins.jyothi),
  'nanakramguda:vamsiram':art=>office(art,parts('vamsiram')[0],skins.vamsiram),
  'nanakramguda:kapil':art=>office(art,parts('kapil')[0],skins.kapil),
  'nanakramguda:acropolis':acropolis,
  'nanakramguda:trendset':trendset,
};
