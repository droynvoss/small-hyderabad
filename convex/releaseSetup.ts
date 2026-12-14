import { v } from 'convex/values';
import { internal } from './_generated/api';
import { internalAction } from './_generated/server';
import rawSearch from '../public/data/search.json';
import { normalizePlaceName } from '../src/place-search.mjs';

export const seed=internalAction({
  args:{},
  returns:v.object({changelog:v.number(),featured:v.number(),search:v.number()}),
  handler:async (ctx):Promise<{changelog:number;featured:number;search:number}>=>{
    const [changelog,featured]=await Promise.all([
      ctx.runMutation(internal.changelog.seed,{}),
      ctx.runMutation(internal.discovery.seedFeatured,{}),
    ]);
    const source=JSON.stringify(rawSearch);
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(source));
    const revision=Array.from(new Uint8Array(bytes),byte=>byte.toString(16).padStart(2,'0')).join('');
    if(!await ctx.runMutation(internal.discovery.beginIndex,{revision}))return {changelog,featured,search:0};
    const seen=new Set<string>();
    const rows=(rawSearch as [string,string,number,number][]).flatMap(([name,category,x,z])=>{
      const text=normalizePlaceName(name+' '+category);
      if(seen.has(text))return [];
      seen.add(text);
      return [{name,category,x,z,text}];
    });
    const size=200;
    for(let offset=0;offset<rows.length;offset+=size){
      if(!await ctx.runMutation(internal.discovery.indexBatch,{revision,offset,rows:rows.slice(offset,offset+size)})){
        throw new Error('Another place index is being published. Retry this seed if needed.');
      }
    }
    if(!await ctx.runMutation(internal.discovery.publishIndex,{revision})){
      throw new Error('Another place index was published during this seed.');
    }
    return {changelog,featured,search:rows.length};
  },
});
