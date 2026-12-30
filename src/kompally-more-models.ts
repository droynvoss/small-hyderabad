import {community,highStreet,type Shop,type Estate} from './kompally-corridor';
import {yard} from './heritage-district-kit';
import {walls,facadeMark} from './hitec-facade';
import type {SiteArt} from './site-model-kit';
import type {MapPoint} from './transit-data';
import {parking} from './campus-landscape';
import estates from './kompally-more-grounds.json';
import street from './kompally-more-streets.json';
import stores from './kompally-more-stores.json';

type Store={center:number[];t:number;w:number;d:number;mark:string;h:number};

// The +Z edge in local coordinates opens onto the service lane.
function* roadside(art:SiteArt,s:Store){
  const {t,w,d,mark,h}=s;
  const q=yard(art,...s.center as MapPoint,t);
  const footprint=q.rectangle(0,0,w,d);
  const y=Math.max(...footprint.map(p=>art.floor(...p)))+.047;
  const top=y+h;
  const hp=mark==='HP',bp=mark==='BP',star=mark==='STAR QUALITY';
  if(hp||bp||star){
    const base=star?'#23396c':'#204f8d',trim=hp?'#c83147':star?'#f5812b':'#ffce53';
    // Meet the inner kerbs of the two mapped service loops. The canopy
    // footprint alone leaves strips of bare ground on both approaches.
    const apron=star
      ?[q.at(-1.017,-.95),q.at(1.07,-.95),q.at(1.04,.66),q.at(1.135,1.12),q.at(-1.203,1.12)]
      :bp?[q.at(-.657,-1.46),q.at(.615,-1.46),q.at(.66,1.09),q.at(-.643,1.09)]
      :footprint;
    art.grade(apron,.042,'#b8b5a5');
    if(bp||star){
      // A pale concrete expansion joint at the end of each pump bay.
      const reach=bp?.6:1.01;
      for(const v of [-.636,.636]){
        art.path([q.at(-reach,v),q.at(reach,v)],.012,.046,'#a19e94');
      }
    }
    const canopy=q.rectangle(0,0,w*.82,d*.76);
    art.prism(canopy,top-.12,.12,base,'#d4d7d1');
    for(const f of walls(art,canopy)){
      f.panel(0,1,top-.036,top-.012,trim);
      f.panel(.06,.94,top-.116,top-.101,'#ffe5bd','lamp');
    }
    const n=w>=1.53?2:1;
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*w*.38;
      q.box(u,0,.21,d*.63,.047,y,'#ebe7dc');
      q.box(u,0,.08,.104,h-.12,y,base);
      for(const v of [-.182,.182]){
        q.box(u,v,.135,.09,.149,y+.047,'#ece9de');
        q.box(u,v,.145,.096,.038,y+.115,trim);
        q.box(u,v+.049,.084,.006,.031,y+.157,'#1a3038');
      }
      // Looped hoses, protective rails and coloured pump island ends.
      for(const side of [-1,1]){
        const edge=side*(d*.315-.021);
        q.box(u,edge,.211,.044,.047,y,trim);
        for(const a of [-.067,.067])q.box(u+a,edge,.013,.014,.079,y+.047,base);
        q.box(u,edge,.148,.015,.012,y+.123,base);
        const v=.182*side;
        for(const dir of [-1,1]){
          const a=u+dir*.07,b=u+dir*.098;
          art.beam(q.point(a,v,y+.19),q.point(b,v-.035,y+.085),.009,'#2a3040');
          art.beam(q.point(b,v-.035,y+.085),q.point(b,v+.014,y+.081),.009,'#2a3040');
          art.beam(q.point(b,v+.014,y+.081),q.point(a,v+.036,y+.159),.009,'#2a3040');
          q.box(a,v+.037,.017,.021,.042,y+.153,dir>0?'#49995e':trim);
        }
      }
      art.glow(...q.at(u,0),top-.13,1.39,1.73);
    }
    const u=-w*.433,v=d*.403;
    q.box(u,v,.082,.067,.741,y,base);
    const head=q.rectangle(u,v,.276,.079);
    art.prism(head,y+.71,.244,'#fffae9','#d1d5d0');
    for(const f of walls(art,head))if(f.length>.15)
      facadeMark(f,mark,.5,y+.83,.25,.198,.009,base,true,bp?'BHARAT PETROLEUM EMBLEM':hp?'HP':'INDIAN OIL');
    if(n===1)art.parkVehicle('scooter',...q.at(.266,-.098),t+Math.PI/2,.19,.05,'#bf4524');
    if(n>1)art.parkVehicle('car',...q.at(0,.064),t+Math.PI/2,.408,.065,'#c4cad0');
    yield;
    return;
  }
  const cafe=mark==='THINESPO',sport=mark==='DECATHLON';
  const base=cafe?'#663a23':sport?'#155392':'#1e603a';
  art.prism(footprint,y-.146,h+.146,cafe?'#d3b089':'#e5e2d8','#bdbdb4');
  const faces=walls(art,footprint),front=faces[2];
  for(const [j,f] of faces.entries()){
    if(j===2)continue;
    const bays=Math.max(2,Math.ceil(f.length/.31));
    for(let i=0;i<bays;i++){
      f.panel((i+.09)/bays,(i+.91)/bays,top-.236,top-.122,'#344c56','glass');
      f.ledge(i/bays,(i+.065)/bays,y,top,.024,'#b5ad9f');
    }
  }
  if(!sport&&!cafe){
    q.box(0,d*.5+.08,w*.53,.166,.046,y-.043,'#c4b8a4');
    for(const side of [-1,1]){
      const p=q.at(side*w*.422,d*.5+.089);
      art.cylinder(...p,.078,.084,y,'#b99176',10);
      art.tree(...p,.408,'#618243',false,'canopy');
    }
  }
  const bays=sport?16:6;
  for(let i=0;i<bays;i++){
    front.panel((i+.022)/bays,(i+.975)/bays,y,y+.335,cafe?'#594531':'#224962','glass');
    front.ledge(i/bays,(i+.047)/bays,y,y+.335,.044,'#d5d6d2');
  }
  front.ledge(.015,.985,y+.316,y+.359,.114,base);
  front.panel(.04,.96,y+.316,y+.327,'#ffe3a1','lamp',.122);
  front.ledge(sport?.23:.06,sport?.77:.94,top-(cafe?.183:.375),top,.05,cafe||sport?base:'#fffbe8');
  facadeMark(front,mark,.5,top-(cafe?.09:.19),w*(sport?.48:.81),cafe?.14:.282,.072,'#fff6da');
  if(sport){
    for(const side of [-1,1]){
      const p=q.at(side*1.28,d*.5+.158);
      art.cylinder(...p,.11,.067,art.floor(...p),'#a17d57',10);
      art.tree(...p,.538,'#6a8d41',false,'canopy');
    }
    // Central sliding doors and a covered walk between the parking rows.
    front.ledge(.432,.568,y+.262,y+.306,.161,base);
    for(const s of [-1,1]){
      const a=.5+s*.027;
      front.panel(a-.025,a+.025,y+.006,y+.26,'#477d92','glass',.059);
      front.panel(a-.025,a+.025,y+.114,y+.127,'#e8f2ef','solid',.063);
      front.ledge(a-.0015,a+.0015,y+.005,y+.261,.069,base);
      q.box(s*.293,d*.5+.129,.019,.026,.26,y,base);
    }
    for(let j=-5;j<=5;j++)q.box(j*.377,0,.035,d,.031,top,'#ebeadf');
    art.grade(q.rectangle(0,d*.5+1.3,2.82,2.54),.029,'#aaaba4');
    art.grade(q.rectangle(0,d*.5+1.307,.54,2.557),.035,'#d1cbb9');
    for(const side of [-1,1]){
      for(let j=0;j<7;j++){
        const v=d*.5+.238+.349*j,a=.269*side;
        q.box(a,v,.026,.026,.079,q.grade(a,v)+.031,'#345575');
        q.box(a,v,.027,.027,.014,q.grade(a,v)+.098,'#f8eab8');
      }
      for(let j=0;j<3;j++){
        const u=side*(.509+j*.137),v=d*.5+.197,g=q.grade(u,v)+.035;
        for(const offset of [-.04,.04])q.box(u,v+offset,.012,.012,.076,g,'#6c8293');
        q.box(u,v,.012,.092,.012,g+.076,'#6c8293');
      }
    }
    for(const u of [-.994,.994])parking(art,...q.at(u,d*.5+1.34),t+Math.PI/2,6);
  }else if(cafe){
    art.grade(q.rectangle(0,d*.5+.371,w,.729),.026,'#cfa673');
    for(const u of [-.664,.664]){
      q.box(u,.938,.175,.49,.114,y,'#90583f');
      art.tree(...q.at(u,.938),.456,'#588043',false,'canopy');
    }
    for(const u of [-.322,.322]){
      q.box(u,.982,.04,.04,.128,y,'#685039');
      q.box(u,.982,.21,.19,.029,y+.128,'#c58d4d');
      for(const a of [-.185,.185])q.box(u+a,.982,.106,.107,.104,y,'#624034');
    }
  }
}

export const kompallyMoreBuilders=Object.fromEntries([
  ...Object.entries(estates).map(([id,p])=>['kompally-more:'+id,(art:SiteArt)=>community(art,p as unknown as Estate)]),
  ...Object.entries(street).map(([id,p])=>['kompally-more:'+id,(art:SiteArt)=>highStreet(art,p as Shop)]),
  ...Object.entries(stores).map(([id,p])=>['kompally-more:'+id,(art:SiteArt)=>roadside(art,p)]),
]);
