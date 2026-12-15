import {createServer} from 'vite';
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {siteUrl} from './site-metadata.mjs';
import {cardRenderer} from './landmark-cards.mjs';
import {landmarkPath} from '../src/landmark-links.mjs';

async function catalog(){
  const server=await createServer({configFile:false,server:{middlewareMode:true,ws:false,watch:null},logLevel:'silent'});
  try{
    const {places,stationPlace}=await server.ssrLoadModule('/src/places.ts');
    const {additionalRailStations}=await server.ssrLoadModule('/src/rail-station-sites.ts');
    const {expansions,loadExpansionPlaces}=await server.ssrLoadModule('/src/map-expansions.ts');
    const {stations,routes}=JSON.parse(readFileSync('public/data/transit.json'));
    const result=new Map();
    for(const place of [...places,...(await Promise.all(expansions.map(area=>loadExpansionPlaces(area.id)))).flat()]){
      if(place.name&&place.id!=='overview')result.set(place.id,place);
    }
    for(const station of [...stations,...additionalRailStations]){
      if(!station.offMap&&!result.has(station.id))result.set(station.id,stationPlace(station,routes));
    }
    return result;
  }finally{await server.close();}
}

const hash=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,12);

// Keep the loader and crawler metadata inline, but store the identical map
// controls and dialogs once. Module scripts run in document order after parsing.
function landmarkTemplate(index){
  const entry=index.indexOf('<script type="module"');
  const controls=index.indexOf('<div class="search-dock">');
  const loader=index.indexOf('<div id="loading"');
  const dialogs=index.indexOf('<div id="toast"');
  const end=index.indexOf('</main>');
  if(!(entry>=0&&entry<controls&&controls<loader&&loader<dialogs&&dialogs<end))
    throw Error('Landmark layout no longer matches the map page');
  const shell=`const loader=document.getElementById('loading');
loader.insertAdjacentHTML('beforebegin',${JSON.stringify(index.slice(controls,loader))});
loader.insertAdjacentHTML('afterend',${JSON.stringify(index.slice(dialogs,end))});`;
  const file='/assets/place-controls-'+hash(shell)+'.js';
  writeFileSync('dist'+file,shell);
  return index.slice(0,entry)+'<script type="module" src="'+file+'"></script>\n    '+
    index.slice(entry,controls)+index.slice(loader,dialogs)+index.slice(end);
}

const html=landmarkTemplate(readFileSync('dist/index.html','utf8'));
const previewBuild=process.env.VERCEL_ENV==='preview';
const root=siteUrl(process.env);
const homeImage=new URL(html.match(/property="og:image" content="([^"]+)"/)[1]);
const escapeText=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function page(place,url,card){
  const photo=card?.url??homeImage.href;
  const title=place.name+' | Small Hyderabad';
  const description=place.fact||place.description||'Explore '+place.name+' on the interactive 3D map of Hyderabad.';
  const tags={description,'og:title':title,'og:url':url,'og:description':description,
    'twitter:title':title,'twitter:description':description};
  if(card)Object.assign(tags,{'og:image':photo,'og:image:width':card.width,'og:image:height':card.height,
    'og:image:alt':card.alt,'twitter:image':photo,'twitter:image:alt':card.alt});
  const schema={'@context':'https://schema.org','@type':'WebPage',name:title,url,image:photo,description,
    mainEntity:{'@type':'Place',name:place.name,geo:{'@type':'GeoCoordinates',latitude:place.lat,longitude:place.lon}}};
  return html.replace(/<title>.*?<\/title>/,()=>'<title>'+escapeText(title)+'</title>')
    .replace(/<link rel="canonical" href="[^"]*"/,()=>'<link rel="canonical" href="'+url+'"')
    .replace(/(<meta (?:property|name)="([^"]+)" content=")[^"]*"/g,(match,before,key)=>
      Object.hasOwn(tags,key)?before+escapeText(String(tags[key]))+'"':match)
    .replace(/<script type="application\/ld\+json">.*?<\/script>/,()=>
      '<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>');
}

const places=await catalog(),render=await cardRenderer();
const urls=[];
let size=0;
// Process nearby sites together for the terrain and building tile cache.
const byLocation=[...places].sort(([,a],[,b])=>Math.floor(a.lon*53)-Math.floor(b.lon*53)||a.lat-b.lat);
for(const [id,place] of byLocation){
  const path=landmarkPath(id);
  if(path==='/')throw Error('Invalid landmark ID '+id);
  const preview='public/place-previews/'+id+'.webp';
  const model=existsSync(preview);
  const url=new URL(path,root).href;
  // Preview deployments still exercise model cards and every deep link.
  // Reuse the noindex preview's own home artwork for ordinary map locations.
  let card;
  if(model||!previewBuild){
    const {bytes,width,height}=await render(place,model?preview:undefined);
    const image='/social/'+id+'.jpg';
    writeFileSync('dist'+image,bytes);
    size+=bytes.length;
    card={width,height,url:homeImage.origin+image+'?v='+hash(bytes),
      alt:model?'3D view of '+place.name:'Location of '+place.name+' in Hyderabad'};
  }
  mkdirSync('dist'+path,{recursive:true});
  writeFileSync('dist'+path+'index.html',page(place,url,card));
  urls.push('  <url><loc>'+url+'</loc></url>');
}
const sitemap='dist/sitemap.xml';
writeFileSync(sitemap,readFileSync(sitemap,'utf8').replace('</urlset>',urls.join('\n')+'\n</urlset>'));
console.log('Published '+places.size+' static landmark pages and '+(size/1e6).toFixed(1)+' MB of social images.');
