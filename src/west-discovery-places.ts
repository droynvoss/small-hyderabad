import type { CitySite } from './city-site-places';
import retiredLakeBuildings from './lakeshore-footprint-index.json';

export type WestDiscoveryKey = `west-discovery:${'mpm'|'galleria'|'lakeshore'|'observatory'|'jubilee'|'kbr-gate'}`;

export const westDiscoverySites = [
  {
    key:'west-discovery:mpm',id:'mpm-timesquare-punjagutta',name:'MPM Timesquare',category:'Punjagutta · Shopping centre',
    center:[-178.23,-226.63],span:22,angle:.98,lift:4.6,radius:7,importance:4,labelSpan:420,
    aliases:['MPM Time Square','MPM Timesquare Mall','MPM Time Square Mall','MPM Mall Punjagutta','MPM Panjagutta'],
    fact:'The glass-fronted shopping and office complex stands at Nagarjuna Circle, where Banjara Hills Road No. 1 meets Punjagutta.',
    footprintIds:['6b5d39a7-bfb2-4e85-9a91-b00e4f9bb453'],footprintHeights:[4.1],
  },
  {
    key:'west-discovery:galleria',id:'next-galleria-mall-punjagutta',name:'Next Galleria Mall, Punjagutta',category:'Punjagutta · Shopping centre',
    center:[-156.2,-266.45],span:28,angle:2.15,lift:3.8,radius:10,importance:4,labelSpan:500,
    aliases:['Next Galleria Mall','Next Galleria Panjagutta','PVR Panjagutta','L&T Metro Mall Punjagutta'],
    fact:'A covered skywalk links the mall directly to Punjagutta Metro station. The upper floors house a PVR multiplex.',
    footprintIds:['cc0fba9e-5e38-4bbc-8cd7-97cd45cb698b'],footprintHeights:[3.65],
  },
  {
    key:'west-discovery:lakeshore',id:'lakeshore-mall-kukatpally',name:'Lakeshore Mall',category:'Kukatpally · Shopping centre',
    center:[-444.3,-802.5],span:35,angle:.69,lift:4.5,radius:13,importance:5,labelSpan:670,detailSpan:[145,360],
    aliases:['Lake Shore Mall','Lake Shore Y Junction','Lakeshore Y Junction','Y Junction Mall Kukatpally','Lakeshore Kukatpally'],
    fact:'Lake Shore Y Junction has an outdoor park, a food court and a nine-screen PVR multiplex beside Kukatpally’s Y Junction.',
    footprintIds:retiredLakeBuildings,
    clearTrees:[-453.5,-810.55,-436,-795],
  },
  {
    key:'west-discovery:observatory',id:'nizamia-observatory',name:'Nizamia Observatory',category:'Punjagutta · Heritage observatory',
    center:[-132.64,-300.12],span:15,angle:.65,lift:1.7,radius:3.4,importance:3,labelSpan:235,
    aliases:['Nizamiah Observatory','Nizamia astronomical observatory','Nizam Observatory','CESS Observatory'],
    fact:'The Nizamia Observatory took part in the international Carte du Ciel project. Its old dome stands on the Centre for Economic and Social Studies grounds.',
    footprintIds:[],
  },
  {
    key:'west-discovery:jubilee',id:'jubilee-hills-international-centre',name:'Jubilee Hills International Centre',category:'Jubilee Hills · Sports and social club',
    center:[-531.7,-272.2],span:43,angle:.84,lift:2.1,radius:18,importance:4,labelSpan:370,
    aliases:['JHIC','Jubilee Hills International Center','Jubilee Hills International Club'],
    fact:'The club opened in 1987. Its grounds include tennis courts, a swimming pool, gardens and a clubhouse with banquet rooms.',
    footprintIds:['515a257c-15ea-4bdb-a57b-7fc60ae1906b','c6dfcbae-ab04-4a70-957b-571d906bd5d9'],
  },
  {
    key:'west-discovery:kbr-gate',id:'kbr-park-main-gate',name:'KBR National Park Main Gate',category:'Banjara Hills · Park entrance',
    center:[-421,-192],span:12,angle:2.56,lift:1.45,radius:3,importance:2,labelSpan:108,
    aliases:['KBR Park Gate','KBR main entrance','KBR Park visitor entrance'],
    clearTrees:[-422.85,-193.30,-419.15,-190.80],
    fact:'The Road No. 2 entrance has stone piers, iron gates and peacock figures. From here, walking paths lead into the park.',
    footprintIds:[],
  },
] satisfies CitySite[];
