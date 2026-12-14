import type { Place } from './places';
import { project } from './geo.mjs';

import featuredLandmarks from './featured-landmarks.json';

// Small renders of the existing map models keep search on the compositor.
export const explorePreviewIds:ReadonlySet<string>=new Set(featuredLandmarks);

type View = {lon:number;lat:number;span:number;place?:string};

export function exploreSuggestions(places:Place[],view:View|undefined,order:ReadonlyMap<string,number>,featured=explorePreviewIds) {
  const local=view!==undefined&&view.span<990;
  const focus=view&&project(view.lon,view.lat);
  const seen=new Set<string>();
  const ranked=places.flatMap(place=>{
    if(!featured.has(place.id)||place.id===view?.place||seen.has(place.id))return [];
    seen.add(place.id);
    const [x,z]=project(place.lon,place.lat);
    const distance=focus?Math.hypot(focus[0]-x,focus[1]-z):0;
    const scale=local?Math.max(52,view.span*.80):800;
    const fit=local?1/(1+distance/scale)**2:place.span>=55?1.22:1;
    const random=order.get(place.id)??.5;
    return [{place,distance,score:Math.log(Math.max(.0001,random))/fit}];
  });
  ranked.sort((a,b)=>b.score-a.score);
  const nearby=local?ranked.filter(entry=>entry.distance<=Math.max(210,view.span*1.08)):[];
  const chosen=nearby.slice(0,3);
  for(const entry of ranked){
    if(chosen.length>=4)break;
    if(!chosen.includes(entry))chosen.push(entry);
  }
  return {places:chosen.map(entry=>entry.place),nearby:nearby.length>=2};
}
