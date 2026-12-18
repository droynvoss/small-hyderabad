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
    halfWidth:1.24,deckHalf:1.27,approach:4.65,depth:.49,finish:'concrete'},
  // Bible House, Hyderabad Traffic Police waterlogging survey.
  {id:'bible-house-railway-underpass',center:[294.16,-293.18],direction:[.25,-.968],
    halfWidth:1.12,deckHalf:1.28,approach:3.45,depth:.45,finish:'granite'},
  // Malakpet, two carriageways under the mainline and the separate elevated metro.
  {id:'malakpet-railway-underpass',center:[319.38,310.77],direction:[.978,.209],
    halfWidth:1.48,deckHalf:1.86,approach:6.4,depth:.57,finish:'concrete',
    sections:[[-6.4,.27],[-3.6,.09],[0,0],[2.2,-.02],[4.4,.12],[6.4,.43]]},
  // Tilak Nagar Road, Road Under Rail Bridge near Fever Hospital in JICA's ITS survey.
  {id:'nallakunta-railway-underpass',center:[421.06,113.27],direction:[.805,.593],
    halfWidth:1.21,deckHalf:1.16,approach:4.5,depth:.49,finish:'concrete'},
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
    halfWidth:.53,deckHalf:.79,approach:4.95,depth:.48,finish:'steel'},
  // The paired carriageways dip under Lalaguda Gate's two running rails.
  {id:'lalaguda-gate-underpass',center:[630.225,-396.052],direction:[.535,.84485],
    halfWidth:1.09,deckHalf:1.03,approach:4.05,depth:.59,finish:'concrete',roadClass:'tertiary',
    soffit:'#82857d',surfaceDeck:[-2.88,-1.91],sections:[[-4.05,.26],[-3.46,.28],[-1.95,.023],[0,.01],[2.60,0],[5.85,-.05]]},
  // Uttam Nagar Road at Safilguda, Street View zbQ7CDDOdxdA-tq-WZZFVw
  {id:'safilguda-railway-underpass',center:[716.51,-602.15],direction:[.887,.462],
    halfWidth:1.1,deckHalf:1.24,approach:8.15,depth:.52,finish:'painted'},
  // Two East Anandbagh carriageways in a concrete box, seen from inside in March 2026.
  {id:'east-anandbagh-underpass',center:[799.716,-598.991],direction:[.967,.255],
    halfWidth:1.35,deckHalf:2.48,approach:7.26,depth:.53,finish:'concrete',roadClass:'tertiary',soffit:'#8d8d86',
    sections:[[-7.26,1.21],[-4.98,.38],[-3.02,-.02],[0,0],[4.06,.23],[6.71,.81],[10.59,1.39]]},
  // New Safilguda RK Nagar Main Road, November 2026 Street View.
  {id:'moula-ali-bypass-underpass',center:[744.67,-554.49],direction:[.577,-.817],
    halfWidth:1.04,deckHalf:.98,approach:5.25,depth:.39,finish:'granite',roadClass:'secondary',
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
];

const alignedRails=(centers:Point[],direction:Point)=>centers.map((center):[Point,Point]=>[center,direction]);
const gates:Gate[]=[
  // Railway Gate Lane, Street View WRZM68raFbK6HZDZs5AZOA
  {id:'khairatabad-railway-gate',center:[-38.48,-67.04],direction:[1,.02],halfWidth:.54,padHalf:.82,
    rails:[[[-38.18,-67.05],[.106,.994]],[[-38.78,-67.05],[.106,.994]]],style:'lane'},
  // Bharat Nagar spur, Street View JyNrYwcjREdQ-Rwd3c5AMg
  {id:'bharat-nagar-railway-gate',center:[-348.92,-643.61],direction:[1,.027],halfWidth:.49,padHalf:.77,
    rails:[[[-348.92,-643.61],[.509,.861]]],style:'yard'},
  // Tukaram Gate Main Road, Street View wC5xmJsuaiYXGqcIeFbjjg
  {id:'tukaram-railway-gate',center:[612.55,-402.13],direction:[1,-.035],halfWidth:.64,padHalf:1.06,
    rails:[[[612.51,-402.14],[.609,-.793]],[[612.33,-401.69],[.609,-.793]],[[612.94,-402.57],[.609,-.793]]],style:'main'},
  // Bolarum–Kompally Road, Street View XITvAgyQ2QhydKIjZtehMg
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
];

const fullCoverage={value:1};
const point=({center:[x,z],direction:[dx,dz]}:Alignment,u:number,v:number):Point=>[x+dx*u-dz*v,z+dz*u+dx*v];
const angle=({direction:[x,z]}:Alignment)=>Math.atan2(x,z);
const positiveEnd=(crossing:Underpass)=>crossing.sections?.at(-1)?.[0]??crossing.approach;
const underpassColumnWidth=64;
const underpassesByColumn=new Map<number,{crossing:Underpass;limit:number}[]>();
for(const crossing of underpasses){
  const limit=Math.max(crossing.approach,positiveEnd(crossing))+1;
  const x=crossing.center[0];
  // Index the existing grade envelope once. Pavement and vehicle samples far
  // from a crossing can skip all portal and road-alignment checks.
  const first=Math.floor((x-limit)/underpassColumnWidth);
  const last=Math.floor((x+limit)/underpassColumnWidth);
  for(let column=first;column<=last;column++){
    let entries=underpassesByColumn.get(column);
    if(!entries)underpassesByColumn.set(column,entries=[]);
    entries.push({crossing,limit});
  }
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
    width:2*Math.max(crossing.halfWidth,...(crossing.sections??[]).map(([,offset,width])=>Math.abs(offset)+(width??crossing.halfWidth))),
    profile:crossing.sections?.map(([along,offset,width])=>({along,low:offset-(width??crossing.halfWidth),high:offset+(width??crossing.halfWidth)})),coverage:fullCoverage}));
}

export function roadNearRailUnderpass(path:readonly (readonly number[])[]) {
  if(path.length<2)return false;
  let min=Infinity,max=-Infinity;
  for(const [x] of path){min=Math.min(min,x);max=Math.max(max,x);}
  for(let i=Math.floor(min/underpassColumnWidth);i<=Math.floor(max/underpassColumnWidth);i++){
    for(const {crossing} of underpassesByColumn.get(i)??[]){
      if(intersects(crossing))return true;
    }
  }
  return false;
  function intersects(crossing:Underpass){
    const {center:[x,z]}=crossing,approach=Math.max(crossing.approach,positiveEnd(crossing));
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i];
      if(Math.max(a,c)<x-approach||Math.min(a,c)>x+approach||
        Math.max(b,d)<z-approach||Math.min(b,d)>z+approach)continue;
      return true;
    }
    return false;
  }
}

// Surface side streets in the base tiles can end on the old centreline.
// Clip those stubs at the retaining wall while keeping graded bridges intact.
export function trenchSideStreetCut(road:Road) {
  if(road.y||!['residential','service','unclassified','footway','path'].includes(road.k??'')||
     !roadNearRailUnderpass(road.p))return;
  return (x:number,z:number)=>{
    const nearby=underpassesByColumn.get(Math.floor(x/underpassColumnWidth));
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
  const nearby=underpassesByColumn.get(Math.floor(x/underpassColumnWidth));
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
    for(let i=1;i<road.p.length;i++){
      const [px,pz]=road.p[i-1],sx=road.p[i][0]-px,sz=road.p[i][1]-pz;
      const length=Math.hypot(sx,sz);
      if(length<.01||Math.abs(sx*ax+sz*az)<(crossing.sections ? .56 : .77)*length)continue;
      const t=T.MathUtils.clamp(((x-px)*sx+(z-pz)*sz)/(length*length),0,1);
      if(Math.hypot(x-px-t*sx,z-pz-t*sz)<1.25)return -outwardDepth(crossing,along);
    }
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
  const stations=crossing.sections?.map(([u])=>u)??[-approach,positiveEnd(crossing)];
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
    // Seal the cut below the retaining walls so an oblique camera can't see
    // through the join between the wall and the terrain mesh.
    art.surface([floor(a-.02,-widthA-.75,lowA-.035),floor(a-.02,widthA+.75,lowA-.035),
      floor(b+.02,widthB+.75,lowB-.035),floor(b+.02,-widthB-.75,lowB-.035)],'#929892');
    for(const side of [-1,1]){
      const edge=side*widthA,nextEdge=side*widthB;
      const face=[floor(a,edge,lowA),floor(b,nextEdge,lowB),floor(b,nextEdge,.05),floor(a,edge,.05)];
      if(side>0)face.reverse();
      const tint=finish==='painted'&&Math.abs(a)>deckHalf&&Math.abs(a)<deckHalf+2.0
        ?mural[Math.floor(Math.abs(a-deckHalf)*3)%mural.length]:wall;
      art.surface(face,tint);
      art.surface(face.reverse(),wall);
      if(!(side>0&&crossing.sideExit&&edge+trenchOffset(crossing.sections,a)>=crossing.sideExit[1])){
        art.beam(floor(a,edge,.055),floor(b,nextEdge,.055),.07,cap);
      }
      if(crossing.roadClass){
        const curb=side*(w-.081);
        art.beam(floor(a,curb,lowA+.032),floor(b,curb,lowB+.032),.069,'#b7afa0');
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
    const start=trenchWidth(crossing,a)+.18,endWidth=trenchWidth(crossing,b)+.18;
    const top=[floor(a,-start,.083),floor(a,start,.083),floor(b,endWidth,.083),floor(b,-endWidth,.083)];
    art.surface(top,cap);
    art.surface([...top].reverse().map(([x,y,z])=>[x,y-.16,z]),soffit??wall);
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
        const v=sign*(edge-.045);
        for(let j=0;j<6;j++){
          const low=.025-crossing.depth+j*.102;
          art.beam(floor(face,v,low),floor(face,v,low+.102),.096,j%2?'#373f41':'#e5b448');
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

function buildGate(gate:Gate,terrain:TerrainField) {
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
  for(const sign of [-1,1]){
    const u=sign*(p+.26),v=sign*(w+.075);
    const [x,z]=point(gate,u,v),floor=art.floor(x,z);
    const stripes={dark:'#494a3d',yellow:'#ddb94f'};
    art.box(x,z,.20,.17,.11,floor,'#a8a18e',angle(gate));
    art.box(x,z,.10,.11,.26,floor+.11,stripes.dark,angle(gate));
    const tip=(t:number):Point3=>{
      const [a,b]=point(gate,u+sign*t*.31,v-sign*t*.08);
      return [a,floor+.32+t*.79,b];
    };
    for(let i=0;i<10;i++)art.beam(tip(i/10),tip((i+1)/10),.046,i%2?stripes.dark:stripes.yellow);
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
  roadHeight:(x:number,z:number,road:R)=>number,roadWidth:(road:R)=>number) {
  const [low,high]=terrain.elevationRange;
  const batch=([x,z]:Point,radius:number,build:()=>T.Group)=>({features:[build],
    bounds:new T.Box3(new T.Vector3(x-radius,low-2,z-radius),new T.Vector3(x+radius,high+4,z+radius))});
  const rkPuram=roads.find(road=>road.profile==='rk-puram-flyover');
  const details=[...gates.map(gate=>batch(gate.center,gate.padHalf+5,()=>buildGate(gate,terrain))),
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
