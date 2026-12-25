import {after} from 'node:test';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';

// Node runs each test file in its own process. Reuse the transform cache
// within that file and stop Vite once, even if an assertion fails.
let server;
after(async()=>{if(server)await (await server).close();});

export async function loadSource(name){
  server??=createServer({
    root:fileURLToPath(new URL('../',import.meta.url)),
    configFile:false,optimizeDeps:{noDiscovery:true},
    server:{middlewareMode:true,hmr:false,ws:false,watch:null},
  });
  return (await server).ssrLoadModule('/src/'+name+(name.endsWith('.mjs')?'':'.ts'));
}
