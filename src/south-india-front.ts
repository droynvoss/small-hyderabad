import { facadeMark, type Wall } from './hitec-facade';

// Both shops have a narrow street end and a much longer return. Choose
// the street normal directly, without weighting by the length of a wall.
export function southIndiaFront(faces:Wall[],dx:number,dz:number){
  return faces.reduce((a,b)=>b.nx*dx+b.nz*dz>a.nx*dx+a.nz*dz?b:a);
}

export function southIndiaStore(front:Wall,base:number,top:number){
  const h=top-base,w=front.length;
  const signY=base+h*.77;
  front.ledge(.008,.992,base+.025,top,.079,'#d6c1a6');
  front.panel(.034,.966,base+.06,top-.055,'#344552','glass',.087);
  for(let i=0;i<8;i++){
    const t=.04+i*.115;
    front.panel(t+.006,t+.108,base+.095,base+.52,i===3||i===4?'#eedab0':'#627e89','glass',.104);
    front.ledge(t,t+.008,base+.06,base+.55,.118,'#dcb989');
    front.ledge(t,t+.008,base+.68,base+h*.54,.111,'#b0a994');
  }
  front.ledge(.038,.962,base+.54,base+.61,.225,'#d5b783');
  front.ledge(.03,.97,base+.61,base+.69,.12,'#331e32');
  for(const t of [.05,.24,.70,.89])front.ledge(t,t+.06,base+.70,top-.04,.12,'#a88c62');
  front.ledge(.045,.955,base+h*.54,top-.05,.139,'#fff4de');
  facadeMark(front,'SOUTH INDIA SHOPPING MALL',.5,signY,w*.77,h*.412,.154,'#122744');
  for(const t of [.13,.87]){
    const [x,,z]=front.point(t,0,.18);
    front.art.lamp(x,z,base+.51);
  }
}
