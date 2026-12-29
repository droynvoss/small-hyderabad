import type { CitySite } from './city-site-places';

// District listing coordinates are door or street pins. The centres here
// follow the host shells in the building tiles. The nearest frontage is
// inferred at Brew Cow, Bourbon & Breeze, Cafe Graffiti and Velvet.
const places={
  // https://linktr.ee/vasaaracafe
  // https://www.district.in/dining/hyderabad/vasaara-2-banjara-hills
  vasaara:{id:'vasaara-banjara-hills',name:'Vasaara',category:'Banjara Hills · Balcony café',
    center:[-246.07,-177.32],pin:[-246.5,-176.74],angle:0.12,span:7.8,radius:3.98,lift:2.6,
    footprintIds:['2d09d609-1f11-410f-b9c8-5c204c1d64ec'],footprintHeights:[2.48],aliases:["Vasaara Coffee Shop","Vasaara Road 4"],
    fact:'Vasaara serves coffee and South Indian food on a sixth-floor balcony in Green Valley.'},
  // https://www.district.in/dining/hyderabad/churrolto-2-banjara-hills
  churrolto:{id:'churrolto-banjara-hills',name:'Churrolto',category:'Banjara Hills · Café and bakery',
    center:[-187.14,-170.0],pin:[-188.1,-169.62],angle:-0.11,polar:.99,span:3.94,radius:2.6,lift:0.84,
    footprintIds:['ac78ab1c-721a-4151-9aab-27c1925603ff'],footprintHeights:[0.89],aliases:["Churrolto Road 4","Churrolto GVK"],
    fact:'This Road No. 4 café opposite GVK One has a window counter with tall wooden stools.'},
  // https://www.district.in/dining/hyderabad/sozo-cakery-cafe-banjara-hills
  alvo:{id:'alvo-fine-baking-banjara-hills',name:'ALVO Fine Baking',category:'Banjara Hills · Patisserie',
    center:[-339.07,-184.58],pin:[-338.3,-185.91],angle:2.98,span:5.2,radius:2.65,lift:0.95,
    footprintIds:['25f4f3ea-b6c1-4686-973a-b710eaf3a4ba'],footprintHeights:[0.83],aliases:["SOZO Cakery","Alvo Road 14"],
    fact:'The bakery at Plot 302 in GS Nagar serves pastries and desserts just off Road No. 14.'},
  // https://www.district.in/dining/hyderabad/cafin-coffee-kitchen-banjara-hills
  cafin:{id:'cafin-coffee-kitchen-banjara-hills',name:'Cafin Coffee & Kitchen',category:'Banjara Hills · Café',
    center:[-323.48,-115.38],pin:[-324.13,-115.52],angle:-1.77,span:5.3,radius:2.7,lift:0.96,
    footprintIds:['6e40773a-6a1d-4294-85c2-872c3b3902fa'],footprintHeights:[0.56],aliases:["Cafin Road 10","Cafin Coffee and Kitchen"],
    fact:'An arched opening and tall white doors mark the entrance to Cafin on Road No. 10. Plants line the terrace above.'},
  // https://www.district.in/dining/hyderabad/lemerian-workin-cafe-banjara-hills
  lemerian:{id:'lemerian-workin-cafe-banjara-hills',name:'Lemerian Workin Cafe',category:'Banjara Hills · Café',
    center:[-226.86,-25.7],pin:[-226.75,-28.09],angle:3.0,span:7.6,radius:3.88,lift:2.18,
    footprintIds:['25d998bb-2a51-47bf-83a6-3907fc7a04de'],footprintHeights:[2.06],aliases:["Lemerian Workin Café","Emperado Building"],
    fact:'The café occupies the first floor of the Emperado Building, opposite Mahesh Bank.'},
  // https://www.district.in/dining/hyderabad/ala-liberty-banjara-hills
  liberty:{id:'ala-liberty-banjara-hills',name:"A’la Liberty",category:'Banjara Hills · Vegetarian restaurant',
    center:[-219.72,-25.28],pin:[-219.78,-25.91],angle:2.97,span:8.4,radius:4.45,lift:2.49,
    footprintIds:["0c269650-9db6-45a0-a56d-8d48937d78da"],footprintHeights:[2.37],aliases:["Ala Liberty","Leela Gopal Towers","A la Liberty"],
    fact:"The vegetarian buffet occupies the second floor of Leela Gopal Towers, near Century Hospital on Road No. 12."},
  // https://www.district.in/dining/hyderabad/gourmet-baklava-banjara-hills
  // https://www.district.in/dining/hyderabad/all-seasons-restaurant-banjara-hills
  seasons:{id:'all-seasons-restaurant-banjara-hills',name:"All Seasons Restaurant",category:'Banjara Hills · Restaurant',
    center:[-282.64,-223.21],pin:[-281.73,-223.83],angle:2.36,span:6.1,radius:3.23,lift:1.83,
    footprintIds:["924ea4ba-e49f-4b65-9f9c-f603b35e271e"],footprintHeights:[1.71],aliases:["All Seasons Road 3","Gourmet Baklava","Road No. 5 junction"],
    fact:"On the second floor at 8-2-334/4, All Seasons serves North Indian, Chinese and Middle Eastern dishes. Gourmet Baklava shares the address."},
  // https://www.district.in/dining/hyderabad/bourbon-breeze-rooftop-bar-kitchen-banjara-hills
  bourbon:{id:'bourbon-breeze-rooftop-bar-kitchen-banjara-hills',name:"Bourbon & Breeze",category:'Banjara Hills · Rooftop bar',
    center:[-388.89,-194.16],pin:[-389.69,-193.01],angle:2.98,span:5.7,radius:3.02,lift:1.82,
    footprintIds:["3a866abf-1d46-45a4-bc3d-5114dd31a6b5"],footprintHeights:[1.36],aliases:["Bourbon and Breeze","Bourbon & Breeze Rooftop Bar & Kitchen","Road 14 bar"],
    fact:"This third-floor bar in BN Reddy Colony opens onto a terrace with high tables and wicker stools."},
  // https://www.district.in/dining/hyderabad/brew-cow-1-banjara-hills
  brew:{id:'brew-cow-banjara-hills',name:"Brew Cow",category:'Banjara Hills · Café',
    center:[-315.34,-240.88],pin:[-316.58,-240.0],angle:-1.97,span:7.2,radius:3.82,lift:1.06,
    footprintIds:["da4ae2dd-f73b-4b6b-83bb-f03aa50f3242"],footprintHeights:[0.94],aliases:["Brew Cow Sober Bar","Brew Cow Road 2"],
    fact:"Brew Cow calls itself a sober bar. The café pairs coffee and alcohol-free drinks with a mix of South Indian and American food."},
  // https://www.district.in/dining/hyderabad/cafe-graffiti-banjara-hills
  graffiti:{id:'cafe-graffiti-banjara-hills',name:"Cafe Graffiti",category:'Banjara Hills · Café',
    center:[-179.37,-43.17],pin:[-179.12,-44.59],angle:-3.12,span:5.7,radius:3.02,lift:1.47,
    footprintIds:["5cb93eee-0f72-41eb-9138-dc9e09f0e1ab"],footprintHeights:[1.35],aliases:["Café Graffiti","Graffiti Road 13"],
    fact:"Colourful lettering covers the wall beside the booths at this café on Road No. 13."},
  // https://www.district.in/dining/hyderabad/crazy-frog-lounge-bar-banjara-hills
  frog:{id:'crazy-frog-lounge-bar-banjara-hills',name:"Crazy Frog Lounge Bar",category:'Banjara Hills · Lounge bar',
    center:[-376.32,-272.93],pin:[-375.85,-273.94],angle:3.06,span:7.0,radius:3.71,lift:2.08,
    footprintIds:["f9b3b7e0-e7f0-49b0-b3e7-791cadb99f27"],footprintHeights:[1.96],aliases:["Crazy Frog Pub","Vinflora Residency","Crazy Frog Kamalapuri Colony"],
    fact:"The lounge occupies the fourth floor of Vinflora Residency, on the Kamalapuri Colony side of Banjara Hills."},
  // https://www.district.in/dining/hyderabad/exotica-banjara-hills
  exotica:{id:'exotica-banjara-hills',name:"Exotica",category:'Banjara Hills · Rooftop restaurant',
    center:[-294.72,-59.51],pin:[-295.18,-59.36],angle:1.96,span:7.4,radius:3.92,lift:2.54,
    footprintIds:["f1cd6e82-0cf7-45af-94b3-6d7fda1945ce"],footprintHeights:[2.08],aliases:["Zafraan Exotica","12th Square","Exotica Road 12"],
    fact:"On the fifth floor of 12th Square, Exotica has a garden terrace with covered tables and narrow water channels."},
  // https://www.district.in/dining/hyderabad/ohris-eatmor-banjara-hills
  ohris:{id:'ohris-eatmor-banjara-hills',name:"Ohri’s Eatmor",category:'Banjara Hills · Hotel restaurant',
    center:[-275.52,-37.67],pin:[-277.14,-37.24],angle:-1.02,span:7.9,radius:4.19,lift:2.34,
    footprintIds:["872ac50e-30b4-43ef-ad50-d16b3be26e69"],footprintHeights:[2.22],aliases:["Ohri's Banjara","Ohris Banjara","Eatmor Road 12"],
    fact:"Eatmor is the ground-floor restaurant at Ohri’s Banjara on Road No. 12. Its menu includes Mughlai dishes and ice cream sundaes."},
  // https://www.district.in/dining/hyderabad/skypark-cafe-1-banjara-hills
  skypark:{id:'skypark-cafe-banjara-hills',name:"Skypark Cafe",category:'Banjara Hills · Rooftop café',
    center:[-239.61,-34.78],pin:[-239.59,-35.54],angle:-3.14,span:7.0,radius:3.71,lift:2.44,
    footprintIds:["8275d040-4f15-4e22-99b7-5876aba7cb10"],footprintHeights:[1.98],aliases:["Sky Park Cafe","Skypark Road 12","Owner's Pride"],
    fact:"Skypark’s fifth-floor terrace at Owner’s Pride has wicker armchairs facing a glass-walled dining room."},
  // https://www.district.in/dining/hyderabad/the-joint-bar-cafe-banjara-hills
  joint:{id:'the-joint-bar-cafe-banjara-hills',name:"The Joint Bar & Cafe",category:'Banjara Hills · Bar and café',
    center:[-219.28,-140.88],pin:[-219.83,-140.15],angle:-0.25,span:5.7,radius:3.02,lift:0.85,
    footprintIds:["069d7152-1e0a-494e-863d-f53e6a95c97e","3dba340c-6a62-4f02-9bff-cea690a587f7"],footprintHeights:[0.73,0.52],aliases:["The Joint Bar and Cafe","The Joint Banjara"],
    fact:"At The Joint, woven shades hang above the courtyard tables and timber shutters frame the arched openings."},
  // https://www.district.in/dining/hyderabad/velvet-patisserie-banjara-hills
  velvet:{id:'velvet-patisserie-banjara-hills',name:"Velvet Patisserie",category:'Banjara Hills · Patisserie and café',
    center:[-453.61,-91.84],pin:[-451.93,-93.24],angle:2.69,span:6.6,radius:3.5,lift:1.12,
    footprintIds:["b3f24130-e346-4c3f-82d0-832091c1340d"],footprintHeights:[1.0],aliases:["Velvet Pâtisserie","Velvet MLA Colony"],
    fact:"Velvet serves cakes and coffee near Omega Hospitals in MLA Colony. A timber lattice screens its outdoor tables."},
} satisfies Record<string,Omit<CitySite,'key'>>;

export type BanjaraDiningVenue=keyof typeof places;
export type BanjaraDiningKey=`banjara-dining:${BanjaraDiningVenue}`;
export const banjaraDiningSites:CitySite[]=(Object.keys(places) as BanjaraDiningVenue[]).map(k=>({
  ...places[k],key:`banjara-dining:${k}`,importance:3,labelSpan:79,detailSpan:[46,92],polar:1.01,
}));
