import { facadeMark, walls } from './hitec-facade';
import type { SiteArt } from './site-model-kit';
import { nexityBay, type NexityShop } from './nexity-shops';

// The ground floor sits behind the podium fins. Keep the paving tied to
// the terrain, the glazing to its threshold, and the entry bay clear.
export function* nexityFront(art:SiteArt,key:Exclude<NexityShop,'chilis'>) {
  const {outline,side,start:a,end:b,angle,at}=nexityBay(key);
  const face=walls(art,outline)[side],y=art.floor(...at((a+b)/2,.09));
  const length=face.length,span=(b-a)*length;
  const t=(fraction:number)=>a+(b-a)*fraction;
  const ink='#252529',gold='#ffe0a3',cream='#ffefcd';
  const furniture=key==='pure'||key==='daily',bar=key==='radio'||key==='koko';
  const fascia=key==='icici'?'#a2341e':furniture?'#ebe7dd':key==='vanlavino'?'#392825':key==='nandos'?'#312b31':ink;
  const cafe=key==='paul'||key==='vanlavino',nandos=key==='nandos';
  const depth=key==='paul' ? .82 : (cafe||nandos) ? .65 : .42;
  const bays=Math.max(7,Math.floor(span/.214)|1),door=bays>>1;
  face.ledge(a,b,Math.min(y,art.floor(...at(a,.06)),art.floor(...at(b,.06)))-.045,y+.71,.062,ink);
  face.ledge(a,b,y+.485,y+.717,.103,fascia);
  face.ledge(a,b,y+.717,y+.751,.17,'#373738');
  art.grade([at(a,.005),at(b,.005),at(b,depth),at(a,depth)],.041,'#bfb8ab');
  for(let j=1;j<bays;j+=2){
    const u=t(j/bays);
    art.grade([at(u,.08),at(u+.0017,.08),at(u+.0017,depth),at(u,depth)],.044,'#99948c');
  }
  for(let j=0;j<bays;j++){
    const l=t(j/bays),r=t((j+1)/bays),u=(l+r)/2,entry=j===door;
    const color=bar?'#565353':furniture?'#87847b':key==='icici'?'#b1a995':'#776452';
    face.panel(l+.001,r-.001,y+.04,y+.48,color,'glass',.069);
    face.panel(l+.002,r-.002,y+.105,y+.435,bar?'#a27a55':'#e2b477','window-light',.071);
    if(entry){
      for(const v of [l,u,r])face.ledge(v-.0014,v+.0014,y+.04,y+.383,.091,ink);
      face.ledge(l,r,y+.377,y+.39,.092,ink);
      for(const v of [u-.005,u+.005])face.panel(v-.0009,v+.0009,y+.15,y+.235,gold,'metal',.096);
      continue;
    }
    if(bar){
      for(let h=0;h<5;h++){
        const v=l+(r-l)*h/5;
        face.panel(v+.001,v+(r-l)*.115,y+.047,y+.452,key==='koko'?'#b5a792':'#4e5353','solid',.078);
      }
    }else if(key==='icici'){
      face.panel(l+.004,r-.004,y+.082,y+.33,'#e2ded1','solid',.075);
      face.panel(l+.004,r-.004,y+.286,y+.33,'#dd7434','solid',.078);
      for(const h of [.12,.155,.19])face.panel(l+.007,r-.009,y+h,y+h+.008,'#9a9990','solid',.078);
    }else if(furniture||cafe){
      for(const h of [.114,.213,.312]){
        face.ledge(l,r,y+h,y+h+.008,.083,'#493e34');
        for(let k=0;k<3;k++){
          const v=l+(r-l)*(.09+.29*k);
          face.panel(v,v+(r-l)*.21,y+h+.009,y+h+.046+.012*((k+j)%3),
            ['#be8c57','#835442','#d9c8a4','#6d8873'][(j+k)%4],'solid',.08);
        }
      }
    }else if(nandos){
      face.panel(l+.001,r-.001,y+.071,y+.158,'#883736','solid',.082);
      for(const [h,color] of [[.235,'#eda627'],[.284,cream]] as const){
        for(const v of [l,u]){
          const end=v+(r-l)/2,hh=y+h+(v===l?0:.047),dh=v===l?.047:-.047;
          art.surface([face.point(v,hh,.082),face.point(v,hh+.013,.082),face.point(end,hh+dh+.013,.082),face.point(end,hh+dh,.082)],color);
        }
      }
      if(j%2===0){
        const p=at(u,.093);
        art.cylinder(...p,.004,.075,y+.4,ink,6);
        art.cylinder(...p,.039,.061,y+.349,'#d98937',10,.014);
        art.cylinder(...p,.029,.012,y+.34,gold,10);
        face.panel(u-.005,u+.005,y+.34,y+.362,gold,'lamp',.132);
      }
    }
  }
  yield;
  const sign=(text:string,u:number,h:number,w:number,d:number,color:string,logo:string|null=null)=>
    facadeMark(face,text,t(u),y+h,w,d,.114,color,true,logo);
  if(nandos){
    sign('Nando’s',.724,.618,.995,.183,'#ff263c','NANDOS');
    face.panel(t(.525),t(.925),y+.49,y+.548,ink,'solid',.109);
    sign('FLAME-GRILLED PERi-PERi CHICKEN',.724,.519,.922,.051,'#a2dbff');
    sign('నాండోస్',.267,.602,.762,.163,'#ff263c');
    face.panel(t(.235),t(.34),y+.062,y+.474,'#ded5ae','solid',.089);
    sign('Barci',.288,.278,.177,.274,cream,'NANDOS BARCI');
  }else if(key==='icici'){
    sign('ICICI Bank',.264,.613,.739,.144,cream,'ICICI BANK');
    sign('ఐసీఐసీఐ బ్యాంక్',.751,.613,.73,.137,cream);
    face.panel(a,b,y+.49,y+.537,'#fcf2da','solid',.109);
    sign('NEXITY BRANCH',.213,.513,.376,.037,ink);
  }else if(key==='vanlavino'){
    sign('VL',.778,.602,.182,.181,gold,'VAN LAVINO CREST');
    sign('VAN LAVINO',.467,.628,1.04,.121,gold,'VAN LAVINO');
    sign('GELATOS & PIZZERIA',.467,.538,.713,.053,gold);
  }else if(key==='paul'){
    for(const f of [.246,.75])sign('PAUL',f,.6,.717,.172,cream,'PAUL NEXITY');
  }else if(key==='daily'){
    sign('DailyObjects',.5,.602,.937,.186,ink,'DAILYOBJECTS');
  }else if(key==='pure'){
    sign('PHL',.799,.604,.212,.21,ink,'PURE HOME LIVING');
    sign('PURE HOME + LIVING',.43,.602,.946,.099,ink);
  }else if(key==='radio'){
    sign('RADIO BAR',.5,.6,1.136,.183,'#fa4d50','RADIO BAR NEXITY');
  }else if(key==='koko'){
    for(const f of [.29,.76])sign('KOKO',f,.6,.292,.201,gold,'KOKO');
  }else{
    sign('THE MARKET PLACE',.5,.606,1.41,.14,cream);
    // Two separate counters visible through the food hall glazing.
    for(const [u,label,logo] of [[.785,'California Burrito','CALIFORNIA BURRITO'],[.30,'Domino’s Pizza','DOMINOS PIZZA']] as const){
      face.ledge(u-.065,u+.065,y+.075,y+.145,.086,'#865c41');
      face.panel(u-.065,u+.065,y+.314,y+.467,ink,'solid',.085);
      facadeMark(face,label,u,y+.389,.497,.133,.094,cream,true,logo);
      const mark=art.signs?.at(-1);
      if(mark)mark.tenantId=logo==='DOMINOS PIZZA'?'dominos-rmz-nexity':'california-burrito-rmz-nexity';
      for(const v of [u-.034,u,u+.034]){
        face.panel(v-.013,v+.013,y+.23,y+.296,'#543735','solid',.082);
        face.panel(v-.011,v+.011,y+.239,y+.289,'#d6a760','window-light',.086);
      }
    }
  }
  for(const f of [.12,.88]){
    const p=at(t(f),depth-.095),base=art.floor(...p)+.044;
    art.box(...p,.228,.119,.093,base,ink,angle);
    for(const k of [-1,0,1])art.rock(...at(t(f)+k*.069/length,depth-.095),.067,.135,base+.068,k?'#476a37':'#648342',k+1);
    art.glow(...at(t(f),.175),y+.525,1.34,2.35);
  }
  if(nandos||cafe){
    for(const f of [.163,.832]){
      const u=t(f),d=depth*.57,p=at(u,d),base=art.floor(...p)+.044;
      art.cylinder(...p,.016,.11,base,ink,8);
      art.cylinder(...p,.094,.014,base+.106,'#ad7441',14);
      for(const s of [-1,1]){
        art.cylinder(...at(u+s*.146/length,d),.059,.07,base,'#504138',10);
        art.box(...at(u+s*.196/length,d),.018,.102,.085,base+.051,ink,angle);
      }
      if(key==='paul'){
        art.cylinder(...p,.009,.308,base,ink,8);
        art.cylinder(...p,.218,.059,base+.308,'#f6eee0',10,.031);
      }
    }
  }
  yield;
}
