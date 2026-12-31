import type { CitySite } from './city-site-places';

export const sites: CitySite[] = [
  {
    key:'sagar:east-modi',id:'modi-square-ranigunj',name:'Modi Square',category:'Ranigunj · Showrooms',
    center:[248,-266.6],angle:-1.98,span:7.3,lift:2.07,radius:4.1,importance:2,labelSpan:64,detailSpan:[55,128],
    aliases:["Siddi Vinayaka Bajaj Ranigunj","City Union Bank Ranigunj","Bajaj Auto Ranigunj"],
    fact:'The curved corner of Modi Square faces the meeting of RP Road and MG Road. Siddi Vinayaka Bajaj and City Union Bank share the ground floor.',
    footprintIds:['330bfc63-f4c6-4b51-a3b5-177eb911c253'],
    footprintHeights:[1.91],
  },
  {
    key:'sagar:east-pump',id:'bharat-petroleum-ranigunj',name:'Bharat Petroleum, Ranigunj',category:'MG Road · Fuel station',
    center:[247.16,-270.57],angle:-1.46,span:5.3,lift:0.76,radius:3,importance:2,labelSpan:64,detailSpan:[55,128],
    aliases:["BPCL Ranigunj"],
    fact:'This filling station occupies the narrow wedge opposite the showrooms at the end of RP Road.',
    footprintIds:['1b82c993-8f17-478a-95e8-09779fc9ae1a','4e7b69b1-ae11-40ec-8f3d-37ec6995cfd2','be561fc7-1985-4eb7-a6b7-206df7838c82'],
    footprintHeights:[0.51,0.33,0.24],
  },
  {
    key:'sagar:east-jvt',id:'jal-vayu-towers',name:'Jal Vayu Towers',category:'Lower Tank Bund · Apartments',
    center:[216,-135],angle:-0.38,span:28,lift:2.6,radius:17,importance:3,labelSpan:105,detailSpan:[55,128],
    aliases:["Jalvayu Towers","Jal Vayu Towers Kavadiguda"],
    fact:'The towers wrap around a garden. The pool and clubhouse are on the far side of the central lawn.',
    footprintIds:[
      'a4592fae-a0cb-4b4d-9396-93849de01d5e','a8684821-06cb-4b31-bd3e-13fe5c1de41d','626765d9-2a75-438b-ae50-f088061c1b50',
      '04819b65-e811-4342-b436-e564e39a48b7','c64525cb-a213-4b6c-9341-d739bc04d6b7','3c537379-264c-4eba-832c-9c6dee096bc3',
      '3d01c256-af93-4ecf-8e4d-22907318a499','686d5487-d2f8-496a-8934-c2e8481dd554','891ca7c7-3617-4469-91b6-f0849eec7351',
      'a627489a-7fa9-4fc4-9daa-5675a8ced41f','e6e32d16-c3a8-481a-927c-64c8f168bbeb','8536b325-d2b6-4bc9-99a2-4f9af75777f5',
      'a2f1b333-1fca-42c4-8be4-c103f4254110','f096c039-7288-478f-a5bc-854bd9e4ee5e','faac5b0b-6c4a-4f1b-b6be-5f9a92ffa7a7',
      'bf9d8ac6-e630-417b-b50a-6a26f62ab1a3'],
    footprintHeights:[2.7,2.7,2.7,2.7,2.7,2.7,2.7,0.64,0.05,0.2,0.2,0.2,0.2,0.2,0.2,0.2],
  },
  {
    key:'sagar:east-centrum',id:'indiabulls-centrum',name:'Indiabulls Centrum',category:'Lower Tank Bund · Apartments',
    center:[210,-127.02],angle:-0.57,span:19,lift:1.96,radius:10,importance:3,labelSpan:105,detailSpan:[55,128],
    aliases:["India Bulls Centrum","Centrum Hyderabad"],
    fact:'Three apartment blocks line the road between the park and Jal Vayu Towers.',
    footprintIds:['ef3ce7f8-1b0d-4510-9e29-cd18d1968697','8560d892-78cf-4473-b16c-d4ae98e0ef48'],
    footprintHeights:[1.88,1.88],
  },
  {
    key:'sagar:east-transfer',id:'ghmc-lower-tank-bund',name:'GHMC Transfer Yard',category:'Lower Tank Bund · Municipal services',
    center:[170.57,-122.87],angle:-0.69,span:14,lift:1.23,radius:10,importance:3,labelSpan:105,detailSpan:[55,128],
    aliases:["GHMC Garbage Dump","Lower Tank Bund waste transfer station"],
    clearTrees:[168.3,-127,176.65,-117.42],
    fact:'Waste collection vehicles line up beside the long metal shed on the inland side of Tank Bund.',
    footprintIds:[
      '0fbc8790-f627-42b0-b42c-427de8b42e54','abb9c4ae-644a-4fb0-a005-c6d38d866fc4','8f840f9e-640d-4d85-8657-ce39afa41cfb',
      'c3a9503e-e866-4a0f-b91a-a72a9d65fd51','51bf4ad0-9672-42c7-b362-0f4dd5e86ff4'],
    footprintHeights:[1.04,0.27,0.27,0.23,0.24],
  },
  {
    key:'sagar:east-lic',id:'lic-staff-quarters-gandhi-nagar',name:'LIC Staff Quarters',category:'Gandhi Nagar · Staff housing',
    center:[229.24,-114.66],angle:-0.37,span:13,lift:1.7,radius:7.4,importance:2,labelSpan:64,detailSpan:[55,128],
    aliases:["LIC Colony Gandhi Nagar","LIC Staff Quarters Indira Park"],
    fact:'Three T-shaped residential blocks sit among the trees along the lane into LIC Colony.',
    footprintIds:[
      '195a7992-91a0-43ae-8e65-dc508cf50823','75c18d00-1765-44bf-ac47-5dd788141f85','93203b64-20de-4298-8682-a5b11498a5ac',
      '1756c8fc-8051-4cc3-be4b-a035dbd92a1a'],
    footprintHeights:[1.7,1.7,1.7,0.27],
  },
];
