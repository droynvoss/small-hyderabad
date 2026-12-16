let primed:{ response:Promise<Response|undefined>; start:number }|undefined;

function requestNearbyFlights(signal:AbortSignal) {
  return fetch(`${import.meta.env.BASE_URL}api/live-flights`, {
    signal, headers:{ Accept:'application/json' },
  });
}

export function primeNearbyFlights() {
  if(primed||document.hidden)return;
  primed={ start:performance.now(),
    response:requestNearbyFlights(AbortSignal.timeout(6500)).catch(()=>undefined) };
}

export async function readNearbyFlights(signal:AbortSignal) {
  const pending=primed;
  primed=undefined;
  if(pending&&performance.now()-pending.start<9000){
    const response=await pending.response;
    signal.throwIfAborted();
    // Pass rate limits through to the normal retry logic instead of immediately retrying.
    if(response)return response;
  }
  return requestNearbyFlights(signal);
}

// A marker outside City view does not need a new position every few seconds.
// Keep the normal cadence when following a plane or looking at the network.
export function flightPollDelay(foreground:boolean,untilRefresh:number,failures:number,retryAfter=0){
  if(failures)return Math.max(retryAfter,Math.min(120_000,12_000*2**Math.min(failures-1,4)));
  return Math.max(foreground?1500:24_000,untilRefresh);
}
