import type { MapPoint } from './transit-data';

export const mahindraTrackCenter:MapPoint=[-327.34,-1831.09];

// The short west wall beside the track-side walk is the entrance bay.
const start:MapPoint=[-314.27,-1825.47], end:MapPoint=[-315.28,-1823.36];
const dx=end[0]-start[0], dz=end[1]-start[1], length=Math.hypot(dx,dz);
const center:MapPoint=[(start[0]+end[0])/2,(start[1]+end[1])/2];
const normal:MapPoint=[-dz/length,dx/length];

// Offset to the right when facing the entrance from the pedestrian spine.
export const ecoleCentralePorticoShift=.93;
export const ecoleCentraleEntrance={
  center,
  angle:Math.atan2(...normal),
};
