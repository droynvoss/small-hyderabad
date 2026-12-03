import * as T from 'three';

const palettes={
  safilguda:{
    bounds:[728,-686,793,-592],edge:8,
    walls:['#c8bfae','#d3c7b2','#b8b3a9','#bdbdad','#c9bbb5','#b3b9b1','#ccb99c'],
    roofs:['#9d9b90','#b2a697','#a9a696','#a2a49c','#a1978c','#b6af9f','#a09f92'],
    main:'#6c7472',local:'#8c8e81',path:'#b8a990',shoulder:'#aba794',
  },
  waterfront:{
    bounds:[-110,-406,387,52],edge:26,
    walls:['#c9c5b4','#c6c1b0','#d4c9b6','#bdbdb0','#c4b6a4','#c1c3ba','#cbbba9'],
    roofs:['#a5a294','#b7afa0','#aea89f','#b0b2a4','#b6a594','#9fa49a','#a5a59d'],
    main:'#6a7270',local:'#8e9084',path:'#b5aa95',shoulder:'#aeaa98',
  },
  oldCity:{
    bounds:[-25,307,222,588],edge:23,
    walls:['#c9b49b','#cec0a9','#d5c9ac','#bca996','#cbb8a8','#d2c3b7','#c0b6a1'],
    roofs:['#a59b8c','#afa697','#beb2a0','#b4a490','#aa9990','#a7a393','#bbb49d'],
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
  walls:['#c5c2b5','#d2c7b7','#c1beb2','#bdc1b6','#d1c0b4','#c6c6ba','#c7b8a4'].map(color=>new T.Color(color)),
  roofs:['#a6a196','#b0a798','#b4b1a2','#a5aaa0','#b2a59b','#a1a59c','#b5ab94'].map(color=>new T.Color(color)),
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
