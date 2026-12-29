import { facadeMark, type Wall } from './hitec-facade';

// Fit the channel letters to the wood panel, preserving the terminal circled cross.
export function churroltoFascia(w:Wall,y:number,height:number,depth:number,screen=false){
  const low=y-height/2,high=y+height/2;
  if(screen){
    // The Banjara Hills branch uses a perforated, weathered metal screen.
    w.ledge(.006,.994,low,high,depth,'#87492e');
    for(let i=0;i<25;i++){
      const t=.01+i*.039;
      w.panel(t,t+.037,low,high,['#9b573e','#a56148','#985535'][i%3],'solid',depth+.003);
      const rows=Math.round(4+2*Math.sin(i*.55));
      for(let j=0;j<rows;j++){
        if((i*7+j*3)%5===0)continue;
        const v=low+.017+j*.036;
        w.panel(t+.007,t+.024,v,v+.018,'#4d3024','solid',depth+.006);
      }
    }
    facadeMark(w,'Churrolto',.69,y+.081,w.length*.524,.134,depth+.018,'#fffaf2');
    facadeMark(w,'Churrolto',.109,y+.081,.12,.12,depth+.018,'#fffaf2',true,'CHURROLTO BADGE');
    return;
  }
  w.ledge(.035,.965,low,high,depth,'#bf692d');
  const count=Math.ceil(w.length/.028);
  for(let i=0;i<count;i++){
    const t=.035+i*.93/count;
    w.panel(t,t+.69/count,low,high,i%3?'#dc873c':'#e29145','solid',depth+.004);
  }
  w.ledge(.035,.965,low-.012,low,depth+.009,'#693c28');
  facadeMark(w,'Churrolto',.5,y,w.length*.81,height*.86,depth+.018,'#fffaf2');
}
