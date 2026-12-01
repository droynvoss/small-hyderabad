import { readFile, rename, writeFile } from 'node:fs/promises';
import { gunzipSync, gzipSync } from 'node:zlib';

const data = new URL('../public/data/', import.meta.url);
const regionFile = new URL('region.json', data);
const region = JSON.parse(await readFile(regionFile, 'utf8'));
const manifest = JSON.parse(await readFile(new URL('buildings/manifest.json', data), 'utf8'));
if (manifest.tileSize !== region.meta.tileSize || region.meta.tileFormat !== 'gzip') {
  throw new Error('The Overture and regional tiles use different formats or grids.');
}

const surveyed = new Set(manifest.tiles);
let retained = 0;
let savings = 0;
for (const key of region.meta.tiles) {
  if (!/^-?\d+_-?\d+$/.test(key)) throw new Error(`Invalid tile key ${key}`);
  const file = new URL(`tiles/${key}.json.gz`, data);
  const original = await readFile(file);
  const tile = JSON.parse(gunzipSync(original));
  if (!surveyed.has(key) || tile.buildings.length === 0) {
    retained += tile.buildings.length;
    continue;
  }
  // Read the replacement before dropping the duplicate OpenStreetMap footprints.
  await readFile(new URL(`buildings/${key}.json.gz`, data));
  tile.buildings = [];
  const bytes = gzipSync(JSON.stringify(tile), { level: 9 });
  const pending = new URL(`tiles/${key}.json.gz.tmp`, data);
  await writeFile(pending, bytes);
  await rename(pending, file);
  savings += original.byteLength - bytes.byteLength;
}
region.meta.detailBuildingCount = retained;
const pending = new URL('region.json.tmp', data);
await writeFile(pending, JSON.stringify(region));
await rename(pending, regionFile);
console.log(`Removed ${(savings / 1e6).toFixed(1)} MB of overlapping footprints. Retained ${retained} OSM footprints in tiles without a survey.`);
