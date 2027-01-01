import type { CitySite } from './city-site-places';
import { createPedestrians, type PedestrianRoute } from './site-pedestrians';
import type { SiteCoverage } from './site-detail-fade';
import type { SiteArt } from './site-model-kit';
import { bhojReddy, vidyapeet, bpsTowers } from './vinay-models';
import { crida, owaisiHospital, printingPress } from './saidabad-campus-models';
import { apolloDrdo, kvKanchanbagh, labQuarters } from './kanchanbagh-models';
import { dmrlCampus } from './dmrl-model';
import { steelFlyover } from './saidabad-flyover-model';
import { saidabadPublicBuilders } from './saidabad-public-models';

const routes:Partial<Record<CitySite['key'],PedestrianRoute[]>>={
  'saidabad:market':[
    {path:[[405.69,520.92],[405.46,523.20],[405.73,525.56]],count:5,speed:.127,offset:.13},
    {path:[[409.22,522.96],[408.94,524.44],[409.00,525.9]],count:4,speed:.117,offset:.13},
  ],
  'saidabad:cinema':[
    {path:[[461.81,650.09],[462.62,650.19],[463.31,650.34]],count:3,speed:.106,offset:.123},
  ],
  'saidabad:college':[
    {path:[[468.65,579.36],[469.02,576.88],[470.14,576.98],[472.55,577.18]],count:4,speed:.136,offset:.128},
  ],
};
export function saidabadActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  const walks=routes[site.key];
  if(walks)return createPedestrians(art,site.center,coverage,walks);
}
export const saidabadBuilders={
  ...saidabadPublicBuilders,
  'saidabad:vidyapeet':vidyapeet,'saidabad:bps':bpsTowers,
  'saidabad:flyover':steelFlyover,'saidabad:press':printingPress,'saidabad:college':bhojReddy,
  'saidabad:crida':crida,'saidabad:hospital':owaisiHospital,'saidabad:dmrl':dmrlCampus,
  'saidabad:apollo':apolloDrdo,'saidabad:kv':kvKanchanbagh,'saidabad:quarters':labQuarters,
};
