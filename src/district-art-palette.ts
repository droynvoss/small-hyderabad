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
    walls:['#c9b49b','#cec0a9','#d5c9ac','#bca996','#cbb8a8','#d2c3b7','#c0b6a1'],
    roofs:['#a39b8b','#b4a393','#c8baa7','#b59380','#a6968a','#a5a494','#b6b29a'],
    main:'#74716c',local:'#9b9081',path:'#b8a58c',shoulder:'#aa9c86',
  },
  raidurg:{
    bounds:[-1122,-445,-744,-28],edge:23,
    walls:['#bac4bf','#bcc6c5','#ccccc0','#c2bdb2','#afb8b2','#c5c8c1','#c6bcad'],
    roofs:['#a1a7a1','#a9b1a9','#bab7aa','#a7a9a3','#bbb4a5','#a4aaa6','#9da8a7'],
    main:'#626d71',local:'#858980',path:'#b4aa98',shoulder:'#a7a997',
  },
} as const;

export const cityPigment={
  walls:['#c5c2b5','#d5c8b5','#c1bdb1','#b9c3b8','#d2bdb1','#c5c8c2','#c6b29e'].map(color=>new T.Color(color)),
  roofs:['#a3a095','#b7a592','#bdb8a7','#98a5a1','#ae9c90','#9ca5a5','#b8ac93'].map(color=>new T.Color(color)),
  roads:{main:'#6c7372',local:'#8e9084',path:'#b4aa98',shoulder:'#ada99a'},
};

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
