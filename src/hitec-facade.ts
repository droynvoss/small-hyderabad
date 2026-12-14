import { exterior, frame, type Point3, type Ring, type SiteArt } from './site-model-kit';

export type Wall = ReturnType<typeof walls>[number];

export function walls(art:SiteArt,outline:Ring,inward=false) {
  const ring=exterior(outline);
  const sign=(inward?-1:1)*Math.sign(ring.reduce((area,[x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length];
    return area+(x-ring[0][0])*(v-ring[0][1])-(z-ring[0][1])*(u-ring[0][0]);
  },0));
  return ring.map(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length];
    const length=Math.hypot(u-x,v-z);
    const nx=(v-z)/length*sign,nz=(x-u)/length*sign;
    const point=(t:number,y:number,offset=0):Point3=>[x+(u-x)*t+nx*offset,y,z+(v-z)*t+nz*offset];
    const panel=(start:number,end:number,low:number,high:number,color:string,
      finish:'solid'|'glass'|'metal'|'lamp'|'window-light'='solid',depth=.012)=>{
      if(end<=start||high<=low)return;
      const face=[point(start,low,depth),point(start,high,depth),point(end,high,depth),point(end,low,depth)];
      art.surface(sign>0?face:face.reverse(),color,finish);
    };
    const ledge=(start:number,end:number,low:number,high:number,depth:number,color:string)=>{
      if(end<=start||high<=low)return;
      const a=point(start,low),b=point(start,high),c=point(end,high),d=point(end,low);
      const outerA=point(start,low,depth),outerB=point(start,high,depth);
      const outerC=point(end,high,depth),outerD=point(end,low,depth);
      const front=[outerA,outerB,outerC,outerD];
      art.surfaces([
        sign>0?front:front.reverse(),[b,outerB,outerC,c],[a,d,outerD,outerA],
        [a,outerA,outerB,b],[d,c,outerC,outerD],
      ],color);
    };
    return {length,nx,nz,textDirection:-sign,point,panel,ledge};
  }).filter(face=>face.length>.035);
}

export function edgeFacing(faces:Wall[],dx:number,dz:number) {
  return faces.reduce((best,face)=>{
    const score=(edge:Wall)=>Math.max(0,edge.nx*dx+edge.nz*dz)*edge.length;
    return score(face)>score(best)?face:best;
  });
}

export const letters:Record<string,string[]>={
  B:['110','101','110','101','110'], F:['111','100','110','100','100'],
  G:['011','100','101','101','011'], J:['011','001','001','101','010'],
  M:['101','111','111','101','101'], U:['101','101','101','101','111'],
  X:['101','101','010','101','101'], Y:['101','101','010','010','010'],
  Z:['111','001','010','100','111'], '5':['111','100','110','001','110'],
  A:['010','101','111','101','101'], C:['011','100','100','100','011'],
  D:['110','101','101','101','110'], E:['111','100','110','100','111'],
  H:['101','101','111','101','101'], I:['111','010','010','010','111'],
  K:['101','110','100','110','101'], L:['100','100','100','100','111'],
  N:['101','111','111','111','101'], O:['010','101','101','101','010'],
  P:['110','101','110','100','100'], Q:['010','101','101','111','011'], R:['110','101','110','101','101'],
  S:['011','100','010','001','110'], T:['111','010','010','010','010'],
  V:['101','101','101','101','010'], W:['101','101','111','111','101'],
  '0':['111','101','101','101','111'],
  '1':['010','110','010','010','111'], '7':['111','001','010','010','010'],
  '2':['110','001','010','100','111'], '3':['110','001','010','001','110'],
  '4':['101','101','111','001','001'],
  '8':['111','101','111','101','111'], '9':['111','101','111','001','111'],
  '-':['000','000','111','000','000'], '&':['010','101','010','101','011'], '!':['010','010','010','000','010'], ' ':['000','000','000','000','000'],
};

export function word(face:Wall,caption:string,t:number,y:number,cell:number,color:string,vertical=false,depth=.024,finish:'solid'|'lamp'='solid') {
  const count=caption.length*4-1;
  for(const [i,ch] of [...caption].entries()){
    for(const [row,line] of (letters[ch]??letters[' ']).entries())for(const [col,pixel] of [...line].entries()){
      if(pixel==='0')continue;
      const along=i*4+col-(count-1)/2;
      const center=t+(vertical?row-2:along)*face.textDirection*cell/face.length;
      const height=y+(vertical?along:2-row)*cell;
      const half=cell*.50;
      face.panel(center-half/face.length,center+half/face.length,height-half,height+half,color,finish,depth);
    }
  }
}

export function roofEdge(art:SiteArt,outline:Ring,top:number,color:string,width=.075) {
  const ring=exterior(outline);
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
    art.beam([x,top,z],[u,top,v],width,color);
  }
}

export function equipment(art:SiteArt, f:ReturnType<typeof frame>,u:number,v:number,w:number,d:number,y:number,h=.19) {
  art.box(...f.at(u,v),w,d,h,y,'#9c9e95',f.angle);
  art.box(...f.at(u,v),w*.9,d*.83,.026,y+h,'#626e70',f.angle,'metal');
  const count=Math.max(4,Math.round(w/.19));
  for(let i=0;i<count;i++){
    art.box(...f.at(u+w*(i+.5-count/2)/count,v),.038,d*.82,.029,y+h+.026,'#afb0a4',f.angle,'metal');
  }
}

export function poleLight(art:SiteArt,x:number,z:number,h=.55) {
  const low=art.floor(x,z);
  art.cylinder(x,z,.027,h,low,'#727971',7,.019);
  art.lamp(x,z,low+h);
}
