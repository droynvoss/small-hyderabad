import type {CitySite} from './city-site-places';
import type {MapPoint} from './transit-data';

export type MetroStreetKey=`metro-street:${string}`;
export type StreetUse='arcade'|'office'|'civic'|'venue'|'health'|'bank'|'retail'|'cafe'|'homes'|'hotel';
const uses:Record<StreetUse,string>={
  arcade:'Shopping arcade',office:'Offices',civic:'Public offices',venue:'Function hall',
  health:'Healthcare',bank:'Bank',retail:'Shopping',cafe:'Restaurant',homes:'Apartments',hotel:'Hotel',
};
// OpenStreetMap names and building IDs from the city tiles. Keep the survey
// rings in the lazy model chunk and the search index usable before it loads.
type Entry=[id:string,name:string,station:string,area:string,use:StreetUse,ids:string[],center:MapPoint,
  height:number,angle:number,span:number];
export const metroStreetIndex:Entry[]=[
  ["purushottam-enclave","Purushottam Enclave","khairatabad","Khairatabad","homes",["4e673508-1242-4f81-a458-8f090bfd2e4a"],[-74.594,-78.858],1.68,-0.133,8.8],
  ["telangana-ground-water-department","Telangana Ground Water Department","khairatabad","Khairatabad","civic",["29a67026-3818-48dd-a981-d91ce3bad33d","2387e7e6-cdb9-4bd5-a469-00ffe09909d3"],[-62.229,-51.666],1.5,-3.287,10.1],
  ["telangana-remote-sensing-applications-centre","Telangana Remote Sensing Applications Centre","khairatabad","Khairatabad","office",["d45be5b1-bb1f-46a5-8c9b-212c55632de4"],[-52.64,-33.43],1.45,2.212,11.2],
  ["taj-enclave","Taj Enclave","lakdi-ka-pul","Lakdi-ka-pul","homes",["6538029a-500f-4e68-83e4-6d9d2b2335b7"],[-11.449,-8.296],2.3,-2.153,12.2],
  ["hotel-venkateswara","Hotel Venkateswara","lakdi-ka-pul","Lakdi-ka-pul","hotel",["992ff56f-fb52-4cab-85c5-4f0a18bbc02c"],[-1.861,2.089],1.73,-2.736,13.1],
  ["paramount-towers","Paramount Towers","lakdi-ka-pul","Lakdi-ka-pul","homes",["d659ab41-34c9-476e-b39c-f840aadcaffe"],[-3.175,48.754],1.29,1.328,9.8],
  ["cghs-polyclinic-ag-office","CGHS Polyclinic, AG Office","lakdi-ka-pul","Lakdi-ka-pul","health",["be936a5a-dfe9-44c6-b7e4-82c7600ad085"],[19.479,-18.62],1.17,1.064,14.1],
  ["accountant-generals-office","Accountant General’s Office","lakdi-ka-pul","Lakdi-ka-pul","civic",["6e699746-0b1e-4d7e-90c2-86d5e165625b"],[12.58,-15.99],2.1,0.977,24],
  ["mount-nazr","Mount Nazr","lakdi-ka-pul","Lakdi-ka-pul","homes",["497fcb9d-d097-4a8b-af53-07f31c54a881"],[21.444,8.658],3.38,1.365,13.6],
  ["sanman-devi-nilayam","Sanman Devi Nilayam","lakdi-ka-pul","Lakdi-ka-pul","homes",["43a8353f-e83d-4cf7-912b-f10e62fd9886"],[18.194,7.508],2.06,0.321,8.8],
  ["nasir-arcade","Nasir Arcade","lakdi-ka-pul","Lakdi-ka-pul","arcade",["2692113e-fa71-4edc-b7d8-c4b999105436"],[21.956,2.413],1.68,1.315,11.4],
  ["jb-heights","JB Heights","lakdi-ka-pul","Lakdi-ka-pul","homes",["a337c506-d7e8-4839-aba3-a9d539e427cb"],[8.778,12.358],1.99,1.201,10.6],
  ["sri-nilaya-towers","Sri Nilaya Towers","irrum-manzil","Irrum Manzil","homes",["ac3398f8-0905-4020-afb6-fc850140cb3d"],[-95.117,-134.849],2.04,1.38,9.4],
  ["sapphire-complex-panjagutta","Sapphire Complex, Panjagutta","panjagutta","Panjagutta","arcade",["264bed0e-773b-4445-8135-68c5c2c678b4"],[-124.979,-262.793],1.32,0.31,8.8],
  ["singhania-mansion","Singhania Mansion","panjagutta","Panjagutta","arcade",["aac03eb3-4b33-44a2-869f-05a8a4446493"],[-171.411,-281.762],0.97,-0.726,11.3],
  ["mahindra-residency","Mahindra Residency","ameerpet","Ameerpet","homes",["fc77ff9b-bb25-4edb-807f-290fb9740855"],[-186.799,-355.052],2.39,3.436,9.6],
  ["regency-plaza","Regency Plaza","ameerpet","Ameerpet","arcade",["7cfd2db7-3f9f-44b2-8437-bf2c0bc68700"],[-201.217,-360.166],2.15,-1.54,9.2],
  ["poornima-hospital","Poornima Hospital","ameerpet","Ameerpet","health",["e64283a6-160b-469d-8d5c-c6055d345332"],[-206.15,-372.714],1.8,2.283,8.5],
  ["meghamala-apartments","Meghamala Apartments","ameerpet","Ameerpet","homes",["48dbcbe3-b058-4274-b631-04971bb45621"],[-207.002,-365.519],1.68,1.45,11.5],
  ["krishna-apartments-ameerpet","Krishna Apartments, Ameerpet","ameerpet","Ameerpet","homes",["8ebd2e78-7e36-4e14-9439-bc382c044c7e"],[-219.719,-321.78],1.85,0.59,15.4],
  ["sadguna-apartments","Sadguna Apartments","begumpet","Begumpet","homes",["ec44749f-e3e7-4b75-bc4d-d82ee9bd123e"],[-53.475,-374.271],1.68,-0.294,8.7],
  ["pinnacle-pride","Pinnacle Pride","begumpet","Begumpet","homes",["e06edfe9-e134-4ffa-ba6c-4d628fd63584"],[-72.926,-355.263],1.68,0.527,11.1],
  ["niharika-splendor","Niharika Splendor","begumpet","Begumpet","homes",["f09344b2-ce8a-4d73-aa28-fb469c7398d5"],[-67.798,-361.621],2.24,-0.96,9.4],
  ["romanesque-apartments","Romanesque Apartments","prakash-nagar","Prakash Nagar","homes",["4b75bac6-1992-4dc4-8221-0aae57a96dbb"],[-14.28,-427.449],2.12,1.456,16.6],
  ["sundari-reddy-bhavan","Sundari Reddy Bhavan","s-r-nagar","S. R. Nagar","civic",["1476bc4f-c0c0-4911-badf-0112fd721e3a"],[-272.61,-418.178],1.68,-0.604,8.3],
  ["nirmalam-lifestyle-clinic","Nirmalam Lifestyle Clinic","madhura-nagar","Madhura Nagar","health",["1245a856-983b-4c24-8d0c-264117af0285"],[-252.257,-346.651],1.68,-0.464,8.7],
  ["vamika-arcade","Vamika Arcade","madhura-nagar","Madhura Nagar","arcade",["34d73f7a-ecab-4f10-b356-c9fbafe690e1"],[-277.205,-382.159],2.0,-1.831,7.7],
  ["keerthi-apartments","Keerthi Apartments","madhura-nagar","Madhura Nagar","homes",["3ced772e-cd6e-4506-898c-fa784453f878"],[-254.018,-339.134],1.72,0.379,15.1],
  ["tilaks-kitchen","Tilak’s Kitchen","madhapur","Madhapur","cafe",["6d0a0421-296c-4bdf-9324-766b2df2677c"],[-699.652,-391.294],1.58,-2.695,9.1],
  ["tirumala-towers","Tirumala Towers","madhapur","Madhapur","homes",["8d7aecf3-c2c4-4083-9ec0-30b2e408ff02"],[-693.77,-392.38],0.92,0.49,9.0],
  ["crs-estate","CRS Estate","durgam-cheruvu","Durgam Cheruvu","office",["46a55a82-6bea-402e-83a2-c0ea92744aa0"],[-789.215,-414.138],1.68,0.983,7.5],
  ["vision-elite","Vision Elite","durgam-cheruvu","Durgam Cheruvu","homes",["32393a44-eb9a-412d-a8c1-6b528c9c3719"],[-824.225,-394.377],1.91,0.341,9.0],
  ["sri-sai-kesava-enclave","Sri Sai Kesava Enclave","durgam-cheruvu","Durgam Cheruvu","homes",["7330dc8a-afdc-4015-880e-f112c7a73adb"],[-844.595,-418.837],1.7,1.976,10.7],
  ["mahalakshmi-plaza","Mahalakshmi Plaza","durgam-cheruvu","Durgam Cheruvu","arcade",["75549f6e-7e22-42c3-b73a-1bf259e5be21"],[-848.849,-411.274],1.57,0.947,9.9],
  ["gowra-tulips","Gowra Tulips","durgam-cheruvu","Durgam Cheruvu","homes",["a66ca099-4747-4962-9174-9d1fb3fcf2d1"],[-835.572,-403.117],2.12,1.391,17.4],
  ["dsr-inspire","DSR Inspire","hitec-city","HITEC City","office",["1dfa94d3-7b3b-4dc4-9cd1-c340196e8845"],[-855.614,-459.604],2.68,2.12,13.2],
  ["lake-view-residency","Lake View Residency","rasoolpura","Rasoolpura","homes",["9a3a8e36-f14a-4222-a7bd-7cc893307173"],[116.428,-407.498],1.9,0.759,12.3],
  ["swarup-eye-centre","Swarup Eye Centre","assembly","Assembly","health",["166be49e-b284-4903-8f07-af1af0cfae04"],[75.106,110.644],1.63,-0.151,8.5],
  ["the-manor-house","The Manor House","assembly","Assembly","homes",["258ce485-2e28-49dc-876c-d7e837a83030"],[82.714,85.585],1.74,-2.271,9.7],
  ["labour-office-rtc-cross-roads","Labour Office, RTC Cross Roads","rtc-cross-roads","RTC Cross Roads","civic",["8b9fae86-e4ca-416a-8569-e6c3b94566e1"],[309.342,-16.5],1.19,-0.068,16.0],
  ["dharani-heights","Dharani Heights","gandhi-hospital","Gandhi Hospital","homes",["e48ab6bb-b514-4ea8-a7e7-0068c6e0073c"],[371.437,-236.437],1.42,-0.233,10.8],
  ["canara-bank-narayanaguda","Canara Bank, Narayanaguda","narayanaguda","Narayanaguda","bank",["bd80d372-561f-47c4-9dbb-0c1d2123acc8"],[262.366,108.893],1.37,2.752,9.3],
  ["chandana-brothers-chikkadpally","Chandana Brothers, Chikkadpally","chikkadpally","Chikkadpally","retail",["aac9724a-6d42-4993-9435-62ba52c068c5"],[325.889,14.833],1.83,-0.616,8.5],
  ["tgspdcl-office-mgbs","TGSPDCL Office, MGBS","mahatma-gandhi-bus-station","Mahatma Gandhi Bus Station","civic",["c1bae66b-6b1f-410c-8a79-d456ca0d867e"],[251.871,268.838],1.68,-0.21,9.5],
  ["apurupa-apartment","Apurupa Apartment","new-market","New Market","homes",["91b96f1f-6ec9-4c04-b313-176aaf2ce026"],[378.166,329.537],1.1,2.757,9.8],
  ["capital-multi-cuisine-restaurant","Capital Multi Cuisine Restaurant","musarambagh","Musarambagh","cafe",["c6d7bd44-f8d5-4951-ac8d-fd7e2d061542"],[520.274,392.874],0.59,2.744,9.4],
  ["gharonda-seshasai-apartments","Gharonda Seshasai Apartments","tarnaka","Tarnaka","homes",["4646d3ab-999f-4d93-a130-e0bbb714a743"],[689.574,-275.415],1.68,-2.108,12.9],
];

const notes:Record<string,[string,string[]]>={
  'swarup-eye-centre':['The eye centre faces Chapel Road in the lanes between Assembly and Nampally.',['Swarup Eye Hospital']],
  'canara-bank-narayanaguda':['The Narayanaguda branch stands opposite Shanti Theatre.',['Canara Bank Narayanguda']],
  'capital-multi-cuisine-restaurant':['This Malakpet restaurant is opposite the TV tower on the Vijayawada road.',['Capital Hotel','Capital Restaurant Malakpet']],
  'telangana-remote-sensing-applications-centre':['The state’s remote sensing centre works with satellite imagery and geographic information.',['TRAC','TRAC Khairatabad']],
  'telangana-ground-water-department':['The two connected wings form the department’s Khairatabad office.',['Groundwater Department']],
  'accountant-generals-office':['The office wings enclose a long court off the road to Lakdi-ka-pul.',['AG Office','Accountant General']],
  'chandana-brothers-chikkadpally':['A clothing store in the Chikkadpally shopping district.',['Chandana Brothers Chikkadapally']],
};

export const metroStreetSites:CitySite[]=metroStreetIndex.map(([id,name,,area,use,ids,center,h,angle,span])=>{
  const residential=use==='homes';
  const [fact,aliases]=notes[id]??['',undefined];
  return {id,name,key:('metro-street:'+id) as MetroStreetKey,category:area+' · '+uses[use],center,
    angle,span,lift:h+.2,radius:Math.max(4,span*.72),detailSpan:[55,107],importance:residential?1:2,
    labelSpan:residential?31:67,labelRequiresModel:true,fact,aliases,
    footprintIds:ids,footprintHeights:ids.map(()=>h)};
});
