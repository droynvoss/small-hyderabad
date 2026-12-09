import type { CitySite } from './city-site-places';
import survey from './neighborhood-landmark-buildings.json';

type Landmark='mushk'|'beer'|'bal'|'mosque'|'college'|'ram'|'masab'|'forest'|'bath'|'sund';
export type NeighborhoodLandmarkKey=`neighborhood-landmark:${Landmark}`;

// Dome, gateway, and sarai footprints replaced by the surveyed compound.
export const retiredMusheerabadFootprints=[
  '62e39d88-510a-4596-9c3f-763ec42b7aac',
  'a3aec514-cf41-4f9e-8362-4fa80475c328',
  '9ee45f93-1bd3-44a8-a12a-836676d1d378',
  'a9c53161-c9c3-498f-8bd7-901c2ecf69bd',
  '11429dc3-23ac-4c32-a751-579db240c66c',
];

const courtyardFootprints={
  beer:[
    '6e4686a6-b433-4bf9-b0bd-b417ffc6c152',
    '6a44058d-ba2b-4b9f-bba3-26e503f3db9a',
  ],
} satisfies Partial<Record<Landmark,string[]>>;

function place(key:Landmark,entry:Omit<CitySite,'key'|'footprintIds'>):CitySite {
  const modeled=key in survey?survey[key as keyof typeof survey].map(building=>building.id):[];
  const footprintIds=[...modeled,...(courtyardFootprints[key as keyof typeof courtyardFootprints]??[])];
  return {key:`neighborhood-landmark:${key}`,footprintIds,...entry};
}

export const neighborhoodLandmarks:CitySite[]=[
  place('mushk',{
    id:'mushk-mahal',name:'Mushk Mahal',category:'Attapur · Qutb Shahi palace ruin',
    center:[-348.28,440.04],span:22,angle:2.30,polar:1.02,lift:.95,radius:12,importance:5,detailSpan:[75,132],labelSpan:155,
    clearTrees:[-349.82,439.03,-346.45,441.25],aliases:['Miyan Mishk Mahal','Mishk Mahal','Mushk Mahal Attapur'],
    fact:'The two-storey palace survives amid open scrub in Attapur. Sections of its arched gallery and masonry are in ruins.',
  }),
  place('beer',{
    id:'beeramguda-shivalayam',name:'Beeramguda Shivalayam',category:'Beeramguda Gutta · Hilltop temple',
    center:[-1687.93,-1275.08],span:32,angle:-.58,polar:.95,lift:1.12,radius:29,importance:5,detailSpan:[135,219],labelSpan:215,
    clearTrees:[-1691.51,-1278.23,-1683.12,-1272.81],aliases:['Beeramguda Gutta','Sri Bhramarambha Mallikarjuna Swamy Temple','Beeramguda Temple'],
    fact:'The Mallikarjuna Swamy complex stands on Beeramguda Gutta. Its temple court, entrance tower and approach sit among granite outcrops.',
  }),
  place('bal',{
    id:'balapur-ganesh-mandapam',name:'Balapur Ganesh Mandapam',category:'Balapur · Festival pavilion',
    center:[364.37,1053.7],span:13,angle:2.85,polar:.93,lift:.55,radius:8,importance:4,detailSpan:[64,124],labelSpan:130,
    aliases:['Balapur Ganesh Chowk','Balapur Ganesh Temple','Balapur Ganesh Pandal'],
    fact:'Balapur’s Ganesh mandapam stands on a village square. The annual laddu auction and immersion procession make this junction a festival landmark.',
  }),
  place('mosque',{
    id:'jama-masjid-musheerabad',name:'Jama Masjid, Musheerabad',category:'Musheerabad · Qutb Shahi mosque',
    center:[347.69,-148.03],span:18,angle:-1.05,polar:.90,lift:1.26,radius:9,importance:5,detailSpan:[76,142],labelSpan:137,
    clearTrees:[343.9,-150.49,350.98,-145.25],aliases:['Musheerabad Mosque','Masjid-e-Kalan','Mushirabad Masjid','Musheerabad Badi Masjid'],
    fact:'The historic mosque has five arched bays between two minarets. A newer covered prayer area occupies much of the courtyard.',
  }),
  place('college',{
    id:'pjtau-rajendranagar',name:'College of Agriculture, Rajendranagar',category:'Rajendranagar · University and research fields',
    center:[-530,922],pin:[-493.4,927.13],span:78,angle:.54,polar:.9,lift:1.68,radius:101,importance:4,detailSpan:[145,255],labelSpan:224,
    aliases:['PJTAU','PJTSAU','Professor Jayashankar Telangana Agricultural University','Rajendranagar Agriculture College','Agriculture College Farm'],
    fact:'The College of Agriculture is part of Professor Jayashankar Telangana Agricultural University. Research plots and irrigation channels extend west of the teaching buildings.',
  }),
  place('ram',{
    id:'ramanthapur-pedda-cheruvu',name:'Ramanthapur Pedda Cheruvu',category:'Ramanthapur · Lake and bund',
    center:[798,39],pin:[800.1,47.8],span:40,angle:.48,polar:.92,lift:.30,radius:31,importance:4,detailSpan:[98,183],labelSpan:188,
    aliases:['Ramanthapur Lake','Ramanthapur Cheruvu','Pedda Cheruvu Ramanthapur','Ramanthapur Pedda Cheruvu Bund'],
    fact:'The lake sits between Ramanthapur’s residential lanes and the main road. Restoration work has reshaped parts of the shore and bund.',
  }),
  place('masab',{
    id:'masab-lake-park',name:'Masab Lake Park',category:'Turkayamjal · Lakeside garden',
    center:[1294.83,1331.1],span:34,angle:1.30,polar:.99,lift:.36,radius:74,importance:3,detailSpan:[123,222],labelSpan:162,
    aliases:['Turkayamjal Lake Park','Turkayamjal Lake View Point','Masab Cheruvu','Injapur Cheruvu','Turkayamjal Cheruvu'],
    fact:'The lakeside park stands along the Turkayamjal bund. Its seated Buddha and landscaped viewing area look across Masab Cheruvu.',
  }),
  place('forest',{
    id:'pranavayu-urban-forest-park',name:'Pranavayu Urban Forest Park',category:'Gajularamaram · Urban forest',
    center:[-465,-1461],pin:[-473.2,-1431.8],span:66,angle:.70,polar:.88,lift:.4,radius:44,importance:4,detailSpan:[139,239],labelSpan:228,
    aliases:['Pranavayu Oxygen Park','Pranavayu Urban Oxygen Park','Gajularamaram Forest Park'],
    fact:'Looping paths through scrub, wooded slopes and clearings form Pranavayu Urban Forest Park in Gajularamaram.',
  }),
  place('bath',{
    id:'bathukamma-kunta',name:'Bathukamma Kunta',category:'Bagh Amberpet · Neighborhood lake',
    center:[507.92,121.54],pin:[507.72,129.09],span:24,angle:.63,polar:.94,lift:.28,radius:15,importance:4,detailSpan:[77,140],labelSpan:147,
    aliases:['Batkammakunta','Bathakamma Kunta','Errakunta','Bathukamma Kunta Amberpet'],
    fact:'The revived neighborhood lake has a paved ring and a broad stepped bank used during Bathukamma celebrations.',
  }),
  place('sund',{
    id:'sundarayya-vignana-kendram',name:'Sundarayya Vignana Kendram and Park',category:'Bagh Lingampally · Cultural centre and park',
    center:[351.6,76.03],pin:[354.86,78.48],span:24,angle:2.3,polar:.97,lift:1.13,radius:16,importance:4,detailSpan:[88,154],labelSpan:146,
    clearTrees:[353.54,75.43,358.9,82.38],aliases:['Sundarayya Park','Sundarayya Vignana Kendram','Sundaraiah Park','Sundarayya Auditorium','Bagh Lingampally Park'],
    fact:'The library and auditorium face Sundarayya Park across Bagh Lingampally Road. Paths inside the park connect the wooded edge with the central lawn.',
  }),
];
