import type { CitySite } from './city-site-places';

export type IcrisatKey = 'icrisat-campus';

export const icrisatSites: CitySite[] = [{
  key: 'icrisat-campus',
  id: 'icrisat-campus',
  name: 'ICRISAT',
  category: 'Patancheru · Agricultural research campus',
  center: [-2020.8, -1203],
  pin: [-2023.6, -1201.1],
  span: 135,
  angle: 2.42,
  lift: 1.35,
  radius: 126,
  importance: 5,
  detailSpan: [192, 398],
  labelSpan: 335,
  clearTrees: [-2031.3, -1207, -2012.9, -1177.05],
  fact: 'The International Crops Research Institute for the Semi-Arid Tropics opened its Patancheru headquarters in 1979. Its research farm uses both red and black soils to study dryland crops such as chickpea, sorghum and pearl millet.',
  aliases: ['ICRISAT Hyderabad', 'ICRISAT Patancheru', 'International Crops Research Institute for the Semi-Arid Tropics'],
  footprintIds: [
    '17fef3aa-33ec-4a88-a944-367dcb714fc0', 'b622cc3f-bf79-4f37-9d5d-956b415b4ef1',
    '04000a2b-b519-44c1-ba77-11850bb9caca', '48dcf709-afda-456e-9669-1e827a70e432',
    'bd53a4ce-24f4-4b91-be23-324eb8413adf', '8709873c-76ff-44c7-a341-70a853c6b015',
    'e6c8d84e-ab0a-416d-ab82-e70a6872949d', 'c4da998a-1915-4cb3-84b6-bb37dd8fc3cf',
    'ad3b8942-701d-4bfc-82bb-75f366f98b84', '449560cd-3e8a-46ec-ace8-17e65c756164',
    '99c0047e-c55f-4130-ba54-9c501c10c1c1', '9272f80a-3349-4518-8365-7a1942f01a4d',
    '4a60c872-29ae-4613-ba33-f2dff43e65a7', '00de16a7-888b-44a5-9a09-624ebea82f3b',
    'b2deb17e-86d9-4725-9e69-344cc4174b0f', 'cd0a8795-753a-43f0-9e36-e80860035d14',
    'dd2fc246-7205-4e70-ba46-63f5264e7306',
  ],
  footprintHeights: [1.23, .89, .39, .87, .88, .76, 1.06, 1.02, 1.02, .78, .41, .43, .42, .43, .45, .47, .36],
}];
