import type {CitySite} from './city-site-places';
import type {MapPoint} from './transit-data';
import type layout from './blue-metro-plan.json';

// Commercial and civic addresses from the named building survey. Branch and
// institutional references include malabargoldanddiamonds.com, hdfc.bank.in,
// ccmb.res.in/support-facilities/dispensary and ngri.res.in.
type Description=[footprint:string,center:MapPoint,height:number,angle:number,id:string,name:string,category:string,fact:string,aliases?:string[]];
const places:Record<keyof typeof layout,Description>={
  malabar:["7a6e8f18-34fd-4892-ab81-75d9b032a9fd",[807.715,-154.588],1.55,1.65,'malabar-gold-habsiguda','Malabar Gold & Diamonds, Habsiguda','Habsiguda · Jewellery','The showroom faces the metro viaduct south of Habsiguda station.',['Malabar Gold Habsiguda']],
  iict:["0d0d5f3f-5cc5-4da4-9cc2-45fb96f1fc9b",[824.652,-186.442],0.59,-0.766,'iict-ccmb-dispensary','IICT–CCMB Dispensary','Habsiguda · Medical centre','The two CSIR institutes share this clinic for staff, their families, students and project personnel.',['CSIR dispensary Habsiguda','CCMB Dispensary']],
  cghs:["a796a19a-6924-41b6-84fd-54b81c85c2ac",[807.379,-119.783],1.01,-0.923,'cghs-habsiguda','CGHS Dispensary No. 11','Kakatiya Nagar · Medical centre','The health centre is on a residential lane in Kakatiya Nagar.',['CGHS XI Habsiguda','CGHS Kakatiya Nagar']],
  ashray:["740e4a17-2019-4be8-910b-3cbe973ddfe2",[837.857,-113.42],1.48,1.063,'ashray-sri-krishna','Aashray Sri Krishna','Habsiguda · Apartments','A low-rise apartment building in the residential streets to the west of NGRI station.',['Ashray Sri Krishna']],
  imperial:["28aa6014-867d-4689-ba4d-edf473afd737",[827.08,-110.498],1.46,0.585,'imperial-court-habsiguda','Imperial Court','Habsiguda · Apartments','The apartment block stands west of NGRI station, on the Habsiguda side of the Blue Line.',['Imperial Court Apartments']],
  ngri:["ad7c2152-b1f5-44d8-9c22-0ee42344a2aa",[925.64,-69.355],0.5,-0.491,'ngri-dispensary','NGRI Dispensary','Uppal Road · Medical centre','This dispensary serves the National Geophysical Research Institute campus.',['CSIR NGRI Dispensary']],
  hero:["603120b3-9f2a-4cb2-8030-94de23359d1f",[898.806,-67.992],1.86,2.414,'hero-uppal','Hero MotoCorp, Habsiguda','Habsiguda · Motorcycles','The showroom fronts Uppal Road between NGRI and Stadium stations.',['Hero Honda Habsiguda','Hero Uppal Road']],
  amina:["6b1e1bf5-af76-467c-b9b8-0c157b9ca8a5",[964.074,-12.641],1.47,-0.68,'amina-complex-uppal','Amina Complex','Uppal · Shopping','This row of shops stands southeast of Stadium station.',['Ameena Complex Uppal']],
  ghmc:["9a21913d-ac9b-4800-b1f7-8ad51bee5ae7",[1007.117,25.815],0.92,1.614,'ghmc-uppal','GHMC Office, Uppal','Uppal · Municipal office','The municipal office sits northwest of Uppal junction.',['Greater Hyderabad Municipal Corporation Uppal','Uppal Municipal Office']],
  mro:["9ab620f6-f858-4036-834b-0cfd875e5a36",[1018.742,29.604],0.81,0.123,'mro-uppal','Mandal Revenue Office, Uppal','Uppal · Revenue office','The revenue office is reached from the service road north of Uppal junction.',['MRO Uppal','Tahsildar Uppal']],
  hdfc:["752d25ec-63de-464f-98cf-39d0e6a0d22e",[1017.95,67.876],1.87,-2.851,'hdfc-uppal-crossroads','HDFC Bank, Uppal','Uppal · Bank','This branch stands on the east side of the metro line, south of Uppal crossroads.',['HDFC Uppal Cross Roads']],
  canara:["b12facda-3e19-4001-b93b-a5ae0e2ca116",[1014.148,76.481],1.28,-1.872,'canara-uppal','Canara Bank, Uppal','Uppal · Bank','The branch faces the main road between Uppal and Nagole.',['Canara Bank Uppal Road']],
  yamaha:["63d1c1db-c856-457c-b389-b876441e46ae",[1008.026,91.747],0.9,-1.853,'yamaha-uppal','Yamaha, Uppal','Uppal · Motorcycle showroom','The motorcycle showroom is beside a service lane on the east side of Nagole Road.',['Yamaha Uppal Road']],
  apollo:["1408cf0d-ff70-47e7-9601-4c056ad086ba",[1069.023,42.272],1.27,3.138,'apollo-pharmacy-uppal','Apollo Pharmacy, Uppal','Uppal · Pharmacy','The pharmacy occupies a corner on the southern side of the Warangal highway.'],
  icici:["e4961add-e00e-406f-afc9-f92b977fba08",[1080.36,42.035],0.79,3.137,'icici-uppal','ICICI Bank, Uppal','Uppal · Bank','This branch is on the Warangal highway, east of Uppal station.'],
  hotel:["5ce08293-878b-4547-a875-b275cdce67f8",[993.016,140.855],1.82,1.056,'h-square-nagole','H Square','Nagole · Hotel','The hotel occupies an angled corner on the western side of the Nagole metro viaduct.',['OYO Townhouse 151','H Square Nagole']],
  rak:["86e5305a-03d1-43ea-ae20-d0341f478441",[999.939,212.617],0.97,-1.471,'rak-ceramics-nagole','RAK Ceramics, Nagole','Nagole · Tile showroom','The showroom sits among the tile and stone merchants south of Nagole station.'],
  // Central interchanges. Named survey and OpenStreetMap building/amenity pins,
  // checked against the institutional and venue listings where available.
  church:["f4a64fd2-ddb7-42d4-9b10-f629205e3b8f",[560.632,-347.36],1.27,-1.696,"mgjso-mettuguda","Mor Gregorios Jacobite Syrian Orthodox Cathedral","Mettuguda · Church","The cathedral stands just west of Mettuguda metro station.",["MGJSO Church","Mar Gregorios Mettuguda"]],
  sky:["665bbc1e-3d14-4ee2-8c79-4a19803fb572",[570.237,-344.775],1.13,2.338,"hotel-skylab","Hotel Skylab","Mettuguda · Irani café","An Irani chai stop just off the main road at Mettuguda station.",["Skylab Irani Chai Cafe"]],
  mary:["cbf6f5c4-8010-4289-8c98-57f11218a53d",[400.993,-378.138],1.52,1.463,"marys-education-secunderabad","St. Mary’s College of Education","Secunderabad · Teacher training","The college trains teachers in the school district north of Secunderabad Junction.",["St Marys College of Education Secunderabad"]],
  saluja:["3da34973-ba05-4f6b-a4e8-519c7902a501",[403.124,-333.482],1.33,2.509,"saluja-hospital","G. V. Saluja Hospital","Regimental Bazaar · Hospital","The hospital is on the Regimental Bazaar side of Secunderabad Junction.",["GV Saluja Hospital"]],
  kasturi:["b76f9d1f-e247-4774-881b-b242a3d09a61",[436.714,-377.05],1.49,2.694,"kasturi-secunderabad","Kasturi Hospitals","Secunderabad · Hospital","This multispeciality hospital faces the Keyes school area on St John’s Road.",["Kasturi Hospital IVF"]],
  marjaan:["4ae39c14-fc7d-49e1-9852-2f622ed68574",[410.215,-333.994],1.03,-1.198,"marjaan-regimental","Hotel Marjaan","Regimental Bazaar · Restaurant","This restaurant lies between Secunderabad East metro station and the lanes of Regimental Bazaar.",["Marjan Hotel"]],
  tristar:["060fc1ff-06aa-4ef8-893e-b408e31375ba",[303.628,-404.666],3.24,-2.45,"taj-tristar","Taj Tristar","Secunderabad · Hotel","The hotel and its vegetarian restaurants are a short walk from the shops along S. D. Road.",["Taj Tri Star"]],
  belson:["e93aec5c-0237-4f7d-ae06-1efdab3bc6d9",[304.795,-415.461],2.15,-1.742,"belsons-taj-mahal","Belsons Taj Mahal Hotel","Kalasiguda · Hotel","The hotel faces Main Guard Road near Manju Theatre.",["Taj Belson","Belsons Tajmahal"]],
  prashant:["f0e3b250-2930-4af3-9dc4-e70ad65063f5",[356.129,-385.003],1.44,3.027,"prashant-cinema","Prashant Cinema","Shivaji Nagar · Cinema","The cinema stands on Red Cross Road near the Secunderabad Clock Tower.",["Prashanth Theatre Secunderabad"]],
  kamat:["5939d864-bf0c-4347-a504-fb6de8b475ac",[339.54,-399.185],1.15,0.481,"kamat-secunderabad","Kamat Hotel","Secunderabad · Restaurant","A vegetarian restaurant at Alladin Complex on S. D. Road.",["Kamath Hotel Secunderabad","Alladin Complex"]],
  square:["c45e23c1-4d41-48eb-a852-2ad0785856e5",[344.835,-395.599],3.24,2.879,"time-square-secunderabad","Time Square – The Landmark Hotel","Secunderabad · Hotel","The hotel looks out towards the Clock Tower across S. D. Road.",["Time Square Hotel Secunderabad"]],
  baptist:["f91c3419-8d52-4dc2-bc8d-ac706a831a3e",[366.701,-389.75],1.08,-0.071,"centenary-baptist-secunderabad","Centenary Baptist Church","Secunderabad · Church","The Baptist congregation meets just east of the Clock Tower."],
  rio:["a8fccc45-cc72-4cda-a17a-476016495563",[325.411,-395.275],0.74,-0.426,"rio-patny","Rio Café","Patny · Café","A chai and snack stop at Patny crossroads.",["Rio Hotel Secunderabad"]],
  nanking:["f9371d76-957b-40c8-9167-338ccf5291ef",[269.314,-412.489],1,-1.72,"nanking-park-lane","Nanking","Park Lane · Restaurant","This Chinese restaurant is on Park Lane near Paradise Circle.",["Nanking Chinese Restaurant"]],
  police:["849a9ac7-0e66-4fef-9ff8-01e219fedb95",[104.512,-434.424],0.75,-0.216,"begumpet-ps","Begumpet Police Station","Begumpet · Police station","The station is on the north side of the main road near Rasoolpura metro station.",["Begumpet PS"]],
  indus:["00b144a2-d7cb-48f4-8e04-a29fb4b7ec3c",[91.94,-430.043],2.5,3.13,"indusind-begumpet","IndusInd Bank, Begumpet","Begumpet · Bank","The branch and ATM stand west of Rasoolpura metro station."],
  yes:["2de45ff4-5643-40e3-8e18-7d206f6772a1",[111.192,-421.039],2.27,-0.074,"yes-bank-begumpet","YES Bank, Begumpet","Begumpet · Bank","The branch is on the south side of the metro viaduct near Rasoolpura."],
  courts:["6b226174-f46e-4e30-9cbd-0a2de9a583e3",[378.852,-430.023],1.14,3.084,"secunderabad-courts","Secunderabad Civil and Criminal Courts","West Marredpally · Courts","The court complex stands by the road from JBS Parade Ground towards West Marredpally.",["City Civil Courts Secunderabad"]],
  union:["5b98a569-d26b-407e-8e97-3f7919160985",[380.588,-345.839],1.37,-1.034,"union-bank-secunderabad","Union Bank of India, Secunderabad","Secunderabad · Bank","This branch is between the Secunderabad West metro stop and Regimental Bazaar."],
  kapu:["8d1cab63-b56c-4615-a1ff-cdff1c18eb20",[242.324,-380.509],0.77,-0.77,"kapu-sangam","Kapu Sangam","Secunderabad · Function hall","The function hall is on the lane off Mahatma Gandhi Road near Paradise.",["Kapu Sangham"]],
  // Begumpet and Prakash Nagar, then the Green Line south of Secunderabad.
  culinary:["c2a40f53-3a52-43b0-9510-2b9bbe2071db",[-69.4,-353.175],1.51,-0.329,"culinary-academy-of-india","Culinary Academy of India","Uma Nagar · Culinary school","The academy trains chefs on a side street in Uma Nagar near Begumpet station.",["Indian Culinary Academy","CAI Begumpet"]],
  gita:["4c4b6c9b-710e-40c4-a736-60e81eaad29e",[-74.183,-388.32],1.52,-1.896,"gitanjali-primary-begumpet","Gitanjali Primary School","Brahman Wadi · School","The primary school faces Begumpet Road beside Varun Motors. The senior school is on Mayuri Marg."],
  niraj:["a119fafd-d640-49f1-a2c8-835f4f7c983d",[-50.061,-347.984],1.11,-1.771,"niraj-primary-begumpet","Niraj Kindergarten & Primary School","Uma Nagar · School","Niraj Educational Society runs this early years and primary school at 44 Uma Nagar.",["NKPS"]],
  chin:["24281700-7e91-44be-8037-f13be75efb3d",[-56.202,-335.842],1.54,1.313,"chinmaya-vidyalaya-begumpet","Chinmaya Vidyalaya, Begumpet","Kundanbagh · School","The school lies in the leafy streets of Kundanbagh, southeast of Begumpet station."],
  vasan:["c38ad9b6-152b-4536-a090-2251ee96a82c",[12.629,-439.8],1.72,1.435,"vasan-eye-begumpet","Vasan Eye Care, Begumpet","Prakash Nagar · Eye hospital","The eye care centre is on the southern side of the metro viaduct at Prakash Nagar."],
  maxi:["4533d71c-2c21-4c32-830f-b82190f55f33",[16.042,-452.441],2.8,-1.793,"maxivision-begumpet","Maxivision Eye Hospital, Begumpet","Begumpet · Eye hospital","The eye hospital occupies Alladin Mansion on Street No. 3 near Shoppers Stop.",["Alladin Mansion","Maxi Vision Begumpet"]],
  praksbi:["c2bd40e4-d2b3-4513-9db7-3dc532b80aa1",[29.529,-437.976],1.68,2.96,"sbi-old-airport","SBI, Hyderabad Old Airport","Begumpet · Bank","This branch of the State Bank of India is across the main road from the airport side of Begumpet.",["State Bank of India Old Airport"]],
  heart:["26c4cf02-7001-4989-841d-50033dcd3869",[44.155,-433.656],1.62,3.052,"heart-cup-coffee-begumpet","Heart Cup Coffee, Begumpet","Begumpet · Café","The café faces the Begumpet metro viaduct between Prakash Nagar and Rasoolpura.",["HCC Begumpet"]],
  paradise:["5170315c-ca99-4f4e-8a16-a2ac1819da71",[-26.846,-438.062],1.76,-2.83,"paradise-biryani-begumpet","Paradise Biryani, Begumpet","Begumpet · Restaurant","The restaurant is set back from the main road west of Prakash Nagar station.",["Paradise Food Court Begumpet"]],
  bhoiguda:["441b3c5e-02ac-4b8c-bb5e-aa72fe0155fe",[363.983,-248.674],0.78,-3.073,"uphc-bhoiguda","Bhoiguda Urban Primary Health Centre","Bhoiguda · Health centre","The neighbourhood clinic serves Bhoiguda, northwest of Gandhi Hospital station.",["UPHC Bhoiguda","UPHC Bhoiguda Secunderabad"]],
  girls:["9ba4dfd6-586b-4717-acea-fd8ad8d2050a",[374.635,-154.56],1.09,1.67,"govt-girls-musheerabad","Government Girls’ High School, Musheerabad","Zamistanpur · School","The school is on Street No. 7 in Zamistanpur, northeast of Musheerabad station.",["GGHS Musheerabad"]],
  sagar:["22d040c0-72a3-4748-8eff-6428e8d3d9e1",[359.411,-118.95],1.68,-0.439,"sagarlal-musheerabad","Sagarlal Memorial Hospital","Musheerabad · Hospital","The hospital and Matadin Goel Research Centre stand on the road south of Musheerabad station.",["Sagar Lal Memorial Hospital","Matadin Goel Research Centre"]],
  guru:["0b3f2972-61c0-47bd-a7b3-9ee3f2aa0774",[346.959,-117.118],1.49,1.177,"gurunanak-care-musheerabad","Gurunanak CARE Hospitals","Musheerabad · Hospital","The hospital stands along the west side of the main road between Musheerabad and RTC Cross Roads.",["Guru Nanak Care Hospital","CARE Musheerabad"]],
  wesleyM:["8c022963-f98f-4d5c-ac60-8bcd80a7ca02",[358.449,-105.787],1.17,-1.917,"csi-wesley-musheerabad","CSI Wesley Church, Musheerabad","Musheerabad · Church","The church stands back from the main road on the eastern side of the metro corridor.",["Wesley Church Musheerabad"]],
  anjuman:["39108c8c-438c-4778-859a-3e39d7f15d0e",[315.741,-134.883],1.13,3.006,"anjuman-school-bholakpur","Anjuman High School","Bholakpur · School","The school in Bholakpur has both English and Urdu medium sections.",["Anjuman Girls High School"]],
  dangoria:["89f44732-278b-4f84-96de-f61ad4161b09",[347.563,-30.255],1.11,-1.947,"dangoria-rtc","Dangoria Maternity & Nursing Home","RTC Cross Roads · Hospital","The maternity hospital is a short walk northeast of RTC Cross Roads station.",["Dangoria Hospital"]],
  praja:["9bf03783-c6f4-479d-8d3f-dd50ec750f95",[295.898,-25.199],1.55,-1.947,"praja-sai-hospital","Praja Sai Hospital","RTC Cross Roads · Hospital","The hospital lies west of RTC Cross Roads towards Indira Park."],
  mahesh:["1f0ff9c6-8712-43a8-98d7-70de36dc899c",[281.383,50.79],1.58,1.185,"mahesh-hospital-himayatnagar","Mahesh Hospital & Research Foundation","Himayatnagar · Hospital","This hospital is on the Himayatnagar side of Chikkadpally station."],
  avanthi:["0cd6abe4-6ee1-4778-bfe0-cecaf05ad5be",[272.042,50.956],1.55,-0.463,"avanthi-narayanaguda","Avanthi Degree & PG College, Narayanaguda","Narayanaguda · College","This branch of Avanthi College is near the Narayanaguda flyover.",["Avanti Degree College Narayanguda"]],
  sunrise:["f3c78ab5-356e-484d-9ed9-2040712697eb",[256.041,132.92],1.65,3.015,"sunrise-narayanaguda","Sunrise Super Speciality Children’s Hospital","Narayanaguda · Hospital","This children’s hospital is southwest of Narayanaguda station.",["Sunrise Childrens Hospital"]],
  unity:["950f8f69-8956-4636-97d3-ee59238ab7fe",[256.313,97.178],1.61,-1.953,"unity-narayanaguda","Unity Centre for Orthopaedics & Trauma","Narayanaguda · Clinic","The orthopaedic centre sits in the lanes northwest of Narayanaguda station.",["Unity Ortho Narayanguda"]],
  bhavan:["569d81bc-e07b-4878-8f5d-b58700748fdc",[224.371,111.488],1.24,1.998,"bhavans-new-science-college","Bhavan’s New Science College","Narayanaguda · College","Bharatiya Vidya Bhavan runs this college on the western side of Narayanaguda.",["Bhavans New Science College","BNSC Narayanguda"]],
  sweekar:["000a7ace-e3d4-4ef9-97aa-496399a91d3d",[273.376,166.24],1.87,-0.389,"sweekar-kacheguda","Hotel Sweekar","Kacheguda · Restaurant","The vegetarian restaurant is south of Narayanaguda station, towards Kacheguda."],
  fms:["d383b906-a645-4b41-a5df-2201b1fec1b7",[160.247,217.155],1.79,2.933,"fms-dental-koti","FMS Dental Hospital, Koti","Koti · Dental hospital","The Koti branch of FMS Dental is west of Sultan Bazar station."],
  sherton:["4bf57c3d-a4c7-4061-9737-2339fe5079f4",[208.961,265.682],1.61,-0.288,"sherton-koti","Sherton Restaurant","Koti · Restaurant","This restaurant is on Jambagh Road, south of Sultan Bazar station."],
};

export type BlueMetroKey=`blue-metro:${keyof typeof layout}`;
export const blueMetroSites:CitySite[]=(Object.keys(places) as (keyof typeof layout)[]).map(key=>{
  const [footprint,center,height,angle,id,name,category,fact,aliases]=places[key];
  return {key:`blue-metro:${key}`,id,name,category,aliases,fact,angle,center,
    lift:height+.115,span:key==='mary'?15:key==='yamaha'||key==='hero'?5.8:Math.max(7.8,height*3.4+3.5),radius:key==='mary'?8:6,importance:2,
    detailSpan:[64,112],labelRequiresModel:true,labelSpan:78,footprintIds:[footprint],footprintHeights:[height]};
});

export const blueMetroLinks:Record<string,string[]>={
  'begumpet':["culinary-academy-of-india","gitanjali-primary-begumpet","niraj-primary-begumpet","chinmaya-vidyalaya-begumpet"],
  'prakash-nagar':["vasan-eye-begumpet","maxivision-begumpet","sbi-old-airport","heart-cup-coffee-begumpet","paradise-biryani-begumpet"],
  'gandhi-hospital':["uphc-bhoiguda"],
  'musheerabad':["govt-girls-musheerabad","sagarlal-musheerabad","gurunanak-care-musheerabad","csi-wesley-musheerabad","anjuman-school-bholakpur"],
  'rtc-cross-roads':["dangoria-rtc","praja-sai-hospital"],
  'chikkadpally':["mahesh-hospital-himayatnagar","avanthi-narayanaguda"],
  'narayanaguda':["sunrise-narayanaguda","unity-narayanaguda","bhavans-new-science-college","sweekar-kacheguda"],
  'sultan-bazar':["fms-dental-koti","sherton-koti"],
  'osmania-medical-college':['sherton-koti','fms-dental-koti'],
};
