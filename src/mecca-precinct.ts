import { pointInPolygon } from './geo.mjs';
import { buildFrontage } from './landmark-boundaries';
import { yard } from './heritage-district-kit';
import { frame, type Ring, type SiteArt } from './site-model-kit';

// The mosque enclosure is the whole mapped compound, including the east forecourt.
// OSM way 116029684, checked against the overhead imagery and the historic plan.
const compound:Ring=[[83.879,490.701],[82.854,500.790],[90.601,501.815],[90.772,500.761],
  [96.526,501.388],[97.097,498.453],[97.922,498.596],[98.093,497.056],[98.492,497.113],
  [98.492,496.287],[99.005,496.316],[99.424,490.833],[88.038,489.703],[87.953,490.900]];

export function isMeccaCompoundBuilding(outline:number[][]) {
  return outline.every(([x,z])=>x>82.854&&x<99.424&&z>489.703&&z<501.815&&pointInPolygon(x,z,compound));
}

const granite='#a49f92', coping='#c4bdae', grille='#55594f';

export function* buildMeccaPrecinct(art:SiteArt) {
  // Paved apron, the darker flagged court and the raised ablution tank.
  art.grade(compound,.041,'#a9a8a0');
  art.grade([[88.83,493.73],[96.08,494.29],[95.64,499.79],[88.45,499.22]],.052,'#96968d');
  const paving=yard(art,92.25,496.58,.078);
  for(let row=-5;row<=5;row++){
    const z=row*.39;
    art.grade(paving.rectangle(0,z,6.97,.016),.061,'#81867f');
  }
  for(let col=-8;col<=8;col++){
    const x=col*.40;
    art.grade(paving.rectangle(x,0,.014,4.42),.060,'#858781');
  }
  const tank=yard(art,94.38,495.78,.078),tankY=tank.grade(0,0);
  const lining=tank.rectangle(0,0,1.98,1.93),water=tank.rectangle(0,0,1.73,1.68);
  art.prism(lining,tankY+.06,.09,'#aaa58e','#d1cbbd',[water],'architectural');
  art.grade(water,.099,'#427c62');
  art.cylinder(...tank.at(0,0),.066,.116,tankY+.108,'#b8bba5',10);
  for(const sign of [-1,1]){
    const side=tank.at(0,sign*.92),angle=tank.angle;
    art.box(...side,1.82,.075,.038,tankY+.147,'#c8c7b9',angle,'architectural');
    for(let i=-4;i<=4;i++)tank.box(i*.194,sign*.87,.13,.06,.048,tankY+.146,'#bdbcb1','architectural');
  }
  yield;

  // The gate meets the east approach. The break is restricted to the entrance
  // opening, with the solid side and rear walls completing the enclosure.
  const south=compound.slice(0,11),north=compound.slice(11);
  const entry:Ring=[[99.12,494.70],[99.21,493.59]];
  yield* buildFrontage(art,[[...south,entry[0]],[entry[1],...north,compound[0]]],
    {masonry:granite,cap:coping,iron:grille,base:.34,rail:0,pitch:.92});
  for(const [x,z] of entry){
    const y=art.floor(x,z);
    art.box(x,z,.177,.165,.47,y,'#b2a895',.08,'architectural');
    art.box(x,z,.208,.20,.033,y+.45,'#cec5b4',.08,'architectural');
  }
  const gateCourt=yard(art,96.66,495.52,.078);
  for(let row=0;row<4;row++)art.grade(gateCourt.rectangle(0,.17*row-.21,2.26,.028),.073,'#8e8f86');
  for(const [x,z] of [[96.29,494.16],[95.97,498.08]]){
    const y=art.floor(x,z);
    art.cylinder(x,z,.174,.58,y,'#a6a090',10,.132,'architectural');
    art.cylinder(x,z,.200,.05,y+.55,coping,12,.185,'architectural');
    art.dome(x,z,.171,.198,y+.61,'#b8af9f');
  }
  // Small service buildings visible on the north and south compound edges.
  const rooms:Ring[]=[[[87.84,491.55],[89.00,491.63],[88.94,492.54],[87.77,492.45]],
    [[90.04,491.82],[92.50,492.00],[92.45,492.62],[89.96,492.49]],
    [[92.68,499.12],[94.03,499.29],[93.95,499.91],[92.59,499.74]]];
  for(const outline of rooms){
    const {x,z}=frame(outline);
    art.prism(outline,art.floor(x,z)-.024,.32,'#b5b2a8','#c5c6bc',[],'architectural');
  }
}
