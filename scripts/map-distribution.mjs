import {districtTraffic} from './district-traffic.mjs';
import {districtBusPaths,districtRailways,visibleDistrict} from './district-clearance.mjs';
import {mapOrigin} from '../src/map-delivery.mjs';
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync} from 'node:fs';
import {basename, join} from 'node:path';
import {gzipSync, gunzipSync} from 'node:zlib';

const uuid=/[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}/gi;
const surveyId=new RegExp('^'+uuid.source+'$','i');
const files=dir=>readdirSync(dir,{recursive:true,withFileTypes:true})
  .filter(entry=>entry.isFile()).map(entry=>join(entry.parentPath,entry.name).replaceAll('\\','/')).sort();

// All footprint corrections, ownership lists, and facade overrides live in
// source, including lazy chunks. Keep every referenced survey identifier.
export function footprintReferences(){
  const ids=new Set();
  for(const path of files('src')){
    if(!/\.(?:[cm]?[jt]s|json)$/.test(path))continue;
    for(const id of readFileSync(path,'utf8').match(uuid)??[])ids.add(id);
  }
  return ids;
}

export function packFootprint(building,references){
  if(building.id?.length===36&&!references.has(building.id)&&surveyId.test(building.id))delete building.id;
  packPath(building);
}

// Most buildings are anonymous, closed rings. Store their first vertex
// relative to the previous compact ring in this tile. A zero height slot
// means no estimate, so an explicit zero stays on the full object path.
export function packBuildings(buildings,references){
  let lastX=0,lastZ=0;
  for(let i=0;i<buildings.length;i++){
    const b=buildings[i];
    packFootprint(b,references);
    const {p,s,h,k,estimatedHeight}=b;
    if(k!=='yes'||h!==0||!Number.isFinite(s)||p.length<8||typeof p[0]!=='number')continue;
    const estimated=estimatedHeight!==undefined;
    if((estimated&&!(estimatedHeight>0))||Object.keys(b).length!==(estimated?5:4))continue;
    let dx=0,dz=0;
    for(let j=2;j<p.length;j+=2){dx+=p[j];dz+=p[j+1];}
    if(dx!==0||dz!==0)continue;
    // [source, estimate, origin dx/dz, ...edge deltas] with implicit closure.
    const packed=new Array(p.length);
    packed[0]=s;packed[1]=estimatedHeight??0;
    packed[2]=p[0]-lastX;packed[3]=p[1]-lastZ;
    lastX=p[0];lastZ=p[1];
    for(let j=2;j<p.length-2;j++)packed[j+2]=p[j];
    buildings[i]=packed;
  }
}

export function packPath(feature){
  const points=feature.p;
  const deltas=[];
  let x=0,z=0;
  for(const point of points){
    const u=Math.round(point[0]*100),v=Math.round(point[1]*100);
    // Leave unusual rings untouched, including higher-precision coordinates.
    if(point.length!==2||u/100!==point[0]||v/100!==point[1])return;
    deltas.push(u-x,v-z);
    x=u;z=v;
  }
  feature.p=deltas;
}

export const tile=(folder,key)=>JSON.parse(gunzipSync(readFileSync('public/data/'+folder+'/'+key+'.json.gz')));

// Run only in Vite builds. The survey files remain the source of truth for
// editing and audits. Emit each payload once, under an immutable content URL.
export function busMargins(region){
  const {classes}=JSON.parse(readFileSync('src/bus-routes.json'));
  const legs=['bus-south','bus-routes'].flatMap(name=>JSON.parse(gunzipSync(readFileSync('src/'+name+'.gz'))).legs);
  return districtBusPaths(legs,classes,region.meta.tileSize);
}

// Keep the published R2 keys stable on both Windows and Linux. Node's
// gzip OS field and Git's line ending conversion otherwise change the hash
// even when the underlying district or model has not changed.
export function mapGzip(data){
  const bytes=gzipSync(data);
  bytes[9]=10; // OS marker in the first published map archive (no header CRC).
  return bytes;
}

export function mapJson(path,bytes){
  const eol=/^data\/(?:kbr-canopy\/|(?:terrain|metro-timetable|mmts-timetable)\.json$)/.test(path)?'\r\n':'\n';
  return Buffer.from(bytes.toString('utf8').replace(/\r?\n/g,eol));
}

export function mapDistribution(mirror){
  const origin=mapOrigin(mirror);
  const output=new Map(),urls={};
  function emit(name,bytes){
    const hash=createHash('sha256').update(bytes).digest('hex').slice(0,16);
    const path='assets/map/'+hash+'-'+basename(name);
    output.set(path,bytes);
    return path;
  }
  const read=path=>readFileSync('public/'+path);
  const json=path=>JSON.parse(read(path));
  const region=json('data/region.json');
  const terrainGrid='data/'+json('data/terrain.json').demUrl;
  const rail=districtRailways(region),bus=busMargins(region);
  const survey=json('data/buildings/manifest.json');
  if(survey.tileSize!==region.meta.tileSize||region.meta.tileFormat!=='gzip')throw Error('Incompatible map grids');
  // Keep metro corrections in the same request as the buildings they trim.
  const metroEdges=JSON.parse(readFileSync('src/metro-clearance.json','utf8'));
  const references=footprintReferences();
  const streets=new Set(region.meta.tiles),buildings=new Set(survey.tiles);
  const packed=region.meta.packedTiles={};
  for(const key of new Set([...streets,...buildings])){
    const base=streets.has(key)?tile('tiles',key):{roads:[],parks:[],buildings:[]};
    if(buildings.has(key))base.buildings=tile('buildings',key).buildings;
    base.buildings=visibleDistrict(base.buildings,base.roads,rail.get(key),references,undefined,bus.get(key),key);
    if(metroEdges[key])base.metroEdges=metroEdges[key];
    packBuildings(base.buildings,references);
    base.traffic=districtTraffic(base.roads,key,region.meta.tileSize);
    base.roads.forEach(packPath);
    base.parks.forEach(packPath);
    packed[key]=emit(key+'.json.gz',mapGzip(JSON.stringify(base)));
  }
  region.meta.tiles=Object.keys(packed);
  // The opening map already fetches this versioned R2 asset. Share the
  // low-detail plans with expansions without shipping a second JS copy.
  region.landmarkPlans=JSON.parse(readFileSync('src/landmark-previews.json','utf8'));
  for(const layer of [region.roads,region.water,region.rail,region.parks])layer.forEach(packPath);
  // Only secondary airfields still use the legacy network on a normal
  // load. Keep the other paths available for a failed centreline download.
  const secondary=road=>road.k==='runway'||road.k==='taxiway';
  urls['data/road-fallback.json']=emit('road-fallback.json',
    Buffer.from(JSON.stringify(region.roads.filter(road=>!secondary(road)))));
  region.roads=region.roads.filter(secondary);
  urls['data/region.json']=emit('region.json',Buffer.from(JSON.stringify(region)));

  for(const file of files('public')){
    const path=file.slice('public/'.length);
    if(path==='data/region.json'||/^data\/(?:tiles|buildings)\/-?\d+_-?\d+\.json\.gz$/.test(path))continue;
    const bytes=read(path);
    if(path==='data/transit.json'){
      // Reuse the content-addressed transit payload. No extra startup request.
      const transit=JSON.parse(bytes);
      transit.airport.corridors=JSON.parse(readFileSync('src/flight-corridors.json','utf8'));
      urls[path]=emit(path,Buffer.from(JSON.stringify(transit)));
    }else if(path==='data/road-centerlines.json'||path==='data/road-connectors.json'){
      const roads=JSON.parse(bytes);
      roads.forEach(packPath);
      urls[path]=emit(path,Buffer.from(JSON.stringify(roads)));
    }else if(/^models\/painted\/.*\.glb$/.test(path)){
      urls[path]=emit(path+'.gz',mapGzip(bytes));
    }else if(/^data\/(?:buildings\/manifest\.json|kbr-canopy\/.*\.json|[^/]+\.(?:json|gz))$/.test(path)){
      urls[path]=emit(path,path.endsWith('.json')?mapJson(path,bytes):bytes);
    }else output.set(path,bytes);
  }
  return {
    origin,urls,
    plugin:{
      name:'hyderabad-map-distribution',
      generateBundle(){
        for(const [fileName,source] of output)this.emitFile({type:'asset',fileName,source});
      },
      transformIndexHtml(html){
        return html.replace(/<link\b[^>]*href="([^"]*?)data\/(region|terrain|transit)\.json"[^>]*>/g,
          (tag,base,name)=>{
            const link=path=>tag.replace(base+'data/'+name+'.json',(origin?origin+'/':base)+urls[path]);
            const preload=link('data/'+name+'.json');
            // Start elevation alongside its metadata with identical CORS and cache keys.
            return name==='terrain'&&urls[terrainGrid]?preload+'\n    '+link(terrainGrid):preload;
          });
      },
    },
  };
}

// Serve the same district footprints in development, without putting
// the survey or any additional clearance code on the browser's hot path.
export function surveyDevPlugin(){
  return {
    name:'hyderabad-district-survey',
    apply:'serve',
    configureServer(server){
      const references=footprintReferences();
      const region=JSON.parse(readFileSync('public/data/region.json'));
      const rail=districtRailways(region),bus=busMargins(region);
      const streets=new Set(region.meta.tiles);
      const tiles=new Set(JSON.parse(readFileSync('public/data/buildings/manifest.json')).tiles);
      server.middlewares.use('/data/tiles',(req,res,next)=>{
        const key=/^\/(-?\d+_-?\d+)\.json\.gz(?:\?|$)/.exec(req.url??'')?.[1];
        if(req.method!=='GET'||!streets.has(key))return next();
        const base=tile('tiles',key);
        base.traffic=districtTraffic(base.roads,key,region.meta.tileSize);
        res.setHeader('Content-Type','application/gzip');
        res.end(gzipSync(JSON.stringify(base),{level:1}));
      });
      server.middlewares.use('/data/buildings',(req,res,next)=>{
        const match=/^\/(-?\d+_-?\d+)\.json\.gz(?:\?|$)/.exec(req.url??'');
        if(req.method!=='GET'||!match||!tiles.has(match[1]))return next();
        const key=match[1];
        const survey=tile('buildings',key);
        const roads=streets.has(key)?tile('tiles',key).roads:[];
        survey.buildings=visibleDistrict(survey.buildings,roads,rail.get(key),references,undefined,bus.get(key),key);
        res.setHeader('Content-Type','application/gzip');
        res.end(gzipSync(JSON.stringify(survey),{level:1}));
      });
    },
  };
}
