import type {Point3,SiteArt} from './site-model-kit';

const iron='#2d4040',brass='#c4964e',stone='#cbb69c',granite='#935c47';
const paving=.032;

// The seat faces the road (local -Z). Sink the feet through the paving
// while keeping the stone slabs level across the slope of the verge.
export function bundBench(art:SiteArt,x:number,z:number,angle:number,y=art.floor(x,z)+paving){
  const c=Math.cos(angle),s=Math.sin(angle);
  const slab=(u:number,v:number,w:number,d:number,h:number,base:number,color:string)=>
    art.box(x+u*c-v*s,z+u*s+v*c,w,d,h,y+base,color,-angle);
  for(const u of [-.106,.106]){
    slab(u,0,.034,.078,.066,-.03,granite);
    slab(u,.036,.025,.025,.071,.036,granite);
    slab(u,-.003,.026,.074,.013,.053,stone);
  }
  slab(0,-.012,.30,.076,.017,.036,stone);
  slab(0,.026,.292,.016,.033,.073,stone);
  slab(0,.032,.30,.032,.012,.103,granite);
}

// Twin pendant lanterns. Both shades use the existing emissive batch
// and share a single light on the pavement.
export function bundLamp(art:SiteArt,x:number,z:number,angle:number){
  const c=Math.cos(angle),s=Math.sin(angle),y=art.floor(x,z)+paving;
  const point=(u:number,h:number):Point3=>[x+u*c,y+h,z+u*s];
  art.profile(x,z,y,[[.041,-.03],[.041,.028],[.029,.045],[.024,.133],
    [.014,.151],[.01,.63],[.017,.65],[0,.695]],iron,6);
  art.cylinder(x,z,.028,.014,y+.124,brass,6);
  for(const side of [-1,1]){
    const u=side*.119;
    const bend=point(u*.7,.637),hook=point(u,.619);
    art.beam(point(0,.603),bend,.013,iron);
    art.beam(bend,hook,.013,iron);
    art.beam(hook,point(u,.588),.011,iron);
    art.beam(point(0,.554),point(u*.56,.63),.009,iron);
    const [a,,b]=hook;
    art.profile(a,b,y,[[.041,.564],[.037,.576],[.009,.59],[0,.591]],iron,6);
    art.cylinder(a,b,.021,.052,y+.512,'#ffdf9f',6,.034,'lamp');
    art.cylinder(a,b,.009,.017,y+.495,brass,6,.024);
  }
  art.glow(x,z,y+.525,1.65,2.4);
}
