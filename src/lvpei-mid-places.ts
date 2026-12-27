import type { CitySite } from './city-site-places';

export type MidRetailKey = `lvpei-mid:${string}`;
// Survey frame and outward angle of the public doors. The last two dimensions
// reserve the recessed forecourt and the walk to the pavement respectively.
export type MidPlot = [string,string,string,string,string[],number,number,number,
  number,number,number,number,number,...string[]];
export const midPlots:MidPlot[]=[
  ['politikos','Politikos','Office',
    'The head office occupies Plot 42 in Sagar Society, off Road No. 2.',
    ['Politikos Media','Politikos Sagar Society'],-342.35,-240.91,1.699,1.25,1.91,1.13,.46,.19,
    '96fa01a1-5660-4d7f-9efe-6aa684f7fc77'],
  ['venkat-pharma','Venkat Pharma','Office',
    'The office is on Street No. 6 in Sagar Society, at number 65.',
    ['Venkat Pharma Limited'],-342.54,-231.59,-1.458,2.25,1.28,.79,.38,.24,
    '07c9c998-c3a3-4879-856d-58d50a712d0d'],
  ['star-maa','Star Maa','Television studio',
    'The Hyderabad television office is on Road No. 2, across from Park Hyatt.',
    ['Maa TV','Star India Hyderabad','JioStar Hyderabad'],-369.135,-210.84,-2.87,3.06,3.18,2,.48,.94,
    '37a4315f-b44e-482c-ac1d-ca0b3457265c','8f2863a2-fd08-4a13-9e15-d5dc5e4776ff'],
  // Two public entrances on different faces of one L-shaped survey footprint.
  // The bank owns the shared footprint id. The sari shop occupies its south leg.
  ['sbi-kohinoor','SBI Kohinoor Banjara','Bank',
    'The State Bank of India premium banking centre stands at the Sagar Society junction.',
    ['SBI Premium Banking Centre','State Bank of India Kohinoor Banjara'],-339.73,-228.41,1.881,1.34,3.03,1.36,.29,.54,
    '5bba576e-fafd-4302-9c62-3ef038bb3570'],
  ['mugdha','Mugdha','Sari showroom',
    'The Banjara Hills showroom on Road No. 2 specialises in wedding saris.',
    ['Mugdha Silks','Mugdha Art Studio'],-338.134,-226.234,.31,1.34,3.54,1.34,.32,.74],
  ['birthplace','The Birthplace by Cloudnine','Maternity hospital',
    'The hospital occupies 8-2-277/A/1 on Road No. 2, near Sagar Society.',
    ['Cloudnine Hospital','The Birthplace Hospital'],-338.565,-217.66,-3.066,1.27,3.54,2.12,.53,1.28,
    '185e7eed-9bef-4e5d-8e32-aaa0b12d8beb'],
  ['mhrt','MHRT Hospital','Hospital',
    'The Maternal Health and Research Trust has a fertility centre at 8-2-120/86/1A, Banjara Hills.',
    ['Maternal Health and Research Trust','MHRT IVF'],-353.526,-213.215,.009,1.08,2.02,1.44,.37,.3,
    'dd6e79b8-7092-4a2e-b5a3-f3286eca7b99'],
  ['rams-dosa','Rams Dosa House','Restaurant',
    'A dosa counter on the lane opposite Park Hyatt in Banjara Hills.',
    ['Rams Dosa','Ram’s Dosa House'],-379.32,-203.547,-1.583,1.65,1.17,1.1,.29,.39,
    '507ee035-7c00-4b3c-9c32-7fec052886d2'],
  ['indu-deluxe','Indu Deluxe','Restaurant',
    'The Telugu restaurant occupies the ground floor of GUV Vivilash Chambers on Road No. 14.',
    ['Hotel Indu Deluxe','GUV Vivilash Chambers'],-392.805,-194.475,-3.288,1.51,1.55,1.03,.4,.62,
    'dd89bdc9-3c8c-4894-a957-a9f5e1c415c9'],
  ['medplus-road-14','MedPlus, Road No. 14','Pharmacy',
    'The pharmacy is on the B. N. Reddy Colony stretch of Road No. 14.',
    ['MedPlus BNR Colony'],-361.982,-190.691,2.992,1.018,.49,.82,.14,0,
    '1832626f-c94c-4a47-b8ee-4cb84a9d3516'],
  ['indian-bank-sagar','Indian Bank, Sagar Society','Bank',
    'The Sagar Society branch is on a side street north of the Road No. 2 junction.',
    ['Allahabad Bank Sagar Society'],-344.012,-237.742,.128,1.92,1.14,1.05,.36,0,
    '81af737e-45a3-4254-b9ff-6d507e20f7c0'],
];

export const midRetailSites:CitySite[]=midPlots.map(([id,title,kind,fact,aliases,x,z,t,w,d,h,set,,...footprintIds])=>{
  const v=d/2-set;
  return {
    key:`lvpei-mid:${id}`,id:id+'-banjara-hills',name:title+', Banjara Hills',labelText:title,
    category:'Banjara Hills · '+kind,center:[x,z],pin:[x+Math.sin(t)*v,z+Math.cos(t)*v],
    span:Math.max(4,w*1.88,h*3.3),lift:h*.52,radius:Math.hypot(w,d)*.58,
    angle:t+(id==='sbi-kohinoor'?.18:-.26),importance:h>1.3?2:1,labelSpan:h>1.3?46:27,
    detailSpan:[36,59],aliases:[...aliases,title+' Banjara Hills'],fact,footprintIds,
    footprintHeights:footprintIds.map((_,index)=>index?0:h),
  };
});
