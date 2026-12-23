// Public read-only check. No R2 credentials or Vercel environment required.
import { createHash } from 'node:crypto';
import { readdirSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { mapOrigin } from '../src/map-delivery.mjs';

const {values, positionals} = parseArgs({
  options: {all:{type:'boolean'}, site:{type:'string', default:'https://smallhyd.com'}},
  allowPositionals:true,
});
if (positionals.length!==1 || !positionals[0].trim() || !values.site.trim())
  throw Error('Usage: node scripts/check-map-mirror.mjs https://assets.smallhyd.com [--site https://smallhyd.com] [--all]');
const host=mapOrigin(positionals[0]);
const site=mapOrigin(values.site);
const files=readdirSync('dist/assets/map');
const json=files.find(f=>f.endsWith('-region.json'));
const tile=files.find(f=>/--?\d+_-?\d+\.json\.gz$/.test(f));
if(!json || !tile || !files.every(f=>/^[a-f0-9]{16}-[\w.-]+$/.test(f)))
  throw Error('Expected a production build in dist/assets/map. Run npm run build first.');

let uncached=0;
async function check(file){
  const url=host+'/assets/map/'+file;
  const response=await fetch(url,{headers:{Origin:site},redirect:'error',signal:AbortSignal.timeout(20000)});
  if(response.status!==200)throw Error(url+' returned HTTP '+response.status);
  const allowed=response.headers.get('access-control-allow-origin');
  if(allowed!==site && allowed!=='*')throw Error('Check the R2 CORS policy for '+site+' on '+url);
  const body=await response.arrayBuffer();
  const hash=createHash('sha256').update(new Uint8Array(body)).digest('hex').slice(0,16);
  if(hash!==file.slice(0,16))throw Error('Unexpected bytes for '+url+'. Check for HTML fallbacks or transformed .gz files.');
  const cache=response.headers.get('cache-control')??'';
  if(!/\bimmutable\b/i.test(cache) || !/\bmax-age=31536000\b/i.test(cache))uncached++;
}

// Check two formats before spending read operations on the entire build.
await check(json);
await check(tile);
if(values.all){
  const queue=files.filter(file=>file!==json && file!==tile);
  await Promise.all(Array.from({length:4},async()=>{
    while(queue.length)await check(queue.pop());
  }));
}
console.log('Verified',values.all?files.length:2,'map files and browser access for',site);
if(uncached)console.warn(uncached,'response(s) missing the recommended one-year immutable browser cache policy.');
