import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import { errumOfficeHeight } from './street-landmark-layout';

type Landmark = 'sardar' | 'grand' | 'sagar-homeo' | 'south-abids' | 'rock' | 'velodrome' | 'wetland' | 'khazana' |
  'daira' | 'james' | 'kumandan' | 'cairns' | 'kondapur' | 'errum' | 'shalibanda' | 'health-museum' |
  'errum-office' | 'amr-planet' | 'ccpl';
export type NewLandmarkKey = `new-landmark:${Landmark}`;

type Location = {
  center:MapPoint; angle:number;
};

export const kumandanWell:Location & {length:number;width:number}={
  center:[-336.60,225.64],angle:.43,length:3.66,width:.55,
};
export const kondapurWell:Location & {radius:number}={
  center:[-1160.45,-729.25],angle:.02,radius:.72,
};
export const velodrome:Location={center:[597.12,-146.88],angle:1.39};

// Terrain openings and retaining work share the same surveyed centerlines.
const tankRadius=kondapurWell.radius-.05;
export const landmarkGroundOpenings=[
  {key:'new-landmark:kumandan',opening:kumandanWell},
  {key:'new-landmark:kondapur',opening:{center:kondapurWell.center,angle:kondapurWell.angle,
    length:tankRadius*2,width:tankRadius*2,profile:Array.from({length:21},(_,i)=>{
      const along=tankRadius*Math.cos(Math.PI*(1-i/20));
      const halfWidth=Math.sqrt(Math.max(0,tankRadius*tankRadius-along*along));
      return {along,low:-halfWidth,high:halfWidth};
    }),
  }},
] as const;

function place(key:Landmark,id:string,name:string,category:string,center:MapPoint,span:number,angle:number,
  lift:number,radius:number,importance:number,fact:string,aliases:string[],footprintIds:string[]=[],
  extra:Partial<Pick<CitySite,'pin'|'detailSpan'|'clearTrees'|'footprintHeights'>>={}):CitySite {
  return {key:`new-landmark:${key}`,id,name,category,center,span,angle,lift,radius,importance,fact,aliases,footprintIds,
    polar:1.05,labelSpan:span*3.1,detailSpan:[span*1.28+12,span*2+42],...extra};
}

// Tiny structures inside the restored Sardar Mahal court are obsolete survey artifacts.
export const retiredNewLandmarkFootprints=[
  '57c76384-4633-4e7a-a5fa-28f72efb2468','3df2fcee-d635-4bac-986c-b3e43597ca6a',
  'ce8bcc9c-3207-4f09-a0e2-26653d5f7326',
  // The anonymous footprint at this pin covers part of the rock formation.
  'cdc2d57b-6129-401e-97b9-20492ef4e295',
  // An anonymous footprint imported on the James Street carriageway.
  '0cabf637-1778-4bf1-9c3a-a6c546bf63bb',
  // Satellite imagery shows planting and an open pedestrian forecourt here.
  'd546ee46-24d7-457f-a189-ccbcbb9429ae',
];

// Keep the Bank Street shopfronts parallel to the corrected bus route.
// The original front corners project over the carriageway. Retain the
// rear party walls and the L-shaped kitchen wing towards Street No. 5.
const grandId='d1e9d188-5050-4e2c-8751-ac349000789c';
export const grandHotelPlan:MapPoint[]=[
  [127.41,191.59],[128.014,191.217],[126.528,188.939],[125.37,189.56],[125.78,190.29],[126.46,189.91],
];
// The clinic's map pin is in the traffic lane. Use the little shop
// opposite Sagar Plaza, recessed behind the Bank Street kerb.
const sagarId='683c5b94-a88d-4af0-b60b-11baf3579cf4';
export const sagarHomeoPlan:MapPoint[]=[[132.794,197.407],[133.159,197.858],[132.63,198.286],[132.265,197.835]];
// The two street elevations meet at the Hanuman Tekdi corner.
const southId='849f845b-d7e0-443c-8a96-2aac93a40290';
export const southAbidsPlan:MapPoint[]=[[130.033,190.431],[128.013,187.33],[129.83,186.22],[131.144,189.79]];
export const grandHotelFootprints:Record<string,MapPoint[]>={
  [grandId]:grandHotelPlan,
  [southId]:southAbidsPlan,
  [sagarId]:sagarHomeoPlan,
  '1d00d460-1f03-43a3-863f-6f75a9e7c000':[[128.10,192.81],[128.876,192.374],[128.139,191.243],[127.424,191.638]],
};

export const newLandmarkSites:CitySite[]=[
  place('sardar','sardar-mahal','Sardar Mahal','Charminar · Heritage palace',[120.11,490.76],19,.52,1.38,9,5,
    'This palace stands east of Charminar. Its arched openings and verandas enclose a courtyard approached from the bazaar.',
    ['Sardar Mahal Charminar','Sardar Mahal Palace','Sardar Mahal Cultural Centre'],[
      '6f9c350c-1d05-4ed3-b6a6-7b6ce41ab738',
      'c4a2b914-8df6-42ca-9df5-632fe024d0a3','8ed58af1-2c5d-4390-9231-f9f4ce304d27',
      'e9bdbc80-9c0c-4454-a9c5-b9ba12c997a2','9ee59138-7011-48a6-bf89-7d4d3ec8bb43',
      '06cd50c2-a4f4-4d0f-a759-e9e39fb67ab5','c25ab167-1cea-404d-8afb-fb170006d680',
      '80dc0b87-7aff-4558-a2a5-2f9b9ed3699d','2d733a00-1531-40ca-a1c9-6090a6bd2495',
      'ea5b3351-2633-4c8a-b42b-280297d8c9fb','0341bbc3-73df-4de7-abe0-8308b189519f',
      '346b3abc-2a0c-4b3f-bfe5-292d34eb2e48',
    ],{pin:[120.54,488.13],clearTrees:[117.35,487.12,123.26,493.72]}),
  place('grand','grand-hotel-abids','Grand Hotel','Abids · Restaurant',[127.07,190.02],12,2.81,.94,5,4,
    'Grand Hotel opened in 1935. A tiled awning shades its first-floor veranda, above a long row of shopfront pillars.',
    ['Grand Hotel Abids','Grand Hotel Restaurant','Grand Hotel Since 1935','Grand Hotel Biryani'],
    [grandId],{pin:[127.27,190.08]}),
  place('sagar-homeo','sagar-homeo-abids','Sagar Homeo Stores & Clinic','Abids · Shop and clinic',[132.712,197.847],9,2.01,.58,1,3,
    'At 412 Bank Street, a narrow shop opposite Sagar Plaza has a long glass counter and a clinic at the back.',
    ['Sagar Homoeo Stores','Sagar Homeo Clinic Abids'],[sagarId],{pin:[132.976,197.633],footprintHeights:[.565]}),
  place('south-abids','south-india-shopping-mall-abids','South India Shopping Mall, Abids','Abids · Fashion',[129.77,188.39],11,-1.02,1.64,3,3,
    'This fashion store faces Grand Hotel across Bank Street, with tall advertising panels framing its white sign.',
    ['South India Mall Abids','South India Shopping Mall Bank Street'],[southId],{pin:[129.02,188.88],footprintHeights:[1.59]}),
  place('rock','mushroom-rock-uoh','Mushroom Rock','University of Hyderabad · Granite formation',[-1335.51,-402.14],27,.42,.7,14,4,
    'A broad granite cap balances on a narrower base in the wooded campus and is one of Hyderabad’s listed natural rock formations.',
    ['Mushroom Rocks','Mushroom Rock Gachibowli','HCU Mushroom Rock','UoH Mushroom Rock'],[],
    {clearTrees:[-1337.1,-404.0,-1333.9,-400.55]}),
  place('velodrome','osmania-university-velodrome','Osmania University Cycling Velodrome','Adikmet · Sports venue',velodrome.center,28,1.1,.47,15,5,
    'The 333.33-metre cycling track has banked turns, an infield and a grandstand. The campus access road joins Adikmet Main Road.',
    ['Velodrome Cycling Track','Osmania Velodrome','OU Velodrome','Sports Authority Cycling Velodrome'],
    ['d58bc272-0719-45a3-8491-4115eb037d9b'],
    {clearTrees:[591.0,-154.4,603.8,-139.25]}),
  place('wetland','neknampur-floating-wetlands','Neknampur Lake Floating Wetlands','Manikonda · Lake restoration',[-1005.8,234.6],43,.46,.11,25,5,
    'Floating gardens and aerators help treat water in a smaller enclosure of the Ibrahim Bagh lake system. The planted rafts also offer habitat for birds.',
    ['Neknampur Lake','Ibrahim Bagh Cheruvu Floating Wetlands','Dhruvansh Floating Wetland','Neknampur floating island']),
  place('khazana','khazana-building-museum','Khazana Building Museum','Golconda · Archaeological museum',[-611.65,260.55],23,.86,.87,10,5,
    'The former Qutb Shahi treasury is arranged around a courtyard. Visitors enter through an eastern arch beside the road to Golconda Fort.',
    ['Khazana Museum','Khazana Building Archaeological Museum','Qutb Shahi Treasury'],
    ['2882688f-5b7e-47b6-8ddf-24e7c4c36de6'],{pin:[-608.72,259.88]}),
  place('daira','daira-e-mir-momin','Daira-e-Mir Momin','Sultan Shahi · Historic cemetery',[139.91,588.1],37,.47,.66,24,4,
    'This historic burial ground holds the grave of Mir Momin and the restored tomb of Hindustani vocalist Bade Ghulam Ali Khan.',
    ['Daira Mir Momin','Dairah-e-Mir Momin','Mir Momin Astarabadi','Bade Ghulam Ali Khan Tomb'],[],{pin:[143.27,579.93]}),
  place('james','james-street-police-station','James Street Police Station','Ramgopalpet · Heritage building',[247.97,-347.45],12,1.4,1.25,5,4,
    'The restored MG Road frontage is distinguished by a clock tower, round arches and louvred windows.',
    ['Ramgopalpet Police Station','Ram Gopal Pet Police Station','James Street Clock Tower'],
    ['1e23d0e6-50a9-4a0d-9504-e4d022ad144e'],{pin:[248.8,-347.45]}),
  place('kumandan','kumandan-baoli','Kumandan Baoli','Gudimalkapur · Historic stepwell',kumandanWell.center,13,.43,.13,6,4,
    'The long, narrow well of the Jham Singh temple precinct was rediscovered beneath the flower market. Excavation exposed a flight of granite steps.',
    ['Commandant’s Well','Kumandan Baoli Stepwell','Jham Singh Temple Stepwell','Gudimalkapur Stepwell'],
    ['bb27d543-c592-4e73-ad23-77b455246507'],{clearTrees:[-339.13,224.07,-334.25,227.75]}),
  place('cairns','hasmathpet-cairns','Hasmathpet Megalithic Cairns','Balanagar · Archaeological site',[253.91,-827.74],15,.48,.3,7,3,
    'A shelter protects the visible excavated remains of this former megalithic burial ground.',
    ['Hasmathpet Cairns','Hashmatpet Cairns','Hasmathpet Megalithic Burial Site']),
  place('kondapur','kondapur-stepwell','Kondapur Stepwell','Kondapur · Restored waterworks',kondapurWell.center,15,.44,.11,8,4,
    'The restored circular well on Sheshadri Marg sits beside a rain garden and stone seating. The site collects runoff from surrounding streets.',
    ['Sheshadri Marg Stepwell','Seshadri Marg Well','Kondapur Rainwater Well'],[],
    {clearTrees:[-1161.30,-730.12,-1159.60,-728.37]}),
  place('errum','errum-manzil-palace','Errum Manzil Palace','Somajiguda · Hilltop palace',[-110.41,-161.95],29,1.02,1.45,19,5,
    'Paigah noble Fakhrul Mulk built the palace on this hill. Its wings frame a court with an exterior stair, carved arches and an upper veranda.',
    ['Irram Manzil Palace','Irrum Manzil Palace','Iram Manzil','Erram Manzil','Red Palace'],
    ['1634d1a6-e85f-4cdf-9906-28a44e75d9ae'],
    {pin:[-110.35,-162.00],clearTrees:[-114.61,-164.05,-109.30,-159.0],footprintHeights:[1.94]}),
  place('errum-office','telangana-roads-and-buildings-department','Roads & Buildings Department','Somajiguda · Government of Telangana',
    [-117.11,-160.80],18,1.05,2.46,8,4,
    'The Telangana Roads & Buildings Department occupies the seven-storey office beside Errum Manzil Palace. A campus drive loops around the office.',
    ['Telangana R&B Department','Telangana Roads and Buildings Department','Errum Manzil R&B Office','Engineer-in-Chief Roads and Buildings'],
    ['316d4674-fd9c-401f-8e5d-a30e712d0225'],{footprintHeights:[errumOfficeHeight],clearTrees:[-120.35,-165.21,-114.13,-156.09]}),
  place('amr-planet','amr-planet-mall','AMR Planet Mall','Moula Ali · Shopping and cinema',[1014.41,-648.51],24,1.14,2.81,11,5,
    'The mall and MovieMax cinema open onto a broad forecourt on Moula Ali Road near the HB Colony junction.',
    ['AMR Planet','AMR Mall Moula Ali','MovieMax AMR ECIL','AMR Planet ECIL'],
    ['1a8ecae6-e803-43f1-bb22-ceeabd4ffbec'],{pin:[1013.97,-647.79],footprintHeights:[3.10],clearTrees:[1007.49,-652.95,1019.45,-645.31]}),
  place('ccpl','cinepolis-ccpl-ramachandra-mall','Cinépolis CCPL Ramachandra Mall','Malkajgiri · Shopping and cinema',[764.64,-579.98],18,-1.24,2.12,8,4,
    'The cinema sits above the shops in the corner mall on Malkajgiri Road near East Anandbagh.',
    ['Cinepolis CCPL','CCPL Ramachandra Mall','Cinepolis Malkajgiri','Ramachandra Mall'],
    ['71f8a71e-1589-4bfc-83f5-63e67aa80f6a'],{pin:[764.23,-579.81],footprintHeights:[2.32],clearTrees:[761.05,-582.64,768.06,-577.09]}),
  place('shalibanda','shah-ali-banda-clock-tower','Shah Ali Banda Clock Tower','Shalibanda · Historic gateway',[32.70,614.54],13,.68,1.40,5,5,
    'The clock tower survives from Raja Rai Rayan’s palace gateway. Its clocks stopped after a nearby fire in 2025, and part of the arch collapsed in 2026.',
    ['Shalibanda Clock Tower','Raja Rai Rayan Devdi Gadiyal','Ghadiyal of Shah Ali Banda','Raja Rai Clock Tower'],
    ['09aa48be-dd32-4a04-8abe-f39441cef082']),
  place('health-museum','health-museum-public-gardens','Health Museum','Public Gardens · Ajanta Pavilion',[42.20,61.95],13,.23,.85,7,4,
    'The former Ajanta Pavilion has a pointed entrance and a gilded Nizam-era crest above its blue sign. A garden path joins the museum to the rest of Bagh-e-Aam.',
    ['Ajanta Pavilion','Health Museum Hyderabad','Health Museum Nampally','Bagh-e-Aam Health Museum'],
    ['dfa776c5-a37d-4c68-b6a5-f9c2fc198571','96fcd66d-e98f-4411-b8e4-2406a1dbbb39',
      'c0a75e67-1c9c-4a07-b214-907da2205e41','33783db7-9a87-486e-8e0e-c09ec3ed78f2'],
    {pin:[42.20,62.47],clearTrees:[38.75,59.50,44.77,62.76]}),
];

