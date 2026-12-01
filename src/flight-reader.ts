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
    if(response?.ok)return response;
  }
  return requestNearbyFlights(signal);
}
