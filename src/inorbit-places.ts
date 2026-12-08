import type { Building } from './region';
import type { MapPoint } from './transit-data';
import type { CitySite } from './city-site-places';
import footprints from './inorbit-footprint-index.json';

export type InorbitKey = `inorbit:${'mall'|'west'|'east'|'ilabs'}`;

export const retiredInorbitFootprints=footprints.retired;

export const ascendasAnnexHeight=4.12;
const ascendasAnnexMassingId='itph-data-centre-massing';
export const ascendasAnnexOutline:MapPoint[]=[[-860.59,-336.98],[-851.33,-331.2],[-852.2,-328.24],[-854.58,-327.05],[-861.28,-331.26],[-862.78,-333.33]];
export const ascendasAnnexMassing:{tilePoint:MapPoint;building:Building}={
  tilePoint:ascendasAnnexOutline[0],building:{id:ascendasAnnexMassingId,p:[...ascendasAnnexOutline,ascendasAnnexOutline[0]],h:ascendasAnnexHeight,
    k:'commercial',facadeColor:'#7f9f9d',roofColor:'#a0a7a3'},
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
    key:'inorbit:west',id:'international-tech-park-hyderabad',name:'International Tech Park Hyderabad',
    category:'Madhapur · Office campus',center:[-849,-337.7],span:56,angle:.61,lift:4,radius:29,importance:4,
    labelSpan:390,detailSpan:[92,175],
    aliases:['Ascendas IT Park','The V Ascendas IT Park','The V','ITPH'],
    fact:'Atria, Vega and Capella stand west of Inorbit. The former Orion and Mariner plots are part of the campus redevelopment.',
    footprintIds:[...footprints.campus.map(part=>part.id),ascendasAnnexMassingId],footprintHeights:[...footprints.campus.map(part=>part.height),ascendasAnnexHeight],
  },
  {
    key:'inorbit:east',id:'inorbit-lakeside-buildings',name:'',category:'',
    center:[-821,-332],span:51,angle:.61,lift:0,radius:25,detailSpan:[74,160],
    fact:'',footprintIds:footprints.east.map(part=>part.id),footprintHeights:footprints.east.map(part=>part.height),
  },
  {
    key:'inorbit:ilabs',id:'ilabs-centre-madhapur',name:'iLabs Centre',category:'Durgam Cheruvu · Offices',
    center:[-822,-305.4],pin:[-825,-305.4],span:33,angle:.45,lift:3.6,radius:13,importance:3,labelSpan:290,
    aliases:['iLabs Centre Madhapur','iLabs Hyderabad Technology Centre','iLabs Oval Office','Oval Building iLabs'],
    fact:'The iLabs office campus lies between Durgam Cheruvu Road and the cable bridge approach. Its Oval Office follows the bend along the lake.',
    footprintIds:footprints.labs.map(part=>part.id),footprintHeights:footprints.labs.map(part=>part.height),
  },
] satisfies CitySite[];
