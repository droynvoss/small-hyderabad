import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';

type Landmark='keshavagiri'|'maidan'|'dargah'|'school'|'junction'|'pedda'|'mantrala'|'chandana'|'jillelaguda';
export type SouthNeighborhoodKey=`south-neighborhood:${Landmark}`;

function place(key:Landmark,id:string,name:string,category:string,center:MapPoint,span:number,angle:number,lift:number,
  radius:number,fact:string,details:Partial<CitySite>):CitySite {
  return {key:`south-neighborhood:${key}`,id,name,category,center,span,angle,lift,radius,fact,polar:.91,
    importance:4,detailSpan:[65,153],labelSpan:120,footprintIds:[],...details};
}

export const southNeighborhoodSites=[
  place('keshavagiri','keshavagiri-chennakesava-temple','Swayambhu Chennakesava Swamy Temple','Chandrayangutta · Hill temple',
    [150.2,903.45],21,.78,2.5,12,
    'Stone stairways climb Keshavagiri to the Chennakesava shrine. Its mandapa has 28 pillars, and the neighbouring shrine is dedicated to Chennamallikarjuna.',{
      pin:[150.02,903.74],labelSpan:169,importance:6,detailSpan:[87,180],
      clearTrees:[148.72,900.96,152.61,906.39],
      footprintIds:['4d096e9c-c2c3-43aa-9f67-4c5057f34979','db7f6e97-b2fc-4635-bb36-020b01fecb4e','6413b9e3-72ed-4314-a0b6-1f118ce56ee9','f03c4e44-a150-4ff9-8913-cc19d7889ac2'],
      footprintHeights:[.43,.36,.27,.41],
      aliases:['Keshavagiri Temple','Chennakeshava Swamy Temple','Chennakesava Temple','Kesav Giri','Keshavagiri Mandapa']}),
  place('maidan','barkas-maidan','Barkas Maidan','Barkas · Playing ground and market',
    [177.65,972.42],27,-.66,.25,17,
    'The public ground sits beside Barkas Market Road. GHMC lists Barkas Ground among its football coaching venues.',{
      pin:[176.77,970],detailSpan:[79,166],clearTrees:[172.68,966.28,180.15,977.13],
      footprintIds:['5c572463-7adc-4fc4-a208-705ad329c4bc','9fee6ad5-9372-48e4-a0c6-a06586d4df5d'],footprintHeights:[.74,.52],
      aliases:['Barkas Play Ground','Barkas Ground','Barkas Market Road','Barkas Football Ground']}),
  place('dargah','peeli-dargah','Peeli Dargah','Salala Barkas · Shrine',
    [143.32,1016.5],14,-.70,.97,8,
    'The shrine of Hazrat Aashiq-e-Khwaja stands just off Srisailam Highway in Salala. Its scalloped entrance leads from the shops into the shrine courtyard.',{
      pin:[143.50,1016.34],clearTrees:[141.02,1014.95,144.78,1017.86],
      footprintIds:['4f2a244a-0290-4902-87ef-dd9ff4513186','623ca539-2565-445c-bdac-f7203083b2ab'],
      footprintHeights:[.62,.39],aliases:['Dargah Hazrat Aashiq-e-Khwaja','Pili Dargah','Peeli Dargah Barkas','Peeli Dargah Salala']}),
  place('school','kv-crpf-barkas','Kendriya Vidyalaya CRPF Barkas','Barkas · School',
    [163.35,970.57],25,.82,1.08,13,
    'The Kendriya Vidyalaya campus pairs a courtyard school block with open sports grounds off the Srisailam Highway.',{
      pin:[167.57,971.14],clearTrees:[157.4,966.1,170.82,974.84],
      footprintIds:['0e6b6d67-3bca-4a3b-acbc-13dc95e0c912'],footprintHeights:[.95],
      aliases:['KV Barkas','KV CRPF Barkas','PM SHRI Kendriya Vidyalaya CRPF Barkas','Kendriya Vidyalaya Chandrayangutta']}),
  place('junction','chandrayangutta-crossroads','Chandrayangutta Crossroads','Chandrayangutta · Road interchange',
    [122.11,872.18],37,.47,.92,31,
    'The Inner Ring Road flyover crosses the approach to Barkas and Srisailam Highway. Chandrayangutta is the planned terminus of the Old City Metro extension.',{
      detailSpan:[90,176],labelSpan:150,importance:5,
      aliases:['Chandrayangutta Flyover','Chandrayangutta X Roads','Chandrayangutta Junction','Chandrayanagutta Crossroads']}),
  place('pedda','meerpet-pedda-cheruvu','Meerpet Pedda Cheruvu','Meerpet · Lake',
    [692.6,983.5],51,-.55,.16,43,
    'This is the Meerpet lake beside Lenin Nagar Road and Balaram Ghat. The road and embankment trace the north side of the tank.',{
      importance:5,detailSpan:[105,218],labelSpan:190,
      aliases:['Pedda Cheruvu Meerpet','Meerpet Cheruvu','Meerpet Talab','Lenin Nagar Lake','Balaram Ghat Lake']}),
  place('mantrala','mantrala-cheruvu','Mantrala Cheruvu','Meerpet · Lake',
    [616.7,899.7],48,.62,.16,36,
    'The tank sits between Meerpet Road and Shivaji Nagar. Its narrow eastern inlets and low banks help explain the neighbourhood’s flood exposure.',{
      importance:5,detailSpan:[100,208],labelSpan:181,
      aliases:['Mantrala Lake','Manthrala Cheruvu','Mantral Cheruvu','Meerpet Mantrala Cheruvu']}),
  place('chandana','chandana-cheruvu','Chandana Cheruvu','Jillelaguda · Lake',
    [625,768.45],44,-.76,.14,32,
    'Jillelaguda Road follows the north bank, and a narrow bund skirts the east side toward the lower neighbourhood streets.',{
      importance:5,detailSpan:[96,195],labelSpan:170,
      aliases:['Chandan Cheruvu','Chanda Cheruvu','Chandana Lake','Jillelaguda Cheruvu','Sanda Cheruvu']}),
  place('jillelaguda','jillelaguda-venkateswara-temple','Sri Venkateswara Swamy Temple','Jillelaguda · Temple',
    [651.26,805.95],16,1.12,1.45,8,
    'A brightly painted gopuram rises above the columned entrance. Yellow steps connect the hall to the temple court off Jillelaguda Road.',{
      pin:[651.18,805.95],clearTrees:[649.43,803.24,654.20,806.72],
      aliases:['Venkateshwara Swamy Temple Jillelaguda','Jillalguda Venkateswara Temple','Sri Venkateswara Swamy Devasthanam','Jillelaguda Temple']}),
];
