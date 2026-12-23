import { decodeAirframes } from '../src/airframe-mesh.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseAirLabsRoute } from '../api/flight-route.mjs';
import { flightRefreshSeconds, parseAirLabsSnapshot, parseFlightSnapshot, parseFlightTrace } from '../api/live-flights.mjs';
import { flightOpacity, flightPose, flightPoseBetween, flightTrackArea, observeFlight } from '../src/flight-motion.ts';
import { pointInPolygon, unproject } from '../src/geo.mjs';
import { reportedRailSpeedKmh, MetroLine, stationDepartures, metroTurnPlan, turnbackPosition, assignMetroSlots, getActiveMetro, metroKey, scheduledDistance } from '../src/metro-time.ts';
import { describeMetro, describeMmts } from '../src/railway-details.ts';
import { planAirportTaxi, planApronShuttles, roundedGroundPath } from '../src/airport-taxi.ts';
import { clearsTaxiwaySigns, rgiaCampusBlock, rgiaTaxiwaySigns, airportPavementClearance, airportRoadClearance, distanceToAirportSegment, keepRgiaRoad, obsoleteNorthApronFootprint, obsoleteRgiaRotaryFootprint,
  rgiaDepartureLift, rgiaDepartureRoad, surveyedRgiaAirport } from '../src/rgia-airfield.ts';
import { insideKartainment, kartainmentCourse, rgiaCargoBuildings, rgiaCargoDrives, rgiaTerminalParking } from '../src/rgia-layout.ts';
import { reserveArrival, reservationsConflict, sampleArrival } from '../src/airport-arrival-motion.ts';
import { fallbackDeparture, fallbackRunwaySlots } from '../src/airport-fallback-motion.ts';

const metro = JSON.parse(readFileSync(new URL('../public/data/metro-timetable.json', import.meta.url), 'utf8'));
const mmts = JSON.parse(readFileSync(new URL('../public/data/mmts-timetable.json', import.meta.url), 'utf8'));

test('RGIA gate turns finish facing the terminal and three shuttles stay clear of the aircraft pavement', () => {
  const {airport:source}=JSON.parse(readFileSync(new URL('../public/data/transit.json', import.meta.url), 'utf8'));
  const airport=surveyedRgiaAirport(source);
  const gate={stand:[-382.232585,1899.796284],bridge:[-382.670940,1894.689431],outward:[.007508,.999972],height:.88};
  const plan=planAirportTaxi(airport,gate,[-581,1964.1],[1,0]);
  assert.ok(plan);
  const turn=roundedGroundPath(plan.path,2.4);
  const parkingHeading=turn.getTangent(1);
  assert.ok(parkingHeading.x*-gate.outward[0]+parkingHeading.y*-gate.outward[1]>.999);
  assert.ok(turn.getPoint(1).distanceTo({x:gate.stand[0],y:gate.stand[1]})<1e-6);

  const shuttles=planApronShuttles(airport,gate);
  assert.equal(shuttles.length,3);
  for(const route of shuttles){
    assert.ok(route.getLength()>4);
    for(const {x,y} of route.getPoints(48)){
      for(const path of airport.taxiways)for(let i=1;i<path.length;i++){
        assert.ok(distanceToAirportSegment([x,y],path[i-1],path[i])>1.4);
      }
    }
  }
});

test('RGIA uses only the surveyed airfield and keeps a continuous departures ramp', () => {
  const {airport:source}=JSON.parse(readFileSync(new URL('../public/data/transit.json',import.meta.url),'utf8'));
  const {parks}=JSON.parse(readFileSync(new URL('../public/data/region.json',import.meta.url),'utf8'));
  const boundary=parks.find(p=>p.k==='aerodrome'&&p.n===source.name).p;
  const field=surveyedRgiaAirport(source);
  assert.equal(field.aprons.length,6);
  assert.equal(field.taxiways.length,160);
  assert.equal(field.runways,source.runways);
  for(const taxiway of field.taxiways)for(let i=1;i<taxiway.length;i++){
    const [a,b]=[taxiway[i-1],taxiway[i]];
    for(const t of [0,.25,.50,.75,1])
      assert.ok(pointInPolygon(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,boundary),'taxi pavement stays on campus');
  }
  const lane=rgiaDepartureRoad({k:'tertiary',y:1,p:[[-410.29,1866.17],[-380,1872],[-351.5,1866.99]]});
  assert.equal(rgiaDepartureLift(-410.29,lane),0);
  assert.equal(rgiaDepartureLift(-380,lane),.9);
  assert.equal(rgiaDepartureLift(-351.5,lane),0);
  assert.equal(keepRgiaRoad({k:'footway',y:1,p:[[-420,1883],[-420,1878]]}),false);
  assert.ok(keepRgiaRoad({k:'tertiary',p:[[-420,1826],[-412,1827]]}));
});

test('RGIA reference aircraft fit on the terminal apron without occupying an adjacent stand', () => {
  const {airport:source}=JSON.parse(readFileSync(new URL('../public/data/transit.json',import.meta.url),'utf8'));
  const {aprons}=surveyedRgiaAirport(source);
  for(const [i,plane] of rgiaTerminalParking.entries()){
    assert.ok(aprons.some(ring=>pointInPolygon(...plane.p,ring)),'parked aircraft lies on the terminal apron');
    for(const other of rgiaTerminalParking.slice(i+1)){
      assert.ok(Math.hypot(plane.p[0]-other.p[0],plane.p[1]-other.p[1])>3.6,'parked aircraft have separate stands');
    }
  }
});

test('RGIA service lanes clear the two-sided verge boards and turns into stands',()=>{
  for(const [,x,z] of rgiaTaxiwaySigns)assert.equal(clearsTaxiwaySigns([x,z]),false);
  const [,mx,mz]=rgiaTaxiwaySigns.find(([ref])=>ref==='M1');
  assert.equal(clearsTaxiwaySigns([mx+1.14,mz]),false);
  assert.equal(clearsTaxiwaySigns([mx+1.20,mz]),true);
  const field={aprons:[[[-400,1890],[-350,1890],[-350,1930],[-400,1930]]],runways:[],taxiways:[],terminals:[]};
  const routes=planApronShuttles(field,{stand:[-383,1916.75],outward:[0,1]});
  assert.equal(routes.length,3);
  for(const route of routes)for(const p of route.getSpacedPoints(120))assert.ok(clearsTaxiwaySigns([p.x,p.y],.66));
});

test('RGIA keeps service buildings but removes old stand and fence footprints',()=>{
  const fence=[[-200,1860],[-105,1860],[-105,1915],[-200,1915]];
  const plot={k:'yes',p:[[-155,1899],[-153,1899],[-153,1901],[-155,1901]]};
  assert.equal(rgiaCampusBlock(plot,-154,1900,fence,[fence]),'omit');
  assert.equal(rgiaCampusBlock(plot,-154,1900,fence,[]),'workshop');
  assert.equal(rgiaCampusBlock({...plot,n:'GMR Aerotechnic'},-146,1883,fence,[]),'hangar');
  assert.equal(rgiaCampusBlock(plot,-297,1861,fence,[]),'omit');
  assert.equal(rgiaCampusBlock(plot,-95,1880,fence,[]),undefined);
});

test('RGIA pavement rejects a footprint crossing a taxiway even when its centre is elsewhere', () => {
  const overlaps=airportPavementClearance({runways:[],taxiways:[[[0,-20],[0,20]]]});
  assert.ok(overlaps([[-2,1],[8,1],[8,4],[-2,4]]));
  assert.ok(overlaps([[.5,1],[8,1],[8,4],[.5,4]]));
  assert.equal(overlaps([[2,1],[8,1],[8,4],[2,4]]),false);
});

test('RGIA street pavement is masked at stands and rotary interiors while public access remains', () => {
  const {airport:source}=JSON.parse(readFileSync(new URL('../public/data/transit.json', import.meta.url), 'utf8'));
  const omit=airportRoadClearance(surveyedRgiaAirport(source));
  assert.ok(rgiaTerminalParking.every(({p})=>omit(...p)));
  assert.ok(omit(-457.76,1828.86));
  assert.equal(omit(-457.76,1832.37),false);
  assert.equal(omit(-411.0,1844.5),false);
  assert.ok(obsoleteRgiaRotaryFootprint([[-466,1827.55],[-459,1827.55],[-459,1828],[-466,1828]]));
  assert.equal(obsoleteRgiaRotaryFootprint([[-466,1824.2],[-459,1824.2],[-459,1825],[-466,1825]]),false);
});

test('Kartainment has a continuous daytime course contained in the circuit grounds', () => {
  const route=roundedGroundPath(kartainmentCourse,.53);
  assert.ok(route.getPoint(0).distanceTo(route.getPoint(1))<1e-5);
  assert.ok(route.getTangent(0).dot(route.getTangent(1))>.999);
  const points=Array.from({length:401},(_,i)=>route.getPoint(i/400));
  assert.ok(points.every(({x,y})=>insideKartainment(x,y)));
  const side=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    for(let j=i+2;j<points.length;j++){
      const c=points[j-1],d=points[j];
      assert.ok(side(a,b,c)*side(a,b,d)>=0||side(c,d,a)*side(c,d,b)>=0,'the racing line does not cross itself');
    }
  }
});

test('RGIA truck circuits close and clear the cargo buildings, with old north apron footprints filtered', () => {
  for(const path of rgiaCargoDrives){
    const route=roundedGroundPath(path,1.3);
    assert.ok(route.getPoint(0).distanceTo(route.getPoint(1))<1e-5);
    assert.ok(route.getTangent(0).dot(route.getTangent(1))>.999,'cargo truck heading stays continuous at the loop seam');
    for(const {x,y:z} of route.getPoints(320)){
      assert.ok(Math.hypot(x+458,z-1828.45)>2.55,'cargo traffic clears the rotary island');
      for(const building of rgiaCargoBuildings){
        assert.ok(Math.abs(x-building.x)>building.width/2+.16||Math.abs(z-building.z)>building.depth/2+.16,
          `cargo route clears ${building.name}`);
      }
    }
  }
  assert.ok(obsoleteNorthApronFootprint(-438.6,1883.2));
  assert.ok(obsoleteNorthApronFootprint(-310.5,1868.2));
  assert.equal(obsoleteNorthApronFootprint(-481.3,1888.3),false);
});

test('RGIA reservations separate dependent runways and catch intersecting taxi routes', () => {
  const motion=(points,time,rollDuration=0)=>{
    const taxi=roundedGroundPath(points,2);
    return {time,start:points[0],touchdown:points[0],rollEnd:points[0],agl:0,taxi,taxiLength:taxi.getLength(),
      finalDuration:0,rollDuration,taxiDuration:20,taxiDelay:0};
  };
  const east=motion([[-10,0],[10,0]],0),north=motion([[0,-10],[0,10]],0);
  const reserve=(a)=>reserveArrival(a,2,a.time+30_000);
  assert.ok(reservationsConflict(reserve(east),reserve(north)));
  assert.equal(reservationsConflict(reserve(east),reserve({...north,time:30_000})),false);
  const rollWest=motion([[-28,0],[-8,0]],0,12),rollEast=motion([[0,25],[20,25]],5000,12);
  assert.ok(reservationsConflict(reserve(rollWest),reserve(rollEast)));
  assert.equal(sampleArrival(east,22_000).phase,'Parked');
  assert.equal(sampleArrival(east,22_000).pace,0);
});

test('donor aircraft meshes contain no repeated or collapsed airliner triangles', () => {
  const meshes=decodeAirframes(JSON.parse(readFileSync(new URL('../src/airframe-meshes.json',import.meta.url),'utf8')));
  for(const [type,{xyz,color,index,sections,glazing}] of Object.entries(meshes)){
    if(type==='c172')assert.equal(xyz.length,color.length,type);
    else{
      assert.equal(Object.values(sections).reduce((a,b)=>a+b),index.length,type);
      assert.ok(xyz.every((v,i)=>Number.isInteger(v)&&Math.abs(v)<=5000&&(i%3!==0||v>=0)),type);
      for(const key of ['body','glass',glazing?'pane':'rim','fin','wing','engine','fan'])assert.ok(sections[key]>0,`${type} ${key}`);
    }
    assert.equal(index.length%3,0,type);
    const seen=new Set();
    for(let i=0;i<index.length;i+=3){
      const corners=index.slice(i,i+3).map(vertex=>{
        assert.ok(Number.isInteger(vertex)&&vertex>=0&&vertex*3+2<xyz.length,type);
        return xyz.slice(vertex*3,vertex*3+3).join(',');
      });
      if(sections)assert.ok(index.slice(i,i+3).some(vertex=>xyz[vertex*3]>0),`${type} overlaps its mirror`);
      if(sections){
        const [a,b,c]=index.slice(i,i+3).map(j=>xyz.slice(j*3,j*3+3));
        const u=b.map((v,k)=>v-a[k]),v=c.map((n,k)=>n-a[k]);
        assert.ok(u.some((n,k)=>n*v[(k+1)%3]!==v[k]*u[(k+1)%3]),type+' collapsed face '+i/3);
      }
      const first=corners.indexOf([...corners].sort()[0]);
      const face=sections?corners.sort().join('|'):[...corners.slice(first),...corners.slice(0,first)].join('|');
      assert.ok(!seen.has(face),`${type} has a repeated face at triangle ${i/3}`);
      seen.add(face);
    }
  }
});

test('fallback separates both landing rolls from the full takeoff roll across cycles', () => {
  for(let i=0;i<20;i++){
    const slots=fallbackRunwaySlots(i);
    assert.ok(slots.arrivals[0]+49<slots.departure);
    assert.ok(slots.departure+43<slots.arrivals[1]);
    assert.ok(slots.arrivals[1]+49<slots.duration);
  }
  const start=fallbackDeparture(0,425),middle=fallbackDeparture(20,425),rotate=fallbackDeparture(43,425);
  const climb=fallbackDeparture(46,425);
  assert.equal(start.distance,0);
  assert.ok(middle.onRunway&&middle.distance>0&&middle.distance<rotate.distance);
  assert.equal(rotate.lift,0);
  assert.ok(!climb.onRunway&&climb.distance>rotate.distance&&climb.lift>0);
});

test('ADS-B observations retain position timestamps and remove stale or invalid rows', () => {
  const now = Date.parse('2026-11-30T04:30:00Z');
  const groundFlight = { hex: '800001', lat: 17.24, lon: 78.43, seen_pos: 7, alt_baro: 'ground', r: 'VT-XXX' };
  const airborne = { hex: '800002', lat: 17.34, lon: 78.45, seen_pos: 3, alt_baro: 3000, alt_geom: 3100, geom_rate: -640, flight: ' ABC116 ', t: 'A20N', track: 90, gs: 200 };
  const result = parseFlightSnapshot({ now: now / 1000, ac: [
    groundFlight, airborne, { ...airborne, seen_pos: 21 }, { ...airborne, hex: '800003', seen_pos: 61 },
    { ...airborne, hex: '800004', lat: null }, { ...airborne, hex: '800005', alt_baro: null, alt_geom: null },
  ] }, now);
  assert.equal(result.observedAt, now);
  assert.equal(result.flights.length, 2);
  assert.equal(result.flights[0].observedAt, now - 7000);
  assert.equal(result.flights[0].ground, true);
  assert.ok(!('registration' in result.flights[0]) && !('r' in result.flights[0]));
  assert.equal(result.flights[1].observedAt, now - 3000);
  assert.equal(result.flights[1].altitudeMeters, 945);
  assert.equal(result.flights[1].verticalRateFpm, -640);
  assert.equal(result.flights[1].callsign, 'ABC116');
  assert.throws(() => parseFlightSnapshot({ now: (now - 500_000) / 1000, ac: [] }, now), /out of date/);
});

test('ADS-B refresh cadence stays within the configured provider quota', () => {
  assert.equal(flightRefreshSeconds(undefined,7200),173);
  assert.equal(flightRefreshSeconds('configured',''),173);
  assert.equal(flightRefreshSeconds('configured',1000),87);
  assert.equal(flightRefreshSeconds('configured',7200),12);
});

test('flight tracks distinguish observed landing roll, taxi and parked phases', () => {
  const field=flightTrackArea({
    runways:[{p:[[0,0],[300,0]],width:4.5}],taxiways:[[[20,8],[50,8]]],
    aprons:[[[15,6],[55,6],[55,15],[15,15],[15,6]]],
  });
  const flight=(x,z,values={})=>{
    const [lon,lat]=unproject(x,z);
    return {id:'000001',lon,lat,ground:false,callsign:null,aircraftType:null,observedAt:10_000,
      speedKnots:125,heading:90,altitudeMeters:640,verticalRateFpm:-620,...values};
  };
  const final=flight(-62,.82),track=observeFlight(final,undefined,[field],530);
  assert.equal(track.phase,'Final approach');
  assert.ok(flightPose(track,18_000).agl<track.height);
  assert.ok(flightPose(track,80_000).agl>0);
  const landed=flight(8,.35,{ground:true,observedAt:24_000});
  assert.equal(observeFlight(landed,final,[field],530).phase,'Landing roll');
  assert.equal(observeFlight(landed,undefined,[field],530).phase,'Runway movement');
  const taxi=observeFlight(flight(49.1,8.2,{ground:true,speedKnots:14}),undefined,[field],530);
  assert.equal(taxi.phase,'Taxiing');
  const pose=flightPose(taxi,90_000);
  assert.equal(pose.agl,0);
  assert.ok(Math.abs(taxi.position[1]-8.2)<.001,'raw position retained');
  assert.ok(Math.abs(pose.z-8)<.001&&pose.x<50,'rendered on the centreline');
  assert.equal(observeFlight(flight(35,8.2,{ground:true,speedKnots:0}),undefined,[field],530).phase,'Parked');
});

test('Metro uses date-aware IST weekday and weekend schedules from all three lines', () => {
  assert.equal(metro.meta.source, 'Contains data provided by Hyderabad Metro Rail Ltd.');
  assert.equal(metro.meta.published, '2026-07-03');
  assert.equal(Object.keys(metro.routes).length, 3);
  const monday = getActiveMetro(metro, Date.parse('2026-11-30T08:30:00+05:30'));
  const sunday = getActiveMetro(metro, Date.parse('2026-11-29T08:30:00+05:30'));
  assert.equal(monday.size, 6);
  for (const route of Object.keys(metro.routes)) {
    assert.ok(monday.get(metroKey(route, 1))?.length);
    assert.ok(monday.get(metroKey(route, -1))?.length);
  }
  assert.notDeepEqual(monday.get('metro-blue:1').map(({ trip }) => trip.start), sunday.get('metro-blue:1').map(({ trip }) => trip.start));
  const closed = getActiveMetro(metro, Date.parse('2026-11-30T03:30:00+05:30'));
  assert.ok([...closed.values()].every(group => group.length === 0));
  assert.equal(getActiveMetro(metro, Date.parse('2031-11-30T08:30:00+05:30')), undefined);
});

test('MMTS replays the archived weekday pattern on the current IST clock', () => {
  const now=Date.parse('2026-12-07T08:00:00+05:30');
  assert.equal(getActiveMetro(mmts,now),undefined);
  const active=[...getActiveMetro(mmts,now,true).values()].flat();
  assert.ok(active.length>0);
  assert.ok(active.every(({trip})=>/^47\d{3}$/.test(trip.id)));
  assert.ok(active.some(trip=>scheduledDistance(trip,now)!==scheduledDistance(trip,now+10_000)));
});

test('MMTS uses the current service days and follows published times across junctions and midnight', () => {
  assert.equal(mmts.meta.published, '2025-01-01');
  assert.equal(mmts.meta.updated, '2026-12-05');
  const trips = Object.values(mmts.routes).flatMap(directions=>
    directions.flatMap(({byService})=>Object.values(byService).flat()));
  assert.equal(trips.length, 88);
  assert.equal(new Set(trips.map(trip=>trip.id)).size, 88);
  const at = local=>getActiveMetro(mmts,Date.parse(local+'+05:30'),true);
  const has = (local,id)=>[...at(local).values()].flat().some(({trip})=>trip.id===id);
  assert.equal(has('2026-12-07T06:10:00','47150'),true);
  assert.equal(has('2026-12-05T06:10:00','47150'),false);
  assert.equal(has('2026-12-06T06:10:00','47150'),false);
  assert.equal(has('2026-12-07T00:20:00','47220'),true);
  assert.equal(has('2026-12-07T00:46:00','47220'),false);

  const route=mmts.paths.find(path=>path.id==='mmts-through-ghatkesar');
  const train=at('2026-12-07T09:15:00').get(`${route.id}:1`).find(({trip})=>trip.id==='47253');
  const sameTrain=at('2026-12-07T09:26:00').get(`${route.id}:1`).find(({trip})=>trip.id==='47253');
  assert.equal(train.trip,sameTrain.trip);
  assert.equal(scheduledDistance(train,Date.parse('2026-12-07T09:15:00+05:30')),
    route.stops.find(stop=>stop.id==='rail-lingampalli').at);
  assert.equal(scheduledDistance(train,Date.parse('2026-12-07T09:26:00+05:30')),
    route.stops.find(stop=>stop.id==='rail-telapur').at);
});

test('the completed MMTS links carry through services to both scheduled terminals', () => {
  const terminals={
    '47201':['falaknuma','hyderabad-deccan-nampally'],
    '47206':['secunderabad-junction','hyderabad-deccan-nampally'],
    '47233':['medchal','hyderabad-deccan-nampally'],
    '47234':['hyderabad-deccan-nampally','medchal'],
    '47235':['ghatkesar','sanat-nagar'],
    '47236':['sanat-nagar','ghatkesar'],
    '47156':['falaknuma','medchal'],
    '47244':['falaknuma','medchal'],
    '47185':['medchal','falaknuma'],
    '47241':['medchal','falaknuma'],
    '47251':['medchal','falaknuma'],
  };
  for(const [number,expected] of Object.entries(terminals)){
    const path=mmts.paths.find(({id})=>mmts.routes[id].some(({byService})=>
      Object.values(byService).flat().some(trip=>trip.id===number)));
    assert.ok(path,number);
    const trip=mmts.routes[path.id].flatMap(({byService})=>Object.values(byService).flat()).find(trip=>trip.id===number);
    const callAt=new Map(path.stops.map(({id,at})=>[at,id.slice(5)]));
    assert.deepEqual([callAt.get(trip.stops[0][2]),callAt.get(trip.stops.at(-1)[2])],expected,number);
    for(let i=2;i<path.p.length;i++){
      const [a,b,c]=path.p.slice(i-2,i+1);
      const dx=b[0]-a[0], dz=b[1]-a[1], ex=c[0]-b[0], ez=c[1]-b[1];
      if(Math.min(Math.hypot(dx,dz),Math.hypot(ex,ez))>.03)assert.ok(dx*ex+dz*ez>0,path.id);
    }
  }
});

test('MMTS details identify the selected EMU and keep overnight stop times in IST', () => {
  const transit=JSON.parse(readFileSync(new URL('../public/data/transit.json',import.meta.url),'utf8'));
  const names=new Map(transit.stations.filter(station=>station.kind==='rail').map(station=>[station.id.slice(5),station.name]));
  const now=Date.parse('2026-12-07T00:20:00+05:30');
  const run=[...getActiveMetro(mmts,now,true).values()].flat().find(({trip})=>trip.id==='47220');
  const info=describeMmts(run,now,names,12);
  assert.equal(info.kind,'MMTS');
  assert.equal(info.number,'47220');
  assert.equal(info.origin,'Falaknuma');
  assert.equal(info.destination,'Lingampalli');
  assert.equal(info.coachType,'EMU');
  assert.equal(info.coachCount,12);
  assert.equal(info.runningDays,'Daily');
  assert.equal(info.calls.at(-1).arrival,'00:45');
  assert.equal(info.calls.at(-1).departure,undefined);
});

test('MMTS cards use the occupied leg during catch-up and still show slow or stopped trains', () => {
  const trip={id:'local',start:0,stations:['a','b','c'],stops:[[0,0,600],[60,120,500],[300,300,0]]};
  const active={trip,epochSeconds:0},names=new Map([['a','A'],['b','B'],['c','C']]);
  const card=(distance,speedKmh)=>describeMmts(active,400000,names,12,{distance,speedKmh,direction:-1});
  assert.equal(card(550,151).speedKmh,35);
  assert.equal(card(550,9).speedKmh,9);
  assert.equal(card(500,0).current,'b');
  assert.equal(card(500,0).speedKmh,0);
  assert.equal(card(300,151).speedKmh,55);
  assert.equal(card(300,0).current,undefined);
  assert.equal(card(300,0).speedKmh,0);
  assert.ok(describeMmts(active,30000,names,12).speedKmh<=35);
});

test('Metro cards respect the operating limit even with a compressed timetable', () => {
  const trip={start:0,stops:[[0,0,0],[30,50,150]]};
  const active={trip,epochSeconds:0};
  assert.equal(reportedRailSpeedKmh(active,15000,'metro'),80);
  assert.equal(reportedRailSpeedKmh(active,40000,'metro'),0);
});

test('Metro interpolation observes platform dwell and supports post-midnight trips', () => {
  const now = Date.parse('2026-11-30T00:03:00+05:30');
  const friday = { start: '20261129', end: '20261129', days: [1, 0, 0, 0, 0, 0, 0] };
  const trip = { start: 86400, stops: [[0, 0, 15], [120, 240, 60], [360, 360, 120]] };
  const overnight = { meta: metro.meta, services: { late: friday }, routes: { test: [{ direction: 1, byService: { late: [trip] } }] } };
  const active = getActiveMetro(overnight, now).get('test:1');
  assert.equal(active.length, 1);
  assert.equal(scheduledDistance(active[0], now - 120_000), 37.5);
  assert.equal(scheduledDistance(active[0], now), 60);
  assert.equal(scheduledDistance(active[0], now + 120_000), 90);
});

test('a departing or arriving Metro trip does not move existing trips to other render slots', () => {
  const first = { trip: { start: 10, stops: [[0, 0, 0]] }, epochSeconds: 0 };
  const second = { trip: { start: 20, stops: [[0, 0, 0]] }, epochSeconds: 0 };
  const third = { trip: { start: 30, stops: [[0, 0, 0]] }, epochSeconds: 0 };
  const slots = [undefined, undefined, undefined];
  assignMetroSlots(slots, [first, second]);
  assert.deepEqual(slots, [first, second, undefined]);
  assignMetroSlots(slots, [{ ...second }, third]);
  assert.deepEqual(slots, [third, second, undefined]);
  assignMetroSlots(slots, [{ ...second, epochSeconds: 86400 }, third]);
  assert.equal(slots[0], third);
  assert.equal(slots[1].epochSeconds, 86400);
});

test('concurrent clients share one request per feed and receive one marker per aircraft', async context => {
  const saved = Object.fromEntries(['ADSB_FI_ENABLED','ADSB_LOL_API_KEY'].map(key=>[key,process.env[key]]));
  delete process.env.ADSB_LOL_API_KEY;
  process.env.ADSB_FI_ENABLED='true';
  context.after(()=>{
    for(const [key,value] of Object.entries(saved)){
      if(value===undefined)delete process.env[key];
      else process.env[key]=value;
    }
  });
  let fastHasFix = true;
  const fetch = context.mock.method(globalThis,'fetch',async url => Response.json({
    now:Date.now(),ac:fastHasFix||new URL(url).hostname==='api.adsb.lol'?
      [{hex:'a00000',lat:17.42,lon:78.46,seen_pos:1,alt_baro:4200}]:[],
  }));
  const fast = await import('../api/live-flights.mjs?test=fast');
  const [first, second] = await Promise.all([fast.GET(), fast.GET()]);
  assert.equal((await first.json()).flights.length,1);
  assert.equal((await second.json()).refreshSeconds,12);
  assert.equal(fetch.mock.callCount(),2);
  fastHasFix=false;
  const fallback = await import('../api/live-flights.mjs?test=fallback');
  const result=await (await fallback.GET()).json();
  assert.equal(result.source,'adsb.lol');
  assert.equal(result.flights.length,1);
  assert.equal(fetch.mock.callCount(),4);
});

test('successive fresh fixes provide a course for a moving aircraft with missing heading', () => {
  const observation=(x,time)=>{
    const [lon,lat]=unproject(x,0);
    return {id:'a00000',lon,lat,ground:false,callsign:null,aircraftType:'A20N',observedAt:time,
      speedKnots:null,heading:null,altitudeMeters:4100};
  };
  const report=observation(100,20_000),prior=observation(0,10_000);
  const track=observeFlight(report,prior,[],530);
  const predicted=flightPose(track,25_000);
  assert.ok(predicted.moving && predicted.estimated);
  assert.ok(predicted.x>149.9 && Math.abs(predicted.z)<.001);
  assert.ok(flightPose(track,300_000).held);
});

test('the renderer interpolates a landing only after an airborne and ground fix',()=>{
  const field=flightTrackArea({runways:[{p:[[0,0],[300,0]],width:4.5}],taxiways:[],aprons:[]});
  for(const [x,heading,sign] of [[-40,90,1],[340,270,-1]]){
    const report=(at,across,ground,observedAt)=> {
      const [lon,lat]=unproject(at,across);
      return {id:'000057',lon,lat,ground,callsign:null,aircraftType:null,observedAt,
        speedKnots:130,heading,altitudeMeters:ground?530:568,verticalRateFpm:ground?null:-650};
    };
    const first=report(x,.63,false,10_000);
    const final=observeFlight(first,undefined,[field],530);
    assert.equal(final.phase,'Final approach');
    assert.equal(flightPose(final,85_000).ground,false);
    assert.ok(flightPose(final,85_000).agl>0);
    const confirmed=observeFlight(report(sign>0?40:260,.18,true,22_000),first,[field],530);
    const justBefore=flightPoseBetween(final,confirmed,21_999);
    const atTouchdown=flightPose(confirmed,22_000);
    assert.ok(justBefore.interpolated&&!justBefore.ground&&justBefore.agl>0);
    assert.ok(atTouchdown.ground&&atTouchdown.agl===0&&atTouchdown.dx*sign>.99);
    assert.ok(Math.abs(justBefore.x-atTouchdown.x)<.02);
  }
});

test('a surface report never triggers takeoff until an airborne observation arrives',()=>{
  const field=flightTrackArea({runways:[{p:[[0,0],[300,0]],width:4.5}],taxiways:[],aprons:[]});
  const [lon,lat]=unproject(30,.08);
  const runway={id:'a00000',lon,lat,ground:true,callsign:null,aircraftType:'A20N',
    altitudeMeters:null,speedKnots:136,heading:90,observedAt:10_000};
  const first=observeFlight(runway,undefined,[field],530);
  assert.equal(first.phase,'Runway movement');
  assert.equal(flightPose(first,40_000).agl,0);
  assert.equal(flightPose(first,40_000).ground,true);
  const flight=observeFlight({...runway,lon:unproject(95,0)[0],ground:false,altitudeMeters:565,
    speedKnots:152,verticalRateFpm:1100,observedAt:20_000},runway,[field],530);
  const halfway=flightPoseBetween(first,flight,15_000);
  assert.equal(flight.phase,'Taking off');
  assert.ok(halfway.interpolated&&halfway.agl>0&&halfway.agl<35);
});

test('stale positions stop extrapolating and then fade out',()=>{
  const observation=100_000, [lon,lat]=unproject(320,40);
  const track=observeFlight({id:'000001',lat,lon,ground:false,callsign:null,aircraftType:null,
    altitudeMeters:920,heading:80,speedKnots:160,observedAt:observation},undefined,[],540);
  const recent=flightPose(track,observation+6000);
  assert.ok(recent.moving&&recent.x>320);
  const held=flightPose(track,observation+40_000);
  assert.equal(held.x,flightPose(track,observation+30_000).x);
  assert.ok(held.held);
  assert.equal(flightOpacity(track,observation+42_000),1);
  assert.ok(flightOpacity(track,observation+57_000)<flightOpacity(track,observation+50_000));
  assert.equal(flightOpacity(track,observation+60_000),0);
  assert.ok(flightOpacity(track,observation+95_000,true)>0);
  assert.equal(flightOpacity(track,observation+210_000,true),0);
  const parked=observeFlight({...track.report,ground:true,speedKnots:0},undefined,[],540);
  assert.equal(flightOpacity(parked,observation+30_000),1);
  assert.equal(flightOpacity(parked,observation+95_000),0);
});

test('an empty primary feed does not replace a usable cached fallback fix', async context=>{
  let now=1_800_000_000_000;
  let reported=true;
  context.mock.method(Date,'now',()=>now);
  context.mock.method(globalThis,'fetch',async url=>Response.json({
    now,
    ac:reported&&new URL(url).hostname==='api.adsb.lol'
      ? [{hex:'a00022',lat:17.31,lon:78.457,alt_baro:5500,gs:210,track:90,seen_pos:2}]
      : [],
  }));
  const saved={...process.env};
  process.env.FLYITALY_ADSB_API_KEY='test-key';
  process.env.ADSB_FI_ENABLED='false';
  delete process.env.ADSB_LOL_API_KEY;
  context.after(()=>restoreFlightEnv(saved));
  const endpoint=await import('../api/live-flights.mjs?test=retained-fallback');
  const first=await (await endpoint.GET()).json();
  assert.equal(first.source,'adsb.lol');
  now+=36_000;
  const retained=await (await endpoint.GET()).json();
  assert.equal(retained.source,'adsb.lol');
  assert.equal(retained.flights[0].observedAt,first.flights[0].observedAt);
  now+=25_000;
  const aged=await (await endpoint.GET()).json();
  assert.equal(aged.state,'waiting');
  assert.equal(aged.flights[0].observedAt,first.flights[0].observedAt);
  reported=false;
  now+=153_000;
  const empty=await (await endpoint.GET()).json();
  assert.equal(empty.state,'quiet');
  assert.deepEqual(empty.flights,[]);
});

function restoreFlightEnv(saved) {
  for(const key of ['FLYITALY_ADSB_API_KEY','ADSB_FI_ENABLED','ADSB_LOL_API_KEY']){
    if(saved[key]===undefined)delete process.env[key];else process.env[key]=saved[key];
  }
}

test('adsb.lol refreshes faster with quota available and slows when it reaches the reserve', async context=>{
  const saved={...process.env};
  delete process.env.FLYITALY_ADSB_API_KEY;
  process.env.ADSB_FI_ENABLED='false';
  delete process.env.ADSB_LOL_API_KEY;
  context.after(()=>restoreFlightEnv(saved));
  let now=1_800_000_000_000,remaining=450,requests=0;
  context.mock.method(Date,'now',()=>now);
  context.mock.method(globalThis,'fetch',async ()=>{
    requests++;
    return Response.json({
      now, ac:[{hex:'a00022',lat:17.31,lon:78.457+requests*.001,alt_baro:5500,gs:210,track:90,seen_pos:2}],
    },{headers:{'X-RateLimit-Remaining':String(remaining),'X-RateLimit-Reset':'5000'}});
  });
  const endpoint=await import('../api/live-flights.mjs?test=active-refresh');
  const first=await endpoint.GET();
  assert.equal(first.headers.get('X-Flight-Refresh-In'),'12');
  const snapshot=await first.json();
  now+=11_000;
  await endpoint.GET();
  assert.equal(requests,1);
  now+=1000;
  remaining=100;
  const next=await endpoint.GET();
  assert.equal(requests,2);
  assert.equal(next.headers.get('X-Flight-Refresh-In'),'12');
  const {flights,sourceInterval}=await next.json();
  assert.equal(sourceInterval,50);
  assert.ok(flights[0].observedAt>snapshot.flights[0].observedAt);
  assert.equal(flights[0].history[0][4],snapshot.flights[0].observedAt);
  now+=13_000;
  await endpoint.GET();
  assert.equal(requests,2);
});

test('the live endpoint passes over stale fast-feed positions', async context=>{
  const saved=new Map(['ADSB_FI_ENABLED','ADSB_LOL_API_KEY'].map(k=>[k,process.env[k]]));
  process.env.ADSB_FI_ENABLED='true';
  delete process.env.ADSB_LOL_API_KEY;
  context.after(()=>{
    for(const [k,v] of saved)if(v===undefined)delete process.env[k];else process.env[k]=v;
  });
  context.mock.method(globalThis,'fetch',async url=>Response.json({
    now:Date.now(),ac:[{hex:'a00022',lat:17.31,lon:78.457,alt_baro:5500,gs:210,track:90,
      seen_pos:new URL(url).hostname==='opendata.adsb.fi'?38:2}],
  }));
  const endpoint=await import('../api/live-flights.mjs?test=stale-fast');
  const body=await (await endpoint.GET()).json();
  assert.equal(body.source,'adsb.lol');
  assert.ok(Date.now()-body.flights[0].observedAt<5000);
});


test('FlyItaly routes retain observed-history provenance rather than an active flight claim',()=>{
  const now=Date.now();
  const route={from:'VOBL',from_iata:'BLR',to:'VOHS',to_iata:'HYD',count:4,source:'observed'};
  const record={hex:'800010',lat:17.237,lon:78.43,seen_pos:2,alt_baro:'ground',flight:'IGO112 ',route};
  const payload={now:now/1000,ac:[record]};
  const result=parseFlightSnapshot(payload,now,'flyitalyadsb');
  assert.equal(result.flights[0].ground,true);
  assert.deepEqual(result.flights[0].route,{source:'FlyItalyADSB',kind:'usual',number:'IGO112',
    origin:{code:'BLR'},destination:{code:'HYD'}});
  assert.equal(parseFlightSnapshot(payload,now,'adsb.lol').flights[0].route,undefined);
  assert.equal(parseFlightSnapshot({now:now/1000,ac:[{...record,route:{...route,count:0}}]},now,'flyitalyadsb').flights[0].route,undefined);
});

test('current route lookups match the flight and withhold stale or cancelled results',()=>{
  const now=Date.now();
  const flight={flight_iata:'6E112',flight_icao:'IGO112',dep_iata:'BLR',arr_iata:'HYD',
    dep_time_ts:(now-3600_000)/1000,arr_time_ts:(now+1200_000)/1000,status:'en-route'};
  const route=parseAirLabsRoute({response:flight},'IGO112',now);
  assert.deepEqual(route,{source:'AirLabs',kind:'current',number:'6E112',origin:{code:'BLR'},destination:{code:'HYD'}});
  assert.equal(parseAirLabsRoute({response:flight},'IGO111',now),undefined);
  assert.equal(parseAirLabsRoute({response:{...flight,status:'cancelled'}},'IGO112',now),undefined);
  assert.equal(parseAirLabsRoute({response:flight},'IGO112',now+10*3600_000),undefined);
});

test('keyed FlyItaly adds private callsign data and validated selected-aircraft traces',async context=>{
  const saved=new Map(['VERCEL','ADSB_FI_ENABLED','ADSB_LOL_API_KEY','FLYITALY_ADSB_API_KEY'].map(k=>[k,process.env[k]]));
  process.env.VERCEL='1';
  delete process.env.ADSB_FI_ENABLED;
  delete process.env.ADSB_LOL_API_KEY;
  delete process.env.FLYITALY_ADSB_API_KEY;
  context.after(()=>{
    for(const [key,value] of saved)if(value===undefined)delete process.env[key];else process.env[key]=value;
  });
  const now=Date.now();
  const fetch=context.mock.method(globalThis,'fetch',async url=>new URL(url).pathname.includes('/history/')
    ? Response.json({timestamp:Math.floor(Date.now()/1000)-20,trace:[[0,17.43,78.44,3800]]})
    : Response.json({now,ac:[{hex:'800020',lat:17.43,lon:78.46,seen_pos:1,alt_baro:4100}]}));
  const keyless=await import('../api/live-flights.mjs?test=public');
  assert.equal((await (await keyless.GET()).json()).source,'adsb.lol');
  process.env.FLYITALY_ADSB_API_KEY='test-key';
  const supported=await import('../api/live-flights.mjs?test=flyitaly');
  const response=await supported.GET();
  const body=await response.json();
  assert.equal(body.source,'flyitalyadsb');
  assert.equal(body.sourceInterval,12);
  assert.equal(fetch.mock.calls[1].arguments[1].headers['x-api-key'],'test-key');
  assert.equal(new URL(fetch.mock.calls[1].arguments[0]).searchParams.get('with'),'route');
  assert.ok(!JSON.stringify(body).includes('test-key'));
  const trace=hex=>supported.GET(new Request('http://localhost/api/live-flights?track='+hex));
  assert.deepEqual((await (await trace('800021')).json()).history,[]);
  assert.equal(fetch.mock.callCount(),3);
  const [left,right]=await Promise.all([trace('800020'),trace('800020')]);
  assert.equal((await left.json()).history.length,1);
  assert.equal((await right.json()).history[0][0],78.44);
  assert.equal(fetch.mock.callCount(),4);
});

test('a partial coverage outage is waiting, even if another provider reports an empty sky',async context=>{
  const saved={...process.env};
  process.env.FLYITALY_ADSB_API_KEY='test-key';
  process.env.ADSB_FI_ENABLED='false';
  delete process.env.AIRLABS_POSITION_INTERVAL_SECONDS;
  context.after(()=>{
    restoreFlightEnv(saved);
    if(saved.AIRLABS_POSITION_INTERVAL_SECONDS!==undefined)process.env.AIRLABS_POSITION_INTERVAL_SECONDS=saved.AIRLABS_POSITION_INTERVAL_SECONDS;
  });
  context.mock.method(globalThis,'fetch',async url=>new URL(url).hostname==='api.adsb.lol'
    ? new Response(null,{status:429,headers:{'Retry-After':'600'}})
    : Response.json({now:Date.now(),ac:[]}));
  const endpoint=await import('../api/live-flights.mjs?test=partial-outage');
  const response=await endpoint.GET();
  const snapshot=await response.json();
  assert.equal(snapshot.state,'waiting');
  assert.equal(snapshot.flights.length,0);
  assert.ok(snapshot.refreshSeconds<=12);
  assert.ok(snapshot.serverTime>=snapshot.observedAt);
});

test('AirLabs backup uses position timestamps and units and ignores scheduled or landed rows',()=>{
  const now=1_800_000_000_000;
  const flight={hex:'800022',lat:17.35,lng:78.44,alt:3700,dir:180,speed:370.4,updated:(now-3200)/1000,
    status:'en-route',flight_icao:'IGO202',flight_iata:'6E202',dep_iata:'BLR',arr_iata:'HYD',aircraft_icao:'A20N'};
  const snapshot=parseAirLabsSnapshot({response:[
    flight,{...flight,hex:'800023',status:'landed'},{...flight,hex:'800024',updated:(now-65_000)/1000},
  ]},now);
  assert.equal(snapshot.flights.length,1);
  assert.equal(snapshot.flights[0].observedAt,now-3200);
  assert.equal(snapshot.flights[0].altitudeMeters,3700);
  assert.ok(Math.abs(snapshot.flights[0].speedKnots-200)<.001);
  assert.equal(snapshot.flights[0].route.destination.code,'HYD');
});

test('historical breadcrumbs retain only recent observed points near Hyderabad',()=>{
  const now=Date.now(),timestamp=Math.floor(now/1000)-480;
  const trace=[
    [10,17.3,78.45,9000],[230,17.3,78.6,4000],[285,17.3,78.45,null],
    [330,15.7,78.6,3800],[450,17.27,78.45,2600],[460,17.24,78.43,'ground'],
    [510,17.24,78.43,1800],
  ];
  const fixes=parseFlightTrace({timestamp,trace},now);
  assert.deepEqual(fixes,[
    [78.6,17.3,1219,false,(timestamp+230)*1000],
    [78.45,17.27,792,false,(timestamp+450)*1000],
    [78.43,17.24,null,true,(timestamp+460)*1000],
  ]);
});

test('AirLabs lookup is optional and shares concurrent requests by callsign',async context=>{
  const saved=process.env.AIRLABS_API_KEY;
  delete process.env.AIRLABS_API_KEY;
  context.after(()=>{
    if(saved===undefined)delete process.env.AIRLABS_API_KEY;
    else process.env.AIRLABS_API_KEY=saved;
  });
  const fetch=context.mock.method(globalThis,'fetch',async()=>Response.json({response:{
    flight_iata:'6E112',flight_icao:'IGO112',dep_iata:'BLR',arr_iata:'HYD',status:'en-route',
  }}));
  const {GET}=await import('../api/flight-route.mjs?test=optional');
  const request=callsign=>new Request('http://localhost/api/flight-route?'+new URLSearchParams({callsign}));
  assert.deepEqual(await (await GET(request('IGO112'))).json(),{route:null});
  assert.equal(fetch.mock.callCount(),0);
  process.env.AIRLABS_API_KEY='test-key';
  const [a,b]=await Promise.all([GET(request('IGO112')),GET(request('IGO112'))]);
  assert.equal((await a.json()).route.destination.code,'HYD');
  assert.equal((await b.json()).route.origin.code,'BLR');
  assert.equal(fetch.mock.callCount(),1);
  assert.equal(new URL(fetch.mock.calls[0].arguments[0]).searchParams.get('flight_icao'),'IGO112');
  assert.equal((await GET(request('Z'))).status,400);
});

test('metro turnbacks hand off once at the same terminal and never duplicate departures',()=>{
  const plans=metroTurnPlan(metro),used=new Set();
  let tail=0;
  for(const [trip,plan] of plans){
    const turn=plan.inbound;
    if(!turn)continue;
    const end=trip.stops.at(-1);
    assert.equal(turn.arrival,trip.start+end[0]);
    assert.ok(turn.departure>=turn.arrival);
    assert.ok(!used.has(turn));
    used.add(turn);
    if(turn.cross==='tail'){
      tail++;
      assert.equal(turnbackPosition(turn,turn.arrival,end[2]),end[2]);
      assert.equal(turnbackPosition(turn,turn.departure,end[2]),end[2]);
      assert.ok(turnbackPosition(turn,(turn.arrival+turn.departure)/2,end[2])<end[2]-10);
    }
  }
  assert.ok(tail&&used.size>1500);
  for(const [trip,plan] of plans)if(plan.outbound){
    assert.equal(trip.start,plan.outbound.departure);
    assert.ok(used.delete(plan.outbound));
  }
  assert.equal(used.size,0);
});

test('Metro departures and train cards agree at all mapped stations, including short turns',()=>{
  const {routes,stations}=JSON.parse(readFileSync(new URL('../public/data/transit.json',import.meta.url)));
  const names=new Map(stations.filter(s=>s.kind==='metro').map(s=>[s.id,s.name]));
  const lines=new Map(routes.filter(r=>r.kind==='metro').map(r=>[r.id,new MetroLine(r)]));
  const now=Date.parse('2026-12-16T19:00:00+05:30');
  const active=[...getActiveMetro(metro,now).values()].flat();
  for(const [id,name] of names){
    const board=stationDepartures(metro,lines,id,now);
    assert.ok(board.length>=2,name);
    for(const run of board){
      assert.ok(run.at>=now&&run.destination!==id,name);
      if((run.epochSeconds+run.trip.start)*1000>now)continue;
      const match=active.find(a=>a.trip===run.trip&&a.epochSeconds===run.epochSeconds);
      assert.ok(match,name);
      const card=describeMetro(match,now,names,3,lines.get(run.line.id));
      assert.equal(card.destination,names.get(run.destination));
      assert.ok(card.calls.some(c=>c.id===id&&c.departure));
    }
    if(id==='metro-ameerpet')assert.equal(new Set(board.map(b=>b.destination)).size,4);
  }
  for(const [id,line] of lines){
    for(const {direction,byService} of metro.routes[id]){
      for(const trips of Object.values(byService))for(const trip of trips){
        const origin=line.station(trip.stops[0][2]);
        const i=line.route.stops.findIndex(s=>s.id===origin);
        const card=describeMetro({trip,epochSeconds:0},trip.start*1000,names,3,line);
        assert.equal(card.current,origin);
        assert.equal(card.speedKmh,0);
        assert.equal(card.next,line.route.stops[i+direction].id);
        for(const [j,call] of card.calls.entries())assert.equal(call.id,line.route.stops[i+j*direction].id);
      }
    }
  }
});

test('Metro boards skip terminating trains and use the next service day after closing',()=>{
  const line=new MetroLine({id:'test',name:'Red Line',stops:[{id:'A',at:0},{id:'B',at:100}]});
  const lines=new Map([['test',line]]);
  const outbound={start:86460,stops:[[0,0,0],[100,100,100]]};
  const weekday={start:21600,stops:[[0,0,0],[100,100,100]]};
  const timetable={meta:metro.meta,services:{
    sun:{start:metro.meta.validFrom,end:metro.meta.validTo,days:[1,0,0,0,0,0,0]},
    mon:{start:metro.meta.validFrom,end:metro.meta.validTo,days:[0,1,0,0,0,0,0],removed:['20261214']},
  },routes:{test:[{direction:1,byService:{sun:[outbound],mon:[weekday]}}]}};
  const now=Date.parse('2026-12-14T00:00:00+05:30');
  const board=stationDepartures(timetable,lines,'A',now);
  assert.equal(board[0].at,now+60_000);
  assert.ok(!board.some(run=>run.trip===weekday));
  assert.deepEqual(stationDepartures(timetable,lines,'B',now),[]);
});
