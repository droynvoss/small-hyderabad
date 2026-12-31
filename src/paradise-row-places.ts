import type { CitySite } from './city-site-places';
import plan from './paradise-row-survey.json';

export type ParadiseRowKey = `paradise-row:${string}`;

// Each shop shares the surveyed block with its upper floors. A missing listing
// keeps the architecture in the street scene without advertising a tenant.
const directory:Record<string,[string,string,string,string[]?]>={
  'arya-vysya-sangam':['Arya Vysya Abhyudaya Sangam','PG Road · Function hall',
    'The community hall on Prenderghast Road hosts weddings and other gatherings in Ramgopalpet.',
    ['Arya Vysya Kalyana Mandapam','Arya Vysya Abhudaya Sangam']],
  'raj-comfort-inn':['Raj Comfort Inn','Paradise Circle · Hotel',
    'Chilly’s restaurant shares the hotel building on the western approach to Paradise Circle.', ['Chilly’s Paradise Circle']],
  'annapoorna-residency':['Hotel Annapoorna Residency','PG Road · Hotel',
    'The hotel entrance is in Paradise Complex on Prenderghast Road.', ['Annapurna Residency']],
  'dental-paradise':['Dinesh’s Dental Paradise','PG Road · Dental clinic',
    'The clinic is on the fourth floor of Legend Crystal Complex near Street No. 7.', ['Legend Crystal Complex','Dental Paradise Secunderabad']],
  'mamta-sweet-house':['Mamta Sweet House','PG Road · Sweets',
    'This sweet shop stands near the bend in PG Road on the way to Sindhi Colony.', ['Mamta Sweets']],
  'pizza-den':['Pizza Den','Paradise Circle · Snacks',
    'The ground-floor pizza counter is on Prenderghast Road behind the Paradise restaurant.', ['Pizza Den Secunderabad']],
  'bajaj-paradise-pearl':['Bajaj Electronics, MG Road','Paradise · Electronics',
    'The showroom occupies the Paradise Pearl complex where Prenderghast Road meets MG Road.', ['Paradise Pearl Complex','Bajaj Electronics Paradise']],
  'chermas-secunderabad':['Cherma’s, Secunderabad','MG Road · Clothing',
    'The Secunderabad branch of the Hyderabad clothing store stands along MG Road south of Paradise.', ['Chermas MG Road']],
  'pt-quarters':['P & T Quarters','Secunderabad · Staff housing',
    'The residential lanes behind Minerva Complex separate the blocks of the Posts and Telegraphs quarters.', ['Posts and Telegraphs Quarters']],
  'emerald-front':['Emerald House','SD Road · Electronics',
    'The HP World showroom is on the ground floor of Emerald House, on the south side of SD Road near Park Lane.', ['HP World SD Road','IT World Secunderabad']],
  'cvk-park-square':['CVK Park Square','SD Road · Commercial complex',
    'The building stands on the north side of SD Road at Park Lane. Oasis Fertility occupies the second floor.', ['Oasis Fertility Secunderabad','CVK Park Square Kalasiguda']],
  'oxford-plaza':['Oxford Plaza','Secunderabad · Offices',
    'Kotak Mahindra Bank has a branch in Oxford Plaza, east of Surya Towers.', ['Kotak Mahindra Bank Secunderabad']],
  'svc-park-lane':['SVC Bank, Park Lane','Park Lane · Bank',
    'The Secunderabad branch of the cooperative bank is across Park Lane from the computer market.', ['Shamrao Vithal Co-operative Bank']],
  'bsr-ent':['BSR ENT Hospitals','SD Road · Healthcare',
    'The ear, nose and throat hospital is at Karan Centre on Sarojini Devi Road.', ['BSR ENT Hospital Secunderabad','Karan Centre']],
  'blue-moon-sd-road':['Blue Moon','SD Road · Café',
    'This Irani chai stop is near the former Manju Cinema on Sarojini Devi Road.', ['Blue Moon Irani Chai']],
  'new-music-palace':['New Music Palace','SD Road · Musical instruments',
    'The instrument shop is opposite the Taj Mahal Hotel on SD Road.', ['Music Palace Secunderabad']],
  'sbi-patny':['SBI, Patny','Patny · Offices',
    'The State Bank of India offices stand on the west side of RP Road across from the shopping centres.', ['State Bank of India Patny']],
  'svit-patny':['Swami Vivekananda Institute of Technology','Patny · Engineering college',
    'The engineering college shares the Mahbub College campus on SD Road near Patny Centre.', ['SVIT Secunderabad','Mahboob College Campus']],
};

const approachViews:Record<string,number>={
  'dental-paradise':1.5,'rang-rasiya':-1.77,'cvk-park-square':.17,
};
export const paradiseRowSites:CitySite[]=plan.map(({slug,id,center,angle,h,span}):CitySite=>{
  const [name,category,fact,aliases]=directory[slug]??['','Street context',''];
  return {
    key:`paradise-row:${slug}`,id:slug,center:[center[0],center[1]],name,category,fact,aliases,
    angle:approachViews[slug]??angle,span,lift:h+.15,radius:span*.6,detailSpan:[55,102],importance:name?2:0,
    labelSpan:name?Math.round(5*span):0,labelText:slug==='svit-patny'?'SVIT':undefined,
    footprintIds:[id],footprintHeights:[h],
  };
});
