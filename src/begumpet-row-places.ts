import type { CitySite } from './city-site-places';

export const begumpetRowPlaces={
  laxmiFab:{
    id:'fabindia-begumpet',name:'Fabindia, Begumpet',category:'Begumpet · Clothing and home',
    center:[32.701,-437.081],span:5.5,angle:2.63,lift:3.58,radius:1.84,importance:3,labelSpan:113,
    footprintIds:['398ee19f-e6e1-4226-9f65-41a52b0b9b75'],footprintHeights:[3.28],aliases:["Fab India","Laxmi Tower","Cult Gym Begumpet","Fabindia"],
    fact:'Fabindia occupies the ground floor of Laxmi Tower on Sardar Patel Road, below Cult Gym.',
  },
  daram:{
    id:'daram-handlooms-begumpet',name:'Daram Handlooms',category:'Begumpet · Handloom store',
    center:[42.863,-430.473],span:5.8,angle:0.66,lift:1.06,radius:3.37,importance:3,labelSpan:114,
    footprintIds:['f64b9631-71be-4cd9-a7fe-f82bdfe8a089'],footprintHeights:[0.76],aliases:["Daaram Handloom","Daram Begumpet"],
    fact:'The Daram store in Begumpet specialises in handwoven cotton clothing and textiles.',
  },
  abhiruchi:{
    id:'abhiruchi-swagruha-sr-nagar',name:'Abhiruchi Swagruha Foods',category:'SR Nagar · Sweets and savouries',
    center:[-192.717,-414.481],span:4,angle:-2.76,lift:1.66,radius:1.86,importance:3,labelSpan:104,
    footprintIds:['f33c97f1-813e-4a21-a57b-2db9e69a2cf8'],footprintHeights:[1.36],aliases:["Abhiruchi SR Nagar","Swagruha Foods SR Nagar"],
    fact:'This is the SR Nagar branch of Abhiruchi Swagruha Foods, on the corner of the MIGH colony lane.',
  },
  indiana:{
    id:'indiana-sports-secunderabad',name:'Indiana Sports',category:'Secunderabad · Sporting goods',
    center:[238.747,-379.282],span:6.2,angle:0.69,lift:1.87,radius:3.04,importance:3,labelSpan:117,
    footprintIds:['0f7f7c67-f554-4592-aab9-05926ba40ad3'],footprintHeights:[1.57],aliases:["Indiana sports","Indiana Sports MG Road"],
    fact:'Indiana Sports is on the lane off Mahatma Gandhi Road near Kapu Sangam.',
  },
  roxana:{
    id:'roxana-towers-greenlands',name:'Roxana Towers',category:'Greenlands · Commercial building',
    center:[-103.235,-341.365],span:7.4,angle:1.52,lift:2.76,radius:3.27,importance:3,labelSpan:124,
    footprintIds:['9399a819-ed1c-474c-8bae-314b713df038'],footprintHeights:[2.46],aliases:["Roxana Towers Begumpet","Justdial Begumpet","Just Dial Greenlands"],
    fact:'The Greenlands junction building has housed Justdial offices on its lower floors.',
  },
  winvision:{
    id:'win-vision-begumpet',name:'Win Vision Eye Hospital',category:'Begumpet · Eye hospital',
    center:[-105.297,-333.149],span:5,angle:1.39,lift:2.58,radius:1.94,importance:3,labelSpan:110,
    footprintIds:['2b5d591f-eab0-4598-a1f5-7ee4777fdd3f'],footprintHeights:[2.28],aliases:["Win Vision Eye Hospital","Winvision Begumpet","Win Vision Opticals"],
    fact:'Win Vision’s Begumpet hospital and optical store face the road south of Greenlands junction.',
  },
  plazaHyd:{
    id:'paryatak-bhavan-greenlands',name:'Paryatak Bhavan',category:'Greenlands · Hotel',
    center:[-106.356,-323.747],span:10,angle:1.43,lift:3.14,radius:5.15,importance:3,labelSpan:140,
    footprintIds:['3f4d18a6-faa2-4bde-aada-be084b2bddd7'],footprintHeights:[2.84],aliases:["Hotel The Plaza","Tourism Plaza","Balayogi Paryatak Bhavan"],
    fact:'Hotel The Plaza is part of Balayogi Paryatak Bhavan, the tourism complex on Begumpet Road.',
  },
  asvins:{
    id:'asvins-hospitals-somajiguda',name:'ASVINS Specialty Hospitals',category:'Somajiguda · Hospital',
    center:[-91.52,-222.183],span:5.2,angle:-0.79,lift:2.11,radius:3.08,importance:3,labelSpan:111,
    footprintIds:['2e70baaa-6e58-40df-8a31-014ae15845bb'],footprintHeights:[1.81],aliases:["ASVINS Specialty Cancer Hospital","Asvins Somajiguda"],
    fact:'The Somajiguda hospital specialises in cancer care, with a street entrance along the short end of the block.',
  },
  bhima:{
    id:'bhima-jewellers-begumpet',name:'Bhima Jewellers, Begumpet',category:'Begumpet · Jewellery showroom',
    center:[-104.272,-335.336],span:4.4,angle:0.97,lift:2.22,radius:1.79,importance:3,labelSpan:106,
    footprintIds:['76e487b2-bb90-42d9-a0bd-505ef4664e56'],footprintHeights:[1.92],aliases:["Bhima and Brother Jewellers","Bhima & Brother Jewellers"],
    fact:'The Begumpet jewellery showroom stands beside Win Vision on the approach to Greenlands junction.',
  },
  iciciVR:{
    id:'icici-bank-vengal-rao-nagar',name:'ICICI Bank, Vengal Rao Nagar',category:'Vengal Rao Nagar · Bank',
    center:[-320.682,-430.201],span:4.45,angle:-2.91,lift:2.15,radius:2.01,importance:3,labelSpan:106,
    footprintIds:['e04fa462-572a-4fbc-ad65-f8e4ddff4fc8'],footprintHeights:[1.85],aliases:["ICICI Bank","ICICI Bank Vengalrao Nagar"],
    fact:'The bank occupies a corner plot at the entrance to Siddhartha Nagar, near the Government Chest Hospital.',
  },
} satisfies Record<string,Omit<CitySite,'key'>>;
