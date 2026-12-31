import type { CitySite } from './city-site-places';
import plan from './bazaar-row-plan.json';

type Row = keyof typeof plan;
export type BazaarRowKey = `bazaar-row:${Row}`;

// Addresses and front doors, checked against the surveyed lane network.
// https://www.medicineindia.org/pharmacy-chemist-drugstore-details/52573/new-surya-medical-hall
// https://www.bharatibiz.com/en/babulal-prakashnarayan-099665-04222
// https://www.waze.com/live-map/directions/in/ts/sc/mansi-fashions?to=place.ChIJufWoGxuayzsRJypCIqjRKeg
// https://www.textileinfomedia.com/m-s-tamanna-suits-and-sarees-hyderabad
// https://www.district.in/dining/hyderabad/new-santosh-dhaba-mg-road-secunderabad
// Magicpin store IDs for the other address checks (Hyderabad):
// 1910410, 19b1288, 6ba260, 6b5ab8, 9a8565, 19b73a0, 1a95b56.
// Market names apply to the lane, not to the individual traders along it.
type Listing = [string,string,string,string,string[]];
const listings:Partial<Record<Row,Listing>>={
  'blouse-world':['blouse-world-secunderabad','Blouse World','General Bazaar · Clothing',
    'This Secunderabad shop specialises in ready-made blouses, including designs with mirror work and maggam embroidery.',['Blouse World Secunderabad','New Blouse World']],
  shyam:['shree-shyam-sarees-vatika','Shree Shyam Sarees Vatika','General Bazaar · Sarees',
    'The saree shop is in Kandoji Bazar, among the narrow shopping lanes east of MG Road.',['Shree Shyam Sarees']],
  tamanna:['tamanna-suits-and-sarees','Tamanna Suits and Sarees','General Bazaar · Clothing',
    'The shop at 3-4-440 in General Bazaar sells stitched suits and sarees near the Jagannath temple.',['Tamanna Suits & Sarees']],
  uma:['uma-maheshwari-sarees','Uma Maheshwari Sarees','Tobacco Bazaar · Sarees',
    'The saree shop is in the fabric trading lanes between General Bazaar and Tobacco Bazaar.',['Uma Maheshwari']],
  mansi:['mansi-fashions-secunderabad','Mansi Fashions','Tobacco Bazaar · Clothing',
    'This wholesale clothing shop is near the MG Road end of Tobacco Bazaar.',['Mansi Fashions Tobacco Bazar']],
  snd:['snd-textiles-secunderabad','S.N.D. Textiles','Tobacco Bazaar · Textiles',
    'The textile shop is at 3-4-396 to 398/1 in Tobacco Bazaar.',['SND Textiles','Sri Nagadevatha Textiles']],
  tobacco:['tobacco-bazaar','Tobacco Bazaar','Secunderabad · Wholesale market',
    'Cloth wholesalers fill the lanes behind Ujjaini Mahakali Temple. Bales of fabric pass through narrow shop doors here.',['Tobacco Bazar','Tobacco Bazaar Cloth Market']],
  babulal:['babulal-prakashnarayan','Babulal Prakashnarayan','Tobacco Bazaar · Textiles',
    'The narrow five-storey building at 3-4-77 is just behind Mahankali Street, close to the temple.',['Babulal Prakash Narayan']],
  surya:['new-surya-medical-hall','New Surya Medical Hall','Subhash Road · Pharmacy',
    'The pharmacy at 2-1-123 is in the lane opposite the old Ramgopalpet police station.',['Surya Medicals','New Surya Medicals']],
  haneef:['haneef-brothers-suits','Haneef Brothers Suits','Pan Bazaar · Clothing',
    'At 2-2-45 on Pan Bazar Road, the shop supplies kurtis, suit sets and sarees to other retailers.',['Haneef’s Suits','Haneef Brothers Pan Bazar']],
  athidi:['athidi-pure-veg','Athidi Pure Veg','Pan Bazaar · Restaurant',
    'This vegetarian restaurant stands on the MG Road side of Pan Bazaar, near the Jain temple.',['Shree Athidi Pure Veg','Athidi Pure Veg Restaurant']],
  santosh:['new-santosh-dhaba-pan-bazar','New Santosh Dhaba','Pan Bazaar · Restaurant',
    'The restaurant opposite Jain Mandir in Pan Bazaar serves vegetarian North Indian and Chinese dishes.',['Santosh Dhaba Pan Bazaar']],
  jewel:['jewel-centre-secunderabad','Jewel Centre','Subhash Road · Jewellery',
    'The shopping block opposite Jail Khana on Subhash Road includes Vimal Financiers & Jewellers.',['Jewel Center','Vimal Gold Loans','Vimal Financiers and Jewellers']],
  pot:['pot-market','Pot Market','Secunderabad · Jewellery market',
    'Gold and silver traders share these narrow lanes east of Rashtrapathi Road. Small jewellery counters line both sides of the street.',['Pot Market Secunderabad','Pot Market Jewellers']],
};

// The camera looks down the lane to clear shop roofs across the passage.
const laneViews:Partial<Record<Row,number>>={
  'blouse-world':-.19,uma:-.86,mansi:-.14,snd:2.23,tobacco:-.25,
  surya:.42,haneef:-1.85,jewel:.78,pot:.35,santosh:-2.83,
};
export const bazaarRowSites:CitySite[]=(Object.keys(plan) as Row[]).map(row=>{
  const parts=plan[row],{p,front,h}=parts[0];
  const [x,z]=p[front],[u,v]=p[(front+1)%p.length];
  const sign=Math.sign(p.reduce((sum,[a,b],i)=>{
    const [c,d]=p[(i+1)%p.length];
    return sum+a*d-b*c;
  },0));
  const angle=Math.atan2((v-z)*sign,(x-u)*sign);
  const center:[number,number]=[(x+u)/2-.16*Math.sin(angle),(z+v)/2-.16*Math.cos(angle)];
  const radius=Math.max(...parts.flatMap(part=>part.p.map(([a,b])=>Math.hypot(a-center[0],b-center[1]))))+.55;
  const [id,name,category,fact,aliases]=listings[row]??[`bazaar-row-${row}`,'','Secunderabad · Street frontage','',[]];
  const market=row==='pot'||row==='tobacco';
  return {key:`bazaar-row:${row}`,id,name,category,fact,aliases,center,angle:laneViews[row]??angle,
    lift:h+.06,radius,span:market||row==='jewel'?9:Math.max(4.8,Math.min(8,parts[0].p.length*.86)),
    importance:market?3:name?2:0,labelSpan:market?96:name?40:0,detailSpan:[44,84],
    footprintIds:parts.map(b=>b.id),footprintHeights:parts.map(b=>b.h)};
});
