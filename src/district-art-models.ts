import { addDistrictTree } from './district-tree-art';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import { districtGroundOutlines, districtGroundPaint } from './district-ground';
import type { DistrictArtKey } from './district-art-places';
export { createDistrictGroundPatch } from './district-ground-patch';
import raw from './district-scenery-survey.json';

type ArtZone=keyof typeof raw;
type Recipe={
  trees:[x:number,z:number,h:number,kind:number,seed:number][];
  rocks:[x:number,z:number,r:number,angle:number][];
  fixtures:[x:number,z:number,angle:number,variant:number][];
};
const recipes=raw as unknown as Record<ArtZone,Recipe>;

function* ridgeArt(art:SiteArt){
  for(const feature of districtGroundOutlines){
    art.grade(feature.p as Ring,.027,districtGroundPaint[feature.k??'']);
    yield;
  }
  for(const [x,z,r,angle] of recipes.raidurg.rocks){
    const y=art.floor(x,z);
    art.rock(x,z,r,r*.31,y-.06,'#a39886',angle);
    art.rock(x+r*.52,z+r*.28,r*.46,r*.39,y-.02,'#aba08e',angle+1.63);
    art.rock(x-r*.29,z-r*.46,r*.37,r*.24,y,'#8f887d',angle-.81);
    yield;
  }
}

function* districtArt(art:SiteArt,area:ArtZone){
  const {trees,fixtures}=recipes[area];
  for(const [i,[x,z,h,kind,seed]] of trees.entries()){
    const shadow=h*(kind===0?.64:kind===3?.36:.48);
    art.grade(oval(x+h*.10,z+h*.055,shadow,shadow*.61,9,.29),.010,'#7b8168');
    addDistrictTree(art,x,z,h,kind,seed,area);
    if(i%8===7)yield;
  }
  for(const [x,z,angle,variant] of fixtures){
    const y=art.floor(x,z);
    const sides=[-.069,.069];
    for(const t of sides)art.box(x+Math.cos(angle)*t,z-Math.sin(angle)*t,.025,.047,.056,y,'#656e64',angle);
    art.box(x,z,.19,.061,.024,y+.055,variant%2?'#9d8162':'#9a8b72',angle);
    art.box(x+Math.sin(angle)*.031,z+Math.cos(angle)*.031,.189,.014,.047,y+.069,'#928368',angle);
    yield;
  }
}
export const districtArtBuilders:Record<DistrictArtKey,(art:SiteArt)=>Generator<void>>={
  'district-art:waterfront':art=>districtArt(art,'waterfront'),
  'district-art:oldCity':art=>districtArt(art,'oldCity'),
  'district-art:raidurg':art=>districtArt(art,'raidurg'),
  'district-art:ridge':ridgeArt,
};
