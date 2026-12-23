import { sharedFlightLookup } from '../lib/flight-cache.mjs';

const airportCode = /^[A-Z]{3,4}$/;
const callsignCode = /^(?=[A-Z0-9]*\d)[A-Z0-9]{3,9}$/;
const routes = new Map();
const pending = new Map();
let pauseUntil = 0;

function airport(iata, icao, name) {
  const code = [iata, icao].find(value => typeof value === 'string' && airportCode.test(value));
  if (code) return { code, ...(typeof name === 'string' && name.length < 120 ? { name } : {}) };
}

export function parseAirLabsRoute(payload, callsign, now = Date.now()) {
  const flight = payload?.response;
  if (!flight || ![flight.flight_icao, flight.flight_iata].includes(callsign) || flight.status === 'cancelled') return;
  if (flight.dep_time_ts && flight.dep_time_ts * 1000 > now + 45 * 60_000) return;
  if (flight.arr_time_ts && flight.arr_time_ts * 1000 < now - 8 * 3600_000) return;
  const origin = airport(flight.dep_iata, flight.dep_icao, flight.dep_name);
  const destination = airport(flight.arr_iata, flight.arr_icao, flight.arr_name);
  if (!origin || !destination || origin.code === destination.code) return;
  return {
    source: 'AirLabs', kind: 'current', number: flight.flight_iata || callsign, origin, destination,
    ...(typeof flight.airline_name === 'string' && flight.airline_name.length < 100 ? { airline: flight.airline_name } : {}),
  };
}

async function lookup(callsign, key) {
  const url = new URL('https://airlabs.co/api/v9/flight');
  url.searchParams.set(/^[A-Z]{3}/.test(callsign) ? 'flight_icao' : 'flight_iata', callsign);
  url.searchParams.set('api_key', key);
  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(4_500) });
    if (!response.ok && response.status !== 404) {
      pauseUntil = Date.now() + (response.status === 429 ? 60 * 60_000 : 60_000);
      return null;
    }
    const payload = response.ok ? await response.json() : undefined;
    if (payload?.error?.code && payload.error.code !== 'not_found') {
      pauseUntil = Date.now() + 10 * 60_000;
      return null;
    }
    return parseAirLabsRoute(payload, callsign) ?? null;
  } catch {
    return null;
  }
}

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const callsign = (params.get('callsign') ?? '').trim().toUpperCase();
  const now = Date.now();
  const key = process.env.AIRLABS_API_KEY;
  if (!callsignCode.test(callsign) || params.size !== 1) {
    return Response.json({ route: null }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
  }
  const cached = routes.get(callsign);
  let route = cached?.expiry > now ? cached.route : null;
  let refreshing=false;
  if (key && !(cached?.expiry > now) && now >= pauseUntil) {
    let req = pending.get(callsign);
    if (!req) {
      req = sharedFlightLookup('route:'+callsign,async()=>{
        const route=await lookup(callsign,key);
        const ttlMs=route?900_000:300_000;
        return {value:{route,expiry:Date.now()+ttlMs},ttlMs,backoffMs:Math.max(0,pauseUntil-Date.now())};
      }).then(result=>{
        if(result.value){
          if(routes.size>=256)routes.delete(routes.keys().next().value);
          routes.set(callsign,result.value);
        }
        return result;
      }).finally(()=>pending.delete(callsign));
      pending.set(callsign,req);
    }
    const result=await req;
    route=result.value?.route??null;
    refreshing=result.source==='busy';
  }
  const lifetime = route ? 300 : refreshing ? 1 : 60;
  return Response.json({ route }, { headers: {
    'Cache-Control': `public, max-age=${lifetime}`,
    'Vercel-CDN-Cache-Control': `public, s-maxage=${lifetime}`,
    'X-Content-Type-Options': 'nosniff',
  } });
}

