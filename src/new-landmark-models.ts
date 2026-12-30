import { errumManzil, healthMuseum, roadsAndBuildingsOffice, shalibandaClockTower } from './street-landmark-models';
import { amrPlanet, ccplRamachandra } from './moula-mall-models';
import { sardarMahal, grandHotel, sagarHomeo, southAbids, jamesStreet, khazana } from './new-landmark-buildings';
import { mushroomRock, dairah, kumandanBaoli, kondapurStepwell, hasmathpetCairns } from './new-landmark-terrain';
import { buildVelodrome, floatingWetlands } from './new-landmark-landscape';

export { createCyclingActivity } from './new-landmark-landscape';

export const newLandmarkBuilders={
  'new-landmark:sardar':sardarMahal,'new-landmark:grand':grandHotel,
  'new-landmark:sagar-homeo':sagarHomeo,
  'new-landmark:south-abids':southAbids,
  'new-landmark:rock':mushroomRock,'new-landmark:velodrome':buildVelodrome,
  'new-landmark:wetland':floatingWetlands,'new-landmark:khazana':khazana,
  'new-landmark:daira':dairah,'new-landmark:james':jamesStreet,
  'new-landmark:errum':errumManzil,'new-landmark:health-museum':healthMuseum,'new-landmark:shalibanda':shalibandaClockTower,
  'new-landmark:errum-office':roadsAndBuildingsOffice,'new-landmark:amr-planet':amrPlanet,'new-landmark:ccpl':ccplRamachandra,
  'new-landmark:kumandan':kumandanBaoli,'new-landmark:cairns':hasmathpetCairns,'new-landmark:kondapur':kondapurStepwell,
};
