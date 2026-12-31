import type { CitySite } from './city-site-places';
import type { Building } from './region';
import type { MapPoint } from './transit-data';
import type { Ring } from './site-model-kit';
import raw from './heritage-district-survey.json';
import { commissionerateCenter, commissionerateVolumes } from './commissionerate-layout';

export type DistrictHeritageKey='police'|'spanish'|'residency'|'highcourt'|'paigah'|'market'|'mary'|'joseph'|'statemuseum'|'birla'|'ambedkar';
type MappedKey=Exclude<DistrictHeritageKey,'police'|'ambedkar'>;
type Plan={id:string;p:Ring};
export const heritagePlans=raw as unknown as Record<MappedKey,Plan[]> & {grounds:Record<'birla'|'paigah'|'highcourt',Ring>};

export const ambedkarMeasurements={figure:38.10/10,plinth:15.24/10,diameter:52.4256/10};
const statueAt:MapPoint=[26.33,-92.40];
const commissionerateShapes=commissionerateVolumes.map(({outline,height,floors},i)=>({
  id:'commissionerate-massing-'+i,p:outline,h:height,levels:floors,facadeColor:'#527b88',facadeMaterial:'glass',
}));

function ovalOutline([x,z]:MapPoint,rx:number,rz=rx,count=24):Ring {
  return Array.from({length:count},(_,i)=>{
    const a=i/count*Math.PI*2;
    return [x+rx*Math.cos(a),z+rz*Math.sin(a)];
  });
}

const pm=[
  ...commissionerateShapes,
  {id:'ambedkar-massing-base',p:ovalOutline(statueAt,ambedkarMeasurements.diameter/2),h:ambedkarMeasurements.plinth,facadeColor:'#c1ad8e'},
  {id:'ambedkar-massing-statue',p:ovalOutline(statueAt,.37,.29,10),h:ambedkarMeasurements.plinth+ambedkarMeasurements.figure,facadeColor:'#8f7454'},
];
export const heritageMassing:{tilePoint:MapPoint;building:Building}[]=pm.map(building=>({
  tilePoint:building.p[0],building:{...building,p:[...building.p,building.p[0]]},
}));
export const heritageContextHeights=[
  ['5fe24241-fae2-4131-89f9-550da32e367c',.46],
  // Low hall behind the Rudrama Devi statue, north end of Tank Bund.
  ['574afe55-82af-4c43-a0da-5f03829e8901',.51],
] as const;

export const supersededHeritageFootprints=new Set([
  // Former structures on the memorial lawns, service entrance and miniature tracks.
  'ff36603f-4a37-488f-b454-748ae2a9f949','ab36c837-5cf7-444e-b37a-ec5e052b5c46','f3d7820d-2ce7-4ef0-8b12-98fde9485bcb',
  'c485523b-d86d-4cd7-8997-763cdb1e2fd7','4736e17c-8681-4665-b09e-93a40fa75fa5','c04608d9-b9a1-4e48-92cc-8a7a00867638',
  '69531a0e-14bd-4a9e-b874-79e57c17d94a','f85ca63c-c5fd-4d01-b2f0-96c3dab4a08e','cd22bdae-c54d-4bae-875f-e2dd513b545b',
  '262ae29b-abdf-4500-bfa6-e75648295206','d4fcd0a8-32f5-4eb6-9426-561880429bb7','2162498d-67ac-459c-a0d2-db9b6f539196',
  'dafb4d48-5a9c-4c13-b2a2-6df8cc429166','0b3cfa47-925b-4e66-bc2e-0e0d1ea7e284',
  '4547a8ec-da45-42b1-babb-81a6492f7a11','fc6cecc4-7697-459c-908c-de8b76d00ba5','bff30b80-b89a-461f-82ce-94683631d5ec','7f6d4b39-4a3f-45f0-b43d-6b0f25409b01',
  'a3b1e758-d349-4261-b49b-68125ea932c6','242b2d55-ff71-4028-a1a3-5ddd67a12582','f32954b4-9d5b-4ede-a483-83c2f04f6e02',
  'dff00f32-5b08-423b-aae5-60eb52f7478d','b8609b0b-fe7d-4b37-911a-5c8de1e23cf4','d6af6ec7-659e-4b72-8d6f-84b916222bd0',
  'b65fae0b-2b0b-4098-a0af-22d8476d838f','23f45ec2-32f3-4c3e-9e47-bdced0a7af4a','940527e3-a7a7-4c6d-b932-a1c1fa4b5bcf',
  'b01eae2a-d4ca-4d70-8f48-7e244200ae40',
  '3d0cbbb6-f99c-4b96-a47a-fd54872bfe97','ae856b45-02b7-4e93-a850-d84938fd8db4','4465dcfb-c6a3-4fac-ae4f-55bd4e09bbe3',
  'cfa896af-4787-4baa-9bd8-29a3c1800ca5','9008e46f-90fd-4448-b1a2-84df9cc2d79c', // Forecourt parking
  // High Court service blocks replaced along the wall, forecourt and rear drive.
  'aa894d92-2e99-4d6f-a8d1-f33cc06f92f8','60445878-5fec-43d1-9129-bdd468d0d5ec',
  '53698028-dd87-4e27-b354-fff742fb6438','b6f0eb9c-b75b-496d-bc06-f2573a42d020',
  'aad29527-734a-4977-b6e5-6ca1a089ec1a','788b0a41-7151-4b86-9552-24544136470a',
  'c7a9203b-06de-4ee2-9c1d-687a187d8d19','00fed25d-3429-49f4-b728-70f8414e8da1',
  'beb6a410-5fcd-4bdd-a4bb-c6a8a78f1e33','35302c14-d12e-4f87-8b1c-29c2744581e5',
  '7da72787-5136-4b7f-aca1-0a36c0127fa3','360c89e6-4ae2-4066-9084-eb418ff2a9db',
  'bd0a6d06-12ae-448e-8d8c-35e35905170b','17d2aea9-efaf-4ddb-9c6b-7ce335614f23',
  // The modeled Birla Mandir terrace includes this overlapping survey footprint.
  '6ae1a4dc-9a33-4a95-9442-fa24a235ce4f',
]);

export const paigahCourtyardPlans=[0,1,4,6,10,15,16,19].map(index=>({index,plan:heritagePlans.paigah[index]}));
const paigahReplacementIds=[
  '478b9093-24a5-4ab7-8bc9-c9107fd8992e', // Surveyed south enclosure.
  'b0ef8bb4-be0b-4e86-9f38-59af2e1971ba', // Narrow base-map massing in the south court.
  '9bff48b1-828a-4a52-a9d0-2f24f956c48d', // Open southeast enclosure.
];

const mapped=(key:MappedKey,footprintHeights:number[],site:Omit<CitySite,'key'|'footprintIds'|'footprintHeights'>):CitySite=>({
  ...site,key,footprintIds:key==='paigah'?[...paigahCourtyardPlans.map(({plan})=>plan.id),...paigahReplacementIds]:heritagePlans[key].map(plan=>plan.id),footprintHeights,
});

export const districtHeritageSites:CitySite[]=[
  {
    key:'police',id:'hyderabad-city-police-commissionerate',name:'Hyderabad City Police Commissionerate',category:'Banjara Hills · Civic architecture',
    center:commissionerateCenter,angle:.46,span:26,lift:8.7,radius:13,clearTrees:[-403.4,-113.4,-391.25,-99.68],
    aliases:['Telangana Integrated Command and Control Centre','TGICCC','TSPICCC','Hyderabad Police Headquarters','Police Command Centre'],
    fact:'Tower A houses the Hyderabad City Police Commissionerate. A cobalt-clad portal frames the teal glass towers and the open atrium of the Banjara Hills complex.',
    footprintIds:commissionerateShapes.map(shape=>shape.id),
  },
  mapped('spanish',[.83,.39],{
    id:'spanish-mosque',name:'Spanish Mosque',category:'Begumpet · Mosque',center:[80.27,-431.64],
    pin:[80.4,-431.1],angle:1.93,span:17.8,lift:1.93,radius:6,clearTrees:[78.15,-433.3,84.5,-429.0],
    aliases:['Begumpet Mosque','Jamia Masjid Hyderabad','Jama Masjid Aiwan-e-Begumpet','Masjid Iqbal-ud-Daula','Mosque of the Moors'],
    fact:'The Begumpet mosque was completed in 1906. Moorish horseshoe arches sit below pointed octagonal spires and a perforated central tower.',
  }),
  mapped('residency',[1.47],{
    id:'british-residency-koti',name:'British Residency',category:'Koti · Heritage',
    center:[232.82,235.65],pin:[232.75,234.38],angle:2.98,span:26,lift:1.12,radius:45,
    detailSpan:[108,178],labelSpan:154,clearTrees:[230.76,233.82,234.86,240.03],
    aliases:['Koti Residency','Koti British Residency','Osmania University College for Women','Kirkpatrick Residency','Koti Women’s College'],
    fact:'The former Residency was restored and reopened in 2023. Six Corinthian columns frame the north portico above a broad stair with stone lions.',
  }),
  mapped('highcourt',[2.12,1.08,1.08,.66],{
    id:'telangana-high-court',name:'High Court of Telangana',category:'Musi riverfront · Heritage',
    center:[75.10,399.28],angle:-2.62,span:28,lift:3.91,radius:12,clearTrees:[67.5,394.9,82.6,404.8],
    aliases:['Telangana High Court','High Court for the State of Telangana','Hyderabad High Court','Nayapul High Court'],
    fact:'It took three years to build the courthouse beside the Musi. Work began in 1916, while the last Nizam ruled Hyderabad.',
  }),
  mapped('paigah',[...paigahCourtyardPlans.map(({plan})=>plan.p.length>=7?.68:.47),.41,.23,.40],{
    id:'paigah-tombs',name:'Paigah Tombs',category:'Phisal Banda · Heritage',
    center:[414.61,678.41],pin:[412.12,679.85],angle:.38,polar:1.03,span:21,lift:.37,radius:14,clearTrees:[409.40,676.31,419.60,681.78],
    aliases:['Paigah Tombs Santosh Nagar','Maqbara Shams Al Umara','Paigah Necropolis'],
    fact:'The Paigah family’s tombs occupy adjoining courtyards. Their lime-stucco screens use geometric and floral patterns that vary from one enclosure to the next.',
  }),
  mapped('market',[.88,.57],{
    id:'moazzam-jahi-market',name:'Moazzam Jahi Market',category:'Abids · Market',
    center:[106.95,227.92],pin:[107.03,232.45],angle:1.18,span:17.5,lift:1.57,radius:9,clearTrees:[100.9,223.5,112.45,233.50],
    aliases:['Mozamjahi Market','Mojamjahi Market','MJ Market','Moazam Jahi Market'],
    fact:'Granite arcades wrap a triangular market court. The four-faced clock tower overlooks the junction toward Jambagh.',
  }),
  mapped('mary',[1.03],{
    id:'st-marys-basilica-secunderabad',name:'St. Mary’s Basilica',category:'Secunderabad · Church',
    center:[395.22,-414.36],angle:.32,span:18,lift:2.47,radius:6,clearTrees:[392.9,-417.9,396.95,-410.8],
    detailSpan:[127,184],
    aliases:["St Mary's Basilica","Saint Mary's Basilica Secunderabad",'Basilica of Our Lady of the Assumption','St Marys Church Secunderabad'],
    fact:'The Secunderabad basilica was completed in 1850. Its pointed openings, buttresses and central Gothic tower distinguish it from the surrounding streets.',
  }),
  mapped('joseph',[.97],{
    id:'st-josephs-cathedral-gunfoundry',name:'St. Joseph’s Cathedral',category:'Gunfoundry · Cathedral',
    center:[131.72,102.79],angle:.39,span:17.8,lift:2.26,radius:5,clearTrees:[130.08,101.0,133.35,105.2],
    aliases:["St Joseph's Cathedral","St. Joseph's Cathedral",'Saint Joseph Cathedral Hyderabad','Gunfoundry Cathedral'],
    fact:'The mother church of the Archdiocese of Hyderabad is recognizable by its pink front, paired bell towers, and clock.',
  }),
  mapped('statemuseum',[1.15,.50,.50],{
    id:'telangana-state-museum',name:'Telangana State Museum',category:'Public Gardens · Museum',
    center:[55.87,64.30],angle:-1.49,span:19,lift:2.14,radius:7,clearTrees:[51.2,60.0,59.0,68.5],
    aliases:['Telangana State Archaeology Museum','AP State Archaeology Museum','State Museum Public Gardens','Hyderabad Museum Public Gardens'],
    fact:'The archaeology museum in the Public Gardens has a scalloped entrance, projecting eaves, and two domed pavilions. Its collections include sculpture, bronzes and an Egyptian mummy.',
  }),
  mapped('birla',[1.07,.38,.4,.29,.35,.47,.41],{
    id:'birla-mandir',name:'Birla Mandir',category:'Kala Pahad · Temple',center:[43.74,-12.92],pin:[43.33,-13.45],
    angle:.76,span:17,lift:2.09,radius:16,importance:4,labelSpan:280,detailSpan:[105,215],clearTrees:[39.18,-17.23,49.44,-6.36],
    aliases:['Birla Temple','Birla Balaji Temple','Naubat Pahad Temple','Kala Pahad'],
    fact:'White marble terraces rise up Kala Pahad to the Venkateswara shrine. The 28-foot Rajagopuram and 42-foot sanctum combine South Indian and Odishan styles.',
  }),
  {
    key:'ambedkar',id:'ambedkar',name:'Ambedkar statue',category:'Hussain Sagar · Monument',center:statueAt,
    angle:2.70,span:24,lift:5.47,radius:13,clearTrees:[19.47,-101.95,37.91,-87.47],
    aliases:['BR Ambedkar Statue','B R Ambedkar statue','Dr. B. R. Ambedkar Statue','125-foot Ambedkar statue','Ambedkar monument'],
    fact:'The 125-foot bronze figure stands on a 50-foot circular pedestal inspired by the Indian Parliament. It was unveiled on 14 April 2023.',
    footprintIds:['ambedkar-massing-base','ambedkar-massing-statue'],
  },
];
