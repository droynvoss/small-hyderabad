import {createHash} from 'node:crypto';
import {readdirSync} from 'node:fs';

export function mapFiles(directory) {
  const files = readdirSync(directory, {withFileTypes:true});
  if (!files.every(f=>f.isFile() && /^[a-f0-9]{16}-[\w.-]+\.(json|gz)$/.test(f.name)))
    throw Error('Unexpected file in '+directory);
  const names = files.map(f=>f.name);
  const region = names.find(f=>f.endsWith('-region.json'));
  const tile = names.find(f=>/--?\d+_-?\d+\.json\.gz$/.test(f));
  if (!region || !tile) throw Error('Expected a production map build in '+directory);
  return {names, samples:[region,tile]};
}

export function checkHash(file, bytes) {
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0,16);
  if (hash !== file.slice(0,16)) throw Error('Unexpected bytes for '+file);
}

export async function checkMapFile(host, site, file) {
  const url = host+'/assets/map/'+file;
  const response = await fetch(url,{headers:{Origin:site},redirect:'error',signal:AbortSignal.timeout(20000)});
  if (response.status !== 200) throw Error(url+' returned HTTP '+response.status);
  const allowed = response.headers.get('access-control-allow-origin');
  if (allowed !== site && allowed !== '*') throw Error('Check the R2 CORS policy for '+site+' on '+url);
  checkHash(file, new Uint8Array(await response.arrayBuffer()));
  const cache = response.headers.get('cache-control') ?? '';
  return /\bimmutable\b/i.test(cache) && /\bmax-age=31536000\b/i.test(cache);
}

export async function eachFile(files, task) {
  const queue = files.values();
  await Promise.all(Array.from({length:4}, async()=>{
    for (const file of queue) await task(file);
  }));
}
