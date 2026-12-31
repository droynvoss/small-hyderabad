// Shared by building and vegetation tiles, including the outskirts of a cell.
export const quarterBounds={
  abids:[160,193,112,84],
  jubilee:[-582,-292,151,128],
  sainikpuri:[912,-883,105,108],
  secunderabad:[335,-387,139,93],
  tarnaka:[670,-262,82,69],
  // Lake belt. Narrow ellipses keep the trade frontage on the north
  // bank separate from the apartment and garden streets to the west.
  ranigunj:[191,-306,89,73],
  sanjeevaiah:[49,-354,85,46],
  somajiguda:[-46,-233,65,113],
  saifabad:[85,-48,98,46],
  kavadiguda:[241,-161,64,120],
} as const;
const names=Object.keys(quarterBounds) as (keyof typeof quarterBounds)[];

export function illustratedQuarter(x:number,z:number){
  for(const name of names){
    const [cx,cz,w,h]=quarterBounds[name],u=x-cx,v=z-cz;
    if(Math.abs(u)<w&&Math.abs(v)<h&&(u/w)**2+(v/h)**2<1)return name;
  }
}
