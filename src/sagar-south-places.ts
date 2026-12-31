import type { CitySite } from './city-site-places';

// The two LIC offices share one gated compound and a single terrain replacement.
export const sites:CitySite[]=[
  {
    key:'sagar:lic',id:'lic-jeevan-prakash-saifabad',name:'LIC Jeevan Prakash',category:'Saifabad · Divisional office',
    center:[63.36,-25.53],angle:3.04,span:12,lift:1.7,radius:9,importance:3,labelSpan:110,detailSpan:[66,126],
    aliases:['LIC Hyderabad Divisional Office','Life Insurance Corporation of India Saifabad','LIC Secretariat Road'],
    fact:'The Hyderabad divisional office faces Secretariat Road. The longer block at the back houses the zonal office.',
    clearTrees:[59.44,-29.14,66.68,-17.64],
    footprintIds:[
      'e1b3de96-e824-4455-811a-f86b99a5b5bf',
      '9b5ec6e4-a199-422e-b19a-400f5ebd7113',
      '0fe588db-d2aa-4a0f-8793-02c93551afb7',
      '82d0820f-1732-4d87-9b73-fb6849182ff7',
      'f3fc6f68-c66d-4c28-a39b-a7dc5efcfcc6',
      '865bd51e-c019-436d-aeb0-d6381f9446e5',
      '51f804f7-2d34-44d8-a436-34935ab2c0df',
      'bac99727-2a9c-443f-a14a-6ca7778faa32',
    ],footprintHeights:[2.39,1.62,1.23,.41,.36,.34,.35,.37],
  },
  {
    key:'sagar:lic',artworkSiteId:'lic-jeevan-prakash-saifabad',id:'lic-zonal-office-saifabad',name:'LIC Zonal Office',
    category:'Saifabad · South Central Zone',center:[63.4,-18.83],angle:2.35,span:10,lift:2.5,radius:3.5,importance:2,labelSpan:61,
    aliases:['LIC South Central Zone','LIC SCZO Hyderabad'],
    fact:'LIC’s South Central zonal office stands across the internal drive from Jeevan Prakash.',
    footprintIds:[],footprintHeights:[],
  },
  {
    key:'sagar:sarovar',id:'my-home-sarovar-plaza',name:'My Home Sarovar Plaza',category:'Adarsh Nagar · Offices',
    center:[77.29,-16.69],angle:.53,span:10,lift:2.98,radius:4.1,importance:3,labelSpan:88,detailSpan:[65,118],
    aliases:['IIFL Home Finance Sarovar Plaza','Telangana Mines and Geology','MyHome Sarovar Plaza'],
    fact:'The Directorate of Mines and Geology has offices in this block off Secretariat Road, behind Sarovar Complex.',
    footprintIds:['1819c62d-dee8-4c07-9b92-ddac4fda3bcd'],footprintHeights:[2.86],
  },
];
