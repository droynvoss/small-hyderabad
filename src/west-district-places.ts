import type { CitySite } from './city-site-places';
import type survey from './west-district-survey.json';

export type WestDistrictKey=`jubilee-venue:wd-${keyof typeof survey}`;

const places={
  kode:{
    id:'kode-venkatadri-sports-complex',name:'Kode Venkatadri Chowdary Sports Complex',category:'Bachupally · Sports hall',
    center:[-844.957,-1510.118],angle:1.429,span:7.5,radius:3.28,lift:1.45,
    footprintIds:["4a726b61-008f-448c-bc7f-1a2f727167dc"],footprintHeights:[1.18],aliases:["VNR Sports Complex","Kode Venkatadri Chowdhary Sports Complex"],
    fact:'VNR VJIET opened this indoor sports complex in 2005 beside its outdoor playing fields.',
  },
  sleep:{
    id:'sleep-company-shaikpet',name:'The Sleep Company, Shaikpet',category:'Shaikpet · Furniture',
    center:[-614.655,3.1],angle:-0.312,span:6.5,radius:2.81,lift:2.08,
    footprintIds:["faa1376a-cafc-4319-95e2-f29e84e6fd7e"],footprintHeights:[1.81],aliases:["Sleep Company Tolichowki","The sleep company"],
    fact:'The showroom occupies a ground-floor bay in Liberty Plaza between GIVA and the cult store on Old Mumbai Highway.',
  },
  pulla:{
    id:'pulla-reddy-kukatpally',name:'G. Pulla Reddy Sweets, Kukatpally',category:'Kukatpally · Sweet shop',
    center:[-619.391,-969.331],angle:-0.295,span:9.4,radius:4.1,lift:1.75,
    footprintIds:["d4302b78-e213-446d-a1ea-418e95de7ad4"],footprintHeights:[1.48],aliases:["G Pulla Reddy Pure Ghee Sweets","PullaReddy Sweets"],
    fact:'The Kukatpally branch of the sweet shop faces the Mumbai Highway shopping strip.',
  },
  nara:{
    id:'ramanujan-bhavan-madhapur',name:'Narayana Junior College, Ramanujan Bhavan',category:'Madhapur · Junior college',
    center:[-825.422,-550.084],angle:0.114,span:5.3,radius:1.61,lift:2.49,
    footprintIds:["06a6e161-a5cc-40c2-88b7-72e1de18111d"],footprintHeights:[2.22],aliases:["Ramanujan Bhavan Block 2","Narayana Junior College-Ramanujan Bhavan"],
    fact:'Ramanujan Bhavan is in the lanes of Ayyappa Society, north of the HITEC City office district.',
  },
  griet:{
    id:'griet-it-block',name:'GRIET IT Block',category:'Bachupally · Engineering college',
    center:[-1036.675,-1284.134],angle:1.736,span:10.3,radius:4.47,lift:2.2,
    footprintIds:["6c94297e-484f-4787-98b8-bc414c05e430"],footprintHeights:[1.93],aliases:["Gokaraju Rangaraju Institute of Engineering and Technology IT Block"],
    fact:'Two open courtyards bring daylight into the Information Technology block on the Gokaraju Rangaraju campus.',
  },
  grcp:{
    id:'grcp-bachupally',name:'Gokaraju Rangaraju College of Pharmacy',category:'Bachupally · Pharmacy college',
    center:[-1021.059,-1285.819],angle:-1.41,span:11.9,radius:5.16,lift:2.21,
    footprintIds:["7e4de923-10dc-47c9-a5a1-1ebda5a9e4a5"],footprintHeights:[1.94],aliases:["GRCP"],
    fact:'The pharmacy college shares the Gokaraju Rangaraju campus with the engineering institute to its west.',
  },
  bomma:{
    id:'bommarillu-family-restaurant',name:'Bommarillu Family Restaurant',category:'Miyapur · Restaurant',
    center:[-1080.315,-1014.815],angle:3.246,span:4,radius:1.74,lift:1.31,
    footprintIds:["48331407-a123-4250-99e6-867d17b48cd5"],footprintHeights:[1.04],aliases:["Bommarillu Function Hall","Bommarillu Restaurant"],
    fact:'The family restaurant and its function hall share a yellow entrance sign in Miyapur.',
  },
  bvrit:{
    id:'bvrit-hyderabad-women',name:'BVRIT Hyderabad College of Engineering for Women',category:'Bachupally · Engineering college',
    center:[-1010.021,-1351.353],angle:-0.68,span:7.8,radius:3.4,lift:2.29,
    footprintIds:["a0ca53d2-0e1b-4ecb-92dd-b8e3b17f30c2"],footprintHeights:[2.02],aliases:["BVRITH","BVRIT Hyderabad"],
    fact:'The college stands on the road from Nizampet to Bachupally. It is part of the Sri Vishnu Educational Society.',
  },
  paaka:{
    id:'paaka-tellapur',name:'Paaka Organic Cafe',category:'Tellapur · Cafe',
    center:[-1785.094,-765.88],angle:0.517,span:6.8,radius:2.95,lift:0.96,
    footprintIds:["c1ea6147-3a62-49d7-a164-6fe4a601ce6d"],footprintHeights:[0.69],aliases:["Paaka Cafe"],
    fact:'Long communal tables sit under the trees at this cafe on the Nallagandla to Tellapur road.',
  },
  monginis:{
    id:'monginis-madinaguda',name:'Monginis Cake Shop, Madinaguda',category:'Madinaguda · Bakery',
    center:[-1242.553,-1002.059],angle:.225,span:4,radius:1.57,lift:1.29,
    footprintIds:["a03b414b-3ebd-4562-b312-5e422cbbbb87"],footprintHeights:[1.02],aliases:["Monginis Madinaguda","Monginis Cake Shop"],
    fact:'The corner bakery sits just off the Mumbai Highway in Madinaguda.',
  },
  trishul:{
    id:'hotel-trishul-grand-madhapur',name:'Hotel Trishul Grand',category:'Madhapur · Hotel',
    center:[-774.629,-396.165],angle:-2.978,span:7.4,radius:3.22,lift:2.59,
    footprintIds:["6da32706-5949-4606-b9ef-3baa57dd0989"],footprintHeights:[2.32],aliases:["Trishul Grand Madhapur","Trishul Grand"],
    fact:'The hotel occupies a narrow plot near the main road through Madhapur.',
  },
  ramraj:{
    id:'ramraj-cotton-madhapur',name:'Ramraj Cotton, Madhapur',category:'Madhapur · Clothing',
    center:[-741.86,-393.45],angle:.73,span:4.53,radius:2.17,lift:2.71,
    footprintIds:["00c24876-c5e0-4ccd-ba23-c4cf1ebb2bb5"],footprintHeights:[2.462],aliases:["Ramraj Cotton Linen","Ramraj cloth stores","Roman Island Madhapur"],
    fact:'Ramraj and Roman Island share a raised shopfront at metro pillar C1717 in Madhapur.',
  },
  pru:{
    id:'icici-prudential-mutual-fund-madhapur',name:'ICICI Prudential Mutual Fund, Madhapur',category:'Madhapur · Finance',
    center:[-752.018,-397.378],angle:.55,span:3.36,radius:1.91,lift:1.64,
    footprintIds:["dfe07499-ef86-40cf-90b4-829abbe0c671"],footprintHeights:[1.37],aliases:["ICICI Prudential AMC Madhapur"],
    fact:'The office faces Hitech City Road below the salon and study-abroad offices.',
  },
  pharmacy:{
    id:'shadan-pharmacy-peerancheru',name:'Shadan College of Pharmacy',category:'Peerancheru · Pharmacy college',
    center:[-966.47,562.865],angle:1.551,span:7.6,radius:3.32,lift:1.85,
    footprintIds:["4765ffc6-e200-4c0e-bcae-51d78297fbe6","4369aeec-ebcc-4e68-a451-81ef276edfde"],footprintHeights:[1.58,0.084],aliases:["SCOP"],
    fact:'Founded in 1994, the pharmacy college is north of the engineering block on the Shadan campus.',
  },
  shadan:{
    id:'shadan-engineering-peerancheru',name:'Shadan College of Engineering and Technology',category:'Peerancheru · Engineering college',
    center:[-958.018,572.092],angle:2.116,span:14.5,radius:6.32,lift:2.3,
    footprintIds:["ec34a1c2-4d68-42d5-bc1f-2c6fb5515e20"],footprintHeights:[2.03],aliases:["SCET","Shadan College of Engineering"],
    fact:'Two courtyards flank the central rotunda of the engineering block on Himayat Sagar Road.',
  },
  lush:{
    id:'lush-cafe-by-the-lake',name:'Lush Cafe by the Lake',category:'Jubilee Hills · Cafe',
    center:[-775.335,-350.057],angle:-0.48,span:4,radius:1.55,lift:1.24,
    footprintIds:["bc8e7d65-4fc0-4cc6-ab19-b8eebff98354"],footprintHeights:[0.97],aliases:["Lush Cafe","Lush Cafe | By the Lake"],
    fact:'The rooftop terrace looks out toward the water at Durgam Cheruvu.',
  },
  fddi:{
    id:'fddi-hyderabad',name:'Footwear Design and Development Institute',category:'Raidurgam · Design institute',
    center:[-808.903,-156.948],angle:2.668,span:14.7,radius:6.41,lift:1.94,
    footprintIds:["97313b8b-1054-4e65-a393-77a75f07e876"],footprintHeights:[1.67],aliases:["FDDI, An Institue of National Importance, Ministry of Commerce & Industry, Government of India","FDDI Hyderabad","FDDI"],
    fact:'The Hyderabad campus of FDDI is in the LIDCAP complex near H.S. Darga on Gachibowli Road.',
  },
  hdfc:{
    id:'hdfc-training-college-jubilee-hills',name:'HDFC Bank Staff Training College',category:'Jubilee Hills · Training centre',
    center:[-504.158,-276.275],angle:0.756,span:4.7,radius:2.03,lift:1.64,
    footprintIds:["387bfa42-328f-40d2-8199-fa1d3eb4d101"],footprintHeights:[1.37],aliases:["HDFC Training Centre Jubilee Hills"],
    fact:'The bank runs its staff training college on Road No. 13 in Jubilee Hills.',
  },
  vij:{
    id:'vijetha-nallagandla',name:'Vijetha Supermarket, Nallagandla',category:'Nallagandla · Supermarket',
    center:[-1657.951,-750.179],angle:1.719,span:8.5,radius:3.69,lift:.84,
    footprintIds:["20def918-d0fe-4a45-95d3-5a7437766c19","3a53a3ae-5361-480e-9817-7c064e3a43b1"],footprintHeights:[0.57,0.081],aliases:["Vijetha","Vijetha Super Market Nallagandla"],
    fact:'The supermarket faces the main road beside Ratnadeep in Nallagandla.',
  },
  ratna:{
    id:'ratnadeep-nallagandla',name:'Ratnadeep, Nallagandla',category:'Nallagandla · Supermarket',
    center:[-1658.09,-753.848],angle:1.709,span:7.8,radius:3.39,lift:.84,
    footprintIds:["8125a72d-69ef-4149-9710-d1dcea2ac91f"],footprintHeights:[0.57],aliases:["Ratnadeep","Ratnadeep Super Market Nallagandla"],
    fact:'The grocery store occupies the northern part of the shopping block beside Vijetha.',
  },
  nara2:{
    id:'narayana-college-jai-hind',name:'Narayana College, Jai Hind Gandhi Road',category:'Madhapur · Junior college',
    center:[-822.265,-487.043],angle:2.175,span:5.4,radius:2.35,lift:2.13,
    footprintIds:["008eab92-b12a-433f-91c4-824373fbc8f0"],footprintHeights:[1.86],aliases:["Narayana College Madhapur","Narayana college"],
    fact:'The college is on the stretch of Jai Hind Gandhi Road south of Ayyappa Society.',
  },
  nsr:{
    id:'nsr-impulse-pragathi-nagar',name:'NSR Impulse Junior College',category:'Pragathi Nagar · Junior college',
    center:[-771.035,-1400.322],angle:.79,span:4.3,radius:1.68,lift:1.66,
    footprintIds:["e9ef5b7b-e26a-4017-a4b1-db23b48b81cb"],footprintHeights:[1.39],aliases:["NSR Impulse Knowledge Park"],
    fact:'The Pragathi Nagar campus offers intermediate courses and coaching for entrance examinations.',
  },
  canteen:{
    id:'griet-canteen',name:'GRIET College Canteen',category:'Bachupally · Canteen',
    center:[-1044.39,-1284.022],angle:-0.412,span:7.2,radius:3.13,lift:1.05,
    footprintIds:["8f35b0e3-5432-450c-a72a-4897afa85f55"],footprintHeights:[0.78],aliases:["GRIET Cafeteria"],
    fact:'The campus canteen is west of the Information Technology block at GRIET.',
  },
  chait:{
    id:'sri-chaitanya-miyapur',name:'Sri Chaitanya Junior College, Miyapur',category:'Miyapur · Junior college',
    center:[-1009.964,-936.002],angle:.25,span:11.95,radius:6.15,lift:2.64,
    footprintIds:["caac0789-53be-4561-a0e0-83eab2f53460"],footprintHeights:[2.37],aliases:["Sri Chaitanya Junior College","Sri Chaitanya Miyapur"],
    fact:'A service lane runs along the southern side of the college building near Miyapur.',
  },
  aradhana:{
    id:'aradhana-college-kismatpur',name:'Aradhana College of Education',category:'Kismatpur · College',
    center:[-737.3,778.446],angle:-2.21,span:5.1,radius:2.29,lift:1.62,
    footprintIds:["998d1e0b-fefb-447c-8890-f7e1bec25f39"],footprintHeights:[1.35],aliases:["Aradhana BEd College"],
    fact:'The teacher training college is in Kismatpur, southwest of the city.',
  },
  shub:{
    id:'shubhakara-bachupally',name:'Shubhakara Multi Speciality Hospital',category:'Bachupally · Hospital',
    center:[-1086.589,-1578.103],angle:1.878,span:4.7,radius:1.91,lift:2.23,
    footprintIds:["1ee634d5-d9ba-46ed-bc59-dd5d96aa39e4"],footprintHeights:[1.96],aliases:["Shubhakara Hospital Bachupally"],
    fact:'The hospital faces Mallampet Main Road opposite Darbar Restaurant.',
  },
  honda:{
    id:'pride-honda-gachibowli-workshop',name:'Pride Honda Service, Gachibowli',category:'Gachibowli · Car workshop',
    center:[-1190.328,-48.092],angle:3.056,span:10.4,radius:4.51,lift:1.4,
    footprintIds:["ac72ce61-a9da-4eca-a638-5dc6d50dfd2d"],footprintHeights:[1.13],aliases:["Pride Honda Workshop Gachibowli","Honda Servicing"],
    fact:'The Gachibowli workshop has a row of covered vehicle bays along the service lane.',
  },
  asian:{
    id:'asian-jyothi-rc-puram',name:'Asian Jyothi Cinema',category:'Ramachandrapuram · Cinema',
    center:[-1621.792,-1088.764],angle:-1.07,span:7.9,radius:3.61,lift:1.28,
    footprintIds:['8cf09ff6-0b29-461e-94e7-e60703ff7a4c'],footprintHeights:[1.01],aliases:["Asian Jyothi RC Puram","Jyothi Theatre BHEL","Asian jyothi"],
    fact:'This single-screen cinema serves the BHEL and Ramachandrapuram neighbourhoods.',
  },
  wharf:{
    id:'fishermans-wharf-hyderabad',name:'The Fisherman’s Wharf',category:'Financial District · Restaurant',
    center:[-1415.18,-67.669],angle:2.734,span:6.3,radius:2.88,lift:1.21,
    footprintIds:['c9e3fbbd-0653-432f-9888-6b1bd787e146'],footprintHeights:[0.94],aliases:["Fishermans Wharf","Fisherman’s Wharf Gachibowli","The Fisherman's Wharf"],
    fact:'The orange walls, tiled roofs and lanterns of the restaurant draw on the architecture of Goa.',
  },
  grill:{
    id:'t-grill-financial-district',name:'T Grill',category:'Financial District · Restaurant',
    center:[-1404.675,-108.39],angle:1.67,span:4.8,radius:2.18,lift:0.75,
    footprintIds:['f964b8f5-cbce-45d0-9122-da955d13b17b'],footprintHeights:[0.483],aliases:["T-Grill","T Grill Gachibowli"],
    fact:'The outdoor dining area has thatched shelters and a patio of stone squares separated by grass.',
  },
  genpact:{
    id:'genpact-hafeezpet',name:'Genpact, Hafeezpet',category:'Hafeezpet · Offices',
    center:[-1127.951,-891.646],angle:2.539,span:18.9,radius:8.58,lift:6.75,
    footprintIds:['438bbc8d-5334-40c4-a43f-83027747ec34'],footprintHeights:[6.48],aliases:["Genpact Hafizpet","Phoenix Trivium","Genpact"],
    fact:'The Phoenix Trivium office campus stands beside the road over the railway at Hafeezpet.',
  },
  skoda:{
    id:'pps-skoda-kothaguda',name:'PPS Škoda Showroom, Kothaguda',category:'Kondapur · Car showroom',
    center:[-1045.928,-595.586],angle:2.97,span:5.74,radius:2.76,lift:2.39,
    footprintIds:['465cae3b-4f9f-481b-9fd0-d0298c8573a1'],footprintHeights:[2.14],aliases:["PPS Skoda Kondapur","Lorven Tiara","PPS Skoda","Awfis Lorven Tiara"],
    fact:'PPS Škoda displays its cars behind the street-level glass of Lorven Tiara. Awfis occupies the four floors above the showroom.',
  },
  police:{
    id:'cyberabad-police-commissionerate',name:'Cyberabad Police Commissionerate',category:'Gachibowli · Police headquarters',
    center:[-1009.357,-289.242],angle:-0.463,span:10.3,radius:4.7,lift:2.05,
    footprintIds:['38eecce4-bf55-4e2c-bfce-f7b639dcf957'],footprintHeights:[1.78],aliases:["Cyberabad Commissioner Office","Cyberabad CP Office","Commissioner of Police, Cyberabad"],
    fact:'The commissionerate is on Old Mumbai Highway in Gachibowli.',
  },
  svk:{
    id:'sundarayya-vignana-kendram-gachibowli',name:'Sundarayya Vignana Kendram, Gachibowli',category:'Gachibowli · Cultural centre',
    center:[-1111.751,-343.27],angle:-3.019,span:8.2,radius:3.72,lift:2.22,
    footprintIds:['a604afe5-d501-4fa1-8f28-0068b5d7a0b9'],footprintHeights:[1.95],aliases:["SVK Gachibowli","Sundaraiah Vignana Kendram Gachibowli","sundarayya vignana kendram"],
    fact:'The Greenlands Colony branch has a colonnaded entrance with broad steps and a ramp.',
  },
  vjim:{
    id:'vjim-bachupally',name:'Vignana Jyothi Institute of Management',category:'Bachupally · Management institute',
    center:[-841.454,-1516.524],angle:1.108,span:8.9,radius:4.04,lift:2.21,
    footprintIds:['d0da082f-4430-4513-9de6-6ac155fb34b3'],footprintHeights:[1.94],aliases:["VJIM Hyderabad","VJIM Bachupally"],
    fact:'The curved academic building stands just north of the indoor sports complex at Vignana Jyothi Nagar.',
  },
  chaitanya:{
    id:'chaitanya-food-court-kphb',name:'Chaitanya Food Court',category:'Kukatpally · Restaurant',
    center:[-789.916,-892.164],angle:-1.883,span:4,radius:1.56,lift:1.26,
    footprintIds:['b4f2d4db-0e13-4d27-aa3a-dd0a0cc77827'],footprintHeights:[0.992],aliases:["Chaitanyas Food Court","Chaitanya Food Court Kukatpally"],
    fact:'The restaurant and takeaway counters are a short walk from Nexus Hyderabad in KPHB.',
  },
  spring:{
    id:'91springboard-kavuri-hills',name:'91springboard, Kavuri Hills',category:'Kavuri Hills · Coworking',
    center:[-708.346,-397.573],angle:2.253,span:4.2,radius:1.9,lift:2.08,
    footprintIds:['54b20e77-9dd9-49a4-9c96-b2f22eabc195'],footprintHeights:[1.81],aliases:["91 Springboard Kavuri Hills","91springboard Jubilee Ridge","91Springboard"],
    fact:'The coworking space sits behind Hotel Jubilee Ridge in the first phase of Kavuri Hills.',
  },
  vishal:{
    id:'vishal-mega-mart-attapur',name:'Vishal Mega Mart, Attapur',category:'Upperpally · Department store',
    center:[-482.463,579.159],angle:-2.298,span:6.8,radius:3.08,lift:2.47,
    footprintIds:['b7a45f97-1cfb-4dde-9be1-e163e9a273f2'],footprintHeights:[2.2],aliases:["Vishal Mega Mart Upperpally","Vishal Mega Mart"],
    fact:'The store is on Inner Ring Road near pillar 188 of the PV Narasimha Rao Expressway.',
  },
  bajaj:{
    id:'bajaj-electronics-pragathi-nagar',name:'Bajaj Electronics, Pragathi Nagar',category:'Pragathi Nagar · Electronics',
    center:[-752.405,-1458.72],angle:-1.455,span:6.2,radius:2.83,lift:1.8,
    footprintIds:['7732c4cd-6131-4ca0-98d8-cb01f68fac8b'],footprintHeights:[1.53],aliases:["Bajaj Electronics Pragati Nagar","Bajaj Electronics Bachupally","Bajaj electronics"],
    fact:'This branch of the electronics chain is on the road through Pragathi Nagar in Bachupally.',
  },
  nri:{
    id:'nri-junior-college-bachupally',name:'NRI Junior College, Bachupally',category:'Bachupally · Junior college',
    center:[-1061.095,-1440.575],angle:1.667,span:6.5,radius:2.97,lift:2.46,
    footprintIds:['b02e87ad-9987-4e1d-94aa-a726cbe301f5'],footprintHeights:[2.19],aliases:["NRI College Bachupally","NRI Junior College"],
    fact:'The junior college occupies a narrow plot facing the main road through Bachupally.',
  },
  cgg:{
    id:'cgg-e-development-jubilee-hills',name:'Centre for Good Governance, E-Development Cell',category:'Jubilee Hills · Public offices',
    center:[-578.421,-420.936],angle:2.549,span:4,radius:1.72,lift:1.23,
    footprintIds:['5498bf9e-170e-4b1d-a4f2-1a41d9453b7a'],footprintHeights:[0.958],aliases:["CGG Jubilee Hills","CGG E Development","Centre for Good Governance, E-Development cell"],
    fact:'The centre has offices on the Dr. MCR Human Resource Development Institute campus in Jubilee Hills.',
  },
  med:{
    id:'medplus-nallagandla',name:'MedPlus, Nallagandla',category:'Nallagandla · Pharmacy',
    center:[-1651.121,-697.26],angle:1.30,span:4.6,radius:2.09,lift:2.09,
    footprintIds:['b169e398-b3a2-4b04-b8aa-9e64fa0d40ed'],footprintHeights:[1.806],aliases:["MedPlus Nallagandla Main Road","MedPlus","MedPlus Diagnostics Nallagandla"],
    fact:'The green cross marks the pharmacy entrance beneath the red MedPlus Diagnostics frontage on Nallagandla Road.',
  },
} satisfies Record<keyof typeof survey,Pick<CitySite,'id'|'name'|'category'|'center'|'angle'|'span'|'radius'|'lift'|'footprintIds'|'footprintHeights'|'aliases'|'fact'>>;

export const westDistrictSites:CitySite[]=(Object.keys(places) as (keyof typeof places)[]).map(key=>({
  ...places[key],key:`jubilee-venue:wd-${key}`,importance:2,labelSpan:104,detailSpan:[45,90],labelRequiresModel:false,
}));
