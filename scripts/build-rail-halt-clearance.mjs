// Regenerate after editing platform geometry or the stopping-line survey.
// Use the actual two platform faces rather than the search pin or roof bounds.
import {createServer} from 'vite';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},
  server:{middlewareMode:true,hmr:false,ws:false,watch:null}});
const path='src/rail-halt-clearance.json';
const transit=JSON.parse(readFileSync('public/data/transit.json'));
const decks={};
const round=n=>Math.round(n*1000)/1000;
try {
  const {localRailSites}=await server.ssrLoadModule('/src/rail-station-sites.ts');
  const {createRailStation}=await server.ssrLoadModule('/src/rail-station-models.ts');
  for(const site of localRailSites(transit)){
    const {platformEdges}=createRailStation(site,()=>0,[]).userData;
    const strips=[];
    const center=([x,,z],[a,,b])=>[round((x+a)/2),round((z+b)/2)];
    let prev;
    for(let i=0;i<platformEdges.length;i+=2){
      const l=platformEdges[i],r=platformEdges[i+1];
      const width=round(Math.hypot(l.a[0]-r.a[0],l.a[2]-r.a[2]));
      if(!prev||prev!==l.a){
        strips.push([width,center(l.a,r.a)]);
      }
      const line=strips.at(-1);
      const [x,z]=center(l.b,r.b);
      // Coalesce collinear panels, preserving the bends.
      if(line.length>=3){
        const [u,v]=line.at(-2),[a,b]=line.at(-1);
        if(Math.abs((x-u)*(b-v)-(z-v)*(a-u))<.0015*Math.hypot(x-u,z-v))line.pop();
      }
      line.push([x,z]);
      prev=l.b;
    }
    if(strips.length)decks[site.id]=strips;
  }
}finally{await server.close();}
const data=JSON.stringify(decks)+'\n';
if(process.argv.includes('--check'))assert.equal(readFileSync(path,'utf8'),data);
else writeFileSync(path,data);
console.log('Platform clearance for',Object.keys(decks).length,'stations');
