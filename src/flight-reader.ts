type Snapshot={response:Response;receivedAt:number};
let primed:Promise<Snapshot|undefined>|undefined;

async function snapshot(signal:AbortSignal):Promise<Snapshot> {
  const response=await fetch(`${import.meta.env.BASE_URL}api/live-flights`, {
    signal, headers:{ Accept:'application/json' },
  });
  return {response,receivedAt:performance.now()};
}

export function primeNearbyFlights() {
  if(primed||document.hidden)return;
  primed=snapshot(AbortSignal.timeout(6500)).catch(()=>undefined);
}

export async function readNearbyFlights(signal:AbortSignal) {
  const pending=primed;
  primed=undefined;
  if(pending){
    const ready=await pending;
    signal.throwIfAborted();
    // Reuse the first snapshot on slower boots and let the scheduler account
    // for the time spent loading the map and aircraft meshes.
    if(ready&&(!ready.response.ok||performance.now()-ready.receivedAt<24_000))return ready;
  }
  return snapshot(signal);
}

// A stale CDN hit can exhaust the edge TTL while the origin still has
// nothing new. Wait for the actual lookup deadline, not each cache expiry.
export function flightRefreshDelay(headers:Headers,interval:number,ageMs:number){
  const seconds=Number(headers.get('X-Flight-Next-Check')??headers.get('X-Flight-Refresh-In'));
  const left=(Number.isFinite(seconds)&&seconds>0?seconds*1000:interval)-ageMs;
  return left<=0?5_000:Math.max(1_500,left+200);
}

// A marker outside City view does not need a new position every few seconds.
// Keep the normal cadence when following a plane or looking at the network.
export function flightPollDelay(foreground:boolean,untilRefresh:number,failures:number,retryAfter=0){
  if(failures)return Math.max(retryAfter,Math.min(120_000,12_000*2**Math.min(failures-1,4)));
  return Math.max(foreground?1500:24_000,untilRefresh);
}

// Store separate deadlines so changing views can resume a faster cadence immediately.
// An ageing CDN response can otherwise trigger a new City poll every 1.5 seconds.
export function flightPollSchedule(now:number,untilRefresh:number,failures:number,retryAfter:number,freshFor:number) {
  const tracking=flightPollDelay(true,untilRefresh,failures,retryAfter);
  const idle=flightPollDelay(false,untilRefresh,failures,retryAfter);
  return {
    tracking:now+tracking,
    visible:now+Math.max(6_000,tracking),
    offscreen:now+(!failures&&freshFor>=36_000?Math.max(36_000,idle):idle),
  };
}

type Traffic={track:import('./flight-motion').FlightTrack;final?:unknown;begumpet?:unknown};

// The endpoint serves one regional snapshot. The least predictable active
// aircraft sets the cadence. A retained, expired fix cannot force fast polls.
export function trafficCadence(markers:Iterable<Traffic>,now:number){
  let cadence=60_000;
  for(const {track,final,begumpet} of markers){
    const age=Math.max(0,now-track.report.observedAt);
    if(track.phase==='Parked')continue;
    if(age>42_000){if(age<90_000)cadence=Math.min(cadence,27_000);continue;}
    if(final||begumpet){cadence=Math.min(cadence,27_000);continue;}
    const horizon=Math.min(track.pollHorizon,track.horizon);
    if(horizon<=30||track.turnRate||track.phase==='Final approach')return 15_000;
    const budget=horizon*1000-age;
    cadence=Math.min(cadence,budget<23_000?18_000:horizon>=120?50_000:27_000);
  }
  return cadence;
}

export function adaptivePollSchedule(now:number,untilRefresh:number,failures:number,retryAfter:number,
  freshFor:number,cadence:number){
  const due=flightPollSchedule(now,untilRefresh,failures,retryAfter,freshFor);
  if(failures)return {...due,network:due.tracking};
  return {
    tracking:Math.max(due.tracking,now+Math.min(27_000,cadence)),
    network:Math.max(due.tracking,now+cadence),
    visible:Math.max(due.visible,now+cadence),
    offscreen:Math.max(due.offscreen,now+(cadence===60_000?90_000:60_000)),
  };
}
