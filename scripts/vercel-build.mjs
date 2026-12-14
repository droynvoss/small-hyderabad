import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const environment=process.env.VERCEL_ENV;
const key=process.env.CONVEX_DEPLOY_KEY?.trim();

function run(command,args){
  const result=spawnSync(command,args,{stdio:'inherit',shell:process.platform==='win32'&&command==='npm'});
  if(result.error)throw result.error;
  process.exitCode=result.status??1;
}

if(!key){
  run('npm',['run','build']);
}else{
  const expected=environment==='preview'?'preview:':environment==='production'?'prod:':undefined;
  if(!expected||!key.startsWith(expected)){
    throw new Error('The Convex deploy key must match this Vercel environment.');
  }
  const cli=fileURLToPath(new URL('../node_modules/convex/bin/main.js',import.meta.url));
  const seed=environment==='preview'?['--preview-run','releaseSetup:seed']:[];
  run(process.execPath,[cli,'deploy','--typecheck','enable','--cmd','npm run build','--cmd-url-env-var-name','VITE_CONVEX_URL',...seed]);
}
