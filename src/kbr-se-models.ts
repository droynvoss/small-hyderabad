import { apartmentYard } from './kbr-housing';
import type { KbrSouthEastKey } from './kbr-se-places';
import type { MapPoint } from './transit-data';
import type { Ring, SiteArt } from './site-model-kit';
import { block, curtain, lettering, nightEntry, porchStrip, raisedPlanter, roof } from './streetscape-model-kit';
import { buildFrontage } from './landmark-boundaries';
import index from './kbr-se-index.json';
import plans from './kbr-se-survey.json';

type Id=keyof typeof plans;

// Outlines follow the district tile. Face indices and gate depths refer to
// the adjoining street, with the nearest kerb measured along the wall normal.
function* build(art:SiteArt,id:Id){
  const {p,j,curb,levels,style,mark,accent}=plans[id];
  const h=index[id].height;
  const residential=['flats','sierra','terrace'].includes(style);
  const stone=residential?'#e1d8c8':style==='retail'?'#ada89c':'#ccc8bc';
  const house=block(art,{p:p as Ring,h},stone,'#c2bead',[0,1]);
  const front=house.faces[j],{top,grade}=house;
  const at=(u:number,d:number):MapPoint=>{
    const [x,,z]=front.point(.5+u/front.length,0,d);
    return [x,z];
  };
  const depth=Math.min(.36,curb*.62),width=Math.min(front.length*.43,1.29);
  const door=nightEntry(art,front,accent,depth,width/front.length);
  // Sierra's two neighbouring outbuildings pinch the middle of the drive.
  if(style==='sierra'){
    art.grade([at(-.71,.015),at(.68,.015),at(.11,.52),at(.11,1.14),
      at(.69,curb),at(-.69,curb)],.062,'#c1b7a5');
    art.path([at(0,.046),at(-.146,.53),at(-.146,1.18),at(0,curb+.08)],.41,.088,'#a6a39a');
  }else{
    porchStrip(art,front,.065,.935,.015,curb,'#c1b7a5',.062);
    art.path([at(0,.046),at(0,curb+.08)],Math.min(.45,width*.75),.088,'#a6a39a');
  }
  const hasYard=yield* apartmentYard(art,id);
  if(curb>.47&&(!hasYard||style==='sierra')){
    const end=style==='sierra'?.7:Math.min(1.33,front.length*.43);
    const gap=Math.min(.37,end-.11);
    yield* buildFrontage(art,[-1,1].map(s=>[at(s*end,curb-.095),at(s*gap,curb-.095)]),
      {masonry:stone,cap:'#d6d2bf',iron:'#445354',base:.14,rail:.102,pitch:1.06,picketSpacing:.087});
    if(curb>.64&&style!=='sierra')for(const side of [-1,1]){
      const u=side*end*.84;
      raisedPlanter(art,...at(u,.265),Math.atan2(front.nx,front.nz),.31,curb>1.02);
    }
  }
  if(id==='nsl-icon-banjara-hills'||style==='banquet'){
    // Visitor spaces run across the forecourt, leaving the drop-off aisle open.
    const turn=Math.atan2(-front.nx,front.nz);
    for(const side of [-1,1]){
      const mid=side*front.length*.286;
      for(const edge of [-.235,.235])
        art.path([at(mid+edge,.5),at(mid+edge,.78)],.018,.076,'#f8e9cb');
      art.parkVehicle('car',...at(mid,.643),turn,.381,.07,side===1?'#b1b8b9':'#40576c');
    }
  }
  yield;
  const upper=grade+.51,step=(top-upper-.074)/(levels-1);
  const colors=residential?['#697774','#4d6168','#697e7f']:['#507282','#566e76','#779495'];
  yield* curtain(house,levels-1,{pitch:residential?.54:.385,colors,frame:residential?stone:accent,
    band:residential||style==='civic'?'punched':style==='retail'?'curtain':'ribbon'},.51,.074);
  for(const face of house.faces){
    if(face.length<.52)continue;
    const bays=Math.max(2,Math.round(face.length/.48));
    for(let k=0;k<bays;k++){
      if(face===front&&Math.abs((k+.5)/bays-.5)<width/front.length/2+.11)continue;
      face.panel((k+.08)/bays,(k+.92)/bays,grade+.062,grade+.411,
        residential?'#414c50':colors[k%3],'glass',.022);
    }
    face.ledge(.01,.99,grade+.425,grade+.47,.058,stone);
    if(face.length<.95)continue;
    if(residential){
      const count=Math.max(1,Math.round(face.length/1.23));
      for(let n=0;n<count;n++){
        const a=(n+.1)/count,b=(n+.9)/count;
        if(style==='sierra'&&face===front){
          for(const t of [a,b])face.ledge(t-.005,t+.005,upper,top,.086,accent);
          for(let k=0;k<5;k++){
            const t=a+k*.009;
            face.ledge(t,t+.004,upper,top,.109,'#ab8058');
          }
        }
        for(let k=0;k<levels-1;k++){
          if(style==='terrace'&&k%2===1)continue;
          const floor=upper+k*step;
          const reach=face===front?Math.min(.172,curb*.62):.085;
          face.ledge(a,b,floor,floor+.033,reach,stone);
          face.panel(a,b,floor+.034,floor+.105,'#7d9291','glass',reach-.009);
          face.panel(a,b,floor+.104,floor+.115,accent,'metal',reach);
          if(style==='terrace'||style==='sierra'&&face===front){
            const [x,,z]=face.point(a+.37*(b-a),floor,reach-.018);
            art.rock(x,z,.089,.082,floor+.092,'#617d4d',k,'canopy');
          }
        }
      }
    }else if(style==='banquet'){
      // Paired piers enclose the illuminated banquet hall bays.
      for(let n=0;n<=bays;n++){
        const t=.024+n*.952/bays;
        face.ledge(t-.012,t+.012,upper,top-.064,.106,'#dbcca8');
        face.panel(t-.006,t+.006,upper+.03,top-.1,'#edca82','lamp',.112);
      }
      face.ledge(.005,.995,top-.125,top-.057,.132,accent);
    }else{
      for(let k=1;k<levels;k++){
        const y=upper+k*step;
        face.ledge(.008,.992,y-.037,y+.016,.083,style==='civic'?accent:stone);
      }
      const divisions=style==='retail'?bays:Math.max(2,Math.round(bays/3));
      for(let n=0;n<=divisions;n++){
        const t=.025+.95*n/divisions;
        face.ledge(t-.009,t+.009,upper,top,.089,style==='office'?stone:accent);
      }
    }
    yield;
  }
  // Leave the upper glazing clear and keep lettering attached to the fascia.
  const y=door+.463;
  front.ledge(.063,.937,y-.069,y+.069,depth+.012,accent);
  lettering(front,mark,y,'#fff0d0',.022,.5,depth+.021);
  roof(art,house,stone);
}

export const kbrSouthEastBuilders=Object.fromEntries((Object.keys(plans) as Id[]).map(id=>[
  `kbr-se:${id}`,(art:SiteArt)=>build(art,id),
])) as Record<KbrSouthEastKey,(art:SiteArt)=>Generator<void>>;
