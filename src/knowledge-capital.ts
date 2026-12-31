import { facadeMark, type Wall } from './hitec-facade';

// Sattva describes five stilt levels, a perimeter colonnade and perforated
// concrete on Blocks I and III. Block II has open horizontal strips.
// https://sattvagroup.com/commercial/sattva-knowledge-capital/
export function knowledgeParking(face:Wall,ground:number,office:number,screen:boolean,entry:boolean){
  const pitch=(office-ground)/5,cream='#dedccf';
  const count=Math.ceil(face.length/.81);
  for(let i=0;i<5;i++){
    const y=ground+i*pitch;
    face.panel(0,1,y,y+pitch,'#394d51','metal',.017);
    face.ledge(0,1,y+pitch-.059,y+pitch,.118,cream);
    if(i===0){
      for(let j=0;j<count;j++){
        const t=(j+.5)/count,d=.036/face.length;
        if(entry&&Math.abs(t-.5)*face.length<1.26)continue;
        face.ledge(t-d,t+d,y,y+pitch-.059,.102,cream);
      }
    }else if(screen){
      const n=Math.ceil(face.length/.154);
      face.panel(0,1,y+pitch*.38,y+pitch*.49,cream,'solid',.068);
      for(let j=0;j<n;j++){
        const w=(i+j)%3===0?.41:.23;
        face.panel((j+w)/n,(j+1-w)/n,y-.001,y+pitch-.058,cream,'solid',.073);
      }
    }else{
      for(let j=1;j<=3;j++)face.panel(0,1,y+pitch*j*.19,y+pitch*j*.19+.026,'#aab4b4','metal',.072);
    }
  }
}

export function knowledgeMark(face:Wall,title:string,top:number){
  const width=Math.min(face.length*.77,3.14),d=width*.5/face.length;
  const y=top-.284;
  face.ledge(.5-d,.5+d,y-.216,y+.216,.148,'#f2f1ea');
  facadeMark(face,'SATTVA',.5-face.textDirection*d*.39,y,width*.535,.337,.159,'#174469');
  facadeMark(face,title,.5+face.textDirection*d*.564,y,width*.326,.211,.159,'#234965',true,null);
}
