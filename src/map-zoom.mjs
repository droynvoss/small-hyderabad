const wheelSpeed=Math.log(.95)*.009;

export function wheelZoomDelta(delta,mode,control=false) {
  const pixels=delta*(mode===1?16:mode===2?100:1);
  const trackpadPinch=control&&mode===0&&Math.abs(pixels)<50;
  const change=pixels*wheelSpeed*(trackpadPinch?10:1);
  return Math.max(-.55,Math.min(.55,change));
}

export function easedZoom(current,target,seconds,instant=false) {
  const remaining=Math.log(target/current);
  if(instant||Math.abs(remaining)<.0015)return target;
  return current*Math.exp(remaining*-Math.expm1(-36*seconds));
}
