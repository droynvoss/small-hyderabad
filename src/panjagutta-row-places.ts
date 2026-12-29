import type { CitySite } from './city-site-places';

// Each key owns its surveyed building. The frontage generator uses the same
// heights for the detailed facade as the map uses for the distant silhouette.
export const panjaguttaShops={
  puma:{
    id:"puma-cupid-curve",name:"PUMA, Cupid Curve",category:"Road No. 1 · Sportswear",
    center:[-161.76,-195.6],span:3.4,angle:-1.29,lift:1.21,radius:2.4,importance:3,labelSpan:51,detailSpan:[32,64],
    aliases:["PUMA Banjara 2.0","Puma Banjara Hills"],
    fact:"PUMA occupies the ground and first floors at Cupid Curve on the east side of Road No. 1.",
    footprintIds:["56359468-4511-49ea-85eb-c85fd3c4e58f"],footprintHeights:[1.08],
  },
  wood:{
    id:"woodland-banjara-hills",name:"Woodland, Banjara Hills",category:"Road No. 1 · Outdoor gear",
    center:[-161.2,-192.2],span:5.3,angle:-2.04,lift:1.6099999999999999,radius:3.8,importance:3,labelSpan:72,detailSpan:[44,85],
    aliases:["Woodland Banjara Hills Road 1","Woodland Punjagutta"],
    fact:"The street-level Woodland store and PUMA face Road No. 1 on opposite corners of a side lane.",
    footprintIds:["78c8ba27-eb79-4576-bda6-feab4a0177bb"],footprintHeights:[1.48],
  },
  samsung:{
    id:"samsung-nagarjuna-circle",name:"Samsung Experience Store, Nagarjuna Circle",category:"Nagarjuna Circle · Electronics",
    center:[-170.4,-226.8],span:3.3,angle:-0.85,lift:1.19,radius:2.3,importance:3,labelSpan:50,detailSpan:[32,63],
    aliases:["Samsung Banjara Hills","Samsung Smart Cafe"],
    fact:"The Samsung store at 6-3-349 stands just south of the junction at Nagarjuna Circle.",
    footprintIds:["be14c64c-9be8-4ccf-8d4e-837d4bbbf40e"],footprintHeights:[1.06],
  },
  kotak:{
    id:"kotak-bank-banjara-hills-road-12",name:"Kotak Mahindra Bank, Road No. 12",category:"Banjara Hills · Bank",
    center:[-284.5,-51.2],span:5.35,angle:-.99,polar:.93,lift:1.73,radius:4.3,importance:3,labelSpan:81,detailSpan:[49,94],
    aliases:["Kotak Bank","Kotak Mahindra Banjara Hills"],
    fact:"The Banjara Hills Road No. 12 branch stands on the corner at 8-2-682/B-5.",
    footprintIds:["cdcdbdab-d227-484a-b396-da55bb28d2dd"],footprintHeights:[1.6],
  },
  bajaj:{
    id:"bajaj-electronics-banjara-hills",name:"Bajaj Electronics, Banjara Hills",category:"Road No. 1 · Electronics",
    center:[-157.3,-45.2],span:4.8,angle:1.5,lift:1.5899999999999999,radius:3.4,importance:3,labelSpan:67,detailSpan:[41,80],
    aliases:["Bajaj Electronics Road 1","Bajaj Electronics Banjara Hills"],
    fact:"The Road No. 1 branch stands at 8-2-672/B, just north of the turning into the neighbourhood.",
    footprintIds:["8ce6c6a1-bcf3-420e-8fc8-a60c3e741fb7"],footprintHeights:[1.46],
  },
  smart:{
    id:"smartvision-srinagar-colony",name:"SmartVision Eye Hospitals, Srinagar Colony",category:"Srinagar Colony · Eye hospital",
    center:[-266.6,-266.2],span:4.2,angle:0.65,lift:1.52,radius:3.0,importance:3,labelSpan:60,detailSpan:[37,73],
    aliases:["SmartVision Eye Hospital","Smart Vision Eye Hospital","Smart Vision Srinagar Colony"],
    fact:"SmartVision’s Srinagar Colony branch occupies Plot 143 beside Ratnadeep Supermarket.",
    footprintIds:["1ba906c8-8022-41ba-a56e-694e3e67f055"],footprintHeights:[1.39],
  },
  ratna:{
    id:"ratnadeep-srinagar-colony",name:"Ratnadeep, Srinagar Colony",category:"Srinagar Colony · Supermarket",
    center:[-269.0,-266.2],span:4.6,angle:0.65,lift:1.9300000000000002,radius:3.3,importance:3,labelSpan:65,detailSpan:[40,78],
    aliases:["Ratnadeep Supermarket","Ratnadeep TV9"],
    fact:"The supermarket and nearby eye hospital are on a side street opposite the TV9 offices.",
    footprintIds:["7cd920b0-374c-4ece-89b6-679f72da3adb"],footprintHeights:[1.8],
  },
  reliance:{
    id:"reliance-digital-banjara-hills",name:"Reliance Digital, Banjara Hills",category:"Road No. 12 · Electronics",
    center:[-272.7,-37.4],span:6.65,angle:-0.57,lift:2.06,radius:4.7,importance:3,labelSpan:87,detailSpan:[52,100],
    aliases:["Reliance Digital Road 12","Zonah Crescent"],
    fact:"This electronics showroom fronts Road No. 12 near the junction with Road No. 10.",
    footprintIds:["e723d904-577b-4015-b3cd-e74625fa4876"],footprintHeights:[1.93],
  },
  hut:{
    id:"pizza-hut-banjara-hills",name:"Pizza Hut, Banjara Hills",category:"Road No. 12 · Restaurant",
    center:[-240.9,-27.3],span:4.5,angle:2.83,lift:1.3599999999999999,radius:3.2,importance:3,labelSpan:64,detailSpan:[39,76],
    aliases:["Pizza Hut Road 12","Pizza Hut Amudi Nagar"],
    fact:"The Amudi Nagar branch of Pizza Hut is opposite Dadu’s on Road No. 12.",
    footprintIds:["5c76c3f0-2bb5-4c3a-9c05-4d7cc2b5ef19"],footprintHeights:[1.23],
  },
  mosque:{
    id:"jame-masjid-bi-saheba",name:"Jame Masjid Bi-Saheba",category:"Punjagutta · Mosque",
    center:[-128.5,-222.1],span:11.5,angle:1.72,lift:1.29,radius:8.2,importance:3,labelSpan:140,detailSpan:[81,154],
    aliases:["Jama Masjid Bi Saheba","Panjagutta Masjid","Punjagutta Mosque"],
    fact:"The mosque stands along the main road between Punjagutta junction and the Nizam’s Institute of Medical Sciences.",
    footprintIds:["5bbb6cbe-2b38-4322-8ed7-45d1ae9e0978"],footprintHeights:[1.16],
  },
} satisfies Record<string,Omit<CitySite,'key'>>;

export type Shop=keyof typeof panjaguttaShops;
export const panjaguttaSites:CitySite[]=(Object.keys(panjaguttaShops) as Shop[]).map(shop=>({
  key:`ecil-area:pj-${shop}`,...panjaguttaShops[shop],
}));
