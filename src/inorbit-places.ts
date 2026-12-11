import type { Building } from './region';
import type { MapPoint } from './transit-data';
import type { CitySite } from './city-site-places';
import footprints from './inorbit-footprint-index.json';

export type InorbitKey = `inorbit:${'mall'|'west'|'east'|'ilabs'|'ilabs-offices'}`;

export const retiredInorbitFootprints=footprints.retired;

export const ascendasAnnexHeight=4.12;
const ascendasAnnexMassingId='itph-data-centre-massing';
export const ascendasAnnexOutline:MapPoint[]=[[-860.59,-336.98],[-851.33,-331.2],[-852.2,-328.24],[-854.58,-327.05],[-861.28,-331.26],[-862.78,-333.33]];
export const ascendasAnnexMassing:{tilePoint:MapPoint;building:Building}={
  tilePoint:ascendasAnnexOutline[0],building:{id:ascendasAnnexMassingId,p:[...ascendasAnnexOutline,ascendasAnnexOutline[0]],h:ascendasAnnexHeight,
    k:'commercial',facadeColor:'#567988',roofColor:'#acb2a7'},
};

export const inorbitSites = [
  {
    key:'inorbit:mall',id:'inorbit-mall',name:'Inorbit Mall',category:'Madhapur · Shopping centre',
    center:[-831.6,-328.9],pin:[-834.7,-319.15],span:44,angle:-.46,lift:3.25,radius:17,
    importance:5,labelSpan:780,detailSpan:[110,310],
    aliases:['Inorbit Mall Cyberabad','Inorbit Madhapur','In Orbit Mall','PVR Inorbit'],
    fact:'The Cyberabad mall has a raised visitor forecourt, basement parking and terraces overlooking Durgam Cheruvu.',
    footprintIds:[footprints.mall.id],footprintHeights:[footprints.mall.height],clearTrees:[-838.7,-339.5,-826,-318.4],
  },
  {
    key:'inorbit:west',id:'international-tech-park-hyderabad',name:'Ascendas IT Park',
    category:'Madhapur · Office campus',center:[-849,-337.7],span:56,angle:.61,lift:4,radius:29,importance:4,
    labelSpan:390,detailSpan:[92,175],
    aliases:['International Tech Park Hyderabad','The V Ascendas IT Park','The V','ITPH'],
    fact:'The office campus opposite Inorbit Mall includes Block A, Atria, Vega and Capella.',
    footprintIds:[...footprints.campus.map(part=>part.id),ascendasAnnexMassingId],footprintHeights:[...footprints.campus.map(part=>part.height),ascendasAnnexHeight],
  },
  {
    key:'inorbit:east',id:'inorbit-lakeside-buildings',name:'',category:'',
    center:[-821,-332],span:51,angle:.61,lift:0,radius:25,detailSpan:[74,160],
    fact:'',footprintIds:footprints.east.map(part=>part.id),footprintHeights:footprints.east.map(part=>part.height),
  },
  {
    key:'inorbit:ilabs',id:'ilabs-centre-madhapur',name:'iLabs Oval Building',category:'Durgam Cheruvu · Offices',
    center:[-813.58,-301.51],span:20,angle:1.65,polar:.97,lift:1.05,radius:23,detailSpan:[66,142],importance:3,labelSpan:290,
    aliases:['iLabs Centre Madhapur','iLabs Oval Office','Oval Building iLabs'],
    fact:'The five-storey Oval Office is built from a self-supporting steel lattice clad in glass. Its covered entrance opens onto the iLabs driveway beside Durgam Cheruvu.',
    footprintIds:[footprints.labs[1].id],footprintHeights:[footprints.labs[1].height],
  },
  {
    key:'inorbit:ilabs-offices',id:'ilabs-technology-centre',name:'iLabs Hyderabad Technology Centre',
    category:'Madhapur · Office campus',
    center:[-825.97,-305.77],pin:[-823.1,-304.78],span:24,angle:2.3,polar:.71,lift:2.4,radius:13,
    importance:3,labelSpan:195,detailSpan:[80,154],
    aliases:['iLabs Offices','iLabs Technology Park','iLabs Capital Madhapur'],
    fact:'The long office wing beside the Oval Building has curved ends, white bands between the floors, and a planted approach along the iLabs driveway.',
    footprintIds:[footprints.labs[0].id],footprintHeights:[footprints.labs[0].height],
  },
] satisfies CitySite[];
