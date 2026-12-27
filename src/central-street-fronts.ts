import { facadeMark, type Wall } from './hitec-facade';

const stone='#b6ac94',cream='#fff5de',iron='#33474b',blue='#234576',glass='#274c60',brass='#c3974f';
export const streetFinishes={
  rajdoot:['#dadbd6','#68809c',.46],pakwaan:['#eee8df','#956044',.47],
  mogul:['#d4d0c2','#86847d',.33],era:['#f6e3cd','#c07556',.39],
  modern:['#ece1c9','#ac5239',.63],meena:['#f4ebd4','#82785e',.69],
  pyaru:['#fff6eb','#186148',.43],nizam:['#ffe9da','#398271',.39],
  indiana:['#e3e3dc','#a02e29',.42],mahal:['#d9d4bb','#8b4941',.44],
  suraj:['#ebe6cc','#cc865e',.38],bank:['#f5dcaa','#db8e28',.38],
  tappa:['#ede8dc','#a04d36',.33],saif:['#edeadf',blue,.41],kanchan:['#f2e8d1',blue,.45],
  habeeb:['#fae9df','#be5770',.78],newpalace:['#e3d1ac','#996a38',.62],
} as const;
type Key=keyof typeof streetFinishes;
export function isStreet(key:string):key is Key{return Object.hasOwn(streetFinishes,key)}
export function isHall(key:string){return key==='modern'||key==='meena'||key==='habeeb'||key==='newpalace'}

// Short signs only at observed positions. Keep their width proportional to the
// character count, including when the host wall is unusually wide.
export function streetFront(f:Wall,k:Key,y:number,top:number,t:number,step:number,depth:number){
  const art=f.art,L=f.length,angle=Math.atan2(f.nx,f.nz),h=top-y;
  const [paint,trim]=streetFinishes[k];
  const panel=(a:number,b:number,lo:number,hi:number,c:string,d=.022)=>
    f.panel(a,b,y+lo,y+hi,c,'solid',d);
  const strip=(a:number,b:number,lo:number,hi:number,c:string,d=.042)=>
    f.ledge(a,b,y+lo,y+hi,d,c);
  const label=(caption:string,cx:number,cy:number,w:number,rise:number,color:string,d=.054)=>{
    const width=Math.min(w*L,rise*caption.length*.73);
    facadeMark(f,caption,cx,y+cy,width,Math.min(rise,width/(caption.length*.62)),d,color,false,null);
  };
  const opening=(a:number,b:number,lo:number,hi:number,n:number,c=glass)=>{
    f.panel(a,b,y+lo,y+hi,c,'glass',.013);
    for(let j=1;j<n;j++){
      const u=a+(b-a)*j/n;
      panel(u-.008/L,u+.008/L,lo,hi,cream,.018);
    }
  };
  const windowRows=(count:number,perFloor:number,c=glass)=>{
    for(let row=1;row<count;row++)for(let j=0;j<perFloor;j++){
      const a=(j+.14)/perFloor,b=(j+.86)/perFloor,z=row*step;
      opening(a,b,z+.085,z+step-.065,2,c);
      strip(a-.037/perFloor,b+.037/perFloor,z+step-.061,z+step-.035,cream,.046);
    }
  };
  const column=(u:number,lo:number,rise:number,r=.029,d=.035)=>{
    const [x,,z]=f.point(u,0,d);
    art.cylinder(x,z,r,rise,y+lo,cream,8);
    for(const base of [lo,lo+rise-.04])art.cylinder(x,z,r*1.38,.04,y+base,paint,8);
  };
  const gate=Math.min(.41/L,t*.88,(1-t)*.88);
  const eave=Math.min(depth*.58,.28);
  const cover=(a:number,b:number,above:number,finish:string)=>{
    if(eave<=.05)return;
    strip(a,b,above,above+.029,finish,eave);
    panel(a,b,above-.008,above+.008,cream,eave+.003);
  };
  if(isHall(k)){
    const count=Math.ceil(L/.52);
    for(let i=0;i<count;i++){
      const a=i/count,b=(i+1)/count;
      opening(a+.009,b-.009,h-.26,h-.133,3,'#424d4e');
      strip(a,a+.031/L,.01,h-.045,cream);
    }
    if(k==='modern'){
      opening(.034,.966,.014,.54,5,'#443b37');
      for(const u of [.05,.34,.66,.95])column(u,0,.54,.037);
      for(let j=0;j<8;j++)strip(0,1,.54+j*.036,.576+j*.036,j%2?'#aa492e':'#c46043',.071);
      strip(.373,.627,.616,.767,'#372e26',.081);
      label('MODERN',.5,.693,.233,.105,cream,.087);
    }else if(k==='newpalace'){
      opening(.06,.94,.014,.54,6,'#463e36');
      for(const u of [.05,.28,.51,.93])column(u,.008,.584,.044);
      strip(.01,.99,.562,.781,'#efe4cb',.072);
      label('NEW PALACE FUNCTION HALL',.5,.674,.72,.088,'#8a5427',.082);
      cover(.536,.936,.477,trim);
    }else{
      for(let j=0;j<Math.floor(L/.09);j++)panel(j*.09/L,(j*.09+.012)/L,h-.11,h-.024,stone);
      if(k==='habeeb'){
        for(let i=0;i<count;i++){
          if(Math.abs((i+.5)/count-t)*L<.62)continue;
          const [x,,z]=f.point((i+.5)/count,0,.021);
          art.arch(x,z,y+.048,L/count*.82,.334,angle,trim,true);
        }
      }
      opening(t-gate,t+gate,.009,.367,3);
      cover(t-gate,t+gate,.37,trim);
    }
    return;
  }
  if(k==='pyaru'||k==='nizam'){
    const gateway=k==='pyaru';
    const arches=gateway?1:3;
    const bottom=gateway?0:step;
    const high=gateway?.74:h-step-.015;
    for(let j=0;j<arches;j++){
      const u=gateway?t:(j+.5)/arches;
      const [x,,z]=f.point(u,0,.021);
      const w=gateway?L*.699:L/arches*.88;
      art.arch(x,z,y+bottom,w,high,angle,trim,true);
      art.arch(x+f.nx*.009,z+f.nz*.009,y+bottom,w-.054,high-.041,angle,gateway?'#393b38':'#438d79',true);
      if(!gateway)for(const s of [-1,1])column(u+s*.132,bottom,high*.72,.022);
    }
    if(gateway){
      for(const u of [t-.313,t+.313]){
        const [x,,z]=f.point(u,0,-.123);
        art.cylinder(x,z,.09,.271,top,cream,10);
        art.cylinder(x,z,.118,.036,top+.27,trim,12);
        for(let j=0;j<6;j++){
          const a=j*Math.PI/3;
          art.cylinder(x+.076*Math.cos(a),z+.076*Math.sin(a),.014,.127,top+.306,cream,6);
        }
        art.dome(x,z,.091,.146,top+.433,trim);
        art.cylinder(x,z,.009,.097,top+.564,brass,6);
      }
      for(let j=-9;j<=9;j++)column(t+j*.031,h,.13,.013,0);
      strip(t-.315,t+.315,h+.114,h+.137,trim);
      for(const side of [-1,1])column(t+side*.361,.008,h+.032,.039,.024);
      strip(t-.364,t+.364,.804,.859,cream,.046);
      strip(t-.364,t+.364,.859,.892,trim,.052);
      strip(.012,.238,.253,.437,trim,.031);
      label('JAMA MASJID',.125,.322,.211,.042,cream,.039);
      for(let i=0;i<5;i++){
        const u=.046+.04*i;
        panel(u-.009,u+.009,.374,.404,cream,.036);
      }
    }else{
      for(let i=0;i<=3;i++){
        const u=.023+i*.318;
        strip(u-.013,u+.013,step-.033,h+.032,cream,.037);
        strip(u-.018,u+.018,h-.092,h+.03,trim,.052);
      }
      strip(.01,.99,step-.046,step+.027,cream);
      for(const u of [.17,.83]){
        opening(u-.116,u+.116,.054,.316,2);
        for(let j=0;j<6;j++)panel(u-.12,u+.12,.078+.04*j,.087+.04*j,cream,.026);
      }
      ['MASJID','NIZAM-E-','MOHAMMEDI','1999'].forEach((s,i)=>label(s,.5,.367-i*.076,.359,.064,'#89512a'));
    }
    return;
  }
  if(k==='bank'){
    opening(.204,.796,0,.348,2,'#583b2d');
    for(const u of [.159,.841])column(u,0,.403,.047);
    strip(.118,.882,.37,.449,trim);
    const [x,,z]=f.point(.5,0,-.19);
    for(let j=0;j<4;j++){
      const r=.526-j*.087;
      art.box(x,z,r,r*.61,.069,top+j*.082,j%2?'#cd5441':trim,angle);
      art.box(x,z,r+.037,r*.61+.043,.023,top+j*.082+.065,cream,angle);
    }
    art.dome(x,z,.103,.108,top+.328,brass);
    art.cylinder(x,z,.017,.094,top+.433,brass,7,.005);
    return;
  }
  opening(.027,.973,.009,.314,Math.ceil(L/.36));
  if(k==='rajdoot'){
    for(let j=1;j<5;j++){
      const low=step*j;
      opening(.024,.288,low+.098,low+.277,4);
      opening(.346,.581,low+.098,low+.277,3);
      opening(.625,.985,low,low+step-.006,4,'#285477');
      strip(.728,.963,low+.177,low+.202,cream);
      for(let i=0;i<10;i++)panel(.299,.336,low+.04*i,low+.04*i+.022,iron);
    }
    strip(.012,.599,.305,.475,'#fefefe',.049);
    facadeMark(f,'BAJAJ ELECTRONICS',.308,y+.39,1.768,.151,.059,'#a32822',false);
    strip(.61,.989,.319,.458,'#e6c37e');
    label('INDIAN INSTITUTE OF MANAGEMENT',.794,.414,.326,.051,'#664a21');
    label('AND COMMERCE',.794,.357,.238,.041,'#664a21');
  }else if(k==='pakwaan'){
    for(let i=1;i<=3;i++){
      const low=step*i;
      panel(.25,.766,low,low+step,trim);
      for(const a of [.034,.312,.556,.805])opening(a,a+.162,low+.045,low+.224,2);
    }
    label('RAZZAK ESTATE',.5,step*2+.315,.44,.095,cream);
    strip(.004,.996,.292,.464,'#4a4843');
    label('GOLDEN PARK INN',.5,.371,.332,.077,cream);
    label('GOLDEN TRAVELS',.156,.372,.255,.06,'#f6d395');
  }else if(k==='mogul'){
    for(let j=1;j<6;j++){
      const low=step*j;
      opening(.018,.982,low+.094,low+step-.047,11,'#435057');
      strip(.007,.993,low,low+.111,paint,.079);
    }
    for(let j=0;j<=6;j++)strip(j*.155+.012,j*.155+.036,.455,h,cream,.092);
    strip(.469,.986,.278,.452,'#302d29');
    label('21st CENTURY',.726,.389,.416,.091,cream);
    label('furniture',.726,.312,.26,.049,cream);
  }else if(k==='era'){
    for(let j=1;j<5;j++){
      const low=step*j;
      opening(.043,.199,low,low+step-.006,1);
      opening(.357,.896,low+.098,low+.302,2);
    }
    for(const a of [.208,.901])strip(a,a+.065,.464,h,trim);
    strip(.01,.99,.32,.475,'#125769');
    label('JAHNAVI',.5,.411,.78,.083,cream);
    cover(.008,.456,.51,iron);
  }else if(k==='indiana'||k==='mahal'){
    if(k==='indiana'){
      windowRows(3,3,'#604942');
      strip(.023,.977,.3,.433,'#9d2523');
      label('INDIANA BAKERY',.5,.368,.766,.086,cream);
      for(let j=0;j<22;j++)panel(j/22,(j+.5)/22,h-.132,h,'#759279');
      strip(.003,.997,h,h+.035,iron,.103);
    }else{
      for(let i=0;i<10;i++){
        const a=.014+.097*i;
        strip(a,a+.097,.38,.431,i%2?'#96453f':'#595953',.07);
      }
      for(let j=0;j<5;j++)panel(.013,.986,.461+j*.029,.476+j*.029,iron);
    }
    for(const a of [.02,.477,.963])strip(a,a+.019,0,.37,stone);
    strip(.035,.43,.079,.121,cream);
  }else if(k==='suraj'){
    windowRows(3,3);
    for(const u of [.024,.723])strip(u,u+.067,0,h,trim);
    for(let i=0;i<7;i++)strip(.113+i*.078,.131+i*.078,.34,.397,trim,.175);
  }else{
    const brick=k==='tappa';
    windowRows(brick?4:k==='saif'?3:2,3);
    if(brick){
      opening(.047,.953,.418,.881,6);
      for(let j=0;j<5;j++){
        const a=.01+j*.232;
        strip(a,a+.044,.392,.936,'#a45039',.053);
        for(let r=0;r<12;r++)panel(a,a+.044,.407+r*.043,.412+r*.043,'#d59c81',.057);
      }
    }
    if(k!=='saif'){
      const a=brick?.031:.149,b=brick?.782:.85;
      strip(a,b,.303,.444,blue);
      strip(a,b,.297,.314,'#a12f32');
      label(brick?'TAPPACHABUTRA POLICE STATION':'KANCHANBAGH POLICE STATION',(a+b)*.5,.367,b-a-.04,.065,cream);
    }
    cover(t-gate,t+gate,.46,cream);
  }
}
