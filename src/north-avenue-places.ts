import type { CitySite } from './city-site-places';
import type survey from './north-avenue-survey.json';

export type NorthAvenueKey=`banjara-roadside:na-${keyof typeof survey}`;
export const northAvenueSites:CitySite[]=[
  {
    key:'banjara-roadside:na-exchange',id:'bsnl-exchange-ameerpet',name:'BSNL Telephone Exchange, Ameerpet',
    category:'Ameerpet · Telecom exchange',center:[-228.996,-341.709],span:7.7,angle:0.347,lift:1.79,radius:3.5,importance:3,labelSpan:126,
    footprintIds:['63df99fe-d356-4ba9-a286-a484b9d78103'],footprintHeights:[1.48],aliases:["BSNL Yella Reddy Guda","BSNL Customer Service Centre Ameerpet","BSNL Telephone Exchange"],
    fact:'The Ameerpet exchange is in Yella Reddy Guda, near the metro interchange.',
  },
  {
    key:'banjara-roadside:na-dwaraka',id:'dwaraka-palace-lakdikapul',name:'Hotel Dwaraka Palace',
    category:'Lakdikapul · Hotel',center:[-9.047,-6.646],span:8.5,angle:0.65,lift:2.38,radius:4.49,importance:3,labelSpan:133,
    footprintIds:['5c38c708-161d-4048-9f3c-5b639933a25a'],footprintHeights:[2.07],aliases:["Hotel Dwaraka","Dwaraka Restaurant Lakdi Ka Pul"],
    fact:'The hotel follows the bend in the road at the Lakdikapul junction.',
  },
  {
    key:'banjara-roadside:na-vw',id:'volkswagen-service-jeedimetla',name:'Volkswagen Service, Jeedimetla',
    category:'Jeedimetla · Workshop',center:[157,-1078],span:11,angle:0.22,lift:1.38,radius:11.58,importance:3,labelSpan:179,
    footprintIds:['951cbd38-2606-494e-ad7f-de38149da142'],footprintHeights:[1.07],aliases:["PPS Motors Jeedimetla","Volkswagen Service Suchitra","Volkswagen service stop"],
    fact:'PPS Motors operates this long workshop off Medchal Road in Ramraju Nagar.',
  },
  {
    key:'banjara-roadside:na-nikhil',id:'nikhil-hospitals-srinagar',name:'Nikhil Hospitals, Srinagar Colony',
    category:'Srinagar Colony · Hospital',center:[-296.722,-282.283],span:4.8,angle:0.258,lift:2.45,radius:1.49,importance:3,labelSpan:114,
    footprintIds:['3ee14be2-e037-46c1-83d9-36e70b38e83d'],footprintHeights:[2.14],aliases:["Nikhil Hospital Ameerpet","Nikhil Heart Institute","Nikhil Hospital"],
    fact:'The Srinagar Colony Main Road hospital is in SBH Colony.',
  },
  {
    key:'banjara-roadside:na-mriet',id:'mriet-maisammaguda',name:'Malla Reddy Institute of Engineering and Technology',labelText:'MRIET',
    category:'Maisammaguda · College',center:[-186.13,-1728.401],span:11.5,angle:3.034,lift:2.26,radius:5.17,importance:3,labelSpan:141,
    footprintIds:['db656d0f-f2b4-4057-b5da-cf943136d9f1'],footprintHeights:[1.95],aliases:["MRIET","MR17","Malla Reddy Institute of Engineering & Technology"],
    fact:'The engineering institute opened in 2007 on the Maisammaguda campus.',
  },
  {
    key:'banjara-roadside:na-sib',id:'south-indian-bank-diamond-point',name:'South Indian Bank, Diamond Point',
    category:'Diamond Point · Bank',center:[299.218,-619.302],span:3.8,angle:-0.31,lift:1.17,radius:1.28,importance:3,labelSpan:110,
    footprintIds:['c00da9ea-847c-4470-94d5-c4725f9e8915'],footprintHeights:[0.86],aliases:["SIB Diamond Point","Chai Complex Staff Road","South Indian Bank"],
    fact:'The bank occupies the ground floor of Chai Complex on Staff Road.',
  },
  {
    key:'banjara-roadside:na-ramayya',id:'ramayya-pramila-basheerbagh',name:'Ramayya Pramila Hospital',
    category:'Basheerbagh · Hospital',center:[107.415,2.772],span:5.1,angle:0.172,lift:2.57,radius:1.72,importance:3,labelSpan:115,
    footprintIds:['f3a74b34-6c0a-4bb4-9d98-8420fc7cbc74'],footprintHeights:[2.26],aliases:["Dr Ramayya’s Urology Nephrology Institute","Ramayya Pramila Urology and Laparoscopy Hospital","Dr. Ramayya's Urology Nephrology Institute and Hospital Private Limited"],
    fact:'The urology hospital stands beside the lane to New MLA Quarters.',
  },
  {
    key:'banjara-roadside:na-medwin',id:'medwin-hospital-nampally',name:'Medwin Hospital',
    category:'Nampally · Hospital',center:[73.74,127.077],span:9.2,angle:-1.254,lift:2.85,radius:4.18,importance:3,labelSpan:132,
    footprintIds:['57b721d8-b8b4-4305-91ee-c867528b0891'],footprintHeights:[2.54],aliases:["Raghava Ratna Towers","Medwin Hospitals Abids"],
    fact:'Raghava Ratna Towers, the address of Medwin Hospital, has two wings joined by a narrower central block.',
  },
  {
    key:'banjara-roadside:na-kun',id:'bmw-kun-khairatabad',name:'BMW KUN Exclusive, Khairatabad',
    category:'Khairatabad · Car showroom',center:[-85.205,-130.206],span:6.5,angle:1.992,lift:2.09,radius:2.58,importance:3,labelSpan:121,
    footprintIds:['ae25f4c9-5056-4ac2-ba9b-aeef52d060ab'],footprintHeights:[1.78],aliases:["KUN Exclusive Khairatabad","BMW Khairatabad","Kun Exclusive BMW Showroom"],
    fact:'Two floors of display windows face the main road at the Khairatabad showroom.',
  },
  {
    key:'banjara-roadside:na-parishram',id:'parishram-bhavan',name:'Parishram Bhavan',
    category:'Basheerbagh · Offices',center:[105.206,38.634],span:9.8,angle:0.61,lift:5.15,radius:3.14,importance:3,labelSpan:138,
    footprintIds:['754a0783-3517-490a-9141-37c23b945eaf'],footprintHeights:[4.84],aliases:["Parishrama Bhavan","Parishram Bhawan","TSIIC Basheerbagh"],
    fact:'The tower near New MLA Quarters has housed the state industrial infrastructure corporation.',
  },
  {
    key:'banjara-roadside:na-aayakar',id:'aayakar-bhavan-basheerbagh',name:'Aayakar Bhavan',
    category:'Basheerbagh · Government offices',center:[85.606,37.984],span:9.6,angle:0.728,lift:3.24,radius:3.7,importance:3,labelSpan:133,
    footprintIds:['518ffe5d-daa6-4af6-a45f-9bced6253c1f'],footprintHeights:[2.93],aliases:["Ayakar Bhavan","Income Tax Office Hyderabad"],
    fact:'This long angled block houses offices of the Income Tax Department.',
  },
  {
    key:'banjara-roadside:na-stanley',id:'stanley-college-abids',name:'Stanley College of Engineering and Technology for Women',labelText:'Stanley College',
    category:'Abids · College',center:[92.25,95.54],span:5.5,angle:-2.685,lift:1.65,radius:1.75,importance:3,labelSpan:117,
    footprintIds:['a9ad816a-9a39-47f6-96bf-ce3b2459af69'],footprintHeights:[1.34],aliases:["Stanley College Abids","Stanley College of Engineering & Technology for Women"],
    fact:'The women’s engineering college is on the Methodist campus in Abids.',
  },
  {
    key:'banjara-roadside:na-vijetha',id:'vijetha-supermarket-kompally',name:'Vijetha Supermarket, Kompally',
    category:'Kompally · Supermarket',center:[238.987,-1413.56],span:8.8,angle:1.5,lift:2.2,radius:3.92,importance:3,labelSpan:130,
    footprintIds:['124277a1-ed94-4c3e-abd8-a1112e7d0685'],footprintHeights:[1.89],aliases:["Vijetha Cineplanet","Vijetha Medchal Road","Vijetha Super Market"],
    fact:'The supermarket occupies the ground floor along the Medchal Road shopping strip near Cineplanet.',
  },
  {
    key:'banjara-roadside:na-sbiit',id:'sbiit-banjara-hills',name:'State Bank Institute of Innovation and Technology',labelText:'SBIIT',
    category:'Banjara Hills · Training centre',center:[-284.336,-11.382],span:11,angle:0.83,lift:2.74,radius:6.75,importance:3,labelSpan:151,
    footprintIds:['758c8ae8-2d81-4fc1-9fcd-f709e6df1e51','24bb31a2-f6e4-45a1-b458-25e7957f4528','2bc83446-e62a-4443-8006-b828fabf7c9d','dda37aae-36e0-4970-9cd3-19a49180c9e3','5f914505-b40f-4c12-9854-62f79258c407','1d310e15-3f78-46af-8003-acecc172c873'],footprintHeights:[2.48,.066,2.065,.413,.413,.413],aliases:["Bank Sanchar Bhavan","SBIIT","SBIICM","State Bank Institute of Information and Communication Management"],
    fact:'State Bank of India runs the training institute at Bank Sanchar Bhavan on Road No. 12.',
  },
  {
    key:'banjara-roadside:na-haca',id:'haca-bhavan',name:'HACA Bhavan',
    category:'Saifabad · Offices',center:[56.155,35.137],span:10,angle:0.43,lift:2.87,radius:5.45,importance:3,labelSpan:142,
    footprintIds:['43150047-868b-45a9-a2b1-12ee0840d1f0'],footprintHeights:[2.56],aliases:["Hyderabad Agricultural Co-operative Association","HACA Bhawan"],
    fact:'The Hyderabad Agricultural Co-operative Association has its offices opposite the Public Gardens.',
  },
  {
    key:'banjara-roadside:na-mnj',id:'mnj-institute-oncology',name:'MNJ Institute of Oncology',
    category:'Red Hills · Hospital',center:[-32.206,67.407],span:12.7,angle:0.251,lift:2.68,radius:6.75,importance:3,labelSpan:146,
    footprintIds:['261f31e6-2464-4f16-97b6-79fa89a10d8b'],footprintHeights:[2.37],aliases:["MNJ Cancer Hospital","MNJ Institute of Oncology and Regional Cancer Centre","Mehdi Nawaz Jung Institute of Oncology and Regional Cancer Centre"],
    fact:'The cancer centre in Red Hills takes its name from Mehdi Nawaz Jung.',
  },
];
