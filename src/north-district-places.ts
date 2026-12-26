import type { CitySite } from './city-site-places';
import type survey from './north-district-survey.json';

export type NorthDistrictKey=`banjara-roadside:nd-${keyof typeof survey}`;
export const northDistrictSites:CitySite[]=[
  {
    key:'banjara-roadside:nd-vijaya',id:'vijaya-diagnostic-yousufguda',name:"Vijaya Diagnostic Centre, Yousufguda",
    category:"Yousufguda · Diagnostics",center:[-332.286,-352.754],span:4.5,angle:-0.783,lift:2.11,radius:1.34,importance:3,labelSpan:134,
    footprintIds:['35e87d92-3ea0-4925-9c31-8e3359b321c0'],footprintHeights:[1.85],aliases:["Vijaya Diagnostic Center","Vijaya Diagnostics Madhura Nagar","Vijaya Diagnostic Center Yousufguda"],
    fact:"The Yousufguda branch provides imaging and laboratory services on the main road through Madhura Nagar.",
  },
  {
    key:'banjara-roadside:nd-ratna',id:'ratnadeep-yousufguda',name:"Ratnadeep, Yousufguda",
    category:"Yousufguda · Supermarket",center:[-330.39,-352.46],span:3.9,angle:-1.16,lift:2.14,radius:1.65,importance:3,labelSpan:134,
    footprintIds:['e5316bc3-d7fd-4069-96b2-ff592fbbbe58'],footprintHeights:[1.88],aliases:["Rathnadeep Supermarket","Ratnadeep Madhura Nagar"],
    fact:"This neighbourhood supermarket stands beside the diagnostic centre on Yousufguda Main Road.",
  },
  {
    key:'banjara-roadside:nd-moksh',id:'moksh-banquets-necklace-road',name:"Moksh Banquets",
    category:"Karbala Maidan · Banquet hall",center:[235.638,-274.622],span:4.9,angle:-1.367,lift:1.5,radius:1.93,importance:3,labelSpan:137,
    footprintIds:['2d3b84dd-8ee6-4e45-ac86-9745fabdaabf'],footprintHeights:[1.24],aliases:["Moksh Banquet Hall","Moksh Necklace Road"],
    fact:"The banquet halls face Necklace Road near Karbala Maidan on the Secunderabad side of Hussain Sagar.",
  },
  {
    key:'banjara-roadside:nd-yatri',id:'yatri-niwas-secunderabad',name:"Yatri Nivas",
    category:"Secunderabad · Hotel",center:[201.727,-419.48],span:8.9,angle:-2.977,lift:1.75,radius:3.62,importance:3,labelSpan:163,
    footprintIds:['b796cb08-9b5b-44d0-8af7-7af0b58575f5'],footprintHeights:[1.49],aliases:["Yatri Niwas","Pincode Yatri Nivas","Yatrinivas"],
    fact:"The hotel stands just off Sardar Patel Road beside the Zoroastrian Club.",
  },
  {
    key:'banjara-roadside:nd-grace',id:'grace-community-baptist-church',name:"Grace Community Baptist Church",
    category:"Sikh Village · Church",center:[256.583,-642.03],span:5.0,angle:-1.584,lift:1.98,radius:1.98,importance:3,labelSpan:138,
    footprintIds:['716b8589-8995-4623-bfa3-42a86c6e53b9'],footprintHeights:[1.17],aliases:["GCBC","Grace Baptist Church"],
    fact:"Arched windows and a cross on a raised tower distinguish this church in Sikh Village.",
  },
  {
    key:'banjara-roadside:nd-gurdwara',id:'gurudwara-saheb-ameerpet',name:"Gurudwara Saheb, Ameerpet",
    category:"Ameerpet · Gurdwara",center:[-178.756,-343.173],span:8.5,angle:-1.632,lift:2.08,radius:3.46,importance:3,labelSpan:160,
    footprintIds:['3a50f6c6-669d-411b-a55c-ee3582ae47a7'],footprintHeights:[1.27],aliases:["Gurudwara","Gurdwara Sahib Ameerpet","Gurudwara Ameerpet"],
    fact:"The white prayer hall and arched entrance stand on the road through Ameerpet.",
  },
  {
    key:'banjara-roadside:nd-emri',id:'emri-green-health-services',name:"EMRI Green Health Services",
    category:"Devar Yamjal · Emergency services",center:[355.839,-1869.563],span:10.96,angle:-1.675,lift:1.68,radius:5.64,importance:3,labelSpan:193,
    footprintIds:['3c138f90-e237-438e-a4cf-267b5122bfaf'],footprintHeights:[1.42],aliases:["EMRI Green Health Services (108) Formerly GVKEMRI","GVK EMRI","108 Emergency Response Centre","Emergency Management and Research Institute"],
    fact:"The institute at Devar Yamjal supports the 108 ambulance network and trains emergency medical personnel.",
  },
  {
    key:'banjara-roadside:nd-speech',id:'ayjnishd-secunderabad',name:"Ali Yavar Jung National Institute, Southern Regional Centre",
    category:"Bowenpally · Rehabilitation institute",center:[260.411,-710.436],span:7.9,angle:2.815,lift:1.53,radius:3.24,importance:3,labelSpan:156,
    footprintIds:['642dcfd5-7a2d-4982-99a9-745dd0ea5090'],footprintHeights:[1.27],aliases:["Southern Regional Centre of Ali Yavar Jung National Institute for the Hearing Handicapped (AYJNIHH)","AYJNISHD","AYJNIHH","Ali Yavar Jung National Institute of Speech and Hearing Disabilities"],
    fact:"The regional centre offers hearing assessment, speech therapy and professional training.",
  },
  {
    key:'banjara-roadside:nd-books',id:'himalaya-book-world-sr-nagar',name:"Himalaya Book World, SR Nagar",
    category:"SR Nagar · Bookshop",center:[-215.082,-410.721],span:5.2,angle:-2.29,lift:1.91,radius:2.01,importance:3,labelSpan:139,
    footprintIds:['6a8194af-5443-4fb9-bb03-b0570c331661'],footprintHeights:[1.65],aliases:["Himalaya Book World, SR Nagar, Ameerpet, Hyderabad","Himalaya Book Store","Himalaya Books Sanjeeva Reddy Nagar"],
    fact:"The bookshop sits below Kiran Gastro and Liver Clinic in a grey building with an arched glass bay.",
  },
  {
    key:'banjara-roadside:nd-club',id:'zoroastrian-club-secunderabad',name:"Zoroastrian Club",
    category:"Secunderabad · Community hall",center:[196.133,-417.76],span:7.4,angle:2.981,lift:1.23,radius:3.05,importance:3,labelSpan:153,
    footprintIds:['1fec1cff-b1c5-4679-a79d-3b56a617d85d'],footprintHeights:[0.97],aliases:["Zoorastrian Club","Zoroastrian Club Function Hall"],
    fact:"The club and its function hall sit back from Sardar Patel Road near Yatri Nivas.",
  },
  {
    key:'banjara-roadside:nd-andrews',id:'st-andrews-church-secunderabad',name:"St. Andrew’s Church, Secunderabad",
    category:"Secunderabad · Church",center:[357.025,-438.808],span:6.1,angle:-0.057,lift:1.87,radius:2.47,importance:3,labelSpan:145,
    footprintIds:['51608ae5-4433-44b1-a5c6-cc9daf63142b'],footprintHeights:[1.06],aliases:["St. Andrew's Church Secunderbad","St Andrews Orthodox Syrian Church","St Andrew Church JBS"],
    fact:"The Orthodox Syrian congregation meets in this church near Jubilee Bus Station.",
  },
  {
    key:'banjara-roadside:nd-sweekaar',id:'sweekaar-upkaar',name:"Sweekaar Upkaar",
    category:"Secunderabad · Rehabilitation centre",center:[329.553,-461.145],span:6.32,angle:.48,lift:1.87,radius:3.3,importance:3,labelSpan:160,
    footprintIds:['32f01d25-5198-4869-a486-d3a3526eb0b0'],footprintHeights:[1.61],aliases:["Sweekar Upkar","Sweekaar Academy of Rehabilitation Sciences"],
    fact:"Sweekaar combines rehabilitation services and specialist training on its Secunderabad campus.",
  },
  {
    key:'banjara-roadside:nd-chai',id:'catholic-health-association-india',name:"Catholic Health Association of India",
    category:"Gunrock Enclave · Health association",center:[302.281,-616.527],span:5.5,angle:-0.559,lift:1.55,radius:2.2,importance:3,labelSpan:141,
    footprintIds:['248967b4-0adc-45b2-b122-dff8cab0f1d6'],footprintHeights:[1.29],aliases:["CHAI India","CHAI Headquarters"],
    fact:"The association coordinates a national network of health institutions from its offices on Staff Road.",
  },
  {
    key:'banjara-roadside:nd-passport',id:'regional-passport-office-secunderabad',name:"Regional Passport Office, Hyderabad",
    category:"Secunderabad · Government office",center:[352.745,-381.785],span:13.5,angle:-.082,lift:2.67,radius:7.0,importance:3,labelSpan:226,
    footprintIds:['a8686129-39a4-4044-8496-44a457823e22'],footprintHeights:[2.41],aliases:["Regional Passport Office","RPO Hyderabad","Regional Passport Office Secunderabad","Passport Office SP Road"],
    fact:"The Ministry of External Affairs operates its regional passport office on the Secunderabad stretch of Sardar Patel Road.",
  },
  {
    key:'banjara-roadside:nd-chest',id:'government-chest-hospital-erragadda',name:"Government General and Chest Hospital",
    category:"Erragadda · Hospital",center:[-321.099,-448.195],span:12.5,angle:-1.188,lift:1.3,radius:5.23,importance:3,labelSpan:186,
    footprintIds:['804fd3d0-81d7-425c-8f8f-d8b565ab4415'],footprintHeights:[1.04],aliases:["Govt Chest Hospital","Erragadda Chest Hospital","Government General and Chest Hospital"],
    fact:"The public hospital specialises in respiratory care on the Erragadda medical campus.",
  },
  {
    key:'banjara-roadside:nd-brkr',id:'brkr-ayurvedic-college',name:"Dr. BRKR Government Ayurvedic College",
    category:"Erragadda · Medical college",center:[-322.907,-482.337],span:5.9,angle:2.742,lift:1.57,radius:2.33,importance:3,labelSpan:143,
    footprintIds:['36aef0d5-8015-4ab5-a2d1-2e58e98c3f54'],footprintHeights:[1.31],aliases:["Ayurvedic College","Ayurvedic College Erragadda","BRKR Ayurveda College"],
    fact:"The college teaches Ayurveda in the medical district around Erragadda.",
  },
  {
    key:'banjara-roadside:nd-parsi',id:'parsi-dharamshala-secunderabad',name:"Parsi Dharamshala",
    category:"Secunderabad · Guest house",center:[235.494,-392.426],span:6.85,angle:-.8,lift:1.01,radius:4.25,importance:3,labelSpan:171,
    footprintIds:['f7f1406f-33ba-4756-9c57-b5db1cc8e29c'],footprintHeights:[0.747],aliases:["Bai Pirojbai Edulji Chenai Parsi Dharamshala","Parsi Dharamsala"],
    fact:"The Bai Pirojbai Edulji Chenai Dharamshala has welcomed Parsi travellers since 1889.",
  },
  {
    key:'banjara-roadside:nd-siddh',id:'siddh-convention-kompally',name:"Siddh Convention",
    category:"Kompally · Convention centre",center:[145.69,-1432.563],span:9.8,angle:1.134,lift:1.44,radius:11.5,importance:3,labelSpan:221,
    footprintIds:['ea2e01ab-924f-4bfa-be4f-3b95d5c9a077'],footprintHeights:[1.18],aliases:["Siddh Convention Center","Siddh Convention Centre Kompally"],
    fact:"Wide glazed doors open from the convention hall onto a large event lawn in Kompally.",
  },
  {
    key:'banjara-roadside:nd-iic',id:'iic-technologies-banjara-hills',name:"IIC Technologies",
    category:"Banjara Hills · Geospatial technology",center:[-220.2,-231.673],span:5.2,angle:1.483,lift:1.94,radius:2.0,importance:3,labelSpan:139,
    footprintIds:['951fbe2f-a198-42c5-9ed1-ea1a01ea8ce2'],footprintHeights:[1.68],aliases:["IIC Technologies Pvt. Ltd.","IIC Technologies Private Limited","IIC Road No 3"],
    fact:"The geospatial technology company has its Hyderabad office on Road No. 3 in Banjara Hills.",
  },
  {
    key:'banjara-roadside:nd-khoja',id:'khoja-jamatkhana-secunderabad',name:"Khoja Jamatkhana",
    category:"Secunderabad · Prayer hall",center:[194.055,-400.515],span:6.1,angle:1.303,lift:1.43,radius:2.46,importance:3,labelSpan:145,
    footprintIds:['736fced3-df7c-4617-9134-ad1e6b143389'],footprintHeights:[1.17],aliases:["Shia Imami Ismaili Khoja Jamatkhana","Ismaili Jamatkhana"],
    fact:"This is a gathering and prayer space for the Shia Imami Ismaili community near Paradise.",
  },
  {
    key:'banjara-roadside:nd-vora',id:'vora-towers-yousufguda',name:"Vora Towers",
    category:"Madhura Nagar · Apartments",center:[-309.795,-354.484],span:10.9,angle:0.056,lift:3.32,radius:4.25,importance:3,labelSpan:176,
    footprintIds:['21826a18-65fc-4d84-b8a2-1babbb49a197'],footprintHeights:[3.06],aliases:["Sanvi Vora Towers","Vora Towers Yousufguda"],
    fact:"The apartment building stands near Madhura Nagar Metro station on Yousufguda Main Road.",
  },
  {
    key:'banjara-roadside:nd-state',id:'telangana-state-guesthouse',name:"Telangana State Guesthouse",
    category:"Greenlands · Government guest house",center:[-107.795,-296.785],span:7.8,angle:-2.973,lift:0.95,radius:3.27,importance:3,labelSpan:156,
    footprintIds:['4a9184e3-8425-4ee5-ae51-fdca2c93ae25'],footprintHeights:[0.69],aliases:["State Guest House Begumpet","Telangana State Guest House"],
    fact:"This former residential wing of the Chief Minister’s Camp Office stands near Greenlands Circle.",
  },
  {
    key:'banjara-roadside:nd-mithona',id:'mithona-towers-tata-projects',name:"Mithona Towers I",
    category:"Secunderabad · Office building",center:[227.136,-400.381],span:9.2,angle:-0.146,lift:1.89,radius:3.72,importance:3,labelSpan:165,
    footprintIds:['2e57a55e-678a-4697-af1a-21bfe119431a'],footprintHeights:[1.63],aliases:["Tata Projects Ltd","Tata Projects","Mithona Towers 1","Mithona Towers Prenderghast Road"],
    fact:"Tata Projects has an office in Mithona Towers I on Prenderghast Road.",
  },
  {
    key:'banjara-roadside:nd-agro',id:'agromech-sanath-nagar',name:"Agromech Industries",
    category:"Sanath Nagar · Kitchenware",center:[-208.075,-592.375],span:7.1,angle:-1.478,lift:1.32,radius:2.91,importance:3,labelSpan:151,
    footprintIds:['8bb620cd-2606-4e9c-ad9d-0d9f1473f144'],footprintHeights:[1.06],aliases:["Agromech Sanathnagar","Agromech Home Store"],
    fact:"Agromech supplies kitchenware and catering equipment from the Sanath Nagar Industrial Estate.",
  },
  {
    key:'banjara-roadside:nd-mujtaba',id:'mujtaba-grills-sikh-village',name:"Mujtaba Grills",
    category:"Sikh Village · Restaurant",center:[325.638,-581.699],span:4.28,angle:-3.29,lift:1.22,radius:1.91,importance:3,labelSpan:136,
    footprintIds:['ef2b5971-4120-4b1b-9d4b-ad0f21fc1a13'],footprintHeights:[0.96],aliases:["Mujtaba Grills Karkhana","Mujtaba Grills Shawarma"],
    fact:"The grills and shawarma restaurant stands on Staff Road near Karkhana.",
  },
  {
    key:'banjara-roadside:nd-nrsc',id:'nrsc-outreach-jeedimetla',name:"NRSC Outreach Facility",
    category:"Jeedimetla · Space education",center:[-213.593,-1304.097],span:10.9,angle:0.472,lift:1.7,radius:4.48,importance:3,labelSpan:176,
    footprintIds:['b2483d11-d9ac-456a-83f8-863f01b02b00'],footprintHeights:[1.44],aliases:["ISRO Outreach","National Remote Sensing Centre Jeedimetla","NRSC Jeedimetla"],
    fact:"The National Remote Sensing Centre uses its Jeedimetla campus for public outreach and training in space applications.",
  },
  {
    key:'banjara-roadside:nd-milestone',id:'milestone-kandlakoya',name:"Milestone Kandlakoya",
    category:"Kandlakoya · Retail complex",center:[290.642,-2082.739],span:10.3,angle:1.283,lift:2.49,radius:4.1,importance:3,labelSpan:172,
    footprintIds:['4f0563ef-e392-4455-82c8-5f2bc9bcf778'],footprintHeights:[2.23],aliases:["Milestone Commercial Building Kandlakoya","Milestone Kandlakoi"],
    fact:"The retail complex has five commercial levels and two basement levels beside NH 44 near the Outer Ring Road.",
  },
  {
    key:'banjara-roadside:nd-naresh',id:'naresh-it-ameerpet',name:"Naresh i Technologies",
    category:"Ameerpet · Training institute",center:[-131.483,-370.106],span:5.5,angle:1.373,lift:2.23,radius:2.08,importance:3,labelSpan:141,
    footprintIds:['ccf51d97-7fd4-42f2-a2c6-96e02f5443fb'],footprintHeights:[1.97],aliases:["Naresh IT","Naresh i Technologies Durga Bhavani Plaza","Durga Bhavani Plaza"],
    fact:"The Ameerpet branch teaches software courses in Durga Bhavani Plaza opposite Asian Satyam Mall.",
  },
];
