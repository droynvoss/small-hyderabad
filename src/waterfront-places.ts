import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import { bronzes, bronzeHeight } from './tank-bund-bronzes';
import { waterfront } from './city-site-footprint-index.json';

type Landmark=keyof typeof waterfront|'eatStreet'|'lakeFrontPark'|'pvStatue'|'bsnl'|'shapoorji'|'bliss'|'thrill'|'gyan'|'lakeHotel'|'telephone'|'yellamma'|'vivekananda'|'gazebo'|'kesari'|'katta'|`bronze-${number}`|'nimajjanam';
export type WaterfrontKey=`waterfront:${Landmark}`;

function place(key:Landmark,id:string,name:string,category:string,center:MapPoint,span:number,angle:number,
  lift:number,radius:number,fact:string,extra:Partial<CitySite>):CitySite {
  return {key:`waterfront:${key}`,id,name,category,center,span,angle,lift,radius,fact,
    importance:4,detailSpan:[67,132],labelSpan:155,polar:.90,
    footprintIds:key in waterfront?waterfront[key as keyof typeof waterfront]:[],...extra};
}

// A named destination inside a larger model shares its geometry and loading state.
function stop(key:CitySite['key'],artworkSiteId:string,id:string,name:string,category:string,center:MapPoint,
  fact:string,span=9,angle=.94,lift=.75):CitySite{
  return {key,artworkSiteId,id,name,category,center,fact,span,angle,lift,radius:span/2,
    labelSpan:span*3.8,importance:2,footprintIds:[]};
}

// These survey boxes are obsolete even before the detailed models load.
export const retiredWaterfrontFootprints=[
  // Garden shelter and the low kitchen roofs on the statue side.
  '0f141f94-2567-47f5-8ddb-5a229344c0ae','e35bab4a-4855-4788-8e45-f49a11efbb63',
  // Screened landing on the lake walk opposite Annamacharya.
  '4b964f80-85b6-4bc3-b620-02ceb77579c5',
  // The former Sri Sri marker was classified as a house.
  'ee523af3-1667-4ed9-acac-3766faf32316',
  // PV Gyan Bhoomi pavilion
  '04ddea45-8698-4e23-bdd7-bb1d78704eac',
  // Snow World service buildings and forecourt
  'e244ce77-f994-4be2-98a6-2f5631e47ef2','509eada8-6a2b-4756-9972-da155418c01a','0b8767d7-3a52-415d-a3a9-b50350d1dc22',
  '4ac49f41-e8b7-47ae-bc73-badfd4b6badb','afebe9f8-7562-4089-9be6-b0487299f20d','9e5e030e-e04e-43e5-9a05-35ec1a2466b4',
  'f7e1dbc7-35ad-4af2-959d-2c4d3f0c761b','f988f0c2-fe4a-4580-96fb-49e3e4877a09','9935d800-262e-4d88-a84f-c17944e50b85',
  '564cde22-9876-48ac-8cd2-fb0c567ddd60','14f0e70e-d8f9-4dfb-8e7d-86d7e24d893a','4345d398-155e-4158-a376-0b2384b4a7ee',
  '9f508199-ff2f-42c7-94dc-5baec5c8f9dd','7440acf8-c18b-4adf-9503-0fa6d6ffa99b',
  'c57a84d2-fa16-4ad2-a452-dbef5f33e794','83cb7a0a-14ae-4681-ba67-f31e2af0bbb5','7d5c6a5e-fa79-49bf-92ac-89d7ee7e9ee8',
  // Lower Tank Bund median and kerb
  'bc7bc84e-f33a-4f52-914c-79dc18771f1f','85baff9d-3d8f-4754-b047-6856de72342c','8694ae8e-bafe-406e-9994-9eec4c2b5de8',
  'cc37447f-1518-4066-9acf-c52af8b538fb','b9ed90f9-4819-4e36-96bd-0b9b69e7fac2','ca88d287-ace8-4741-8af9-27083f2e20b8',
  '04421760-4882-4260-8099-c906cd47faa0','b1a98ad7-b16d-4161-afca-756ebd4e7e71',
  // Sanjeevaiah planting beds, paths and memorial
  '65cda844-c2fa-43ae-8226-e5ace532f27b','a4727b22-590f-4174-9d4e-f1ec9d3e6fc6','435e1efe-582d-420c-9ffb-f8ada3234d34',
  '2e291b7b-5f82-4146-a58f-5df7539386c5','729747a2-592a-4a47-9363-1a6f4fd03fc6','aab1ec46-3a2a-4c9a-8be6-063bb0558095',
  'd13dbb0d-e905-4673-8834-803770a56fbf','c82031b3-e6d9-449d-b3d0-59f4aea04961','4749099b-9f21-4ff6-a614-5364dc24eecc',
  '86342eac-897c-43d9-a6bb-2d3d3fa28eaf','7da23ba9-d2ef-4ab7-9165-8ef4b2fce481','3bc6e96a-7848-4b2b-bf87-797fdb7836de',
  '48f726a0-26ae-483f-a3d2-63f7359f4ae5','80a3be63-5cb7-4449-836e-8e67c24f5c6c','409960b2-5fc9-47c6-a319-c3ea1b52b32e',
  'ea49aa22-de3f-479c-80a7-2289cc93f358','1b957576-1e81-4e06-8700-3b1d9ae3c098','58fb8f69-dc4f-4788-ba75-bcacd907d233',
  'e87e3b36-630c-48a4-bf75-2105ded48435','b8133170-abd2-4ba5-9153-869b32a293bd','61d9176c-959d-4d00-9544-df12f7cde01a',
  '58ed6cb2-0865-4d7c-b628-3cf519cefc9b','57f72c14-33d6-4ad1-a317-6d44f887f1fe','e06ae5b6-4070-42bc-bac6-a4f28c185bfb',
  'c7c03ecc-a003-4f4c-8196-006e8f968820',
];

export const waterfrontSites=[
  place('bsnl','bsnl-bhavan','BSNL Bhavan','Adarsh Nagar · Telecom offices',[96.27,-21.04],16,-2.87,5.1,8,
    'Look south across BRKR Road from the old Secretariat offices to find the telecom tower.',{
      labelSpan:116,aliases:['Bharat Sanchar Nigam Limited','BSNL Hill Fort'],clearTrees:[89,-26.2,100.4,-17.4],
      footprintIds:[
        '8fbeb0c0-d442-4796-83aa-de31a384de2f','8ae357cd-104f-4c4c-9e31-de5f0bae305a','04793c8f-d530-4193-bb16-0b0f20697c6c']}),
  place('lakeHotel','capital-o-hotel-lake-view','Capital O Hotel Lake View','Lower Tank Bund · Hotel',[161.62,-109.61],12,-2.16,3.95,5,
    'The hotel shares its approach from Lower Tank Bund with Snow World, a short walk up the drive.',{
      labelSpan:72,aliases:['Hotel Lake View','OYO 35958'],clearTrees:[159,-112,164,-107.3],footprintIds:[
        '98f0f474-29bb-4d3b-b0c8-f2123b3a5678','47876dba-e625-4bd5-84ba-07bf3eb6ed29']}),
  place('bliss','bliss-by-pradeep-constructions','Bliss by Pradeep Constructions','Somajiguda · Apartments',[-31.92,-217.21],15,1.27,6.02,6,
    'Both towers rise 17 floors, but one has five apartments per floor and the other has four.',{
      aliases:['Pradeep Bliss','Bliss Somajiguda'],labelSpan:104,clearTrees:[-36,-220,-29,-214.5],footprintIds:[
        '374f69f2-d599-4157-ad2c-5f652febc384','2a581997-e2e5-4158-8f80-2bc99a25631c','2f75da85-cd12-4239-ab60-472199742f20']}),
  place('thrill','thrill-city','Thrill City','Necklace Road · Amusement park',[97.12,-335.15],17,.78,1.33,9,
    'A flight simulator and virtual rides share this little strip of lakeshore with a tennis court.',{
      labelSpan:154,clearTrees:[90.6,-340.8,102.6,-329],footprintIds:[
        '1a77f300-739b-43cc-a799-0479c3a53d14','fcd5e8d6-38b2-47e9-bcd0-9660cbd82b15','39fdd5e9-5644-453c-9a31-47100296b729',
        '76349426-ac04-4b05-a0b8-9c4385dffaa5','8177a613-6744-4930-af9c-3c6facff9c00','8a4b7eb3-6f9a-41cb-83fc-fa25c05607c2',
        'd4d9a41b-b708-4f04-9aae-33fb04905524','3b1b9ead-38ef-42a8-bc03-1c754ac34bc7','87aa1525-6322-454a-918f-eef784740961',
        'aa1c1e81-f19c-44c7-989f-cb7dbbad2e8c','72ae6bdb-e111-4ca0-896c-66649f20ded5','7ebb52f0-a8d1-488e-b1ef-2a22a2987704',
        '9f921130-da5b-45cf-94f8-15dbdaf84e99','c63165a9-be9e-484d-8f24-221fbbd2269c','a9a02963-34c9-4925-8629-ddd055d21966',
        'f6aabcfa-6e3c-4423-bbbe-a677eaf0b362','b60eb75a-1976-4fd4-8041-a30226da2a12','e5bb958a-5974-4284-9629-6f3d66d675d7',
        'e5e44ff4-6ad7-4b3e-b03b-c0c4c09afdee','3a362551-622c-4eb3-9c20-6c9a00686321',
        '353cd858-6952-48f1-93e5-d727efb7d01f','00764a65-4241-4468-a93f-ea036ace7ccd','e1d5aad8-ee90-42e0-8524-6a698df812fb',
        '07726c39-bfa0-487c-90b4-40bb318efdbb','0029583a-0f1d-4432-bc27-da6259b9151d']}),
  place('gyan','pv-gyan-bhoomi','PV Gyan Bhoomi','Necklace Road · Memorial',[88.31,-347.05],15,-.48,.8,8,
    'The memorial garden marks the spot by Hussain Sagar where former prime minister P. V. Narasimha Rao was cremated.',{
      aliases:['PV Gnana Bhoomi','P V Narasimha Rao Memorial','PVNR Gyan Bhoomi'],labelSpan:118,clearTrees:[84,-350,92,-344.5]}),
  stop('waterfront:thrill','thrill-city','signature-grills','Signature Grills','Thrill City · Restaurant',[97.67,-333.35],
    'At this vegetarian barbecue restaurant you can grill starters right at your table.'),
  stop('waterfront:eatStreet','eat-street','lake-district','Lake District Bar & Kitchen','Eat Street · Restaurant',[2.65,-192.8],
    'Stay for dusk on the terrace and watch the lights come on across Tank Bund.',8,1.38),
  stop('waterfront:eatStreet','eat-street','by-the-bay','By The Bay','Eat Street · Restaurant',[3.28,-187.84],
    'The outdoor tables face the boats and the skyline on the far side of Hussain Sagar.',8,1.38),
  stop('waterfront:eatStreet','eat-street','the-waterfront','The Waterfront','Necklace Road · Restaurant',[3.95,-183.93],
    'The restaurant sits at the southern end of the food court, right beside the lake.',8,1.5),
  stop('waterfront:lakeFrontPark','lake-front-park','sunrise-view-point','Sunrise View Point','Necklace Road · Viewpoint',[-20.32,-278.43],
    'Look east from the lakeside walk to see first light over Tank Bund.',10,-1.2),
  stop('requested-landmark:jalavihar','jalavihar','jalavihar-grand-lawns','Grand Lawns','Jalavihar · Events',[-3.32,-297.68],
    'Wedding parties gather on the lawns just south of the water slides.',14,-.47),
  stop('requested-landmark:jalavihar','jalavihar','vedika-convention-hall','Vedika Convention Hall','Jalavihar · Banquets',[-2.09,-291.5],
    'The drive past Grand Lawns leads to Vedika on a narrow peninsula.',11,1.13,1.05),
  stop('requested-landmark:jalavihar','jalavihar','jalavihar-glass-house','Glass House Banquet Hall','Jalavihar · Banquets',[-.56,-285.64],
    'The last venue on the peninsula has views of water on both sides.',10,1.23),
  stop('sanjeevaiah-park','sanjeevaiah','do-science','DoScience','Sanjeevaiah Park · Science park',[124.57,-306.22],
    'Try the outdoor exhibits on the way to the memorial garden.',15),
  stop('sanjeevaiah-park','sanjeevaiah','damodaram-sanjeevaiah-memorial','Damodaram Sanjeevaiah Memorial','Sanjeevaiah Park · Memorial',[137.45,-301.12],
    'A short footbridge leads to the island honouring the former chief minister.',14),

  place('eatStreet','eat-street','Eat Street','Necklace Road · Food court',[4.08,-191.37],20,1.43,1,12,
    'At Eat Street you can go straight from a plate of chaat to a boat ride on Hussain Sagar.',{
      aliases:['Eat Street Necklace Road','Eatstreet'],clearTrees:[1.74,-200.87,5.46,-182.04],
      footprintIds:[
        '86c4b90c-1b29-4d52-8732-75df7b10bf42','96d1abbb-ac8f-45a1-aadc-362ac76023ca','5090317b-3bde-4479-ab8a-dea944b0a07b',
        '854206d1-3202-43ee-9434-893233d7993f','3fcf833c-3d98-4f85-b77a-43c29eb6b030','1cef2c49-e0a0-4a29-9fea-c6530ffbd3d0',
        'fa1d8b71-9a14-4972-9554-bfeeb7bcf4cc','d269eec5-2d1a-4523-8ef1-e1581c686558','54d63a80-99b5-47f3-97fb-77f8266a9e35',
        'dd7a2bed-c49a-4f96-bb72-6cdf7add793a','0579a775-cc63-469e-aede-aa6e6fe24fba','6d4170c5-d0d9-40c5-afce-65b3eae542c9',
        '38ac906a-04cd-4f0f-a237-baa0884001ba','74c36c4c-8241-4315-8b66-b562575da163',
      ]}),
  place('lakeFrontPark','lake-front-park','Lakefront Park','Necklace Road · Garden',[-22.82,-273.33],24,1.08,.51,11,
    'The boardwalk beside Jalavihar curves like a wave. Visit after dark to see its lights trace the bends.',{
      aliases:['Lake Front Park','HMDA Lake Front Park'],labelSpan:214,clearTrees:[-27.51,-283.6,-17.8,-265.1]}),
  place('vivekananda','swami-vivekananda-statue','Swami Vivekananda Statue','Tank Bund · Rotary Park',[206.52,-186.31],4.7,1.13,1.175,12,
    'Every September, admirers garland the statue to mark Vivekananda\'s 1893 address in Chicago.',{
      aliases:['Rotary Park','Vivekananda Park','Swamy Vivekananda'],labelSpan:126,clearTrees:[201,-193.8,211,-178.5],
      footprintIds:['40c79a6d-35ee-488f-a003-140628686a6f','6e255fdb-f567-4800-9bd1-33951edc39f4',
        '725c50bf-51d4-4322-8990-7602aac7a4c3','20ada071-6cd6-4537-87ed-055df12ac87d','4678b53d-9ccf-4e71-a204-433ed5cefeff',
        '937832bf-db27-4867-855f-9ab48bf6c3f9','a8052662-767f-4827-af78-6180b64528de','7859594b-d772-48c7-bb5c-5f326e37b1c1',
        '1745f6ec-2b1f-422d-abf3-c072b291c123','d0e30d6d-5c65-4e15-bd70-376cd0f8fe7c','64d7a294-140b-457b-875a-4dcf4e818f4c',
        '80b9a041-1d38-49a2-885b-df27c2ec3e9f']}),
  place('gazebo','hussain-sagar-lake-gazebo','Hussain Sagar Lake Gazebo','Tank Bund · Viewpoint',[187.78,-161.08],10,.66,.936,2.2,
    'The open-sided iron pavilion projects from the lake walk and looks across the water towards the Secretariat.',{
      aliases:['Tank Bund Gazebo','Hussain Sagar Gazebo'],labelSpan:99,clearTrees:[186.35,-162.52,189.13,-159.66]}),
  place('yellamma','yellamma-temple-tank-bund','Yellamma Temple','Upper Tank Bund · Shrine',[137.62,-90.77],10,1.03,.92,2,
    'Look for the round shrine on the lakeside platform opposite Pigeon Park, near the Tanishah statue.',{
      labelSpan:109,aliases:['Ellamma Temple Tank Bund','Tank Bund Yellamma Temple'],clearTrees:[136.28,-92.26,139.04,-89.42]}),
  place('nimajjanam','tank-bund-ganesh-nimajjanam','Ganesh Nimajjanam','People’s Plaza · Festival recreation',[14.15,-156.53],19,1.39,1.4,9,
    'On the Necklace Road shore, watch the immersion cranes swing out from the bank and lower flower-decked platforms into Hussain Sagar.',{
      pin:[14.15,-156.5],labelSpan:120,aliases:['Ganesh Visarjan','Ganesh Nimarjan','Ganesh immersion ghats','Ganesh Nimmajanam','Necklace Road immersion']}),
  place('kesari','sri-kesari-hanuman-devalayam','Sri Kesari Hanuman Devalayam','Begumpet · Hindu temple',[-82.9,-399.14],11,-1.18,1.23,4,
    'The temple stands beside the southern bank of the nala. A shaded courtyard connects the roadside entrance to the pillared hall.',{
      labelSpan:118,aliases:['Kesari Hanuman Temple','Sri Kesari Anjaneya Swamy Temple Begumpet'],
      clearTrees:[-84.89,-401.82,-79.13,-396.26],
      footprintIds:['40d79296-9a29-4693-89d2-04c2d272e812','f6b4273f-ecd7-41bc-b8c8-a57fd71983ab',
        '1f536c75-eb1b-469c-abfd-e1718b1efcce','5f74a7f5-a5bf-4cc7-9ea8-4ab359d2a476','8a89294e-7ffb-4b46-8d01-32512464814e']}),
  place('katta','katta-maissamma-mahalakshmi-temple','Katta Maissamma Mahalakshmi Temple','Begumpet · Hindu temple',[-79.1,-406.27],11,1.21,1.3,4.1,
    'This shrine occupies the triangular plot between the bridge and Begumpet Road. The forecourt opens towards the service road.',{
      labelSpan:97,aliases:['Katta Maisamma Temple Begumpet','Sri Swayambhu Katta Maisamma','Katta Mysamma Mahalakshmi'],
      clearTrees:[-82.66,-409.12,-77.53,-403.7],
      footprintIds:['8cc166fb-cf2a-4c2d-ae37-706fbb55a950','959570f8-df7b-4929-ac5a-0179da39ad30',
        '79b8c1d2-8a21-4867-8a4f-efd502dbb1f5','e1a5d9ca-145f-4fd0-9888-eab3c4cfe14c',
        'ca9a0351-fb32-4725-b12e-cc125ccf9aa9','b3312eb0-68fc-450b-a9fa-6f6a04ba9518',
        '20cf0287-67f2-454c-a186-f6e314d98356','76b13278-bb45-44fc-a7dc-bb5eb4611ad9']}),
  ...bronzes.map(([name,pose,x,z,turn,description,aliases],i)=>place(
    `bronze-${i}`,name.toLowerCase().replace(/\./g,'').replaceAll(' ','-')+'-statue-tank-bund',
    name+' Statue','Tank Bund · Public art',[x,z],4.7,-Math.PI-turn+(pose==='mounted'?.86:.21),.374+bronzeHeight(pose)/10,1.13,
    description+'. Part of the Tank Bund sculpture walk.',{
      labelSpan:14,importance:1,aliases,detailSpan:[21,42],
      clearTrees:[x-.55,z-.55,x+.55,z+.55],
    })),
  place('bronze-16','tank-bund-statues','Tank Bund Statues','Tank Bund · Public art',[166.91,-128.54],24,-2.16,.85,2,
    'A row of bronzes honours poets, musicians, reformers and rulers from Telugu history.',{
      artworkSiteId:'sri-sri-statue-tank-bund',labelSpan:155,aliases:['Tank Bund statues promenade'],
    }),
  place('shapoorji','shapoorji-towers','Shapoorji Towers','Hill Fort Road · Offices',[83.35,-26.32],10,2.82,2.87,7,
    'The showroom at the bend in Hill Fort Road faces the junction with BRKR Road.',{
      labelSpan:85,aliases:['Shapoorji Towers NEXA','Shapoorji Pallonji Towers','HDFC Bank Shapoorji Towers'],
      footprintIds:[
        '4e14d09c-4a02-477b-99c5-7a54fd315f61','1f74e807-99ca-4f41-9e79-2176262a1ef6','767b8092-cdfc-42bc-be16-baf89cfcd281',
        '1d2e7277-34dc-4ef2-b88f-b63327dfbcf9','fc39a9c4-a947-4849-998d-025666668c48'],clearTrees:[75.25,-26.19,87.07,-18.79]}),
  place('telephone','telephone-bhavan','Telephone Bhavan','Saifabad · Telecom offices',[2.57,-21.88],15,.65,3.1,7,
    'The exchange building overlooks the road towards the Secretariat and the south shore of Hussain Sagar.',{
      labelSpan:115,aliases:['Telephone Bhawan','Telephone Bhavan Road','BSNL Telephone Bhavan'],
      footprintIds:['560d0474-f77b-40f1-b26f-a31e8c8af5dd','2ebf96c3-787c-45e5-956c-e40bf987a3a7','0df031ee-938e-491d-809d-c9532e244dfa',
        'be6cd235-0e54-45ab-aaae-9a040dc3fd6d','5a434718-99df-4d21-887a-7757932d73ee','326440cd-fdff-4ab7-ba2e-eaad18af3a50',
        '2f75879c-987e-4071-bbff-09705313f892','1772f652-fcd0-4ef5-8963-6bf6119545e6'],clearTrees:[.08,-26.11,8.83,-18.04]}),
  place('prasads','prasads-multiplex','Prasads Multiplex','NTR Gardens · Cinema',[8.8,-86.9],16,-2.43,3.8,9,
    'The lakefront multiplex opened in 2003. Its former IMAX auditorium is now home to Prasads’ PCX screen.',{
      pin:[7.8,-87.2],importance:5,detailSpan:[118,185],labelSpan:175,labelRequiresModel:true,
      aliases:['Prasads Theatre','Prasads IMAX','Prasads PCX','Prasad Multiplex','Prasadz','IMAX Hyderabad'],
      clearTrees:[3.55,-92.95,13.7,-78.05],footprintHeights:[3.50,.98]}),
  place('ntrGhat','ntr-ghat','NTR Ghat','NTR Marg · Memorial',[55.72,-79.82],23,2.31,2.49,9,
    'The memorial to actor and former chief minister N. T. Rama Rao stands beside NTR Gardens. A crown-shaped canopy rises over his samadhi.',{
      importance:5,labelSpan:153,detailSpan:[91,158],clearTrees:[51.15,-85.60,62.80,-75.68],
      aliases:['NTR Memorial','NTR Samadhi','N T Rama Rao Memorial'],footprintHeights:[.27,.36]}),
  place('ravindra','ravindra-bharathi','Ravindra Bharathi','Lakdikapul · Auditorium',[21.87,19.61],17,.77,.92,12,
    'The cultural auditorium opened in 1961, the centenary year of Rabindranath Tagore’s birth. Mohammad Fayazuddin designed the building.',{
      pin:[21.27,18.65],labelSpan:149,clearTrees:[17.10,14.20,26.3,21.95],
      footprintIds:[...waterfront.ravindra,'80089592-c88c-47d4-9f22-91c4d3bae184'],
      aliases:['Ravindra Bharati','Ravindra Bharathi Auditorium','Rabindra Bharati Hyderabad'],footprintHeights:[1.91,.16,.40]}),
  place('pvStatue','pv-narasimha-rao-statue','P. V. Narasimha Rao Statue','Necklace Rotary · Monument',[14.63,-112.44],4.1,-.18,.49,4,
    'The bronze statue at Necklace Rotary was unveiled in 2021 for the former prime minister’s birth centenary.',{
      importance:3,detailSpan:[44,89],labelSpan:99,clearTrees:[13.38,-113.91,16.11,-110.90],
      aliases:['PV Narasimha Rao Statue','PVNR Statue','P V Narasimha Rao Necklace Rotary']}),
  place('peoplesPlaza','peoples-plaza','People’s Plaza','Necklace Road · Lakefront plaza',[8.65,-156.58],30,-1.70,1.0,13,
    'HMDA’s open-air events venue on Necklace Road hosts the city’s lakefront gatherings and exhibitions. The Love Hyderabad sculpture is beside the plaza.',{
      pin:[8.67,-157.8],clearTrees:[4.30,-164.60,12.68,-148.20],aliases:['Peoples Plaza','People\'s Plaza','Love Hyderabad Sculpture','Love Hyd Necklace Road'],
      footprintHeights:[.52,.31,.38]}),
];
