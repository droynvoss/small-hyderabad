import {bikeGallery,galleryShell} from './motorcycle-gallery';
import {facadeMark,namedMark,roofEdge,walls,type Wall} from './hitec-facade';
import type {Ring,SiteArt} from './site-model-kit';
import type {MapPoint} from './transit-data';
import type {BlueMetroKey} from './blue-metro-places';
import layout from './blue-metro-plan.json';

type Location=keyof typeof layout;
type Plan={shell:Ring;site:Ring;front:number;height:number;levels:number;core:MapPoint;trees:Ring;
  spaces:Ring;walls:[MapPoint,MapPoint][];gate:MapPoint;width:number;angle:number};
const cream='#f5ebd8',glass='#24465a';
type Palette=[wall:string,trim:string,band:string,sign?:string,ink?:string];
const palette:Record<Location,Palette>={
  malabar:['#dfd1b9','#bc9252','#8b0649','MALABAR GOLD & DIAMONDS'],
  iict:['#f0e5cb','#805342','#326961','IICT – CCMB DISPENSARY'],
  cghs:['#ebcfad','#955246','#2e7192','CGHS'],
  ngri:['#c4d6c9','#487465','#f8f0dd','NGRI DISPENSARY','#205746'],
  ashray:['#f5e7d6','#823d30','#654336'],
  imperial:['#dfba93','#79503b','#eeeece'],
  hero:['#d5dadd','#bc222b','#faf9f2','HERO MOTOCORP','#b81e29'],
  amina:['#ebc49d','#984831','#805032'],
  ghmc:['#e9deb8','#455b69','#fff8e5','GHMC','#196291'],
  mro:['#e6dace','#a76b46','#2a5271','MRO UPPAL'],
  hdfc:['#e8d6bc','#8d786c','#004c8f','HDFC BANK'],
  canara:['#c2c5c3','#546478','#008bc0','CANARA BANK'],
  yamaha:['#e0e3ec','#10388d','#ffffff','YAMAHA','#c84037'],
  apollo:['#e5ded3','#146166','#f6f6e7','APOLLO PHARMACY','#1d6d5f'],
  icici:['#e5cdb3','#9c3d22','#a03820','ICICI BANK'],
  hotel:['#f5efdf','#613c34','#75282b','H SQUARE'],
  rak:['#c5bdb5','#453b3d','#f8f8ef','RAK CERAMICS','#302929'],
  church:['#f4e5c7','#92412e','#643636'],
  sky:['#e1be95','#996133','#1d553f','HOTEL SKYLAB'],
  mary:['#efe4c6','#9c4f3c','#324b54','ST MARY’S'],
  saluja:['#e4e1d3','#41706b','#186483','SALUJA HOSPITAL'],
  kasturi:['#f0eee5','#558359','#ffffff','KASTURI HOSPITALS','#3a5738'],
  marjaan:['#e8c897','#9c5027','#542522','MARJAAN'],
  tristar:['#e5c8a8','#845031','#412633','TAJ TRISTAR','#ffd498'],
  belson:['#f2daba','#663625','#674134','BELSONS TAJ MAHAL'],
  prashant:['#eed5b9','#bc7840','#791e27','PRASHANT CINEMA'],
  kamat:['#efddb7','#af6543','#872826','KAMAT'],
  square:['#c7c3b8','#5f5b50','#2b3941','TIME SQUARE'],
  baptist:['#e6cbac','#72453a','#7c4031'],
  rio:['#e4cfaa','#9d4931','#832829','RIO CAFÉ'],
  nanking:['#e5c8a2','#95292e','#4f1c20','NANKING','#ffe19b'],
  police:['#e5dbc2','#a04838','#1d3a60','BEGUMPET POLICE'],
  indus:['#ece3d3','#922328','#faf7f1','INDUSIND BANK','#832522'],
  yes:['#f5eedf','#244293','#ffffff','YES BANK','#183e81'],
  courts:['#edcead','#9f5143','#654739'],
  union:['#ece4d8','#234788','#ffffff','UNION BANK','#174788'],
  kapu:['#f0d8b6','#85543f','#622b1e','KAPU SANGAM'],
  culinary:['#ffeece','#844631','#531e25','CULINARY ACADEMY OF INDIA'],
  gita:['#eaeadf','#194c73','#fffefd','GITANJALI PRIMARY SCHOOL','#18527a'],
  niraj:['#efdfb4','#af6240','#165365','NIRAJ'],
  chin:['#ebd8ab','#ae5b31','#783ff3','CHINMAYA VIDYALAYA'],
  vasan:['#e5e8e5','#0b538f','#ffffff','VASAN EYE CARE','#155388'],
  maxi:['#eee8d7','#356889','#124671','MAXIVISION'],
  praksbi:['#e5d6bb','#126c9c','#0b366c','SBI'],
  heart:['#c29d78','#4d2a24','#f5ebd6','HEART CUP COFFEE','#6b2614'],
  paradise:['#e3d2b7','#a63226','#70191b','PARADISE'],
  bhoiguda:['#f2e6d4','#22635e','#236779','UPHC BHOIGUDA'],
  girls:['#f2e6bd','#934137','#385381','GOVT GIRLS HIGH SCHOOL'],
  sagar:['#d7d5c3','#2f6b77','#165765','SAGARLAL'],
  guru:['#e6e8ea','#3d447d','#ffffff','CARE','#3f4384'],
  wesleyM:['#e7dbbc','#a24c41','#773b31'],
  anjuman:['#e8d4bf','#467267','#255046','ANJUMAN HIGH SCHOOL'],
  dangoria:['#f0e7d5','#be714d','#7c3749','DANGORIA'],
  praja:['#e4ddce','#5d6a80','#345b69','PRAJA SAI'],
  mahesh:['#efe4ca','#63868e','#1a596f','MAHESH HOSPITAL'],
  avanthi:['#e8c89e','#b94836','#ffffff','AVANTHI DEGREE & PG COLLEGE','#82191b'],
  sunrise:['#faedd2','#f38741','#205a72','SUNRISE'],
  unity:['#e5dcd1','#386576','#195072','UNITY'],
  bhavan:['#ead6ad','#77372f','#ffffff','NEW SCIENCE COLLEGE','#25468a'],
  sweekar:['#f1d4aa','#9e4b2e','#822822','HOTEL SWEEKAR'],
  fms:['#d3d7d8','#795142','#fffaf2','FMS DENTAL','#4f2927'],
  sherton:['#dee5d6','#2b685c','#20544d','SHERTON'],
};
const schoolSites=new Set<Location>(['mary','gita','chin','niraj','girls','anjuman','bhavan','culinary','avanthi']);
const clinicSites=new Set<Location>(['iict','cghs','ngri','saluja','kasturi','vasan','maxi','bhoiguda','sagar','guru','dangoria','praja','mahesh','sunrise','unity','fms']);
const cafes=new Set<Location>(['sky','marjaan','rio','kamat','nanking','sweekar','sherton','heart','paradise']);

// The entrance gap is cut into the perimeter along the path to the
// nearest curb, including diagonal approaches and divided service lanes.
function grounds(art:SiteArt,key:Location,p:Plan,entry:Wall){
  const [tone,trim]=palette[key];
  const residential=key==='ashray'||key==='imperial';
  const garden=residential||schoolSites.has(key)||key==='wesleyM';
  const bikeShop=key==='yamaha'||key==='hero';
  art.grade(p.site,.03,garden?'#95a86c':'#d5c8ae',[p.shell]);
  const [ex,,ez]=entry.point(.5,0);
  art.path([[ex,ez],p.gate],p.width,.048,'#c1ad91');
  for(const [[x,z],[u,v]] of p.walls){
    const length=Math.hypot(u-x,v-z),turn=Math.atan2(z-v,u-x);
    const count=Math.ceil(length/.76),h=garden?.128:.064;
    for(let j=0;j<count;j++){
      const t=(j+.5)/count,px=x+(u-x)*t,pz=z+(v-z)*t;
      const y=art.floor(px,pz);
      art.box(px,pz,length/count,.032,h,y+.009,tone,turn);
      art.box(px,pz,length/count,.041,.016,y+h+.009,trim,turn);
      const a=x+(u-x)*j/count,b=z+(v-z)*j/count;
      art.box(a,b,.046,.05,h+.065,art.floor(a,b)+.01,cream,turn);
    }
    art.box(u,v,.042,.048,h+.046,art.floor(u,v)+.012,tone,turn);
  }
  for(const [i,t] of p.trees.entries()){
    art.cylinder(...t,.069,.056,art.floor(...t),'#987356',8);
    art.tree(...t,(garden?.312:.235)+(i%4)*.056,['#577d43','#7d903d','#476944'][i%3],false,'canopy');
  }
  for(const [i,s] of p.spaces.entries()){
    const small=bikeShop||i%3===1;
    art.box(...s,.238,.42,.012,art.floor(...s)+.036,'#aca99f',p.angle);
    art.parkVehicle(small?'scooter':'car',...s,Math.PI/2-p.angle,small?.187:.376,.058,
      [trim,'#ebdabc','#5a7381','#f0eee3'][i%4]);
  }
}

function shopFront(art:SiteArt,key:Location,f:Wall,y:number,h:number){
  const [,trim,band,sign,ink=cream]=palette[key];
  const bays=Math.max(3,Math.ceil(f.length/.34));
  const residential=key==='ashray'||key==='imperial';
  const hotel=isHotel(key);
  const lintel=y+h*.635;
  for(let j=0;j<bays;j++){
    const a=j/bays,b=(j+1)/bays;
    f.panel(a+.004,b-.004,y+.055,lintel,residential?'#46423c':glass,'glass');
    f.panel(a+.005,b-.005,lintel-.037,lintel,'#a5c8ca','glass',.015);
    f.ledge(a,a+.012/f.length,y+.051,lintel,.033,cream);
    if(key==='amina'){
      // Separate little shutters and shop awnings at Stadium.
      f.ledge(a,b,lintel,lintel+.07,.08,['#963338','#0d5766','#bc8026'][Math.floor(j/2)%3]);
      if(j%3===1)for(let i=0;i<6;i++)f.panel(a+.006,b-.006,y+.066+i*.029,y+.09+i*.029,'#969689','metal',.028);
    }
  }
  const half=Math.min(.19,.204/f.length);
  f.panel(.5-half,.5+half,y+.062,lintel-.015,'#152e39','glass',.041);
  f.panel(.5-.009/f.length,.5+.009/f.length,y+.062,lintel-.022,cream,'metal',.046);
  for(let i=0;i<2;i++)f.ledge(.5-half-.019,.5+half+.019,y+.032+i*.022,y+.054+i*.022,.135-i*.043,'#e1d4bf');
  f.ledge(.5-half-.041,.5+half+.041,lintel-.026,lintel,.116,trim);
  f.panel(.5-half,.5+half,lintel-.041,lintel-.027,'#ffda9e','lamp',.093);
  if(!sign)return;
  const span=key==='ghmc'?.205:Math.min(hotel?.63:.976,1.69/f.length);
  const lo=.5-span/2,hi=.5+span/2;
  f.ledge(lo,hi,lintel,y+h,.064,band);
  const centre=(lintel+y+h)/2;
  if(key==='malabar')namedMark(f,'MALABAR MONOGRAM',sign,.5,centre,f.length*.91,h*.309,.073,ink);
  else if(key==='gita'||key==='bhavan')namedMark(f,key==='gita'?'GITANJALI CREST':'BHAVAN CREST',sign,
    .5,centre,span*f.length*.96,h*.34,.074,ink);
  else if(key==='heart'||key==='paradise'||key==='guru'||key==='fms'){
    // Reserve a deeper mounting panel for round and near-square artwork.
    const half=Math.min(.3,.197/f.length);
    f.ledge(.5-half,.5+half,lintel-.033,y+h+.101,.091,band);
    facadeMark(f,sign,.5,centre+.034,half*f.length*1.86,h*.338+.116,.102,ink);
  }
  else facadeMark(f,sign,.5,centre,span*f.length*.923,h*.304,.074,ink);
  if(key==='rak'){
    f.ledge(.01,.99,y+h-.018,y+h,.084,trim);
    for(const side of [.008,.969])f.ledge(side,side+.022,y+.049,lintel,.078,trim);
  }
  if(clinicSites.has(key)){
    const x=.144,r=.052/f.length,z=y+h*.348;
    f.panel(x-r,x+r,z-.016,z+.016,'#fbf8ef','lamp',.048);
    f.panel(x-r*.31,x+r*.31,z-.052,z+.052,'#fbf8ef','lamp',.049);
  }
  if(cafes.has(key)){
    const n=Math.max(6,Math.ceil(f.length/.116));
    for(let j=0;j<n;j++)f.ledge(j/n,(j+1)/n,lintel-.037,lintel,.119,j%2?band:cream);
    for(const t of [.211,.789]){
      const [x,,z]=f.point(t,y,.057);
      art.cylinder(x,z,.029,.068,lintel-.108,'#ffbf78',8,.031,'lamp');
    }
  }
  if(hotel||key==='malabar'||key==='prashant'||cafes.has(key)){
    const [x,,z]=f.point(.5,y,.09);
    art.glow(x,z,lintel,.69,.92);
  }
}

const isHotel=(key:Location)=>key==='hotel'||key==='tristar'||key==='belson'||key==='square';

// Churches use a recessed central door and a row of tall arched windows.
// Keep the cross inside the front parapet rather than attaching a rooftop tank.
function chapel(art:SiteArt,f:Wall,p:Plan,y:number,trim:string){
  const angle=Math.atan2(f.nx,f.nz),sill=y+.14;
  for(const [i,t] of [.115,.28,.5,.72,.885].entries()){
    const door=i===2;
    const [x,,z]=f.point(t,y,.013);
    const w=f.length*(door?.239:.102);
    art.arch(x,z,door?y+.045:sill,w,p.height*(door?.563:.556),angle,trim);
    const [u,,v]=f.point(t,y,.021);
    art.arch(u,v,door?y+.046:sill+.026,w-.044,p.height*(door?.528:.505),angle,door?'#583827':glass,true,door?'solid':'glass');
    f.ledge(t-.006,t+.006,door?y+.056:sill+.028,sill+p.height*.352,.028,cream);
    if(!door)f.ledge(t-.051,t+.051,sill-.026,sill,.042,cream);
  }
  for(const t of [.025,.197,.356,.644,.803,.975]){
    f.ledge(t-.014,t+.014,y+.035,y+p.height-.04,.036,cream);
    f.ledge(t-.019,t+.019,y+p.height-.087,y+p.height-.052,.047,trim);
  }
  f.ledge(.346,.654,y+p.height*.65,y+p.height+.119,.06,cream);
  f.ledge(.346,.654,y+p.height+.089,y+p.height+.119,.076,trim);
  const m=y+p.height*.872;
  f.panel(.491,.509,m-.15,m+.115,trim,'floodlit',.074);
  f.panel(.449,.551,m+.014,m+.045,trim,'floodlit',.075);
  for(let i=0;i<3;i++)f.ledge(.36,.64,y+.017+i*.017,y+.034+i*.017,.14-i*.029,cream);
}

function upperFront(f:Wall,key:Location,y:number,top:number,rise:number,trim:string){
  if(key==='prashant'){
    // The old single-screen auditorium has no upper shop windows.
    f.ledge(.022,.978,y,top,.037,'#42283c');
    for(const a of [.045,.08,.115,.87,.905,.94])f.ledge(a,a+.015,y,top,.063,trim);
    facadeMark(f,'NOW SHOWING',.5,y+rise*.52,f.length*.68,rise*.65,.044,cream,true,'TIVOLI PLAYBILLS');
    f.ledge(.015,.985,y,y+.042,.125,trim);
    for(let i=0;i<20;i++)f.panel(.037+i*.048,.047+i*.048,y+.012,y+.033,'#ffe0a6','lamp',.129);
    return true;
  }
  if(key==='heart'||key==='paradise'){
    const n=Math.max(3,Math.ceil(f.length/.25));
    f.panel(.01,.99,y+.116,top-.046,'#463a38','glass');
    for(let j=0;j<n;j++){
      const t=(j+.5)/n;
      f.ledge(t-.012,t+.012,y+.103,top-.018,.042,trim);
      if(j%2===1)f.panel(t-.02,t+.02,top-.154,top-.093,'#ffcf8e','lamp',.052);
    }
    f.ledge(.009,.991,top-.045,top,.096,trim);
    return true;
  }
  if(key==='maxi'||key==='unity'||key==='mahesh'||key==='sagar'||key==='sunrise'){
    const bays=Math.max(2,Math.round(f.length/.47));
    for(let i=0;i<bays;i++){
      const a=(i+.048)/bays,b=(i+.952)/bays;
      f.panel(a,b,y+.078,top-.046,i%2?'#456778':'#305669','glass');
      f.ledge(a,b,y+.068,y+.092,.036,cream);
      f.panel(a,b,top-.089,top-.046,'#82aab7','glass',.021);
    }
    f.ledge(.009,.991,top-.039,top,.061,trim);
    return true;
  }
  if(schoolSites.has(key)||key==='courts'||key==='kapu'){
    const n=Math.max(3,Math.round(f.length/.503));
    for(let k=0;k<n;k++){
      f.panel((k+.081)/n,(k+.919)/n,y+.059,top-.065,glass,'glass');
      f.ledge((k+.025)/n,(k+.081)/n,y,top,.055,cream);
      f.panel((k+.449)/n,(k+.478)/n,y+.059,top-.065,cream,'metal',.017);
    }
    f.ledge(0,1,y+.052,y+.104,.079,trim);
    return true;
  }
  return false;
}

function* build(art:SiteArt,key:Location){
  const p=layout[key] as unknown as Plan;
  const [tone,trim]=palette[key];
  const faces=walls(art,p.shell),front=faces[p.front];
  const [x,,z]=front.point(.5,0),y=art.floor(x,z);
  const bottom=Math.min(y,...p.shell.map(a=>art.floor(...a)))-.066;
  const top=y+p.height;
  const groundHeight=p.levels===1?p.height:Math.min(.536,p.height/p.levels*1.31);
  grounds(art,key,p,front);
  yield;
  const bikes=key==='yamaha'||key==='hero';
  if(bikes)galleryShell(art,p.shell,p.front,bottom,y+.051,y+groundHeight,top,tone,'#d9cbb4');
  else art.prism(p.shell,bottom,top-bottom,tone,'#d9cbb4');
  roofEdge(art,p.shell,top+.019,cream,.043);
  const sanctuary=key==='church'||key==='baptist'||key==='wesleyM';
  for(const [i,f] of faces.entries()){
    if(f.length<.204)continue;
    const isFront=i===p.front;
    if(isFront&&sanctuary){
      chapel(art,f,p,y,trim);
      continue;
    }
    if(isFront&&bikes)bikeGallery(f,y+.051,y+groundHeight,key==='hero'?'HERO MOTOCORP':'YAMAHA');
    else if(isFront)shopFront(art,key,f,y,groundHeight);
    const bays=Math.max(1,Math.round(f.length/.437));
    for(let j=isFront?1:0;j<p.levels;j++){
      const rise=j===0?groundHeight:(p.height-groundHeight)/(p.levels-1);
      const base=j===0?y:y+groundHeight+(j-1)*rise;
      if(isFront&&upperFront(f,key,base,base+rise,rise,trim))continue;
      if(!isFront&&key==='prashant'&&j>0){
        f.ledge(0,1,top-.078,top-.044,.037,trim);
        continue;
      }
      const gallery=(key==='ashray'||key==='imperial')&&j>0&&f.length>1.1;
      const screen=key==='malabar'&&j>0&&(isFront||f.nx>.55);
      if(screen){
        f.panel(0,1,base,base+rise,'#432435');
        const n=Math.ceil(f.length/.078);
        for(let k=0;k<n;k++)f.ledge(k/n,(k+.42)/n,base,base+rise,.049,trim);
      }else for(let k=0;k<bays;k++){
        const edge=(gallery?.084:isHotel(key)?.221:.142)/bays;
        const a=k/bays+edge,b=(k+1)/bays-edge;
        const sill=base+rise*(gallery?.081:.238);
        f.panel(a,b,sill,base+rise*.8,glass,'glass');
        if((j*3+k+i)%6===2)f.panel(a,b,sill,base+rise*.8,'#ffd48d','window-light',.015);
        // Keep muntins the same physical width on a short return and on a
        // long elevation. Flat metal strips avoid four extra faces per pane.
        const mid=(a+b)/2,r=.006/f.length;
        f.panel(mid-r,mid+r,sill,base+rise*.8,cream,'metal',.017);
        if(isHotel(key))f.panel(a,b,base+rise*.08,base+rise*.17,trim,'solid',.013);
      }
      if(gallery){
        f.ledge(.013,.987,base,base+.018,.083,cream);
        f.panel(.013,.987,base+.017,base+.089,trim,'solid',.081);
        f.ledge(.013,.987,base+.089,base+.102,.084,cream);
      }
      f.ledge(0,1,base+rise-.026,base+rise,.038,isFront?trim:cream);
    }
  }
  if(sanctuary||key==='prashant')return;
  // The service core fits even the narrowest non-rectangular roof.
  art.box(...p.core,.253,.215,.142,top,tone,p.angle);
  art.box(...p.core,.284,.251,.025,top+.142,cream,p.angle);
  art.cylinder(...p.core,.078,.116,top+.167,'#496068',10);
}

export const blueMetroBuilders=Object.fromEntries((Object.keys(layout) as Location[]).map(key=>
  ['blue-metro:'+key,(art:SiteArt)=>build(art,key)])) as Record<BlueMetroKey,(art:SiteArt)=>Generator>;
