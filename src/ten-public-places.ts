import shops from './tarnaka-shops.json';
import type { CitySite } from './city-site-places';

export type TenPublicKey = `tarnaka:${string}`|'ten-public:nims'|'ten-public:nin'|'ten-public:nagalapalle';
type PublicSite = Omit<CitySite,'key'> & {key:TenPublicKey};

export const nimsConstructionTreeBounds:[number,number,number,number]=[-150.72,-173.16,-122.84,-154.18];
export const nimsAnnexCatalog=[
  {id:'5fcd186d-e2b2-4041-a763-03ef5151d610',height:2.27,levels:5},
  {id:'03050a5a-5329-458a-9f07-0652fc85e070',height:2.58,levels:6},
  {id:'bd56c160-4fc1-488b-8d94-66403d6e73df',height:.47,levels:1},
  {id:'da637a1e-d801-4f06-b9cc-31d4176dee68',height:.46,levels:1},
  {id:'3e118492-9d57-4fa1-b234-1245fb284f44',height:2.26,levels:5},
  {id:'b60087db-0369-43fd-a5c7-5f4b4f033707',height:2.54,levels:6},
  {id:'12b1e310-421d-4073-a183-dc026f40c7ec',height:1.09,levels:2},
  {id:'faf4e079-004f-42c0-8cc9-6ce89c530c4a',height:2.95,levels:6},
  {id:'6b22abbd-1da7-4912-92fd-c171ac16f173',height:1.17,levels:2},
  {id:'47699d23-a90f-4c7e-aa5d-8ec4de983adc',height:2.12,levels:5},
];

const retiredNimsFootprints=[
  '03f2b1a8-bf11-4c89-9160-d99c22a1b5e8','2b9a51d2-5996-465e-9944-803a18dcf51c',
  '44ea2b07-3969-4e20-aa3c-3259ecbcf722','fe8ab3a8-6912-4904-8c10-3adefef71154',
  'a57bf07a-00f2-475b-a680-9d77fb258689','8642eee7-fdad-4440-94c7-7e35d56c3590',
  'd947f5d5-9fed-44c1-b671-e55e5904c445','860aea0d-0578-4031-b0f8-56d784565403',
  '4f3fa231-8aec-484a-92a9-6d09a6151e2d','bd7d97c5-fd6e-4c8b-80b7-b9f0dcb7cd36',
  '6a11b416-f68f-4f31-8e22-2745fd7e374a','81d16cfd-31b6-47db-ae53-db3f3797f399',
  '9ae3f8a9-81f6-4d57-8698-fd43d2201088','d2c3ba14-4927-4c64-8662-cf03e0cbfd20',
  'f18b6b4b-c1fa-4ead-8229-53a006aaa5c1','cbdedff5-277d-46ff-bb59-f5973bbdb666',
  '9d8b7ebc-cf7a-4594-8d58-dc6a9a5af94b','9a0d028e-1dde-4b49-b320-422901153faa',
  '02c54866-0d4e-4bb4-aa35-137939b2014e','cca4ab80-2d23-4aea-91d1-e2ef2aed2d73',
  '49128cda-9691-478c-9d06-43d944b6caaf','f4d8e76e-acc9-4e84-976e-3d1bdc9c8d59',
  '997e1272-67cc-41ef-ac09-27a016f8b7f6','da9db261-419c-409b-b71b-7250c9d5d6d9',
  '12bf2fe2-e2f4-42bf-bc70-0d3bf1f6dd5d','d6744acb-c63d-4a1c-93df-04458725cc9d',
  'e37beafd-3ca1-4b6e-b1ec-b0f23240b5c0','3b699433-c8b4-4073-ac01-910411b65bfd',
  'ba63d7cc-671b-42e5-99c3-78b1e85c14c5','e22a719b-107a-4a60-bec0-8caae38f7e49',
  '975d17bf-2026-4df9-9bfb-1cb0953f61bc','0d3fbf1a-93ae-44a9-b75c-7d4da35377a8',
  'adf5d3f4-0993-4380-8245-6ef7d5fa2993','876ca391-1e9e-4d16-922e-fc983c2437ba',
];

export const tenPublicSites = [
  ...shops.map(shop=>({...shop,key:'tarnaka:'+shop.id}) as PublicSite),
  {key:'tarnaka:college',id:'railway-degree-college',name:'Railway Degree College',
    category:'Tarnaka · College',center:[653.08,-260.17],pin:[651.49,-263.82],span:23,angle:.53,lift:1.28,
    radius:13,importance:3,detailSpan:[82,156],labelSpan:145,clearTrees:[647.57,-265.4,658.6,-254.7],
    fact:'Established in 1977, the college sits beside the National Institute of Nutrition. A basketball court adjoins its two-acre playing field.',
    aliases:['SCR Railway Degree College','Railway Degree College Tarnaka','South Central Railway Degree College'],
    footprintIds:["c1af5008-a007-494c-bb20-25621c3b4232","4d7ab45e-bfaa-497c-8741-0ad4f13ae0b6","7817a6af-bbcc-42a0-82eb-248e58314dfa","c63e915b-88ce-415e-889f-166470d6381a"],footprintHeights:[.65,.28,1.08,.36]},
  {key:'ten-public:nims',id:'nizams-institute-of-medical-sciences',name:'Nizam’s Institute of Medical Sciences',
    category:'Punjagutta · Hospital',center:[-129.6,-188.1],pin:[-127.6,-194.9],span:64,angle:.72,lift:2.7,
    radius:44,importance:4,detailSpan:[110,205],labelSpan:184,clearTrees:[-147.2,-198.85,-116.4,-176.7],
    fact:'NIMS began as an orthopaedic hospital in 1964. Its Punjagutta campus provides specialist care and postgraduate medical training. A 2,020-bed expansion is under construction at Erramanzil.',
    aliases:['NIMS','NIMS Hospital','Nizam’s Orthopaedic Hospital','NIMS Punjagutta','NIMS Specialty and Trauma Hospital'],
    footprintIds:[
      'f7ef0338-063d-403b-ab26-1b97e4bc92f0','86c1a59f-9889-4b07-86e0-9c3cc62412cd',
      '0bfdd57c-ec4a-4583-a0bc-a38c8c07aaac','09fa3988-2294-4c70-8e49-8255e1989dba',
      '892504af-2a35-4fcf-ae07-02763e580fb2',...nimsAnnexCatalog.map(part=>part.id),...retiredNimsFootprints,
    ],footprintHeights:[1.55,1.55,2.94,2.84,2.66,...nimsAnnexCatalog.map(part=>part.height),...retiredNimsFootprints.map(()=>.04)]},
  {key:'ten-public:nin',id:'national-institute-of-nutrition',name:'National Institute of Nutrition',
    category:'Tarnaka · Research institute',center:[667.9,-253.15],pin:[667.65,-255.08],span:36,angle:2.64,lift:1.42,
    radius:24,importance:3,detailSpan:[75,151],labelSpan:155,clearTrees:[660.35,-259.8,672.9,-250.75],
    fact:'ICMR’s nutrition institute in Tarnaka began as the Beri-Beri Enquiry Unit in 1918. Its research informs India’s dietary guidelines.',
    aliases:['NIN','ICMR NIN','ICMR National Institute of Nutrition','NIN Tarnaka','ICMR','ICMR-NIN Hyderabad'],
    footprintIds:[
      '018643f2-e497-49f7-9d26-9379a257b95c','ab9a26ec-56d6-468b-91fb-0fe30e9d9ded',
      'a8f97566-b220-40c1-baa1-edd21f694463','fe1e08a8-0c94-47b0-a761-a749556ec5eb',
      'acbe8e27-d00b-487f-8b85-d4e9f6c28a01','57d49bdc-da0a-4d5e-b255-b7f5b454a7f5',
      'afafcd73-f4d3-4687-b7a4-d64f6146a4d2',
      '3319e258-8845-4f33-ab27-489defa0421f','07244d83-ac86-4517-9f8d-2a93d2c3c188',
      'e3b68fad-134f-4032-9666-90722e216be8','7973f527-db98-4941-8416-d30e01c23d57',
      '7e200116-1f78-4666-ad15-6bcdce5f9a29','ac5d6824-a2da-40e4-89f5-0a5b0b73c265',
      'f14161a8-0fa6-4f6d-83be-8e14f1b16bd4','84c5edde-1f84-41a3-9451-274456a4b2bb',
      'ee898ff5-e0cf-4c54-9f22-552b5aca2446','f56ba31b-e464-430d-8ec6-a7ef9e238e28',
      'c5ed8f30-ccc4-4777-92b0-a159aa9ad2ef','18bddaf1-f077-448c-9683-ac550b8365c3',
    ],footprintHeights:[1.5,1.48,1.54,1.42,1.29,1.46,2.59,0.46,1.32,1.25,0.48,0.94,1.16,1.21,0.82,1.12,0.65,0.84,0.49]},
  {key:'ten-public:nagalapalle',id:'nagalapalle-railway-station',name:'Nagalapalle Railway Station',
    category:'Edulanagulapalle · Railway station',center:[-2499.6,-617.3],pin:[-2494.82,-614.95],span:48,angle:.72,lift:.64,
    radius:44,importance:3,detailSpan:[96,173],labelSpan:182,clearTrees:[-2533,-633,-2469,-597.9],
    fact:'Nagalapalle (NPL) is a two-platform station on South Central Railway’s Secunderabad–Wadi line, west of Lingampalli. The moving train on the map is simulated.',
    aliases:['Nagalpalle railway station','Nagalapalli railway station','Nagalapalli Station','Nagalapalle Station','Nagulapalli railway station',
      'Nagulapally railway station','NPL','NPL station','Edulanagulapalle station'],
    footprintIds:[]},
] satisfies PublicSite[];
