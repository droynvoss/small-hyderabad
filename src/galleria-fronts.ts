import { facadeMark, type Wall } from './hitec-facade';

// Positions run left to right as seen from the street, independent of ring winding.
function board(face:Wall,brand:string,x:number,y:number,w:number,h:number,back:string,depth=.13){
  const t=face.textDirection>0?x:1-x;
  const half=Math.min(t,1-t,w/face.length/2);
  face.ledge(t-half,t+half,y-h/2,y+h/2,depth,back);
  facadeMark(face,brand,t,y,half*face.length*1.81,h*.84,depth+.012,'#fff9ec');
}

function joints(face:Wall,low:number,high:number,depth:number,spacing:number){
  const n=Math.ceil(face.length/spacing);
  for(let k=1;k<n;k++)face.panel(k/n-.006/face.length,k/n+.006/face.length,low,high,'#546679','metal',depth);
}

// Galleria Punjagutta. The long blue crown wraps round the north end of
// the ship-shaped building. A recessed gallery separates it from the signs.
export function punjaguttaFront(face:Wall,y:number,main:boolean,cinema:boolean){
  const top=y+3.89;
  face.panel(0,1,y+.03,y+.69,'#234551','glass',.027);
  joints(face,y+.06,y+.69,.03,.29);
  face.ledge(0,1,y+.69,y+2.12,.079,'#a4afb4');
  joints(face,y+.69,y+2.12,.082,.46);
  for(let j=1;j<4;j++)face.panel(0,1,y+.69+j*.354,y+.697+j*.354,'#768184','metal',.084);
  face.panel(0,1,y+2.12,y+2.69,'#65757b','metal',.021);
  face.ledge(0,1,y+2.12,y+2.186,.141,'#d6d3c7');
  face.panel(0,1,y+2.19,y+2.30,'#8d9d9d','glass',.134);
  face.panel(0,1,y+2.296,y+2.308,'#e4dfc8','metal',.139);
  const n=Math.ceil(face.length/1.13);
  for(let j=0;j<n;j++)face.ledge((j+.46)/n,(j+.51)/n,y+2.18,y+2.7,.089,'#cbcabf');
  face.ledge(0,1,y+2.64,y+2.73,.129,'#eee7d2');
  face.panel(0,1,y+2.66,y+2.679,'#fee3a1','window-light',.132);
  face.panel(0,1,y+2.73,top-.07,'#295b7b','glass',.105);
  joints(face,y+2.73,top-.07,.108,.28);
  face.ledge(0,1,top-.074,top+.02,.124,'#dad7c8');
  if(cinema){
    board(face,'PVR',.42,y+1.53,1.21,.84,'#242535');
    face.ledge(.19,.71,y+.59,y+.68,.34,'#b3b5ae');
    face.panel(.2,.70,y+.60,y+.62,'#f9c37b','lamp',.346);
  }
  if(!main)return;
  board(face,'GALLERIA PUNJAGUTTA',.806,top-.633,1.83,.702,'#fffaf0',.138);
  board(face,'DECATHLON',.125,y+1.678,1.48,.425,'#faf9ee');
  board(face,'MAX',.303,y+1.678,1.10,.425,'#f2f2ec');
  board(face,'PANTALOONS',.485,y+1.678,1.54,.425,'#048779');
  board(face,'SHOPPERS STOP',.723,y+1.678,1.94,.425,'#21292c');
  board(face,'TRENDS',.125,y+1.155,1.48,.425,'#323538');
  board(face,'HAMLEYS',.303,y+1.155,1.10,.425,'#fffaf0');
  // The entry and its columns sit below the cantilever, clear of the tenant strip.
  face.ledge(.57,.94,y+.61,y+.69,.38,'#757f80');
  for(const t of [.58,.74,.93])face.ledge(t,t+.013,y-.02,y+.61,.29,'#e0ded0');
}

function lobby(face:Wall,y:number,left:number,right:number,rise:number){
  const pitch=(right-left)/6;
  for(let i=0;i<=6;i++){
    const t=left+i*pitch;
    face.panel(t-.0015,t+.0015,y+.04,y+rise,'#afbdbe','metal',.139);
    if(i===2||i===3)face.panel(t+.002,t+pitch-.002,y+.045,y+.44,'#65838a','glass',.138);
  }
  face.panel(left,right,y+.44,y+.466,'#bcc8c6','metal',.141);
  face.panel(left+2*pitch,right-2*pitch,y+.47,y+.507,'#ffe4a4','window-light',.141);
}

export function premiaFront(face:Wall,y:number){
  face.ledge(0,1,y+.63,y+1.85,.089,'#e1d7c8');
  joints(face,y+.64,y+1.85,.093,.75);
  face.panel(0,1,y+.65,y+.71,'#b37b58','metal',.095);
  face.panel(0,1,y+1.34,y+1.378,'#c79065','metal',.095);
  for(const h of [1.85,2.59]){
    face.panel(0,1,y+h,y+h+.74,'#756f68','metal',.054);
    face.ledge(0,1,y+h,y+h+.118,.148,'#f4eee3');
    face.panel(0,1,y+h+.235,y+h+.25,'#fff0ce','metal',.146);
    for(let i=0;i<14;i++){
      face.ledge(i/14,i/14+.003,y+h+.118,y+h+.236,.14,'#c2b498');
      if(i%2===0)face.ledge(i/14,i/14+.011,y+h+.1,y+h+.74,.121,'#d4cdbc');
    }
  }
  face.ledge(0,1,y+3.31,y+3.945,.104,'#e6d8c5');
  face.panel(0,1,y+3.31,y+3.355,'#c68b63','metal',.111);
  board(face,'NEXT PREMIA',.25,y+3.631,1.94,.59,'#f7eee3');
  board(face,'DECATHLON',.155,y+1.57,1.92,.41,'#143c7a');
  board(face,'LIFESTYLE',.155,y+1.056,1.92,.436,'#75523f');
  board(face,'TRENDS',.391,y+1.056,1.78,.436,'#444043');
  board(face,'MAX',.557,y+1.57,.965,.392,'#f3ece4');
  board(face,'PVR',.91,y+1.29,.94,.72,'#292228');
  face.panel(.65,.812,y+.04,y+1.785,'#324952','glass',.134);
  lobby(face,y,.65,.812,1.785);
  face.ledge(.635,.825,y+.64,y+.713,.37,'#c9b59a');
}

export function musarambaghFront(face:Wall,y:number){
  const palette=['#78828a','#d0cecb','#8c949a','#aeb4b9','#515d65'];
  for(let j=0;j<26;j++){
    const glass=j<4||j>21;
    face.panel(j/26,(j+1)/26,y+.01,y+3.31,glass?'#3e657a':palette[(j*3)%5],glass?'glass':'metal',.051);
  }
  for(const floor of [.66,1.49,2.32,3.21])face.ledge(0,1,y+floor,y+floor+.078,.107,'#e3e1d8');
  face.panel(.348,.65,y+.04,y+3.195,'#28516a','glass',.115);
  lobby(face,y,.348,.65,3.18);
  face.ledge(.326,.669,y+.56,y+.65,.39,'#c9cbca');
  board(face,'NEXT GALLERIA',.5,y+2.13,1.65,1.08,'#ebecec',.146);
  board(face,'LIFESTYLE',.242,y+2.77,1.92,.55,'#5c4742');
  board(face,'MAX',.242,y+1.944,1.92,.55,'#fffaf0');
  board(face,'TRENDS',.756,y+2.77,1.91,.55,'#3c4048');
  board(face,'DECATHLON',.756,y+1.944,1.91,.55,'#f5f8f7');
}
