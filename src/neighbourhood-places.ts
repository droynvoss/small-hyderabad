import type { CitySite } from './city-site-places';
import footprints from './neighbourhood-footprints.json';

type Site=keyof typeof footprints|'trim';
export type NeighbourhoodKey=`local:${Site}`;

function place(k:Site,id:string,name:string,category:string,fact:string,aliases:string[],center:CitySite['center'],
  span:number,angle:number,lift:number,radius:number,clearTrees:CitySite['clearTrees']):CitySite {
  const small=span<16;
  return {key:`local:${k}`,id,name,category,fact,aliases,center,span,angle,lift,radius,clearTrees,
    polar:k==='arena'?1.17:undefined,footprintIds:k==='trim'?[]:footprints[k],importance:small?2:3,labelSpan:small?76:Math.max(150,span*3),
    detailSpan:small?[38,81]:[Math.max(86,span*1.5),Math.max(155,span*3)]};
}

export const neighbourhoodSites:CitySite[]=[
  place('cal','calvary-temple','Calvary Temple','Miyapur · Church',
    'This enormous church took just 52 days to build. Look for the two crosses above the blue arch.',
    ['Calvary Temple Hyderabad','Calvary Temple Hyder Nagar','Calvary Church','Hafeezpet'],[-1035.62,-913.45],31,-.79,2.88,22,[-1045,-921,-1028,-900]),
  place('cin','bhramaramba-mallikarjuna','Bhramaramba & Mallikarjuna','Hyder Nagar · Cinemas',
    'Two single screens share one approach here. On opening day, the posters outside tell you which queue to join.',
    ['Bramaramba Theatre','Bhramaramba Theatre','Mallikarjuna Theatre','KPHB cinemas','Kukatpally'],[-832.27,-1058.67],13,1.16,1.76,8,[-836,-1063,-827,-1055]),
  place('arena','kphb-flyover-sports-arena','KPHB Flyover Sports Arena','Kukatpally · Sports courts',
    'Look beneath the traffic opposite Nexus Mall. There’s room for basketball, cricket and even a giant board game.',
    ['KPHB Sports Arena','KPHB flyover courts','Kukatpally Sports Arena'],[-798.51,-877.93],7.9,1.16,.98,6,[-800.5,-881,-796,-874]),
  place('rtc','tarnaka-rtc-hospital','TGSRTC Tarnaka Hospital','Tarnaka · Hospital',
    'The hospital opened with just 40 beds in 1978 to care for the people who keep the buses running.',
    ['RTC Hospital','TSRTC Hospital','Tarnaka Hospital','APSRTC Hospital'],[695.64,-227.32],27,-2.04,1.68,17,[689,-237,705,-216]),
  place('hab','habsiguda-street-8','Habsiguda Street No. 8','Habsiguda · Shopping street',
    'Follow the shop signs down Street No. 8 and watch one side of the street give way to a long, tree-lined wall.',
    ['Street Number 8','Habsiguda Street 8','Street No 8','Habsiguda shopping'],[836.83,-11.52],20,-1.13,1.72,14,[832,-18,840,-3]),
  place('post','trimulgherry-head-post-office','Trimulgherry Head Post Office','Lal Bazaar · Post office',
    'Just south of the old Wesley church, this is the head post office for PIN 500015.',
    ['Tirumalagiri Post Office','Tirumalgiri HPO','Trimulgherry HO','India Post 500015'],[528.75,-816.95],10,-1.05,1.02,6,[526,-819,532,-815]),
  place('trim','trimulgherry-lake','Trimulgherry Lake','Tirumalgiri · Lake',
    'The long western bank is almost straight. Across the water, the shore bends around the houses of Tirumalgiri.',
    ['Tirumalagiri Lake','Tirumalgiri Lake','Trimulgherry Cheruvu'],[444.98,-777.01],32,.49,.23,16,[439,-786,451,-767]),
  place('lak','laxmi-kala-mandir','Sri Laxmi Kala Mandir','Alwal · Cinema',
    'The word mandir can throw you off here. The big hall behind the posters is a neighbourhood cinema.',
    ['Lakshmi Kala Mandir','Laxmi Kala Mandir Theatre','Lothkunta cinema','Sri Lakshmi Kalamandir'],[490.9,-1000.04],10,2.42,1.76,6,[488,-1004,493,-996]),
  place('nr','nrsc-balanagar','National Remote Sensing Centre','Balanagar · Space research',
    'ISRO’s team here turns satellite pictures into maps that help track floods, crops and changes in the landscape.',
    ['NRSC','ISRO Balanagar','NRSA','National Remote Sensing Agency'],[-177.76,-703.67],58,.54,1.9,34,[-198,-718,-155,-691]),
];
