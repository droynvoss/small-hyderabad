import type { CitySite } from './city-site-places';

export type ShrineDistrictKey='shrine-district:maisamma'|'shrine-district:panchayatana';

export const shrineDistricts:CitySite[]=[
  {
    key:'shrine-district:maisamma',id:'bangaru-maisamma-temple',name:'Bangaru Maisamma Temple',
    category:'Boduppal · Temple junction',center:[1276.91,-173.94],pin:[1276.63,-173.99],
    span:7.9,angle:.96,polar:.95,lift:1.547,radius:5.4,importance:5,detailSpan:[36,68],labelSpan:80,
    clearTrees:[1274.00,-175.21,1279.66,-172.46],
    aliases:['Bangaru Maisamma Temple, Boduppal','Bangaru Maisamma Temple Junction','Bangaru Maisamma Boduppal','Bangaru Mysamma Temple','Boduppal Bonalu'],
    fact:'The lanes of Boduppal divide around this narrow temple island. The junction fills with worshippers for the Bonalu festival.',
    footprintIds:[
      '284e1163-b9eb-464d-80d2-3a9e7b709d0f','28484aed-01ec-454c-a5a6-4b37683d4657',
      '928e9a2a-6fd9-464c-9f9f-7de4863a132c','4a0167b7-238f-456e-ae02-0c32e340290f',
      'd605a452-ade3-4e1b-ad88-b722ea737d1a',
    ],
  },
  {
    key:'shrine-district:panchayatana',id:'sri-vishnu-panchayatana-temple',
    name:'Sri Vishnu Panchayatana Multiplex Temple Complex',labelText:'Sri Vishnu Panchayatana Temple',
    category:'Miyapur · PJR Enclave',center:[-1362.66,-1139.10],pin:[-1362.66,-1139.1],
    span:11,angle:1.04,polar:.88,lift:1.91,radius:7.9,importance:5,detailSpan:[45,81],labelSpan:94,
    clearTrees:[-1365.52,-1142.07,-1359.03,-1135.38],
    aliases:['Sri Vishnu Panchayatana Multiplex Temple Complex','Sri Vishnu Panchayatana Temple Complex','Vishnu Panchayathana Temple','Multiplex Temple Miyapur','PJR Enclave Temple','Madhavapuri Hills Temple'],
    fact:'A central shrine and four smaller corner shrines form the five-part plan of this temple complex in PJR Enclave.',
    footprintIds:[
      '077698af-e3e8-4815-a37d-0925925aa076','ab0743a8-2dee-452d-909c-3ec5e6db53ec',
      '9d256854-cf71-4499-b0b0-0f769079ef0d','2abb4289-0cd2-4ed9-a247-8de24a2892d1',
      'ab42546b-15b9-462c-bcc0-fb680c191a0f','618e862a-67db-43f5-a0e5-6edb3dd85857',
      'dd10541d-51c9-41bf-868f-aa368f98d120','397116c5-ff7b-4359-97a1-2d81b6a0eded',
      '4835ebdb-4b2e-417c-86f4-d08e6d461a31','a1bb3d5c-eddc-4155-8665-c94d19eb4a4a',
    ],
  },
];
