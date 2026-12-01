import type { CitySite } from './city-site-places';

export const sainikpuriEducationFootprints={
  school: [
    ['53163b31-c766-4069-8c8c-4df00b1e75ad',1.12],
    ['cf3ef88e-4fc0-40eb-a369-145ef89d7b38',0.79],
    ['5b184b7b-e788-4139-8852-937fbc941be9',1.1],
    ['f44170a9-2af2-48c7-9b9a-494590bb3133',0.47],
    ['c274e655-340d-4cfe-b2ec-59d1f41ba69f',0.49],
    ['edb8fdd4-d88d-4584-a5bc-72a425354c89',0.75],
    ['0cf5b4b4-257a-4c87-81de-fde614873e90',0.87],
    ['19c61cc5-1152-4184-9d1a-8020510880e8',0.47],
    ['03ca9b81-e7d5-42ad-882d-a5e77a7b5d19',0.57],
    ['9bb46737-1775-433f-932d-09738ca80ffa',0.57],
    ['d295bae7-bc65-499b-be43-6ca297bcad3e',0.56],
    ['5d8cdcc9-ae74-467f-a14e-c97efb5cf724',0.58],
    ['74cc2b31-82cc-42ac-b628-c7ef51f790e3',0.63],
    ['5f13ab49-da1e-4905-b56b-f3f531294c03',0.44],
    ['c893896d-2f6c-4c27-b2f2-e1d684489a90',0.56],
  ],
  college: [
    ['8ba9a824-13f3-460e-a183-e5e2bc78f0ed',1.34],
    ['a1caabae-53b1-4469-a261-0d4a6621be21',1.06],
    ['e88331bb-8cb8-471e-9eec-7270da3fdb48',1.39],
    ['a0ad25b2-d0f1-4339-95e6-61bb64e1a745',0.92],
    ['4ba277fc-4ed0-465d-a2d7-14de3552ee56',0.46],
    ['573ef10c-f1f9-4520-a00c-fe472f86d91f',0.62],
    ['0912070c-dad9-4f47-bb59-9bae42902f40',0.53],
    ['00d35101-66f7-4fac-b4be-f7c73b5565c1',1.09],
    ['11e89d9c-cdb4-4745-b6ec-ba2d0c8b3300',0.51],
    ['e82eca8e-fa9d-48f1-acef-31ea37e7a333',0.56],
    ['71e9f41d-1874-4618-9132-a1289f7e29d4',0.54],
    ['324e4044-efbe-4fac-b52f-a814ec5fd39b',0.38],
    ['a45b74b6-74e0-491c-aef6-ea6f6a0615c5',0.49],
  ],
  indus: [
    ['150ff67f-a91e-4d73-9965-639d3059e785',1.58],
    ['a159307f-f8b8-4ee9-abdd-fae09696a6cc',1.06],
    ['b1a8e3cb-228f-4a8c-9a72-0201ea3f34a9',1.48],
    ['50511cdc-b853-4b5d-9bba-ea0595bda185',0.7],
    ['4f03575b-24fd-47bc-bc65-33f5def3a1f4',0.55],
    ['84f1c924-e790-425a-8a9a-3b638db145b3',0.66],
    ['bddf7115-bde7-41e3-8247-0ac69946acbb',0.4],
    ['95032e52-f32e-46d6-9c79-d8a80f12bcb6',0.47],
    ['ce633eb8-9eb3-41cc-8cb3-a320dcd43ceb',0.4],
  ],
  atomic: [
    ['d8330be6-b5d0-45d5-a8ff-e28569a5e982',1.1],
    ['ec13d8b8-27ee-44e3-b746-e7bd72fe37a9',1.23],
    ['3667ff7e-5702-4e11-8846-48667ce0a28c',0.72],
    ['8226ec4f-7e77-4897-b827-ba6f2e2bd8e6',0.53],
    ['03584de0-7703-46bf-af7b-9e7b49033178',0.57],
  ],
} satisfies Record<string,[id:string,height:number][]>;

type Campus=keyof typeof sainikpuriEducationFootprints;
export type SainikpuriEducationKey=`sainikpuri-education:${Campus}`;

const campuses={
  school:{
    id:'bhavans-sri-ramakrishna-vidyalaya',name:'Bhavan’s Sri Ramakrishna Vidyalaya',category:'Sainikpuri · School',
    center:[734.5,-955.5],pin:[737.8,-954.9],span:31,angle:2.09,lift:1.35,radius:16,
    clearTrees:[724.4,-968.2,743.0,-948.65],detailSpan:[52,142],importance:3,
    aliases:['Bhavans School Sainikpuri','Bhavans Sri Ramakrishna Vidyalaya','BSRKV','Ramakrishna Bhavan','Sarada Bhavan'],
    fact:'The Vidyalaya began in 1974, with classes in borrowed military tents. Ramakrishna Bhavan was its first permanent school building.',
  },
  college:{
    id:'bhavans-vivekananda-college',name:'Bhavan’s Vivekananda College',category:'Sainikpuri · College',
    center:[733.9,-936.0],pin:[742.8,-941.35],span:46,angle:1.32,lift:1.5,radius:23,
    clearTrees:[717.75,-947.8,745.1,-920.0],detailSpan:[61,154],importance:3,
    aliases:['Bhavans Degree College Sainikpuri','Bhavans Vivekananda College','BVC','Bhavans College Sainikpuri'],
    fact:'The college opened in 1993 and is affiliated with Osmania University. Its Sainikpuri grounds include the I.T. and Science blocks and several outdoor courts.',
  },
  indus:{
    id:'indus-universal-school-yapral',name:'Indus Universal School',category:'Yapral · School',
    center:[956.7,-1138.0],pin:[954.5,-1130.0],span:38,angle:.16,lift:1.74,radius:19,
    clearTrees:[949.0,-1150.05,962.4,-1128.9],detailSpan:[58,146],importance:3,
    aliases:['Indus Universal Yapral','Indus School Sainikpuri','IUS Yapral','Indus Universal School Sainikpuri'],
    fact:'The Yapral campus near Tulsi Gardens has accessible ramps between levels, a fountain court, and football, cricket and tennis grounds.',
  },
  atomic:{
    id:'atomic-energy-central-school-1-hyderabad',name:'Atomic Energy Central School No. 1',category:'DAE Colony · School',
    center:[1132.1,-673.45],pin:[1132.0,-674.26],span:29,angle:-2.41,lift:1.43,radius:16,
    clearTrees:[1125.8,-682.3,1137.3,-665.5],detailSpan:[53,127],importance:3,
    aliases:['AECS School Jr College','AECS 1','AECS Hyderabad 1','Atomic Energy Central School ECIL','Atomic Energy Central School DAE Colony'],
    fact:'AECS No. 1 opened in 1970 for children of Department of Atomic Energy staff. The school and junior college occupy the D-Sector campus in DAE Colony.',
  },
} satisfies Record<Campus,Omit<CitySite,'key'|'footprintIds'|'footprintHeights'>>;

export const sainikpuriEducationSites=Object.entries(campuses).map(([name,site])=>{
  const campus=name as Campus;
  const parts=sainikpuriEducationFootprints[campus];
  return {...site,key:`sainikpuri-education:${campus}` as SainikpuriEducationKey,footprintIds:parts.map(([id])=>id),footprintHeights:parts.map(([,height])=>height)};
});
