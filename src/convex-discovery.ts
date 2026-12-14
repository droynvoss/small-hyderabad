import { ConvexHttpClient } from 'convex/browser';
import { api } from '../convex/_generated/api';

const client=new ConvexHttpClient(import.meta.env.VITE_CONVEX_URL!.trim(),{
  logger:false,
  fetch:(input,options)=>fetch(input,{...options,signal:AbortSignal.timeout(1800)}),
});

export function readFeatured() {
  return client.query(api.discovery.featured,{});
}

export function searchPlaces(term:string) {
  return client.query(api.discovery.search,{term});
}
