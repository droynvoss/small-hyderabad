import type { CitySite } from './city-site-places';

export type LunaEastKey=`luna-east:${'spoil'|'vipannchi'|'aromas'|'vacs'}`;

// Pins follow the restaurant listings. The model centres follow the building
// tile, so a pin by a doorway does not shift the building onto its apron.
export const lunaEastSites:CitySite[]=[
  {key:'luna-east:spoil',id:'spoil-jubilee-hills',name:'Spoil & SIAA',category:'Jubilee Hills · Lounge and restaurant',
    center:[-498.36,-264],pin:[-498.29,-263.94],angle:-1.85,polar:1.09,span:7.7,radius:2.55,lift:2.28,
    importance:3,labelSpan:89,footprintIds:['9024678e-3e45-4e37-a4d9-f85c219aaed5'],footprintHeights:[2.05],
    aliases:['Spoil The Lounge','Spoil Jubilee Hills','SIAA','Anshu Colours Building','Anshu Colors'],
    fact:'Spoil and SIAA share the fourth floor of Anshu Colours on Road No. 1, opposite the Chiranjeevi blood bank. The lounge has a rooftop party area.'},
  {key:'luna-east:vipannchi',id:'vipannchi-jubilee-hills',name:'Vipannchi',category:'Jubilee Hills · Multi-cuisine restaurant',
    center:[-497.26,-282.43],pin:[-497.97,-281.08],angle:-.76,polar:1.02,span:7.6,radius:3.8,lift:2.83,
    importance:2,labelSpan:70,footprintIds:['f4fb20e8-2502-41ef-83ef-ae6518d67c48'],footprintHeights:[2.68],
    aliases:['Vipannchi Multi Cuisine Restaurant','Hotel Lotus Grand Jubilee','Lotus Grand Jubilee Hills'],
    fact:'Vipannchi serves diners on the fifth and sixth floors of Hotel Lotus Grand Jubilee on Road No. 13.'},
  {key:'luna-east:aromas',id:'aromas-terrace-kitchen',name:'Aromas Terrace Kitchen',category:'Jubilee Hills · Restaurant',
    center:[-498.52,-277.26],pin:[-498.4,-277.52],angle:2.69,polar:.94,span:7.9,radius:1.93,lift:3.32,
    importance:2,labelSpan:69,footprintIds:['a7403c53-7b4f-4fad-a81a-c7ceaddcbccc'],footprintHeights:[3.11],
    aliases:['Aromas Jubilee Hills','Aromas Road 13'],
    fact:'The Road No. 13 restaurant serves North Indian and Indo-Chinese dishes.'},
  {key:'luna-east:vacs',id:'vacs-pastries-jubilee-hills',name:"Vac’s Pastries",category:'Jubilee Hills · Bakery and café',
    center:[-492.39,-304.09],pin:[-492.24,-302.23],angle:-.58,polar:.95,span:5.8,radius:3.13,lift:1.03,
    clearTrees:[-494.8,-305.21,-491.86,-301.53],
    importance:2,labelSpan:76,footprintIds:['7656d48d-314c-4193-a901-49b3777ac48c','0a78cda5-2fae-488f-be46-500990df69c9'],
    footprintHeights:[.79,.56],aliases:["Vac's Pastries",'Vacs Jubilee Hills','Vacs Road 10'],
    fact:'The bakery at 116/A on Road No. 10 sells cakes and individual pastries alongside sandwiches, pizzas and rolls.'},
];
