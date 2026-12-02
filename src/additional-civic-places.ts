import type { CitySite } from './city-site-places';

export type AdditionalCivicKey = 'additional-civic:publicGardens'|'additional-civic:necklaceRoad'|'additional-civic:sudhaCars';

type CivicSite = Omit<CitySite,'key'> & {key:AdditionalCivicKey};

export const additionalCivicSites = [
  {
    key:'additional-civic:publicGardens',id:'public-gardens',name:'Public Gardens',category:'Nampally · Garden',
    center:[45.3,72.5],pin:[44.8,69.0],span:77,angle:.20,lift:.3,radius:38,
    importance:3,detailSpan:[122,208],labelSpan:191,clearTrees:[35.6,64.4,47.7,75.0],
    fact:'Also called Bagh-e-Aam, this historic garden in Nampally links the State Museum, Jubilee Hall and Jawahar Bal Bhavan. Its grounds include a bandstand and a pond.',
    aliases:['Bagh-e-Aam','Bagh e Aam','Public Garden Park','Nampally Public Garden'],
    footprintIds:[],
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
    center:[-115.7,535.1],pin:[-112.6,535.3],span:19,angle:.48,lift:.42,radius:8,
    importance:2,detailSpan:[47,94],labelSpan:105,clearTrees:[-118.5,533.0,-111.65,537.25],
    fact:'Kanyaboyina Sudhakar’s museum displays drivable sculptures inspired by everyday objects, including a camera, a cricket ball and a hamburger. Guinness World Records recognised its collection of uniquely shaped cars.',
    aliases:['Sudha Car Museum','Sudha Car Museum Bahadurpura','Sudha’s Car Museum'],
    footprintIds:['b7337ddd-cbce-45f8-bb0c-ef6de8927c0f','fb969ff8-a53d-44a4-a673-bf43624faf21'],
  },
] satisfies CivicSite[];
