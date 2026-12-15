import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import { hathiOpening } from './december-landmark-layout';

type Landmark = 'thammidikunta'|'rang-mahal'|'sahifa'|'hathi-bowli'|'mehdipatnam'|'nanakramguda-temple'|'krishna-kanth'|'sri-krupa'|'shyam-mandir';
export type DecemberLandmarkKey = `december-landmark:${Landmark}`;

function place(key:Landmark,id:string,name:string,category:string,center:MapPoint,span:number,angle:number,lift:number,
  radius:number,fact:string,footprintIds:string[]=[],extra:Partial<Pick<CitySite,'pin'|'clearTrees'|'footprintHeights'|'detailSpan'>>={}):CitySite {
  return {key:`december-landmark:${key}`,id,name,category,center,span,angle,lift,radius,fact,footprintIds,
    labelSpan:span*3.8,detailSpan:[span*1.5+12,span*2.2+24],importance:3,polar:1.03,...extra};
}

export const decemberLandmarkSites:CitySite[]=[
  place('thammidikunta','thammidikunta-lake','Thammidikunta Lake','Madhapur · Lake park',[-899.1,-582.2],65,-.58,.46,33,
    'The lake reopened in November 2026 with a 1.6 km walking loop, gazebos and recreation areas.',[],
    {pin:[-905.900,-559.229],detailSpan:[93,166]}),
  place('rang-mahal','rang-mahal-gateway-koti','Rang Mahal Gateway and Gardens','Koti · Heritage garden',[225.55,250.29],16,.08,.72,9,
    'The restored pavilion, garden and miniature Residency stand in the university grounds beside the British Residency.',
    ['a6e5e2a7-4262-473a-988d-13a23769af78','ecface26-716e-4cc7-aa12-0d7ca37862c5','76585b87-7c58-4c74-8056-ac1c0d4d0222'],
    {pin:[225.28,248.67],clearTrees:[224.13,247.6,227.9,254.51],footprintHeights:[.34,.4,.34]}),
  {...place('sahifa','sahifa-mosque','Sahifa Mosque','Azampura · Mosque',[289.58,321.18],10,-1.15,.67,4.2,
    'Sahifa Mosque occupies a small walled island where Sahifa Masjid Road splits in Azampura.',
    ['6f4489d5-1af0-442f-937a-89300c3e6d92'],{pin:[288.33,320.42],footprintHeights:[.73],detailSpan:[28,74]}),
    aliases:['Masjid-e-Sahifa','Sahifa Masjid','Azampura Jama Masjid','صحیفہ مسجد']},
  place('hathi-bowli','hathi-bowli-hayathnagar','Hathi Bowli','Hayathnagar · Historic well',hathiOpening.center,11,.38,.44,4.5,
    'The square well northeast of the Hayathnagar mosque once supplied its gardens. Its surviving masonry has three pointed arches.',[],
    {clearTrees:[1433.46,873.15,1434.84,874.43]}),
  place('mehdipatnam','mehdipatnam-rythu-bazaar','Mehdipatnam Rythu Bazaar','Mehdipatnam · Farmers’ market',[-253.9,111.13],16,-.87,.42,8.8,
    'Covered rows of produce stalls sit beside the Mehdipatnam flyover and the Rythu Bazaar skywalk landing.',
    ['38e6cf41-8557-4d9b-84b8-ade0c635d575','91538fa5-073a-432e-b091-ebad48b0e923','a75fb204-9121-4671-9e3b-0a45b8988d20'],
    {pin:[-255.82,111.44],footprintHeights:[.38,.22,.19],clearTrees:[-257.8,108.44,-249.12,114.22]}),
  place('nanakramguda-temple','nanakramguda-ranganathaswamy-temple','Sri Ranganathaswamy Temple','Nanakramguda · Hindu temple',
    [-1292.6,-201.08],12,1.24,1.02,5,'The historic Vishnu temple stands in a walled compound amid the Financial District offices.',
    ['bdc4ad40-0409-4b0a-bbfd-4d3f60d2f86e','1fa26d05-2092-4394-83c8-73f717bfa82b'],
    {clearTrees:[-1296.4,-203.47,-1289.35,-199.15],footprintHeights:[.66,.23]}),
  place('krishna-kanth','krishna-kanth-park','Krishna Kanth Park','Yousufguda · Park',[-365.8,-391],61,.62,.24,34,
    'The Yousufguda park occupies the old tank grounds. Lake rejuvenation works began in December 2026.',[],
    {pin:[-360.22,-401.72]}),
  place('sri-krupa','sri-krupa-market','Sri Krupa Market','Malakpet · Wholesale market',[433.0,324.8],28,.17,.59,14.5,
    'Rows of wholesale spice shops and godowns surround the grounds of Mahbub Mansion.',
    ['2fe41aef-c063-4c4e-846f-ee15724f5e26','18383ab2-125f-4245-a903-126cc0901495','2885dfb2-2c28-4e2c-b974-88040ed100c9',
      '3cb0d197-f5c5-493c-8a38-05c5c06466da','57425788-59b3-4c50-a793-96445fd504db','7e03349c-873b-43fa-9dce-84eea85d5a6c',
      '6f11edba-5ef3-461f-9368-5060c73dd21b'],
    {pin:[430.7,324.9],footprintHeights:[.53,.51,.52,.62,.64,.55,.53]}),
  place('shyam-mandir','shri-shyam-mandir-kacheguda','Sri Shyam Mandir','Kacheguda · Hindu temple',[346.45,169.79],13,.30,1.21,6.5,
    'The Kanchi Kamakoti Peetham temple faces Station Road. Its paved courtyard leads to the shrine by a broad stair.',
    ['1387bef6-8279-42e7-85b6-5493d4324dce'],{pin:[346.97,171.86],footprintHeights:[.98],clearTrees:[343.6,167.5,349.6,172.05]}),
];

export const decemberGroundOpenings=[{key:'december-landmark:hathi-bowli',opening:hathiOpening}] as const;
