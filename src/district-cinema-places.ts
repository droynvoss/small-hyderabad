import type { CitySite } from './city-site-places';

export type CinemaDistrictKey=`cinema-district:${'tivoli'|'talluri'|'tnr'|'vyjayanthi'|'eeshwar'}`;

export const cinemaDistricts:CitySite[]=[
  {
    key:'cinema-district:tivoli',id:'tivoli-cinemas-secunderabad',name:'Tivoli Cinemas',
    category:'Gunrock Enclave · Cinema',center:[296.33,-480.36],pin:[294.39,-481.12],span:14,angle:-2.26,lift:1.63,
    radius:8,importance:5,detailSpan:[53,119],labelSpan:139,clearTrees:[291.68,-485.48,302.28,-475.94],
    fact:'The Tivoli marquee faces the forecourt at the bend of General Choudhuri Road by the NCC ground in Secunderabad.',
    aliases:['Tivoli Theatre','Tivoli Cinema','Tivoli Talkies','Tivoli Gunrock'],
    footprintIds:['34b92ddf-583b-4115-9a68-3c097395846e'],footprintHeights:[1.49],
  },
  {
    key:'cinema-district:talluri',id:'talluri-theatres-kushaiguda',name:'Talluri Theatres',
    category:'Kushaiguda · Cinema',center:[1140.78,-808.73],pin:[1140.98,-809.15],span:10,angle:.38,lift:1.68,
    radius:5.7,importance:5,detailSpan:[49,101],labelSpan:122,clearTrees:[1137.94,-811.55,1143.99,-805.94],
    fact:'The three-screen cinema in Kushaiguda’s industrial area is shown here with its Talluri frontage before the redevelopment.',
    aliases:['Talluri Theatre','Talluri Multiplex','Talluri ECIL','Talluri Cinema'],
    footprintIds:['79c4a893-4fd6-4fb1-85ba-e54a2f69305d','6293fc24-abd2-4827-a75e-18e4902b83bd'],footprintHeights:[1.58,.36],
  },
  {
    key:'cinema-district:tnr',id:'tnr-north-city-mall',name:'TNR North City Mall',
    category:'Suchitra · Mall and multiplex',center:[132.91,-1091.36],span:16,angle:1.59,polar:1.05,lift:3.85,
    radius:7.8,importance:6,detailSpan:[70,128],labelSpan:143,clearTrees:[128.2,-1096.66,137.62,-1086.14],
    fact:'TNR North City Mall opened near Suchitra Circle in December 2024. The mall brings together shops, a food court and a ten-screen Cinépolis multiplex.',
    aliases:['TNR Northcity Mall & Multiplex','Cinépolis Suchitra','Cinepolis TNR North City','TNR Mall Jeedimetla','TNR North City Mall Cinepolis'],
    footprintIds:['d13b5b9a-ead1-4b63-8e70-52e1e537d511'],
  },
  {
    key:'cinema-district:vyjayanthi',id:'vyjayanthi-cinema',name:'Vyjayanthi Cinema',
    category:'Nacharam · Cinema',center:[927.26,-266.27],span:10,angle:-1.68,polar:1.03,lift:1.86,
    radius:5.8,importance:5,detailSpan:[48,93],labelSpan:112,clearTrees:[923.45,-269.19,930.08,-264.34],
    fact:'Vyjayanthi is a single-screen cinema on the Nacharam–Mallapur road, near the Nacharam bus stop.',
    aliases:['Vijayanthi Theater','Vyjayanthi Cinema A/C 2K','Vyjayanthi Theatre Nacharam','Vijayanti Cinema'],
    footprintIds:['def781da-5b4d-4029-be6c-bd7b7f774315','d4ed1052-4907-4c52-be8c-9cdb0b2f58fa'],
  },
  {
    key:'cinema-district:eeshwar',id:'svc-eeshwar-theatre',name:'SVC Eeshwar Theatre',
    category:'Attapur · Cinema',center:[-397.04,429.58],span:10,angle:2.16,polar:1.06,lift:1.97,
    radius:5,importance:5,detailSpan:[49,93],labelSpan:112,clearTrees:[-398.96,426.41,-394.51,432.97],
    fact:'A red band runs along the side of this single-screen theatre in Krishna Nagar, Attapur. A silver-clad corner marks the entrance.',
    aliases:['SVC Eshwar Theater','Eashwar Theater','Eeshwar Cinema Attapur','Sri Eeshwar Theatre'],
    footprintIds:['708d9a17-f276-424e-b225-d4c5504c3a95'],
  },
];
