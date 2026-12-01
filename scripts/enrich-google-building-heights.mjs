/** Optional Overture height estimates from Google Research's openly licensed 2023 model.
 * Development dependencies: geotiff@2, proj4. No Google Maps Platform credentials.
 * Run after fetch-overture-buildings.py. TOOL_MODULE_DIR can point to an ignored npm directory.
 */
import { createRequire } from 'node:module';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { pointInPolygon, unproject } from '../src/geo.mjs';

const load = createRequire(process.env.TOOL_MODULE_DIR
  ? resolve(process.env.TOOL_MODULE_DIR, 'package.json')
  : import.meta.url);
const { fromUrl } = load('geotiff');
const proj4 = load('proj4');
const sourceUrl = 'https://storage.googleapis.com/open-buildings-temporal-data/v1/manifests/3b_EPSG_32644_2023_06_30.json';
const catalogUrl = 'https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_Research_open-buildings-temporal_v1';
const directory = new URL('../public/data/buildings/', import.meta.url);
const cache = new URL('../.cache/height/', import.meta.url);
const generated = new URL('./updated-buildings/',cache);
const resolution = process.argv.includes('--8m') ? 8 : 4;
const minimumPresence = .45;
const columns = ['building_height','building_presence'];

await mkdir(cache, { recursive:true });
await mkdir(generated, { recursive:true });

async function readSource() {
  const cachedManifest = new URL('./height-source.json',cache);
  try { return JSON.parse(await readFile(cachedManifest,'utf8')); }
  catch(error) {
    if(error.code !== 'ENOENT')throw error;
    const result = await fetch(sourceUrl, {signal:AbortSignal.timeout(25000)});
    if(!result.ok)throw new Error(`Google Research manifest ${result.status}`);
    const data = await result.json();
    await writeFile(cachedManifest,JSON.stringify(data));
    return data;
  }
}

const source = await readSource();
const data = JSON.parse(await readFile(new URL('../public/data/region.json',import.meta.url),'utf8'));
const footprintManifest = JSON.parse(await readFile(new URL('manifest.json',directory),'utf8'));
const utm = proj4('EPSG:4326','+proj=utm +zone=44 +datum=WGS84 +units=m +no_defs +type=crs');
const ring = data.boundary.map(([x,z])=>utm.forward(unproject(x,z)));
const east = ring.map(point=>point[0]), north = ring.map(point=>point[1]);
const area = [Math.min(...east),Math.min(...north),Math.max(...east),Math.max(...north)];

const selected = source.tilesets[0].sources.flatMap((record,index)=>{
  const { affineTransform:transform, dimensions:{ width,height } } = record;
  const x0 = transform.translateX, y1 = transform.translateY;
  const x1 = x0 + width*transform.scaleX, y0 = y1 + height*transform.scaleY;
  return x0<area[2]&&x1>area[0]&&y0<area[3]&&y1>area[1] ? [{
    id:index, bounds:[x0,y0,x1,y1], url:(source.uriPrefix+record.uris[0]).replace('gs://','https://storage.googleapis.com/'),
  }] : [];
});

const bands = columns.map(id=>{
  const match = source.bands.find(band=>band.id===id);
  if(!match || !Number.isInteger(match.tilesetBandIndex)) throw new Error(`Missing Google Research band ${id}`);
  return match.tilesetBandIndex;
});

async function loadGrid(tile, sampleResolution) {
  const stem = `${tile.id}-${sampleResolution}m`;
  const settings = new URL(`${stem}.json`,cache);
  const pixels = new URL(`${stem}.bin`,cache);
  try {
    const [grid,binary] = await Promise.all([readFile(settings,'utf8'),readFile(pixels)]);
    const descriptor = JSON.parse(grid);
    if(binary.length !== descriptor.width*descriptor.height*2)throw new Error(`Bad cached grid ${tile.id}`);
    return {...descriptor,values:asShorts(binary)};
  } catch(error) {
    if(error.code !== 'ENOENT')throw error;
  }

  const tiff = await fromUrl(tile.url,{allowFullFile:false,blockSize:131072,cacheSize:64});
  const imageCount = await tiff.getImageCount();
  const [x0,y0,x1,y1] = tile.bounds;
  let image;
  for (let index=0; index<imageCount; index++) {
    const candidate=await tiff.getImage(index);
    const scale=(x1-x0)/candidate.getWidth();
    if(scale<=sampleResolution*1.01 && (!image || candidate.getWidth()<image.getWidth()))image=candidate;
  }
  if(!image)throw new Error(`No suitable height raster overview for tile ${tile.id}`);

  const sx=(x1-x0)/image.getWidth(), sy=(y1-y0)/image.getHeight();
  const left=Math.max(0,Math.floor((area[0]-x0)/sx));
  const top=Math.max(0,Math.floor((y1-area[3])/sy));
  const right=Math.min(image.getWidth(),Math.ceil((area[2]-x0)/sx));
  const bottom=Math.min(image.getHeight(),Math.ceil((y1-area[1])/sy));
  const width = right-left, height=bottom-top;
  if(width<1 || height<1)throw new Error(`No local height sample window for tile ${tile.id}`);

  const [estimated,presence] = await image.readRasters({
    window:[left,top,right,bottom], samples:bands,
    signal:AbortSignal.timeout(150000),
  });
  const values=new Uint16Array(width*height);
  for(let index=0;index<values.length;index++){
    const height=estimated[index];
    if(presence[index]>=minimumPresence && height>=1 && height<=100)values[index]=Math.round(height*10);
  }
  const descriptor={x:x0+left*sx,y:y1-top*sy,sx,sy,width,height};
  await writeFile(pixels,Buffer.from(values.buffer));
  await writeFile(settings,JSON.stringify(descriptor));
  return {...descriptor,values};
}

function asShorts(bytes) {
  return bytes.byteOffset%2 === 0
    ?new Uint16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2)
    :new Uint16Array(Uint8Array.from(bytes).buffer);
}

const gridList=[];
const queue=[...selected];
const failed=[];
const fallback=[];
await Promise.all(Array.from({length:3},async()=>{
  for(let tile;(tile=queue.shift());) {
    try {
      gridList.push(await loadGrid(tile,resolution));
      console.log(`Read ${gridList.length}/${selected.length} Google Research height rasters`);
    } catch(error) {
      if(resolution===4) {
        try {
          gridList.push(await loadGrid(tile,8));
          fallback.push(tile.id);
          console.warn(`Used 8m height raster ${tile.id} after a 4m request failed`);
          continue;
        } catch (fallbackError) {
          console.warn(`No 8m fallback for height raster ${tile.id}: ${fallbackError.message}`);
        }
      }
      failed.push(tile.id);
      console.warn(`Skipped height raster ${tile.id}: ${error.message}`);
    }
  }
}));
if(gridList.length===0)throw new Error('No height estimates were retrieved; building overlay left intact');

function matchGrid(x,y) {
  let best;
  for(const grid of gridList) {
    const col=Math.floor((x-grid.x)/grid.sx), row=Math.floor((grid.y-y)/grid.sy);
    if(col>=0&&col<grid.width&&row>=0&&row<grid.height) {
      const value=grid.values[row*grid.width+col];
      if(value && (!best || grid.sx<best.sx))best={value,sx:grid.sx};
    }
  }
  return best?.value || 0;
}

function centroid(points) {
  let area2=0, x=0, z=0;
  // Use a nearby origin to retain accuracy for compact structures in the outskirts.
  const [ox,oz]=points[0];
  for(let index=1;index<points.length;index++) {
    const previous=points[index-1], next=points[index];
    const ax=previous[0]-ox, ay=previous[1]-oz, bx=next[0]-ox, by=next[1]-oz;
    const cross = ax*by-bx*ay;
    area2+=cross; x+=(ax+bx)*cross; z+=(ay+by)*cross;
  }
  return area2!==0?[ox+x/(3*area2),oz+z/(3*area2)]:null;
}

let assigned=0;
for(const name of footprintManifest.tiles){
  const filename=`${name}.json.gz`;
  const tile=JSON.parse(gunzipSync(await readFile(new URL(filename,directory))));
  for(const building of tile.buildings) {
    delete building.estimatedHeight;
    if(building.h>0 || building.levels>0)continue;
    const middle=centroid(building.p);
    if(!middle || !pointInPolygon(...middle,building.p) || building.holes?.some(hole=>pointInPolygon(...middle,hole)))continue;
    const [easting,northing]=utm.forward(unproject(...middle));
    const elevation=matchGrid(easting,northing);
    if(elevation){building.estimatedHeight=elevation/100;assigned++;}
  }
  await writeFile(new URL(filename,generated),gzipSync(JSON.stringify(tile),{level:6}));
}

if(assigned===0)throw new Error('No heights passed the sampling checks; building overlay left intact.');
for(const name of footprintManifest.tiles){
  const filename=`${name}.json.gz`;
  await rename(fileURLToPath(new URL(filename,generated)),fileURLToPath(new URL(filename,directory)));
}
footprintManifest.withEstimatedHeight=assigned;
footprintManifest.heightEstimates={
  source:'Google Research Open Buildings 2.5D Temporal',date:'2023-06-30',license:'ODbL-1.0',
  sourceUrl:catalogUrl,samplingResolutionMeters:resolution,minimumPresence,
  rastersRead:gridList.length,rastersUnavailable:failed.length,
  rastersAtEightMeters:resolution===8 ? gridList.length : fallback.length,
  notes:'Raster-model estimates only, sampled at a valid footprint centroid. Existing reported heights and floor counts take precedence.',
};
await writeFile(new URL('manifest.json',directory),JSON.stringify(footprintManifest,null,2)+'\n');
console.log(`Assigned ${assigned.toLocaleString()} independent model height estimates.`);
