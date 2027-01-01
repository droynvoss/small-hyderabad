import { schoolSign } from './school-signs';
import { poleLight, walls, word } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

export const cream='#d6c7ac', stone='#ae9b80', rail='#656f66';
export const greens=['#74865c','#607952','#7d8a61','#627456','#819367'];

export function along(route:Ring,spacing:number,visit:(point:MapPoint,heading:number,index:number)=>void) {
  let cursor=spacing/2,index=0;
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[a,b]=route[i],dx=a-x,dz=b-z,length=Math.hypot(dx,dz);
    if(!length)continue;
    for(;cursor<length;cursor+=spacing)
      visit([x+dx*cursor/length,z+dz*cursor/length],Math.atan2(dz,dx),index++);
    cursor-=length;
  }
}

export function walk(art:SiteArt,line:Ring,width:number,top='#b6a080',offset=.128) {
  art.path(line,width,offset-.009,'#9a927e');
  art.path(line,width-.064,offset,top);
}

export function railings(art:SiteArt,line:Ring,height=.17,paint=rail) {
  for(const offset of [.047,height]){
    let previous:Point3|undefined;
    for(const [x,z] of line){
      const p:Point3=[x,art.floor(x,z)+.079+offset,z];
      if(previous)art.beam(previous,p,.020,paint);
      previous=p;
    }
  }
  along(line,.40,([x,z])=>art.cylinder(x,z,.013,height+.039,art.floor(x,z)+.066,paint,6));
}

export function bench(art:SiteArt,x:number,z:number,heading:number) {
  const a=yard(art,x,z,heading),y=a.grade(0,0)+.105;
  art.seatShade(x,z,heading,y,.295,.135);
  a.box(0,0,.295,.123,.029,y+.061,'#9d7657');
  a.box(0,.062,.295,.024,.056,y+.097,'#ae896b');
  for(const u of [-.099,.099])a.box(u,0,.027,.094,.065,y,rail);
}

export function signAt(art:SiteArt,x:number,z:number,heading:number,width:number,text:string,color='#526d66') {
  const q=yard(art,x,z,heading),y=q.grade(0,0)+.075;
  for(const side of [-1,1])q.box(width*.44*side,0,.054,.051,.42,y,rail);
  q.box(0,0,width,.047,.165,y+.31,color);
  const face=walls(art,q.rectangle(0,0,width,.047))[0];
  if(text==='JNTUH'||text==='KV CRPF BARKAS')schoolSign(face,text,y+.39,.009,1.21,.18);
  else word(face,text,.5,y+.365,Math.min(.025,width/(4.65*text.length)),'#f0ddae',false,.007,'lamp');
}

export function visitors(art:SiteArt,points:Ring) {
  const shirts=['#a36556','#948152','#6e8b8f','#8b796d','#b6966b','#587e74'];
  for(const [i,[x,z]] of points.entries()){
    const q=yard(art,x,z,i*2.4),y=q.grade(0,0)+.112;
    q.box(0,0,.037,.028,.070,y+.039,shirts[i%shirts.length]);
    q.box(.009,0,.014,.023,.047,y,'#585852');
    q.box(-.009,.004,.012,.022,.052,y,'#545651');
    art.ellipsoid(x,z,y+.122,.014,.016,.013,'#b48c70');
  }
}

export function litWalk(art:SiteArt,route:Ring,spacing:number,side:number) {
  along(route,spacing,([x,z],heading)=>poleLight(art,x-Math.sin(heading)*side,z+Math.cos(heading)*side,.44));
}
