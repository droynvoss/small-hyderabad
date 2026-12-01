import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import index from './kukatpally-landmark-index.json';

type Landmark = keyof typeof index;
export type KukatpallyLandmarkKey = `kukatpally-landmark:${Landmark}`;

type Entry = {
  id: string; name: string; category: string; fact: string; aliases: string[];
  span: number; angle: number; lift: number; importance: number; pin?: MapPoint;
};

const entries: Record<Landmark, Entry> = {
  idl: {
    id:'idl-lake',name:'IDL Lake',category:'Kukatpally · Lake and waterfront',
    fact:'Also called Rangadhamuni Cheruvu, IDL Lake gained a landscaped 568-metre public bund in 2023. Food carts gather along the approach.',
    aliases:['Rangadhamuni Cheruvu','IDL Lake Viewpoint','IDPL Tank','IDL Lake Kukatpally','IDL Lake Food Street'],
    span:83,angle:1.14,lift:.2,importance:5,pin:[-532.75,-819.43],
  },
  temple: {
    id:'kphb-venkateswara-swamy-temple',name:'Sri Venkateswara Swamy Temple, KPHB',category:'KPHB Phase 3 · Temple',
    fact:'The Phase 3 temple is dedicated to Sri Venkateswara and Padmavathi. Its Raja Gopuram leads to a compound with several smaller shrines.',
    aliases:['Sri Venkateswara Swamy Temple KPHB Phase 3','Sri Padmavati Sametha Sri Venkateswara Swamy Temple','KPHB Venkateshwara Swamy Temple'],
    span:15,angle:-.25,lift:.85,importance:3,
  },
  bazaar: {
    id:'kphb-rythu-bazaar',name:'KPHB Rythu Bazaar',category:'Dharma Reddy Colony · Farmers’ market',
    fact:'The two-storey market opened in 2022 with 447 stalls and 23 shuttered shops. Growers sell produce directly to shoppers.',
    aliases:['Kukatpally Rythu Bazaar','Rythu Bazar KPHB','Rhythu Bazaar','Model Rythu Bazaar','Raithu Bazaar JNTU'],
    span:18,angle:-1.5,lift:.65,importance:3,
  },
  theatre: {
    id:'viswanath-70mm-theatre',name:'Viswanath 70mm Theatre',category:'KPHB · Single-screen cinema',
    fact:'This single-screen cinema faces the Mumbai Highway near KPHB Colony Metro. Its turquoise arcade and wide marquee date from its years as a neighbourhood picture house.',
    aliases:['Viswanath Theatre','Vishwanath Theatre','Viswanath 70 MM','Viswanath Cinema','Vishwanath 70mm Kukatpally'],
    span:16,angle:-.24,lift:.74,importance:3,
  },
  park: {
    id:'kphb-butterfly-park',name:'KPHB Butterfly Park',category:'KPHB · Neighbourhood garden',
    fact:'GHMC opened this butterfly-themed pocket park in 2023. Its painted walls, wing sculpture and benches occupy a narrow strip of garden.',
    aliases:['Butterfly Park Kukatpally','Butterfly Theme Park','KPHB Butterfly Theme Park'],
    span:11,angle:.76,lift:.22,importance:2,
  },
  amber: {
    id:'pragathi-nagar-lake',name:'Pragathi Nagar Lake',category:'Pragathi Nagar · Lake',
    fact:'Also called Ambir or Ambar Cheruvu, the lake borders the residential streets of Pragathi Nagar. HYDRAA began restoration work on the lake in 2026.',
    aliases:['Ambir Cheruvu','Amber Cheruvu','Ambar Cheruvu','Pragati Nagar Lake','Pragathi Nagar Cheruvu'],
    span:108,angle:-1.35,lift:.2,importance:5,pin:[-787.2,-1175.9],
  },
  jagad: {
    id:'jagadgirigutta-venkateswara-temple',name:'Sri Laxmi Venkateshwara Swamy Temple',category:'Jagadgirigutta · Hill temple',
    fact:'The Venkateshwara Steps climb a granite hill to the shrine. The nearby Salasar Hanuman shrine is part of the hill’s temple complex.',
    aliases:['Jagadgirigutta Temple','Sri Lakshmi Venkateswara Swamy Temple Jagadgiri Gutta','Jagathgiri Gutta Temple','Venkateshwara Steps'],
    span:29,angle:.57,lift:.55,importance:4,
  },
  ramdev: {
    id:'ramdevrao-hospital-sivananda',name:'Ramdevrao Hospital and Sivananda Rehabilitation Home',category:'Kukatpally · Medical campus',
    fact:'Ramdevrao Hospital is run by Sivananda Rehabilitation Home. The campus behind it grew from the rehabilitation home’s work with people affected by leprosy.',
    aliases:['Ramdevrao Hospital','Ramdev Rao Hospital','Sivananda Rehabilitation Home','Sivananda Leprosy Home','Institute of Health Systems Kukatpally'],
    span:49,angle:1.3,lift:.8,importance:4,pin:[-618.87,-949.37],
  },
  usha: {
    id:'usha-mullapudi-cardiac-centre',name:'Usha Mullapudi Cardiac Centre',category:'Gajularamaram · Cardiac hospital',
    fact:'The centre on Gajularamaram Road specialises in cardiac care and heart surgery. It also houses a blood bank.',
    aliases:['Usha Mullapudi Cardiac Center','UMCC','Usha Mullapudi Hospital','Usha Mullapudi Blood Bank','Usha Mullapudi Cardiac Centre Rhoda Mistri Nagar'],
    span:36,angle:-1.19,lift:1.45,importance:4,pin:[-379.1,-1288.0],
  },
  fly: {
    id:'babu-jagjivan-ram-flyover',name:'Babu Jagjivan Ram Flyover',category:'Balanagar · Road flyover',
    fact:'The six-lane flyover opened in 2021. It carries through traffic over the Balanagar junction on the approach from Narsapur Y Junction.',
    aliases:['Balanagar Flyover','Babu Jagjivanram Flyover','Babu Jagjivan Ram Bridge','Balanagar Narsapur Flyover'],
    span:114,angle:.46,lift:1.15,importance:5,
  },
};

export const kukatpallyLandmarks: CitySite[] = (Object.entries(entries) as [Landmark,Entry][]).map(([key,entry])=>{
  const {center,radius,footprints}=index[key];
  return {
    ...entry,key:`kukatpally-landmark:${key}`,center:center as MapPoint,radius,
    footprintIds:footprints.map(([id])=>id as string),
    footprintHeights:footprints.map(([,height])=>height as number),
    detailSpan:[Math.max(40,entry.span*1.15),Math.max(86,entry.span*2.1)],
    labelSpan:Math.max(entry.importance>=4?145:95,entry.span*2.15),
  };
});

