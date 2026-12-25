import type { CitySite } from './city-site-places';
import type { Ring, SiteArt } from './site-model-kit';
import type { SiteCoverage } from './site-detail-fade';
import { createPedestrians } from './site-pedestrians';

export const holyWalk:Ring=[[622.54,-1240.18],[622.54,-1239.57],[622.19,-1239],[620.74,-1238.46],[618.49,-1238.65]];
export const annsWalk:Ring=[[579.20,-1233.90],[579.44,-1232.8],[580.82,-1231.88],[583.69,-1230.67],[587.95,-1231.68],[589.70,-1231.68],[591.62,-1233.64]];
export const loyolaWalk:Ring=[[219.81,-1122.75],[221.37,-1123.46],[221.9,-1124.26],[224.21,-1123.57],[226.35,-1122.89]];
export const nilayamGardenWalk:Ring=[[603.7,-1112.4],[603.63,-1114.53],[604.17,-1115.13],[605.27,-1115.25],[606.72,-1117.2],[607.64,-1119.09],[607.20,-1121.28],[607.18,-1123.38]];
export const indusCourtWalk:Ring=[[960.90,-1129.9],[959.43,-1129.83],[958.46,-1130.16],[958.03,-1130.28]];
export const oldBund:Ring=[[398.01,-1086.62],[396.81,-1083.38],[395.40,-1080.38],[397.12,-1077.71],[401.08,-1074.39],[403.86,-1070.94],[406.44,-1067.7],[410.44,-1065.59],[416.13,-1064.56],[420.41,-1063.0],[424.83,-1062.21]];
export const kothaBund:Ring=[[479.14,-1158.64],[479.58,-1154.91],[480.3,-1151.63],[480.2,-1148.2],[481.38,-1144.71],[483.0,-1140.52],[484.17,-1136.39],[486.03,-1132.62],[487.72,-1129.1],[490.12,-1127.9],[493.14,-1127.38],[496.2,-1126.81]];

const routes:Partial<Record<CitySite['key'],[Ring,number,number]>>={
  'alwal:holy':[holyWalk,3,.056],
  'alwal:anns':[annsWalk,5,.056],
  'alwal:loyola':[loyolaWalk,5,.057],
  'alwal:old':[oldBund,6,.051],
  'alwal:kotha':[kothaBund,6,.051],
  nilayam:[nilayamGardenWalk,5,.057],
  'sainikpuri-education:indus':[indusCourtWalk,3,.118],
};

export function createAlwalPedestrians(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  const route=routes[site.key];
  if(route){
    const [path,count,offset]=route;
    return createPedestrians(art,site.center,coverage,[{path,count,offset,speed:.14}]);
  }
}
