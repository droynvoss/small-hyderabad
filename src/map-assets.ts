import { createMapFetcher } from './map-delivery.mjs';

export const fetchMap = createMapFetcher(import.meta.env.MAP_ORIGIN, import.meta.env.BASE_URL);

// Development reads the source files. Production uses the same URL for an
// unchanged file across releases, including deep links and repeat visits.
export function mapAsset(path:string){
  const files:Record<string,string>|undefined=import.meta.env.MAP_ASSETS;
  return import.meta.env.BASE_URL+(files?.[path]??path);
}
