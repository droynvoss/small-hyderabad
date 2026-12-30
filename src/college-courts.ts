import type { Yard } from './heritage-district-kit';
import { oval, type SiteArt } from './site-model-kit';
const paint='#fcf0cc',iron='#375458';

function lines(art:SiteArt,q:Yard,w:number,d:number){
  const loop=q.rectangle(0,0,w,d);
  art.path([...loop,loop[0]],.021,.079,paint);
  art.path([q.at(-w/2,0),q.at(w/2,0)],.021,.079,paint);
}

export function basketball(art:SiteArt,court:Yard,width=1.979,length=3.141,blue=false){
  art.grade(court.rectangle(0,0,width,length),.058,blue?'#c07051':'#427992');
  art.grade(court.rectangle(0,0,1.524,2.76),.065,blue?'#346489':'#d08257');
  lines(art,court,1.52,2.76);
  art.grade(oval(...court.at(0,0),.202,.202,20),.074,blue?'#b35d49':'#4d7e99');
  for(const side of [-1,1]){
    art.grade(court.rectangle(0,side*1.114,.476,.531),.068,blue?'#ba5d45':'#426c8d');
    const v=side*1.472,y=court.grade(0,v)+.072;
    art.cylinder(...court.at(0,v),.016,.35,y,iron,7);
    court.box(0,v-.04*side,.189,.02,.109,y+.271,paint);
    art.cylinder(...court.at(0,v-.096*side),.039,.013,y+.271,'#ae432c',10);
    const arc=Array.from({length:19},(_,i)=>court.at(.655*Math.cos(i*Math.PI/18),side*(1.27-.654*Math.sin(i*Math.PI/18))));
    art.path(arc,.018,.081,paint);
  }
}

export function volleyball(art:SiteArt,volley:Yard){
  art.grade(volley.rectangle(0,0,1.972,2.846),.06,'#b76c49');
  lines(art,volley,1.12,2.13);
  for(const dir of [-1,1]){
    art.path([volley.at(-.56,dir*.31),volley.at(.56,dir*.31)],.02,.082,paint);
    art.cylinder(...volley.at(dir*.679,0),.016,.284,volley.grade(dir*.679,0)+.06,iron,8);
  }
  const y=volley.grade(0,0);
  for(let n=0;n<5;n++)volley.box(0,0,1.344,.008,.009,y+.232+n*.024,n===4?paint:iron);
  for(let n=-11;n<=11;n++)volley.box(.056*n,0,.008,.008,.099,y+.232,iron);
}

export function football(art:SiteArt,field:Yard,width=4.265,length=6.57,color='#d1ad76'){
  const w=Math.min(width-.16,3.742),d=Math.min(length-.34,5.951);
  art.grade(field.rectangle(0,0,width,length),.059,color);
  lines(art,field,w,d);
  const circle=oval(...field.at(0,0),.53,.53,24);
  art.path([...circle,circle[0]],.018,.08,paint);
  for(const dir of [-1,1]){
    const z=dir*d/2;
    art.path([field.at(-.99,z),field.at(-.99,z-dir*.76),field.at(.99,z-dir*.76),field.at(.99,z)],.022,.08,paint);
    const g=field.grade(0,z)+.059;
    for(const u of [-.364,.364]){
      field.box(u,z,.022,.022,.25,g,paint);
      art.beam(field.point(u,z,g+.242),field.point(u,z+dir*.172,g),.013,iron);
    }
    field.box(0,z,.75,.023,.022,g+.24,paint);
    for(let u=-4;u<=4;u++)art.beam(field.point(u*.078,z,g+.239),field.point(u*.078,z+dir*.17,g),.006,'#e3d7be');
  }
}
