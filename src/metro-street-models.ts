import {facadeMark,roofEdge,walls,type Wall} from './hitec-facade';
import {yard,doorOn} from './heritage-district-kit';
import {parcelGrounds,type Lot} from './parcel-grounds';
import {metroStreetIndex,type StreetUse} from './metro-street-places';
import type {SiteArt} from './site-model-kit';
import type {MapPoint} from './transit-data';
import survey from './metro-street-plans.json';

type Plan=Lot & {front:number;core:MapPoint;palette:number;height:number;panels?:MapPoint[]};
const plans:Record<string,Plan>=survey as unknown as Record<string,Plan>;
const lime='#faf1d8',ink='#334d55';
const homes=[
  ['#f6e2be','#fff2d4','#8a4b37'],['#c3cebf','#f4ecd5','#35655b'],
  ['#daa18b','#fce9d3','#6a4150'],['#e5cc98','#fff8da','#634b3f'],
  ['#ced5df','#fbf3dc','#4b5477'],['#e6b6a2','#f6e4c8','#765339'],
];
const materials:Partial<Record<StreetUse,string[]>>={
  civic:['#e3d5b9',lime,'#685644'],health:['#e6e9e4','#fffaf2','#327c8a'],
  office:['#a8b6b9','#ede2d3','#35576d'],bank:['#eee5d3',lime,'#0072ae'],
  hotel:['#ddad84',lime,'#80442e'],venue:['#e3be9a',lime,'#754747'],
  cafe:['#c59768','#fff1cd','#593735'],retail:['#edd7b5',lime,'#852530'],
};

// Only the surveyed commercial bays carry signs. Keep residential nameplates
// off the roofs and identify those blocks through the normal map labels.
function entrance(art:SiteArt,f:Wall,gate:MapPoint,base:number,head:number,use:StreetUse,id:string,band:string){
  const [x,,z]=f.point(0,0),[u,,v]=f.point(1,0);
  const w=f.length;
  const half=Math.min(.41,(use==='homes'?.206:.274)/w);
  const t=Math.max(half,Math.min(1-half,((gate[0]-x)*(u-x)+(gate[1]-z)*(v-z))/(w*w)));
  const [a,,b]=f.point(t,0,.064);
  const floor=art.floor(a,b);
  art.path([gate,[a,b]],Math.min(.5,half*w*2),.046,'#dabe9f');
  const h=head-floor;
  const step=Math.min(.083,h*.2);
  const count=Math.max(2,Math.round(w/.39));
  const shops=['retail','bank','arcade','cafe'].includes(use);
  if(use==='civic'||use==='venue'){
    const bays=Math.max(1,Math.floor(w/.49));
    for(let i=0;i<bays;i++){
      f.ledge(i/bays,(i+.1)/bays,floor,head,.055,lime);
      if(use==='venue')doorOn(art,f,(i+.5)/bays,floor+.067,.39,.44,lime,ink,'round');
      else f.panel((i+.15)/bays,(i+.92)/bays,floor+step,head-.052,ink,'glass');
    }
  }else for(let i=0;i<count;i++){
    const left=(i+.035)/count,right=(i+.965)/count;
    f.panel(left,right,Math.max(floor,base)+(shops?.044:.106),head-.047,shops?'#213c45':'#4f6972','glass');
    if(use==='cafe'||use==='hotel')f.panel(left,right,floor+.127,head-.116,'#ffd392','window-light',.018);
    if(use==='arcade')f.ledge(left,right,head-.115,head-.061,i%2?.084:.062,i%2?'#995033':band);
  }
  for(let i=0;i<3;i++)f.ledge(t-half,t+half,floor+.033+i*(step-.033)/3,floor+.033+(i+1)*(step-.033)/3,.166-i*.045,'#e4cdb4');
  f.panel(t-half*.76,t+half*.76,floor+step,head-.061,'#162b35','glass',.042);
  f.panel(t-.01,t+.01,floor+step,head-.061,lime,'solid',.047);
  f.ledge(t-half,t+half,head-.059,head-.012,.16,band);
  f.panel(t-half*.72,t+half*.72,head-.055,head-.042,'#ffdf9c','lamp',.166);
  if(use==='bank'){
    f.ledge(.016,.984,head-.242,head+.06,.098,band);
    facadeMark(f,'CANARA BANK',.5,head-.091,w*.9,.275,.114,'#ffffff');
  }else if(id==='swarup-eye-centre'){
    f.ledge(.329,.671,head-.077,head+.322,.11,'#fffef6');
    facadeMark(f,'SWARUP EYE',.5,head+.121,.43,.351,.115,'#1a5b6b');
  }else if(use==='health'){
    const c=t>.5?.155:.845;
    f.panel(c-.074/w,c+.074/w,head-.172,head-.119,'#fff9ed','lamp',.071);
    f.panel(c-.026/w,c+.026/w,head-.219,head-.072,'#fff9ed','lamp',.071);
  }else if(use==='retail'||id==='capital-multi-cuisine-restaurant'){
    f.ledge(.012,.988,head-.164,head-.007,.093,band);
    facadeMark(f,use==='retail'?'CHANDANA BROTHERS':'CAPITAL',.5,head-.086,Math.min(w*.9,use==='retail'?1.43:.95),.109,.105,'#ffe6ad');
  }
}

function* build(art:SiteArt,id:string,use:StreetUse){
  const p=plans[id],{core,shell,height,front,palette}=p;
  const [body,trim,band]=materials[use]??homes[palette];
  const entry=parcelGrounds(art,p,body,trim,band,palette,false);
  const sides=walls(art,shell);
  const terrain=shell.map(q=>art.floor(...q));
  const base=art.floor(...entry),low=Math.min(base,...terrain)-.058,top=base+height;
  const levels=Math.max(1,Math.round(height/(use==='venue'?.52:.347)));
  const rise=height/levels;
  art.prism(shell,low,top-low,body,palette%2?'#d6ccbc':'#e0d3be');
  roofEdge(art,shell,top+.013,trim,.053);
  yield;
  for(const [i,f] of sides.entries()){
    if(f.length<.21)continue;
    const main=i===front;
    const tall=main&&levels>2&&['bank','office','retail','venue','cafe','arcade'].includes(use);
    const start=main?(tall?2:1):0;
    if(main)entrance(art,f,entry,base,base+start*rise,use,id,band);
    const glazed=use==='office'||use==='health'||use==='bank';
    const bays=Math.max(1,Math.round(f.length/(glazed?.392:.495)));
    for(let level=start;level<levels;level++){
      const y=base+level*rise;
      for(let j=0;j<bays;j++){
        const balcony=use==='homes'&&level>0&&bays>=3&&(j+palette)%3!==1;
        const inset=glazed?.035:balcony?.098:.18;
        const a=(j+inset)/bays,b=(j+1-inset)/bays;
        const sill=y+rise*(balcony?.09:glazed?.15:.28);
        const glass=(j+i*3+level*5+palette)%7;
        f.panel(a,b,sill,y+rise*.838,glass%2?'#2f515d':'#40606b','glass');
        if(glass===2)f.panel(a,b,sill,y+rise*.838,'#ffd696','window-light',.016);
        f.panel((j+.477)/bays,(j+.523)/bays,sill,y+rise*.838,trim,'solid',.021);
        if(balcony){
          f.ledge(j/bays,(j+1)/bays,y,y+.023,.108,trim);
          f.panel(j/bays,(j+1)/bays,y+.022,y+.091,band,'solid',.103);
          f.panel(j/bays,(j+1)/bays,y+.091,y+.107,trim,'solid',.106);
        }else if(!glazed&&bays>=2)f.ledge(a,b,y+rise*.843,y+rise*.906,.049,trim);
      }
      if(glazed||main||use==='civic')f.ledge(0,1,y+rise-.035,y+rise,.032,trim);
    }
    if(use==='office'||main&&use==='civic'){
      for(let j=0;j<bays;j+=2)f.ledge((j+.012)/bays,(j+.084)/bays,base+start*rise,top,.065,trim);
    }
    if(main&&use==='hotel')f.ledge(.01,.99,top-.032,top+.07,.086,band);
    if(i%6===5)yield;
  }
  // The surveyed roof pole is inside even the narrowest wing.
  const q=yard(art,...core,-Math.atan2(sides[front].nx,sides[front].nz));
  for(const [x,z] of p.panels??[]){
    const rack=yard(art,x,z,q.turn);
    rack.box(0,0,.88,.51,.061,top,'#879396');
    for(const u of [-.324,-.108,.108,.324])for(const v of [-.122,.122])
      rack.box(u,v,.203,.23,.012,top+.061,'#355365');
  }
  q.box(0,0,.367,.315,.17,top,body);
  q.box(0,0,.388,.336,.019,top+.17,trim);
  if(use==='homes'){
    for(const side of [-1,1])art.cylinder(...q.at(side*.089,0),.074,.098,top+.19,side>0?'#5e6b69':'#367299',10);
  }else{
    for(const u of [-.084,.084]){
      q.box(u,0,.155,.256,.042,top+.19,'#88979a');
      art.cylinder(...q.at(u,0),.06,.012,top+.232,ink,10);
    }
  }
}

export const metroStreetBuilders=Object.fromEntries(metroStreetIndex.map(([id,,,,use])=>
  ['metro-street:'+id,(art:SiteArt)=>build(art,id,use)]));
