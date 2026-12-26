import type { Road } from './region';
import corrections from './lallaguda-workshop-road-fixes.json';

const roadFixes=new Map((corrections as [number[][],number[][][]][])
  .map(([start,parts])=>[start.flat().join(','),parts]));

export function alignLallagudaWorkshopRoad(road:Road):Road[] {
  const [x,z]=road.p[0]??[];
  if((road.k!=='service'&&road.k!=='residential')||road.y||x<659||x>740||z<-356||z>-310||road.p.length<2)return [road];
  const parts=roadFixes.get(road.p.slice(0,2).flat().join(','));
  return parts?parts.map(p=>({...road,p})):[road];
}
