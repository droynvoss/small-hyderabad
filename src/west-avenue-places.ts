import type { CitySite } from './city-site-places';
import type survey from './west-avenue-survey.json';

const places={
  arjun:{
    id:'arjun-70mm-kukatpally',name:'Arjun 70MM',category:'Kukatpally · Cinema',
    center:[-721.985,-1022.395],angle:1.1,span:6.5,radius:2.7,lift:1.69,
    footprintIds:['ec9e7cc7-0a8e-45ef-8b99-28c6aa1bb2c1'],footprintHeights:[1.44],aliases:["Arjun Theatre","Arjun 70mm KPHB","Arjun Cinema"],
    fact:'This cinema stands near KPHB Road in Kukatpally, on the north side of the Mumbai highway.',
  },
  bajaj:{
    id:'bajaj-electronics-nizampet',name:'Bajaj Electronics, Nizampet',category:'Nizampet · Electronics',
    center:[-851.94,-1179.62],angle:-1.06,span:5.5,radius:2.2,lift:2.14,
    footprintIds:['b3cad2b5-4ec9-4506-8c7f-a71b9eace188'],footprintHeights:[1.89],aliases:["Bajaj Nizampet","Panchsheel Complex","Bajaj Electronics"],
    fact:'Bajaj Electronics occupies shops 3 and 4 in Panchsheel Complex, beside Domino’s Pizza.',
  },
  fresh:{
    id:'reliance-fresh-gachibowli',name:'Reliance Fresh, Gachibowli',category:'Gachibowli · Supermarket',
    center:[-1117.645,-409.517],angle:-0.77,span:7.3,radius:2.4,lift:2.33,
    footprintIds:['56bc4d96-59a8-4f77-a689-0b1291a583c5'],footprintHeights:[2.08],aliases:["Reliance Fresh Indira Nagar","Cyber Residency","Reliance Fresh"],
    fact:'The Gachibowli store is listed at Cyber Residency on the Old Mumbai Highway.',
  },
  vijetha:{
    id:'vijetha-masjid-banda',name:'Vijetha Supermarket, Masjid Banda',category:'Kondapur · Supermarket',
    center:[-1272.91,-665.28],angle:-0.75,span:7.7,radius:3.1,lift:2.09,
    footprintIds:['6e0b9202-7586-4a27-864e-51e86a96a0c7'],footprintHeights:[1.84],aliases:["Vijetha Botanical Garden Road","Vijetha Supermarkets Kondapur","Vijetha Supermarket"],
    fact:'Vijetha’s Masjid Banda store faces Botanical Garden Road in Kondapur.',
  },
  tata:{
    id:'venkataramana-motors-kondapur',name:'Venkataramana Motors, Kondapur',category:'Serilingampally · Car workshop',
    center:[-1188.72,-719.315],angle:2.95,span:6.3,radius:2.8,lift:1.19,
    footprintIds:['9cae9999-229b-49fb-b3b9-91dc03ab63d6'],footprintHeights:[0.94],aliases:["Tata Motors Service Center","Venkataramana Tata Service","Kantivanam Colony","Venkataramana Motors - Tata Motors Service Center"],
    fact:'Tata Motors lists this service centre at Survey No. 218/11 in Kantivanam Colony.',
  },
  star:{
    id:'star-hyper-gachibowli',name:'Star Hyper, Gachibowli',category:'Gachibowli · Hypermarket',
    center:[-1163.855,-438.082],angle:-0.31,span:10.2,radius:4.2,lift:1.53,
    footprintIds:['888ecf96-32fa-4beb-a7a5-6602e9b46659'],footprintHeights:[1.28],aliases:["Star Bazaar Gachibowli","Tata Tesco Star Hyper Market","Star Hyper Indira Nagar"],
    fact:'Star Hyper stands opposite Karachi Bakery on the Old Mumbai Highway in Indira Nagar.',
  },
  milk:{
    id:'sri-anand-madhavi-chandanagar',name:'Sri Anand Madhavi Milk Merchants',category:'Chandanagar · Dairy shop',
    center:[-1411.283,-985.065],angle:-2.05,span:4.4,radius:1.6,lift:1.11,
    footprintIds:['fc4a533d-6963-42c9-a550-a4be81ce556f'],footprintHeights:[0.86],aliases:["Thirumala Milk","Sri Sai Clinic Chandanagar","Anand Madhavi Milk Merchants"],
    fact:'A painted Thirumala shutter marks the dairy shop beside the Sri Sai clinic.',
  },
  shubham:{
    id:'shubham-celebrations-miyapur',name:'Hotel Shubham Celebrations, Miyapur',category:'Miyapur · Hotel',
    center:[-1087.203,-1095.22],angle:-1.53,span:9.4,radius:4.0,lift:3.71,
    footprintIds:['154f4903-81ee-4f43-86df-39fd88178a50'],footprintHeights:[3.46],aliases:["Shubham Celebrations Miyapur","Dhanturi Miyapur","Hotel Shubham Celebrations"],
    fact:'The hotel stands across Miyapur Road from D-Mart. A covered drive leads to the lobby.',
  },
  cycle:{
    id:'cycle-world-miyapur',name:'Cycle World, Miyapur',category:'Miyapur · Bicycle shop',
    center:[-1077.642,-1014.675],angle:2.95,span:6.4,radius:2.2,lift:1.88,
    footprintIds:['3ad4846f-ef40-459e-bc16-adea3bd8d441'],footprintHeights:[1.63],aliases:["Team Cycle World","Manappuram Miyapur","Cycle World Mathrusree Nagar"],
    fact:'Cycle World occupies a ground-floor shop beside Bommarillu Restaurant in Mathrusree Nagar.',
  },
  supreme:{
    id:'supreme-trampoline-park',name:'Supreme Trampoline Park',category:'Serilingampally · Indoor sports',
    center:[-1426.385,-734.74],angle:-1.41,span:10.1,radius:4.1,lift:1.46,
    footprintIds:['bae695a9-1e6b-45f9-b863-3f6a8ac5e8ee'],footprintHeights:[1.21],aliases:["Supreme Sports Studio","Supreme Jump","Supreme Trampoline Park Hyderabad"],
    fact:'The trampoline park occupies a long indoor hall at Supreme Sports Studio in Serilingampally.',
  },
  ankura:{
    id:'ankura-mehdipatnam',name:'Ankura Hospital, Mehdipatnam',category:'Mehdipatnam · Hospital',
    center:[-368.555,183.245],angle:-2.11,span:5.8,radius:1.3,lift:2.93,
    footprintIds:['6dae573d-5daa-4f69-9318-98c171ba5f6c'],footprintHeights:[2.68],aliases:["Ankura Hospital for Women and Children","Ankura Mehdipatnam","Ankura Hospital"],
    fact:'The Mehdipatnam branch of Ankura Hospital has separate intensive care units for newborns and older children.',
  },
  ira:{
    id:'ira-kitchen-tellapur',name:'IRA Kitchen & Bar',category:'Tellapur · Restaurant',
    center:[-1918.842,-549.317],angle:-1.87,span:6.5,radius:2.2,lift:1.31,
    footprintIds:['06f216fc-3702-49e6-a475-50c88e522022'],footprintHeights:[1.06],aliases:["IRA Kitchen and Bar","IRA Tellapur","IRA Osman Nagar"],
    fact:'An illuminated arch marks the entrance to this restaurant opposite the petrol station on Space Station Road.',
  },
  samastha:{
    id:'samastha-kitchen-nallagandla',name:'Samastha Kitchen',category:'Nallagandla · Restaurant',
    center:[-1653.225,-696.855],angle:-2.91,span:5.1,radius:1.9,lift:1.07,
    footprintIds:['a29b4301-4ea9-455b-9a64-2e0cf8281556'],footprintHeights:[0.82],aliases:["Samastha Kitchen Lingampally","Samastha Nallagandla"],
    fact:'Samastha Kitchen occupies Plot 9D in Nallagandla, a short walk from Aparna Neo Mall.',
  },
  svc:{
    id:'sangeetha-theatre-rc-puram',name:'Sangeetha Theatre, RC Puram',category:'Ramachandrapuram · Cinema',
    center:[-1894.165,-1206.74],angle:-1.7,span:6.9,radius:2.5,lift:1.64,
    footprintIds:['ea09f05a-2183-4496-a2b4-08b445dacd20'],footprintHeights:[1.39],aliases:["SVC Theatre","SVC Sangeetha","Sangeetha RC Puram"],
    fact:'This cinema in RC Reddy Colony was formerly known as SVC Sangeetha.',
  },
  peoples:{
    id:'peoples-hospital-pragathi-nagar',name:'People’s Hospital, Pragathi Nagar',category:'Pragathi Nagar · Hospital',
    center:[-723.528,-1263.075],angle:-2.57,span:4.8,radius:2.0,lift:1.74,
    footprintIds:['88075863-9b9f-4531-b53b-0c36bb32620d'],footprintHeights:[1.49],aliases:["Peoples Hospital","People’s Progress Trust","People’s Hospital Pragathinagar"],
    fact:'The People’s Progress Trust started this hospital in Pragathi Nagar in 2008.',
  },
  blue:{
    id:'blue-sky-nizampet',name:'Blue Sky Restaurant & Bar',category:'Nizampet · Restaurant',
    center:[-886.332,-1128.608],angle:2.58,span:4.3,radius:1.3,lift:1.57,
    footprintIds:['6168da5e-342c-4868-b5cb-0373cb3e0003'],footprintHeights:[1.32],aliases:["Bluesky Bar and Restaurant","Blue Sky Nizampet"],
    fact:'The restaurant stands along Atri Public School Road in Alluri Seetaramaraju Nagar.',
  },
  klm:{
    id:'klm-fashion-mall-kukatpally',name:'KLM Fashion Mall, Kukatpally',category:'Kukatpally · Fashion',
    center:[-716.17,-1003.165],angle:2.48,span:4.5,radius:1.3,lift:1.86,
    footprintIds:['0110d355-185e-4505-8a57-cf6758a341ba'],footprintHeights:[1.61],aliases:["KLM Shopping Mall KPHB","KLM Fashion Mall Kukatpally","KLM Shoping Mall"],
    fact:'The Kukatpally branch of KLM Fashion Mall is in the first phase of KPHB Colony.',
  },
} satisfies Record<keyof typeof survey,Pick<CitySite,'id'|'name'|'category'|'center'|'angle'|'span'|'radius'|'lift'|'footprintIds'|'footprintHeights'|'aliases'|'fact'>>;

export type WestAvenueVenue=keyof typeof places;
export const westAvenueSites:CitySite[]=(Object.keys(places) as WestAvenueVenue[]).map(key=>({
  ...places[key],key:`jubilee-venue:wa-${key}`,importance:2,labelSpan:104,detailSpan:[45,90],labelRequiresModel:false,
}));
