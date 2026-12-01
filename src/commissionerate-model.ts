import { commissionerateCenter, commissionerateTurn, commissionerateVolumes } from './commissionerate-layout';
import { yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { middle, type Ring, type SiteArt } from './site-model-kit';

const cobalt='#2e5085', mullion='#607b86', glass=['#326575','#397483','#3e7a86','#31646e','#487e85'];
const grid=['#32568d','#33588f','#345991','#375c92','#31558b'];

export function* buildCommissionerate(art:SiteArt) {
  const s=yard(art,...commissionerateCenter,commissionerateTurn),ground=s.grade(0,0);
  const mainFace=2.46,back=-2.86,west=-4.78,east=4.76,cap=ground+7.47,lintel=cap-.78;
  const podium=ground+.68;
  const deck:Ring=[[-5.04,-2.85],[4.99,-2.85],[4.99,3.04],[3.91,3.20],[-3.88,3.20],[-5.04,2.86]].map(([u,v])=>s.at(u,v));
  art.prism(deck,ground-.24,podium-ground+.24,'#a2aaa6','#b1b7ad');
  const deckFace=edgeFacing(walls(art,deck),0,1);
  deckFace.ledge(.03,.97,podium-.115,podium+.012,.077,'#c6c9bc');
  for(let i=0;i<15;i++){
    const a=(i+.047)/15,b=(i+.945)/15;
    deckFace.panel(a,b,ground+.095,podium-.138,i%4===1?'#657f83':'#50717a','glass',.034);
  }
  const yardRing:Ring=[[-5.45,3.19],[-3.45,3.09],[3.95,3.16],[5.35,3.72],[4.51,6.48],[1.1,7.07],[-3.97,5.50],[-5.45,4.46]]
    .map(([u,v])=>s.at(u,v));
  art.grade(yardRing,.034,'#849777');
  art.path([s.at(-5.29,3.74),s.at(-3.64,3.83),s.at(3.17,3.96),s.at(4.82,4.27)],.77,.058,'#b9b7a7');
  art.path([s.at(-4.31,3.87),s.at(-1.83,5.14),s.at(1.34,5.58),s.at(3.95,4.63)],.22,.053,'#c0beb0');
  yield;

  for(const [volume,{outline,height,floors}] of commissionerateVolumes.entries()){
    const top=ground+height,base=podium-.05,frame=(top-base-.12)/floors;
    art.prism(outline,base,top-base,'#4f696f',volume===2?'#9aab9f':'#7f9698');
    for(const [side,face] of walls(art,outline).entries()){
      const bays=Math.max(1,Math.ceil(face.length/.30));
      for(let floor=0;floor<floors;floor++){
        const y=base+floor*frame;
        face.ledge(.002,.998,y+.012,y+frame*.13,.039,floor%5===0?'#879da0':mullion);
        for(let column=0;column<bays;column++){
          const a=(column+.035)/bays,b=(column+.965)/bays;
          const lit=(column*11+floor*7+side*7+volume*9)%59<4;
          const color=glass[(Math.floor(column/2)+Math.floor(floor/4)+volume+side)%glass.length];
          face.panel(a,b,y+frame*.145,y+frame*.94,lit?'#85958d':color,lit?'lamp':'glass',.028);
        }
        if(floor%5===2)yield;
      }
      face.ledge(0,1,top-.118,top+.022,.045,'#94a7a3');
    }
    roofEdge(art,outline,top+.035,'#9aa9a3',.056);
    if(volume===0){
      const [x,z]=middle(outline);
      art.box(x,z,1.16,1.08,.041,top+.044,'#768d87',s.angle);
      for(const u of [-.33,.33])s.box(-3.18+u,-.64,.02,.72,.012,top+.084,'#c6c6ad');
      for(const z of [-.97,-.31])s.box(-3.18,z,.66,.018,.012,top+.084,'#c6c6ad');
    }
    yield;
  }

  const skin=(u:number,v:number,w:number,d:number,low:number,high:number)=>{
    const footprint=s.rectangle(u,v,w,d);
    art.prism(footprint,low,high-low,cobalt,'#76878c');
    for(const [side,face] of walls(art,footprint).entries()){
      const across=Math.max(1,Math.ceil(face.length/.233)),rows=Math.max(1,Math.ceil((high-low)/.228));
      for(let j=0;j<rows;j++)for(let i=0;i<across;i++){
        const a=i/across,b=(i+1)/across;
        const y=low+(high-low)*j/rows,top=low+(high-low)*(j+1)/rows;
        face.panel(a+.024/across,b-.024/across,y+.007,top-.007,grid[(i*3+j*7+side)%grid.length],'glass',.025);
      }
      face.ledge(0,1,high-.033,high+.031,.044,'#889ba5');
    }
  };
  for(const v of [mainFace,back]){
    skin((west+east)/2,v,east-west+.74,.79,lintel,cap);
    for(const u of [west,east])skin(u,v,.76,.79,ground+.06,lintel);
    yield;
  }
  for(const u of [west,east]){
    skin(u,(mainFace+back)/2,.76,mainFace-back-.78,lintel,cap);
    yield;
  }

  // The raised roof bridges the atrium. A coffered underside reads through the opening.
  s.box(0,(mainFace+back)/2,9.13,4.64,.13,lintel+.038,'#85908c');
  for(let i=0;i<23;i++){
    const u=-4.43+i*.401;
    s.box(u,-.18,.048,4.80,.074,lintel+.004,'#9faaa5');
    const split=(-u*.47)+.14;
    for(const [start,end] of [[-2.47,split-.16],[split+.16,2.06]]){
      if(end-start<.19)continue;
      for(let v=start;v<end-.08;v+=.45){
        const d=Math.min(.42,end-v);
        s.box(u,v+d*.5,.374,d,.031,cap-.059,i%7===0?'#536778':'#475966','metal');
      }
    }
    if(i%5===1)yield;
  }
  art.beam(s.point(-4.32,2.19,cap-.003),s.point(4.39,-1.92,cap-.003),.139,'#c5c8bb',.092);
  const soffit=lintel-.014;
  for(const u of [-3,-1.51,0,1.48,2.97])for(const v of [-1.22,.15,1.50]){
    s.box(u,v,.186,.136,.023,soffit,'#ecdcc4','lamp');
  }
  art.glow(...s.at(-1.35,1.35),soffit-.54,4.9,11.6);
  art.glow(...s.at(1.44,1.39),soffit-.54,4.9,11.6);

  const frontY=podium+.16, entry=s.rectangle(.07,2.85,4.36,.49);
  art.prism(entry,podium-.01,.61,'#527985','#b6c0b7');
  const canopy=s.rectangle(.07,3.13,4.60,1.25);
  art.prism(canopy,frontY+.49,.089,'#afbab0','#bac3ba');
  for(const u of [-2.05,-1.37,-.64,.05,.76,1.49,2.15]){
    s.box(u,3.67,.074,.084,.66,podium-.015,'#aab9b5');
    s.box(u,3.39,.105,.118,.018,frontY+.47,'#e4cfab','lamp');
  }
  const plaque=edgeFacing(walls(art,s.rectangle(0,3.74,4.53,.11)),0,1);
  plaque.panel(.24,.76,frontY+.44,frontY+.63,'#5e7881','metal',.016);
  word(plaque,'TGICCC',.5,frontY+.535,.041,'#e5e3cc',false,.025);
  for(const u of [-3.92,-2.42,2.76,4.31]){
    const [x,z]=s.at(u,4.29);
    art.tree(x,z,.82,'#718767',true);
    poleLight(art,x+.22,z+.28,.51);
    art.uplight(x,z-.54,3.5,10.8);
  }
  yield;
}
