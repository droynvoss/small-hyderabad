import {facadeMark,namedMark,roofEdge,walls,type Wall} from './hitec-facade';
import {southIndiaStore} from './south-india-front';
import type {MapPoint} from './transit-data';
import type {Ring,SiteArt} from './site-model-kit';
import type {WestMetroKey} from './west-metro-places';
import plans from './west-metro-plans.json';

type Plan={
  site:Ring;shell:Ring;core:MapPoint;gate:number;front:number;approach:MapPoint;trees:Ring;
  entryWidth?:number;height:number;style:string;mark:string;tone:string;trim:string;ink:string;
};

// The two rings have separate edge indices. Their outlines were fitted to
// adjacent buildings and buffered carriageways, including service lanes.
function forecourt(art:SiteArt,p:Plan){
  const {site,gate,approach,trees,shell}=p;
  const a=site[gate],b=site[(gate+1)%site.length];
  const entry:MapPoint=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const commercial=['shop','retail','pair','motor','cafe','post','silk','arcade','service','stack','showrooms','cinema','strip','books','food','studio','jewel'].includes(p.style);
  const w=Math.hypot(a[0]-b[0],a[1]-b[1]);
  const wide=p.style==='service';
  const gap=Math.min(w*.86,p.entryWidth??Infinity,p.style==='showrooms'?w*.86:wide?2.7:commercial?1.77:.646);
  art.grade(site,.031,wide?'#b2b2a8':'#e0cdb0',[shell]);
  art.path([entry,approach],gap,.039,wide?'#a5a69c':'#d8be99');
  for(const [i,u] of site.entries()){
    const v=site[(i+1)%site.length],dx=v[0]-u[0],dz=v[1]-u[1];
    const length=Math.hypot(dx,dz),angle=Math.atan2(-dz,dx);
    const curb=i===gate&&commercial;
    const edge=(t:number):MapPoint=>[u[0]+dx*t,u[1]+dz*t];
    function enclose(start:number,end:number){
      const count=Math.ceil((end-start)*length/.81);
      for(let k=0;k<count;k++){
        const s=start+(end-start)*k/count,t=s+(end-start)/count/2;
        const pos=edge(t),base=art.floor(...pos),width=length*(end-start)/count;
        art.box(...pos,width,.037,curb?.058:.119,base,p.trim,angle);
        if(curb)continue;
        art.box(...pos,width,.04,.018,base+.119,'#566463',angle);
        const post=edge(s);
        art.box(...post,.052,.052,.161,art.floor(...post),p.tone,angle);
      }
    }
    if(i!==gate){enclose(0,1);continue;}
    for(const side of [-1,1]){
      const t=.5+side*gap/(2*w);
      if(side<0)enclose(0,t);else enclose(t,1);
      const pos=edge(t),y=art.floor(...pos);
      art.box(...pos,.059,.058,.164,y,'#616456',angle);
      art.box(...pos,.06,.06,.024,y+.164,'#ffcf80',angle,'lamp');
    }
  }
  for(const [j,q] of trees.entries()){
    art.cylinder(...q,.084,.078,art.floor(...q),'#947964',8);
    art.tree(...q,.39+.11*(j%3),['#60803c','#437652','#789340'][j%3],false,'canopy');
  }
}

function windows(f:Wall,y:number,h:number,style:string,trim:string,seed:number){
  const ribbon=style==='clinic'||style==='retail';
  const n=Math.max(1,Math.round(f.length/(ribbon?.45:.36)));
  for(let j=0;j<n;j++){
    const lo=(j+(ribbon?.045:.15))/n,hi=(j+(ribbon?.955:.85))/n;
    const lit=(j+seed*3)%8===0;
    f.panel(lo,hi,y+h*.21,y+h*.82,lit?'#ffcb85':ribbon?'#255571':'#404f55',lit?'window-light':'glass');
    if(f.length>.28)f.panel((j+.48)/n,(j+.52)/n,y+h*.21,y+h*.82,trim,'solid',.017);
    if(style==='hotel'||style==='college')f.ledge(lo,hi,y+h*.8,y+h*.865,.058,trim);
  }
  f.ledge(0,1,y+h*.915,y+h,.033,trim);
}

function board(f:Wall,t:number,y:number,w:number,h:number,brand:string,back:string,ink:string){
  f.ledge(t-w/2,t+w/2,y-h/2,y+h/2,.064,back);
  facadeMark(f,brand,t,y,f.length*w*.928,h*.86,.077,ink);
}

function frontage(f:Wall,p:Plan,y:number,top:number){
  const {style,trim,mark,ink}=p;
  if(style==='strip'||style==='food'){
    const food=style==='food';
    const brands=food?['BURGER KING','KARACHI EMBLEM','AHARAM']:['HOT CHIPS',mark,'ESSKAY MEDICALS'];
    for(let j=0;j<3;j++){
      const t=(j+.5)/3;
      const bg=(food?['#fff6d8','#43263a','#60371e']:['#ab4031',ink,'#206655'])[j];
      for(let k=0;k<5;k++){
        const a=j/3+k/15;
        f.panel(a+.003,a+.064,y+.05,y+.371,k===2?'#112837':'#345565','glass');
      }
      f.ledge(t-.158,t+.158,y+.366,y+.409,.15,bg);
      f.panel(t-.122,t+.122,y+.348,y+.366,'#ffdeaa','lamp',.074);
      const h=food?.288:.189;
      if(food&&j===1){
        f.ledge(t-.162,t+.162,y+.41,y+.41+h,.064,bg);
        namedMark(f,'KARACHI EMBLEM','KARACHI BAKERY',t,y+.41+h/2,f.length*.301,h*.72,.077,'#f6dec0',1.5);
      }else board(f,t,y+.41+h/2,.324,h,brands[j],bg,'#fff4dc');
      f.ledge(t-.119,t+.119,y+.035,y+.064,.144,'#cebfa8');
    }
    const base=y+(food?.699:.6),levels=food?1:2;
    for(let i=0;i<levels;i++)windows(f,base+(top-base)*i/levels,(top-base)/levels,'hotel',trim,i);
    return;
  }
  if(style==='jewel'||style==='studio'){
    const jewel=style==='jewel';
    f.panel(.01,.99,y+.035,top-.076,jewel?'#523b2b':'#1a465e','glass');
    for(let j=0;j<6;j++){
      const t=j*.191+.016;
      f.ledge(t,t+.015,y+.035,top-.075,.045,jewel?'#dbb978':trim);
    }
    if(jewel){
      // Amber-lit display plinths on either side of the recessed door.
      for(const t of [.135,.294,.706,.865]){
        f.ledge(t-.057,t+.057,y+.05,y+.128,.062,'#8f5b38');
        f.panel(t-.04,t+.04,y+.128,y+.191,'#f8cc7b','lamp',.069);
      }
    }else for(let y0=y+.38;y0<top-.07;y0+=.32)f.ledge(.015,.985,y0,y0+.017,.047,trim);
    f.panel(.378,.622,y+.057,y+.384,'#162736','glass',.069);
    f.ledge(.25,.75,y+.371,y+.405,.139,ink);
    f.ledge(.265,.735,y+.037,y+.067,.142,trim);
    f.ledge(0,1,top-.075,top+.019,.075,ink);
    board(f,jewel?.5:.715,top-.374,jewel?.789:.331,.506,mark,jewel?'#fff5e4':ink,'#fff4d7');
    return;
  }
  if(style==='cinema'||style==='hall'){
    const wedding=style==='hall';
    f.panel(.02,.98,y+.044,y+.43,'#212731','glass');
    for(let j=0;j<=6;j++){
      const x=.04+.92*j/6;
      f.ledge(x-.009,x+.009,y+.043,y+.43,.067,trim);
    }
    for(let j=0;j<3;j++)f.ledge(.076,.924,y+.026+j*.017,y+.043+j*.017,.172-j*.04,trim);
    f.ledge(.014,.986,y+.396,y+.466,.189,ink);
    for(let j=0;j<12;j++)f.panel(.029+j*.08,.049+j*.08,y+.41,y+.432,'#ffce71','lamp',.193);
    const asian=mark==='ASIAN CINEMAS';
    board(f,.5,y+.616,.89,.275,mark,ink,'#fff3d2');
    if(asian)board(f,.5,y+.841,.81,.136,'LAKSHMIKALA',ink,'#ffde98');
    if(wedding)windows(f,y+.788,top-y-.78,'hotel',trim,0);
    else for(let i=0;i<17;i++){
      const t=(i+.5)/17;
      f.ledge(t-.009,t+.009,y+(asian?.92:.789),top,.067,trim);
    }
    f.ledge(.004,.996,top-.058,top+.018,.083,ink);
    return;
  }
  if(style==='showrooms'){
    // Across the long west elevation from the south end of Bhanu Enclave.
    for(const [j,brand] of [mark,'BAJAJ','HERO MOTOCORP'].entries()){
      const a=j/3;
      for(let k=0;k<8;k++){
        const start=a+k/24;
        f.panel(start,start+.041,y+.036,y+.468,k===4?'#15314a':'#296380','glass');
        f.ledge(start,start+.002,y+.036,y+.468,.067,trim);
      }
      f.ledge(a+.134,a+.241,y+.036,y+.061,.126,'#c4bfaf');
      board(f,a+1/6,y+.579,.327,.222,brand,j===1?'#154899':'#f5f3eb',ink);
      f.ledge(a+.003,a+.33,y+.696,y+.744,.088,['#26476e','#14539d','#bd312d'][j]);
    }
    for(let j=0;j<4;j++)windows(f,y+.744+j*(top-y-.744)/4,(top-y-.744)/4,'clinic',trim,j);
    return;
  }
  if(style==='stack'){
    for(let j=0;j<3;j++){
      const base=y+j*(top-y)/3;
      const h=(top-y)/3;
      for(let k=0;k<8;k++){
        f.panel(k/8+.005,(k+1)/8-.005,base+.028,base+h-.247,k===3||k===4?'#142539':'#245370','glass');
      }
      board(f,.5,base+h-.118,.989,.227,['CROMA',mark,'MAX'][j],['#183233',ink,'#fff9e5'][j],'#ffffff');
    }
    f.ledge(.313,.687,y+.026,y+.062,.153,'#c8b69c');
    f.ledge(.291,.709,y+.32,y+.353,.178,'#77756e');
    return;
  }
  if(style==='silk'){southIndiaStore(f,y,top);return;}
  if(style==='service'){
    f.ledge(0,1,y+.04,top,.032,'#c9d1d6');
    for(let j=0;j<5;j++){
      const t=(j+.5)/5;
      f.panel(t-.087,t+.087,y+.038,y+.45,j===2?'#24323b':'#657683','metal',.041);
      if(j!==2)for(let row=1;row<=7;row++)f.panel(t-.087,t+.087,y+.04+row*.05,y+.05+row*.05,'#acb9c0','solid',.049);
      f.ledge(t-.089,t+.089,y+.454,y+.49,.132,'#41535a');
    }
    board(f,.28,y+.632,.47,.23,mark,'#fff9ef','#b42327');
    board(f,.73,y+.632,.423,.23,'EXPRESS SERVICE','#be3236','#fffaf3');
    f.ledge(.03,.97,top-.066,top,.058,ink);
    return;
  }
  const clinic=style==='clinic',arcade=style==='arcade',pair=style==='pair';
  const ground=clinic?.42:style==='post'?.367:.398;
  const sign=['CYGNUS','RAVI HOSPITAL','OMNI HOSPITALS','DR AGARWALS','FEHMI CARE','PIZZA HUT','CULT FIT'].includes(mark)?.339:.202;
  const end=y+ground+sign;
  const bays=Math.max(3,Math.round(f.length/(arcade?.62:.32)));
  for(let j=0;j<bays;j++){
    const a=j/bays,b=(j+1)/bays;
    f.panel(a,b,y+.04,y+ground,arcade&&j%3===0?'#7c776d':'#244051','glass');
    f.ledge(a,a+.019/f.length,y+.039,y+ground,.042,trim);
    if(arcade){
      f.ledge(a+.003,b-.003,y+ground-.087,y+ground,.055,['#18728a','#93482a','#a77b43','#4b6283'][j%4]);
      f.panel(a+.004,b-.004,y+ground-.115,y+ground-.088,'#ffd99d','lamp',.047);
    }
  }
  const half=Math.min(.22,.202/f.length);
  for(const direction of (pair?[-1,1]:[0])){
    const t=.5+direction*.241;
    f.panel(t-half,t+half,y+.061,y+ground-.053,'#112939','glass',.047);
    f.ledge(t-.008,t+.008,y+.057,y+ground-.05,.055,trim);
    for(let j=0;j<2;j++)f.ledge(t-half-.024,t+half+.024,y+.036+j*.019,y+.055+j*.019,.142-j*.04,'#d5c6b1');
  }
  f.ledge(0,1,y+ground-.031,y+ground,.158,ink);
  f.panel(.35,.65,y+ground-.049,y+ground-.03,'#ffdfae','lamp',.079);
  const mid=y+ground+sign*.5;
  if(pair){
    board(f,.248,mid,.482,sign,'APOLLO PHARMACY','#fcf8eb',ink);
    board(f,.752,mid,.482,sign,'BATA','#fff6ec','#b61627');
  }else if(mark==='KARACHI EMBLEM'){
    f.ledge(.006,.994,mid-sign/2,mid+sign/2,.064,ink);
    namedMark(f,mark,'KARACHI BAKERY',.5,mid,.951*f.length,sign*.86,.077,'#f9daac',1.54);
  }else if(arcade){
    board(f,.5,mid,.296,sign,mark,ink,'#fff4c3');
  }else if(style==='books'){
    for(const a of [.04,.67]){
      for(let row=0;row<3;row++){
        const at=y+.083+row*.076;
        for(let col=0;col<12;col++){
          const t=a+col*.024;
          f.panel(t,t+.019,at,at+.041+(row+col)%3*.009,['#b05d36','#e6bb63','#73938a','#9d4640'][(row+col)%4],'solid',.049);
        }
        f.ledge(a,a+.289,at-.012,at,.06,'#8b6b4f');
      }
    }
    board(f,.5,mid,.969,sign,mark,ink,'#fff7db');
  }else if(clinic){
    const navy=mark==='FEHMI CARE';
    board(f,.5,mid,Math.min(.98,1.65/f.length),sign,mark,navy?ink:'#fffaf2',navy?'#fffaf2':ink);
    if(f.length>1.86){
      f.panel(.059,.114,y+.154,y+.188,'#f6faec','lamp',.054);
      f.panel(.086-.015/f.length,.086+.015/f.length,y+.115,y+.229,'#f6faec','lamp',.057);
    }
  }else{
    const dark=['CULT FIT','CROMA','PARADISE','MERIDIAN','LUCKY','ICICI BANK','AXIS BANK','KOTAK','HDFC BANK','CENTRO','ROYAL ENFIELD','METRO PARADISE','ONE PLACE','POST EMBLEM'].includes(mark);
    board(f,.5,mid,Math.min(.97,2.26/f.length),sign,mark,dark?ink:'#f8f3e8',dark?'#fff4d7':ink);
  }
  const n=Math.max(0,Math.round((top-end)/.334));
  for(let j=0;j<n;j++)windows(f,end+j*(top-end)/n,(top-end)/n,style,trim,j);
  if(mark==='MAXIVISION'){
    f.ledge(.079,.921,y+1.303,y+1.565,.072,ink);
    namedMark(f,'APOLLO DENTAL','APOLLO DENTAL',.5,y+1.434,f.length*.8,.219,.085,'#fffaf0',1.4);
  }
  if(clinic||style==='hotel'||style==='college'){
    for(const t of [.015,.943])f.ledge(t,t+.042,end,top,.065,ink);
    f.ledge(.012,.988,top-.047,top+.021,.087,ink);
  }
  if(style==='cafe'||style==='motor'||style==='retail'){
    for(let j=0;j<Math.floor(f.length/.077);j++){
      const s=.077/f.length;
      f.ledge(j*s,(j+.19)*s,end+.017,top-.044,.048,style==='motor'?'#443730':'#967353');
    }
  }
}

function* block(art:SiteArt,p:Plan){
  forecourt(art,p);
  yield;
  const {shell,core,front,height,style,tone,trim}=p;
  const faces=walls(art,shell),street=faces[front];
  const [x,,z]=street.point(.5,0);
  const y=art.floor(x,z),top=y+height;
  const base=Math.min(...shell.map(([u,v])=>art.floor(u,v)),y)-.06;
  art.prism(shell,base,top-base,tone,'#c9c1ae');
  const n=Math.max(2,Math.round(height/.347));
  for(const [i,f] of faces.entries()){
    if(i===front)frontage(f,p,y,top);
    else if(f.length>.29&&!['service','cinema'].includes(style)){
      for(let j=0;j<n;j++)windows(f,y+j*height/n,height/n,style,trim,i+j);
    }
  }
  roofEdge(art,shell,top+.018,trim,.051);
  const [cx,cz]=core;
  if(style==='clinic'||style==='arcade'||style==='retail'){
    for(const dx of [-.094,.094]){
      art.box(cx+dx,cz,.172,.269,.083,top,'#858886');
      for(const dz of [-.061,.061])art.cylinder(cx+dx,cz+dz,.056,.014,top+.083,'#424f52',10);
    }
  }else{
    art.box(cx,cz,.296,.258,.149,top,tone);
    art.box(cx,cz,.331,.278,.021,top+.149,trim);
    if(style!=='service')art.cylinder(cx,cz,.089,.105,top+.17,'#4d5b62',10);
  }
}

export const westMetroBuilders=Object.fromEntries(Object.entries(plans).map(([id,p])=>
  ['west-metro:'+id,(art:SiteArt)=>block(art,p as Plan)])) as Record<WestMetroKey,(art:SiteArt)=>Generator>;
