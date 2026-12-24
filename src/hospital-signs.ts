import { facadeMark, type Wall } from './hitec-facade';

// Limit both dimensions to the available fascia. Keep the backing and the
// transparent artwork on the same projecting frame, clear of fins and trim.
export function hospitalBadge(face:Wall,caption:string,t:number,y:number,width:number,height:number,
  depth:number,background='#fffcf4',logo=caption){
  const w=Math.min(width,face.length*2*Math.min(t,1-t)*.96);
  const half=w*.5/face.length;
  const dark=background!=='#fffcf4';
  face.ledge(t-half,t+half,y-height*.5,y+height*.5,depth,background);
  face.panel(t-half,t+half,y-height*.5,y+height*.5,background,'floodlit',depth+.002);
  facadeMark(face,caption,t,y,w*.94,height*.91,depth+.011,dark?'#fffaf1':'#1b4563',true,logo);
}

// Apollo's torch is a portrait mark. Keep the name alongside the emblem on
// long fascias rather than shrinking the emblem into a line of lettering.
export function apolloBoard(face:Wall,t:number,y:number,width:number,height:number,depth:number){
  const w=Math.min(width,face.length*2*Math.min(t,1-t)*.95);
  const half=w*.5/face.length,dx=face.textDirection/face.length;
  const h=Math.min(height,w*.31);
  face.ledge(t-half,t+half,y-h*.5,y+h*.5,depth,'#f6f1dd');
  face.panel(t-half,t+half,y-h*.5,y+h*.5,'#f6f1dd','floodlit',depth+.002);
  facadeMark(face,'APOLLO',t+dx*(-w*.47+h*.45),y,h*.84,h*.92,depth+.011,'#145065',true,'APOLLO HOSPITALS');
  facadeMark(face,'APOLLO HOSPITALS',t+dx*h*.46,y,w*.936-h*.93,h*.67,depth+.011,'#16505b',true,null);
}
