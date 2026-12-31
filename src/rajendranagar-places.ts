import type { CitySite } from './city-site-places';
import index from './raj-index.json';

export type RajKey=`raj-campus:${keyof typeof index}`;

function campus(key:keyof typeof index,entry:Omit<CitySite,'key'|'footprintIds'>):CitySite{
  return {...entry,key:`raj-campus:${key}`,footprintIds:index[key].ids,footprintHeights:index[key].heights};
}

export const rajSites:CitySite[]=[
  campus('academy',{
    id:'icar-naarm',name:'ICAR–NAARM',category:'Rajendranagar · Agricultural research',
    center:[-577,1004],pin:[-572,1003],span:75,angle:-.32,radius:55,lift:1.2,
    labelSpan:230,importance:4,detailSpan:[127,192],
    aliases:['National Academy of Agricultural Research Management','NAARM Hyderabad','ICAR NAARM'],
    fact:'A running ground and paired courts sit west of the academy’s teaching wings. Look for the small hexagonal courtyard along the drive to the south.',
  }),
  campus('vet',{
    id:'pvnrtvu-rajendranagar',name:'Telangana Veterinary University',category:'Rajendranagar · Veterinary education',
    center:[-588,879],pin:[-590,877.8],span:32,angle:-2.24,radius:22,lift:1.3,
    labelSpan:125,importance:3,detailSpan:[94,155],
    aliases:['PVNRTVU','PV Narsimha Rao Telangana Veterinary University','Veterinary University Administrative Office'],
    fact:'The veterinary university’s administrative offices occupy a U-shaped building on the approach to the sports grounds.',
  }),
  campus('track',{
    id:'pjtau-sports-complex',name:'PJTAU Sports Complex',category:'Rajendranagar · University athletics',
    center:[-547,876],pin:[-544,884.8],span:36,angle:2.9,radius:38,lift:.78,
    labelSpan:120,importance:3,detailSpan:[128,196],
    aliases:['Agricultural University Sports Complex','PJTSAU Sports Ground'],
    fact:'An eight-lane running track curves around the field in front of the covered stand. The smaller courts sit just to the west.',
  }),
  campus('farm',{
    id:'pjtau-faculty-training',name:'Centre for Advanced Faculty Training',category:'Rajendranagar · PJTAU',
    center:[-548,935],pin:[-548.8,935.7],span:49,angle:2.51,radius:109,lift:1.3,
    labelSpan:97,importance:2,detailSpan:[145,255],
    aliases:['CAFT Rajendranagar','Center for Advanced Faculty Training'],
    fact:'The training centre stands on the eastern edge of the university’s experimental plots, opposite the lanes that divide the fields.',
  }),
];
