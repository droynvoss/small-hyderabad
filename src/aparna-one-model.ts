import {pointInPolygon,seededRandom} from './geo.mjs';
import {buildFrontage} from './landmark-boundaries';
import {edgeFacing,poleLight,roofEdge,walls,word} from './hitec-facade';
import {frame,middle,type Ring,type SiteArt} from './site-model-kit';
import survey from './aparna-one-survey.json';

const towers=survey.towers as unknown as [string,number,number,Ring][];
const outline=survey.outline as Ring;
const stone='#cccac0',band='#e0ded3',frameColor='#57635e',glazing='#547077',rail='#778b8d';

export function* aparnaOne(art:SiteArt) {
  art.grade(outline,.051,'#929984');
  art.grade(survey.lawn as Ring,.068,'#788963');
  art.path(survey.drive as Ring,.60,.085,'#a3a498');
  // The retaining wall ends at the north access and at the service drive.
  yield* buildFrontage(art,[outline.slice(0,3),outline.slice(5)],{
    masonry:'#a6a99a',cap:'#c8c8b7',iron:'#6f7a71',base:.23,rail:.125,pitch:1.28,picketSpacing:.085,
  });
  const random=seededRandom(740192);
  for(const [i,[letter,floors,height,ring]] of towers.entries()){
    const [x,z]=middle(ring),y=Math.max(...ring.map(p=>art.floor(...p)))+.067;
    art.prism(ring,y-.41,height+.41,stone,'#b0b3a9');
    roofEdge(art,ring,y+height-.013,band,.079);
    const facades=walls(art,ring);
    for(const [j,face] of facades.entries()){
      if(face.length<.20)continue;
      const window=face.length>.49;
      const slabs=(face.length>.71&&(Math.abs(face.nz)>.47||j%3===0));
      const panes=Math.ceil(face.length/.43);
      for(let level=0;level<floors;level++){
        const low=y+.17+(height-.39)*level/floors,step=(height-.39)/floors;
        if(window){
          face.panel(.055,.945,low+.040,low+step*.77,j%3===0?'#5f7471':glazing,'glass',.017);
          for(let k=1;k<panes;k++){
            const t=k/panes;
            face.panel(t-.012,t+.012,low+.035,low+step*.8,frameColor,'metal',.025);
          }
          if((i+level*11+j*7)%13<2)face.panel(.22,.35,low+.10,low+step*.67,'#caac78','window-light',.029);
        }
        if(slabs)face.ledge(.038,.962,low-.035,low+.013,.119,band);
        if(slabs&&level>0)face.panel(.064,.936,low+.055,low+.125,rail,'glass',.108);
      }
      if(j%2===0)face.ledge(.009,.039,y+.11,y+height-.09,.072,frameColor);
    }
    const top=frame(ring);
    art.box(...top.at(0,0),.55,.41,.26,y+height,'#bbbfb5',top.angle);
    const face=edgeFacing(facades,0,1);
    face.ledge(.25,.75,y+.22,y+.28,.24,band);
    word(face,letter,.5,y+.39,.022,'#ede8d5',false,.036);
    art.uplight(x,z+top.d*.51,3.2,6.2);
    yield;
  }
  const club=survey.club as Ring,deck=survey.clubDeck as Ring;
  const [x,z]=middle(club),y=art.floor(x,z)+.10;
  art.grade(deck,.062,'#adac9b');
  art.prism(club,y-.39,2.37,'#bfc2b0','#9ba9a2');
  roofEdge(art,club,y+2.01,'#e2dfd1',.063);
  for(const face of walls(art,club)){
    for(let level=0;level<5;level++){
      const low=y+.11+level*.35;
      face.panel(.035,.965,low,low+.268,'#5c7271','glass');
      face.ledge(.03,.97,low+.262,low+.304,.064,band);
    }
  }
  const clubhouse=edgeFacing(walls(art,club),0,1);
  word(clubhouse,'CLUB ONE',.51,y+.422,.035,'#e9e6d8',false,.072);
  for(const [treeX,treeZ] of [[-728.4,-41.8],[-726.8,-40.9],[-723.4,-42.4],[-715.9,-42.7],[-715.5,-47.7],
    [-718.8,-47.3],[-729.4,-52],[-722.2,-55.1],[-722.4,-53.9],[-714.4,-46.9]] as const){
    if(!pointInPolygon(treeX,treeZ,outline))continue;
    art.tree(treeX,treeZ,.49+random()*.28,'#71875d',random()>.65);
  }
  for(const [lightX,lightZ] of [[-719.6,-56.4],[-721.7,-49.9],[-714.9,-47.3],[-722.0,-43.0]])poleLight(art,lightX,lightZ,.64);
}
