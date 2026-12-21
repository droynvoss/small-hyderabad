import type { CitySite } from './city-site-places';

export type RecreationDistrictKey=`recreation-district:${'pjr'|'traffic'|'padmarao'}`;

export const recreationDistricts:CitySite[]=[
  {
    key:'recreation-district:pjr',id:'pjr-stadium-chandanagar',name:'PJR Stadium',
    category:'Chandanagar · Sports complex',center:[-1493.47,-929.23],span:25,angle:-.48,polar:.725,
    radius:15,lift:1.38,importance:5,detailSpan:[83,141],labelSpan:170,
    clearTrees:[-1504.1,-938.4,-1480.7,-919.7],
    aliases:['PJR Stadium Chandanagar','PJR Indoor Stadium','PJR Stadium Chanda Nagar','PJR Stadium Tennis Courts','GHMC Badminton Indoor Stadium'],
    fact:'The stepped stands face a cricket ground west of the indoor badminton hall. The complex also has a skating rink, tennis courts and a walking track.',
    footprintIds:[
      'afe7eb54-2e98-4f34-bc59-447793d2cf1a','334774d3-3a13-4a2e-8e36-44ecec4331b9',
      'd2d97cd9-2a71-40b6-ba77-fe0306f78080','4fc4299e-58f9-4b49-8c83-33689a356f68',
      '9d4696fa-424c-4af3-9090-bce5c1a4a64e','afd322c6-2be5-4196-818f-c6206a4b6448',
      'fcc9a26a-5241-4b75-8d69-fce53d304d60','f2630fa3-7647-4f3c-a6cc-3752946433f4',
    ],
  },
  {
    key:'recreation-district:traffic',id:'childrens-traffic-park-lb-nagar',name:'Children’s Traffic Park',
    category:'LB Nagar · Road safety park',center:[987.55,486.92],span:13,angle:-.65,polar:.685,
    radius:5,lift:1.54,importance:4,detailSpan:[45,85],labelSpan:95,clearTrees:[986,483.76,990,489.44],
    aliases:['Children Traffic Park','Children’s Traffic Park LB Nagar','Kamineni Traffic Park','LB Nagar Children Traffic Training Park',"Children's Traffic Park"],
    fact:'Beside the traffic police station near Kamineni, a small practice circuit introduces children to road signs, signals and pedestrian crossings.',
    footprintIds:['911e59d1-3c22-425c-bb23-024364b4cc97','43c8ed17-8240-4afd-b5ca-767fb1edba53'],
  },
  {
    key:'recreation-district:padmarao',id:'padmarao-nagar-main-park',name:'Padmarao Nagar Main Park',
    category:'Walker Town · Neighbourhood park',center:[449.16,-227.94],span:13,angle:-1.21,polar:.672,
    radius:17,lift:2.25,importance:5,detailSpan:[54,96],labelSpan:110,clearTrees:[446,-231.6,452.34,-224.16],
    aliases:['Padma Rao Nagar Park','Padmarao Nagar Park','Walker Town Park','Padma Rao Nagar Main Park','MIGH Colony Park'],
    fact:'Mature trees shade the walking paths of this Walker Town park in Secunderabad. Residents come here for badminton and outdoor exercise.',
    footprintIds:['b824c97b-0168-45d5-bfaa-1a7990a39737','5ebc7fe4-766d-47d6-8640-c690ed53e782'],
  },
];
