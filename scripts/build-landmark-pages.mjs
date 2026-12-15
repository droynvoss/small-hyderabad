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

const html=readFileSync('dist/index.html','utf8');
const root=siteUrl(process.env);
const imageHost=new URL(html.match(/property="og:image" content="([^"]+)"/)[1]).origin;
const escapeText=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function page(place,url,photo,alt){
  const title=place.name+' | Small Hyderabad';
  const description=place.fact||place.description||'Explore '+place.name+' on the interactive 3D map of Hyderabad.';
  const tags={description,'og:title':title,'og:url':url,'og:image':photo,'og:image:width':'1200','og:image:height':'630',
    'og:image:alt':alt,'og:description':description,'twitter:title':title,'twitter:description':description,'twitter:image':photo,'twitter:image:alt':alt};
  const schema={'@context':'https://schema.org','@type':'WebPage',name:title,url,image:photo,description,
    mainEntity:{'@type':'Place',name:place.name,geo:{'@type':'GeoCoordinates',latitude:place.lat,longitude:place.lon}}};
  return html.replace(/<title>.*?<\/title>/,()=>'<title>'+escapeText(title)+'</title>')
    .replace(/<link rel="canonical" href="[^"]*"/,()=>'<link rel="canonical" href="'+url+'"')
    .replace(/(<meta (?:property|name)="([^"]+)" content=")[^"]*"/g,(match,before,key)=>
      Object.hasOwn(tags,key)?before+escapeText(tags[key])+'"':match)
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
  const bytes=await render(place,model?preview:undefined);
  const revision=createHash('sha256').update(bytes).digest('hex').slice(0,12);
  const image='/social/'+id+'.jpg';
  const url=new URL(path,root).href;
  mkdirSync('dist'+path,{recursive:true});
  writeFileSync('dist'+image,bytes);
  writeFileSync('dist'+path+'index.html',page(place,url,imageHost+image+'?v='+revision,
    model?'3D view of '+place.name:'Location of '+place.name+' in Hyderabad'));
  urls.push('  <url><loc>'+url+'</loc></url>');
  size+=bytes.length;
}
const sitemap='dist/sitemap.xml';
writeFileSync(sitemap,readFileSync(sitemap,'utf8').replace('</urlset>',urls.join('\n')+'\n</urlset>'));
console.log('Published '+places.size+' static landmark pages and '+(size/1e6).toFixed(1)+' MB of social images.');
