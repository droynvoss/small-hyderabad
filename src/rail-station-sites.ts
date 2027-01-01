import type { MapPoint, Station, TransitData } from './transit-data';
import moulaFootprints from './moula-rail-footprints.json';
import neredmetFootprints from './neredmet-footprints.json';
import alwalFootprints from './alwal-footprints.json';
import type { Road } from './region';

export type RailStationSite = {
  id: string;
  name: string;
  pin: string;
  origin: MapPoint;
  heading: number;
  focus: MapPoint;
  angle: number;
  polar?: number;
  span: number;
  note: string;
  footprintIds: string[];
  forecourt?: [x:number,z:number,width:number,length:number];
  aliases?: string[];
  stoppingLine?:MapPoint[];
};

export const kachegudaMuseumPoint:MapPoint=[-2.66,24.57];

export const railStationSites: RailStationSite[] = [
  {
    id:'rail-moula-ali',name:'Moula Ali Railway Station',pin:'Moula Ali',
    origin:[915.9,-404.74],heading:2.469,focus:[.10,-5.0],angle:-1.1,span:43,
    note:'Moula Ali (MLY) has three platforms on the Secunderabad–Kazipet line. The station adjoins the diesel maintenance yard, with a separate HB Colony halt farther northeast.',
    footprintIds:moulaFootprints.station,aliases:['Moula Ali MLY','Maula Ali Railway Station','MLY station'],
  },
  {
    id:'rail-moula-ali-hb-colony',name:'Moula Ali HB Colony Halt',pin:'Moula Ali HB Colony',
    origin:[987.22,-477.38],heading:2.085,focus:[.15,.0],angle:-.91,span:34,
    note:'The HB Colony halt (MACH) sits beside the EMU yard on the bypass, separate from Moula Ali Railway Station.',
    footprintIds:moulaFootprints.halt,aliases:['MACH station','Moula Ali HB Colony Railway Station','Moula Ali Housing Board Colony Halt'],
  },
  {
    id:'rail-sanat-nagar',name:'Sanatnagar Railway Station',pin:'Sanatnagar',
    origin:[-299.23,-630.815],heading:-1.64903,focus:[-.56,1.3],angle:.72,span:49,
    note:'Sanatnagar (SNF) is the western terminus of the evening Ghatkesar MMTS pair, beside the Sanath Nagar rail yard.',
    footprintIds:[],aliases:['Sanat Nagar','Sanathnagar Railway Station','SNF station'],
  },
  {
    id:'rail-safilguda',name:'Safilguda Railway Station',pin:'Safilguda',
    origin:[721.779,-630.625],heading:-.0077,focus:[1.45,.50],angle:.94,span:29,
    note:'Safilguda (SFX) serves the Medchal MMTS line. Its pale platform wall and forecourt face Safilguda Railway Station Road near the Mini Tank Bund.',
    footprintIds:neredmetFootprints.sfx,aliases:['Safilguda MMTS','SFX railway station'],forecourt:[2.65,1.31,1.36,5.0],
  },
  {
    id:'rail-ramakistapuram-gate',name:'Ramakistapuram Gate Railway Station',pin:'Ramakistapuram Gate',
    origin:[678.888,-797.134],heading:.3061,focus:[.24,.68],angle:1.04,span:29,
    note:'Ramakistapuram Gate (RKO) is the Medchal line halt beside Tirumalagiri Road and west of Mukidi Cheruvu. Blue shelters shade the two platforms.',
    footprintIds:neredmetFootprints.rko,aliases:['RK Puram Railway Station','Ramakrishnapuram Gate','RKO station'],
  },
  {
    id:'rail-neredmet',name:'Neredmet Railway Station',pin:'Neredmet Railway',
    origin:[758.241,-815.84],heading:.9674,focus:[1.18,1.96],angle:2.40,span:26,
    note:'Neredmet (NDMH) serves the Ghatkesar MMTS route. Its blue station name band faces the road above the shore of R.K. Puram Lake.',
    footprintIds:neredmetFootprints.ndmh,aliases:['Neredmet MMTS','NDMH station','Neredmet Rail Station'],forecourt:[3.48,4.4,.88,3.1],
  },
  {
    id:'rail-alwal',name:'Alwal Railway Station',pin:'Alwal',
    origin:[524.73,-1121.35],heading:.18,focus:[.6,2.1],angle:.67,span:29,
    note:'The Alwal MMTS halt has two platforms beside Kotha Cheruvu. The east-side approach leads towards Rythu Bazaar and Siddipet Road.',
    footprintIds:['a29961cb-f1e2-4525-bd42-54c511343ac6','0a7b3d1c-e599-4545-866d-98aaab88cf3f',
      '778bfdb6-9086-452b-8b11-dd2251f38eca','0a715382-f151-41dd-bbb0-e3f2b3f5662f',
      '318bc91e-9720-4b13-8765-a2316cd96d0d','f0ae60c5-bbe6-40a6-be1a-c08957833f90'],
    forecourt:[2,1.4,1.4,4.9],
    aliases:['Alwal MMTS','ALW railway station','Alwal Station','Alwal Railway Halt'],
  },
  {
    id:'rail-bolarum',name:'Bolarum Railway Station',pin:'Bolarum',
    origin:[535.3,-1428.42],heading:-.26,focus:[1.35,-1.10],angle:.98,span:42,
    note:'Bolarum (BMO) serves the Medchal MMTS route. Blue platform shelters and a covered footbridge span the railway here, north of the separate Bolarum Bazaar halt.',
    footprintIds:alwalFootprints.station,
    aliases:['Bolarum MMTS','Bolaram station','BMO Railway Station','Bolarum Rail Station'],
  },
  {
    id: 'rail-secunderabad-junction', name: 'Secunderabad Junction', pin: 'Secunderabad Junction',
    origin: [403.087, -311.442], heading: 1.8281, focus: [-1.9, 4.20], angle: .78, polar: 1.10, span: 46,
    note: 'Platform 10’s Bhoiguda entrance serves arrivals, departures and basement parking. The north-side terminal, multilevel car park and raised concourse are under redevelopment.',
    forecourt: [-5.12,7.86,4.05,26.24],
    footprintIds: ['a58f2926-6b3b-4b5b-868f-384f5f29c48a','3728e575-a239-433f-bdae-a08108e359be',
      'cd8330f7-98ab-409d-afde-a030415e2b51','b50e9782-beca-4acd-b4b6-f5b66f923e51','3360f155-304a-4d6a-82a8-5dd0ae1a19f2',
      '6e64c0be-ed3e-4d6a-b8f6-f51968cd7bbb','780725fa-c31f-4324-a5da-de708267c77c','6e39b3c8-56e7-4c3b-acae-720c0bed48e6',
      'd8731840-9ecc-49f2-8134-b10d31669af2','60d063ff-225b-450e-99af-bd2f30efb34b','4d758528-bb28-457c-ad3b-3075645f103a',
      'a142df0a-09a6-4b06-90d4-b334f7216f98','ffba2a89-30e2-4881-b738-017f4ab5c0e2','75687388-af62-4d5f-ad50-5d15583dd976',
      '37d3f62b-edda-4c6a-9ddb-88f3a04ceb7f','65beef5d-4b16-47d4-b8ed-64b04985e465','8926d4da-95ae-42fd-9a24-4f464060b092',
      'b04fd910-0973-4e65-826c-1ca44d5a8627','a6f41701-4599-491f-a73f-b612832fd289','a3014efb-fb17-47a9-88bf-899ea0ef75a5',
      '617a249a-4cb9-4cd3-af31-145d89fe22e3','446e0c4a-8155-4f47-a10c-44481504fa01','22c3d8c3-645c-4662-a042-b9dac338ec4e',
      'f37c612e-e336-4387-802a-74f649ec63cd','03c63bea-e874-4a2b-a45a-62f2c31e38c5','c61a5382-ae36-4a6f-8f0d-dd8d4644f316'],
    aliases: ['Secunderabad Railway Station','Secunderabad Railway Junction','Secunderabad Station','SC Railway Station'],
  },
  {
    id: 'rail-kacheguda', name: 'Kacheguda Railway Station', pin: 'Kacheguda',
    origin: [376.398, 164.057], heading: 5.5672, focus: [-6.2, 17.0], angle: -2.10, span: 39,
    note: 'A central clock tower, domed turrets and arched entrances distinguish the heritage station. The station also houses a rail museum.',
    footprintIds: ['dcdd7d9d-0ff1-412c-9645-fe6dd8ab056d','bf6a002e-b97a-4433-8712-1e7a9d38d770',
      '347e4276-07b7-4fd5-a07e-18ebe8325578','53d06b70-e21d-4eff-a411-56acb4902058','9c04ccb3-38a3-4068-af67-d8f134b08a85',
      '432113dd-ac05-4a90-b6a6-82b8ae5409c3','58a2c78d-a0df-4e19-8b89-7abc6fde41cd','a371732a-f131-48f7-923e-deae6d7e6a8b',
      '22ef386a-afc4-4754-b24f-a4418393ad12'],
    aliases: ['Kachiguda station','KCG railway station'],
  },
  {
    id: 'rail-hyderabad-deccan-nampally', name: 'Hyderabad Deccan (Nampally)', pin: 'Hyderabad Deccan',
    origin: [27.950, 130.866], heading: -.09322, focus: [3.1, 12.8], angle: 1.15, span: 37,
    note: 'Hyderabad Deccan is the Nampally rail terminus. Part of the historic façade was demolished in November 2026 as redevelopment progressed.',
    footprintIds: [
      '330b7747-f476-4844-9b1d-c99499dbef0d','e9b707f4-12de-4440-a23e-c0fbb18213c6','d22c3081-da16-48e9-b44d-c9ceb0a61fce',
      '0e345b0c-5c9f-42ef-b1f1-96ca5f56f8fe','41d13fa0-f8f9-410f-80af-8d64fbe1f71b',
      'adedd781-f3a2-4dc7-bb0e-7445021b9441','6bea3d4a-bbf7-49f6-a57b-1c3a76709cab','f7b78845-963e-4eb8-8e42-4dca2fe6da7f',
      '40f9cacf-add2-426b-8e1b-ae2fa14bc138','3d89214d-d997-4102-9c8f-4152adb24cda','d426677d-a7ff-47f2-a8d8-2f2d218b2825',
      '4d8cc239-3a8e-4022-9670-7b208c9f7a9b','ce39b9a0-5aa4-4361-98cb-72c173161f79','b6c61c4a-f328-42ee-acf3-c943956dd069',
      '666dc382-64cb-4ecd-9360-69a363c451eb','8a81e0ff-a3cf-4e75-87eb-f432affbb195'],
    aliases: ['Hyderabad Deccan Nampally','Nampally railway station','Hyderabad railway station','HYB station'],
  },
  {
    id: 'rail-charlapalli', name: 'Charlapalli', pin: 'Charlapalli',
    origin: [1500.060, -591.895], heading: 2.0556, focus: [-12.9, 5.7], angle: .87, span: 55,
    note: 'Charlapalli has nine platforms. Two covered footbridges connect the smaller Platform 1 entrance with the glazed south terminal on the Platform 9 side.',
    footprintIds: ['104632a3-1569-4819-a95b-6c49fdacb75b','69bf2de9-7c32-4dc6-9fd5-61676db4f756',
      '38744686-26f7-4c03-adeb-8248dcfdf8ac','1adab220-4e35-43c1-87b3-39a8d1f54797','c9f52011-0f1d-40c2-8002-982ffcab75a0',
      '42146ad5-fadd-4541-9a61-043f59e59599','ba3d3311-3563-44e2-8568-724d23864ac6','14ce5912-516c-4156-8f41-84e99512de2a',
      '0c0ea0c7-fd51-4c11-bcce-cbd4a11c9fea','84b856ba-ba95-435e-a557-6b0520bef086','968cbd49-3ef2-46d7-92f4-a49bc5db6d0a',
      'e56e55e7-614e-4320-9ab3-0650aaba9c5b',
      '8f7f48f5-187c-436b-9a41-d4964e72a87e','f5e699da-e33b-4640-b680-ef4d4becb756',
      'f4603ca7-2d93-4767-aa04-5bc76348be50',
      'd54e2520-0762-4c26-b804-a197838b66cb',
      'ac1ff158-fffe-496c-a394-38eaa2442038',
      '5020f30a-dc55-4492-95b6-4c338bd41d25',
      'e269963f-fa4c-465f-8b4f-ade5b3d36d90',
      'e86686e3-9444-4889-90b8-5b7b045f4874',],
    forecourt: [-20.60,9.0,2.91,43.5],
    aliases: ['Charlapalli Railway Station','Charlapalli New Terminal','Cherlapalli railway station','Charlapally railway station','Cherlapally railway station','CHZ station'],
  },
  {
    id: 'rail-begumpet', name: 'Begumpet Railway Station', pin: 'Begumpet',
    origin: [-73.666, -374.047], heading: 1.3942, focus: [-4.7, 9.3], angle: 2.57, span: 44,
    note: 'A copper-toned portico and tall timber-colored fins frame the 2025 entrance. The new footbridge connects the two platforms.',
    footprintIds: ['20b4dfec-9646-455f-b98a-caaaf05f63dc','b9e9c03d-7205-4582-aa01-0fd5112f465a','a1f13085-6d4b-4ceb-a51e-2d778dadacb0'],
    forecourt: [3.9,15.98,4.3,7],
    aliases: ['BMT station'],
  },
  {
    id: 'rail-hitec-city', name: 'HITEC City Railway Station', pin: 'HITEC City',
    origin: [-847.895, -720.147], heading: -2.76018, focus: [-1.38, 1.1], angle: 2.29, span: 31,
    note: 'The July 2026 rebuild added a new entrance, broad steel-truss canopy and a footbridge with ramps and lifts. This is the MMTS stop.',
    footprintIds: ['b14f1a0f-b584-447a-b606-da759f8a8882'],
    aliases: ['Hi-Tech City railway station','Hitech City railway station','HITEC City MMTS','HTCY station'],
  },
  {
    id: 'rail-lingampalli', name: 'Lingampalli Railway Station', pin: 'Lingampalli',
    origin: [-1575.340, -865.490], heading: 2.0250, focus: [0, 5], angle: .86, span: 48,
    note: 'A western MMTS terminus and an intercity stop. The forecourt, long platform shelters and footbridge reflect the station during redevelopment.',
    footprintIds: ['f340204c-2b4a-48ed-924e-a097f78c2846','04944711-8789-4ddc-84ea-351884b1453e',
      '0f662ce0-beff-4b57-af6c-844c8d9702f9','2d2f7ec8-ea88-49cb-b058-a32c51922bf6','136471c8-8799-4e14-8a7f-0240cf7f331b'],
    aliases: ['Lingampally railway station','LPI station'],
  },
  {
    id: 'rail-falaknuma', name: 'Falaknuma Railway Station', pin: 'Falaknuma',
    origin: [105.261, 805.309], heading: 2.44653, focus: [0, 4.5], angle: 1.05, span: 42,
    note: 'This southern MMTS stop has a low station building, long platform shelters and a footbridge over the tracks.',
    footprintIds: ['79de5f4a-6015-4a3d-854f-1d07d1882bee','779f6ffb-65c5-4cac-b1de-465a569e8fbc',
      '07d965fa-dd4d-472b-b51b-d97c2dfc1d5d','686cf99f-a55b-402b-b5d2-2bd3f46a72a0',
      '2d944a54-5eb6-4e87-a349-a3fdef5de9ca','f81a9ba3-b77f-4977-82d4-938033aae54d','addc45fd-cfff-4235-8679-1c62e69a68b3',
      'b26d445e-d0bf-4967-9b0b-b79e105c2741','88a725d9-9abf-4103-9b0d-ccc82ecce552'],
    aliases: ['Falaknama railway station','FM station'],
  },
  {
    id:'rail-lakdi-ka-pul',name:'Lakdikapul MMTS Station',pin:'Lakdikapul MMTS',
    origin:[-24.0435,2.5922],heading:.521,focus:[.45,4.10],angle:.61,span:29,
    note:'This MMTS stop sits in the railway cutting by Lakdikapul Road. Its yellow station boards and covered pedestrian bridge identify the two platforms.',
    footprintIds:['8def850a-9763-4579-97d9-b7ab76defa45','f18f078e-c153-4656-a1e9-293988cd5db6',
      '721d85a2-4dd7-4d0e-bc7e-0570689b7a20','227c28d9-5fdc-4a67-88ae-ddde07fef814'],
    aliases:['Lakdi-ka-pul Railway Station','Lakdikapul train station','LKPL station'],
  },
  {
    id: 'rail-james-street', name: 'James Street Railway Station', pin: 'James Street',
    origin: [231.787, -310.435], heading: 1.25630, focus: [.25, 4.2], angle: .17, span: 32,
    note: 'White branching columns support the older platform canopy. A yellow nameboard and red-and-white platform edging mark the MMTS stop.',
    footprintIds: ['73e53163-edba-4493-b908-68a3884f6a1b','3bca8525-2e79-4572-8e9b-93a314da9293'],
    aliases: ['JET station'],
  },
  {
    id: 'rail-bharath-nagar', name: 'Bharat Nagar Railway Station', pin: 'Bharat Nagar MMTS',
    origin: [-388.95, -635.44], heading: 1.675, focus: [0, 1.3], angle: -.91, span: 27,
    note: 'The MMTS stop has two platforms and a covered pedestrian bridge, a short walk from Bharat Nagar Metro.',
    footprintIds: ['87ce0889-fee4-46bd-86e6-d8fa6e7e1a94'],
    aliases: ['Bharath Nagar Railway Station','Bharat Nagar MMTS','BTNR station'],
  },
  {
    id: 'rail-sanjeevaiah-park', name: 'Sanjeevaiah Park Railway Station', pin: 'Sanjeevaiah Park station',
    origin: [121.055, -341.504], heading: 1.40490, focus: [.12, 3.2], angle: 2.24, span: 32,
    note: 'Two platforms sit on the curve by Hussain Sagar’s north shore. The station nameboard uses “Sanjivaiah Park”.',
    footprintIds: ['9746f6cb-1d4f-41fa-b678-aa066c8a7370','5f3d398a-1edd-4d4b-9815-6944fcbeec5b'],
    aliases: ['Sanjivaiah Park railway station','Sanjeevaiah Park MMTS','SJVP station'],
  },
];

export const railStationById = new Map(railStationSites.map(site => [site.id, site]));

// Additional MMTS halts use the stop on the running line, not the
// neighbourhood search pin (which may point at the station entrance).
export function localRailSites(transit:TransitData):RailStationSite[] {
  const sites=railStationSites.slice();
  for(const {id,kind,offMap,name,platforms} of transit.stations){
    if(kind!=='rail'||offMap||railStationById.has(id))continue;
    const platform=platforms?.[0];
    const stoppingLine=transit.routes.find(r=>r.id===platform?.line)?.p;
    if(!platform||!stoppingLine)continue;
    sites.push({id,name,pin:name,origin:platform.p,heading:platform.heading,focus:[0,0],
      span:35,angle:.95,note:'',footprintIds:[],stoppingLine});
  }
  return sites;
}

// These map entries have no scheduled stop in the bundled MMTS paths.
export const additionalRailStations:Station[] = ['rail-moula-ali','rail-moula-ali-hb-colony'].map(id=>{
  const site=railStationById.get(id)!;
  return {id,name:site.pin,p:site.origin,kind:'rail',lines:[]};
});

export function railStationPoint(site: RailStationSite, [x, z]: MapPoint): MapPoint {
  const sin = Math.sin(site.heading);
  const cos = Math.cos(site.heading);
  return [site.origin[0] + x * cos + z * sin, site.origin[1] - x * sin + z * cos];
}

export const kazipetBridge={min:-2.42,max:11.41,along:8.62,height:1.22};
const junction=railStationById.get('rail-secunderabad-junction')!;
const [junctionX,junctionZ]=junction.origin;
const junctionSin=Math.sin(junction.heading),junctionCos=Math.cos(junction.heading);
// Coordinates in the station frame. Keep the curve, cutout and moving
// vehicles on the same centreline, clear of Bhoiguda Entrance Road.
export const parkingLoop={mouth:16.24,bend:17.77,center:-4.75,radius:.94,run:.84,half:.475,depth:.54};
const {mouth,bend,center,radius,run,half}=parkingLoop;
const limit=bend+radius+half;
export const secunderabadParkingOpenings=[{
  center:railStationPoint(junction,[center,(mouth+limit)*.5]),
  angle:-junction.heading,length:(run+radius+half)*2-.012,width:limit-mouth-.014,
}];

function stationLocal(x:number,z:number){
  const dx=x-junctionX,dz=z-junctionZ;
  return [dx*junctionCos-dz*junctionSin,dx*junctionSin+dz*junctionCos];
}

export function junctionRoofAt(x:number,z:number) {
  if(Math.abs(x-junctionX)>34||Math.abs(z-junctionZ)>24)return false;
  const [across,along]=stationLocal(x,z);
  return across>-1.71&&across<10.76&&along>-27.65&&along<13.9;
}

export function stationOwnsFootbridge(road:Road){
  if(road.k!=='footway'||road.y!==1)return false;
  const [x,z]=road.p[0];
  return (x===380.04&&z===-315.66)||(x===415.52&&z===-323.94)||(x===410.25&&z===-324.35);
}

export function junctionTreeClearance(x:number,z:number){
  if(x>344&&x<361&&Math.abs(z+302+.27*(x-351))<2.55)return true;
  if(x<365||x>424||z< -340||z> -298)return false;
  const [u,v]=stationLocal(x,z);
  return (u>13.48&&u<20.16&&v>-24.86&&v<-16.53)||(u>9.02&&u<11.38&&v>-29&&v<10);
}

const stationLaneKinds=new Set(['service','footway','path','parking_aisle','steps']);
export function secunderabadStationPavementCut(road:Road) {
  if(road.y||!stationLaneKinds.has(road.k)||!road.p.some(([x,z])=>Math.abs(x-junctionX)<30&&Math.abs(z-junctionZ)<26))return;
  return (x:number,z:number)=>{
    const [across,along]=stationLocal(x,z);
    return (across>-8.05&&across<-.45&&along>13.22&&along<21.35)||
      (across>15.26&&across<23.21&&along>-15.10&&along<-4.48);
  };
}
