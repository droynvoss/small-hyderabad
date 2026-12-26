import type { CitySite } from './city-site-places';
import type { Building, Road } from './region';
import type { MapPoint } from './transit-data';
import broadwayFootprint from './banjara-bsr-one-footprint.json';

import { northParadePlaces } from './north-parade-places';
import { begumpetRowPlaces } from './begumpet-row-places';

export const centralPlaces = {
  ...northParadePlaces,
  ...begumpetRowPlaces,
  mantra:{
    id:'cinepolis-mantra-mall',name:'Cinépolis, Mantra Mall',category:'Upparpally · Shopping and cinema',
    center:[-469.6,573.33],span:13,angle:-1.61,lift:4.61,radius:7.1,
    importance:3,labelSpan:160,footprintIds:['bf2ed3a8-05eb-4db3-9e1d-a3b90593db66'],footprintHeights:[4.4],
    aliases:["Cinepolis","Mantra Mall","Cinepolis Attapur","Cinepolis Upparpally"],
    fact:'The multiplex occupies the upper floors of Mantra Mall on the Inner Ring Road near Attapur.',
  },
  pizzaAttapur:{
    id:'dominos-attapur',name:'Domino’s Pizza, Attapur',category:'Attapur · Restaurant',
    center:[-376.37,403.41],span:4.7,angle:-1.38,lift:1.6,radius:2.75,
    importance:3,labelSpan:90,footprintIds:['466d4623-cd55-47c1-afed-6cee316197d6'],footprintHeights:[1.39],
    aliases:["Domino's","Domino's Pizza Attapur","Dominos Attapur","AGRR Arcade"],
    fact:'The ground-floor restaurant in AGRR Arcade faces pillar 127 of the PV Narasimha Rao Expressway.',
  },
  fortuneNine:{
    id:'adp-fortune-nine',name:'ADP, Fortune 9',category:'Somajiguda · Office',
    center:[-68.28,-221.65],span:15,angle:0.38,lift:5.16,radius:7.6,
    importance:3,labelSpan:170,footprintIds:['6524bab4-f0be-440d-814b-87e3ef900bb1'],footprintHeights:[4.95],
    aliases:["ADP","ADP Somajiguda","Fortune 9","Fortune Nine Raj Bhavan Road"],
    fact:'ADP’s Somajiguda office is in Fortune 9, set back from Raj Bhavan Road beside Katriya Hotel.',
  },
  greenlandsLab:{
    id:'dr-reddys-greenlands',name:'Dr Reddy’s, Greenlands',category:'Ameerpet · Pharmaceutical office',
    center:[-124.11,-348.58],span:6.9,angle:0.04,lift:1.76,radius:3.1,
    importance:3,labelSpan:107,footprintIds:['3048e3f4-6625-468c-b50f-58677eee1404'],footprintHeights:[1.55],
    aliases:["Dr Reddy's","Dr Reddy’s Laboratories Ameerpet","Dr Reddys Greenlands"],
    fact:'The company listed this Greenlands address in Ameerpet as its registered office in its 2007–08 annual report.',
  },
  centralPlaza:{
    id:'ratnadeep-somajiguda',name:'Ratnadeep, Somajiguda',category:'Somajiguda · Supermarket',
    center:[-86.87,-228.58],span:6.2,angle:1.31,lift:1.97,radius:3.45,
    importance:3,labelSpan:102,footprintIds:['072ab581-9ed9-44e5-b6eb-237f9211aefc'],footprintHeights:[1.76],
    aliases:["Ratnadeep Supermarket","Ratnadeep Raj Bhavan Road","Central Plaza Somajiguda"],
    fact:'The supermarket occupies the street level of Central Plaza on Raj Bhavan Road.',
  },
  spectra:{
    id:'apollo-spectra-ameerpet',name:'Apollo Spectra, Ameerpet',category:'Ameerpet · Hospital',
    center:[-134.13,-363.93],span:7.6,angle:2.17,lift:3.0,radius:4.2,
    importance:3,labelSpan:117,footprintIds:['82b91c16-bb55-4f63-b2b3-be2413b55f37'],footprintHeights:[2.79],
    aliases:["Apollo Spectra Hospitals","Apollo Spectra Hospitals Ameerpet","Apollo Shyam Karan Road"],
    fact:'Apollo Spectra’s Ameerpet hospital is on Shyam Karan Road in Anandbagh. A covered entrance faces the street.',
  },
  toyotaBasheer:{
    id:'toyota-basheerbagh',name:'Toyota, Basheerbagh',category:'Basheerbagh · Car showroom',
    center:[124.38,42.64],span:5.85,angle:-1.21,lift:1.82,radius:3.35,
    importance:3,labelSpan:101,footprintIds:['21292dcf-cc78-4765-b6e6-fcbc0a206fe1'],footprintHeights:[1.61],
    aliases:["Toyota showroom","Toyota Basheer Bagh","Toyota Basheerbagh"],
    fact:'The showroom stands beside the former police commissioner’s office on the road from Basheerbagh towards Hyderguda.',
  },
  dmartHyderguda:{
    id:'dmart-hyderguda',name:'DMart, Hyderguda',category:'Hyderguda · Supermarket',
    center:[180.0,69.09],span:6.25,angle:-0.87,lift:1.7,radius:3.35,
    importance:3,labelSpan:103,footprintIds:['19607292-2a03-4d62-8db0-ecc83e6d94d1'],footprintHeights:[1.49],
    aliases:["Dmart","D Mart Hyderguda","D-Mart Himayatnagar","Saffron Towers"],
    fact:'The Hyderguda store is in Saffron Towers, on the road towards Basheerbagh near the old MLA quarters.',
  },
  malakpetDigital:{
    id:'reliance-digital-malakpet',name:'Reliance Digital, Malakpet',category:'Malakpet · Electronics showroom',
    center:[395.69,346.31],span:6.55,angle:1.97,lift:1.58,radius:3.53,
    importance:3,labelSpan:108,footprintIds:['b882de7a-80bf-4508-81b1-866a61cf1bfa'],footprintHeights:[1.37],
    aliases:["Reliance Digital","Reliance Digital Malakpet Main Road","Maram Sathish Central"],
    fact:'The Malakpet showroom is in Maram Sathish Central on the main road through Municipal Colony.',
  },
  spencerAttapur:{
    id:'spencers-hyper-attapur',name:'Spencer’s Hyper, Attapur',category:'Attapur · Hypermarket',
    center:[-388.22,391.11],span:8.5,angle:0.65,lift:1.29,radius:4.95,
    importance:3,labelSpan:117,footprintIds:['7d5c1722-f9bd-4034-9b63-fc65939fda5f'],footprintHeights:[1.08],
    aliases:["Spencer's","Spencers Attapur","Spencers Hyper Kanta Reddy Nagar"],
    fact:'The Attapur hypermarket in Kanta Reddy Nagar has a broad forecourt beside the PV Narasimha Rao Expressway.',
  },
  jamun:{
    id:'jamun-jubilee-hills',name:'Jamun, Jubilee Hills',category:'Jubilee Hills · Restaurant',
    center:[-527.8,-322.98],span:7.3,angle:2.67,lift:1.35,radius:4.7,
    importance:3,labelSpan:118,footprintIds:['10443e67-e0a8-4087-852a-0414acb50eaf'],footprintHeights:[0.929],
    aliases:['Jamun Hyderabad','Jamun Road 10'],
    fact:'Jamun serves regional Indian food beside PMJ Jewels on Road No. 10. A tiled roof shades the veranda.',
  },
  hashi:{
    id:'hashi-jubilee-hills',name:'Hashi, Jubilee Hills',category:'Jubilee Hills · Restaurant',
    center:[-504.74,-319.69],span:4.25,angle:0.415,lift:1.82,radius:2.8,
    importance:3,labelSpan:100,footprintIds:['85d23c77-9a7c-4676-8beb-eff394c77745'],footprintHeights:[1.63],
    aliases:['Hashi','Hashi Road 45'],
    fact:'This Jubilee Hills restaurant serves Japanese and other East Asian dishes on the ground floor of a building on Road No. 45.',
  },
  star92:{
    id:'starbucks-road-92',name:'Starbucks, Road No. 92',category:'Jubilee Hills · Café',
    center:[-519.5,-132.94],span:4.8,angle:2.64,lift:0.88,radius:2.8,
    importance:3,labelSpan:96,footprintIds:['b382362b-c60d-4254-9ce1-abf075734894'],footprintHeights:[0.685],
    aliases:['Starbucks Film Nagar','Starbucks','Starbucks Jubilee Hills','Starbucks Road 92'],
    fact:'The Road No. 92 Starbucks is on the stretch of Jubilee Hills near Apollo Hospital.',
  },
  countryOven:{
    id:'country-oven-srinagar-colony',name:'Country Oven, Srinagar Colony',category:'Srinagar Colony · Bakery',
    center:[-284.94,-282.38],span:4.3,angle:-0.28,lift:1.22,radius:2.4,
    importance:3,labelSpan:92,footprintIds:['405c7ac2-12fa-4842-a6c0-8e207dc06a9f'],footprintHeights:[1.03],
    aliases:['Country Oven','Country Oven Sri Nagar Colony'],
    fact:'The Srinagar Colony branch of this Hyderabad bakery sells cakes, pastries and savoury snacks.',
  },
  joyalukkas:{
    id:'joyalukkas-punjagutta',name:'Joyalukkas, Punjagutta',category:'Punjagutta · Jewellery showroom',
    center:[-123.11,-252.87],span:7.1,angle:-1.83,lift:1.8,radius:4.8,
    importance:3,labelSpan:113,footprintIds:['8365327b-faf1-42b3-b355-9a05164b533a'],footprintHeights:[1.61],
    aliases:['Joyalukkas','Joy Alukkas','Joyalukkas Panjagutta'],
    fact:'The Punjagutta jewellery showroom faces Begumpet Road on a wedge-shaped block.',
  },
  digitalPJ:{
    id:'reliance-digital-punjagutta',name:'Reliance Digital, Punjagutta',category:'Punjagutta · Electronics showroom',
    center:[-121.08,-227.96],span:6.25,angle:-0.52,lift:2.11,radius:3.7,
    importance:3,labelSpan:112,footprintIds:['674ac406-a9e4-43b7-9d8f-9067b5ee8620'],footprintHeights:[1.92],
    aliases:['Reliance Digital Panjagutta','Reliance Digital Store','Reliance Digital Punjagutta'],
    fact:'A red and white sign marks the entrance to this electronics showroom on the Punjagutta shopping corridor.',
  },
  rbiHyd:{
    id:'reserve-bank-of-india-hyderabad',name:'Reserve Bank of India, Hyderabad',category:'Saifabad · Regional office',
    center:[19.51,-4.11],span:12.6,angle:1.2,lift:3.06,radius:6,
    importance:3,labelSpan:162,footprintIds:['4a5b6130-7078-46b8-b348-9ee862a40b23'],footprintHeights:[2.87],
    aliases:['RBI Hyderabad','Reserve Bank of India','RBI Saifabad','Reserve Bank Hyderabad'],
    fact:'The Reserve Bank opened its Hyderabad office in 1956. The regional office stands on Secretariat Road in Saifabad.',
  },
  ghmcHQ:{
    id:'ghmc-head-office',name:'GHMC Head Office',category:'Tank Bund Road · Municipal office',
    center:[111.97,-30.71],span:14,angle:0.119,lift:3.1,radius:7.3,
    importance:3,labelSpan:179,footprintIds:['be98b602-b963-4d18-9b76-0f01b7991297'],footprintHeights:[2.91],
    aliases:['Greater Hyderabad Municipal Corporation','GHMC Headquarters','GHMC Tank Bund'],
    fact:'The city’s municipal head office is on Tank Bund Road. Its long entrance canopy faces the road.',
  },
  induDeluxe:{
    id:'hotel-indu-deluxe-saifabad',name:'Hotel Indu Deluxe, Saifabad',category:'Saifabad · Restaurant',
    center:[24.74,5.28],span:4.5,angle:1.415,lift:1.08,radius:2.7,
    importance:3,labelSpan:93,footprintIds:['22b53c0d-a68e-4fe5-8193-f06df48f8ff0'],footprintHeights:[0.89],
    aliases:['Indu Deluxe','Hotel Indu Deluxe','Hotel Indu Delux','Indu Deluxe Saifabad'],
    fact:'Beside the Reserve Bank, the Saifabad branch of Indu Deluxe specialises in Telugu meals.',
  },
  shahOld:{
    id:'shah-ghouse-shah-ali-banda',name:'Shah Ghouse, Shah Ali Banda',category:'Old City · Restaurant',
    center:[62.05,634.51],span:5.1,angle:0.78,lift:1.83,radius:2.8,
    importance:3,labelSpan:100,footprintIds:['858c801f-734c-4dd7-a85e-b1ca7058b945'],footprintHeights:[1.64],
    aliases:['Shah Ghouse Cafe','Shaghouse Cafe','Shah Ghouse Shalibanda','Shah Ghouse Roop Lal Bazar'],
    fact:'This Old City branch of Shah Ghouse is in Roop Lal Bazar at Shah Ali Banda, near Karachi Bakery.',
  },
  katriya:{
    id:'katriya-hotel-towers',name:'Katriya Hotel & Towers',category:'Somajiguda · Hotel',
    center:[-58.65,-219.78],span:12,angle:-1.05,lift:3.64,radius:5.2,
    importance:3,labelSpan:162,footprintIds:['9c74836c-9d19-4324-8cb0-823137468d9c'],footprintHeights:[3.45],
    aliases:['Katriya Hotel','Katriya Towers','Katriya Somajiguda'],
    fact:'A colonnaded porch marks the entrance to Katriya Hotel & Towers, set back from the main road in Somajiguda.',
  },
  sakshi:{
    id:'sakshi-towers-banjara-hills',name:'Sakshi Towers',category:'Banjara Hills · Newspaper office',
    center:[-149.58,-94.47],span:9,angle:-1.56,lift:3.87,radius:4.2,
    importance:3,labelSpan:134,footprintIds:['0d023ab1-a255-4358-afbd-cc46c05b1034'],footprintHeights:[3.68],
    aliases:['Sakshi Telugu Daily','Sakshi Office','Sakshi TV'],
    fact:'Sakshi, the Telugu daily, has its Hyderabad office on Road No. 1 in Banjara Hills.',
  },
  tvfive:{
    id:'tv5-news-jubilee-hills',name:'TV5 News',category:'Jubilee Hills · Television studio',
    center:[-504.16,-257.06],span:8,angle:-2.64,lift:2.37,radius:4.2,
    importance:3,labelSpan:126,footprintIds:['386b2d61-6c61-4ec6-8d52-2c6956d81caf'],footprintHeights:[2.18],
    aliases:['TV5 Office','TV 5','Shreya Broadcasting'],
    fact:'Shreya Broadcasting runs the Telugu news channel TV5 from Road No. 1 in Jubilee Hills.',
  },
  satyam:{
    id:'aaa-cinemas-ameerpet',name:'AAA Cinemas at Asian Satyam Mall',category:'Ameerpet · Multiplex and shopping mall',
    center:[-171.09,-357.93],span:10.8,angle:-1.91,lift:3.5,radius:5.7,
    importance:3,labelSpan:158,footprintIds:['bb555ef3-bb87-4eea-9be5-073891b6adc7'],footprintHeights:[3.31],
    aliases:['AAA Cinemas','Asian Satyam Mall','Asian Allu Arjun Cinemas','Satyam Theatre'],
    fact:'Asian Allu Arjun Cinemas takes its initials from the actor and Asian Cinemas. The multiplex stands on Satyam Theatre Road.',
  },
  tarakarama:{
    id:'asian-tarakarama-cineplex',name:'Asian Tarakarama Cineplex',category:'Kachiguda · Cinema',
    center:[243.53,161.59],span:8,angle:2.57,lift:1.54,radius:4.3,
    importance:3,labelSpan:118,footprintIds:['5dff9e6a-1e7e-48e1-90bc-c62f13e5c18b'],footprintHeights:[1.35],
    aliases:['Tarakarama Cinema','Tarakarama Complex','Taraka Rama Complex','Tarakarama Theatre','Taraka Rama Cinema','Asian Tarakarama'],
    fact:'The theatre at Kachiguda Cross Roads reopened as Asian Tarakarama Cineplex beside Maheshwari Parmeshwari Mall.',
  },
  abode:{
    id:'hotel-abode-lakdikapul',name:'Hotel Abode',category:'Lakdikapul · Hotel',
    center:[0.98,-2.74],span:8.8,angle:1.64,lift:2.08,radius:4.1,
    importance:3,labelSpan:130,footprintIds:['cdb03e04-9f19-45b1-bc66-33630c6c8e5f'],footprintHeights:[1.89],
    aliases:['Abode Hotel','Hotel Abode Lakdikapool'],
    fact:'A broad white canopy shelters the drop-off outside this Lakdikapul hotel.',
  },
  aazebo:{
    id:'aazebo-tolichowki',name:'Aazebo, Tolichowki',category:'Salarjung Colony · Arabian restaurant',
    center:[-434.73,97.77],span:5,angle:2.64,lift:1.51,radius:2.6,
    importance:3,labelSpan:98,footprintIds:['ba0a5769-bbb9-4650-b568-f3fed584128a'],footprintHeights:[1.32],
    aliases:['Aazebo','Aazebo The Royal Arabian Restaurant','Aazebo Rethibowli'],
    fact:'The Tolichowki branch of Aazebo serves Arabian and Mughlai dishes, including large mixed platters for sharing.',
  },
  mcube:{
    id:'asian-m-cube-mall-attapur',name:'Asian M Cube Mall',category:'Attapur · Mall and multiplex',
    center:[-369.43,370.77],span:10,angle:-1.3,lift:1.92,radius:6.7,
    importance:3,labelSpan:158,footprintIds:['3adfd239-3d21-4a85-b6e6-79a18deca050'],footprintHeights:[1.73],
    aliases:['MCube Mall','M Cube Mall','Asian Cinemas Attapur'],
    fact:'Look for the vertical fins on this long mall near pillar 118 of the PV Narasimha Rao Expressway. Asian Cinemas occupies the first floor.',
  },
  kamat:{
    id:'kamat-hotel-saifabad',name:'Kamat Hotel',category:'Saifabad · Vegetarian restaurant',
    center:[25.41,8.14],span:6,angle:1.51,lift:1.47,radius:3.2,
    importance:3,labelSpan:114,footprintIds:['a6e2bd87-7086-41a9-b330-433e09a3cfb3'],footprintHeights:[1.28],
    aliases:['Kamat Hotel Lakdikapul','Kamat Hotel Saifabad','Kamath Hotel',"Hotel Kamat"],
    fact:'This vegetarian restaurant on Secretariat Road serves both North and South Indian food near the Reserve Bank of India.',
  },
  asha:{
    id:'asha-hospital-banjara-hills',name:'Asha Hospital',category:'Banjara Hills · Hospital',
    center:[-323.65,-179.93],span:7,angle:2.53,lift:1.61,radius:3.3,
    importance:3,labelSpan:114,footprintIds:['72d29354-dea6-48b3-879b-24115e7a0bfe'],footprintHeights:[1.42],
    aliases:['Asha Hospital Road 14','Asha Psychiatric Hospital'],
    fact:'The main hospital of the Asha group is on Road No. 14 in Resham Bagh, Banjara Hills.',
  },
} satisfies Record<string,Omit<CitySite,'key'>>;

const places = {
  ...centralPlaces,
  levantage:{
    id:'le-vantage-jubilee-hills',name:'Lé Vantage Cafe Bar',category:'Jubilee Hills · Café and bar',
    center:[-501.36,-279.02],span:6.4,angle:.165,lift:1.12,radius:3.1,
    importance:3,labelSpan:112,footprintIds:['ceedc71e-5406-44aa-8b99-b0ac4048e170'],footprintHeights:[.89],
    aliases:['Le Vantage Cafe Bar','Le Vantage','LeVantage Jubilee Hills'],
    fact:'Look for white arches and dark ironwork at this café and bar on Road No. 13.',
  },
  theory:{
    id:'theory-cafe-jubilee-hills',name:'Theory Café & Dessert Bar',category:'Jubilee Hills · Café',
    center:[-534.25,-298.39],span:6.8,angle:-2.02,lift:.84,radius:3.1,
    importance:3,labelSpan:103,footprintIds:['566daa7b-33f3-4569-bbb5-5b259d29f31a'],footprintHeights:[.67],
    aliases:['Theory Cafe','Theory Cafe and Dessert Bar','Theory Dessert Bar'],
    fact:'Theory started with a homemade cupcake. Today, the café serves coffee and desserts beside a leafy patio in Jubilee Hills.',
  },
  beyond:{
    id:'beyond-coffee-jubilee-hills',name:'Beyond Coffee',category:'Jubilee Hills · Café',
    center:[-555.4,-273.97],span:7,angle:-1.55,lift:1.09,radius:3.2,
    importance:3,labelSpan:106,footprintIds:['79e83163-7ddf-41dd-9358-a3183efc7b34'],footprintHeights:[.94],
    aliases:['Beyond Coffee Road 36','Beyond Coffee Jubilee Hills'],
    fact:'Beyond Coffee has a terrace set back from the traffic on Jubilee Hills Road No. 36.',
  },
  tanishq:{
    id:'tanishq-punjagutta',name:'Tanishq, Punjagutta',category:'Greenlands Road · Jewellery showroom',
    center:[-91.17,-286.79],span:13,angle:-1.32,lift:2.46,radius:4.2,
    importance:3,labelSpan:123,footprintIds:['c1879c7f-e8ed-46a0-b662-e0a1944a7462'],footprintHeights:[2.27],
    aliases:['Tanishq Jewellery','Tanishq Panjagutta','Thanishq Jewellery','Tanishq Begumpet'],
    fact:'The Punjagutta showroom faces Greenlands Road beside the Oasis Centre, near the Begumpet shopping district.',
  },
  greenpark:{
    id:'greenpark-hyderabad',name:'Greenpark Hyderabad',category:'Greenlands · Hotel',
    center:[-119.35,-349.86],pin:[-119.07,-352.1],span:14.8,angle:1.24,lift:1.96,radius:7.3,
    importance:3,labelSpan:141,detailSpan:[64,119],clearTrees:[-122.5,-355.5,-115.6,-344.6],
    footprintIds:['323b10a9-bf7b-4455-beb7-90af9b74dc96'],footprintHeights:[1.86],
    aliases:['Greenpark Hotel','Hotel Green Park','Green Park Begumpet','Tulips Greenpark'],
    fact:'The driveway off Greenlands Road leads to Greenpark’s covered entrance. The hotel’s restaurant, Tulips, serves South Indian breakfasts and biryani.',
  },
  marigold:{
    id:'marigold-hyderabad',name:'Marigold by Greenpark',category:'Greenlands · Hotel',
    center:[-110.08,-361.26],pin:[-109.03,-363.8],span:17.8,angle:.72,lift:2.48,radius:8,
    importance:3,labelSpan:141,detailSpan:[64,119],clearTrees:[-114.88,-367.8,-105.1,-354.9],
    footprintIds:['29a92b55-c5c1-45f5-920d-6166989c90d3'],footprintHeights:[2.24],
    aliases:['Marigold Hotel','Marigold Hyderabad','Marigold Begumpet','Mekong Marigold'],
    fact:'Set back behind Greenpark on the same Greenlands campus, Marigold is home to the pan-Asian restaurant Mekong.',
  },
  broadway:{
    id:'broadway-banjara-hills',name:'Broadway',category:'Banjara Hills · Department store',
    center:[-363.58,-223.72],pin:[-362.9,-220.15],span:20,angle:.22,lift:2.77,radius:9,
    importance:4,labelSpan:230,detailSpan:[72,134],footprintIds:['bsr-one-banjara'],footprintHeights:[2.54],
    aliases:['BSR One','Broadway Department Store','Broadway Road 2','Foodstories Hyderabad'],
    fact:'You can do a grocery run here too. Foodstories shares the building with Broadway on Road No. 2.',
  },
  qmart:{
    id:'q-mart-uptown-banjara',name:'Q Mart at Uptown Banjara',category:'Banjara Hills · Supermarket',
    center:[-283.06,-242.18],span:16,angle:.39,lift:2.39,radius:5,
    importance:3,labelSpan:150,footprintIds:['e243fbdc-dfa1-4690-aedf-03443766dc4f'],footprintHeights:[2.18],
    aliases:['Uptown Banjara','Q-Mart Banjara Hills','Q Mart Road 3'],
    fact:'The Banjara Hills Q Mart occupies two floors of Uptown Banjara at the Road No. 3 junction.',
  },
  zouq:{
    id:'zouq-banjara-hills',name:'Zouq',category:'Banjara Hills · Restaurant',
    center:[-386.0,-215.95],pin:[-386.6,-213.95],span:12,angle:-.23,lift:1.38,radius:4,
    importance:2,labelSpan:104,footprintIds:['94ee382e-2046-435c-a6e3-e48b2f4f613b'],footprintHeights:[1.23],
    aliases:['Zouq Banjara Hills','Imran Plaza'],
    fact:'This Turkish restaurant occupies the first floor of Imran Plaza on Road No. 2.',
  },
  karafa:{
    id:'karafa-banjara-hills',name:'Karafa',category:'Banjara Hills · Café',
    center:[-344.49,-223.77],span:11,angle:-.14,lift:1.31,radius:3.2,
    importance:2,labelSpan:100,footprintIds:['8a3ed2b5-b674-4ca9-bb0e-7a4e5d46b317'],footprintHeights:[1.12],
    aliases:['Karafa Road 2'],
    fact:'Karafa’s Banjara Hills café has a tall glazed street frontage with a planted strip along the windows.',
  },
  dosa:{
    id:'house-of-dosas-banjara-hills',name:'House of Dosas',category:'Banjara Hills · Restaurant',
    center:[-379.29,-206.5],span:9,angle:-1.13,lift:.67,radius:3,
    importance:2,labelSpan:78,footprintIds:['44d00b98-e96f-4a43-a9cf-2093aa8432e1'],footprintHeights:[.50],
    aliases:['House of Dosas Kaifi Azmi Road'],
    fact:'The small dosa shop sits in the lane opposite Park Hyatt.',
  },
  concu:{
    id:'concu-banjara-hills',name:'Conçu',category:'Banjara Hills · Patisserie',
    center:[-329.1,-191.72],pin:[-329.48,-191.66],span:11,angle:-1.81,polar:.88,lift:.68,radius:4.5,
    importance:2,labelSpan:106,footprintIds:['3003f7be-958c-4aa3-a774-6cb106b2e4ae'],footprintHeights:[.66],clearTrees:[-330.6,-193.8,-327.35,-190.15],
    aliases:['Concu Banjara Hills','Conçu Road 14'],
    fact:'The Road No. 14 pâtisserie opens through a low concrete entrance into a planted courtyard with outdoor seating.',
  },
  alliance:{
    id:'alliance-francaise-house-hyderabad',name:'Alliance Française House',category:'Banjara Hills · Cultural centre',
    center:[-317.77,-255.12],pin:[-316.83,-254.02],span:10,angle:.97,polar:.78,lift:1.52,radius:4,
    importance:3,labelSpan:146,footprintIds:['66966557-e883-4789-a134-edbaf3244054'],footprintHeights:[1.36],
    aliases:['Alliance Francaise Hyderabad','Alliance Française of Hyderabad','AFH'],
    fact:'The Aurora Colony centre houses French classes, a media library and an auditorium for cultural programmes.',
  },
  sai:{
    id:'sri-sathya-sai-nigamagamam',name:'Sri Sathya Sai Nigamagamam',category:'Srinagar Colony · Cultural and spiritual centre',
    center:[-311.72,-273.52],span:27,angle:-1.16,lift:2.13,radius:12,
    importance:4,labelSpan:185,detailSpan:[76,133],clearTrees:[-316.6,-277.9,-307.5,-270.5],
    footprintIds:['907fb163-c1e5-4982-9ace-d14084213fb9'],footprintHeights:[1.27],
    aliases:['Sri Sathya Sai Baba','Satya Sai Nigamagamam','SSN Auditorium'],
    fact:'The trust’s Srinagar Colony campus has a petal-roofed auditorium, gardens, water features and visitor parking.',
  },
  venkateshwara:{
    id:'sri-venkateshwara-swamy-devasthanam-banjara',name:'Sri Venkateshwara Swamy Devasthanam',
    category:'Banjara Hills · Hindu temple',center:[-311.79,-268.10],pin:[-312.05,-266.35],span:18,angle:-1.09,lift:1.12,radius:8,
    importance:4,labelSpan:159,clearTrees:[-315.45,-270.45,-309.30,-263.95],
    footprintIds:['51522df7-4708-4e50-bb1b-755a8f43acb6','7a4b93d5-fdde-4c7a-9aaa-47334650c493'],
    footprintHeights:[.48,.42],
    aliases:['Venkateswara Temple Srinagar Colony','Balaji Temple Banjara Hills','Sri Venkateshwara Swamy Temple and Kalyana Mandapam'],
    fact:'The Srinagar Colony temple compound includes a gopuram, several shrines and a separate hall.',
  },
} satisfies Record<string,Omit<CitySite,'key'>>;

export type BanjaraRoadsideSite = keyof typeof places;

export const banjaraRoadsideSites:CitySite[]=(Object.keys(places) as BanjaraRoadsideSite[]).map(key=>({
  ...places[key],
  key:`hills-public:${key}`,
}));

// These outlines duplicate canopies, wall segments and service sheds
// rebuilt as part of the adjoining landmark compounds.
export const banjaraPerimeterArtefacts=[
  // Rebuilt as the projecting canopy in Fortune 9’s recessed lobby.
  '0c92c57e-8dc8-405c-9b71-a11dc6f4a7fe',
  // Street kiosks replaced by the fenced mall entrance and landscaped forecourt.
  '62d3829a-a540-4964-91c0-601209333a28','454ff5ba-4fc9-4450-ba64-0c603ed69252',
  // The duplicate inner outline overlaps the roof of Reliance Digital.
  '43247c93-af44-4c70-adf3-7332ad925df9',
  // The surveyed Asha gate canopy is part of the entrance model.
  'b51ac780-e1dc-48fd-9e43-b70c1c4ce9cc',
  // Small sheds/canopy slices at the Greenpark gate and Marigold perimeter drive.
  'c1534c1b-e9aa-475c-b5a3-dadef8a2b40f',
  '38d62058-a4a8-434b-88b6-666319c64e33','fdf15f48-ee87-4e3b-b4e0-a5fbeeac0b09',
  'd1b09021-b3b1-4317-83db-a87b626e2c7c','39aba989-2be8-4851-a095-820ac2a91f1e',
  '2a7883a3-3e80-4a2f-a795-ace4d7868931',
  '3701f6bc-020b-4500-915a-ebb3770cd0eb',
  '2e1afbde-0540-48f2-9934-d4861641a1a8',
  'be2f674a-8592-47b5-b173-5080197c43e7',
  '144c4350-0684-4077-b0d2-87afd5eeb145',
  'bd46cd87-1e0f-43d5-8b5a-e9b5f2a615d3',
  '77a4a622-01db-4239-bcf8-7751ce4a88e7',
  '305e3d0e-c587-418e-a182-bfcaf1575100',
  'e874179f-b525-463d-96ee-94c142e0e92d',
  'c32c1363-13df-497a-b3af-e3ebab3cec38',
];

export const broadwayMassing:{tilePoint:MapPoint;building:Building}={
  tilePoint:places.broadway.center,
  building:{id:'bsr-one-banjara',p:broadwayFootprint as MapPoint[],h:2.54,k:'commercial',facadeColor:'#87979c',facadeMaterial:'glass'},
};

export function banjaraRoadsideAccess(tile:string,road:Road):Road|undefined {
  const [first]=road.p,last=road.p.at(-1);
  if(tile==='-2_-2'&&road.k==='service'&&road.y===1&&first?.join(',')==='-385.1,-211.77'&&last?.join(',')==='-386.91,-215.69'){
    // This is the driveway along Imran Plaza, at the same grade as its entrance.
    return {...road,y:undefined,p:[first,[-385.36,-213.50],[-385.74,-214.50]]};
  }
  if(road.y)return road;
  // The narrow lanes beside Central Plaza and Toyota run flush with the walls.
  if(road.k==='residential'){
    if(tile==='-1_-2'&&first?.join(',')==='-103.96,-226.97'&&last?.join(',')==='-83.84,-230.32')
      return {...road,pavement:.405};
    if(tile==='0_0'&&first?.join(',')==='126.36,41.01'&&last?.join(',')==='124.55,45.95')
      return {...road,pavement:.432};
  }
  if(tile==='-2_1'&&road.k==='service'&&first?.join(',')==='-378.46,368.53'&&last?.join(',')==='-378.48,372.04')
    return {...road,pavement:.299,p:[first,[-373.86,368.81],[-364.16,369.43],...road.p.slice(2)]};
  if(tile==='-1_-2'&&road.k==='service'){
    // The service lane at Satyam skirts the south and north walls.
    if(first?.join(',')==='-177.14,-355.91'&&last?.join(',')==='-177.27,-360.64')
      return {...road,pavement:.295,p:[first,[-175.62,-355.665],[-167.65,-355.139],...road.p.slice(2,6),[-174.5,-360.68],last]};
    // The Marigold drop-off passes under the canopy. Its two parallel
    // approaches run clear of the room wing and the entrance garden.
    const start=first?.join(',');
    if(start==='-117.22,-343.52'&&last?.join(',')==='-105.18,-365.12')
      return {...road,p:[first,[-111.50,-353.66],[-110.13,-355.63],[-109.65,-356.89],[-108.18,-359.16],[-105.18,-365.12]]};
    if(start==='-114.25,-348.91'&&last?.join(',')==='-105.18,-365.12')
      return {...road,pavement:.285,p:[...road.p.slice(0,7),[-114.66,-361.21],[-109.95,-367.6],
        [-109.65,-367.92],[-109.19,-367.94],[-105.66,-365.61],last]};
    if(start==='-115.88,-350.52'&&last?.join(',')==='-117.75,-345.72')
      return {...road,p:[first,[-116.68,-350.15],[-117.53,-349.54],[-117.67,-348.94],last]};
  }
  if(tile==='-2_-1'&&road.k==='residential'&&first?.join(',')==='-276.34,-80.03'&&last?.join(',')==='-249.3,-81.77'){
    // The driveway rounds the clubhouse forecourt before reaching the building.
    return {...road,p:[...road.p.slice(0,-1),[-254.6,-81.56],[-251.88,-81.12],[-249.30,-81.17]]};
  }
  if(tile==='-2_-2'&&road.k==='service'){
    if(first?.join(',')==='-351.82,-221.16'&&last?.join(',')==='-349.17,-221.6')return;
    if(first?.join(',')==='-350.79,-220.2'&&last?.join(',')==='-350.97,-221.3')return;
    if(first?.join(',')==='-364.46,-219.24'&&last?.join(',')==='-359.55,-220.4')return;
    if(first?.join(',')==='-311.74,-262.85'&&last?.join(',')==='-313.69,-267.36')return {...road,p:road.p.slice(0,4)};
    if(first?.join(',')==='-345.39,-221.31'&&last?.join(',')==='-347.83,-220.82'){
      return {...road,p:[last,[-348.76,-222.03],[-348.92,-224.02],[-348.92,-225.37]]};
    }
    if(first?.join(',')==='-349.1,-220.56'&&last?.join(',')==='-351.65,-220'){
      return {...road,p:[[-348.85,-220.57],[-348.98,-222.04],[-349.20,-224.00],[-349.78,-227.70],[-350.09,-229.64],[-350.44,-232.88],[-350.49,-233.64],[-350.77,-233.89],[-353.04,-233.90],[-353.60,-233.54],[-353.33,-230.59],[-353.10,-229.59],[-352.98,-228.73],[-353.04,-225.25],[-352.20,-222.15],[-352.02,-221.49],last]};
    }
  }
  return road;
}
