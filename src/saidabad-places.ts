import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import footprints from './saidabad-footprints.json';

type Landmark=keyof typeof footprints|'flyover'|'dmrl';
export type SaidabadKey=`saidabad:${Landmark}`;

function place(key:Landmark,id:string,name:string,category:string,center:MapPoint,span:number,angle:number,lift:number,
  radius:number,fact:string,details:Partial<CitySite>={}):CitySite {
  const mapped=key==='flyover'?[]:key==='dmrl'?dmrlFootprintHeights:footprints[key];
  return {key:`saidabad:${key}`,id,name,category,center,span,angle,lift,radius,fact,polar:.91,
    importance:5,detailSpan:[75,162],labelSpan:146,
    footprintIds:mapped.map(row=>row[0] as string),footprintHeights:mapped.map(row=>row[1] as number),...details};
}

export const supersededSaidabadFootprints=[
  // Replaced by the garden, gate aprons and pool on the surveyed plots.
  '040fdaa7-62bb-4055-ad15-22af57b87d3c',
  '168c5483-5557-4800-862b-dfe21b1c2074',
  '0754e732-4362-402a-a7a0-ed4876c6172b',
  '9e6a3d30-5466-42c1-a7a1-ad1734bb9a38',
  'cc3bdc08-ef75-4484-bb88-dd080d9f8dbf',
  '62912ec9-4338-451d-8165-797a26020d03',
  '43a16349-9178-49c1-bf0f-900dcd471078',
  'b6328a04-66eb-4435-9773-370c031df454',
  '436d4dca-b3cc-4e51-8953-eac7e73aaff0',
  '6afdd6be-b721-4a6d-a1ab-6f0993a0276c',
  'dc861628-0a63-4cd9-afc0-836712980bf5',
  '13d8d04d-c27b-485b-bf8a-63afdbf8692e',
  '12d48b64-4960-4382-b6ef-e4eb3a101aca',

  'fdefd57e-96cf-439c-8405-95bed81d0f89',
  'ce2e2334-e547-4e44-865b-b46995dfc9cb',
  'b752e2db-39ca-423c-bb8f-095b85882da1',
];

const dmrlFootprintHeights=[
  ["d0802f55-c509-49d1-a4ca-f3cfc684708a",1.36],
  ["8bffd20f-3fba-4080-b0b2-9d31e01822c5",0.88],
  ["47d45f87-0ff5-49b7-9a7d-35298a369618",1.0],
  ["eb2e67a7-8c99-4f64-9ddb-91c3187e34e0",0.64],
  ["c3edd831-0814-479d-86e3-91c483f33589",0.92],
  ["56a7892c-b0b2-4e9b-988f-4462905c1edf",1.04],
  ["ef35de99-26a2-4a74-9b69-297667773472",0.58],
  ["1e1ec67d-51f0-4475-a13f-a3b3bb06b396",0.6],
  ["43db6fdd-c43e-4236-b74d-49a0101d8980",0.6],
  ["7d6e052a-24b6-447c-86fa-942b5ed59b9e",0.8],
  ["41ae21de-a142-4148-afb0-0e7459a28417",0.53],
  ["5129850f-2ef8-4ec8-bd97-b63e68edf187",0.69],
  ["fec09d00-f6e1-4b6d-af6b-e7168f59e535",0.42],
  ["1cdafa54-4d10-4809-a885-0170df293c0d",0.64],
  ["b29e818e-a060-49bc-bdf1-099459a1fc58",0.62],
  ["a0cd5ebd-93fc-42c1-9d6f-fc7424255c08",0.71],
  ["d5c13d67-a6b6-4304-b0e8-bc10217f8518",0.69],
  ["197f591f-5bba-4aae-8b4c-b0e15f9e7698",0.72],
  ["1f7cced4-b1cd-40eb-add3-79494e32c718",0.53],
  ["3cc333aa-5cd9-4c86-ab25-0a0de7f714e9",0.61],
  ["e6fe992e-fbfa-463a-86f7-5f41d5d48738",0.58],
  ["396afa2e-1fff-4558-99d9-a18f0a4f3c42",0.57],
  ["01e61993-992a-4567-be0d-f4acfc84ef5e",0.55],
  ["a810bd57-555c-48a2-824d-9e191f75c059",0.49],
  ["954bf698-2fb1-4aee-bf30-d1eeed3c0fef",0.56],
  ["755a30b9-ada4-4fd9-9606-b2ffacd81918",0.78],
  ["d108d521-d39f-4036-848e-7f0227dbf03e",0.95],
];

export const saidabadSites=[
  place('flyover','chanchalguda-santoshnagar-flyover','Chanchalguda–Santoshnagar Steel Flyover','Saidabad · Elevated corridor',
    [436.05,564.4],115,.79,1.06,155,
    'The four-lane flyover runs from the Government Printing Press in Chanchalguda to Yadagiri Theatre in Santoshnagar. A Saidabad on-ramp joins the deck, and the I.S. Sadan exit descends toward Champapet.',{
      polar:1.03,labelSpan:358,detailSpan:[145,341],importance:6,pin:[429.8,540.15],
      aliases:['APJ Abdul Kalam Steel Bridge','Saidabad Steel Bridge','Nalgonda X Roads Steel Flyover','I.S. Sadan Flyover','Santosh Nagar Flyover']}),
  place('press','chanchalguda-government-printing-press','Government Printing Press','Chanchalguda · Printing works',
    [394.3,424.5],23,-.79,.66,14,
    'The Government Press compound stands on the Akbarbagh side of the road near the north approach of the steel flyover.',{
      pin:[392,425.0],aliases:['Government Press Chanchalguda','Chanchalguda Printing Press','Government Central Press']}),
  place('eidgah','old-eidgah-madannapet','Old Eidgah, Madannapet','Madannapet · Qutb Shahi monument',
    [384.32,547.9],19,1.01,1.13,10,
    'The open-air prayer ground is marked by a Qutb Shahi arched wall and two tall minarets. It sits inside the lanes just north of Old Eidgah Road.',{
      pin:[383.1,547.91],importance:6,clearTrees:[381.9,547.08,387.58,549.13],
      aliases:['Old Idgah Saidabad','Purani Eidgah','Eidgah Qadeem','Khadeem Eidgah Madanapet','Saidabad Eidgah']}),
  place('market','madannapet-mandi','Madannapet Mandi','Madannapet · Produce market',
    [407.8,524.53],26,.78,.53,17,
    'The fruit and vegetable market fills the lanes west of the flyover. The passage by Durgamatha Chowk connects the smaller stalls to the main covered market.',{
      pin:[405.3,526.2],aliases:['Madanapet Market','Madannapet Vegetable Market','Saidabad Vegetable Market','Madannapet Wholesale Market']}),
  place('bps','bps-twin-towers','BPS Twin Towers','Champapet · Apartments',
    [477,610.6],20,2.48,7.6,10,
    'Two parallel residential towers rise above a shared courtyard off Champapet Road. The clubhouse and swimming pool are at the back of the grounds.',{
      aliases:['Namishree BPS Twin Towers','BPS Twin Towers Saidabad']}),
  place('vidyapeet','sangam-laxmibai-vidyapeet','Sangam Laxmibai Vidyapeet','Vinay Nagar · Education',
    [462,569.4],30,.39,1.67,16,
    'The Vidyapeet campus brings together M H Gupta High School for Girls, Sangam Laxmibai Junior College and Bojjam Narasimhulu Pharmacy College for Women beside Bhoj Reddy Engineering College.',{
      pin:[462,567.5],aliases:['M H Gupta High School for Girls','MH Gupta High School','Sangam Laxmibai Junior College for Girls','Bojjam Narasimhulu Pharmacy College for Women','BNPCW']}),
  place('college','bhoj-reddy-engineering-college','Bhoj Reddy Engineering College for Women','Vinay Nagar · College',
    [474.9,571.4],32,.20,1.67,18,
    'Academic and hostel blocks sit among the courtyards and trees off Vinay Nagar Main Road in Saidabad.',{
      pin:[472.5,579.6],aliases:['BRECW','Bhoji Reddy College','Bhoj Reddy College Saidabad','Bhoj Reddy Engineering College']}),
  place('crida','icar-crida-santoshnagar','ICAR–CRIDA','Santoshnagar · Agricultural research',
    [375.2,629.39],30,.58,1.09,19,
    'The Central Research Institute for Dryland Agriculture studies farming in rainfed regions. Its Santoshnagar campus includes a newer administrative and seminar annex.',{
      pin:[377.1,631.5],aliases:['CRIDA','ICAR CRIDA','Central Research Institute for Dryland Agriculture','CRIDA Road']}),
  place('cinema','yadagiri-70mm','SVC Yadagiri 70MM','Santoshnagar · Cinema',
    [465.0,650.2],16,-.96,1.30,10,
    'The single-screen theatre is set behind a gated forecourt off Santosh Nagar Main Road, near the southern landing of the steel flyover.',{
      pin:[463.8,650.1],clearTrees:[463.4,648.65,468.69,653.01],
      aliases:['Yadagiri Theatre','Yadagiri Theater','Yadgiri Theatre','SVC Cinemas Yadagiri','Yadagiri 70 MM']}),
  place('hospital','owaisi-hospital-santoshnagar','Owaisi Hospital and Research Centre','Kanchanbagh · Hospital',
    [444.2,716.8],37,-1.02,3.48,21,
    'The teaching hospital beside Owaisi Lake serves the DMRL Crossroads area. Its medical blocks share a campus with Deccan College of Medical Sciences.',{
      pin:[444.1,713.9],importance:6,detailSpan:[104,211],labelSpan:185,
      aliases:['Owaisi Hospital','Owaisi Hospital & Research Center','Owaisi Hospital Kanchanbagh','Deccan College of Medical Sciences','Owaisi Hospital DMRL Junction']}),
  place('dmrl','dmrl-kanchanbagh','Defence Metallurgical Research Laboratory','Kanchanbagh · Research campus',
    [511.8,736.1],52,-2.35,1.55,29,
    'DRDO established its metallurgy laboratory in Hyderabad in 1963. The main building faces a formal lawn in the Kanchanbagh campus beside Owaisi Hospital.',{
      pin:[513.9,734.0],importance:5,detailSpan:[88,188],labelSpan:164,
      clearTrees:[507.65,727.94,519.66,735.8],
      aliases:['DMRL','DMRL Campus','DMRL Kanchanbagh','DMRL Road','DMRL Crossroads','Defense Metallurgical Research Laboratory']}),
  place('apollo','apollo-drdo-hospital','Apollo DRDO Hospital','Kanchanbagh · Hospital',
    [446.3,698.4],23,.36,1.86,12,
    'The multispecialty hospital stands north of Owaisi Hospital near DMRL Crossroads. Its main block has blue trim, arched windows and a palm-lined entrance.',{
      pin:[446.1,698.48],detailSpan:[71,147],labelSpan:136,importance:5,
      clearTrees:[441.1,697.6,450.78,702.28],aliases:['Apollo Kanchanbagh','Apollo Hospitals DRDO','Apollo DRDO']}),
  place('kv','kendriya-vidyalaya-kanchanbagh','Kendriya Vidyalaya Kanchanbagh','Lab Quarters · School',
    [393.7,737.2],31,-2.72,1.0,19,
    'Kendriya Vidyalaya opened in 1974 as a DRDO project school. Its classroom wings and sports ground sit inside Lab Quarters.',{
      pin:[394.1,734.33],detailSpan:[83,164],labelSpan:130,importance:4,
      clearTrees:[390.27,739.7,397.64,749.41],aliases:['KV Kanchanbagh','KV DRDO Kanchanbagh','Kendriya Vidyalaya DRDO']}),
  place('quarters','lab-quarters-kanchanbagh','Lab Quarters','Kanchanbagh · Residential neighbourhood',
    [389,761],102,.60,.92,95,
    'Also called DRDO Township, the neighbourhood has rows of low-rise housing, planted courtyards and neighbourhood paths around the Kendriya Vidyalaya.',{
      pin:[379.5,758.65],detailSpan:[139,241],labelSpan:205,importance:5,
      aliases:['DRDO Township','DRDO Lab Quarters','Lab Quarters Kanchanbagh','Defence Lab Quarters']}),
];
