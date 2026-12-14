import { httpRouter } from 'convex/server';
import { internal } from './_generated/api';
import { httpAction } from './_generated/server';

declare const process:{env:{FLIGHT_CACHE_SECRET?:string}};

const http=httpRouter();
const cacheKey=/^(?:source:(?:flyitalyadsb|adsb\.fi|adsb\.lol|airlabs)|route:(?=[A-Z0-9]*\d)[A-Z0-9]{3,9})$/;
const leaseOwner=/^[0-9a-f-]{36}$/;

function authorized(header:string|null) {
  const secret=process.env.FLIGHT_CACHE_SECRET;
  if(!secret||secret.length<32||!header||!header.startsWith('Bearer '))return false;
  const candidate=header.slice(7);
  if(candidate.length!==secret.length)return false;
  let diff=0;
  for(let i=0;i<secret.length;i++)diff|=candidate.charCodeAt(i)^secret.charCodeAt(i);
  return diff===0;
}

http.route({
  path:'/flight-cache',
  method:'POST',
  handler:httpAction(async(ctx,request)=>{
    if(!authorized(request.headers.get('Authorization')))return new Response(null,{status:401});
    const input=await request.text();
    if(input.length>400_000)return new Response(null,{status:413});
    let payload:Record<string,unknown>;
    try{
      const parsed:unknown=JSON.parse(input);
      if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return new Response(null,{status:400});
      payload=parsed as Record<string,unknown>;
    }catch{return new Response(null,{status:400});}
    const {op,key,owner,value,ttlMs,backoffMs}=payload;
    if(typeof key!=='string'||!cacheKey.test(key))return new Response(null,{status:400});
    const headers={'Cache-Control':'no-store'};
    if(op==='read')return Response.json(await ctx.runQuery(internal.flightCache.read,{key}),{headers});
    if(typeof owner!=='string'||!leaseOwner.test(owner))return new Response(null,{status:400});
    if(op==='claim')return Response.json(await ctx.runMutation(internal.flightCache.claim,{key,owner}),{headers});
    if(op==='store'&&typeof value==='string'&&value.length<=360_000&&typeof ttlMs==='number'&&Number.isFinite(ttlMs)
      &&typeof backoffMs==='number'&&Number.isFinite(backoffMs)){
      return Response.json(await ctx.runMutation(internal.flightCache.store,{key,owner,value,ttlMs,backoffMs}),{headers});
    }
    return new Response(null,{status:400});
  }),
});

export default http;
