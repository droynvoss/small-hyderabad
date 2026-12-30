import type {CitySite} from './city-site-places';

// Local survey of named OpenStreetMap footprints. Gate/road projections and
// garden margins use the basemap geometry. Heights and finishes are illustrative.
// https://mapcarta.com/W355954473
// https://lei.bloomberg.com/leis/view/984500DB463FAABA8207
// https://www.squareyards.com/hyderabad-residential-property/sri-sai-corona-apartments/199817/project
export const suchitraBlocks={
  casa:{id:"my-casa-jayaram-nagar",name:"My Casa Apartment",category:"Jayaram Nagar · Apartments",
    center:[-8.716,-1099.647],height:1.71,angle:1.612,span:6.11,ref:"18a532fd-44cd-4e44-a8a7-612c7c9ab1dc",
    aliases:[],fact:"A residential block on the Jayaram Nagar side of Quthbullapur."},
  ls:{id:"ls-function-hall-idpl",name:"LS Function Hall",category:"IDPL · Events",
    center:[-213.092,-943.829],height:0.86,angle:1.739,span:6.64,ref:"2dd38f2c-e8f2-4e2f-a8a5-aa3e4cdf966e",
    aliases:["L S Function Hall"],fact:"A neighbourhood function hall south of YMS on the IDPL side of Chintal."},
  vinayaka:{id:"vinayaka-residency-vivekananda",name:"Vinayaka Residency",category:"Vivekananda Nagar · Apartments",
    center:[-39.291,-1017.302],height:1.78,angle:-0.213,span:5.79,ref:"f77e88ef-7742-498f-be2c-04348d982edc",
    aliases:[],fact:"An apartment building in the lanes east of Subbalakshmi Enclave."},
  enclave:{id:"subbalakshmi-enclave",name:"Subbalakshmi Enclave",category:"Vivekananda Nagar · Apartments",
    center:[-48.844,-1013.729],height:1.53,angle:-2.173,span:4.75,ref:"62e3378c-aded-440b-906c-9efd93455267",
    aliases:["Subba Lakshmi Enclave"],fact:"A residential block in Vivekananda Nagar, Quthbullapur."},
  industrial:{id:"industrial-cafe-gandhi-nagar",name:"Industrial Café",category:"Gandhi Nagar · Café",
    center:[-271.355,-961.438],height:0.88,angle:2.694,span:5.46,ref:"85db713f-5dfd-479d-a35d-8b0853af99b1",
    aliases:[],fact:"A local café near Samrat Garden on the approach to the industrial estate."},
  eenadu:{id:"eenadu-gandhi-nagar",name:"Eenadu Building",category:"Gandhi Nagar · Offices",
    center:[-254.451,-951.042],height:1.24,angle:2.653,span:7.95,ref:"8c2ce3ed-d28e-4e9c-b86f-2021ca2cdf3a",
    aliases:["ఈనాడు"],fact:"The Telugu daily’s building on the Jagadgirigutta Road side of Gandhi Nagar."},
  samrat:{id:"samrat-garden-idpl",name:"Samrat Garden",category:"Gandhi Nagar · Events",
    center:[-268.652,-956.335],height:0.96,angle:2.239,span:8.7,ref:"be0299e0-9bba-4c2e-8e9f-df17e246e686",
    aliases:["Samrat Garden Function Hall"],fact:"An events venue by Industrial Café in the Gandhi Nagar industrial area."},
  limpio:{id:"limpio-projects-gandhi-nagar",name:"Limpio Projects",category:"IDA Gandhi Nagar · Industry",
    center:[-204.065,-850.623],height:1.18,angle:1.459,span:15.66,ref:"08379bb1-4aea-4a17-a6d5-dbd361854df0",
    aliases:[],fact:"The industrial premises of Limpio Projects at plot A/49/1, IDA Gandhi Nagar."},
  community:{id:"gandhi-nagar-community-hall-idpl",name:"Gandhi Nagar Community Hall",category:"Chintal · Community",
    center:[-245.709,-989.985],height:0.75,angle:2.334,span:4.75,ref:"5914e56f-5621-4975-9cd4-7600b7ea6476",
    aliases:[],fact:"A community meeting hall north of Masjid-e-Mohammedia."},
  mohammedia:{id:"masjid-e-mohammedia-idpl",name:"Masjid-e-Mohammedia",category:"Gandhi Nagar · Mosque",
    center:[-241.784,-979.461],height:1.47,angle:0.785,span:5.59,ref:"f2c5fa46-3c97-4400-a9a2-735ae5d749dc",
    aliases:["Masjid e Mohammedia"],fact:"The neighbourhood mosque southeast of Gandhi Nagar Community Hall."},
  star:{id:"star-homes-chintal",name:"Star Homes",category:"Chintal · Apartments",
    center:[-196.955,-983.272],height:1.47,angle:0.06,span:4.75,ref:"b60d310b-47ad-4176-89d3-fbe4e87208ad",
    aliases:[],fact:"A small residential building near Starlite Pavilion in Chintal."},
  yms:{id:"yms-function-hall",name:"YMS Function Hall",category:"Chintal · Events",
    center:[-210.483,-955.558],height:0.99,angle:1.668,span:20.31,ref:"7564d914-5fe5-470e-8110-0a1bbdd150c3",
    aliases:["Y M S Function Hall"],fact:"A large function hall north of LS Function Hall, with twin banks of solar panels across its roof."},
  bethi:{id:"bethi-gopal-residency",name:"Bethi Gopal Residency",category:"Chintal · Apartments",
    center:[-175.897,-945.996],height:1.56,angle:-0.288,span:4.75,ref:"5c363096-c2ac-4968-a13e-c130194af3a9",
    aliases:[],fact:"A residential block near Gauthami Degree College."},
  nandini:{id:"nandini-medical-quthbullapur",name:"Nandini Medical Shop",category:"Quthbullapur · Pharmacy",
    center:[-79.435,-1002.822],height:1.06,angle:-1.933,span:4.75,ref:"34655058-9603-47c1-a46a-77e8e0ce84d6",
    aliases:["Nandini Medical Store"],fact:"A local pharmacy in the residential lanes of Quthbullapur."},
  hanuman:{id:"hanuman-mandir-idpl",name:"Hanuman Mandir",category:"Gandhi Nagar · Temple",
    center:[-252.805,-979.136],height:1.19,angle:-2.411,span:4.75,ref:"680b0774-4b37-4af7-b1ae-d23867ede0bf",
    aliases:[],fact:"A neighbourhood Hanuman temple around the corner from the Gandhi Nagar community hall."},
  gurukula:{id:"gurukula-residency-patwari",name:"Gurukula Residency",category:"Patwari Enclave · Apartments",
    center:[-173.605,-962.416],height:1.81,angle:-1.905,span:5.81,ref:"54db5e83-e7a8-4373-92d8-56b2ca37a4cf",
    aliases:[],fact:"One of the Gurukula apartment houses in Patwari Enclave, Chintal."},
  sagar:{id:"sagar-residency-chintal",name:"Sagar Residency",category:"Chintal · Apartments",
    center:[-184.366,-968.381],height:1.81,angle:1.664,span:9.09,ref:"a3c76f13-1562-45fb-b651-fa7aa5399f4a",
    aliases:[],fact:"A residential block in the lanes west of Patwari Enclave."},
  homes:{id:"gurukula-homes-1",name:"Gurukula Homes 1",category:"Patwari Enclave · Apartments",
    center:[-175.243,-958.242],height:1.67,angle:-1.851,span:5.14,ref:"0f0d093c-ae03-4295-ace9-67d05ba8f66f",
    aliases:["Gurukula Homes I"],fact:"An apartment building between Gurukula Residency and VMB Residency."},
  vmb:{id:"vmb-residency-chintal",name:"VMB Residency",category:"Patwari Enclave · Apartments",
    center:[-176.136,-955.071],height:1.57,angle:-1.873,span:4.75,ref:"7cdea096-c07b-4569-aa45-cc05650ba10a",
    aliases:[],fact:"The residential block immediately south of Gurukula Homes 1."},
  balaji:{id:"balaji-residency-chintal",name:"Balaji Residency",category:"Chintal · Apartments",
    center:[-162.406,-1017.857],height:1.8,angle:-0.589,span:5.24,ref:"83d0b3f7-cc1b-4607-b174-0b559528172b",
    aliases:[],fact:"An apartment building north of TVR School in Chintal."},
  corona:{id:"sri-sai-corona",name:"Sri Sai Corona Apartments",category:"Suchitra · Apartments",
    center:[87.519,-1049.134],height:1.7,angle:-0.007,span:4.83,ref:"159503bf-eb3e-4b4c-ac81-d46dc999682a",
    aliases:[],fact:"An apartment block off Suchitra Road, near the badminton academy."},
} as const;

export type SuchitraBlock=keyof typeof suchitraBlocks;
export type SuchitraKey=`suchitra:${SuchitraBlock|'silver'}`;

export const suchitraSites:CitySite[]=(Object.keys(suchitraBlocks) as SuchitraBlock[]).map(k=>{
  const {height,center,ref,aliases,...site}=suchitraBlocks[k];
  return {...site,key:`suchitra:${k}` as SuchitraKey,center:[...center],aliases:[...aliases],
    radius:Math.max(3.7,site.span*.7),lift:height+.135,importance:3,
    labelSpan:site.span<6?38:site.span<11?60:101,detailSpan:[58,104],
    footprintIds:[ref],footprintHeights:[height]};
});

// Silver Springs has eight residential wings and a private street network.
// Replace old partial roofs and sheds at the edge as a single compound.
const silverRefs=["5aff08c3-2e0a-44a7-a63c-a52609a1ff3a","1697cd79-76fc-4f7b-9fa0-0e6b9786fd95","59b91a86-b13b-4400-8338-79af7381c04e","d506320f-3376-4fe5-bc9d-e088eb488ddf","d6d342a3-dc68-41d0-81dc-88e8b6d4421e","c478d09b-5817-4cdf-9d2c-8b04fdd959e3","1c4f3783-6135-45af-a6fd-7edb0846b0aa","23223dfb-2af2-4536-a8b8-54268946bc4f","5d0708ce-d0b2-48f4-b948-f7ce6c8d227d","943c4140-6bcb-404b-83a1-6b8a83aaf2bc","b7cf4b91-8122-4fec-a193-027d730159fe","7e6cc51f-e224-46dc-9042-b8e73122a4e3","1eb5e9f2-ff4b-4285-96f6-d02c9e7c7870","85a38c66-b14c-4bc6-8593-f996c64de98a"];
suchitraSites.push({
  key:'suchitra:silver',id:'silver-springs-quthbullapur',name:'Silver Springs Apartments',
  category:'Quthbullapur · Apartments',aliases:['Silver Springs Quthbullapur'],
  center:[-57.5,-1054],angle:-2,span:29,lift:2.09,radius:13,
  importance:2,labelSpan:94,detailSpan:[70,118],footprintIds:silverRefs,
  footprintHeights:silverRefs.map(()=>0),
  fact:'An apartment community in Quthbullapur. The entrance on the west leads to a network of internal lanes between the residential blocks.',
});
