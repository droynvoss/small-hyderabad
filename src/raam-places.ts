import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';

// Raam Honda public store locator and the manufacturer’s branch pages.
// The Tadbund dealer is by the junction; the Tirumalagiri workshop
// is listed as a service centre, not the New Vasavi Nagar showroom.
// https://raamhonda.com/storelocator
// https://dealers.honda2wheelersindia.com/honda-in-telangana-secunderabad-karkhana-84383/home
// https://dealers.honda2wheelersindia.com/telangana?page=15
type Dealer={
  face:[MapPoint,MapPoint];rear:MapPoint[];height:number;apron:number;door:MapPoint;
  ids:string[];area:string;fact:string;service?:boolean;
};
export const outlets={
  kompally:{
    face:[[265.08,-1484.59],[265.475,-1486.04]],rear:[[264.24,-1486.34],[263.86,-1484.91]],
    height:.84,apron:.34,door:[266.19,-1485.06],area:'Kompally',
    ids:['4510f198-0b4d-4449-8486-776f68a4a737'],
    fact:'The Honda showroom in Ruby Block faces the Medchal Road service lane.'
  },
  suchitra:{
    face:[[13.01,-1136.11],[14.89,-1136.016]],rear:[[14.96,-1137.56],[13.1,-1137.68]],
    height:.83,apron:.33,door:[13.93,-1135.5],area:'Suchitra',
    ids:['aa3a1bab-1976-4a0d-9710-fb79ab2f8929'],
    fact:'The Quthbullapur Road branch opens onto the forecourt next to the Bharat petrol pump.'
  },
  karkhana:{
    face:[[393.48,-648.35],[392.49,-647.13]],rear:[[393.524,-646.26],[394.55,-647.5]],
    height:1.49,apron:.287,door:[391.9,-648.63],area:'Karkhana',
    ids:['88418ab4-7f39-4206-81ca-3e20ccb58dc6'],
    fact:'The showroom at Plot No. 1 in New Vasavi Nagar faces the main road through Karkhana.'
  },
  tadbund:{
    face:[[212.31,-560.83],[211.35,-563.12]],rear:[[208.87,-563.35],[208.99,-560.78]],
    height:.98,apron:.29,door:[212.71,-562.34],area:'Tadbund',
    ids:['49ef1512-1d43-4d4c-8fa2-ee82221911ad','15570be3-3581-4473-8b62-77e79ce6c10b'],
    fact:'Sripathi Venkata Rao Mansion houses this dealership at Tadbund Cross Roads.'
  },
  tirumalagiri:{
    face:[[435.9,-768.7],[435.88,-768.09]],rear:[[437.49,-768.04],[437.51,-768.65]],
    height:.571,apron:.298,door:[435.41,-768.41],area:'Tirumalagiri',
    ids:['5f8c859d-e00b-4c7b-a332-5e7f12e73662'],service:true,
    fact:'Raam Honda’s two-wheeler service centre is in Sardar Patel Colony, off Bowenpally Market Yard Road.'
  }
} satisfies Record<string,Dealer>;
export type RaamKey=`raam:${keyof typeof outlets}`;
export const raamSites:CitySite[]=Object.entries(outlets).map(([key,data])=>{
  const d:Dealer=data;
  const [[x,z],[u,v]]=d.face;
  const angle=Math.atan2(z-v,u-x);
  return {
    key:('raam:'+key) as RaamKey,id:'raam-honda-'+key,
    name:'Raam Honda'+(d.service?' Service':'')+', '+d.area,
    category:d.area+' · '+(d.service?'Motorcycle service':'Motorcycle showroom'),
    aliases:['Honda '+d.area,...(d.service?['Raam Honda Tirumalgiri','Raam Honda Trimulgherry']:[])],
    fact:d.fact,center:[(x+u)/2,(z+v)/2],angle,lift:d.height*.61,span:d.height>1?5.7:4.8,radius:3,
    labelSpan:52,importance:2,detailSpan:[43,78],footprintIds:d.ids,footprintHeights:d.ids.map(()=>d.height)
  };
});
