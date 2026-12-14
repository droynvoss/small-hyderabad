import { paginationOptsValidator } from 'convex/server';
import { v } from 'convex/values';
import { internalMutation, query } from './_generated/server';
import releases from '../public/data/changelog.json';

const publicRelease = v.object({
  slug: v.string(), date: v.string(), title: v.string(), paragraphs: v.array(v.string()),
});

export const list = query({
  args: {paginationOpts: paginationOptsValidator},
  returns: v.object({
    page: v.array(publicRelease), continueCursor: v.string(), isDone: v.boolean(),
  }),
  handler: async ({db}, {paginationOpts}) => {
    const {page,continueCursor,isDone} = await db.query('changelog')
      .withIndex('by_date_and_order').order('desc').paginate({
        cursor: paginationOpts.cursor,
        numItems: Math.min(8, Math.max(1, Math.floor(paginationOpts.numItems) || 1)),
      });
    return {
      page: page.map(({slug,date,title,paragraphs})=>({slug,date,title,paragraphs})),
      continueCursor,
      isDone,
    };
  },
});

export const seed = internalMutation({
  args: {},
  returns: v.number(),
  handler: async ({db}) => {
    let inserted=0;
    for(const release of releases){
      const existing=await db.query('changelog').withIndex('by_slug',q=>q.eq('slug',release.slug)).unique();
      if(existing)continue;
      await db.insert('changelog',release);
      inserted++;
    }
    return inserted;
  },
});
