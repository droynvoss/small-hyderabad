import type { CitySite } from './city-site-places';

// Published pins (lat, lon) anchor the search. Centres and orientation follow
// the mapped buildings. The Road 63A listings sit on the street itself.
const places={
  // https://indiarestros.com/r/granohyd-jubilee-hills-6vddpp7q3b 17.42730, 78.41353
  // https://www.swiggy.com/city/hyderabad/grano-coffee-affairs-jubilee-hills-rest1057629
  // Plot 1263/A/1 adjoins Luna Books (1263A). The exact lease boundary is inferred.
  grano:{id:'grano-jubilee-hills',name:'Grano Coffee Affairs',category:'Jubilee Hills · Café and restaurant',
    center:[-547.03,-251.67],angle:-.76,span:5.9,radius:3,lift:1.19,
    footprintIds:['2eb441c2-86f6-4fdf-af50-77ef79c375f4'],footprintHeights:[1.12],
    aliases:['Grano Hyderabad','Grano Road 63A','Granohyd'],
    fact:'Grano serves coffee and Continental dishes on Road No. 63A. A translucent canopy shelters the outdoor tables.'},
  // https://indiarestros.com/r/daak-coffee-house-jubilee-hills-yjevq790g6 17.42778, 78.41299
  daak:{id:'daak-coffee-house',name:'Daak Coffee House',category:'Jubilee Hills · Coffee house',
    center:[-553.28,-252.04],angle:2.54,span:5.2,radius:3,lift:1.01,
    footprintIds:['9f6385c0-cb3b-4682-8d67-003294fc43f4'],footprintHeights:[.95],
    aliases:['Daak Coffee House Road 63A','Daak Coffee Jubilee Hills'],
    fact:'Daak occupies two floors at Plot 1293/A. Potted plants frame the steps up to the coffee house.'},
  // https://indiarestros.com/r/fat-pigeon-jubilee-hills-zf0e6phrfs 17.42554, 78.40853
  pigeon:{id:'fat-pigeon-jubilee-hills',name:'Fat Pigeon',category:'Jubilee Hills · Rooftop bar',
    center:[-599.15,-229.64],angle:-.66,span:6.8,radius:3.4,lift:2.54,
    footprintIds:['b1d52524-1901-4b24-9e23-8a0cddae8b3b'],footprintHeights:[2.12],
    aliases:['Fat Pigeon Bar Hop','Fat Pigeon Road 45'],
    fact:'Fat Pigeon combines a multilevel bar with an open rooftop terrace above Road No. 45.'},
  // https://indiarestros.com/r/the-citadel-jubilee-hills-6swxa4kyps 17.42476, 78.40958
  citadel:{id:'the-citadel-jubilee-hills',name:'The Citadel',category:'Jubilee Hills · Bar and restaurant',
    center:[-588.19,-219.77],angle:-.70,span:5.5,radius:3,lift:1.40,
    footprintIds:['f1da205f-a0ae-4a36-9290-499f57ad1b53'],footprintHeights:[1.31],
    aliases:['Citadel Road 45','The Citadel Jubilee Hills','Sai Nilayam Road 45'],
    fact:'The Citadel serves North and South Indian dishes alongside pizza at Sai Nilayam, 1364 Road No. 45.'},
  // https://wanderlog.com/place/details/1553538/united-kitchens-of-india 17.42630, 78.40779
  kitchens:{id:'united-kitchens-of-india',name:'United Kitchens of India',category:'Jubilee Hills · Indian restaurant',
    center:[-607.54,-237.04],angle:-.72,span:5.6,radius:3,lift:1.38,
    footprintIds:['8759982c-0cbe-4121-8201-1bb9eb8a0e85'],footprintHeights:[1.28],
    aliases:['United Kitchens Jubilee Hills','UKI Road 45'],
    fact:'At Plot 1187 on Road No. 45, the menu brings together several regional cuisines, including Andhra, Bengali and Chettinad cooking.'},
} satisfies Record<string,Pick<CitySite,'id'|'name'|'category'|'center'|'angle'|'span'|'radius'|'lift'|'footprintIds'|'footprintHeights'|'aliases'|'fact'>>;

export type LunaWestVenue=keyof typeof places;
export type LunaWestKey=`luna-west:${LunaWestVenue}`;
export const lunaWestSites:CitySite[]=(Object.keys(places) as LunaWestVenue[]).map(k=>({
  ...places[k],key:`luna-west:${k}`,importance:3,labelSpan:81,detailSpan:[46,92],labelRequiresModel:false,
}));
