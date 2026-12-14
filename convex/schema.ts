import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  changelog: defineTable({
    slug: v.string(),
    date: v.string(),
    order: v.number(),
    title: v.string(),
    paragraphs: v.array(v.string()),
  })
    .index('by_slug', ['slug'])
    .index('by_date_and_order', ['date', 'order']),
  featuredPlaces:defineTable({placeId:v.string(),order:v.number(),enabled:v.boolean()})
    .index('by_place',['placeId']).index('by_order',['order']),
  searchCatalog:defineTable({key:v.string(),active:v.optional(v.string()),pending:v.optional(v.string())})
    .index('by_key',['key']),
  searchPlaces:defineTable({
    revision:v.string(),ordinal:v.number(),name:v.string(),category:v.string(),x:v.number(),z:v.number(),text:v.string(),
  })
    .index('by_revision_and_ordinal',['revision','ordinal'])
    .searchIndex('by_text',{searchField:'text',filterFields:['revision']}),
  flightCache:defineTable({
    key:v.string(),owner:v.string(),leaseUntil:v.number(),freshUntil:v.number(),expiresAt:v.number(),value:v.optional(v.string()),
  }).index('by_key',['key']).index('by_expiration',['expiresAt']),
});
