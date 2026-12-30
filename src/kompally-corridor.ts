import { bikeGallery, galleryShell } from './motorcycle-gallery';
import type { MapPoint } from './transit-data';
import { facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { gate, perimeter } from './campus-arrivals';
import { parking } from './campus-landscape';
import { yard } from './heritage-district-kit';
import type { SiteArt, Ring } from './site-model-kit';
import streets from './kompally-streets.json';
import grounds from './kompally-grounds.json';

export type Shop={
  site:Ring;gate:number;front:number;approach:MapPoint;trees:Ring;core:MapPoint;
  shell:Ring;mark:string;tone:string;h:number;kind:string;gap:number;
};
export type Estate={
  lot:Ring;fence:Ring[];parts:[Ring,number,MapPoint][];trees:Ring;cars:Ring;
  gate:MapPoint;angle:number;walks:Ring[];field:Ring;mark:string;tone:string;
};

const cream='#eee5d1';
const foliage=['#618043','#466d42','#739842','#4d764c'];

function foundation(art:SiteArt,shape:Ring,height:number,core:MapPoint,tone:string,opening?:number){
  const grades=shape.map(p=>art.floor(...p));
  const bottom=Math.min(...grades)-.045;
  const base=Math.max(...grades)+.054;
  const top=base+height;
  if(opening===undefined)art.prism(shape,bottom,top-bottom,tone,'#c6c3ad');
  else galleryShell(art,shape,opening,bottom,base,base+.49,top,tone,'#c6c3ad');
  roofEdge(art,shape,top+.008,cream,.045);
  const faces=walls(art,shape);
  if(height>.74){
    // Align the tank enclosure and cap to the longest roof edge, even on
    // irregular or differently oriented buildings within the same compound.
    const wall=faces.reduce((a,b)=>b.length>a.length?b:a);
    const turn=Math.atan2(wall.nx,wall.nz);
    art.box(...core,.335,.28,.136,top,tone,turn);
    art.box(...core,.364,.302,.025,top+.136,cream,turn);
    art.cylinder(...core,.084,.098,top+.161,'#42565e',10);
  }
  return {base,top,faces};
}

function upper(f:Wall,low:number,top:number,accent:string,residential:boolean,seed:number){
  if(f.length<.24||top-low<.19)return;
  const levels=Math.max(1,Math.round((top-low)/.336));
  const bays=Math.max(1,Math.round(f.length/(residential?.457:.505)));
  const h=(top-low)/levels;
  for(let l=0;l<levels;l++){
    const y=low+l*h;
    for(let j=0;j<bays;j++){
      const a=j/bays,b=(j+1)/bays;
      const balcony=residential&&bays>=3&&j%3===1;
      const on=(seed+5*j+l*3)%13===0;
      const inset=(residential?.21:.09)/bays;
      f.panel(a+inset,b-inset,y+h*.179,y+h*.81,on?'#fbd29b':'#305367',on?'window-light':'glass');
      if(balcony){
        f.ledge(a,b,y+.011,y+.05,.109,cream);
        f.panel(a,b,y+.05,y+.118,'#69848a','glass',.105);
        f.ledge(a,b,y+.118,y+.132,.115,accent);
      }
    }
    f.ledge(.003,.997,y+h*.93,y+h,.033,l%3===2?accent:cream);
  }
}

function sign(f:Wall,t:number,y:number,w:number,h:number,title:string,back:string,ink:string){
  f.ledge(t-w/2,t+w/2,y-h/2,y+h/2,.061,back);
  facadeMark(f,title,t,y,Math.min(w*f.length*.94,h*7.45),h*.857,.075,ink);
}

function shopfront(f:Wall,s:Shop,base:number,top:number){
  const {mark,tone,kind}=s;
  const hotel=mark==='SPG GRAND',hall=kind==='Convention centre',garage=kind==='Service centre';
  const eatery=kind==='Bakery'||kind==='Restaurant',bank=kind==='Bank';
  const clinic=kind==='Hospital';
  const n=hotel?12:garage?4:Math.max(4,Math.round(f.length/.323));
  const height=hall?.54:.39;
  const signHeight=['SURAKSHA','KONARK','MCDONALDS','Q MART','YAMAHA'].includes(mark)||hotel ? .34 : .236;
  const ledge=base+height;
  for(let j=0;j<n;j++){
    const a=j/n,b=(j+1)/n,door=j===Math.floor(n/2);
    f.panel(a+.004,b-.004,base,ledge,door?'#192933':garage?'#657079':'#275368','glass');
    f.ledge(a,a+.014/f.length,base,ledge,.038,cream);
    if(garage&&!door)for(let l=0;l<7;l++)
      f.panel(a+.008,b-.008,base+.05*l,base+.05*l+.009,'#a6b1b2','metal',.029);
    if(eatery&&!door){
      f.ledge(a+.01,b-.01,base+.034,base+.12,.049,'#96543c');
      f.panel(a+.01,b-.01,base+.121,base+.163,'#fccc74','lamp',.046);
      f.panel(a+.02,b-.02,ledge-.092,ledge-.068,'#ffc685','lamp',.023);
    }
  }
  f.ledge(.014,.986,ledge-.034,ledge,.135,tone);
  f.panel(.166,.834,ledge-.034,ledge-.018,'#ffd89c','lamp',.143);
  if(!garage)for(let l=0;l<2;l++)
    f.ledge(.31,.69,base-.044+l*.027,base-.017+l*.027,.138-l*.04,'#d9cbb1');
  const middle=ledge+signHeight*.5;
  if(hotel){
    sign(f,.25,middle,.49,signHeight,'PIZZA HUT','#892630',cream);
    sign(f,.75,middle,.49,signHeight,'MCDONALDS','#a52622',cream);
    sign(f,.5,top-.117,.61,.226,mark,tone,'#ffe6a4');
  }else{
    const dark=eatery||bank&&mark!=='SBI'||hall||mark==='Q MART'||mark==='RAAGA GRAND'||mark==='RECLINEX';
    const span=Math.min(.961,2.2/f.length);
    sign(f,.5,mark==='PUNJAB NATIONAL BANK'?middle+.355:middle,span,signHeight,mark,dark?tone:'#fffaf0',dark?'#fff2d5':tone);
    if(clinic){
      const w=.045/f.length;
      f.panel(.105-w,.105+w,base+.192,base+.222,'#fff7de','lamp',.035);
      f.panel(.105-w*.3,.105+w*.3,base+.158,base+.251,'#fff7de','lamp',.037);
    }
  }
  if(hall||garage){
    for(let j=0;j<10;j++){
      const a=.035+j*.103;
      f.ledge(a,a+.012,ledge+signHeight,top,.051,tone);
    }
  }else upper(f,ledge+signHeight,hotel?top-.238:top,tone,false,2);
  if(clinic||kind==='College'||hall)for(const t of [.006,.951])
    f.ledge(t,t+.043,base,top,.065,tone);
}

export function* highStreet(art:SiteArt,s:Shop){
  const {site,gap,approach,trees,gate:k,shell,tone,core,h}=s;
  const a=site[k],b=site[(k+1)%site.length];
  const point=(t:number):MapPoint=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const d=gap/(2*Math.hypot(b[0]-a[0],b[1]-a[1]));
  art.grade(site,.031,'#d8c9af',[shell]);
  if(s.mark==='YAMAHA'){
    // The sidewalk is skewed to the shop. Fan the ramp out to its kerb.
    art.grade([point(.5-d),point(.5+d),[249.624,-1427.069],[250.055,-1428.07]],.039,'#d8c9af');
  }else art.path([point(.5),approach],gap,.039,'#cabda2');
  const rails=[site.slice(k+1).concat(site.slice(0,k+1))];
  yield* perimeter(art,rails);
  for(const t of [.5-d,.5+d]){
    const pos=point(t),level=art.floor(...pos);
    art.box(...pos,.052,.052,.122,level,tone);
    art.box(...pos,.057,.057,.027,level+.122,'#ffe1a5',0,'lamp');
    const outer=point(t<.5?0:1);
    art.path([outer,pos],.056,.057,'#b29a7a');
  }
  for(const [i,p] of trees.entries()){
    art.cylinder(...p,.088,.076,art.floor(...p),'#a78057',9);
    art.tree(...p,.368+i%3*.052,foliage[i%4],false,'canopy');
  }
  const bikes=s.mark==='YAMAHA';
  const {base,top,faces}=foundation(art,shell,h,core,cream,bikes?s.front:undefined);
  for(const [i,f] of faces.entries()){
    if(i===s.front&&bikes){
      bikeGallery(f,base,base+.49,'YAMAHA');
      upper(f,base+.49,top,tone,false,i);
    }else if(i===s.front)shopfront(f,s,base,top);
    else upper(f,base,top,tone,false,i);
  }
}

function cricket(art:SiteArt,shape:Ring){
  art.grade(shape,.042,'#7b9953');
  const q=yard(art,107.739,-1531.23,.43);
  const boundary=Array.from({length:45},(_,i)=>q.at(3.1*Math.cos(i*Math.PI/22),4.7*Math.sin(i*Math.PI/22)));
  art.path(boundary,.037,.052,'#efe8c7');
  art.grade(q.rectangle(0,0,.32,2.12),.059,'#cdb180');
  for(const z of [-1,1]){
    art.path([q.at(-.156,z*.86),q.at(.156,z*.86)],.02,.07,cream);
    for(const dx of [-.022,0,.022])q.box(dx,z,.009,.009,.092,q.grade(dx,z)+.066,cream);
  }
}

// Preserve mapped internal drives and leave the playing field clear of tree wells.
export function* community(art:SiteArt,c:Estate){
  const school=c.field.length>0;
  art.grade(c.lot,.008,'#cabfa9',c.parts.map(part=>part[0]));
  yield* perimeter(art,c.fence);
  const walkWidth=['EMERALD','LOTUS HOMES'].includes(c.mark) ? .434 : .694;
  for(const p of c.walks)art.path(p,walkWidth,.043,'#af9f89');
  if(c.mark==='EMERALD'){
    // This narrow setback only accommodates a shallow street-facing lintel.
    // The deep, two-sided gate used elsewhere would meet the front balconies.
    const q=yard(art,...c.gate,c.angle);
    const y=Math.max(q.grade(-.52,0),q.grade(.52,0))+.54;
    for(const u of [-.52,.52]){
      const base=q.grade(u,0)-.014;
      q.box(u,0,.116,.135,y-base,base,cream);
      q.box(u,-.073,.06,.018,.197,y-.255,'#ffe7b6','lamp');
    }
    q.box(0,0,1.21,.155,.166,y,'#374e59');
    const street=walls(art,q.rectangle(0,0,1.21,.155))[0];
    facadeMark(street,c.mark,.5,y+.083,.78,.102,.015,'#fff5d5',true,null);
    for(const u of [-.88,.88]){
      const p=q.at(u,.154),y=art.floor(...p);
      art.cylinder(...p,.081,.107,y,'#ad724f',10);
      art.tree(...p,.325,'#729145',false,'canopy');
    }
  }else gate(art,...c.gate,c.angle,1.04,c.mark,'#374e59');
  if(c.mark==='AMRUTHA SANGAM'){
    const q=yard(art,...c.gate,c.angle);
    const y=art.floor(...c.gate)+.969;
    q.box(0,0,.458,.083,.264,y-.132,'#f6ecdc');
    const face=walls(art,q.rectangle(0,0,.458,.083))[0];
    sign(face,.5,y,.99,.264,'AMRUTHA','#f6ecdc','#333856');
  }
  if(school)cricket(art,c.field);
  for(const [x,z] of c.cars)parking(art,x,z,Math.PI/2,1);
  for(const [j,p] of c.trees.entries()){
    const h=.54+(j*7%5)*.079;
    art.cylinder(...p,.193,.046,art.floor(...p),'#79954e',10);
    art.tree(...p,h,foliage[j%4],j%7===0,'canopy');
    if(j%25===0)yield;
  }
  for(const [i,[shape,h,core]] of c.parts.entries()){
    const {base,top,faces}=foundation(art,shape,h,core,i%2?'#e9d8bd':'#e6e1d0');
    if(h>.74){
      const lobby=faces.reduce((a,b)=>b.length>a.length?b:a);
      for(const f of faces){
        upper(f,base+.294,top,c.tone,!school,i);
        if(f.length<.38)continue;
        const n=Math.ceil(f.length/.52);
        for(let k=0;k<n;k++)f.panel((k+.06)/n,(k+.94)/n,base+.007,base+.271,school?'#38536b':'#5a5956','glass');
        f.ledge(0,1,base+.27,base+.301,.048,c.tone);
      }
      lobby.panel(.4,.6,base+.03,base+.255,'#233c44','glass',.021);
      lobby.ledge(.35,.65,base+.247,base+.285,.121,cream);
      lobby.panel(.405,.595,base+.257,base+.273,'#ffd792','lamp',.125);
    }
    yield;
  }
}

export const corridorBuilders=Object.fromEntries([
  ...Object.entries(streets).map(([id,s])=>['kompally:'+id,(art:SiteArt)=>highStreet(art,s as Shop)]),
  ...Object.entries(grounds).map(([id,c])=>['kompally:'+id,(art:SiteArt)=>community(art,c as unknown as Estate)]),
]);
