import { hallRoof, streetElevation } from './street-elevations';
import survey from './high-rise-survey.json';
import { highRiseSites, type HighRiseKey } from './high-rise-places';
import { districtGrounds } from './district-grounds';
import { walls, facadeMark, type Wall } from './hitec-facade';
import { frame, rectangularPad, type SiteArt, type Ring, type Point3 } from './site-model-kit';

type Block={p:Ring,n:number,front:number,core:[number,number,number],depth:number};
type Layout={blocks:Block[],paint:keyof typeof palettes,office:boolean,trees:number[][],beds:Ring[][],
  rails:Ring[],paths:[Ring,number][],parking:[number,number,number][]};
const layouts=survey as unknown as Record<string,Layout>;

// Render each development as one destination, keeping the separate block outlines
// and floor counts for both the streamed model and its distant silhouette.
const palettes={
  sand:['#eddec7','#b08568','#476876'],rust:['#f2e6d4','#ac6348','#406272'],
  ivory:['#faf6eb','#9a9a94','#4a7082'],slate:['#ede8de','#686e77','#416479'],
  lemon:['#feefce','#d2a065','#426171'],wheat:['#e3d3b9','#9e7353','#416774'],
  rose:['#f1dfd1','#bb826f','#576876'],blue:['#ced8dc','#456173','#38718c'],
  ocean:['#d5dcda','#2e5361','#266783'],stone:['#dad4c6','#918478','#3f6471'],
};

function elevation(face:Wall,block:Block,base:number,step:number,layout:Layout,j:number,entry:boolean){
  const {length,point,panel,ledge,art}=face;
  const {office,paint}=layout;
  const [wall,accent,glass]=palettes[paint];
  const top=base+step*block.n;
  const count=Math.max(1,Math.min(16,Math.round(length/(office?.51:.46))));
  const bays:Point3[][]=[],rails:Point3[][]=[],lips:Point3[][]=[],lit:Point3[][]=[];
  const quad=(a:number,b:number,y:number,h:number,d:number)=>{
    const q=[point(a,y,d),point(a,y+h,d),point(b,y+h,d),point(b,y,d)];
    return face.textDirection>0?q.reverse():q;
  };
  const banded=office||paint==='ivory'||paint==='slate';
  if(length<.205)return;
  for(let bay=0;bay<count;bay++){
    const pier=count>3 && (bay+j)%5===0 && !office;
    const balcony=!office&&!pier&&length>.53&&(banded||bay%3!==1);
    const margin=office?.028:pier?.28:balcony?.07:.19;
    const a=(bay+margin)/count,b=(bay+1-margin)/count;
    if(office&&bay>0&&length>1.1){
      const t=bay/count;
      ledge(t-.012/length,t+.012/length,base+step,top,.038,accent);
    }
    if(pier)panel(bay/count,(bay+1)/count,base+step,top+.025,accent,'solid',.008);
    for(let floor=1;floor<block.n;floor++){
      const y=base+floor*step;
      const windows=(floor*7+bay*11+j)%19<2?lit:bays;
      windows.push(quad(a,b,y+step*(balcony?.09:.21),step*(office?.75:balcony?.72:.54),.016));
      if(balcony){
        rails.push(quad(a,b,y+.029,step*.26,.044));
        lips.push(quad(a,b,y,.033,.049));
      }
    }
  }
  if(bays.length)art.surfaces(bays,glass,'glass');
  if(lit.length)art.surfaces(lit,glass,'window-light');
  if(rails.length)art.surfaces(rails,banded?'#73949e':'#aeaaa0','metal');
  if(lips.length)art.surfaces(lips,wall);
  panel(.02,.98,base+.025,base+step*.87,office?glass:'#706f67',office?'glass':'solid');
  if(length>.76){
    ledge(.002,.998,top-.038,top+.045,.043,banded?wall:accent);
    if(office||count>=4){
      const width=Math.min(.065,.095/length);
      ledge(0,width,base,top+.044,.034,accent);
      ledge(1-width,1,base,top+.044,.034,accent);
    }
  }
  if(!entry)return;
  const half=Math.min(.38,.29/length);
  panel(.5-half,.5+half,base+.01,base+step*.92,'#214657','glass',.022);
  panel(.5-half*.035,.5+half*.035,base+.01,base+step*.92,wall,'metal',.031);
  ledge(.5-half*1.21,.5+half*1.21,base+step*.88,base+step*1.04,Math.max(.045,block.depth),accent);
  for(const side of [-1,1]){
    const t=.5+side*half*1.1;
    ledge(t-half*.078,t+half*.078,base,base+step*.88,.047,wall);
  }
}

// RV Nirmaan's elevation has projecting white frames staggered across
// the balcony stacks, with ochre piers framing the two wings.
function dharmista(face:Wall,base:number,step:number){
  const W=face.length,wide=W>4,n=wide?8:3;
  for(let i=0;i<n;i++){
    const left=i/n,right=(i+1)/n;
    face.ledge(left,left+.095/n,base,base+step*15.24,.062,i%3===0?'#d4af76':'#f8f5ed');
    if(i%2===1){
      const start=base+step*(3+((i*5)%9)),end=start+step*1.19;
      const a=(i-.45)/n,b=(i+.93)/n;
      for(const y of [start,end])face.ledge(a,b,y,y+.048,.085,'#fffdf8');
      for(const x of [a,b-.043/W])face.ledge(x,x+.043/W,start,end,.085,'#fffdf8');
    }
  }
}

// Keep the entire assembly in the building's local axes. The surveyed core
// is a safe inscribed circle on stepped roofs, but can be off-centre on slabs.
function rooftop(art:SiteArt,block:Block,top:number,layout:Layout,twin:boolean){
  const f=frame(block.p);
  const [cx,cz,r]=block.core;
  const [wall,accent]=palettes[layout.paint];
  const slab=block.p.length===4&&block.p.every(([x,z])=>{
    const a=x-f.x,b=z-f.z,c=Math.cos(f.angle),s=Math.sin(f.angle);
    return Math.abs(Math.abs(a*c-b*s)-f.w/2)<.01&&Math.abs(Math.abs(a*s+b*c)-f.d/2)<.01;
  });
  const centres=twin?[f.at(-f.w*.268,0),f.at(f.w*.268,0)]:slab?[[f.x,f.z]]:[[cx,cz]];
  const u=Math.cos(f.angle)*r,v=-Math.sin(f.angle)*r;
  for(const [x,z] of centres){
    art.box(x,z,r*1.9,r*1.6,.205,top,accent,f.angle);
    art.box(x,z,r*2,r*1.68,.028,top+.205,wall,f.angle);
    if(r<=.18)continue;
    for(const side of [-1,1]){
      if(layout.office){
        const a=x+side*u*.48,b=z+side*v*.48;
        art.box(a,b,r*.78,r*1.26,.093,top+.233,'#879498',f.angle);
        for(const d of [-.27,.27])art.cylinder(a-v*d,b+u*d,r*.231,.018,top+.326,'#41525a',10);
      }else{
        art.cylinder(x+side*u*.43,z+side*v*.43,r*.28,.091,top+.233,'#71828a',10);
      }
    }
  }
}

function* build(art:SiteArt,id:string,heights:number[]){
  const layout=layouts[id];
  const [wall]=palettes[layout.paint];
  for(const [outer,...holes] of layout.beds)art.grade(outer,.032,'#659957',holes);
  for(const [path,width] of layout.paths)art.path(path,width,.055,'#99968b');
  for(const [i,[x,z,angle]] of layout.parking.entries()){
    art.grade(rectangularPad(x,z,.48,.248,-angle),.061,'#bdb8aa');
    art.parkVehicle('car',x,z,angle,.4,.077,['#d4d9da','#763324','#3e596a','#f1ede3'][i%4]);
  }
  districtGrounds(art,{beds:[],trees:layout.trees,rails:layout.rails});
  yield;
  for(const [i,block] of layout.blocks.entries()){
    const [x,z]=block.core;
    const base=art.floor(x,z),height=heights[i],top=base+height;
    const foot=Math.min(base,...block.p.map(([u,v])=>art.floor(u,v)))-.035;
    art.prism(block.p,foot,top-foot,wall,'#cbc8be');
    const faces=walls(art,block.p);
    if(!hallRoof(id,faces,top,i))rooftop(art,block,top,layout,id==='rv-dharmista');
    for(const [j,face] of faces.entries()){
      if(!streetElevation(id,face,base,height,j===block.front,i))
        elevation(face,block,base,height/block.n,layout,j,j===block.front);
      if(id==='rv-dharmista'&&face.length>2){
        dharmista(face,base,height/block.n);
        if(j===block.front){
          face.panel(.18,.39,base,base+.30,'#26333c','solid',.023);
          face.ledge(.15,.42,base+.30,base+.34,.106,'#ede3c9');
        }
      }
      if(j%8===7)yield;
    }
    if(id==='candeur-40'&&i===1){
      const f=faces[block.front];
      const w=Math.min(1.34,f.length*.75);
      if(w>.62){
        f.ledge(.08,.92,top-.31,top-.045,.064,'#324759');
        facadeMark(f,'CANDEUR',.5,top-.18,w,.135,.078,'#faf3e1',false,null);
      }
    }
    yield;
  }
}

export const highRiseBuilders=Object.fromEntries(highRiseSites.map(site=>
  [site.key,(art:SiteArt)=>build(art,site.id,site.footprintHeights!)]
)) as Record<HighRiseKey,(art:SiteArt)=>Generator<void>>;
