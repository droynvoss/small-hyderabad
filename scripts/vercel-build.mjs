import {readFileSync,writeFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {digest} from '../src/release-publication.mjs';
import {siteUrl} from './site-metadata.mjs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {publishMap,uploadConfig} from './publish-map.mjs';

const upload=uploadConfig(process.env);
// Keep the uploader credentials out of the Vite and Convex child processes.
delete process.env.R2_ACCESS_KEY_ID;
delete process.env.R2_SECRET_ACCESS_KEY;
const cli=fileURLToPath(new URL('../node_modules/convex/bin/main.js',import.meta.url));
const environment=process.env.VERCEL_ENV;
const key=process.env.CONVEX_DEPLOY_KEY?.trim();

function run(command,args){
  const result=spawnSync(command,args,{stdio:'inherit',shell:process.platform==='win32'&&command==='npm'});
  if(result.error)throw result.error;
  if(result.status!==0)throw Error('Build step failed with status '+result.status);
}

if(!key){
  run('npm',['run','build']);
}else{
  const expected=environment==='preview'?'preview:':environment==='production'?'prod:':undefined;
  if(!expected||!key.startsWith(expected)){
    throw new Error('The Convex deploy key must match this Vercel environment.');
  }
  if(environment==='production'&&siteUrl(process.env)!=='https://smallhyd.com/'){
    throw Error('The production domain must match the Convex release check.');
  }
  const seed=environment==='preview'?['--preview-run','releaseSetup:seed']:[];
  run(process.execPath,[cli,'deploy','--typecheck','enable','--cmd','npm run build','--cmd-url-env-var-name','VITE_CONVEX_URL',...seed]);
}

// Finish publishing assets before registering a production release.
if(upload){
  const site=environment==='preview'&&process.env.VERCEL_URL
    ? 'https://'+process.env.VERCEL_URL : siteUrl(process.env).slice(0,-1);
  await publishMap(upload,site);
}else if(process.env.MAP_ASSET_ORIGIN){
  console.log('R2 map: automatic uploads disabled for this build');
}

if(key&&environment==='production'){
  const data=['public/data/changelog.json','src/featured-landmarks.json','public/data/search.json'];
  const revision=await digest(data.map(path=>JSON.parse(readFileSync(path,'utf8'))));
  const release=randomUUID()+'.'+revision;
  writeFileSync('dist/release.txt',release);
  run(process.execPath,[cli,'run','releaseSetup:publishWhenLive',JSON.stringify({release})]);
}
