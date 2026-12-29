/**
 * The mapped permit-only square and its short connections to the kaman.
 * @param {{k:string;y?:number;p:readonly (readonly number[])[]}} road
 */
export function isCharminarPlazaRoad(road) {
  return road.k==='primary'&&!road.y&&road.p.length>=2
    &&road.p.every(([x,z])=>x>=99.29&&x<=105.74&&z>=477.42&&z<=486.08);
}

// Decorative overlays, traffic and the tile mesh must agree on which
// streets have been replaced by the pedestrian market and hospital court.
export function inCharminarWalk(x,z){
  if(x<72.8||x>112.6||z<476.6||z>500.56)return false;
  if(x<99.4&&Math.abs(z-(477.44+(x-73.29)*(x<82.21?.14:.189)))<.95)return true;
  return (z>=477.4&&z<486.28&&x>=99.29&&x<105.8)
    ||(z>=485.2&&x>100.32-(z-486)*.203&&x<104.7-(z-486)*.21)
    ||(x>=105.25&&Math.abs(z-483.31-.193*(x-105.69))<.69);
}

export function replacedMarketRoad(road){
  const start=road.p[0];
  if(road.y||!start||start[0]<73||start[0]>112.2||start[1]<477||start[1]>500.55)return false;
  if(road.k==='service'&&road.p.every(([x,z])=>x>=101.93&&x<=102.64&&z>=499.64&&z<=504.14))return true;
  if(road.k==='service')return road.p.every(([x,z])=>x>=101.3&&x<=112&&z>=485.8&&z<=500.4);
  if(road.k==='residential'&&road.p.every(([x,z])=>x>=103.98&&x<=111.68&&z>=479.2&&z<=483.22))return true;
  return road.p.every(([x,z])=>inCharminarWalk(x,z));
}
