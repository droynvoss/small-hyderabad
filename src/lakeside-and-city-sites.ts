import added from './boulder-ownership.json';
import type { CitySite } from './city-site-places';
import { lakesideAndCity } from './city-site-footprint-index.json';

export type LakesideAndCityKey='retreat'|'badminton'|'amazon'|'golf'|'glass'|'olive'|'paradise'|'shadab'|'nimrah'|'library'
  |'hyderabadGolf'|'boulderClub'|'boulderVillas'|'golfEdge'|'isbAcademic'|'infosysGachibowli';

const hyderabadGolfFootprints=["7f11de4d-1e52-49d2-a92b-4e2859d99b59","875a7747-2ffb-4b12-96a7-682026275df0","ea57b834-c6a2-4aa4-bedf-e5bafc075815","3771139f-f3ed-4a19-86e0-ce01ae794402","67071923-85d9-4564-bd4f-064fcdc45f03","aa9ec0d1-7c41-404a-b0cb-3ac2911cf739"];

export const lakesideAndCitySites:CitySite[]=( [
  {key:'amazon',id:'amazon-hyd13',name:'Amazon Hyderabad Campus (HYD13)',category:'Nanakramguda · Offices',
    center:[-1268.8,-167],span:48,angle:1.12,lift:7.7,radius:25,footprintHeights:[6.5],
    aliases:['Amazon Offices','Amazon Development Center','Amazon India Financial District','HYD13'],
    fact:'Opened in 2019, HYD13 was Amazon’s first owned office campus outside the United States. The Nanakramguda campus was built for more than 15,000 employees.'},
  {key:'golf',id:'boulder-hills',name:'Boulder Hills Golf & Country Club',category:'Gachibowli · Golf course',
    center:[-1209.6,-251.6],span:170,angle:.59,lift:.4,radius:119,detailSpan:[176,234],
    aliases:['Boulder Hills Golf Course','Boulder Hills Golf Club','Emaar Boulder Hills'],
    fact:'Peter Harradine designed this 18-hole, par-72 course. It plays 7,159 yards from the championship tees, threading through granite outcrops and water hazards.'},
  {key:'hyderabadGolf',id:'hyderabad-golf-club',name:'Hyderabad Golf Club',category:'Seven Tombs Road · Golf course',
    center:[-594.2,156.4],pin:[-644.44,126.39],span:143,angle:-.38,polar:.69,lift:.14,radius:78,
    labelSpan:258,detailSpan:[145,219],importance:5,footprintHeights:[.16,.28,.65,.80,.27,.32],
    aliases:['Hyderabad Golf Association','HGA Golf Course','Golconda Golf Course','Hyderabad Golf Club Naya Qila'],
    fact:'The Hyderabad Golf Association completed this 18-hole course in 2014. Play extends from the clubhouse on Seven Tombs Road into the historic Naya Qila precinct.'},
  {key:'glass',id:'glass-onion',name:'The Glass Onion',category:'Boulder Hills · Restaurant',
    center:[-1174.35,-300.85],span:13,angle:-.88,lift:.8,radius:6,footprintHeights:[.44,.32],
    aliases:['Glass Onion Restaurant','Fusion 9 Boulder Hills'],
    fact:'The restaurant sits inside Boulder Hills Golf & Country Club, opposite ISB. Its outdoor tables look out over the Gachibowli course.'},
  {key:'boulderClub',id:'boulder-hills-clubhouse',name:'Boulder Hills Clubhouse',category:'Gachibowli · Clubhouse',
    center:[-1180.6,-298.8],span:19,angle:2.31,lift:.95,radius:9,footprintHeights:[.62,.64,.31,.28,.32],
    aliases:['Boulder Hills Country Club clubhouse','Boulder Hills Swimming Pool','Boulder Hills Pro Shop'],
    fact:'The clubhouse houses the pro shop, changing rooms and spa. Its pool terrace looks out toward Peter Harradine’s championship course.'},
  {key:'boulderVillas',id:'boulder-hills-villas',name:'Boulder Hills Signature Villas',category:'Gachibowli · Residences',
    center:[-1192,-257.2],pin:[-1192,-258],span:64,angle:.64,lift:1.08,radius:34,
    footprintHeights:[.7,.67,.72,.69,.63,.54,.54,.55,.87,.69],
    aliases:['Emaar Boulder Hills Villas','Boulder Hills Spanish Villas','Boulder Hills Street of Dreams'],
    fact:'The Spanish and Mediterranean-style villas were part of Emaar’s first phase at Boulder Hills, planned around the championship course.'},
  {key:'golfEdge',id:'golf-edge',name:'Phoenix Golf Edge',category:'Nanakramguda · Residences',
    center:[-1250.95,-218.7],pin:[-1251.58,-218.1],span:35,angle:2.68,lift:11.1,radius:13,footprintHeights:[10,10,5.56],
    aliases:['Golf Edge Residences','GolfEdge','Phoenix Golfedge Tower A','Phoenix Golfedge Tower B'],
    fact:'Both residential towers rise 30 floors beside the golf course. Their sky lounges occupy the 24th and 25th floors.'},
  {key:'isbAcademic',id:'isb-academic-centre',name:'Indian School of Business Academic Centre',category:'Gachibowli · University',
    center:[-1327.2,-335.7],span:32,angle:1.28,lift:4.05,radius:14,footprintHeights:[2.08,3.55,.58,.44],
    aliases:['ISB Academic Centre','ISB Academic Center','Bajaj Auto Library','ISB Learning Resource Centre','Godrej Porch'],
    fact:'The Academic Centre anchors ISB’s original campus, which opened in 2001. Its wings contain teaching rooms and faculty offices, and the centre houses the Learning Resource Centre.'},
  {key:'infosysGachibowli',id:'infosys-gachibowli',name:'Infosys Gachibowli Development Centre',category:'Gachibowli · Offices',
    center:[-1213.4,-335.9],span:78,angle:.48,lift:3.23,radius:46,importance:4,labelSpan:162,detailSpan:[108,175],footprintHeights:[2.72,2.56,2.55,2.35],
    aliases:['Infosys Gachibowli','Infosys Hyderabad STP Campus','Infosys Gachibowli Campus','Infosys Gachibowli Development Center'],
    fact:'This is Infosys’s Gachibowli Software Technology Park campus, one of its Hyderabad development centres. Its office blocks cluster around internal courtyards and sports grounds.'},
  {key:'retreat',id:'shanti-sarovar',name:'Brahma Kumaris Shanti Sarovar',category:'Gachibowli · Retreat centre',
    center:[-1198,-355],span:65,angle:-.65,lift:1.6,radius:40,importance:3,labelSpan:129,detailSpan:[87,151],
    aliases:['Shanti Sarovar','Brahma Kumaris Hyderabad'],
    fact:'Shanti Sarovar is a retreat and meditation campus beside the Pullela Gopichand Badminton Academy.'},
  {key:'badminton',id:'pullela-gopichand-badminton-academy',name:'Pullela Gopichand Badminton Academy',category:'Gachibowli · Sports',
    center:[-1231,-373],span:24,angle:-1.1,lift:1.4,radius:13,importance:3,labelSpan:111,detailSpan:[68,134],
    aliases:['Gopichand Academy','Gopichand Badminton Academy'],
    fact:'The indoor badminton training halls stand on the ISB Road side of Gachibowli, next to Shanti Sarovar.'},
  {key:'olive',id:'olive-bistro',name:'Olive Bistro',category:'Durgam Cheruvu · Restaurant',
    center:[-760.45,-273.35],span:18,angle:-.81,lift:.8,radius:8,footprintHeights:[.48,.39,.82,.54],
    aliases:['Olive Bistro and Bar','The Hoppery','Olive Bistro Durgam Cheruvu','Secret Lake Restaurant'],
    fact:'A Mediterranean bistro in a white bungalow above Durgam Cheruvu. The stone steps and terrace share the lakeside site with The Hoppery.'},
  {key:'paradise',id:'paradise-secunderabad',name:'Paradise Food Court',category:'Secunderabad · Restaurant',
    center:[235.8,-407.4],span:18,angle:1.08,lift:1.62,radius:7,footprintHeights:[1.3],
    aliases:['Paradise Hotel','Paradise Biryani','Paradise Café','Paradise Circle'],
    fact:'Paradise began as a café in Secunderabad in 1953. The flagship still has a street-level café, bakery and takeaway, with biryani dining rooms upstairs.'},
  {key:'shadab',id:'hotel-shadab',name:'Hotel Shadab',category:'Ghansi Bazaar · Restaurant',
    center:[110.65,400.98],span:12,angle:2.36,lift:1.22,radius:5,footprintHeights:[1.20,.68,.42],
    aliases:['Shadab Biryani','Shadab Hotel Madina Circle','Hotel Shadab High Court Road'],
    fact:'The Old City biryani and haleem restaurant sits at Madina Circle, where High Court Road meets the route from the Musi to Charminar.'},
  {key:'nimrah',id:'nimrah-cafe-bakery',name:'Nimrah Café & Bakery',category:'Charminar · Irani café',
    center:[100.35,486.91],span:9,angle:1.12,lift:.59,radius:4,footprintHeights:[.48,.48,.54],
    aliases:['Nimrah Cafe and Bakery','Nimrah Tea','Nimrah Charminar'],
    fact:'Nimrah has served Irani chai and Osmania biscuits beside Charminar and Mecca Masjid since 1993.'},
  {key:'library',id:'state-central-library',name:'State Central Library',category:'Afzal Gunj · Heritage library',
    center:[140.45,343.65],span:23,angle:.12,lift:2.35,radius:13,footprintHeights:[1.88],
    aliases:['Asafia Library','Asafiya Library','Telangana State Central Library','Afzalgunj Library'],
    fact:'The Asafia Library began in 1891 with Syed Hussain Bilgrami’s collection. It moved into this Musi-side building in 1936 and holds rare palm-leaf manuscripts.'},
] satisfies (Omit<CitySite,'footprintIds'|'key'>&{key:LakesideAndCityKey})[]).map(site=>{
  const key=site.key;
  const base=key==='golf'||key==='retreat'||key==='badminton'?[]:
    key==='hyderabadGolf'?hyderabadGolfFootprints:lakesideAndCity[key];
  const extra=(added as unknown as Partial<Record<LakesideAndCityKey,[string,number][]>>)[key];
  if(!extra)return {...site,footprintIds:base};
  const heights=(site as Partial<CitySite>).footprintHeights??[];
  return {...site,footprintIds:[...base,...extra.map(([id])=>id)],
    footprintHeights:[...heights,...extra.map(([,h])=>h)]};
});
