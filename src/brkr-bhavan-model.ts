import { yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { parkedCar } from './saidabad-art';
import { oval, type Ring, type SiteArt } from './site-model-kit';

const center=[95.0,-30.15] as const;
const concrete='#d4d1c4',edge='#bebbb0',dark='#aaa99e',recess='#636f71';

export function* buildBrkrBhavan(art:SiteArt) {
  const frame=yard(art,...center,-.047);
  const y=frame.grade(0,0);
  const slab=(u:number,v:number,w:number,d:number):Ring=>[
    [-w/2+.23,-d/2], [w/2-.23,-d/2], [w/2-.07,-d/2+.10], [w/2,-d/2+.28],
    [w/2,d/2-.21], [w/2-.15,d/2], [-w/2+.15,d/2], [-w/2,d/2-.21],
    [-w/2,-d/2+.28], [-w/2+.07,-d/2+.10],
  ].map(([x,z])=>frame.at(u+x,v+z));
  for(const [index,u] of [-4.31,0,4.31].entries()){
    const v=[.12,-.075,-.16][index];
    const lower=slab(u,v,4.47,2.74);
    const wall=slab(u,v+.05,4.23,2.53);
    const grade=art.gradeRange(lower),base=grade.low-.10;
    const y=Math.max(frame.grade(0,0),grade.high-.18);
    art.prism(lower,base,y-base+.31,'#b2a99a','#bcb2a5',[],'architectural');
    art.prism(wall,y+.22,3.13,concrete,edge,[],'architectural');
    const facades=walls(art,wall);
    for(let floor=0;floor<9;floor++){
      const level=y+.29+floor*.343;
      const band=slab(u,v,4.61,2.91);
      art.prism(band,level,.076,edge,concrete,[],'architectural');
      for(const face of facades){
        if(face.length<.36)continue;
        const n=Math.ceil(face.length/.55);
        for(let bay=0;bay<n;bay++){
          const t=(bay+.5)/n,w=.38/n;
          if(floor===0&&index===1&&face.nz<-.85&&Math.abs(t-.5)<.28)continue;
          face.panel(t-w,t+w,level+.114,level+.275,concrete,'solid',.014);
          const lit=(floor*7+bay+index)%9<3;
          face.panel(t-w*.83,t+w*.83,level+.127,level+.261,lit?'#9c9071':recess,lit?'window-light':'glass',.020);
          face.panel(t-.014/n,t+.014/n,level+.125,level+.263,'#e3e0d5','metal',.024);
          face.ledge(t-w,t+w,level+.105,level+.121,.035,'#c1bdb1');
        }
      }
      yield;
    }
    const roof=slab(u,v,4.64,2.95);
    art.prism(roof,y+3.345,.075,'#c9c6b9','#aca99d');
    roofEdge(art,roof,y+3.456,'#c5c1b6',.060);
    frame.box(u+.28,v+.24,index===1?2.54:1.75,.94,index===1?.35:.22,y+3.42,concrete);
    frame.box(u+.28,v+.24,index===1?2.64:1.85,1.02,.047,y+(index===1?3.76:3.63),edge);
    for(const x of [-.54,.57]){
      frame.box(u+x,v+.66,.43,.29,.118,y+3.42,dark);
      for(let l=0;l<3;l++)frame.box(u+x-.13+l*.13,v+.66,.052,.29,.019,y+3.533,'#7e8480');
    }
    const [x,z]=frame.at(u-.82,v+.20);
    art.cylinder(x,z,.12,.13,y+3.44,'#878780',12);
  }

  // The street-facing plinth joins the covered centre entrance.
  frame.box(0,-1.48,2.02,.55,.031,y+.062,'#b6ada0');
  frame.box(0,-1.72,1.28,.24,.032,y+.035,edge);
  frame.box(0,-1.28,1.65,.024,.27,y+.095,'#536363','glass');
  for(const x of [-.76,-.38,0,.38,.76])frame.box(x,-1.31,.033,.048,.29,y+.081,'#b8b3a7');
  for(const x of [-.92,.92]){
    frame.box(x,-1.62,.105,.115,.37,y+.069,concrete);
    const [a,b]=frame.at(x,-1.77);
    art.uplight(a,b,2.4,4.4);
  }
  frame.box(0,-1.52,2.16,.69,.091,y+.432,concrete);
  const sign=edgeFacing(walls(art,frame.rectangle(0,-1.52,2.16,.69)),0,-1);
  word(sign,'BRKR BHAVAN',.5,y+.485,.025,'#52504a');

  const grounds:Ring=[[87.91,-32.14],[91.07,-32.64],[101.83,-34.42],[102.75,-32.85],
    [102.72,-28.20],[99.81,-27.94],[88.56,-27.96],[87.91,-29.53]];
  art.grade(grounds,.025,'#a6a090',[slab(0,-.04,13.2,2.78)]);
  yield* buildFrontage(art,[
    [[91.15,-32.65],grounds[2],grounds[3],grounds[4],[100.43,-27.98]],
    [[99.28,-27.95],grounds[6],grounds[7],grounds[0],[89.95,-32.48]],
  ],{masonry:'#9a9081',cap:'#c2b9a9',iron:'#464d4a',base:.13,rail:.18,pitch:1.34,picketSpacing:.055});
  art.path([[90.55,-33.14],[90.62,-32.64],[90.82,-32.12],[92.16,-32.16],[94.88,-32.01]],.44,.059,'#bdb4a4');
  art.path([[99.80,-27.62],[99.82,-27.95],[100.02,-28.31],[101.87,-28.75],[102.05,-31.17]],.43,.056,'#8a8980');
  for(const [x,z] of [[89.95,-32.48],[91.15,-32.65],[100.43,-27.98],[99.28,-27.95]]){
    const top=art.floor(x,z);
    art.box(x,z,.153,.158,.36,top-.034,concrete);
    art.box(x,z,.199,.197,.034,top+.317,edge);
  }
  for(const [x,z] of [[88.46,-31.90],[91.73,-32.39],[94.13,-32.68],[97.24,-33.16],[100.62,-33.75],
    [102.28,-31.11],[101.99,-28.49],[93.4,-28.16],[90.17,-28.14]]){
    art.grade(oval(x,z,.24,.16,14),.057,'#77835d');
    art.tree(x,z,.41,'#588157');
  }
  for(const [x,z] of [[89.37,-32.16],[95.87,-32.45],[99.62,-33.52],[102.32,-29.35],[95.70,-28.24]])poleLight(art,x,z,.46);
  art.grade([[94.62,-28.0],[98.72,-28.14],[98.68,-28.64],[94.65,-28.58]],.048,'#969386');
  for(let i=0;i<11;i++){
    const x=94.73+i*.343;
    art.path([[x,-28.12],[x,-28.54]],.012,.062,'#d7cfc0');
    if(i%4!==1)parkedCar(art,x+.16,-28.34,Math.PI*.5,['#a5a9a2','#c7c1b5','#797e7b'][i%3]);
  }
  yield;
}
