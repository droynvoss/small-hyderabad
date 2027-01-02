import * as T from 'three';
import { SiteArt, type Point3, type Ring } from './site-model-kit';
import type { TerrainField } from './terrain';
import { alwalFlyoverLift, rkPuramFlyoverLift } from './hyderabad-flyovers.mjs';
import { smoothRoad, pavementWidth } from './road-layout.mjs';
import { visitStrip } from './map-geometry';
import { mindspaceUnderpassProfile } from './mindspace-underpass.mjs';
import { neredmetRailBridgeCenter, neredmetRailBridgeLift } from './rk-puram';

type Point=[number,number];
type Alignment={id:string;center:Point;direction:Point};
type ApproachSection=[along:number,offset:number,halfWidth?:number];
type Underpass=Alignment&{halfWidth:number;deckHalf:number;approach:number;depth:number;finish:'concrete'|'granite'|'steel'|'painted';
  sections?:ApproachSection[];mural?:string[];soffit?:string;roadClass?:string;roadProfile?:string;clearanceBar?:number;
  surfaceDeck?:[start:number,end:number];sideExit?:[start:number,end:number];
  streetAbove?:boolean;portals?:boolean;dividers?:number[]};
type Gate=Alignment&{halfWidth:number;padHalf:number;rails:[Point,Point][];style:'lane'|'yard'|'main'|'station'|'road'};
type Road={p:readonly (readonly number[])[];y?:number;k?:string;profile?:string};

// Dimensions are map units. Centerlines come from the mapped roads and rails.
const underpasses:Underpass[]=[
  // Malkajagiri Road is drawn in its completed state. The track crosses
  // at an acute angle just north of the curve, between two tiled roads.
  {id:'neredmet-malkajagiri',center:[771.76,-800.57],direction:[0,1],roadClass:'secondary',
    halfWidth:.69,deckHalf:2.42,approach:8.25,depth:.76,finish:'concrete',portals:true,
    sections:[[-8.25,1.94],[-4.82,.71],[-3.25,.32],[-1.22,-.12],[0,0],[2.58,.31],[5.89,.64],[8.25,.67]]},
  {id:'kothaguda',center:[-1049.85,-600.94],direction:[0,1],roadClass:'primary',
    halfWidth:.69,deckHalf:1.94,approach:12.2,depth:.76,finish:'painted',streetAbove:true,
    mural:['#e8aa80','#e0cfab','#e09877','#77a699'],
    sections:[[-12.2,-3.58],[-8.64,-1.94],[-5.52,-.95],[-4.1,-.65],[.94,.14],[5.07,.79],
      [7.05,1.26],[9.56,2.13],[11.39,3.33]]},
  {id:'ayyappa-society',center:[-877.85,-532.27],direction:[.995,.101],roadClass:'secondary',
    halfWidth:.59,deckHalf:2.38,approach:7,depth:.71,finish:'concrete',streetAbove:true},
  {id:'chintalkunta',center:[976,698.59],direction:[1,0],roadClass:'trunk_link',
    halfWidth:.64,deckHalf:3.25,approach:9,depth:.73,finish:'concrete',streetAbove:true,
    sections:[[-9,1.19],[-3.75,.52],[.3,-.04],[1.67,-.06],[3.42,.27],[4.37,.68],[5.5,1.48],[9,3.83]]},
  {id:'inner-ring-road',center:[-351.1,927.06],direction:[.803,.596],roadClass:'trunk',
    halfWidth:1.23,deckHalf:2.45,approach:8,depth:.72,finish:'concrete',streetAbove:true},
  {id:'uppuguda',center:[195.39,697.51],direction:[.99,.14],roadClass:'tertiary',
    halfWidth:.71,deckHalf:1.32,approach:5.4,depth:.67,finish:'granite'},
  {id:'alwal-road',center:[537.76,-1182.82],direction:[.934,.357],roadClass:'secondary',
    halfWidth:.62,deckHalf:.91,approach:6.1,depth:.67,finish:'concrete'},
  {id:'hitec-kukatpally',center:[-856.86,-742.39],direction:[.95,-.312],roadClass:'tertiary',
    halfWidth:.74,deckHalf:1.32,approach:4.75,depth:.66,finish:'concrete'},
  {id:'nanne-estate',center:[-1224.25,-864.53],direction:[-.034,.999],roadClass:'tertiary',
    halfWidth:.56,deckHalf:1.04,approach:4.3,depth:.66,finish:'concrete'},
  {id:'narayanaguda',center:[348.84,-63.71],direction:[0,1],roadClass:'primary',
    halfWidth:.77,deckHalf:.92,approach:4.31,depth:.65,finish:'concrete'},
  {id:'dabeerpura',center:[214.19,411.9],direction:[.96,.28],roadClass:'secondary',
    halfWidth:.61,deckHalf:.83,approach:5.15,depth:.65,finish:'granite'},
  {id:'begumpet-west',center:[-143.54,-487.79],direction:[.986,.168],roadClass:'tertiary',
    halfWidth:1.21,deckHalf:1.5,approach:5.6,depth:.68,finish:'concrete'},
  {id:'chadarghat',center:[307.12,309.54],direction:[.996,.089],roadClass:'trunk',
    halfWidth:1.42,deckHalf:2.41,approach:6.8,depth:.69,finish:'concrete'},
  // Short box crossings beneath the divided outer corridors (OSM way endpoints).
  {id:'passage-211411315',center:[-852.105,2133.955],direction:[-0.83487,0.55045],roadClass:'secondary_link',
    halfWidth:0.59,deckHalf:2.99,approach:7.94,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-319038484',center:[625.425,-2077.840],direction:[0.12498,-0.99216],roadClass:'tertiary',
    halfWidth:0.54,deckHalf:2.60,approach:7.55,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-349616404',center:[80.385,-2214.140],direction:[-0.15906,0.98727],roadClass:'tertiary',
    halfWidth:0.54,deckHalf:2.73,approach:7.68,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-354551880',center:[-465.675,2244.615],direction:[0.01902,0.99982],roadClass:'secondary_link',
    halfWidth:0.59,deckHalf:2.37,approach:7.32,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-362011675',center:[776.845,2121.325],direction:[0.21076,0.97754],roadClass:'secondary_link',
    halfWidth:0.59,deckHalf:2.49,approach:7.44,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-362131220',center:[-767.475,2236.060],direction:[-0.31847,0.94793],roadClass:'secondary_link',
    halfWidth:0.59,deckHalf:3.34,approach:8.29,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-362992415',center:[244.865,2236.220],direction:[-0.07750,-0.99699],roadClass:'secondary_link',
    halfWidth:0.59,deckHalf:2.39,approach:7.34,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-363114936',center:[1604.500,1679.930],direction:[-0.67881,-0.73431],roadClass:'secondary_link',
    halfWidth:0.59,deckHalf:2.34,approach:7.29,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-363894143',center:[-1022.730,780.025],direction:[-0.90842,0.41805],roadClass:'tertiary',
    halfWidth:0.54,deckHalf:2.21,approach:7.16,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-528548441',center:[-370.860,2242.725],direction:[0.01684,0.99986],roadClass:'secondary_link',
    halfWidth:0.59,deckHalf:2.38,approach:7.33,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-529461485',center:[-2068.525,-174.290],direction:[0.46703,-0.88424],roadClass:'secondary',
    halfWidth:0.59,deckHalf:2.41,approach:7.36,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-656863028',center:[-950.875,1648.420],direction:[0.99339,-0.11482],roadClass:'tertiary',
    halfWidth:0.54,deckHalf:2.87,approach:7.82,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-770049421',center:[-2343.625,-1538.320],direction:[-0.27923,-0.96022],roadClass:'secondary',
    halfWidth:0.59,deckHalf:2.49,approach:7.44,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-823774942',center:[-866.860,2105.440],direction:[-0.85249,0.52275],roadClass:'secondary_link',
    halfWidth:0.59,deckHalf:2.49,approach:7.44,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-1123806217',center:[1102.550,1983.520],direction:[0.44558,0.89524],roadClass:'secondary_link',
    halfWidth:0.59,deckHalf:2.45,approach:7.40,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-1206471617',center:[2325.550,211.200],direction:[0.98773,0.15618],roadClass:'secondary',
    halfWidth:0.59,deckHalf:2.37,approach:7.32,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-1206914170',center:[-2412.895,-1276.735],direction:[-0.97470,0.22351],roadClass:'secondary',
    halfWidth:0.59,deckHalf:2.17,approach:7.12,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-1330833308',center:[2023.485,-1103.550],direction:[0.87186,-0.48976],roadClass:'secondary_link',
    halfWidth:0.59,deckHalf:2.37,approach:7.32,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-1331319105',center:[2173.475,-775.860],direction:[0.97741,-0.21133],roadClass:'secondary_link',
    halfWidth:0.59,deckHalf:2.46,approach:7.41,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-1419961319',center:[282.965,-1543.715],direction:[0.97674,0.21441],roadClass:'secondary_link',
    halfWidth:0.59,deckHalf:1.89,approach:6.84,depth:.69,finish:'concrete',streetAbove:true},
  {id:'passage-312376983',center:[-1793.365,-802.380],direction:[-0.38176,-0.92426],roadClass:'tertiary',
    halfWidth:0.54,deckHalf:1.24,approach:6.19,depth:.69,finish:'concrete',streetAbove:false},
  {id:'passage-628810214',center:[148.475,754.555],direction:[0.67983,0.73337],roadClass:'tertiary',
    halfWidth:0.54,deckHalf:0.93,approach:5.88,depth:.69,finish:'concrete',streetAbove:false},
  {id:'passage-1231875386',center:[-882.755,1733.680],direction:[0.53606,0.84418],roadClass:'secondary',
    halfWidth:0.59,deckHalf:1.18,approach:6.13,depth:.69,finish:'concrete',streetAbove:false},
  {id:'passage-491672720',center:[-2035.295,-1319.285],direction:[-0.75370,-0.65722],roadClass:'trunk',
    halfWidth:0.54,deckHalf:0.83,approach:5.78,depth:.69,finish:'concrete',streetAbove:false},
  // The two sunken carriageways pass beneath the surface roundabout and flyover.
  {id:'mindspace-ikea-underpass',center:[-932.34,-385.55],direction:[0,1],
    halfWidth:1.69,deckHalf:2.76,approach:15.9,depth:.75,finish:'concrete',roadProfile:mindspaceUnderpassProfile,
    sections:[[-15.9,.093,1.293],[-14.45,.065,1.315],[-4.12,-.152,1.472],[-3.4,-.159,1.491],
      [-2.76,-.137,1.48],[-.51,-.060,1.44],[-.14,-.011,1.469],[0,.02,1.467],[.97,.236,1.454],
      [2.69,.869,1.679],[2.76,.903,1.68],[4.11,1.553,1.703],[5.84,2.583,1.607],
      [6.77,3.421,1.801],[13.75,10.994,1.966],[14.91,12.295,2.035],[15.95,13.456,2.104]]},
  // Ranigunj, Telangana Traffic Police advisory of 18 November 2026.
  {id:'ranigunj-railway-underpass',center:[248.75,-305.65],direction:[.07,-.998],
    halfWidth:1.24,deckHalf:1.27,approach:4.65,depth:.62,finish:'concrete'},
  // Bible House, Hyderabad Traffic Police waterlogging survey.
  {id:'bible-house-railway-underpass',center:[294.16,-293.18],direction:[.25,-.968],
    halfWidth:1.12,deckHalf:1.28,approach:3.45,depth:.62,finish:'granite'},
  // Malakpet, two carriageways under the mainline and the separate elevated metro.
  {id:'malakpet-railway-underpass',center:[319.38,310.77],direction:[.978,.209],
    halfWidth:1.48,deckHalf:1.86,approach:6.4,depth:.57,finish:'concrete',
    sections:[[-6.4,.27],[-3.6,.09],[0,0],[2.2,-.02],[4.4,.12],[6.4,.43]]},
  // Tilak Nagar Road, Road Under Rail Bridge near Fever Hospital in JICA's ITS survey.
  {id:'nallakunta-railway-underpass',center:[421.06,113.27],direction:[.805,.593],
    halfWidth:1.21,deckHalf:1.16,approach:4.5,depth:.62,finish:'concrete'},
  // Secunderabad. The profile coordinate runs across the railway and the
  // lateral limits follow the outside edges of the diverging carriageways.
  // Bhoiguda has side streets meeting both portals under the metro curve.
  {id:'bhoiguda-railway-underpass',center:[351.33,-301.99],direction:[.269,.96314],
    halfWidth:2.47,deckHalf:1.63,approach:5.2,depth:.66,finish:'concrete',portals:true,
    sections:[[-5.2,-3.96,.93],[-2.9,1.02,2.94],[-1.63,1.38,2.58],[2.82,1.38,2.58],[5.86,.72,1.65]],
    sideExit:[1.02,3.95],dividers:[1.12]},
  // Twin Oliphanta openings on St Johns Road. Street View sjTCMXJVpGXOX1gUArS-TA
  {id:'st-johns-railway-underpass',center:[433.76,-324.43],direction:[.307,.95171],
    halfWidth:1.45,deckHalf:2.65,approach:5.78,depth:.69,finish:'concrete',portals:true,
    sections:[[-5.78,-.38,1.52],[-2.65,-.07,1.45],[2.65,-.09,1.45],[6.86,.12,1.76]],dividers:[-.065]},
  // SCR RUB 251 at Rail Nilayam. Three branches under ten parallel lines.
  {id:'rail-nilayam-underpass',center:[499.16,-343.56],direction:[.33,.94398],
    halfWidth:2.23,deckHalf:3.14,approach:8.34,depth:.73,finish:'concrete',portals:true,
    sections:[[-8.34,1.94,1.84],[-5.85,1.19,1.98],[-3.57,.20,2.36],[-1.01,-.12,2.19],
      [4.04,-.15,2.21],[8.18,-.46,2.46]]},
  // The two chords either side of Alugadda Bavi cross the divided road
  // obliquely. The eastern deck also covers the separate north slip road.
  {id:'alugadda-bavi-west-underpass',center:[486,-321.35],direction:[.272,-.9623],
    halfWidth:1.56,deckHalf:.63,approach:3.95,depth:.68,finish:'concrete',portals:true,
    sections:[[-3.95,-3.63,1.66],[-3.36,-3.17,1.59],[2.86,2.43,1.56],[3.69,3.04,1.61]]},
  {id:'alugadda-bavi-east-underpass',center:[507.72,-332.39],direction:[.999,-.04471],
    halfWidth:2.92,deckHalf:.74,approach:2.53,depth:.69,finish:'concrete',portals:true,
    sections:[[-2.53,-.08,3.57],[-.74,.04,2.99],[.74,-.03,2.77],[4.87,-.67,2.16]],
    dividers:[-.77]},
  // Local street beneath the converging lines south of the junction.
  {id:'chilkalguda-colony-underpass',center:[528.96,-307.14],direction:[.5,-.866025],
    halfWidth:.51,deckHalf:.90,approach:3.72,depth:.64,finish:'concrete',portals:true,
    sections:[[-3.72,.78],[-1.51,.11],[-.76,0],[2.74,.04]]},
  // Lingampalli, Street View zYJT1UyFEgKoqyI9kWs3YA
  {id:'lingampalli-railway-underpass',center:[-1529.85,-887.96],direction:[.559,.829],
    halfWidth:1.13,deckHalf:1.57,approach:5.15,depth:.61,finish:'granite',
    sections:[[-5.15,3.2],[-4.45,1.94],[-2.74,.77],[-1.5,.27],[0,0],[1.2,.17],[2.05,.31],[2.82,.44]]},
  // Distillery Road at James Street, Street View 2IPzgoUi-FfLZW8LTP3kbQ
  {id:'james-street-railway-underpass',center:[267.02,-299.12],direction:[.530,-.848],
    halfWidth:.53,deckHalf:.79,approach:4.95,depth:.62,finish:'steel'},
  // The paired carriageways dip under Lalaguda Gate's two running rails.
  {id:'lalaguda-gate-underpass',center:[630.225,-396.052],direction:[.535,.84485],
    halfWidth:1.09,deckHalf:1.03,approach:4.05,depth:.59,finish:'concrete',roadClass:'tertiary',
    soffit:'#82857d',surfaceDeck:[-2.88,-1.91],sections:[[-4.05,.26],[-3.46,.28],[-1.95,.023],[0,.01],[2.60,0],[5.85,-.05]]},
  // Uttam Nagar Road at Safilguda, Street View zbQ7CDDOdxdA-tq-WZZFVw
  {id:'safilguda-railway-underpass',center:[716.51,-602.15],direction:[.887,.462],
    halfWidth:1.18,deckHalf:1.24,approach:7.6,depth:.62,finish:'painted',roadClass:'tertiary',
    sections:[[-7.6,-1.78],[-5.7,-1.03],[-2.2,.02],[0,0],[1.8,-.04],[4.8,-.66],[7.6,-1.37]]},
  // Two East Anandbagh carriageways in a concrete box, seen from inside in March 2026.
  {id:'east-anandbagh-underpass',center:[799.716,-598.991],direction:[.967,.255],
    halfWidth:1.35,deckHalf:2.48,approach:7.26,depth:.53,finish:'concrete',roadClass:'tertiary',soffit:'#8d8d86',
    sections:[[-7.26,1.21],[-4.98,.38],[-3.02,-.02],[0,0],[4.06,.23],[6.71,.81],[10.59,1.39]]},
  // New Safilguda RK Nagar Main Road, November 2026 Street View.
  {id:'moula-ali-bypass-underpass',center:[744.67,-554.49],direction:[.577,-.817],
    halfWidth:1.04,deckHalf:.98,approach:5.25,depth:.62,finish:'granite',roadClass:'secondary',
    soffit:'#89877d',clearanceBar:-1.92,
    sections:[[-5.25,-.09],[-3.04,.015],[0,0],[2.27,-.10],[5.40,.34]]},
  // HITEC City station, Street View zdbzX3G5QxlBFNzSuW0AsQ
  {id:'hitec-city-railway-underpass',center:[-877.62,-768.74],direction:[.839,-.544],halfWidth:1.12,
    deckHalf:2.15,approach:8.35,depth:.61,finish:'painted',sections:[[-8.35,.35],[-5.07,.21],[-1.94,0],[2.31,0],[3.64,.31],[4.9,1.67],[5.23,2.36]],
    mural:['#b5a172','#cbb982','#a5a183','#c4ac81'],soffit:'#698295'},
  // Arts College, Street View yr2OIZocXXLaqlgW4mdxYw
  {id:'arts-college-railway-underpass',center:[581.87,-142.30],direction:[.957,.290],halfWidth:.61,
    deckHalf:.78,approach:6.5,depth:.52,finish:'concrete',soffit:'#a59d8f'},
  // Inner Ring Road near Budvel, Street View 9QnvANTHW2ooaxkztm_D0Q
  {id:'budvel-railway-underpass',center:[-436.84,1128.58],direction:[.796,-.605],halfWidth:1.52,
    deckHalf:2.05,approach:10.5,depth:.60,finish:'painted',mural:['#bead75','#c3b78a','#c7b478','#b6aa83'],soffit:'#666f71'},
  // Rail bridge spans intersected with both road layers and checked
  // against Esri World Imagery, including local streets without a bridge
  // tag. Widths cover paired carriageways and the skew of the outer tracks.
  {id:'rail-span--1666_-6492',center:[-166.62,-649.17],direction:[0.03804,0.99928],roadClass:'secondary',
    halfWidth:1.03,deckHalf:1.15,approach:7.55,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span--1261_-6397',center:[-126.11,-639.66],direction:[0.16092,0.98697],roadClass:'secondary',
    halfWidth:0.58,deckHalf:1.09,approach:7.49,depth:.72,finish:'concrete',portals:true},
  {id:'ferozguda',center:[-58.29,-652.52],direction:[0.93928,0.34316],roadClass:'primary',
    halfWidth:.97,deckHalf:1.22,approach:3.61,depth:.72,finish:'concrete',portals:true,
    // Meet the service lane junction west of the tracks at grade.
    sections:[[-3.61,-.03],[0,0],[5.46,0]]},
  {id:'rail-span--3374_9371',center:[-337.42,937.14],direction:[0.78186,0.62345],roadClass:'trunk',
    halfWidth:1.32,deckHalf:1.05,approach:7.45,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span--7830_16070',center:[-783.03,1607.01],direction:[0.88612,0.46345],roadClass:'secondary',
    halfWidth:0.59,deckHalf:1.41,approach:7.81,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span--8815_-7723',center:[-881.52,-772.3],direction:[0.58817,-0.80874],roadClass:'secondary',
    halfWidth:0.58,deckHalf:0.85,approach:7.25,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-2716_5648',center:[271.59,564.79],direction:[0.96888,0.24753],roadClass:'secondary',
    halfWidth:0.59,deckHalf:0.75,approach:7.15,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-2141_-3164',center:[214.09,-316.39],direction:[0.38327,-0.92364],roadClass:'secondary',
    halfWidth:0.99,deckHalf:0.73,approach:7.13,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-3170_2491',center:[316.97,249.1],direction:[0.91256,-0.40895],roadClass:'trunk',
    halfWidth:0.71,deckHalf:1.41,approach:7.81,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-2900_4905',center:[289.98,490.48],direction:[0.99455,-0.10428],roadClass:'tertiary',
    halfWidth:0.51,deckHalf:0.75,approach:7.15,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-5639_-9547',center:[563.94,-954.74],direction:[0.44262,-0.89671],roadClass:'secondary',
    halfWidth:0.59,deckHalf:0.95,approach:7.35,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-5074_-9613',center:[507.4,-961.26],direction:[0.00163,-1.0],roadClass:'primary',
    halfWidth:1.13,deckHalf:0.93,approach:7.33,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-5406_-12488',center:[540.63,-1248.79],direction:[0.96454,-0.26394],roadClass:'tertiary',
    halfWidth:0.51,deckHalf:0.7,approach:7.1,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-4681_591',center:[468.07,59.09],direction:[0.75926,0.65079],roadClass:'tertiary',
    halfWidth:0.51,deckHalf:0.69,approach:7.09,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-8013_-6604',center:[801.32,-660.42],direction:[0.94069,0.33927],roadClass:'tertiary',
    halfWidth:0.51,deckHalf:0.91,approach:7.31,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-3205_2331',center:[320.49,233.13],direction:[0.99845,0.05573],roadClass:'residential',
    halfWidth:0.42,deckHalf:1.31,approach:4.81,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span--19421_-10474',center:[-1942.06,-1047.37],direction:[0.99785,0.06552],roadClass:'unclassified',
    halfWidth:0.42,deckHalf:0.46,approach:3.96,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span--1389_-6434',center:[-138.94,-643.36],direction:[0.95107,-0.30896],roadClass:'residential',
    halfWidth:0.42,deckHalf:1.75,approach:5.25,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span--1318_-6413',center:[-131.79,-641.3],direction:[0.96192,-0.27334],roadClass:'residential',
    halfWidth:0.42,deckHalf:1.87,approach:5.37,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span--1905_-6354',center:[-190.5,-635.39],direction:[0.99824,0.05928],roadClass:'residential',
    halfWidth:0.42,deckHalf:1.44,approach:4.94,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span--120_-7093',center:[-12.01,-709.3],direction:[0.58864,0.8084],roadClass:'residential',
    halfWidth:.43,deckHalf:.62,approach:1.49,depth:.49,finish:'concrete',portals:true,
    // The southern return begins its turn before the ramp reaches grade.
    sections:[[-1.49,0],[1.05,0],[1.30,.094,.46],[1.49,.26,.52]]},
  {id:'rail-span--5526_-5979',center:[-552.57,-597.87],direction:[0.01205,0.99993],roadClass:'residential',
    halfWidth:0.42,deckHalf:0.8,approach:4.3,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span--5391_13752',center:[-539.1,1375.21],direction:[0.73365,0.67953],roadClass:'residential',
    halfWidth:0.42,deckHalf:0.81,approach:4.31,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span--7397_15342',center:[-739.65,1534.16],direction:[0.71286,0.7013],roadClass:'residential',
    halfWidth:0.44,deckHalf:0.74,approach:4.24,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span--13761_-9251',center:[-1376.07,-925.15],direction:[0.27377,0.9618],roadClass:'residential',
    halfWidth:0.42,deckHalf:0.68,approach:4.18,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span--14198_-9117',center:[-1419.8,-911.65],direction:[0.13964,0.9902],roadClass:'residential',
    halfWidth:0.42,deckHalf:0.72,approach:4.22,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-443_-7465',center:[44.3,-746.47],direction:[0.84182,0.53976],roadClass:'residential',
    halfWidth:0.42,deckHalf:0.83,approach:4.33,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-821_-9218',center:[82.12,-921.85],direction:[0.72491,0.68884],roadClass:'residential',
    halfWidth:0.44,deckHalf:1.25,approach:4.75,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-3259_2232',center:[325.93,223.24],direction:[0.99203,0.12599],roadClass:'residential',
    halfWidth:0.42,deckHalf:1.31,approach:4.81,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-3184_2828',center:[318.43,282.78],direction:[0.88522,0.46517],roadClass:'residential',
    halfWidth:0.42,deckHalf:1.07,approach:4.57,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-3419_2046',center:[341.87,204.6],direction:[0.76158,0.64807],roadClass:'residential',
    halfWidth:0.42,deckHalf:1.37,approach:4.87,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-3025_3460',center:[302.53,345.97],direction:[0.8113,0.58463],roadClass:'unclassified',
    halfWidth:0.93,deckHalf:0.82,approach:4.32,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-2750_5456',center:[274.98,545.57],direction:[0.96547,0.26052],roadClass:'residential',
    halfWidth:0.42,deckHalf:0.65,approach:4.15,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-4242_-9711',center:[424.23,-971.12],direction:[0.12163,-0.99258],roadClass:'unclassified',
    halfWidth:0.42,deckHalf:0.72,approach:4.22,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-6215_-4466',center:[621.51,-446.55],direction:[0.98443,0.17579],roadClass:'residential',
    halfWidth:0.42,deckHalf:0.5,approach:4.0,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-6601_-4238',center:[660.08,-423.83],direction:[0.85685,0.51556],roadClass:'residential',
    halfWidth:0.42,deckHalf:0.72,approach:4.22,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-7837_-5356',center:[783.7,-535.59],direction:[0.25425,-0.96714],roadClass:'residential',
    halfWidth:0.42,deckHalf:0.53,approach:4.03,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-6699_-8301',center:[669.93,-830.13],direction:[0.97466,-0.22369],roadClass:'residential',
    halfWidth:0.42,deckHalf:0.61,approach:4.11,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-6608_-8816',center:[660.79,-881.59],direction:[0.46161,-0.88709],roadClass:'service',
    halfWidth:0.35,deckHalf:1.04,approach:4.54,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-8080_-5686',center:[807.98,-568.56],direction:[0.87852,-0.4777],roadClass:'residential',
    halfWidth:0.42,deckHalf:0.88,approach:4.38,depth:.72,finish:'concrete',portals:true},
  {id:'rail-span-8044_-7490',center:[804.38,-749.01],direction:[0.99361,-0.11291],roadClass:'residential',
    halfWidth:0.42,deckHalf:0.78,approach:4.28,depth:.72,finish:'concrete',portals:true},
];

const alignedRails=(centers:Point[],direction:Point)=>centers.map((center):[Point,Point]=>[center,direction]);
export const gates:Gate[]=[
  // Railway Gate Lane, Street View WRZM68raFbK6HZDZs5AZOA
  {id:'khairatabad-railway-gate',center:[-38.48,-67.04],direction:[1,.02],halfWidth:.54,padHalf:.82,
    rails:[[[-38.18,-67.05],[.106,.994]],[[-38.78,-67.05],[.106,.994]]],style:'lane'},
  // Bharat Nagar spur, Street View JyNrYwcjREdQ-Rwd3c5AMg
  {id:'bharat-nagar-railway-gate',center:[-348.92,-643.61],direction:[1,.027],halfWidth:.49,padHalf:.77,
    rails:[[[-348.92,-643.61],[.509,.861]]],style:'yard'},
  // Tukaram Gate Main Road, Street View wC5xmJsuaiYXGqcIeFbjjg
  {id:'tukaram-railway-gate',center:[612.55,-402.13],direction:[1,-.035],halfWidth:.64,padHalf:1.06,
    rails:[[[612.51,-402.14],[.609,-.793]],[[612.33,-401.69],[.609,-.793]],[[612.94,-402.57],[.609,-.793]]],style:'main'},
  // BolarumÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“Kompally Road, Street View XITvAgyQ2QhydKIjZtehMg
  {id:'bolarum-railway-gate',center:[528.35,-1405.08],direction:[.975,.224],halfWidth:.60,padHalf:1.58,
    rails:alignedRails([[529.47,-1404.83],[528.91,-1404.96],[528.66,-1405.02],[527.81,-1405.21],[527.16,-1405.36]],[.242,-.970]),style:'station'},
  // Neredmet Vinayak Nagar Road, Street View rlGwUUCDH6qBkFMW908Llw
  {id:'neredmet-vinayak-nagar-railway-gate',center:[804.82,-712.72],direction:[1,-.007],halfWidth:.51,padHalf:.66,
    rails:alignedRails([[804.52,-712.72],[805.11,-712.72]],[.066,-.998]),style:'road'},
  // Neredmet north, Street View fFxODPxfbWIhGEgu3nIBuw
  {id:'neredmet-north-railway-gate',center:[788.48,-777.94],direction:[.832,-.552],halfWidth:.56,padHalf:.72,
    rails:alignedRails([[788.23,-777.78],[788.72,-778.10]],[-.585,-.811]),style:'road'},
  // Ammuguda, Street View Aq7O5GxJ79XeKpN1UR_fuQ
  {id:'ammuguda-railway-gate',center:[651.58,-893.77],direction:[.996,.093],halfWidth:.54,padHalf:.88,
    rails:alignedRails([[651.98,-893.75],[651.17,-893.78]],[.591,.807]),style:'road'},
  // Gundla Pochampally Medak Road, Street View 5TUh3wOweSAHfcgXs3-m0A
  {id:'gundla-pochampally-railway-gate',center:[142.26,-2048.39],direction:[.971,-.237],halfWidth:.79,padHalf:.92,
    rails:alignedRails([[141.91,-2048.18],[142.61,-2048.61]],[-.408,-.913]),style:'road'},
  // Bhudevi Nagar BP-4, Street View JacjMpZWFrr3vZgXgIT6mA
  {id:'bhudevi-nagar-railway-gate',center:[285.70,-1111.38],direction:[.174,.985],halfWidth:.56,padHalf:.75,
    rails:alignedRails([[285.76,-1111.07],[285.65,-1111.69]],[-.998,-.058]),style:'main'},
  // Dayanand Nagar west, Street View 7xJuWwjwlrchlpjAlLQaCA
  {id:'dayanand-nagar-west-railway-gate',center:[618.93,-625.12],direction:[.921,-.391],halfWidth:.51,padHalf:.90,
    rails:alignedRails([[618.50,-624.89],[619.36,-625.34]],[-.694,-.719]),style:'main'},
  // Goutham Nagar LC 254, Street View ovQI6YJ-FBq_HpxQU_WfUw
  {id:'goutham-nagar-railway-gate',center:[694.44,-522.41],direction:[.971,.239],halfWidth:.48,padHalf:1.23,
    rails:alignedRails([[693.61,-522.62],[694.06,-522.54],[694.72,-522.35],[694.98,-522.28]],[.262,-.965]),style:'road'},
  // Maqta Road at Necklace Road, Street View 8YzBvIF2CnKv9G2sSCWWLA
  {id:'maqta-railway-gate',center:[-29.50,-163.90],direction:[.981,.194],halfWidth:.49,padHalf:.68,
    rails:alignedRails([[-29.77,-163.95],[-29.23,-163.84]],[.259,-.966]),style:'yard'},
  // Moula Ali yard road, Street View mpyDmU_Uyy2ZooELbmxxYw
  {id:'moula-ali-yard-railway-gate',center:[895.1,-375.5],direction:[.829,.559],halfWidth:.54,padHalf:2.26,
    rails:[[[893.49,-376.61],[.442,-.897]],...alignedRails([[894.58,-375.74],[894.64,-375.71],[895.02,-375.45],[895.59,-375.05]],[.611,-.792]),
      [[896.64,-374.32],[.711,-.703]]],style:'main'},
  // Additional at-grade road crossings. Booms are an illustration of the
  // crossing type, not a survey of individual barriers.
  {id:'rail-gate-2006_-19196',center:[200.61,-1919.57],direction:[0.83293,-0.55338],halfWidth:0.59,padHalf:0.64,
    rails:[[[200.52,-1919.51],[-0.408,-0.913]],[[200.7,-1919.63],[0.4106,0.9118]]],style:'road'},
  {id:'rail-gate-3395_-10677',center:[339.54,-1067.73],direction:[0.99715,-0.07547],halfWidth:0.42,padHalf:0.97,
    rails:[[[339.21,-1067.71],[-0.4475,-0.8943]],[[339.88,-1067.76],[0.4471,0.8945]]],style:'lane'},
  {id:'rail-gate-5217_-15396',center:[521.73,-1539.64],direction:[0.64528,-0.76395],halfWidth:0.42,padHalf:0.97,
    rails:[[[521.45,-1539.3],[-0.6746,-0.7382]],[[522.02,-1539.98],[0.6272,0.7789]]],style:'lane'},
  {id:'rail-gate-8780_-3621',center:[877.95,-362.06],direction:[0.99991,-0.01342],halfWidth:0.42,padHalf:0.55,
    rails:[[[877.95,-362.06],[0.229,-0.9734]]],style:'lane'},
  {id:'rail-gate-8892_-3795',center:[889.18,-379.47],direction:[0.89382,0.44843],halfWidth:0.42,padHalf:1.11,
    rails:[[[888.6,-379.76],[0.4066,-0.9136]],[[889.77,-379.17],[0.4984,-0.867]]],style:'lane'},
  {id:'rail-gate-8742_-4787',center:[874.2,-478.66],direction:[0.68343,-0.73001],halfWidth:0.47,padHalf:1.42,
    rails:[[[873.57,-478.08],[-0.5428,-0.8399]],[[874.35,-478.75],[0.5394,0.842]],[[874.78,-479.29],[0.5428,0.8399]]],style:'lane'},
];

// Service and maintenance access in the yards. Keep the flangeways
// without inventing a staffed gate at each siding.
const yardCrossings:Gate[]=[
  {id:'southern-access',center:[-454.72,1242.1],direction:[.954,.30],halfWidth:.42,padHalf:.75,
    rails:[[[-455,1242.01],[.158,-.987]],[[-454.43,1242.19],[.158,-.987]]],style:'lane'},
  {id:'maula-ali-service-crossing',center:[890.97,-450.57],direction:[.565,-.825],halfWidth:.36,padHalf:.69,
    rails:[[[890.97,-450.57],[.557,.83]]],style:'yard'},
  {id:'rail-gate--4288_-6440',center:[-428.8,-644.01],direction:[0.12373,0.99232],halfWidth:0.54,padHalf:2.34,
    rails:[[[-428.55,-643.53],[0.9965,-0.0835]],[[-429.19,-645.65],[-0.971,-0.2391]],[[-428.72,-642.34],[-0.9998,-0.0193]]],style:'yard'},
  {id:'rail-gate--4273_-6376',center:[-427.26,-637.62],direction:[0.19121,0.98155],halfWidth:0.36,padHalf:0.87,
    rails:[[[-427.18,-637.21],[-0.968,0.2511]],[[-427.25,-637.58],[0.9676,-0.2524]],[[-427.34,-638.04],[-0.968,0.251]]],style:'yard'},
  {id:'rail-gate--6210_14375',center:[-620.97,1437.53],direction:[0.34586,0.93829],halfWidth:0.45,padHalf:0.91,
    rails:[[[-621.06,1437.22],[0.7957,-0.6057]],[[-620.89,1437.84],[-0.7957,0.6057]]],style:'lane'},
  {id:'rail-gate-5861_-6899',center:[586.1,-689.92],direction:[0.87994,-0.47509],halfWidth:0.36,padHalf:1.26,
    rails:[[[586.79,-690.29],[-0.4177,-0.9086]],[[585.42,-689.55],[-0.3549,-0.9349]]],style:'yard'},
  // Lallaguda workshop service lanes use the edited yard layout.
  {id:'rail-gate-6737_-3547',center:[673.70,-354.74],direction:[.878,-.479],halfWidth:.36,padHalf:.69,
    rails:[[[673.70,-354.74],[-.9019,-.432]]],style:'yard'},
  {id:'rail-gate-7030_-3489',center:[703.04,-348.88],direction:[.91037,-.4138],halfWidth:.36,padHalf:.62,
    rails:[[[703.20,-348.95],[.899,.438]],[[702.89,-348.81],[.8358,.549]]],style:'yard'},
  {id:'rail-gate-6877_-3535',center:[687.65,-353.55],direction:[0.6247,-0.78087],halfWidth:0.36,padHalf:1.3,
    rails:[[[687.8,-353.73],[0.967,0.255]],[[687.45,-353.29],[0.9575,0.2883]],[[687.25,-353.04],[-0.9164,-0.4002]],[[688.06,-354.05],[0.9794,0.2021]]],style:'yard'},
  {id:'rail-gate-8952_-3846',center:[895.22,-384.6],direction:[0.51066,-0.85978],halfWidth:0.35,padHalf:1.69,
    rails:[[[895.22,-384.6],[0.1939,-0.981]]],style:'yard'},
  {id:'rail-gate-9234_-4301',center:[923.42,-430.06],direction:[0.29054,0.95686],halfWidth:0.48,padHalf:2.52,
    rails:[[[923.92,-428.19],[0.8372,-0.5468]],[[923.8,-428.66],[0.9007,-0.4344]],[[923.14,-431.22],[0.8519,-0.5236]],[[922.84,-431.9],[0.9421,-0.3352]]],style:'lane'},
  {id:'rail-gate-9031_-4325',center:[902.46,-431.54],direction:[.955,-.297],halfWidth:.35,padHalf:1.48,
    rails:[[[903.45,-431.84],[0.3651,0.931]],[[902.92,-431.68],[-0.2764,-0.961]],[[902.08,-431.41],[0.1603,0.9871]],[[901.5,-431.23],[-0.1458,-0.9893]]],style:'yard'},
  {id:'yard-north-spur',center:[904.54,-433.9],direction:[.065,-.998],halfWidth:.35,padHalf:.59,
    rails:[[[904.54,-433.9],[.865,.5017]]],style:'yard'},
];

type RailOverbridge={untagged?:boolean;rampLength?:number;k:string;center:Point;direction:Point;halfWidth:number;deckHalf:number};
// Short bridge ways often end only a few metres past the last track.
// Extend their approach onto the matching surface road. The existing
// authored overbridges have their own ramps and are excluded here.
const railOverbridges:RailOverbridge[]=[
  {k:'secondary',untagged:true,center:[-2292.0,-705.95],direction:[0.15783,0.98747],halfWidth:0.98,deckHalf:1.23},
  {k:'motorway',center:[-2296.42,-703.92],direction:[0.14966,0.98874],halfWidth:2.27,deckHalf:1.9},
  {k:'trunk',center:[-32.28,-18.98],direction:[0.98257,0.18588],halfWidth:1.58,deckHalf:1.81},
  {k:'primary',center:[-41.32,-117.46],direction:[0.71408,-0.70006],halfWidth:1.83,deckHalf:5.04},
  {k:'secondary',center:[-156.6,-560.87],direction:[0.56896,-0.82236],halfWidth:1.33,deckHalf:2.52},
  {k:'trunk',center:[-14.85,16.47],direction:[0.78343,-0.62148],halfWidth:1.96,deckHalf:1.02},
  {k:'tertiary',center:[-145.09,934.76],direction:[0.66099,-0.7504],halfWidth:1.39,deckHalf:1.96},
  {k:'trunk',center:[-358.48,-636.22],direction:[0.40274,0.91532],halfWidth:1.81,deckHalf:4.21},
  {k:'tertiary',center:[-712.11,-642.66],direction:[0.58426,-0.81157],halfWidth:1.38,deckHalf:0.97},
  {k:'primary',center:[-837.14,-694.85],direction:[0.22843,-0.97356],halfWidth:1.64,deckHalf:4.49},
  {k:'primary',center:[-872.64,1728.01],direction:[0.00703,0.99998],halfWidth:2.11,deckHalf:3.0},
  {k:'motorway',center:[-908.0,1748.3],direction:[0.52305,0.8523],halfWidth:2.34,deckHalf:1.47},
  {k:'primary',center:[-1108.9,-865.28],direction:[0.15126,0.98849],halfWidth:1.55,deckHalf:1.89},
  {k:'primary',center:[-1634.63,-847.37],direction:[0.01006,0.99995],halfWidth:1.58,deckHalf:1.19},
  {k:'motorway',center:[66.55,-2217.02],direction:[0.98612,0.16602],halfWidth:2.29,deckHalf:3.02},
  {k:'trunk',center:[120.71,-1038.24],direction:[0.40052,-0.91629],halfWidth:1.91,deckHalf:4.05},
  {k:'secondary',center:[161.84,738.3],direction:[0.34044,0.94027],halfWidth:1.44,deckHalf:2.1},
  {k:'trunk',center:[74.09,842.57],direction:[0.92253,0.38592],halfWidth:1.65,deckHalf:2.41},
  {k:'secondary',center:[2085.37,-545.23],direction:[0.11057,-0.99387],halfWidth:0.99,deckHalf:1.75},
  {k:'motorway',center:[2162.35,-536.08],direction:[0.17811,-0.98401],halfWidth:2.27,deckHalf:1.85},
  {k:'trunk',center:[293.11,-1714.96],direction:[0.19233,-0.98133],halfWidth:1.86,deckHalf:4.69},
  {k:'secondary',center:[267.06,423.56],direction:[0.99955,0.02983],halfWidth:1.39,deckHalf:1.27},
  {k:'primary',center:[562.31,-58.19],direction:[0.88013,-0.47474],halfWidth:1.09,deckHalf:2.08},
  {k:'secondary',center:[522.41,-3.68],direction:[0.94857,0.31656],halfWidth:1.33,deckHalf:1.66},
  {k:'secondary',center:[591.05,-243.26],direction:[0.99302,0.11793],halfWidth:1.3,deckHalf:2.97},
  {k:'secondary',center:[582.5,-983.69],direction:[0.8839,-0.46767],halfWidth:0.99,deckHalf:1.67},
  {k:'secondary',center:[553.48,-1049.86],direction:[0.63648,-0.77129],halfWidth:0.99,deckHalf:1.51},
  {k:'primary',center:[778.53,-316.8],direction:[0.86135,-0.50801],halfWidth:1.61,deckHalf:5.24},
  {k:'tertiary',rampLength:5.5,center:[659.14,-892.64],direction:[0.99952,-0.03094],halfWidth:0.91,deckHalf:1.05},
  {k:'primary',center:[894.74,-454.58],direction:[0.5946,-0.80402],halfWidth:1.56,deckHalf:0.82},
  {k:'secondary',center:[1169.36,-472.61],direction:[0.2981,-0.95453],halfWidth:1.26,deckHalf:1.68},
  {k:'tertiary',center:[1562.78,-615.67],direction:[0.23674,0.97157],halfWidth:0.91,deckHalf:3.14},
  {k:'residential',center:[229.78,656.69],direction:[0.80141,0.59811],halfWidth:0.82,deckHalf:0.99},
];

const fullCoverage={value:1};
const point=({center:[x,z],direction:[dx,dz]}:Pick<Alignment,'center'|'direction'>,u:number,v:number):Point=>[x+dx*u-dz*v,z+dz*u+dx*v];
const angle=({direction:[x,z]}:Alignment)=>Math.atan2(x,z);
const positiveEnd=(crossing:Underpass)=>crossing.sections?.at(-1)?.[0]??crossing.approach;
// One static spatial index serves road tessellation, side-street clipping
// and the much hotter per-wheel queries. Most cells contain no crossing.
const bridgeReach=(b:RailOverbridge)=>b.deckHalf+(b.rampLength??8.4);
const bridgeRadius=(b:RailOverbridge)=>bridgeReach(b)+b.halfWidth;
const deckLift=.9;
const cell=(value:number)=>Math.floor(value/32);
const cellId=(x:number,z:number)=>cell(x)*65536+cell(z);
type GradeCell={bridges:RailOverbridge[];cuts:{crossing:Underpass;limit:number}[]};
const grades=new Map<number,GradeCell>();
function indexGrade([x,z]:Point,radius:number,add:(entry:GradeCell)=>void){
  for(let i=cell(x-radius);i<=cell(x+radius);i++)for(let j=cell(z-radius);j<=cell(z+radius);j++){
    const key=i*65536+j;
    let entry=grades.get(key);
    if(!entry)grades.set(key,entry={bridges:[],cuts:[]});
    add(entry);
  }
}
for(const b of railOverbridges)indexGrade(b.center,bridgeRadius(b),e=>e.bridges.push(b));
for(const crossing of underpasses){
  const limit=Math.max(crossing.approach,positiveEnd(crossing),...(crossing.sections??[]).map(([along,offset,width])=>
    Math.hypot(along,Math.abs(offset)+(width??crossing.halfWidth))))+1;
  indexGrade(crossing.center,limit,e=>e.cuts.push({crossing,limit}));
}

export function nearRailGrade(x:number,z:number){
  return grades.has(cellId(x,z));
}

// A road can turn away from a ramp within one carriageway width. Judge
// the segment below the sample, not another arm of the same polyline.
function followsGrade(road:Road,x:number,z:number,dx:number,dz:number,threshold:number){
  let nearest=1.25**2,aligned=false;
  for(let i=1;i<road.p.length;i++){
    const [px,pz]=road.p[i-1],a=road.p[i][0]-px,c=road.p[i][1]-pz;
    const lengthSq=a*a+c*c;
    if(lengthSq<.0001)continue;
    const t=T.MathUtils.clamp(((x-px)*a+(z-pz)*c)/lengthSq,0,1);
    const d=(x-px-t*a)**2+(z-pz-t*c)**2;
    if(d>nearest)continue;
    aligned=(d===nearest&&aligned)||(a*dx+c*dz)**2>=threshold*threshold*lengthSq;
    nearest=d;
  }
  return aligned;
}

export function railwayOverpassLift(x:number,z:number,road:Road){
  if(road.profile||(road.y??0)>1)return 0;
  const nearby=grades.get(cellId(x,z))?.bridges;
  if(!nearby)return 0;
  let lift=0;
  for(const b of nearby){
    if(road.k!==b.k&&road.k!==b.k+'_link')continue;
    const u=x-b.center[0],v=z-b.center[1];
    const reach=bridgeReach(b);
    const [dx,dz]=b.direction;
    const along=Math.abs(u*dx+v*dz);
    const across=Math.abs(u*dz-v*dx);
    if(along>=reach||across>b.halfWidth+1.35)continue;
    // A cross street under a viaduct must stay at grade.
    if(!followsGrade(road,x,z,dx,dz,.8))continue;
    const side=1-T.MathUtils.smoothstep(across,b.halfWidth,b.halfWidth+1.35);
    lift=Math.max(lift,deckLift*side*(1-T.MathUtils.smoothstep(along,b.deckHalf,reach)));
  }
  return lift;
}

const outwardDepth=(crossing:Underpass,along:number)=>
  crossing.depth*(1-T.MathUtils.smoothstep(Math.abs(along),crossing.deckHalf,along<0?crossing.approach:positiveEnd(crossing)));

function trenchValue(sections:ApproachSection[]|undefined,along:number,component:1|2,fallback:number) {
  if(!sections)return fallback;
  const end=sections.findIndex(([u])=>along<u);
  if(end<1)return (end===0?sections[0]:sections.at(-1)!)[component]??fallback;
  const a=sections[end-1],b=sections[end];
  return T.MathUtils.lerp(a[component]??fallback,b[component]??fallback,(along-a[0])/(b[0]-a[0]));
}
const trenchOffset=(sections:ApproachSection[]|undefined,along:number)=>trenchValue(sections,along,1,0);
const trenchWidth=(crossing:Underpass,along:number)=>trenchValue(crossing.sections,along,2,crossing.halfWidth);

export function railwayUnderpassOpenings() {
  return underpasses.map(crossing=>({center:crossing.center,
    angle:Math.atan2(crossing.direction[1],crossing.direction[0]),
    length:2*Math.max(crossing.approach,positiveEnd(crossing)),
    width:2*Math.max(crossing.halfWidth-.035,...(crossing.sections??[]).map(([,offset,width])=>Math.abs(offset)+(width??crossing.halfWidth))),
    profile:crossing.sections?.map(([along,offset,width])=>({along,low:offset-(width??crossing.halfWidth)+.035,high:offset+(width??crossing.halfWidth)-.035})),coverage:fullCoverage}));
}

export function roadNearRailGrade(path:readonly (readonly number[])[],includeBridges=true) {
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i];
    const left=Math.min(a,c),right=Math.max(a,c),top=Math.min(b,d),bottom=Math.max(b,d);
    for(let u=cell(left);u<=cell(right);u++)for(let v=cell(top);v<=cell(bottom);v++){
      const entry=grades.get(u*65536+v);
      if(!entry)continue;
      for(const {crossing,limit} of entry.cuts){
        const [x,z]=crossing.center;
        if(right>=x-limit&&left<=x+limit&&bottom>=z-limit&&top<=z+limit)return true;
      }
      if(includeBridges)for(const bridge of entry.bridges){
        const [x,z]=bridge.center,r=bridgeRadius(bridge);
        if(right>=x-r&&left<=x+r&&bottom>=z-r&&top<=z+r)return true;
      }
    }
  }
  return false;
}

// Surface side streets in the base tiles can end on the old centreline.
// Clip those stubs at the retaining wall while keeping graded bridges intact.
export function trenchSideStreetCut(road:Road) {
  if(road.y||!['residential','service','unclassified','footway','path'].includes(road.k??'')||
     !roadNearRailGrade(road.p,false))return;
  return (x:number,z:number)=>{
    const nearby=grades.get(cellId(x,z))?.cuts;
    if(!nearby)return false;
    for(const {crossing:c,limit} of nearby){
      if(!c.roadClass||c.roadClass===road.k)continue;
      const dx=x-c.center[0],dz=z-c.center[1];
      if(Math.abs(dx)>limit||Math.abs(dz)>limit)continue;
      const [ax,az]=c.direction,u=dx*ax+dz*az;
      if(u<=-c.approach||u>=positiveEnd(c)||Math.abs(u)<c.deckHalf)continue;
      if(Math.abs(dz*ax-dx*az-trenchOffset(c.sections,u))<trenchWidth(c,u)+.16)return true;
    }
    return false;
  };
}

export function railwayUnderpassLift(x:number,z:number,road:Road) {
  if((road.y??0)>0||road.k==='footway'||road.k==='path')return;
  const nearby=grades.get(cellId(x,z))?.cuts;
  if(!nearby)return;
  for(const {crossing,limit} of nearby){
    if(crossing.roadClass&&road.k!==crossing.roadClass)continue;
    if(crossing.roadProfile&&road.profile!==crossing.roadProfile)continue;
    const dx=x-crossing.center[0],dz=z-crossing.center[1];
    if(Math.abs(dx)>limit||Math.abs(dz)>limit)continue;
    const [ax,az]=crossing.direction;
    const along=dx*ax+dz*az;
    if(along<=-crossing.approach||along>=positiveEnd(crossing)||
      Math.abs(dz*ax-dx*az-trenchOffset(crossing.sections,along))>trenchWidth(crossing,along)+.32)continue;
    if(crossing.sideExit){
      const [start,end]=crossing.sideExit;
      return -outwardDepth(crossing,along)*(1-T.MathUtils.smoothstep(dz*ax-dx*az,start,end));
    }
    // Limit the grade profile to the crossing's carriageways. An intersecting
    // street or a service lane beside the trench should stay at ground level.
    if(followsGrade(road,x,z,ax,az,crossing.sections ? .56 : .77))return -outwardDepth(crossing,along);
  }
}

function buildUnderpass(crossing:Underpass,terrain:TerrainField) {
  const art=new SiteArt(crossing,terrain);
  const {halfWidth:w,deckHalf,approach,finish,soffit,mural=['#7b9c8e','#86a4a3','#9392a2','#75a494']}=crossing;
  const floor=(u:number,v:number,y=0):Point3=>{
    const [x,z]=point(crossing,u,v+trenchOffset(crossing.sections,u));
    return [x,art.floor(x,z)+y,z];
  };
  const wall=finish==='granite'?'#938982':finish==='steel'?'#817469':'#a6a5a0';
  const cap=finish==='steel'?'#687174':'#bbc0bb';
  const stations=[...new Set([...(crossing.sections?.map(([u])=>u)??[-approach,positiveEnd(crossing)]),
    -deckHalf,deckHalf])].sort((a,b)=>a-b);
  // The terrain mesh runs .36 below the sampled elevation. Close the two
  // mouths and carry the outside walls below it, even at a shallow ramp.
  const footing=-.43;
  for(const end of [-approach,positiveEnd(crossing)]){
    const edge=trenchWidth(crossing,end);
    art.surface([floor(end,-edge,footing),floor(end,edge,footing),
      floor(end,edge,.014),floor(end,-edge,.014)],wall);
  }
  const cuts=stations.flatMap((a,i)=>{
    if(i===stations.length-1)return [a];
    const b=stations[i+1],n=Math.ceil((b-a)*4);
    return Array.from({length:n},(_,part)=>T.MathUtils.lerp(a,b,part/n));
  });
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i];
    const lowA=.014-outwardDepth(crossing,a),lowB=.014-outwardDepth(crossing,b);
    const widthA=trenchWidth(crossing,a),widthB=trenchWidth(crossing,b);
    const bed=[floor(a,-widthA-.025,lowA),floor(a,widthA+.025,lowA),floor(b,widthB+.025,lowB),floor(b,-widthB-.025,lowB)];
    art.surface(bed,'#7f847f');
    if(crossing.roadProfile)art.beam(floor(a,0,lowA+.113),floor(b,0,lowB+.113),.071,'#a09b8f');
    for(const side of [-1,1]){
      const edge=side*widthA,nextEdge=side*widthB;
      const face=[floor(a,edge,Math.min(lowA,footing)),floor(b,nextEdge,Math.min(lowB,footing)),
        floor(b,nextEdge,.05),floor(a,edge,.05)];
      if(side>0)face.reverse();
      const tint=finish==='painted'&&Math.abs(a)>deckHalf&&Math.abs(a)<deckHalf+2.0
        ?mural[Math.floor(Math.abs(a-deckHalf)*3)%mural.length]:wall;
      art.surface(face,tint);
      if(!(side>0&&crossing.sideExit&&edge+trenchOffset(crossing.sections,a)>=crossing.sideExit[1])){
        art.beam(floor(a,edge,.055),floor(b,nextEdge,.055),.07,cap);
      }
      if(crossing.roadClass){
        art.beam(floor(a,edge-side*.081,lowA+.032),floor(b,nextEdge-side*.081,lowB+.032),.069,'#b7afa0');
      }
      if(finish==='painted')art.beam(floor(a,edge-side*.05,lowA+.062),floor(b,edge-side*.05,lowB+.062),.075,'#759582');
      if((finish==='granite'||finish==='steel')&&Math.abs(a)<approach*.63){
        art.beam(floor(a,edge-side*.003,lowA*.49),floor(b,edge-side*.003,lowB*.49),.012,'#77736d');
        art.beam(floor(a,edge-side*.003,lowA*.76),floor(a,edge-side*.003,.045),.012,'#79736d');
      }
    }
  }
  const deck=finish==='steel'?[-deckHalf,-.055,.055,deckHalf]:[-deckHalf,deckHalf];
  for(let i=0;i<deck.length;i+=2){
    const a=deck[i],b=deck[i+1];
    // Use the same bends as the retaining walls, including through the bore.
    const spans=[a,...stations.filter(u=>u>a&&u<b),b];
    for(let j=1;j<spans.length;j++){
      const left=spans[j-1],right=spans[j];
      const start=trenchWidth(crossing,left)+.18,endWidth=trenchWidth(crossing,right)+.18;
      const top=[floor(left,-start,.083),floor(left,start,.083),floor(right,endWidth,.083),floor(right,-endWidth,.083)];
      const bottom=top.map(([x,y,z]):Point3=>[x,y-.16,z]);
      art.surface(top,cap);
      art.surface([top[0],bottom[0],bottom[3],top[3]],wall);
      art.surface([top[1],bottom[1],bottom[2],top[2]],wall);
      if(j===1)art.surface([top[0],top[1],bottom[1],bottom[0]],wall);
      if(j===spans.length-1)art.surface([top[2],top[3],bottom[3],bottom[2]],wall);
      art.surface(bottom.reverse(),soffit??wall);
    }
    for(const end of [a,b]){
      if(crossing.roadProfile||crossing.streetAbove)continue;
      const edge=trenchWidth(crossing,end)+.18;
      art.beam(floor(end,-edge,.025),floor(end,edge,.025),.17,cap,.15);
      art.beam(floor(end,-edge,.121),floor(end,edge,.121),.065,cap);
      if(finish==='steel')for(let v=-w;v<=w;v+=.115)
        art.beam(floor(end,v,-.039),floor(end,v,.109),.021,'#939b98');
    }
  }
  if(crossing.portals){
    for(const side of [-1,1]){
      const u=side*deckHalf,edge=trenchWidth(crossing,u);
      const face=u+side*.092;
      // Recessed fascia and alternating chevrons below the running surface.
      art.beam(floor(face,-edge,.013),floor(face,edge,.013),.022,'#495255',.118);
      for(const sign of [-1,1]){
        const v=sign*(edge-.045),stripe=(crossing.depth-.076)/6;
        for(let j=0;j<6;j++){
          const low=.025-crossing.depth+j*stripe;
          art.beam(floor(face,v,low),floor(face,v,low+stripe),.096,j%2?'#373f41':'#e5b448');
        }
      }
    }
    for(const offset of crossing.dividers??[]){
      const at=(u:number,h:number)=>floor(u,offset-trenchOffset(crossing.sections,u),h);
      art.surface([at(-deckHalf,-crossing.depth),at(deckHalf,-crossing.depth),at(deckHalf,.018),at(-deckHalf,.018)],'#727978');
      for(const end of [-deckHalf,deckHalf])art.beam(at(end,-crossing.depth),at(end,.035),.108,cap);
    }
  }
  if(crossing.surfaceDeck){
    // The local access road has its own slab above the north portal.
    const [a,b]=crossing.surfaceDeck,edge=w+.15;
    const top=[floor(a,-edge,.069),floor(a,edge,.069),floor(b,edge,.069),floor(b,-edge,.069)];
    art.surface(top,cap);
    art.surface([...top].reverse().map(([x,y,z])=>[x,y-.12,z]),soffit??wall);
    for(const u of [a,b]){
      art.beam(floor(u,-edge,.009),floor(u,edge,.009),.12,wall);
      art.beam(floor(u,-edge,.116),floor(u,edge,.116),.06,cap);
    }
  }
  if(crossing.clearanceBar!==undefined){
    const u=crossing.clearanceBar,base=.04-outwardDepth(crossing,u),top=base+.37;
    for(const side of [-1,1]){
      const v=side*(w+.022);
      art.beam(floor(u,v,base),floor(u,v,top),.063,'#777c77');
    }
    for(let i=0;i<12;i++){
      const a=(i/6-1)*(w+.026),b=((i+1)/6-1)*(w+.026);
      art.beam(floor(u,a,top),floor(u,b,top),.057,i%2?'#474c49':'#bbb9ab');
    }
  }
  return art.finish(fullCoverage);
}

// This service road lacks a bridge tag. Follow the same smoothed strip and
// height samples as the pavement rather than extending a straight deck
// through its two curved approaches. Tagged decks get fascia in drawRoads.
function buildRoadSpan<R extends Road>(b:RailOverbridge,terrain:TerrainField,roads:R[],
  roadHeight:(x:number,z:number,road:R)=>number,roadWidth:(road:R)=>number){
  const art=new SiteArt({...b,id:'road-span-'+b.center.join('-')},terrain);
  const [cx,cz]=b.center,[dx,dz]=b.direction;
  const road=roads.find(r=>r.k===b.k&&!r.y&&!r.profile&&followsGrade(r,cx,cz,dx,dz,.8));
  if(!road)return art.finish(fullCoverage);
  const reach=bridgeReach(b),width=roadWidth(road);
  const along=(p:number[])=>(p[0]-cx)*dx+(p[2]-cz)*dz;
  const foot=([x,,z]:Point3):Point3=>[x,art.floor(x,z)-.43,z];
  const shifted=([x,y,z]:Point3,h:number):Point3=>[x,y+h,z];
  const path=smoothRoad(road.p,pavementWidth(road));
  visitStrip(path,width,0,{maxSegment:.62,elevationAt:(x,z)=>roadHeight(x,z,road)},(a,c,d,e)=>{
    const start=(along(a)+along(c))*.5,end=(along(d)+along(e))*.5;
    if(Math.min(start,end)>=reach||Math.max(start,end)<=-reach||Math.abs(start-end)<.0001)return;
    if(Math.abs((a[0]-cx)*dz-(a[2]-cz)*dx)>b.halfWidth+1.35)return;
    // Split exactly at the bearings so the abutments do not extend over rail.
    const stops=[0,1];
    for(const u of [-reach,-b.deckHalf,b.deckHalf,reach]){
      const t=(u-start)/(end-start);
      if(t>0&&t<1)stops.push(t);
    }
    stops.sort((x,y)=>x-y);
    const edge=(p:number[],q:number[],t:number):Point3=>[T.MathUtils.lerp(p[0],q[0],t),
      T.MathUtils.lerp(p[1],q[1],t)-.14,T.MathUtils.lerp(p[2],q[2],t)];
    for(let i=1;i<stops.length;i++){
      const t=stops[i-1],u=stops[i],mid=Math.abs(T.MathUtils.lerp(start,end,(t+u)*.5));
      if(mid>reach)continue;
      const left=edge(a,d,t),right=edge(c,e,t),nextLeft=edge(a,d,u),nextRight=edge(c,e,u);
      if(mid<b.deckHalf){
        art.surface([left,right,nextRight,nextLeft],'#898982');
        for(const [v,p,q] of [[t,left,right],[u,nextLeft,nextRight]] as const){
          if(Math.abs(Math.abs(T.MathUtils.lerp(start,end,v))-b.deckHalf)<.0001){
            art.surface([p,q,foot(q),foot(p)],'#a49c8e');
            art.beam(p,q,.14,'#908e86',.12);
          }
        }
      }
      for(const [p,q] of [[left,nextLeft],[right,nextRight]]){
        if(mid>=b.deckHalf)art.surface([p,q,foot(q),foot(p)],'#a49c8e');
        art.beam(shifted(p,.07),shifted(q,.07),.083,'#97968f',.17);
        art.beam(shifted(p,.196),shifted(q,.196),.064,'#d2c7aa',.105);
      }
    }
  });
  return art.finish(fullCoverage);
}

function buildGate(gate:Gate,terrain:TerrainField,barriers=true) {
  const art=new SiteArt(gate,terrain);
  const {padHalf:p,halfWidth:w,style}=gate;
  const slab:Ring=[point(gate,-p,-w),point(gate,p,-w),point(gate,p,w),point(gate,-p,w)];
  const pad=style==='lane'?'#a9a498':style==='yard'?'#b7aea0':style==='station'?'#93958f':'#ada49a';
  art.grade(slab,.171,pad);
  for(const side of [-1,1])art.path([point(gate,-p,side*(w-.046)),point(gate,p,side*(w-.046))],.063,.177,'#c9c0a8');
  for(const [center,[dx,dz]] of gate.rails){
    const distance=Math.min(1.28,w/Math.max(.3,Math.abs(dz*gate.direction[0]-dx*gate.direction[1])));
    for(const side of [-.0838,.0838]){
      const rail:Ring=[-distance,distance].map(u=>[center[0]+u*dx-side*dz,center[1]+u*dz+side*dx]);
      art.path(rail,.039,.181,'#655f57');
      art.path(rail,.025,.188,'#bfc1b9');
    }
  }
  if(!barriers)return art.finish(fullCoverage);
  for(const sign of [-1,1]){
    const u=sign*(p+.26),v=sign*(w+.075);
    const [x,z]=point(gate,u,v),floor=art.floor(x,z);
    const stripes={dark:'#494a3d',yellow:'#ddb94f'};
    art.box(x,z,.20,.17,.11,floor,'#a8a18e',angle(gate));
    art.box(x,z,.10,.11,.26,floor+.11,stripes.dark,angle(gate));
    for(const fenceSide of [-1,1]){
      const fenceV=fenceSide*(w+.18);
      const ends=[p+.34,p+.93].map(d=>point(gate,sign*d,fenceV));
      const bars=ends.map(([a,b]):Point3=>[a,art.floor(a,b)+.24,b]);
      const fence=style==='yard'?'#548e8d':style==='road'?'#444a47':'#7e7765';
      art.beam(bars[0],bars[1],.045,fence);
      for(const [a,y,b] of bars)art.beam([a,y-.30,b],[a,y+.043,b],.056,fence);
      if(style==='road'){
        const [a,b]=point(gate,sign*(p+.64),fenceV);
        art.box(a,b,.052,.067,.23,art.floor(a,b)+.01,'#e0dacf',angle(gate));
      }
    }
    if(style==='main'||style==='road')art.box(x,z,.113,.041,.093,floor+.47,'#a73830',angle(gate));
    if(style==='main'){
      const [a,b]=point(gate,sign*(p+1.22),0);
      const base=art.floor(a,b),height=.59;
      art.box(a,b,w*2+.43,.061,.066,base+height,'#dfd0ab',angle(gate));
      for(const post of [-1,1]){
        const [c,d]=point(gate,sign*(p+1.22),post*(w+.16));
        for(let i=0;i<6;i++)art.box(c,d,.072,.07,.10,base+i*.10,i%2?stripes.dark:stripes.yellow,angle(gate));
      }
      art.box(a,b,.15,.29,.081,base+.09,'#ae8d57',angle(gate));
    }
  }
  if(style==='lane'||style==='road'){
    const [x,z]=point(gate,p+.59,-w-.34),y=art.floor(x,z);
    art.box(x,z,.36,.44,.31,y,'#c1bba3',angle(gate));
    art.box(x,z,.43,.51,.07,y+.31,style==='lane'?'#667a68':'#696f6b',angle(gate));
  }
  return art.finish(fullCoverage);
}

function buildAlwalBridge(terrain:TerrainField) {
  // Safety screens on the existing, surveyed Alwal deck (Street View -VIzZx1tfrGhtRsp4z-x_Q).
  const crossing:Alignment={id:'alwal-railway-overbridge-screen',center:[532.07,-1099.35],direction:[.60,-.80]};
  const art=new SiteArt(crossing,terrain);
  for(const side of [-1,1]){
    const top=(u:number,height:number):Point3=>{
      const [x,z]=point(crossing,u,side*.51);
      return [x,art.floor(x,z)+alwalFlyoverLift(x,z)+height,z];
    };
    for(let i=0;i<12;i++){
      const a=(i-6)*.49,b=a+.49;
      art.beam(top(a,.18),top(a,.65),.039,'#787f78');
      art.beam(top(a,.65),top(b,.65),.032,'#89928b');
      art.beam(top(a,.35),top(b,.35),.024,'#89928b');
      for(let j=1;j<5;j++)art.beam(top(a+j*.098,.35),top(a+j*.098,.65),.009,'#a3a9a4');
    }
  }
  return art.finish(fullCoverage);
}

function buildRkPuramBridge<R extends Road>(road:R,terrain:TerrainField,
  roadHeight:(x:number,z:number,road:R)=>number,roadWidth:(road:R)=>number) {
  const art=new SiteArt({id:'rk-puram-railway-overbridge',center:[676.82,-805.24]},terrain);
  const path=smoothRoad(road.p,pavementWidth(road));
  const halfWidth=roadWidth(road)*.5;
  const concrete='#a8a399',soffit='#85857e',capping='#c2bbae';
  const sections:{at:Point;axis:Point}[]=[];
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1], [u,v]=path[i];
    const length=Math.hypot(u-x,v-z);
    if(length<.001)continue;
    const steps=Math.ceil(length/1.4);
    for(let j=0;j<steps;j++){
      const t=j/steps;
      sections.push({at:[x+(u-x)*t,z+(v-z)*t],axis:[(u-x)/length,(v-z)/length]});
    }
  }
  const end=path.at(-1)!;
  sections.push({at:[end[0],end[1]],axis:sections.at(-1)!.axis});
  const edge=({at:[x,z],axis:[dx,dz]}:typeof sections[number],side:number,lift:number,offset=0):Point3=>{
    const u=x-dz*side*(halfWidth+offset),v=z+dx*side*(halfWidth+offset);
    return [u,roadHeight(u,v,road)+lift,v];
  };
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i],x=(a.at[0]+b.at[0])*.5;
    const rise=rkPuramFlyoverLift(x);
    if(rise<.012)continue;
    const depth=(s:typeof a)=>Math.min(.151,rkPuramFlyoverLift(s.at[0])*.96);
    const aDepth=depth(a),bDepth=depth(b);
    art.surface([edge(a,-1,-aDepth),edge(b,-1,-bDepth),edge(b,1,-bDepth),edge(a,1,-aDepth)],soffit);
    for(const side of [-1,1]){
      const cap=(s:typeof a)=>Math.min(.115,rkPuramFlyoverLift(s.at[0])*.80);
      const low=(s:typeof a,d:number)=>edge(s,side,-d,.035);
      const high=(s:typeof a)=>edge(s,side,cap(s),.035);
      art.surface([low(a,aDepth),low(b,bDepth),high(b),high(a)],concrete);
      art.surface([high(a),high(b),edge(b,side,cap(b),-.024),edge(a,side,cap(a),-.024)],capping);
      art.surface([edge(a,side,cap(a),-.024),edge(b,side,cap(b),-.024),edge(b,side,0,-.024),edge(a,side,0,-.024)],concrete);
    }
  }
  // Pier caps and bearings are outside both running lines and away from the under-deck service road.
  for(const x of [661.7,667.7,673.1,681.2,687.7,694.5,701.0,707.1]){
    const i=sections.findIndex(section=>section.at[0]>=x);
    if(i<1)continue;
    const [a,b]=[sections[i-1],sections[i]],t=(x-a.at[0])/(b.at[0]-a.at[0]);
    const z=a.at[1]+(b.at[1]-a.at[1])*t;
    const y=art.floor(x,z),soffitY=roadHeight(x,z,road)-.151;
    const h=soffitY-y;
    if(h<.135)continue;
    const angle=Math.atan2(b.axis[0],b.axis[1]);
    art.box(x,z,.56,.46,.038,y-.018,'#aaa291',angle);
    art.box(x,z,.37,.275,h-.075,y+.01,'#a6a191',angle);
    art.box(x,z,.79,.33,.068,soffitY-.079,'#b7afa0',angle);
    art.box(x,z,.46,.16,.014,soffitY-.014,'#545850',angle,'metal');
  }
  return art.finish(fullCoverage);
}

const overpasses=[
  // Street View HdzlgxeTUyMK_Qp563kjyQ, 7PstFCEWMy7CHi0tiCE42g, and K-I2WhNZ_mLjgQe3RYejYQ.
  {id:'maula-ali-railway-overbridge',center:[893.1,-452.0] as Point,segments:[[890.38,-449.27],[893.28,-451.78]],reach:4.9,panels:['#c0bdb0']},
  {id:'lalaguda-railway-overbridge',center:[634.8,-372.4] as Point,segments:[[633.20,-369.14],[636.22,-375.22]],reach:3.65,panels:['#60869c']},
  {id:'begumpet-railway-overbridge',center:[-82.46,-376.75] as Point,segments:[[-83.12,-376.85],[-81.13,-378.53]],reach:4.5,panels:['#c6a64f','#4d5049']},
];

function buildParapets<R extends Road>(bridge:typeof overpasses[number],roads:R[],terrain:TerrainField,
  roadHeight:(x:number,z:number,road:R)=>number,roadWidth:(road:R)=>number) {
  const art=new SiteArt(bridge,terrain);
  for(const road of roads){
    if(road.y!==1||!road.p.some(([x,z])=>bridge.segments.some(([a,b])=>x===a&&z===b)))continue;
    for(let i=1;i<road.p.length;i++){
      const [x,z]=road.p[i-1],dx=road.p[i][0]-x,dz=road.p[i][1]-z,len=Math.hypot(dx,dz);
      if(len<.01)continue;
      const [cx,cz]=bridge.center;
      const along=((cx-x)*dx+(cz-z)*dz)/len;
      if(Math.abs((cx-x)*dz-(cz-z)*dx)/len>2)continue;
      const start=Math.max(0,along-bridge.reach),end=Math.min(len,along+bridge.reach);
      const width=roadWidth(road)*.5+.08;
      for(let row=0;;row++){
        const a=start+row*.61;
        if(a>=end-.015)break;
        const b=Math.min(a+.61,end);
        for(const side of [-1,1]){
          const pointAt=(u:number,height:number):Point3=>{
            const px=x+(dx*u-dz*width*side)/len,pz=z+(dz*u+dx*width*side)/len;
            return [px,roadHeight(px,pz,road)+height,pz];
          };
          art.beam(pointAt(a,-.055),pointAt(b,-.055),.16,'#aea99e',.085);
          const panel=bridge.panels[row%bridge.panels.length];
          art.beam(pointAt(a,.096),pointAt(b,.096),.10,panel,.086);
          art.beam(pointAt(a,.169),pointAt(b,.169),.102,'#d0cec3',.044);
          art.beam(pointAt(a,-.015),pointAt(a,.2),.108,'#beb9ac');
        }
      }
    }
  }
  return art.finish(fullCoverage);
}

function buildNeredmetRailBridge(terrain:TerrainField) {
  // Both carriageways stay at grade here. The tracks and their approach
  // embankments supply the full clearance, so this site needs no trench.
  const art=new SiteArt({id:'neredmet-railway-overbridge',center:neredmetRailBridgeCenter},terrain);
  // Beam-bridge endpoints from OSM ways 363962863 and 1308294352.
  const deck:Ring=[[715.62,-830.90],[720.89,-829.63],[720.55,-828.33],[715.35,-829.66]];
  const railBase=(x:number,z:number)=>art.floor(x,z)+neredmetRailBridgeLift(x,z);
  const level=([x,z]:Point,height:number):Point3=>[x,railBase(x,z)+height,z];
  const concrete='#abb0a6',girder='#7c8987';
  art.surface(deck.map(p=>level(p,.060)),concrete);
  art.surface(deck.map(p=>level(p,-.125)).reverse(),girder);
  for(let i=0;i<deck.length;i++){
    const a=deck[i],b=deck[(i+1)%deck.length];
    if(i%2===0){
      art.beam(level(a,-.032),level(b,-.032),.13,girder,.19);
      art.beam(level(a,.142),level(b,.142),.084,concrete,.12);
    }else{
      const foot=([x,z]:Point):Point3=>[x,art.floor(x,z)-.43,z];
      art.surface([foot(a),foot(b),level(b,.061),level(a,.061)],concrete);
      art.beam(level(a,.026),level(b,.026),.22,concrete,.18);
    }
  }
  const approaches=[[[694,-843.10],[697.57,-840.485],[706.41,-833.98],[715.485,-830.28]],
    [[720.72,-828.98],[742,-823.65]]];
  for(const path of approaches)visitStrip(path,1.45,.044,{elevationAt:railBase,maxSegment:.55},(left,right,endLeft,endRight)=>{
    const topLeft=left as Point3,topRight=right as Point3,nextLeft=endLeft as Point3,nextRight=endRight as Point3;
    const foot=(a:Point3,b:Point3):Point3=>{
      const spread=.44*neredmetRailBridgeLift(a[0],a[2]);
      const x=a[0]+spread*(a[0]-b[0]),z=a[2]+spread*(a[2]-b[2]);
      return [x,art.floor(x,z)-.369,z];
    };
    art.surface([topLeft,topRight,nextRight,nextLeft],'#8b8d7e');
    art.surface([topLeft,foot(topLeft,topRight),foot(nextLeft,nextRight),nextLeft],'#8e9680');
    art.surface([nextRight,foot(nextRight,nextLeft),foot(topRight,topLeft),topRight],'#8e9680');
  });
  return art.finish(fullCoverage);
}

export function railCrossingBatches<R extends Road>(terrain:TerrainField,roads:R[],
  roadHeight:(x:number,z:number,road:R)=>number,roadWidth:(road:R)=>number,
  attach?:(gate:Gate,model:T.Group)=>void) {
  const [low,high]=terrain.elevationRange;
  const batch=([x,z]:Point,radius:number,build:()=>T.Group)=>({features:[build],
    bounds:new T.Box3(new T.Vector3(x-radius,low-2,z-radius),new T.Vector3(x+radius,high+4,z+radius))});
  const rkPuram=roads.find(road=>road.profile==='rk-puram-flyover');
  const details=[...gates.map(gate=>batch(gate.center,gate.padHalf+5,()=>{
    const model=buildGate(gate,terrain);
    attach?.(gate,model);
    return model;
  })),
    ...railOverbridges.filter(b=>b.untagged).map(b=>batch(b.center,bridgeRadius(b),()=>buildRoadSpan(b,terrain,roads,roadHeight,roadWidth))),
    ...yardCrossings.map(g=>batch(g.center,g.padHalf+2,()=>buildGate(g,terrain,false))),
    batch([532.07,-1099.35],5,()=>buildAlwalBridge(terrain)),
    batch(neredmetRailBridgeCenter,32,()=>buildNeredmetRailBridge(terrain)),
    ...overpasses.map(bridge=>batch(bridge.center,bridge.reach+4,()=>buildParapets(bridge,roads,terrain,roadHeight,roadWidth)))];
  if(rkPuram){
    const center:Point=[676.82,-805.24];
    const radius=Math.max(...rkPuram.p.map(([x,z])=>Math.max(Math.abs(x-center[0]),Math.abs(z-center[1]))))+4;
    details.push(batch(center,radius,()=>buildRkPuramBridge(rkPuram,terrain,roadHeight,roadWidth)));
  }
  return {details,underpasses:underpasses.map(crossing=>batch(crossing.center,
    Math.max(crossing.approach,positiveEnd(crossing))+6,()=>buildUnderpass(crossing,terrain)))};
}
