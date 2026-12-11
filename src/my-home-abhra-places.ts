import type { CitySite } from './city-site-places';

export const abhraResidentialFloors=18;
export const abhraFloorPitch=.335;
export const abhraRoofHeight=6.38;
const abhraCrownHeight=abhraRoofHeight+.315;

export const myHomeAbhra:CitySite={
  key:'my-home-abhra',id:'my-home-abhra',name:'My Home Abhra',
  category:'HITEC City · Residential campus',center:[-864.5,-313.9],
  span:32,angle:1.94,polar:.64,lift:abhraCrownHeight-.13,radius:14,importance:3,labelSpan:270,detailSpan:[95,174],
  fact:'Five residential wings frame a terraced courtyard opposite Inorbit Mall. The arched entrance pavilion leads to 387 homes, sports courts and two levels of basement parking.',
  aliases:['My Home Abhra Apartments','Abhra Towers'],
  footprintIds:[
    '79ae7cf0-14eb-4e74-82dd-db1706a84e13',
    'f8c16496-eec0-4496-a0d0-7ede79010beb','b1d09b2e-c257-4e69-854d-42acc35993d8',
    '6ffad19b-eb19-4d28-b305-cf61c409767c','c694c9ec-54e1-47c7-8d8f-5502d349827b',
    'bc3df73c-c1a2-4135-af91-f5e2948efd2e','41aff9df-eac0-4880-9866-b09258e84dfb',
    '788cd207-8b65-45de-93ac-fb555d932cd5','807e4e76-0f39-4ac5-a508-3124e38499fc',
    '7da80407-c58b-4752-b2be-91903a42fce6','7a8f1ccb-496d-4266-b096-3cfd0927b324',
    '83cecb25-fed8-4959-a4b8-56c671717199',
  ],
  footprintHeights:[abhraCrownHeight,.13,.14,.21,.23,.16,.23,.17,.29,.22,.13,.13],
};
