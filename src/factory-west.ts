import { project } from './geo.mjs';
import type { Artwork } from './expansion-scene';
import { buildFactory } from './factory-models';
import { regionalFactories,regionalPlace,westernFactories } from './factory-places';
import plans from './factory-plans.json';

export const regionalWorks:Artwork[]=regionalFactories.map(key=>{
  const {id,lon,lat,span}=regionalPlace(key);
  return {
    id,center:project(lon,lat) as [number,number],radius:span*.8,near:span*1.48,far:span*2.85,
    masks:[plans[key].ring],build:art=>buildFactory(art,key),
  };
});
export const westernWorks=regionalWorks.slice(0,westernFactories.length);
export const easternWorks=regionalWorks.slice(westernFactories.length);

