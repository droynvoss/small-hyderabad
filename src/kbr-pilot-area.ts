export const kbrCanopyTiles=new Set(['-3_-2','-3_-1']);

export function inKbrPilot(x:number,z:number) {
  return x>=-572&&x<-402&&z>=-306&&z<-132;
}

