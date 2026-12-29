import { project } from './geo.mjs';
import type { ApronGate } from './airport-taxi';
import type { MapPoint } from './transit-data';

export const rgiaLandmarkLabelSpan=160;

// Freight lane centerlines traced around the cargo buildings. Public legs use the mapped carriageway.
export const rgiaFreightSurfaces:MapPoint[][]=[
  [[-530,1861.8],[-455.95,1861.6],[-454.5,1897.0],[-530,1898]],
  [[-235.5,1841],[-232.8,1841],[-232.8,1857.4],[-180.6,1857.4],[-180.6,1837],[-177.5,1837],[-177.5,1861.25],[-235.5,1861.25]],
];
export const rgiaCargoDrives:readonly MapPoint[][]=[
  [[-458.34,1832.29],[-458.46,1833.53],
    [-458.11,1836],[-458.12,1851.80],[-458.93,1853.74],[-458.93,1856.29],[-458.2,1859],[-458.3,1863.1],
    [-469.9,1863.7],[-498,1864.1],[-503.3,1866.7],[-503.8,1874],[-524.1,1874.3],[-526.2,1878],[-526.2,1892.6],
    [-523.8,1896],[-504.3,1895.9],[-486.6,1895.9],[-472.2,1895.3],[-459.6,1894.9],[-456.8,1892.4],
    [-456.7,1859.1],[-455.72,1855.57],[-455.81,1854.28],[-456.88,1852.03],[-457.12,1850.26],[-457.19,1836.47],
    [-456.73,1833.8],[-455.52,1831.69],[-456.29,1832.16],[-457.15,1832.42],[-458.34,1832.29]],
  [[-234.5,1826],[-234.7,1830],[-234.55,1857.5],[-232.9,1859.7],[-227.7,1859.7],[-216.3,1859.65],
    [-202.6,1859.54],[-189.6,1859.35],[-183.0,1860.05],[-179.1,1859.4],[-178.8,1847.5],[-178.8,1835.35],[-180.70,1833.90],
    [-181.83,1831.03],[-183.8,1830.8],[-206.9,1827],[-229.5,1825.65],[-234.5,1826]],
];

// Kartainment's double hairpin and outer return, traced in order from the orthophoto.
export const kartainmentCenter:MapPoint=[-391.10,1843.31];
export const kartainmentCourse:MapPoint[]=[
  [-394.56,1845.15],[-395.20,1843.50],[-395.29,1841.81],[-394.66,1841.35],[-392.09,1841.33],
  [-391.13,1841.70],[-390.65,1842.35],[-390.71,1843.09],[-391.15,1843.52],[-392.03,1843.63],
  [-393.03,1843.41],[-393.47,1842.99],[-393.17,1842.57],[-392.45,1842.35],[-392.16,1841.98],
  [-393.34,1842.09],[-394.09,1842.64],[-394.39,1843.50],[-393.78,1844.19],[-392.78,1844.68],
  [-390.86,1844.79],[-388.65,1844.78],[-388.04,1844.51],[-387.72,1843.85],[-387.70,1843.06],
  [-387.98,1842.47],[-388.90,1842.30],[-389.48,1841.94],[-389.33,1841.40],[-388.37,1841.03],
  [-387.29,1841.01],[-386.68,1841.30],[-386.35,1841.92],[-386.32,1844.48],[-386.67,1845.33],
  [-387.53,1845.79],[-389.69,1845.99],[-392.75,1845.99],[-393.91,1845.70],[-394.56,1845.15],
];

export function insideKartainment(x:number,z:number) {
  return x>-395.8&&x<-385.87&&z>1840.65&&z<1846.4;
}

type CargoBuilding={name:string;x:number;z:number;width:number;depth:number;height:number;roof:string;trim:string;dock:1|-1;solar?:boolean};

const blueDart:CargoBuilding={name:'BLUE DART',x:-520.25,z:1889.1,width:2.94,depth:8.50,height:1.39,roof:'#9fabb0',trim:'#163d6c',dock:-1};
const amazonCargo:CargoBuilding={name:'AMAZON',x:-210.5,z:1850.25,width:42.8,depth:14.9,height:1.72,roof:'#d7d6c6',trim:'#465c66',dock:1,solar:true};

// Roof outlines and apron joints read against Esri World Imagery and AAI AD 2 VOHS 1-303.
export const freightAngle=-.014;
export const rgiaCargoBuildings:readonly CargoBuilding[]=[
  blueDart,
  {name:'CARGO TERMINAL 2',x:-510.3,z:1889.6,width:11.23,depth:10.25,height:1.48,roof:'#c7c9bd',trim:'#3c6974',dock:1},
  {name:'CARGO CENTRE',x:-499.1,z:1889.1,width:7.72,depth:9.75,height:1.2,roof:'#dbdacf',trim:'#618090',dock:1},
  {name:'GMR AIR CARGO',x:-482.05,z:1889.5,width:14.95,depth:10.1,height:1.56,roof:'#bfc1b3',trim:'#446687',dock:1},
  {name:'PHARMA ZONE',x:-481.1,z:1872.65,width:18.9,depth:3.13,height:.82,roof:'#bdc7be',trim:'#62888c',dock:1},
  {name:'CARGO HANDLING',x:-482.8,z:1867.05,width:19.4,depth:2.33,height:.71,roof:'#d7d9c9',trim:'#7d928a',dock:1},
  amazonCargo,
];

export const rgiaCargoLandmarks=[
  {id:'blue-dart-rgia',building:blueDart,name:'Blue Dart Air Cargo',span:20,
    fact:'Blue Dart’s facility is at the west end of the airport cargo complex.',aliases:['Blue Dart cargo','BlueDart airport']},
  {id:'amazon-cargo-rgia',building:amazonCargo,name:'Amazon Cargo',span:58,
    fact:'The Amazon cargo warehouse fronts the freight road east of the passenger terminal.',aliases:['Amazon warehouse RGIA','Amazon cargo terminal']},
] as const;

// The freight sheds load with airside scenery, independently of city sites.
export const freightPreviews=rgiaCargoBuildings.map(building=>({
  id:rgiaCargoLandmarks.find(l=>l.building===building)?.id??'rgia-'+building.name.toLowerCase().replaceAll(' ','-'),
  center:[building.x,building.z] as MapPoint,
  radius:Math.hypot(building.width,building.depth)/2+5,building,
}));

export const rgiaTower=project(78+25/60+18.1/3600,17+14/60+6.5/3600) as MapPoint;

export function rgiaReplacesBuilding(x:number,z:number) {
  return Math.hypot(x-rgiaTower[0],z-rgiaTower[1])<1.4||rgiaCargoBuildings.some(b=>
    Math.abs(x-b.x)<b.width*.5+.24&&Math.abs(z-b.z)<b.depth*.5+.24);
}

// Contact stands follow the continuous slabs on either side of the
// terminal in World Imagery. Leave the service belt beneath the bridges.
export const rgiaContactPads:MapPoint[][]=[
  [[-440.85,1870.43],[-427.99,1870.18],[-412.41,1877.06],[-414.46,1881.86],
    [-424.15,1879.42],[-429.05,1879.56],[-431.44,1881.78],[-431.32,1893.86],
    [-427.76,1897.46],[-310.11,1895.94],[-310.02,1904.57],[-440.33,1906.57]],
  [[-352.54,1879.81],[-346.67,1879.64],[-330.94,1872.33],[-310.24,1872.10],
    [-310.17,1877.90],[-325.16,1878.01],[-329.08,1877.92],[-343.54,1884.21],[-352.56,1885.35]],
  [[-486.3,1896.47],[-468.64,1896.16],[-468.52,1909.33],[-486.18,1909.64]],
  [[-165.21,1893.65],[-135.27,1893.19],[-135.19,1901.85],[-165.14,1902.29]],
];

// Keep the kerbs outside the swept lanes. The southern return bends
// north before the apron edge and needs clearance on both sides.
export const rgiaApronIslands=[
  [-302.54,1889.02,5.14,18.84],[-302.42,1903.60,4.62,3.56],
  [-294.23,1885.24,4.69,13.52],[-287.35,1885.18,2.0,13.22],[-294.1,1901,4.35,2.48],
].map(([x,z,w,d])=>{
  const c=Math.cos(-.012),s=Math.sin(-.012),r=Math.min(w*.47,d*.34,1.68);
  function outline(inset:number){
    const ring:MapPoint[]=[];
    for(let side=0;side<4;side++)for(let i=0;i<=4;i++){
      const a=(side+i/4)*Math.PI*.5;
      const u=(side===0||side===3?1:-1)*(w/2-r)+(r-inset)*Math.cos(a);
      const v=(side<2?1:-1)*(d/2-r)+(r-inset)*Math.sin(a);
      ring.push([x+c*u-s*v,z+s*u+c*v]);
    }
    return ring;
  }
  return {kerb:outline(0),grass:outline(.16)};
});

export const rgiaApronLinks:MapPoint[][]=[
  [[-310.12,1874.68],[-284,1874.3],[-283.95,1906.91],[-300.77,1907.22],[-307.04,1904.42],[-307.25,1896],[-310.2,1896]],
  [[-432,1883],[-425,1879],[-412,1885],[-345,1885],[-325,1878],[-319,1881],[-319,1891],[-307,1891],[-307,1898],[-432,1900]],
];

export const rgiaParkingPads=[
  [-285.46,-229.36,1877.05,1892.35],
  [-288.28,-272.89,1900.76,1914.93],[-269.1,-246.98,1900.76,1914.93],
  [-243.14,-228.61,1900.76,1914.93],[-321.56,-310.61,1880.27,1887.95],
] as const;

export const rgiaPadPoint=(x:number,z:number):MapPoint=>[x,z-(x+285)*.012];

// The visible ramps line up with the east pier and the gap between the
// two rows of remote stands. The buried alignment is interpolated.
export const rgiaBusRamps=[
  {x:-311.14,z:1889.72,sign:-1,end:-320.67},
  {x:-285.16,z:1884.94,sign:1,end:-229.62},
] as const;

export function airsideBusRoute(){
  const [west,east]=rgiaBusRamps;
  const points:MapPoint[]=[];
  for(const {x,z,sign,end} of [east,west]){
    const lane=.34*sign;
    points.push([x-3*sign,z-lane],[x+3*sign,z-lane],[end-2.4*sign,z-lane],
      [end-.83*sign,z-.82*sign],[end,z-.82*sign],[end+.85*sign,z-.49*sign],
      [end+.85*sign,z+.49*sign],[end,z+.82*sign],[end-.83*sign,z+.82*sign],
      [end-2.4*sign,z+lane],[x+3*sign,z+lane],[x-3*sign,z+lane]);
    // Use the surveyed service link below the three taxiways in both directions.
    points.push([-299.09,1887.73+lane]);
  }
  points.push(points[0]);
  return points;
}

type DisplayStand={label:string;p:MapPoint;heading:number;aircraft?:readonly [string,string]};
// The paint and routing share the same apron stand centres and nose directions.
export const rgiaRemoteStands=[
  {label:'remote-east',p:[-264.9,1903.9],heading:Math.PI/2},
  {label:'remote-south',p:[-264.8,1910.6],heading:Math.PI/2},
  {label:'remote-west',p:[-251.8,1910.96],heading:-Math.PI/2},
  {label:'remote-north',p:[-234.3,1879.94],heading:0},
  {label:'remote-inner',p:[-264.5,1880.23],heading:0},
  {label:'87',p:[-234.65,1906.1],heading:-Math.PI/2},
] satisfies DisplayStand[];
export const rgiaRemoteGates:ApronGate[]=rgiaRemoteStands.map(({p,heading,label})=>({
  stand:p,outward:[-Math.sin(heading),-Math.cos(heading)],remote:true,wide:label==='87',besideBusLane:heading===0,
}));

// Aircraft here are a sample fleet. Stand centres are adjusted from nose-wheel points to model origins.
export const rgiaDisplayStands:readonly DisplayStand[]=[
  // One wide-body bay replaces two overlapping narrow-body positions.
  {label:'204',p:[-484.34,1905.35],heading:Math.PI,aircraft:['B738','FQA']},
  {label:'203',p:[-478.5,1905.35],heading:Math.PI,aircraft:['B77L','GEC']},
  {label:'201',p:[-472,1905.35],heading:Math.PI,aircraft:['B752','BDA']},
  {label:'15',p:[-282.55,1880.45],heading:0,aircraft:['B738','AXB']},
  {label:'17',p:[-274.25,1880.15],heading:0,aircraft:['A20N','AIC']},
  {label:'19',p:[-269.75,1880.01],heading:0,aircraft:['AT76','IGO']},
  {label:'21',p:[-254.0,1880.2],heading:0,aircraft:['B38M','AKJ']},
  {label:'23',p:[-246.0,1880.0],heading:0,aircraft:['B738','SEJ']},
  {label:'37',p:[-277.8,1888.65],heading:Math.PI,aircraft:['E145','SDG']},
  {label:'35',p:[-272.8,1889.0],heading:Math.PI,aircraft:['A20N','IGO']},
  {label:'33',p:[-259.0,1888.31],heading:Math.PI,aircraft:['A21N','AIC']},
  {label:'31',p:[-249.7,1888.38],heading:Math.PI,aircraft:['A320','IGO']},
  {label:'70',p:[-284.2,1904.0],heading:Math.PI/2,aircraft:['B738','AXB']},
  {label:'75',p:[-276.8,1903.9],heading:-Math.PI/2,aircraft:['B38M','AKJ']},
  {label:'81',p:[-252.3,1904.32],heading:-Math.PI/2,aircraft:['B77L','BOX']},
  ...rgiaRemoteStands,
];

// Representative static MRO aircraft. Keep historic operators out of live lookups.
// The eastern bay stops short of the curved paint hangar at x = -137.375.
export const maintenanceStands=[
  {label:'MRO',p:[-161.2,1898],heading:0,aircraft:['B738','SpiceJet']},
  {label:'MRO',p:[-154.4,1898],heading:0,aircraft:['B752','Blue Dart Aviation']},
  {label:'MRO',p:[-147.1,1898],heading:0,aircraft:['B788','Air India 2007']},
  {label:'MRO',p:[-140.25,1898],heading:0,aircraft:['A320','Kingfisher']},
] satisfies DisplayStand[];

// Aircraft silhouettes traced from the terminal apron mosaic. Aircraft types
// and liveries are representative because the image does not identify the fleet.
export const rgiaTerminalParking:readonly {p:MapPoint;heading:number;type:string;airline:string}[]=[
  {p:[-426.95,1873.64],heading:.40,type:'A20N',airline:'IGO'},
  {p:[-418.108,1877.12],heading:-.38263,type:'B38M',airline:'AKJ'},
  {p:[-436.3,1882.38],heading:Math.PI/2,type:'A20N',airline:'IGO'},
  {p:[-434.41,1891.81],heading:Math.PI/2,type:'B738',airline:'AXB'},
  {p:[-427.71,1903.08],heading:Math.PI,type:'A359',airline:'SIA'},
  {p:[-408.49,1902.15],heading:Math.PI,type:'B77W',airline:'UAE'},
  {p:[-358.68,1901.75],heading:Math.PI,type:'A20N',airline:'IGO'},
  {p:[-353.91,1901.75],heading:Math.PI,type:'E145',airline:'SDG'},
  {p:[-350.04,1901.88],heading:Math.PI,type:'B38M',airline:'AXB'},
  {p:[-332.51,1901.49],heading:Math.PI,type:'A21N',airline:'AIC'},
  {p:[-323.91,1900.66],heading:Math.PI,type:'B789',airline:'QTR'},
  {p:[-341.18,1879.79],heading:.42172,type:'A20N',airline:'IGO'},
  {p:[-333.49,1876.34],heading:.42172,type:'B38M',airline:'AKJ'},
  {p:[-324.42,1875.10],heading:.22,type:'AT76',airline:'IGO'},
  {p:[-312.78,1885.44],heading:-Math.PI/2,type:'A320',airline:'ETD'},
];

// Empty contact positions on the long south concourse and the northeast
// return. Use the same aircraft origins for parking, dispatch and paint.
export const rgiaContactStands:{p:MapPoint;heading:number;type?:string}[]=[
  {p:[-371.58,1899.72],heading:Math.PI},
  {p:[-382.23,1899.80],heading:Math.PI},
  {p:[-338.65,1899.39],heading:Math.PI},
  {p:[-392.38,1901.83],heading:Math.PI},
  {p:[-400.24,1901.98],heading:Math.PI},
  {p:[-419.44,1902.55],heading:Math.PI},
  {p:[-365.16,1901.80],heading:Math.PI},
  {p:[-349.75,1879.87],heading:.019},
  ...rgiaTerminalParking.filter(s=>s.type!=='AT76'),
];

// Project each L1-side bridge back to the nearest wall. A concourse is
// split into two source polygons and the short faces also carry gates.
export function contactPiers(footprints:number[][][]){
  return rgiaContactStands.flatMap(({p,heading,type})=>{
    const dx=-Math.sin(heading),dz=-Math.cos(heading);
    const x=p[0]-.82*dz,z=p[1]+.82*dx;
    let depth=14;
    for(const outline of footprints)for(const [i,a] of outline.entries()){
      const b=outline[(i+1)%outline.length],u=b[0]-a[0],v=b[1]-a[1];
      const det=u*dz-v*dx;
      if(Math.abs(det)<.0001)continue;
      const t=((x-a[0])*dz-(z-a[1])*dx)/det;
      if(t<0||t>1)continue;
      const d=(x-a[0]-u*t)*dx+(z-a[1]-v*t)*dz;
      if(d>0&&d<depth)depth=d;
    }
    if(depth===14)return [];
    const wall:MapPoint=[x-depth*dx,z-depth*dz];
    const outward:MapPoint=[dx,dz];
    return [{stand:p,wall,outward,depth,type}];
  });
}

// Scale and siting for scenery only, derived from the chart's localizer and glide-path symbols.
export const rgiaNavigationEquipment=([
  ['localizer',78.457028,17.229194],['localizer',78.408694,17.228528],['localizer',78.457333,17.231250],
  ['glide',78.416028,17.227500],['glide',78.449472,17.227972],['glide',78.418333,17.231806],
] as const).map(([type,lon,lat])=>({type,p:project(lon,lat) as MapPoint}));
