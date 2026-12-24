import { schoolSign } from './school-signs';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { frame, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { courtPaving, gardenTree, plantedBed, shrub, stoneWalk } from './alwal-scenery';
import { bolarumSurvey, drawBisonCourse, masonryBoundary, rectangle, woodedGround, type BolarumPart, type Roof } from './bolarum-landscape';
import type { BolarumGroundKey } from './bolarum-places';

const roofColors:Record<Roof,string>={
  tile:'#a16d56',light:'#b8b8a0',blue:'#829ca6',green:'#8f9e81',
};
const ivory='#e0d7bc',sill='#b9b6a3',stone='#b2aa91',brick='#a06d58';

function hipRoof(art:SiteArt,outline:Ring,y:number,roof:Roof,rise:number) {
  const f=frame(outline),paint=roofColors[roof];
  let area=0;
  for(let i=1;i<outline.length;i++){
    const [a,b]=outline[i-1],[c,d]=outline[i];
    area+=(a-f.x)*(d-f.z)-(b-f.z)*(c-f.x);
  }
  if(Math.abs(area)<f.w*f.d*1.71){
    art.prism(outline,y,.07,paint,paint);
    roofEdge(art,outline,y+.060,ivory,.037);
    return;
  }
  const x=f.w*.5+.058,z=f.d*.5+.075,ridge=Math.max(.04,x-z*.84);
  const at=(u:number,v:number,h:number):Point3=>{const [x,z]=f.at(u,v);return [x,h,z];};
  for(const side of [-1,1]){
    art.surface([at(-x,side*z,y),at(x,side*z,y),at(ridge,0,y+rise),at(-ridge,0,y+rise)],side<0&&roof==='tile'?'#b47b60':paint);
    art.surface([at(side*x,-z,y),at(side*x,z,y),at(side*ridge,0,y+rise)],roof==='tile'?'#ab785d':paint);
    art.beam(at(-x,side*z,y-.015),at(x,side*z,y-.015),.043,ivory);
    if(roof==='tile')for(let i=0;i<3;i++){
      const t=(i+1)/4,r=x+(ridge-x)*t;
      art.beam(at(-r,side*z*(1-t),y+rise*t+.009),at(r,side*z*(1-t),y+rise*t+.009),.011,'#bf9273');
    }
  }
  art.beam(at(-ridge,0,y+rise),at(ridge,0,y+rise),.029,paint);
}

function lowBlock(art:SiteArt,part:BolarumPart,school=false){
  const {p,roof,height,at:[x,z]}=part, y=art.floor(x,z),base=Math.min(...p.map(([a,b])=>art.floor(a,b)))-.055;
  const top=y+height,paint=roof==='tile'?'#d5c6a6':school?'#d5d2c0':'#c7c4ad';
  art.prism(p,base,top-base,paint,roofColors[roof]);
  roofEdge(art,p,y+.084,stone,.051);
  if(roof==='tile'||school&&roof!=='light')hipRoof(art,p,top-.026,roof,roof==='tile'?.21:.11);
  else roofEdge(art,p,top-.005,'#c2c3b0',.052);
  const faces=walls(art,p);
  for(const [j,edge] of faces.entries()){
    if(edge.length<.40)continue;
    const count=Math.max(1,Math.floor(edge.length/(school?.37:.47)));
    for(let i=0;i<count;i++){
      const a=(i+.18)/count,b=(i+.79)/count,h=y+height*.73, low=y+height*.28;
      edge.panel(a,b,low,h,'#596b65','glass',.015);
      edge.panel((a+b)*.5-.008/edge.length,(a+b)*.5+.008/edge.length,low,h,'#a4a99d','solid',.022);
      edge.ledge(a-.012/count,b+.012/count,low-.031,low+.007,.06,sill);
      if(school)edge.ledge(a-.023/count,b+.023/count,h+.018,h+.043,.059,'#b7b9a6');
      if((i*13+j*17+Math.floor(z))%13===0)edge.panel(a+.016/count,b-.012/count,low+.028,h-.025,'#d8b37d','lamp',.019);
    }
  }
  const broad=faces.reduce((a,b)=>a.length>b.length?a:b);
  if(roof==='tile'&&broad.length>1.52){
    const {nx,nz}=broad, yDeck=y+.079;
    broad.ledge(.13,.88,yDeck-.05,yDeck,.28,stone);
    broad.ledge(.09,.93,top-.088,top-.027,.32,'#b1886c');
    for(const k of [.15,.41,.64,.88]){
      const [x,,z]=broad.point(k,0,.245),ground=art.floor(x,z);
      art.box(x,z,.065,.064,Math.max(.32,top-ground-.051),ground,ivory);
    }
    const [a,,b]=broad.point(.52,0,.34);
    art.box(a,b,.33,.12,.047,yDeck-.045,sill,Math.atan2(nx,nz));
  }
  return faces;
}

function* cantonment(art:SiteArt){
  for(const point of bolarumSurvey.context){
    const faces=lowBlock(art,point);
    if(point.roof==='tile'&&faces.length>3){
      const face=faces.reduce((a,b)=>a.length>b.length?a:b);
      const [u,,v]=face.point(.60,0,.54);
      if(Math.round(point.at[0])%3===0)shrub(art,u,v,.125,Math.round(point.at[0]),true);
    }
    yield;
  }
  yield* woodedGround(art,bolarumSurvey.trees[2]);
}

function facadeBrick(edge:ReturnType<typeof walls>[number],y:number){
  edge.panel(.01,.99,y+.033,y+.394,brick,'solid',.016);
  const cols=Math.ceil(edge.length/.15);
  for(let row=0;row<7;row++){
    const h=y+.04+row*.052;
    edge.panel(.01,.99,h,h+.006,'#c09a7d','solid',.019);
    const shift=row%2?.5:0;
    for(let k=1;k<cols;k++){
      const t=(k-shift)/cols;
      edge.panel(t-.004/edge.length,t+.003/edge.length,h,h+.051,'#c09a7d','solid',.02);
    }
  }
}

function* policeStation(art:SiteArt){
  const [main,...outbuildings]=bolarumSurvey.police;
  const {p,at:[x,z]}=main, y=art.floor(x,z), f=frame(p);
  const lower=Math.min(...p.map(([x,z])=>art.floor(x,z)))-.071;
  const base=y+.02,top=y+1.104;
  art.prism(p,lower,top-lower,'#e5ddc1','#bab6a1');
  const faces=walls(art,p),front=edgeFacing(faces,1,0);
  for(const edge of faces){
    if(edge.length<.36)continue;
    if(edge.length>1.05)facadeBrick(edge,base);
    edge.ledge(.00,1,base+.445,base+.478,.043,'#b2745d');
    edge.ledge(.01,.99,top-.060,top+.045,.056,'#b47763');
    const bays=Math.max(1,Math.round(edge.length/.69));
    for(let i=0;i<bays;i++){
      const a=(i+.265)/bays,b=(i+.735)/bays,t=(i+.5)/bays;
      edge.panel(a-.020,b+.020,y+.675,y+.967,'#dddacb','solid',.03);
      edge.panel(a,b,y+.704,y+.938,'#596b63','glass',.04);
      edge.panel(t-.007/edge.length,t+.007/edge.length,y+.707,y+.934,'#c6c7b2','solid',.046);
      if(i%3===1)edge.panel(a+.004,t-.009,y+.717,y+.92,'#d9b581','lamp',.045);
    }
  }
  for(const t of [.04,.24,.47,.72,.96])front.panel(t-.017,t+.017,base+.471,top-.005,'#b9755c','solid',.073);
  for(const t of [.20,.81])front.panel(t-.054,t+.054,y+.10,y+.339,'#74817b','glass',.04);
  front.panel(.414,.614,y+.041,y+.386,'#d2cbb6','solid',.034);
  front.panel(.436,.593,y+.055,y+.373,'#62776e','glass',.043);
  front.panel(.511,.517,y+.06,y+.371,'#d4d7c8','solid',.047);
  front.ledge(.309,.706,base+.390,base+.435,.47,'#75917e');
  for(const t of [.331,.684]){
    const [u,,v]=front.point(t,0,.402),ground=art.floor(u,v);
    art.box(u,v,.039,.041,base+.406-ground,ground,'#899886');
    shrub(art,u,v,.11,t<.5?32:71,true);
  }
  const [a,,b]=front.point(.514,0,.61);
  const angle=Math.atan2(front.nx,front.nz);
  courtPaving(art,a,b,Math.min(3.90,front.length*1.05),1.18,angle,'#b8ad94');
  for(let step=0;step<3;step++){
    const [u,,v]=front.point(.51,0,.138+step*.095),ground=art.floor(u,v);
    art.box(u,v,.83,.152,.084-step*.024,ground+.021,'#b5a995',angle);
  }
  front.panel(.37,.645,y+.509,y+.662,'#526077','solid',.05);
  word(front,'BOLLARUM',.51,y+.60,.012,'#e8dfcb',false,.055);
  word(front,'POLICE STATION',.51,y+.55,.010,'#e8dfcb',false,.055);
  const [u,,v]=front.point(.90,0,.88);
  gardenTree(art,u,v,1.18,152);
  for(const t of [.14,.86]){
    const [x,,z]=front.point(t,0,.57);
    art.uplight(x,z,2.7,8);
    plantedBed(art,x+front.nx*.25,z+front.nz*.25,.22,.34,t<.5?107:118);
  }
  for(const part of outbuildings){lowBlock(art,part);yield;}
  const entry=[[a,b],[a+front.nx*.76,b+front.nz*.76],[a+front.nx*1.14,b+front.nz*1.14]] as Ring;
  stoneWalk(art,entry,.40);
  const [v0,v1]=f.at(f.w*.27,-f.d*.70);
  gardenTree(art,v0,v1,.96,153);
}

function* apsBolarum(art:SiteArt){
  for(const [i,part] of bolarumSurvey.aps.entries()){
    const faces=lowBlock(art,part,true);
    if(i===1){
      const front=edgeFacing(faces,.10,.98),[x,z]=part.at,y=art.floor(x,z);
      front.ledge(.31,.67,y+.31,y+.40,.30,'#64798a');
      schoolSign(front,'ARMY PUBLIC SCHOOL',y+.54,.047,1.2,.218,'APS BOLARUM');
      for(const k of [.33,.65]){
        const [u,,v]=front.point(k,0,.22);
        art.uplight(u,v,2.4,5);
      }
    }
    yield;
  }
  const field:Ring=[[652.25,-1069.82],[657.83,-1068.9],[657.43,-1059.17],[651.11,-1060.35]];
  art.grade(field,.027,'#b59b70');
  const f=frame(field), border=rectangle(f.x,f.z,f.w*.85,f.d*.80,f.angle);
  art.path([...border,border[0]],.028,.033,'#caba8f');
  const court:Ring=[[651.09,-1054.63],[652.97,-1054.16],[652.63,-1051.06],[650.82,-1051.43]];
  art.grade(court,.043,'#a9a68d');
  const plaza=frame(court);
  courtPaving(art,plaza.x,plaza.z,plaza.w*.88,plaza.d*.83,plaza.angle);
  stoneWalk(art,[[650.43,-1046.86],[650.44,-1049.10],[650.87,-1052.46]],.36);
  for(const [i,[x,z]] of [[650.14,-1047.01],[651.24,-1046.7],[651.67,-1051.61],[651.27,-1054.46],[655.95,-1056.56],[657.49,-1061.01],[658.04,-1064.08],[651.85,-1066.13],[652.2,-1062.64]].entries()){
    gardenTree(art,x,z,.68+i%3*.12,215+i,i%4===0?'flower':'shade');
    if(i%3===1)poleLight(art,x-.21,z+.13,.64);
  }
  for(const [x,z] of [[650.89,-1046.9],[651.61,-1054.7]]){
    const bed=oval(x,z,.23,.38,14);
    art.grade(bed,.033,'#859367');
    shrub(art,x,z,.16,82+Math.round(x),true);
  }
  yield* masonryBoundary(art,[
    [[654.98,-1044.74],[656.32,-1048.21],[657.09,-1051.73],[657.40,-1055.2],[658.1,-1058.78]],
    [[653.72,-1044.73],[651.34,-1045.18]],[[649.68,-1045.61],[647.9,-1046.16]],
  ],'school');
}

export const bolarumGroundBuilders:Record<BolarumGroundKey,(art:SiteArt)=>Generator>={
  'bolarum-grounds:golf':drawBisonCourse,'bolarum-grounds:cantonment':cantonment,
  'bolarum-grounds:police':policeStation,'bolarum-grounds:aps':apsBolarum,
};
