import type { CitySite } from './city-site-places';
import type survey from './central-district-survey.json';

export type CentralDistrictKey=`central-district:${keyof typeof survey}`;
export const centralDistrictSites:CitySite[]=[
  {
    key:'central-district:library',id:'city-central-library-chikkadpally',name:"City Central Library, Chikkadpally",category:"Chikkadpally · Library",
    center:[284.752, 11.021],span:15.71,angle:3.137,lift:1.1,radius:9.7,importance:2,labelSpan:180,
    footprintIds:["e69d5215-a7e9-4b0e-b028-f2ffb138e2a8","f8d1faf4-5729-4f00-bf4a-03f4f1c5fdd4"],footprintHeights:[0.83, 0.04],aliases:["Vattikota Alwar Swamy Memorial City Central Library","City Central Library","Ashok Nagar Library"],
    fact:"The reading rooms stand inside a wooded compound off Ashok Nagar 12th Street. A painted wall of readers and books runs along the street.",
  },
  {
    key:'central-district:transco',id:'vidyut-soudha',name:"Vidyut Soudha",category:"Khairatabad · Electricity offices",
    center:[-74.603, -106.013],span:13.25,angle:2.192,lift:2.76,radius:8.18,importance:3,labelSpan:180,
    footprintIds:["35abe501-a3b2-48d7-8315-3accdf16d209","3bd7158e-4de6-463e-afe0-de8a5b6e6f81"],footprintHeights:[2.49, 0.04],aliases:["TS Transco","TGTRANSCO","TGGENCO","TSGENCO","Vidyuth Soudha"],
    fact:"The TGTRANSCO and TGGENCO roof signs face Khairatabad Road above a line of mature trees.",
  },
  {
    key:'central-district:lic',id:'lic-jeevan-sagar',name:"LIC Jeevan Sagar",category:"Indira Park · Insurance office",
    center:[241.29, -105.83],span:6.54,angle:1.271,lift:1.93,radius:4.04,importance:3,labelSpan:140,
    footprintIds:["973ce80b-be33-4dab-97f5-3a3bf8d2170a"],footprintHeights:[1.66],aliases:["Jeevan Sagar","LIC Indira Park"],
    fact:"The LIC office faces NTR Stadium Road behind a tree-lined fence and a blue awning.",
  },
  {
    key:'central-district:telugu',id:'telugu-university-nampally',name:"Suravaram Prathap Reddy Telugu University",category:"Nampally · University",
    center:[52.225, 108.128],span:11.49,angle:1.678,lift:1.52,radius:7.09,importance:2,labelSpan:170,
    footprintIds:["642a5dce-f222-4d80-977f-38391c0efbe3","0708fdc3-e255-4b18-976a-b818b94529fa","b079761c-b6a2-4b3c-adff-ad9248ebd51e"],footprintHeights:[1.245, 0.04, 0.04],aliases:["Potti Sreeramulu Telugu University","PSTU","Telugu University","Suravaram Pratap Reddy Telugu University"],
    fact:"The Nampally campus of the Telugu university stands beside the Public Gardens. Its former name honours Potti Sreeramulu.",
  },
  {
    key:'central-district:study',id:'tg-study-circle',name:"Telangana SC Study Circle",category:"Banjara Hills · Education",
    center:[-374.652, -159.917],span:6.25,angle:0.938,lift:1.93,radius:3.86,importance:3,labelSpan:138,
    footprintIds:["c947cb87-6b30-4f37-a329-0b6e7aac15d3"],footprintHeights:[1.66],aliases:["Telangana Study Circle","TG Study Circle","TS Study Circle"],
    fact:"The study centre on Road No. 14 has open galleries that turn around a recessed entrance.",
  },
  {
    key:'central-district:rnra',id:'ravi-narayana-reddy-auditorium',name:"Ravi Narayana Reddy Memorial Auditorium",category:"Banjara Hills · Auditorium",
    center:[-461.45, -98.345],span:6.87,angle:-1.832,lift:1.51,radius:4.24,importance:3,labelSpan:142,
    footprintIds:["cee83c20-acae-48f7-bf1a-aa664fcd87ef","7c458406-eb3f-4c7f-bce2-460ad9a1a4af","d5570337-9971-4788-9fff-9663f8681a68"],footprintHeights:[1.24, 0.04, 0.04],aliases:["Ravi Narayana Reddy Auditorium","RN Reddy Auditorium","Ravi Narayan Reddy Hall"],
    fact:"The hall sits among the trees on Road No. 12. Long recessed galleries line its street side.",
  },
  {
    key:'central-district:epfo',id:'bhavishya-nidhi-bhavan',name:"Bhavishya Nidhi Bhavan",category:"Barkatpura · Provident fund office",
    center:[342.535, 129.66],span:7.34,angle:1.174,lift:2.35,radius:4.53,importance:3,labelSpan:145,
    footprintIds:["be241b6b-f819-4151-afbe-280722476f1a","dd51db1e-2b96-4830-b844-e469c761daa8"],footprintHeights:[2.075, 0.04],aliases:["EPFO Barkatpura","Provident Fund Office Hyderabad"],
    fact:"The provident fund office stands behind the tree-lined iron fence on Barkatpura Road.",
  },
  {
    key:'central-district:nursing',id:'aadya-hospital',name:"Aadya Hospital",category:"Basheerbagh · Hospital",
    center:[118.036, -21.215],span:6.71,angle:1.551,lift:2.35,radius:4.14,importance:3,labelSpan:141,
    footprintIds:["a513c0b5-c72d-400e-b311-c44cb623be95"],footprintHeights:[2.075],aliases:["Hyderabad Nursing Home","Aadya Hospitals","Aadya Hospital Basheerbagh"],
    fact:"Formerly Hyderabad Nursing Home, the hospital has a recessed ground-floor entrance with a driveway beside the building.",
  },
  {
    key:'central-district:esra',id:'princess-esra-hospital',name:"Princess Esra Hospital",category:"Shah Ali Banda · Hospital",
    center:[97.4, 540.48],span:12.02,angle:3.223,lift:2.35,radius:7.42,importance:2,labelSpan:174,
    footprintIds:["2bb56450-bd33-437c-af6d-a381036bf90d"],footprintHeights:[2.075],aliases:["Esra Hospital","Princess Esra","Princess Esra Hospitals"],
    fact:"The hospital on the road to Moghalpura has a palm-lined frontage with shaded windows and a covered entrance.",
  },
  {
    key:'central-district:durga',id:'basheerbagh-kanaka-durga',name:"Kanaka Durga Temple, Basheerbagh",category:"Basheerbagh · Temple",
    center:[113.967, 46.0],span:4.36,angle:-2.39,lift:1.4,radius:2.26,importance:3,labelSpan:122,
    footprintIds:["671ca60a-e938-44bd-8cca-e128daf78c37"],footprintHeights:[0.6],aliases:["Basheerbagh Durga Temple","Naga Lakshmi Kanaka Durga Temple","Basheer Bagh Durga Temple"],
    fact:"Look for the tiered pastel gateway and the blue shelter over the temple terrace at the junction.",
  },
  {
    key:'central-district:minar',id:'ek-minar-masjid',name:"Ek Minar Masjid",category:"Nampally · Mosque",
    center:[31.432, 160.507],span:4.7,angle:2.521,lift:2.59,radius:2.15,importance:2,labelSpan:121,
    footprintIds:["79fa7ee9-bb53-4b08-8929-83220daa779f"],footprintHeights:[0.83],aliases:["Ek Minar Mosque","Ek Minar Masjid Nampally"],
    fact:"A single minaret rises above a row of pointed arches and fabric shops along Ek Minar Masjid Road.",
  },
  {
    key:'central-district:press',id:'press-club-hyderabad',name:"Press Club of Hyderabad",category:"Somajiguda · Press club",
    center:[-70.197, -120.461],span:6.45,angle:-3.69,lift:1.1,radius:4.35,importance:3,labelSpan:143,
    footprintIds:["31f97d07-ad73-47b1-b70c-2da26cf0718a","419b248f-f3de-4925-b55c-5bf7e387232b"],footprintHeights:[0.83, 0.04],aliases:["Hyderabad Press Club","Press Club Somajiguda"],
    fact:"The club just off Khairatabad Road has a painted perimeter wall with arched ironwork between trees.",
  },
  {
    key:'central-district:lacones',id:'lacones-ccmb',name:"LaCONES",category:"Attapur · Research institute",
    center:[-395.364, 528.625],span:7.55,angle:0.347,lift:1.1,radius:4.66,importance:3,labelSpan:146,
    footprintIds:["0f537b0b-4779-4318-8cdc-70c6314eba06"],footprintHeights:[0.83],aliases:["Laboratory for the Conservation of Endangered Species","CCMB LaCONES"],
    fact:"The Laboratory for the Conservation of Endangered Species is a research facility of CSIR–CCMB near Nehru Zoological Park.",
  },
  {
    key:'central-district:pingali',id:'pingali-convention-centre',name:"Pingali Venkatarama Reddy Convention Centre",category:"Lower Tank Bund · Convention hall",
    center:[152.089, -76.965],span:6.4,angle:-2.274,lift:1.51,radius:3.95,importance:3,labelSpan:139,
    footprintIds:["5a148d95-af34-4228-a55c-9953a34b9d27","5f162203-778a-4d94-96ee-9ced0521d1d3"],footprintHeights:[1.24, 0.04],aliases:["Pingali Venkataramana Reddy Convention Centre","Pingali Hall","Pingali Venkat Rama Reddy Hall"],
    fact:"This convention hall is set back from Indira Park Road, behind the trees near the filling station.",
  },
  {
    key:'central-district:nirman',id:'nirman-bhavan-koti',name:"Nirman Bhavan, Koti",category:"Koti · Public works office",
    center:[249.069, 210.27],span:6.92,angle:0.124,lift:2.76,radius:4.27,importance:3,labelSpan:142,
    footprintIds:["8b49fda8-51e5-4d68-afad-3ba446b2c7e5"],footprintHeights:[2.49],aliases:["Nirman Bhavan Central Public Works Department","CPWD Koti","Nirman Bhawan"],
    fact:"The Central Public Works Department occupies this compound in Sultan Bazar, near the Koti medical district.",
  },
  {
    key:'central-district:church',id:'centenary-methodist-church',name:"Centenary Methodist Church",category:"Abids · Church",
    center:[75.624, 118.126],span:7.18,angle:3.328,lift:2.03,radius:4.43,importance:3,labelSpan:144,
    footprintIds:["2e39ff00-e93f-4fdf-b6ee-61e91ee7898a"],footprintHeights:[1.18],aliases:["Methodist Church","Centenary Methodist English Church","Methodist Church Abids"],
    fact:"The Methodist church on Chapel Road has a long nave and a rounded apse at its southern end.",
  },
];
