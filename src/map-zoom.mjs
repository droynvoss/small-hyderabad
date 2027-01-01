// Apply the full wheel gain to a conventional notch. Keep trackpad pinch
// at its previous sensitivity, including the browser's synthetic ctrl-wheel.
const wheelSpeed=-.00165;
const pinchSpeed=Math.log(.95)*.24;

export function panDamping(seconds,held){
  // MapControls also consumes input during pointermove. Use a fixed
  // response there, then decay the residual by elapsed time on release.
  return held?.41:-Math.expm1(-19*Math.min(.05,Math.max(0,seconds)));
}

export function wheelZoomDelta(delta,mode,control=false) {
  const pixels=delta*(mode===1?16:mode===2?100:1);
  const trackpadPinch=control&&mode===0&&Math.abs(pixels)<50;
  const change=pixels*(trackpadPinch?pinchSpeed:wheelSpeed);
  return Math.max(-.55,Math.min(.55,change));
}

export function easedZoom(current,target,seconds,instant=false) {
  const remaining=Math.log(target/current);
  if(instant||Math.abs(remaining)<.0015)return target;
  return current*Math.exp(remaining*-Math.expm1(-46*seconds));
}

// OrbitControls reads clientWidth/Height on every mousemove, forcing layout
// of any labels repositioned since the last draw. Use the same orthographic
// conversion with the CSS size tracked by City.resize. Retain native pointer
// handling, ground-plane panning, damping and keyboard input.
export function cachePanViewport(controls,viewport) {
  const {object:camera,_pan:pan}=controls;
  // These Three.js hooks are internal. Keep stock controls if they change.
  if(!camera.isOrthographicCamera||typeof pan!=='function'||
    typeof controls._panLeft!=='function'||typeof controls._panUp!=='function')return;
  controls._pan=function(dx,dy){
    if(!viewport.x||!viewport.y||this.object!==camera)return pan.call(this,dx,dy);
    this._panLeft(dx*(camera.right-camera.left)/camera.zoom/viewport.x,camera.matrix);
    this._panUp(dy*(camera.top-camera.bottom)/camera.zoom/viewport.y,camera.matrix);
  };
}
