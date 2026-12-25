import type { Road } from './region';
import type { MapPoint } from './transit-data';
import { alignJubileeVenueRoad } from './jubilee-venue-places';
import { alignStepwellLane } from './infrastructure-places';
import { replacesRacegroundPavement } from './heritage-addition-places';
import { alignThammidikuntaAccess, replacesDecemberLandmarkRoad } from './december-landmark-layout';
import { sunnamObsoleteRoad } from './sunnam-cheruvu-layout';
import { keepRgiaRoad, rgiaDepartureRoad } from './rgia-airfield';
import { splitRoadJunctions } from './road-traffic.mjs';
import { alignLakefrontRoads } from './lakefront-roads.mjs';
import { replacesPalaceServiceRoad } from './chowmahalla-layout';
import { alignHyderabadFlyovers } from './hyderabad-flyovers.mjs';

export const alignBitsPoolRoad=(road:Road):Road=>road.k==='service'&&road.p[0]?.[0]===1179.05&&road.p[0][1]===-1502.34
  ?{...road,p:road.p.map(([x,z]):MapPoint=>[x,x===1186.49||x===1187.88?z-.48:z])}
  :road;

// The route index and the drawn road surface must use the same split points and ordering.
export function trafficNetwork(drivable:Road[]) {
  const openRoads=drivable.filter(road=>!replacesPalaceServiceRoad(road)&&keepRgiaRoad(road)&&!replacesRacegroundPavement(road)&&!sunnamObsoleteRoad(road)&&!replacesDecemberLandmarkRoad(road)).flatMap(alignThammidikuntaAccess).map(alignStepwellLane).map(alignBitsPoolRoad).map(alignJubileeVenueRoad).map(rgiaDepartureRoad);
  return splitRoadJunctions(alignLakefrontRoads(alignHyderabadFlyovers(openRoads)));
}
