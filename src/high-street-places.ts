import type { CitySite } from './city-site-places';
import { forecourt, type RaoShop } from './as-rao-places';

export type HighStreetKey=`high-street:${string}`;
// Branch locator panoramas matched to the street-facing edge of each survey
// building. Each row stores the inset plot including its own entrance apron.
export const highStreetShops:RaoShop[]=[
  ["pista-house-shah-ali-banda","Pista House, Shah Ali Banda","bakes","Pista House","#165740","Shah Ali Banda",89.4542,540.0785,1.3528,1.6355,0.8999,1.03,"4c6cc564-b680-4d6c-8ad1-f9dfc912d8e1"],
  ["pista-house-attapur","Pista House, Attapur","bakes","Pista House","#392f2b","Attapur",-438.4307,538.0043,-2.3604,1.56,0.435,1.24,"535fc6d9-b856-40d9-a9b3-9f0cbbf1da45"],
  ["pista-house-attapur-arabian-mandi","Pista House, Attapur Arabian Mandi","dine","Pista House","#294435","Attapur Arabian Mandi",-433.59,534.31,-2.3621,1.3675,2.3136,0.81,"ffc2c326-0375-4363-b5d9-fc23dd550902"],
  ["pista-house-uppal","Pista House, Uppal","bakes","Pista House","#542f25","Uppal",967.8116,-9.7635,-0.4847,2.2661,0.9138,1.52,"aebf801d-efd6-44e4-ac2f-2db137ce1ace"],
  ["pista-house-king-koti","Pista House, King Koti","bakes","Pista House","#392f2b","King Koti",206.971,127.9279,-1.1692,1.3358,6.3813,1.03,"c4748141-0f66-4e14-a7ed-bbe988beb226"],
  ["pista-house-alijah-kotla","Pista House, Alijah Kotla","bakes","Pista House","#294435","Alijah Kotla",170.4605,471.8468,-0.1516,1.0084,3.4252,1.5,"a3f7ddab-60f2-4fec-ad67-2e9e325d585f"],
  ["pista-house-nayapul","Pista House, Nayapul","bakes","Pista House","#392f2b","Nayapul",130.8358,383.2552,-2.5088,1.57,0.56,1.77,"23f07942-ada1-45fd-a825-ed4368e6270f"],
  ["pista-house-santosh-nagar","Pista House, Santosh Nagar","bakes","Pista House","#294435","Santosh Nagar",456.4395,652.5381,1.3356,1.2735,1.7503,1.73,"917ea75a-cc2b-46b7-8af9-669f09565366"],
  ["pista-house-suchitra","Pista House, Suchitra","bakes","Pista House","#43392c","Suchitra",145.6828,-1193.8932,1.2063,4.295,3.0016,1.02,"c1398638-8f2d-4d26-943e-3e2a979a73b4"],
  ["pista-house-nampally","Pista House, Nampally","bakes","Pista House","#12437a","Nampally",-2.9924,135.4154,-0.8819,1.3809,1.9107,1.68,"40b7a39a-0bd8-4c2f-8419-435b374836a1"],
  ["pista-house-gachibowli","Pista House, Gachibowli","bakes","Pista House","#14593d","Gachibowli",-986.876,-299.93,-0.6476,1.68,2.17,1.3,"dc37c1ec-ed9f-4b7e-a7cd-01fa20a29957"],
  ["pista-house-kondapur","Pista House, Kondapur","bakes","Pista House","#392f2b","Kondapur",-1051.0908,-612.6503,1.1888,2.0902,2.4643,1.23,"00daa5e1-414e-42d1-a07f-e9017be6893c"],
  ["pista-house-kukatpally","Pista House, Kukatpally","bakes","Pista House","#392f2b","Kukatpally",-795.3396,-1035.2671,2.9169,3.78,2.31,1.42,"c41464f0-5e7c-440f-92be-5690316fe5e0"],
  ["pista-house-bhel","Pista House, BHEL","bakes","Pista House","#294435","BHEL",-1635.365,-1098.54,-0.5385,1.1718,1.7095,0.99,"8e439d1d-d358-49bd-aede-e1928b69006c"],
  ["pista-house-bandlaguda","Pista House, Bandlaguda","bakes","Pista House","#392f2b","Bandlaguda",21.075,969.08,-1.8158,1.1935,1.8553,1,"dcbe5ff3-25e2-4f03-b33e-f9919cdc654d"],
  ["pista-house-sanath-nagar","Pista House, Sanath Nagar","bakes","Pista House","#294435","Sanath Nagar",-282.5668,-577.2652,3.021,0.9222,0.55,1,"885a5d06-0976-4420-b647-fb99b8ec2538"],
  ["pista-house-moosarambagh","Pista House, Moosarambagh","bakes","Pista House","#17412f","Moosarambagh",540.7518,300.9303,-2.0994,4.4182,2.6505,2.29,"4a6bd9d8-7fc1-4d43-9f67-84bd0a853492"],
  ["pista-house-vanasthalipuram","Pista House, Vanasthalipuram","bakes","Pista House","#294435","Vanasthalipuram",1128.3579,758.1759,2.83,1.7845,4.8547,1.23,"e1406fa5-1782-4d80-b20c-bd0bde7d7745"],
  ["pista-house-aramghar","Pista House, Aramghar","bakes","Pista House","#392f2b","Aramghar",-363.0803,920.7185,2.6012,2.1114,0.5327,1.68,"6705f11e-5eab-4bf2-9d39-7e6c6ac131e6"],
  ["pista-house-secunderabad","Pista House, Secunderabad","bakes","Pista House","#392f2b","Secunderabad",375.1655,-411.4284,-0.1353,2.0251,6.9594,1.28,"d7d5b8f5-2a72-4c53-9dcf-f77c0ea043c4"],
  ["pista-house-dilsukhnagar","Pista House, Dilsukhnagar","bakes","Pista House","#392f2b","Dilsukhnagar",597.1394,428.7813,-1.8551,0.7794,2.2062,0.81,"b5303046-c598-4f06-9dc7-969ca0a750eb"],
  ["pista-house-bachupally","Pista House, Bachupally","bakes","Pista House","#392f2b","Bachupally",-999.9047,-1542.5514,0.0828,1.22,1.38,0.86,"5ff8b2fe-0005-4f48-972e-bdc15b96d5d4"],
  ["pista-house-malakpet","Pista House, Malakpet","bakes","Pista House","#294435","Malakpet",428.72,359.92,3.0032,0.8839,2.3101,1.37,"3db37391-8c3b-46ca-a8e8-66afc4c4c61d"],
  ["pista-house-asif-nagar","Pista House, Asif Nagar","bakes","Pista House","#294435","Asif Nagar",-139.4527,165.4918,-1.8158,2.8112,0.9719,2.18,"7a756d6e-7c5a-4917-be2f-b703db8493c3"],
  ["pista-house-santosh-nagar-arabian-mandi","Pista House, Santosh Nagar Arabian Mandi","dine","Pista House","#392f2b","Santosh Nagar Arabian Mandi",452.8177,669.6093,1.3099,0.8275,1.4289,1.01,"e5f3d800-e185-4353-97b7-c7264eea33c9"],
  ["mayfair-banjara","Mayfair Apartments","residence","","#e8daca","Banjara Hills",-321.2931,-232.3917,2.1166,4.28,1.79,3.15,"c0fdab83-2a05-460b-8d1c-0826553f7ea1"],
  ["anu-wines","Anu Wines","shop","","#46595d","Banjara Hills",-301.7523,-230.2039,-2.9007,1.26,1.08,1.06,"a9ad151d-f0d6-48a0-adfb-bf394939641b"],
  ["mountain-bakery","Mountain Bakery","bakes","Mountain Bakery","#842f29","Banjara Hills",-287.7264,-233.9257,2.9935,2.06,2.26,0.83,"616c4da1-9ac3-4423-bc6b-415dd9e94b97"],
  ["dadus-himayatnagar","Dadu’s, Himayatnagar","bakes","Dadu’s","#faf6ec","Himayatnagar",149.715,-7.18,2.6328,1.0128,1.5983,0.52,"932fa0d2-eb4c-4f42-b6c3-ac8100516439"],
  ["chutneys-sp-road","Chutneys, SP Road","dine","Chutneys","#fffef0","SP Road",159.36,-425.13,3.1416,1.125,1.215,1.38,"52bfbe53-dbb7-4758-90ab-be41d6a6d73a"],
  ["chutneys-lb-nagar","Chutneys, LB Nagar","dine","Chutneys","#fffef0","LB Nagar",866.4951,579.5258,-1.4056,0.5431,1.3865,1,"05004b78-9c5c-4967-8293-7fc196855f01"],
  ["chutneys-jubilee-hills","Chutneys, Jubilee Hills","dine","Chutneys","#fffef0","Jubilee Hills",-589.285,-273.955,0.9991,3.4952,1.6292,1.18,"8683d154-7ef6-44d6-9b2f-c6c635e0716d"],
  ["chutneys-hitec-city","Chutneys, HITEC City","dine","Chutneys","#fffef0","HITEC City",-896.9253,-529.009,-0.8691,1.9544,0.8322,1.13,"5d83011c-c148-4e17-969c-a142c4077bf8"],
  ["dadus-kondapur","Dadu’s, Kondapur","bakes","Dadu’s","#faf6ec","Kondapur",-1070.71,-465.225,3.0839,7.0408,3.6615,2.18,"8783d14f-64a8-4c37-92bb-39507028edc8"],
];

export const highStreetSites:CitySite[]=highStreetShops.map(([id,name,kind,brand,,area,x,z,t,w,d,h,footprint])=>{
  const pista=brand==='Pista House',mandi=kind==='dine';
  const sweet=brand==='Dadu’s',breakfast=brand==='Chutneys';
  const edge=d/2-forecourt(w,d,pista);
  const aliases:Record<string,string[]>={'Shah Ali Banda':['Shahalibanda','Shalibanda'],Kukatpally:['Nizampet','Nizampet Cross Roads'],
    BHEL:['Lingampally'],Moosarambagh:['Moosarambag'],'Santosh Nagar':['Santosh Nagar','Santoshnagar'],Dilsukhnagar:['Dilshuk Nagar']};
  return {
    key:`high-street:${id}`,id,name,labelText:sweet||breakfast?brand:pista?mandi?'Pista House Mandi':'Pista House':name,
    center:[x,z],pin:[x+Math.sin(t)*edge,z+Math.cos(t)*edge],
    angle:t+.23,radius:Math.hypot(w,d)*.53,span:Math.max(3.9,w*1.81,h*2.7),lift:Math.min(.95,h*.5),
    category:area+' · '+(breakfast?'South Indian restaurant':sweet?'Sweet shop':pista?mandi?'Arabian Mandi':'Bakery & restaurant':kind==='residence'?'Apartments':kind==='shop'?'Store':'Bakery'),
    aliases:sweet?['Dadus '+area,"Dadu's "+area,'Dadu Mithai Vatika '+area]:breakfast?["Chutney's "+area,'Chutneys '+area]:pista?[area+' Pista House',...(aliases[area]??[]).map(s=>'Pista House '+s)]:[name+' Banjara Hills'],
    importance:2,labelSpan:42,detailSpan:[26,52],footprintIds:[footprint],footprintHeights:[h],
    fact:sweet?(area==='Kondapur'?'Dadu’s occupies a ground-floor shop in Sreshta Marvel, opposite the Radisson.':'The Liberty Road sweet shop is in Ratan Mahal opposite the TTD temple.'):
      breakfast?'The '+area+' branch serves South Indian breakfasts with a selection of chutneys.':
      pista?mandi?'This is the Arabian mandi branch in '+area.replace(' Arabian Mandi','')+'.':
      'The '+area+' branch of the Hyderabad bakery and restaurant chain known for its Ramadan haleem.':
      kind==='residence'?'Mayfair Apartments stand beside Lumbini Jewel Mall.':
      kind==='shop'?'This shop is on the Banjara Hills high street beside Sanali Arcade.':
      'The bakery near Q-Mart is known for luqmi, onion samosas and biscuits.',
  };
});

// In shared buildings only the host draws the storefront, parking and shell.
highStreetSites.push(
  {id:'chutneys-inorbit',key:'inorbit:mall',artworkSiteId:'inorbit-mall',name:'Chutneys, Inorbit Mall',
    category:'Madhapur · South Indian restaurant',aliases:["Chutney's Inorbit",'Chutneys Madhapur'],
    center:[-831.6,-328.9],pin:[-834.7,-319.15],span:44,angle:-.46,lift:3.25,radius:4,importance:2,labelSpan:36,footprintIds:[],
    fact:'This branch is inside Inorbit Mall in Madhapur.'},
  {id:'pista-house-tolichowki',key:'saved:ice',artworkSiteId:'ice-spice-yousuf-tekri',
    name:'Pista House, Tolichowki',category:'Toli Chowki · Restaurant',aliases:['Pista House Toli Chowki','Pista House Yousuf Tekri'],
    center:[-431,89],span:8,angle:1.19,lift:.43,radius:2,importance:2,labelSpan:37,footprintIds:[],
    fact:'The Tolichowki outlet is part of the Yousuf Tekri food court.'},
  {id:'pista-house-preston-prime',key:'tech-precinct:preston',artworkSiteId:'preston-prime-mall',
    name:'Pista House, Preston Prime',category:'Gachibowli · Restaurant',aliases:['Pista House Preston Prime Mall'],
    center:[-975,-287],span:12,angle:-.499,lift:1.45,radius:4,importance:2,labelSpan:41,footprintIds:[],
    fact:'This outlet is inside Preston Prime Mall, which has shared basement parking.'},
  {id:'mangatrai-neeraj-banjara',key:'banjara-hills:mall',artworkSiteId:'lumbini-jewel-mall',
    name:'Mangatrai Neeraj',category:'Banjara Hills · Jeweller',aliases:['Mangatrai Jewellers','Mangatrai Neeraj Jewellery'],
    center:[-315,-232],span:6,angle:.36,lift:.86,radius:2,importance:2,labelSpan:34,footprintIds:[],
    fact:'The jewellery shop occupies units 2 and 3 at Lumbini Jewel Mall on Road No. 2.'},
);
