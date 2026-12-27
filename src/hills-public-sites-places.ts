import type { CitySite } from './city-site-places';
import { banjaraRoadsideSites, type BanjaraRoadsideSite } from './banjara-roadside-places';
import apartments from './green-valley-apartments.json';
import civicLandscape from './banjara-civic-landscape.json';
import type { MapPoint } from './transit-data';

const sites = {
  golden: {"id":"hare-krishna-golden-temple", "name":"Hare Krishna Golden Temple", "category":"Banjara Hills · Hindu temple", "center":[-370.5, -65.6], "span":17, "angle":2.05, "radius":10, "importance":5, "lift":0.6, "labelSpan":312, "aliases":["Lakshmi Narasimha Swamy Temple", "Golden Temple NBT Nagar"], "fact":"The temple crowns the rocky hill above NBT Nagar. Its gold-coloured tower rises above the temple hall and the approach climbs from the road.", "footprintIds":["f72c2567-824f-4680-8a56-255cabbc9940", "07a08dbc-b3d1-48ce-995c-1e8cd9283a67", "c85e181d-984f-4f93-9487-4b8c6c8eeb81", "6a38d1f8-8f78-447c-8bba-fe13bffe2e55", "76cc4adc-05bb-4303-8822-3c454c102aae", "abaad620-d724-40e3-a312-ea696e5c40ef", "0a28c699-0961-4599-b9b9-ca08202cc218", "f06f43cb-a489-482c-b419-44e6537a5882", "315a1feb-418c-4558-b235-51eccd25a807", "7282f5b5-5ac1-438a-ad14-1a97ed2d05c2", "b5477332-0179-4bcd-b196-136bc9af16a5", "3909198e-39f0-4ce4-9d84-b51cbf4ffbf4", "a9e7636b-72db-4fbb-9ffe-4048695a5ca9", "1cfd9e54-a58b-422b-9004-d91dbe60e290", "12fea1a4-db34-42b1-9c40-ce67a082af88", "3bcee411-a5a7-4bef-ab00-e811b9e5fe15", "fc727e81-f633-43eb-9f60-241cb9fe04b7", "61f734da-0719-4484-9fcc-7d0ef3d9c4f2", "05d0d3f9-a423-4759-9b33-c503b9cf668d"], "footprintHeights":[1.21, 0.46, 0.45, 0.56, 0.76, 0.4, 0.56, 0.43, 0.3, 0.27, 0.21, 0.22, 0.26, 0.27, 0.31, 0.26, 0.22, 0.32, 0.26]},
  stateGallery: {"id":"state-gallery-of-art", "name":"State Gallery of Art", "category":"Kavuri Hills · Art gallery", "center":[-712.6, -350.3], "span":24, "angle":0.85, "radius":15, "importance":5, "lift":0.6, "labelSpan":130, "aliases":["State Art Gallery", "Chitramayi Gallery of Fine Art"], "fact":"The State Gallery of Art hosts exhibitions in its Kavuri Hills complex, where landscaped approaches connect the gallery buildings and outdoor spaces.", "footprintIds":["79d9791f-49aa-4d0f-a504-2838b1ae5763", "22649fc9-212c-4bc3-9889-1674b472faba", "c067cf41-ba08-421e-a5f7-514621cdb786", "4efcdb87-503b-48b4-9a6d-0b370120aece", "9d875e4e-f36b-442c-930e-3c41f23ebf54", "b7deed3e-7ed8-4fdf-a30b-2090ccba0331", "723423a2-6b1d-4544-a7ce-a746c08213f2", "4d583f6f-851b-4c45-8777-d144068f0130", "3e587350-f03a-46a9-bfee-998a8af0dd68", "8de43801-6882-461c-87ff-29f5b20da0a9"], "footprintHeights":[0.89, 1.09, 0.45, 0.34, 0.2, 0.25, 0.21, 0.31, 0.24, 0.23]},
  daiva: {"id":"film-nagar-daiva-sannidhanam", "name":"Film Nagar Daiva Sannidhanam", "category":"Film Nagar · Hindu temple", "center":[-576.5, -117.65], "span":13, "angle":2.0, "radius":6, "importance":4, "lift":0.6, "labelSpan":130, "aliases":["Daiva Sannidhanam", "Film Nagar Temple"], "fact":"The Film Nagar temple complex brings several shrines together on the hillside beside the Film Nagar Society Complex.", "footprintIds":["475e39d6-0940-4b06-b46f-697195bb5610", "c4df66e8-c4cc-4464-8f25-80baa2adb994", "b4b4f944-7ebb-46de-9c11-04df69227228", "5489c92b-e66b-4781-ad45-18213281b2d3", "5710f2d5-970e-438a-a6e3-60142ed48155", "9a60d528-c990-479f-87a4-770299a460e5"], "footprintHeights":[0.76, 0.55, 0.68, 0.34, 0.23, 0.25]},
  filmChamber: {"id":"telugu-film-chamber", "name":"Telugu Film Chamber of Commerce", "category":"Film Nagar · Film industry", "center":[-575.8, -121.3], "span":15, "angle":2.08, "radius":8, "importance":3, "lift":0.6, "labelSpan":110, "aliases":["Film Chamber", "Dr D Ramanaidu Building", "Film Nagar Society Complex"], "fact":"The Telugu film industry trade body’s headquarters and preview theatre are in the Dr. D. Ramanaidu Building Complex.", "footprintIds":["f349eb45-b2d3-4f77-a108-6e61248ac939", "b54226ec-628d-46bc-b142-ff0ee45b2cb2", "1e4edac6-01b3-4542-96dc-b5e883815b0c", "7b24b67a-4cfc-417a-95cb-9565ca492efd"], "footprintHeights":[0.98, 0.33, 0.26, 0.29]},
  play: {"id":"jubilee-hills-pet-play-park", "name":"GHMC Pet and Play Park", "category":"Jubilee Hills · Park", "center":[-709.5, -322.5], "span":19, "angle":0.78, "radius":9, "importance":3, "lift":0.6, "labelSpan":110, "aliases":["GHMC Children’s Play Park", "Pet & Play Park"], "fact":"The Jubilee Hills recreation space has separate areas for play and pets.", "footprintIds":[], "footprintHeights":[]},
  butterfly: {"id":"parvathaneni-upendra-park", "name":"Parvathaneni Upendra Park", "category":"Jubilee Hills · Garden", "center":[-601.2, -376.3], "span":25, "angle":0.92, "radius":13, "importance":4, "lift":0.6, "labelSpan":130, "aliases":["Butterfly Park", "Butterfly Park Jubilee Hills", "Butterfly Garden", "Upendra Park"], "fact":"GHMC renamed Jubilee Hills’ Butterfly Park in honour of Parvathaneni Upendra. The planted grounds occupy a narrow strip between neighbourhood streets.", "footprintIds":["07c924fd-c485-4431-9af8-fe07df100c85"], "footprintHeights":[0.21]},
  manam: {"id":"manam-chocolate-karkhana", "name":"Manam Chocolate Karkhana", "category":"Banjara Hills · Chocolate maker", "center":[-353.7, -82.9], "span":13, "angle":0.35, "radius":6, "importance":4, "lift":0.6, "labelSpan":294, "aliases":["Manam Banjara Hills", "Manam Road 12"], "fact":"Manam’s Road No. 12 flagship combines a chocolate workshop, a shop and an atrium café.", "footprintIds":["ceae8a30-34c7-4475-aebb-bbc2fee43b8f", "6cc5ba4b-20ee-4199-8aea-8dc1d46dd6d9"], "footprintHeights":[1.01, 0.53]},
  srishti: {"id":"srishti-art-gallery", "name":"Srishti Art Gallery", "category":"Jubilee Hills · Art gallery", "center":[-515.4, -327.9], "span":13, "angle":1.1, "radius":5, "importance":3, "lift":0.6, "labelSpan":110, "aliases":["Shrishti Art Gallery", "Srishti Art"], "fact":"The independent gallery on Road No. 15 shows contemporary Indian painting, sculpture and other media.", "footprintIds":["31daddc8-a952-41ef-8ffc-499459894700"], "footprintHeights":[0.69]},
  roastery: {"id":"roastery-coffee-house-banjara", "name":"Roastery Coffee House", "category":"Banjara Hills · Cafe", "center":[-355.5, -203.5], "pin":[-355.63, -202.94], "span":4.7, "angle":-0.245, "radius":5, "importance":3, "lift":0.6, "labelSpan":110, "aliases":["Roastery Banjara Hills", "Roastery Road 14"], "fact":"Roastery’s first café occupies a bungalow on Road No. 14, with shaded garden seating around it.", "footprintIds":["9b3d29d1-ad33-4438-877d-486daf4ea588", "959149f6-cbdd-4171-8fd2-993209ffe608"], "footprintHeights":[0.4, 0.22]},
  jrc: {"id":"jrc-conventions", "name":"JRC Conventions", "category":"Shaikpet · Convention centre", "center":[-741.1, -109.0], "span":31, "angle":1.8, "radius":20, "importance":4, "lift":0.6, "labelSpan":130, "aliases":["JRC Convention Centre", "JRC Conventions and Trade Fairs"], "fact":"The convention hall sits beside Shaikpet’s main road, with arrival courts and open event space.", "footprintIds":["16d62a74-edc0-4a30-98af-bb404cbf9b32", "e93abf81-d690-4ced-b15b-b631a3e9721a", "56009bea-a110-463c-b690-e5513b99db10", "a1f297b2-a30b-498b-b111-1257668e995c", "b1ef0eb5-3a33-4283-89c9-16e94898b9b4", "77dfe4ec-30c7-4ff2-a80f-a05137f823da", "2e118dc9-9d9c-4b63-81d2-f92ce5a16f7b", "5937bcde-60bc-43d5-aa71-da7c46a3692b", "93108d4a-6a1d-41d2-814a-efe2bcbc1d3c", "f3658f80-21dc-44b6-8768-73c495b1a882", "93439d23-7f62-43b0-9511-3a3cf34a1847", "82931450-76d8-42c4-9530-cebaa125d2b1", "c62a4dbc-798f-4f79-84d4-8ca9d1ac1d4e", "de333875-4ae4-48ba-9487-0a66e596b1d9", "1e16423f-cd53-43ff-a3f2-7a2b48784ced", "de9788a1-0cde-4bd7-8504-9165925cb0a3", "bb5190b2-0c49-452b-ba7c-85a8fdaf018b", "69e494ef-78a5-45d4-8c30-ad2016d25178", "8ebae578-5411-4b21-a092-31c40fed1e45", "bb9bc95e-4cdb-45ff-843c-e9090f473f70", "5ddcd663-e086-4c04-bf74-ab0eb8413580"], "footprintHeights":[0.36, 0.63, 0.31, 0.3, 0.38, 0.38, 0.47, 0.2, 0.2, 0.3, 0.19, 0.15, 0.18, 0.2, 0.2, 0.2, 0.22, 0.26, 0.24, 0.21, 0.19]},
  krish: {"id":"krishnama-house", "name":"Krishnama House", "category":"Banjara Hills · Office building", "center":[-252.6, -165.7], "span":13, "angle":1.0, "radius":7, "importance":4, "lift":0.92, "labelSpan":130, "aliases":["Krishnamma House", "Honeywell Banjara Hills", "Honeywell Automation"], "fact":"The office building by Roads 4 and 7 houses Honeywell and street-facing commercial space.", "footprintIds":["16284435-b5d0-4bef-9153-50edb07981fe"], "footprintHeights":[2.16]},
  vimbri: {"id":"vimbri-boulevard", "name":"Vimbri Boulevard", "category":"Banjara Hills · Commercial building", "center":[-234.62, -179.29], "span":13, "angle":0.9, "radius":6, "importance":3, "lift":0.92, "labelSpan":110, "aliases":["Vimbari Boulevard", "Vimbri Green Valley"], "fact":"The Green Valley commercial building has shops along its street frontage and a rooftop terrace shared with Habitat Cafe.", "footprintIds":["bbfaf0c6-af96-493d-85b9-81e371278379"], "footprintHeights":[1.82]},
  habitat: {"id":"habitat-cafe-banjara", "artworkSiteId":"vimbri-boulevard", "name":"Habitat Cafe", "category":"Banjara Hills · Rooftop cafe", "center":[-233.98, -178.83], "span":13, "angle":0.65, "radius":5, "importance":3, "lift":2.08, "labelSpan":96, "aliases":["Habitat Cafe Banjara Hills", "Habitat Coffee"], "fact":"Habitat Cafe has planted outdoor seating and an indoor dining room on the Vimbri Boulevard terrace.", "footprintIds":[], "footprintHeights":[], "labelRequiresModel":false},
  rock: {"id":"lumbini-rockastle", "name":"Lumbini Rock Castle", "category":"Banjara Hills · Residences", "center":[-234.8, -184.1], "span":13, "angle":0.85, "radius":8, "importance":3, "lift":0.92, "labelSpan":242, "aliases":["Lumbini Rockastle", "Lumbini Rockcastle", "Green Valley Apartments"], "fact":"The Road No. 6 apartment block follows the curve of the Green Valley hillside.", "footprintIds":["92f1119e-822a-4102-a365-88f843dbf0ed"], "footprintHeights":[1.79]},
  dse: {"id":"delhi-school-of-excellence-banjara", "name":"Delhi School of Excellence", "category":"Banjara Hills · School", "center":[-229.03, -180.92], "span":13, "angle":0.55, "radius":7, "importance":4, "lift":0.6, "labelSpan":130, "aliases":["DSE Banjara Hills", "Delhi School of Excellence Road 6"], "fact":"The Banjara Hills campus sits off Road No. 6, with its main classroom block set back from the street.", "footprintIds":["339b1979-9fe1-4f98-9c61-f768101bfbb5", "e3a4502b-9cb5-4567-be9a-5881407654ab"], "footprintHeights":[1.18, 0.28]},
} satisfies Record<string,Omit<CitySite,'key'>>;

export type HillsPublicSite = BanjaraRoadsideSite | keyof typeof sites | keyof typeof apartments | 'gems' | 'ashok' | 'ministers-clubhouse' | 'ministers-grounds';
export type HillsPublicSiteKey = `hills-public:${HillsPublicSite}`;

export const hillsPublicSites:CitySite[]=(Object.keys(sites) as (keyof typeof sites)[]).map(name=>({
  ...sites[name],
  key:`hills-public:${name}`,
}));

hillsPublicSites.push(
  ...banjaraRoadsideSites,
  {
    key:'hills-public:ashok',id:'ashok-vihar-banjara-hills',name:'Ashok Vihar',
    category:'Banjara Hills · Official residence',center:civicLandscape.ashok.center as MapPoint,
    span:22,angle:-.68,lift:1.04,radius:13,importance:3,detailSpan:[68,131],labelSpan:119,
    aliases:['Telangana Chief Justice Bungalow','Ashok Vihar Bungalow'],
    fact:'Ashok Vihar is an official residence set among mature trees and granite on the Banjara Hills slope.',
    footprintIds:[civicLandscape.ashok.block.id],footprintHeights:[civicLandscape.ashok.block.h],
  },
  {
    key:'hills-public:ministers-clubhouse',id:'ministers-quarters-clubhouse',name:'Ministers Quarters Club House',
    category:'Banjara Hills · Clubhouse',center:civicLandscape.clubhouse.center as MapPoint,
    span:16,angle:.75,lift:.84,radius:9,importance:3,detailSpan:[55,108],labelSpan:117,
    aliases:['Ministers Quarters Clubhouse','Minister Quarters Club House'],
    fact:'The low, two-wing clubhouse borders the wooded grounds of the Ministers Quarters neighbourhood.',
    footprintIds:[civicLandscape.clubhouse.block.id],footprintHeights:[civicLandscape.clubhouse.block.h],
  },
  {
    key:'hills-public:ministers-grounds',id:'ministers-quarters-banjara-hills',name:'Ministers Quarters',
    category:'Banjara Hills · Residential neighbourhood',center:civicLandscape.quarters.center as MapPoint,
    span:46,angle:.84,lift:.9,radius:25,importance:3,detailSpan:[84,171],labelSpan:173,
    aliases:['Ministers Residential Colony','AP State Ministers Residential Colony'],
    fact:'The neighbourhood’s low-rise residential blocks are set around wooded grounds.',
    footprintIds:[],
  },
  {
    key:'hills-public:gems',id:'ap-gems-park-works',name:'',category:'',
    center:[-271.04, -129.76],span:19,angle:1.9,lift:1.5,radius:14,importance:2,detailSpan:[62,125],fact:'',
    footprintIds:['27c33695-5b0a-45b5-868b-94385ef8a558'],footprintHeights:[1.24],
  },
  {
    key:'hills-public:trendset',id:'trendset-valley-view',name:'Trendset Valley View',
    category:'Green Valley · Apartments',center:[-230.02,-191.1],span:15,angle:-1.35,lift:1.32,radius:8,
    detailSpan:[62,123],labelSpan:103,importance:3,
    aliases:['Trendset Valley View Apartments','Valley View Banjara Hills'],
    fact:'The residential blocks sit on the Green Valley slope off Banjara Hills Road No. 6.',
    footprintIds:apartments.trendset.covered.map(block=>block.id),
    footprintHeights:apartments.trendset.covered.map(block=>block.h),
  },
  {
    key:'hills-public:ridge',id:'green-valley-apartment-grounds',name:'',
    category:'',center:[-253.5,-197.5],span:24,angle:1.05,lift:1.38,radius:12,
    detailSpan:[63,124],importance:2,fact:'',
    footprintIds:apartments.ridge.covered.map(block=>block.id),
    footprintHeights:apartments.ridge.covered.map(block=>block.h),
  },
);
