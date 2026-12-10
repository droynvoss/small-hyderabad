const sectionKey=(a,b)=>[a.join(','),b.join(',')].sort().join(':');
export const mindspaceUnderpassProfile='mindspace-underpass';

// The middle pair descends under the circle. The outside lanes stay on the surface.
const trenchSections=[
  [[-933.14,-402.57],[-933.13,-400]],
  [[-931.77,-402.59],[-931.68,-400]],
  [[-944.64,-371.8],[-933.14,-402.57]],
  [[-931.77,-402.59],[-943.26,-370.64]],
  [[-944.64,-371.8],[-933.13,-400]],
  [[-931.68,-400],[-943.26,-370.64]],
  [[-947.37,-369.49],[-944.64,-371.8]],
  [[-943.26,-370.64],[-945.75,-368.27]],
];
const trenchKeys=new Set(trenchSections.map(([a,b])=>sectionKey(a,b)));
export function alignMindspaceUnderpass(road) {
  if(road.k==='primary'&&!road.y&&trenchKeys.has(sectionKey(road.p[0],road.p.at(-1))))
    return {...road,y:-1,profile:mindspaceUnderpassProfile,pavement:.94,oneway:1};
}
