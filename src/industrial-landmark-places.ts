import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import data from './industrial-landmark-index.json';

export type IndustrialLandmark = keyof typeof data;
export type IndustrialLandmarkKey = `industrial:${IndustrialLandmark}`;

type Entry = [id:string,name:string,category:string,fact:string,aliases:string[],span:number,angle:number,lift:number];
const entries:Record<IndustrialLandmark,Entry>={
  rail:['lallaguda-carriage-workshop','SCR Carriage Workshop, Lallaguda','Secunderabad · Railway engineering',
    'Opened in 1893 as the Nizam’s railway workshop, Lallaguda went on to overhaul passenger coaches for South Central Railway. The workshop has its own railway heritage museum.',
    ['Lalaguda Carriage Workshop','Lallguda Railway Workshop','SCR Carriage and Wagon Workshop','Lallaguda Heritage Museum'],59,-.20,1.05],
  zinda:['karkhana-zinda-tilismath','Karkhana Zinda Tilismath','Amberpet · Historic factory',
    'The Amberpet karkhana makes Zinda Tilismath, a Unani preparation developed in Hyderabad in 1920. The factory frontage carries its name in English and Urdu.',
    ['Zinda Tilismath Factory','Zinda Tilasmath','Karkhana Zinda Tilasmath','Zinda Tilismath Amberpet'],15,.74,1.62],
  bhel:['bhel-ramachandrapuram-works','BHEL Ramachandrapuram Works','Ramachandrapuram · Heavy engineering',
    'The Heavy Power Equipment Plant makes turbines and other power equipment. Its five-storey administrative building overlooks the main approach to the workshops.',
    ['BHEL Turbine Assembly Shop','BHEL HPEP','Heavy Power Equipment Plant','BHEL Factory Ramachandrapuram','Bharat Heavy Electricals Hyderabad','BHEL HPEP Hyderabad','BHEL Administrative Building'],146,1.27,1.62],
  hmt:['hmt-machine-tools-factory','HMT Machine Tools Factory','Balanagar · Industrial heritage',
    'Established in 1967, HMT’s Hyderabad complex was built to make and assemble heavy machine tools. Its works included a foundry and a pattern shop.',
    ['Historic HMT Factory','HMT Hyderabad Complex','Hindustan Machine Tools Factory','HMT Machine Tools Balanagar','Old HMT Factory'],51,1.16,.86],
  reddy:['dr-reddys-fto-3-bachupally','Dr. Reddy’s FTO-3','Bachupally · Pharmaceutical manufacturing',
    'FTO-3 is a formulations manufacturing unit at Survey No. 41 in Bachupally. It is part of the company’s larger campus along Bollaram Road.',
    ['Dr Reddys FTO 3','Dr Reddy’s Laboratories Bachupally','FTO III Bachupally','Formulations Hyderabad Plant FTO 3'],34,-1.44,1.2],
  parle:['parle-g-saidabad','Parle-G Biscuit Factory','Saidabad · Food manufacturing',
    'The factory stands along the lane north of Erra Kunta in Sayeedabad Colony.',
    ['Parle G Factory','Parle Products Saidabad','Parle Biscuit Factory'],11,2.69,.92],
  dairy:['vijaya-dairy-lalapet','Vijaya Bhavan and Milk Products Factory','Lalapet · Dairy works',
    'Vijaya Bhavan fronts the Lalapet dairy campus, the historic home of the cooperative’s Hyderabad milk products factory.',
    ['Vijaya Dairy','Lalapet Vijaya Dairy','Vijaya Bhavan','Vijaya Milk Products Factory','Tarnaka Dairy'],37,1.18,.85],
  mint:['india-government-mint-cherlapally','India Government Mint, Cherlapally','Cherlapally · Coin mint',
    'Hyderabad’s mint moved its production from Saifabad to Cherlapally. The factory makes circulation coins as well as commemorative pieces and medals.',
    ['Hyderabad Mint','Cherlapally Mint','India Government Mint Hyderabad','IGM Cherlapally'],42,.21,.88],
  nagole:['nagole-320-mld-treatment-plant','Nagole Sewage Treatment Plant','Nagole · Water treatment',
    'This newer Nagole plant can treat up to 320 million litres of wastewater per day. It stands beside the Musi, near the older Nagole plant.',
    ['Nagole 320 MLD STP','Nagole STP','Nagole Wastewater Treatment Plant','Musi Nagole Treatment Plant'],70,.55,.50],
  dukes:['dukes-ravi-foods-kattedan','Dukes Biscuit Factory','Kattedan · Food manufacturing',
    'Ravi Foods lists this Madhuban Colony Road factory as its Kattedan Unit 2. The company makes biscuits and confectionery under the Dukes brand.',
    ['Ravi Foods Unit 2','Ravi Foods Unit II','Dukes Factory Kattedan','Dukes Ravi Foods','Dukes Gaganpahad'],32,1.15,.72],
  gmr:['gmr-aero-technic-hangars','GMR Aero Technic Hangars','Shamshabad · Aircraft maintenance',
    'The airport’s maintenance base overhauls commercial aircraft. The complex includes a wide-body hangar and a dedicated paint hangar.',
    ['GMR Aero Technic','GAT Hangars','GMR Aircraft Maintenance','RGIA MRO','GMR MRO Hyderabad'],38,.35,1.25],
};

type Layout={center:MapPoint;radius:number;footprints:[string,number][];angle?:number;retiredFootprints?:string[]};
const index=data as unknown as Record<IndustrialLandmark,Layout>;
export const retiredIndustrialFootprints=Object.values(index).flatMap(site=>site.retiredFootprints??[]);
export const industrialLandmarks:CitySite[]=Object.entries(entries).map(([key,entry])=>{
  const site=key as IndustrialLandmark;
  const [id,name,category,fact,aliases,span,angle,lift]=entry;
  const {center,radius,footprints,angle:surveyAngle}=index[site];
  const importance=site==='zinda'||site==='rail'||site==='bhel'||site==='gmr'?5:4;
  return {
    key:`industrial:${site}`,id,name,category,fact,aliases,center,span,angle:surveyAngle??angle,lift,
    radius,importance,polar:site==='zinda'?1.14:site==='rail'?1.04:undefined,labelSpan:Math.max(147,span*2.7),
    detailSpan:[Math.max(43,span*1.35),Math.max(91,span*2.55)],
    footprintIds:footprints.map(([id])=>id),footprintHeights:footprints.map(([,height])=>height),
  };
});

