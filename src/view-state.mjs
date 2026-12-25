/** @typedef {{lon:number,lat:number,span:number,angle:number,polar:number,time:string,place:string,focus?:'aircraft'|'metro'|'rail'|'bus',layers?:Record<string,boolean>}} ViewState */
const layersInOrder=['labels','traffic','boats','trees','trains','flights','stations'];
const transportFocuses=new Set(['aircraft','metro','rail','bus']);
export const minMapSpan=4.6;
export const maxMapSpan=22000;
export const regionalExtent=[78.092,17.19,78.722,17.626];
/** @param {ViewState} view */
export function encodeView(view) {
  const v=[view.lon.toFixed(5),view.lat.toFixed(5),view.span.toFixed(1),view.angle.toFixed(3),view.polar.toFixed(3)].join(',');
  const params=new URLSearchParams({v,t:view.time,p:view.place});
  if(view.layers) {
    const keys=layersInOrder.slice(0,view.layers.trains===undefined&&view.layers.flights===undefined&&view.layers.stations===undefined?4:7);
    params.set('l',keys.map(k=>view.layers?.[k]===false?'0':'1').join(''));
  }
  if(view.focus&&transportFocuses.has(view.focus))params.set('focus',view.focus);
  return params.toString();
}
/** @param {string} hash @returns {ViewState|null} */
export function decodeView(hash) {
  try {
    const params=new URLSearchParams(hash.replace(/^#/,'')),raw=params.get('v');
    if(!raw)return null;
    const values=raw.split(',');if(values.length!==5||values.some(v=>v.trim()===''))return null;
    const [lon,lat,span,angle,polar]=values.map(Number);
    if(![lon,lat,span,angle,polar].every(Number.isFinite))return null;
    const [west,south,east,north]=regionalExtent;
    if(lon<west||lon>east||lat<south||lat>north||span<minMapSpan||span>maxMapSpan||Math.abs(angle)>Math.PI+.01||polar<.24||polar>1.36)return null;
    const requestedTime=params.get('t')||'day';
    const time=['auto','day','sunset','night'].includes(requestedTime)?requestedTime:'day';
    const requestedPlace=params.get('p')||'hussain-sagar';
    const place=requestedPlace==='mahindra-ecole-centrale'?'mahindra-university':requestedPlace;
    /** @type {ViewState} */
    const result={lon,lat,span,angle,polar,time,place};
    const layers=params.get('l');
    if(layers&&/^(?:[01]{4}|[01]{7})$/.test(layers))result.layers=Object.fromEntries(layersInOrder.slice(0,layers.length).map((k,i)=>[k,layers[i]==='1']));
    const focus=params.get('focus');
    if(focus==='aircraft'||focus==='metro'||focus==='rail'||focus==='bus')result.focus=focus;
    return result;
  }catch{return null;}
}
