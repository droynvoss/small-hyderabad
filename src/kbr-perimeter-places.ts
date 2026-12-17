import type { CitySite } from './city-site-places';
import index from './kbr-perimeter-index.json';

type Parcel = keyof typeof index;
export type KbrPerimeterKey = `kbr-perimeter:${Parcel}`;
type Place = Omit<CitySite,'key'|'footprintIds'|'footprintHeights'>;

const parcels:Record<Parcel,Place>={
  ivy:{
    id:'phoenix-ivy-jubilee-hills',name:'Phoenix Ivy',category:'Jubilee Hills · Offices',
    center:[-574.57,-173.04],pin:[-573.66,-174.65],span:18,angle:2.24,lift:4.47,radius:7,
    importance:4,detailSpan:[80,144],labelSpan:155,
    aliases:['Ivy Building','D E Shaw Ivy','Neuland Laboratories','Neuland Corporate Office'],
    fact:'The copper-clad office building beside D. E. Shaw houses Neuland Laboratories and an additional D. E. Shaw office that opened in 2022.',
  },
  deshaw:{
    id:'de-shaw-india',name:'D. E. Shaw India',category:'Jubilee Hills · Offices',
    center:[-571.49,-169.44],pin:[-569.25,-172.54],span:19,angle:2.21,lift:2.52,radius:8,
    importance:4,detailSpan:[77,141],labelSpan:160,
    aliases:['DE Shaw','D E Shaw & Co','DESIS','D. E. Shaw India Private Limited'],
    fact:'The five-floor Jubilee Hills headquarters opened in 2014 on Road No. 1 across from KBR Park.',
  },
  mantri:{
    id:'mantri-a-jubilee-hills',name:'Mantri A',category:'Jubilee Hills Check Post · Apartments under construction',
    center:[-522.31,-230.94],pin:[-535.45,-222.9],span:39,angle:2.79,polar:.91,lift:.76,radius:20,
    importance:4,detailSpan:[95,203],labelSpan:225,
    aliases:['Jubilee Hills Landmark','Mantri A Jubilee Hills','Mantri Landmark','Mantri-A Residential Project','Mantri A Apartments','Jubilee Hills Land Mark Projects'],
    fact:'The plans for this narrow strip beside KBR Park fit 128 apartments above three underground parking levels.',
  },
  lithop:{
    id:'phoenix-lithop',name:'Phoenix Lithop',category:'Film Nagar · Office tower',
    center:[-568.93,-166.36],span:26,angle:2.19,polar:1.15,lift:6,radius:13,importance:5,
    detailSpan:[92,210],labelSpan:245,
    aliases:['Lithop by Phoenix','Phoenix Lithop Jubilee Hills','Gemini TV Lithop'],
    fact:'The office tower faces KBR Park across Mathur Road. Stacked glazed floors and terraces sit above a bronze-colored steel podium screen.',
  },
  trendset:{
    id:'trendset-towers-banjara-hills',name:'Trendset Towers',category:'Banjara Hills · Offices',
    center:[-382.16,-216.15],span:17,angle:.44,lift:2.42,radius:5.7,importance:3,labelSpan:123,
    aliases:['Trend Set Towers Banjara Hills','Trendset Tower Road 2'],
    fact:'A white frame and blue glazing mark this Road No. 2 office building next to Park Hyatt.',
  },
  taj:{
    id:'taj-mahal-hotel-jubilee-hills',name:'Taj Mahal Hotel, Jubilee Hills',category:'Film Nagar · Hotel and restaurant',
    center:[-525.28,-134.15],span:13,angle:2.97,polar:1.23,lift:1.58,radius:3.4,importance:3,labelSpan:102,
    aliases:['Taj Mahal Film Nagar','Taj Mahal Hotel Road No 92','Taj Mahal Hotel Check Post'],
    fact:'This Road No. 92 hotel faces KBR Park. An arched canopy covers the stairs from the front parking court.',
  },
  cradle:{
    id:'apollo-cradle-jubilee-hills',name:'Apollo Cradle, Jubilee Hills',category:'Film Nagar · Maternity and children’s hospital',
    center:[-503.84,-127.13],span:14,angle:2.30,polar:1.16,lift:1.9,radius:4.3,importance:3,labelSpan:108,
    aliases:['Dharani Devi Building','Apollo Cradle and Children’s Hospital','Apollo Cradle Film Nagar'],
    fact:'The Dharani Devi building on Road No. 92 houses Apollo Cradle’s maternity and children’s hospital. Glass wraps around the street corner.',
  },
  telangana:{
    id:'telangana-bhavan-banjara-hills',name:'Telangana Bhavan',category:'Banjara Hills · Party headquarters',
    center:[-410.82,-113.81],pin:[-411.41,-115.75],span:23,angle:2.55,polar:1.14,lift:1.89,radius:9.5,
    importance:3,labelSpan:138,aliases:['TRS Bhavan','BRS Bhavan','Bharat Rashtra Samithi headquarters'],
    fact:'The white building beside the police commissionerate has domed corner pavilions and open galleries facing the park.',
  },
  ntv:{
    id:'ntv-telugu-jubilee-hills',name:'NTV Telugu',category:'Film Nagar · Broadcasting',
    center:[-495.96,-115.93],span:14,angle:-1.02,polar:1.23,lift:2.2,radius:4.8,importance:3,labelSpan:119,
    aliases:['NTV Bhavan','NTV Office','Rachana Television','Bhakthi TV','Vanitha TV'],
    fact:'NTV Telugu and Rachana Television are based in this blue-glass building off Road No. 92 near Lotus Pond.',
  },
  omega:{
    id:'omega-hospitals-banjara-hills',name:'Omega Hospitals, Banjara Hills',category:'MLA Colony · Hospital',
    center:[-435.2,-95.67],span:14,angle:1.30,lift:2.16,radius:4.8,importance:3,labelSpan:107,
    aliases:['Omega Cancer Hospital Banjara Hills','Omega Hospital Road 12','Omega MLA Colony'],
    fact:'The Road No. 12 hospital provides cancer care. Its grey metal-clad front sits above a covered street entrance.',
  },
};

export const kbrPerimeterSites:CitySite[]=(Object.keys(parcels) as Parcel[]).map(key=>({
  ...parcels[key],key:`kbr-perimeter:${key}`,
  footprintIds:index[key].map(([id])=>String(id)),
  footprintHeights:index[key].map(([,height])=>Number(height)),
}));
