import type { ExpressService } from './express-time.ts';

const CHZ='charlapalli',SC='secunderabad-junction',LPI='lingampalli',KCG='kacheguda';
const HYB='hyderabad-deccan-nampally',BMT='begumpet',E='east-edge',W='west-edge',S='south-edge';

// SCR's December 2026 holiday notice covers 34 journeys. Use the date at
// the first mapped stop (overnight returns are a day later than departure).
// https://hyderabadmail.com/scr-34-festival-special-trains-christmas-new-year-sankranti-2026-27/
// https://erail.in/train-enquiry/07217 and /07218 for the three city calls.
// Equipment is representative. Seasonal specials can swap rakes at short notice.
const special={kind:'Festival special',corridor:'through',consist:'icf',engine:'wap7'} as const;
export const datedServices:readonly ExpressService[]=[
  {...special,number:'07261',name:'Narasapur–Charlapalli Special',destination:'Charlapalli',coaches:24,
    days:[1],from:'2026-12-14',through:'2027-02-01',stops:[[E,'08:21'],[CHZ,'08:30','08:33']]},
  {...special,number:'07262',name:'Charlapalli–Narasapur Special',destination:'Narasapur',coaches:24,
    days:[1],from:'2026-12-14',through:'2027-02-01',stops:[[CHZ,'19:47','19:50'],[E,'19:59']]},
  {...special,number:'07217',name:'Kakinada Town–Vikarabad Special',destination:'Vikarabad',coaches:23,
    days:[2],from:'2026-12-15',through:'2027-01-26',
    stops:[[E,'07:09'],[CHZ,'07:18','07:20'],[SC,'07:30','07:40'],[LPI,'08:20','08:22'],[W,'08:30']]},
  {...special,number:'07218',name:'Vikarabad–Kakinada Town Special',destination:'Kakinada Town',coaches:23,
    days:[2],from:'2026-12-15',through:'2027-01-26',
    stops:[[W,'15:20'],[LPI,'15:28','15:30'],[SC,'16:20','16:30'],[CHZ,'16:45','16:47'],[E,'16:56']]},
  {...special,number:'07063',name:'Charlapalli–Narasapur Special',destination:'Narasapur',coaches:24,
    days:[4],from:'2026-12-24',through:'2026-12-24',stops:[[CHZ,'19:37','19:40'],[E,'19:49']]},
  {...special,number:'07064',name:'Narasapur–Charlapalli Special',destination:'Charlapalli',coaches:24,
    days:[6],from:'2026-12-26',through:'2026-12-26',stops:[[E,'07:41'],[CHZ,'07:50','07:53']]},
  {...special,number:'07067',name:'Charlapalli–Visakhapatnam Special',destination:'Visakhapatnam',coaches:20,
    days:[3],from:'2026-12-23',through:'2026-12-23',stops:[[CHZ,'21:12','21:15'],[E,'21:24']]},
  {...special,number:'07068',name:'Visakhapatnam–Charlapalli Special',destination:'Charlapalli',coaches:20,
    days:[5],from:'2026-12-25',through:'2026-12-25',stops:[[E,'07:41'],[CHZ,'07:50','07:53']]},
];

// SCR effective dates are at origin. Shift the local cutover for overnight
// arrivals. Preserve the original route and rake unless the new schedule differs.
// https://telanganatoday.com/six-trains-renumbered-by-scr-from-jan-2-2027-665eaec9
// https://telanganatoday.com/charlapalli-tiruchanur-express-to-become-superfast-4f0406f4
// https://www.ixigo.com/trains/17084 and https://erail.in/train-enquiry/17685
type Revision={number:string;from:string;kind:'Express'|'Superfast Express'|'Amrit Bharat Express';stops?:ExpressService['stops']};
const revisions:Record<string,Revision>={
  '17047':{number:'12729',from:'2027-01-01',kind:'Superfast Express'},
  '17048':{number:'12730',from:'2027-01-02',kind:'Superfast Express',stops:[[E,'05:51'],[CHZ,'06:00','06:03']]},
  '22731':{number:'17081',from:'2027-01-02',kind:'Express',
    stops:[[HYB,'22:37','22:40'],[BMT,'22:51','22:52'],[LPI,'23:14','23:15'],[W,'23:23']]},
  '22732':{number:'17082',from:'2027-01-03',kind:'Express',
    stops:[[W,'03:01'],[LPI,'03:09','03:10'],[BMT,'03:34','03:35'],[HYB,'04:30','04:33']]},
  '12785':{number:'17685',from:'2027-01-02',kind:'Express',stops:[[KCG,'19:02','19:05'],[S,'19:30']]},
  '12786':{number:'17686',from:'2027-01-03',kind:'Express',stops:[[S,'05:11'],[KCG,'05:40','05:43']]},
  '12787':{number:'17241',from:'2027-01-02',kind:'Express',stops:[[E,'19:07'],[CHZ,'19:15','19:25'],['north-edge','19:57']]},
  '12788':{number:'17242',from:'2027-01-03',kind:'Express'},
  '12789':{number:'17689',from:'2027-01-02',kind:'Express'},
  '12790':{number:'17690',from:'2027-01-03',kind:'Express'},
  '15673':{number:'17083',from:'2027-01-06',kind:'Amrit Bharat Express'},
  '15674':{number:'17084',from:'2027-01-05',kind:'Amrit Bharat Express'},
};

export function applyRenumbering(services:readonly ExpressService[]):ExpressService[]{
  return services.flatMap(service=>{
    const next=revisions[service.number];
    if(!next)return [service];
    const through=new Date(Date.parse(next.from)-86400000).toISOString().slice(0,10);
    const name=service.name.replace(service.kind??'Express',next.kind);
    return [{...service,through},{...service,...next,name,operator:service.operator??'South Central Railway'}];
  });
}
