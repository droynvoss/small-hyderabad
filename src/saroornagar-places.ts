import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import { saroornagar } from './city-site-footprint-index.json';

type Landmark = 'lake'|'park'|'cinema'|'temple'|'victoria';
type Street = 'station'|'sbh'|'bund-east'|'bund-west'|'park-edge';
export type SaroornagarKey = `saroornagar:${Landmark}`|`saroornagar:street-${Street}`;

function place(key:Landmark,id:string,name:string,category:string,center:MapPoint,span:number,angle:number,
  lift:number,radius:number,fact:string,extra:Partial<CitySite>):CitySite {
  return {
    key:`saroornagar:${key}`,id,name,category,center,span,angle,lift,radius,fact,
    polar:.90,importance:4,detailSpan:[74,138],labelSpan:115,
    footprintIds:key==='lake'?[]:saroornagar[key],...extra,
  };
}

const streets=[
  ['station',[875.9,612.9],22,[]],
  ['sbh',[878.9,631.6],29,['8ed586e4-2bb2-488b-896c-72dc7121ccb1','049c8831-07e6-449c-8d99-ed0056287276',
    '219ee46f-621d-4b0b-a469-5c52699ed03b','81350d78-fe4b-4c08-ba5a-b7d94457c352']],
  ['bund-east',[839.4,622.1],40,[]],
  ['bund-west',[760.6,588.5],64,[]],
  ['park-edge',[701.4,552.3],22,['b6efcb0e-bd9b-46d4-a8f1-80d40b9f1239']],
] satisfies [Street,MapPoint,number,string[]][];

export const saroornagarSites:CitySite[]=[
  place('lake','saroornagar-lake','Saroornagar Lake','Saroornagar · Lake',[657.9,553.5],112,-.51,.16,80,
    'Also called Saroor Nagar Lake, the lake has a bund along its north shore and Priyadarshini Park on its east bank.',{
      aliases:['Saroor Nagar Lake','Saroornagar Cheruvu','Saroornagar Tank','Saroornagar Lake Bund'],
      importance:6,detailSpan:[142,237],labelSpan:281}),
  place('park','priyadarshini-park','Priyadarshini Park','Saroornagar · Lakefront park',[694.3,557.9],34,.72,.30,18,
    'HMDA developed this theme park beside Saroornagar Lake. Its paths wind between the lake, planted gardens and the children’s play area.',{
      aliases:['Priyadarshini Park Saroor Nagar','Saroornagar Lake Park'],
      pin:[692.7,554.8],clearTrees:[688.12,548.39,699.51,571.90],
      footprintHeights:[.34,.31,.37,.27,.37,.28]}),
  place('temple','ashtalakshmi-temple-kothapet','Ashtalakshmi Temple','Kothapet · Temple',[878.95,445.41],14,.49,1.92,8,
    'The Vasavi Colony shrine is dedicated to the eight forms of Lakshmi. Temple architect Ganapati Sthapathi designed it.',{
      aliases:['Ashtalakshmi Devalayam','Sri Ashtalakshmi Temple','Ashtalaxmi Temple','Vasavi Colony Lakshmi Temple'],
      pin:[879.3,444.2],clearTrees:[874.57,442.52,882.5,448.21],
      footprintHeights:[.82,.57,.47,.36,.55]}),
  place('cinema','miraj-shalini-shivani','Miraj Shalini Shivani','Kothapet · Cinema',[756.33,416.62],14,2.06,1.83,7,
    'The twin Shalini and Shivani cinema halls stand beside Chaitanyapuri Metro station and are operated by Miraj Cinemas.',{
      aliases:['Miraj Cinemas Shalini Shivani','Shalini Shivani Theatres','Shalini Shivani Theatre','Shalini Theatre','Shivani Theatre'],
      pin:[757.58,414.70],clearTrees:[753.85,412.61,758.88,421.04],labelSpan:105,
      footprintHeights:[1.74,1.53]}),
  place('victoria','victoria-memorial-home','Victoria Memorial Home','Saroornagar · Heritage school',[807.63,482.72],33,-2.83,2.22,36,
    'Built as Saroornagar Palace for the sixth Nizam, the building became Victoria Memorial Orphanage in 1905. It houses a residential school.',{
      aliases:['Saroornagar Palace','Saroor Nagar Palace','Victoria Memorial Orphanage','Victoria Memorial Home Residential School','Yateem Khana e Victoria'],
      pin:[808.17,479.02],importance:6,detailSpan:[126,205],labelSpan:158,
      clearTrees:[800.25,462.18,817.28,489.39],footprintHeights:[1.33,.76]}),
  ...streets.map(([key,center,radius,footprintIds]):CitySite=>({
    key:`saroornagar:street-${key}`,id:`saroornagar-street-${key}`,center,radius,
    name:'',category:'',fact:'',angle:.73,span:56,lift:0,detailSpan:[67,137],footprintIds,
  })),
];
