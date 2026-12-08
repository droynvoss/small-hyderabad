import { yard } from './heritage-district-kit';
import type { Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

type BoundaryStyle = {
  wall: string;
  cap: string;
  metal: string;
  plinth: number;
  height: number;
  post?: string;
  postPitch?: number;
  picketPitch?: number;
  diamond?: boolean;
};

export const gardenIron:BoundaryStyle={
  wall:'#99927e',cap:'#c1b69d',metal:'#58655c',plinth:.087,height:.219,postPitch:.67,picketPitch:.075,
};
export const auditoriumIron:BoundaryStyle={
  wall:'#b2a18c',cap:'#d0c1ad',metal:'#5b6560',plinth:.152,height:.254,post:'#a87061',postPitch:.61,
  picketPitch:.080,diamond:true,
};
export const hospitalIron:BoundaryStyle={
  wall:'#a29984',cap:'#c4b9a1',metal:'#515a52',plinth:.112,height:.244,post:'#c5b89e',postPitch:.74,
  picketPitch:.092,diamond:true,
};

type Grade=(x:number,z:number)=>number;

export function* ironBoundary(art:SiteArt,lines:Ring[],style:BoundaryStyle,grade:Grade=art.floor) {
  for(const line of lines){
    for(const [index,b] of line.slice(1).entries()){
      const a=line[index],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
      if(length<.05)continue;
      const spanCount=Math.ceil(length/(style.postPitch??.72)),width=length/spanCount;
      const unitX=dx/length,unitZ=dz/length,turn=Math.atan2(dz,dx);
      for(let i=0;i<spanCount;i++){
        const x=a[0]+unitX*(i+.5)*width,z=a[1]+unitZ*(i+.5)*width;
        const q=yard(art,x,z,turn);
        const left=q.at(-width*.5,0),right=q.at(width*.5,0);
        const low=grade(...left),high=grade(...right);
        const level=(u:number)=>low+(high-low)*(u/width+.5);
        const rail=(h:number,thickness:number,colour:string)=>{
          art.beam(q.point(-width*.5,0,low+h),q.point(width*.5,0,high+h),thickness,colour);
        };
        if(style.plinth>0){
          const top=style.plinth;
          for(const s of [-1,1])art.surface([
            q.point(-width*.5,s*.047,low-.048),q.point(width*.5,s*.047,high-.048),
            q.point(width*.5,s*.047,high+top),q.point(-width*.5,s*.047,low+top),
          ],style.wall);
          art.surface([q.point(-width*.5,-.051,low+top),q.point(width*.5,-.051,high+top),
            q.point(width*.5,.051,high+top),q.point(-width*.5,.051,low+top)],style.cap);
          rail(top,.023,style.cap);
        }
        rail(style.plinth+.037,.020,style.metal);
        rail(style.height-.031,.021,style.metal);
        const pickets=Math.floor(width/(style.picketPitch??.086));
        for(let p=1;p<=pickets;p++){
          const u=(p/(pickets+1)-.5)*width,base=level(u);
          q.box(u,0,.012,.014,style.height-style.plinth-.013,base+style.plinth,style.metal);
          if(style.diamond&&p%2===0){
            const middle=base+style.plinth+(style.height-style.plinth)*.53;
            const diamond=[q.point(u-.033,0,middle),q.point(u,0,middle+.034),q.point(u+.033,0,middle),q.point(u,0,middle-.034)];
            for(let j=0;j<diamond.length;j++)art.beam(diamond[j],diamond[(j+1)%diamond.length],.009,style.metal);
          }
        }
        const pier=style.post ? .079:.035;
        q.box(-width*.5,0,pier,pier,style.height+.027,low-.03,style.post??style.metal);
        if(i===spanCount-1&&index===line.length-2)
          q.box(width*.5,0,pier,pier,style.height+.027,high-.03,style.post??style.metal);
        if((i+1)%6===0)yield;
      }
      yield;
    }
  }
}

export function boundaryPier(art:SiteArt,point:MapPoint,angle:number,height:number,color:string,cap:string) {
  const [x,z]=point,y=art.floor(x,z);
  art.box(x,z,.19,.19,height,y-.037,color,-angle);
  art.box(x,z,.237,.222,.039,y+height-.060,cap,-angle);
  art.box(x,z,.232,.232,.041,y,color,-angle);
}
