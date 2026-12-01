/**
 * The mapped permit-only square and its short connections to the kaman.
 * @param {{k:string;y?:number;p:readonly (readonly number[])[]}} road
 */
export function isCharminarPlazaRoad(road) {
  return road.k==='primary'&&!road.y&&road.p.length>=2
    &&road.p.every(([x,z])=>x>=99.29&&x<=105.74&&z>=477.42&&z<=486.08);
}
