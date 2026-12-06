import * as T from 'three';

const palettes={
  safilguda:{
    bounds:[728,-686,793,-592],edge:8,
    walls:['#c8bfae','#d3c7b2','#b8b3a9','#bdbdad','#c9bbb5','#b3b9b1','#ccb99c'],
    roofs:['#9b9a90','#b7a290','#a9a899','#939f9d','#a28f82','#bbb4a2','#9b9c8a'],
    main:'#6c7472',local:'#8c8e81',path:'#b8a990',shoulder:'#aba794',
  },
  waterfront:{
    bounds:[-110,-406,387,52],edge:26,
    walls:['#c9c5b4','#c6c1b0','#d4c9b6','#bdbdb0','#c4b6a4','#c1c3ba','#cbbba9'],
    roofs:['#a0a198','#c1b8a6','#a9a4a0','#aeb0a4','#b39c88','#96a39e','#a6a3a1'],
    main:'#6a7270',local:'#8e9084',path:'#b5aa95',shoulder:'#aeaa98',
  },
  oldCity:{
    bounds:[-25,307,222,588],edge:23,
    walls:['#c9b49b','#d2bb9a','#ded0ae','#adab95','#bb9e8c','#d3c6b2','#a4ad9b'],
    roofs:['#9a9486','#b8a18a','#c3b294','#a98573','#a5978a','#99a59e','#b3aa90'],
    main:'#74716c',local:'#9b9081',path:'#b8a58c',shoulder:'#aa9c86',
  },
  raidurg:{
    bounds:[-1122,-445,-744,-28],edge:23,
    walls:['#bac4bf','#bcc6c5','#ccccc0','#c2bdb2','#afb8b2','#c5c8c1','#c6bcad'],
    roofs:['#a1a7a1','#a9b1a9','#bab7aa','#a7a9a3','#bbb4a5','#a4aaa6','#9da8a7'],
    main:'#626d71',local:'#858980',path:'#b4aa98',shoulder:'#a7a997',
  },
} as const;

// Hypothetical surfaces use four adjoining pigment families. Surveyed colours take priority.
const broadPalettes=[
  {
    walls:['#d2c9b8','#c0c9c4','#ccc2ae','#bbc4c2','#d6cec0','#c3b3a9','#c6c5b7'],
    roofs:['#aaa092','#8b9c96','#a7a093','#8c9ba0','#b2aa9a','#9f928c','#a5a698'],
  },
  {
    walls:['#d4c8b5','#c2bba8','#cdbdae','#b6c4bd','#c8b6ab','#d4ccba','#b8beaa'],
    roofs:['#aca091','#a19d8d','#a29184','#8b9c93','#a1968b','#ada494','#979f8c'],
  },
  {
    walls:['#d2c5b2','#c3b9a9','#c9baac','#b8c3b8','#c5b1a5','#d7cbb9','#c0b8aa'],
    roofs:['#aa9b8b','#a59c8c','#9d9488','#8b9b8e','#a38f82','#b2a696','#a39989'],
  },
  {
    walls:['#d6c5b2','#d1c6b2','#cabab0','#b6c2b6','#c7b7ae','#d4c6b4','#c4b7a7'],
    roofs:['#ac9a8b','#a89f90','#a39286','#8c9a8d','#a0948b','#b0a597','#a3988b'],
  },
].map(palette=>({walls:palette.walls.map(hex=>new T.Color(hex)),roofs:palette.roofs.map(hex=>new T.Color(hex))}));

export const cityPigment={roads:{main:'#626c68',local:'#858578',path:'#c0ac8c',shoulder:'#ad9d80'}};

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
    walls:p.walls.map(color=>new T.Color(color)),roofs:p.roofs.map(color=>new T.Color(color)),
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
