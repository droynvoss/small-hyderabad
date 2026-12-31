export const ISOMETRIC_POLAR = Math.atan(Math.SQRT2);
export const MIN_MAP_POLAR = .64;
export const MAX_MAP_POLAR = 1.17;

export function clampMapPolar(polar) {
  return Number.isFinite(polar) ? Math.max(MIN_MAP_POLAR,Math.min(MAX_MAP_POLAR,polar)) : ISOMETRIC_POLAR;
}

// Keep the pin on its physical anchor. The old metre-based breathing room
// works at city scale but can become taller than the subject up close.
// Return clip-space units so culling, hit areas and collisions all agree.
export function landmarkLabelGap(verticalScale,viewportHeight,worldGap) {
  return Math.min(verticalScale*worldGap,2*10/viewportHeight);
}

// A label is anchored to the visible silhouette. A long campus or an
// irregular multi-tenant block must never borrow a neighbour's roof.
export function roofLabelRise(point,ring,top,m) {
  let highest=-Infinity;
  for(let i=0;i<ring.length;i++){
    const v=ring[i];
    highest=Math.max(highest,m[1]*(v[0]-point.x)+m[9]*(v[1]-point.z));
  }
  return Math.max(0,highest+(top-point.y)*m[5]);
}

// Orthographic depth from the target to the top of a level ground plane.
// Keep the same fog program linked even when the effect is out of range.
export function updateMapDepth(fog,span,distance,polar,night,airborne=false) {
  if(airborne||span<=10||span>=5500){
    fog.near=25000;
    fog.far=25001;
    return 0;
  }
  const reach=.5*span*Math.tan(clampMapPolar(polar));
  const street=.58+.42*ramp(span,14,125);
  const skyline=1-ramp(span,1250,5500);
  const amount=street*skyline*ramp(span,10,19)*(1-.18*night);
  // Three uses smoothstep. At peak strength the far edge takes about
  // 12% of the sky colour. The target and the foreground are untouched.
  fog.near=distance+reach*.16;
  fog.far=fog.near+reach*3.9/Math.max(amount,.001);
  return ramp(span,10,27)*(1-ramp(span,125,330));
}

function ramp(value,low,high) {
  const t=Math.max(0,Math.min(1,(value-low)/(high-low)));
  return t*t*(3-2*t);
}
