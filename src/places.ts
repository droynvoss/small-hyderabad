import { ecoleCentraleEntrance } from './mahindra-campus-entrance';
import { metroNearbyLinks } from './metro-nearby-places';
import { hitecOffices } from './hitec-office-data';
import { railStationById, railStationPoint } from './rail-station-sites';
import { citySites } from './city-site-places';
import { metroStationNotes } from './metro-station-data';
import { placeFacts } from './place-facts';
import { secunderabadOverview } from './secunderabad-sites';
import { oldCityOverview } from './old-city-places';
export type Place = {
  id: string; name: string; local?: string; category: string; lon: number; lat: number;
  description: string; fact: string; span: number; model?: string; lift?: number; aliases?: string[]; angle?:number; polar?:number;
};
const [secunderabadLon,secunderabadLat]=unproject(...secunderabadOverview.center);
const [oldCityLon,oldCityLat]=unproject(...oldCityOverview.center);
const [ecoleLon,ecoleLat]=unproject(...ecoleCentraleEntrance.view);
const mappedPlaces: Place[] = [
  {id:'hussain-sagar', name:'Hussain Sagar', local:'హుస్సేన్ సాగర్', category:'Lake',lon:78.4748,lat:17.4239,span:378,
    description:'A little blue heart between Hyderabad and Secunderabad. Follow Necklace Road around the water, find the Buddha on his island, or just watch the city go by.',fact:'Built in 1562 · Hyderabad & Secunderabad'},
  {id:'central-secunderabad',name:'Central Secunderabad',category:'Neighbourhood',
    lon:secunderabadLon,lat:secunderabadLat,span:secunderabadOverview.span,description:'',
    fact:'V.G. Chimalgi, one of Hyderabad’s oldest camera shops, has been in business since 1924. Its storefront is on Rashtrapathi Road.',
    aliases:['Secunderabad heritage district','Sangeet Circle','Regimental Bazaar']},
  {id:'charminar-precinct',name:'Charminar Area',category:'Old City · Neighbourhood',
    lon:oldCityLon,lat:oldCityLat,span:oldCityOverview.span,description:'',
    fact:'Laad Bazaar links Charminar to Mahboob Chowk, where Khilwat Road leads south to Chowmahalla Palace.',
    aliases:['Old City','Charminar heritage walk','Khilwat','Shah Gunj']},
  {id:'buddha',name:'Buddha statue',category:'Hussain Sagar',lon:78.4750,lat:17.4156,span:110,model:'buddha',lift:15,
    description:'Standing quietly on Gibraltar Rock, this white granite Buddha is the lake’s unmistakable centrepiece. Tiny boats make their way across the water around it.',fact:'A single granite monolith · Installed in 1992'},
  {id:'tank-bund',name:'Tank Bund',category:'Lakeside promenade',lon:78.4860,lat:17.4220,span:160,
    description:'The long lakeside promenade that connects the twin cities. Take the slow way along the eastern shore, past statues and little pockets of green.',fact:'The eastern edge of Hussain Sagar'},
  {id:'secretariat',name:'Telangana Secretariat',category:'Around the lake',lon:78.469219,lat:17.409777,span:74,model:'secretariat',lift:20,
    description:'White domes, long colonnades, and a formal garden face the southern shore. A new landmark on an old city’s skyline.',fact:'Dr. B. R. Ambedkar Telangana State Secretariat'},
  {id:'sanjeevaiah',name:'Sanjeevaiah Park',category:'Around the lake',lon:78.4740,lat:17.4338,span:160,
    description:'Broad lawns and shady trees on the northern shore. A giant Indian flag rises over the park, with the twin cities stretching out behind it.',fact:'Green space on the northern shore',model:'flag',lift:20},
  {id:'national-flag',name:'Indian National Flag',category:'Sanjeevaiah Park',lon:78.4731065,lat:17.4294913,span:70,description:'',fact:'The 291-foot mast overlooks Hussain Sagar from the park’s southern tip.'},
  {id:'charminar',name:'Charminar',local:'చార్మినార్',category:'Old City',lon:78.474637,lat:17.361600,span:37,model:'charminar',lift:18,
    description:'Four minarets, four grand arches, and a city growing around them. Wander the streets of the Old City from Hyderabad’s most familiar silhouette.',fact:'Built in 1591 · The heart of the Old City'},
  {id:'cyber-towers',name:'Cyber Towers',category:'HITEC City',lon:78.38111685,lat:17.45048220,span:43,model:'cyber',lift:20,
    description:'A different Hyderabad: glass, offices, and busy roads. The circular Cyber Towers anchor this corner of the technology district.',fact:'The western skyline · HITEC City'},
  {id:'durgam-cheruvu',name:'Durgam Cheruvu',category:'The secret lake',lon:78.3890,lat:17.4325,span:260,
    description:'Water tucked between granite and the western city. Its sweeping cable bridge connects the lake’s two urban shores.',fact:'A lake in the granite landscape'},
  {id:'airport',name:'Rajiv Gandhi International Airport',category:'Airport · HYD',lon:78.4295,lat:17.2377,span:160,lift:6,description:'',fact:'Aero Plaza sits between the arrivals forecourt and the car parks. The runway alignment runs east–west.'},
  {id:'begumpet-airport',name:'Begumpet Airport',category:'Airport · BPM',lon:78.46870,lat:17.45215,span:260,lift:4,
    description:'',fact:'Runway 09/27 is 3,230 metres long. The original Hyderabad airport hosts Wings India.',aliases:['Hyderabad Old Airport','VOHY','Begumpet Aerodrome']},
  {id:'mecca-masjid',name:'Mecca Masjid',category:'Old City',lon:78.47320537,lat:17.36038798,span:44,lift:17,model:'masjid',description:'',fact:''},
  {id:'inorbit-mall',name:'Inorbit Mall',category:'Madhapur',lon:78.38670269,lat:17.43407271,span:48,description:'',fact:''},
  {id:'durgam-bridge',name:'Durgam Cheruvu Bridge',category:'Cable-stayed bridge',lon:78.3900939,lat:17.43176067,span:60,lift:12,model:'bridge',description:'',fact:'Two pylons and 52 stays support the concrete deck. Its main span is 233.85 metres.'},
  ...[
    {id:'zoo-toy-train', name:'Zoo Toy Train', x:-160.9,z:600.2, span:29,
      fact:'The miniature railway starts near the central fountain and makes a loop through the visitor area.', aliases:['Nehru Zoo train','Toy train station','Zoo miniature railway']},
    {id:'zoo-elephant-odyssey', name:'Elephant Odyssey', x:-225.1,z:645.3, span:25,
      fact:'The elephant habitat is on the lakeside, near the southern turn of the zoo railway.', aliases:['Elephant Park','Zoo elephants']},
    {id:'zoo-lion-safari', name:'Lion Safari', x:-274.21,z:577.06, span:30,
      fact:'The lion safari is at the western end of the zoo complex.', aliases:['Nehru Zoo lions','Zoo Safari Park']},
    {id:'zoo-giraffe',name:'Giraffe Enclosure',x:-183.8,z:577.3,span:23,
      fact:'Giraffes are in the Deer Land area described in the zoo’s visitor map.',aliases:['Zoo giraffes','Deer Land']},
  ].map(({x,z,...exhibit})=>{
    const [lon,lat]=unproject(x,z);
    return {...exhibit,category:'Nehru Zoo',description:'',lon,lat};
  }),
  {id:'mahindra-ecole-centrale',name:'École Centrale Main Building',category:'Mahindra University · Academic building',
    lon:ecoleLon,lat:ecoleLat,span:20,lift:1.85,angle:ecoleCentraleEntrance.angle,polar:1.14,description:'',
    fact:'The red-brick engineering building’s track-facing entrance has a triangular pediment, two white columns and a wide staircase.',
    aliases:['Mahindra University Ecole Centrale School of Engineering Main building','Mahindra University academic entrance','Mahindra Main Building']},
  ...citySites.map(site=>{
    const [lon,lat]=unproject(...site.center);
    return {id:site.id,name:site.name,lon,lat,category:site.category,span:site.span,
      fact:site.fact,description:'',aliases:site.aliases,lift:site.lift};
  }),
  ...hitecOffices.map(site=>({
    id:site.id,name:site.name,lon:site.lon,lat:site.lat,
    category:site.id==='t-hub-2'?'Raidurg · Startup incubator':'HITEC City · Offices',
    aliases:site.id==='t-hub-2'?['THub','THub 2.0','T Hub','T Hub 2.0']:undefined,
    span:Math.max(34,site.width*2.35,site.depth*1.78),description:'',fact:'',
  })),
];
export const places=mappedPlaces.map(place=>{
  const fact=placeFacts[place.id];
  return fact?{...place,fact}:place;
});
export const nearbyStationLandmarks:Record<string,string[]>={
  'hitex-exhibition-centre':['hyderabad-international-convention-centre','novotel-hyderabad-convention-centre','hitex-van-gogh-2024','7-sisters-hitex'],
  'hyderabad-international-convention-centre':['novotel-hyderabad-convention-centre','hitex-exhibition-centre'],
  'novotel-hyderabad-convention-centre':['hyderabad-international-convention-centre','hitex-exhibition-centre'],
  'hitex-van-gogh-2024':['hitex-exhibition-centre','7-sisters-hitex'],
  '7-sisters-hitex':['hitex-exhibition-centre'],
  '7-sisters-banjara-road-4':['mazuri-cafe-restaurant'],
  'mazuri-cafe-restaurant':['7-sisters-banjara-road-4'],
  '7-sisters-jubilee-hills':['metro-jubilee-hills-checkpost'],
  'coffee-cup-sainikpuri':['mama-mia-italia-sainikpuri'],
  'mama-mia-italia-sainikpuri':['coffee-cup-sainikpuri'],
  'hyderabad-public-school-begumpet':['kv-afs-begumpet','country-club-begumpet'],
  'kv-afs-begumpet':['kv-bowenpally','hyderabad-public-school-begumpet','begumpet-airport'],
  'kv-bowenpally':['kv-afs-begumpet'],
  'kv-picket':['parade-grounds','st-anns-high-school-secunderabad'],
  'jawaharnagar-waste-complex':['thumukunta-debris-recycling'],
  'jeedimetla-debris-recycling':['jeedimetla-industrial-area','mahindra-university'],
  'fathullaguda-debris-recycling':['uppal-industrial-estate'],
  'lower-tank-bund-waste-transfer':['hussain-sagar','tank-bund'],
  'imlibun-waste-transfer':['mahatma-gandhi-bus-station','salar-jung-museum'],
  'hitec-city-waste-transfer':['hitec-flyover-debris-point','rail-hitec-city'],
  'hitec-flyover-debris-point':['hitec-city-waste-transfer','rail-hitec-city'],
  'sanathnagar-inland-container-depot':['sanathnagar-industrial-estate','balanagar-industrial-estate'],
  'sanathnagar-industrial-estate':['sanathnagar-inland-container-depot','balanagar-industrial-estate'],
  'balanagar-industrial-estate':['kukatpally-industrial-estate','sanathnagar-industrial-estate','hmt-machine-tools-factory'],
  'kukatpally-industrial-estate':['balanagar-industrial-estate'],
  'lodha-bellezza':['lodha-meridian','indis-one-city','rail-hitec-city'],
  'lodha-meridian':['lodha-bellezza','indis-one-city'],
  'indis-one-city':['lodha-bellezza','malaysian-township'],
  'malaysian-township':['nexus-hyderabad','indis-one-city'],
  'nexus-hyderabad':['malaysian-township','lulu-mall-hyderabad','metro-kphb-colony'],
  'lulu-mall-hyderabad':['jntuh','metro-jntu-college','nexus-hyderabad'],
  'indu-fortune-fields':['nexus-hyderabad','lodha-bellezza'],
  'emami-swanlake':['metro-balanagar','rainbow-vistas-rock-garden'],
  'rainbow-vistas-rock-garden':['emami-swanlake','rail-hitec-city'],
  'idl-lake':['metro-balanagar','kphb-butterfly-park'],
  'pragathi-nagar-lake':['metro-jntu-college','kphb-rythu-bazaar'],
  'jagadgirigutta-venkateswara-temple':['usha-mullapudi-cardiac-centre'],
  'usha-mullapudi-cardiac-centre':['jagadgirigutta-venkateswara-temple','ramdevrao-hospital-sivananda'],
  'babu-jagjivan-ram-flyover':['balanagar-industrial-estate'],
  'kukatpally-court-complex':['rail-hitec-city','hitex-van-gogh-2024'],
  'jeedimetla-industrial-area':['jeedimetla-debris-recycling','mahindra-university'],
  'cherlapally-industrial-area':['rail-charlapalli','india-government-mint-cherlapally','mallapur-industrial-area'],
  'nacharam-industrial-area':['mallapur-industrial-area','uppal-industrial-estate'],
  'mallapur-industrial-area':['nacharam-industrial-area','cherlapally-industrial-area'],
  'uppal-industrial-estate':['nacharam-industrial-area','nagole-320-mld-treatment-plant','fathullaguda-debris-recycling'],
  'hmt-machine-tools-factory':['balanagar-industrial-estate','jeedimetla-industrial-area'],
  'lallaguda-carriage-workshop':['metro-mettuguda','vijaya-dairy-lalapet'],
  'vijaya-dairy-lalapet':['lallaguda-carriage-workshop','metro-tarnaka'],
  'india-government-mint-cherlapally':['cherlapally-industrial-area','rail-charlapalli'],
  'kattedan-industrial-estate':['dukes-ravi-foods-kattedan'],
  'dukes-ravi-foods-kattedan':['kattedan-industrial-estate'],
  'gmr-aero-technic-hangars':['airport'],
  'airport':['gmr-aero-technic-hangars'],
  'mahindra-university':['mahindra-ecole-centrale','jeedimetla-industrial-area'],
  'mahindra-ecole-centrale':['mahindra-university'],
  'hill-county-nizampet':['ganges-valley-school'],
  'ganges-valley-school':['hill-county-nizampet'],
  'metro-sultan-bazar':['gokul-chaat-koti','hashmat-gunj-gate','sultan-bazaar-clock-tower'],
  'sultan-bazaar-clock-tower':['metro-sultan-bazar','hashmat-gunj-gate','king-kothi-palace'],
  'hashmat-gunj-gate':['gokul-chaat-koti','british-residency-koti','sultan-bazaar-clock-tower'],
  'gokul-chaat-koti':['hashmat-gunj-gate','metro-sultan-bazar','british-residency-koti'],
  'king-kothi-palace':['st-georges-church-abids','sultan-bazaar-clock-tower'],
  'st-georges-church-abids':['taj-mahal-hotel-abids','st-josephs-cathedral-gunfoundry','king-kothi-palace'],
  'taj-mahal-hotel-abids':['st-georges-church-abids','sbi-gunfoundry'],
  'sbi-gunfoundry':['gunfoundry-top-ka-sancha','centenary-heritage-museum','taj-mahal-hotel-abids'],
  'gunfoundry-top-ka-sancha':['centenary-heritage-museum','nizam-college','sbi-gunfoundry'],
  'centenary-heritage-museum':['gunfoundry-top-ka-sancha','nizam-college','sbi-gunfoundry'],
  'nizam-college':['gunfoundry-top-ka-sancha','centenary-heritage-museum'],
  'all-saints-gunfoundry':['st-josephs-cathedral-gunfoundry','uday-cafe-abids'],
  'st-josephs-cathedral-gunfoundry':['all-saints-gunfoundry'],
  'telangana-legislative-assembly':['jubilee-hall-hyderabad','birla-planetarium-science-centre'],
  'jubilee-hall-hyderabad':['telangana-legislative-assembly','birla-planetarium-science-centre'],
  'birla-planetarium-science-centre':['birla-mandir','telangana-legislative-assembly'],
  'taramati-baradari':['golconda','qutb-shahi-tombs'],
  'hyderabad-botanical-garden':['sarath-city-capital-mall','streets-of-korea-dlf'],
  'sarath-city-capital-mall':['hyderabad-botanical-garden','ikea-hyderabad'],
  'mir-alam-tank':['nehru-zoological-park','zoo-lion-safari'],
  'nehru-zoological-park':['mir-alam-tank','zoo-toy-train'],
  'lasthouse-by-the-lake':['durgam-cheruvu','durgam-bridge'],
  'raymonds-tomb':['judges-colony-haveli','mehboob-mansion'],
  'judges-colony-haveli':['raymonds-tomb','mehboob-mansion'],
  'mehboob-mansion':['raymonds-tomb','judges-colony-haveli'],
  'boulder-hills':['boulder-hills-clubhouse','glass-onion','boulder-hills-villas','golf-edge','isb-hyderabad-campus','isb-academic-centre','infosys-gachibowli'],
  'glass-onion':['boulder-hills-clubhouse','boulder-hills'],
  'boulder-hills-clubhouse':['glass-onion','boulder-hills','boulder-hills-villas'],
  'isb-hyderabad-campus':['isb-academic-centre','boulder-hills'],
  'isb-academic-centre':['isb-hyderabad-campus'],
  'metro-habsiguda':['ccmb-habsiguda','iict-tarnaka'],
  'metro-nagole':['mini-shilparamam-uppal','uppal-metro-depot-train-wash'],
  'uppal-metro-depot-train-wash':['metro-nagole','mini-shilparamam-uppal'],
  'bansilalpet-stepwell':['central-secunderabad','monda-market'],
  'rgia-solar-farm':['airport','gmr-aero-technic-hangars'],
  'yacht-club-of-hyderabad':['sanjeevaiah','national-flag'],
  'ntr-gardens':['hussain-sagar','secretariat'],
  'shilparamam-madhapur':['shilpakala-vedika','trident-hyderabad','medicover-women-child'],
  'shilpakala-vedika':['shilparamam-madhapur','trident-hyderabad'],
  'city-centre-mall':['aig-banjara-hills','taj-krishna-hyderabad'],
  'aig-banjara-hills':['city-centre-mall','taj-krishna-hyderabad'],
  'ncl-pearl':['hyderabad-bhavan','rail-nilayam','st-john-baptist-secunderabad'],
  'central-secunderabad':['rail-secunderabad-junction','secunderabad-clock-tower','monda-market','rail-nilayam','vg-chimalgi'],
  'vg-chimalgi':['premraj-jewellers-secunderabad','shri-jewels-rashtrapathi-road','monda-market','secunderabad-clock-tower'],
  'shri-jewels-rashtrapathi-road':['vg-chimalgi','premraj-jewellers-secunderabad','monda-market'],
  'premraj-jewellers-secunderabad':['vg-chimalgi','shri-jewels-rashtrapathi-road'],
  'monda-market':['secunderabad-clock-tower','alfa-hotel-secunderabad','central-secunderabad'],
  'secunderabad-clock-tower':['monda-market','st-marys-basilica-secunderabad','central-secunderabad'],
  'st-marys-basilica-secunderabad':['secunderabad-clock-tower','st-john-baptist-secunderabad','central-secunderabad'],
  'st-john-baptist-secunderabad':['st-marys-basilica-secunderabad','ncl-pearl','central-secunderabad'],
  'hyderabad-bhavan':['rail-nilayam','ncl-pearl'],
  'medicover-secunderabad':['st-john-baptist-secunderabad','metro-secunderabad-east','central-secunderabad'],
  'rail-nilayam':['hyderabad-bhavan','ncl-pearl','metro-secunderabad-east','central-secunderabad'],
  'alfa-hotel-secunderabad':['rail-secunderabad-junction','monda-market','central-secunderabad'],
  'yashoda-secunderabad':['ncl-pearl','kims-secunderabad'],
  'osmania-general-hospital':['telangana-high-court','salar-jung-museum'],
  'niloufer-hitec-city':['auro-orbit','t-hub-2'],
  'auro-orbit':['niloufer-hitec-city','t-hub-2'],
  'niloufer-himayatnagar':['rainbow-himayatnagar'],
  'niloufer-lakdikapul':['niloufer-red-hills'],
  'niloufer-red-hills':['niloufer-lakdikapul'],
  'nsl-arena-tower-1':['nsl-arena-tower-2','rajiv-gandhi-cricket-stadium'],
  'nsl-arena-tower-2':['nsl-arena-tower-1','rajiv-gandhi-cricket-stadium'],
  'durgam-bridge':['olive-bistro'],
  'charminar':['laad-bazaar','charminar-kaman','nizamia-unani-hospital','nimrah-cafe-bakery','farasha-cafe','charminar-precinct'],
  'charminar-precinct':['charminar','mahboob-chowk-clock-tower','chowmahalla-palace','khursheed-jah-devdi','gulzar-houz'],
  'charminar-kaman':['gulzar-houz','charminar','laad-bazaar'],
  'gulzar-houz':['charminar-kaman','charminar','laad-bazaar'],
  'laad-bazaar':['charminar','mahboob-chowk-clock-tower','farasha-cafe','chowmahalla-palace'],
  'mahboob-chowk-clock-tower':['laad-bazaar','chowmahalla-palace','khursheed-jah-devdi'],
  'chowmahalla-palace':['mahboob-chowk-clock-tower','mecca-masjid','khursheed-jah-devdi'],
  'khursheed-jah-devdi':['chowmahalla-palace','mahboob-chowk-clock-tower'],
  'government-city-college':['telangana-high-court','puranapul','nayapul'],
  'purani-haveli':['salar-jung-museum','aza-khana-e-zohra'],
  'madina-building':['badshahi-ashurkhana','hotel-shadab','nayapul'],
  'nayapul':['state-central-library','osmania-general-hospital','madina-building','telangana-high-court'],
  'puranapul':['begum-bazaar','government-city-college'],
  'afzal-gunj-mosque':['begum-bazaar','nayapul'],
  'badshahi-ashurkhana':['madina-building','hotel-shadab'],
  'aza-khana-e-zohra':['old-mch-office','salar-jung-museum','purani-haveli'],
  'old-mch-office':['aza-khana-e-zohra','salar-jung-museum'],
  'begum-bazaar':['afzal-gunj-mosque','osmania-general-hospital','puranapul'],
  'hotel-shadab':['madina-building','badshahi-ashurkhana','state-central-library'],
  'state-central-library':['nayapul','afzal-gunj-mosque'],
  'salar-jung-museum':['aza-khana-e-zohra','purani-haveli','old-mch-office'],
  'metro-paradise':['paradise-secunderabad'],
  'metro-ameerpet':['huda-maitrivanam','aditya-trade-centre'],
  'aditya-trade-centre':['metro-ameerpet','huda-maitrivanam'],
  'mahatma-gandhi-bus-station':['metro-mahatma-gandhi-bus-station','central-gurdwara-gowliguda','salar-jung-museum'],
  'metro-mahatma-gandhi-bus-station':['mahatma-gandhi-bus-station','central-gurdwara-gowliguda'],
  'central-gurdwara-gowliguda':['mahatma-gandhi-bus-station','state-central-library'],
  'jubilee-bus-station':['metro-jbs','metro-parade-grounds','parade-grounds'],
  'metro-jbs':['jubilee-bus-station','metro-parade-grounds'],
  'metro-parade-grounds':['metro-jbs','jubilee-bus-station','parade-grounds'],
  'dilsukhnagar-bus-station':['metro-dilsukh-nagar','konark-cinema-dilsukhnagar'],
  'metro-dilsukh-nagar':['dilsukhnagar-bus-station','konark-cinema-dilsukhnagar'],
  'konark-cinema-dilsukhnagar':['dilsukhnagar-bus-station','metro-dilsukh-nagar'],
  'sri-ganesh-temple-secunderabad':['rathifile-bus-station','rail-secunderabad-junction'],
  'rathifile-bus-station':['rail-secunderabad-junction','metro-secunderabad-east','sri-ganesh-temple-secunderabad'],
  'metro-uppal':['dsl-virtue-mall'],
  'metro-stadium':['rajiv-gandhi-cricket-stadium','nsl-arena-tower-1','nsl-arena-tower-2','dsl-virtue-mall'],
  'metro-assembly':['haj-house-nampally','telangana-state-museum'],
  'metro-nampally':['haj-house-nampally'],
  'rail-hyderabad-deccan-nampally':['haj-house-nampally'],
  'rail-secunderabad-junction':['rathifile-bus-station','sri-ganesh-temple-secunderabad','metro-secunderabad-east','alfa-hotel-secunderabad','central-secunderabad'],
  'metro-secunderabad-east':['rail-secunderabad-junction','rail-nilayam','central-secunderabad'],
  'metro-secunderabad-west':['alfa-hotel-secunderabad'],
  'metro-durgam-cheruvu':['itph-block-a','mindspace-building-14'],
};
for(const [station,nearby] of Object.entries(metroNearbyLinks)){
  const id='metro-'+station;
  nearbyStationLandmarks[id]=[...new Set([...nearby,...(nearbyStationLandmarks[id]??[])])];
  for(const place of nearby){
    const connections=nearbyStationLandmarks[place]??=[];
    if(!connections.includes(id))connections.push(id);
  }
}

export function stationPlace(station:Station,routes:Route[]):Place {
  const detailed=railStationById.get(station.id);
  if(detailed){
    const [lon,lat]=unproject(...railStationPoint(detailed,detailed.focus));
    return {id:station.id,name:detailed.name,category:'Railway station',lon,lat,
      span:detailed.span,description:'',fact:placeFacts[station.id]??detailed.note,aliases:detailed.aliases};
  }
  const [lon,lat]=unproject(...station.p);
  const category=station.kind==='metro'?'Metro station':'MMTS station';
  const lines=station.lines.map(id=>routes.find(route=>route.id===id)?.name).filter(Boolean);
  const transfer=station.id==='metro-jbs'?'Green Line terminus. The skywalk links it to the Blue Line at Parade Ground.'
    : station.id==='metro-parade-grounds'?'Blue Line station. The skywalk links it to the Green Line at JBS Parade Ground.'
    : undefined;
  const metro=station.kind==='metro';
  const span=metro?(station.lines.length>1||station.id==='metro-uppal'?30:25):35;
  return {id:station.id,name:station.name,category,lon,lat,span,description:'',
    fact:transfer??placeFacts[station.id]??metroStationNotes[station.id]??[...new Set(lines)].join(' · ')};
}
export const neighbourhoods = [
  {name:'Kukatpally',lon:78.4084,lat:17.4852},
  {name:'KPHB Colony',lon:78.3910,lat:17.4877},
  {name:'Secunderabad',lon:78.499,lat:17.442},
  {name:'Begumpet',lon:78.459,lat:17.445},
  {name:'Somajiguda',lon:78.459,lat:17.422},
  {name:'Khairatabad',lon:78.459,lat:17.409},
  {name:'Himayatnagar',lon:78.492,lat:17.403},
  {name:'Banjara Hills',lon:78.44,lat:17.417},
  {name:'Abids',lon:78.476,lat:17.391},
  {name:'Old City',lon:78.484,lat:17.366},
  {name:'Jubilee Hills',lon:78.416,lat:17.430},
  {name:'HITEC City',lon:78.378,lat:17.455},
];
import { unproject } from './geo.mjs';
import type { Route, Station } from './transit-data';
