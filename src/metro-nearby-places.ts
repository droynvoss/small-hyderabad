import stationContext from './station-context-index.json';
import type { CitySite } from './city-site-places';
import type { Ring } from './site-model-kit';
import type { MapPoint } from './transit-data';
import data from './metro-nearby-index.json';

export type MetroNearbyKey=`metro-nearby:${string}`;
export type ContextStyle='retail'|'park'|'hockey'|'arena'|'mall'|'temple'|'cinema'|'esi'|'heritage'|'civic'|
  'church'|'campus'|'station'|'mosque'|'hospital'|'tower'|'office'|'ngri'|'theatre'|'restaurant'|
  'club'|'hotel'|'gandhi'|'mehfil'|'dps';
export type StreetElevation={
  face:number;levels:number;sign:string;approach?:number;planting?:Ring;kind:'ribbon'|'fins'|'arcade'|'store'|'hotel';
  wall:string;glass:string;trim:string;
  design?:'mpm'|'dbs'|'gumidelli'|'white'|'surya'|'water'|'gagan'|'gold'|'sales'|'max'|'bakery'|'enfield'|'imperial'|'rsb'|'cmr'|'kala'|'navketan'|'shoppers';
};
export type ContextSpec={
  id:string;name:string;style:ContextStyle;fact?:string;palette?:[string,string];near?:string;
  grounds?:Ring;pitch?:Ring;front?:MapPoint;
  parts:{id:string;p:Ring;h:number;street?:StreetElevation}[];
};
type ContextIndex=Omit<ContextSpec,'parts'|'grounds'|'pitch'|'palette'> & {
  center:MapPoint;pin:MapPoint;radius:number;parts:[string,number][];
  aliases?:string[];
  // Older or subdivided footprints superseded by a single surveyed building.
  replaces?:string[];
};
const sites=data as unknown as ContextIndex[];
const category:Record<ContextStyle,string>={
  retail:'Shopping',park:'Park',hockey:'Sports ground',arena:'Indoor stadium',mall:'Shopping centre',temple:'Temple',cinema:'Cinema',
  esi:'Teaching hospital',heritage:'Heritage site',civic:'Civic building',church:'Church',campus:'Campus',
  station:'Bus terminal',mosque:'Mosque',hospital:'Hospital',tower:'Broadcast tower',office:'Offices',
  ngri:'Research campus',theatre:'Auditorium',restaurant:'Restaurant',club:'Club',hotel:'Hotel',
  gandhi:'Teaching hospital',mehfil:'Restaurant',dps:'School',
};

export const metroNearbySites:CitySite[]=sites.map(site=>{
  const {center:at,pin,radius}=site;
  const tall=Math.max(site.style==='tower'?13:0,...site.parts.map(([,height])=>height));
  const important=['esi','gandhi','ngri','dps','heritage','tower','arena','hockey'].includes(site.style);
  const span=Math.max(13,Math.min(105,Math.max(radius*1.9+10,tall*2.4+12)));
  const name=site.id==='eflu-tarnaka'?'English and Foreign Languages University (EFLU)':site.name,styleName=category[site.style];
  const point=site.front;
  const angle=point?Math.atan2(point[0]-at[0],point[1]-at[1]):site.style==='ngri'?-.85:1.12;
  return {
    key:`metro-nearby:${site.id}`,id:site.id,name,category:styleName,center:at,pin,span,angle,polar:.88,
    lift:tall*.49+.24,radius:radius+4,
    ...(site.id==='peddamma-temple'&&{angle:1.29,clearTrees:[-643.2,-288.2,-634,-282.6] as [number,number,number,number]}),
    ...(site.id==='white-house-begumpet'&&{center:[-85.42,-342.38] as MapPoint,angle:-1.86,polar:.61,span:17}),
    ...(site.id==='dadus-jade-arcade'&&{angle:-2.25,span:4.25,lift:.79,labelText:'Dadu’s'}),
    ...(site.id==='gagan-vihar'&&{angle:-.97}),
    ...(site.id==='jala-soudha'&&{angle:1.92}),
    ...(site.id==='ranjit-residency'&&{angle:-1.05,polar:.74}),
    ...(site.id==='srikara-secunderabad'&&{angle:-.13,polar:.86}),
    ...(site.id==='amsri-central-court'&&{angle:-2.48}),
    importance:important?4:2,detailSpan:important?[66,146]:[36,104],labelSpan:important?190:107,
    clearTrees:site.id==='navketan-complex'?[345.95,-405.7,349.85,-402.4]:site.id==='begumpet-hockey-stadium'?[136.65,-448.25,151.20,-430.30]:undefined,
    ...(site.id==='gowra-trinity'&&{
      name:'Passport Seva Kendra, Begumpet',category:'Begumpet · Public services',
      center:[111.6,-414.55] as MapPoint,pin:[111.74,-416.3] as MapPoint,span:11.3,angle:-2.82,
      clearTrees:[108.78,-418.44,114.56,-413.58] as [number,number,number,number],
      importance:4,labelSpan:144,lift:2.65,detailSpan:[58,121] as [number,number],
    }),
    ...(site.style==='esi'&&{
      span:42,detailSpan:[80,161] as [number,number],
      clearTrees:[-281.6,-489.45,-249.98,-461.08] as [number,number,number,number],
    }),
    ...(site.id==='genpact-uppal'&&{
      span:39,radius:20,angle:.34,polar:.69,detailSpan:[64,124] as [number,number],
      clearTrees:[873,-76.8,895.3,-56.7] as [number,number,number,number],
    }),
    ...(site.id==='eflu-tarnaka'&&{
      center:[640.45,-212.36] as MapPoint,span:45,radius:32,angle:2.77,
      detailSpan:[76,151] as [number,number],labelSpan:186,importance:4,
    }),
    ...(site.id==='gandhi-hospital'&&{
      span:59,radius:37,angle:-2.46,detailSpan:[86,152] as [number,number],
      clearTrees:[397,-221,411,-214] as [number,number,number,number],
    }),
    ...(site.id==='osmania-medical-college'&&{
      center:[201.38,251.62] as MapPoint,span:44,radius:21,angle:-1.18,lift:.55,
      detailSpan:[79,142] as [number,number],labelSpan:141,importance:4,
    }),
    fact:site.id==='eflu-tarnaka'?'The Hyderabad campus in Tarnaka brings the language laboratories, Ramesh Mohan Library and teaching blocks together with residences and a heritage well.':site.fact??(site.near?`${name} is near ${site.near} Metro Station.`:''),
    aliases:site.aliases??(site.id==='gowra-trinity'?['Gowra Trinity','Begumpet PSK','PSK Begumpet','Begumpet Passport Office']:
      site.id==='splendid-towers'?['Airtel Begumpet','Airtel Rasoolpura']:
      site.id==='saptagiri-towers'?['Sapthagiri Towers','Pantaloons Begumpet']:
      site.id==='klk-estate'?['KLK Estate','Khan Latif Khan Estate']:
      site.id==='swarna-jayanti-complex'?['Swarna Jayanthi Complex']:
      site.id==='sita-city-one'?['Sita CityOne','The Headquarters Begumpet','Awfis Begumpet']:
      site.id==='railway-officers-rest-house'?["Officer's Rest House",'Railway Officers Rest House','SCR ORH']:
      site.id==='eflu-tarnaka'?['EFLU Hyderabad',site.name,'CIEFL','Ramesh Mohan Library']:site.style==='dps'?['DPS',name.replace('Delhi Public School','DPS')]:
      site.style==='mehfil'?['Mehfil']:site.style==='ngri'?['NGRI','CSIR-NGRI']:
      site.style==='esi'?['ESI Hospital','ESIC Sanathnagar']:undefined),
    footprintIds:site.parts.map(([id])=>id).concat(site.replaces??[]),
    footprintHeights:site.parts.map(([,height])=>site.id==='gowra-trinity'?2.31:height).concat((site.replaces??[]).map(()=>site.parts[0][1])),
  };
});

const contextHeights=stationContext as unknown as Record<string,[id:string,height:number][]>;
function stationNeighbourhood(id:string,name:string,center:MapPoint,span:number,angle:number,radius:number,fact:string):CitySite {
  const parts=contextHeights[id];
  return {key:`metro-nearby:${id}`,id,name,category:'Station surroundings',center,span,angle,polar:.92,
    lift:.39,radius,labelSpan:span*1.35,detailSpan:[76,142],importance:2,fact,
    footprintIds:parts.map(([id])=>id),footprintHeights:parts.map(([,height])=>height)};
}

metroNearbySites.push(
  stationNeighbourhood('greenlands-begumpet','Greenlands, Begumpet',[-77.40,-358.4],44,2.56,28,
    'Greenlands links the Blue Line station with the offices, shops and side streets south of Begumpet railway station.'),
  stationNeighbourhood('kacheguda-station-road','Kacheguda Station Road',[358.2,165.7],38,4.33,23,
    'The street connects the heritage station and rail museum with the temple and shops of Veeranna Gutta.'),
  stationNeighbourhood('hotel-tourist-plaza-kacheguda','Hotel Tourist Plaza',[333.34,167.2],13,2.91,4,
    'The hotel stands on Kacheguda Station Road near Shri Shyam Mandir.'),
);

export const metroNearbyLinks:Record<string,string[]>={
  'miyapur':['miyapur-metro-rail-depot','mrwa-park-miyapur','ent-care-miyapur'],
  'jntu-college':['jntuh','kphb-rythu-bazaar','mehfil-nizampet','dominos-jntu','landmark-hospital-hydernagar','metro-paradise-nizampet','cygnus-gastro-jntu','vijetha-nizampet-road','harsha-toyota-express-nizampet'],
  'kphb-colony':['rs-brothers-kphb','viswanath-70mm-theatre','kphb-venkateswara-swamy-temple','chennai-shopping-mall-kphb','sushma-nursing-home-kphb','hdfc-bank-kphb-metro','padmavathi-plaza-kphb','ravi-hospital-kphb','prasad-hospital-kphb','centro-kphb','hotel-one-place-kphb','south-india-shopping-mall-kphb'],
  'kukatpally':['vijay-sales-kukatpally','ramdevrao-hospital-sivananda','ramalingeswara-swamy-kukatpally','apollo-pharmacy-kukatpally-metro','sri-chaitanya-kukatpally','omni-hospitals-kukatpally','kukatpally-post-office','royal-enfield-kukatpally','kotak-kukatpally-metro','pai-international-kukatpally'],
  'balanagar':['idl-lake','chennai-shopping-mall-balanagar','vasundhara-hospital-moosapet'],
  'moosapet':['tnr-plaza-moosapet','patidar-bhavan-moosapet','broadway-cafe-moosapet','cake-walk-moosapet'],
  'bharat-nagar':['rail-bharath-nagar','aditya-bakery-bharat-nagar','sree-ramulu-70mm','sbi-sree-ramulu','asian-lakshmikala-cinepride'],
  'erragadda':['gokul-theatre','state-mental-health-centre-erragadda','zudio-erragadda','poojitha-hospital-czech-colony'],
  'esi-hospital':['esic-sanathnagar','dr-mcr-tims-sanathnagar','nriumsd-erragadda','sowmya-hospital-esi','bhanu-enclave','pnb-erragadda'],
  's-r-nagar':['sr-nagar-police-station','esic-sanathnagar','icici-sr-nagar','airtel-sr-nagar','apollo-sr-nagar','sri-chaitanya-sr-nagar','axis-sr-nagar','karachi-bakery-sr-nagar'],
  'ameerpet':['vasavi-mpm-grand','south-india-shopping-mall-ameerpet','swarna-jayanti-complex','huda-maitrivanam','aditya-trade-centre','golden-cave-ameerpet','udipi-park-ameerpet','aster-prime-ameerpet','elephant-house-ameerpet','chennai-shopping-mall-ameerpet','kakatiya-mess-takeaway','subbayya-gari-hotel-ameerpet'],
  'panjagutta':['next-galleria-mall-punjagutta','mpm-timesquare-punjagutta','nizamia-observatory','hyderabad-central-panjagutta','yashoda-somajiguda'],
  'irrum-manzil':['jala-soudha','mercure-hyderabad-kcp','errum-manzil-palace','premia-mall-irrum-manzil'],
  'khairatabad':['institution-of-engineers-khairatabad'],
  'lakdi-ka-pul':['hampshire-plaza','rail-lakdi-ka-pul','ravindra-bharathi','the-central-court','best-western-ashoka','lutheran-church-lakdikapul','niloufer-lakdikapul','super-classic-apartments','saeed-plaza-lakdikapul','sai-homes-lakdikapul','sai-nivas-saifabad','fareed-manzil-saifabad','kautilya-enclave-adarsh-nagar','sai-raja-residency-adarsh-nagar','esic-staff-quarters-adarsh-nagar','shiva-sai-classic-adarsh-nagar'],
  'assembly':['klk-estate','telangana-legislative-assembly','telangana-state-museum','lal-bahadur-shastri-stadium','nizam-club','hermitage-office-complex','hill-fort-apartments','summit-apartments-hill-fort','wanaparthy-house'],
  'nampally':['rail-hyderabad-deccan-nampally','haj-house-nampally'],
  'gandhi-bhavan':['gagan-vihar','moazzam-jahi-market'],
  'osmania-medical-college':['osmania-medical-college','koti-bus-terminal'],
  'mahatma-gandhi-bus-station':['mahatma-gandhi-bus-station','central-gurdwara-gowliguda'],
  'malakpet':['sahifa-mosque','rail-malakpet','yashoda-malakpet','sahifa-post-office','idara-e-miliya-masjid','janapriya-sadan-malakpet'],
  'new-market':['indo-us-hospital-malakpet','jamuna-towers-malakpet','three-m-towers-malakpet','ma-wajid-apartments','mansad-residency-malakpet','cghs-malakpet','ahmed-ali-khan-masjid'],
  'musarambagh':['next-galleria-musarambagh','musarambagh-tv-tower'],
  'dilsukh-nagar':['dilsukhnagar-bus-station','konark-cinema-dilsukhnagar','mehfil-dilsukhnagar','venkatadri-theatre-dilsukhnagar','renuka-yellamma-dilsukhnagar','sri-guru-datta-arcade','yadagiri-apartments-saleem-nagar','sai-towers-dilsukhnagar'],
  'chaitanyapuri':['malabar-gold-dilsukhnagar','miraj-shalini-shivani','bsnl-quarters-chaitanyapuri','icat-hyderabad','rajani-gandha-chaitanyapuri','mithai-wala-kothapet','archana-complex'],
  'victoria-memorial':['victoria-memorial-home','ashtalakshmi-temple-kothapet','jubilee-heavens','narsingh-kothapet','prashanthi-residency-kothapet','vigneshwara-silks-kothapet','cosmos-cafe-kothapet','vaishnavi-onyx-2','vaishnavi-onyx-1','vinayaka-plaza-kothapet','spicy-hub-kothapet','unlimited-kothapet'],
  'l-b-nagar':['lb-nagar-junction','dmart-lb-nagar','kamineni-hospital-lb-nagar','prajay-princeton-towers'],
  'nagole':['uppal-metro-depot-train-wash','orange-trade-centre-nagole','mini-shilparamam-uppal','nagole-320-mld-treatment-plant','h-square-nagole','rak-ceramics-nagole'],
  'uppal':['dsl-virtue-mall','hdfc-uppal-crossroads','canara-uppal','mro-uppal','ghmc-uppal','yamaha-uppal','apollo-pharmacy-uppal','icici-uppal'],
  'stadium':['rajiv-gandhi-cricket-stadium','nsl-arena-tower-1','amina-complex-uppal','ngri-dispensary'],
  'ngri':['csir-ngri','genpact-uppal','ashray-sri-krishna','imperial-court-habsiguda','hero-uppal'],
  'habsiguda':['shivam-complex-habsiguda','ccmb-habsiguda','iict-tarnaka','malabar-gold-habsiguda','iict-ccmb-dispensary','cghs-habsiguda'],
  'tarnaka':['railway-degree-college','kim-fung-tarnaka','axis-tarnaka','sangeetha-tarnaka','aradhana-tarnaka','smart-tarnaka','karachi-bakery-tarnaka','eflu-tarnaka','vijaya-dairy-lalapet'],
  'mettuguda':['railway-recruitment-board','lallaguda-carriage-workshop','hotel-skylab','mgjso-mettuguda'],
  'secunderabad-east':['archana-arcade','ranjit-residency','amsri-central-court','railway-officers-rest-house','rail-secunderabad-junction','rathifile-bus-station','marjaan-regimental','saluja-hospital','kasturi-secunderabad','marys-education-secunderabad'],
  'parade-grounds':['hari-hara-kala-bhavan','parade-grounds','cmr-patny','kalamandir-patny','navketan-complex','kamat-secunderabad','time-square-secunderabad','rio-patny','belsons-taj-mahal','centenary-baptist-secunderabad','prashant-cinema','taj-tristar'],
  'paradise':['dbs-house','surya-towers-secunderabad','jade-arcade','dadus-jade-arcade','paradise-secunderabad','nanking-park-lane','kapu-sangam'],
  'rasoolpura':['splendid-towers','gowra-trinity','begumpet-hockey-stadium','yes-bank-begumpet','begumpet-ps','indusind-begumpet'],
  'prakash-nagar':['the-manohar-begumpet','venus-plaza-begumpet','gumidelli-towers','saptagiri-towers','shoppers-stop-begumpet'],
  'begumpet':['white-house-begumpet','shantibagh-apartments','greenlands-begumpet','rail-begumpet','lifestyle-begumpet','country-club-begumpet'],
  'madhura-nagar':['al-saba-madhura-nagar'],
  'yusufguda':['kotla-indoor-stadium'],
  'road-no-5-jubilee-hills':['telangana-spice-kitchen'],
  'jubilee-hills-checkpost':['jubilee-hills-international-centre','chiranjeevi-eye-blood-bank','7-sisters-jubilee-hills'],
  'peddamma-gudi':['peddamma-temple','jubilee-hills-public-school','bharatiya-vidya-bhavan-jubilee-hills','mcr-hrd-institute'],
  'madhapur':['bahrisons-booksellers-hyderabad','hotel-daspalla','ambedkar-open-university'],
  'durgam-cheruvu':['krishe-sapphire'],
  'hitec-city':['nift-hyderabad','shilparamam-madhapur','mehfil-hitec-city'],
  'raidurg':['lemon-tree-premier-hitec-city','tata-communications-raidurg','mindspace-buildings-4a-4b','tcs-deccan-park','t-hub-2'],
  'jbs':['jubilee-bus-station','jbs-metro-rail-depot','parade-grounds','secunderabad-courts'],
  'secunderabad-west':['rail-secunderabad-junction','alfa-hotel-secunderabad','monda-market','union-bank-secunderabad'],
  'gandhi-hospital':['gandhi-hospital'],
  'musheerabad':['musheerabad-police-station','gandhi-hospital'],
  'rtc-cross-roads':['srikara-secunderabad','sandhya-cinemas','sudarshan-35mm','devi-70mm','saptagiri-70mm','odeon-mall','bawarchi-rtc-cross-roads'],
  'chikkadpally':['mehfil-narayanguda','sandhya-cinemas'],
  'narayanaguda':['kmit-narayanaguda','kmics-narayanaguda','keshav-memorial-law-college','sardar-patel-auditorium','mehfil-narayanguda'],
  'sultan-bazar':['koti-bus-terminal','osmania-medical-college','british-residency-koti'],
};
