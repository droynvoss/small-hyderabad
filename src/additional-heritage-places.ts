import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';

type Landmark = 'asman-garh'|'bella-vista'|'shahi-masjid'|'yousufain'|'pahadi-shareef'|'khairatabad-mosque'|'toli-masjid'|'qutb-shahi-idgah';
export type AdditionalHeritageKey = `additional-heritage:${Landmark}`;
type HeritageSite = Omit<CitySite,'key'> & {key:AdditionalHeritageKey};

function place(key:Landmark,name:string,category:string,center:MapPoint,span:number,angle:number,lift:number,
  radius:number,fact:string,extra:Pick<HeritageSite,'footprintIds'|'footprintHeights'> & Partial<HeritageSite>):HeritageSite {
  return {
    key:`additional-heritage:${key}`,id:key,name,category,center,span,angle,lift,radius,fact,polar:.90,
    importance:4,detailSpan:[78,150],labelSpan:125,...extra,
  };
}

export const additionalHeritageSites:HeritageSite[] = [
  place('qutb-shahi-idgah','Qutb Shahi Idgah','Ibrahim Bagh · Open-air prayer wall',[-742.46,125.75],17,1.03,.65,8,
    'Sultan Quli’s prayer wall has a central qibla niche flanked by three arches on each side. The Aga Khan Trust for Culture conserved its carved stucco and ashlar bastions.',{
      aliases:['Purani Idgah','Idgah at the Seven Tombs','Qutb Shahi Heritage Park Idgah'],
      labelSpan:68,detailSpan:[96,165],clearTrees:[-743.0,124.27,-741.95,127.18],footprintIds:[],
    }),
  place('asman-garh','Asman Garh Palace','Malakpet · Heritage palace',[535.35,412.70],21,.92,1.55,7,
    'Sir Asman Jah built this Gothic Revival hunting lodge in 1885. The surviving villa and its gateway, shaped like a royal dastar, stand on the St. Joseph’s Public School grounds.',{
      aliases:['Asmangadh Palace','Asman Ghar Palace','Palace in the Sky','St Josephs Asmangadh Palace'],
      importance:5,detailSpan:[93,159],labelSpan:141,
      clearTrees:[533.85,411.49,537.88,414.12],
      footprintIds:['a79fe06f-c6cf-4354-b96b-65b8295739e2'],footprintHeights:[1.42],
    }),
  place('bella-vista','Bella Vista','Khairatabad · Heritage palace',[-63.96,-114.45],24,.54,1.68,12,
    'Muslehuddin Mohammed built the palace in 1905. It later became the residence of Prince Azam Jah and Princess Durru Shehvar. The Administrative Staff College of India has occupied it since 1956.',{
      aliases:['Bella Vista Palace','Administrative Staff College of India','ASCI Bella Vista'],
      importance:5,detailSpan:[89,155],labelSpan:141,
      clearTrees:[-68,-119.6,-59.2,-109.4],
      footprintIds:['edcac011-3df6-47e0-9c9a-c5bd1e27ffb1'],footprintHeights:[1.18],
    }),
  place('shahi-masjid','Shahi Masjid','Public Gardens · Royal mosque',[43.15,49.65],19,.87,1.5,7,
    'Mir Osman Ali Khan commissioned the royal mosque in Public Gardens, where he and his court prayed. It has three domes and two slender minarets.',{
      aliases:['Public Gardens Mosque','Masjid Awan e Shahi','Bagh e Aam Masjid','Royal Mosque'],
      clearTrees:[39.35,47.02,45.6,51.84],
      footprintIds:['04343b9d-4f2f-441d-a6b9-9ac86e6ab77f'],footprintHeights:[.91],
    }),
  place('yousufain','Dargah Yousufain','Nampally · Sufi shrine',[3.15,167.67],21,.7,1.25,9,
    'The twin shrine holds the tombs of the Sufi saints Yusufuddin and Sharifuddin. Urdu poets Daagh Dehlvi, Amir Minai and Fani Badayuni are buried in the adjoining cemetery.',{
      aliases:['Yousufain Dargah','Yusufain Dargah','Yousuf Baba Sharif Baba Dargah','Aghapura Dargah'],
      clearTrees:[1,164.4,5.3,169.1],
      footprintIds:['156cb761-11ad-42f3-8ea9-33f2b9a0b3a0','05184fea-5a4a-485d-b84a-e6b1fdcfd122'],
      footprintHeights:[.69,.48],
    }),
  place('pahadi-shareef','Pahadi Shareef Dargah','Pahadi Shareef · Hilltop shrine',[74.9,1528.8],36,-.65,1.65,17,
    'The hilltop shrine of Baba Sharfuddin is reached by a long stairway climbing the rocky slope above the settlement.',{
      aliases:['Pahadi Sharif','Pahadishareef Dargah','Baba Sharfuddin Dargah','Hazrat Baba Sharafuddin'],
      importance:5,detailSpan:[108,196],labelSpan:161,
      pin:[72,1531],clearTrees:[68.9,1524.7,77.8,1533.1],
      footprintIds:['7b218be7-5e01-4d02-87de-a438b0d422a6','3f27688e-23e5-4cf4-96c1-614135e5ad9b',
        '7cdc3758-5f12-442f-ba89-497cdcb987b3','caf332c7-84ac-431d-acbb-0b981f415876'],
      footprintHeights:[1.33,.65,.67,.62],
    }),
  place('khairatabad-mosque','Khairatabad Mosque','Khairatabad · Qutb Shahi mosque',[-17.98,-40.54],18,1.12,1.3,8,
    'Khair-un-Nissa Begum commissioned this Qutb Shahi mosque in the seventeenth century. The empty domed tomb beside the mosque has four small corner minarets.',{
      aliases:['Khairtabad Mosque','Khairtabad Masjid','Khairatabad Masjid','Khairunissa Tomb','Khair un Nissa Tomb'],
      clearTrees:[-18.77,-46.42,-14.9,-37.70],
      footprintIds:['68392e8a-22d3-4481-9b8e-a1274aafc6aa','326fe73f-4ae3-428c-899b-d6a0200b6b8c',
        'd6a639b9-c2db-4f73-a3b1-19e3b9d9e30c','5b01ec40-fdb8-4e48-98a3-9094e434e169'],
      footprintHeights:[.97,.45,.58,1.16],
    }),
  place('toli-masjid','Toli Masjid','Karwan · Qutb Shahi mosque',[-276.22,337.68],20,1.47,1.5,8,
    'Mir Musa Khan built Toli Masjid in the seventeenth century. Five carved arches face the stepped terrace, with lattice screens and richly worked twin minarets overhead.',{
      aliases:['Toli Mosque','Toli Masjid Karwan','Damri Masjid'],
      importance:5,detailSpan:[93,159],labelSpan:144,
      clearTrees:[-277.8,335.45,-273.6,339.5],
      footprintIds:['48c53fab-35f8-4e94-925b-fd742410a2cc','cbd2dc96-f156-4055-a1dd-eb6a5cdd24b5'],
      footprintHeights:[.92,.42],
    }),
];

