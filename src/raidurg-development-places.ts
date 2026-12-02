import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';

export type RaidurgDevelopmentKey = 'raidurg-development:mall'|'raidurg-development:kingfisher';
export const kingfisherCenter:MapPoint=[-913.05,-308.65];
export const kingfisherHeading=.74;

export const raidurgDevelopmentSites:CitySite[]=[
  {
    key:'raidurg-development:mall',id:'brookfield-k-raheja-mall-raidurg',name:'Brookfield–K Raheja Mall',
    category:'Raidurg · Under construction',center:[-928.72,-363.55],span:47,angle:-2.35,lift:2.2,radius:23,
    importance:3,labelSpan:184,detailSpan:[92,170],clearTrees:[-941,-378.8,-914,-347.8],
    aliases:['Brookfield Mall Raidurg','K Raheja Inorbit Raidurg','Inorbit Raidurg Mixed Use','Mall Opposite IKEA','Rafferty Developments'],
    fact:'K Raheja Corp and Brookfield are building a mall and office complex on this 15-acre transit-oriented site opposite IKEA. Inorbit is slated to lease the mall space. The plans show curved glass office towers above the retail podium.',
    footprintIds:[],
  },
  {
    key:'raidurg-development:kingfisher',id:'grounded-kingfisher-atr-72',name:'Grounded Kingfisher ATR 72',
    category:'Knowledge City Road · Easter egg',center:kingfisherCenter,span:13.8,angle:2.31,lift:.56,radius:5.5,
    importance:1,labelSpan:24,detailSpan:[35,68],clearTrees:[-916.1,-313.8,-908.8,-304.5],
    aliases:['Kingfisher Plane','Abandoned Plane HITEC City','Grounded Aircraft Hyderabad','Kingfisher ATR 72-500','VT-DKH'],
    fact:'This ATR 72-500 flew for Air Deccan and Kingfisher before it was withdrawn in 2012. It was recorded on this plot in 2023. Telangana Today covered an unconfirmed local claim that the plane was brought here for a restaurant.',
    footprintIds:[],
  },
];

export const supersededRaidurgDetailFootprints=[
  'e98ebd17-6e72-4f02-a2e4-922286e07f4e',
  '3a6d638b-9659-4870-b09f-d59cc92b688e',
  '5bb02abe-229a-4710-9fee-31448ec9a51d',
  '2c722ac6-2a6e-4932-963d-9273898d0f07',
  'a3212444-f731-4e7f-b2fa-75a8e2c75402',
  '9f83979c-a194-48ca-926f-aebd2af13627',
  '167e2b7d-edf1-44ac-87db-1672cfd40385',
  '3a5abf2e-cbbc-4f43-82fb-db6eb38b366e',
  '9aeaf0de-9660-4c47-8366-2cef2457adf7',
  '097cd5cd-8669-4a80-bca5-09681d88dab1',
  '1416f1fc-9bc1-4370-ad36-8671a51cdec8',
  '9d38aaf8-d719-492d-b575-b94ed48741c2',
  '7eebd5e9-7b23-4dad-8bcf-8a8a2755efc2',
  'bd23b686-25e2-4ecb-a637-a97d92491c83',
  '9a583448-e5c1-4af1-8c7b-39ca7b0dd4db',
  '585196d4-84b4-4dc1-b510-9f60684caf1c',
  '8ce05f7b-f51c-49ac-9915-22b13fbf7ef9',
  'b02c58e3-8af3-4677-9ce5-eeda827c8e8d',
  'b705bcdc-73ac-4c50-9692-246461202ade',
  '3796f5ee-bed3-43c7-9f0b-bb70973e82ff',
  '61897a3f-c44d-42dd-9d22-fafd9d2e63f0',
];
