import type { CitySite } from './city-site-places';

export type WestRetailKey=`lvpei-west:${string}`;
const kinds={shop:'Retail',bank:'Bank',care:'Healthcare',auto:'Car showroom',cafe:'Dining',salon:'Salon',office:'Offices',stay:'Serviced apartments'};
export type WestParcel=[string,string,keyof typeof kinds,string,string,string,
  number,number,number,number,number,number,string,...string[]];

// OSM POIs matched to survey parcels. Bearing points out of the frontage,
// dimensions follow the parcel axes. Secondary ids clear duplicate entrance sheds.
export const westParcels:WestParcel[]=[
  ["maa-ent","MAA ENT Hospitals","care","MAA ENT","MAA Ear Nose Throat Hospital","The hospital on the approach to Jubilee Hills Check Post specialises in ear, nose and throat care.",-538.297,-248.032,2.341,1.855,1.792,1.72,"f0f657ac-04fc-4cc7-8e38-6932d1d688d1"],
  ["reebok","Reebok","shop","Reebok","Reebok Jubilee Hills Check Post","This sportswear outlet is on the Jubilee Hills side of the check post.",-535.179,-253.54,-0.766,1.806,3.347,1.2,"937e8458-e040-4cb4-bbd5-22fad5c1864a"],
  ["icici","ICICI Bank","bank","ICICI BANK","ICICI Jubilee Hills Check Post","The branch is on the same side of the check post approach as MAA ENT Hospitals.",-535.49,-244.14,2.341,1.537,2.219,1.87,"18513d5b-5441-4ae1-a59c-72cd38e2d4c0"],
  ["trends","Trends & Cult.fit","shop","TRENDS","Reliance Trends Jubilee Hills|Cult.fit Jubilee Hills|Cult Fit Check Post","The fashion store and fitness centre share a corner block near Jubilee Hills Check Post.",-531.253,-240.752,2.344,2.265,1.643,2.37,"aa6f38af-7fbe-4a79-b4f5-407e4a214f9b"],
  ["sbi-jubilee","SBI Jubilee Hills","bank","SBI","State Bank of India Jubilee Hills","The Jubilee Hills branch is a short walk from the check post junction.",-525.45,-251.69,2.341,1.367,2.329,0.82,"7766df2e-e96e-400a-9d1e-2dcac9011842"],
  ["bank-row","Road No. 2 bank row","bank","SBI","State Bank of India KBR Park|IDFC FIRST Bank Banjara Hills|HDFC Bank KBR Park|Indian Overseas Bank Road 2","SBI, IDFC FIRST Bank, HDFC Bank and Indian Overseas Bank line this stretch of Road No. 2 near the check post.",-505.245,-240.245,-0.299,6.93,1.279,1.65,"0b884cbc-5e9b-4adc-b768-2867c9dc29e5"],
  ["varun-nexa","NEXA Varun Motors","auto","NEXA","Nexa Banjara Hills|Maruti Suzuki Nexa Check Post","Varun Motors runs this NEXA showroom on Road No. 2 near Jubilee Hills Check Post.",-497.304,-237.917,-0.339,2.727,3.085,0.98,"d1278e3e-94cf-4def-9648-13bb7479069c"],
  ["oasis","Oasis Fertility","care","Oasis Fertility","Oasis Fertility Centre","This fertility centre is tucked into a side street off Road No. 2.",-473.325,-237.995,1.287,1.2,1.963,1.36,"4c769708-95f3-47dc-b67b-c79c61061192"],
  ["red-cross","Red Cross Institute of Yoga and Nature Cure","care","Red Cross","Red Cross Nature Cure Centre","The Red Cross institute near Hyderabad Gymkhana offers yoga and naturopathy services.",-469.969,-231.44,1.179,2.388,4.615,1,"5a3c274c-4445-4d56-a75d-b09da3c2cbc5","a8660bd5-40ad-42e0-9038-770f595829d9"],
  ["kitchen-design","Kitchen by Design","shop","Kitchen by Design","Kitchen By Design KBR","This kitchen showroom is on the commercial side of Road No. 2 opposite the park.",-465.1,-225.385,-0.41,1.649,2.646,2.66,"ecddac4b-1ef1-4340-b25c-03bf884265f5"],
  ["clay-pot","The Clay Pot","cafe","The Clay Pot","The Clay Pot Road 2|Berry Cool","The Clay Pot serves diners across from KBR National Park on Road No. 2.",-463.525,-224,-0.37,1.79,0.944,0.98,"d5e98a48-aba4-4e07-bf46-0c9803a598da"],
  ["sanali","Sanali Info Park","office","","Sanali Infopark|Sanali Info Park Block B","A group of office blocks behind the Road No. 2 shops, with reflective glazing and red framing.",-456.778,-234.54,-0.348,10.193,4.545,2.4,"f47a6214-cb10-4fe7-bcb5-bf97592ef7a6"],
  ["aakaaraa","Aakaaraa Salon","salon","Aakaaraa","Aakaraa Salon","The salon occupies a side street near the office buildings of Sanali Info Park.",-458.52,-225.645,-1.927,5.403,1.476,1.68,"e593bd48-2ae5-41fc-b34a-fe5b3904cf69"],
  ["cream-stone","Cream Stone","cafe","CREAM STONE","Cream Stone Imrayat Park View","The ice cream parlour is at Imrayat Park View across from KBR National Park.",-454.585,-221.284,-0.355,2.295,1.283,1.02,"2c011c62-ce6b-467d-bc1c-a23e76e05eaf"],
  ["centre-sight","Centre for Sight","care","Centre for Sight","Centre for Sight Superspecialty Eye Hospital","The eye hospital faces the park along the Road No. 2 commercial strip.",-449.885,-222.475,-0.372,2.205,6.244,2.13,"dd60c12a-759c-4485-8314-6be958af1872"],
  ["ashoka-capitol","Ashoka Capitol","salon","BBLUNT","Ashoka Capital|BBlunt Banjara Hills","The commercial block near the park houses salon and office space.",-447.486,-220.954,-0.386,2.118,5.509,1.62,"875da3f0-a4fc-488e-b451-87dce1b2e21a","a24967b8-7cde-4cc8-a256-1d2965697a02"],
  ["hyderi","Hyderi Design Studio","shop","Hyderi","Hyderi Design Studio Banjara Hills","The design studio is set back from the main shops along Road No. 2.",-448.468,-227.051,-0.359,2.1,1.611,0.8,"febf88f9-34df-4505-a76d-3be90847eec1"],
  ["maruti-arena","Maruti Suzuki ARENA","auto","MARUTI SUZUKI","Varun Motors Arena|Varun Motors Banjara Hills","The Varun Motors ARENA dealership faces KBR Park on Road No. 2, east of its NEXA outlet.",-444.28,-217.765,-0.364,1.906,2.38,2.86,"b76e9fd9-e275-43b9-abc8-9e4c1df59fc2","367a802e-c286-4971-adf7-ba3706ea9eaa"],
  ["coffee-day","Café Coffee Day","cafe","Café Coffee Day","CCD KBR Park|Cafe Coffee Day Road 2","The café sits on the park-facing stretch west of NTR Trust Bhavan.",-427.76,-210.995,-0.362,1.52,1.545,1.32,"ea06a196-9a73-4644-8a65-439476ab3f3f"],
  // The small shop polygon is part of the same commercial block as the
  // frontage. Replace both shells so the original cannot bury the glazing.
  ["coffee-day-telecom-nagar","Café Coffee Day","cafe","Café Coffee Day","CCD Gachibowli|Cafe Coffee Day|CCD Telecom Nagar","The Telecom Nagar café is on plots 3 and 5 in Gachibowli.",-1040.76,-339.355,-2.164,1.105,1.69,.94,"188a4a88-7da2-4b6d-b389-059a9647b5e4","15ad2b6e-c418-4fb6-b4e6-5e6ab390a743"],
  ["falcons-nest","Falcons Nest","stay","","Falcons Nest Hotel and Service Apartment","The serviced apartments are on a quieter lane behind Road No. 2.",-420,-222.46,-3.207,1.644,2.095,2.2,"29885e84-c197-48ad-84a3-3a6a12cc57fb"],
];

export function terrace(type:keyof typeof kinds,d:number){
  return Math.min(d*.32,type==='office'?1.22:type==='care'?.86:type==='auto'?.63:.45);
}

export const westRetailSites:CitySite[]=westParcels.map(parcel=>{
  const [id,title,kind,,aliases,fact,x,z,t,w,d,h,...ids]=parcel;
  const telecom=id==='coffee-day-telecom-nagar';
  const area=telecom?'Telecom Nagar':x<-520?'Jubilee Hills':'Banjara Hills';
  const front=d/2-terrace(kind,d);
  return {
    key:`lvpei-west:${id}`,id:telecom?id:id+'-kbr-corridor',name:title+', '+area,labelText:title,
    category:area+' · '+kinds[kind],center:[x,z],pin:[x+Math.sin(t)*front,z+Math.cos(t)*front],
    angle:t+(t>0?.29:-.29),span:Math.max(3.85,h*2.76,w*1.82,d*1.35),radius:Math.hypot(w,d)*.51,
    lift:Math.min(1.21,h*.5),labelSpan:w>2.75?48:24,importance:w>2.75?2:1,
    detailSpan:w>4?[44,70]:[25,46],aliases:telecom?aliases.split('|'):[title+' KBR Park',...aliases.split('|')],fact,
    footprintIds:ids,footprintHeights:ids.map((_,i)=>i?0:h),
  };
});
