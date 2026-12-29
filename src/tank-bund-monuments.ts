import { bundPaving, bundPlinths } from './memorial-measurements';
import { bronzeFigure } from './rajiv-bronze';
import type { Point3, SiteArt } from './site-model-kit';

export function bundMonument(art:SiteArt,pose:'kaka'|'papanna'|'bapuji',x:number,z:number,angle:number){
  const mounted=pose==='papanna',stone=pose==='kaka'?'#776152':'#655650';
  const s=Math.sin(angle),c=Math.cos(angle),y=art.floor(x,z)+bundPaving;
  const at=(u:number,v:number,h:number):Point3=>[x+c*u+s*v,y+h,z-s*u+c*v];
  const {width:w,depth:d,plinth}=bundPlinths[pose];
  const step=.033;
  for(let i=0;i<3;i++)art.box(x,z,w+.23-i*.078,d+.23-i*.078,step,y+i*step,'#ded0b6',angle);
  art.box(x,z,w-.07,d-.07,plinth-3*step-.046,y+3*step,stone,angle);
  art.box(x,z,w,d,.03,y+plinth-.046,'#b69d7c',angle);
  art.box(x,z,w-.024,d-.024,.016,y+plinth-.016,'#4f4842',angle);
  const plateHeight=(plinth-3*step-.046)*.65,mid=(plinth-.046+3*step)/2;
  const [a,b,k]=at(0,d/2-.031,mid-plateHeight/2);
  art.box(a,k,w*.62,.012,plateHeight,b,'#a7864c',angle);
  for(let i=-1;i<=1;i++){
    const [u,h,v]=at(0,d/2-.024,mid+i*plateHeight*.24);
    art.box(u,v,w*(i===1?.32:.47),.005,plateHeight*.06,h,'#574434',angle);
  }
  if(!mounted)bronzeFigure(art,x,y+plinth,z,pose,angle);
  for(const side of [-1,1]){
    const [u,,v]=at(side*(w/2+.14),d*.49,0);
    art.uplight(u,v,1.3,1.1);
  }
}
