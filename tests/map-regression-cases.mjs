import { unproject } from '../src/geo.mjs';
import { encodeView } from '../src/view-state.mjs';

const sceneLayers = {labels:true,traffic:true,boats:true,trees:true,trains:false,flights:false,stations:true};

export const mapRegressionCases = [
  {
    id:'durgam-cheruvu', name:'Durgam Cheruvu bridge', kind:'road',
    at:[-795.5,-297.9], spans:[108,50,25], angle:.8, polar:.92, time:'day', place:'durgam-bridge',
    routes:[
      {name:'Westbound deck seam', way:[[-622.07,-245.16],[-817.13,-291.47],[-831.4,-303.06]], grades:[1,1]},
      {name:'Eastbound deck seam', way:[[-829.02,-302.51],[-817.38,-292.81],[-621.52,-245.69]], grades:[1,1]},
    ],
  },
  {
    id:'hitec-ramp', name:'HITEC City north ramp', kind:'road',
    at:[-865.37,-555.24], spans:[145,66,23], angle:.67, polar:.93, time:'day',
    routes:[
      {name:'Northbound', way:[[-867.8,-547.85],[-865.37,-555.24],[-862.02,-566.31]], grades:[1,0]},
      {name:'Southbound', way:[[-860.99,-566.32],[-864.63,-555.08],[-867.34,-547.15]], grades:[0,1]},
    ],
  },
  {
    id:'greenlands-ramp', name:'Ameerpet Greenlands merge', kind:'road',
    at:[-84.34,-373.49], spans:[119,49,24], angle:.7, polar:.94, time:'night',
    routes:[
      {name:'West ramp to flyover', way:[[-98.72,-340.33],[-84.34,-373.49],[-76,-407.14]], grades:[1,1]},
    ],
  },
  {
    id:'lb-nagar-underpass', name:'LB Nagar underpass and flyover', kind:'road',
    at:[912.98,651.34], spans:[144,57,26], angle:.83, polar:.93, time:'day', place:'lb-nagar-junction',
    routes:[
      {name:'Northeast underpass', way:[[899.4,664.76],[910.07,653.77],[914.79,648.37],[930.16,627.24]], grades:[0,-1,0], profile:'lb-nagar-underpass'},
      {name:'Southwest underpass', way:[[931.16,627.97],[915.82,649.11],[911.1,654.76],[900.35,665.64]], grades:[0,-1,0], profile:'lb-nagar-underpass'},
    ],
    crossing:{raised:[[909.95,647.36],[930.76,662.44]], lower:[[910.07,653.77],[914.79,648.37]]},
  },
  {
    id:'lb-nagar-station-approach',name:'LB Nagar Metro and D-Mart forecourt',kind:'terrain',
    route:'lb-nagar-to-saroornagar',at:[876.6,616.1],spans:[68,35,18],angle:.79,polar:.94,time:'day',
    place:'metro-l-b-nagar',model:'saroornagar-street-station',ground:[[875.653,615.948],[877.549,616.171]],
    access:'lb-nagar-arm-c',
  },
  {
    id:'saroornagar-sbh',name:'SBH Road connection to the lake',kind:'terrain',
    route:'lb-nagar-to-saroornagar',at:[879.607,633.886],spans:[74,38,19],angle:-.76,polar:.94,time:'night',
    model:'saroornagar-street-sbh',ground:[[879.607,633.886]],
  },
  {
    id:'saroornagar-bund-east',name:'Saroornagar Bund Road east approach',kind:'terrain',
    route:'lb-nagar-to-saroornagar',at:[810.134,608.644],spans:[78,40,21],angle:-.72,polar:.93,time:'night',
    model:'saroornagar-street-bund-east',ground:[[810.134,608.644]],
  },
  {
    id:'saroornagar-bund-road',name:'Saroornagar Bund Road connector',kind:'terrain',
    route:'lb-nagar-to-saroornagar',at:[803,605],spans:[80,42,21],angle:.88,polar:.95,time:'day',
    model:'saroornagar-street-bund-west',ground:[[800.113,603.705],[805.172,606.097]],
  },
  {
    id:'saroornagar-park-edge',name:'Saroornagar park-side storefront and pavement',kind:'terrain',
    route:'lb-nagar-to-saroornagar',at:[698.812,550.783],spans:[69,35,19],angle:.67,polar:.93,time:'day',
    model:'saroornagar-street-park-edge',ground:[[698.812,550.783]],
  },
  {
    id:'priyadarshini-park-approach',name:'Priyadarshini Park lakeside entrance',kind:'terrain',
    route:'lb-nagar-to-saroornagar',at:[699.7,553.4],spans:[75,36,19],angle:-.68,polar:.93,time:'night',
    place:'priyadarshini-park',model:'priyadarshini-park',ground:[[699.722,553.404]],
    viewport:{width:390,height:780,mobile:true},
  },
  {
    id:'uppal-skywalk-approaches',name:'Uppal Skywalk, Nagole shelters, and NH 163 branch',kind:'metro-structures',
    at:[1013,40],spans:[100,54,26],angle:.8,polar:.93,time:'night',place:'metro-uppal',access:'uppal-skywalk',
    raised:[[1010.55,46.38],[1014.65,44.33],[1025.40,41.23]],
  },
  {
    id:'iiit-campus-shared-spaces',name:'IIIT Hyderabad amphitheatre and outdoor courts',kind:'terrain',
    at:[-1243.3,-477],spans:[78,35,14.2],angle:-.64,polar:.95,time:'day',place:'iiit-hyderabad',model:'iiit-hyderabad',
    ground:[[-1243.9,-478.1],[-1241.55,-475.34],[-1240.25,-477.02]],
  },
  {
    id:'iiit-campus-west',name:'IIIT Hyderabad Felicity Ground and Research Street',kind:'terrain',
    at:[-1258.1,-458.6],spans:[78,35,15.3],angle:1.31,polar:.95,time:'night',place:'iiit-hyderabad',model:'iiit-hyderabad',
    ground:[[-1258.1,-458.6],[-1231.032,-455.363]],viewport:{width:390,height:780,mobile:true},
  },
  {
    id:'singos-tank', name:'Singos Tank water', kind:'water', place:'zoo-singos-tank',
    at:[-224.25,612.3], spans:[205,67,17], angle:.58, polar:.89, time:'day',
    wet:[[-224.25,612.3],[-227.4,613.7]],
  },
  {
    id:'durgam-water',name:'Durgam Cheruvu water against the granite shore',kind:'water',
    at:[-811,-285],spans:[421,119,33],angle:-.72,polar:.96,time:'night',
    water:'Durgam Cheruvu',wet:[[-813,-283],[-800,-302],[-790,-311]],
  },
  {
    id:'rukn-ud-daula', name:'Rukn-ud-Daula Lake and island', kind:'water', place:'rukn-ud-daula-lake',
    at:[-238.7,812.5], spans:[153,53,19], angle:2.42, polar:.93, time:'day',
    wet:[[-238,815.7],[-243,812.8]], dry:[[-235.5,813.49]],
  },
  ...['day','night'].map(time=>({
    id:'safilguda-'+time,name:'Safilguda Lake shoreline ('+time+')',kind:'water',place:'safilguda-mini-tank-bund',
    at:[758.1,-643.9],spans:[455,102,28],angle:.88,polar:.96,time,
    water:'Safilguda Lake Park',wet:[[755,-649],[758.8,-644]],dry:[[765,-663.8]],
  })),
  ...['day','night'].map((time,index)=>({
    id:'indira-pond-'+time,name:'Indira Park pond detail ('+time+')',kind:'water-detail',
    at:[199,-96],spans:[84,42,26,19,index?15.3:14],angle:index?2.07:.94,polar:.89,time,
    place:'indira-park',model:'indira-park',wet:[[199,-96],[200,-95]],
    viewport:index?{width:390,height:780,mobile:true}:undefined,
  })),
  {
    id:'kbr-pond',name:'KBR Park pond detail',kind:'water-detail',place:'kbr-national-park',
    at:[-441.98,-191.95],spans:[86,28,19,14],angle:-.72,polar:.91,time:'day',
    model:'kbr-national-park',wet:[[-441.98,-191.95]],
  },
  {
    id:'kapra-water-detail',name:'Kapra Lake detail through zoom',kind:'water-detail',
    at:[939,-991],spans:[130,58,32,21,15.3],angle:1.62,polar:.9,time:'night',
    wet:[[939,-991]],wideSpan:255,viewport:{width:390,height:780,mobile:true},
  },
  ...['day','night'].flatMap((time,index)=>[
    {
      id:'hussain-water-detail-'+time,name:'Hussain Sagar waterfront detail ('+time+')',kind:'water-detail',
      at:index?[109,-60]:[52,-343],wet:[index?[109,-60]:[52,-343]],
      spans:[280,212,130,55,index?15.3:14],wideSpan:460,angle:index?1.94:-.8,polar:.93,time,
      viewport:index?{width:390,height:780,mobile:true}:undefined,
    },
    {
      id:'safilguda-water-detail-'+time,name:'Safilguda shoreline detail ('+time+')',kind:'water-detail',
      at:index?[756,-642]:[752,-670],wet:[index?[756,-642]:[752,-670]],
      spans:[170,133,89,42,index?15.3:14],wideSpan:270,angle:index?-1.8:.65,polar:.93,time,
      viewport:index?{width:390,height:780,mobile:true}:undefined,
    },
  ]),
  {
    id:'ramakrishnapuram-water-detail',name:'Ramakrishnapuram Cheruvu detail through zoom',kind:'water-detail',
    at:[734,-791],wet:[[734,-791]],spans:[118,54,22,15.3],wideSpan:255,angle:1.21,polar:.9,time:'night',
    viewport:{width:390,height:780,mobile:true},
  },
  {
    id:'durgam-detail-fade',name:'Durgam Cheruvu shoreline fade',kind:'water-detail',
    at:[-813,-283],wet:[[-813,-283]],spans:[202,154,89,32,14],wideSpan:315,angle:-.72,polar:.96,time:'day',
  },
  {
    id:'exotic-aviary', name:'Exotic Aviary building clearance', kind:'aviary', place:'zoo-aviary',
    at:[-163.97,586.55], spans:[136,54,24], angle:.42, polar:.9, time:'day',
    model:'nehru-zoological-park',
    buildingProbes:[[-165.739,582.760],[-166.402,583.510],[-165.128,584.602],[-164.402,585.781],[-161.475,589.835]],
  },
  {
    id:'khajaguda', name:'Khajaguda ridge terrain contact', kind:'terrain', place:'khajaguda-hills',
    at:[-1067.1,-55.8], spans:[154,84,26], angle:-.68, polar:.88, time:'day',
    model:'khajaguda-hills', ground:[[-1094,-51],[-1085,-58],[-1065,-46],[-1041,-67]],
  },
  {
    id:'charminar-card', name:'Charminar mobile framing', kind:'card', place:'charminar',
    at:[104,478], spans:[54], angle:.7, polar:.94, time:'night',
    viewport:{width:390,height:780,mobile:true},
  },
  {
    id:'osman-sagar-water-detail',name:'Osman Sagar wide and close water',kind:'water-detail',route:'expansion',expansion:'reservoirs',
    at:[-1754.03,338.2],wet:[[-1754.03,338.2]],spans:[303,238,170,108,35],wideSpan:700,
    angle:-.73,polar:.94,time:'day',place:'osman-sagar',fullReservoir:'Osman Sagar',
  },
  {
    id:'himayat-sagar-water-detail',name:'Himayat Sagar wide and close water at night',kind:'water-detail',route:'expansion',expansion:'reservoirs',
    at:[-1144.76,1017.98],wet:[[-1144.76,1017.98]],spans:[303,238,170,108,35],wideSpan:700,
    angle:.86,polar:.93,time:'night',place:'himayat-sagar',fullReservoir:'Himayat Sagar',
    viewport:{width:390,height:780,mobile:true},
  },
  {
    id:'reservoirs-approach',name:'Narsingi and Gandipet approach road joins',kind:'expansion',route:'expansion',
    expansion:'reservoirs',at:[-1210.39,210.77],roadProbes:[[-1210.39,210.77],[-1210.21,209.98]],
    spans:[78,38,17],angle:-.79,polar:.94,time:'night',
  },
  {
    id:'ramoji-nh65',name:'NH65 road join at ORR Exit 11',kind:'expansion',route:'expansion',
    expansion:'ramoji',at:[2050.6,976.5],roadProbes:[[2050.59,975.43],[2050.1,977.78]],
    spans:[100,48,19],angle:.67,polar:.94,time:'day',
  },
  {
    id:'iit-hyderabad-entrance',name:'IIT Hyderabad NH65 entrance and measured ground',kind:'expansion',route:'expansion',
    expansion:'iit-hyderabad',at:[-3652.06,-1945.4],roadProbes:[[-3652.06,-1945.4],[-3652.3,-1944.42]],
    spans:[100,44,18],angle:.87,polar:.93,time:'day',place:'iith-main-gate',returnFromCampus:true,
  },
  {
    id:'iit-hyderabad-library',name:'IIT Hyderabad Knowledge Resource Centre at night',kind:'expansion',route:'expansion',
    expansion:'iit-hyderabad',at:[-3616.29,-2084.82],model:'iith-library',nightLights:true,
    spans:[42,27,15.3],angle:-.58,polar:.91,time:'night',place:'iith-library',
    viewport:{width:390,height:780,mobile:true},
  },
  {
    id:'gandipet-landscape-park',name:'Gandipet Landscape Park paths and lights',kind:'expansion',route:'expansion',
    expansion:'reservoirs',at:[-1582.59,257.37],model:'gandipet-landscape-park',nightLights:true,
    spans:[90,55,28],angle:-.73,polar:.94,time:'night',place:'gandipet-landscape-park',
  },
  {
    id:'himayatsagar-eco-hill-park',name:'Himayat Sagar Eco Hill Park boardwalk and lights',kind:'expansion',route:'expansion',
    expansion:'reservoirs',at:[-969.18,987.07],model:'himayatsagar-eco-hill-park',nightLights:true,
    spans:[105,68,31],angle:-.72,polar:.94,time:'night',place:'himayatsagar-eco-hill-park',
  },
  {
    id:'ramoji-eureka-set',name:'Ramoji Eureka gateway at night',kind:'expansion',route:'expansion',
    expansion:'ramoji',at:[2261.56,1683.02],model:'ramoji-eureka',nightLights:true,lampPool:true,
    spans:[94,51,24],angle:.68,polar:.93,time:'night',place:'ramoji-eureka',
  },
  {
    id:'ramoji-baahubali-set',name:'Ramoji Baahubali set against hillside',kind:'expansion',route:'expansion',
    expansion:'ramoji',at:[2432.14,1823.26],model:'ramoji-baahubali',
    spans:[110,67,26],angle:-.67,polar:.94,time:'day',place:'ramoji-baahubali',
  },
  {
    id:'osman-spillway-deck',name:'Osman Sagar spillway and aligned crest road',kind:'expansion',route:'expansion',
    expansion:'reservoirs',at:[-1572.04,325.84],model:'osman-sagar-dam',roadArtworkClear:true,
    roadProbes:[[-1573.29,322.06],[-1572.04,325.84],[-1570.79,329.62]],
    spans:[52,32,17],angle:1.24,polar:.91,time:'day',place:'osman-sagar-dam',
  },
  {
    id:'himayat-spillway-deck',name:'Himayat Sagar spillway and aligned crest road',kind:'expansion',route:'expansion',
    expansion:'reservoirs',at:[-1069.02,821.52],model:'himayat-sagar-dam',roadArtworkClear:true,nightLights:true,
    roadProbes:[[-1071.26,817.97],[-1069.02,821.52],[-1066.77,825.07]],
    spans:[58,39,20],angle:1.76,polar:.91,time:'night',place:'himayat-sagar-dam',
  },
  {
    id:'jewel-of-nizam-minar',name:'Jewel of Nizam tower at Gandipet',kind:'expansion',route:'expansion',
    expansion:'reservoirs',at:[-1580.17,182.09],model:'jewel-of-nizam-minar-gandipet',nightLights:true,
    spans:[65,38,18],angle:.92,polar:.91,time:'night',place:'jewel-of-nizam-minar-gandipet',
  },
  {
    id:'mrugavani-entry',name:'Mrugavani National Park roadside entrance',kind:'expansion',route:'expansion',
    expansion:'reservoirs',at:[-1378.51,567.36],model:'mrugavani-main-gate',nightLights:true,
    spans:[62,36,17],angle:-.41,polar:.91,time:'night',place:'mrugavani-main-gate',
  },
  {
    id:'ramoji-japanese-garden',name:'Ramoji Japanese Garden pond and pavilion',kind:'expansion',route:'expansion',
    expansion:'ramoji',at:[2301.32,1659.73],model:'ramoji-japanese-garden',
    spans:[75,42,18],angle:.62,polar:.94,time:'day',place:'ramoji-japanese-garden',
  },
  {
    id:'esi-outlet',name:'Esi water joins across the ORR at every zoom',kind:'water-detail',route:'expansion',
    expansion:'reservoirs',at:[-978,860],wet:[[-984.91,861.87],[-949.64,855.23]],
    spans:[220,90,38],wideSpan:280,angle:.47,polar:.92,time:'day',
  },
  {
    id:'ramoji-sun-fountain',name:'Sun Fountain stays inside the island between both roads',kind:'expansion',route:'expansion',
    expansion:'ramoji',at:[2283.26,1601.35],model:'ramoji-sun-fountain',roadArtworkClear:true,nightLights:true,
    roadProbes:[[2276.23,1600.65],[2275.31,1602.15],[2290.38,1601.18]],
    spans:[64,36,24],angle:.78,polar:.92,time:'night',place:'ramoji-sun-fountain',
  },
  {
    id:'all-saints-church-trimulgherry',name:'All Saints Gothic facade and garden lighting',kind:'site',route:'cantonment',
    at:[541.8, -779.35],spans:[88, 40, 20],angle:-2.393,polar:.94,time:'night',
    place:'all-saints-church-trimulgherry',model:'all-saints-church-trimulgherry',nightLights:true,
  },
  {
    id:'trimulgherry-jail',name:'Trimulgherry reformatory masonry and main exterior',kind:'site',route:'cantonment',
    at:[489.86, -727.75],spans:[75, 43, 22],angle:0.81,polar:.94,time:'day',
    place:'trimulgherry-jail',model:'trimulgherry-jail',
  },
  {
    id:'garrison-wesley-church',name:'Garrison Wesley roof, porch and lanterns',kind:'site',route:'cantonment',
    at:[530.25, -821.59],spans:[71, 34, 17],angle:0.68,polar:.94,time:'night',
    place:'garrison-wesley-church',model:'garrison-wesley-church',nightLights:true,
  },
  {
    id:'lal-bazaar-market-trimulgherry',name:'Lal Bazaar market frontage after dark',kind:'site',route:'cantonment',
    at:[506.5, -824.2],spans:[90, 48, 30],angle:0.91,polar:.94,time:'night',
    place:'lal-bazaar-market-trimulgherry',model:'lal-bazaar-market-trimulgherry',nightLights:true,
  },
  {
    id:'gunrock-hill',name:'Gunrock granite outcrops and turreted reservoir',kind:'site',route:'cantonment',
    at:[416.1, -820.9],spans:[135, 65, 32],angle:2.15,polar:.94,time:'day',
    place:'gunrock-hill',model:'gunrock-hill',
  },
  {
    id:'rail-alwal',name:'Alwal MMTS shelters, platform windows and footbridge',kind:'site',route:'cantonment',
    at:[525.3, -1120.2],spans:[82, 42, 24],angle:0.67,polar:.94,time:'night',
    place:'rail-alwal',model:'rail-alwal',nightLights:true,
  },
  {
    id:'alwal-rythu-bazaar',name:'Alwal market sheds and loading court',kind:'site',route:'cantonment',
    at:[534.3, -1128.25],spans:[90, 41, 22],angle:0.59,polar:.94,time:'night',
    place:'alwal-rythu-bazaar',model:'alwal-rythu-bazaar',nightLights:true,
  },
  {
    id:'st-michaels-school-old-alwal',name:'St Michaels School and sports court',kind:'site',route:'cantonment',
    at:[393.8, -1271.1],spans:[70, 37, 23],angle:0.37,polar:.94,time:'night',
    place:'st-michaels-school-old-alwal',model:'st-michaels-school-old-alwal',nightLights:true,
  },
  {
    id:'karkhana-temple-arch',name:'Karkhana arch and Vikrampuri storefronts',kind:'site',route:'cantonment',
    at:[377.16, -614.85],spans:[78, 39, 22],angle:-2.563,polar:.94,time:'night',
    place:'karkhana-temple-arch',model:'karkhana-temple-arch',nightLights:true,
  },
  {
    id:'secunderabad-club',name:'Secunderabad Club portico and night lighting',kind:'site',route:'cantonment',
    at:[347.4, -529.56],spans:[86, 44, 23],angle:-2.113,polar:.94,time:'night',
    place:'secunderabad-club',model:'secunderabad-club',nightLights:true,
  },
  {
    id:'alwal-flyover',name:'Alwal flyover ramps and pavement alignment',kind:'road',route:'cantonment',
    at:[532.1,-1099.4],spans:[70,40,22],angle:.92,polar:.94,time:'day',
    routes:[{name:'Railway crossing',way:[[522.82,-1086.19],[530.19,-1096.84],[533.94,-1101.86],[538.83,-1123.28]],grades:[0,1,0],profile:'alwal-flyover'}],
  },
  {
    id:'uoh-idrc',name:'UoH IDC ring, courtyard and night lighting',kind:'site',route:'tellapur',
    at:[-1512.84,-579.52],spans:[86,48,30],angle:.65,polar:.94,time:'night',
    place:'uoh-idrc',model:'uoh-idrc',nightLights:true,
  },
  {
    id:'uoh-amphitheatre',name:'UoH amphitheatre seating bowl and stage',kind:'site',route:'tellapur',
    at:[-1538.33,-536.86],spans:[72,34,21],angle:2.49,polar:.94,time:'night',
    place:'uoh-amphitheatre',model:'uoh-amphitheatre',nightLights:true,
  },
  {
    id:'uoh-half-moon-water',name:'Half Moon Lake retains water through its zoom transition',kind:'water-detail',route:'tellapur',
    at:[-1548,-647.9],wet:[[-1548,-647.9],[-1551,-649.2]],waterName:'Half Moon Lake',
    spans:[110,71,35],wideSpan:185,angle:.52,polar:.94,time:'day',place:'uoh-half-moon-lake',
  },
  {
    id:'gopanpally-lake-water',name:'Gopanpally Lake maintains its shoreline at close zoom',kind:'water-detail',route:'tellapur',
    at:[-1711.4,-509.8],wet:[[-1711.4,-509.8],[-1715,-513]],waterName:'Gopanpally Lake',
    spans:[122,70,41],wideSpan:218,angle:.73,polar:.94,time:'day',place:'gopanpally-lake',
  },
  {
    id:'tifr-hyderabad',name:'TIFR campus frontage and entrance lighting',kind:'site',route:'tellapur',
    at:[-1702.62,-437.83],spans:[98,56,29],angle:1.18,polar:.94,time:'night',
    place:'tifr-hyderabad',model:'tifr-hyderabad',nightLights:true,
  },
  {
    id:'honer-aquantis',name:'Honer Aquantis towers at Gopanpally Lake',kind:'site',route:'tellapur',
    at:[-1737.68,-518.38],spans:[135,75,45],angle:.67,polar:.94,time:'day',
    place:'honer-aquantis',model:'honer-aquantis',
  },
  {
    id:'manjeera-diamond',name:'Manjeera Diamond Towers in Gopanpally',kind:'site',route:'tellapur',
    at:[-1738.12,-558.88],spans:[105,66,38],angle:.58,polar:.94,time:'night',
    place:'manjeera-diamond-towers',model:'manjeera-diamond-towers',nightLights:true,
  },
  {
    id:'aparna-towers-zicon',name:'Aparna Sarovar Zicon facades near campus',kind:'site',route:'tellapur',
    at:[-1606.48,-658.11],spans:[130,82,47],angle:.88,polar:.94,time:'day',
    place:'aparna-sarovar-zicon',model:'aparna-sarovar-zicon',
  },
  {
    id:'primark-cygnus',name:'Primark Cygnus in Gopanpally',kind:'site',route:'tellapur',
    at:[-1696.57,-549.25],spans:[75,50,28],angle:2.5,polar:.94,time:'day',
    place:'primark-cygnus',model:'primark-cygnus',
  },
  {
    id:'primark-inspira',name:'Primark Inspira in Miyapur',kind:'site',route:'tellapur',
    at:[-1055.82,-1101.44],spans:[102,70,43],angle:.39,polar:.94,time:'night',
    place:'primark-inspira',model:'primark-inspira',nightLights:true,
  },
  {
    id:'tellapur-sayuk',name:'Tellapur Road and the My Home Sayuk skyline',kind:'site',route:'tellapur',
    at:[-1788.51,-602.99],spans:[144,95,57],angle:.6,polar:.94,time:'night',
    place:'my-home-sayuk',model:'my-home-sayuk',nightLights:true,
  },
  {
    id:'tellapur-tridasa',name:'My Home Tridasa towers on Radial Road 7',kind:'site',route:'tellapur',
    at:[-2181.66,-716.28],spans:[144,94,55],angle:.8,polar:.94,time:'day',
    place:'my-home-tridasa',model:'my-home-tridasa',
  },
  {
    id:'ramoji-regional',name:'Ramoji Film City is visible from the regional view',kind:'regional-landmark',
    route:'west-campus',expansion:'ramoji',at:[900,740],spans:[7300],angle:0,polar:.94,time:'day',place:'ramoji-film-city',
  },
  {
    id:'kokapet-crown',name:'SAS Crown close-up with night lighting',kind:'expansion',route:'west-campus',
    expansion:'reservoirs',at:[-1335.1,40.39],spans:[131,70,38],angle:.66,polar:.94,time:'night',
    place:'sas-crown',model:'sas-crown',nightLights:true,
  },
  {
    id:'allu-cinema',name:'ALLU Cinemas facade and illuminated entrance',kind:'expansion',route:'west-campus',
    expansion:'reservoirs',at:[-1285.8,168.8],spans:[108,46,24],angle:1.06,polar:.94,time:'night',
    place:'allu-cinemas',model:'allu-cinemas',nightLights:true,
  },
  {
    id:'npci-puppalaguda',name:'NPCI facade and entrance lighting',kind:'site',route:'west-campus',
    at:[-1206.9,54.32],spans:[96,54,28],angle:2.77,polar:.93,time:'night',
    place:'npci-puppalaguda',model:'npci-puppalaguda',nightLights:true,
  },
  {
    id:'my-home-avatar',name:'Avatar towers and courtyard at night',kind:'site',route:'west-campus',
    at:[-1166,74],spans:[108,65,38],angle:2.55,polar:.94,time:'night',
    place:'my-home-avatar',model:'my-home-avatar',nightLights:true,
  },
  {
    id:'gsm-mall-miyapur',name:'Miyapur mall facade and the Mumbai Highway approach',kind:'site',route:'west-campus',
    at:[-1371.71,-1021.8],spans:[113,57,28],angle:.42,polar:.93,time:'night',
    place:'gsm-mall',model:'gsm-mall',nightLights:true,
  },
  {
    id:'ncc-urban-one',name:'NCC Urban One and the ORR cycling corridor',kind:'expansion',route:'west-campus',
    expansion:'reservoirs',at:[-1239,151],spans:[145,75,44],angle:.22,polar:.94,time:'night',
    place:'ncc-urban-one',model:'ncc-urban-one',nightLights:true,
  },
  {
    id:'my-home-raka',name:'My Home Raka tower opposite GSM Mall',kind:'site',route:'west-campus',
    at:[-1369.65,-998.4],spans:[82,54,32],angle:2.17,polar:.94,time:'day',
    place:'my-home-raka',model:'my-home-raka',
  },
  {
    id:'my-home-jewel',name:'My Home Jewel residential blocks and grounds',kind:'site',route:'west-campus',
    at:[-1352.5,-967.5],spans:[110,61,42],angle:.68,polar:.94,time:'day',
    place:'my-home-jewel',model:'my-home-jewel',
  },
  {
    id:'malla-reddy-narayana',name:'Malla Reddy Narayana hospital and emergency lighting',kind:'site',route:'west-campus',
    at:[-340.02,-1549.26],spans:[96,54,28],angle:1.0,polar:.93,time:'night',
    place:'malla-reddy-narayana-hospital',model:'malla-reddy-narayana-hospital',nightLights:true,
  },
  {
    id:'uoh-igm-library',name:'University of Hyderabad library and wooded grounds',kind:'site',route:'west-campus',
    at:[-1437.92,-532.3],spans:[122,65,34],angle:.96,polar:.94,time:'day',
    place:'uoh-library',model:'uoh-library',
  },
  {
    id:'mgit-campus',name:'MGIT five-block campus and north entrance',kind:'expansion',route:'west-campus',
    expansion:'reservoirs',at:[-1521.5,157],spans:[112,62,35],angle:.55,polar:.94,time:'day',
    place:'mahatma-gandhi-institute-gandipet',model:'mahatma-gandhi-institute-gandipet',
  },
  {
    id:'cbit-campus',name:'CBIT courts, main academic block and lit approaches',kind:'expansion',route:'west-campus',
    expansion:'reservoirs',at:[-1545,146],spans:[110,60,36],angle:2.84,polar:.94,time:'night',
    place:'chaitanya-bharathi-gandipet',model:'chaitanya-bharathi-gandipet',nightLights:true,
  },
  {
    id:'city-overview',name:'City resets the full view and reveals the featured landmarks',kind:'overview',route:'overview',
    at:[-365,120],spans:[2500],angle:0,polar:.94,time:'day',
  },
  {
    id:'ramoji-studio-road',name:'Ramoji main road beyond the studio gate',kind:'expansion',route:'expansion',
    expansion:'ramoji',at:[2293.41,1581.21],roadProbes:[[2298.2,1572.65],[2278.54,1608.39]],
    spans:[113,72,45],angle:-.56,polar:.94,time:'night',
  },
  {
    id:'iit-outdoor-track',name:'IIT running track alongside the TiHAN access road',kind:'expansion',route:'expansion',
    expansion:'iit-hyderabad',at:[-3602.19,-2196.19],model:'iith-athletics-track',roadArtworkClear:true,
    roadProbes:[[-3594.67,-2196.65],[-3594.69,-2202.14],[-3594.91,-2182.84]],
    spans:[60,43,34],angle:.63,polar:.91,time:'night',place:'iith-athletics-track',nightLights:true,
  },
  {
    id:'manasa-ridges',name:'Manasa Hills outcrops appear without selecting the quarry',kind:'expansion',route:'expansion',
    expansion:'reservoirs',at:[-853.3,1131.4],model:'manasa-outcrops-1',
    spans:[330,210,145],angle:.55,polar:.94,time:'day',
  },
  {
    id:'manasa-quarry-pool',name:'Texas Rock Valley quarry pools remain visible close up',kind:'water-detail',route:'expansion',
    expansion:'reservoirs',at:[-768,1156.82],model:'manasa-hills-quarry',waterName:'Texas Rock Valley',wet:[[-770.53,1157.03],[-774.83,1156.38]],
    spans:[75,45,19],angle:.73,polar:.91,time:'day',place:'manasa-hills-quarry',
  },
  {
    id:'mrugavani-deer',name:'Mrugavani spotted deer at the forest clearing',kind:'expansion',route:'expansion',
    expansion:'reservoirs',at:[-1428.86,523.30],model:'mrugavani-chital-0-0',
    spans:[54,31,16],angle:-.37,polar:.93,time:'day',
  },
  {
    id:'ramoji-mughal-garden',name:'Ramoji Mughal Garden and channel',kind:'expansion',route:'expansion',
    expansion:'ramoji',at:[2264.52,1667.94],model:'ramoji-mughal-garden',
    spans:[75,42,20],angle:.62,polar:.94,time:'night',place:'ramoji-mughal-garden',
  },
];

export function caseView(scene,span=scene.spans[0]) {
  const [lon,lat]=unproject(...scene.at);
  return {lon,lat,span,angle:scene.angle,polar:scene.polar,time:scene.time,
    place:scene.place??'overview',layers:{...sceneLayers}};
}

export function replayView(base,scene,span) {
  const url=new URL(base);
  url.hash=encodeView(caseView(scene,span));
  return url.href;
}
