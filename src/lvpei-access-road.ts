import type { Road } from './region';

// The driveway passes between the institute's sign island and Ramalayam.
export function alignLvpeiDriveway(road:Road):Road {
  const [rear,street]=road.p;
  if(road.k!=='service'||road.p.length!==2||rear[0]!==-392.25||rear[1]!==-212.88
    ||street[0]!==-391.31||street[1]!==-209.86)return road;
  return {...road,p:[rear,[-392.30,-212.45],[-392.19,-211.67],[-392.03,-210.99],
    [-391.96,-210.60],[-391.70,-210.16],street]};
}
