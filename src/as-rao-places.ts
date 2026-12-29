import type { CitySite } from './city-site-places';

const categories={
  residence:'Apartments',bank:'Bank',clinic:'Healthcare',grocery:'Supermarket',shop:'Store',bakes:'Bakery & sweets',
  fashion:'Fashion',jewels:'Watches & jewellery',tech:'Electronics',dine:'Restaurant',mall:'Shopping',
};
export type RaoKey=`as-rao:${string}`;
// OSM shop / amenity locations matched to the local building survey. Measurements
// are in the shop frame: centre, outward rotation, width, depth, total height.
// Further ids represent small duplicate structures at the entrance.
export type RaoShop=[string,string,keyof typeof categories,string,string,string,
  number,number,number,number,number,number,string,...string[]];
export const shops:RaoShop[]=[
  ["ankura-hospital","Ankura Hospital","clinic","ANKURA HOSPITAL","#faf6ec","Ankura Children’s Hospital",929.345,-856.73,2.719,1.678,1.566,1.81,"cc59f647-c930-4cd5-903d-63a22a416ef7"],
  ["poulomi-hospitals","Poulomi Hospitals","clinic","POULOMI","#184975","Poulomi Hospital",933.564,-863.478,-0.291,1.773,5.016,2.8,"1a47c128-8b8f-4c66-b756-87e490a048a0"],
  ["silicon-valley-bakery","Silicon Valley Bakery","bakes","Silicon Valley","#8a332b","Rukminipuri",934.62,-819,1.176,2.031,1.143,1.43,"1ebf8d3a-b3ee-4614-ba88-580cdb0d0c83"],
  ["city-union-bank","City Union Bank","bank","CITY UNION BANK","#6d285c","CUB",941.772,-828.224,-1.964,1.213,1.134,1.59,"ba246208-0bdf-4bb2-b0eb-a039d9d825bc"],
  ["ratnadeep","Ratnadeep","grocery","RATNADEEP","#f9f6ed","Ratnadeep Supermarket",947.459,-857.672,-0.414,1.946,2.99,2.03,"330e4a16-3231-4e6b-ac6d-52731b042b3d"],
  ["universal-book-store","Universal Book Store","shop","Universal Books","#234e60","Universal Books",953.746,-854.65,-0.353,2.665,3.172,1.81,"b79c622d-a2cd-4f84-9712-8af1be3b01ab"],
  ["kfc","KFC","dine","KFC","#bd202b","PNR SSV Complex",958.274,-852.649,-0.383,1.767,2.933,1.72,"20f17807-797a-42f6-bbb0-0931cbae5c63"],
  ["ushodaya-supermarket","Ushodaya Supermarket","grocery","USHODAYA EMBLEM","#f9f6ec","Ushodaya",958.26,-843.935,2.7,2.778,1.9,1.75,"5ca279a5-c594-40ac-a298-538ecf770069"],
  ["anutex-shopping-mall","Anutex Shopping Mall","mall","ANUTEX","#913043","Anutex",962.535,-852.036,-0.391,1.059,4.601,1.65,"03e77ad1-f7d5-4103-a85d-44e9c572a274","b62deaea-ffc3-4c5b-902c-17a8916f25c4"],
  ["shraddha","Shraddha","shop","Shraddha","#563859","",965.875,-847.725,-0.539,1.555,1.59,0.91,"f84eae18-a23b-4c20-89db-0150a15dd0ad"],
  ["tanishq","Tanishq","jewels","TANISHQ","#fcf2dd","MIG B",979.222,-828.763,2.595,1.408,0.922,1.23,"cd0f9193-5bba-4768-9a1d-88126a778ccb"],
  ["pista-house","Pista House","bakes","Pista House","#164d38","",980.725,-827.885,2.63,1.551,0.891,1.06,"e8383f24-42e6-4f6e-bd84-38eefd60e7b2","7933eb69-283e-40de-af67-7c24f34dc83b"],
  ["suvidha-for-women","Suvidha for Women","fashion","Suvidha","#823a69","",983.935,-826.84,2.993,2.443,1.014,1.72,"e79b9397-1b9b-4d03-8334-14584b90322a"],
  ["asian-paints","Asian Paints","shop","ASIAN PAINTS","#faf6ec","",985.794,-826.966,2.827,0.489,1.32,0.97,"6523618d-9292-4123-a7aa-e39dc1a9af9e"],
  ["samsung","Samsung","tech","SAMSUNG","#faf7f1","Samsung Store",986.804,-826.543,2.758,0.949,1.323,0.91,"5c8f5289-7d9b-4435-ab5e-e94827b19e60"],
  ["crazy-sports-fitness","Crazy Sports & Fitness","shop","Crazy Sports","#30393e","",989.095,-826.404,2.704,0.871,0.621,0.91,"0f47c89a-cc40-40e7-937d-7538f4399c03"],
  ["manyavar-mohey","Manyavar & Mohey","fashion","Manyavar","#782333","Manyavar and Mohey",991.124,-824.8,2.753,0.959,2.258,1.34,"60d013e7-bd4e-4a42-a96e-16c0255f8063"],
  ["union-bank-of-india","Union Bank of India","bank","Union Bank","#faf6ec","Andhra Bank",993.295,-823.47,2.72,0.975,1.863,0.91,"e265dd85-0637-4b52-8796-97c6df105295"],
  ["terrace-grill","Terrace Grill","dine","Terrace Grill","#392e25","Bar 9",994.421,-830.467,-0.509,4.552,1.696,1.44,"33354279-c9e0-4846-9519-65d1d9368bb3"],
  ["puma","Puma","fashion","PUMA","#202426","Puma Store",995.494,-822.403,2.716,1.109,1.454,0.91,"9447ee18-6238-4b6f-a7fe-fbb3c4e21209"],
  ["raymond","Raymond","fashion","Raymond","#da2439","The Raymond Shop",996.606,-821.829,2.714,0.934,0.975,0.91,"7cb751ca-e61a-4f14-a82b-5ab46af6771c"],
  ["cmr-fashion-mall","CMR Fashion Mall","mall","CMR","#f9efe3","",997.578,-820.861,2.72,1.122,1.62,1.65,"997be410-f300-4b1c-9d20-9bbda7559be4"],
  ["protein-and-more","Protein and More","shop","Protein & More","#214355","",1000.713,-826.24,-0.544,1.142,1.498,0.91,"1c10d8af-5496-44b9-9bb9-6d374e9b149a"],
  ["max-fashion","Max Fashion","fashion","MAX","#faf9f3","",1000.919,-819.043,2.716,1.1,1.7,0.94,"5df315f3-bfa3-4d7e-b9af-d837ac804122"],
  ["bajaj-electronics","Bajaj Electronics","tech","BAJAJ ELECTRONICS","#bf1d2a","",1001.99,-818.4,2.715,1.131,1.722,0.91,"a26c6103-c942-406b-ab0e-b6034f795fb4"],
  ["titan-world","Titan World","jewels","TITAN","#222934","MBR Plaza",1003.44,-818.565,2.721,0.909,0.52,1.12,"a30ea336-c855-438d-b462-b776daee46c9"],
  ["levis","Levi’s","fashion","Levi’s","#b71f32","Levis",1004.503,-818.149,2.849,0.916,0.682,1,"523911a7-b6d2-47ad-9486-e71e32062be7"],
  ["indian-terrain","Indian Terrain","fashion","INDIAN TERRAIN","#44372e","Maruthi RC Reddy Complex",1007.115,-816.96,2.718,1.964,1.172,1.38,"f69066ed-cfe4-4e07-ad53-b63eb1c257c2"],
  ["muthoot-finance","Muthoot Finance","bank","Muthoot","#b31b23","",1008.51,-816.265,2.752,0.887,1.437,0.99,"b4939b1a-c211-4939-8cc5-6bc15e24e381"],
  ["zivame","Zivame","fashion","Zivame","#b93866","",1009.4,-815.904,2.753,0.82,1.492,1.48,"942f02e8-bc1f-4179-bdc9-7a9ea1aea2f4"],
  ["biba","BIBA","fashion","BIBA","#faf6ec","",1011.266,-815.023,2.751,0.9,1.219,1.38,"b71aec01-9747-46bc-89a4-6b27bfeb1422"],
  ["health-glow","Health & Glow","shop","health & glow","#ce4b29","Health and Glow",1012.28,-814.695,2.748,0.829,1.349,0.94,"e3023c70-4591-4a70-bc30-2c682f4abd23"],
  ["haryana-handloom","Haryana Handloom","shop","Haryana Handloom","#6a3c30","",1016.86,-812.725,2.749,0.873,1.193,0.91,"90151f23-88b5-4973-a21d-eb601819c973"],
  ["sleepwell-world","Sleepwell World","shop","Sleepwell","#ad2043","",1018.925,-812.125,2.894,0.801,1.562,0.91,"c3cf5531-1ba7-4686-acd9-a76577b1a054"],
  ["parivaar-vegetarian","Parivaar Vegetarian","dine","Parivaar Veg","#306237","Parivar Vegetarian",1028.017,-807.033,2.898,1.999,2.508,1.91,"4c726f6d-3e7f-4b72-b15c-af07761e01fd"],
  ["vasan-eye-care","Vasan Eye Care","clinic","Vasan","#215280","",1033.33,-812.745,-0.367,0.822,1.887,1.77,"c841148e-410a-4734-adc3-5b6e0b11bdb3"],
  ["walkway-shoes","Walkway Shoes","fashion","Walkway","#932637","Walkway Footwear",1032.765,-805.48,2.895,1.563,1.741,1.77,"271b0cdb-32d1-4c89-bc29-c62037db0fad"],
  ["cream-chemistry","Cream Chemistry","bakes","Cream Chemistry","#3b3336","Ice Cream",1034.361,-815.193,-0.36,1.262,0.755,1.41,"286e673d-55a6-41f0-a366-2dfb7184e5d1"],
  ["sbi-radhika-junction","SBI Radhika Junction","bank","SBI","#f8f8f3","State Bank of India Radhika",1034.654,-805.363,2.894,1.72,2.418,1.14,"5100e2ee-d55e-48ab-9814-39a8e3f595ac"],
  ["kotak-mahindra-bank","Kotak Mahindra Bank","bank","KOTAK","#faf9f4","Shreeja Classic",1036.321,-804.578,2.894,1.543,1.693,1.17,"060368a2-da3b-4404-8d34-d505908c8817"],
  ["ks-bakers","KS Bakers","bakes","KS Bakers","#faf6ec","K S Bakers",1039.671,-810.172,-0.356,1.265,1.938,1.24,"e7787583-db66-4e81-ab2a-03a823281180"],
  ["rs-brothers","R.S. Brothers","mall","RS BROTHERS","#fcf2ea","RS Brothers",1043.051,-808.812,-0.354,1.29,2.352,2.55,"d21c1464-a971-44fa-a59a-1011c0a8a9b0"],
  ["parivaar-restaurant","Parivaar Restaurant","dine","Parivaar","#234132","Parivar Restaurant",1047.415,-797.92,2.955,2.008,2.998,1.23,"64f67524-5d0b-497c-97c9-fd84e722991c"],
  ["reliance-digital","Reliance Digital","tech","RELIANCE DIGITAL","#bb182c","",1049.75,-797.249,3.008,2.105,3.534,2.09,"66e28845-4d1c-41ea-ace0-617656a35408"],
  ["airtel-store","Airtel Store","tech","AIRTEL","#ce1a2c","",1051.475,-796.72,2.972,0.93,3.375,1.26,"ee050dd0-cba9-44b4-8e7f-f61331dee830"],
  ["babyhug","Babyhug","shop","babyhug","#2355a4","",1054.25,-797.495,2.989,0.826,1.972,0.91,"afaaa9a7-c13d-43ef-8bd4-b54274c116c6"],
  ["bata","Bata","fashion","BATA","#fbfaf3","",1055.7,-795.893,3.003,1.935,2.618,1.9,"07d9b049-b34b-4006-97db-38b060deee14"],
  ["federal-bank","Federal Bank","bank","FEDERAL BANK","#faf6ec","Maark Arcade",1057.41,-796.355,2.993,0.977,1.426,1.31,"7b604084-99f1-4ced-a8a6-d4c268b83e47"],
  ["dadus","Dadu’s","bakes","Dadu’s","#faf6ec","Dadus Sweets",1058.675,-795.485,2.984,1.007,3.006,1.24,"b8cad135-f4ac-4225-8092-9e9c07ce1cde"],
  ["balaji-family-dhaba","Balaji Family Dhaba","dine","Balaji Dhaba","#8b3e22","",1065,-796.295,3.067,1.019,1.948,1.4,"f909025b-fc4d-4b69-968a-0bae8e02dc6f","69eadd57-0bff-4dfa-9fcb-7f3027163a07"],
  ["bantia-furniture","Bantia Furniture","shop","Bantia","#61332a","Bantia Furnitures",1067.19,-795.975,3.059,0.928,1.87,1.91,"5a741798-75de-489b-b149-f5eee0e206ca"],
  ["woodland","Woodland","fashion","WOODLAND","#f7f0de","",1076.35,-795.188,3.06,0.979,2.26,1.36,"563568a1-aafd-49c3-92fd-30893e03da53"],
  ["peter-england","Peter England","fashion","PETER ENGLAND","#faf6ec","",1082.568,-794.313,2.996,1.734,1.738,1.45,"ea7c8b6a-cf79-4d46-9fd0-293ec3f249c4"],
  ["ujjivan-small-finance-bank","Ujjivan Small Finance Bank","bank","Ujjivan","#faf6ec","Ujjivan SFB",1086.03,-791.36,2.514,1.241,2.131,1.93,"0e1c1121-9b7e-4aac-bed9-94dc4f7c221c","5e2ab13a-5c40-4e5f-80fe-b5d381994f25"],
  ["swiss-castle","Swiss Castle","bakes","Swiss Castle","#50372a","Swiss Castle Bakery",1091.09,-793.64,-0.407,0.675,2.078,0.86,"af9ea0b2-4b81-4457-b40a-422312e1a631"],
];

const details:Record<string,string>={
  kfc:'The restaurant is on the ground floor of PNR SSV Complex on the road to ECIL.',
  'ks-bakers':'The Srinivasanagar branch opened in 2015. Its bakery and café occupy three floors near Radhika Junction.',
  'kotak-mahindra-bank':'The branch is at Shreeja Classic on Anupuram Main Road.',
  'titan-world':'This watch showroom is in MBR Plaza, beside Bajaj Electronics.',
  'manyavar-mohey':'The two clothing brands share a store on the main road in the LIG B block.',
  'tanishq':'The jewellery showroom sits on plots 12 and 24 near the A. S. Rao Nagar bus stop.',
  'federal-bank':'The bank is in Maark Arcade across from the fuel station on the way to ECIL Cross Roads.',
  'indian-terrain':'The menswear shop occupies a ground-floor unit in Maruthi RC Reddy Complex.',
};
export const raoSites:CitySite[]=shops.map(([id,title,kind,,,alias,x,z,angle,w,d,h,...footprintIds])=>{
  const prominent=kind==='mall'||kind==='dine'||id==='kfc'||id==='ks-bakers';
  const area=x<936?'Netaji Nagar':x<974?'the western end of the A. S. Rao Nagar shopping district':
    x<1026?'the main shopping street in A. S. Rao Nagar':x<1049?'the Radhika Junction area':'the stretch from Radhika Junction towards ECIL';
  const depth=d/2-forecourt(w,d,id==='pista-house');
  return {
    id:id+'-as-rao-nagar',key:`as-rao:${id}`,name:title+', A. S. Rao Nagar',labelText:title,
    category:'A. S. Rao Nagar · '+categories[kind],center:[x,z],
    pin:[x+depth*Math.sin(angle),z+depth*Math.cos(angle)],angle:angle+(id==='titan-world'?-.38:angle>0?.24:-.24),
    // One old streetside tree grows through the Ratnadeep entrance landing.
    clearTrees:id==='ratnadeep'?[946.16,-855.79,946.79,-855.06]:undefined,
    radius:Math.hypot(w,d)*.53,lift:Math.min(.89,h*.49),span:Math.max(3.55,h*2.73,w*1.73),
    importance:prominent?2:1,labelSpan:prominent?36:22,detailSpan:[24,44],
    aliases:[title+' AS Rao Nagar',...(alias?[alias,alias+' AS Rao Nagar']:[])],
    fact:details[id]??title+' is in '+area+'.',
    footprintIds,footprintHeights:footprintIds.map((_,i)=>i?0:h),
  };
});

export function forecourt(w:number,d:number,pista=false){
  if(pista)return Math.min(d*.41,w>1.33?.65:.34);
  return Math.min(d*.29,w>1.6?.45:w>1?.32:.222);
}
