import { readSharedFlightValue, sharedFlightLookup } from '../lib/flight-cache.mjs';

const providers = {
  'flyitalyadsb': { url:'https://api.flyitalyadsb.com/v2/lat/17.36/lon/78.47/dist/74?with=route', interval:12,
    attribution:'https://flyitalyadsb.com/', license:'https://creativecommons.org/licenses/by-sa/4.0/' },
  'adsb.fi': { url:'https://opendata.adsb.fi/api/v3/lat/17.36/lon/78.47/dist/40', interval:12,
    attribution:'https://adsb.fi/' },
  'adsb.lol': { url:'https://api.adsb.lol/v2/point/17.36/78.47/40',
    attribution:'https://www.adsb.lol/', license:'https://opendatacommons.org/licenses/odbl/1-0/' },
  airlabs: { url:'https://airlabs.co/api/v9/flights?bbox=16.65,77.74,18.07,79.2', attribution:'https://airlabs.co/' },
};
const PUBLIC_REQUESTS_PER_DAY = 500;
const ACTIVE_REFRESH_SECONDS = 12;
const REQUEST_RESERVE = 100;
const MAX_POSITION_AGE_SECONDS = 60;
const FRESH_MS = 42_000;
const LAST_KNOWN_MS = 210_000;
const RETRY_SECONDS = 18;
const observations = new Map();
const history = new Map();
const sourceCache = new Map();
const traceCache = new Map();
const traceRequests = new Map();
let traceRetryAt = 0;
let cached;
let inFlight;

export function flightRefreshSeconds(key, configuredQuota) {
  const requested = Number(configuredQuota);
  const quota = key && Number.isFinite(requested) && requested >= 1
    ? Math.min(360_000, Math.floor(requested))
    : PUBLIC_REQUESTS_PER_DAY;
  return Math.max(8, Math.ceil(86_400 / quota));
}

function isNumber(value) { return typeof value === 'number' && Number.isFinite(value); }

function boundedNumber(value, min, max) {
  return isNumber(value) && value >= min && value <= max ? value : null;
}

function identifier(value, pattern) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  return pattern.test(text) ? text : null;
}

function usualRoute(row, callsign) {
  if (!callsign || row?.source !== 'observed' || !boundedNumber(row.count, 1, 1_000)) return;
  const code = value => identifier(value, /^[A-Z]{3,4}$/);
  const origin = code(row.from_iata) ?? code(row.from);
  const destination = code(row.to_iata) ?? code(row.to);
  if (origin && destination && origin !== destination) {
    return {
      source:'FlyItalyADSB', kind:'usual', number:callsign, origin:{ code:origin }, destination:{ code:destination },
    };
  }
}

function reportedType(value) {
  const type=identifier(value,/^[a-z\d]{2,5}$/i)?.toUpperCase();
  if(!type||/^(ZZZZ|UNKN|UNK|NONE|NULL|NIL|NA)$/.test(type))return null;
  return type==='H160B'?'H160':type;
}

export function parseFlightSnapshot(payload, now = Date.now(), source = 'adsb.lol') {
  if (!Array.isArray(payload?.ac) || !isNumber(payload.now)) throw Error('Unexpected ADS-B response');
  const feedTime = payload.now < 10_000_000_000 ? payload.now * 1000 : payload.now;
  if (feedTime < now - MAX_POSITION_AGE_SECONDS * 1000 || feedTime > now + 30_000) {
    throw Error('ADS-B response is out of date');
  }
  const flights = new Map();
  for (const row of payload.ac) {
    if (!row || typeof row !== 'object') continue;
    const id = identifier(row.hex, /^~?[a-f\d]{6}$/i)?.toLowerCase();
    const lat = boundedNumber(row.lat, 16.65, 18.07);
    const lon = boundedNumber(row.lon, 77.74, 79.2);
    const age = boundedNumber(row.seen_pos, 0, MAX_POSITION_AGE_SECONDS);
    if (!id || lat === null || lon === null || age === null) continue;
    const observedAt = Math.min(now, Math.round(feedTime - age * 1000));
    if (now - observedAt > MAX_POSITION_AGE_SECONDS * 1000) continue;

    const ground = row.alt_baro === 'ground' || row.alt_geom === 'ground';
    const altitudeFeet = boundedNumber(row.alt_geom, -2000, 65000) ?? boundedNumber(row.alt_baro, -2000, 65000);
    if (!ground && altitudeFeet === null) continue;
    const callsign = identifier(row.flight, /^[a-z\d-]{1,10}$/i)?.toUpperCase() ?? null;
    const route = source === 'flyitalyadsb' ? usualRoute(row.route, callsign) : undefined;
    const category=identifier(row.category,/^A[1-7]$/i)?.toUpperCase();
    const flight = {
      id, lat, lon, ground, callsign, observedAt, source,
      aircraftType:reportedType(row.t),
      ...(category&&{category}),
      altitudeMeters: altitudeFeet === null ? null : Math.round(altitudeFeet * 0.3048),
      heading: boundedNumber(row.track, 0, 360) ?? boundedNumber(row.true_heading, 0, 360) ?? boundedNumber(row.calc_track, 0, 360),
      speedKnots: boundedNumber(row.gs, 0, 850),
      verticalRateFpm: ground ? null : boundedNumber(row.geom_rate, -12000, 12000) ?? boundedNumber(row.baro_rate, -12000, 12000),
      ...(route && { route }),
    };
    flights.set(id,mergeObservation(flights.get(id),flight));
  }
  return { source, observedAt: Math.min(now, feedTime), flights: [...flights.values()], hasRows:payload.ac.length>0 };
}

export function parseAirLabsSnapshot(payload, now = Date.now()) {
  if (!Array.isArray(payload?.response)) throw Error('Unexpected AirLabs response');
  const routes = new Map();
  const rows = payload.response.flatMap(row => {
    if (!row || row.status !== 'en-route' || !boundedNumber(row.alt,1,19_800)) return [];
    const id = identifier(row.hex,/^[a-f\d]{6}$/i)?.toLowerCase();
    if (!id || !boundedNumber(row.updated,now/1000-60,now/1000+5)) return [];
    const origin = identifier(row.dep_iata ?? row.dep_icao,/^[A-Z]{3,4}$/);
    const destination = identifier(row.arr_iata ?? row.arr_icao,/^[A-Z]{3,4}$/);
    const number = identifier(row.flight_iata ?? row.flight_icao,/^[A-Z\d-]{1,10}$/);
    if (origin && destination && origin !== destination) routes.set(id,{
      source:'AirLabs', kind:'current', ...(number && { number }),
      origin:{code:origin}, destination:{code:destination},
    });
    return [{
      hex:id, lat:row.lat, lon:row.lng, alt_geom:row.alt/.3048,
      seen_pos:Math.max(0,(now-row.updated*1000)/1000), flight:row.flight_icao,
      t:row.aircraft_icao, track:row.dir, gs:isNumber(row.speed)?row.speed/1.852:null,
    }];
  });
  const snapshot = parseFlightSnapshot({ now, ac:rows },now,'airlabs');
  return { ...snapshot, hasRows:payload.response.length>0,
    flights:snapshot.flights.map(flight => ({ ...flight, route:routes.get(flight.id) })) };
}

function addRecentFixes(flights, now) {
  const cutoff = now - 360_000;
  for (const [id, points] of history) {
    if (points.at(-1)[4] < cutoff) history.delete(id);
  }
  for (const flight of flights) {
    const points = history.get(flight.id) ?? [];
    const previous = points.filter(point => point[4] >= cutoff && point[4] < flight.observedAt).slice(-11);
    if (previous.length) flight.history = previous;
    if (!points.length || points.at(-1)[4] <= flight.observedAt) {
      history.set(flight.id, [...previous, [flight.lon, flight.lat, flight.altitudeMeters, flight.ground, flight.observedAt]]);
    }
  }
}

function retrySeconds(value, fallback) {
  if (!value) return fallback;
  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds > 0) return Math.ceil(seconds);
  const until = Date.parse(value);
  return Number.isFinite(until) ? Math.max(1, Math.ceil((until - Date.now()) / 1000)) : fallback;
}

function activeRefreshSeconds(headers, fallback) {
  const remaining = Number(headers.get('X-RateLimit-Remaining') ?? NaN);
  const reset = Number(headers.get('X-RateLimit-Reset'));
  if (!Number.isFinite(remaining) || remaining < 0 || !(reset > 0 && reset <= 86_400)) return fallback;
  const active = Math.min(ACTIVE_REFRESH_SECONDS, fallback);
  if (remaining > REQUEST_RESERVE) return active;
  return Math.max(active, Math.ceil(reset / Math.max(1, remaining)));
}

function reportAge(flight, now) {
  return now - flight.observedAt;
}

async function acquireSource(source, interval, key) {
  const saved = sourceCache.get(source);
  if (saved?.expiresAt > Date.now()) return saved;
  const shared=await sharedFlightLookup('source:'+source,async(previous)=>{
    const next=await fetchSource(source,interval,key);
    const old=previous?.status===200?previous.body:previous?.lastGood;
    if(next.status!==200&&old&&Date.now()-old.observedAt<=LAST_KNOWN_MS)next.lastGood=old;
    return {value:next,ttlMs:next.expiresAt-Date.now()};
  });
  const result=shared.value??{
    body:{source,unavailable:'refreshing'},status:503,expiresAt:Date.now()+2200,interval,
  };
  sourceCache.set(source,result);
  return result;
}

// A hung fetch or body reader must not pin the process-wide inFlight promise.
// Some transports only observe abort while connecting. Give the caller a
// deadline too, and discard any result that arrives after it.
async function readSource(url, headers) {
  const controller = new AbortController();
  let timer;
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error('Flight provider timed out'));
      controller.abort();
    }, 2300);
  });
  try {
    const request = fetch(url, { headers, signal:controller.signal }).then(async response => {
      const data = response.ok ? await response.json() : undefined;
      return { response, data };
    });
    return await Promise.race([request, deadline]);
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSource(source, interval, key) {
  let { url } = providers[source];
  const headers = { Accept:'application/json' };
  if (source === 'airlabs') {
    const query = new URL(url);
    query.searchParams.set('api_key',key);
    url = query.toString();
  } else if (key) headers['x-api-key'] = key;
  let body, status, retryAfter;
  try {
    const {response, data} = await readSource(url, headers);
    if (response.status === 429) {
      retryAfter = retrySeconds(response.headers.get('Retry-After'), Math.max(RETRY_SECONDS, interval));
      status = 429;
      body = { source, unavailable:'rate-limit' };
    } else if (!response.ok) {
      throw Error('ADS-B unavailable');
    } else {
      body = source === 'airlabs' ? parseAirLabsSnapshot(data) : parseFlightSnapshot(data,Date.now(),source);
      if (source === 'adsb.lol') interval = activeRefreshSeconds(response.headers, interval);
      else if (!body.flights.length) interval = Math.max(24,interval);
      status = 200;
    }
  } catch {
    retryAfter = source === 'airlabs' ? Math.max(RETRY_SECONDS, interval) : RETRY_SECONDS;
    status = 503;
    body = { source, unavailable:'upstream' };
  }
  return { body, status, expiresAt: Date.now() + (retryAfter ?? interval) * 1000, interval };
}

function mergeObservation(existing, next) {
  if (!existing) return next;
  const nextIsNewer = next.observedAt > existing.observedAt;
  let [newer, older] = nextIsNewer ? [next,existing] : [existing,next];
  const gap = (newer.observedAt - older.observedAt)/1000;
  const horizontal = Math.hypot((newer.lon-older.lon)*10620,(newer.lat-older.lat)*11132);
  if (newer.source !== older.source && gap < 42 && horizontal > 8+gap*(newer.ground&&older.ground?13:44)) {
    [newer,older] = [older,newer];
  }
  const near = gap<45;
  const category=newer.category??older.category;
  const sameFlight = !newer.callsign || !older.callsign || newer.callsign === older.callsign;
  return {
    ...newer,
    callsign:newer.callsign ?? (near ? older.callsign : null),
    aircraftType:newer.aircraftType??older.aircraftType,
    ...(category&&{category}),
    ...(sameFlight && older.route && !newer.route && { route:older.route }),
  };
}

async function acquire() {
  const flyItalyKey = process.env.FLYITALY_ADSB_API_KEY;
  const lolKey = process.env.ADSB_LOL_API_KEY;
  const lolInterval = flightRefreshSeconds(lolKey, process.env.ADSB_LOL_REQUESTS_PER_DAY);
  const fiEnabled = process.env.ADSB_FI_ENABLED === 'true' ||
    (process.env.ADSB_FI_ENABLED !== 'false' && !process.env.VERCEL);
  const sources = [
    ...(flyItalyKey ? [['flyitalyadsb', providers.flyitalyadsb.interval, flyItalyKey]] : []),
    ...(fiEnabled && lolInterval > providers['adsb.fi'].interval ? [['adsb.fi', providers['adsb.fi'].interval]] : []),
    ['adsb.lol', lolInterval, lolKey],
  ];
  const results = await Promise.all(sources.map(args => acquireSource(...args)));
  let now = Date.now();
  const freshCount = result => result.body.flights?.filter(flight => reportAge(flight,now)<FRESH_MS).length ?? 0;
  const backupInterval = Number(process.env.AIRLABS_POSITION_INTERVAL_SECONDS);
  const backupKey = process.env.AIRLABS_API_KEY;
  if (backupKey && Number.isFinite(backupInterval) && backupInterval >= 15 && !results.some(freshCount)) {
    results.push(await acquireSource('airlabs',Math.floor(backupInterval),backupKey));
    now = Date.now();
  }
  const completed = results.filter(result => result.status === 200);
  const updates = new Map();
  for (const { body } of completed) {
    for (const flight of body.flights) updates.set(flight.id,mergeObservation(updates.get(flight.id),flight));
  }
  for (const [id,flight] of updates) {
    if (reportAge(flight,now)>MAX_POSITION_AGE_SECONDS*1000) continue;
    observations.set(id,mergeObservation(observations.get(id),flight));
  }
  for(const {lastGood} of results){
    for(const flight of lastGood?.flights??[]){
      if(!observations.has(flight.id)&&reportAge(flight,now)<=LAST_KNOWN_MS)observations.set(flight.id,flight);
    }
  }
  for (const [id,flight] of observations) {
    if (reportAge(flight,now)>LAST_KNOWN_MS) observations.delete(id);
  }
  addRecentFixes([...observations.values()],now);
  // Attribute the snapshot to the provider contributing the most fresh fixes.
  const contributions = new Map();
  for (const flight of observations.values()) {
    if (reportAge(flight,now)<FRESH_MS) contributions.set(flight.source,(contributions.get(flight.source)??0)+1);
  }
  const count = result => contributions.get(result.body.source)??0;
  const preferred = results.reduce((best,result) => count(result)>count(best) ? result : best,completed[0] ?? results[0]);
  const expiresAt = Math.min(...results.map(result => result.expiresAt));
  const observedAt = Math.max(0,...completed.map(result => result.body.observedAt));
  const quiet = completed.length === results.length &&
    completed.every(({body}) => now-body.observedAt<24_000 && !body.hasRows);
  return {
    body:{source:preferred.body.source, observedAt, quiet},
    status:completed.length||observations.size ? 200 : preferred.status,
    interval:preferred.interval, expiresAt,
  };
}

export function parseFlightTrace(payload, now = Date.now()) {
  if (!isNumber(payload?.timestamp) || !Array.isArray(payload.trace)) return [];
  const fixes = new Map();
  for (const point of payload.trace) {
    if (!Array.isArray(point)) continue;
    const [offset, latitude, longitude, baro] = point;
    const lat = boundedNumber(latitude, 16.65, 18.07);
    const lon = boundedNumber(longitude, 77.74, 79.2);
    const observedAt = isNumber(offset) ? Math.round((payload.timestamp + offset) * 1000) : 0;
    const ground = baro === 'ground';
    const altitude = boundedNumber(baro, -2000, 65000);
    if (lat === null || lon === null || (!ground && altitude === null) ||
      observedAt < now - 360_000 || observedAt > now) continue;
    fixes.set(observedAt, [lon, lat, altitude === null ? null : Math.round(altitude * 0.3048), ground, observedAt]);
  }
  const ordered = [...fixes.values()].sort((a,b) => a[4] - b[4]);
  if (ordered.length <= 30) return ordered;
  return Array.from({ length:30 }, (_, i) => ordered[Math.round(i * (ordered.length - 1) / 29)]);
}

async function fetchTrace(hex, now, key) {
  const date = new Date(now).toISOString().slice(0, 10);
  const since = Math.floor(now / 1000) - 360;
  const url = `https://api.flyitalyadsb.com/v2/history/${hex}/${date}?since=${since}`;
  try {
    const response = await fetch(url, { headers:{ Accept:'application/json', 'x-api-key':key }, signal:AbortSignal.timeout(3500) });
    if (response.status === 429) traceRetryAt = Date.now() + retrySeconds(response.headers.get('Retry-After'),60) * 1000;
    return response.ok ? parseFlightTrace(await response.json(), now) : [];
  } catch {
    return [];
  }
}

async function selectedTrace(hex) {
  const headers = {
    'Cache-Control':'public, max-age=60',
    'Vercel-CDN-Cache-Control':'public, s-maxage=60',
    'X-Content-Type-Options':'nosniff',
    Link:'<https://flyitalyadsb.com/>; rel="attribution", <https://creativecommons.org/licenses/by-sa/4.0/>; rel="license"',
  };
  const key = process.env.FLYITALY_ADSB_API_KEY;
  const now = Date.now();
  if(!key)return Response.json({history:[]},{headers});
  const source=sourceCache.get('flyitalyadsb')??await readSharedFlightValue('source:flyitalyadsb');
  const flight=source?.body.flights?.find(row=>row.id===hex);
  if(!flight||now-flight.observedAt>FRESH_MS)return Response.json({history:[]},{headers});
  const entry = traceCache.get(hex);
  if (entry?.until > now) return Response.json({ history:entry.history }, { headers });
  let request = traceRequests.get(hex);
  if (!request && now >= traceRetryAt && traceRequests.size < 3) {
    request = fetchTrace(hex,now,key).then(history => {
      if (traceCache.size >= 128) traceCache.delete(traceCache.keys().next().value);
      traceCache.set(hex, { history, until:Date.now()+60_000 });
      return history;
    }).finally(() => traceRequests.delete(hex));
    traceRequests.set(hex,request);
  }
  return Response.json({ history:request ? await request : [] }, { headers });
}

export async function GET(request) {
  const params = request ? new URL(request.url).searchParams : undefined;
  const track = params?.get('track');
  if (params?.size && (params.size !== 1 || !track || !/^[a-f\d]{6}$/.test(track))) {
    return Response.json({ history:[] }, { status:400, headers:{ 'Cache-Control':'no-store' } });
  }
  if (track) return selectedTrace(track);
  if (!cached || cached.expiresAt <= Date.now()) {
    inFlight ??= acquire().then(result => { cached = result; }).finally(() => { inFlight = undefined; });
    await inFlight;
  }
  const { body, status, expiresAt, interval } = cached;
  const now = Date.now();
  const remaining = Math.max(1, Math.ceil((expiresAt - now) / 1000));
  const flights = [...observations.values()].filter(flight => reportAge(flight,now)<=LAST_KNOWN_MS);
  const live = flights.some(flight => reportAge(flight,now)<FRESH_MS);
  const state = live ? 'live' : body.quiet && now-body.observedAt<24_000 ? 'quiet' : 'waiting';
  const sources = new Set([body.source,...flights.map(flight => flight.source)]);
  const links = [...sources].flatMap(source => {
    const { attribution, license } = providers[source];
    return [`<${attribution}>; rel="attribution"`,...(license ? [`<${license}>; rel="license"`] : [])];
  });
  const shared = Math.min(remaining,live ? 12 : 6);
  const headers = {
    'Cache-Control': 'no-store',
    'Vercel-CDN-Cache-Control': status === 200
      ? `public, s-maxage=${shared}${live ? ', stale-while-revalidate=4' : ''}`
      : 'no-store',
    'X-Content-Type-Options': 'nosniff',
    Link: [...new Set(links)].join(', '),
  };
  if (status === 200) {
    headers['X-Flight-Refresh-In'] = String(shared);
    // The edge can expire before any upstream feed can supply another fix.
    // Recheck at least once a minute in case another instance has newer data.
    headers['X-Flight-Next-Check'] = String(Math.min(60, remaining));
    const { source, observedAt } = body;
    return Response.json({ source, sources:[...sources], observedAt, serverTime:now, state, flights,
      refreshSeconds:shared, sourceInterval:interval }, { status, headers });
  }
  headers['Retry-After'] = String(remaining);
  return Response.json({ source:body.source, unavailable:status===429 ? 'rate-limit' : 'upstream' }, { status, headers });
}

