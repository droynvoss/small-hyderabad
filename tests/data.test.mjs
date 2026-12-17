import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { pointInPolygon, project } from '../src/geo.mjs';
import { focusedDetailSpans, framedSiteSpan, labelOrder, officeDetailSpans, placeLeftView, siteBuildPriority, siteDetailSpans, siteImportance, siteLabelSpan, zoomTier } from '../src/site-prominence.mjs';

const dataDirectory = new URL('../public/data/', import.meta.url);
const load = async (file) => JSON.parse(await readFile(new URL(file, dataDirectory), 'utf8'));
const region = await load('region.json');
const transit = await load('transit.json');
const timetable = await load('metro-timetable.json');
const buildings = await load('buildings/manifest.json');

test('the mapped ring closes and surrounds landmarks in all parts of the city', () => {
  assert.match(region.meta.source, /OpenStreetMap/);
  assert.equal(region.meta.license, 'ODbL-1.0');
  assert.equal(region.meta.boundaryRelation, 5634923);
  for (const ring of [region.boundary, ...region.orr]) {
    assert.deepEqual(ring[0], ring.at(-1));
    assert.ok(ring.length > 200);
  }
  for (const [lon, lat] of [[78.475, 17.42], [78.4295, 17.2377], [78.311, 17.53], [78.616, 17.398]]) {
    assert.ok(pointInPolygon(...project(lon, lat), region.boundary), `${lon}, ${lat}`);
  }
  assert.equal(pointInPolygon(...project(78.21, 17.39), region.boundary), false);
});

test('non-locality nodes stay out of neighbourhood labels and search', async () => {
  const excluded = [
    'Studiorigin - Interior Designer in Hyderabad',
    'school',
    'Anjaneya Towers',
    'Vayun Meadows by Anantha Infra',
  ];
  const labels = new Set(region.places.map(({ n }) => n.toLowerCase()));
  const search = await load('search.json');
  const neighbourhoods = new Set(search.filter(([, type]) => type === 'Neighbourhood')
    .map(([name]) => name.toLowerCase()));
  for (const name of excluded) {
    assert.ok(!labels.has(name.toLowerCase()), name);
    assert.ok(!neighbourhoods.has(name.toLowerCase()), name);
  }
  for (const name of ['gachibowli', 'jubilee hills', 'kapra', 'alwal']) {
    assert.ok(labels.has(name) && neighbourhoods.has(name), name);
  }
});

test('the detail manifest matches the shipped tiles, including outer neighbourhoods', async () => {
  const tiles = await readdir(new URL('tiles/', dataDirectory));
  assert.equal(region.meta.tileFormat, 'gzip');
  assert.deepEqual(tiles.sort(), region.meta.tiles.map((key) => `${key}.json.gz`).sort());
  assert.ok(region.meta.buildingCount > 400000);
  assert.ok(region.meta.streetSegments > 100000);
  assert.equal(buildings.tileSize, region.meta.tileSize);
  assert.ok(buildings.footprints > 1400000);
  assert.ok(buildings.sourceCounts['Google Open Buildings'] > 600000);
  assert.ok(buildings.withEstimatedHeight > 800000);
  const buildingTiles = await readdir(new URL('buildings/', dataDirectory));
  assert.deepEqual(buildingTiles.sort(), [...buildings.tiles.map((key) => `${key}.json.gz`), 'manifest.json'].sort());
  for (const [lon, lat] of [[78.475, 17.42], [78.4295, 17.2377], [78.311, 17.53], [78.616, 17.398]]) {
    const [x, z] = project(lon, lat);
    const key = [x, z].map((coordinate) => Math.floor(coordinate / region.meta.tileSize)).join('_');
    const bytes = await readFile(new URL(`tiles/${key}.json.gz`, dataDirectory));
    const tile = JSON.parse(gunzipSync(bytes).toString('utf8'));
    const footprintBytes = await readFile(new URL(`buildings/${key}.json.gz`, dataDirectory));
    const footprintTile = JSON.parse(gunzipSync(footprintBytes));
    assert.ok(footprintTile.buildings.length > 0, key);
    assert.ok(footprintTile.buildings.some((building) => building.estimatedHeight > 0), key);
    assert.equal(tile.buildings.length, 0, key);
    assert.ok(tile.roads.length > 0, key);
  }
});

test('Hussain Sagar preserves a mapped shoreline around the Buddha', () => {
  const lake = region.water.find((feature) => /hussain sagar/i.test(feature.n ?? ''));
  assert.ok(lake.p.length > 100);
  assert.ok(pointInPolygon(...project(78.475, 17.4156), lake.p));
  assert.equal(pointInPolygon(...project(78.47467, 17.36163), lake.p), false);
});

test('Secunderabad block artwork only contains the currently registered footprints', async () => {
  const read = async (name) => JSON.parse(await readFile(new URL(`../src/${name}.json`, import.meta.url), 'utf8'));
  const [survey, index, additions] = await Promise.all([
    read('secunderabad-survey'), read('secunderabad-block-index'), read('secunderabad-additions-survey'),
  ]);
  assert.deepEqual(survey.zones.map(zone => zone.buildings.length), index.map(zone => zone.buildings.length));
  assert.equal(additions.bp,undefined,'The Marredpally survey owns the NCL Pearl fuel canopy.');
  const oldBlockIds=new Set(index.flatMap(zone => zone.buildings.map(building=>building.id)));
  assert.ok(!oldBlockIds.has('7abd1c97-ca4a-4a5b-b26a-b0766093e84d'),'Trinity belongs to the mixed-use landmark.');
  assert.ok(!oldBlockIds.has('bc50fd57-8331-4e4b-86d8-25c005a50ae2'),'The Sangeet canopy is modeled separately.');
});

test('Jubilee Hills models replace each mapped building once', async () => {
  const read = async (name) => JSON.parse(await readFile(new URL(`../src/jubilee-landmarks-${name}.json`, import.meta.url), 'utf8'));
  const [index, survey] = await Promise.all([read('index'), read('survey')]);
  assert.equal(Object.keys(index).length, 10);
  assert.deepEqual(Object.keys(index), Object.keys(survey));
  const tileKeys = new Set();
  for (const {parts} of Object.values(survey)) for (const {p} of parts) for (const point of p) {
    tileKeys.add(point.map(value => Math.floor(value / region.meta.tileSize)).join('_'));
  }
  const cells = await Promise.all([...tileKeys].map(async key => {
    const bytes = await readFile(new URL(`buildings/${key}.json.gz`, dataDirectory));
    return JSON.parse(gunzipSync(bytes)).buildings;
  }));
  const originals = new Map(cells.flat().map(part => [part.id, part.p]));
  const modeled = new Set();
  for (const [key, entries] of Object.entries(index)) {
    assert.equal(entries.length, survey[key].parts.length, key);
    for (const [i, [id, height]] of entries.entries()) {
      assert.ok(!modeled.has(id), `${key} duplicates ${id}`);
      modeled.add(id);
      const {p, h} = survey[key].parts[i];
      assert.deepEqual(p, originals.get(id), key);
      assert.equal(height, h, key);
      assert.ok(pointInPolygon(...p[0], region.boundary), key);
    }
  }
});

test('visible landmarks load before street detail, with size breaking comparable priorities', () => {
  const storefront = { id: 'store', radius: 4, lift: .7, span: 13, fact: 'Shop', labelSpan: 73 };
  const largeOffice = { id: 'office', radius: 30, lift: 5, span: 35, fact: 'Office' };
  const historicTower = { id: 'tower', radius: 6, lift: 4, span: 15, fact: 'Tower', importance: 4, labelSpan: 395 };
  const street = { id: 'street', radius: 47, lift: 0, span: 89, fact: '' };
  const score = (site, distance = 10, far = 300, selected = '') => siteBuildPriority(site, distance, 70, far, selected);
  assert.ok(siteImportance(largeOffice) > siteImportance(storefront));
  assert.ok(siteLabelSpan(historicTower) > siteLabelSpan(storefront));
  assert.ok(score(historicTower, 100) > score(largeOffice));
  assert.ok(score(largeOffice) > score(street));
  assert.ok(score(historicTower, 100) > score(storefront, 0));
  assert.ok(score(storefront, 0, 86) > score(historicTower, 0, 65));
  assert.ok(score(storefront, 0, 86, 'store') > score(historicTower));
  assert.ok(siteDetailSpans(largeOffice)[1] > siteDetailSpans(storefront)[1]);
  assert.ok(siteLabelSpan({...storefront,labelSpan:900}) < siteLabelSpan(historicTower));
});

test('waste sites wait for street scale even when authored with wide visibility ranges',()=>{
  for(const id of ['lower-tank-bund-waste-transfer','jawaharnagar-waste-complex','jeedimetla-debris-recycling',
    'hitec-flyover-debris-point','amberpet-sewage-treatment-plant','nagole-320-mld-treatment-plant']){
    const site={id,span:148,radius:65,lift:4,fact:'Plant',importance:4,labelSpan:195,detailSpan:[155,271]};
    const [near,far]=siteDetailSpans(site);
    assert.equal(siteImportance(site),0);
    assert.ok(siteLabelSpan(site)<=36&&near>=siteLabelSpan(site)&&far<100);
    assert.ok(focusedDetailSpans(near,far,site.span)[0]>=site.span);
    assert.equal(siteImportance({...site,id:'bowenpally-market-biogas'}),4);
  }
});

test('a selected landmark remains fully visible at its portrait framing without widening nearby ranges',()=>{
  const site={id:'promenade',span:90,lift:3,radius:24,fact:'Walk',detailSpan:[85,140]};
  const frame=framedSiteSpan(site.span,390/844);
  const [near,far]=siteDetailSpans(site);
  assert.ok(frame>far);
  const [focused,fade]=focusedDetailSpans(near,far,frame);
  assert.equal(focused,frame);
  assert.ok(fade>focused);
  assert.deepEqual(siteDetailSpans(site),[85,140]);
  assert.deepEqual(focusedDetailSpans(near,far,60),[85,140]);
});

test('landmarks that require a model keep full detail through the label range', () => {
  const site = {id:'memorial',span:26,lift:4.5,radius:9,fact:'Memorial',
    importance:5,labelSpan:158,labelRequiresModel:true,detailSpan:[45,95]};
  const [near,far] = siteDetailSpans(site);
  assert.equal(near,siteLabelSpan(site));
  assert.ok(far >= near+36);
  assert.deepEqual(siteDetailSpans({...site,labelRequiresModel:false}),[45,95]);
});

test('office detail fades at a distance proportional to the building', () => {
  const [near, far] = officeDetailSpans({width:5,depth:7,height:4,profile:'twitza'});
  const tower = officeDetailSpans({width:12,depth:9,height:17,profile:'skyview'});
  assert.ok(far - near >= 56);
  assert.ok(tower[0] > near && tower[1] > far);
  assert.ok(tower[1] < 260);
});

test('a selected place survives a modest zoom and clears beyond its zoom or viewport limits', () => {
  const center = {x:0,y:0,z:0};
  assert.equal(placeLeftView(28,21,240,center), false);
  assert.equal(placeLeftView(88,21,240,center), true);
  assert.equal(placeLeftView(28,21,240,{...center,x:1.025}), false);
  assert.equal(placeLeftView(28,21,240,{...center,x:-1.1}), true);
  assert.equal(placeLeftView(28,21,240,{...center,y:1.1}), true);
});

test('district labels lead at city scale and nearby landmarks lead on close views', () => {
  const district={priority:false,regionRank:5};
  const site={priority:true,regionRank:3};
  assert.ok(labelOrder(district,zoomTier(1800)) > labelOrder(site,zoomTier(1800)));
  assert.ok(labelOrder(site,zoomTier(160)) > labelOrder(district,zoomTier(160)));
});

test('simulated transit references mapped stations and routes', () => {
  const stations = new Set(transit.stations.map((station) => station.id));
  assert.ok(stations.size > 100);
  assert.equal(transit.routes.filter((route) => route.kind === 'metro').length, 3);
  assert.equal(transit.routes.filter((route) => route.kind === 'rail' && !route.trackOnly).length, 5);
  assert.equal(transit.routes.filter((route) => route.kind === 'rail' && route.trackOnly).length, 3);
  assert.deepEqual(transit.stations.filter(station=>station.offMap).map(station=>station.id).sort(),
    ['rail-gowdavalli','rail-medchal']);
  assert.equal(transit.airport.runways.length, 2);
  for (const route of transit.routes) {
    assert.ok(route.p.length > route.stops.length);
    assert.ok(route.stops.every((stop, i) => stations.has(stop.id) && (!i || stop.at > route.stops[i - 1].at)));
  }
});

test('Parade Ground and JBS Parade Ground retain distinct passenger platforms and stop distances', () => {
  const parade = transit.stations.find(station => station.id === 'metro-parade-grounds');
  const jbs = transit.stations.find(station => station.id === 'metro-jbs');
  assert.equal(parade.name, 'Parade Ground');
  assert.equal(jbs.name, 'JBS Parade Ground');
  assert.deepEqual(parade.lines, ['metro-blue']);
  assert.deepEqual(jbs.lines, ['metro-green']);
  assert.ok(Math.hypot(parade.p[0] - jbs.p[0], parade.p[1] - jbs.p[1]) > 14);
  const green = transit.routes.find(route => route.id === 'metro-green');
  assert.equal(green.stops.length, 9);
  assert.equal(green.stops[0].id, jbs.id);
  assert.ok(!green.stops.some(stop => stop.id === parade.id));
  const platform = jbs.platforms[0];
  assert.ok(Math.hypot(jbs.p[0] - platform.p[0], jbs.p[1] - platform.p[1]) < 1);
  assert.ok(Number.isFinite(platform.heading));
  const trips = timetable.routes['metro-green'].flatMap(direction => Object.values(direction.byService).flat());
  assert.ok(trips.some(trip => [trip.stops[0], trip.stops.at(-1)].some(stop => stop[2] === green.stops[0].at)));
});

test('the startup footprint index matches the close-up landmark surveys', async () => {
  const loadSource = async name => JSON.parse(await readFile(new URL('../src/' + name + '.json', import.meta.url), 'utf8'));
  const index = await loadSource('city-site-footprint-index');
  const idLists = Object.entries({
    lowerTankBund: 'lower-tank-bund', waterfront: 'waterfront',
    saroornagar: 'saroornagar', lakesideAndCity: 'lakeside-and-city',
  });
  await Promise.all(idLists.map(async ([key, stem]) => {
    const survey = await loadSource(stem + '-survey');
    const groups = Object.entries(survey).filter(([, parts]) =>
      Array.isArray(parts) && parts.every(part => typeof part?.id === 'string'));
    assert.deepEqual(index[key], Object.fromEntries(groups.map(([name, parts]) => [name, parts.map(part => part.id)])), stem);
  }));
  const [western, eastern, southeast] = await Promise.all([
    loadSource('western-and-station-survey'), loadSource('eastern-and-isb-survey'), loadSource('southeast-survey'),
  ]);
  assert.deepEqual(index.westernAndStation, Object.fromEntries(Object.entries(western)
    .map(([key, parts]) => [key, { center: parts[0].at, ids: parts.map(part => part.id) }])));
  assert.deepEqual(index.easternAndIsb, Object.fromEntries(Object.entries(eastern)
    .map(([key, { parts }]) => [key, parts.map(({ id, h }) => h === undefined ? { id } : { id, h })])));
  assert.deepEqual(index.southeast, Object.fromEntries(Object.entries(southeast)
    .map(([key, { parts = [], wings = [], replace = [] }]) =>
      [key, [...parts, ...wings, ...replace].map(({ id, h }) => ({ id, h }))])));
});
