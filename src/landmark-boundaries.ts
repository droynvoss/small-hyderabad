import type { MapPoint } from './transit-data';
import type { Ring, SiteArt } from './site-model-kit';

type Frontage = { masonry:string; cap:string; iron:string;base:number; rail:number; pitch:number; picketSpacing?:number; ornament?:string };

export const copingWidth=.071;

// Runs follow the compound line. Breaks between adjacent runs are intentional openings.
export function* buildFrontage(art:SiteArt,runs:Ring[],finish:Frontage) {
  if(import.meta.env.SSR)art.audit?.boundaries.push(...runs);
  let built=0;
  for(const points of runs)for(let edge=1;edge<points.length;edge++){
    const [x,z]=points[edge-1],[a,b]=points[edge];
    const length=Math.hypot(a-x,b-z);
    if(length<.02)continue;
    const heading=Math.atan2(b-z,a-x),nx=(b-z)/length*.038,nz=(x-a)/length*.038;
    const point=(f:number):MapPoint=>[x+(a-x)*f,z+(b-z)*f];
    const panels=Math.max(1,Math.ceil(length/finish.pitch));
    for(let i=0;i<panels;i++){
      if(++built%32===0)yield;
      const [u,v]=point(i/panels),[p,q]=point((i+1)/panels);
      const y=art.floor(u,v)-.024,h=art.floor(p,q)-.024,top=finish.base;
      for(const side of [-1,1]){
        const face:[number,number,number][]=[
          [u+side*nx,y,v+side*nz],[p+side*nx,h,q+side*nz],
          [p+side*nx,h+top,q+side*nz],[u+side*nx,y+top,v+side*nz],
        ];
        art.surface(side>0?face:face.reverse(),finish.masonry);
      }
      art.beam([u,y+top,v],[p,h+top,q],copingWidth,finish.cap);
      if(finish.rail){
        for(const lift of [top+.045,top+finish.rail])art.beam([u,y+lift,v],[p,h+lift,q],.014,finish.iron);
        const picks=Math.max(1,Math.round(length/panels/(finish.picketSpacing??.034)));
        for(let k=1;k<picks;k++){
          const t=k/picks,[m,n]=point((i+t)/panels);
          const low=(1-t)*y+t*h+top,high=low+finish.rail;
          // Two-sided iron strips keep long runs of railings light enough to batch with the wall.
          const sx=(a-x)/length*.005,sz=(b-z)/length*.005;
          art.surface([[m-sx,low,n-sz],[m+sx,low,n+sz],[m+sx,high,n+sz],[m-sx,high,n-sz]],finish.iron);
          if(finish.ornament){
            const spread=.017/length,slope=(h-y)/panels;
            const [left,lz]=point((i+t)/panels-spread),[right,rz]=point((i+t)/panels+spread);
            const band=high-.047,depth=.011;
            art.surface([[left,band-slope*spread,lz],[m,band-depth,n],[right,band+slope*spread,rz],
              [m,band+depth,n]],finish.ornament);
            art.surface([[m-sx,high,n-sz],[m+sx,high,n+sz],[m,high+.019,n]],finish.iron);
          }
        }
      }
      art.box(u,v,.103,.106,top+finish.rail+.044,y,finish.masonry,heading);
      art.box(u,v,.127,.127,.024,y+top+finish.rail+.034,finish.cap,heading);
    }
    if(edge===points.length-1){
      const y=art.floor(a,b)-.024;
      art.box(a,b,.104,.106,finish.base+finish.rail+.042,y,finish.masonry,heading);
      art.box(a,b,.127,.127,.024,y+finish.base+finish.rail+.034,finish.cap,heading);
    }
  }
}
