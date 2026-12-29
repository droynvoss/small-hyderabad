import { busStopTime } from './bus-clock';
import { surpriseCategory } from './surprise.mjs';
import { unpackPaths, unpackRegion } from './map-data.mjs';
import { fetchMap, mapAsset } from './map-assets.ts';
import { normalizePlaceName as normalize, placeResultIcon, rankPlaceResults } from './place-search.mjs';
import { mountIcons } from './ui-icons';
import { explainNorth, initMapHelp } from './map-help';
import { hyderabadClock, solarLighting } from './hyderabad-time.mjs';
import type { City, TimeMode, TransportFocus } from './city';
import type { Region, BuildingManifest, Road } from './region';
import { airportLabel, type FlightRoute } from './flight-route';
import { primeNearbyFlights } from './flight-reader';
import type { AircraftSelection } from './live-transport';
import { DAY_SECONDS, IST_OFFSET_MS, localMidnight } from './metro-time';
import type { RailwayDetails } from './railway-details';
import { loadMetroTimetable, type TransitData } from './transit-data';
import { additionalRailStations, railStationSites } from './rail-station-sites';
import { places, neighbourhoods, nearbyStationLandmarks, detailedRailPlace, stationPlace, type Place } from './places';
import { citySiteById } from './city-site-places';
import { mountFeatured, primeOnIntent } from './featured';
import { explorePreviewIds, exploreSuggestions } from './explore-places';
import { unproject } from './geo.mjs';
import { landmarkId, landmarkPath, nearbyDestinations } from './landmark-links.mjs';
import { encodeView, decodeView } from './view-state.mjs';
import { expansions, loadExpansionPlaces } from './map-expansions';
import { mapOpening } from './opening';
import { createMapContext, MapGraphicsError } from './map-graphics';
import { stationAccessIdFor, type StationAccessId } from './station-access-points';

const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
mountIcons();
initMapHelp();
if(import.meta.env.PROD&&/^(www\.)?smallhyd\.com$|\.vercel\.app$/.test(location.hostname)){
  void import('@vercel/analytics').then(({inject})=>inject({mode:'production'},import.meta.env.VERCEL_OBSERVABILITY_CLIENT_CONFIG));
}

type LightingPreference = TimeMode | 'auto';
let lighting:LightingPreference='auto';
let renderedLight:TimeMode|undefined;
let city:City|undefined;
let saveTimer:ReturnType<typeof setTimeout>;
let toastTimer:ReturnType<typeof setTimeout>;
const compass=$('compass');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const opening=mapOpening($('loading'));
const modeButtons=document.querySelectorAll<HTMLButtonElement>('button[data-mode]');

let solarTimer:number|undefined;
function updateLighting(immediate=false) {
  const now=new Date(),light=solarLighting(lighting,now);
  const {mode}=light;
  modeButtons[0].dataset.tip='Sun position at '+hyderabadClock.format(now).toLowerCase();
  if(mode!==renderedLight){
    renderedLight=mode;
    document.documentElement.dataset.time=mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',
      mode==='night'?'#252e3e':mode==='sunset'?'#efcfbd':'#f7f2e9');
  }
  city?.setSolarLighting(light,immediate);
  window.clearTimeout(solarTimer);
  if(lighting==='auto'&&!document.hidden){
    // Align the usual sky refresh to the clock, including exact sailing cutoffs.
    let delay=30_000-(+now%30_000);
    for(const edge of [light.sunrise,light.sunset]){
      if(edge&&edge>now)delay=Math.min(delay,+edge-+now);
    }
    solarTimer=window.setTimeout(()=>updateLighting(),delay);
  }
}

function setTime(preference:LightingPreference,immediate=false) {
  lighting=preference;
  modeButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mode===lighting)));
  updateLighting(immediate);
}

modeButtons.forEach(button=>button.addEventListener('click',()=>{
  setTime(button.dataset.mode as LightingPreference);
  saveView();
}));
updateLighting();
document.addEventListener('visibilitychange',()=>{if(lighting==='auto'&&!document.hidden)updateLighting();});

function currentView() {
  return city?{...city.getView(),time:lighting}:undefined;
}
function orientCompass() {
  if(!city)return;
  const {angle}=city.getOrientation();
  compass.style.setProperty('--camera-heading',angle.toFixed(4)+'rad');
}
function toast(text:string) {$('toast').textContent=text;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3300);}
function saveView() {
  orientCompass();
  clearTimeout(saveTimer);
  saveTimer=setTimeout(()=>{
    if(opening.active)return;
    const view=currentView();
    if(view)history.replaceState(null,'',viewURL(view));
    if(document.activeElement===search&&!search.value&&!$('search-results').hidden)renderSearch();
  },350);
}
const detailDialog=$<HTMLDialogElement>('map-detail');
const detailBody=$('detail-body');
// Only the heading owns the swipe. Route lists still scroll vertically.
const heading=detailDialog.querySelector<HTMLElement>('.panel-heading')!;
let swipe:{id:number;x:number;y:number}|undefined;
heading.addEventListener('pointerdown',event=>{
  swipe=undefined;
  if(!event.isPrimary||event.pointerType==='mouse'||
     (event.target as Element).closest('form'))return;
  swipe={id:event.pointerId,x:event.clientX,y:event.clientY};
});
heading.addEventListener('pointercancel',()=>{swipe=undefined;});
heading.addEventListener('pointerup',event=>{
  if(!swipe||event.pointerId!==swipe.id)return;
  const dx=event.clientX-swipe.x,dy=event.clientY-swipe.y;
  swipe=undefined;
  if(dy>=32&&dy>=Math.abs(dx)*1.3)detailDialog.close();
});

const stationAccessPanel=$<HTMLDetailsElement>('station-access');
const stationAccessContent=$('station-access-content');
let stationAccessId:StationAccessId|undefined;
let stationAccessVersion=0;

function resetStationAccess(placeId?:string) {
  stationAccessVersion++;
  stationAccessId=stationAccessIdFor(placeId);
  stationAccessPanel.open=false;
  stationAccessPanel.hidden=!stationAccessId;
  stationAccessContent.replaceChildren();
  city?.clearStationAccess();
}

stationAccessPanel.addEventListener('toggle',async()=>{
  const version=++stationAccessVersion,id=stationAccessId;
  if(!stationAccessPanel.open||!id){
    stationAccessContent.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
    const status=stationAccessContent.querySelector<HTMLElement>('[role=status]');
    if(status)status.hidden=true;
    city?.clearStationAccess();
    return;
  }
  if(stationAccessContent.querySelector('.station-access-list'))return;
  const message=document.createElement('p');
  message.setAttribute('role','status');
  message.textContent='Loading station access…';
  stationAccessContent.replaceChildren(message);
  try{
    const {renderStationAccess}=await import('./station-access');
    if(version!==stationAccessVersion||!stationAccessPanel.open)return;
    renderStationAccess(stationAccessContent,id,geometry=>city?.showStationAccess(id,geometry)??false);
  }catch{
    if(version!==stationAccessVersion)return;
    message.textContent='Station access could not load. Reopen this section to try again.';
  }
});

const mobileDetail=matchMedia('(max-width: 680px), (max-height: 540px) and (pointer: coarse)');
function frameDetail() {
  if(!city)return;
  const card=detailDialog.open?detailDialog.getBoundingClientRect():undefined;
  if(!mobileDetail.matches||!card){city.setDetailViewport(0,1,card);return;}
  const map=$('map').getBoundingClientRect();
  const top=$('search').getBoundingClientRect().bottom-map.top+8;
  // On a short landscape display the card sits beside the focal point.
  // Center in the space between it and the tools instead of above its lid.
  const side=map.width>=540&&map.width>map.height;
  const bottom=(side?document.querySelector('.bottom-dock')!.getBoundingClientRect().top:card.top)-map.top-8;
  const visible=Math.max(0,bottom-top);
  city.setDetailViewport(Math.max(0,Math.round((map.height-top-Math.max(top,bottom))*.5)),
    Math.max(.25,visible/Math.max(1,map.height)),card,side?-Math.round((card.right-map.left-58)/2):0);
}
const detailResize=new ResizeObserver(frameDetail);
detailResize.observe(detailDialog);
detailResize.observe($('map'));
mobileDetail.addEventListener('change',frameDetail);
let inspectedFlight:string|undefined;
let inspectedTrain:string|undefined;
let inspectedBus:import('./bus-layer').BusDetails|undefined;
const railwayStations=new Map<string,string>();
let inspectedPlace:string|undefined;
const featuredRailPlaces=railStationSites.filter(site=>explorePreviewIds.has(site.id)).map(detailedRailPlace);
const discoverablePlaces=[...places,...featuredRailPlaces];
const stationFocusById=new Map<string,'metro'|'rail'>([
  ['nagalapalle-railway-station','rail'],
  ...featuredRailPlaces.map(place=>[place.id,'rail'] as const),
]);
let routeRequest:AbortController|undefined;
let routeKey='';
let displayedRoute:FlightRoute|undefined;
detailDialog.addEventListener('close',()=>{
  if(detailDialog.open)return;
  frameDetail();
  resetStationAccess();
  showDepartures();
  clearFlightRoute();
  clearTrainRoute();
  city?.releaseBus();
  if(inspectedPlace){
    inspectedPlace=undefined;
    city?.clearPlaceSelection();
  }
  if(inspectedFlight)city?.releaseAircraft(true);
  city?.releaseTrain();
  inspectedFlight=undefined;
});

const departurePanel=$('metro-departures');
const metroTime=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
const metroDay=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',weekday:'short'});
let departureTimer:number|undefined;

type BoardRow={at:number;label:string;follow?:()=>boolean};
function showBoard(title:string,read:()=>BoardRow[],observations=false){
  function refresh(){
    const rows=read(),now=city!.boardTime;
    departurePanel.hidden=!rows.length;
    departurePanel.setAttribute('aria-label',title);
    if(rows.length){
      const heading=document.createElement('h3');
      heading.textContent=title+(observations?' · Last report (IST)':' · IST');
      const elements=rows.map(({at,label,follow})=>{
        const row=document.createElement('div'),name=document.createElement('span');
        name.textContent=label;
        const time=document.createElement(follow?'button':'time');
        time.textContent=(!observations&&localMidnight(now)!==localMidnight(at)?metroDay.format(at)+' ':'')+metroTime.format(at);
        if(follow){
          time.dataset.tip='Follow '+label;
          time.setAttribute('aria-label',time.dataset.tip+' · '+time.textContent+' IST');
          time.addEventListener('click',()=>{if(!follow())refresh();});
        }
        row.append(name,time);
        return row;
      });
      departurePanel.replaceChildren(heading,...elements);
    }else departurePanel.replaceChildren();
    window.clearTimeout(departureTimer);
    const delay=observations?10000:Math.max(1500,Math.min(30000,(rows[0]?.at??now+30000)-now+250));
    departureTimer=window.setTimeout(refresh,delay);
  }
  refresh();
}

function showDepartures(id?:string) {
  window.clearTimeout(departureTimer);
  departurePanel.hidden=true;
  departurePanel.replaceChildren();
  if(!city||!id)return;
  if(id==='airport'||id==='begumpet-airport'){
    showBoard('Aircraft nearby',()=>city!.airfieldBoard(id),true);
    return;
  }
  if(stationFocusById.get(id)==='rail'){
    showBoard('Scheduled departures',()=>city!.stationBoard(id));
    return;
  }
  if(stationFocusById.get(id)!=='metro')return;
  departurePanel.setAttribute('aria-label','Metro departures');
  const {departures,now}=city.metroBoard(id);
  const heading=document.createElement('h3');
  heading.textContent='Next departures · IST';
  departurePanel.append(heading);
  departurePanel.hidden=false;
  if(!departures?.length){
    const note=document.createElement('p');
    note.textContent=departures?'No upcoming departures in this timetable.':'Metro timetable unavailable.';
    departurePanel.append(note);
    return;
  }

  const rows=new Map<string,HTMLElement>();
  let refresh=Infinity;
  for(const run of departures){
    const {line,destination,at}=run;
    const key=line.id+destination;
    const name=railwayStations.get(destination)??destination;
    let row=rows.get(key);
    if(!row){
      row=document.createElement('div');
      row.dataset.line=line.id;
      const to=document.createElement('span');
      to.textContent=line.name.replace(' Line','')+' → '+name;
      row.append(to);
      rows.set(key,row);
      departurePanel.append(row);
    }
    const start=(run.epochSeconds+run.trip.start)*1000;
    const time=(localMidnight(at)===localMidnight(now)?'':metroDay.format(at)+' ')+metroTime.format(at);
    if(start<=now){
      const button=document.createElement('button');
      button.type='button';
      button.textContent=time;
      button.dataset.tip='Follow '+line.name+' to '+name+' · '+time+' IST';
      button.setAttribute('aria-label',button.dataset.tip);
      button.addEventListener('click',()=>{
        if(document.documentElement.dataset.focus!=='metro')setFocus('metro');
        if(!city?.followDeparture(run))showDepartures(id);
      });
      row.append(button);
    }else{
      const later=document.createElement('time');
      later.dateTime=new Date(at).toISOString();
      later.textContent=time;
      row.append(later);
      refresh=Math.min(refresh,start);
    }
    refresh=Math.min(refresh,at);
  }
  if(departurePanel.querySelector('button')){
    const hint=document.createElement('p');
    hint.textContent='Select a highlighted time to follow a scheduled train.';
    departurePanel.append(hint);
  }
  // Only refresh the open board when a train starts, departs or the local date changes.
  const midnight=localMidnight(now)+DAY_SECONDS*1000-IST_OFFSET_MS;
  departureTimer=window.setTimeout(()=>showDepartures(id),Math.max(1000,Math.min(midnight,refresh)-now+200));
}

function showMapDetail(title:string,category:string,note:string,nearby:string[] = [],placeId?:string) {
  detailBody.scrollTop=0;
  detailDialog.scrollTop=0;
  resetStationAccess(placeId);
  showDepartures(placeId);
  clearFlightRoute();
  clearTrainRoute();
  const heading=$('map-detail-title');
  heading.textContent=title;
  $('map-detail-type').textContent=category;
  $('map-detail-type').hidden=!category;
  const blurb=$('map-detail-text');
  blurb.textContent=note;
  if(placeId==='reflow-lumbini'){
    const link=document.createElement('a');
    link.href='https://loocafe.com/';
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.textContent='LooCafe';
    blurb.append(' Learn more at ',link,'.');
  }
  blurb.hidden=!note;
  const shortcuts=$('map-detail-nearby');
  const wasInShortcuts=shortcuts.contains(document.activeElement);
  shortcuts.scrollLeft=0;
  shortcuts.replaceChildren();
  for(const id of nearby){
    const place=searchIndex.find(result=>result.place?.id===id)?.place;
    if(!place)continue;
    const button=document.createElement('button');
    button.type='button';
    const label=document.createElement('span'),caret=document.createElement('span');
    label.textContent=place.name;
    caret.dataset.icon='caret-right';
    button.append(label,caret);
    button.addEventListener('click',()=>selectPlace(place));
    shortcuts.append(button);
  }
  shortcuts.hidden=!shortcuts.childElementCount;
  mountIcons(shortcuts);
  if(!detailDialog.open)detailDialog.show();
  frameDetail();
  if(wasInShortcuts)heading.focus({preventScroll:true});
}

function clearFlightRoute() {
  routeRequest?.abort();
  routeRequest=undefined;
  routeKey='';
  displayedRoute=undefined;
  $('flight-route-panel').hidden=true;
}

function renderFlightRoute(route?:FlightRoute,message='Route unavailable for this flight.') {
  const endpoints=$('flight-route-endpoints'),summary=$('flight-route-summary');
  displayedRoute=route;
  $('flight-route-loading').hidden=true;
  endpoints.hidden=!route;
  endpoints.textContent=route?airportLabel(route.origin)+' → '+airportLabel(route.destination):'';
  summary.hidden=false;
  summary.textContent=route
    ? [route.number,route.kind==='usual'?'Recent callsign route':'Current flight route',route.source].filter(Boolean).join(' · ')
    : message;
}

function showFlightRoute(flight:AircraftSelection) {
  const callsign=flight.callsign,key=flight.id+'-'+(callsign??'');
  if(routeKey===key){
    if(!displayedRoute&&flight.route)renderFlightRoute(flight.route);
    return;
  }
  clearFlightRoute();
  routeKey=key;
  $('flight-route-panel').hidden=false;
  if(flight.route||!callsign)renderFlightRoute(flight.route);
  else {
    $('flight-route-endpoints').hidden=true;
    $('flight-route-summary').hidden=true;
    $('flight-route-loading').hidden=false;
  }
  if(!callsign)return;

  const request=new AbortController();
  routeRequest=request;
  const url=new URL('api/flight-route',new URL(import.meta.env.BASE_URL,location.origin));
  url.searchParams.set('callsign',callsign);
  void fetch(url,{signal:AbortSignal.any([request.signal,AbortSignal.timeout(9_000)])})
    .then(async response=>{
      if(!response.ok)throw new Error('Flight route unavailable');
      const {route}=await response.json() as {route:FlightRoute|null};
      if(request.signal.aborted)return;
      if(route)city?.applySelectedRoute(flight.id,route);
      if(route||!displayedRoute)renderFlightRoute(route??undefined);
    }).catch(()=>{
      if(!request.signal.aborted&&!displayedRoute)renderFlightRoute(undefined,'Flight route look-up unavailable.');
    });
}
function showAircraft(flight:AircraftSelection) {
  if(flight.simulated){
    const title=flight.simulationRole?`RGIA ${flight.simulationRole}`:'RGIA aircraft';
    const note=`${flight.phase} · Illustrative traffic while live reports are unavailable.`;
    if(inspectedFlight===flight.id&&detailDialog.open)$('map-detail-text').textContent=note;
    else {
      const aircraft=[flight.airline,flight.aircraftType].filter(Boolean).join(' · ');
      showMapDetail(title,aircraft||'Rajiv Gandhi International Airport',note);
    }
    inspectedFlight=flight.id;
    return;
  }
  const title=flight.callsign??flight.airline??'Aircraft';
  const aircraft=[flight.airline,flight.aircraftType].filter(Boolean).join(' · ');
  const motion=[flight.altitudeMeters!==undefined?`${Math.round(flight.altitudeMeters).toLocaleString('en-IN')} m MSL`:undefined,
    flight.speedKnots!==undefined?`${Math.round(flight.speedKnots)} kt`:undefined].filter(Boolean).join(' · ');
  const age=flight.ageSeconds;
  const details=[flight.phase,motion,`Last report ${age}s ago`].filter(Boolean).join(' · ');
  if(inspectedFlight!==flight.id||!detailDialog.open){
    showMapDetail(title,aircraft,details);
    inspectedFlight=flight.id;
  }else{
    $('map-detail-title').textContent=title;
    $('map-detail-type').textContent=aircraft;
    $('map-detail-type').hidden=!aircraft;
    $('map-detail-text').textContent=details;
  }
  showFlightRoute(flight);
}

function clearTrainRoute() {
  inspectedTrain=undefined;
  inspectedBus=undefined;
  $('rail-route-panel').hidden=true;
  $('route-stops-heading').textContent='Hyderabad stops · IST';
}

function showBus(details?:import('./bus-layer').BusDetails){
  if(!details){
    if(inspectedBus&&detailDialog.open)detailDialog.close();
    return;
  }
  const {route,departure,index,boarding}=details;
  const clock=(minutes:number)=>busStopTime(departure+minutes);
  const here=route.stops[index],next=route.stops[index+1];
  const parking=route.parkAfterArrival&&(next===route.stops.at(-1)&&!boarding||!next);
  const note=parking?'Out of service · '+(next?'Returning to Aero Plaza':'At Aero Plaza'):[boarding?'At '+here.name:'Last stop '+here.name,
    next&&!(route.parkAfterArrival&&index===route.stops.length-2)&&'Next '+next.name+' '+clock(next.minutes)+' IST'].filter(Boolean).join(' · ');
  const changed=inspectedBus?.route!==route||inspectedBus.departure!==departure||!detailDialog.open;
  if(changed){
    inspectedFlight=undefined;
    inspectedPlace=undefined;
    showMapDetail('Bus '+route.number,route.pushpak?'TGSRTC · Pushpak Airport service':'TGSRTC · City service',note);
    $('rail-route-panel').hidden=false;
    $('rail-route-panel').setAttribute('aria-label','Bus route');
    $('rail-route-endpoints').textContent=route.name;
    const calls=route.parkAfterArrival?route.stops.slice(0,-1):route.stops;
    $('rail-route-summary').textContent=calls.length+' stops · '+clock(0)+' – '+clock(calls.at(-1)!.minutes)+' IST';
    $('rail-route-stops').replaceChildren(...calls.map(stop=>{
      const row=document.createElement('li'),name=document.createElement('span'),time=document.createElement('span');
      name.textContent=stop.name;
      time.textContent=clock(stop.minutes);
      row.append(name,time);
      return row;
    }));
    detailDialog.scrollTop=0;
  }else if(inspectedBus?.index===index&&inspectedBus.boarding===boarding)return;
  else $('map-detail-text').textContent=note;
  inspectedBus=details;
  const rows=$('rail-route-stops').children;
  for(let i=0;i<rows.length;i++){
    rows[i].classList.toggle('next-stop',!boarding&&i===index+1);
    if(i===index&&boarding)rows[i].setAttribute('aria-current','step');
    else rows[i].removeAttribute('aria-current');
  }
}

function showRailTrain(train:RailwayDetails) {
  const metro=train.kind==='Metro';
  const stationName=(id:string)=>railwayStations.get(id)??id;
  const phase=train.current?`At ${stationName(train.current)} · 0 km/h`:`${train.speedKmh} km/h`;
  const next=train.calls.find(call=>call.id===train.next);
  const note=[phase,train.previous&&`Last stop ${stationName(train.previous)}`,
    next&&`Next ${stationName(next.id)} ${next.arrival??next.departure} IST`,'Timetable estimate'].filter(Boolean).join(' · ');
  if(inspectedTrain!==train.number||!detailDialog.open){
    city?.releaseBus();
    $('rail-route-panel').setAttribute('aria-label','Train route');
    const heading=metro?train.name+' → '+train.destination:`${train.number} ${train.name}`;
    inspectedFlight=undefined;
    inspectedPlace=undefined;
    showMapDetail(heading,metro?train.operator+' · Train '+train.setNumber:`${train.operator} · ${train.kind}`,note);
    inspectedTrain=train.number;
    $('rail-route-panel').hidden=false;
    $('rail-route-endpoints').textContent=`${train.origin} → ${train.destination}`;
    const stock=train.locomotive?`${train.coachCount} ${train.coachType} coaches · ${train.locomotive} model`:`${train.coachCount}-car ${train.coachType}`;
    $('rail-route-summary').textContent=[stock,train.runningDays].filter(Boolean).join(' · ');
    const rows=train.calls.map(call=>{
      const row=document.createElement('li'),name=document.createElement('span'),time=document.createElement('span');
      name.textContent=stationName(call.id);
      time.textContent=call.arrival&&call.departure&&call.arrival!==call.departure
        ?`${call.arrival}–${call.departure}`:call.arrival??call.departure??'';
      row.dataset.station=call.id;
      row.append(name,time);
      return row;
    });
    $('rail-route-stops').replaceChildren(...rows);
    if(metro)$('route-stops-heading').textContent='Remaining stops · IST';
    detailDialog.scrollTop=0;
  }else{
    const status=$('map-detail-text');
    if(status.textContent!==note)status.textContent=note;
  }
  let passed=metro;
  for(const row of $('rail-route-stops').children){
    const stop=row as HTMLElement;
    const id=stop.dataset.station;
    if(id===(train.current??train.next))passed=false;
    if(stop.hidden!==passed)stop.hidden=passed;
    row.classList.toggle('next-stop',!train.current&&id===train.next);
    if(id===train.current)row.setAttribute('aria-current','step');
    else row.removeAttribute('aria-current');
  }
}

function selectPlace(place:Place,instant=false) {
  if(!instant)featured.minimize();
  city?.releaseBus();
  inspectedFlight=undefined;
  inspectedPlace=undefined;
  const current=document.documentElement.dataset.focus;
  const stationMode=stationFocusById.get(place.id);
  if(current==='aircraft'||current==='bus')setFocus('city');
  else if((current==='metro'||current==='rail')&&current!==stationMode)setFocus(stationMode??'city');
  city?.focus(place,instant);
  if(!instant&&(place.fact||stationMode||nearbyStationLandmarks[place.id]?.length)){
    inspectedPlace=place.id;
    const nearby=place.model==='airshow'?[]:nearbyStationLandmarks[place.id]??nearbyDestinations(place,discoverablePlaces);
    showMapDetail(place.name,place.category,place.fact,nearby,place.id);
  }else if(detailDialog.open)detailDialog.close();
  closeSearch();
  saveView();
}

type Result={name:string;category:string;lon:number;lat:number;place?:Place;span:number};
const searchIndex:Result[]=[
  ...discoverablePlaces.map(p=>({name:p.name,category:p.category,lon:p.lon,lat:p.lat,place:p,span:p.span})),
  ...neighbourhoods.map(p=>({...p,category:'Neighbourhood',span:230})),
];
type SearchRow={name:string;category:string;x:number;z:number};
let indexRequest:Promise<void>|undefined;
let localCatalogLoaded=false;
let featuredPlaces=explorePreviewIds;
let featuredRequestPending=false;
let featuredRefreshAt=0;
const compactDock=matchMedia('(max-width: 1100px)');
const featured=mountFeatured(discoverablePlaces,selectPlace,loadFeaturedPlaces,()=>{
  if(detailDialog.open&&$('featured').hasAttribute('data-expanded'))detailDialog.close();
  layoutDiscovery();
});
const discoveryConfigured=Boolean(import.meta.env.VITE_CONVEX_URL?.trim());
const expansionIndexReady=new Set<string>();
function buildSearchIndex(transit:TransitData) {
  for(const station of transit.stations){
    if(station.offMap||stationFocusById.has(station.id))continue;
    stationFocusById.set(station.id,station.kind);
    const p=stationPlace(station,transit.routes);
    if(explorePreviewIds.has(p.id))discoverablePlaces.push(p);
    searchIndex.push({name:p.name,category:p.category,lon:p.lon,lat:p.lat,span:p.span,place:p});
  }
  featured.update(featuredPlaces);
}

// The local index grows as districts load. Index each addition once, and
// keep the de-duplication of remote suggestions local to each response.
const localKeys=new Set<string>();
const mappedNames=new Map<string,Result[]>();
let indexedRows=0;
function searchRows(rows:SearchRow[]) {
  while(indexedRows<searchIndex.length){
    const result=searchIndex[indexedRows++];
    localKeys.add(`${normalize(result.name)}:${result.category}`);
    if(!result.place)continue;
    for(const label of [result.name,...(result.place.aliases??[])]){
      const name=normalize(label),matches=mappedNames.get(name);
      if(matches)matches.push(result);else mappedNames.set(name,[result]);
    }
  }
  const seen=new Set<string>();
  const results:Result[]=[];
  for(const {name,category,x,z} of rows){
    const normalized=normalize(name.replace(/\uFFFDs\b/g,"'s")),key=`${normalized}:${category}`;
    if(localKeys.has(key)||seen.has(key))continue;
    const [lon,lat]=unproject(x,z);
    if((category==='Building'||category==='Park or area'||category==='Water')&&mappedNames.get(normalized)?.some(match=>{
      // A campus tenant can be several buildings away from the entrance pin.
      const site=match.place&&citySiteById.get(match.place.id);
      if(site&&(category!=='Building'||site.footprintIds.length>1)&&
          Math.hypot(site.center[0]-x,site.center[1]-z)<=site.radius)return true;
      if(category==='Water')return false;
      const pin=site?.pin;
      if(pin&&Math.hypot(pin[0]-x,pin[1]-z)<6.5)return true;
      return Math.hypot(match.lon-lon,match.lat-lat)<.0006;
    }))continue;
    seen.add(key);
    results.push({name,category,lon,lat,span:category==='Neighbourhood'?310:140});
  }
  return results;
}

function refreshOpenSearch() {
  if(document.activeElement===search&&!$('search-results').hidden)renderSearch();
}

function loadSearchExpansions(){
  for(const {id} of expansions)if(!expansionIndexReady.has(id)){
    expansionIndexReady.add(id);
    void loadExpansionPlaces(id).then(entries=>{
      for(const p of entries)searchIndex.push({name:p.name,category:p.category,lon:p.lon,lat:p.lat,place:p,span:p.span});
      refreshOpenSearch();
    }).catch(()=>expansionIndexReady.delete(id));
  }
}

function loadLocalCatalog() {
  indexRequest??=fetchMap(mapAsset('data/search.json'),{priority:'low'}).then(response=>{
    if(!response.ok)throw new Error(`Search index: ${response.status}`);
    return response.json() as Promise<[string,string,number,number][]>;
  }).then(rows=>{
    searchIndex.push(...searchRows(rows.map(([name,category,x,z])=>({name,category,x,z}))));
    localCatalogLoaded=true;
    refreshOpenSearch();
  }).catch(()=>{indexRequest=undefined;});
}

function loadFeaturedPlaces() {
  if(!discoveryConfigured||featuredRequestPending||performance.now()<featuredRefreshAt)return;
  featuredRequestPending=true;
  void import('./convex-discovery').then(module=>module.readFeatured()).then(ids=>{
    featuredPlaces=new Set(ids.filter(id=>explorePreviewIds.has(id)));
    featured.update(featuredPlaces);
    featuredRefreshAt=performance.now()+300_000;
    exploreOrder=undefined;
    refreshOpenSearch();
  }).catch(()=>{featuredRefreshAt=performance.now()+30_000;}).finally(()=>{featuredRequestPending=false;});
}

const search=$<HTMLInputElement>('search');
const coordinatePattern=/^(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)$/;
let exploreOrder:Map<string,number>|undefined;
let catalogTimer:number|undefined,catalogRevision=0;
let remoteSearch:{term:string;rows:SearchRow[]}|undefined;

function scheduleCatalogSearch() {
  window.clearTimeout(catalogTimer);
  const revision=++catalogRevision;
  const term=normalize(search.value).slice(0,80);
  if(!term||localCatalogLoaded||coordinatePattern.test(search.value.trim())||remoteSearch?.term===term)return;
  if(!discoveryConfigured){
    loadLocalCatalog();
    return;
  }
  if(term.length<3)return;
  catalogTimer=window.setTimeout(()=>{
    void import('./convex-discovery').then(module=>module.searchPlaces(term)).then(response=>{
      if(revision!==catalogRevision)return;
      if(!response.ready){loadLocalCatalog();return;}
      remoteSearch={term,rows:response.rows};
      refreshOpenSearch();
    }).catch(()=>{if(revision===catalogRevision)loadLocalCatalog();});
  },190);
}

function closeSearch() {
  $('search-results').hidden=true;
  search.setAttribute('aria-expanded','false');
  exploreOrder=undefined;
  window.clearTimeout(catalogTimer);
  catalogRevision++;
}
function renderSearch() {
  const q=normalize(search.value).slice(0,80),container=$('search-results');container.replaceChildren();
  $('clear-search').hidden=!search.value;
  const coordinates=search.value.trim().match(coordinatePattern);
  let results:Result[];
  if(q){
    const catalog=!localCatalogLoaded&&remoteSearch?.term===q?remoteSearch.rows:undefined;
    results=rankPlaceResults(searchIndex,q,8,featuredPlaces,catalog?()=>searchRows(catalog):undefined);
  }
  else {
    exploreOrder??=new Map([...featuredPlaces].map(id=>[id,Math.random()]));
    const suggested=exploreSuggestions(discoverablePlaces,currentView(),exploreOrder,featuredPlaces);
    const heading=document.createElement('h2');
    heading.className='search-suggestion-title';
    heading.textContent=suggested.nearby?'Explore nearby':'Explore Hyderabad';
    container.append(heading);
    results=suggested.places.map(place=>({name:place.name,category:place.category,lon:place.lon,lat:place.lat,span:place.span,place}));
  }
  if(coordinates){const lat=Number(coordinates[1]),lon=Number(coordinates[2]);if(city?.contains(lon,lat))results.unshift({name:`${lat}, ${lon}`,category:'Coordinates',lat,lon,span:155});}
  if(!results.length){const empty=document.createElement('p');empty.className='empty-search';empty.textContent='No places found.';container.append(empty);}
  for(const result of results) {
    const button=document.createElement('button');button.type='button';button.className='search-result';
    const icon=document.createElement('span');
    icon.dataset.icon=placeResultIcon(result,result.place&&stationFocusById.get(result.place.id));
    const text=document.createElement('span'),name=document.createElement('strong'),category=document.createElement('small');
    name.textContent=result.name;category.textContent=result.category;text.append(name,category);button.append(icon,text);
    if(result.place)primeOnIntent(button,result.place.id);
    button.addEventListener('click',()=>{
      if(result.place)selectPlace(result.place);
      else if(city)selectPlace({id:'search-result',name:result.name,category:result.category,lon:result.lon,lat:result.lat,span:result.span,description:'',fact:''});
      search.value='';$('clear-search').hidden=true;search.blur();
    });
    button.addEventListener('keydown',event=>{
      if(event.key==='ArrowDown'){event.preventDefault();(button.nextElementSibling as HTMLElement|null)?.focus();}
      if(event.key==='ArrowUp'){
        event.preventDefault();
        const previous=button.previousElementSibling;
        if(previous instanceof HTMLButtonElement)previous.focus();else search.focus();
      }
      if(event.key==='Escape'){event.preventDefault();search.focus();closeSearch();}
    });container.append(button);
  }
  container.hidden=false;search.setAttribute('aria-expanded','true');mountIcons(container);
}
search.addEventListener('input',()=>{renderSearch();scheduleCatalogSearch();});
search.addEventListener('focus',()=>{
  loadSearchExpansions();
  loadFeaturedPlaces();
  renderSearch();
  scheduleCatalogSearch();
});
search.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();$('search-results').querySelector<HTMLButtonElement>('button')?.focus();}
  if(e.key==='Enter'){e.preventDefault();$('search-results').querySelector<HTMLButtonElement>('button')?.click();}
  if(e.key==='Escape'){if(detailDialog.open)detailDialog.close();closeSearch();search.blur();}
});
$('clear-search').addEventListener('click',()=>{search.value='';renderSearch();scheduleCatalogSearch();search.focus();});
const controlsHelp=$<HTMLDetailsElement>('controls-help');
const layersButton=$<HTMLButtonElement>('layers-button');
const layersPanel=$('layers-panel');
const lightingControls=$('map-lighting');
function toggleMapSettings(open:boolean) {
  layersPanel.hidden=!open;
  layersButton.setAttribute('aria-expanded',String(open));
}
function layoutMobileControls() {
  // A soft keyboard or rotation can change the layout mid-tap. Keep the
  // settings disclosure open when moving the lighting controls.
  controlsHelp.open=false;
  if(mobileDetail.matches)$('mobile-lighting').append(lightingControls);
  else document.querySelector('.top-actions')!.prepend(lightingControls);
  city?.refreshMapControls();
  layersButton.dataset.tip=mobileDetail.matches?'Map settings':'Map layers';
  layersButton.setAttribute('aria-label',layersButton.dataset.tip);
}
function layoutDiscovery(){
  const panel=$('featured'),shuffle=$('shuffle'),toggle=$('featured-toggle');
  const expanded=panel.hasAttribute('data-expanded')&&!panel.hidden;
  const toolsOnly=document.documentElement.dataset.focus!=='city'||detailDialog.open;
  const starSide=toolsOnly&&!expanded;
  const diceSide=toolsOnly||(expanded&&(compactDock.matches||mobileDetail.matches));
  if(starSide===panel.hasAttribute('data-side')&&diceSide===shuffle.hasAttribute('data-side'))return;

  // Keep the actual buttons in the tab order. Measure only when they switch docks.
  const move=city&&!reducedMotion.matches;
  const controls=move?[$('view-controls'),shuffle,panel]:[];
  const before=controls.map(el=>el.getBoundingClientRect());
  panel.toggleAttribute('data-side',starSide);
  shuffle.toggleAttribute('data-side',diceSide);
  if(diceSide)shuffle.dataset.tip='Surprise me';
  else delete shuffle.dataset.tip;
  if(starSide)toggle.dataset.tip='Featured';
  else delete toggle.dataset.tip;
  let movement:Animation|undefined;
  controls.forEach((el,i)=>{
    const from=before[i],to=el.getBoundingClientRect();
    if(!from.width||!to.width)return;
    const x=from.left-to.left,y=from.bottom-to.bottom;
    if(!x&&!y)return;
    // Don't sweep an expanded gallery across the map.
    if(el===panel&&expanded)return;
    movement=el.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],
      {duration:220,easing:'cubic-bezier(.2,.75,.3,1)'});
  });
  if(movement)movement.onfinish=()=>city?.refreshMapControls();
  else city?.refreshMapControls();
}
detailDialog.addEventListener('toggle',()=>{
  if(detailDialog.open)featured.minimize();
  layoutDiscovery();
});
compactDock.addEventListener('change',layoutDiscovery);
mobileDetail.addEventListener('change',layoutDiscovery);
layoutMobileControls();
mobileDetail.addEventListener('change',layoutMobileControls);
$('featured-content').addEventListener('transitionend',e=>{
  if(e.propertyName==='grid-template-rows')city?.refreshMapControls();
});
document.addEventListener('pointerdown',e=>{
  const target=e.target as Element;
  if(!target.closest('.search-area'))closeSearch();
  if(!target.closest('.map-tools')||target.closest('#discovery'))toggleMapSettings(false);
  if(!controlsHelp.contains(target))controlsHelp.open=false;
},true);

let previousLandmark='';
let pendingSurprise=0;
$('shuffle').addEventListener('click',async()=>{
  const request=++pendingSurprise;
  if(!city)return;
  toggleMapSettings(false);
  const die=$('shuffle').querySelector<HTMLElement>('.die');
  if(die&&!reducedMotion.matches){
    for(const animation of die.getAnimations())animation.cancel();
    die.animate([
      {rotate:'1 1 0 0deg',translate:'0 0'},
      {rotate:'1 1 0 180deg',translate:'0 -4px',offset:.48},
      {rotate:'1 1 0 360deg',translate:'0 0'},
    ],{duration:460,easing:'cubic-bezier(.2,.72,.23,1)'});
  }
  closeSearch();
  const category=previousLandmark?surpriseCategory(Math.random()):'landmark';
  setFocus('city');
  if(category==='aircraft'&&city.shuffleAircraft()){
    saveView();
    return;
  }
  if((category==='rail'||category==='metro')&&$<HTMLInputElement>('layer-trains').checked&&city.shuffleTrain(category)){
    saveView();
    return;
  }
  if(category==='bus'&&$<HTMLInputElement>('layer-traffic').checked){
    const outcome=await city.shuffleBus(()=>request===pendingSurprise);
    if(request!==pendingSurprise||outcome==='cancelled')return;
    if(outcome==='following'){saveView();return;}
  }
  const place=city.nextShufflePlace(previousLandmark);
  if(place){previousLandmark=place.id;selectPlace(place);}
});

$('zoom-in').addEventListener('click',()=>city?.zoom(1.35));
$('zoom-out').addEventListener('click',()=>city?.zoom(1/1.35));
// Keep the top face level while the sides turn around the vertical axis.
const cube=document.querySelector<HTMLElement>('.rotate-cube')!;
let cubeAngle=-27;
function displayCube(angle:number){
  cube.style.setProperty('--turn',angle+'deg');
}
$('rotate').addEventListener('pointerenter',event=>{
  if(event.pointerType==='mouse'&&!reducedMotion.matches)displayCube(cubeAngle-24);
});
$('rotate').addEventListener('pointerleave',()=>displayCube(cubeAngle));
const rotateMap=()=>{
  cubeAngle-=45;
  displayCube(cubeAngle);
  city?.rotate();
  toggleMapSettings(false);
  explainNorth();
};
// Compare the camera only during manual drags and twists. Programmatic
// flights to landmarks also turn the camera but don't need a hint.
let dragHeading:number|undefined;
$('map').addEventListener('pointerdown',()=>{dragHeading=city?.getOrientation().angle;});
$('map').addEventListener('pointerup',()=>{
  if(dragHeading===undefined||!city)return;
  const turn=city.getOrientation().angle-dragHeading;
  dragHeading=undefined;
  if(Math.abs(Math.sin(turn/2))>.07)explainNorth();
});
const resetMapAngle=()=>city?.north();
$('rotate').addEventListener('click',rotateMap);
compass.addEventListener('click',resetMapAngle);
layersButton.addEventListener('click',()=>{
  if(layersPanel.hidden){
    controlsHelp.open=false;
    if(document.activeElement===search)search.blur();
  }
  toggleMapSettings(layersPanel.hidden);
});
// The strip slides up as a card opens. A synthetic touch click can hit the
// next button at the old coordinates even when the finger never moved.
const tools=$('view-controls');
let toolTap:Touch|undefined;
tools.addEventListener('touchstart',e=>{
  toolTap=e.touches.length===1?e.touches[0]:undefined;
},{passive:true});
tools.addEventListener('touchcancel',()=>{toolTap=undefined;});
tools.addEventListener('touchend',e=>{
  const start=toolTap,end=e.changedTouches[0];
  toolTap=undefined;
  if(!start||!end||start.identifier!==end.identifier||!e.cancelable)return;
  const button=start.target instanceof Element?start.target.closest('button'):null;
  if(!button||!tools.contains(button))return;
  e.preventDefault();
  if(Math.hypot(start.clientX-end.clientX,start.clientY-end.clientY)<10)button.click();
},{passive:false});
document.querySelectorAll<HTMLInputElement>('[data-layer]').forEach(input=>input.addEventListener('change',()=>city?.setLayer(input.dataset.layer!,input.checked)));
function setFocus(mode:TransportFocus,frame=false) {
  document.documentElement.dataset.focus=mode;
  if(mode!=='city')featured.minimize();
  layoutDiscovery();
  $<HTMLInputElement>(`focus-${mode}`).checked=true;
  document.querySelectorAll<HTMLInputElement>('[data-layer]').forEach(input=>{
    input.disabled=mode==='aircraft'?input.dataset.layer==='flights':
      mode!=='city'&&['traffic','boats','trains','flights'].includes(input.dataset.layer!);
  });
  if(frame&&detailDialog.open){
    inspectedFlight=undefined;
    detailDialog.close();
  }
  city?.setTransportFocus(mode);
  if(!city||!frame)return;
  closeSearch();
  if(mode==='city')city.overview();
  else if(mode==='aircraft')city.frameAircraft();
  else if(mode==='rail')city.frameRail();
  else if(mode==='bus')city.frameBus();
  else city.frameMetro();
}
document.querySelectorAll<HTMLInputElement>('input[name="transport-focus"]').forEach(input=>{
  input.addEventListener('click',()=>{
    if(input.checked)setFocus(input.value as TransportFocus,true);
  });
  // Radio groups also change selection with the arrow keys.
  input.addEventListener('change',()=>{
    if(input.checked&&input.value!==document.documentElement.dataset.focus)
      setFocus(input.value as TransportFocus,true);
  });
});
const about=$<HTMLDialogElement>('about-dialog'),shareDialog=$<HTMLDialogElement>('share-dialog');
// Keep native top-layer dialogs outside the responsive map grid. This also
// works on shared landmark pages, where the controls are inserted at runtime.
document.body.append(about,shareDialog);
const aboutTablist=about.querySelector<HTMLElement>('[role="tablist"]')!;
const aboutTabs=[...aboutTablist.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
const aboutPanels=[...about.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
let changelogRequested=false;
function selectAboutTab(tab:HTMLButtonElement) {
  for(const button of aboutTabs){
    const selected=button===tab;
    button.setAttribute('aria-selected',String(selected));
    button.tabIndex=selected?0:-1;
  }
  for(const panel of aboutPanels){
    const selected=panel.getAttribute('aria-labelledby')===tab.id;
    panel.hidden=!selected;
    if(selected)panel.tabIndex=0;
    else panel.removeAttribute('tabindex');
    if(selected&&tab.id==='changelog-tab'&&!changelogRequested){
      changelogRequested=true;
      const status=panel.querySelector<HTMLElement>('[role="status"]')!;
      status.textContent='';
      status.hidden=false;
      void import('./about-changelog').then(module=>module.mountChangelog(panel)).catch(()=>{
        changelogRequested=false;
        status.textContent='The changelog couldn’t load. Reopen this tab to try again.';
        status.hidden=false;
      });
    }
  }
}
for(const tab of aboutTabs)tab.addEventListener('click',()=>selectAboutTab(tab));
aboutTablist.addEventListener('keydown',event=>{
  const current=aboutTabs.findIndex(tab=>tab===event.target);
  if(current<0||event.altKey||event.ctrlKey||event.metaKey)return;
  const last=aboutTabs.length-1;
  let next:number;
  switch(event.key){
    case 'ArrowLeft':next=current===0?last:current-1;break;
    case 'ArrowRight':next=current===last?0:current+1;break;
    case 'Home':next=0;break;
    case 'End':next=last;break;
    default:return;
  }
  event.preventDefault();
  const tab=aboutTabs[next];
  selectAboutTab(tab);
  tab.focus();
});
function openAbout(){
  closeSearch();
  toggleMapSettings(false);
  selectAboutTab(aboutTabs[0]);
  about.showModal();
}
$('about-button').addEventListener('click',openAbout);
for(const d of [about,shareDialog])d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});
function viewURL(view:NonNullable<ReturnType<typeof currentView>>){
  const url=new URL(location.href);
  const selected=inspectedPlace===view.place||landmarkId(url.pathname)===view.place;
  const landmark=!view.focus&&view.place!=='overview'&&
    (selected||(view.place!==places[0].id&&searchIndex.some(entry=>entry.place?.id===view.place)));
  url.pathname=landmark?landmarkPath(view.place):'/';
  url.hash=encodeView(view);
  return url.href;
}
async function share() {
  const view=currentView();
  const link=view ? viewURL(view) : location.href;
  try{await navigator.clipboard.writeText(link);toast('Link copied.');}
  catch{$<HTMLInputElement>('share-link').value=link;shareDialog.showModal();$<HTMLInputElement>('share-link').select();}
}
$('share').addEventListener('click',share);
$('copy-link').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($<HTMLInputElement>('share-link').value);shareDialog.close();toast('Link copied.');}catch{$<HTMLInputElement>('share-link').select();toast('Use Ctrl+C or your device’s Copy command.');}});
window.addEventListener('keydown',e=>{
  if(opening.active)return;
  const target=e.target as HTMLElement;
  if(e.defaultPrevented||about.open||shareDialog.open||target.closest('.service-chooser')||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='Escape'){
    if(controlsHelp.open){controlsHelp.open=false;return;}
    if(detailDialog.open)detailDialog.close();
    closeSearch();
    toggleMapSettings(false);
    return;
  }
  if(target.closest('#map-detail, #featured')&&e.key.startsWith('Arrow'))return;
  if(target.matches('input,textarea,select')||(e.key===' '&&target.closest('button')))return;
  if(!city)return;
  const key=e.key.toLowerCase();
  if(key==='+'||key==='='){e.preventDefault();city.zoom(1.2);}
  if(key==='-'){e.preventDefault();city.zoom(1/1.2);}
  if(key==='r')rotateMap();if(key==='s')void share();
  if(key==='n')resetMapAngle();
  if(key.startsWith('arrow')){e.preventDefault();city.pan(key==='arrowleft'?-1:key==='arrowright'?1:0,key==='arrowup'?-1:key==='arrowdown'?1:0);}
});

function restoreLayers(layers?:Record<string,boolean>) {
  if(!layers)return;
  for(const [layer,enabled]of Object.entries(layers)){
    city?.setLayer(layer,enabled);const input=document.querySelector<HTMLInputElement>(`[data-layer="${layer}"]`);if(input)input.checked=enabled;
  }
}
function restoreView(view:NonNullable<ReturnType<typeof decodeView>>) {
  if(!city)return;
  setTime(view.time as LightingPreference,true);
  setFocus(view.focus??'city');
  city.restore(view);restoreLayers(view.layers);
}
window.addEventListener('hashchange',()=>{
  const view=decodeView(location.hash);
  if(view){opening.skip();restoreView(view);}
});

let starting=false;
async function start() {
  if(starting)return;starting=true;$('retry').hidden=true;$('loading-error').textContent='';
  let filesLoaded=false;
  let graphics:ReturnType<typeof createMapContext>|undefined;
  try {
    const openingView=decodeView(location.hash);
    if(openingView?.focus==='aircraft'||(!openingView?.focus&&openingView?.layers?.flights!==false))
      primeNearbyFlights();
    const load=async <T>(name:string):Promise<T>=>{
      const response=await fetchMap(mapAsset('data/'+name+'.json'),{signal:AbortSignal.timeout(45000)});
      if(!response.ok)throw new Error(`${name}: ${response.status}`);
      return response.json();
    };
    const loading=Promise.all([
      load<Region>('region').then<Region>(unpackRegion),load<TransitData>('transit'),
      import('./city').then(module=>{
        module.City.primeArtwork(openingView?.place??landmarkId(location.pathname));
        return module;
      }),
      import('./terrain').then(module=>module.loadTerrain()),
      load<BuildingManifest>('buildings/manifest').catch(()=>undefined),
      load<Road[]>('road-centerlines').then<Road[]>(unpackPaths).catch(()=>
        import.meta.env.PROD?load<Road[]>('road-fallback').then<Road[]>(unpackPaths):undefined),
      load<Road[]>('road-connectors').then<Road[]>(unpackPaths).catch(()=>[]),
    ]);
    // Start the GPU while the downloads are in flight. Always observe the
    // loading promise, including on browsers that reject WebGL creation.
    const map=$('map');
    const [bundle,context]=await Promise.all([loading,Promise.resolve().then(()=>
      graphics=createMapContext(map.clientWidth,map.clientHeight))]);
    const [data,transit,{City},terrain,surveys,drivable,connectors]=bundle;
    const stationIds=new Set(transit.stations.map(station=>station.id));
    transit.stations.push(...additionalRailStations.filter(station=>!stationIds.has(station.id)));
    filesLoaded=true;
    if(opening.active)await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
    const readyCity=new City(map,data,transit,terrain,surveys,undefined,saveView,[...drivable??data.roads,...connectors],openingView??undefined,context);
    graphics=undefined;
    city=readyCity;
    if(import.meta.env.DEV&&new URLSearchParams(location.search).has('map-regression')) void import('./map-regression-probe')
      .then(({installMapRegressionProbe})=>installMapRegressionProbe(readyCity,id=>{
        const place=searchIndex.find(entry=>entry.place?.id===id)?.place;
        if(place)selectPlace(place);
      }));
    updateLighting(true);
    orientCompass();
    city.onPlaceSelect=selectPlace;
    const artworkStatus=$('artwork-status');
    let statusTimer:number|undefined;
    city.onArtworkStatus=status=>{
      window.clearTimeout(statusTimer);
      artworkStatus.hidden=true;
      if(!status)return;
      statusTimer=window.setTimeout(()=>{
        artworkStatus.textContent=status==='loading'?'Loading 3D detail':'Retrying 3D detail';
        artworkStatus.hidden=false;
      },status==='loading'?700:0);
    };
    city.onPlaceClear=()=>{
      if(!inspectedPlace)return;
      inspectedPlace=undefined;
      if(detailDialog.open)detailDialog.close();
    };
    for(const station of transit.stations)railwayStations.set(station.id.replace(/^rail-/,''),station.name);
    city.onBusStop=stop=>{
      inspectedPlace=undefined;
      inspectedFlight=undefined;
      showMapDetail(stop.name,'TGSRTC · Bus stop','');
      showBoard('Scheduled buses',()=>stop.rows(city!.boardTime));
    };
    city.onBusDetails=showBus;
    city.onTrainSelect=showRailTrain;
    city.onTrainUpdate=train=>{
      if(!inspectedTrain||!detailDialog.open)return;
      if(train?.number===inspectedTrain)showRailTrain(train);
      else if(!train)detailDialog.close();
    };
    city.onAircraftSelect=showAircraft;
    city.onAircraftUpdate=flight=>{
      if(!detailDialog.open||!inspectedFlight)return;
      if(flight?.id===inspectedFlight)showAircraft(flight);
      else if(!flight&&inspectedFlight.startsWith('demo-rgia-'))detailDialog.close();
      else if(!flight)$('map-detail-text').textContent='No recent position report for this aircraft.';
    };
    $<HTMLButtonElement>('shuffle').disabled=false;
    buildSearchIndex(transit);
    const view=decodeView(location.hash);
    const id=landmarkId(location.pathname);
    if(view)restoreView(view);
    else if(id){
      let place=searchIndex.find(entry=>entry.place?.id===id)?.place;
      if(!place){
        // The regional catalog stays lazy for ordinary map visits.
        for(const area of expansions){
          place=(await loadExpansionPlaces(area.id)).find(p=>p.id===id);
          if(place)break;
        }
      }
      selectPlace(place??places[0],true);
    }else selectPlace(places[0],true);
    $('building-credits').hidden=!surveys;
    $('building-height-credits').hidden=!surveys?.withEstimatedHeight;
    $('earth-credits').hidden=!terrain.hasData;
    const introView=opening.active&&!id&&!view?.focus?readyCity.prepareIntroduction():undefined;
    requestAnimationFrame(()=>{
      void opening.reveal(introView);
      void loadMetroTimetable().then(timetable=>{
        if(timetable&&city===readyCity){
          readyCity.setMetroTimetable(timetable);
          if(detailDialog.open&&inspectedPlace)showDepartures(inspectedPlace);
        }
      });
      void loadMetroTimetable('mmts').then(timetable=>{
        if(timetable&&city===readyCity){
          readyCity.setMmtsTimetable(timetable);
          if(detailDialog.open&&inspectedPlace&&stationFocusById.get(inspectedPlace)==='rail')showDepartures(inspectedPlace);
        }
      });
    });
  }catch(error) {
    graphics?.context.getExtension('WEBGL_lose_context')?.loseContext();
    console.error('Small Hyderabad could not start:',error);
    opening.skip();
    city?.dispose();city=undefined;
    const graphicsFailed=error instanceof MapGraphicsError;
    if(graphicsFailed){
      $('loading-error').textContent='The browser couldn’t start WebGL 2 for this map. Try again or restart the browser.';
    }else{
      $('loading-error').textContent=filesLoaded?'The city couldn’t start. Try again or reload the page.'
        :'The map files couldn’t load. Try again or reload the page.';
    }
    const retry=$<HTMLButtonElement>('retry');
    retry.onclick=graphicsFailed?()=>location.reload():start;
    retry.hidden=false;
  }finally{starting=false;}
}
void start();
