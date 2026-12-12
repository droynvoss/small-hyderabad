import type {MapPoint} from './transit-data';
import {frame, oval, type Ring, type SiteArt} from './site-model-kit';
import {pointInPolygon} from './geo.mjs';
import {buildFrontage} from './landmark-boundaries';
import ground from './iit-hyderabad-grounds.json';

type Paving='pavers'|'stone'|'parking'|'gravel';
type GroundTile={
  paths?:[Ring,number,Paving][];
  spaces?:[Ring,Ring[],Paving][];
  wall?:Ring[];
  trees?:[number,number,number][];
  islands?:[MapPoint,number][];
};
const grounds=ground as unknown as [number,number,GroundTile][];
const pavement:Record<Paving,string>={pavers:'#b3a88e',stone:'#c3bca8',parking:'#797c71',gravel:'#a39378'};
const wallFinish={masonry:'#aeaa94',cap:'#c0ba9f',iron:'#62685b',base:.179,rail:0,pitch:1.8};
const treeColors=['#557955','#607c52','#6b8957','#768951','#566f50'];

function parkingStripes(art:SiteArt,ring:Ring,holes:Ring[]){
  const lot=frame(ring);
  const contains=(p:MapPoint)=>pointInPolygon(...p,ring)&&!holes.some(hole=>pointInPolygon(...p,hole));
  const rows=lot.d>1.25?[-1,1]:[1];
  for(const row of rows)for(let u=-lot.w/2+.20;u<lot.w/2-.08;u+=.28){
    const from=lot.at(u,row*lot.d*.27),to=lot.at(u,row*lot.d*.43);
    if(contains(from)&&contains(to))art.path([from,to],.017,.111,'#ded9c4');
  }
}

function *hardscape(art:SiteArt,tile:GroundTile) {
  for(const [ring,holes,style] of tile.spaces??[]){
    art.grade(ring,.082,pavement[style],holes);
    if(style==='parking')parkingStripes(art,ring,holes);
    yield;
  }
  for(const [[x,z],radius] of tile.islands??[]){
    art.grade(oval(x,z,radius,radius,24),.051,'#a7a185');
    art.grade(oval(x,z,radius-.08,radius-.08,24),.061,'#819367');
    art.tree(x,z,.72,'#728c57',true);
    yield;
  }
  for(const [route,width,style] of tile.paths??[]){
    art.path(route,width+.046,.093,'#8f896e');
    art.path(route,width,.101,pavement[style]);
    yield;
  }
  if(tile.wall)yield* buildFrontage(art,tile.wall,wallFinish);
}

function *planting(art:SiteArt,trees:NonNullable<GroundTile['trees']>){
  for(const [i,[x,z,scale]] of trees.entries()){
    const seed=(Math.sin(x*7.1+z*13.4)+1)*.5;
    const height=(.63+seed*.69)*scale;
    const tint=treeColors[Math.floor(seed*treeColors.length*.999)];
    art.tree(x,z,height,tint,false,'canopy');
    if(seed>.61){
      const y=art.floor(x,z);
      art.rock(x+height*.13,z-height*.12,height*.29,height*.31,y+height*.56,tint,z,'canopy');
    }
    if(i%12===11)yield;
  }
}

export const iitHyderabadGrounds=grounds.flatMap(([col,row,tile])=>{
  const center:MapPoint=[(col+.5)*24,(row+.5)*24];
  const trees=tile.trees;
  return [
    ...(tile.paths||tile.spaces||tile.wall||tile.islands?[{
      id:`iith-grounds-${col}-${row}`,center,near:91,far:185,radius:31,build:(art:SiteArt)=>hardscape(art,tile),
    }]:[]),
    ...(trees?[{
      id:`iith-grove-${col}-${row}`,center,near:77,far:145,radius:18,build:(art:SiteArt)=>planting(art,trees),
    }]:[]),
  ];
});
