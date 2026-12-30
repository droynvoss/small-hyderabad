import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import pins from './trimulgherry-pins.json';

// OSM named storefronts and Esri World Imagery. Branch checks include
// stores.bata.com, store.reliancedigital.in, centers.aakash.ac.in,
// petrolpump.hpretail.in and locator.iocl.com (MBR Fuel Point).
type Place=Exclude<keyof typeof pins,'heights'>;
type Note=[string,string,string,string];
const notes:Record<Place,Note>={
  croma:['croma-karkhana','Croma, Karkhana','Karkhana · Electronics','The electronics showroom shares the main road with the Purple Leaf hotel.'],
  bata:['bata-vikrampuri','Bata, Vikrampuri','Vikrampuri · Footwear','A shoe shop on the stretch of Rajiv Rahadari that leads north to Karkhana.'],
  kfc:['kfc-vikrampuri','KFC, Vikrampuri','Vikrampuri · Fast food','The restaurant is on the eastern side of the main road, north of Bata.'],
  digital:['reliance-digital-vikrampuri','Reliance Digital, Vikrampuri','Vikrampuri · Electronics','The R&D Colony showroom faces the divided road through Vikrampuri.'],
  ratna:['ratnadeep-vikrampuri','Ratnadeep, Vikrampuri','Vikrampuri · Supermarket','The grocery store is south of Reliance Digital on the same side of the road.'],
  hdfc:['hdfc-vikrampuri','HDFC Bank, Vikrampuri','Vikrampuri · Banking','This branch sits opposite the shopping strip in Vikrampuri.'],
  axis:['axis-vikrampuri','Axis Bank, Vikrampuri','Vikrampuri · Banking','The branch is on the run of shops between Bata and Reliance Digital.'],
  medplus:['medplus-kakaguda','MedPlus, Kakaguda','Kakaguda · Pharmacy','The pharmacy faces the road towards West Marredpally.'],
  apollo:['apollo-kakaguda','Apollo Pharmacy, Kakaguda','Kakaguda · Pharmacy','This neighbourhood pharmacy is east of the main Vikrampuri junction.'],
  purple:['purple-leaf-karkhana','The Purple Leaf Hotels','Karkhana · Hotel','The hotel stands along the shopping strip opposite the police station road.'],
  vijaya:['vijaya-karkhana','Vijaya Diagnostic Centre, Karkhana','Karkhana · Diagnostics','The diagnostic centre is opposite the larger retail buildings on Karkhana Road.'],
  ghanshyam:['ghanshyam-karkhana','Ghanshyam Super Market, Karkhana','Karkhana · Groceries','A neighbourhood grocery store on the approach to the Karkhana shopping strip.'],
  trends:['trends-karkhana','Trends, Karkhana','Karkhana · Clothing','The clothing store is on the bend north of the Karkhana market.'],
  mcd:['mcdonalds-karkhana','McDonald’s, Karkhana','Karkhana · Fast food','The restaurant sits beside the clothing outlets near the main road bend.'],
  eye:['titan-eye-karkhana','Titan Eye+, Karkhana','Karkhana · Optician','The eyewear showroom looks across the divided road towards Trends.'],
  icici:['icici-karkhana','ICICI Bank, Karkhana','Karkhana · Banking','The bank is on the western side of Karkhana Road, south of the bend.'],
  dominos:['dominos-trimulgherry','Domino’s Pizza, Trimulgherry','Trimulgherry · Pizza','The pizzeria is on the road between Karkhana and Trimulgherry crossroads.'],
  aakash:['aakash-trimulgherry','Aakash Institute, Trimulgherry','Trimulgherry · Education','The coaching centre on the way to Lal Bazaar prepares students for engineering and medical entrance exams.'],
  medical:['tirumala-medical-lal-bazaar','Tirumala Medical Hall','Lal Bazaar · Pharmacy','An independent medical shop on the south approach to Lal Bazaar.'],
  lalapollo:['apollo-lal-bazaar','Apollo Pharmacy, Lal Bazaar','Lal Bazaar · Pharmacy','This branch is a few doors south of Tirumala Medical Hall.'],
  phc:['uphc-trimulgherry','Urban Primary Health Centre, Trimulgherry','Lal Bazaar · Clinic','The neighbourhood health centre sits off the main Lal Bazaar shopping street.'],
  more:['more-trimulgherry','More Supermarket, Trimulgherry','Trimulgherry · Supermarket','A grocery store on the road southwest of the lake.'],
  hp:['hp-karkhana','HP Petrol Pump, Karkhana Road','Karkhana · Fuel station','A short inlet and outlet connect the pump to the northbound carriageway.'],
  mbr:['mbr-fuel-kanajiguda','IndianOil, MBR Fuel Point','Kanajiguda · Fuel station','MBR Fuel Point serves the road north from Trimulgherry into Kanajiguda.'],
  vas:['neel-rekha-kalyan','Neel Rekha Kalyan Apartments','Trimulgherry · Apartments','The apartment building shares a residential street with Dwarakamayee Apartments.'],
  dwaraka:['dwarakamayee-trimulgherry','Dwarakamayee Apartments','Trimulgherry · Apartments','A residential block on the back road east of the Karkhana shopping strip.'],
};
export type TrimulgherryKey=`trimulgherry:${keyof typeof pins}`;
export const trimulgherrySites:CitySite[]=(Object.keys(notes) as Place[]).map((key):CitySite=>{
  const [id,name,category,fact]=notes[key];
  const [footprint,center,angle,h]=pins[key] as [string,MapPoint,number,number];
  return {key:`trimulgherry:${key}`,id,name,category,fact,center,angle,span:8.6,radius:5,importance:2,
    lift:h+.12,detailSpan:[58,101],labelSpan:71,labelRequiresModel:true,footprintIds:[footprint],footprintHeights:[h]};
});
trimulgherrySites.push({key:'trimulgherry:heights',id:'manasarovar-heights',name:'Manasarovar Heights',
  aliases:['Mansarovar Heights','Manasarovar Heights Trimulgherry'],category:'Trimulgherry · Apartments',
  fact:'Two long rows of apartments enclose a central garden and swimming pool west of Trimulgherry Lake.',
  center:[296.3,-837.65],angle:1.312,span:24,radius:10,lift:2.04,importance:3,detailSpan:[86,146],labelSpan:132,
  footprintIds:pins.heights,clearTrees:[289.6,-842.4,303.7,-834]});
