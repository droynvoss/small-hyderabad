import type { CitySite } from './city-site-places';
import mahindraFootprints from './mahindra-campus-footprints.json';

export const campusAndAvenueSites:CitySite[]=[
  {
    key:"mahindra",id:"mahindra-university",name:"Mahindra University",category:"Bahadurpally · Campus",
    center:[-319.8,-1843],pin:[-308.94,-1819.37],span:90,angle:-2.44,lift:3.0,radius:55,
    detailSpan:[138,230],importance:4,labelSpan:420,
    clearTrees:[-331.42,-1840.55,-321.69,-1825.10],
    fact:"The Bahadurpally campus includes the original École Centrale engineering school, The Hive residences and a six-lane athletics track around the football pitch.",
    aliases:["Mahindra University Hyderabad","Mahindra École Centrale","The Hive Mahindra University",
      "École Centrale Main Building","Mahindra University Ecole Centrale School of Engineering Main building",
      "Mahindra University academic entrance","Mahindra Main Building"],
    footprintHeights:Object.values(mahindraFootprints),
    footprintIds:Object.keys(mahindraFootprints),
  },
  {
    key:"osmania",id:"osmania-university",name:"Osmania University",category:"Tarnaka · Campus",
    center:[649,-153.5],pin:[652.73,-155.25],span:41,angle:-1.39,lift:4.7,radius:38,
    fact:"The Arts College is the campus landmark. Its granite entrance tower, layered arches and flanking wings face the approach from University Road.",
    aliases:["Osmainia University","Osmania University Hyderabad","OU Arts College","Arts College","Osmania Arts College"],
    footprintHeights:[2.14,1.43,1.01],
    footprintIds:[
      "a550a72d-330f-4f8d-b59c-a51213d8689a","14567f80-c698-4884-a1d0-f6970060b7c2","6a269ddc-d5f9-4c22-88fd-55f1ba7d8708",
    ],
  },
  {
    key:"iiit",id:"iiit-hyderabad",name:"IIIT Hyderabad",category:"Gachibowli · Campus",
    center:[-1240,-460.1],pin:[-1226.21,-446.72],span:82,angle:-0.46,lift:3.1,radius:52,
    detailSpan:[105,171],
    fact:"Research Street runs between academic blocks. Students gather at Tarangini Amphitheatre, the campus canteens, and Felicity Ground.",
    aliases:["IIIT-H","International Institute of Information Technology Hyderabad","Kohli Research Block","Nilgiri","Vindhya",
      "Tarangini Amphitheatre","Tarangini Amphitheater","Felicity Ground","Research Street","IIIT Basketball Court",
      "Vindhya Canteen","Juice Canteen","IIIT Open Air Gym","IIIT Football Ground"],
    footprintHeights:[2.15,1.41,1.23,1.3,2.12,.76,.10,.11,.35,.26,.35,.35,.35],
    footprintIds:[
      "fe27f05b-d77b-4956-9696-0afc74335118","122969e2-2a0d-4ad6-a837-f2bc81812adc","dcc94b30-76d6-44f4-8bc2-465a93ed9517",
      "6b96a2cf-2dda-4952-aed3-9988da314ec6","d688d08d-6770-4652-905e-c6030ad15df1",
      "68488728-0234-49dc-ab0f-b8a04cd44462","7c38ad37-fdd6-4e04-b504-1d0b3b3c5a0d","f7619a56-64e1-4924-b0a3-c5a98bad5057",
      "3260f7bb-ce7f-4092-86eb-e88b3c852d9d","4ad3dd1f-d0a7-4d40-8132-969793682d06","decf0421-560f-4120-a55a-a297d5309f64",
      "6e1d1aac-4969-4928-a3da-62d87e3975aa","2be06ab1-a7b5-4568-b0b9-a9aad212483e",
    ],
  },
  {
    key:"uoh",id:"university-of-hyderabad",name:"University of Hyderabad",category:"Gachibowli · Campus",
    center:[-1392,-613],pin:[-1386.77,-612.42],span:340,angle:.48,lift:2.7,radius:36,
    detailSpan:[108,196],importance:5,labelSpan:1390,
    fact:"The Gachibowli campus links north and south academic clusters through Deccan woodland, granite outcrops and lakes.",
    aliases:["UoH","HCU","Hyderabad Central University","Central University Hyderabad","UoH Administration Building"],
    footprintHeights:[1.4,1.1,0.92],
    footprintIds:[
      "1d152ebd-afd9-4c0b-bc3c-ed8d2b9fe432","6cf705a4-a4ee-471c-826a-5401fbb8771d","1a7f0b9d-fe65-4142-ba91-6ecf34bea004",
    ],
  },
  {
    key:"jntuh",id:"jntuh",name:"Jawaharlal Nehru Technological University Hyderabad",category:"Kukatpally · Campus",
    center:[-773,-1013.4],pin:[-770.98,-1019.21],span:56,angle:2.15,lift:2.85,radius:35,
    fact:"The Kukatpally campus includes the blue-gray Administrative Block, a curved entrance canopy, the library and the School of Information Technology.",
    aliases:["JNTUH","JNTU Hyderabad","JNTU Kukatpally","JNTUH Administrative Block"],
    footprintHeights:[1.5,1.55,1.43,1.25,1.82],
    footprintIds:[
      "ef9f9015-6382-415d-b525-264c14622af7","27bc7777-3aa3-4d72-8f3e-b00da8be7c9e","06f6cd17-a323-462b-8e66-80011804f05d",
      "e41b7afe-6104-4369-a3bf-45fe38ea6ff5","02816574-6313-495e-ae58-cce843605d5d",
    ],
  },
  {
    key:"manuu",id:"manuu",name:"Maulana Azad National Urdu University",category:"Gachibowli · Campus",
    center:[-1096.1,-244.3],pin:[-1100.3,-243.9],span:48,angle:0.97,lift:4.35,radius:31,
    fact:"The administrative building has pale walls, arched glazing and small green domes. The Gachibowli campus also houses lecture halls and the Central Library.",
    aliases:["MANUU","Urdu University Hyderabad","Abul Kalam Azad Urdu University"],
    footprintHeights:[2.12,1.01,1.24],
    footprintIds:[
      "e9883a4e-8769-417a-a494-551e1d879512","617e282e-d3f8-4995-976c-ad6155abded4","91e7b014-8963-492e-9848-8fa092da68da",
    ],
  },
  {
    key:"malla",id:"malla-reddy-university",name:"Malla Reddy University",category:"Maisammaguda · Campus",
    center:[-222.5,-1759],pin:[-225.24,-1754.08],span:45,angle:1.31,lift:2.85,radius:34,
    fact:"The Maisammaguda view shows the main approach and selected academic buildings in the Malla Reddy campus cluster.",
    aliases:["Malla Reddy University Hyderabad","MRUH","Malla Reddy Maisammaguda"],
    footprintHeights:[1.81,1.5,1.69,2.01],
    footprintIds:[
      "2d0b9b44-a866-4dab-adc9-5fb7918bc154","7d15f47f-7688-41d4-903d-de781a62b9fc","85f65f47-67db-41db-9cd4-b4d91059f932",
      "8eff172d-f953-45b6-8a1b-1df1bcd96ac3",
    ],
  },
  {
    key:"bits",id:"bits-hyderabad",name:"BITS Pilani, Hyderabad Campus",category:"Jawahar Nagar · Campus",
    center:[1130.2,-1554],pin:[1131.64,-1557.34],span:63,angle:2.4,lift:3.25,radius:47,
    fact:"The red-and-cream academic buildings surround landscaped courts. This view includes the library and the auditorium.",
    aliases:["BITS Hyderabad","BITS Pilani Hyderabad","BPHC","BITS Hyderabad Library"],
    footprintHeights:[1.62,1.25,1.76,0.94],
    footprintIds:[
      "4e2d1a2c-6e9c-4975-8d53-e3dfacb6b84f","4cb50723-4388-4198-9f28-54dd75b11968","126361c5-efa2-4e1d-8618-3fb637675868",
      "2e469509-b239-4948-ab28-ed60f286c383",
    ],
  },
  {
    key:"anurag",id:"anurag-university",name:"Anurag University",category:"Venkatapur · Campus",
    center:[2031.1,-164.2],pin:[2029.18,-167.33],span:53,angle:0.51,lift:2.85,radius:32,
    fact:"Along the central campus drive, the A Block entrance has a broad white portico. Other engineering blocks line the courts behind it.",
    aliases:["Anurag University Hyderabad","Anurag Ghatkesar","CVSR","Anurag A Block"],
    footprintHeights:[1.66,1.66,1.42,1.37,1.43,1.47],
    footprintIds:[
      "3b20a0e6-2866-4caf-8d06-6afcdc8545f0","911f6d92-102e-4fb2-a953-233372a56455","731db828-d4cd-4430-9510-6cebf2c6f536",
      "f2486296-91a4-474e-a336-5f01ac6ff318","71ccc65a-15ab-46f0-9002-a650f9d25da5","b1d24c97-1a7f-4dee-bb79-f2c36a70c85f",
    ],
  },
  {
    key:"concu",id:"concu-sainikpuri",name:"Conçu Sainikpuri",category:"Bakery Line · Café",
    center:[853.93,-900.77],pin:[853.93,-900.77],span:14,angle:2.23,lift:1.13,radius:5,
    fact:"Tall glazing, terracotta screens and bamboo frame the Bakery Line café’s entry and outdoor seating.",
    aliases:["Concu Sainikpuri","Conçu Bakery Line","Concu"],
    footprintHeights:[0.78],
    footprintIds:[
      "69d06f8a-8761-4a20-aaa4-059659e8ab67",
    ],
  },
  {
    key:"bakers",id:"fifth-avenue-bakers",name:"5th Avenue Bakers",category:"Sainikpuri · Bakery",
    center:[825.295,-918.72],pin:[825.295,-918.72],span:14,angle:2.2,lift:1.13,radius:5,
    fact:"The longtime bakery faces the junction with 5th Avenue. A broad red fascia and warm tile frame its storefront.",
    aliases:["Fifth Avenue Bakery","5th Avenue Bakery","Fifth Avenue Bakers"],
    footprintHeights:[0.75],
    footprintIds:[
      "9869c7cd-ca26-4a22-ad16-6ec19d00c97c",
    ],
  },
 ];
