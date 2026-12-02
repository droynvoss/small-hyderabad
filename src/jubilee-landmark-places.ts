import type { CitySite } from './city-site-places';
import footprints from './jubilee-landmarks-index.json';

export type JubileeLandmark = keyof typeof footprints;
export type JubileeLandmarkKey = `jubilee-landmark:${JubileeLandmark}`;

const locations = {
  apollo: {
    id:'apollo-health-city-jubilee-hills',name:'Apollo Health City',category:'Film Nagar · Hospital campus',
    center:[-544.3,-112.8],pin:[-555.8,-114.5],span:61,angle:2.81,lift:2.75,radius:35,importance:5,
    fact:'Apollo opened its Jubilee Hills hospital in 1988. Health City now combines clinical care, medical education and research on the Road No. 72 campus.',
    aliases:['Apollo Jubilee Hills','Apollo Hospitals Film Nagar','Apollo Hospitals Jubilee Hills'],
  },
  ttd: {
    id:'ttd-venkateswara-temple-jubilee-hills',name:'TTD Sri Venkateswara Swamy Temple',category:'Jubilee Hills · Hindu temple',
    center:[-512.8,-108.4],span:18,angle:-.74,lift:2.4,radius:9.5,importance:5,detailSpan:[75,199],
    fact:'Tirumala Tirupati Devasthanams consecrated the hilltop temple in March 2019. Its granite and gold-coloured towers rise above Road No. 86.',
    aliases:['TTD Jubilee Hills','Mini Tirumala','TTD Balaji Temple','Venkateswara Swamy Temple Jubilee Hills'],
    clearTrees:[-518.8,-112.8,-505.8,-104.8],
  },
  rama: {
    id:'ramanaidu-studios-film-nagar',name:'Ramanaidu Studios',category:'Film Nagar · Film studio',
    center:[-657.6,-97.1],pin:[-651.4,-97.1],span:26,angle:1.15,lift:2.3,radius:14,importance:4,
    fact:'Suresh Productions is headquartered at this Road No. 79 complex. The hillside lot has shooting floors, exterior sets and production facilities.',
    aliases:['Suresh Productions','Ramanaidu Film School','Ramanaidu Studio Film Nagar'],
  },
  padma: {
    id:'padmalaya-studios',name:'Padmalaya Studios',category:'Film Nagar · Film studio',
    center:[-668.0,-134.8],pin:[-674.7,-134.2],span:30,angle:-1.02,lift:1.45,radius:17,importance:4,
    fact:'The studio founded by actor Krishna and his brothers opened in Jubilee Hills in 1984. The Road No. 78 site has shooting floors and outdoor sets.',
    aliases:['Padmalaya Films','Padmalaya Studio','Krishna Padmalaya Studios'],
  },
  braou: {
    id:'ambedkar-open-university',name:'Dr. B.R. Ambedkar Open University',category:'Jubilee Hills · University',
    center:[-745.7,-303.2],pin:[-748.3,-298.0],span:64,angle:.66,lift:1.85,radius:35,importance:5,
    fact:'India’s first open university was established in 1982. Its 53-acre hill campus houses the student services building, the library and academic blocks.',
    aliases:['BRAOU','Ambedkar Open University','Telangana Open University','Dr BR Ambedkar Open University'],
  },
  blood: {
    id:'chiranjeevi-eye-blood-bank',name:'Chiranjeevi Eye and Blood Bank',category:'Jubilee Hills Check Post · Charitable centre',
    center:[-515.15,-258.5],span:12,angle:1.47,lift:.9,radius:5,importance:3,labelSpan:104,
    fact:'The charitable centre at Jubilee Hills Check Post collects donated blood and supports eye donation. Its entrance is on Road No. 1.',
    aliases:['Chiranjeevi Charitable Trust','Chiranjeevi Blood Bank','Chiranjeevi Eye Bank'],
  },
  mcr: {
    id:'mcr-hrd-institute',name:'Dr. MCR HRD Institute of Telangana',category:'Jubilee Hills · Civil service training campus',
    center:[-606.9,-429.6],pin:[-610.4,-420.2],span:55,angle:.54,lift:1.8,radius:29,importance:4,
    fact:'Telangana’s civil service training institute moved to this Jubilee Hills campus in 1988. The grounds include teaching blocks, hostels and the open-air Ramadasu Rangasthali.',
    aliases:['MCRHRDIT','MCR HRD','Marri Channa Reddy Human Resource Development Institute','MCR HRDI'],
  },
  fncc: {
    id:'film-nagar-cultural-centre',name:'Film Nagar Cultural Centre',category:'Film Nagar · Cultural and recreation club',
    center:[-578.7,-105.6],pin:[-583.2,-109.2],span:24,angle:.75,lift:1.55,radius:12,importance:4,
    fact:'Established in 1993 for the Telugu film community, the Road No. 6 club has event halls, guest rooms and sports facilities.',
    aliases:['FNCC','Film Nagar Cultural Center','Film Nagar Club'],
  },
  bhavan: {
    id:'bharatiya-vidya-bhavan-jubilee-hills',name:'Bharatiya Vidya Bhavan’s Public School',category:'Jubilee Hills · School',
    center:[-577.1,-153.9],pin:[-583.5,-153.6],span:28,angle:.9,lift:1.28,radius:16,importance:3,
    fact:'The school opened in 1979. Its Road No. 71 grounds include separate main and primary blocks, a hostel and a bus yard.',
    aliases:['Bhavans Jubilee Hills','BVB Public School','BVBPS Jubilee Hills','Bhavans Film Nagar'],
  },
  jhps: {
    id:'jubilee-hills-public-school',name:'Jubilee Hills Public School',category:'Jubilee Hills · School',
    center:[-596.8,-160.9],pin:[-602.0,-163.4],span:26,angle:.70,lift:1.65,radius:15,importance:3,
    fact:'The Road No. 71 school was founded in 1986. Its academic blocks line the campus edge beside the school’s open play area.',
    aliases:['JHPS','Jubilee Public School','Jubilee Hills Public School Road 71'],
  },
} satisfies Record<JubileeLandmark,Omit<CitySite,'key'|'footprintIds'>>;

export const jubileeLandmarks:CitySite[]=(Object.keys(locations) as JubileeLandmark[]).map(key=>({
  ...locations[key],
  key:`jubilee-landmark:${key}`,
  footprintIds:footprints[key].map(([id])=>id as string),
  footprintHeights:footprints[key].map(([,height])=>height as number),
}));
