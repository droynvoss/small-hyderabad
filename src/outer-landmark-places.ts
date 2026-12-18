import type { CitySite } from './city-site-places';
import sites from './outer-landmark-survey.json';

export type OuterKey='outer:arena'|'outer:escape'|'outer:loyola';
export const outerSites:CitySite[]=sites.map(site=>{
  const {name,id,aliases,category,fact,span,radius,angle,origin:[x,z],turn,pin:[a,b]}=site;
  const church=site.key==='loyola',park=site.key==='escape';
  return {key:`outer:${site.key}` as OuterKey,name,id,aliases,category,fact,span,radius,angle,
    center:[x,z],pin:[x+a*Math.cos(turn)-b*Math.sin(turn),z+a*Math.sin(turn)+b*Math.cos(turn)],
    polar:church?.99:.81,lift:park?2.13:church?.83:1.14,importance:church?2:4,
    detailSpan:park?[226,365]:church?[44,104]:[90,171],labelSpan:church?96:park?undefined:208,
    clearTrees:site.bounds as [number,number,number,number],footprintIds:[]};
});
