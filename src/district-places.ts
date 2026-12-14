import type { CitySite } from './city-site-places';
import type { Building } from './region';
import type { MapPoint } from './transit-data';
import metadata from './district-site-data.json';

export type DistrictKey = `district:${string}`;
type DistrictSiteData = {pin:MapPoint;parts:{id?:string;at:MapPoint;h?:number;p?:MapPoint[]}[];treeBounds?:CitySite['clearTrees']};
const districtSiteData=metadata as unknown as Record<string,DistrictSiteData>;

type Finish = 'glass'|'frames'|'bands'|'stone'|'cafe'|'village'|'heritage'|'shopfront'|'mall';
export type DistrictProfile = {
  site: CitySite;
  finish: Finish;
  sign: string;
  colors: [wall: string, trim: string, glass: string, accent: string];
  floors: number;
};

type Entry = [id:string, neighbourhood:string, name:string, sign:string, floors:number, finish:Finish,
  look:DistrictProfile['colors'], fact:string, aliases?:string[], angle?:number, span?:number];

const limestone:DistrictProfile['colors']=['#ded7c2','#aaa898','#62828e','#276963'];
const pearl:DistrictProfile['colors']=['#dbdcd4','#aebdbb','#578596','#245e79'];
const grey:DistrictProfile['colors']=['#c6c4b5','#e6e5d9','#496e80','#275c78'];
const white:DistrictProfile['colors']=['#d9ddd5','#eff0e5','#618895','#247471'];
const buff:DistrictProfile['colors']=['#c7b89e','#e2d6bd','#79939a','#32726f'];
const rainbow:DistrictProfile['colors']=['#ddd8c7','#c1c4b9','#6b8a92','#846793'];
const deepBlue:DistrictProfile['colors']=['#b9c1bc','#cad4cd','#52819a','#323d68'];
const cafe:DistrictProfile['colors']=['#d4bf9f','#eee0ba','#557279','#57725d'];

const entries:Entry[] = [
  ['kims-secunderabad','Minister Road','KIMS Hospitals, Secunderabad','KIMS',12,'bands',pearl,
    'The KIMS flagship is on Minister Road near the north shore of Hussain Sagar. It includes the group’s heart and lung transplant programme.',['Krishna Institute of Medical Sciences','KIMS Minister Road']],
  ['kims-kondapur','Kondapur Main Road','KIMS Hospitals, Kondapur','KIMS',10,'glass',white,
    'KIMS moved the Kondapur unit to a larger glass-fronted hospital in 2026. The building carries the KIMS, Cuddles and Renova names.',['New KIMS Kondapur','KIMS Kondapur New Facility'],1.06,23],
  ['kims-sunshine-begumpet','Prakash Nagar','KIMS–Sunshine Hospitals, Begumpet','KIMS SUNSHINE',12,'glass',deepBlue,
    'Sunshine moved to this new Begumpet building in 2024. Its entrance is beside Jamia Masjid and Metro pillar C1327.',['Sunshine Hospital Begumpet','KIMS Sunshine Prakash Nagar'],1.92,23],
  ['kims-gachibowli','Chitrapuri Colony','KIMS Hospitals, Gachibowli','KIMS',8,'frames',limestone,
    'This hospital, formerly Sunshine Gachibowli, is on Dargah Road by Chitrapuri Colony.',['Sunshine Hospital Gachibowli','KIMS Prashant Hills']],
  ['kims-kompally','Brundavan Colony','KIMS Hospitals, Kompally','KIMS',6,'bands',grey,
    'KIMS lists this Kompally unit in the Ruby Block at Prajay Apartments, off the Medchal road.'],
  ['kims-arete-hitec','Biodiversity Junction','KIMS–Arete Hospital, HITEC City','KIMS ARETE',9,'glass',grey,
    'The former Arete hospital occupies BN Tech Square next to DSR First, across from Biodiversity Park.',['Arete Hospitals','BN Tech Square']],
  ['aig-gachibowli','Mindspace Road','AIG Hospitals, Gachibowli','AIG',15,'glass',pearl,
    'AIG opened its multispecialty flagship on Mindspace Road in 2018. The group grew out of the Asian Institute of Gastroenterology in Somajiguda.',['AIG Gachibowli','AIG Main Hospital'],.83,43],
  ['aig-banjara-hills','Road No. 1','AIG Hospitals, Banjara Hills','AIG',10,'glass',deepBlue,
    'AIG added this branch in 2025 on Road No. 1, beside City Center Mall and across from Taj Krishna.',['AIG Banjara','AIG City Centre Mall'],1.04,19],
  ['city-centre-mall','Road No. 1','City Centre Mall','CITY CENTER',6,'mall',grey,
    'City Centre Mall sits at the bend of Banjara Hills Road No. 1 beside AIG. Its street frontage has a tall central sign panel and a row of projecting glass bays.',['City Center Mall','City Centre Banjara Hills'],.79,26],
  ['aig-somajiguda','Erramanzil','Asian Institute of Gastroenterology, Somajiguda','AIG',6,'bands',limestone,
    'The original Asian Institute of Gastroenterology opened in Somajiguda in 1994. It remains the group’s digestive health centre on Red Rose Café Lane.',['AIG Somajiguda','Old AIG Hospital','Asian Gastro Hospital']],
  ['lvpei-banjara-hills','Banjara Hills','L V Prasad Eye Institute','LVPEI',5,'stone',buff,
    'The Kallam Anji Reddy Campus opened in 1987 on land donated by the Prasad family. It is LVPEI’s flagship referral, research and teaching campus.',['LV Prasad Eye Institute','L. V. Prasad Eye Institute','LVPEI','Kallam Anji Reddy Campus'],.88,33],
  ['lvpei-kismatpur','Kismatpur','L V Prasad Eye Institute, Kismatpur','LVPEI',3,'stone',buff,
    'The Gullapalli Pratibha Rao Campus houses the institute’s rural eye care training and education programmes.',['LVPEI Kismatpur','Gullapalli Pratibha Rao Campus']],
  ['lvpei-kondapur','Kondapur','L V Prasad Eye Institute, Lahoti Eye Centre','LVPEI',21,'frames',buff,
    'The Lahoti Eye Centre is LVPEI’s city clinic in Kondapur. Its entrance is at the base of a multi-use building.',['LVPEI Kondapur','Lahoti Eye Centre']],
  ['lvpei-alwal','Temple Alwal Road','L V Prasad Eye Institute, Alwal','LVPEI',3,'frames',limestone,
    'LVPEI opened the Sai Life Sciences Eye Centre in Swarajya Arcade in 2021. The eye centre serves the Alwal area.',['Sai Life Sciences Eye Centre','LVPEI Alwal']],
  ['medicover-hitec-city','Patrika Nagar','Medicover Hospitals, HITEC City','MEDICOVER',8,'bands',white,
    'Medicover’s HITEC City hospital brings together inpatient, outpatient and robotic surgery buildings in HUDA Techno Enclave.',['MaxCure Hospital','Medicover IPD Building','Medicover OPD Building','Medicover Robotic Center','Medicover Madhapur'],.83,29],
  ['medicover-cancer-institute','HUDA Techno Enclave','Medicover Cancer Institute','MEDICOVER',6,'glass',white,
    'The cancer institute is part of Medicover’s HITEC City campus beside Cyber Gateway. It brings oncology, radiotherapy and related services together.',['Medicover Oncology Block','MCI Hyderabad']],
  ['medicover-women-child','Jubilee Enclave','Medicover Woman & Child Hospital','MEDICOVER',6,'frames',pearl,
    'Medicover’s maternity and children’s hospital is by the HITEX arch on the north side of Shilparamam.',['Medicover Women and Child','Medicover HITEX']],
  ['medicover-chandanagar','BHEL Circle','Medicover Hospitals, Chandanagar','MEDICOVER',5,'bands',white,
    'The Chandanagar unit is on the Mumbai Highway opposite Gandemma Temple near BHEL Circle.',['Medicover BHEL','Medicover Ramachandrapuram']],
  ['medicover-begumpet','Uma Nagar','Medicover Hospitals, Begumpet','MEDICOVER',6,'frames',pearl,
    'The former VINN Hospital faces Begumpet Metro station on Railway Station Road. Medicover’s Begumpet unit has a published 150-bed accreditation.',['VINN Hospital','Medicover Uma Nagar']],
  ['medicover-secunderabad','Sarojini Devi Road','Medicover Hospitals, Secunderabad','MEDICOVER HOSPITALS',9,'glass',pearl,
    'Medicover opened this 300-bed hospital in 2025 on the site of the former Sangeet Theatre.',['Medicover SD Road','Medicover Paradise','Sangeet Theatre'],2.77,23],
  ['medicover-secretariat','Saifabad','Sarovar Complex, Secretariat Road','SAROVAR',5,'bands',limestone,
    'Sarovar Complex has been listed as the Secretariat Road location of MaxCure, later Medicover. The building stands on the Saifabad side of the Secretariat.',['Medicover Secretariat','MaxCure Secretariat','Sarovar Complex']],
  ['medicover-financial-district','Nanakramguda','Medicover Hospitals, Financial District','MEDICOVER',24,'glass',deepBlue,
    'This 24-storey hospital opened in March 2026 on Myscape Road next to District One. Medicover’s directory also lists it under Kokapet.',['Medicover Kokapet','Medicover Nanakramguda']],
  ['rainbow-banjara-hills','Banjara Hills','Rainbow Children’s Hospital, Banjara Hills','RAINBOW',7,'frames',rainbow,
    'Rainbow opened its first children’s hospital in 1999 on Banjara Hills Road No. 2. It remains the group’s flagship Hyderabad campus.',['Rainbow Road No 2','Rainbow Flagship'],-.17],
  ['rainbow-heart-institute','Banjara Hills','Rainbow Children’s Heart Institute','RAINBOW',7,'bands',pearl,
    'The standalone children’s heart institute opened in 2019 on Banjara Hills Road No. 10.',['Rainbow RCHI','Rainbow Road No 10']],
  ['rainbow-financial-district','Nanakramguda','Rainbow Children’s Hospital, Financial District','RAINBOW',16,'glass',deepBlue,
    'The Nanakramguda hospital opened in 2023. It houses paediatrics and Rainbow’s BirthRight maternity services.',['Rainbow Nanakramguda','Rainbow Financial District'],.60,30],
  ['rainbow-karkhana','Karkhana','Rainbow Children’s Hospital, Secunderabad','RAINBOW',6,'frames',pearl,
    'This branch is on Police Station Main Road in Karkhana. The Secunderabad unit is also associated with Rainbow’s earlier Vikrampuri location.',['Rainbow Karkhana','Rainbow Vikrampuri']],
  ['rainbow-hyder-nagar','Hyder Nagar','Rainbow Children’s Hospital, Hyder Nagar','RAINBOW',6,'bands',rainbow,
    'The Hyder Nagar unit opened in 2014. Its entrance faces the Mumbai Highway near Kukatpally.',['Rainbow Hydernagar','Rainbow Kukatpally']],
  ['rainbow-lb-nagar','Mansoorabad','Rainbow Children’s Hospital, LB Nagar','RAINBOW',6,'bands',rainbow,
    'The LB Nagar branch opened in 2016 in Saraswathi Nagar Colony, Mansoorabad.',['Rainbow LB Nagar','Rainbow Mansoorabad']],
  ['rainbow-himayatnagar','Himayatnagar','Rainbow Children’s Hospital, Himayatnagar','RAINBOW',7,'glass',pearl,
    'The Himayatnagar unit occupies a mid-rise on Old MLA Quarters Road, near the Café Niloufer café.',['Rainbow Hyderguda','Rainbow Himayat Nagar']],
  ['rainbow-kondapur','Whitefields','Rainbow Children’s Hospital, Kondapur OP','RAINBOW',5,'frames',limestone,
    'This Rainbow outpatient centre is on Whitefield Road opposite CII Kondapur, in the network’s long-standing HITEC City catchment.',['Rainbow Kondapur','Rainbow Whitefields']],
  ['yashoda-secunderabad','Alexander Road','Yashoda Hospitals, Secunderabad','YASHODA',10,'bands',grey,
    'The Secunderabad hospital faces Alexander Road near Parade Ground Metro station.',['Yashoda Alexander Road','Yashoda Parade Ground']],
  ['yashoda-somajiguda','Raj Bhavan Road','Yashoda Hospitals, Somajiguda','YASHODA',10,'frames',pearl,
    'Yashoda’s Somajiguda campus is off Raj Bhavan Road, between Erramanzil and the west side of Hussain Sagar.',['Yashoda Raj Bhavan Road'],1.02,20],
  ['yashoda-malakpet','Nalgonda Crossroads','Yashoda Hospitals, Malakpet','YASHODA',8,'bands',pearl,
    'This branch is on Nalgonda Crossroads near New Market Metro station. Its inpatient and outpatient blocks sit close together.',['Yashoda New Market','Yashoda Nalgonda X Roads'],-2.34,20],
  ['yashoda-hitec-city','Kothaguda','Yashoda Hospitals, HITEC City','YASHODA',19,'glass',deepBlue,
    'Yashoda’s Kothaguda campus faces the road from HITEC City to JNTU. The hospital groups its wards and specialist units around a broad podium.',['Yashoda Kothaguda','Yashoda Hospital Hitech City'],.83,45],
  ['ncl-pearl','East Maredpally','NCL Pearl','NCL PEARL',8,'glass',grey,
    'NCL Pearl is on S D Road near Sangeet Circle, opposite Hyderabad Bhawan. The street façade has a curved blue-glass corner and a tall sign panel for NCL and Nagarjuna Cement.',['NCL Pearl Sangeet','NCL Pearl Secunderabad'],-.39,15],
  ['sainikpuri-post-office','Defence Colony','Sainikpuri Post Office','INDIA POST',1,'stone',buff,
    'The neighbourhood post office sits by the Sai Baba Temple in Defence Colony, near the north end of the Sainikpuri market streets.',['Sainikpuri SO','Defence Colony Post Office'],.80,12],
  ['osmania-general-hospital','Afzal Gunj','Osmania General Hospital, Heritage Building','OSMANIA',3,'heritage',buff,
    'Vincent Esch designed the granite and brick hospital on the Musi waterfront. Its Indo-Saracenic ward blocks and domed central tower date to the Nizam-era rebuilding of Hyderabad.',['Osmania General Hospital','OGH','Osmania Heritage Block'],2.53,41],
  ['shilparamam-madhapur','HITEC City','Shilparamam','SHILPARAMAM',1,'village',buff,
    'Madhapur’s original arts and crafts village includes a market, a Rural Museum, granite formations in the Rock Museum, and ponds. The neighbouring Shilpakala Vedika auditorium has its own close-up.',['Shilparamam Madhapur','Shilparamam Craft Village','Rural Museum','Rock Museum Shilparamam','Shilparamam HITEC City'],.76,69],
  ['niloufer-lakdikapul','Bazaar Ghat','Café Niloufer, Lakdikapul','NILOUFER',2,'cafe',buff,
    'The original tea shop opened in 1978 near Niloufer Hospital. It became known for Hyderabadi chai and Osmania biscuits.',['Original Cafe Niloufer','Niloufer Bazaar Ghat'],.82,12],
  ['niloufer-red-hills','Red Hills Road','Café Niloufer, Red Hills','NILOUFER',4,'cafe',cafe,
    'The Red Hills Road café and bakery is a short walk from the original shop near Niloufer Hospital.',['Cafe 4.40','Niloufer Cafe and Bakers'],.77,12],
  ['niloufer-banjara-hills','Road No. 12','Café Niloufer Premium Lounge','NILOUFER',5,'cafe',deepBlue,
    'The Premium Lounge occupies part of the Divine Banjara building on Road No. 12.',['Cafe Niloufer Banjara Hills','Niloufer Premium Banjara Hills'],.66,15],
  ['niloufer-himayatnagar','Old MLA Quarters Road','Café Niloufer, Himayatnagar','NILOUFER',3,'cafe',cafe,
    'This café sits on Old MLA Quarters Road in Hyderguda, near the Rainbow Himayatnagar branch.',['Cafe Niloufer Hyderguda','Niloufer Himayat Nagar'],.66,11],
  ['niloufer-hitec-city','Knowledge City','Café Niloufer, HITEC City','NILOUFER',2,'shopfront',deepBlue,
    'The HITEC City flagship opened in 2025 in Auro Orbit, across from T-Hub. The café and Tea Rooms occupy the tower’s street-level space.',['Cafe Niloufer Raidurg','Niloufer Auro Orbit','Niloufer Tea Rooms'],1.045,15],
];

export const districtProfiles:DistrictProfile[]=entries.map(([id,neighbourhood,name,sign,floors,finish,colors,fact,aliases,angle=.64,span])=>{
  const data=districtSiteData[id];
  const [main]=data.parts;
  const center=finish==='village'?data.pin:main?.at??data.pin;
  const radii=data.parts.map(part=>Math.hypot(part.at[0]-center[0],part.at[1]-center[1]));
  const eyeCampus=id==='lvpei-banjara-hills';
  const radius=eyeCampus?15:Math.max(finish==='village'?34:6,...radii)+4;
  const h=main?.h??floors*.37;
  const view=span??Math.max(12,Math.min(46,radius*2.0+h*2.65));
  const type=finish==='cafe'||finish==='shopfront'?'Café':finish==='village'?'Arts village':
    finish==='mall'?'Shopping centre':id==='ncl-pearl'||id==='medicover-secretariat'?'Commercial building':id==='sainikpuri-post-office'?'Post office':
    finish==='heritage'?'Heritage building':id==='rainbow-kondapur'||id==='lvpei-alwal'||id==='lvpei-kondapur'?'Outpatient clinic':'Hospital';
  return {finish,sign,colors,floors,site:{
    id,key:`district:${id}`,name,center,clearTrees:data.treeBounds,radius,span:view,angle:eyeCampus?1.12:angle,
    detailSpan:eyeCampus?[71,117]:id==='ncl-pearl'?[104,168]:id==='medicover-secunderabad'?[127,185]:undefined,
    importance:id==='ncl-pearl'?1:undefined,
    labelSpan:id==='ncl-pearl'?156:undefined,
    lift:finish==='village'?1.1:Math.max(.52,h+.25),category:`${neighbourhood} · ${type}`,fact,aliases:[id.replaceAll('-',' '),...(aliases??[])],
    footprintIds:[
      ...data.parts.flatMap(part=>part.id?[part.id]:[]),
      ...(finish==='village'?['dd7c8dea-275e-4e4f-9816-e79a4767b6ee']:[]),
      ...(eyeCampus?['771fe947-eaf6-465a-8d92-8f1468aa79bd','a507f8ec-478c-49fd-9657-b0ca5f6e5dda',
        '81e52f69-ef6c-4b29-ae43-9bf61c39332d','bf0df100-1fdb-43a2-8b51-36f8e4f714fd']:[]),
    ],
    footprintHeights:[
      ...data.parts.flatMap((part,index)=>part.id?[part.h??(index?Math.min(h,.92):h)]:[]),
      ...(finish==='village'?[.30]:[]),
      ...(eyeCampus?[.34,.24,.41,.34]:[]),
    ],
  }};
});

export const districtSites=districtProfiles.map(profile=>profile.site);

export const districtMassing:{tilePoint:MapPoint;building:Building}[]=Object.values(districtSiteData)
  .flatMap(({parts})=>parts.flatMap(({id,p,at,h})=>id&&p&&h
    ?[{tilePoint:at,building:{id,p,h,k:'commercial',facadeColor:'#b6c1bc',facadeMaterial:'glass'}}]:[]));
