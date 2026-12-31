import { edgeFacing, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { frame, middle, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { pointInPolygon } from './geo.mjs';
import type { MapPoint } from './transit-data';

export type StreetscapePart = { p:Ring; h:number; holes?:Ring[] };
export type StreetscapeSurvey = {
  parts:StreetscapePart[];
  approach?:Ring;
  walk?:Ring[];
  lamps?:MapPoint[];
  water?:Ring;
  grounds?:Ring;
};

const warm='#f2bc78';

export function block(art:SiteArt,part:StreetscapePart,wall:string,roof:string,heading:MapPoint){
  const axis=frame(part.p);
  const {low,high}=art.gradeRange(part.p);
  const grade=Math.max(art.floor(...middle(part.p)),high-part.h+Math.min(part.h,.34));
  const base=Math.min(grade,low)-.07;
  const top=grade+part.h;
  art.prism(part.p,base,top-base,wall,roof,part.holes);
  const faces=walls(art,part.p);
  return {faces,front:edgeFacing(faces,...heading),axis,grade,top,part};
}

export type Exterior = ReturnType<typeof block>;

type Glazing = { pitch?:number; band:'ribbon'|'punched'|'curtain'; colors:string[]; frame:string };

export function glazedLevel(face:Wall,floor:number,low:number,high:number,style:Glazing) {
  const bays=Math.max(2,Math.min(22,Math.round(face.length/(style.pitch??.43))));
  const inset=style.band==='punched'?.18:style.band==='ribbon'?.044:.035;
  const step=(high-low)*.035;
  const bottom=low+(style.band==='punched'?.19:style.band==='ribbon'?.22:.055)*(high-low);
  const top=high-(style.band==='punched'?.16:style.band==='ribbon'?.135:.045)*(high-low);
  face.panel(.018,.982,bottom-step,top+step,style.frame,'solid',.013);
  for(let bay=0;bay<bays;bay++){
    const noise=bay*17+floor*13;
    const a=(bay+inset)/bays,b=(bay+1-inset)/bays;
    face.panel(a,b,bottom,top,style.colors[noise%style.colors.length],'glass',.018);
    if(noise%9===1||noise%13===4)
      face.panel(a+.018/bays,b-.018/bays,bottom+step,top-step,warm,'window-light',.021);
  }
}

export function* curtain(outer:Exterior,levels:number,style:Glazing,baseOffset=.44,roofOffset=.14) {
  const bottom=outer.grade+baseOffset;
  const step=(outer.top-bottom-roofOffset)/levels;
  for(let level=0;level<levels;level++){
    const low=bottom+step*level;
    for(const face of outer.faces){
      if(face.length<.23)continue;
      glazedLevel(face,level,low,low+step,style);
      if(style.band!=='punched')
        face.panel(.012,.988,low+.009,low+step*.101,style.frame,'metal',.025);
    }
    if(level%3===1)yield;
  }
}

export function lettering(face:Wall,text:string,y:number,color='#fff5db',cell=.044,center=.5,depth=.081,lit=true) {
  const size=Math.min(cell,face.length*.83/(4*text.length));
  word(face,text,center,y,size,color,false,depth,lit?'lamp':'solid');
}

export function roof(art:SiteArt,outer:Exterior,rim:string,plant=true){
  roofEdge(art,outer.part.p,outer.top+.047,rim,.078);
  if(!plant)return;
  const {axis,top,part}=outer;
  // The roof centroid can fall in a courtyard on a U-shaped building.
  if(part.holes?.length||axis.w*axis.d<1.4)return;
  const [x,z]=middle(part.p);
  if(!pointInPolygon(x,z,part.p))return;
  const w=Math.min(.72,axis.w*.21),d=Math.min(.5,axis.d*.21);
  art.box(x,z,w,d,.11,top,'#a19f92',axis.angle);
  const c=Math.cos(axis.angle),s=Math.sin(axis.angle);
  const dx=x-axis.x,dz=z-axis.z;
  equipment(art,axis,dx*c-dz*s,dx*s+dz*c,w*.85,d*.87,top+.105,.105);
}

export function nightEntry(art:SiteArt,face:Wall,paint:string,depth=.42,share=.62,glass='#52787a',at=.5) {
  const [cx,,cz]=face.point(at,0,.055);
  const grade=art.floor(cx,cz);
  const y=grade+.022;
  const half=Math.min(share/2,1.12/face.length);
  const a=at-half,b=at+half;
  face.panel(a,b,y+.036,y+.37,'#363e3b','solid',.043);
  for(let i=0;i<4;i++){
    const left=a+(b-a)*(i+.07)/4,right=a+(b-a)*(i+.93)/4;
    face.panel(left,right,y+.043,y+.348,glass,'glass',.051);
    if(i===1||i===2)face.panel(left+.012,right-.012,y+.081,y+.308,'#dfb57d','lamp',.055);
  }
  face.ledge(a-.028,b+.028,y+.39,y+.472,depth,paint);
  for(const t of [a+.025,b-.025]){
    const [x,,z]=face.point(t,0,depth-.042),floor=art.floor(x,z);
    art.cylinder(x,z,.033,Math.max(.09,y+.39-floor),floor,'#a8a496',8);
    art.lamp(x,z,y+.345);
  }
  return y;
}

export function porchStrip(art:SiteArt,face:Wall,left:number,right:number,back:number,front:number,color:string,offset=.09){
  const corners=[[left,back],[right,back],[right,front],[left,front]].map(([t,depth])=>{
    const [x,,z]=face.point(t,0,depth);
    return [x,z] as MapPoint;
  });
  art.grade(corners,offset,color);
}

export function raisedPlanter(art:SiteArt,x:number,z:number,angle:number,width=.48,tree=false) {
  const y=art.floor(x,z)+.064;
  art.box(x,z,width,.32,.13,y,'#acab8d',angle);
  art.box(x,z,width*.88,.25,.024,y+.114,'#7a735a',angle);
  if(tree)art.tree(x,z,.56,'#68875d',true);
  else for(const side of [-1,0,1])art.rock(x+side*width*.25*Math.cos(angle),z-side*width*.25*Math.sin(angle),.091,.12,y+.14,'#597c54',side);
}

export function bollard(art:SiteArt,x:number,z:number){
  const y=art.floor(x,z)+.098;
  art.cylinder(x,z,.027,.125,y,'#626a65',7,.023);
  art.box(x,z,.035,.035,.026,y+.100,'#f0bc7e',0,'lamp');
}

export function footpath(art:SiteArt,segment:Ring,color='#b7b3a5'){
  art.path(segment,.245,.076,'#96998b');
  art.path(segment,.196,.091,color);
}

export function* street(art:SiteArt,survey:StreetscapeSurvey) {
  if(survey.approach){
    art.path(survey.approach,.59,.084,'#acac9d');
    art.path(survey.approach,.47,.10,'#bcb4a5');
    const [a,b]=survey.approach;
    const angle=Math.atan2(b[0]-a[0],b[1]-a[1]);
    for(const side of [-1,1]){
      const x=a[0]+side*.27*Math.cos(angle),z=a[1]-side*.27*Math.sin(angle);
      bollard(art,x,z);
    }
  }
  for(const [i,path] of (survey.walk??[]).entries()){
    footpath(art,path);
    if(i%7===6)yield;
  }
  for(const [i,p] of (survey.lamps??[]).entries()){
    poleLight(art,...p,.52+(i%3)*.038);
    if(i%8===7)yield;
  }
}

export function gate(art:SiteArt,a:MapPoint,b:MapPoint,color:string,open=true){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const point=(t:number,height:number):Point3=>{
    const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
    return [x,art.floor(x,z)+height,z];
  };
  for(const t of [0,1]){
    const [x,y,z]=point(t,0);
    art.box(x,z,.13,.13,.49,y,'#d3cab6');
    art.box(x,z,.16,.16,.044,y+.49,'#e0d5bd');
    art.lamp(x,z,y+.54);
  }
  const rails=open?[[0,.22],[.78,1]]:[[0,1]];
  for(const [from,to] of rails){
    for(const h of [.16,.38])art.beam(point(from,h),point(to,h),.017,color);
    const count=Math.max(2,Math.ceil(length*(to-from)/.105));
    for(let i=0;i<count;i++){
      const t=from+(to-from)*(i+.5)/count;
      art.beam(point(t,.10),point(t,.43),.013,color);
    }
  }
}
