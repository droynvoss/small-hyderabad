import type { MapPoint } from './transit-data';
import { oval, type SiteArt } from './site-model-kit';
import { yard } from './heritage-district-kit';
import { parkedCar } from './saidabad-art';
import { poleLight } from './hitec-facade';

export type Space = { kind:string; at:MapPoint; turn:number; w:number; d:number };

export function terrace(art:SiteArt,x:number,z:number,w:number,d:number,turn:number,deck?:number) {
  const q=yard(art,x,z,turn);
  const pad=q.rectangle(0,0,w,d),levels=pad.map(p=>art.floor(...p));
  const y=deck??Math.max(...levels)+.078;
  const base=deck===undefined?Math.min(...levels)-.025:deck-.02;
  q.box(0,0,w,d,y-base,base,'#d5c4a8');
  q.box(-.05*w,0,w*.72,d*.65,.016,y,'#dee2d7');
  q.box(-.05*w,0,w*.69,d*.61,.018,y+.012,'#419da8','glass');
  for(let i=0;i<5;i++){
    const u=w*(i-2)*.139-.05*w;
    q.box(u,-d*.409,.11,.18,.037,y,'#fff2d3');
    q.box(u,-d*.47,.11,.05,.035,y+.031,'#c59663');
  }
  for(const v of [-.29,.29]){
    const [a,b]=q.at(w*.403,d*v);
    art.cylinder(a,b,.011,.198,y,'#806550',6);
    art.cylinder(a,b,.119,.056,y+.198,'#e5ba80',8,.021);
    art.lamp(a,b,y+.169);
  }
}

export function space(art:SiteArt,{at:[x,z],turn,w,d,kind}:Space){
  const q=yard(art,x,z,turn);
  const pad=q.rectangle(0,0,w,d);
  if(kind==='pool')return terrace(art,x,z,w,d,turn);
  if(kind==='parking'){
    art.grade(pad,.054,'#858783');
    const count=Math.floor(w/.298);
    for(let i=0;i<count;i++){
      const u=(i+.5)*w/count-w/2;
      for(const side of d<.9?[0]:[-1,1]){
        const v=side*(d/2-.212);
        art.path([q.at(u-.14,v-.177),q.at(u-.14,v+.177)],.012,.061,'#e0dcbd');
        if((i+side+1)%4!==1)parkedCar(art,...q.at(u,v),turn+Math.PI/2,['#ece7d9','#75898f','#944d43','#b4b1a5'][i%4]);
      }
    }
  }else if(kind==='solar'){
    art.grade(pad,.043,'#96988e');
    const rows=Math.max(1,Math.floor(d/.92)),cols=Math.ceil(w/1.18);
    for(let row=0;row<rows;row++){
      const v=(row+.5)*d/rows-d/2;
      for(let col=0;col<cols;col++){
        const u=(col+.5)*w/cols-w/2,y=q.grade(u,v);
        q.box(u,v,.05,.06,.39,y,'#898c89');
        q.box(u,v,w/cols-.018,.619,.035,y+.39,'#293f4c','glass');
        q.box(u,v,w/cols,.019,.016,y+.421,'#76868b');
      }
    }
  }else if(kind==='court'){
    art.grade(pad,.052,'#5b8980');
    art.grade(q.rectangle(0,0,w*.84,d*.86),.061,'#ad7254');
    for(const side of [-1,1]){
      for(const u of [.42,.21])art.path([q.at(side*w*u,-d*.43),q.at(side*w*u,d*.43)],.014,.072,'#f2e7ce');
      art.path([q.at(-w*.42,side*d*.43),q.at(w*.42,side*d*.43)],.014,.072,'#f2e7ce');
    }
    const a=q.grade(0,-d*.46),b=q.grade(0,d*.46);
    art.beam(q.point(0,-d*.46,a+.174),q.point(0,d*.46,b+.174),.015,'#f2eee0');
    for(const side of [-1,1])art.cylinder(...q.at(0,side*d*.46),.014,.18,q.grade(0,side*d*.46),'#444b46',6);
  }else if(kind==='cricket'){
    art.grade(oval(x,z,w*.5,d*.5,32,-turn),.05,'#83985b');
    art.grade(q.rectangle(0,0,.37,2.11),.063,'#c5ac7b');
    for(const s of [-1,1]){
      art.path([q.at(-.18,s*.91),q.at(.18,s*.91)],.015,.071,'#f1e6ce');
      for(const u of [-.024,0,.024])q.box(u,s,.011,.01,.085,q.grade(u,s)+.065,'#e8dfbe');
    }
  }else if(kind==='patio'){
    art.grade(pad,.05,'#c4ab84');
    for(const u of [-.48,0,.48]){
      const [a,b]=q.at(u,0),y=q.grade(u,0);
      art.cylinder(a,b,.09,.081,y+.049,'#e5cb99',10);
      for(const v of [-.157,.157])q.box(u,v,.093,.08,.07,y+.05,'#844839');
    }
  }else{
    art.grade(pad,.05,'#91a864');
    if(w>6){
      // Regency Lawns, with a shaded stage, low flowering borders and banquet tables.
      q.box(-w*.409,0,.76,1.66,.068,q.grade(-w*.409,0)+.045,'#a98565');
      for(const u of [-.3,.3])for(const v of [-.68,.68])
        q.box(-w*.409+u,v,.034,.034,.43,q.grade(-w*.409,0)+.105,'#f6e9ce');
      q.box(-w*.409,0,.824,1.7,.06,q.grade(-w*.409,0)+.522,'#f6edd7');
      for(const v of [-.84,.84])for(let i=0;i<6;i++){
        const u=-1.89+i*.935,y=q.grade(u,v);
        art.cylinder(...q.at(u,v),.159,.083,y+.05,'#f5e5cc',12);
        for(let j=0;j<6;j++){
          const t=j*Math.PI/3;
          q.box(u+.207*Math.cos(t),v+.207*Math.sin(t),.066,.066,.072,y+.049,'#e3c796');
        }
        art.cylinder(...q.at(u,v),.045,.04,y+.132,'#b75d47',7);
      }
    }
    for(const side of [-1,1]){
      art.path([q.at(-w*.45,side*d*.46),q.at(w*.45,side*d*.46)],.077,.062,'#506e45');
      for(const end of [-1,1])poleLight(art,...q.at(w*.46*end,d*.42*side),.36);
    }
  }
}
