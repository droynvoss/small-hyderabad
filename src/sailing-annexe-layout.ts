import type { CitySite } from './city-site-places';
import type { Road } from './region';
import type { MapPoint } from './transit-data';

type SurveyedBuilding={id:string;h:number;outline:MapPoint[]};

// Footprints from the map survey, cross-checked against aerial imagery. The
// northern launch pavement was imported as buildings and is rebuilt at grade.
export const sailingBuildings={
  club:{id:'997b5a06-8086-403b-8d3d-fc4b37dad675',h:1.16,outline:[[217.42,-232.89],[214.07,-233.91],[213.34,-231.53],[216.69,-230.51]]},
  lawnPavilion:{id:'9f8307a0-18a2-456f-a7be-ce6da3ae0733',h:0.62,outline:[[209.28,-232.44],[210.46,-231.22],[211.78,-232.47],[209.41,-234.95],[208.48,-234.07],[209.68,-232.82]]},
  hall:{id:'e7b818f7-2139-4df0-bb45-5bcd09c20e2e',h:0.8,outline:[[208.7,-236.88],[211.27,-234.76],[213.08,-236.98],[210.51,-239.1]]},
  gardenBlock:{id:'0171dace-6fff-423a-bc69-7ec1efe5d440',h:0.69,outline:[[212.06,-241.33],[211.43,-241.3],[211.5,-239.95],[212.18,-239.99],[212.2,-239.54],[213.48,-239.61],[213.45,-240.16],[214.21,-240.2],[214.14,-241.47],[213.22,-241.42],[213.19,-242.05],[212.03,-241.99]]},
  gardenAnnex:{id:'9416a665-6cc8-42cc-a111-be198ba3ce04',h:0.27,outline:[[211.4,-238.37],[211.94,-239.02],[211.05,-239.75],[210.51,-239.1]]},
  glazedPavilion:{id:'d5ecb9a3-d651-4dd4-94cd-c6514c278734',h:0.48,outline:[[205.57,-234.19],[204.52,-235.62],[204.03,-235.27],[205.08,-233.83]]},
  slipHouse:{id:'d6e770d3-2b62-4baa-a852-4d063c80d825',h:0.43,outline:[[215.03,-226.63],[215.64,-227.8],[214.48,-228.42],[213.87,-227.25]]},
  headlandShelter:{id:'a1576916-4da5-464f-8355-e8d4116a5d61',h:0.32,outline:[[199.23,-239.31],[199.2,-238.23],[200.57,-238.2],[200.59,-239.28]]},
  headlandShed:{id:'418be261-2bcf-43fb-b656-d25115fc6b4f',h:0.26,outline:[[202.75,-239.2],[201.1,-239.28],[201.07,-238.56],[202.71,-238.48]]},
  headlandStore:{id:'3a46452a-b518-49c4-90f2-173881dd239f',h:0.35,outline:[[201,-237.09],[202.94,-237.06],[202.96,-238.01],[201.02,-238.05]]},
  gardenStore:{id:'58323eb6-8f83-407e-b33f-a00348646dc7',h:0.38,outline:[[205.69,-238.71],[206.75,-238.55],[206.89,-239.49],[206.21,-239.59],[206.12,-239.01],[205.74,-239.07]]},
  entryBooth:{id:'e3b2693b-8212-4f0c-aec3-a547f6604806',h:0.27,outline:[[224.58,-227.24],[225.37,-227.34],[225.31,-227.9],[224.51,-227.81]]},
  gateCanopy:{id:'d0e15601-990a-4463-be2a-d8acac3cae2f',h:0.25,outline:[[223.27,-226.91],[224.53,-227.25],[224.43,-227.67],[223.16,-227.34]]},
  kitchen:{id:'f6a13b32-499c-4713-9694-8ca95a588024',h:0.3,outline:[[216.96,-233.48],[217.11,-233.86],[216.01,-234.3],[215.86,-233.92]]},
  kitchenLink:{id:'e02a2240-c93b-409e-827b-090ef7ffed92',h:0.26,outline:[[215.86,-234],[216.01,-234.42],[215.36,-234.65],[215.21,-234.24]]},
  serviceRoom:{id:'5b7adc4d-a2b0-4780-96bf-fff9c395767a',h:0.3,outline:[[214.32,-234.25],[214.68,-234.14],[214.9,-234.86],[214.54,-234.97]]},
  approachHouse:{id:'0df69abc-0ee8-4420-8107-d2091fed0414',h:0.82,outline:[[222.05,-230.31],[221.7,-229.17],[222.85,-228.81],[223.21,-229.95]]},
  approachUtility:{id:'e2957018-7ffd-4c5f-81d0-e1084ffaa45c',h:0.37,outline:[[224.9,-230.14],[226.49,-230.18],[226.44,-232.26],[225.1,-232.23],[225.12,-231.43],[224.27,-231.41],[224.28,-230.81],[224.88,-230.82]]},
  northSlip:{id:'d8562c59-63d3-4203-aa94-c936fd40a660',h:0.04,outline:[[208.09,-242.24],[210.08,-247.27],[208.05,-248.07],[206.07,-243.03]]},
  northYard:{id:'78edc78b-8b8e-4d60-86f2-991e21243555',h:0.04,outline:[[207.88,-242.14],[205.07,-243.47],[203.96,-241.13],[206.77,-239.8]]},
  waterfrontPump:{id:'5a133292-89ac-4bb9-bc11-e1c5bb5cee24',h:0.27,outline:[[222.09,-224.19],[222.9,-224.44],[222.8,-224.79],[221.98,-224.54]]},
  waterfrontKiosk:{id:'5f5505f0-0516-4e4d-9a23-840351019bd8',h:0.23,outline:[[222.28,-225.8],[222.64,-225.88],[222.58,-226.15],[222.22,-226.07]]},
} satisfies Record<string,SurveyedBuilding>;

const footprints=Object.values(sailingBuildings);
export const sailingAnnexeSite:CitySite={
  key:'infra:sailing-annexe',id:'secunderabad-sailing-club',name:'Secunderabad Sailing Club',
  category:'Tank Bund · Sailing annexe',center:[213.9,-233.6],pin:[215.5,-232.1],
  span:54,angle:-1.23,polar:.92,lift:1.14,radius:44,importance:4,
  labelSpan:158,detailSpan:[112,174],clearTrees:[197.7,-248.2,228.8,-221.1],
  aliases:['Secunderabad Club Sailing Annexe','Sailing Annexe','Sailing Annex','Secunderabad Sailing Club Tank Bund'],
  fact:'The Secunderabad Club’s Sailing Annexe sits on the east bank of Hussain Sagar. Its grounds overlook the water where the club hosts youth dinghy regattas.',
  footprintIds:footprints.map(building=>building.id),
  footprintHeights:footprints.map(building=>building.h),
};

export const clubArrival:MapPoint[]=[
  [225.76,-227.46],[224.77,-227.20],[223.04,-226.69],[222.15,-226.66],
  [221.16,-226.96],[219.59,-227.74],[219.34,-228.40],[218.34,-229.90],
  [217.37,-230.56],[216.33,-230.06],[215.15,-230.35],[214.11,-230.86],
];
export const launchArm:MapPoint[]=[
  [209.62,-228.98],[208.52,-228.06],[207.54,-226.91],[206.62,-226.02],
  [205.56,-224.90],[205.06,-222.99],[205.31,-221.18],
];

export const northernPier:MapPoint[]=[[205.05,-242.45],[204.23,-243.30],[202.40,-245.10]];
export const sailingBerths:MapPoint[]=[[206.84,-225.68],[207.05,-226.00],[207.26,-226.28]];

// Offset the two practice courses from each other, the island-side ferries
// and the breakwater. Controls and geometry share these positions.
export const sailingCourses:MapPoint[][]=[
  [[208.80,-223.1],[214.8,-221.92],[220.1,-220.18],[218.63,-214.71],[210.37,-211.03],
    [203.40,-213.53],[202.56,-217.22],[206.79,-218.78]],
  [[194.21,-240.40],[199.07,-243.37],[198.49,-248.17],[192.39,-249.62],
    [186.05,-246.91],[185.2,-240.25],[187.2,-234.82],[192.53,-232.81],[195.61,-236.05]],
];

export function replacesSailingApproach(road:Road){
  const [x,z]=road.p[0]??[];
  return !road.y&&((road.k==='service'&&x===225.81&&z===-227.38)
    ||(road.k==='residential'&&x===225.93&&z===-227.88));
}
