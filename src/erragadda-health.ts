import { type SiteArt, type Ring } from './site-model-kit';
import { boundary } from './cantonment-landscape';
import { walls, word, poleLight, edgeFacing } from './hitec-facade';
import { yard } from './heritage-district-kit';
import survey from './erragadda-health-survey.json';

type Grounds={
  grounds:Ring; edges:Ring[]; paths:Ring[];
  blocks:[Ring,number,Ring[]?][];
  trees:[number,number,number][];
};

// The two campuses face different roads. Keep the old service lanes in
// the road layer and only draw the short connecting walks and forecourts.
export function* erragaddaHealth(art:SiteArt,key:keyof typeof survey){
  const {grounds,edges,paths,blocks,trees}=survey[key] as Grounds;
  const unani=key==='unani',trim='#fffbeb',accent=unani?'#296e72':'#346e9c';
  art.grade(grounds,.009,unani?'#b6cd93':'#a9c78a');
  for(const run of edges)boundary(art,run,.235);
  for(const [i,path] of paths.entries())art.path(path,i===0?.43:.235,.035,i===0?'#baa789':'#e6cd9e');
  yield;

  for(const [index,[ring,n,holes=[]]] of blocks.entries()){
    const datum=ring.map(([x,z])=>art.floor(x,z));
    const base=Math.min(...datum)-.075,floor=Math.max(...datum)+.036;
    const pitch=index===0?.432:.372,top=floor+pitch*n;
    const wall=unani?(index%2?'#f4e2c4':'#fff1d7'):(index%2?'#f6e8d4':'#e8eff0');
    const roof=n>1?'#e1e5dd':index%2?'#db9770':'#aac4cd';
    art.prism(ring,base,top-base,wall,roof,holes,'architectural');
    const outer=walls(art,ring);
    const front=edgeFacing(outer,unani?.23:.92,unani?-.97:.4);
    for(const face of [...outer,...holes.flatMap(p=>walls(art,p,true))]){
      if(face.length<.28)continue;
      const count=Math.max(1,Math.floor(face.length/.42));
      face.ledge(0,1,top-.036,top+.045,.04,trim);
      for(let f=0;f<n;f++){
        const y=floor+f*pitch;
        if(n>1)face.panel(0,1,y+pitch-.062,y+pitch-.031,unani?'#d89655':'#78aaba');
        for(let j=0;j<count;j++){
          if(face===front&&f===0&&Math.abs((j+.5)/count-.5)*face.length<.35)continue;
          const a=(j+.19)/count,b=(j+.81)/count;
          const lit=(j*7+f*3+index)%11===1;
          face.panel(a,b,y+.103,y+pitch-.105,lit?'#ffc983':'#376679',lit?'window-light':'glass');
          if(index<3)face.ledge(a-.04/count,b+.04/count,y+pitch-.11,y+pitch-.089,.056,trim);
        }
      }
    }
    for(const court of holes){
      art.grade(court,.04,'#88ad62');
      const x=(court[0][0]+court[2][0])/2,z=(court[0][1]+court[2][1])/2;
      art.tree(x,z,index===1?.73:1.12,'#5b994c',false,'canopy');
    }
    if(front.length>.68){
      const w=Math.min(.49,.55/front.length);
      front.panel(.5-w*.56,.5+w*.56,floor-.13,floor+.29,'#2d515e','glass',.036);
      front.ledge(.5-w,.5+w,floor+.29,floor+.35,index===0?.41:.19,accent);
      if(index===0){
        // Tie the level entrance to the sloping forecourt below the canopy.
        const [cx,,cz]=front.point(.5,0,.04);
        const entry=yard(art,cx,cz,Math.atan2(-front.nx,front.nz));
        const landing=Math.min(.84,w*front.length*1.52);
        const rise=floor-entry.grade(0,.63)-.04;
        const steps=Math.max(1,Math.min(9,Math.ceil(rise/.052)));
        for(let k=0;k<steps;k++){
          const d=(k+.5)*.62/steps,y=entry.grade(0,d)-.04;
          const tread=floor-rise*k/steps;
          if(tread>y)entry.box(0,d,landing,.62/steps+.002,tread-y,y,'#eee5d0');
        }
        for(const t of [.5-w*.87,.5+w*.87]){
          const [x,,z]=front.point(t,0,.31),y=art.floor(x,z);
          art.cylinder(x,z,.044,floor+.31-y,y,trim,8);
          art.uplight(x,z,1.8,3);
        }
        const sign=unani?'NRIUMSD':'IMH',cell=Math.min(.07,front.length*.72/(sign.length*4));
        const half=cell*(sign.length*2+1)/front.length;
        front.ledge(.5-half,.5+half,top-.05,top+.39,.075,accent);
        word(front,sign,.5,top+.17,cell,trim,false,.102);
      }
    }
    if(index<3){
      const [x,,z]=front.point(.23,top,-.43);
      art.box(x,z,.46,.44,.212,top,'#d1dcd5');
      art.cylinder(x,z,.126,.17,top+.212,'#55757b',10);
    }
    yield;
  }

  const gate=unani?yard(art,-310.15,-480.69,.24):yard(art,-304.67,-506.93,-.345);
  for(const s of [-1,1]){
    const [x,z]=gate.at(s*.8,0),y=art.floor(x,z);
    gate.box(s*.8,0,.18,.23,.59,y,trim);
    gate.box(s*.8,0,.23,.28,.054,y+.59,accent);
    poleLight(art,...gate.at(s*.86,.34),.76);
  }
  // Sampled planting pockets leave space for mature crowns, perimeter
  // walls, roof overhangs and footpaths. Yield while filling larger groves.
  const colours=['#407c53','#619340','#759c49','#518658','#33795f','#77a655'];
  for(const [i,[x,z,h]] of trees.entries()){
    art.tree(x,z,h,colours[i%colours.length],i%29===3,'canopy');
    if(i%24===23)yield;
  }
}
