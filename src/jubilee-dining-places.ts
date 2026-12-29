import type { CitySite } from './city-site-places';

// Published venue pins and the centres of the mapped roofs can differ by a
// forecourt. The plot boundaries and heights are approximate.
const places={
  // https://www.district.in/dining/hyderabad/air-live-jubilee-hills
  air:{id:'air-live-jubilee-hills',name:'Air Live',category:'Jubilee Hills · Rooftop music bar',
    center:[-581.7,-279.48],pin:[-582.04,-280.34],angle:0.9,span:8.3,radius:3.84,lift:2.93,
    footprintIds:['53428ea9-3653-4572-87f2-d21d0ef67050'],footprintHeights:[2.53],
    aliases:['AirLive','Odyssey Mall','Air Live Road 36'],
    fact:'Local bands play on the fifth floor of Odyssey Mall on Road No. 36. Air Live also has outdoor seating on the roof.'},
  // https://www.district.in/dining/hyderabad/nova-club-jubilee-hills
  nova:{id:'nova-club-jubilee-hills',name:'Nova Club',category:'Jubilee Hills · Nightclub',
    center:[-616.36,-311.27],pin:[-615.43,-311.38],angle:-0.64,span:10.1,radius:3.89,lift:3.06,
    footprintIds:['2d6bc908-c123-4a08-adff-c9fd257d4cea'],footprintHeights:[2.66],
    aliases:['Alcazar Mall','Nova Jubilee Hills','Nova Hyderabad'],
    fact:'Nova Club combines a dance floor and a rooftop seating area at Alcazar Mall, Plot 498 on Road No. 36.'},
  // https://www.district.in/dining/hyderabad/prost-jubilee-hills
  prost:{id:'prost-jubilee-hills',name:'Prost Brew Pub',category:'Jubilee Hills · Brewpub',
    center:[-660.26,-272.12],pin:[-660.26,-273.33],angle:2.45,span:6.8,radius:3.51,lift:1.18,
    footprintIds:['99a2fc7c-3ef8-469e-ac04-1abb93fd6af3'],footprintHeights:[1.04],
    aliases:['Prost Brewery','Prost Hyderabad','Prost Road 45'],
    fact:'Prost brews its own beers at Plot 1026, beside Quadro Living on the Road No. 45 approach to the cable bridge.'},
  // https://www.district.in/dining/hyderabad/tabula-rasa-jubilee-hills
  tabula:{id:'tabula-rasa-jubilee-hills',name:'Tabula Rasa',category:'Jubilee Hills · Open-air music bar',
    center:[-665.63,-402.27],pin:[-664.8,-403.01],angle:.58,span:6.9,radius:3.67,lift:0.98,
    footprintIds:['f476305b-8448-48e0-8ae5-3b621f946eb4'],footprintHeights:[0.84],
    aliases:['Tabula Rasa Alfresco Bar','Tabularasa','Tabula Rasa Road 35'],
    fact:'At this bar near Blue Cross on Road No. 35, the audience sits outdoors for live performances.'},
  // https://www.district.in/dining/hyderabad/con%C3%A7u-jubilee-hills
  concu:{id:'concu-jubilee-hills',name:'Conçu, Jubilee Hills',category:'Jubilee Hills · Patisserie',
    center:[-695.9,-352.61],pin:[-694.47,-353.33],angle:1.92,span:5.6,radius:3.72,lift:0.97,
    footprintIds:['171f76ed-824e-480c-8f52-259d3135c3d0'],footprintHeights:[0.83],
    aliases:['Concu Jubilee Hills','Conçu Road 37','Concu Cafe'],
    fact:'The café at Plot 738 on Road No. 37 pairs its pastries and coffee with a Continental menu.'},
  // https://www.district.in/dining/hyderabad/the-hole-in-the-wall-cafe-1-jubilee-hills
  hole:{id:'hole-in-the-wall-cafe-jubilee-hills',name:'The Hole in the Wall Cafe',category:'Jubilee Hills · Breakfast café',
    center:[-684.07,-345.22],pin:[-683.4,-345.09],angle:-2.36,span:5.1,radius:2.26,lift:0.91,
    footprintIds:['75505da4-4fcd-4082-815f-ec6e7a2f6345','d147a806-ee9e-4af5-b456-922df63f7e63'],footprintHeights:[.77,.29],
    aliases:['Hole in the Wall Jubilee Hills','The Hole in the Wall Cafe Hyderabad'],
    fact:'The café at Plot 753 serves breakfast platters, including an English breakfast, alongside its range of omelettes.'},
  // https://www.district.in/dining/hyderabad/vault-brewery-jubilee-hills
  vault:{id:'vault-brewery-jubilee-hills',name:'Vault Brewery',category:'Jubilee Hills · Rooftop brewery',
    center:[-686.16,-367.76],pin:[-686.87,-366.55],angle:.72,span:6.4,radius:3.0,lift:2.14,
    footprintIds:['ae440f1f-728c-44ce-adf1-d55d83beef6f'],footprintHeights:[1.74],
    aliases:['Vault Brewing','Vault Road 36'],
    fact:'Vault brews beer at Plot 644 near Madhapur metro station. The Road No. 36 venue also hosts live music and has a rooftop dining area.'},
  // https://www.district.in/dining/hyderabad/zero40-brewing-jubilee-hills
  zero40:{id:'zero40-brewing-jubilee-hills',name:'Zero40 Brewing',category:'Jubilee Hills · Microbrewery',
    center:[-689.13,-297.58],pin:[-687.83,-296.84],angle:2.47,span:5.5,radius:2.41,lift:1.36,
    footprintIds:['09224215-0abf-40e5-80f0-1a795a6dc604'],footprintHeights:[1.22],
    aliases:['Zero 40 Jubilee Hills','Zero Forty Brewing','Zero40 Road 45'],
    fact:'The name comes from Hyderabad’s 040 telephone code. The Jubilee Hills brewery stands next to Pillar 27 on Road No. 45.'},
  // https://www.district.in/dining/hyderabad/telangana-spice-kitchen-bar-grill-jubilee-hills
  telangana:{id:'telangana-spice-kitchen-jubilee-hills',name:'Telangana Spice Kitchen',category:'Jubilee Hills · Regional restaurant',
    center:[-602.71,-315.04],pin:[-602.73,-314.91],angle:-2.13,span:5.3,radius:2.19,lift:0.89,
    footprintIds:['465f35b5-0ac5-46d0-a751-4970b0480564','6ba70dfc-43b7-4df4-a47f-7bfe1b5fb7ab'],footprintHeights:[0.75,0.6],
    aliases:['TSK Jubilee Hills','Telangana Spice Kitchen Bar and Grill'],
    fact:'The restaurant at Plot 373 on Road No. 10 specialises in the cooking of Telangana.'},
  // https://www.district.in/dining/hyderabad/telugu-medium-kitchen-bar-jubilee-hills
  telugu:{id:'telugu-medium-jubilee-hills',name:'Telugu Medium Kitchen & Bar',category:'Jubilee Hills · Andhra restaurant',
    center:[-647.12,-253.17],pin:[-647.28,-251.23],angle:-0.71,span:5.4,radius:2.86,lift:0.95,
    footprintIds:['89569227-5831-464e-a698-82c46829aa32'],footprintHeights:[0.81],
    aliases:['Telugu Medium Road 46','Telugu Medium Hyderabad'],
    fact:'Sona Reddy Studio used Karimnagar brick and pink lime plaster at this Andhra restaurant on Road No. 46. Brick vaults span the dining spaces.'},
  // https://www.district.in/dining/hyderabad/anaganaga-telugu-culinary-tales-jubilee-hills
  anaganaga:{id:'anaganaga-jubilee-hills',name:'Anaganaga Telugu Culinary Tales',category:'Jubilee Hills · Telugu restaurant',
    center:[-695.59,-301.62],pin:[-696.99,-302.88],angle:2.49,span:5.8,radius:2.97,lift:1.16,
    footprintIds:['c73716ce-36bb-40da-8755-d9ab26717103'],footprintHeights:[1.02],
    aliases:['Anaganaga Road 45','Anaganaga Telugu Restaurant'],
    fact:'This two-storey restaurant on Road No. 45 seats 200 people. Its menu draws on regional ingredients and lesser-known Telugu recipes.'},
  // https://www.district.in/dining/hyderabad/insomnia-jubilee-hills
  insomnia:{id:'insomnia-jubilee-hills',name:'Insomnia',category:'Jubilee Hills · Nightclub',
    center:[-616.39,-292.52],pin:[-616.32,-292.75],angle:-2.12,span:6.7,radius:2.42,lift:2.32,
    footprintIds:['123dd6db-6c22-4055-9bf4-29791f04da47'],footprintHeights:[2.14],
    aliases:['Insomnia Hyderabad','Jaya Chambers','Insomnia Road 36'],
    fact:'This club takes up the third and fourth floors of Jaya Chambers in CBI Colony on Road No. 36.'},
  // https://www.district.in/dining/hyderabad/ouzo-club-kitchen-jubilee-hills
  ouzo:{id:'ouzo-club-kitchen-jubilee-hills',name:'Ouzo Club & Kitchen',category:'Jubilee Hills · Nightclub',
    center:[-692.52,-375.84],pin:[-692.87,-374.83],angle:-0.89,span:9.8,radius:3.83,lift:2.6,
    footprintIds:['a9994182-eefc-4043-9c38-f80ad518e4f4'],footprintHeights:[2.42],
    aliases:['Ouzo Hyderabad','Neeru’s Emporium','Neerus Emporium','Ouzo Club and Kitchen'],
    fact:'Ouzo shares the Neeru’s Emporium building on Road No. 36 near Madhapur metro station.'},
  // https://www.district.in/dining/hyderabad/kissa-coffee-house-jubilee-hills
  kissa:{id:'kissa-coffee-house-jubilee-hills',name:'Kissa Coffee House',category:'Jubilee Hills · Specialty café',
    center:[-609.7,-319.22],pin:[-609.48,-318.93],angle:-0.48,span:5.7,radius:2.71,lift:1.07,
    footprintIds:['538a7350-ad70-405b-b49d-82984afdf9b5'],footprintHeights:[0.89],
    aliases:['Kissa Coffee','Kissa Road 22'],
    fact:'Kissa serves single-origin coffee from Chikmagalur and bakes its desserts in-house. The café has outdoor tables on Road No. 22.'},
  // https://www.district.in/dining/hyderabad/sobremesa-bakehouse-cafe-kitchen-jubilee-hills
  sobremesa:{id:'sobremesa-jubilee-hills',name:'Sobremesa',category:'Jubilee Hills · Café and bakehouse',
    center:[-634.15,-348.47],pin:[-633.06,-347.72],angle:1.23,span:6.7,radius:3.29,lift:1.33,
    footprintIds:['e5e03f9f-bb19-4aea-847c-42c1c03f8b2f'],footprintHeights:[1.15],
    aliases:['Sobremesa Bakehouse Cafe Kitchen','Sobremesa Road 31'],
    fact:'String lights hang over the outdoor tables at this café and bakehouse at Plot 593 on Road No. 31.'},
  // https://www.district.in/dining/hyderabad/subko-specialty-coffee-roasters-jubilee-hills
  subko:{id:'subko-jubilee-hills',name:'Subko, Jubilee Hills',category:'Jubilee Hills · Coffee roastery',
    center:[-596.83,-313.35],pin:[-596.46,-313.48],angle:.12,span:5.9,radius:3.02,lift:1.02,
    footprintIds:['29be1f0c-2139-4292-ab2a-1ca26cd896af'],footprintHeights:[0.84],
    aliases:['Subko Specialty Coffee Roasters Jubilee Hills','Subko Road 22'],
    fact:'Subko’s Jubilee Hills café brings together specialty coffee and fine cacao at Plot 382 on Road No. 22.'},
  // https://www.district.in/dining/hyderabad/tiger-lily-bistro-1-jubilee-hills
  tiger:{id:'tiger-lily-bistro-jubilee-hills',name:'Tiger Lily Bistro',category:'Jubilee Hills · Bistro',
    center:[-578.31,-341.89],pin:[-577.21,-342.06],angle:-1.52,span:5.3,radius:1.96,lift:0.97,
    footprintIds:['d324ab14-33f6-49f8-8486-2e56f37e1288'],footprintHeights:[0.79],
    aliases:['Tiger Lily Cafe','Tiger Lily Road 10'],
    fact:'At Plot 272 on Road No. 10, the bistro pairs a pink interior with a garden behind the building.'},
} satisfies Record<string,Pick<CitySite,'id'|'name'|'category'|'center'|'pin'|'angle'|'span'|'radius'|'lift'|'footprintIds'|'footprintHeights'|'aliases'|'fact'>>;

export type DiningVenue=keyof typeof places;
export type JubileeDiningKey=`jubilee-dining:${DiningVenue}`;

export const jubileeDiningSites:CitySite[]=(Object.keys(places) as DiningVenue[]).map(k=>({
  ...places[k],key:`jubilee-dining:${k}`,importance:3,labelSpan:84,detailSpan:[46,92],polar:1.02,
}));
