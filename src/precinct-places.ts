import type { CitySite } from './city-site-places';
import footprints from './precinct-footprints.json';
import aparnaFootprints from './aparna-one-footprints.json';

type Precinct = 'shaik'|'bapu'|'lal'|'prema'|'moula'|'tribal'|'aparna';
export type PrecinctKey = `precinct:${Precinct}`;

function place(key:Precinct,entry:Omit<CitySite,'key'|'footprintIds'>):CitySite {
  const footprintIds=key==="moula"?["52e5e67c-29de-45a5-97c3-3b6d74e4c139"]
    :key==="aparna"?aparnaFootprints:footprints[key];
  return {key:("precinct:"+key) as PrecinctKey,footprintIds,...entry};
}

// These imported footprints extend past the parcel edge into the mapped pavement.
export const retiredPrecinctFootprints=[
  ...footprints.lal,
  // Bapu Ghat's rear lawn, baoli approach and parking court.
  '1f58410d-ae20-4db2-8584-ea1e2399aa63',
  'ccde4b79-cfac-41bd-9806-3aaf27f6ffca',
  'e294f3ad-b577-4f31-806a-34aeb99468ba',
  // Covered portions of the Pahadi Shareef stairway use open, modeled roofs.
  'f556b352-f362-463d-aabe-c66a4c2da92e',
  '090983ce-6ae7-44a1-91d1-888d1401661d',
  'c381c890-ba1a-4b5e-a48e-5463f6356f6d',
  '623edeb8-8ca8-4e88-99a8-ff78f276cc3d',
];

export const precincts:CitySite[]=[
  place('shaik',{
    id:'shaikpet-sarai',name:'Shaikpet Sarai and Mosque',category:'Shaikpet · Qutb Shahi heritage',
    center:[-728.01,-15.01],span:26,angle:-1.02,polar:1.05,lift:1.02,radius:11,importance:6,detailSpan:[93,150],labelSpan:172,
    clearTrees:[-729.14,-20.07,-725.24,-9.07],aliases:['Shaikpet Sarai','Shaikpet Qutb Shahi Mosque','Shaikpet Caravanserai'],
    fact:'The remains of this caravanserai include a long masonry range with arched bays, a mosque and a tomb.',
  }),
  place('aparna',{
    id:'aparna-one',name:'Aparna One',category:'Shaikpet · Residential towers',
    center:[-722.53,-47.72],span:36,angle:1.03,lift:8.40,radius:17,importance:5,detailSpan:[128,210],labelSpan:220,
    clearTrees:[-731.9,-57.9,-711.7,-38.2],aliases:['Aparna One Towers','Aparna One Shaikpet','Club One'],
    fact:'Six residential towers step up in height around a central clubhouse and landscaped drive south of Old Mumbai Highway.',
  }),
  place('bapu',{
    id:'bapu-ghat',name:'Bapu Ghat',category:'Langar Houz · Gandhi memorial',
    center:[-547.78,362.12],span:24,angle:.48,polar:.89,lift:.92,radius:16,importance:6,detailSpan:[97,158],labelSpan:185,
    clearTrees:[-558.13,357.94,-543.1,367.47],aliases:['Mahatma Gandhi Digital Museum','Bapu Ghat Museum','Bapu Ghat Baoli'],
    fact:'The memorial to Mahatma Gandhi stands near the meeting of the Musi and the Esa. Its grounds include a digital museum and a historic stepwell.',
  }),
  place('lal',{
    id:'lal-darwaza-temple',name:'Simhavahini Mahankali Temple',category:'Lal Darwaza · Temple',
    center:[110.24,651.45],span:11,angle:2.34,polar:1.08,lift:.46,radius:4.5,importance:6,detailSpan:[37,67],labelSpan:75,
    clearTrees:[109.05,650.50,111.19,652.98],aliases:['Lal Darwaza Mahankali Temple','Sri Simhavahini Mahankali Devalayam','Lal Darwaza Bonalu'],
    fact:'The Lal Darwaza temple is a focal point of the annual Bonalu festival in Hyderabad’s Old City.',
  }),
  place('prema',{
    id:'premamati-mosque',name:'Premamati Mosque',category:'Ibrahim Bagh · Qutb Shahi mosque',
    center:[-905.53,283.28],span:13,angle:1.16,polar:1.03,lift:.77,radius:7,importance:5,detailSpan:[60,109],labelSpan:126,
    clearTrees:[-908.04,281.20,-903.58,284.85],aliases:['Premamati Masjid','Premavati Mosque','Premamati Mosque Ibrahim Bagh'],
    fact:'This Qutb Shahi mosque near Taramati Baradari is recognizable by its five arched bays and long raised platform.',
  }),
  place('moula',{
    id:'moula-ali-kaman',name:'Moula Ali Kaman',category:'Moula Ali · Historic gateway',
    center:[989.14,-623.63],span:10,angle:.38,polar:1.04,lift:.60,radius:4,importance:4,detailSpan:[40,75],labelSpan:91,
    clearTrees:[988.00,-624.06,990.32,-622.96],aliases:['Maula Ali Kaman','Moula Ali Arch','Maula Ali Kaman Gateway'],
    fact:'The ornate gateway marks the traditional approach to Moula Ali Hill. Passing traffic uses the divided street beside it.',
  }),
  place('tribal',{
    id:'nehru-centenary-tribal-museum',name:'Nehru Centenary Tribal Museum',category:'Masab Tank · Museum',
    center:[-161.86,21.65],span:18,angle:-1.53,polar:1,lift:.79,radius:7.8,importance:5,detailSpan:[55,105],labelSpan:120,
    clearTrees:[-163.03,17.64,-159.57,23.31],aliases:['Nehru Centenary Tribal Museum Masab Tank','Tribal Museum','Tribal Cultural Research and Training Institute'],
    fact:'The museum displays art, tools and objects from the Adivasi communities of Telangana.',
  }),
];
