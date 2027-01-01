import * as T from 'three';

const palettes={
  safilguda:{
    bounds:[728,-686,793,-592],edge:8,
    walls:['#e4e6e5','#d3c7b2','#edefec','#bdbdad','#ddb39e','#b3b9b1','#d8dcde'],
    roofs:['#e4e6e7','#d9c8b3','#eaecea','#b8c3c2','#d5dade','#dabda6','#dfe4e5'],
    main:'#6c7472',local:'#8c8e81',path:'#b8a990',shoulder:'#aba794',
  },
  waterfront:{
    bounds:[-110,-406,387,52],edge:26,
    walls:['#edefec','#e2cdb9','#d8dcde','#abc4ac','#c4b6a4','#c1c3ba','#dfe3e3'],
    roofs:['#eaecea','#ddd1bc','#d5dade','#c2c9c4','#dfe4e5','#ccb7a5','#e4e6e7'],
    main:'#6a7270',local:'#8e9084',path:'#b5aa95',shoulder:'#aeaa98',
  },
  oldCity:{
    bounds:[-25,307,222,588],edge:23,
    walls:['#dae3e5','#dbb482','#94beb5','#c1ce9d','#d59283','#b3b3c9','#f0ede5'],
    roofs:['#bfcbd3','#d1b39d','#d7dfde','#afb8b3','#d7c3b6','#bbc0cb','#ece8df'],
    main:'#586169',local:'#858484',path:'#b8a58c',shoulder:'#aa9c86',
  },
  raidurg:{
    bounds:[-1122,-445,-744,-28],edge:23,
    walls:['#dfe3e3','#b0cada','#e4e6e5','#dcc8b9','#99b1ba','#c3cac9','#edefec'],
    roofs:['#dfe4e5','#d0cdc3','#e4e6e7','#bbc6c7','#eaecea','#d0bdb0','#d5dade'],
    main:'#626d71',local:'#858980',path:'#b4aa98',shoulder:'#a7a997',
  },
} as const;

// Pair plaster with a sunlit roof in the same pigment family. Mix in linear
// light once per swatch, leaving surveyed materials and signs untouched.
const plaster=['#edbf98','#84c4bc','#dc8f70','#96cb88','#e6ad8b','#efc489','#9cbfcc'].map(hex=>new T.Color(hex));
function buildingPaint(p:{walls:readonly string[];roofs:readonly string[]}){
  // The old city's painted limewash and concrete terraces already have a
  // paired palette. Don't glaze them a second time with the regional plaster.
  if(p===palettes.oldCity)return {walls:p.walls.map(c=>new T.Color(c)),roofs:p.roofs.map(c=>new T.Color(c))};
  const walls=p.walls.map((hex,i)=>new T.Color(hex).lerp(plaster[i],.38));
  const roofs=p.roofs.map((hex,i)=>new T.Color(hex).lerp(walls[i],.53).multiplyScalar(.96));
  return {walls,roofs};
}

// Hypothetical surfaces use four adjoining pigment families. Surveyed colours take priority.
const broadPalettes=[
  {
    walls:['#f3f1eb','#92c4cc','#e6b297','#abcca9','#eedac6','#eff0ee','#d2dde4'],
    roofs:['#e4e6e7','#e5dac4','#eaecea','#c8d3d3','#d5dade','#e6bfa6','#dfe4e5'],
  },
  {
    walls:['#f5f2ec','#a4cbb3','#e7ad8e','#9bcbcb','#deb5ac','#d7e0e3','#e4ebef'],
    roofs:['#eaecea','#e7dac4','#d5dade','#c8d4d2','#dfe4e5','#e7c0a7','#e4e6e7'],
  },
  {
    walls:['#e2e4e6','#e6c4a6','#d58e76','#90bfaa','#dfb09b','#e4e9e9','#f3f0eb'],
    roofs:['#d5dade','#e7dac4','#dfe4e5','#c8d3d1','#e4e6e7','#e8c0a7','#eaecea'],
  },
  {
    walls:['#e3e9e9','#e5c3a1','#e89c7c','#9fc6ae','#dba698','#e9edee','#f5f2ed'],
    roofs:['#dfe4e5','#e8dac4','#e4e6e7','#c8d3d1','#eaecea','#e8c0a7','#d5dade'],
  },
].map(buildingPaint);

export const cityPigment={roads:{main:'#46546a',local:'#636979',path:'#d4ad79',shoulder:'#ba9978'}};

export function regionalPigment(target:T.Color,surface:'walls'|'roofs',seed:number,x:number,z:number){
  const east=T.MathUtils.smoothstep(x,-600,720);
  const south=T.MathUtils.smoothstep(z,-455,880);
  const [northwest,northeast,southwest,southeast]=broadPalettes;
  const index=seed%northwest[surface].length;
  const nw=northwest[surface][index],ne=northeast[surface][index];
  const sw=southwest[surface][index],se=southeast[surface][index];
  const mix=T.MathUtils.lerp;
  return target.setRGB(mix(mix(nw.r,ne.r,east),mix(sw.r,se.r,east),south),
    mix(mix(nw.g,ne.g,east),mix(sw.g,se.g,east),south),
    mix(mix(nw.b,ne.b,east),mix(sw.b,se.b,east),south));
}

export type ArtDistrict=keyof typeof palettes;
type Bounds=readonly[number,number,number,number];
const paletteRows=Object.entries(palettes).map(([id,p])=>{
  const [west,north,east,south]=p.bounds;
  return {
    id:id as ArtDistrict,bounds:p.bounds,edge:p.edge,
    sphereBounds:new T.Box3(new T.Vector3(west,-Infinity,north),new T.Vector3(east,Infinity,south)),
    ...buildingPaint(p),
    roads:{
      main:new T.Color(p.main),local:new T.Color(p.local),
      path:new T.Color(p.path),shoulder:new T.Color(p.shoulder),
    },
  };
});
export type PaintDistrict=(typeof paletteRows)[number];

export function districtsTouching([left,top,right,bottom]:Bounds){
  return paletteRows.filter(({bounds:[west,north,east,south]})=>left<east&&right>west&&top<south&&bottom>north);
}
export function districtWeight({bounds:[west,north,east,south],edge}:PaintDistrict,x:number,z:number){
  if(x<=west||x>=east||z<=north||z>=south)return 0;
  const fraction=Math.min(x-west,east-x,z-north,south-z)/edge;
  return fraction>=1?1:fraction*fraction*(3-2*fraction);
}

export function districtAt(x:number,z:number,rows=paletteRows){
  for(const row of rows){
    const [west,north,east,south]=row.bounds;
    if(x>west&&x<east&&z>north&&z<south)return row;
  }
}

export function roadPigmentKind(name:string){
  switch(name){
    case 'primary':case 'secondary':case 'tertiary':case 'trunk':case 'raised secondary':return 'main';
    case 'residential':case 'service':return 'local';
    case 'footway':case 'path':case 'cycleway':return 'path';
    case 'shoulder':return 'shoulder';
    default:return undefined;
  }
}
export const artDistricts=paletteRows;
