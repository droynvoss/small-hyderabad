// Public read-only check. No R2 credentials or Vercel environment required.
import {checkMapFile,eachFile,mapFiles} from './map-mirror.mjs';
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
const {names,samples}=mapFiles('dist/assets/map');

let uncached=0;
async function check(file){
  if(!await checkMapFile(host,site,file))uncached++;
}

// Check two formats before spending read operations on the entire build.
for(const file of samples)await check(file);
if(values.all)await eachFile(names.filter(file=>!samples.includes(file)),check);
console.log('Verified',values.all?names.length:samples.length,'map files and browser access for',site);
if(uncached)console.warn(uncached,'response(s) missing the recommended one-year immutable browser cache policy.');
