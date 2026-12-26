import { v } from 'convex/values';
import collections from '../src/featured-landmarks.json';
import { normalizePlaceName } from '../src/place-search.mjs';
import { internal } from './_generated/api';
import { internalMutation, query, type QueryCtx } from './_generated/server';

const defaultFeatured=[...new Set(Object.values(collections).flat())];
const catalogKey='places';
const searchable=v.object({name:v.string(),category:v.string(),x:v.number(),z:v.number(),text:v.string()});

function catalog(ctx:Pick<QueryCtx,'db'>) {
  return ctx.db.query('searchCatalog').withIndex('by_key',q=>q.eq('key',catalogKey)).unique();
}

export const featured=query({
  args:{},
  handler:async ({db})=>{
    // Retired picks can still have rows. Keep their order from displacing current picks.
    const entries=await db.query('featuredPlaces').collect();
    const disabled=new Set(entries.filter(entry=>!entry.enabled).map(entry=>entry.placeId));
    return defaultFeatured.filter(id=>!disabled.has(id));
  },
});

export const search=query({
  args:{term:v.string()},
  handler:async (ctx,{term})=>{
    const phrase=normalizePlaceName(term.slice(0,80)).replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim();
    const state=await catalog(ctx);
    if(!state?.active||phrase.length<3)return {ready:Boolean(state?.active),rows:[]};
    const active=state.active;
    const places=await ctx.db.query('searchPlaces').withSearchIndex('by_text',
      q=>q.search('text',phrase).eq('revision',active)).take(12);
    return {ready:true,rows:places.map(({name,category,x,z})=>({name,category,x,z}))};
  },
});

export const seedFeatured=internalMutation({
  args:{},
  returns:v.number(),
  handler:async ({db})=>{
    let added=0;
    for(const [order,placeId] of defaultFeatured.entries()){
      const row=await db.query('featuredPlaces').withIndex('by_place',q=>q.eq('placeId',placeId)).unique();
      if(!row){
        await db.insert('featuredPlaces',{placeId,order,enabled:true});
        added++;
      }
    }
    return added;
  },
});

export const beginIndex=internalMutation({
  args:{revision:v.string()},
  returns:v.boolean(),
  handler:async(ctx,{revision})=>{
    const state=await catalog(ctx);
    if(state?.active===revision)return false;
    if(state)await ctx.db.patch(state._id,{pending:revision});
    else await ctx.db.insert('searchCatalog',{key:catalogKey,pending:revision});
    return true;
  },
});

export const indexBatch=internalMutation({
  args:{revision:v.string(),offset:v.number(),rows:v.array(searchable)},
  returns:v.boolean(),
  handler:async (ctx,{revision,offset,rows})=>{
    if((await catalog(ctx))?.pending!==revision)return false;
    const {db}=ctx;
    for(const [i,row] of rows.entries()){
      const ordinal=offset+i;
      const existing=await db.query('searchPlaces').withIndex('by_revision_and_ordinal',
        q=>q.eq('revision',revision).eq('ordinal',ordinal)).unique();
      if(!existing)await db.insert('searchPlaces',{...row,revision,ordinal});
    }
    return true;
  },
});

export const publishIndex=internalMutation({
  args:{revision:v.string()},
  returns:v.boolean(),
  handler:async (ctx,{revision})=>{
    const state=await catalog(ctx);
    if(!state||state.pending!==revision)return false;
    await ctx.db.patch(state._id,{active:revision,pending:undefined});
    await ctx.scheduler.runAfter(0,internal.discovery.cleanOldIndex,{revision});
    return true;
  },
});

export const cleanOldIndex=internalMutation({
  args:{revision:v.string()},
  returns:v.null(),
  handler:async(ctx,{revision})=>{
    const state=await catalog(ctx);
    if(state?.active!==revision||state.pending)return null;
    const older=await ctx.db.query('searchPlaces').withIndex('by_revision_and_ordinal',q=>q.lt('revision',revision)).take(250);
    const stale=older.length?older:await ctx.db.query('searchPlaces').withIndex('by_revision_and_ordinal',
      q=>q.gt('revision',revision)).take(250);
    for(const row of stale)await ctx.db.delete(row._id);
    if(stale.length)await ctx.scheduler.runAfter(0,internal.discovery.cleanOldIndex,{revision});
    return null;
  },
});
