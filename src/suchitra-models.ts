import {at,grounds,suburbanBlock,type Plot} from './bowenpally-models';
import {walls,roofEdge,facadeMark} from './hitec-facade';
import type {Ring,SiteArt} from './site-model-kit';
import {suchitraBlocks,type SuchitraBlock,type SuchitraKey} from './suchitra-places';
import survey from './suchitra-plans.json';

const plans=survey as unknown as Record<SuchitraBlock,Plot>;
const trim='#faf1de',glass='#254351';
const houses:Partial<Record<SuchitraBlock,[string,string,number]>>={
  casa:['#e2d2ba','#776050',5],vinayaka:['#e3bf96','#954935',5],enclave:['#e8d7b4','#597066',4],
  star:['#ccbeab','#905f52',4],bethi:['#f3d6ac','#796452',4],gurukula:['#dfd5c1','#706153',5],
  sagar:['#edcfb1','#975344',5],homes:['#f4dfc0','#7d543c',5],vmb:['#e9d6ad','#5e745e',4],
  balaji:['#ced5cf','#527176',5],corona:['#f2d3b6','#a85634',5],
};
const frontages:Partial<Record<SuchitraBlock,[string,string,string]>>={
  ls:['LS FUNCTION HALL','#f0d4ad','#7d3d2d'],industrial:['INDUSTRIAL CAFÉ','#edc381','#543b34'],
  eenadu:['EENADU','#dfd9c6','#096698'],samrat:['SAMRAT GARDEN','#efd2ac','#235754'],
  limpio:['LIMPIO PROJECTS','#d3d5ca','#305273'],community:['COMMUNITY HALL','#e8c38b','#9e4934'],
  yms:['YMS FUNCTION HALL','#ece4d2','#814337'],nandini:['NANDINI MEDICAL','#d8decf','#146152'],
  hanuman:['','#eec483','#aa4123'],mohammedia:['','#e3e5d3','#23715e'],
};

function* individual(art:SiteArt,k:SuchitraBlock){
  const p=plans[k],h=suchitraBlocks[k].height,house=houses[k];
  if(house){yield* suburbanBlock(art,p,h,house);return;}
  const [name,body,accent]=frontages[k]!;
  const faces=walls(art,p.shell),f=faces[p.front],turn=Math.atan2(f.nx,f.nz);
  const y=art.floor(...at(f,.5)),top=y+h;
  grounds(art,p,f,accent,true);
  yield;
  const base=Math.min(...p.shell.map(pt=>art.floor(...pt)))-.05;
  art.prism(p.shell,base,top-base,body,'#c8bbab');
  roofEdge(art,p.shell,top+.004,trim,.058);
  const hall=['samrat','community','ls','yms'].includes(k);
  for(const w of faces){
    if(w.length<.29)continue;
    w.ledge(0,1,top-.075,top-.022,.038,accent);
    const n=Math.max(1,Math.round(w.length/(hall?.66:.417)));
    for(let j=0;j<n;j++){
      const a=(j+.15)/n,b=(j+.85)/n;
      if(w!==f||name&&k!=='eenadu'){
        w.panel(a,b,top-.296,top-.13,glass,'glass');
        w.ledge(a-.021/n,b+.021/n,top-.143,top-.118,.045,trim);
      }
      if(w===f)continue;
      if(hall||k==='limpio')w.ledge(j/n,(j+.088)/n,y+.03,top-.075,.031,trim);
      else if(name)for(let i=0;i<(h>1?2:1);i++){
        w.panel(a,b,y+.121+i*.331,y+.307+i*.331,glass,'glass');
        w.ledge(a,b,y+.111+i*.331,y+.125+i*.331,.025,trim);
      }
    }
  }
  if(!name){
    const mosque=k==='mohammedia';
    for(let j=0;j<3;j++){
      const t=.2+.3*j;
      if(mosque)art.arch(...at(f,t,.017),y+.058,f.length*.224,.608,turn,glass,true,'glass');
      else f.panel(t-.104,t+.104,y+.064,y+.582,'#60392c');
      f.ledge(t-.14,t-.113,y+.049,y+.619,.049,trim);
    }
    f.ledge(.028,.972,y+.616,y+.691,.108,accent);
    for(const t of [.09,.91]){
      const pt=at(f,t,-.146);
      if(mosque){
        art.cylinder(...pt,.092,.591,top,trim,10,.067);
        for(const d of [.131,.431,.535])art.cylinder(...pt,.109,.041,top+d,accent,10);
        art.dome(...pt,.084,.148,top+.59,accent);
      }else for(let i=0;i<5;i++){
        const d=.237-.034*i;
        art.box(...pt,d,d,.058,top+.058*i,i%2?accent:trim,turn);
      }
    }
    if(mosque)art.dome(...p.core,.328,.361,top,trim);
    else for(let i=0;i<7;i++){
      const size=.58-i*.065;
      art.box(...p.core,size,size,.078,top+i*.078,i%2?accent:'#e79740',turn);
      art.box(...p.core,size+.056,size+.056,.019,top+i*.078,trim,turn);
    }
    art.cylinder(...p.core,.038,.157,top+(mosque?.353:.54),'#e9b447',8,.006);
    f.ledge(.364,.636,y+.019,y+.059,.152,trim);
    return;
  }
  const span=Math.min(f.length*.76,hall?2.24:1.58),half=span/(2*f.length);
  f.ledge(.5-half,.5+half,y+.038,y+.061,.136,trim);
  f.panel(.5-half,.5+half,y+.061,y+.427,glass,'glass',.016);
  for(let j=0;j<=6;j++){
    const t=.5-half+j*half/3;
    f.ledge(t-.009,t+.009,y+.061,y+.427,.037,trim);
  }
  f.ledge(.5-half,.5+half,y+.417,y+.447,.145,accent);
  if(k==='eenadu'){
    f.panel(.037,.963,y+.723,top-.123,glass,'glass');
    for(let j=1;j<7;j++)f.ledge(j/7-.008,j/7+.008,y+.721,top-.123,.021,trim);
  }
  const signY=k==='eenadu'?y+.584:y+.519;
  const signH=k==='eenadu'?.223:.146;
  f.ledge(.5-half,.5+half,signY-signH*.5,signY+signH*.5,.048,k==='eenadu'?'#fffef8':accent);
  facadeMark(f,name,.5,signY,Math.min(span*.93,1.61),signH*.82,.061,trim);
  if(k==='industrial'||k==='nandini'){
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const t=.5+side*half*.649,lo=y+.104+.086*i;
      f.ledge(t-.294*half,t+.294*half,lo,lo+.015,.052,trim);
      for(let j=-1;j<=1;j++){
        const a=t+j*half*.18;
        f.ledge(a-half*.049,a+half*.049,lo+.016,lo+.063,.04,['#c77652','#f7deb4','#9dbf9b'][j+1]);
      }
    }
  }else if(k==='limpio'){
    for(const t of [.158,.842]){
      f.panel(t-.104,t+.104,y+.04,y+.583,'#616c71');
      for(let i=1;i<11;i++)f.ledge(t-.104,t+.104,y+.049*i,y+.049*i+.007,.024,'#aab4b2');
      f.ledge(t-.115,t+.115,y+.585,y+.616,.162,accent);
    }
  }else if(hall){
    for(const t of [.5-half,.5+half])art.cylinder(...at(f,t,.089),.042,.38,y+.044,trim,8);
    for(let j=0;j<8;j++){
      const t=.5-half+half*(2*j+1)/8;
      f.panel(t-.009,t+.009,y+.403,y+.414,'#ffe8af','lamp',.147);
    }
  }
  if(k==='yms'){
    // The two solar banks stand on continuous low steel frames.
    for(const d of [1.94,4.84]){
      art.box(...at(f,.57,-d),6.27,2.18,.067,top,'#434e57',turn);
      for(let i=-6;i<=6;i++)for(let j=-2;j<=2;j++)
        art.box(...at(f,.57+i*.051,-d+j*.424),.463,.402,.018,top+.067,'#204765',turn);
    }
  }else if(!hall){
    art.box(...p.core,.312,.325,.123,top,body,turn);
    art.cylinder(...p.core,.091,.101,top+.123,'#414d52',10);
  }
}

function* silverSprings(art:SiteArt){
  const {bounds,towers,cores,trees,fronts}=survey.silver as unknown as {
    bounds:Ring;towers:Ring[];cores:Ring;trees:Ring;fronts:number[];
  };
  const edges=walls(art,bounds);
  for(const [i,f] of edges.entries()){
    const n=Math.ceil(f.length/.82);
    for(let j=0;j<n;j++){
      if(i===0&&j>=6&&j<=7)continue;
      const a=j/n,b=(j+1)/n,y=art.floor(...at(f,(a+b)/2));
      f.ledge(a,b,y-.054,y+.076,.041,'#d2b190');
      f.ledge(a,b,y+.096,y+.119,.028,'#354441');
      f.ledge(a,b,y+.148,y+.159,.028,'#354441');
      art.box(...at(f,a),.06,.06,.214,y-.037,trim);
    }
  }
  const gate=edges[0],low=art.floor(...at(gate,7/13));
  for(const t of [6/13,8/13])art.box(...at(gate,t),.116,.116,.422,low,trim);
  gate.ledge(6/13,8/13,low+.39,low+.564,.111,'#324f4b');
  facadeMark(gate,'SILVER SPRINGS',7/13,low+.475,1.22,.105,.125,trim);
  for(const [i,p] of trees.entries())art.tree(...p,.421+i%4*.078,['#48713e','#707e31','#34714b'][i%3],false,'canopy');
  yield;
  for(const [i,shell] of towers.entries()){
    const core=cores[i];
    yield* suburbanBlock(art,{shell,core,front:fronts[i]},1.83,
      [i%2?'#e6d4bb':'#ebd7c4',i%2?'#ac6345':'#8a6451',5]);
    yield;
  }
}

export const suchitraBuilders={
  ...Object.fromEntries((Object.keys(suchitraBlocks) as SuchitraBlock[]).map(k=>
    ['suchitra:'+k,(art:SiteArt)=>individual(art,k)])),
  'suchitra:silver':silverSprings,
} as Record<SuchitraKey,(art:SiteArt)=>Generator>;
