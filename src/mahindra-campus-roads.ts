import { pointInPolygon } from './geo.mjs';
import type { Road } from './region';

const campusBoundary=[
  [-347.9,-1799],[-347.9,-1875],[-345,-1884],[-327,-1887],[-315,-1890],[-294,-1889],
  [-283,-1879],[-283,-1859],[-287,-1848],[-283,-1839],[-291.4,-1831],[-288,-1825],
  [-293,-1815],[-304,-1808],[-319,-1804],[-333,-1802],
];
const interiorKinds=new Set(['service','footway','path','steps','pedestrian','track','living_street','residential','unclassified','cycleway']);

export function mahindraPavementCut(road:Road) {
  if(road.y||!interiorKinds.has(road.k))return;
  if(!road.p.some(([x,z])=>x>-352&&x<-279&&z>-1894&&z<-1795))return;
  return (x:number,z:number)=>x>-347.9&&x<-283&&z>-1890&&z<-1799&&pointInPolygon(x,z,campusBoundary);
}