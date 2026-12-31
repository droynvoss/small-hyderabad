import type { CitySite } from './city-site-places';
import footprints from './synergy-index.json';

// Keep the footprint handoff in the index. The detailed grounds only load on approach.
export const synergySites:CitySite[]=[
  {
    key:'tcs-synergy',id:'tcs-synergy-park',name:'TCS Synergy Park',category:'Gachibowli · Technology campus',
    center:[-1206,-502],pin:[-1213,-500],span:84,angle:.38,lift:1.4,radius:55,
    importance:3,labelSpan:225,detailSpan:[112,158],
    aliases:['Tata Consultancy Services Synergy Park','TCS Gachibowli','CMC Road'],
    fact:'A tree-lined loop links the older CMC offices with the courtyards and terraces of Synergy Park.',
    footprintIds:footprints.tcs.ids,footprintHeights:footprints.tcs.heights,
  },
  {
    key:'iil-gachibowli',id:'indian-immunologicals-gachibowli',name:'Indian Immunologicals Limited',
    category:'Gachibowli · Industrial campus',center:[-1248,-533],pin:[-1242,-531],span:60,angle:-.4,
    lift:1.2,radius:40,importance:3,labelSpan:190,detailSpan:[98,147],
    aliases:['IIL Gachibowli','Indian Immunologicals Ltd'],
    fact:'Indian Immunologicals has its registered office in Gachibowli, beside the wooded edge of Synergy Park.',
    footprintIds:footprints.iil.ids,footprintHeights:footprints.iil.heights,
  },
  ...([[4, -1178,-505.6],[5,-1206,-516],[6,-1218,-529]] as const).map(([number,x,z]):CitySite=>({
    key:'tcs-synergy',artworkSiteId:'tcs-synergy-park',id:'tcs-synergy-park-odc-'+number,
    name:'TCS Synergy Park ODC '+number,labelText:'ODC '+number,category:'Gachibowli · TCS Synergy Park',
    aliases:['ODC'+number,'TCS ODC '+number],pin:[x,z],
    // Frame the south wing clear of the place card while retaining the courtyard pin.
    center:number===6?[-1221.45,-527.2]:[x,z],
    span:number===5?23:19,angle:number===5?.47:-.52,lift:number===4?3.95:2.4,radius:11,labelSpan:59,
    fact:number===4?'The long office block stands on ODC 4 Road above the CMC loop.':
      number===5?'Two open courtyards bring daylight into the folded wings of this office block.':
      'The northernmost of these offices faces a belt of trees and solar panels.',footprintIds:[],
  })),
  {
    key:'tcs-synergy',artworkSiteId:'tcs-synergy-park',id:'tcs-synergy-cmc',name:'CMC Road offices',
    category:'Gachibowli · TCS Synergy Park',center:[-1190,-499],span:31,angle:.15,lift:1.7,radius:16,labelSpan:50,
    fact:'The offices on the CMC Road loop wrap around small planted courts.',footprintIds:[],
  },
];
