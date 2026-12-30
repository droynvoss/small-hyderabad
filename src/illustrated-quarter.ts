// Shared by building and vegetation tiles, including the outskirts of a cell.
export const quarterBounds={
  abids:[160,193,112,84],
  jubilee:[-582,-292,151,128],
  sainikpuri:[912,-883,105,108],
  secunderabad:[335,-387,139,93],
  tarnaka:[670,-262,82,69],
} as const;
const names=Object.keys(quarterBounds) as (keyof typeof quarterBounds)[];

export function illustratedQuarter(x:number,z:number){
  for(const name of names){
    const [cx,cz,w,h]=quarterBounds[name],u=x-cx,v=z-cz;
    if(Math.abs(u)<w&&Math.abs(v)<h&&(u/w)**2+(v/h)**2<1)return name;
  }
}
