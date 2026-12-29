import { housingGrounds } from './kbr-housing';
import { equipment, facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { pointInPolygon } from './geo.mjs';
import { frame, rectangularPad, type Ring, type SiteArt } from './site-model-kit';
import { vimana } from './shrine-tower';
import type { KbrNorthEastKey } from './kbr-ne-places';
import plans from './kbr-ne-plans.json';

// Building outlines, courtyards and the direction to the street are surveyed.
// Finishes and the arrangement of windows, balconies and rooftop plant are inferred.
// https://weddingz.in/hyderabad/hyderabad-function-hall-sri-nagar-colony/
// https://housing.com/in/buy/projects/page/133126-sri-sai-ram-manor-by-reputed-builder-in-yousufguda
// https://www.apollopharmacy.in/medical-stores/hyderabad/krishna_nagar_-_2-14026
// https://www.swiggy.com/restaurants/hyderabad/yousufguda/madhushala-restaurant-and-bar-1218575/dineout
const colors={
  loggia:['#eed4ab','#865245'],screen:['#eee8d9','#4a6770'],fin:['#ebece3','#77604e'],
  bay:['#e4d6b7','#496879'],slab:['#e3ded1','#927454'],court:['#e3c9ad','#924a39'],
  manor:['#f2dda9','#9b5c45'],shop:['#e5ece4','#156163'],dining:['#d79e69','#542f27'],
  hall:['#f6e3bf','#974f37'],shrine:['#f7da94','#b54b34'],
};
type Plan={ring:Ring;holes?:Ring[];face:number;t:number;w:number;depth:number;drive:number;
  kind:keyof typeof colors;h:number};

function entrance(art:SiteArt,front:Wall,p:Plan,y:number){
  const {t,w,depth:d,kind,drive,h}=p;
  const [,trim]=colors[kind];
  const {point,panel,ledge,length:l}=front;
  const at=(u:number,v:number):Ring[number]=>{
    const [x,,z]=point(t+u/l,0,v);
    return [x,z];
  };
  if(kind!=='manor')art.grade([at(-w,0),at(w,0),at(w,d),at(-w,d)],.063,'#bfbaa8');
  art.path([at(0,.01),at(0,kind==='manor'?drive+.144:drive)],.445,.07,'#b1aaa0');
  for(const side of [-1,1]){
    if(kind!=='manor'&&d>.29&&w>.44){
      const a=at((w-.042)*side,.027),b=at((w-.042)*side,d-.053);
      art.beam([a[0],art.floor(...a)+.12,a[1]],[b[0],art.floor(...b)+.12,b[1]],.091,'#d7cab2');
      art.cylinder(...b,.045,.21,art.floor(...b)+.059,trim,8);
      art.cylinder(...b,.05,.035,art.floor(...b)+.269,'#ffeba3',8,.04,'lamp');
    }
    if(kind!=='manor'&&d>.56&&w>.78){
      const c=at((w-.21)*side,d-.214);
      art.cylinder(...c,.113,.115,art.floor(...c)+.064,'#a96448',9,.134);
      art.tree(...c,.51,side>0?'#407353':'#708b47',false,'solid',.11);
    }
    if(d>.97&&w>1.1){
      const v=at(.57*side,.41);
      art.parkVehicle(side>0?'car':'scooter',...v,Math.atan2(front.nz,front.nx),side>0?.409:.183,.074);
    }
  }
  const dw=Math.min(kind==='hall'?.39:.204,w*.84)/l;
  const top=y+Math.min(.35,h*.61);
  panel(t-dw,t+dw,y,top,'#223943','glass',.049);
  for(const a of [t-dw,t,t+dw])ledge(a-.01/l,a+.01/l,y,top,.062,'#d4d7cf');
  const shade=Math.min(d*.65,.265);
  ledge(t-dw*1.14,t+dw*1.14,top,top+.042,shade,trim);
  panel(t-dw,t+dw,top+.01,top+.022,'#ffe2a3','lamp',shade+.004);
  for(let j=0;j<3;j++){
    const v=Math.min(.064,d/4)*(j+1);
    art.path([at(-dw*l,v),at(dw*l,v)],.031,.092-j*.006,'#e9ddc7');
  }
  const sign=kind==='shop'?'APOLLO PHARMACY':kind==='hall'?'HYDERABAD FUNCTION HALL':
    kind==='dining'?'MADHUSHALA':kind==='manor'?'SRI SAI RAM MANOR':'';
  if(sign){
    const width=Math.min(kind==='shop'?.793:2.42,l*.91);
    let mounting=front;
    if(kind==='shop'){
      // Set the board behind the parapet to keep it visible across the viaduct.
      const setback=.88;
      const frame:Ring=p.ring.map(([x,z])=>[x-front.nx*setback,z-front.nz*setback]);
      mounting=walls(art,frame)[p.face];
      for(const t of [.5-width*.4/l,.5+width*.4/l])mounting.ledge(t-.015,t+.015,y+h,y+h+.41,.045,trim);
    }
    const base=kind==='shop'?y+h+.162:top+.055,size=kind==='shop'?.31:.226;
    mounting.ledge(.5-width/(2*l),.5+width/(2*l),base,base+size,.08,kind==='shop'?'#ffffff':trim);
    facadeMark(mounting,sign,.5,base+size*.52,width*.91,size*.72,.09,kind==='shop'?trim:'#fff8df');
  }
}

function elevation(wall:Wall,p:Plan,y:number,front:boolean,internal=false){
  const {length:l,panel,ledge}=wall;
  if(l<.16)return;
  const {h,kind,t}=p;
  const [paint,trim]=colors[kind];
  const balcony=kind==='loggia'||kind==='manor'||kind==='bay';
  const rows=Math.max(1,Math.round(h/(kind==='hall'?.63:.344)));
  const step=h/rows,bays=Math.min(16,Math.max(1,Math.round(l/(balcony?.63:.53))));
  const deep=front&&!internal;
  panel(0,1,y,y+.067,trim,'metal');
  for(let row=0;row<rows;row++){
    const base=y+row*step;
    const lo=base+step*.24,hi=base+step*.86;
    for(let j=0;j<bays;j++){
      const a=(j+.135)/bays,b=(j+.865)/bays,c=(a+b)/2;
      if(front&&row===0&&Math.abs(c-t)*l<.29+l/(2*bays))continue;
      if(kind==='shrine'||kind==='hall'){
        const [x,,z]=wall.point(c,0,.022);
        wall.art.arch(x,z,lo,(b-a)*l,hi-lo,Math.atan2(wall.nx,wall.nz),'#654c3f',false);
        ledge(a-.042/bays,a+.03/bays,base,hi+.057,.049,trim);
        continue;
      }
      panel(a,b,lo,hi,(j+row)%4?'#385569':'#52717a','glass',.015);
      if(l/bays>.3)panel(c-.009/l,c+.009/l,lo,hi,'#d8dfdc','metal',.02);
      if(!deep)continue;
      if(balcony&&row>0&&(j%2===0||kind==='manor')){
        ledge(a,b,base,base+.025,.124,paint);
        panel(a,b,base+.027,base+.108,kind==='manor'?'#a66d51':'#607b81','metal',.12);
        ledge(a,b,base+.108,base+.123,.123,trim);
      }else if(kind==='screen'||kind==='dining'){
        for(let k=0;k<3;k++){
          const x=a+(b-a)*k*.13;
          ledge(x,x+.014/l,lo,hi,.051,trim);
        }
      }else ledge(a,b,hi,hi+.026,.07,paint);
    }
    if(l>.55)ledge(.002,.998,base+step-.028,base+step,.034,paint);
  }
  if(kind==='fin'||kind==='bay'||kind==='court')for(let i=1;i<bays;i+=2){
    if(front&&Math.abs(i/bays-t)*l<.37)continue;
    ledge(i/bays-.027/l,i/bays+.027/l,y+.066,y+h+.032,.055,trim);
  }
}

function* build(art:SiteArt,p:Plan,id:string){
  if(p.kind==='manor')yield* housingGrounds(art,id.endsWith('phase-2')?'manor2':'manor3');
  const {ring,holes=[],h,kind}=p;
  const [paint,trim]=colors[kind];
  const levels=ring.map(q=>art.floor(...q));
  const y=Math.max(...levels)+.079,base=Math.min(...levels)-.04;
  art.prism(ring,base,y-base,'#9f9583','#c8bda9',holes);
  art.prism(ring,y,h,paint,'#d6cebb',holes);
  const faces=walls(art,ring);
  entrance(art,faces[p.face],p,y);
  yield;
  for(let i=0;i<faces.length;i++){
    elevation(faces[i],p,y,i===p.face);
    if(i%4===3)yield;
  }
  for(const court of holes){
    art.grade(court,.074,'#91a275');
    for(const wall of walls(art,court,true))elevation(wall,p,y,false,true);
    roofEdge(art,court,y+h+.015,trim,.034);
    yield;
  }
  roofEdge(art,ring,y+h+.019,trim,.04);
  const f=frame(ring);
  if(kind==='shop'){
    equipment(art,f,0,0,.46,.36,y+h,.152);
    return;
  }
  if(kind==='shrine'){
    vimana(art,f.x,f.z,y+h,.67,f.angle,paint,trim,3);
    return;
  }
  if(kind==='hall'){
    for(const u of [-.69,0,.69])art.box(...f.at(u,0),.58,1.54,.057,y+h,'#c7dbd9',f.angle,'glass');
    return;
  }
  const fits=(u:number,v:number)=>rectangularPad(...f.at(u,v),.51,.44,f.angle)
    .every(([x,z])=>pointInPolygon(x,z,ring)&&!holes.some(c=>pointInPolygon(x,z,c)));
  let count=0;
  for(const u of [0,f.w*.26,-f.w*.26])for(const v of [0,f.d*.29,-f.d*.29]){
    if(!fits(u,v)||count>=3)continue;
    if(count===0)equipment(art,f,u,v,.46,.36,y+h,.152);
    else if(count===1)art.cylinder(...f.at(u,v),.118,.206,y+h,'#4f5c61',12);
    else art.box(...f.at(u,v),.45,.31,.042,y+h,'#3e5e78',f.angle,'metal');
    count++;
    break;
  }
}

export const kbrNorthEastBuilders=Object.fromEntries(Object.entries(plans)
  .map(([id,plan])=>[`kbr-ne:${id}`,(art:SiteArt)=>build(art,plan as Plan,id)])) as Record<KbrNorthEastKey,(art:SiteArt)=>Generator<void>>;
