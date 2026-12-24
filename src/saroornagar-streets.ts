import { yard } from './heritage-district-kit';
import { facadeMark, poleLight, walls } from './hitec-facade';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import type { Ring, SiteArt } from './site-model-kit';
import { along, bench, visitors, walk } from './southeast-art';
import { block, curtain, lettering, roof } from './streetscape-model-kit';
import raw from './saroornagar-streets-survey.json';

type StreetEntry={
  footpaths:Ring[];
  pavement:Ring[];
  lights:MapPoint[];
  shops:{p:Ring;h:number;facing:MapPoint;name:string}[];
};
const streets=raw as unknown as Record<string,StreetEntry>;
const tones=[
  ['#c1b6a0','#a7a28d','#6c827d','#727368'],
  ['#c5c1ae','#a69c8c','#667d77','#a78768'],
  ['#b8b8ae','#a9a798','#758981','#9b8069'],
  ['#c5b89f','#a99e8a','#778b82','#857663'],
];

export function* buildSaroornagarStreet(art:SiteArt,_survey:unknown,site:CitySite){
  const key=site.key.slice('saroornagar:street-'.length),entry=streets[key];
  for(const path of entry.pavement){
    walk(art,path,.17,'#ab9e85',.092);
    yield;
  }
  for(const path of entry.footpaths){
    walk(art,path,.29,'#b9ad94',.125);
    along(path,.28,([x,z],turn)=>{
      const q=yard(art,x,z,turn);
      q.box(0,0,.018,.21,.009,q.grade(0,0)+.128,'#c5b99f');
    });
    yield;
  }
  for(const [i,[x,z]] of entry.lights.entries()){
    poleLight(art,x,z,key==='station'?.57:.41);
    if(i%6===5)yield;
  }
  for(const [i,shop] of entry.shops.entries()){
    const [stone,coping,glass,awning]=tones[i%tones.length];
    const frontage=block(art,shop,stone,coping,shop.facing);
    const {front,grade,top}=frontage;
    roof(art,frontage,coping,false);
    if(shop.h>.94)yield* curtain(frontage,Math.min(5,Math.round(shop.h/.37)-1),{
      pitch:.39,band:'punched',colors:[glass,'#546864','#6b7c71'],frame:stone,
    },.44,.09);
    const doors=Math.max(1,Math.min(5,Math.round(front.length/.44)));
    const head=Math.min(shop.h*.73,.39);
    for(let bay=0;bay<doors;bay++){
      const a=(bay+.085)/doors,b=(bay+.915)/doors;
      front.panel(a,b,grade+.044,grade+head*.84,'#505854','solid',.013);
      front.panel(a+.009,b-.009,grade+.085,grade+head*.79,glass,'glass',.021);
      if((bay+i)%2===0)front.panel(a+.021,b-.021,grade+.097,grade+head*.75,'#d5af7e','window-light',.026);
    }
    const signY=Math.min(top-.040,grade+head+.055);
    front.ledge(.035,.965,grade+head*.89,signY+.036,.047,awning);
    if(shop.name.toUpperCase()==='MEDPLUS'){
      front.ledge(.035,.965,signY-.103,signY+.068,.059,'#bd2027');
      facadeMark(front,'MEDPLUS',.50,signY-.018,front.length*.88,.165,.07,'#fff4e0');
    }else lettering(front,shop.name,signY+.015,'#f2e6cb',.022,.5,.054);
    const [x,,z]=front.point(.52,0,.081);
    art.glow(x,z,signY,1.4,1.6);
    yield;
  }
  if(key==='station'){
    const stop=yard(art,876.76,612.58,-.72),base=stop.grade(0,0);
    stop.box(0,0,.053,.053,.59,base+.084,'#6f8585','metal');
    stop.box(0,0,.26,.063,.155,base+.56,'#507d8c');
    lettering(walls(art,stop.rectangle(0,0,.26,.063))[0],'BUS STOP',base+.652,'#eadfbd',.014,.5,.007);
    visitors(art,[[877.14,616.10],[875.51,615.91]]);
  }
  if(key==='park-edge')bench(art,699.52,553.99,1.06);
}
