const padding=4;
const offsets=[
  [0,0],[-1,0],[1,0],[0,-1],[0,1],
  [-1,-1],[1,-1],[-1,1],[1,1],[-2,0],[2,0],[0,-2],[0,2],
  [-2,-1],[2,-1],[-2,1],[2,1],[-1,-2],[1,-2],[-1,2],[1,2],
];

function overlaps(pin,other,gap=padding) {
  return Math.abs(pin.x-other.x)<(pin.w+other.w)/2+gap
    &&pin.y>other.y-other.h-gap&&pin.y-pin.h<other.y+gap;
}

export function blocked(pin,blocks,gap=padding) {
  for(const other of blocks)if(overlaps(pin,other,gap))return true;
  return false;
}

/**
 * Find a place for an interactive train number. Station labels are soft obstacles
 * so a tightly packed junction can still show every train.
 */
export function railPinPlacement(anchor,width,height,pinHeight,occupied,stations,previous,time,pinWidth=52,maxLeader=Infinity) {
  const left=pinWidth/2+6,right=Math.max(left,width-left);
  const top=Math.min(64+pinHeight,height-pinHeight),bottom=Math.max(top,height-78);
  const x=Math.max(left,Math.min(right,anchor.x));
  const y=Math.max(top,Math.min(bottom,anchor.y-12));
  const stepX=pinWidth+padding,stepY=pinHeight+padding;
  const pin={x,y,w:pinWidth,h:pinHeight};
  const near=p=>maxLeader===Infinity||
    (p.x-anchor.x)**2+(p.y-anchor.y-(p.y>anchor.y?pinHeight:0))**2<=maxLeader**2;
  // Move the chosen slot with its train. Require sustained clearance before
  // snapping a displaced label home, even when station pins change tiers.
  if(previous&&previous.h===pinHeight&&previous.w===pinWidth){
    const dx=anchor.x-previous.anchorX,dy=anchor.y-previous.anchorY;
    const free=near(pin)&&!blocked(pin,occupied,10)&&!blocked(pin,stations,10);
    const displaced=Math.hypot(previous.x+dx-x,previous.y+dy-y)>8;
    if(!free)previous.freeSince=undefined;
    else if(!displaced||time===undefined||time-(previous.freeSince??=time)>=500)return pin;
    if(Math.abs(dx)<=6&&Math.abs(dy)<=6&&near(previous)&&previous.x>=left&&previous.x<=right&&
       previous.y>=top&&previous.y<=bottom&&!blocked(previous,occupied,1))return previous;
    if(Math.abs(dx)<stepX&&Math.abs(dy)<stepY){
      pin.x=Math.max(left,Math.min(right,previous.x+dx));
      pin.y=Math.max(top,Math.min(bottom,previous.y+dy));
      // Prefer retaining the existing offset over repacking a whole cluster.
      if(near(pin)&&!blocked(pin,occupied,1))return pin;
      pin.x=x;
      pin.y=y;
    }
  }
  if(near(pin)&&!blocked(pin,occupied)&&!blocked(pin,stations))return pin;

  // Keep each label close to its train. Small overlaps with station labels cost
  // roughly one slot, so the label is not sent across a busy station or city.
  const stationCost=stepX**2;
  let nearest,score=Infinity;
  function consider(u,v) {
    pin.x=u;
    pin.y=v;
    const distance=(u-x)**2+(v-y)**2;
    if(distance>=score||!near(pin)||blocked(pin,occupied))return;
    const cost=distance+(blocked(pin,stations)?stationCost:0);
    if(cost>=score)return;
    score=cost;
    nearest={...pin};
  }
  for(const [column,row] of offsets){
    const u=x+column*stepX,v=y+row*stepY;
    if(u>=left&&u<=right&&v>=top&&v<=bottom)consider(u,v);
  }
  if(maxLeader!==Infinity){
    // Only local candidates on the interactive map. The target remains
    // pickable even if a dense junction has no room for another number.
    for(const v of [anchor.y+pinHeight+10,anchor.y-pinHeight-16]){
      if(v<top||v>bottom)continue;
      for(const u of [x,x-stepX*.6,x+stepX*.6])if(u>=left&&u<=right)consider(u,v);
    }
    return nearest;
  }
  if(nearest)return nearest;

  // Search the usable viewport only when nearby slots already contain trains.
  for(let u=left;u<=right;u+=stepX){
    for(let v=top;v<=bottom;v+=stepY)consider(u,v);
  }
  // On short displays a free pocket can fall between grid points, especially
  // along the edges of the station network. Refine only the crowded cases.
  if(!nearest&&pinWidth<52){
    for(let u=left;u<=right;u+=8){
      for(let v=top;v<=bottom;v+=8)consider(u,v);
    }
  }
  return nearest??{x,y,w:pinWidth,h:pinHeight};
}

/** Pick the nearest coach, even when its centre is outside the viewport. */
export function pickRailSegment(segments,count,x,y,radius) {
  let match,best=radius*radius;
  for(let i=0;i<count;i++){
    const segment=segments[i];
    const {dx,dy}=segment,u=x-segment.x,v=y-segment.y;
    const length2=dx*dx+dy*dy;
    const t=length2?Math.min(1,Math.max(0,(u*dx+v*dy)/length2)):0;
    const distance=(u-t*dx)**2+(v-t*dy)**2;
    if(distance<best){
      best=distance;
      match=segment.index;
    }
  }
  return match;
}
