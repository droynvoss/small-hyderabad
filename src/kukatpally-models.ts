import { compoundGrounds } from './compound-grounds';
import { pointInPolygon } from './geo.mjs';
import { edgeFacing, facadeMark, equipment, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { frame, middle, type Ring, type SiteArt } from './site-model-kit';
import { chutneysBlock, chutneysIndex, retiredBlock, type KukatpallyBlock, type KukatpallyKey } from './kukatpally-places';
import survey from './kukatpally-survey.json';

const residential={
  bellezza:{wall:'#c4b5a0',trim:'#eadccc',glass:'#657c7c',roof:'#b8ac9a',accent:'#9b8a77',bay:.56},
  meridian:{wall:'#ae9b82',trim:'#e8d9c4',glass:'#667d7e',roof:'#bab09d',accent:'#a88566',bay:.57},
  one:{wall:'#b5ad9d',trim:'#e1d8c5',glass:'#6c8280',roof:'#a9ab99',accent:'#a6846d',bay:.51},
  township:{wall:'#c5a991',trim:'#e8daca',glass:'#71837e',roof:'#b79983',accent:'#b5765f',bay:.49},
  rainbow:{wall:'#c2b7a6',trim:'#e4dacc',glass:'#6a7b78',roof:'#b0a99b',accent:'#a8957b',bay:.52},
  indu:{wall:'#c2a892',trim:'#e8d8c4',glass:'#70847d',roof:'#b1ab9b',accent:'#a27962',bay:.49},
  swan:{wall:'#c5bda8',trim:'#e6dccc',glass:'#717d7b',roof:'#9f9888',accent:'#b99979',bay:.52},
  tower:{wall:'#b5b4a7',trim:'#e1d8c8',glass:'#657e7b',roof:'#a7a697',accent:'#9f8e76',bay:.53},
} as const;
type Residence=keyof typeof residential;
type BuildingKind=Residence|'podium'|'amenity'|'nexus'|'lulu'|'corporate'|'court'|'civic'|'retail'|'ashoka'|'nsl';
type BuildingPlan={p:Ring;holes?:Ring[];h:number;n:number;kind:BuildingKind};
type Ground=[number,number,number,number,number];
const blocks=survey as unknown as Record<KukatpallyBlock,{buildings:BuildingPlan[];grounds?:{forecourt:Ground}}>;
const light='#d8b88b', tintedGlass='#658281', baseStone='#a49c8d';

function buildVolume(art:SiteArt,b:BuildingPlan,y:number,wall:string,roof:string) {
  const low=Math.min(y,...b.p.map(p=>art.floor(...p)))-.047;
  art.prism(b.p,low,y-low,baseStone,baseStone,b.holes);
  art.prism(b.p,y,b.h,wall,roof,b.holes);
  return walls(art,b.p);
}

function roofPlant(art:SiteArt,b:BuildingPlan,y:number,trim:string) {
  const f=frame(b.p);
  const meter=Math.min(.36,f.w*.106),width=Math.min(f.w*.19,1.29),depth=Math.min(f.d*.38,.66);
  for(const u of [-meter,meter]){
    const p=f.at(u,-f.d*.13);
    if(pointInPolygon(...p,b.p)&&!b.holes?.some(ring=>pointInPolygon(...p,ring)))
      equipment(art,f,u,-f.d*.13,width,depth,y,.13);
  }
  const [x,z]=f.at(0,0);
  if(pointInPolygon(x,z,b.p)&&!b.holes?.some(p=>pointInPolygon(x,z,p)))
    art.box(x,z,Math.min(.4,f.w*.15),Math.min(.42,f.d*.16),.20,y,trim,f.angle);
}

function apartments(art:SiteArt,b:BuildingPlan,kind:Residence,index:number,base?:number) {
  const style=residential[kind], y=base??art.floor(...middle(b.p))+.063,top=y+b.h;
  const faces=base===undefined?buildVolume(art,b,y,style.wall,style.roof):walls(art,b.p);
  if(base!==undefined)art.prism(b.p,y,b.h,style.wall,style.roof,b.holes);
  roofEdge(art,b.p,top+.018,style.trim,kind==='bellezza'?.088:.058);
  const floor=b.h/b.n;
  for(const [side,f] of faces.entries()){
    if(f.length<.18)continue;
    const bays=Math.max(1,Math.min(22,Math.round(f.length/style.bay)));
    const panels=f.length>.73;
    if(panels){
      const [a,e]=bays>=3?[.062,.942]:[.09,.90];
      f.ledge(a-.014,a+.014,y+.01,top-.03,.065,style.accent);
      f.ledge(e-.014,e+.014,y+.01,top-.03,.065,style.accent);
    }
    for(let row=0;row<b.n;row++){
      const datum=y+row*floor,low=datum+floor*.21,high=datum+floor*.80;
      const belt=kind==='bellezza'||kind==='meridian'||(row+(side%2))%2===0;
      if(belt&&panels)f.ledge(.015,.985,datum+floor*.11,datum+floor*.20,kind==='bellezza'?.116:.063,style.trim);
      for(let i=0;i<bays;i++){
        const t=(i+.5)/bays, half=(kind==='one'?.295:.33)/bays;
        const on=(row*11+i*7+side*5+index*3)%29<5;
        f.panel(t-half,t+half,low,high,on?light:style.glass,on?'lamp':'glass',.018);
        if(panels&&(i+side)%3===1){
          f.panel(t-half,t+half,low,low+floor*.24,kind==='one'?'#9ba6a0':style.accent,'solid',kind==='bellezza'?.12:.064);
        }
      }
    }
  }
  roofPlant(art,b,top,style.trim);
  if(kind==='bellezza'){
    const f=frame(b.p), cap=yard(art,f.x,f.z,-f.angle);
    if(pointInPolygon(f.x,f.z,b.p)){
      cap.box(0,0,f.w*.38,f.d*.34,.27,top,style.accent);
      cap.box(0,0,f.w*.48,f.d*.43,.063,top+.26,style.trim);
      cap.box(0,0,f.w*.23,f.d*.24,.15,top+.32,'#a6a397');
    }
  }
  if(kind==='rainbow'||kind==='one'||kind==='swan'||b.n>=30){
    const f=edgeFacing(faces,0,1),[x,,z]=f.point(.50,y,.21);
    art.glow(x,z,y+.41,1.75,4.4);
  }
}

function mallGlass(face:Wall,y:number,h:number,t=.5,fraction=.62) {
  const low=y+.11,high=y+h*.49,min=t-fraction/2,max=t+fraction/2;
  face.ledge(min-.015,max+.015,low-.048,high+.083,.12,'#d6cbb9');
  face.panel(min,max,low,high,tintedGlass,'glass',.127);
  const bays=Math.max(4,Math.min(36,Math.ceil(fraction*face.length/.33)));
  for(let i=1;i<bays;i++){
    const u=min+fraction*i/bays,q=.010/face.length;
    face.panel(u-q,u+q,low,high,'#a6aba2','metal',.139);
    if(i%5===0)face.panel(u+.023/face.length,u+.205/face.length,low+.014,low+.154,'#c4a483','lamp',.136);
  }
  for(const band of [.37,.73])face.ledge(min,max,low+(high-low)*band,low+(high-low)*band+.032,.15,'#89918b');
  face.panel(t-.050,t+.055,low,low+.317,'#bba185','lamp',.150);
}

function crest(face:Wall,caption:string,mid:number,y:number,width:number,plate:string,ink='#ece1d4') {
  const a=width/(face.length*2);
  face.ledge(mid-a,mid+a,y-.162,y+.157,.146,plate);
  facadeMark(face,caption,mid,y,width*.91,.224,.158,ink);
}

function nexus(art:SiteArt,b:BuildingPlan,y:number) {
  const faces=buildVolume(art,b,y,'#b7aaab','#bfb4a9');
  const primary=edgeFacing(faces,1,-.14);
  for(const f of faces){
    if(f.nx<.38&&f.nz>-.58)continue;
    const n=Math.max(1,Math.ceil(f.length/.54));
    const plum=f.nz<-.43||f.length<2.1;
    f.panel(0,1,y+.74,y+b.h-.08,plum?'#8a6187':'#ad9ba5','solid',.035);
    for(let j=0;j<4;j++){
      for(let i=0;i<n;i++){
        const t=(i+.5)/n, a=.33/n;
        const y0=y+.80+j*.279;
        art.surface([f.point(t-a,y0+.098,.047),f.point(t,y0+.230,.047),f.point(t+a,y0+.098,.047),f.point(t,y0-.032,.047)],
          (i+j)%4===0?'#d6bdca':plum?'#a47b99':'#c4aeb4');
      }
    }
  }
  mallGlass(primary,y,b.h,.56,.61);
  primary.ledge(.29,.83,y+.94,y+1.012,.27,'#d6c7c6');
  // The mall's flower and white lettering occupy the purple pier left of the entrance.
  const left=.5-.38*primary.textDirection;
  primary.ledge(.005,.995,y+b.h-.19,y+b.h-.045,.069,'#732974');
  primary.ledge(left-.115,left+.115,y+.045,y+b.h-.018,.083,'#672168');
  facadeMark(primary,'NEXUS HYDERABAD',left,y+b.h-.415,primary.length*.19,.53,.096,'#fffbee');
  // The patterned screen is clear. Both shop windows flank the recessed doors.
  const shopLeft=.56-.188*primary.textDirection,shopRight=.56+.17*primary.textDirection;
  primary.panel(shopLeft-.059,shopLeft+.059,y+.586,y+.876,'#214687','solid',.166);
  facadeMark(primary,'R&B',shopLeft,y+.734,.59,.166,.18,'#fffbee');
  primary.panel(shopRight-.071,shopRight+.071,y+.124,y+.444,'#25342e','solid',.166);
  facadeMark(primary,'STARBUCKS',shopRight,y+.282,.251,.25,.18,'#fffbee');
  primary.panel(.467,.653,y+.50,y+.748,'#66246d','solid',.166);
  facadeMark(primary,'NEXUS HYDERABAD',.56,y+.625,1.05,.204,.181,'#fffbee');
  roofEdge(art,b.p,y+b.h+.044,'#e0d2c9',.08);
  roofPlant(art,b,y+b.h,'#b9b0a0');
  const [x,,z]=primary.point(.57,y,.54);
  art.glow(x,z,y+1.1,3.3,11);
}

function lulu(art:SiteArt,b:BuildingPlan,y:number) {
  const faces=buildVolume(art,b,y,'#c8bda9','#b7b0a4');
  const f=edgeFacing(faces,-1,-.25);
  const eve=y+b.h-.11;
  for(const side of faces){
    if(side.length<2)continue;
    for(let i=1;i<10;i++){
      const h=y+.34+i*.184;
      side.ledge(.011,.989,h,h+.029,.024,i%2?'#d0c4b2':'#b6aa97');
    }
    side.ledge(.012,.988,eve,eve+.052,.084,'#a48f7b');
  }
  // The tall folded glass entrance is on the left of the KPHB elevation.
  // The middle retail wall and right cinema bay step down from the mall crest.
  const at=(x:number)=>.5+(x-.5)*f.textDirection;
  function bay(left:number,right:number,lo:number,hi:number,depth:number,color:string){
    const a=at(left),b=at(right);
    f.ledge(Math.min(a,b),Math.max(a,b),y+lo,y+hi,depth,color);
  }
  const cream='#eddbb4';
  mallGlass(f,y,b.h,at(.222),.234);
  bay(.09,.354,.687,.757,.32,'#ccb991');
  bay(.145,.300,.77,2.26,.134,'#40596a');
  for(let i=0;i<4;i++){
    const t=at(.15+i*.037);
    f.panel(t-.015,t+.015,y+.794,y+2.23,'#6996ab','glass',.144);
  }
  facadeMark(f,'LULU MALL',at(.222),y+.881,1.32,.22,.158,'#114f94');
  bay(.45,.844,2.295,2.773,.11,cream);
  facadeMark(f,'LULU MALL',at(.647),y+2.54,2.97,.431,.125,'#12599a');
  bay(.459,.983,1.89,2.28,.109,cream);
  facadeMark(f,'LULU HYPERMARKET',at(.625),y+2.085,1.27,.308,.126,'#127955');
  facadeMark(f,'HYPERMARKET',at(.846),y+2.085,1.97,.149,.126,'#12683e');
  bay(.331,.731,.18,1.56,.116,cream);
  bay(.741,.98,.18,1.88,.116,cream);
  for(const [x,name] of [[.398,'FUNTURA'],[.531,'LULU CONNECT'],[.664,'LULU FASHION STORE']] as const){
    facadeMark(f,name,at(x),y+1.319,.951,.361,.13,'#19456e');
  }
  bay(.753,.804,1.465,1.839,.128,'#25332d');
  facadeMark(f,'STARBUCKS',at(.779),y+1.652,.337,.337,.144,'#fffbee');
  facadeMark(f,'CINEPOLIS',at(.891),y+1.662,1.17,.266,.133,'#203773');
  for(const [i,x] of [.398,.531,.664,.805,.917].entries()){
    bay(x-.049,x+.049,.52,1.055,.137,'#bc9b6d');
    bay(x-.044,x+.044,.56,1.014,.148,['#4395ab','#a34338','#376599','#ba584f','#d39842'][i]);
  }
  roofPlant(art,b,y+b.h,'#bcb0a0');
  const [x,,z]=f.point(.5,y,.49);
  art.glow(x,z,y+1.02,3.8,12);
}

function corporate(art:SiteArt,b:BuildingPlan,y:number) {
  const faces=buildVolume(art,b,y,'#7e8b8b','#aaa79a');
  const level=b.h/b.n;
  for(const f of faces){
    if(f.length<.20)continue;
    const bays=Math.max(2,Math.round(f.length/.44));
    f.panel(.025,.975,y+.39,y+b.h-.25,'#58777b','glass',.040);
    for(let row=1;row<b.n;row++){
      f.panel(.020,.98,y+row*level,y+row*level+.043,'#b0b9b3','solid',.053);
      for(let i=row%3;i<bays;i+=5){
        const t=(i+.5)/bays;
        if((i+row)%4===0)f.panel(t-.40/bays,t+.40/bays,y+row*level+.065,y+(row+.80)*level,light,'lamp',.058);
      }
    }
    for(let i=0;i<=bays;i++){
      const t=i/bays;
      f.ledge(Math.max(0,t-.022/f.length),Math.min(1,t+.022/f.length),y+.38,y+b.h-.20,.070,'#a9aca3');
    }
  }
  const front=edgeFacing(faces,1,0);
  mallGlass(front,y,1.67,.51,.65);
  crest(front,'TRINITY',.55,y+b.h-.26,2.2,'#546e72');
  roofEdge(art,b.p,y+b.h-.034,'#c0bdb3',.11);
  roofPlant(art,b,y+b.h,'#c0b5a2');
  const [x,,z]=front.point(.52,y,.21);
  art.glow(x,z,y+.71,2.5,7);
}

function civic(art:SiteArt,b:BuildingPlan,y:number,i:number,restaurant=false) {
  const court=b.kind==='court', ashoka=b.kind==='ashoka', nsl=b.kind==='nsl';
  const wall=court?'#d4c1a5':ashoka?'#b8bdbe':nsl?'#b5b9a7':'#bbb2a1';
  const trim=court?'#d9cbad':'#d9d0bf';
  const faces=buildVolume(art,b,y,wall,'#b0ac99');
  const shop=restaurant?edgeFacing(faces,-.962,-.271):null;
  for(const [side,f] of faces.entries()){
    if(f===shop||f.length<.18)continue;
    const bays=Math.max(1,Math.min(17,Math.round(f.length/.50)));
    for(let row=0;row<b.n;row++){
      const step=b.h/b.n,low=y+row*step+step*.26,high=low+step*.53;
      if(f.length>.9)f.ledge(.01,.99,high+.022,high+.050,.044,trim);
      for(let col=0;col<bays;col++){
        const t=(col+.5)/bays, on=(col*7+row*11+i+side)%23===3;
        f.panel(t-.31/bays,t+.31/bays,low,high,on?light:'#73817d',on?'lamp':'glass',.026);
      }
    }
  }
  if(shop){
    // Main-road dining windows and the script sign share the western frontage.
    const wood='#653928',brass='#ccb07b';
    shop.ledge(0,1,y+.012,y+b.h-.036,.044,wood);
    for(let floor=0;floor<b.n;floor++){
      if(floor===1)continue;
      const low=y+.035+floor*b.h/b.n,high=low+.294;
      for(let j=0;j<8;j++){
        const u=(j+.5)/8;
        shop.panel(u-.055,u+.055,low,high,'#32576a','glass',.051);
        if(floor>0&&j%3===1)shop.panel(u-.048,u+.048,low+.205,high-.011,'#ffd79b','window-light',.054);
      }
      shop.ledge(0,1,high,high+.029,.066,brass);
    }
    shop.ledge(.025,.975,y+.375,y+.737,.069,'#4c3023');
    shop.ledge(.266,.734,y+.414,y+.703,.079,'#fffef0');
    facadeMark(shop,'CHUTNEYS',.5,y+.559,1.302,.264,.092,'#231e19');
    shop.ledge(.302,.698,y+.316,y+.355,.188,wood);
    for(const side of [-1,1]){
      const u=.5+side*.063;
      shop.panel(u-.059,u+.059,y+.006,y+.307,'#254756','glass',.059);
      const handle=.5+side*.009;
      shop.ledge(handle-.002,handle+.002,y+.096,y+.19,.074,brass);
    }
    const [x,,z]=shop.point(.5,y,.061);
    const entry=yard(art,x,z,-Math.atan2(shop.nx,shop.nz));
    for(let n=0;n<3;n++)entry.box(0,.026+n*.051,.756,.051,.068-.019*n,y-.068,trim);
    art.glow(x,z,y+.296,1.54,4.8);
  }
  const f=edgeFacing(faces,court?-.66:ashoka?-.57:1,court?-1:ashoka?-1:0);
  const {length}=f;
  if(court||ashoka||nsl){
    mallGlass(f,y,Math.min(1.67,b.h),.50,.63);
    crest(f,court?'KUKATPALLY COURTS':ashoka?'ASHOKA ONE':'NSL CENTRUM',.5,y+Math.min(b.h*.66,1.13),
      Math.min(length*.90,court?3.65:2.9),court?'#835244':'#677477');
    const [x,,z]=f.point(.5,y,.32);
    art.glow(x,z,y+.70,2.2,7.2);
    if(court){
      const portico=yard(art,x,z,-Math.atan2(f.nx,f.nz));
      const width=Math.min(3.18,length*.9);
      portico.box(0,.10,width,.72,.076,y+.59,trim);
      for(const side of [-1,1])portico.box(side*width*.44,.30,.153,.14,.64,y-.05,'#c8ad8c');
      for(let step=0;step<4;step++)portico.box(0,.39+step*.097,width+.18,.106,.105-step*.022,y-.062,'#ada394');
      poleLight(art,...portico.at(-width*.65,.72),.53);
      poleLight(art,...portico.at(width*.65,.72),.53);
    }
  }
  roofEdge(art,b.p,y+b.h-.018,trim,.062);
  if(frame(b.p).w>2.7)roofPlant(art,b,y+b.h,trim);
}

function* build(art:SiteArt,key:KukatpallyBlock) {
  const {buildings,grounds}=blocks[key];
  let podiumTop:number|undefined;
  for(const [i,b] of buildings.entries()){
    if(retiredBlock(key,i))continue;
    const y=art.floor(...middle(b.p))+.061;
    if(b.kind==='nexus')nexus(art,b,y);
    else if(b.kind==='lulu')lulu(art,b,y);
    else if(b.kind==='corporate')corporate(art,b,y);
    else if(b.kind in residential)apartments(art,b,b.kind as Residence,i,b.kind==='meridian'?podiumTop:undefined);
    else if(b.kind==='podium'){
      podiumTop=y+b.h;
      buildVolume(art,b,y,'#a79781','#beb19a');
      roofEdge(art,b.p,podiumTop,'#d0c2ab',.071);
    }else civic(art,b,y,i);
    yield;
  }
  if(!key.startsWith('blocks-'))yield* compoundGrounds(art,'kukatpally:'+key);
  if(grounds){
    const [x,z,w,d,angle]=grounds.forecourt;
    const front=yard(art,x,z,angle);
    art.grade(front.rectangle(0,0,w,d),.085,'#bfb5a6');
    for(let i=-2;i<=2;i++)art.path([front.at(-w*.47,i*d*.17),front.at(w*.47,i*d*.17)],.026,.090,'#a99f91');
    for(const side of [-1,1]){
      const p=front.at(w*.40,d*.41*side);
      art.tree(...p,.53,'#7e9067');
      poleLight(art,...front.at(-w*.34,d*.43*side),.53);
    }
  }
}

function* chutneys(art:SiteArt){
  const b=blocks[chutneysBlock].buildings[chutneysIndex];
  civic(art,b,art.floor(...middle(b.p))+.061,chutneysIndex,true);
  yield;
}

export const kukatpallyBuilders=Object.fromEntries(
  [['kukatpally:chutneys',chutneys],...(Object.keys(blocks) as KukatpallyBlock[]).map(key=>['kukatpally:'+key,(art:SiteArt)=>build(art,key)])],
) as Record<KukatpallyKey,(art:SiteArt)=>Generator>;
