import { facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import type { Ring, SiteArt } from './site-model-kit';

const ivory='#f4eee1',shadow='#354855';

function shop(f:Wall,y:number,a:number,b:number,caption:string,bg:string,ink:string){
  const m=(a+b)/2;
  f.panel(a,b,y+.015,y+.33,'#234554','glass',.018);
  f.panel(a+.012,b-.012,y+.045,y+.25,'#ecad63','window-light',.022);
  for(const t of [a,m-.049,m+.049,b])f.ledge(t-.003,t+.003,y,y+.313,.039,ivory);
  f.panel(m-.045,m+.045,y+.014,y+.305,'#193440','glass',.041);
  f.ledge(a,b,y+.302,y+.478,.071,bg);
  facadeMark(f,caption,m,y+.39,(b-a)*f.length*.92,.138,.083,ink);
  for(let k=0;k<3;k++)f.ledge(m-.058,m+.058,y-.022+.018*k,y+.018*k,.136-k*.03,'#b6a697');
}

export function shops(f:Wall,y:number,top:number,key:string){
  if(key==='meridianPlaza'){
    shop(f,y,.012,.29,'Bank of Baroda','#e8561c','#ffffff');
    shop(f,y,.3,.664,'CITY UNION BANK','#283777','#fffcec');
    shop(f,y,.675,.988,'MERIDIAN PLAZA','#414243','#eadcbf');
    f.ledge(0,1,y+.479,y+.875,.054,'#57585a');
    f.panel(.015,.985,y+.515,y+.835,'#264355','glass',.06);
    const [x,,z]=f.point(.5,y,.028);
    f.art.arch(x,z,y+.885,.69,top-y-.95,Math.atan2(f.nx,f.nz),'#1e3a46',false,'glass');
    for(const t of [.43,.5,.57])f.ledge(t-.003,t+.003,y+.89,top-.2,.047,'#636866');
    for(const t of [.088,.207,.793,.912]){
      for(const h of [.95,1.32])f.panel(t-.037,t+.037,y+h,y+h+.233,shadow,'glass');
      f.ledge(t-.063,t+.063,y+1.182,y+1.22,.083,ivory);
    }
    return;
  }
  if(key==='lalBungalowCorner'){
    shop(f,y,.003,.441,'VENKATA SAI JEWELLERS','#2c2040','#ffdc85');
    shop(f,y,.447,.751,'ASHOKA JEWELLERS','#f5ede4','#876239');
    shop(f,y,.759,.996,'FOOD JUNCTION','#c72623','#fff7ef');
    for(let j=0;j<13;j++){
      const t=j/13;
      f.panel(t,t+.076,y+.478,top-.07,shadow,'glass');
      f.ledge(t,t+.018,y+.478,top-.067,.108,'#ab6250');
      for(let k=0;k<3;k++)f.panel(t+.019,t+.074,y+.52+k*.343,y+.728+k*.343,'#eec98e','window-light',.016);
    }
    for(let k=0;k<=3;k++)f.ledge(0,1,y+.476+k*.343,y+.558+k*.343,.12,ivory);
    f.ledge(0,1,top-.093,top,.164,ivory);
    return;
  }
  shop(f,y,.006,.239,'Country Oven','#fff6ef','#c01b30');
  shop(f,y,.247,.409,'APOLLO PHARMACY','#fff9ef','#ffffff');
  shop(f,y,.416,.604,'PURANSONS','#e8d6ac','#7c2620');
  shop(f,y,.612,.79,'Ravi Raj','#efe1cc','#6b483c');
  shop(f,y,.799,.994,'Ladies Choice','#bd8a36','#fffbea');
  for(let j=0;j<5;j++){
    const a=j*.2+.017;
    f.ledge(a-.016,a,y+.482,top,.071,'#c9c4ba');
    for(let k=0;k<3;k++){
      const h=y+.493+k*.34;
      f.panel(a,a+.158,h,h+.235,k===2?shadow:'#527084','glass',.026);
      for(let l=1;l<=3;l++)f.panel(a+l*.04-.003,a+l*.04,h,h+.238,ivory,'solid',.032);
      f.ledge(a,a+.166,h+.238,h+.315,.073,k===2?'#b7aea1':'#dfdbd0');
    }
  }
  f.ledge(.015,.203,y+.563,y+.711,.082,'#292434');
  facadeMark(f,"L'OREAL",.109,y+.638,.71,.096,.09,ivory);
}

export function addOn(f:Wall,y:number,top:number){
  f.panel(0,1,y+.04,top,'#45788b','glass');
  for(let k=1;k<6;k++)f.ledge(0,1,y+k*.338,y+k*.338+.024,.036,ivory);
  f.ledge(0,1,y+.555,y+.816,.058,'#127b88');
  facadeMark(f,'YODA',.5,y+.683,.61,.139,.067,ivory);
  f.ledge(0,1,top-.238,top,.055,ivory);
  facadeMark(f,'Lal Bungalow',.5,top-.118,f.length*.937,.092,.065,shadow);
}

// The south side behind the flyover has punched windows and a small
// clerestory above the projecting cornice, with a gate down at road level.
export function venusPlaza(art:SiteArt,ring:Ring,height:number){
  const y=art.floor(77.31,-440.02)+.067,top=y+height;
  art.prism(ring,y-.121,height+.121,'#f6eee3','#ddd0be');
  roofEdge(art,ring,top,ivory,.045);
  for(const [i,f] of walls(art,ring).entries()){
    if(f.length<.33)continue;
    const n=Math.max(1,Math.round(f.length/.414));
    for(let j=0;j<n;j++){
      for(let k=0;k<5;k++){
        const t=(j+.5)/n,h=y+.094+.36*k,r=(k===4?.146:.283)/n;
        f.panel(t-r,t+r,h,h+(k===4?.127:.209),shadow,'glass');
        f.ledge(t-r-.046/n,t+r+.046/n,h+(k===4?.127:.209),h+(k===4?.15:.239),.047,'#a88d79');
        if(k<4)f.panel(t-.017/n,t+.017/n,h,h+.209,ivory,'solid',.017);
      }
    }
    for(const h of [top-.034,top-.326,y+.752])f.ledge(0,1,h,h+.047,.086,'#b29682');
    if(i===4){
      f.panel(.41,.59,y,y+.36,shadow,'glass',.073);
      f.ledge(.35,.65,y+.338,y+.454,.23,'#635449');
      facadeMark(f,'VENUS PLAZA',.5,y+.399,.82,.09,.244,ivory);
    }
  }
}
