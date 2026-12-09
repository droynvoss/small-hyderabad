import type { CitySite } from './city-site-places';

export type GudimalkapurKey = `gudimalkapur:${keyof typeof sites}`;
type Site = Omit<CitySite,'key'>;

const sites = {
  niloufer:{
    id:'cafe-niloufer-attapur',name:'Café Niloufer, Attapur',category:'Gudimalkapur · Irani café',
    center:[-371.15,193.25],pin:[-371.91,193.35],span:12,angle:-1.79,lift:.58,radius:5,importance:3,labelSpan:67,
    fact:'Opened in November 2026 near Pillar 67 of the PV Narasimha Rao Expressway. The large dining room serves Irani chai, Osmania biscuits and snacks.',
    aliases:['Cafe Niloufer Gudimalkapur','Niloufer Attapur','Cafe Niloufer Pillar 67'],
    footprintIds:[],
  },
  crown:{
    id:'kings-crown-convention',name:'King’s Crown Convention',category:'Gudimalkapur · Convention hall',
    center:[-364.66,192.35],pin:[-363.93,192.35],span:20,angle:-.59,lift:.62,radius:10,importance:3,labelSpan:73,
    fact:'The convention hall has a terracotta-roofed wing wrapped around a lawn. Its street gateway shares a frontage with King’s Classic Garden.',
    aliases:['King Crown Convention','Kings Crown Gudimalkapur','Kings Kohinoor Convention','King’s Kohinoor Convention'],
    footprintIds:['39ed768e-662e-4ac5-aab5-ec69b6380ffa','83b4b32d-558b-49ee-a160-68053c84f8a1','aa0e18df-daec-411f-b1d3-53873cee0f3e'],
    footprintHeights:[.9,.75,.68],
  },
  classic:{
    id:'kings-classic-garden',name:'King’s Classic Garden',category:'Gudimalkapur · Event venue',
    center:[-360.46,198.56],pin:[-361.15,199.30],span:18,angle:-.72,lift:.58,radius:9,importance:3,labelSpan:67,
    fact:'A twin gateway on Gudi Malkapur Road opens onto a large paved forecourt and lawns in front of the convention hall.',
    aliases:['Kings Classic Garden','Kings Classic Function Hall'],
    footprintIds:['be7a76c3-3937-40d6-8dac-0631823ecc1c'],footprintHeights:[.9],
  },
  palace:{
    id:'kings-palace-gudimalkapur',name:'King’s Palace',category:'Gudimalkapur · Event venue',
    center:[-354.76,204.35],pin:[-354.93,204.10],span:17,angle:-.64,lift:.60,radius:9,importance:3,labelSpan:73,
    fact:'A long colonnade, corner cupolas and paved walks frame the lawns along Gudi Malkapur Road.',
    aliases:['Kings Palace Function Hall','Kings Palace Mehdipatnam','Kings Palace Gudimalkapur'],
    footprintIds:['82e82edc-00a1-43a2-b9eb-66da7796f566'],footprintHeights:[.89],
  },
  green:{
    id:'green-house-function-hall',name:'Green House Function Hall',category:'Gudimalkapur · Event venue',
    center:[-333.32,264.31],pin:[-333.57,263.34],span:13,angle:2.87,lift:.51,radius:8,importance:2,labelSpan:55,
    fact:'The function hall behind the vegetable market has an open lawn and a pale arcade with scalloped arches and small domed pavilions.',
    aliases:['Green House Gardens Gudimalkapur','Greenhouse Function Hall'],
    footprintIds:['f4af39df-6ce6-49c2-b54a-9aa102221a19'],footprintHeights:[.53],
  },
  ratna:{
    id:'ratna-mahal-function-hall',name:'Ratna Mahal Function Hall',category:'Gudimalkapur · Event venue',
    center:[-340.38,260.77],pin:[-338.25,260.86],span:15,angle:1.56,lift:.51,radius:7,importance:2,labelSpan:55,
    fact:'The venue off KMG Road pairs a covered function hall with a lawn used for wedding ceremonies and outdoor stages.',
    aliases:['Ratna Mahal Convention Hall','Ratna Mahal Gudimalkapur'],
    footprintIds:['4d092574-6220-44f3-8cb9-acf2c1de4a5f','50bf042d-ea5d-48c8-a2b5-53a536fcc0fb'],footprintHeights:[.58,.4],
  },
} satisfies Record<string,Site>;

export const gudimalkapurPlaces:CitySite[] = (Object.keys(sites) as (keyof typeof sites)[]).map(name=>({
  ...sites[name],key:`gudimalkapur:${name}`,
}));
