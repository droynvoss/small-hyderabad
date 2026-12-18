import type { CitySite } from './city-site-places';
import venues from './nampally-garden-venues.json';

export type AdditionalCivicKey = 'additional-civic:publicGardens'|'additional-civic:necklaceRoad'|'additional-civic:sudhaCars';

type CivicSite = Omit<CitySite,'key'> & {key:AdditionalCivicKey};

export const additionalCivicSites = [
  {
    key:'additional-civic:publicGardens',id:'public-gardens',name:'Public Gardens',category:'Nampally · Garden',
    center:[46.9,78.2],pin:[41.7,69.7],span:75,angle:.24,lift:.3,radius:44,
    importance:3,detailSpan:[122,208],labelSpan:191,clearTrees:[35.6,64.4,47.7,75.0],
    fact:'Also called Bagh-e-Aam, this historic garden in Nampally links the State Museum, Jubilee Hall and Jawahar Bal Bhavan. Its grounds include the historic main arch, a cast-iron gazebo, a pond and the State Museum’s outdoor sculpture collection.',
    aliases:['Bagh-e-Aam','Bagh e Aam','Public Garden Park','Nampally Public Garden','Jawahar Bal Bhavan','Telugu Lalitha Kala Thoranam'],
    footprintIds:['835c9bd8-287e-4919-bcf3-51a9020f4e05','84ade207-6335-499f-bad9-8f93e593d0f9',
      '56d42d83-cd80-4a0e-8424-d347430b50d5','4a6cf9d4-a9eb-4905-8628-79bdeb5d6569',
      '2da65f8a-53ad-41a3-b0fc-874f9de425f2','385c4d95-f534-4a3c-87de-66e6ae702396',venues.trophyHall.id,venues.theatreFootprint],
    footprintHeights:[.49,.48,.56,.34,.10,.10,1.03,.15],
  },
  {
    key:'additional-civic:necklaceRoad',id:'necklace-road',name:'Necklace Road',category:'Hussain Sagar · West-bank promenade',
    center:[-13.9,-207],pin:[-3.4,-199.8],span:247,angle:.30,lift:.2,radius:149,
    importance:3,detailSpan:[247,360],labelSpan:295,
    fact:'The landscaped west-bank boulevard follows Hussain Sagar past People’s Plaza and Jalavihar. The lakefront redevelopment began in 1996.',
    aliases:['West Lakefront','Necklace Road Boulevard','Hussain Sagar Walkway','P. V. Narasimha Rao Marg','PV Narasimha Rao Marg','Necklace Road Promenade'],
    footprintIds:[],
  },
  {
    key:'additional-civic:sudhaCars',id:'sudha-cars-museum',name:'Sudha Cars Museum',category:'Bahadurpura · Museum',
    center:[-116.56,534.08],pin:[-114.28,534.1],span:12.8,angle:2.51,lift:2.58,radius:9,
    importance:2,detailSpan:[47,94],labelSpan:105,clearTrees:[-120.93,530.98,-111.81,537.23],
    fact:'Kanyaboyina Sudhakar’s museum displays drivable sculptures inspired by everyday objects, including a camera, a cricket ball and a hamburger. He also built a record-breaking tricycle.',
    aliases:['Sudha Car Museum','Sudha Car Museum Bahadurpura','Sudha’s Car Museum'],
    footprintIds:['149f9025-2108-4425-895c-e8974ded9815','0663bca4-7bd2-4837-97ce-b0f3fb9a7b83',
      'bc32620e-5924-479a-b467-4ababa802cf0','b7337ddd-cbce-45f8-bb0c-ef6de8927c0f','fb969ff8-a53d-44a4-a673-bf43624faf21'],
  },
] satisfies CivicSite[];
