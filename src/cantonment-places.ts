import type { CitySite } from './city-site-places';
import footprints from './cantonment-footprints.json';

type Site = keyof typeof footprints | 'gunrock' | 'rythu';
export type CantonmentKey = `cantonment:${Site}`;
type Details = Omit<CitySite,'key'|'footprintIds'|'footprintHeights'>;

function place(key:Site,details:Details):CitySite {
  const geometry=key==='gunrock'||key==='rythu'?undefined:footprints[key];
  return {key:`cantonment:${key}`,...details,footprintIds:geometry?.ids??[],footprintHeights:geometry?.heights};
}

export const cantonmentSites:CitySite[]=[
  place('saints',{
    id:'all-saints-church-trimulgherry',name:'All Saints’ Church',category:'Trimulgherry · Heritage church',
    center:[540.62,-779.26],pin:[541.7,-779.37],span:23,angle:-2.32,lift:2.08,radius:14,importance:4,detailSpan:[82,178],labelSpan:218,
    clearTrees:[536.3,-781.78,545.5,-775.15],
    aliases:['All Saints Church Trimulgherry','CSI All Saints Church','All Saints Church Tirumalagiri'],
    fact:'Consecrated in 1860, this Gothic church has a rose window, a belfry and a stained-glass window depicting Christ carrying the cross.',
  }),
  place('jail',{
    id:'trimulgherry-jail',name:'Trimulgherry Jail',category:'Trimulgherry · Heritage site',
    center:[489.86,-727.75],span:23,angle:.81,lift:1.25,radius:11,importance:3,detailSpan:[70,147],labelSpan:174,
    clearTrees:[484.35,-732.36,495.4,-722.50],
    aliases:['Trimulgherry Military Reformatory','Tirumalagiri Jail','Trimulgherry Old Jail'],
    fact:'The former Military Reformatory is a surviving part of the nineteenth-century Trimulgherry entrenchment.',
  }),
  place('wesley',{
    id:'garrison-wesley-church',name:'Garrison Wesley Church',category:'Lal Bazaar · Heritage church',
    center:[529.02,-821.46],pin:[530.04,-821.55],span:18,angle:-2.21,lift:2.33,radius:12,importance:3,detailSpan:[67,139],labelSpan:160,
    clearTrees:[525.76,-823.22,532.3,-819.64],
    aliases:['CSI Garrison Wesley Church','Garrison Wesley Church Trimulgherry','Wesley Church Lal Bazar'],
    fact:'Its foundation stone was laid in 1853. The white Carpenter Gothic church has a tiled nave and a tall bell spire restored in 2026.',
  }),
  place('lal',{
    id:'lal-bazaar-market-trimulgherry',name:'Lal Bazaar Market',category:'Trimulgherry · Market streets',
    center:[506.5,-824.2],span:45,angle:.91,lift:.78,radius:25,importance:4,detailSpan:[90,180],labelSpan:205,
    aliases:['Lal Bazar Market','Lalbazar Market','Lal Bazaar Trimulgherry','Lal Bazaar Street'],
    fact:'This stretch of Lal Bazaar has long housed uniform shops, tailors and flower and produce sellers near Siddipet Road.',
  }),
  place('gunrock',{
    id:'gunrock-hill',name:'Gunrock Hill',category:'Trimulgherry · Granite outcrop',
    center:[416.1,-820.9],span:56,angle:2.15,lift:1.95,radius:33,importance:4,detailSpan:[141,309],labelSpan:285,
    clearTrees:[412.95,-823.64,417.2,-818.62],
    aliases:['Gun Rock Hill','Gunrock Water Tank','Gun Rock Reservoir','Gunrock Tank'],
    fact:'A stone reservoir with corner turrets stands on this granite ridge. Its fort-like silhouette is visible against the trees.',
  }),
  place('rythu',{
    id:'alwal-rythu-bazaar',name:'Alwal Rythu Bazaar',category:'Alwal · Farmers’ market',
    center:[534.3,-1128.25],span:42,angle:.59,lift:.82,radius:25,importance:4,detailSpan:[88,180],labelSpan:210,
    clearTrees:[531.98,-1131.9,535.21,-1126.65],
    aliases:['Alwal Raithu Bazar','Rythu Bazaar Alwal','Alwal Farmers Market','Alwal Flyover'],
    fact:'Farmers from villages north of Hyderabad sell fruit and vegetables here beside the railway and Siddipet Road.',
  }),
  place('school',{
    id:'st-michaels-school-old-alwal',name:'St. Michael’s School',category:'Old Alwal · School',
    center:[393.8,-1271.1],span:27,angle:.37,lift:1.56,radius:13,importance:3,detailSpan:[67,140],labelSpan:165,
    clearTrees:[389.28,-1273.47,396.93,-1267.7],
    aliases:['St Michaels School Alwal','St Michael’s School Ambedkar Nagar','St Michaels School Jonnabanda'],
    fact:'The Ambedkar Nagar campus has a pale classroom block with a blue roof and sports facilities off Jonnabanda Road.',
  }),
  place('karkhana',{
    id:'karkhana-temple-arch',name:'Karkhana Temple Arch',category:'Karkhana · Market street',
    center:[377.16,-614.85],pin:[374.9,-613.45],span:36,angle:-2.563,lift:.97,radius:23,importance:3,detailSpan:[78,157],labelSpan:179,
    aliases:['Karkhana Temple Arch Bus Stop','Karkhana Kaman','Vikrampuri Shops','Karkhana Market'],
    fact:'Karkhana Temple Arch is a bus stop on the corridor between Vikrampuri, Trimulgherry and Alwal. The nearby shopfronts open onto Rajiv Rahadari.',
  }),
  place('club',{
    id:'secunderabad-club',name:'Secunderabad Club',category:'Picket · Heritage clubhouse',
    center:[347.4,-529.56],span:37,angle:-2.113,lift:1.67,radius:22,importance:4,detailSpan:[88,181],labelSpan:213,
    clearTrees:[343.45,-533.03,351.73,-524.2],
    aliases:['Secunderabad Club Picket','Secunderabad Club Wellington Road','Picket Club'],
    fact:'The club traces its origins to 1878. Studio One reconstructed the heritage main building, including its entrance portico and verandas, after the 2022 fire.',
  }),
];

