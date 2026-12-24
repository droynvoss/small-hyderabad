import { compoundWall, gardenTree, shrub } from './alwal-scenery';
import { equipment, edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { pointInPolygon } from './geo.mjs';
import data from './green-valley-apartments.json';

type Neighbourhood = keyof typeof data;
type Grounds = {outline:Ring;walls:Ring[];approach:Ring;paths:Ring[];trees:Ring;parts:{p:Ring;h:number}[]};
const survey=data as unknown as Record<Neighbourhood,Grounds>;
const stone=['#d5c8b1','#c8baa3','#ded2ba','#c2b5a0'];

export function* greenValley(art:SiteArt,key:Neighbourhood) {
  const {walls:boundaries,approach,paths,trees,parts}=survey[key];
  for(const boundary of boundaries){
    for(let i=0;i<boundary.length-1;i+=4){
      compoundWall(art,boundary.slice(i,i+5),.192,'#acaa92');
      yield;
    }
  }
  art.path(approach,.42,.051,'#a8a69a');
  for(const [i,path] of paths.entries())art.path(path,i===0?.35:.24,.050,i===0?'#8c8c7f':'#b9ac92');
  for(const [i,[x,z]] of trees.entries()){
    if(parts.some(part=>pointInPolygon(x,z,part.p)))continue;
    if(i%4===3)shrub(art,x,z,.16,i+117);
    else gardenTree(art,x,z,.65+(i%7)*.082,i+102);
    if(i%13===3)poleLight(art,x+.12,z+.12,.53);
  }
  for(const [i,part] of parts.entries()){
    const f=frame(part.p),y=art.floor(f.x,f.z),base=Math.min(...part.p.map(p=>art.floor(...p)))-.083;
    const top=y+part.h,paint=stone[i%stone.length];
    art.prism(part.p,base,top-base,paint,'#aaa599');
    roofEdge(art,part.p,top+.018,'#dad0b9',.064);
    const faces=walls(art,part.p),front=edgeFacing(faces,-.58,.76);
    const floors=Math.round(part.h/.29),pitch=part.h/floors;
    for(const [j,face] of faces.entries()){
      if(face.length<.24)continue;
      if(face.length>.8)face.ledge(.035,.968,y+.081,y+.149,.042,'#b8ac93');
      const cols=Math.max(1,Math.round(face.length/.36));
      for(let a=0;a<cols;a++){
        const l=(a+.15)/cols,r=(a+.87)/cols;
        for(let row=0;row<floors;row++){
          const low=y+.055+row*pitch;
          face.panel(l,r,low+.061,low+pitch*.77,'#647571','glass',.023);
          if((j+a+row)%5===0)face.panel(l+.007,r-.007,low+.079,low+pitch*.65,'#c4a778','window-light',.030);
          if(row>0&&j%2===0&&cols>1){
            face.ledge(l-.023,r+.011,low-.012,low+.029,.084,'#dfd0b5');
            face.panel(l-.007,r+.008,low+.020,low+.077,'#979d8c','metal',.092);
            face.ledge(l-.012,r+.011,low+.078,low+.087,.098,'#807f71');
          }else{
            face.ledge(l,r,low+.047,low+.064,.046,'#d5c6ad');
          }
        }
      }
      if(j%6===5)yield;
    }
    if(f.w>1&&f.d>.8&&pointInPolygon(f.x,f.z,part.p)){
      equipment(art,f,0,0,Math.min(f.w*.25,.52),Math.min(f.d*.28,.43),top,.14);
      for(const v of [-.14,.14]){
        if(!pointInPolygon(...f.at(.02,v),part.p))continue;
        art.cylinder(...f.at(.02,v),.073,.098,top+.14,'#78827b',10);
      }
    }
    const [x,,z]=front.point(.47,y,.059),entry=yard(art,x,z,Math.atan2(-front.nx,front.nz));
    const baseStep=Math.min(y-.039,entry.grade(0,.19));
    const width=Math.min(.58,front.length*.65);
    entry.box(0,.118,width,.264,Math.max(.06,y+.087-baseStep),baseStep,'#bdb298');
    entry.box(0,.075,width+.050,.167,.043,y+.295,'#bfb39b');
    front.panel(.39,.56,y+.085,y+.292,'#76817a','glass',.036);
    art.lamp(...entry.at(0,.098),y+.270);
    if(i===0&&key==='trendset'){
      front.ledge(.22,.72,y+.354,y+.498,.153,'#51473f');
      word(front,'VALLEY VIEW',.47,y+.426,Math.min(.026,front.length*.011),'#f3ddb6',false,.164,'lamp');
    }
    yield;
  }
}

