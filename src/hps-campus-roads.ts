import type { Road } from './region';
import type { Ring } from './site-model-kit';
import roads from './hps-campus-roads.json';

const corrections=new Map(roads as [string,Ring[]][]);

export function alignHpsCampusRoad(road:Road):Road[] {
  const first=road.p[0],last=road.p.at(-1);
  if(!first||!last||first[0]<-128||first[0]>-43||first[1]<-491||first[1]>-426)return [road];
  const paths=corrections.get([road.k,...first,...last].join(','));
  return paths===undefined?[road]:paths.map(p=>({...road,p}));
}
