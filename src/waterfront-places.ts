import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import { waterfront } from './city-site-footprint-index.json';

type Landmark=keyof typeof waterfront|'eatStreet'|'lakeFrontPark'|'pvStatue'|'bsnl'|'telephone'|'yellamma'|'gazebo'|'kesari'|'katta'|'statues'|'nimajjanam';
export type WaterfrontKey=`waterfront:${Landmark}`;

function place(key:Landmark,id:string,name:string,category:string,center:MapPoint,span:number,angle:number,
  lift:number,radius:number,fact:string,extra:Partial<CitySite>):CitySite {
  return {key:`waterfront:${key}`,id,name,category,center,span,angle,lift,radius,fact,
    importance:4,detailSpan:[67,132],labelSpan:155,polar:.90,
    footprintIds:key in waterfront?waterfront[key as keyof typeof waterfront]:[],...extra};
}

export const waterfrontSites=[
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
  place('lakeFrontPark','lake-front-park','Lake Front Park','Necklace Road · Garden',[-22.82,-273.33],18,1.08,.51,11,
    'The boardwalk beside Jalavihar curves like a wave. Visit after dark to see its lights trace the bends.',{
      aliases:['Lakefront Park','HMDA Lake Front Park'],clearTrees:[-27.51,-281.6,-18.76,-266.17]}),
  place('gazebo','hussain-sagar-lake-gazebo','Hussain Sagar Lake Gazebo','Tank Bund · Viewpoint',[187.78,-161.08],10,.66,1.08,2.2,
    'The long, covered pavilion projects from the lake walk. Its open arches frame the water and the Secretariat beyond.',{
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
  place('statues','tank-bund-statues','Tank Bund Statues','Tank Bund · Public art',[178.7,-143.3],20,.78,.7,61,
    'A row of bronzes honours poets, musicians, reformers and rulers from Telugu history. Each figure faces the lake across the boulevard.',{
      labelSpan:93,aliases:['Tank Bund statues promenade'],detailSpan:[81,146],
      footprintIds:['ee523af3-1667-4ed9-acac-3766faf32316']}),
  place('bsnl','bsnl-bhavan','BSNL Bhavan','Adarsh Nagar · Telecom offices',[84.06,-22.34],16,1.33,2.7,6,
    'The Bharat Sanchar Nigam offices stand near Hill Fort, south of the lake.',{
      pin:[83.67,-24.82],labelSpan:116,aliases:['Bharat Sanchar Nigam Limited','BSNL Hill Fort'],
      footprintIds:['4e14d09c-4a02-477b-99c5-7a54fd315f61','1f74e807-99ca-4f41-9e79-2176262a1ef6','767b8092-cdfc-42bc-be16-baf89cfcd281'],clearTrees:[80.25,-26.19,87.07,-18.79]}),
  place('telephone','telephone-bhavan','Telephone Bhavan','Saifabad · Telecom offices',[2.57,-21.88],15,.65,3.1,7,
    'The exchange building overlooks the road towards the Secretariat and the south shore of Hussain Sagar.',{
      labelSpan:115,aliases:['Telephone Bhawan','Telephone Bhavan Road','BSNL Telephone Bhavan'],
      footprintIds:['560d0474-f77b-40f1-b26f-a31e8c8af5dd','2ebf96c3-787c-45e5-956c-e40bf987a3a7','0df031ee-938e-491d-809d-c9532e244dfa',
        'be6cd235-0e54-45ab-aaae-9a040dc3fd6d','5a434718-99df-4d21-887a-7757932d73ee','326440cd-fdff-4ab7-ba2e-eaad18af3a50',
        '2f75879c-987e-4071-bbff-09705313f892','1772f652-fcd0-4ef5-8963-6bf6119545e6'],clearTrees:[.08,-26.11,8.83,-18.04]}),
  place('prasads','prasads-multiplex','Prasads Multiplex','NTR Gardens · Cinema',[8.8,-86.9],22,-2.27,3.8,9,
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
  place('pvStatue','pv-narasimha-rao-statue','P. V. Narasimha Rao Statue','Necklace Rotary · Monument',[14.63,-112.44],14,-.48,.92,4,
    'The bronze statue at Necklace Rotary was unveiled in 2021 for the former prime minister’s birth centenary.',{
      importance:3,detailSpan:[44,89],labelSpan:99,clearTrees:[13.38,-113.91,16.11,-110.90],
      aliases:['PV Narasimha Rao Statue','PVNR Statue','P V Narasimha Rao Necklace Rotary']}),
  place('peoplesPlaza','peoples-plaza','People’s Plaza','Necklace Road · Lakefront plaza',[8.65,-156.58],30,-1.70,1.0,13,
    'HMDA’s open-air events venue on Necklace Road hosts the city’s lakefront gatherings and exhibitions. The Love Hyderabad sculpture is beside the plaza.',{
      pin:[8.67,-157.8],clearTrees:[4.30,-164.60,12.68,-148.20],aliases:['Peoples Plaza','People\'s Plaza','Love Hyderabad Sculpture','Love Hyd Necklace Road'],
      footprintHeights:[.52,.31,.38]}),
];
