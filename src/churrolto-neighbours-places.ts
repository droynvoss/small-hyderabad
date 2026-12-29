import type { CitySite } from './city-site-places';

export type NeighbourKey=`churrolto-neighbour:${'origins'|'bhooma'|'post'|'jyothi'}`;

// Use the mapped roof for the camera centre and the published address
// point for search. Ground-floor access and frontages are approximate.
export const neighbourSites:CitySite[]=[
  // https://wanderlog.com/place/details/8547381/origins
  // https://in.linkedin.com/company/origins-fineline
  {key:'churrolto-neighbour:origins',id:'merchant-towers-origins',name:'Merchant Towers · Origins',
    category:'Banjara Hills · Fashion and offices',center:[-190.33,-170.67],pin:[-190.2,-170.14],
    span:7.7,angle:-.224,polar:1.06,radius:3.6,lift:2.61,importance:3,labelSpan:75,detailSpan:[47,88],
    aliases:['Merchant Tower','Origins Banjara Hills','Origins Fineline','Origins Hyderabad'],
    fact:'Origins has a ground-floor showroom at 8-2-472/15 on Road No. 4, between Kalakriti Art Gallery and Churrolto.',
    footprintIds:['5ad9b8dc-a528-4450-ae4d-90feb5f97995'],footprintHeights:[2.53]},
  // https://opencorpdata.com/place/ChIJG4Lch82ZyzsRsS_ujTybnrc
  // https://www.suven.com/pdf/PricingCertificate_Pref_Issue_2025.pdf
  {key:'churrolto-neighbour:bhooma',id:'bhooma-plaza-banjara-hills',name:'Bhooma Plaza',
    category:'Banjara Hills · Offices',center:[-181.6,-175.65],pin:[-181.26,-176.43],
    span:5.9,angle:3.1,polar:1.06,radius:3,lift:1.82,importance:2,labelSpan:54,detailSpan:[46,80],
    aliases:['Karvy & Co','Karvy and Company Chartered Accountants','Bhooma Plaza 2'],
    fact:'Karvy & Co, a firm of chartered accountants, lists its office at No. 2, Bhooma Plaza on Street No. 4, Avenue 7.',
    footprintIds:['25f1c12a-8862-4b68-84d9-d3e9dd65b21b'],footprintHeights:[1.68]},
  // https://www.openstreetmap.org/node/13532195603
  // https://postmapia.com/en/india/telangana/hyderabad/post-office-banjara-hills
  {key:'churrolto-neighbour:post',id:'banjara-hills-post-office',name:'Banjara Hills Post Office',
    category:'Banjara Hills · India Post',center:[-174.28,-168.56],pin:[-173.96,-168.74],
    span:5.8,angle:-.13,polar:1.04,radius:2.9,lift:.99,importance:2,labelSpan:68,detailSpan:[43,85],
    aliases:['Banjara Hills S.O','India Post Banjara Hills','Post Office Lane','500034'],
    fact:'The Banjara Hills sub-post office serves PIN code 500034. Post Office Lane runs along the north side of GVK One.',
    footprintIds:['5ac933d9-884d-49a6-8825-d8a6e8002706'],footprintHeights:[.88]},
  // https://www.charaka.org/about-charaka/
  // https://opencorpdata.com/place/ChIJ-Zda9QWayzsRObhnHK-4m7w
  {key:'churrolto-neighbour:jyothi',id:'jyothi-prime-charaka',name:'Jyothi Prime · Charaka',
    category:'Banjara Hills · Clinic and offices',center:[-169.56,-164.78],pin:[-168.92,-165.48],
    span:8.7,angle:3.05,polar:1,radius:4.4,lift:2.41,importance:2,labelSpan:68,detailSpan:[47,90],
    aliases:['Charaka Ayurveda','Charaka The Speciality Ayurveda','Jyoti Prime','Jyothi Prime Post Office Lane'],
    fact:'Charaka’s Ayurveda clinic occupies the fifth floor of Jyothi Prime on Post Office Lane, beside GVK One Mall.',
    footprintIds:['90e91e8a-458b-4f3f-93ae-dc927dd35775','d74e8269-d807-41c4-91eb-4739b66e56eb'],footprintHeights:[2.3,1.77]},
];
