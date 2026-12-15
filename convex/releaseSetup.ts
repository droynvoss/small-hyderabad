import { v } from 'convex/values';
import { internal } from './_generated/api';
import { internalAction } from './_generated/server';
import { digest, releaseIsLive } from '../src/release-publication.mjs';
import releases from '../public/data/changelog.json';
import featured from '../src/featured-landmarks.json';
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
    const revision=await digest(rawSearch);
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

// Vercel runs the build before it promotes the deployment. Check the live
// alias from Convex, without blocking that build or exposing a public action.
export const publishWhenLive=internalAction({
  args:{release:v.string(),attempt:v.optional(v.number())},
  returns:v.null(),
  handler:async (ctx,{release,attempt=0}):Promise<null>=>{
    if(attempt>0&&await releaseIsLive(release,attempt)){
      // A newer backend may already have replaced the one that queued us.
      if(release.endsWith('.'+await digest([releases,featured,rawSearch]))){
        const changes=await ctx.runAction(internal.releaseSetup.seed,{});
        console.log('Published production release',changes);
      }
      return null;
    }
    if(attempt>=30)throw new Error('Release did not reach smallhyd.com within 15 minutes. No data published.');
    await ctx.scheduler.runAfter(30_000,internal.releaseSetup.publishWhenLive,{release,attempt:attempt+1});
    return null;
  },
});