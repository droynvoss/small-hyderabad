import { walls, facadeMark, roofEdge, type Wall } from './hitec-facade';
import { type SiteArt, type Ring } from './site-model-kit';
import { motorbike } from './heritage-district-kit';
import { pointInPolygon } from './geo.mjs';
import plan from './bazaar-row-plan.json';

type Row=keyof typeof plan;
type Part=(typeof plan)[Row][number];
const brass='#e8bd66',cream='#ffefc8',ink='#29363b',ivory='#f7edd6';
const drapes=['#bb334f','#e49c37','#16867f','#793f74','#d96344','#3f598f','#aab959'];
const plaster=['#eed6ad','#d9c1ae','#c7d6c6','#deb295','#e6dbc0','#d7bc94','#c0c3bc'];
const lacquer=['#792636','#25475a','#34635d','#883b31','#523b64','#31506f','#a64040'];
const fascia:Partial<Record<Row,[string,string,string]>>={
  'blouse-world':['BLOUSE','WORLD','#94334c'],
  shyam:['SHREE SHYAM','SAREES VATIKA','#852632'],
  tamanna:['TAMANNA','SUITS AND SAREES','#782343'],
  uma:['UMA MAHESHWARI','SAREES','#8e2329'],
  mansi:['MANSI','FASHIONS','#4f2f56'],
  snd:['S.N.D. TEXTILES','','#315071'],
  babulal:['BABULAL','PRAKASHNARAYAN','#992d30'],
  surya:['NEW SURYA MEDICAL HALL','','#097464'],
  haneef:['HANEEF BROTHERS','SUITS','#394678'],
  jewel:['JEWEL CENTRE','','#632e39'],
  athidi:['ATHIDI','PURE VEG','#285633'],
  santosh:['NEW SANTOSH DHABA','','#a32d20'],
};
const precious=new Set<Row>(['pot','gold','silver','jewel','rp']);
const dining=new Set<Row>(['athidi','santosh']);

// Each shop has its own threshold and display case, even in the very
// narrow passages where two façades are only a few metres apart.
function windowDisplay(w:Wall,row:Row,y:number,a:number,b:number,k:number){
  const art=w.art,span=b-a,at=(t:number)=>a+t*span;
  const point=(t:number,h:number,d:number)=>w.point(at(t),y+h,d);
  const stripe=(t:number,end:number,h:number,H:number,c:string,d=.043)=>
    w.panel(at(t),at(end),y+h,y+H,c,'solid',d);
  w.ledge(a,b,y+.014,y+.083,.058,precious.has(row)?'#684231':'#896755');
  w.panel(a,b,y+.078,y+.089,cream,'metal',.061);
  if(precious.has(row)){
    w.panel(a,b,y+.09,y+.25,'#452432','solid',.026);
    for(let j=0;j<3;j++){
      const t=(j+.5)/3,cloth=j===1?'#192539':ivory;
      const c=row==='silver'||(k+j)%4===0?'#d8e3e9':brass;
      art.surface([point(t-.11,.09,.036),point(t-.074,.209,.036),point(t+.074,.209,.036),point(t+.11,.09,.036)],cloth);
      for(const side of [-1,1])
        art.beam(point(t+.068*side,.195,.043),point(t,.143,.043),.008,c);
      const [x,h,z]=point(t,.136,.043);
      art.ellipsoid(x,z,h,.009,.012,.009,c);
    }
    w.panel(a,b,y+.238,y+.248,cream,'lamp',.048);
  }else if(row==='surya'||dining.has(row)||row==='grain'){
    const food=dining.has(row);
    for(let j=0;j<(food?1:3);j++){
      const h=.091+j*.052;
      w.ledge(a,b,y+h,y+h+.008,.05,'#cad5cd');
      for(let n=0;n<6;n++){
        const t=(n+.5)/6;
        if(food){
          const [x,H,z]=point(t,h+.008,.038);
          art.cylinder(x,z,.024,.036,H,'#aab9b8',8,.031,'metal');
          art.cylinder(x,z,.027,.004,H+.037,n%2?'#df9b36':'#ad5e34',8);
        }else{
          stripe(t-.055,t+.055,h+.009,h+.046,ivory);
          stripe(t-.055,t+.055,h+.02,h+.032,drapes[(k+n+j)%7],.046);
        }
      }
    }
    if(food){
      for(let n=0;n<5;n++){
        const t=(n+.5)/5;
        art.beam(point(t,.28,.048),point(t,.23,.048),.006,ink);
        const [x,h,z]=point(t,.212,.048);
        art.cylinder(x,z,.022,.022,h,'#ffcd72',8,.009,'lamp');
      }
    }
  }else{
    // Pleated fabric, a woven border and a rack of boxed lengths.
    const cols=5;
    for(let j=0;j<cols;j++){
      const t=j/cols,l=t+.007,r=t+.186,h=.087+(j%3)*.009;
      const c=drapes[(k+j)%7];
      if(k%3===1){
        for(let n=0;n<4;n++)stripe(l,r,.09+n*.036,.121+n*.036,drapes[(k+j+n)%7]);
      }else{
        const mid=(l+r)*.5;
        for(const u of [l,r])art.surface([point(u,h,.036),point(mid,h,.054),point(mid,.246,.049),point(u,.246,.036)],c);
        stripe(l,r,h+.012,h+.023,brass,.055);
        stripe(l,r,h+.028,h+.032,ivory,.055);
      }
    }
    art.beam(point(0,.249,.047),point(1,.249,.047),.009,brass);
  }
}

function shop(w:Wall,row:Row,y:number,k:number,j:number,count:number,primary:boolean){
  const a=(j+.037)/count,b=(j+.963)/count,t=(a+b)/2,width=(b-a)*w.length;
  const door=b-(b-a)*.29;
  const marked=primary&&j===Math.floor(count/2);
  const gold=precious.has(row);
  // Let the displays and valances carry the unlisted stalls.
  const [title,sub,paint]=(marked&&fascia[row])||
    [primary&&row==='jewel'&&j===0?'VIMAL':'','',lacquer[k%7]];
  w.panel(a,b,y,y+.295,ink,'glass');
  w.ledge(door,b,y-.028,y+.006,.087,'#b2a799');
  w.panel(door,b,y+.012,y+.247,'#526a70','glass',.021);
  w.ledge(door-.01/count,door+.01/count,y,y+.268,.033,'#b7a676');
  if(!dining.has(row)&&row!=='surya'&&k%11===7&&!marked){
    w.panel(a,b,y+.008,y+.272,'#858e91','metal',.03);
    for(let n=0;n<9;n++)w.panel(a,b,y+.025+n*.027,y+.031+n*.027,'#636d70','metal',.034);
  }else windowDisplay(w,row,y,a,door,k);
  const banner=gold?brass:ivory;
  w.ledge(a,b,y+.286,y+.394,.034,paint);
  w.panel(a,b,y+.288,y+.294,banner,'metal',.037);
  if(title)facadeMark(w,title,t,y+(sub?.358:.341),width*.91,sub?.047:.072,.04,banner,true,null);
  if(sub)facadeMark(w,sub,t,y+.314,width*.81,.032,.04,cream,true,null);
  if(row==='surya'){
    for(const s of [.076,.924]){
      w.panel(s-.032,s+.032,y+.176,y+.199,'#55f78e','lamp',.074);
      w.panel(s-.008,s+.008,y+.139,y+.236,'#55f78e','lamp',.075);
    }
  }
  if(gold||dining.has(row)){
    w.ledge(a,b,y+.261,y+.282,.11,paint);
    w.panel(a,b,y+.264,y+.272,cream,'lamp',.112);
  }else{
    for(let n=0;n<7;n++){
      const l=a+(b-a)*n/7,r=a+(b-a)*(n+1)/7;
      const c=n%2===0?paint:cream;
      w.art.surface([w.point(l,y+.289,.033),w.point(r,y+.289,.033),w.point(r,y+.259,.114),w.point(l,y+.259,.114)],c);
      w.panel(l,r,y+.24,y+.259,c,'solid',.114);
    }
  }
  if(marked)w.art.glowAt(w.point(t,y+.215,.09),.64,1.05);
}

function upper(w:Wall,y:number,top:number,k:number,front:boolean,levels:number){
  const count=Math.min(12,Math.max(1,Math.round(w.length/.46)));
  for(let i=0;i<levels;i++){
    const rise=(top-y)/levels,low=y+rise*i;
    const veranda=front&&k%3===1;
    if(front)w.ledge(.008,.992,low,low+.023,veranda?.089:.046,ivory);
    for(let n=0;n<count;n++){
      const a=(n+.13)/count,b=(n+.87)/count,t=(a+b)/2;
      const sill=low+rise*(veranda?.105:.245),head=low+rise*.83;
      w.panel(a,b,sill,head,(n+k+i)%4?'#355061':'#587384','glass',.007);
      w.panel(t-.019/count,t+.019/count,sill,head,ivory,'solid',.011);
      if(!front)continue;
      if(veranda){
        for(let j=0;j<5;j++){
          const u=(n+j/5)/count;
          w.panel(u,u+.019/count,low+.018,low+.111,ink,'metal',.082);
        }
        w.panel(n/count,(n+1)/count,low+.107,low+.12,ink,'metal',.084);
      }else if(k%3===2){
        w.ledge(a,b,head,head+.016,.053,ivory);
        w.ledge(a-.04/count,a,low,low+rise,.044,ivory);
      }else{
        w.ledge(a,b,sill-.015,sill,.054,ivory);
        if(n%2===0)for(let j=0;j<3;j++)w.panel(a,b,head-.023*j,head+.009-.023*j,'#b4a586','metal',.026);
      }
    }
  }
}

function terrace(art:SiteArt,p:Ring,w:Wall,top:number,k:number,row:Row){
  roofEdge(art,p,top+.022,ivory,.045);
  // Check every corner. Many of the parcels have deep notches or a
  // stepped rear wall, leaving little usable space on the terrace.
  const turn=Math.atan2(w.nx,w.nz);
  const fits=(t:number,d:number,r:number)=>[-r,r].every(a=>[-r,r].every(b=>{
    const [x,,z]=w.point(t+a/w.length,0,-d+b);
    return pointInPolygon(x,z,p);
  }));
  if(fits(.5,.24,.141)){
    const [x,,z]=w.point(.5,0,-.24);
    art.box(x,z,.2,.2,.046,top,'#a19b8b',turn);
    art.cylinder(x,z,.081,.147,top+.046,k%3?'#42454b':'#55768a',10);
    for(const d of [.073,.15,.19])art.cylinder(x,z,.086,.011,top+d,ink,10);
    art.cylinder(x,z,.043,.014,top+.201,ink,10);
  }
  const sheet=row==='subhash'?ivory:row==='silver'?'#b44b3f':k%2?'#6489a2':'#a6b4b2';
  if(w.length>.94&&fits(.24,.51,.253)){
    const [x,,z]=w.point(.24,0,-.51);
    art.box(x,z,.393,.38,.19,top,'#b7a68d',turn);
    art.box(x,z,.44,.429,.023,top+.19,sheet,turn);
    for(let i=-3;i<=3;i++)art.beam(w.point(.24+i*.059/w.length,top+.215,-.72),
      w.point(.24+i*.059/w.length,top+.215,-.30),.008,'#dfddcc');
  }
}

function* block(art:SiteArt,row:Row,part:Part,index:number){
  const p=part.p as Ring,{high,low}=art.gradeRange(p);
  const edge=art.gradeRange([p[part.front],p[(part.front+1)%p.length]]);
  // Corner arcades have doors on multiple streets. Only single-frontage
  // units can take their entrance level from a single edge.
  const corner=row==='mg-arcade'||row==='athidi'||row==='jewel';
  const y=(corner?high:edge.high)+.056,top=y+part.h;
  const k=parseInt(part.id.slice(0,4),16);
  art.prism(p,low-.026,y-low+.026,'#897c70');
  art.prism(p,y,part.h,plaster[k%7],'#c1b9a7',[],'architectural');
  const sides=walls(art,p),front=sides[part.front];
  const levels=row==='babulal'?4:Math.max(0,Math.round((part.h-.4)/.35));
  for(const [i,w] of sides.entries()){
    if(w.length<.25)continue;
    const show=w===front||(row==='mg-arcade'&&[0,2,3,4,5,6,7,18].includes(i))
      ||(row==='athidi'&&i===0)||(row==='jewel'&&[1,3].includes(i));
    if(show){
      const main=index===0&&w===front;
      const count=main&&fascia[row]&&row!=='jewel'?1:Math.min(9,Math.max(1,Math.floor(w.length/.58)));
      for(let j=0;j<count;j++){
        shop(w,row,y,k+j+i,j,count,main);
        if(j%3===2)yield;
      }
    }else if(w.length>.45&&y+.12>art.gradeRange([p[i],p[(i+1)%p.length]]).high){
      w.panel(.11,.89,y+.12,y+.296,'#606967','solid',.006);
      for(const u of [.3,.5,.7])w.panel(u-.012,u+.012,y+.12,y+.296,ivory,'solid',.009);
    }
    upper(w,y+.395,top,k,show,levels);
  }
  terrace(art,p,front,top,k,row);
  if(index===0&&['subhash','pan-corner','grain','rp'].includes(row)){
    const turn=Math.atan2(front.nx,front.nz);
    for(let j=0;j<3;j++){
      const [x,,z]=front.point(.24+j*.115,0,.22);
      motorbike(art,[x,z],turn+.97,drapes[(k+j)%7],.065);
    }
  }
  yield;
}

export const bazaarRowBuilders:Record<string,(art:SiteArt)=>Generator<void>>={};
for(const row of Object.keys(plan) as Row[]){
  bazaarRowBuilders[`bazaar-row:${row}`]=function*(art){
    for(const [i,part] of plan[row].entries())yield* block(art,row,part,i);
  };
}
