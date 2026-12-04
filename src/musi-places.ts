import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import footprints from './musi-footprints.json';

type Landmark='college'|'haveli'|'madina'|'nayapul'|'puranapul'|'afzal'|'ashur'|'aza'|'market'|'mch'|'imlibun';
type Context='afzal-streets'|'darul-streets'|'west-bank'|'centre-bank'|'east-bank'|'imlibun-banks';
export type MusiKey=`musi:${Landmark|Context}`;
type Entry=[key:Landmark,id:string,name:string,category:string,center:MapPoint,span:number,angle:number,lift:number,importance:number,fact:string,aliases?:string[]];
const landmarks:Entry[]=[
  ['college','government-city-college','Government City College','Nayapul · College',[50.5,406.2],23,.49,1.7,5,
    'The red Indo-Saracenic building opened as Dar-ul-Uloom in 1921. City College alumni include football coach Syed Abdul Rahim.',
    ['City College','Dar-ul-Uloom']],
  ['haveli','purani-haveli','Purani Haveli and the Nizam’s Museum','Purani Haveli · Palace and museum',[188.0,446.3],25,.35,1.22,5,
    'The Jubilee Pavilion displays gifts and mementos of the seventh Nizam, Mir Osman Ali Khan. The City Museum, which opened next door in 2012, traces Hyderabad’s history.',
    ['Purani Haveli','Nizams Museum','Nizam Museum','Jubilee Pavilion','Masarrat Mahal','City Museum','Hyderabad City Museum']],
  ['madina','madina-building','Madina Building','Madina Junction · Market',[114.4,407.9],17,1.02,1.74,4,
    'The textile market and its corner building stand on the approach from Nayapul to Pathergatti.',
    ['Madina Market','Madina Hotel','Madina Junction']],
  ['nayapul','nayapul','Nayapul','Afzal Gunj · Bridge',[121.0,372.4],27,-1.10,1.01,5,
    'The nineteenth-century Afzal Gunj crossing links the north bank to Madina. A parallel bridge opened in 1999.',
    ['Naya Pul','Afzal Gunj Bridge','Nayapool','Naya Pul Bridge']],
  ['puranapul','puranapul','Puranapul','Dhoolpet · Bridge',[-72.1,416.1],27,-1.18,1.05,5,
    'The first bridge across the Musi dates to 1578. Twenty-two masonry arches carry the old crossing beside the modern road bridge.',
    ['Purana Pul','Puranapool','Puranapul Bridge','Purana Pul Darwaza']],
  ['afzal','afzal-gunj-mosque','Afzal Gunj Mosque','Afzal Gunj · Mosque',[94.07,321.0],15,1.12,1.95,4,
    'Built in 1866, the mosque has three pointed arches, stucco panels, and minarets crowned with domes.',
    ['Afzalgunj Masjid','Afzal Ganj Masjid']],
  ['ashur','badshahi-ashurkhana','Badshahi Ashurkhana','Ghansi Bazaar · Heritage',[112.68,398.87],16,1.24,.95,4,
    'This Qutb Shahi mourning hall is known for its blue, turquoise, and gold tile mosaics.',
    ['Badshahi Ashoorkhana','Badshahi Ashoor Khana']],
  ['aza','aza-khana-e-zohra','Aza Khana-e-Zohra','Dar-ul-Shifa · Heritage',[185.28,357.77],18,.72,1.68,5,
    'The seventh Nizam commissioned this mourning hall in memory of his mother, Zehra Begum. Green domes crown the white building.',
    ['Aza Khana-e-Zehra','Aza Khane Zehra','Madar-e-Deccan Ashurkhana']],
  ['market','begum-bazaar','Begum Bazaar','Afzal Gunj · Wholesale market',[60.8,355.1],36,.80,.62,4,
    'Wholesale shops sell spices, dry goods, and household supplies along the streets around Feelkhana and Siddiamber Bazaar.',
    ['Begum Bazar','Feelkhana','Siddiamber Bazaar']],
  ['imlibun','imlibun-park','Imlibun Park','Imlibun · Riverside park',[191.25,324.18],47,-.58,.51,3,
    'The park occupies the south end of Imlibun, below the Mahatma Gandhi Bus Station loop on the Musi.',
    ['Imliban Park','Imliban Garden','Imlibun Garden']],
  ['mch','old-mch-office','Old Municipal Corporation Office','Dar-ul-Shifa · Heritage',[195.2,357.65],17,-1.04,1.25,4,
    'Hyderabad’s former municipal headquarters stood opposite Aza Khana-e-Zohra. Part of its front collapsed in August 2025.',
    ['Old MCH Office','Darulshifa MCH Office']],
];
const owned=footprints as unknown as Record<string,[string,number][]>;
export const musiSites:CitySite[]=landmarks.map(([key,id,name,category,center,span,angle,lift,importance,fact,aliases])=>({
  key:`musi:${key}`,id,name,category,center,span,angle,lift,importance,fact,aliases,polar:.87,
  radius:key==='market'?34:span*.58,
  clearTrees:key==='college'?[45.9,408.9,55.9,415.1]:undefined,
  detailSpan:key==='market'?[62,125]:[101,192],labelSpan:key==='market'?185:225,
  footprintIds:(owned[key]??[]).map(([id])=>id),footprintHeights:(owned[key]??[]).map(([,h])=>h),
}));

const context:[Context,MapPoint,number][]=[
  ['afzal-streets',[106,335],35],['darul-streets',[187,400],47],
  ['west-bank',[-31,407],55],['centre-bank',[85,389],64],['east-bank',[154,364],47],['imlibun-banks',[219,283],37],
];
export const musiContext:CitySite[]=context.map(([key,center,radius])=>({
  key:`musi:${key}`,id:`musi-${key}`,name:'Musi riverfront',category:'Street context',center,
  span:96,angle:.4,lift:0,radius,fact:'',importance:1,detailSpan:[92,155],
  footprintIds:(owned[key]??[]).map(([id])=>id),footprintHeights:(owned[key]??[]).map(([,h])=>h),
}));
