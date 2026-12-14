import { v } from 'convex/values';
import { internal } from './_generated/api';
import { internalMutation, internalQuery, type QueryCtx } from './_generated/server';

const backoffKey='route-backoff';
const cachedRow=(ctx:Pick<QueryCtx,'db'>,key:string)=>
  ctx.db.query('flightCache').withIndex('by_key',q=>q.eq('key',key)).unique();

export const claim=internalMutation({
  args:{key:v.string(),owner:v.string()},
  handler:async(ctx,{key,owner})=>{
    const now=Date.now(),row=await cachedRow(ctx,key);
    const value=row&&row.expiresAt>now?row.value:undefined;
    if(row&&row.freshUntil>now&&value!==undefined)return {state:'hit' as const,value};
    if(key.startsWith('route:')){
      const cooldown=await cachedRow(ctx,backoffKey);
      if(cooldown&&cooldown.freshUntil>now)return {state:'busy' as const};
    }
    if(row&&row.leaseUntil>now)return {state:'busy' as const,value};
    const leaseUntil=now+9000;
    if(row)await ctx.db.patch(row._id,{owner,leaseUntil,value,expiresAt:Math.max(leaseUntil,row.expiresAt)});
    else await ctx.db.insert('flightCache',{key,owner,leaseUntil,expiresAt:leaseUntil,freshUntil:0});
    return {state:'owner' as const,value};
  },
});

export const read=internalQuery({
  args:{key:v.string()},
  handler:async(ctx,{key})=>{
    const row=await cachedRow(ctx,key);
    return row&&row.freshUntil>Date.now()?row.value??null:null;
  },
});

export const store=internalMutation({
  args:{key:v.string(),owner:v.string(),value:v.string(),ttlMs:v.number(),backoffMs:v.number()},
  returns:v.boolean(),
  handler:async(ctx,{key,owner,value,ttlMs,backoffMs})=>{
    const now=Date.now(),row=await cachedRow(ctx,key);
    if(!row||row.owner!==owner||row.leaseUntil<=now)return false;
    const freshUntil=now+Math.max(1000,Math.min(86_400_000,ttlMs));
    const reserve=key.startsWith('source:')?210_000:0;
    await ctx.db.patch(row._id,{value,freshUntil,expiresAt:freshUntil+reserve,owner:'',leaseUntil:0});
    if(key.startsWith('route:')&&backoffMs>0){
      const pause=now+Math.min(3_600_000,backoffMs);
      const backoff=await cachedRow(ctx,backoffKey);
      if(!backoff)await ctx.db.insert('flightCache',{key:backoffKey,owner:'',leaseUntil:0,freshUntil:pause,expiresAt:pause});
      else if(backoff.freshUntil<pause)await ctx.db.patch(backoff._id,{freshUntil:pause,expiresAt:pause});
    }
    return true;
  },
});

export const cleanup=internalMutation({
  args:{},
  returns:v.null(),
  handler:async ctx=>{
    const rows=await ctx.db.query('flightCache').withIndex('by_expiration',q=>q.lt('expiresAt',Date.now())).take(128);
    for(const row of rows)await ctx.db.delete(row._id);
    if(rows.length===128)await ctx.scheduler.runAfter(0,internal.flightCache.cleanup,{});
    return null;
  },
});
