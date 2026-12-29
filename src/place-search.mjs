import { isWasteFacility } from './site-prominence.mjs';

export const normalizePlaceName = text => text.toLowerCase().normalize('NFD')
  .replace(/\bst\.(?=\s|$)/g,'st')
  .replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/[,·–—-]/g,' ').replace(/\s+/g,' ').trim();

// Prefer the mapped station kind at shared terminals such as MGBS.
export function placeResultIcon({name,category,place},stationKind) {
  if(stationKind==='metro')return 'tram';
  if(stationKind==='rail')return 'train';
  if(category==='Street')return 'map-pin';
  const id=place?.id??'';
  const label=name+' '+category;
  if(id.startsWith('metro-')||/\bmetro (?:rail )?(?:station|depot|yard|workshop|train wash)\b/i.test(label))return 'tram';
  if(/\bbus ?(?:stations?|stops?|stands?|terminals?|depots?|bays?)\b|\b(?:tgsrtc|tsrtc|apsrtc)\b.*\b(?:depot|workshop)\b|\b(?:city|intercity) buses\b/i.test(label))return 'bus';
  if(id.startsWith('rail-')||/\brail freight\b/i.test(category)||/\b(?:railways?|rail|mmts|train|carriage|loco|emu|memu) (?:car )?(?:station|depot|yard|workshop|shed)\b/i.test(label))return 'train';
  return 'map-pin';
}

const neighbourhoodGuides = new Map([
  ['miyapur', ['metro-miyapur','miyapur-metro-rail-depot','mrwa-park-miyapur','primark-inspira','gsm-mall']],
  ['kukatpally', ['metro-kukatpally','lakeshore-mall-kukatpally','nexus-hyderabad','lulu-mall-hyderabad','lodha-bellezza','malaysian-township','indis-one-city','kukatpally-court-complex']],
  ['kphb colony', ['metro-kphb-colony','lulu-mall-hyderabad','nexus-hyderabad','lodha-bellezza','lodha-meridian','indis-one-city','indu-fortune-fields']],
  ['punjagutta', ['metro-panjagutta','next-galleria-mall-punjagutta','mpm-timesquare-punjagutta','nizamia-observatory','hyderabad-central-panjagutta','nizams-institute-of-medical-sciences']],
  ['jubilee hills', ['kbr-national-park','jubilee-hills-international-centre','peddamma-temple','annapurna-studios','apollo-health-city-jubilee-hills','metro-jubilee-hills-checkpost']],
  ['banjara hills', ['kbr-national-park','gvk-one-mall','jalagam-vengal-rao-park','shri-jagannath-temple','lotus-pond','park-hyatt-hyderabad']],
  ['hitec city', ['metro-hitec-city','rail-hitec-city','cyber-towers','shilparamam-madhapur','shilpakala-vedika','cyber-gateway','medicover-hitec-city']],
]);
const neighbourhoodAliases = new Map([
  ...['hitec','hitech','hi tech','hi tech city','hitech city'].map(name=>[name,'hitec city']),
  ['kphb','kphb colony'],
  ['panjagutta','punjagutta'],['panjaguta','punjagutta'],
]);

// Keep map-only exhibits addressable for selection and shared links.
// Catalog fallbacks carry a display name but no landmark ID.
function mapOnly(result,name){
  return result.place?.id==='grounded-kingfisher-atr-72'||name==='grounded kingfisher atr 72';
}

// Rows are immutable once appended. Keep the normalized fields across
// keystrokes without retaining discarded result objects.
const searchTerms=new WeakMap();
function termsFor(result){
  let terms=searchTerms.get(result);
  if(!terms){
    const name=normalizePlaceName(result.name),category=normalizePlaceName(result.category);
    const full=name+' '+category;
    terms={name,category,full,stationLabel:category.endsWith(' station')?full:'',
      aliases:result.place?.aliases?.map(normalizePlaceName)??[]};
    searchTerms.set(result,terms);
  }
  return terms;
}

export function rankPlaceResults(index,query,limit=8,featured,loadFallback) {
  const typed=normalizePlaceName(query), area=neighbourhoodAliases.get(typed)??typed;
  if(!typed)return [];
  const guide=neighbourhoodGuides.get(area);
  const byId=guide?new Map(guide.map((id,i)=>[id,i])):undefined;
  // Keep general airport searches navigable even when a tenant is featured.
  const airports=typed==='airport'?['airport','begumpet-airport','hakimpet-airfield']:
    typed==='rgia'||typed==='hyd'?['airport']:typed==='bpm'?['begumpet-airport']:undefined;
  const priority=id=>airports.indexOf(id)+1||4;
  const matches=[];
  for(const result of index){
    const {name,category,stationLabel,aliases,full}=termsFor(result);
    if(mapOnly(result,name))continue;
    if(guide){
      const id=result.place?.id;
      const priority=byId.get(id);
      if(name===area&&category==='neighbourhood')matches.push({result,rank:0});
      else if(priority!==undefined)matches.push({result,rank:priority+(featured?2:1)});
      else if(featured?.has(id)&&full.includes(area))matches.push({result,rank:8});
      continue;
    }
    const rank=name===typed?(category==='neighbourhood'?-1:result.place?0:2):stationLabel===typed?0:aliases.includes(typed)?1:
      name.startsWith(typed)?(category==='neighbourhood'?2.5:stationLabel?2.75:3):
      stationLabel.startsWith(typed)?3.5:aliases.some(alias=>alias.startsWith(typed))?4:
      name.includes(typed)?5:aliases.some(alias=>alias.includes(typed))?6:
      full.includes(typed)?7:Infinity;
    if(Number.isFinite(rank))matches.push({result,rank});
  }
  // Let ordinary catalog results precede transfer yards even when local
  // matches already fill the list. Keep remote token matches intact.
  const deferred=({result,rank})=>rank>1&&isWasteFacility(result.name);
  if(loadFallback&&(matches.length<limit||matches.some(deferred))){
    for(const result of loadFallback())if(!mapOnly(result,normalizePlaceName(result.name)))matches.push({result,rank:9});
  }
  return matches.sort((a,b)=>{
    if(airports){
      const order=priority(a.result.place?.id)-priority(b.result.place?.id);
      if(order)return order;
    }
    const exact=Number(b.rank<=1)-Number(a.rank<=1);
    const promoted=featured?Number(featured.has(b.result.place?.id))-Number(featured.has(a.result.place?.id)):0;
    // A featured substring must not crowd a matching name or alias out of
    // the short list. Area guides have their own ranks, unrelated to prefixes.
    const prefix=guide?0:Number(b.rank<4)-Number(a.rank<4)||Number(b.rank===4)-Number(a.rank===4);
    return exact||Number(deferred(a))-Number(deferred(b))||prefix||promoted||a.rank-b.rank||Number(!a.result.place)-Number(!b.result.place);
  })
    .slice(0,limit).map(({result})=>result);
}
