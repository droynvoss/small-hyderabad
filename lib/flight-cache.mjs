import { randomUUID } from 'node:crypto';

function configuredEndpoint() {
  const address=process.env.FLIGHT_CACHE_CONVEX_SITE_URL;
  const secret=process.env.FLIGHT_CACHE_SECRET;
  if(!address||!secret||secret.length<32)return;
  try{
    const parsed=new URL(address);
    const local=parsed.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(parsed.hostname);
    const hosted=parsed.protocol==='https:'&&parsed.hostname.endsWith('.convex.site')&&!parsed.port;
    if(parsed.username||parsed.password||!(local||hosted))return;
    return {url:new URL('/flight-cache',parsed),secret};
  }catch{return;}
}

let unavailableUntil=0;
async function rpc(endpoint,body) {
  const result=await fetch(endpoint.url,{
    method:'POST',
    headers:{Authorization:`Bearer ${endpoint.secret}`,'Content-Type':'application/json'},
    body:JSON.stringify(body),
    signal:AbortSignal.timeout(900),
    redirect:'error',
  });
  if(!result.ok)throw new Error('Shared flight cache unavailable');
  return result.json();
}

/** A short lease coordinates refreshes across Vercel instances. A cache outage
 * returns control to the existing direct-provider path. */
export async function sharedFlightLookup(key,produce) {
  const endpoint=configuredEndpoint();
  if(!endpoint||Date.now()<unavailableUntil)return {value:(await produce()).value,source:'direct'};
  const owner=randomUUID();
  let claim;
  try{
    claim=await rpc(endpoint,{op:'claim',key,owner});
    if(!claim||!['hit','busy','owner'].includes(claim.state))throw new Error('Invalid cache response');
  }catch{
    unavailableUntil=Date.now()+30_000;
    return {value:(await produce()).value,source:'direct'};
  }
  if(claim.state==='hit')return {value:JSON.parse(claim.value),source:'shared'};
  if(claim.state==='busy'){
    if(claim.value!==undefined)return {value:JSON.parse(claim.value),source:'stale'};
    await new Promise(resolve=>setTimeout(resolve,200));
    const value=await rpc(endpoint,{op:'read',key}).catch(()=>null);
    return value===null?{source:'busy'}:{value:JSON.parse(value),source:'shared'};
  }
  const result=await produce(claim.value===undefined?undefined:JSON.parse(claim.value));
  await rpc(endpoint,{
    op:'store',key,owner,value:JSON.stringify(result.value),ttlMs:result.ttlMs,backoffMs:result.backoffMs??0,
  }).catch(()=>{unavailableUntil=Date.now()+30_000;});
  return {value:result.value,source:'refreshed'};
}

export async function readSharedFlightValue(key) {
  const endpoint=configuredEndpoint();
  if(!endpoint||Date.now()<unavailableUntil)return;
  try{
    const body=await rpc(endpoint,{op:'read',key});
    return body===null?undefined:JSON.parse(body);
  }catch{
    unavailableUntil=Date.now()+30_000;
  }
}
