import { township, type TownshipPlan } from './township';
import type { SiteArt } from './site-model-kit';
import type { TownshipKey } from './township-places';

const plans={
  courts:()=>import('./township-courts.json'),
  east:()=>import('./township-east.json'),
  south:()=>import('./township-south.json'),
};

// Keep the detailed plans out of the initial city and search bundles.
export async function townshipModels(key:TownshipKey) {
  const [,group,id]=key.split(':') as [string,keyof typeof plans,string];
  const data=(await plans[group]()).default as unknown as Record<string,TownshipPlan>;
  const plan=data[id];
  return {builders:{[key]:(art:SiteArt)=>township(art,plan)},batchSize:12,centerBatches:true};
}
