import type { CitySite } from './city-site-places';

// The triangle between MG Road and the lake narrows at the sailing club.
// Keep the neighbouring offices and outbuildings in the same streaming cell.
export const sites:CitySite[]=[{
  key:'ranigunj:tank-buddha',id:'buddha-bhavan-ranigunj',name:'Buddha Bhavan',
  category:'Ranigunj · Civic offices',center:[233.28,-250.88],
  angle:-1.87,span:11.8,lift:3.29,radius:16,detailSpan:[58,134],importance:4,labelSpan:151,
  clearTrees:[231.8,-264.3,237.85,-247.55],
  aliases:['Buddha Bhawan','GHMC Buddha Bhavan','HYDRAA office','Buddha Bhavan Tank Bund'],
  fact:'Between MG Road and the lake, Buddha Bhavan houses civic offices including Hyderabad’s disaster response and asset protection agency.',
  footprintIds:[
    '0a1ccf4f-a942-4420-a66a-dc73041aade0','3b1ef1b6-795c-462a-bec8-aef0330edc82','002b89c0-2bb0-470b-aba0-c24bf785745e',
    '0a6b5d9e-8d0c-4cc0-9372-a2cb546c02e6','c3fcf73b-c061-4259-b979-346690f987a8','7f9727ad-c47a-469c-aabe-d6083461d02f',
    'b7567676-5a9e-4bd1-af06-99b5f3769158','d4e6e5be-aef0-4015-acfe-f6dc33e38fe7','83a6a2a0-b6fb-472d-a870-677b2f706a7f',
    'f5b73e18-4dfb-42b2-a782-b4e13cd93c2a','7ff7b36a-42c3-4028-8178-54576c4c10bd','e0f0db51-8af1-4d04-9c79-41c17176046c',
    'ea9c53ae-3414-41ec-b1c0-bda7ec5c092e','a859b47f-7d7c-4c7f-ad04-b55b0be803a9','3a704f36-1233-44f5-8ad7-05b97fb89cef',
  ],
  footprintHeights:[3.04,.24,.24,.37,.43,1.42,1.27,.33,.32,.48,.26,1.48,1.54,.48,.34],
}];
