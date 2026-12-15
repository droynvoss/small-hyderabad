import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import ownership from './commercial-footprints.json';

export type Street = keyof typeof ownership;
export type StreetKey = `trading:${Street}`;
type Listing = [Street,string,string,string,MapPoint,number,number,number,string,string[]];

const listings:Listing[]=[
  ['CTC','chenoy-trade-centre','Chenoy Trade Centre','Park Lane · Electronics market',[261.97,-395.5],14,1.35,2.3,
    'Computer dealers, component counters and repair workshops share the arcades of CTC. Look for the long shop galleries facing Park Lane.',['CTC','Chenoy Trade Centre (CTC)','Chenoy Trade Center']],
  ['Minerva','minerva-complex','Minerva Complex','Secunderabad · Shopping complex',[245.14,-412.75],14,-.34,2.19,
    'A long row of shops wraps around the corner east of Paradise, with offices above the covered pavement.',['Park Lane','Parklane','Minerva Commercial Complex']],
  ['General','general-bazaar','General Bazaar','Secunderabad · Textile market',[268.53,-372.08],14,-.78,1.2,
    'Narrow lanes between the cloth shops fill with shoppers choosing fabric, bangles and wedding accessories.',['General Bazar','General Bazaar Market']],
  ['Depots','ranigunj-bus-depots','Ranigunj Bus Depots','Ranigunj · Bus depot',[227.4,-301.6],24,-.62,1,
    'The triangular yard holds rows of city buses beside the long workshop roof. The model shows the active yard and the adjoining second depot, proposed for revival.',['Raniganj','Ranigunj 1','Ranigunj 2','TGSRTC Bus Depot , Ranigunj - 1','TGSRTC Bus Depot , Ranigunj - 2']],
  ['Clearing','sd-road-clearing','','',[302.46,-395.05],13,2.75,.4,'',[]],
  ['Bible','bible-house','Bible House','Secunderabad · Publishing house',[290.32,-282.24],13,-2.34,1.75,
    'The Bible Society of India opened its new building here in December 2022. The Secunderabad landmark gives the junction its name.',['Bible Society of India','Bible House Junction']],
  ['Jagdish','jagdish-market','Jagdish Market','Abids · Mobile phone market',[106.07,147.73],13,-2.94,1.18,
    'Phone shops and repair counters occupy a compact grid of lanes off Abids Road. The smallest stalls specialise in accessories and replacement parts.',['Jagadish Market','Jagdish Mobile Market']],
  ['INOX','maheshwari-parmeshwari-mall','Maheshwari Parmeshwari Mall','Kachiguda · Cinema and shopping mall',[249.24,161.53],14,2.89,3.26,
    'The twin cinema names live on at the mall on Kachiguda Station Road. INOX occupies the upper floors above the shops.',['Maheshwari Parmeshwari','INOX Kachiguda','Maheshwari Parameshwari Mall']],
  ['Ramkote','ramkote-bike-market','Ramkote Bike Market','Ramkote · Motorcycle dealers',[222.12,166.805],13,-1.94,.76,
    'Second-hand motorcycle dealers line Ramkote Road. Look through the shopfronts for display bikes, repair stands and shelves of spare parts.',['Ram Koti','Ramkoti Bike Bazaar','Ramkote Second Hand Bikes']],
  ['Paradise','paradise-crossroads','Paradise Crossroads','Secunderabad · Commercial district',[234.6,-410.8],18,.35,1,
    'The junction takes its name from the famous café. Small shops and takeaway counters line the streets leading to the restaurant.',['Paradise Junction']],
  ['Sultan','sultan-bazaar-market','Sultan Bazaar','Koti · Shopping street',[208.41,184.11],16,.57,1,
    'Colourful cloth, dress materials and accessories hang under the projecting awnings along this shopping street.',['Sultan Bazar','Sultan Bazaar Market']],
  ['RTC','rtc-cross-roads','RTC Cross Roads','Chikkadpally · Cinema district',[341.89,-23.63],18,-.58,1.26,
    'Film posters, refreshment counters and ticket queues spill out from the cinema district around the junction.',['RTC X Roads','RTC X Road','RTC Crossroads']],
];
export const tradingSites:CitySite[]=listings.map(([district,id,name,category,center,span,angle,lift,fact,aliases])=>({
  id,key:`trading:${district}`,name,category,center,span,angle,lift,fact,aliases,
  radius:district==='Depots'?16:10,detailSpan:[66,124],importance:district==='Clearing'?0:3,
  labelSpan:district==='Clearing'?0:district==='Depots'?145:95,footprintIds:ownership[district],
}));
