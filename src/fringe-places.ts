import type { CitySite } from './city-site-places';

export type FringeKey='fringe:fort'|'fringe:panch'|'fringe:forest'|'fringe:sridevi'|'fringe:sits'|'fringe:nnrg'|'fringe:hmt'|'fringe:umda'|'fringe:banda'|'fringe:kurma';

function place(key:FringeKey,id:string,name:string,category:string,fact:string,aliases:string[],
  center:CitySite['center'],span:number,angle:number,lift:number,radius:number,clearTrees?:CitySite['clearTrees']):CitySite {
  const lake=category.endsWith('Lake'),small=span<10;
  return {key,id,name,category,fact,aliases,center,span,angle,lift,radius,clearTrees,footprintIds:[],
    importance:small?2:3,labelSpan:small?68:Math.max(180,span*4),
    detailSpan:small?[34,66]:lake?[Math.max(span*1.2,105),Math.max(span*1.85,164)]:[99,183]};
}

export const fringeSites:CitySite[]=[
  place('fringe:fort','fort-grand','Fort Grand','Shamshabad · Event venue',
    'Beyond the fort gates, wedding parties can spread out across two lawns and a banquet hall.',
    ['Fort Grand Convention Centre','Fort Grand Kothwalguda'],[-1032,1445],33,2.92,1.56,21,[-1040,1435,-1025,1458]),
  place('fringe:panch','panchavati-park','Panchavati Park','Kothwalguda · Park',
    'Just off the road to Himayat Sagar, a small ticket counter marks the start of a shady woodland walk.',
    ['Panchavati Park entrance','Panchavathi Park','Panchavati Kothwalguda'],[-990.6,1424],27,.56,.59,20,[-999,1416,-981,1431]),
  place('fringe:forest','telangana-state-forest-academy','Telangana State Forest Academy','Dulapally · Forest academy',
    'The trainees share their outdoor classroom with enough birds to fill a field guide of their own.',
    ['TSFA','TGFA','Doolapally Forest Academy','Dulapally Forest Academy'],[-77.7,-1588.8],56,2.57,1.43,52,[-100,-1617,-57,-1562]),
  place('fringe:sridevi','sridevi-womens-engineering-college','Sridevi Women’s Engineering College','Vattinagulapally · Engineering college',
    'The round lawn in front of the college fills with colourful flags when students host Innovision.',
    ['SWEC','Sridevi Womens Engineering College','Sri Devi Engineering College'],[-1814.6,-208.4],26,.46,1.42,23,[-1822,-217,-1800,-201]),
  place('fringe:sits','siddhartha-institute-of-technology-and-sciences','Siddhartha Institute of Technology and Sciences','Narapally · Engineering college',
    'Follow the bend off the Narapally road and the long white teaching wings come into view around the courtyard.',
    ['SITS','Siddhartha Institute of Technology & Sciences','Siddhartha Narapally','Siddhartha Institute of Technology & Sciences(SITS)'],[1836.45,-59.34],21,-.22,1.63,15,[1829,-66,1842,-50]),
  place('fringe:nnrg','nalla-narasimha-reddy-group-of-institutions','Nalla Narasimha Reddy Group of Institutions','Chowdariguda · College campus',
    'Engineering and pharmacy students share this campus just off the road to Korremula.',
    ['NNRG','Nalla Narasimha Reddy Education Society','NNRG Chowdariguda','Nalla Narasimha Reddy Education Society’s Group of Institutions'],[1996,34.8],32,2.74,1.84,25,[1979,19,2003,40]),
  place('fringe:hmt','hmt-swarnapuri-sai-baba-temple','HMT Swarnapuri Sai Baba Temple','Miyapur · Temple',
    'Look for the small shrine tucked into the fork of two streets in Swarnapuri Colony.',
    ['HMT Swarnapuri Saibaba Temple','Shirdi Sai Baba Mandir Swarnapuri'],[-1266.3,-1234.2],6.9,.7,1.36,4,[-1268,-1236,-1264,-1232]),
  place('fringe:umda','umda-sagar','Umda Sagar','Jalpally · Lake',
    'From above, the narrow channels and reed beds make this lake look like a string of smaller pools.',
    ['Umda Sagar Lake','Umda Sagar Cheruvu'],[-86,1252],265,.16,.23,145),
  place('fringe:banda','bandamkommu-lake','Bandamkommu Lake','Chandanagar · Lake',
    'The long, almost straight northern bund gives way to a winding shoreline among the houses to the south.',
    ['Bandam Kommu Lake','Bandamkommu Cheruvu'],[-1535.3,-1199],72,.29,.2,39),
  place('fringe:kurma','kurmalguda-cheruvu','Kurmalguda Cheruvu','Kurmalguda · Lake',
    'The village road follows the northern bank almost turn for turn before heading back into Kurmalguda.',
    ['Kurmalguda Lake','Kurmalguda Tank'],[544.4,1527.4],52,.44,.17,32),
];
