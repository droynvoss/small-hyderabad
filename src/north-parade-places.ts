import type { CitySite } from './city-site-places';

export const northParadePlaces={
  hdfcDiamond:{
    id:'hdfc-diamond-point',name:'HDFC Bank, Diamond Point',category:'Secunderabad · Bank',
    center:[280.611,-631.209],span:4.5,angle:2.418,lift:1.65,radius:1.8,importance:3,labelSpan:109,
    footprintIds:['e6681910-55cb-45d3-8338-24e70154ef0f'],footprintHeights:[1.37],aliases:["HDFC Bank","Diamond Point X Road","HDFC Wahab Nagar","HDFC0004096"],
    fact:'The branch occupies the ground floor at Diamond Point Junction in Wahab Nagar.',
  },
  bakshiClinic:{
    id:'bakshi-hospital-karkhana',name:'Bakshi Hospital',category:'Karkhana · Hospital',
    center:[278.95,-634],span:4.6,angle:2.494,lift:1.98,radius:1.17,importance:3,labelSpan:110,
    footprintIds:['e3c4b40d-feab-4453-87f2-a4874f5deac7'],footprintHeights:[1.7],aliases:["Dr K A Bakshi","Bakshi Cancer Heart and Kidney Research Institute"],
    fact:'A chevron screen shades the upper floors above the gated parking area on Karkhana Road.',
  },
  resonanceK:{
    id:'resonance-karkhana',name:'Resonance, Karkhana Campus',category:'Karkhana · Education',
    center:[379.737,-629.01],span:5.7,angle:-2.152,lift:1.96,radius:2.18,importance:3,labelSpan:116,
    footprintIds:['d199b344-e4cf-4295-8e37-afb04f4eb505'],footprintHeights:[1.68],aliases:["Hotel Amaravathi","Arjun Prakash Arcade","Resonance Junior College","Wow Momo Karkhana"],
    fact:'The campus entrance is between the ATM and the Wow! Momo counter on the main road.',
  },
  freshNeredmet:{
    id:'reliance-fresh-neredmet',name:'Reliance Fresh, Neredmet',category:'Neredmet · Supermarket',
    center:[767.893,-899.94],span:7.8,angle:-0.522,lift:2.49,radius:2.37,importance:3,labelSpan:129,
    footprintIds:['55e95cac-9bdd-4577-93c9-1a0499d4948a'],footprintHeights:[2.21],aliases:["Reliance Super Market","Fresh Signature Neredmet","Reliance Fresh Defence Colony"],
    fact:'The supermarket occupies the ground floor below apartments near Neredmet Cross Roads.',
  },
  kinaraAS:{
    id:'kinara-grand-as-rao-nagar',name:'Hotel Kinara Grand, A. S. Rao Nagar',category:'A. S. Rao Nagar · Hotel',
    center:[939.62,-860.813],span:6.3,angle:-0.424,lift:2.90,radius:2.03,importance:3,labelSpan:120,
    footprintIds:['0b6866a4-3ed9-4c85-9d29-58292a76dde1'],footprintHeights:[2.62],aliases:["Kinara Grand AS Rao Nagar","Kinara Grand Rukminipuri"],
    fact:'The hotel and banquet halls stand beside Poulomi Hospitals on A. S. Rao Nagar Road.',
  },
  varunEcil:{
    id:'varun-motors-ecil',name:'Varun Motors, ECIL',category:'Kushaiguda · Service centre',
    center:[1152.715,-793.337],span:10,angle:-1.74,lift:1.12,radius:5.23,importance:3,labelSpan:154,
    footprintIds:['6af87946-c21a-40be-bee8-e4b692414024'],footprintHeights:[0.84],aliases:["Maruti Suzuki Service ECIL","Varun Maruti Kushaiguda","Varun Motors"],
    fact:'The Maruti Suzuki workshop on survey number 285 serves the area around ECIL Cross Roads.',
  },
  grillK:{
    id:'grill-9-karkhana',name:'Grill 9',category:'Karkhana · Restaurant',
    center:[368.98,-598.675],span:3.4,angle:1.331,lift:1.26,radius:1.5,importance:3,labelSpan:110,
    footprintIds:['21440523-2381-4ca5-8776-3dee1ae2b4a1','4ad983a5-8464-4728-affc-f772c5cc6248','51eef328-1a55-45c9-a9d3-4d8072c8c143'],footprintHeights:[.98,.072,.072],aliases:["Grill-9","Grill Nine","Grill 9 Karkhana"],
    fact:'The restaurant near Karkhana police station is known for its kebabs and biryani.',
  },
  ramrajAS:{
    id:'ramraj-cotton-as-rao-nagar',name:'Ramraj Cotton, A. S. Rao Nagar',category:'A. S. Rao Nagar · Clothing',
    center:[976.508,-838.815],span:4.8,angle:-0.576,lift:1.67,radius:1.24,importance:3,labelSpan:111,
    footprintIds:['44dcd7c5-1d90-4263-8cfa-14d641c0b15d'],footprintHeights:[1.39],aliases:["Ramraj Cottons","Ramraj ECIL"],
    fact:'The cotton clothing shop is near the Laxmipuram bus stop on the A. S. Rao Nagar shopping strip.',
  },
  joyAS:{
    id:'joyalukkas-as-rao-nagar',name:'Joyalukkas, A. S. Rao Nagar',category:'A. S. Rao Nagar · Jewellery showroom',
    center:[971.221,-834.43],span:5.3,clearTrees:[971.05,-837.26,973.36,-834.9],angle:2.626,lift:2.17,radius:1.47,importance:3,labelSpan:114,
    footprintIds:['87351678-9520-42d6-8874-0a5c17f86a00'],footprintHeights:[1.89],aliases:["Joy Alukkas AS Rao Nagar","Joyalukas","Joyalukkas ECIL"],
    fact:'The jeweller opened its A. S. Rao Nagar showroom in 2019.',
  },
  sanathSky:{
    id:'sky-mall-sanath-nagar',name:'Sky Mall',category:'Sanath Nagar · Shopping and cinema',
    center:[-288.351,-574.838],span:9.2,angle:3.003,lift:2.87,radius:3.76,importance:3,labelSpan:137,
    footprintIds:['5210bf69-6933-4a75-b8fe-7038b9a5d10e'],footprintHeights:[2.59],aliases:["MovieTime Cinemas Sanath Nagar","Platinum Movietime","Sky Mall Czech Colony"],
    fact:'MovieTime Cinemas occupies the third floor of this mall in Czech Colony.',
  },
} satisfies Record<string,Omit<CitySite,'key'>>;
