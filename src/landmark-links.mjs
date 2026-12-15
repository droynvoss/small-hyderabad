/** @param {string} id */
export function landmarkPath(id){
  return /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(id)?'/place/'+id+'/':'/';
}

/** @param {string} path */
export function landmarkId(path){
  return /^\/place\/([a-zA-Z0-9][a-zA-Z0-9_-]*)\/?$/.exec(path)?.[1];
}

/** @typedef {{id:string,name:string,lon:number,lat:number,category:string}} Destination */
/** @param {Destination} origin @param {Destination[]} places */
export function nearbyDestinations(origin,places){
  const options=[];
  for(const place of places){
    if(place.id===origin.id||place.name===origin.name||place.category==='Neighbourhood')continue;
    const distance=((place.lon-origin.lon)*10620)**2+((place.lat-origin.lat)*11132)**2;
    if(distance>1&&distance<125**2)options.push({place,distance});
  }
  options.sort((a,b)=>a.distance-b.distance);
  return options.slice(0,3).map(({place})=>place.id);
}
