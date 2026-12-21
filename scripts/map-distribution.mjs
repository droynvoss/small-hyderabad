import {districtRailways,visibleDistrict} from './district-clearance.mjs';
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
export function mapDistribution(){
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
  const rail=districtRailways(region);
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
    base.buildings=visibleDistrict(base.buildings,base.roads,rail.get(key),references);
    if(metroEdges[key])base.metroEdges=metroEdges[key];
    for(const building of base.buildings)packFootprint(building,references);
    base.roads.forEach(packPath);
    base.parks.forEach(packPath);
    packed[key]=emit(key+'.json.gz',gzipSync(JSON.stringify(base)));
  }
  region.meta.tiles=Object.keys(packed);
  for(const layer of [region.roads,region.water,region.rail,region.parks])layer.forEach(packPath);
  urls['data/region.json']=emit('region.json',Buffer.from(JSON.stringify(region)));

  for(const file of files('public')){
    const path=file.slice('public/'.length);
    if(path==='data/region.json'||/^data\/(?:tiles|buildings)\/-?\d+_-?\d+\.json\.gz$/.test(path))continue;
    const bytes=read(path);
    if(path==='data/road-centerlines.json'||path==='data/road-connectors.json'){
      const roads=JSON.parse(bytes);
      roads.forEach(packPath);
      urls[path]=emit(path,Buffer.from(JSON.stringify(roads)));
    }else if(/^models\/painted\/.*\.glb$/.test(path)){
      urls[path]=emit(path+'.gz',gzipSync(bytes));
    }else if(/^data\/(?:buildings\/manifest\.json|kbr-canopy\/.*\.json|[^/]+\.(?:json|gz))$/.test(path)){
      urls[path]=emit(path,bytes);
    }else output.set(path,bytes);
  }
  return {
    urls,
    plugin:{
      name:'hyderabad-map-distribution',
      generateBundle(){
        for(const [fileName,source] of output)this.emitFile({type:'asset',fileName,source});
      },
      transformIndexHtml(html){
        return html.replace(/href="([^"]*?)data\/(region|terrain|transit)\.json"/g,
          (_,base,name)=>'href="'+base+urls['data/'+name+'.json']+'"');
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
      const rail=districtRailways(region);
      const streets=new Set(region.meta.tiles);
      const tiles=new Set(JSON.parse(readFileSync('public/data/buildings/manifest.json')).tiles);
      server.middlewares.use('/data/buildings',(req,res,next)=>{
        const match=/^\/(-?\d+_-?\d+)\.json\.gz(?:\?|$)/.exec(req.url??'');
        if(req.method!=='GET'||!match||!tiles.has(match[1]))return next();
        const key=match[1];
        const survey=tile('buildings',key);
        const roads=streets.has(key)?tile('tiles',key).roads:[];
        survey.buildings=visibleDistrict(survey.buildings,roads,rail.get(key),references);
        res.setHeader('Content-Type','application/gzip');
        res.end(gzipSync(JSON.stringify(survey),{level:1}));
      });
    },
  };
}
