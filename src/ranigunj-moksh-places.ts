import type { CitySite } from './city-site-places';
import plan from './ranigunj-moksh-plan.json';

const footprint=(mgk:boolean)=>{
  const blocks=plan.filter(p=>(p.kind==='mgk')===mgk);
  return {footprintIds:blocks.map(p=>p.id),footprintHeights:blocks.map(p=>p.height)};
};

export const sites:CitySite[]=[
  {
    key:'ranigunj:moksh-halls',id:'moksh-banquets-necklace-road',name:'Moksh Banquets',
    category:'Karbala Maidan · Banquet hall',center:[235.58,-274.62],span:5.9,angle:-1.37,lift:1.5,radius:14.8,
    importance:3,labelSpan:137,detailSpan:[49,113],...footprint(false),
    aliases:['Moksh Banquet Hall','Moksh Necklace Road'],
    fact:'The Garden, Grand and Lake-View halls share a forecourt facing Necklace Road near Karbala Maidan.',
  },
  {
    key:'ranigunj:moksh-mgk',id:'sreekar-mgk-ranigunj',name:'Sreekar MGK',
    category:'Ranigunj · Offices and banking',center:[242.28,-273.74],span:5.89,angle:1.643,lift:2.12,radius:3.41,
    importance:3,labelSpan:96,detailSpan:[49,113],...footprint(true),
    aliases:['MGK Sreekar','Hegde Fertility Secunderabad','Tata Capital Ranigunj','IDFC FIRST Bank Ranigunj','3D Car Care Ranigunj'],
    fact:'The MG Road entrance serves IDFC FIRST Bank at street level and the Tata Capital offices on the two floors above.',
  },
];
