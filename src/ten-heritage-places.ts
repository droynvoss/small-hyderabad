import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import numaishFootprints from './numaish-footprints.json';

type SiteId = 'numaish' | 'paigah-palace' | 'goshamahal-baradari' | 'balkampet-temple';
export type TenHeritageKey = `ten-heritage:${SiteId}`;
type HeritageSite = Omit<CitySite, 'key'> & {key: TenHeritageKey};

type Footprint = [id:string,height:number];

const paigah:Footprint[] = [
  ['6fc29dc1-e35f-4d3f-86e7-41227a68ed0c', 1.36],
  ['947ae305-6707-4c85-9b13-a2f4f16a93b2', 1.37],
  ['c9735be0-f6e7-4231-b660-faf879ec55ad', 1.02],
];

const baradari:Footprint[] = [
  ['c870e0b6-0312-48e7-9724-7e5070fff711', 1.16],
];

const temple:Footprint[] = [
  ['fa37defa-588b-4ba6-b504-d3a79a94e598', .74],
  ['c4f2a40a-1703-46bd-a6ff-6ea6141d9dab', .60],
  ['45731900-fd9f-4ece-a3dd-4b6dc5fd1f48', 1.31],
  ['890f2b9e-5830-4a1b-9387-b79d539f201a', .22],
  ['51fe3734-6d23-4600-a307-24a8742c0903', .22],
  ['eb7f4ce5-6072-48e1-9b8b-7bba5f1f17ae', .22],
];

function site(id: SiteId, name: string, category: string, center: MapPoint, span: number,
  angle: number, lift: number, radius: number, fact: string, aliases: string[],
  footprints: Footprint[], options: Partial<HeritageSite> = {}): HeritageSite {
  return {
    key: `ten-heritage:${id}`, id, name, category, center, span, angle, lift, radius, fact, aliases,
    importance: 5, detailSpan: [76,138], labelSpan: 118, polar: .91,
    footprintIds: footprints.map(([id])=>id), footprintHeights: footprints.map(([,height])=>height),
    ...options,
  };
}

export const tenHeritageSites: HeritageSite[] = [
  site('numaish','Numaish Exhibition Grounds','Nampally · Annual fair',[54.65,215.7],42,.44,1.55,32,
    'The All India Industrial Exhibition moved to the Nampally grounds in 1946. The miniature shows a fair in season, with temporary stalls, lights and a giant wheel.',
    ['Exhibition Grounds','All India Industrial Exhibition','AIIE','Nampally Exhibition','Ajanta Gate','Numaish Masnuat-e-Mulki'],
    numaishFootprints as Footprint[],{pin:[52.1,212.6],detailSpan:[117,190],labelSpan:153,clearTrees:[35.9,214.6,72.2,223.9]}),
  site('paigah-palace','Paigah Palace','Begumpet · Heritage palace',[116.52,-390.52],17.6,.43,1.45,7,
    'Built for Sir Viqar-ul-Umra, the Begumpet palace has a neoclassical portico and deep arcaded verandahs. It later housed the U.S. Consulate General. HMDA began restoring the palace and its annexes for offices.',
    ['Begumpet Paigah Palace','Paigah Palace Begumpet','Devdi Iqbal-ud-Daula','Former US Consulate Begumpet'],
    paigah,{pin:[116.2,-390.33],clearTrees:[114.74,-391.2,118.42,-388.7]}),
  site('goshamahal-baradari','Goshamahal Baradari','Goshamahal · Qutb Shahi heritage',[56.58,253.40],14.5,2.76,1.23,6,
    'A surviving Qutb Shahi guesthouse with carved lattice screens and a projecting bay. Freemasons have occupied the hall since 1933.',
    ['Gosha Mahal Baradari','Freemasons Hall Goshamahal','Goshamahal Masonic Hall','Gosha Mahal Palace','Baradari Gosha Mahal'],
    baradari,{clearTrees:[55.08,252.07,57.8,255.34]}),
  site('balkampet-temple','Balkampet Yellamma Temple','Balkampet · Hindu temple',[-169.42,-473.35],12.2,1.42,2.19,8,
    'Dedicated to Renuka Yellamma, the temple is known for Yellamma Kalyanam and Bonalu. The painted tower rises above a compact precinct just off Balkampet Road.',
    ['Balkampet Renuka Yellamma Temple','Yellamma Pochamma Devasthanam','Balkampet Temple','Renuka Yellamma Devasthanam','Balkampet Yellamma'],
    temple,{pin:[-168.87,-473.85],clearTrees:[-173.05,-475.48,-166.96,-470.96]}),
];
