import type { CitySite } from './city-site-places';
import type { Ring } from './site-model-kit';
import type { MapPoint } from './transit-data';
import data from './metro-nearby-index.json';

export type MetroNearbyKey=`metro-nearby:${string}`;
export type ContextStyle='park'|'hockey'|'arena'|'mall'|'temple'|'cinema'|'esi'|'heritage'|'civic'|
  'church'|'campus'|'station'|'mosque'|'hospital'|'tower'|'office'|'ngri'|'theatre'|'restaurant'|
  'club'|'hotel'|'gandhi'|'mehfil'|'dps';
export type ContextSpec={
  id:string;name:string;style:ContextStyle;fact?:string;palette?:[string,string];near?:string;
  grounds?:Ring;pitch?:Ring;front?:MapPoint;
  parts:{id:string;p:Ring;h:number}[];
};
type ContextIndex=Omit<ContextSpec,'parts'|'grounds'|'pitch'|'palette'> & {
  center:MapPoint;pin:MapPoint;radius:number;parts:[string,number][];
};
const sites=data as unknown as ContextIndex[];
const category:Record<ContextStyle,string>={
  park:'Park',hockey:'Sports ground',arena:'Indoor stadium',mall:'Shopping centre',temple:'Temple',cinema:'Cinema',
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
  const name=site.name,styleName=category[site.style];
  const point=site.front;
  const angle=point?Math.atan2(point[0]-at[0],point[1]-at[1]):site.style==='ngri'?-.85:1.12;
  return {
    key:`metro-nearby:${site.id}`,id:site.id,name,category:styleName,center:at,pin,span,angle,polar:.88,
    lift:tall*.49+.24,radius:radius+4,
    importance:important?4:2,detailSpan:important?[66,146]:[36,104],labelSpan:important?190:107,
    clearTrees:site.id==='begumpet-hockey-stadium'?[136.65,-448.25,151.20,-430.30]:undefined,
    fact:site.fact??(site.near?`${name} is near ${site.near} Metro Station.`:''),
    aliases:site.style==='dps'?['DPS',name.replace('Delhi Public School','DPS')]:
      site.style==='mehfil'?['Mehfil']:site.style==='ngri'?['NGRI','CSIR-NGRI']:
      site.style==='esi'?['ESI Hospital','ESIC Sanathnagar']:undefined,
    footprintIds:site.parts.map(([id])=>id),footprintHeights:site.parts.map(([,height])=>height),
  };
});

export const metroNearbyLinks:Record<string,string[]>={
  'miyapur':['miyapur-metro-rail-depot','mrwa-park-miyapur'],
  'jntu-college':['jntuh','kphb-rythu-bazaar','mehfil-nizampet'],
  'kphb-colony':['viswanath-70mm-theatre','kphb-venkateswara-swamy-temple','chennai-shopping-mall-kphb'],
  'kukatpally':['ramdevrao-hospital-sivananda','ramalingeswara-swamy-kukatpally'],
  'balanagar':['idl-lake','chennai-shopping-mall-balanagar'],
  'moosapet':['tnr-plaza-moosapet'],
  'bharat-nagar':['rail-bharath-nagar'],
  'erragadda':['gokul-theatre'],
  'esi-hospital':['esic-sanathnagar'],
  's-r-nagar':['sr-nagar-police-station','esic-sanathnagar'],
  'ameerpet':['huda-maitrivanam','aditya-trade-centre'],
  'panjagutta':['next-galleria-mall-punjagutta','mpm-timesquare-punjagutta','nizamia-observatory','hyderabad-central-panjagutta','yashoda-somajiguda'],
  'irrum-manzil':['errum-manzil-palace','premia-mall-irrum-manzil'],
  'khairatabad':['institution-of-engineers-khairatabad'],
  'lakdi-ka-pul':['rail-lakdi-ka-pul','ravindra-bharathi','the-central-court','best-western-ashoka','lutheran-church-lakdikapul','niloufer-lakdikapul'],
  'assembly':['telangana-legislative-assembly','telangana-state-museum','lal-bahadur-shastri-stadium','nizam-club'],
  'nampally':['rail-hyderabad-deccan-nampally','haj-house-nampally'],
  'gandhi-bhavan':['moazzam-jahi-market'],
  'osmania-medical-college':['osmania-medical-college','koti-bus-terminal'],
  'mahatma-gandhi-bus-station':['mahatma-gandhi-bus-station','central-gurdwara-gowliguda'],
  'malakpet':['sahifa-mosque','rail-malakpet','yashoda-malakpet'],
  'new-market':['indo-us-hospital-malakpet'],
  'musarambagh':['next-galleria-musarambagh','musarambagh-tv-tower'],
  'dilsukh-nagar':['dilsukhnagar-bus-station','konark-cinema-dilsukhnagar','mehfil-dilsukhnagar'],
  'chaitanyapuri':['miraj-shalini-shivani'],
  'victoria-memorial':['victoria-memorial-home','ashtalakshmi-temple-kothapet'],
  'l-b-nagar':['lb-nagar-junction','dmart-lb-nagar','kamineni-hospital-lb-nagar'],
  'nagole':['uppal-metro-depot-train-wash','orange-trade-centre-nagole','mini-shilparamam-uppal','nagole-320-mld-treatment-plant'],
  'uppal':['dsl-virtue-mall'],
  'stadium':['rajiv-gandhi-cricket-stadium','nsl-arena-tower-1'],
  'ngri':['csir-ngri','genpact-uppal'],
  'habsiguda':['ccmb-habsiguda','iict-tarnaka'],
  'tarnaka':['eflu-tarnaka','vijaya-dairy-lalapet'],
  'mettuguda':['railway-recruitment-board','lallaguda-carriage-workshop'],
  'secunderabad-east':['srikara-secunderabad','rail-secunderabad-junction','rathifile-bus-station'],
  'parade-grounds':['hari-hara-kala-bhavan','parade-grounds'],
  'paradise':['paradise-secunderabad'],
  'rasoolpura':['begumpet-hockey-stadium'],
  'prakash-nagar':['shoppers-stop-begumpet'],
  'begumpet':['lifestyle-begumpet','country-club-begumpet'],
  'madhura-nagar':['al-saba-madhura-nagar'],
  'yusufguda':['kotla-indoor-stadium'],
  'road-no-5-jubilee-hills':['telangana-spice-kitchen'],
  'jubilee-hills-checkpost':['jubilee-hills-international-centre','chiranjeevi-eye-blood-bank','7-sisters-jubilee-hills'],
  'peddamma-gudi':['peddamma-temple','jubilee-hills-public-school','bharatiya-vidya-bhavan-jubilee-hills','mcr-hrd-institute'],
  'madhapur':['hotel-daspalla','ambedkar-open-university'],
  'durgam-cheruvu':['krishe-sapphire'],
  'hitec-city':['nift-hyderabad','shilparamam-madhapur','mehfil-hitec-city'],
  'raidurg':['lemon-tree-premier-hitec-city','tata-communications-raidurg','mindspace-buildings-4a-4b','tcs-deccan-park','t-hub-2'],
  'jbs':['jubilee-bus-station','jbs-metro-rail-depot','parade-grounds'],
  'secunderabad-west':['rail-secunderabad-junction','alfa-hotel-secunderabad','monda-market'],
  'gandhi-hospital':['gandhi-hospital'],
  'musheerabad':['musheerabad-police-station','gandhi-hospital'],
  'rtc-cross-roads':['sandhya-cinemas','sudarshan-35mm','devi-70mm','saptagiri-70mm','odeon-mall','bawarchi-rtc-cross-roads'],
  'chikkadpally':['mehfil-narayanguda','sandhya-cinemas'],
  'narayanaguda':['kmit-narayanaguda','mehfil-narayanguda'],
  'sultan-bazar':['koti-bus-terminal','osmania-medical-college','british-residency-koti'],
};
