import { unproject } from './geo.mjs';
import type { MapPoint } from './transit-data';

// Registered to the park visitor map, satellite paths, and the Central Zoo Authority layout.
export const zooStation:MapPoint=[-165.35,604.47];
export const retiredZooAviaryFootprints=[
  'f66f7ed0-59e7-4d1d-9cd7-13dcff21c077',
  '6fc5caa5-ef62-43be-af55-0c93ef42c571',
  'aa7f59b4-a850-4f77-b5ce-cec5691e7c03',
  '7b26221c-6ce7-47bc-8c0d-2d968aa14875',
  'dd096c9f-a018-4da6-adc8-b9d97374d63a',
];
export const zooExhibits={
  'toy-train':['Zoo Toy Train',zooStation,30,'The miniature railway departs near the circular garden.', ['Toy train station','Zoo miniature railway']],
  'lion-safari':['Lion Safari',[-256.90,591.00],43,'The lion safari surrounds a drive-through track in the western grounds.'],
  'tiger-safari':['Tiger Safari',[-271.02,574.08],43,'The tiger safari is north of the lion safari, on the far side of the park.'],
  'bear-safari':['Bear Safari',[-225.99,588.44],24,'This safari area sits between the western habitats and the zoo’s northern path.'],
  'gaur':['Gaur Enclosure',[-222.13,590.54],17,'This is the wild cattle area east of the bear safari.', ['Wild buffalo','Bison Safari']],
  'safari-point':['Safari Point',[-244.79,612.71],25,'The safari pickup point sits beside the western end of Singos Tank.'],
  'elephant-odyssey':['Elephant Odyssey',[-200.51,642.43],29,'The elephant grounds sit close to Mir Alam Tank on the southern loop.', ['Elephant Park','Zoo elephants']],
  'deer':['Deer Park',[-192.86,625.28],24,'An open grazing enclosure on the southern visitor loop.'],
  'deer-land':['Deer Land',[-196.90,567.16],23,'The northern hoofstock grounds are near the giraffe enclosure.'],
  'giraffe':['Giraffe Enclosure',[-181.39,567.73],25,'The giraffe paddock is along the northern visitor path.', ['Zoo giraffes']],
  'rhino':['Rhinoceros',[-206.11,598.79],19,'The rhinoceros yard adjoins the hippo grounds north of Singos Tank.', ['Rhino Enclosure']],
  'hippo':['Hippopotamus Pool',[-208.52,601.28],18,'The hippo enclosure includes a pool beside its dry yard.'],
  'lion-complex':['Lion Complex',[-197.34,601.04],17,'The moated lion enclosure is just north of the viewpoint bridge.'],
  'leopard':['Leopard Enclosure',[-201.74,604.60],15,'The leopard enclosure is on the north bank near the lion complex.'],
  'bengal-tiger':['Bengal Tiger',[-184.17,614.19],19,'This tiger habitat sits on the central carnivore loop.'],
  'white-tiger':['White Tiger',[-175.65,621.17],21,'The wooded white tiger enclosure is west of Butterfly Park.'],
  'canines':['Canine Complex',[-191.48,617.71],14,'These smaller carnivore yards adjoin the hyena enclosure.'],
  'hyena':['Hyena Enclosure',[-192.12,618.49],11,'The hyena yard sits just north of the southern Deer Park.'],
  'bears-bay':['Bears Bay',[-186.27,579.49],19,'The bear enclosures are inland from the northern path.', ['Bears Section']],
  'primates':['Primate Park',[-159.41,628.74],26,'The primate grounds occupy a loop in the southeastern part of the zoo.'],
  'butterflies':['Butterfly Park',[-170.66,622.61],20,'The butterfly garden sits between the wetlands and the primate loop.'],
  'wetland':['Wetland Habitat',[-169.18,617.05],17,'Planting and shallow water form the wetland habitat near Butterfly Park.'],
  'aviary':['Exotic Aviary',[-163.97,586.55],24,'The elongated aviary lies north of Parrot World.'],
  'parrots':['Parrot World',[-163.87,593.00],17,'The parrot enclosures are grouped near the central visitor garden.'],
  'raptors':['Eagles and Hawks',[-166.42,559.83],17,'The birds-of-prey enclosures sit near the northern perimeter.'],
  'sparrows':['House Sparrow Aviary',[-182.13,585.88],13,'The sparrow enclosure is close to the flightless-bird paddocks.'],
  'rhea':['Rhea Enclosure',[-184.04,589.11],14,'Rheas are flightless birds native to South America.', ['Rhea Americana']],
  'ostrich':['Ostrich Enclosure',[-192.64,586.90],15,'The ostrich paddock is west of the rhea enclosure.'],
  'pheasants':['Pheasant Enclosures',[-193.15,632.40],16,'The pheasant pens sit on the southern loop near Deer Park.'],
  'otters':['Otter Complex',[-158.12,591.96],15,'The otter habitat sits between the central garden and Reptile Row.'],
  'reptiles':['Reptile House',[-139.23,563.06],22,'The reptile displays sit at the northeastern end of the park.'],
  'crocodiles':['Crocodile Enclosures',[-147.83,559.27],17,'The crocodile pools are west of the main reptile house.'],
  'nocturnal':['Nocturnal Animals House',[-146.56,577.97],22,'Indoor displays use a reversed light cycle to show nocturnal animals while visitors are there.'],
  'aquarium':['Zoo Aquarium',[-151.44,608.14],18,'The aquarium sits just southwest of the park entrance.', ["Fish's World"]],
  'museum':['Natural History Museum',[-154.31,596.01],18,'The museum is on the east side of the central visitor gardens.'],
  'dinosaur-park':['Dinosaur Park',[-168.86,635.53],21,'Prehistoric animal sculptures are set along the southern visitor path.', ['Jurassic Park']],
  'singos-tank':['Singos Tank',[-224.25,612.3],37,'A lake within the zoo grounds, east of the safari pickup point.', ['Singos Lake','Zoo lake']],
  'viewpoint-bridge':['View Point Bridge',[-193.50,611.15],16,'The bridge is on the walk between the lion complex and the southern carnivore enclosures.'],
} satisfies Record<string,[name:string,at:MapPoint,span:number,fact:string,aliases?:string[]]>;

export type ZooExhibit = keyof typeof zooExhibits;
export const zooPlaces=Object.entries(zooExhibits).map(([key,[name,at,span,fact,aliases]])=>{
  const [lon,lat]=unproject(...at);
  return {id:'zoo-'+key,name,lon,lat,span,fact,aliases,category:'Nehru Zoo',description:''};
});

export type ZooSpecies='lion'|'tiger'|'white-tiger'|'bear'|'deer'|'elephant'|'giraffe'|'rhino'|'hippo'
  |'leopard'|'gaur'|'hyena'|'monkey'|'otter'|'crocodile'|'ostrich'|'rhea'|'waterbird';
export type ZooHabitat = {
  key:ZooExhibit; at:MapPoint; rx:number; rz:number; angle:number;
  kind:'safari'|'paddock'|'moat'|'pool'|'primate'|'aviary'|'garden';
  species?:ZooSpecies; count?:number; outline?:MapPoint[];
};
const habitatPlans:(Omit<ZooHabitat,'at'>&{at?:MapPoint})[]=[
  {key:'tiger-safari',kind:'safari',rx:11.5,rz:8.7,angle:-.20,species:'tiger',count:3,
    outline:[[-288,577],[-282,565],[-275,560],[-265,561],[-257,566],[-253,573],[-257,580],[-264,583],[-275,583],[-283,586]]},
  {key:'lion-safari',kind:'safari',rx:10.9,rz:7.4,angle:.09,species:'lion',count:4,
    outline:[[-272,591],[-264,585],[-259,584],[-251,587],[-245,588],[-244,597],[-248,603],[-255,605],[-263,602],[-270,598]]},
  {key:'bear-safari',kind:'safari',rx:2.75,rz:3.4,angle:.22,species:'bear',count:2,
    outline:[[-229.9,584.9],[-226.7,583.7],[-224.0,585.4],[-224.05,589.2],[-224.9,592.1],[-227.85,592.5],[-230,588.2]]},
  {key:'gaur',kind:'paddock',rx:1.8,rz:2.8,angle:-.38,species:'gaur',count:3,
    outline:[[-223.6,586.15],[-220.7,587.1],[-219.2,591.3],[-220.65,594.5],[-223.9,593],[-223.7,589.1]]},
  {key:'elephant-odyssey',kind:'paddock',rx:6.25,rz:3.34,angle:.63,species:'elephant',count:3,
    outline:[[-207,641],[-202,638.2],[-196.4,637.9],[-191.8,639.4],[-193.3,644.8],[-199.5,648.3],[-205.7,647.9]]},
  {key:'deer',kind:'paddock',rx:3.85,rz:3.08,angle:-.28,species:'deer',count:7},
  {key:'deer-land',kind:'paddock',rx:5.7,rz:2.62,angle:-.20,species:'deer',count:5,
    outline:[[-202.15,565.14],[-199.42,564.13],[-194.03,564.76],[-191.32,566.34],[-191.80,570.21],[-196.13,570.37],[-201.52,568.73]]},
  // Esri World Imagery shows the east–west visitor trail between the north
  // paddock and the south grove. Keep the marker at the visitor approach.
  {key:'giraffe',kind:'paddock',at:[-181.38,566.12],rx:4.65,rz:1.55,angle:.03,species:'giraffe',count:3,
    outline:[[-186.02,566.02],[-184.78,564.94],[-178.19,564.70],[-176.67,566.25],[-177.18,567.48],[-181.30,567.52],[-185.40,567.59]]},
  {key:'rhino',kind:'paddock',rx:1.63,rz:1.39,angle:.38,species:'rhino',count:1,
    outline:[[-207.86,597.56],[-206.3,597.13],[-204.79,597.54],[-204.4,598.63],[-205.13,600.08],[-207.08,600.21],[-207.67,599.50]]},
  {key:'hippo',kind:'pool',rx:1.72,rz:1.38,angle:.47,species:'hippo',count:2},
  {key:'lion-complex',kind:'moat',rx:2.9,rz:2.08,angle:.56,species:'lion',count:2},
  {key:'leopard',kind:'moat',rx:2.02,rz:1.4,angle:-.39,species:'leopard',count:2},
  {key:'bengal-tiger',kind:'moat',rx:3.08,rz:2.96,angle:.19,species:'tiger',count:2},
  {key:'white-tiger',kind:'moat',rx:3.04,rz:2.2,angle:-.56,species:'white-tiger',count:2},
  {key:'canines',kind:'paddock',rx:1.26,rz:.83,angle:-.74,
    outline:[[-192,616.4],[-190.25,616.25],[-189.68,617.28],[-190.16,618.60],[-191.02,618.67],[-191.12,617.76],[-192.02,617.53]]},
  {key:'hyena',kind:'paddock',rx:.94,rz:.75,angle:-.82,species:'hyena',count:2,
    outline:[[-193.16,617.5],[-192.2,617.62],[-191.25,618.05],[-191.29,619.16],[-192.28,619.53],[-193.29,618.74]]},
  {key:'bears-bay',kind:'moat',rx:3.94,rz:2.68,angle:.13,species:'bear',count:2},
  {key:'primates',kind:'primate',rx:3.76,rz:3.38,angle:.68,species:'monkey',count:5},
  {key:'butterflies',kind:'garden',rx:1.97,rz:1.53,angle:-.23},
  {key:'wetland',kind:'pool',rx:2.93,rz:2.08,angle:-.24,species:'waterbird',count:4},
  {key:'aviary',kind:'aviary',rx:4.25,rz:1.22,angle:-1.06},
  {key:'parrots',kind:'aviary',rx:2.0,rz:.83,angle:-.73},
  {key:'raptors',kind:'aviary',rx:2.85,rz:1.15,angle:.17},
  {key:'sparrows',kind:'aviary',rx:1.78,rz:.85,angle:.04},
  {key:'rhea',kind:'paddock',rx:2.1,rz:1.46,angle:-.06,species:'rhea',count:3},
  {key:'ostrich',kind:'paddock',rx:2.74,rz:1.74,angle:-.13,species:'ostrich',count:3},
  {key:'pheasants',kind:'aviary',rx:2.48,rz:.96,angle:.30},
  {key:'otters',kind:'pool',rx:1.82,rz:1.61,angle:.13,species:'otter',count:3},
  {key:'crocodiles',kind:'pool',rx:2.9,rz:1.88,angle:-.19,species:'crocodile',count:3},
];

export const zooHabitats:ZooHabitat[]=habitatPlans.map(habitat=>({...habitat,at:habitat.at??zooExhibits[habitat.key][1]}));
