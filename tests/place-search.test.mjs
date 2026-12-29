import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placeResultIcon, rankPlaceResults } from '../src/place-search.mjs';

const option=(name,category,id,aliases=[])=>({name,category,place:{id,aliases}});
test('airports rank ahead of matching amenities, localities and featured tenants',async()=>{
  const {loadSource}=await import('./load-source.mjs');
  const {places}=await loadSource('places');
  const index=places.map(place=>({place,name:place.name,category:place.category}));
  index.unshift(option('Airport','Neighbourhood','other'),option('RGIA','Building','tenant'));
  const results=query=>rankPlaceResults(index,query,3,new Set(['tenant','rgia-solar-farm'])).map(r=>r.place.id);
  assert.deepEqual(results('Airport'),['airport','begumpet-airport','hakimpet-airfield']);
  for(const q of ['hyd','RGIA','VOHS'])assert.equal(results(q)[0],'airport');
  assert.equal(results('BPM')[0],'begumpet-airport');
  assert.equal(results('VOHK')[0],'hakimpet-airfield');
  assert.equal(results('RGIA Solar Farm')[0],'rgia-solar-farm');
});

test('the grounded ATR remains a map-only find across local and catalog search',()=>{
  const id='grounded-kingfisher-atr-72',name='Grounded Kingfisher ATR 72';
  const plane=option(name,'Knowledge City Road',id,['VT-DKH','Kingfisher Plane']);
  const other=option('Kingfisher Street','Street','kingfisher-street');
  for(const q of [name,'ATR','VT-DKH','Kingfisher Plane','Knowledge City Road']){
    assert.deepEqual(rankPlaceResults([plane],q,8,new Set([id]),()=>[{name,category:'Building'}]),[]);
  }
  assert.deepEqual(rankPlaceResults([other,plane],'Kingfisher'),[other]);
});

const directory=[
  option('HITEC City Waste Transfer Station','Khaithlapur · Waste transfer','hitec-city-waste-transfer',['Khaithlapur Waste Transfer Station']),
  option('HITEC City Flyover Debris Collection Point','Construction debris','hitec-flyover-debris-point'),
  option('Shilparamam','HITEC City · Arts village','shilparamam-madhapur'),
  option('Cyber Towers','HITEC City','cyber-towers'),
  option('HITEC City Railway Station','Railway station','rail-hitec-city'),
  option('HITEC City','Metro station','metro-hitec-city'),
  {name:'HITEC City',category:'Neighbourhood'},
];

test('HITEC City searches offer the neighbourhood, transit and local landmarks',()=>{
  const names=['HITEC City','HITEC City','HITEC City Railway Station','Cyber Towers','Shilparamam'];
  for(const query of ['HITEC','Hi-Tech','Hitech','HITEC City','Hi-Tech City','Hitech City']){
    const matches=rankPlaceResults(directory,query);
    assert.deepEqual(matches.map(result=>result.name),names);
    const [area,metro,rail]=matches;
    assert.equal(area.category,'Neighbourhood');
    assert.equal(metro.place.id,'metro-hitec-city');
    assert.equal(rail.place.id,'rail-hitec-city');
  }
});

test('a specific waste query still finds the transfer yard or debris collection point',()=>{
  assert.equal(rankPlaceResults(directory,'HITEC City waste')[0].place.id,'hitec-city-waste-transfer');
  assert.equal(rankPlaceResults(directory,'Khaithlapur Waste Transfer Station')[0].place.id,'hitec-city-waste-transfer');
  assert.equal(rankPlaceResults(directory,'HITEC City flyover')[0].place.id,'hitec-flyover-debris-point');
});

test('ordinary local and catalog matches precede waste facilities, except exact lookups',()=>{
  const yard=option('Lower Tank Bund Waste Transfer Station','Lower Tank Bund · Waste transfer',
    'lower-tank-bund-waste-transfer',['GHMC Garbage Tank Bund']);
  const park=option('Indira Park','Lower Tank Bund · Park','indira-park');
  const catalog={name:'Lower Tank Bund Road',category:'Road'};
  const results=[yard,park];
  assert.deepEqual(rankPlaceResults(results,'Lower Tank Bund'),[park,yard]);
  assert.deepEqual(rankPlaceResults(results,'Lower Tank Bund',2,new Set([yard.place.id]),()=>[catalog]),[park,catalog]);
  assert.deepEqual(rankPlaceResults(results,'GHMC Garbage Tank Bund'),[yard]);
  assert.equal(rankPlaceResults(results,yard.name,1,undefined,()=>[catalog])[0],yard);
});

test('Miyapur returns the area and passenger station before the depot',()=>{
  const results=[
    option('Miyapur Metro Depot','Miyapur · Red Line train yard','miyapur-metro-rail-depot',['Miyapur Train Yard']),
    option('Miyapur','Metro station','metro-miyapur'),
    {name:'Miyapur',category:'Neighbourhood'},
  ];
  assert.deepEqual(rankPlaceResults(results,'Miyapur').map(result=>result.place?.id??result.category),[
    'Neighbourhood','metro-miyapur','miyapur-metro-rail-depot',
  ]);
  assert.equal(rankPlaceResults(results,'Miyapur Train Yard')[0].place.id,'miyapur-metro-rail-depot');
  assert.equal(rankPlaceResults(results,'Miyapur Metro Station')[0].place.id,'metro-miyapur');
  assert.deepEqual(rankPlaceResults(results,'Miyap').map(result=>result.place?.id??result.category),[
    'Neighbourhood','metro-miyapur','miyapur-metro-rail-depot',
  ]);
});

test('relevant featured places rise beneath the matching neighbourhood',()=>{
  const results=[
    option('Lotus Pond','Park','lotus-pond'),
    option('Hyatt Place Banjara Hills','Banjara Hills · Hotel','hyatt-place-banjara-hills'),
    option('Lamakaan','Banjara Hills · Cultural centre','lamakaan'),
    option('Mahindra University','Bahadurpally · University','mahindra-university'),
    {name:'Banjara Hills',category:'Neighbourhood'},
  ];
  const featured=new Set(['hyatt-place-banjara-hills','lamakaan','mahindra-university']);
  assert.deepEqual(rankPlaceResults(results,'Banjara Hills',8,featured).map(result=>result.name),[
    'Banjara Hills','Hyatt Place Banjara Hills','Lamakaan','Lotus Pond',
  ]);
  assert.equal(rankPlaceResults(results,'Lotus Pond',8,featured)[0].place.id,'lotus-pond');
});

test('short accented and unaccented prefixes survive a full list of featured substring matches',()=>{
  const cafe=option('Lé Vantage Cafe Bar','Jubilee Hills · Café','le-vantage-jubilee-hills',['LeVantage']);
  const hotel=option('Le Méridien Hyderabad','Hotel','le-meridien-hyderabad');
  const others=Array.from({length:8},(_,i)=>option('Boulevard '+i,'Shopping','mall-'+i));
  const featured=new Set(others.map(r=>r.place.id));
  const results=[...others,cafe,hotel];
  for(const query of ['le','LÉ','Le\u0301'])assert.deepEqual(rankPlaceResults(results,query,2,featured),[cafe,hotel]);
  for(const query of ['le v','lev','le vantage'])assert.equal(rankPlaceResults(results,query,1,featured)[0],cafe);
});

test('Secunderabad Junction leads featured matches for partial city searches',()=>{
  const results=[
    option('Secunderabad Sailing Club','Hussain Sagar · Sailing club','secunderabad-sailing-club'),
    option('Secunderabad Junction','Railway station','rail-secunderabad-junction',['Secunderabad Railway Station']),
    option('Secunderabad Club','Picket · Heritage clubhouse','secunderabad-club'),
    {name:'Secunderabad',category:'Neighbourhood'},
  ];
  const featured=new Set(['secunderabad-sailing-club','rail-secunderabad-junction']);
  for(const query of ['Secu','Secunder','Secunderabad rail']){
    assert.equal(rankPlaceResults(results,query,8,featured)[0].place.id,'rail-secunderabad-junction');
  }
  assert.equal(rankPlaceResults(results,'Secunderabad',8,featured)[1].place.id,'rail-secunderabad-junction');
  assert.equal(rankPlaceResults(results,'Secunderabad Sailing',8,featured)[0].place.id,'secunderabad-sailing-club');
});

test("school searches accept St with or without a period and apostrophe",()=>{
  const school=option("St. John's High School",'Uma Nagar · School','st-john-s-high-school');
  for(const query of ["St John's High School","st johns","St. John’s"]){
    assert.equal(rankPlaceResults([school],query)[0],school);
  }
});

test('search uses the dock icons for transit facilities, including shared terminals',()=>{
  const mgbs=option('Mahatma Gandhi Bus Station','Imlibun · Intercity buses','mahatma-gandhi-bus-station');
  assert.equal(placeResultIcon(mgbs),'bus');
  assert.equal(placeResultIcon(mgbs,'metro'),'tram');
  assert.equal(placeResultIcon(option('Uppal Metro Depot','Nagole · Blue Line workshop','uppal-metro-depot-train-wash')),'tram');
  assert.equal(placeResultIcon(option('Secunderabad Junction','Railway station','rail-secunderabad-junction')),'train');
  for(const [name,category,icon] of [
    ['Ranigunj Bus Depots','Transport','bus'],['Chintal Bus stop','Neighbourhood','bus'],
    ['Moula Ali EMU Car Shed','Railway','train'],['Lallaguda Carriage Workshop','Industry','train'],
    ['Sanathnagar Inland Container Depot','Sanathnagar · Rail freight','train'],
    ['VST Bus Depot Road','Street','map-pin'],['Police Station','Police station','map-pin'],
    ['Lower Tank Bund Waste Transfer Station','Waste transfer','map-pin'],
  ])assert.equal(placeResultIcon({name,category}),icon,name);
});
