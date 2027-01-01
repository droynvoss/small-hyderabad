import { facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { pointInPolygon } from './geo.mjs';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import type { Block } from './west-campus-layout';

type Style={trim:string;floor:number;light:string};

export function academicElevation(face:Wall,id:string,index:number,floors:number,base:number,p:Style,entrance:boolean){
  const mgit=id==='mahatma-gandhi-institute-gandipet',cbit=id==='chaitanya-bharathi-gandipet';
  const library=id==='uoh-library',labs=id==='tifr-hyderabad',hostel=id==='uoh-hostel-quarter';
  const manthan=id==='manthan-school-tellapur',physics=id==='uoh-north-academic';
  const school=id.includes('school'),main=index===0;
  const h=p.floor,len=face.length,top=base+floors*h;
  const trim=manthan?'#af493a':mgit?'#993c3e':physics?'#d59c7c':cbit?'#936548':p.trim;
  const cream='#f3e8d0',shade=physics?'#326982':mgit?'#466574':cbit?'#405b5e':'#4b6671';
  const n=Math.max(1,Math.round(len/(hostel?.418:mgit?.555:school?.52:.61)));
  const pier=Math.min(.043/len,.15/n);
  if(len>1.05)face.ledge(.004,.996,top-.048,top+.012,.074,mgit||manthan?trim:cream);
  if((mgit||cbit)&&main&&entrance)return;
  // The long teaching wings have open gallery rails and shaded landings.
  const gallery=(cbit||mgit)&&!main&&len>4&&face.nz>.3;
  const arcade=mgit&&main&&len>1;
  for(let level=0;level<(labs?1:floors);level++){
    const y=base+level*h;
    if(library&&len>1.2&&(level===0||entrance&&level===1))continue;
    if(len>.84){
      face.ledge(.003,.997,y+h*.84,y+h*.917,hostel?.082:.055,mgit?trim:cream);
      if(hostel||manthan||mgit)face.panel(0,1,y+.024,y+.064,trim,'solid',.027);
    }
    if(gallery){
      face.panel(.012,.988,y+h*.12,y+h*.81,'#5e594d','solid',.016);
      face.ledge(.006,.994,y+.015,y+.048,.116,cream);
      for(const rise of [.082,.122,.149])face.panel(.006,.994,y+rise,y+rise+.012,trim,'metal',.108);
      for(let i=0;i<=n;i++){
        const t=i/n;
        face.ledge(Math.max(0,t-pier*.64),Math.min(1,t+pier*.64),y+.042,y+h,.12,cream);
      }
    }
    for(let j=0;j<n;j++){
      const t=(j+.5)/n;
      if(entrance&&level===0&&Math.abs(t-.5)<.18+.38/n)continue;
      const w=(hostel?.253:physics?.408:.348)/n;
      const low=y+h*.207,high=y+h*.794;
      const lit=(level*13+index*19+j*7+Math.round(len*11))%23<(hostel?10:4);
      if(arcade){
        const a=Math.atan2(face.nx,face.nz);
        const [x,,z]=face.point(t,0,.017),[u,,v]=face.point(t,0,.029);
        face.art.arch(x,z,low-.045,len/n*.826,h*.75,a,trim,false);
        face.art.arch(u,v,low-.025,len/n*.699,h*.631,a,shade,false,'glass');
      }else{
        face.panel(t-w-pier*.44,t+w+pier*.44,low-.016,high+.014,cream,'solid',.014);
        face.panel(t-w,t+w,low,high,shade,'glass',.021);
      }
      if(lit)face.panel(t-w*.89,t+w*.89,low,arcade?y+h*.61:high,p.light,'window-light',.034);
      face.panel(t-pier*.23,t+pier*.23,low,arcade?y+h*.66:high,cream,'metal',.041);
      if(hostel)face.panel(t-w*1.26,t+w*1.26,low+.014,low+.037,'#55473b','metal',.064);
      if((j+1)%3===0&&j<n-1&&level===0&&!labs&&!gallery){
        const u=(j+1)/n;
        face.ledge(u-pier,u+pier,base+.02,top-.038,.072,school||mgit?trim:cream);
      }
    }
  }
}

// The A-block name sits above a double-height porte-cochère. Its centre
// aligns to the recessed middle of the actual street-facing wall.
export function collegeEntrance(art:SiteArt,face:Wall,y:number,top:number,mgit:boolean){
  const [x,,z]=face.point(.5,0),angle=Math.atan2(-face.nx,face.nz);
  const q=yard(art,x,z,angle),width=face.length;
  const cream='#f4e9ce',accent=mgit?'#953f3e':'#905a3c';
  const n=mgit?3:11,bay=width/n;
  for(let i=0;i<n;i++){
    const u=bay*(i-(n-1)/2),center=Math.abs(u)<(mgit?.1:1.1);
    for(let j=0;j<3;j++){
      const h=(top-y)/3,b=y+h*j;
      if(!j&&center)continue;
      if(mgit){
        art.arch(...q.at(u,.023),b+.068,bay*.78,h*.76,-angle,accent,false);
        art.arch(...q.at(u,.034),b+.082,bay*.704,h*.661,-angle,'#385869',false,'glass');
      }else{
        q.box(u,.02,bay*.84,.036,h*.69,b+.057,'#384f50','glass');
        q.box(u,.048,bay*.84,.016,.025,b+.214,cream);
        q.box(u,.054,.022,.017,.252,b+.054,cream);
        if((i+3*j)%5===0)q.box(u+.13,.044,.204,.01,.141,b+.062,'#ffd795','window-light');
      }
    }
    if(i)q.box(u-bay*.5,.049,.082,.121,top-y,y,mgit?accent:cream);
  }
  const span=mgit?.8:2.16,h=mgit?.39:.426;
  q.box(0,.065,span,.038,h,y,'#2f474b','glass');
  for(const side of [-1,1]){
    q.box(side*span*.32,.09,span*.14,.014,h*.72,y+.047,'#f7c279','window-light');
    q.box(side*span*.44,.23,.086,.117,h,y,cream);
    q.box(side*span*.44,.23,.112,.139,.071,y,accent);
  }
  q.box(0,.196,span+.21,.43,.054,y+h,cream);
  q.box(0,.31,span+.19,.081,.028,y+h-.024,'#ffe4a8','lamp');
  q.box(0,.224,span+.093,.345,.154,y+h+.054,accent);
  if(mgit){
    q.box(0,.058,width+.065,.18,.174,top-.041,accent);
    facadeMark(face,'MGIT',.5,top+.046,.695,.149,.157,'#fff1c7');
    facadeMark(face,'A BLOCK',.5,y+h+.127,.597,.094,.407,'#fff2ca');
  }else{
    facadeMark(face,'CHAITANYA BHARATHI INSTITUTE OF TECHNOLOGY',.5,y+h+.131,span,.099,.409,'#ffe1a0');
    for(let i=-1;i<=1;i++)q.box(i*bay,.078,.049,.13,top-y-.613,y+.613,cream);
    q.box(0,.055,width,.153,.067,top,cream);
    for(const u of [-1.5,1.5]){
      q.box(u,.112,.135,.225,top-y+.136,y,cream);
      q.box(u,.232,.044,.021,top-y-.033,y+.074,accent);
    }
  }
  art.grade(q.rectangle(0,mgit?.596:.501,span+.11,mgit?1.2:1.03),.058,'#cfbda1');
  art.glow(...q.at(0,.359),y+.354,1.7,3.9);
}

// Distribute stair heads on solid roof spans. The centre of a U-shaped
// block can be open sky, and a bounding rectangle can cut across a return.
export function academicRoof(art:SiteArt,block:Block,top:number,solar=false){
  const f=frame(block.p),q=yard(art,f.x,f.z,-f.angle);
  if(f.w<1.55||f.d<.85||block.f<2)return;
  const rings=[block.p,...block.holes??[]];
  const fits=(u:number,v:number)=>{
    const pad=q.rectangle(u,v,.765,.582);
    for(const [x,z] of pad)if(!pointInPolygon(x,z,block.p)||block.holes?.some(h=>pointInPolygon(x,z,h)))return false;
    return !rings.some(r=>r.some(([x,z])=>pointInPolygon(x,z,pad)));
  };
  if(solar){
    for(let col=-2;col<=2;col++)for(const row of [-1,1]){
      const u=col*.399,v=row*.133;
      if(fits(u,v)){
        q.box(u,v,.376,.239,.033,top+.012,'#254c66','metal');
        q.box(u,v,.012,.239,.009,top+.046,'#8dacad','metal');
      }
    }
  }
  const ends=f.w>5?[-1,1]:[1];
  for(const side of ends){
    for(const frac of [.31,.21,.09,0]){
      const u=f.w*frac*side;
      if((side===1&&ends.length===2&&u<.41)||(solar&&Math.abs(u)<1.39))continue;
      const v=[0,-.22,.22,-.36,.36].map(k=>k*f.d).find(v=>fits(u,v));
      if(v===undefined)continue;
      q.box(u,v,.579,.406,.185,top,'#c7b9a2');
      q.box(u,v,.624,.455,.026,top+.185,'#ede0c6');
      if(f.w>3.5||block.f>2)for(const x of [-.137,.137]){
        const p=q.at(u+x,v);
        art.cylinder(...p,.098,.107,top+.21,'#43555b',10);
        art.cylinder(...p,.064,.018,top+.317,'#667574',10);
      }
      break;
    }
  }
}

// UoH wings enclose open-to-sky courts. Keep the glazing on the courtyard
// side of the shell and leave narrow light wells free of trees.
export function academicCourts(art:SiteArt,block:Block,y:number,top:number){
  for(const ring of block.holes??[]){
    const f=frame(ring);
    art.grade(ring,.053,'#91a862');
    roofEdge(art,ring,top,'#e6dec9',.045);
    for(const face of walls(art,ring,true)){
      if(face.length<.37)continue;
      const n=Math.max(1,Math.round(face.length/.52)),h=(top-y)/block.f;
      for(let i=0;i<block.f;i++){
        const low=y+h*i;
        face.panel(.034,.966,low+.07,low+h*.792,'#426371','glass');
        face.ledge(.012,.988,low+h*.79,low+h*.895,.041,'#e5d6bd');
        for(let j=1;j<n;j++){
          const t=j/n;
          face.panel(t-.017/face.length,t+.017/face.length,low+.051,low+h*.8,'#e2d6bf','solid',.024);
        }
      }
    }
    if(Math.min(f.w,f.d)>1.12&&[0,.5,1,1.5].every(t=>pointInPolygon(
      f.x+.42*Math.cos(t*Math.PI),f.z+.42*Math.sin(t*Math.PI),ring)))
      art.tree(f.x,f.z,.72,'#588249',false,'solid',.05);
  }
}

export function institutePorch(art:SiteArt,face:Wall,y:number,title:string){
  const w=Math.min(face.length*.89,2.35),r=w*.5/face.length;
  const lab=title==='TIFR HYDERABAD';
  const trim=lab?'#414e5c':title==='MANTHAN'?'#a43a2e':'#334857';
  const h=lab?.598:.394,depth=lab?.476:.301;
  face.panel(.5-r*.84,.5+r*.84,y+.034,y+h,'#285063','glass',.065);
  for(const u of [-.82,-.31,0,.31,.82]){
    const t=.5+r*u;
    face.panel(t-.012,t+.012,y+.025,y+h,'#ede5d4','metal',.079);
  }
  face.ledge(.5-r,.5+r,y+h,y+h+.046,depth,'#f0e4c9');
  face.ledge(.5-r,.5+r,y+h+.046,y+h+.222,depth-.021,trim);
  facadeMark(face,title,.5,y+h+.132,w*.897,.118,depth+.006,'#ffefd1');
  for(const side of [-1,1]){
    const [x,,z]=face.point(.5+r*.876*side,0,depth-.072),low=art.floor(x,z)+.04;
    art.cylinder(x,z,.045,y+h-low,low,'#efe1c6',8);
    art.cylinder(x,z,.063,.07,low,'#998970',8);
  }
  const [x,,z]=face.point(.5,0,depth*.5);
  art.glow(x,z,y+h-.05,1.53,3);
}

export function libraryWalk(art:SiteArt){
  const lane:Ring=[[-1432.58,-539.69],[-1432.33,-538.88],[-1432.35,-534.1],[-1432.73,-533.43],[-1435.7,-533.28]];
  art.path(lane,.409,.072,'#bdae96');
  art.lakeWalk(lane,.078);
  const green:Ring=[[-1435.9,-536.94],[-1432.73,-536.91],[-1432.73,-534.17],[-1433,-533.83],[-1435.9,-533.78]];
  art.grade(green,.05,'#81a054');
  for(const x of [-1435.59,-1433.12]){
    for(const z of [-536.53,-534.29])art.tree(x,z,.784,'#4e7839',true,'solid',.05);
    poleLight(art,x,-533.72,.488);
  }
  for(const [x,z] of [[-1434.41,-534.31],[-1434.41,-536.52]]){
    art.box(x,z,1.43,.115,.083,art.floor(x,z)+.05,'#ad8b69');
    art.box(x,z,1.46,.133,.024,art.floor(x,z)+.133,'#debd8d');
  }
  for(let i=0;i<5;i++)art.parkVehicle('scooter',-1431.97,-535.82+i*.219,-.27,.194,.045);
}
