import { unproject } from '../src/geo.mjs';
import { encodeView } from '../src/view-state.mjs';

const sceneLayers = {labels:true,traffic:true,boats:true,trees:true,trains:false,flights:false,stations:true};

const nagalapallePoint=(u,v)=>[-2500+u*Math.cos(.413)+v*Math.sin(.413),-618-u*Math.sin(.413)+v*Math.cos(.413)];

const nampallyPoint=(x,z)=>[
  27.95+x*Math.cos(-.09322)+z*Math.sin(-.09322),
  130.866-x*Math.sin(-.09322)+z*Math.cos(-.09322),
];

const railSamples=(a,b,start,end)=>Array.from({length:33},(_,i)=>{
  const t=start+(end-start)*i/32;
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
});

export const mapRegressionCases = [
  {
    id:'hill-fort-approach',name:'Hill Fort Road connects to the palace gate and entrance landing',kind:'site',route:'palace-approaches',
    at:[89.1,17.8],spans:[26,20],angle:-1.12,polar:.89,time:'day',model:'hill-fort-palace',
    ground:[[84.59,13.96],[86.76,14.91],[88.78,16.48],[91.68,17.94],[93.56,18.81]],
    pavement:[[84.46,13.93]],
    sightlines:[
      ...[[84.973,16.04],[91.83,23.425],[101.59,25.74],[104.51,20.24],[94.48,12.55],[86.965,13.995],
        [86.175,15.525],[86.995,14.66]].map(([x,z])=>({from:[x,z,1.15],toward:[x,z,.19]})),
    ],
  },
  {
    id:'falaknuma-approach',name:'Taj Falaknuma connects its carriage road to the forecourt without crossing the formal lawn',kind:'site',route:'palace-approaches',
    at:[9.8,814.2],spans:[58,45],angle:-1.27,polar:.85,time:'day',model:'taj-falaknuma-palace',
    ground:[[-17.70,815.23],[-13.39,813.98],[7.67,821.01],[16.23,811.40],[26.90,811.15],[26.71,807.90]],
    groundClearances:[[.09,.15],[.09,.15],[.09,.15],[.09,.15],[.126,.16],[.095,.13]],
    clearEntrance:[[-13.39,813.98]],
    sightlines:[
      ...[[-18.60,819.6],[-16.00,822.74],[-5.45,829.15],[11.30,834.838],[30.25,835.17],
        [33.65,827.50],[35.73,813.60],[34.27,806.5],[10.1,803.32],[-4.7,792.98],
        [-13.94,813.69],[-12.88,813.70],[-17.94,815.85],[-17.46,814.61]]
        .map(([x,z])=>({from:[x,z,1.35],toward:[x,z,.18]})),
    ],
  },
  {
    id:'patny-central-mall',name:'Patny Central Mall larger retail block, entrance and east boundary',kind:'site',route:'patny-landmarks',
    at:[314.90,-387.15],model:'patny-central-mall',place:'patny-central-mall',spans:[66,36,21],angle:1.38,polar:1.02,time:'night',
    clearEntrance:[[317.00,-390.60],[316.83,-386.50],[313.45,-386.98]],
    sightlines:[{from:[319.69,-387.28,.25],toward:[317.60,-387.28,1.00]}],
    finishes:['solid','glass','window-light'],nightLights:true,
  },
  {
    id:'chennai-shopping-mall-patny',name:'Chennai Shopping Mall distinct Sarojini Devi Road shopfront',kind:'site',route:'patny-landmarks',
    at:[315.18,-393.00],model:'secunderabad-context-patnyStreetfront',spans:[32,17],angle:-3.00,polar:1.02,time:'day',
    clearEntrance:[[315.27,-393.47],[314.84,-393.55]],
    sightlines:[{from:[315.64,-394.94,.24],toward:[315.27,-393.32,.89]}],
    finishes:['solid','glass','metal'],
  },
  {
    id:'taj-mahal-hotel-secunderabad',name:'Patny Taj Mahal Hotel entrance and lit window bays',kind:'site',route:'patny-landmarks',
    at:[310.0,-394.2],model:'taj-mahal-hotel-secunderabad',place:'taj-mahal-hotel-secunderabad',spans:[44,20],angle:-2.65,polar:.87,time:'night',
    finishes:['solid','glass','window-light'],nightLights:true,
  },
  {
    id:'ujjaini-mahakali-temple',name:'Ujjaini Mahakali Temple entrance and shrine court',kind:'site',route:'patny-landmarks',
    at:[277.31,-353.54],model:'ujjaini-mahakali-temple',place:'ujjaini-mahakali-temple',spans:[42,13],angle:2.80,polar:1.02,time:'day',
    clearEntrance:[[276.55,-354.19],[276.82,-354.55]],
    sightlines:[{from:[277.33,-354.85,.20],toward:[276.66,-354.36,.32]}],
    finishes:['solid','metal'],
  },
  {
    id:'bansilalpet-campus',name:'Bansilalpet Stepwell interpretation centre, garden and lit access',kind:'site',route:'bansilalpet',
    at:[301.1,-284.9],model:'bansilalpet-stepwell',place:'bansilalpet-stepwell',spans:[43,27,17],angle:1.02,polar:.74,time:'night',
    clearEntrance:[[297.22,-285.44],[299.16,-285.76],[299.86,-285.74],[301.14,-285.85],[304.57,-284.13]],
    finishes:['solid','ground','glass','window-light'],nightLights:true,
  },
  {
    id:'monda-market-clock',name:'Monda Market clock and shopfront from Market Street',kind:'site',route:'secunderabad-market',
    at:[326.9,-334.60],model:'monda-market',place:'monda-market',spans:[28,13],angle:-3.10,polar:1.02,time:'day',
    sightlines:[{from:[327.06,-335.66,.26],toward:[326.88,-334.62,1.245]}],
    finishes:['solid'],
  },
  {
    id:'monda-market',name:'Monda Market clock, layered roofs, and produce lanes at night',kind:'site',route:'secunderabad-market',
    at:[332.9,-327.2],model:'monda-market',place:'monda-market',spans:[74,42,25],angle:-.89,polar:.94,time:'night',
    clearEntrance:[[329.68,-333.17],[332.01,-328.29],[334.44,-323.83],[335.60,-323.33],[336.80,-323.21]],
    finishes:['solid','metal','ground','lamp'],nightLights:true,
  },
  {
    id:'golconda-fort-detail',name:'Golconda granite, ramparts and visitors on the climb',kind:'site',route:'heritage',
    at:[-690,239],model:'golconda',place:'golconda',spans:[126,72,36],angle:1.05,polar:.81,time:'day',
    finishes:['granite'],walkersBelow:81,walkerCount:23,
  },
  {
    id:'qutb-shahi-tombs-detail',name:'Qutb Shahi Tombs architecture and campus materials',kind:'site',route:'heritage',
    at:[-739,113],model:'qutb-shahi-tombs',place:'qutb-shahi-tombs',spans:[119,77,34],angle:-.63,polar:.80,time:'day',
    finishes:['lime-plaster','granite'],
  },
  {
    id:'golconda-ticket-entrance',name:'Golconda ticket entrance and connecting walk to the citadel',kind:'site',route:'heritage-entrances',
    at:[-659.1,229.63],model:'golconda',place:'golconda',spans:[33,22,15],angle:1.20,polar:.90,time:'day',
    finishes:['granite','architectural'],ground:[[-656.123,228.925],[-659.824,230.343]],
    groundClearances:[[-.19,-.08],[-.359,-.30]],
  },
  {
    id:'golconda-nagina-relief',name:'Nagina Bagh terrace meets the surveyed garden walk',kind:'site',route:'heritage-entrances',
    at:[-668.6,223.5],model:'golconda',place:'golconda',spans:[34,24,15],angle:1.05,polar:.91,time:'day',
    finishes:['ground','granite'],ground:[[-668.73,225.69]],groundClearances:[[-.359,-.28]],
  },
  {
    id:'golconda-fateh-darwaza',name:'Golconda’s outer Fateh Darwaza artwork loads on direct navigation',kind:'site',route:'heritage-entrances',
    at:[-554.1,286.9],model:'golconda',place:'fateh-darwaza',spans:[34,21,14],angle:1.68,polar:.84,time:'day',
    finishes:['granite'],
  },
  {
    id:'qutb-gate-parking',name:'Qutb Shahi Tombs gate, stone frontage and visitor parking',kind:'site',route:'heritage-entrances',
    at:[-688.6,85.3],model:'qutb-shahi-tombs',place:'overview',spans:[36,24,16],angle:.63,polar:.91,time:'day',
    finishes:['granite','metal'],ground:[[-689.45,82.67],[-689.94,84.10]],
  },
  {
    id:'qutb-deccan-parking',name:'Qutb Shahi Heritage Park Deccan visitor lanes and parking',kind:'site',route:'heritage-entrances',
    at:[-691.1,117.5],model:'qutb-shahi-tombs',place:'qutb-shahi-tombs',spans:[40,29,18],angle:.52,polar:.86,time:'day',
    finishes:['granite','metal'],ground:[[-691.36,117.38],[-690.35,110.0]],
  },
  {
    id:'skyroot-max-q',name:'Skyroot Max-Q hangar, lit frontage and cleared yard',
    kind:'site',route:'rgia-campus',place:'skyroot-max-q',model:'skyroot-max-q',
    at:[-143.25,1863.85],spans:[66,37,22],angle:2.78,polar:.91,time:'night',nightLights:true,
    ground:[[-146.5,1862.05],[-137.0,1862.15]],
    clearEntrance:[[-152.00,1863.07],[-152.71,1866.02],[-138.27,1866.18],[-138.55,1866.49]],
  },
  {
    id:'mgbs-platforms-and-bus-link',name:'MGBS platforms, bus terminal link and moving departures',
    kind:'metro-structures',route:'mgbs-riverfront',place:'metro-mahatma-gandhi-bus-station',
    at:[222.1,286.1],spans:[63,40,27],angle:-.49,polar:.96,time:'night',mgbs:true,
    access:'mgbs-terminal-link',accessParts:3,
    raised:[[211.0629,285.4022],[243.9148,296.6956],[221.5088,282.6276],[225.268,280.4254]],
  },
  {
    id:'mgbs-chaderghat-skywalk',name:'Chaderghat river skywalk landing and road approach',
    kind:'metro-structures',route:'mgbs-riverfront',place:'metro-mahatma-gandhi-bus-station',
    at:[235.03,292.68],spans:[58,42,26],angle:.41,polar:.94,time:'day',
    access:'mgbs-east-skywalk',accessParts:3,
  },
  {
    id:'imlibun-park-and-exit',name:'Imlibun Park paths and the terminal exit bridge at night',
    kind:'site',route:'mgbs-riverfront',place:'imlibun-park',model:'imlibun-park',
    at:[194.74,322.6],spans:[67,49,32],angle:-.68,polar:.94,time:'night',nightLights:true,
    ground:[[193.24,317.94],[191.97,322.97],[186.64,326.69],[197.94,322.61]],
    pavement:[[220.85,308.52],[221.60,307.84]],
  },
  {
    id:'ameerpet-platforms',name:'Ameerpet stacked platforms, four street arms and night lighting',
    kind:'metro-structures',route:'ameerpet-interchange',place:'metro-ameerpet',
    at:[-215.5,-339.7],spans:[46,30,20],angle:.62,polar:.94,time:'night',ameerpet:true,
    access:'red-blue-interchange',accessParts:2,
    raised:[[-215.3524,-335.9192],[-219.6163,-342.4815],[-216.1669,-345.5184],[-212.0803,-338.7701]],
  },
  {
    id:'ameerpet-maitrivanam',name:'Ameerpet service road and Maitrivanam approach',
    kind:'metro-structures',route:'ameerpet-interchange',place:'metro-ameerpet',
    at:[-220.8,-351.4],spans:[55,32,20],angle:-.39,polar:.95,time:'day',
    access:'ameerpet-maitrivanam',accessParts:5,
  },
  {
    id:'ameerpet-sarathi',name:'Ameerpet pavement sections toward Sarathi Studios Road',
    kind:'metro-structures',route:'ameerpet-interchange',place:'metro-ameerpet',
    at:[-223.2,-353.5],spans:[58,36,22],angle:-.72,polar:.95,time:'night',
    access:'ameerpet-sarathi',accessParts:4,
  },
  {
    id:'ameerpet-bus-stop',name:'Ameerpet Arm D to the bus stop',
    kind:'metro-structures',route:'ameerpet-interchange',place:'metro-ameerpet',
    at:[-212.1,-338.4],spans:[41,28,20],angle:-1.06,polar:.98,time:'day',
    access:'ameerpet-bus',accessParts:4,
  },
  {
    id:'raidurg-ikea-walk',name:'Raidurg to IKEA paving, frontage lights and crossing gap',kind:'site',route:'raidurg-walk',
    at:[-938.3,-389.6],place:'metro-raidurg',model:'raidurg-ikea-walk',access:'raidurg-ikea-walk',accessParts:4,
    spans:[78,50,30],angle:-.39,polar:.95,time:'night',nightLights:true,
    ground:[[-935.69,-400],[-942.20,-376.68],[-945.38,-374.64]],
    pavement:[[-934.50,-400],[-935.80,-385.65],[-941.42,-376.38]],
  },
  {
    id:'raidurg-knowledge-walk',name:'Time Square Avenue and T-Hub entrance at night',kind:'site',route:'raidurg-walk',
    at:[-922.4,-340],place:'metro-raidurg',model:'raidurg-knowledge-walk',access:'raidurg-knowledge-walk',accessParts:5,
    spans:[76,51,31],angle:.35,polar:.95,time:'night',nightLights:true,
    ground:[[-925.10,-342.25],[-922.49,-326.39],[-916.92,-322.22]],
    pavement:[[-923.92,-349.16],[-927.11,-341.87],[-924.43,-324.11]],
  },
  {
    id:'raidurg-mindspace-skywalk',name:'Raidurg concourse and covered Mindspace skywalk',kind:'metro-structures',route:'raidurg-walk',
    at:[-914,-402.7],place:'metro-raidurg',access:'raidurg-mindspace-skywalk',accessParts:3,
    spans:[92,57,38],angle:-.51,polar:.95,time:'night',deckClearance:true,
    raised:[[-929.11,-406.53],[-919.02,-400.82],[-907.62,-396.99],[-895.79,-413.06]],
  },
  {
    id:'rail-umdanagar-approach',name:'Both tracks and the MMTS route stay above the Shamshabad approach',
    kind:'rail-corridor',route:'rail-terrain',at:[-640,1451],spans:[480,167,42],angle:.77,polar:.94,time:'day',
    mappedRail:[
      ...railSamples([-515.4,1357.54],[-724.75,1516.9],.49,.67),
      ...railSamples([-725.18,1516.48],[-515.79,1357.09],.32,.51),
    ],
    routeRail:railSamples([-717.62,1510.31],[-517.2237,1358.1784],.30,.48),
    railHighlight:true,
  },
  {
    id:'rail-moula-ali-network',name:'Railway highlights the parallel railway tracks through Moula Ali',
    kind:'rail-corridor',route:'rail-terrain',at:[930.5,-424.4],spans:[154,88,42],angle:-.58,polar:.86,time:'day',
    mappedRail:[[937.735,-427.23],[938.565,-426.505],[919.86,-426.125]],
    railHighlight:true,
  },
  {
    id:'lallaguda-workshop',name:'Lallaguda workshop approach and highlighted yard sidings',kind:'site',route:'rail-terrain',
    at:[700,-326],model:'lallaguda-carriage-workshop',place:'lallaguda-carriage-workshop',spans:[62,36,23],
    angle:.46,polar:1.02,time:'night',finishes:['solid','ground','metal','glass','lamp'],nightLights:true,
    clearEntrance:[[689.12,-320.75],[690.23,-322.31],[693.40,-324.50]],
    railHighlight:true,highlightRail:[[705.56,-352.805],[737.086,-336.882],[708.354,-344.673]],
  },
  {
    id:'rail-alwal-corridor',name:'Alwal station approach tracks stay above ground under the flyover',
    kind:'rail-corridor',route:'rail-terrain',at:[533,-1098],spans:[175,84,36],angle:.89,polar:.94,time:'night',
    mappedRail:[
      ...railSamples([526.57,-1113.55],[573.4,-1004.2],.05,.24),
      ...railSamples([557.7,-1039.29],[527.89,-1107.98],.72,.98),
    ],
    railwayOverpass:[532.4376,-1099.8488],
  },
  {
    id:'rail-rk-puram-overbridge',name:'Ramakrishnapuram flyover clears both railway tracks',
    kind:'rail-corridor',route:'rail-terrain',at:[676.82,-805.24],spans:[84,42,24],angle:1.04,polar:.94,time:'day',
    mappedRail:[[676.70,-805.17],[677.05,-805.36]],
    railwayOverpass:[676.70,-805.17],
  },
  {
    id:'rail-neredmet-overbridge',name:'Neredmet tracks clear both carriageways at the RK Puram approach',
    kind:'rail-corridor',route:'rail-terrain',at:[718.30,-829.40],spans:[72,34,18],angle:-.08,polar:.95,time:'day',
    mappedRail:[[717.8944,-829.2971],[718.5924,-829.8968],[718.4334,-829.1593],[719.2035,-829.7495]],
    routeRail:[[717.8944,-829.2971],[718.4334,-829.1593]],
    railwayUnderpass:[[717.8944,-829.2971],[718.5924,-829.8968],[718.4334,-829.1593],[719.2035,-829.7495]],
  },
  {
    id:'rail-medchal-ridge',name:'Medchal corridor rails remain continuous across a terrain crest',
    kind:'rail-corridor',route:'rail-terrain',at:[162,-2005.5],spans:[234,108,32],angle:1.1,polar:.93,time:'day',
    mappedRail:railSamples([70.28,-2209.22],[230.78,-1852.84],.50,.62),
    routeRail:railSamples([142.57,-2048.53],[200.92,-1919.78],.26,.42),
  },
  {
    id:'rail-charlapalli-approach',name:'Charlapalli approach tracks remain visible through uneven ground',
    kind:'rail-corridor',route:'rail-terrain',at:[1310.32,-492.39],spans:[211,90,26],angle:.56,polar:.95,time:'night',
    mappedRail:railSamples([1254.07,-463.18],[1430.34,-554.72],.22,.42),
  },
  {
    id:'hitex-van-gogh-2024',name:'Van Gogh exhibition cutaway, gallery paintings and lit entrance',
    kind:'site',route:'hitex-exhibition',at:[-954.28,-733.62],spans:[31,20,14],angle:2.20,polar:.63,time:'night',
    place:'hitex-van-gogh-2024',model:'hitex-van-gogh-2024',nightLights:true,
  },
  {
    id:'aoc-chowk-portrait-walls',name:'AOC Chowk fountain, portrait walls and unobstructed roundabout',
    kind:'site',route:'aoc-chowk',at:[531.54,-601.44],place:'aoc-chowk',model:'aoc-chowk',
    spans:[70,40,22],angle:1.07,polar:.96,time:'night',nightLights:true,
    pavement:[[528.78,-600],[531.44,-602.2],[532.42,-600.76],[534.77,-605.87],[544.78,-603.96]],
  },
  {
    id:'aoc-swimming-pool',name:'AOC Swimming Pool lanes, frontage sign and night lighting',
    kind:'site',route:'aoc-chowk',at:[542.4,-608.6],place:'aoc-swimming-pool',model:'aoc-swimming-pool',
    spans:[58,31,16],angle:.86,polar:.92,time:'night',nightLights:true,
    pavement:[[532.51,-600.92],[544.78,-603.96],[555.93,-607.61]],
  },
  {
    id:'uppal-metro-workshop',name:'Uppal Metro Depot inspection sheds and mixed sidings at night',kind:'site',route:'metro-workshops',
    at:[941.6,173.4],place:'uppal-metro-depot-train-wash',model:'uppal-metro-depot-train-wash',
    spans:[154,86,34],angle:1.18,polar:.94,time:'night',nightLights:true,
  },
  {
    id:'jbs-metro-stabling',name:'JBS Metro Depot buffers and elevated stabling tracks',kind:'site',route:'metro-workshops',
    at:[333.93,-473.3],place:'jbs-metro-rail-depot',model:'jbs-metro-rail-depot',
    spans:[78,50,28],angle:.81,polar:.94,time:'night',nightLights:true,
  },
  {
    id:'jbs-terminal-frontage',name:'Jubilee Bus Station shops, auto stand and Picket Road bus stop',kind:'site',route:'metro-workshops',
    at:[339.0,-475.7],place:'jubilee-bus-station',model:'jubilee-bus-station',
    spans:[73,42,23],angle:-1.34,polar:.94,time:'night',nightLights:true,
    pavement:[[334.61,-483.09],[334.76,-482.03],[333.68,-472.4],[332.26,-459.74]],
  },
  ...[
    ['miyapur-metro-rail-depot','Miyapur depot workshops, stabling tracks and yard lighting',[-999.1,-1078.2],[157,91,43],1.02],
    ['bhagyanagar-nandanavanam','Nandanavanam canopy walk, deer enclosure and trailhead',[1671,-101],[123,75,34],.80],
    ['shanthi-vanam-medipally','Shanthi Vanam gate, exercise area and footpaths',[1497.7,-118.7],[92,57,25],1.1],
    ['jatayu-urban-park','Jatayu Forest Park gate, footpaths and road clearance',[1616.6,27.8],[87,54,24],.73,
      [[1614.83,25.66],[1615.78,29.90]]],
    ['uppal-tgsrtc-depot','Uppal bus depot yard, stop and moving bus', [1323.7,4.8],[61,36,18],.90],
    ['chengicherla-tgsrtc-depot','Chengicherla bus depot bays, gate and moving bus',[1543.3,-157.2],[61,36,18],1.09],
    ['boduppal-kaman','Boduppal Kaman stops and ground lanes',[1295.95,2.81],[45,30,17],.73,[[1295.67,3.44],[1296.44,2.26],[1294.19,-6.55]]],
    ['peerzadiguda-kaman','Peerzadiguda Kaman stops and ground lanes',[1243.4,42.05],[45,30,17],.73,[[1237.22,41.31],[1237.67,42.66],[1245.26,34.86]]],
  ].map(([id,name,at,spans,angle,pavement])=>({id,name,at,spans,angle,pavement,kind:'site',route:'uppal-east',
    place:id,model:id,polar:.93,time:'night',nightLights:true})),
  {
    id:'uppal-narapally-works',name:'NH 163 construction above the surface carriageways',kind:'site',route:'uppal-east',
    at:[1437,-42.5],place:'uppal-narapally-elevated-corridor',model:'uppal-narapally-elevated-corridor',
    spans:[142,92,51],angle:.28,polar:.93,time:'day',trafficCeiling:.68,
    pavement:[[1412.76,-34.70],[1432.56,-40.70],[1400,-31.81],[1400,-30.57]],
  },
  ...[
    ['uppal-nalla-cheruvu','Nallacheruvu ( Uppal Mini Tank Bund )',[1208,17.6],[1218,21],[1170.7,16.5],124,198],
    ['peerzadiguda-cheruvu','Peerzadiguda Cheruvu',[1360,77],[1354.5,87],[1359.9,104.1],111,172],
    ['chintal-cheruvu-chengicherla','Chengi Cherla Perumala Cheruvu',[1520.3,-208.4],[1538,-209],[1524.6,-192.01],114,181],
  ].map(([id,waterName,at,wet,edge,first,wideSpan])=>({id,name:waterName+' shores and gradual ripple fade',kind:'water-detail',
    route:'uppal-east',at,waterName,wet:[at,wet],dry:[edge],place:id,model:id,spans:[first,61,34],wideSpan,angle:.57,polar:.93,time:'day',
    ...(id==='uppal-nalla-cheruvu'?{pavement:[[1183.38,31.87],[1197.86,35.45],[1216.10,40.53],[1229.89,43.90]],
      clearEntrance:[[1181.15,31.83],[1198.13,36.24],[1202.04,37.03],[1213.77,39.60]]}:{})})),
...[
    ['keshavagiri-chennakesava-temple','Keshavagiri terraces and stairway',[151.14,903.28],[108,44,15],.66,'night'],
    ['barkas-maidan','Barkas Maidan and Market Road',[177.65,972.42],[106,49,16],-.52,'night'],
    ['peeli-dargah','Peeli Dargah’s highway gate and dome',[142.89,1016.44],[96,37,13],-.70,'night',[[140.77,1012.19],[138.96,1016.89],[137.24,1021.36]]],
    ['kv-crpf-barkas','Kendriya Vidyalaya courtyard and sports ground',[163.35,970.57],[112,48,15],.63,'day',[[156.36,967.45],[155.61,971.76],[154.78,976.59]]],
    ['chandrayangutta-crossroads','Chandrayangutta flyover and at-grade highway',[122.11,872.18],[128,65,24],.59,'night',[[114.91,871.37],[119.50,871.29],[124.18,874.64],[128.61,879.70],[111.70,874.65],[118.83,872.39],[132.80,867.55]]],
    ['jillelaguda-venkateswara-temple','Jillelaguda temple gates and gopuram',[651.26,805.95],[98,34,13],1.12,'night',[[647.99,804.39],[648.22,806.53],[648.37,807.97]]],
    ['tkr-college-meerpet','TKR campus, courtyards and teaching blocks',[757.44,908.29],[147,61,21],.74,'night'],
  ].map(([id,name,at,spans,angle,time,pavement])=>({
    id,name,at,spans,angle,time,pavement,kind:'site',route:'south-neighborhoods',
    place:id,model:id,polar:.91,nightLights:time==='night',
  })),
  ...[
    ['meerpet-pedda-cheruvu','Meerpet Pedda Cheruvu',[692.6,983.5],[[680.5,996.5],[696.2,984.5]],[[704.93,987.82],[702.2,971.9]],135,231,'night'],
    ['mantrala-cheruvu','Mantrala Cheruvu',[616.7,899.7],[[605.4,904.5],[624.26,899.21]],[[615.63,914.5],[629.71,904.42]],119,207,'day'],
    ['chandana-cheruvu','Chandana Cheruvu',[625,768.45],[[621.6,772.1],[630.16,766.9]],[[642.03,767.2],[635.89,775.76]],112,197,'night'],
  ].map(([id,waterName,at,wet,dry,first,wideSpan,time])=>({
    id,name:waterName+' shoreline and water fade',kind:'water-detail',route:'south-neighborhoods',
    place:id,model:id,at,wet,dry,waterName,spans:[first,52,28],wideSpan,angle:.57,polar:.93,time,
  })),
  ...[
    ['chanchalguda-santoshnagar-flyover','Chanchalguda steel deck, lights and service roads',[443.45,587.2],[166,78,29],.58,'night',
      [[440.63,577.24],[442.68,586.79],[446.76,593.54],[450.24,600],[460.46,595.33]]],
    ['chanchalguda-government-printing-press','Printing Press entrance, roofs and perimeter',[394.3,424.5],[94,40,16],-.79,'day',
      [[390.37,421.55],[389.68,429.36]]],
    ['old-eidgah-madannapet','Old Eidgah forecourt and minarets',[384.32,547.90],[100,42,15],1.01,'night'],
    ['madannapet-mandi','Madannapet market roof rows and lane lighting',[407.80,524.53],[107,43,15],.78,'night'],
    ['bhoj-reddy-engineering-college','Bhoj Reddy campus frontage and courts',[473.1,576.45],[114,45,20],.86,'day'],
    ['icar-crida-santoshnagar','ICAR CRIDA gate, annex and campus grounds',[375.2,629.39],[110,48,22],.58,'night'],
    ['yadagiri-70mm','Yadagiri theatre frontage and landing from the steel viaduct',[463.71,650.29],[105,47,13],-.96,'night',
      [[459.45,650.38],[456.89,657.77]]],
    ['owaisi-hospital-santoshnagar','Owaisi Hospital wings and vehicle forecourt',[444.2,716.8],[144,68,21],-1.02,'night'],
    ['paigah-tombs','Paigah courts, restored screens and pool',[414.18,675.65],[86,44,18],.52,'night'],
    ['karmanghat-hanuman-temple','Karmanghat court, steps and shrine lamps',[636.90,720.81],[101,44,16],.87,'night'],
  ].map(([id,name,at,spans,angle,time,pavement])=>({
    id,name,at,spans,angle,time,pavement,kind:'site',route:'saidabad-santoshnagar',
    place:id,model:id,polar:.91,nightLights:time==='night',
  })),
  {
    id:'dmrl-kanchanbagh',name:'DMRL campus grounds, rooflines and DMRL Road',kind:'site',
    route:'saidabad-santoshnagar',place:'dmrl-kanchanbagh',model:'dmrl-kanchanbagh',
    at:[512,735.2],spans:[126,52,24],angle:-2.35,polar:.91,time:'night',nightLights:true,lampPool:true,
    ground:[[510.45,729.65],[515.38,729.31]],pavement:[[498.41,726.995],[506.94,723.67],[522.87,717.29]],
  },
  {
    id:'dmrl-kanchanbagh-day',name:'DMRL main facade and tree cover by day',kind:'site',
    route:'saidabad-santoshnagar',place:'dmrl-kanchanbagh',model:'dmrl-kanchanbagh',
    at:[509.2,733.3],spans:[110,49,22],angle:-2.91,polar:.96,time:'day',
    ground:[[512.72,731.07],[516.6,729.85]],pavement:[[505.07,724.28],[509.32,734.08]],
  },
  {
    id:'apollo-drdo-hospital',name:'Apollo DRDO facade, palms and hospital approach',kind:'site',
    route:'kanchanbagh-alwal',place:'apollo-drdo-hospital',model:'apollo-drdo-hospital',
    at:[446.3,699.5],spans:[85,36,14],angle:.36,polar:.91,time:'night',nightLights:true,
    ground:[[446.9,700.63],[448.7,700.46]],pavement:[[438.92,691.85],[450.96,695.51],[440,704.45]],
  },
  {
    id:'kendriya-vidyalaya-kanchanbagh',name:'Kanchanbagh KV courtyard, sports field and approach',kind:'site',
    route:'kanchanbagh-alwal',place:'kendriya-vidyalaya-kanchanbagh',model:'kendriya-vidyalaya-kanchanbagh',
    at:[393.7,737.2],spans:[91,37,19],angle:-2.72,polar:.91,time:'night',nightLights:true,
    ground:[[394.23,732.0],[394.47,744.59]],pavement:[[386.29,731.97],[392.51,737.07],[399,735.71]],
  },
  {
    id:'lab-quarters-kanchanbagh',name:'Lab Quarters blocks, planted lanes and DMRL Road',kind:'site',
    route:'kanchanbagh-alwal',place:'lab-quarters-kanchanbagh',model:'lab-quarters-kanchanbagh',
    at:[391,760.4],spans:[164,83,41],angle:.6,polar:.91,time:'night',nightLights:true,
    ground:[[419.13,762.34]],pavement:[[369.84,746.09],[383.98,748.97],[408.24,769.93],[450.48,742.53]],
  },
  {
    id:'lab-quarters-entrance',name:'Lab Quarters entrance arch and western approach',kind:'site',
    route:'kanchanbagh-alwal',place:'lab-quarters-kanchanbagh',model:'lab-quarters-kanchanbagh',
    at:[351.9,762.3],spans:[101,50,26],angle:-1.69,polar:.91,time:'day',
    pavement:[[352.45,762.37]],trafficCeiling:.48,
  },
  {
    id:'mceme-secunderabad',name:'MCEME ANUDESH portico, oval grounds and MCEME Road',kind:'site',
    route:'kanchanbagh-alwal',place:'mceme-secunderabad',model:'mceme-secunderabad',
    at:[504.4,-874.3],spans:[102,45,22],angle:-2.63,polar:.91,time:'night',nightLights:true,
    ground:[[504.18,-878.83],[506.52,-877.99]],pavement:[[500,-884.51],[511.71,-875.74]],
    clearEntrance:[[503.62,-874.54],[506.52,-875.6],[501.09,-878.42]],
  },
  {
    id:'mceme-campus-wide',name:'MCEME campus west of Siddipet Road and approach streets',kind:'site',
    route:'mceme-campus',place:'mceme-secunderabad',model:'mceme-secunderabad',
    at:[475.3,-885.8],spans:[184,105,48],angle:-2.70,polar:.93,time:'day',
    ground:[[475.95,-880.94]],groundClearances:[[.009,.024]],pavement:[[469.41,-884.08],[491.11,-874.2],[502.20,-884.10]],
  },
  {
    id:'mceme-campus-frontage',name:'MCEME perimeter walls, signage and frontage traffic',kind:'site',
    route:'mceme-campus',place:'mceme-secunderabad',model:'mceme-secunderabad',
    at:[492.6,-890.6],spans:[102,42,19],angle:.51,polar:.93,time:'night',nightLights:true,
    pavement:[[494.52,-894.97],[496.88,-903.07],[501.89,-884.19]],
  },
  {
    id:'docca-stadium',name:'Docca Stadium turf, covered stands and road clearance',kind:'site',
    route:'mceme-campus',place:'docca-stadium',model:'docca-stadium',
    at:[491.6,-928.34],spans:[91,41,18],angle:.59,polar:.91,time:'night',nightLights:true,
    ground:[[491.78,-928.39],[489.1,-925.58]],pavement:[[500.4,-920.35],[493.12,-948.03]],
  },
  {
    id:'manoranjan-mceme',name:'Manoranjan roof, illuminated portico and MCEME Road',kind:'site',
    route:'mceme-campus',place:'manoranjan-mceme',model:'manoranjan-mceme',
    at:[516.1,-886.13],spans:[77,33,13],angle:.46,polar:.91,time:'night',nightLights:true,
    pavement:[[517.47,-883.0],[514.82,-890.02]],
  },
  {
    id:'saidabad-steel-ramps',name:'Saidabad flyover joins and Champapet exit',route:'saidabad-santoshnagar',kind:'road',
    at:[427.05,535.50],place:'chanchalguda-santoshnagar-flyover',spans:[252,125,50],angle:.45,polar:.91,time:'day',
    crossing:{raised:[[390.36,413.06],[421.81,503.03]],lower:[[415.58,468.50],[412.50,468.00]]},
    routes:[
      {name:'Main deck southbound',way:[[390.36,413.06],[421.81,503.03],[440.78,577.84],[459.45,650.38],[451.12,679.46]],grades:[1,1,1,0]},
      {name:'Main deck northbound',way:[[459.84,643.58],[389.58,412.73],[351.79,332.24]],grades:[1,0]},
      {name:'Saidabad on-ramp',exit:[[415.34,475.67],[421.81,503.03]],
        way:[[414.31,472.29],[415.34,475.67],[421.81,503.03],[440.78,577.84]],grades:[0,1,1]},
      {name:'Champapet exit',exit:[[440.78,577.84],[474.09,601.17]],
        way:[[421.81,503.03],[440.78,577.84],[474.09,601.17],[533.01,626.74]],grades:[1,1,0]},
    ],
  },
  {
    id:'lakdikapul-auditorium',name:'Ravindra Bharathi steps and forecourt in daylight',kind:'site',route:'lakdikapul-corridor',
    at:[21.8,19.5],spans:[105,52,15],angle:.88,polar:.91,time:'day',
    place:'ravindra-bharathi',model:'ravindra-bharathi',ground:[[24,21.2],[26.18,21.75]],
    pavement:[[19.2,24.2],[23.55,24.9],[26.23,25.94]],clearEntrance:[[24.04,20.64],[26.3,20.8]],
  },
  {
    id:'lakdikapul-assembly-walk',name:'Ravindra Bharathi to Assembly sidewalks and lights',kind:'site',route:'lakdikapul-corridor',
    at:[28.9,26.8],spans:[108,59,24],angle:.65,polar:.94,time:'night',
    place:'ravindra-bharathi',model:'lakdikapul-east-street',nightLights:true,
    pavement:[[14.8,23.5],[23.55,24.9],[30.61,27.32],[38.8,33.9]],
    ground:[[14.03,22.31],[22.2,26.66],[42.14,39.24]],
  },
  {
    id:'lakdikapul-mmts-bridge',name:'Lakdikapul MMTS railway cutting at night',kind:'site',route:'lakdikapul-corridor',
    at:[-22.1,6.7],spans:[95,52,27],angle:.69,polar:.93,time:'night',
    place:'rail-lakdi-ka-pul',model:'rail-lakdi-ka-pul',nightLights:true,access:'lakdikapul-rail-approach',
    railOverpass:true,rails:[[-15.1284,15.6143],[-14.0835,16.9343],[-15.6292,15.9995],[-14.5726,17.3337]],
  },
  {
    id:'lakdikapul-bridge-traffic',name:'Lakdikapul road-bridge traffic and ramp joins',kind:'road',route:'lakdikapul-corridor',
    at:[-14.9,16.4],spans:[92,48,27],angle:-.55,polar:.94,time:'day',
    routes:[
      {name:'North carriageway',way:[[-2.57,11.61],[-9.88,11.89],[-13.44,14.33],[-16.63,16.76],[-32.58,18.12]],grades:[0,1,1,0]},
      {name:'South carriageway',way:[[-2.57,11.61],[-12.41,15.55],[-15.74,18.3],[-20.67,21.51],[-27.81,24.34]],grades:[0,1,0,0]},
    ],
  },
  {
    id:'lakdikapul-metro-street',name:'Lakdikapul metro, bus stop and bridge approach',kind:'site',route:'lakdikapul-corridor',
    at:[-4.8,12.3],spans:[105,56,24],angle:-.58,polar:.94,time:'day',
    place:'metro-lakdi-ka-pul',model:'lakdikapul-west-street',
    pavement:[[-13.44,14.33],[-15.74,18.3],[0,11.14]],elevated:[[3.3981,15.1394]],
    ground:[[-14.29,12.55],[-12.83,12.03],[2.14,12.46]],
    raised:[[-4.08,9.54]],clearEntrance:[[-4.08,9.54]],access:'lakdikapul-mmts',
  },
  {
    id:'lakdikapul-nizam-club',name:'Nizam Club gate and veranda at night',kind:'site',route:'lakdikapul-corridor',
    at:[37.6,24.7],spans:[99,49,19],angle:-1.56,polar:.94,time:'night',
    place:'nizam-club',model:'nizam-club',nightLights:true,
    pavement:[[30.76,25.48],[33.04,26.21],[32.61,28.28]],
  },
  {
    id:'lakdikapul-hotel-frontage',name:'Best Western Ashoka and the Lakdikapul hotel frontage',kind:'site',route:'lakdikapul-corridor',
    at:[3.61,9.19],spans:[102,54,13],angle:-.64,polar:.94,time:'night',
    place:'best-western-ashoka',model:'best-western-ashoka',nightLights:true,pavement:[[0,11.14],[4.26,15.76]],
  },
  {
    id:'lakdikapul-federation-house',name:'Federation House facade and entrance at night',kind:'site',route:'lakdikapul-corridor',
    at:[3.55,49.14],spans:[98,52,16],angle:-.98,polar:.94,time:'night',
    place:'ftcci-federation-house',model:'ftcci-federation-house',nightLights:true,
  },
  {
    id:'mir-alam-bund',name:'Mir Alam Tank arches on the zoo bank',kind:'site',route:'landmark-survey',
    at:[-244.1,634.1],spans:[164,95,30],angle:-.54,polar:.94,time:'day',
    place:'mir-alam-tank',model:'mir-alam-tank',
  },
  {
    id:'vanasthali-gate',name:'Vanasthali visitor entrance at night',kind:'site',route:'landmark-survey',
    at:[1260.3,766.86],spans:[142,59,19],angle:.25,polar:.94,time:'night',
    place:'mahavir-harina-vanasthali',model:'mahavir-harina-vanasthali',nightLights:true,
    viewport:{width:390,height:780,mobile:true},
  },
  {
    id:'nagalapalle-station',name:'Nagalapalle platforms and pedestrian approach at night',kind:'site',route:'landmark-clearance',
    at:[-2499.6,-617.3],spans:[125,70,31],angle:.72,polar:.93,time:'night',
    place:'nagalapalle-railway-station',model:'nagalapalle-railway-station',nightLights:true,
    ground:[nagalapallePoint(-12,1.341),nagalapallePoint(0,1.341),nagalapallePoint(12,1.341),
      nagalapallePoint(-10,3.81),nagalapallePoint(15,.03)],
    groundClearances:[[.084,.12],[.084,.12],[.084,.12],[.12,.19],[.12,.19]],
  },
  {
    id:'balkampet-entrance',name:'Balkampet temple entrance and court at night',kind:'site',route:'landmark-clearance',
    at:[-169.42,-473.35],spans:[91,36,14],angle:1.42,polar:.91,time:'night',
    place:'balkampet-temple',model:'balkampet-temple',nightLights:true,
    ground:[[-168.24,-473.14],[-168.62,-473.25]],
  },
  {
    id:'numaish-midway',name:'Numaish midway, entrances and market aisles at night',kind:'site',route:'landmark-clearance',
    at:[54,215.7],spans:[149,80,43],angle:.44,polar:.91,time:'night',
    place:'numaish',model:'numaish',nightLights:true,
  },
  {
    id:'nampally-rail-works',name:'Nampally rail approaches and station forecourt',kind:'site',route:'nampally-corridor',
    at:[27.4,143.8],spans:[93,49,26],angle:1.09,polar:.93,time:'night',
    place:'rail-hyderabad-deccan-nampally',model:'rail-hyderabad-deccan-nampally',nightLights:true,
    access:'hyderabad-deccan-metro-transfer',
    rails:[nampallyPoint(.081,-12),nampallyPoint(.081,-7),nampallyPoint(-5.164,-5)],
  },
  {
    id:'nampally-transfer',name:'Nampally street-level rail to metro approach',kind:'site',route:'nampally-corridor',
    at:[47,144],spans:[98,51,26],angle:.94,polar:.94,time:'night',
    place:'metro-nampally',model:'nampally-station-street',nightLights:true,
    pavement:[[47.2,142.74],[53.45,148.65],[54.72,145.95]],ground:[[46.65,141.98]],
    elevated:[[54.7432,144.0388],[54.3585,154.4028]],
    clearEntrance:[[52.72,147.28],[52.69,136.84],[55.22,145.93]],
    raised:[[52.21,146.31],[53.04,136.36]],
  },
  {
    id:'nampally-fair-junction',name:'Ajanta Gate approach and Nampally shopfronts',kind:'site',route:'nampally-corridor',
    at:[67.8,193],spans:[95,60,33],angle:.43,polar:.94,time:'night',
    place:'numaish',model:'nampally-fair-street',nightLights:true,
    pavement:[[73.20,193.07],[69.62,187.43],[64.12,179.72]],ground:[[74.01,196.10]],
    elevated:[[65.8086,179.4372],[72.22,189.48]],
  },
  {
    id:'nampally-garden-approach',name:'Public Gardens wall and Assembly approach',kind:'site',route:'nampally-corridor',
    at:[53.7,58.8],spans:[95,56,25],angle:2.12,polar:.93,time:'night',
    place:'public-gardens',model:'nampally-gardens-street',nightLights:true,
    pavement:[[48.41,46.46],[57.53,55.83],[60.27,61.6]],ground:[[53.54,52.81]],
    elevated:[[58.9453,50.9172],[61.59,71.74]],
  },
  {
    id:'nampally-garden-gate',name:'Public Gardens main gate and its open approach',kind:'site',route:'nampally-corridor',
    at:[47.17,49.32],spans:[93,48,16],angle:2.18,polar:.91,time:'night',
    place:'public-gardens',model:'public-gardens',nightLights:true,ground:[[47.17,49.32],[46.62,50.15]],clearEntrance:[[47.17,49.32],[46.62,50.15]],
  },
  {
    id:'public-gardens-pond',name:'Public Gardens pond and dry island across zoom',kind:'water-detail',route:'nampally-corridor',
    at:[51.1,86.9],spans:[85,39,19],angle:.28,polar:.94,time:'day',
    place:'public-gardens',model:'public-gardens',waterName:'Public Gardens Pond',
    wet:[[50.68,90.87],[51.28,88.8]],dry:[[54.24,83.60]],wideSpan:119,
  },
  {
    id:'public-gardens-court',name:'Garden gazebo, museum sculpture court and pond paths',kind:'site',route:'nampally-corridor',
    at:[48.6,77.7],spans:[99,61,42],angle:.47,polar:.93,time:'night',
    place:'public-gardens',model:'public-gardens',nightLights:true,
    ground:[[46.8,85.62],[46.28,73.05],[52.66,68.89]],clearEntrance:[[46.03,85.73]],
  },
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
    ground:[[-1243.9,-478.1],[-1241.55,-475.34],[-1240.25,-477.02]],groundModels:['iiit-tarangini-amphitheatre'],
  },
  {
    id:'iiit-campus-west',name:'IIIT Hyderabad Felicity Ground and Research Street',kind:'terrain',
    at:[-1258.1,-458.6],spans:[78,35,15.3],angle:1.31,polar:.95,time:'night',place:'iiit-hyderabad',model:'iiit-hyderabad',
    ground:[[-1258.1,-458.6],[-1231.032,-455.363]],groundModels:['iiit-felicity-ground'],viewport:{width:390,height:780,mobile:true},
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
  ...['day','night'].map((time,index)=>({
    id:'kbr-canopy-'+time,name:'KBR canopy and Jubilee Hills façades ('+time+')',
    kind:'canopy',route:'kbr-pilot',at:[-523,-236],spans:[390,82,31,390],
    angle:index?-.68:.58,polar:.91,time,
  })),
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
    at:[718.8,-789],wet:[[718.8,-789],[720.5,-792],[719.3,-803],[725.5,-799.4],[721,-778]],
    dry:[[710.33,-793.51],[705.92,-782.14],[700.79,-804.69],[700.18,-816.99]],
    waterName:'Ramakrishnapuram Cheruvu',spans:[118,54,22,15.3],wideSpan:255,angle:1.21,polar:.9,time:'night',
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
