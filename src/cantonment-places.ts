import {aocCircle} from './marredpally-places';
import type { CitySite } from './city-site-places';
import footprints from './cantonment-footprints.json';

type Site = keyof typeof footprints | 'gunrock' | 'rythu';
export type CantonmentKey = `cantonment:${Site}`;
export type AocKey = 'aoc:chowk'|'aoc:swimming-pool'|'aoc:faith'|'aoc:athletics';
type Details = Omit<CitySite,'key'|'footprintIds'|'footprintHeights'>;

function place(key:Site,details:Details):CitySite {
  const geometry=key==='gunrock'||key==='rythu'?undefined:footprints[key];
  return {key:`cantonment:${key}`,...details,footprintIds:geometry?.ids??[],footprintHeights:geometry?.heights};
}

export const cantonmentSites:CitySite[]=[
  {
    key:'aoc:chowk',id:'aoc-chowk',name:'AOC Chowk',category:'Secunderabad Cantonment · Junction',
    center:aocCircle,span:28,angle:1.07,polar:.96,lift:.34,radius:22,importance:3,
    detailSpan:[57,142],labelSpan:133,clearTrees:[521.4,-611.0,537.1,-592.0],
    aliases:['AOC Centre Chowk','AOC Circle','AOC Center Circle','Wellington Road','Vikram Batra Marg'],
    fact:'The red AOC Centre sign stands in the roundabout’s fountain basin. Roadside arches hold portrait panels. The road toward Picket was renamed Vikram Batra Marg in 2026.',
    footprintIds:['573a942e-bf6a-4977-8a0d-7f28f6890bdd','8f6a16c9-273e-471e-b8e1-381b16068359',
      '39e1a407-9a18-4ba8-a46d-21f1e3d974fe','83b150f3-b84f-4fd6-a0fe-79d185a6d440','34a21826-6f3c-4138-8891-88911c47dbab'],
  },
  {
    key:'aoc:swimming-pool',id:'aoc-swimming-pool',name:'AOC Swimming Pool',category:'Secunderabad Cantonment · Sports',
    center:[542.4,-608.6],pin:[542.9,-609.05],span:21,angle:.86,polar:.92,lift:.43,radius:12,importance:2,
    detailSpan:[48,116],labelSpan:101,clearTrees:[536.75,-614.1,549.95,-603.68],
    aliases:['AOC Centre Swimming Pool','AOC Pool','AOC Swimming Pool Bus Stop'],
    fact:'The outdoor lap pool sits behind a stone frontage off AOC Main Road. Several Secunderabad bus routes stop nearby.',
    footprintIds:['89b71a54-e6bc-4499-bd35-888f5f948790','81b6440b-e4c9-45f8-af20-061c420d9154'],
  },
  {
    key:'aoc:faith',id:'sarva-dharma-sthal',name:'Sarva Dharma Sthal',category:'East Marredpally · All Religions Centre',
    center:[528.27,-576.45],pin:[528.87,-578.27],span:16,angle:.44,polar:.95,lift:.65,radius:13,importance:3,
    detailSpan:[52,133],labelSpan:98,clearTrees:[523.3,-580,533,-573],
    aliases:['All Religions Centre','All Religions Center','Sarva Dharma Sthal AOC'],
    fact:'A temple, mosque, church and gurdwara share a leafy corner of the AOC Centre.',
    footprintIds:['7678744b-0cec-4a75-9680-b785d6a112c3','860cb4bf-2946-4d53-8b7f-61c6d2361d15','956a2174-b5bb-4315-922b-54ce2579d5e5'],
  },
  {
    key:'aoc:athletics',id:'gymkhana-athletic-field',name:'Athletic Field',category:'Secunderabad · Sports ground',
    center:[265,-480],pin:[265,-488],span:50,angle:.28,polar:.66,lift:.1,radius:36,importance:2,
    detailSpan:[85,168],labelSpan:86,clearTrees:[252,-496,281,-462],
    aliases:['Athletic Field near Gymkhana','Gymkhana Athletic Field'],
    fact:'A broad belt of trees separates this open field from the cricket nets at Gymkhana.',footprintIds:[],
  },
  place('saints',{
    id:'all-saints-church-trimulgherry',name:'All Saints’ Church',category:'Trimulgherry · Heritage church',
    center:[540.62,-779.26],pin:[541.7,-779.37],span:23,angle:-2.32,lift:2.08,radius:14,importance:4,detailSpan:[82,178],labelSpan:218,
    clearTrees:[536.3,-781.78,545.5,-775.15],
    aliases:['All Saints Church Trimulgherry','CSI All Saints Church','All Saints Church Tirumalagiri'],
    fact:'Look for the scene of Christ carrying the cross in the stained glass. The church was consecrated in 1860.',
  }),
  place('jail',{
    id:'trimulgherry-jail',name:'Trimulgherry Jail',category:'Trimulgherry · Heritage site',
    center:[489.86,-727.75],span:21,angle:.48,lift:2.33,radius:11,importance:3,detailSpan:[70,147],labelSpan:174,
    clearTrees:[483.35,-733.83,496.57,-721.97],
    aliases:['Trimulgherry Military Reformatory','Tirumalagiri Jail','Trimulgherry Old Jail'],
    fact:'Built in 1858, the Military Reformatory had 75 cells. From its central tower, guards could look down all four wings.',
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
  place('deccan',{
    id:'deccan-club',name:'Deccan Club',category:'East Marredpally · Social and sports club',
    center:[457.15, -439.47],span:15,angle:-.82,polar:.92,lift:1.18,radius:12,importance:3,detailSpan:[55,110],labelSpan:127,
    aliases:['The Deccan Club','Deccan Club East Marredpally'],
    fact:'The East Marredpally club fronts Entrenchment Road. Its facilities include badminton, swimming, snooker and dining.',
  }),
  place('club',{
    id:'secunderabad-club',name:'Secunderabad Club',category:'Picket · Heritage clubhouse',
    center:[347.4,-529.56],span:48,angle:-2.113,lift:1.67,radius:34,importance:4,detailSpan:[88,181],labelSpan:213,
    clearTrees:[343.45,-533.03,351.73,-524.2],
    aliases:['Secunderabad Club Picket','Secunderabad Club Wellington Road','Picket Club'],
    fact:'The club traces its origins to 1878. Studio One reconstructed the heritage main building, including its entrance portico and verandas, after the 2022 fire.',
  }),
];

