import type { CitySite } from './city-site-places';

export const greenlandsPlaces={
  manohar:{
    id:'the-manohar-begumpet',name:'The Manohar',category:'Begumpet · Hotel',
    center:[67.34,-442.3],span:11.7,angle:-.96,lift:2.58,radius:6,importance:4,labelSpan:192,
    aliases:['Hotel Manohar','The Manohar Hyderabad','Manohar Hotel','Crystal Palace Banquet'],
    fact:'A curved driveway leads from Old Airport Exit Road to the hotel and its Crystal Palace banquet hall.',
    footprintIds:['106095f4-4590-4678-9403-ec00915af702'],footprintHeights:[2.21],
  },
  fernHotel:{
    id:'manasarovar-the-fern',name:'Manasarovar The Fern',category:'Begumpet · Hotel',
    center:[107.35,-378.43],span:10.65,angle:2.89,lift:2.88,radius:5.65,importance:4,labelSpan:183,
    aliases:['The Fern','Mansarovar The Fern','Manasarovar The Fern Hyderabad','Chiraan Fort Club Lane','Prana'],
    fact:'This reconstruction shows the white and blue hotel on Chiraan Fort Club Lane, home to the restaurant Prana.',
    footprintIds:['1f85180b-8163-4cf0-bb32-4949ca40c607','24cef936-9805-4989-85f1-fccf9f3e2ed8',
      'c3742e6b-253b-409b-8b6b-821cf09f7ebf','0ba6cffb-b023-47dd-85e1-35d1db5c076b'],footprintHeights:[2.53,0,0,0],
  },
  shantibagh:{
    id:'shantibagh-apartments',name:'Shantibagh Apartments',category:'Begumpet · Apartments',
    center:[-99.1,-372.8],pin:[-98.23,-372.47],span:15,angle:-.91,lift:2.59,radius:9,importance:3,labelSpan:144,
    aliases:['Shanthi Bagh Apartments','Shanti Bagh','Shantibag','Leelanagar'],
    fact:'Two long wings turn the corner on Shanti Bagh Apartments Road. The staggered flats give the roof its distinctive sawtooth outline.',
    footprintIds:['7d747198-bcd0-4de8-afc9-22114eec0c31','f63239dc-0501-4cbf-b052-acdf5b7a184e'],footprintHeights:[2.34,0],
  },
  meridianPlaza:{
    id:'meridian-plaza-ameerpet',name:'Meridian Plaza',category:'Ameerpet · Offices',
    center:[-138.36,-334.74],span:8,angle:-2.23,lift:2.11,radius:4.8,importance:3,labelSpan:139,
    aliases:['Meridian Plaza Greenlands','Lal Bungalow','Expert Guru','Bank of Baroda Ameerpet','City Union Bank Ameerpet'],
    fact:'The office building beside Lal Bungalow follows the bend in Ameerpet Road beneath the metro viaduct.',
    footprintIds:['198d6091-6297-48ca-b333-b93e0daf0d92'],footprintHeights:[1.81],
  },
  lalBungalowCorner:{
    id:'lal-bungalow-junction',name:'Lal Bungalow Complex',category:'Ameerpet · Commercial buildings',
    center:[-134.66,-340.69],span:9.6,angle:-1.26,lift:2.37,radius:5.3,importance:2,labelSpan:98,
    aliases:['Lal Bangla','Lal Bungalow Junction','Lal Bungalow Add-on','Venkata Sai Jewellers','Ashoka Jewellers','Food Junction'],
    fact:'The triangular corner block and its narrow neighbour sit between the service lanes at the bend in Ameerpet Road.',
    footprintIds:['92b3d586-a9c8-4d47-bf79-6029168425b3','ca5d8236-6217-4ae0-a7b0-2918a9a9d49f'],footprintHeights:[1.84,2.1],
  },
  lakshmiNivas:{
    id:'my-home-lakshmi-nivas',name:'My Home Lakshmi Nivas',category:'Greenlands · Apartments and shops',
    center:[-126.43,-341.86],span:7.85,angle:2.17,lift:1.96,radius:4.15,importance:3,labelSpan:132,
    aliases:['My Home Laxmi Nivas','Country Oven Ameerpet','Country Oven Greenlands','Puransons','Apollo Pharmacy Greenlands','My Home Lakshmi Niwas'],
    fact:'Country Oven occupies a street-level shop on Ameerpet Road, across from Hotel Greenpark.',
    footprintIds:['8870b3d6-130d-4e98-ad19-9fd7c3851eb7'],footprintHeights:[1.69],
  },
  begumpetCghs:{
    id:'cghs-begumpet',name:'Kendriya Swasthya Bhawan',category:'Begumpet · Health services',
    center:[76.35,-446.08],span:8.7,angle:-1.17,lift:2.04,radius:4.6,importance:3,labelSpan:114,
    aliases:['CGHS Hospital Begumpet','Central Government Health Scheme','Kendriya Swasthya Bhavan'],
    fact:'The Central Government Health Scheme complex stands behind the Sardar Patel Road frontage near The Manohar.',
    footprintIds:['592a4a97-4455-44a4-8a3a-47c32099a85c'],footprintHeights:[1.8],
  },
} satisfies Record<string,Omit<CitySite,'key'>>;
