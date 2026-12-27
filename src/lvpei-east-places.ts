import type { CitySite } from './city-site-places';

export type EastRetailKey=`lvpei-east:${string}`;
export type EastShop=[id:string,title:string,kind:string,sign:string,paint:string,road:string,
  x:number,z:number,turn:number,width:number,depth:number,height:number,footprint:string,fact:string,...aliases:string[]];

// Road No. 3 and the two sides of the Nagarjuna Circle junction. Frontage axes
// follow the source lots. Clipped or tapered lots use their inset rectangles.
export const eastShops:EastShop[]=[
  ['hyderabad-house','Hyderabad House','Restaurant','HYDERABAD HOUSE','#7b2538','Road No. 3',
    -282.1283,-235.4415,-2.7506,2.92,1.54,0.89,'d314b804-d0ca-4fe4-8245-abd55dc78067',
    'This biryani restaurant faces the Road No. 3 bend near Uptown Banjara.'],
  ['sbi-mount-pleasant','SBI Mount Pleasant','Bank','SBI','#085290','Road No. 3',
    -241.4576,-250.5298,-0.0926,1.308,1.0534,1.07,'3786b430-c35c-419f-bcf4-7fe2c6ece1cf',
    'The Banjara Hills personal banking branch is at Mount Pleasant on Road No. 3.'],
  ['almond-house','Almond House','Sweet shop','Almond House','#654028','Road No. 3',
    -225.31,-245.96,-3.0345,1.7736,1.4076,1.04,'1bd5b5db-ac78-4f37-ab82-6380f5d99094',
    'Almond House serves sweets and savouries on Road No. 3 near Meena Bazar.'],
  ['ard-prkrithi','ARD Prkrithi','Commercial building','','#b7a188','Road No. 3',
    -223.21,-245.9,-3.0314,1.5927,2.1064,1.36,'6a0136c6-37c9-42e4-a0ac-d7ced11b6b7d',
    'This commercial building stands next to Almond House on the south side of Road No. 3.'],
  ['chutneys','Chutneys','Restaurant','Chutneys','#813e24','Road No. 3',
    -185.3841,-237.8731,-0.2864,3.3004,1.4346,1.19,'0209b70c-3250-454d-aacf-e6909245e4d2',
    'Chutneys serves South Indian breakfasts near the turn from Road No. 3 into Nagarjuna Circle.'],
  ['maharishi-house','Maharishi House','Office','','#5a6a76','Road No. 3',
    -181.1854,-241.1857,-1.6458,4.34,6.94,3.51,'8ec1d8e9-9350-4c81-9230-6e4890f805c7',
    'The Holy Mary Group of Institutions has its corporate office at 8-2-248/A, behind Chutneys.','Holy Mary Group of Institutions'],
  ['subway','Subway','Restaurant','SUBWAY','#126441','Road No. 3',
    -181.0171,-237.245,-0.0203,3.3432,1.6194,1.14,'afceb982-ac7e-486b-b970-3ec639411fd8',
    'The sandwich shop is on the north side of Road No. 3 near Chutneys.'],
  ['friends-shawarma','Friends Shawarma','Food counter','Friends Shawarma','#382e26','Road No. 3',
    -174.9081,-235.305,-0.3467,2.4326,0.3953,0.85,'aa789f12-6577-472a-a81a-1036709f8efb',
    'The shawarma counter faces the junction at the eastern end of Road No. 3.'],
  ['kamal-watch','Kamal Watch Co.','Watches','KAMAL WATCH CO.','#28303b','Nagarjuna Circle',
    -176.14,-214.77,-1.89759,1.773,1.3768,1.13,'5adeb05e-4ee0-47ff-805e-7484bf81677a',
    'The watch showroom is on the ground floor on Road No. 1 south of Nagarjuna Circle.'],
  ['au-bank','AU Small Finance Bank','Bank','AU Small Finance Bank','#512a6e','Nagarjuna Circle',
    -165.0955,-229.0774,-2.9187,1.3261,2.9951,1.24,'f06f69fc-f2a6-47e3-8ff8-31c92b0d3195',
    'This branch faces Nagarjuna Circle Road near Centro.'],
  ['centro','Centro','Footwear','CENTRO','#fcf9ee','Nagarjuna Circle',
    -162.4424,-229.7844,-2.8916,3.7826,2.325,1.36,'8e4648e6-1547-42f1-8a51-03d71d64f0ab',
    'The footwear showroom has a central driveway between its two window displays.'],
  ['icici-uma','ICICI Bank, Uma Chambers','Bank','ICICI BANK','#922f1a','Nagarjuna Circle',
    -161.7153,-236.3085,0.3384,2.18,1.86,1.97,'39a1bb17-47fe-4420-8553-6f68c568c37d',
    'The Punjagutta branch occupies Uma Chambers on plots 9 and 10 in Sri Nagarjuna Hills.'],
  ['astral-heights','Astral Heights','Offices and banks','HDFC BANK','#0b4080','Nagarjuna Circle',
    -157.4929,-231.6658,-2.8364,4.64,1.51,2.61,'87876153-cba8-41f8-873c-25ffbafee0df',
    'HDFC Bank and IndusInd Bank occupy neighbouring ground-floor units in Astral Heights.','IndusInd Bank Punjagutta','HDFC Bank Punjagutta'],
  ['pai-international','Pai International','Electronics','PAI INTERNATIONAL','#db591e','Nagarjuna Circle',
    -157.6279,-237.7629,0.2682,2.59,1.43,1.31,'c35abf33-5206-40b4-9ab4-532cb7f33cfe',
    'The electronics showroom is across the road from Astral Heights.'],
  ['pragna-hospital','Pragna Hospital','Hospital','','#367e8c','Dwarkapuri Colony',
    -161.3942,-210.4613,-1.5298,2.27,1.49,2.33,'00858898-7cb4-4430-ac65-ae695ca9923f',
    'This children’s hospital stands on a quieter lane in Dwarkapuri Colony near the Sai Baba Temple.','Pragna Children’s Hospital'],
  // Neighbouring lots use the existing footprints without inventing tenant names.
  ['row-6','','Galleria','','#587b74','Road No. 3',
    -246.5,-246.09,3.359,1.179,2.526,1.01,'7b07197d-0d2d-4f7b-87fc-a6138c57d6b4',''],
  ['row-7','','Arcade','','#93805c','Road No. 3',
    -243.7349,-245.7345,3.1322,1.42,2.96,2.03,'e01143f0-0823-44ce-a600-325e67fd4a91',''],
  ['row-8','','Terrace','','#b47b52','Road No. 3',
    -242.9861,-251.2951,-0.0619,1.0302,1.4632,0.63,'96baa1f1-fd24-48c6-bed1-ee2eba9837a1',''],
  ['row-10','','Galleria','','#6b7881','Road No. 3',
    -239.0799,-251.9425,0.0371,1.109,2.842,1.63,'8aadd54d-fe9c-4458-811b-e44dac5afaa9',''],
  ['row-12','','Arcade','','#574536','Road No. 3',
    -227.925,-244.385,-3.0915,1.9205,3.676,2.01,'3cf9b84e-5bea-49ea-9c06-c3d262d0afd6',''],
  ['row-16','','Terrace','','#587b74','Road No. 3',
    -217.65,-245.715,3.1205,1.1783,1.7835,0.8,'5e2ba699-3106-488c-97b9-fc5891292531',''],
  ['row-17','','Galleria','','#93805c','Road No. 3',
    -216.19,-245.255,3.0885,1.0322,0.8713,0.87,'f6f0e64a-934c-4714-bfdb-910999a1a8c6',''],
  ['row-20','','Arcade','','#b47b52','Road No. 3',
    -208.9503,-242.5571,3.0526,1.3131,3.5947,1.94,'02cccf28-6181-4c65-9079-81487c937b54',''],
  ['row-21','','Terrace','','#6b7881','Road No. 3',
    -206.6353,-242.0009,3.0569,2.0464,3.0714,1.98,'48f0bc2a-de5a-4f62-91e5-1473e69366c2',''],
  ['row-22','','Galleria','','#574536','Road No. 3',
    -202.3706,-247.2916,-0.3189,2.099,2.0226,2.44,'b487beac-b783-4b1a-b01a-4146057b0f25',''],
  ['row-23','','Arcade','','#587b74','Road No. 3',
    -199.3322,-246.4106,-0.2962,2.3661,2.5016,2.3,'b69ffa00-87de-4222-8700-d85fef024b13',''],
  ['row-24','','Terrace','','#93805c','Road No. 3',
    -195.6404,-243.8932,-0.5185,0.7042,1.5572,1,'c50822b5-436d-4690-93b7-1da1f6483c8e',''],
];

export const setback=(w:number,d:number)=>Math.min(d*.31,w>2.4?.656:.436);

export const eastRetailSites:CitySite[]=eastShops.map(([id,title,kind,,,road,x,z,turn,w,d,h,footprint,fact,...aliases])=>{
  const v=d/2-setback(w,d);
  return {
    id:id+'-banjara-east',key:`lvpei-east:${id}`,name:title&&title+', '+road,labelText:title,
    category:road+' · '+kind,center:[x,z],pin:[x+v*Math.sin(turn),z+v*Math.cos(turn)],
    angle:turn+.23,radius:Math.hypot(w,d)*.57,lift:Math.min(h*.52,1.15),
    span:Math.max(3.76,w*1.85,h*2.86),importance:w>2.65?2:1,labelSpan:w>2.65?44:26,detailSpan:[30,55],
    aliases:title?[title+' '+(road==='Road No. 3'?'Banjara Hills':'Punjagutta'),...aliases]:[],fact,
    footprintIds:[footprint],footprintHeights:[h],
  };
});

// The curve west of Mount Pleasant has two open verges between Road No. 3
// and the service lanes. The verge is independent of shop loading distance.
eastRetailSites.push({
  id:'banjara-green-valley-verge',key:'lvpei-east:verge',name:'',category:'',fact:'',
  center:[-260.43,-253.12],span:18,angle:.23,lift:.28,radius:10,detailSpan:[57,100],footprintIds:[],
  clearTrees:[-268.2,-259.14,-254.16,-247.89],
});
