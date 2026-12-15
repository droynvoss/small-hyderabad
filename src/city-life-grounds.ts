import { yard } from './heritage-district-kit';
import { poleLight } from './hitec-facade';
import { parkedCar } from './saidabad-art';
import { oval, type SiteArt, type Ring } from './site-model-kit';

type Plot<T>=[x:number,z:number,width:number,depth:number,turn:number,use:T];
export type Grounds={
  piers?:Ring;
  pads?:Plot<'pitch'|'track'|'sand'|'lawn'|'well'|'pool'>[];
  parking?:Plot<number>[];
};

const chalk='#ede0c6',steel='#43575b';
function plot(art:SiteArt,[x,z,w,d,a,kind]:Plot<string>){
  const q=yard(art,x,z,a);
  const outline=(p:Ring)=>art.path([...p,p[0]],.026,.155,chalk);
  if(kind==='well'){
    const y=q.grade(0,0);
    art.cylinder(x,z,.44,.27,y,'#b19979',16);
    art.cylinder(x,z,.36,.011,y+.273,'#375353',16);
    for(let i=0;i<16;i++){
      const t=i*Math.PI/8;
      art.box(x+Math.sin(t)*.41,z+Math.cos(t)*.41,.146,.096,.055,y+.269,'#d3c4a6',t);
    }
  }else if(kind==='pool'){
    art.grade(q.rectangle(0,0,w,d),.105,'#c5b59e');
    art.water(q.rectangle(0,0,w-.22,d-.28),.126,'#4a98ad');
    for(let i=-2;i<=2;i++)art.path([q.at(i*w*.134,.18-d/2),q.at(i*w*.134,d/2-.18)],.019,.14,'#d3ded2');
    for(const side of [-1,1])poleLight(art,...q.at(side*w*.44,side*d*.45),.64);
  }else if(kind==='track'){
    const curve=(r:number)=>Array.from({length:52},(_,i)=>{
      const t=i*Math.PI/26;
      return q.at(r*Math.sin(t),r*Math.cos(t)+(i<13||i>=39?1:-1)*(d-w)/2);
    });
    art.grade(q.rectangle(0,0,w,d),.091,'#b99c71');
    art.grade(curve(w*.49),.104,'#ac7054');
    art.grade(curve(w*.35),.122,'#ad9e6b');
    for(let i=0;i<5;i++)outline(curve(w*(.36+i*.031)));
    for(let i=-1;i<=1;i++)art.path([q.at(-w*.45,i*.12),q.at(-w*.36,i*.12)],.022,.156,chalk);
  }else if(kind==='lawn'){
    art.grade(q.rectangle(0,0,w,d),.105,'#76925c');
    for(const s of [-1,1]){
      const v=s*(d*.5-.23);
      for(const u of [-.28,.28])art.cylinder(...q.at(u,v),.128,.086,q.grade(u,v)+.1,chalk,12);
      q.box(0,v,.29,.28,.046,q.grade(0,v)+.195,'#ded1b2');
      q.box(0,v,.038,.04,.164,q.grade(0,v)+.047,steel);
    }
  }else{
    art.grade(q.rectangle(0,0,w,d),.11,kind==='pitch'?'#bca370':'#c4a27a');
    if(kind==='pitch'){
      art.grade(q.rectangle(0,0,.74,2.46),.132,'#af9063');
      for(const s of [-1,1]){
        art.path([q.at(-.32,s*.94),q.at(.32,s*.94)],.024,.144,chalk);
        for(const u of [-.032,0,.032])q.box(u,s*1.07,.014,.015,.108,q.grade(u,s*1.07)+.14,chalk);
      }
    }else{
      const r=Math.min(w*.12,d*.082);
      outline(q.rectangle(0,0,w*.89,d*.90));
      outline(oval(x,z,r,r,22));
      art.path([q.at(-w*.445,0),q.at(w*.445,0)],.024,.146,chalk);
      for(const s of [-1,1]){
        const v=s*d*.45,h=q.grade(0,v)+.115;
        q.box(0,v,w*.28,.025,.026,h+.26,chalk);
        for(const u of [-w*.14,w*.14])q.box(u,v,.023,.023,.266,h,chalk);
        outline(q.rectangle(0,v-s*.064*d,w*.52,d*.127));
      }
    }
  }
}

export function* campusGrounds(art:SiteArt,plan:Grounds){
  for(const [x,z] of plan.piers??[]){
    const y=art.floor(x,z);
    art.box(x,z,.155,.155,.489,y-.035,'#b2997e');
    art.box(x,z,.182,.182,.043,y+.45,chalk);
    art.lamp(x,z,y+.516);
  }
  for(const pad of plan.pads??[]){plot(art,pad);yield;}
  for(const [x,z,w,d,a,stalls] of plan.parking??[]){
    const q=yard(art,x,z,a),pitch=w/stalls;
    art.grade(q.rectangle(0,0,w,d),.068,'#938f80');
    for(let i=0;i<=stalls;i++){
      const u=i*pitch-w/2;
      art.path([q.at(u,-d*.45),q.at(u,d*.45)],.014,.078,chalk);
      if(i===stalls||i%5===1)continue;
      parkedCar(art,...q.at(u+pitch/2,0),a+Math.PI/2,['#dbd9ca','#b29877','#67848b','#784e46'][i%4]);
    }
    poleLight(art,...q.at(w*.49,-d*.48),.65);
    yield;
  }
}

// Recessed dome shutter and a steel access stair beside the telescope drum.
export function observatoryWalk(art:SiteArt){
  const x=-132.39,z=-300.12,y=art.floor(x-.25,z)-.10;
  for(const offset of [-.085,.085]){
    for(let i=0;i<14;i++){
      const vertex=(j:number):[number,number,number]=>[x+offset,y+1.25+.686*Math.sin(j*Math.PI/14),z+.686*Math.cos(j*Math.PI/14)];
      art.beam(vertex(i),vertex(i+1),.029,steel);
    }
  }
  for(let i=0;i<16;i++){
    const t=i*Math.PI/8;
    const p=(angle:number,h:number):[number,number,number]=>[x+.838*Math.sin(angle),y+h,z+.838*Math.cos(angle)];
    art.beam(p(t,1.02),p(t+Math.PI/8,1.02),.17,steel,.047);
    art.beam(p(t,1.02),p(t,1.22),.019,steel);
    if(i!==3)art.beam(p(t,1.22),p(t+Math.PI/8,1.22),.02,steel);
  }
  for(let i=0;i<11;i++){
    const h=y+.135+i*.086;
    art.box(x+.916,z-.86+i*.106,.269,.121,.036,h,steel);
    if(i%2===0)art.box(x+1.033,z-.86+i*.106,.019,.02,.213,h,steel);
  }
  art.beam([x+1.033,y+.339,z-.86],[x+1.033,y+1.201,z+.20],.026,steel);
  art.uplight(x-1.07,z+.85,1.8,2.7);
}
